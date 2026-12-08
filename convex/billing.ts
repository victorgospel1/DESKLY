import { action, mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { requireUser, notify, clean } from "./lib";
import { getPrices, PRO_GRANTS } from "./plans";
import { checkoutLimit } from "./billingInternal";

export const prices = query({
  args: {},
  handler: async (ctx) => await getPrices(ctx),
});

// Which ways to pay are switched on (Paystack keys set, bank details saved by the admin)
export const options = query({
  args: {},
  handler: async (ctx) => {
    const bank = (await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "bank")).unique())?.value ?? null;
    return {
      paystack: !!(process.env.PAYSTACK_SECRET_KEY && process.env.APP_URL),
      bank: bank && bank.accountNumber ? { bankName: bank.bankName, accountNumber: bank.accountNumber, accountName: bank.accountName, note: bank.note || "" } : null,
    };
  },
});

export const history = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("payments").withIndex("by_user", (q) => q.eq("userId", u._id)).order("desc").take(50);
    return rows.filter((p) => !(p.status === "pending" && Date.now() - p.createdAt > 3 * 3600_000 && p.method !== "transfer")).map(({ proofId, ...p }) => ({ ...p, hasProof: !!proofId }));
  },
});

// ---------- Paystack: card (Visa, Mastercard, Verve), bank transfer, USSD, bank ----------
export const initialize = action({
  args: { token: v.string(), purpose: v.string() },
  handler: async (ctx, { token, purpose }): Promise<{ url: string; reference: string }> => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    const appUrl = process.env.APP_URL;
    if (!secret || !appUrl) throw new ConvexError("Card payments aren't switched on yet. Use bank transfer, or try again later.");
    const user: any = await ctx.runQuery(internal.users.byToken, { token });
    if (!user) throw new ConvexError("UNAUTHENTICATED");
    const prices: any = await ctx.runQuery(internal.billingInternal.getPricesInternal, {});
    if (!prices[purpose]) throw new ConvexError("Unknown plan.");
    const amount = prices[purpose].amount;
    const reference = `tly_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    await ctx.runMutation(internal.billingInternal.createPending, { userId: user._id, reference, amount, purpose });
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        amount,
        currency: "NGN",
        reference,
        channels: ["card", "bank_transfer", "ussd", "bank"],
        callback_url: `${appUrl.replace(/\/$/, "")}/app/billing.html`,
        metadata: { userId: user._id, purpose, custom_fields: [{ display_name: "Plan", variable_name: "plan", value: prices[purpose].label }] },
      }),
    });
    const data: any = await res.json();
    if (!data.status) throw new ConvexError(data.message || "Couldn't start payment.");
    return { url: data.data.authorization_url, reference };
  },
});

// Called when the user comes back from Paystack. The webhook also confirms payments on its own.
export const verify = action({
  args: { token: v.string(), reference: v.string() },
  handler: async (ctx, { token, reference }): Promise<{ status: string; purpose?: string; until?: number }> => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new ConvexError("Payments aren't configured yet.");
    const user: any = await ctx.runQuery(internal.users.byToken, { token });
    if (!user) throw new ConvexError("UNAUTHENTICATED");
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
    const data: any = await res.json();
    if (!data.status) return { status: "failed" };
    const d = data.data;
    // Cross-check everything Paystack says against what we stored, so a payment can't be reused or swapped
    const mine: any = await ctx.runQuery(internal.billingInternal.getPayment, { reference });
    if (!mine || mine.userId !== user._id || d.reference !== reference) return { status: "unknown" };
    if (d.status === "success" && d.currency === "NGN" && (!d.metadata?.userId || d.metadata.userId === user._id)) {
      return await ctx.runMutation(internal.billingInternal.applyPayment, { reference, amountPaid: d.amount, expectUserId: user._id, channel: d.channel });
    }
    if (data.data.status === "failed" || data.data.status === "abandoned") await ctx.runMutation(internal.billingInternal.markFailed, { reference });
    return { status: data.data.status };
  },
});

// ---------- Direct bank transfer to the business account (confirmed by the admin) ----------
const transferRef = () => { const c = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let s = "TLY-"; for (const b of crypto.getRandomValues(new Uint8Array(6))) s += c[b % c.length]; return s; };

export const startTransfer = mutation({
  args: { token: v.string(), purpose: v.string() },
  handler: async (ctx, { token, purpose }) => {
    const u = await requireUser(ctx, token);
    await checkoutLimit(ctx, u._id);
    const bank = (await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "bank")).unique())?.value;
    if (!bank?.accountNumber) throw new ConvexError("Bank transfer isn't available right now.");
    const prices: any = await getPrices(ctx);
    if (!prices[purpose]) throw new ConvexError("Unknown plan.");
    // reuse an unfinished transfer for the same item instead of piling up new ones
    const open = (await ctx.db.query("payments").withIndex("by_user", (q) => q.eq("userId", u._id)).order("desc").take(20))
      .find((p) => p.method === "transfer" && p.purpose === purpose && p.status === "awaiting" && p.amount === prices[purpose].amount);
    if (open) return { reference: open.reference, amount: open.amount };
    const reference = transferRef();
    await ctx.db.insert("payments", { userId: u._id, reference, amount: prices[purpose].amount, purpose, status: "awaiting", method: "transfer", createdAt: Date.now() });
    return { reference, amount: prices[purpose].amount };
  },
});

export const proofUploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => { await requireUser(ctx, token); return await ctx.storage.generateUploadUrl(); },
});

export const markTransferred = mutation({
  args: { token: v.string(), reference: v.string(), sender: v.string(), proofId: v.optional(v.id("_storage")) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const p = await ctx.db.query("payments").withIndex("by_reference", (q) => q.eq("reference", a.reference)).unique();
    if (!p || p.userId !== u._id || p.method !== "transfer") throw new ConvexError("Payment not found.");
    if (!["awaiting", "review"].includes(p.status)) throw new ConvexError("This payment is already closed.");
    const sender = clean(a.sender, 80);
    if (!sender) throw new ConvexError("Type the name on the account you paid from.");
    if (a.proofId) {
      // only small images or PDFs are accepted as receipts
      const meta: any = await ctx.db.system.get(a.proofId);
      const okType = meta && /^(image\/(png|jpe?g|webp|heic|heif)|application\/pdf)$/i.test(meta.contentType || "");
      if (!meta || !okType || meta.size > 8 * 1024 * 1024) { if (meta) await ctx.storage.delete(a.proofId); throw new ConvexError("The receipt must be a photo or PDF under 8 MB."); }
      if (p.proofId && p.proofId !== a.proofId) await ctx.storage.delete(p.proofId);
    }
    await ctx.db.patch(p._id, { status: "review", sender, ...(a.proofId ? { proofId: a.proofId } : {}) });
    for (const ad of await ctx.db.query("users").filter((q) => q.eq(q.field("role"), "admin")).collect())
      await notify(ctx, ad._id, "Transfer to confirm", `${u.name} says they sent ₦${(p.amount / 100).toLocaleString("en-NG")} (${p.reference}) from ${sender}.`, "admin/index.html#payments");
    return { ok: true };
  },
});

export const cancelTransfer = mutation({
  args: { token: v.string(), reference: v.string() },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const p = await ctx.db.query("payments").withIndex("by_reference", (q) => q.eq("reference", a.reference)).unique();
    if (p && p.userId === u._id && p.status === "awaiting") await ctx.db.delete(p._id);
  },
});

export const grants = query({ args: {}, handler: async () => PRO_GRANTS });
