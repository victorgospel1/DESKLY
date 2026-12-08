import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./lib";

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    return await ctx.db.query("notifications").withIndex("by_user", (q) => q.eq("userId", u._id)).order("desc").take(30);
  },
});

export const markAllRead = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("notifications").withIndex("by_user", (q) => q.eq("userId", u._id)).order("desc").take(100);
    for (const n of rows) if (!n.read) await ctx.db.patch(n._id, { read: true });
  },
});
