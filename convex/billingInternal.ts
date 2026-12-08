import { internalMutation, internalQuery } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { DAY, notify } from "./lib";
import { getPrices, PRO_GRANTS, CREDIT_GRANTS } from "./plans";

export const getPricesInternal = internalQuery({
  args: {},
  handler: async (ctx) => await getPrices(ctx),
});

// Stops one account from opening hundreds of checkouts (spam / abuse)
export async function checkoutLimit(ctx: any, userId: any) {
  const recent = await ctx.db.query("payments").withIndex("by_user", (q: any) => q.eq("userId", userId)).order("desc").take(20);
  if (recent.filter((p: any) => Date.now() - p.createdAt < 3600_000).length >= 12) throw new ConvexError("Too many payment attempts. Please wait an hour and try again.");
}

export const createPending = internalMutation({
  args: { userId: v.id("users"), reference: v.string(), amount: v.number(), purpose: v.string() },
  handler: async (ctx, a) => {
    await checkoutLimit(ctx, a.userId);
    await ctx.db.insert("payments", { ...a, status: "pending", method: "paystack", createdAt: Date.now() });
  },
});

export const getPayment = internalQuery({
  args: { reference: v.string() },
  handler: async (ctx, { reference }) => await ctx.db.query("payments").withIndex("by_reference", (q) => q.eq("reference", reference)).unique(),
});

// Gives the user what they paid for. Idempotent: safe to call from the redirect check, the webhook and the admin.
export async function applyCore(ctx: any, a: { reference: string; amountPaid: number; expectUserId?: any; channel?: string; source?: "paystack" | "admin"; adminId?: any }) {
  const p = await ctx.db.query("payments").withIndex("by_reference", (q: any) => q.eq("reference", a.reference)).unique();
  if (!p) return { status: "unknown" };
  if (a.expectUserId && p.userId !== a.expectUserId) return { status: "unknown" };
  if (p.status === "success") return { status: "success", purpose: p.purpose };
  // Paystack can only complete Paystack checkouts; bank transfers are only completed by an admin
  const method = p.method || "paystack";
  if (a.source === "paystack" && method !== "paystack") return { status: "unknown" };
  if (a.source === "admin" && method !== "transfer") return { status: "unknown" };
  if (p.status === "rejected") return { status: "rejected" };
  if (a.amountPaid < p.amount) {
    await ctx.db.patch(p._id, { status: "failed", note: `Paid ₦${(a.amountPaid / 100).toLocaleString("en-NG")}, expected ₦${(p.amount / 100).toLocaleString("en-NG")}` });
    return { status: "failed" };
  }
  await ctx.db.patch(p._id, { status: "success", paidAt: Date.now(), ...(a.channel ? { channel: a.channel } : {}), ...(a.adminId ? { reviewedBy: a.adminId, reviewedAt: Date.now() } : {}) });
  const u = await ctx.db.get(p.userId);
  if (!u) return { status: "unknown" };
  let until: number | undefined;
  const pro = PRO_GRANTS[p.purpose];
  if (pro) {
    // Pro time stacks: paying while still on Pro adds the days on top of the current end date
    const base = Math.max(Date.now(), u.plan === "pro" ? u.planExpiresAt ?? 0 : 0);
    until = base + pro.days * DAY;
    await ctx.db.patch(u._id, { plan: "pro", planExpiresAt: until, credits: (u.credits ?? 0) + pro.credits });
    await notify(ctx, u._id, "You're on Pro", `Pro is active until ${new Date(until).toDateString()}. ${pro.credits.toLocaleString()} credits added.`, "app/billing.html");
  }
  const credits = CREDIT_GRANTS[p.purpose];
  if (credits) {
    await ctx.db.patch(u._id, { credits: (u.credits ?? 0) + credits });
    await notify(ctx, u._id, "Credits added", `${credits} credits were added to your account.`, "app/billing.html");
  }
  return { status: "success", purpose: p.purpose, until };
}

export const applyPayment = internalMutation({
  args: { reference: v.string(), amountPaid: v.number(), expectUserId: v.optional(v.id("users")), channel: v.optional(v.string()) },
  handler: async (ctx, a) => await applyCore(ctx, { ...a, source: "paystack" }),
});

export const markFailed = internalMutation({
  args: { reference: v.string() },
  handler: async (ctx, { reference }) => {
    const p = await ctx.db.query("payments").withIndex("by_reference", (q) => q.eq("reference", reference)).unique();
    if (p && p.status === "pending") await ctx.db.patch(p._id, { status: "failed" });
  },
});
