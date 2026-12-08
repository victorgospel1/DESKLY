import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { DAY, notify } from "./lib";
import { getPrices, PRO_GRANTS, CREDIT_GRANTS } from "./plans";

export const getPricesInternal = internalQuery({
  args: {},
  handler: async (ctx) => await getPrices(ctx),
});

export const createPending = internalMutation({
  args: { userId: v.id("users"), reference: v.string(), amount: v.number(), purpose: v.string() },
  handler: async (ctx, a) => {
    await ctx.db.insert("payments", { ...a, status: "pending", createdAt: Date.now() });
  },
});

// Idempotent: safe to call from both the redirect verify and the webhook
export const applyPayment = internalMutation({
  args: { reference: v.string(), amountPaid: v.number(), expectUserId: v.optional(v.id("users")) },
  handler: async (ctx, a) => {
    const p = await ctx.db.query("payments").withIndex("by_reference", (q) => q.eq("reference", a.reference)).unique();
    if (!p) return { status: "unknown" };
    if (a.expectUserId && p.userId !== a.expectUserId) return { status: "unknown" };
    if (p.status === "success") return { status: "success" };
    if (a.amountPaid < p.amount) {
      await ctx.db.patch(p._id, { status: "failed" });
      return { status: "failed" };
    }
    await ctx.db.patch(p._id, { status: "success" });
    const u = await ctx.db.get(p.userId);
    if (!u) return { status: "unknown" };

    const pro = PRO_GRANTS[p.purpose];
    if (pro) {
      const base = Math.max(Date.now(), u.planExpiresAt ?? 0);
      const expires = base + pro.days * DAY;
      await ctx.db.patch(u._id, { plan: "pro", planExpiresAt: expires, credits: u.credits + pro.credits });
      await notify(ctx, u._id, "You're on Pro", `Pro is active until ${new Date(expires).toDateString()}. ${pro.credits} credits added.`, "app/billing.html");
    }
    const credits = CREDIT_GRANTS[p.purpose];
    if (credits) {
      await ctx.db.patch(u._id, { credits: u.credits + credits });
      await notify(ctx, u._id, "Credits added", `${credits} credits were added to your account.`, "app/billing.html");
    }
    return { status: "success" };
  },
});

export const markFailed = internalMutation({
  args: { reference: v.string() },
  handler: async (ctx, { reference }) => {
    const p = await ctx.db.query("payments").withIndex("by_reference", (q) => q.eq("reference", reference)).unique();
    if (p && p.status === "pending") await ctx.db.patch(p._id, { status: "failed" });
  },
});
