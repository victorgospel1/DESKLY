import { mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getUser, isOwnerEmail, DAY } from "./lib";

const VID = /^[a-z0-9]{10,40}$/;
const cut = (s: string | undefined, n: number) => (s || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);

// Heartbeat from every open page (website and app). Keeps the "online now" list fresh.
export const beat = mutation({
  args: { vid: v.string(), token: v.optional(v.string()), page: v.string(), title: v.optional(v.string()), device: v.optional(v.string()), view: v.optional(v.boolean()) },
  handler: async (ctx, a) => {
    if (!VID.test(a.vid)) return;
    const now = Date.now();
    const u: any = await getUser(ctx, a.token);
    if (u && u.role !== "admin" && isOwnerEmail(u.email)) await ctx.db.patch(u._id, { role: "admin" });
    const page = cut(a.page, 120) || "/", title = cut(a.title, 80), device = cut(a.device, 20);
    const row = await ctx.db.query("presence").withIndex("by_vid", (q) => q.eq("vid", a.vid)).unique();
    if (row) {
      if (!a.view && row.page === page && now - row.lastSeen < 15000 && (row.userId || null) === (u?._id || null)) return;
      await ctx.db.patch(row._id, { page, title, device: device || row.device, lastSeen: now, userId: u?._id ?? row.userId, views: row.views + (a.view ? 1 : 0) });
    } else {
      await ctx.db.insert("presence", { vid: a.vid, userId: u?._id, page, title, device, firstSeen: now, lastSeen: now, views: a.view ? 1 : 0 });
    }
    if (a.view) await ctx.db.insert("activity", { vid: a.vid, userId: u?._id, kind: "view", label: title || page, page, at: now });
  },
});

// Records an action ("Recorded a sale", "Played Chess"). Only a short label is kept, never the content.
export const log = mutation({
  args: { vid: v.string(), token: v.optional(v.string()), label: v.string(), page: v.optional(v.string()) },
  handler: async (ctx, a) => {
    if (!VID.test(a.vid)) return;
    const now = Date.now();
    const recent = await ctx.db.query("activity").withIndex("by_vid", (q) => q.eq("vid", a.vid).gt("at", now - 10000)).take(12);
    if (recent.length >= 12) return; // simple flood guard
    const u: any = await getUser(ctx, a.token);
    await ctx.db.insert("activity", { vid: a.vid, userId: u?._id, kind: "action", label: cut(a.label, 80), page: cut(a.page, 120) || undefined, at: now });
  },
});

// Keep the tables small: presence older than 2 days and activity older than 60 days are removed.
export const prune = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    for (const p of await ctx.db.query("presence").withIndex("by_lastSeen", (q) => q.lt("lastSeen", now - 2 * DAY)).take(1000)) await ctx.db.delete(p._id);
    for (const x of await ctx.db.query("activity").withIndex("by_at", (q) => q.lt("at", now - 60 * DAY)).take(2000)) await ctx.db.delete(x._id);
  },
});
