import { query, mutation, internalQuery } from "./_generated/server";
import { v, ConvexError } from "convex/values";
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
      bannerColor: biz?.bannerColor ?? "#2563EB",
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
      staffInvites: (await ctx.db.query("staff").withIndex("by_email", (q) => q.eq("email", u.email.toLowerCase())).collect()).filter((r) => r.status === "invited").length,
      staffOf: (await ctx.db.query("staff").withIndex("by_user", (q) => q.eq("userId", u._id)).collect()).filter((r) => r.status === "active").map((r) => r._id),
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

// ---------- devices ----------
// The app tells us what device it's on ("Chrome on Windows") and that it's still in use
export const touchSession = mutation({
  args: { token: v.string(), device: v.optional(v.string()) },
  handler: async (ctx, { token, device }) => {
    const s = await ctx.db.query("sessions").withIndex("by_token", (q) => q.eq("token", token)).unique();
    if (!s || s.expiresAt < Date.now()) return;
    const d = (device || "").replace(/[<>]/g, "").trim().slice(0, 80) || s.device;
    await ctx.db.patch(s._id, { device: d, lastSeenAt: Date.now(), createdAt: s.createdAt ?? s._creationTime });
  },
});
export const sessions = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const all = await ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", u._id)).collect();
    return all.filter((s) => s.expiresAt > Date.now()).map((s) => ({ _id: s._id, device: s.device || "Unknown device", createdAt: s.createdAt ?? s._creationTime, lastSeenAt: s.lastSeenAt ?? s._creationTime, current: s.token === token }))
      .sort((a, b) => Number(b.current) - Number(a.current) || b.lastSeenAt - a.lastSeenAt);
  },
});
export const revokeSession = mutation({
  args: { token: v.string(), id: v.id("sessions") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const s = await ctx.db.get(id);
    if (!s || s.userId !== u._id) throw new ConvexError("That device is already logged out.");
    await ctx.db.delete(id);
  },
});
export const revokeOthers = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const all = await ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", u._id)).collect();
    let n = 0; for (const s of all) if (s.token !== token) { await ctx.db.delete(s._id); n++; }
    return n;
  },
});
