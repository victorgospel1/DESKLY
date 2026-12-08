import { internalMutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { dayKey } from "./lib";
import { DAILY_FREE, CREDIT_COST } from "./plans";

// Uses a free daily allowance first, then credits. Returns how it was paid so it can be refunded.
export const consume = internalMutation({
  args: { userId: v.id("users"), tool: v.string(), units: v.optional(v.number()) },
  handler: async (ctx, { userId, tool, units }) => {
    const u = await ctx.db.get(userId);
    if (!u || u.suspended) throw new ConvexError("UNAUTHENTICATED");
    const day = dayKey();
    const row = await ctx.db
      .query("usage")
      .withIndex("by_user_day_tool", (q) => q.eq("userId", userId).eq("day", day).eq("tool", tool))
      .unique();
    const used = row?.count ?? 0;
    const allowance = DAILY_FREE[tool] ?? 0;
    if (used < allowance) {
      if (row) await ctx.db.patch(row._id, { count: used + 1 });
      else await ctx.db.insert("usage", { userId, day, tool, count: 1 });
      return { via: "free", cost: 0 };
    }
    const cost = (CREDIT_COST[tool] ?? 1) * (units ?? 1);
    if (u.credits < cost) {
      throw new ConvexError(`You've used today's free ${tool} uses. This needs ${cost} credit(s); buy credits or upgrade to Pro.`);
    }
    await ctx.db.patch(userId, { credits: u.credits - cost });
    if (row) await ctx.db.patch(row._id, { count: used + 1 });
    else await ctx.db.insert("usage", { userId, day, tool, count: 1 });
    return { via: "credits", cost };
  },
});

export const refund = internalMutation({
  args: { userId: v.id("users"), tool: v.string(), via: v.string(), cost: v.number() },
  handler: async (ctx, a) => {
    const day = dayKey();
    const row = await ctx.db
      .query("usage")
      .withIndex("by_user_day_tool", (q) => q.eq("userId", a.userId).eq("day", day).eq("tool", a.tool))
      .unique();
    if (row && row.count > 0) await ctx.db.patch(row._id, { count: row.count - 1 });
    if (a.via === "credits" && a.cost > 0) {
      const u = await ctx.db.get(a.userId);
      if (u) await ctx.db.patch(a.userId, { credits: u.credits + a.cost });
    }
  },
});
