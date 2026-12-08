import { query, mutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { getUser, requireUser, isPro, dayKey } from "./lib";
import { DAILY_FREE } from "./plans";

export const me = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    const u = await getUser(ctx, token);
    if (!u) return null;
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).unique();
    const unread = (
      await ctx.db.query("notifications").withIndex("by_user", (q) => q.eq("userId", u._id)).order("desc").take(50)
    ).filter((n) => !n.read).length;
    const day = dayKey();
    const freeLeft: Record<string, number> = {};
    for (const tool of Object.keys(DAILY_FREE)) {
      const row = await ctx.db
        .query("usage")
        .withIndex("by_user_day_tool", (q) => q.eq("userId", u._id).eq("day", day).eq("tool", tool))
        .unique();
      freeLeft[tool] = Math.max(0, DAILY_FREE[tool] - (row?.count ?? 0));
    }
    return {
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      plan: isPro(u) ? "pro" : "free",
      planExpiresAt: u.planExpiresAt ?? null,
      credits: u.credits,
      businessName: biz?.name ?? "",
      logoUrl: biz?.logoId ? await ctx.storage.getUrl(biz.logoId) : null,
      displayMode: biz?.displayMode ?? "text",
      bannerColor: biz?.bannerColor ?? "#2E5BFF",
      profession: biz?.profession ?? null,
      linksSlug: biz?.linksSlug ?? null,
      sideJobs: biz?.sideJobs ?? [],
      extraMods: biz?.extraMods ?? [],
      hiddenSections: (biz?.hiddenSections ?? []).filter((h: any) => !h.until || h.until > Date.now()),
      lock: { hasCode: !!u.lockHash, enabled: !!u.lockEnabled, locked: !!u.locked },
      heroChoice: biz?.heroChoice ?? (biz?.logoId ? "logo" : "pattern"),
      heroUrl: biz?.heroImageId ? await ctx.storage.getUrl(biz.heroImageId) : null,
      unread,
      freeLeft,
    };
  },
});

export const byToken = internalQuery({
  args: { token: v.string() },
  handler: async (ctx, { token }) => await getUser(ctx, token),
});

export const updateProfile = mutation({
  args: { token: v.string(), name: v.string() },
  handler: async (ctx, { token, name }) => {
    const u = await requireUser(ctx, token);
    await ctx.db.patch(u._id, { name: name.trim().slice(0, 80) || u.name });
  },
});

export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const s = await ctx.db.query("sessions").withIndex("by_token", (q) => q.eq("token", token)).unique();
    if (s) await ctx.db.delete(s._id);
  },
});

export const logoutAll = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const all = await ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", u._id)).collect();
    for (const s of all) await ctx.db.delete(s._id);
  },
});
