import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean, isPro } from "./lib";
import { FREE_LIMITS, PRO_LIMITS } from "./plans";

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    return await ctx.db.query("links").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).order("desc").collect();
  },
});

export const save = mutation({
  args: { token: v.string(), id: v.optional(v.id("links")), title: v.string(), url: v.string(), category: v.optional(v.string()), public: v.boolean() },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    let url = (a.url || "").trim().slice(0, 1000);
    if (!url) throw new ConvexError("Add the link address.");
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    const title = clean(a.title, 120) || url.replace(/^https?:\/\//, "").split("/")[0];
    const f = { title, url, category: clean(a.category, 40), public: a.public };
    if (a.id) { await assertOwner(ctx, a.id, u._id); await ctx.db.patch(a.id, f); return a.id; }
    const max = isPro(u) ? PRO_LIMITS.links : FREE_LIMITS.links;
    const n = (await ctx.db.query("links").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect()).length;
    if (n >= max) throw new ConvexError(`Your plan saves ${max} links.`);
    return await ctx.db.insert("links", { ownerId: u._id, clicks: 0, createdAt: Date.now(), ...f });
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("links") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    await assertOwner(ctx, id, u._id);
    await ctx.db.delete(id);
  },
});

export const publicGet = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const b = await ctx.db.query("businesses").withIndex("by_links_slug", (q) => q.eq("linksSlug", slug.toLowerCase())).unique();
    if (!b) return null;
    const links = await ctx.db.query("links").withIndex("by_owner", (q) => q.eq("ownerId", b.ownerId)).collect();
    return {
      name: b.name, phone: b.phone, bannerColor: b.bannerColor ?? "#2563EB",
      logoUrl: b.logoId ? await ctx.storage.getUrl(b.logoId) : null,
      links: links.filter((l) => l.public).sort((a, b) => a.createdAt - b.createdAt).map((l) => ({ id: l._id, title: l.title, url: l.url, category: l.category })),
    };
  },
});

export const click = mutation({
  args: { id: v.string() },
  handler: async (ctx, { id }) => {
    const nid = ctx.db.normalizeId("links", id);
    if (!nid) return;
    const l = await ctx.db.get(nid);
    if (l && l.public) await ctx.db.patch(nid, { clicks: l.clicks + 1 });
  },
});

export const trackOwn = mutation({
  args: { token: v.string(), id: v.id("links") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const l = await assertOwner(ctx, id, u._id);
    await ctx.db.patch(id, { clicks: l.clicks + 1 });
  },
});
