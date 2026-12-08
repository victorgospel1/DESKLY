import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireUser, isPro, getUser } from "./lib";

const HOUR = 60 * 60 * 1000;
const inWindow = (a: any, now: number) => (!a.startAt || a.startAt <= now) && (!a.endAt || a.endAt > now);
export const MAX_SHOWS = 2; // per ad, per user
export const GAP = 10 * 60 * 1000; // at least 10 minutes between any two ads

// Next ad this free user should see. Several ads can be live at once; each shows at most twice, 1 hour apart.
export const current = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    if (isPro(u)) return null;
    const now0 = Date.now();
    const live = (await ctx.db.query("ads").order("desc").collect()).filter((a) => a.active && (a.placement || "both") !== "site" && (a.audience || "all") !== "visitors" && inWindow(a, now0));
    if (!live.length) return null;
    const views = await Promise.all(live.map((a) => ctx.db.query("adViews").withIndex("by_user_ad", (q) => q.eq("userId", u._id).eq("adId", a._id)).unique()));
    const lastAny = Math.max(0, ...views.map((x) => x?.lastShownAt ?? 0));
    const candidates = live
      .map((a, i) => ({ a, count: views[i]?.count ?? 0, last: views[i]?.lastShownAt ?? 0 }))
      .filter((x) => x.count < (x.a.maxShows || MAX_SHOWS))
      .map((x) => ({ ...x, nextAt: Math.max(x.count ? x.last + (x.a.gapHours ?? 1) * HOUR : 0, lastAny ? lastAny + GAP : 0) }))
      .sort((p, q) => p.count - q.count || p.nextAt - q.nextAt);
    const pick = candidates[0];
    if (!pick) return null;
    return {
      _id: pick.a._id, title: pick.a.title, body: pick.a.body, ctaLabel: pick.a.ctaLabel, ctaUrl: pick.a.ctaUrl,
      imageUrl: pick.a.imageId ? await ctx.storage.getUrl(pick.a.imageId) : null,
      videoUrl: pick.a.videoId ? await ctx.storage.getUrl(pick.a.videoId) : pick.a.videoUrl ?? null,
      count: pick.count, nextAt: pick.nextAt, remaining: candidates.length,
    };
  },
});

export const markShown = mutation({
  args: { token: v.string(), adId: v.id("ads") },
  handler: async (ctx, { token, adId }) => {
    const u = await requireUser(ctx, token);
    const view = await ctx.db.query("adViews").withIndex("by_user_ad", (q) => q.eq("userId", u._id).eq("adId", adId)).unique();
    const now = Date.now();
    if (!view) return await ctx.db.insert("adViews", { userId: u._id, adId, count: 1, lastShownAt: now });
    const ad = await ctx.db.get(adId);
    if (view.count >= (ad?.maxShows || MAX_SHOWS) || now - view.lastShownAt < (ad?.gapHours ?? 1) * HOUR - 60000) return;
    await ctx.db.patch(view._id, { count: view.count + 1, lastShownAt: now });
  },
});

// Ads for visitors on the public website (no account needed). The browser limits how often each one shows.
export const forSite = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const live = (await ctx.db.query("ads").order("desc").collect()).filter((a) => a.active && (a.placement || "both") !== "app" && (a.audience || "all") !== "free" && inWindow(a, now));
    const out = [];
    for (const a of live.slice(0, 10)) out.push({ _id: a._id, title: a.title, body: a.body, ctaLabel: a.ctaLabel, ctaUrl: a.ctaUrl, maxShows: a.maxShows || 2, gapHours: a.gapHours ?? 1,
      imageUrl: a.imageId ? await ctx.storage.getUrl(a.imageId) : null, videoUrl: a.videoId ? await ctx.storage.getUrl(a.videoId) : a.videoUrl ?? null });
    return out;
  },
});

// Ad analytics from the browser: view, click, skip, complete
export const event = mutation({
  args: { adId: v.id("ads"), kind: v.string(), vid: v.string(), token: v.optional(v.string()), where: v.optional(v.string()) },
  handler: async (ctx, a) => {
    if (!["view", "click", "skip", "complete"].includes(a.kind) || !/^[a-z0-9]{10,40}$/.test(a.vid)) return;
    if (!(await ctx.db.get(a.adId))) return;
    const now = Date.now();
    const recent = await ctx.db.query("adEvents").withIndex("by_vid", (q) => q.eq("vid", a.vid).gt("at", now - 60000)).take(20);
    if (recent.length >= 20 || recent.some((e) => e.adId === a.adId && e.kind === a.kind && now - e.at < 3000)) return;
    const u: any = await getUser(ctx, a.token);
    await ctx.db.insert("adEvents", { adId: a.adId, kind: a.kind, vid: a.vid, userId: u?._id, where: a.where === "app" ? "app" : "site", at: now });
  },
});
