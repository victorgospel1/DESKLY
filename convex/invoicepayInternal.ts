import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { audit, notify } from "./lib";

export const invoiceByToken = internalQuery({
  args: { t: v.string() },
  handler: async (ctx, { t }) => {
    const r = await ctx.db.query("records").withIndex("by_pay_token", (q) => q.eq("payToken", t)).unique();
    if (!r || r.module !== "invoices") return null;
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", r.ownerId)).unique();
    const owner = await ctx.db.get(r.ownerId);
    return { r, biz, owner };
  },
});

export const createPending = internalMutation({
  args: { ownerId: v.id("users"), recordId: v.id("records"), reference: v.string(), amount: v.number(), email: v.optional(v.string()) },
  handler: async (ctx, a) => {
    // stop someone hammering the pay button: at most 10 attempts per invoice per hour
    const recent = (await ctx.db.query("invoicePayments").withIndex("by_record", (q) => q.eq("recordId", a.recordId)).collect()).filter((p) => p.createdAt > Date.now() - 3600_000);
    if (recent.length >= 10) throw new Error("Too many payment attempts for this invoice. Try again in an hour.");
    await ctx.db.insert("invoicePayments", { ...a, status: "pending", createdAt: Date.now() });
  },
});

// Called after Paystack confirms. Safe to call twice: the second call changes nothing.
export const applyPaid = internalMutation({
  args: { reference: v.string(), amountKobo: v.number(), channel: v.optional(v.string()) },
  handler: async (ctx, { reference, amountKobo, channel }) => {
    const p = await ctx.db.query("invoicePayments").withIndex("by_reference", (q) => q.eq("reference", reference)).unique();
    if (!p) return { ok: false, why: "unknown reference" };
    if (p.status === "paid") return { ok: true, already: true };
    if (Math.round(p.amount * 100) !== amountKobo) { await ctx.db.patch(p._id, { status: "failed" }); return { ok: false, why: "amount mismatch" }; }
    const r = await ctx.db.get(p.recordId);
    await ctx.db.patch(p._id, { status: "paid", paidAt: Date.now(), channel });
    if (!r) return { ok: true };
    const paidBefore = Number(r.data?.amountPaid || 0), paidNow = Math.round((paidBefore + p.amount) * 100) / 100, total = Number(r.amount || 0);
    const fully = paidNow >= total - 0.01;
    await ctx.db.patch(r._id, { status: fully ? "paid" : r.status, data: { ...(r.data || {}), amountPaid: paidNow, paidAt: Date.now(), paidOnline: true }, updatedAt: Date.now() });
    const entryId = await ctx.db.insert("entries", { ownerId: r.ownerId, type: "sale", amount: p.amount, paid: p.amount, item: `Invoice: ${r.title}`, qty: 1, category: "Invoice payment",
      method: "Paystack" + (channel ? ` (${channel})` : ""), party: r.party, partyId: r.partyId, note: `Paid online · ref ${reference}`, date: Date.now(), createdAt: Date.now() });
    await ctx.db.patch(r._id, { entryIds: [...(r.entryIds || []), entryId] });
    await notify(ctx, r.ownerId, fully ? "Invoice paid" : "Part payment received", `${r.party || "A customer"} paid ₦${p.amount.toLocaleString("en-NG")} for “${r.title}” online.`, "app/m.html?k=invoices");
    await audit(ctx, r.ownerId, { name: r.party ? `${r.party} (online)` : "Customer (online)" }, "payment", "record", `Invoice paid online: ${r.title}`, p.amount);
    return { ok: true };
  },
});

export const markFailed = internalMutation({
  args: { reference: v.string() },
  handler: async (ctx, { reference }) => {
    const p = await ctx.db.query("invoicePayments").withIndex("by_reference", (q) => q.eq("reference", reference)).unique();
    if (p && p.status === "pending") await ctx.db.patch(p._id, { status: "failed" });
  },
});

export const saveSubaccount = internalMutation({
  args: { ownerId: v.id("users"), code: v.string(), bankName: v.string(), accountName: v.string(), last4: v.string() },
  handler: async (ctx, a) => {
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", a.ownerId)).unique();
    if (!biz) throw new Error("Set up your business profile first.");
    await ctx.db.patch(biz._id, { paystackSubaccount: a.code, payoutBankName: a.bankName, payoutAccountName: a.accountName, payoutAccountLast4: a.last4 });
    await audit(ctx, a.ownerId, null, "edit", "business", `Online payments now go to ${a.bankName} ••••${a.last4}`);
  },
});

export const ownerForToken = internalQuery({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const s = await ctx.db.query("sessions").withIndex("by_token", (q) => q.eq("token", token)).unique();
    if (!s || s.expiresAt < Date.now()) return null;
    const u = await ctx.db.get(s.userId); if (!u || u.suspended || u.locked) return null;
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).unique();
    return { userId: u._id, name: u.name, businessName: biz?.name || u.name, subaccount: biz?.paystackSubaccount || null };
  },
});
