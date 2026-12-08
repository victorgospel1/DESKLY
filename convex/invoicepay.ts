import { query, mutation, action } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { requireUser, assertOwner, randomKey } from "./lib";

const PS = "https://api.paystack.co";
const headers = () => { const k = process.env.PAYSTACK_SECRET_KEY; if (!k) throw new ConvexError("Online payments aren't set up on this Deckly yet."); return { Authorization: `Bearer ${k}`, "Content-Type": "application/json" }; };
const appUrl = () => (process.env.APP_URL || "").replace(/\/$/, "");

// ---------- owner: get a shareable payment link for an invoice ----------
export const payLink = mutation({
  args: { token: v.string(), id: v.id("records") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const r = await assertOwner(ctx, id, u._id);
    if (r.module !== "invoices") throw new ConvexError("Payment links are for invoices.");
    if (!(Number(r.amount) > 0)) throw new ConvexError("Add items and prices to this invoice first.");
    if (r.payToken) return r.payToken;
    const t = randomKey(28);
    await ctx.db.patch(id, { payToken: t });
    return t;
  },
});

// ---------- public: what the customer sees (no login) ----------
export const payInfo = query({
  args: { t: v.string() },
  handler: async (ctx, { t }) => {
    if (!/^[A-Za-z0-9]{20,40}$/.test(t)) return null;
    const r = await ctx.db.query("records").withIndex("by_pay_token", (q) => q.eq("payToken", t)).unique();
    if (!r || r.module !== "invoices") return null;
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", r.ownerId)).unique();
    const d = r.data || {}, total = Number(r.amount || 0), paid = Number(d.amountPaid || 0);
    return {
      business: biz?.name || "Business", logoUrl: biz?.logoId ? await ctx.storage.getUrl(biz.logoId) : null, phone: biz?.phone || null, email: biz?.email || null, address: biz?.address || null,
      bank: biz?.accountNumber ? { bankName: biz.bankName || "", accountName: biz.accountName || "", accountNumber: biz.accountNumber } : null,
      title: r.title, party: r.party || null, date: r.date || r.createdAt, due: d.due || null, items: Array.isArray(d.items) ? d.items.slice(0, 60).map((l: any) => ({ name: String(l.name || ""), qty: Number(l.qty) || 0, price: Number(l.price) || 0 })) : [],
      taxRate: Number(d.taxRate) || 0, discount: Number(d.discount) || 0, notes: d.notes || null,
      total, paid, due_amount: Math.max(0, Math.round((total - paid) * 100) / 100), status: r.status === "paid" || paid >= total - 0.01 ? "paid" : r.status || "sent",
      canPayOnline: !!biz?.paystackSubaccount && !!process.env.PAYSTACK_SECRET_KEY,
    };
  },
});

export const payStart = action({
  args: { t: v.string(), email: v.string() },
  handler: async (ctx, { t, email }): Promise<{ url: string; reference: string }> => {
    const e = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new ConvexError("Enter your email so Paystack can send your receipt.");
    const info: any = await ctx.runQuery(internal.invoicepayInternal.invoiceByToken, { t });
    if (!info) throw new ConvexError("This payment link is no longer valid.");
    const { r, biz } = info;
    if (!biz?.paystackSubaccount) throw new ConvexError("This business can't take online payments yet. Pay by bank transfer instead.");
    const due = Math.round((Number(r.amount || 0) - Number(r.data?.amountPaid || 0)) * 100) / 100;
    if (!(due > 0)) throw new ConvexError("This invoice is already paid.");
    const reference = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    await ctx.runMutation(internal.invoicepayInternal.createPending, { ownerId: r.ownerId, recordId: r._id, reference, amount: due, email: e });
    const res = await fetch(`${PS}/transaction/initialize`, { method: "POST", headers: headers(), body: JSON.stringify({
      email: e, amount: Math.round(due * 100), currency: "NGN", reference, subaccount: biz.paystackSubaccount, bearer: "subaccount",
      channels: ["card", "bank_transfer", "ussd", "bank"], callback_url: `${appUrl()}/pay.html?t=${t}`, metadata: { kind: "invoice", recordId: r._id, ownerId: r.ownerId } }) });
    const data: any = await res.json().catch(() => null);
    if (!data?.status) { await ctx.runMutation(internal.invoicepayInternal.markFailed, { reference }); throw new ConvexError(data?.message || "Couldn't start the payment. Try again."); }
    return { url: data.data.authorization_url, reference };
  },
});

export const payVerify = action({
  args: { t: v.string(), reference: v.string() },
  handler: async (ctx, { t, reference }): Promise<{ status: string }> => {
    if (!/^inv_\d+_[a-z0-9]+$/.test(reference)) throw new ConvexError("Unknown payment.");
    const info: any = await ctx.runQuery(internal.invoicepayInternal.invoiceByToken, { t });
    if (!info) throw new ConvexError("This payment link is no longer valid.");
    const res = await fetch(`${PS}/transaction/verify/${encodeURIComponent(reference)}`, { headers: headers() });
    const data: any = await res.json().catch(() => null), d = data?.data;
    if (!(data?.status && d?.status === "success" && d.reference === reference && d.currency === "NGN" && String(d.metadata?.recordId) === String(info.r._id))) {
      if (d && d.status === "failed") await ctx.runMutation(internal.invoicepayInternal.markFailed, { reference });
      return { status: d?.status || "unknown" };
    }
    const out: any = await ctx.runMutation(internal.invoicepayInternal.applyPaid, { reference, amountKobo: d.amount, channel: d.channel });
    return { status: out.ok ? "paid" : "mismatch" };
  },
});

// ---------- owner: where online payments should land ----------
export const banks = action({
  args: { token: v.string() },
  handler: async (ctx, { token }): Promise<{ name: string; code: string }[]> => {
    const who: any = await ctx.runQuery(internal.invoicepayInternal.ownerForToken, { token }); if (!who) throw new ConvexError("UNAUTHENTICATED");
    const res = await fetch(`${PS}/bank?country=nigeria&perPage=200&currency=NGN`, { headers: headers() });
    const data: any = await res.json().catch(() => null);
    if (!data?.status) throw new ConvexError("Couldn't load the list of banks. Try again.");
    return data.data.filter((b: any) => b.active !== false).map((b: any) => ({ name: b.name, code: b.code })).sort((a: any, b: any) => a.name.localeCompare(b.name));
  },
});

export const resolveAccount = action({
  args: { token: v.string(), bankCode: v.string(), accountNumber: v.string() },
  handler: async (ctx, { token, bankCode, accountNumber }): Promise<{ accountName: string }> => {
    const who: any = await ctx.runQuery(internal.invoicepayInternal.ownerForToken, { token }); if (!who) throw new ConvexError("UNAUTHENTICATED");
    if (!/^\d{10}$/.test(accountNumber)) throw new ConvexError("Account numbers have 10 digits.");
    const res = await fetch(`${PS}/bank/resolve?account_number=${accountNumber}&bank_code=${encodeURIComponent(bankCode)}`, { headers: headers() });
    const data: any = await res.json().catch(() => null);
    if (!data?.status) throw new ConvexError("We couldn't find that account. Check the number and the bank.");
    return { accountName: data.data.account_name };
  },
});

export const setupPayouts = action({
  args: { token: v.string(), bankCode: v.string(), bankName: v.string(), accountNumber: v.string() },
  handler: async (ctx, a): Promise<{ accountName: string }> => {
    const who: any = await ctx.runQuery(internal.invoicepayInternal.ownerForToken, { token: a.token }); if (!who) throw new ConvexError("UNAUTHENTICATED");
    if (!/^\d{10}$/.test(a.accountNumber)) throw new ConvexError("Account numbers have 10 digits.");
    const rr = await fetch(`${PS}/bank/resolve?account_number=${a.accountNumber}&bank_code=${encodeURIComponent(a.bankCode)}`, { headers: headers() });
    const rd: any = await rr.json().catch(() => null);
    if (!rd?.status) throw new ConvexError("We couldn't find that account. Check the number and the bank.");
    const body = { business_name: String(who.businessName).slice(0, 100), settlement_bank: a.bankCode, account_number: a.accountNumber, percentage_charge: 0, description: "Deckly invoice payments" };
    const res = who.subaccount
      ? await fetch(`${PS}/subaccount/${encodeURIComponent(who.subaccount)}`, { method: "PUT", headers: headers(), body: JSON.stringify(body) })
      : await fetch(`${PS}/subaccount`, { method: "POST", headers: headers(), body: JSON.stringify(body) });
    const data: any = await res.json().catch(() => null);
    if (!data?.status) throw new ConvexError(data?.message || "Paystack couldn't set up payouts. Try again.");
    await ctx.runMutation(internal.invoicepayInternal.saveSubaccount, { ownerId: who.userId, code: data.data.subaccount_code || who.subaccount, bankName: a.bankName.slice(0, 80), accountName: rd.data.account_name, last4: a.accountNumber.slice(-4) });
    return { accountName: rd.data.account_name };
  },
});

export const payoutStatus = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).unique();
    return biz?.paystackSubaccount ? { bankName: biz.payoutBankName, accountName: biz.payoutAccountName, last4: biz.payoutAccountLast4 } : null;
  },
});
