import { query, mutation, internalMutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireAdmin, isPro, DAY, notify, clean } from "./lib";
import { getPrices, DEFAULT_PRICES } from "./plans";
import { applyCore } from "./billingInternal";

export const stats = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const users = await ctx.db.query("users").collect();
    const payments = await ctx.db.query("payments").collect();
    const ok = payments.filter((p) => p.status === "success");
    const since = Date.now() - 30 * DAY;
    const entries = await ctx.db.query("entries").collect();
    const usage = await ctx.db.query("usage").collect();
    const toolTotals: Record<string, number> = {};
    for (const r of usage) toolTotals[r.tool] = (toolTotals[r.tool] ?? 0) + r.count;
    const signups: Record<string, number> = {};
    for (const u of users) if (u.createdAt > since) { const k = new Date(u.createdAt).toISOString().slice(0, 10); signups[k] = (signups[k] ?? 0) + 1; }
    return {
      users: users.length,
      pro: users.filter(isPro).length,
      newUsers30: users.filter((u) => u.createdAt > since).length,
      revenueAll: ok.reduce((s, p) => s + p.amount, 0) / 100,
      revenue30: ok.filter((p) => p.createdAt > since).reduce((s, p) => s + p.amount, 0) / 100,
      counts: {
        "Ledger entries": entries.length,
        Orders: (await ctx.db.query("orders").collect()).length,
        Receipts: (await ctx.db.query("receipts").collect()).length,
        Spreadsheets: (await ctx.db.query("sheets").collect()).length,
        "Saved links": (await ctx.db.query("links").collect()).length,
        "Job records": (await ctx.db.query("records").collect()).length,
      },
      toolTotals,
      signups,
      revenueDaily: (() => { const r: Record<string, number> = {}; for (const p of ok) if (p.createdAt > since) { const k = new Date(p.createdAt).toISOString().slice(0, 10); r[k] = (r[k] ?? 0) + p.amount / 100; } return r; })(),
      plans: { free: users.length - users.filter(isPro).length, pro: users.filter(isPro).length },
      professions: await (async () => { const out: Record<string, number> = {}; for (const b of await ctx.db.query("businesses").collect()) if (b.profession) out[b.profession] = (out[b.profession] ?? 0) + 1; return out; })(),
      openTickets: (await ctx.db.query("support").withIndex("by_status", (q) => q.eq("status", "open")).collect()).length,
    };
  },
});

export const users = query({
  args: { token: v.string(), search: v.optional(v.string()) },
  handler: async (ctx, { token, search }) => {
    await requireAdmin(ctx, token);
    const s = (search || "").toLowerCase();
    const all = await ctx.db.query("users").order("desc").collect();
    const biz = new Map((await ctx.db.query("businesses").collect()).map((b) => [String(b.ownerId), b]));
    const seen = new Map<string, number>();
    for (const p of await ctx.db.query("presence").withIndex("by_lastSeen", (q) => q.gt("lastSeen", Date.now() - 30 * DAY)).collect()) if (p.userId) seen.set(String(p.userId), Math.max(seen.get(String(p.userId)) || 0, p.lastSeen));
    return all
      .filter((u) => { const b = biz.get(String(u._id)); return !s || u.email.includes(s) || u.name.toLowerCase().includes(s) || (b?.name || "").toLowerCase().includes(s); })
      .slice(0, 500)
      .map(({ passwordHash, ...u }) => { const b = biz.get(String(u._id)); return { ...u, activePro: isPro(u), business: b?.name ?? null, profession: b?.profession ?? null, lastSeen: seen.get(String(u._id)) ?? null }; });
  },
});

export const setPlan = mutation({
  args: { token: v.string(), userId: v.id("users"), days: v.number() },
  handler: async (ctx, { token, userId, days }) => {
    await requireAdmin(ctx, token);
    const u = await ctx.db.get(userId);
    if (!u) throw new ConvexError("User not found.");
    if (days <= 0) return await ctx.db.patch(userId, { plan: "free", planExpiresAt: undefined });
    const base = Math.max(Date.now(), u.planExpiresAt ?? 0);
    await ctx.db.patch(userId, { plan: "pro", planExpiresAt: base + days * DAY });
    await notify(ctx, userId, "Pro activated", `An admin gave you ${days} days of Pro.`, "app/billing.html");
  },
});

export const addCredits = mutation({
  args: { token: v.string(), userId: v.id("users"), amount: v.number() },
  handler: async (ctx, { token, userId, amount }) => {
    await requireAdmin(ctx, token);
    const u = await ctx.db.get(userId);
    if (!u) throw new ConvexError("User not found.");
    await ctx.db.patch(userId, { credits: Math.max(0, u.credits + Math.round(amount)) });
  },
});

export const setSuspended = mutation({
  args: { token: v.string(), userId: v.id("users"), suspended: v.boolean() },
  handler: async (ctx, { token, userId, suspended }) => {
    const admin = await requireAdmin(ctx, token);
    if (admin._id === userId) throw new ConvexError("You can't suspend yourself.");
    await ctx.db.patch(userId, { suspended });
    if (suspended) {
      const s = await ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", userId)).collect();
      for (const x of s) await ctx.db.delete(x._id);
    }
  },
});

export const payments = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const rows = await ctx.db.query("payments").order("desc").take(300);
    const out = [];
    for (const p of rows) {
      if (p.status === "pending" && p.method !== "transfer" && Date.now() - p.createdAt > 3 * 3600_000) continue; // checkout opened and abandoned
      const u = await ctx.db.get(p.userId);
      out.push({ ...p, email: u?.email ?? "deleted", name: u?.name ?? "", proofUrl: p.proofId ? await ctx.storage.getUrl(p.proofId) : null });
    }
    return out;
  },
});

// Bank transfers: the owner confirms the money arrived, then Tallyo gives the user what they paid for
export const confirmTransfer = mutation({
  args: { token: v.string(), paymentId: v.id("payments"), approve: v.boolean(), note: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const admin = await requireAdmin(ctx, a.token);
    const p = await ctx.db.get(a.paymentId);
    if (!p || p.method !== "transfer") throw new ConvexError("Payment not found.");
    if (p.status === "success") return { status: "success" };
    if (!["review", "awaiting"].includes(p.status)) throw new ConvexError("This payment is already closed.");
    if (a.approve) {
      await ctx.db.patch(p._id, { channel: "direct_transfer", ...(a.note ? { note: a.note.slice(0, 300) } : {}) });
      return await applyCore(ctx, { reference: p.reference, amountPaid: p.amount, source: "admin", adminId: admin._id });
    }
    await ctx.db.patch(p._id, { status: "rejected", reviewedAt: Date.now(), reviewedBy: admin._id, note: (a.note || "").slice(0, 300) || undefined });
    await notify(ctx, p.userId, "Transfer not confirmed", `We couldn't find your transfer ${p.reference}.${a.note ? " " + a.note.slice(0, 200) : ""} Reply from Help if you think this is a mistake.`, "app/billing.html");
    return { status: "rejected" };
  },
});

export const getBank = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    return {
      bank: (await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "bank")).unique())?.value ?? null,
      paystack: !!process.env.PAYSTACK_SECRET_KEY, appUrl: !!process.env.APP_URL,
      webhook: (process.env.CONVEX_SITE_URL || "") + "/paystack/webhook",
    };
  },
});

export const setBank = mutation({
  args: { token: v.string(), bankName: v.string(), accountNumber: v.string(), accountName: v.string(), note: v.optional(v.string()) },
  handler: async (ctx, a) => {
    await requireAdmin(ctx, a.token);
    const acct = a.accountNumber.replace(/\s/g, "");
    if (acct && !/^\d{10}$/.test(acct)) throw new ConvexError("A Nigerian account number has 10 digits.");
    const value = { bankName: a.bankName.trim().slice(0, 60), accountNumber: acct, accountName: a.accountName.trim().slice(0, 80), note: (a.note || "").trim().slice(0, 200) };
    const row = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "bank")).unique();
    if (row) await ctx.db.patch(row._id, { value }); else await ctx.db.insert("settings", { key: "bank", value });
  },
});

export const tickets = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    return await ctx.db.query("support").order("desc").take(200);
  },
});

export const replyTicket = mutation({
  args: { token: v.string(), id: v.id("support"), reply: v.string(), close: v.boolean() },
  handler: async (ctx, { token, id, reply, close }) => {
    await requireAdmin(ctx, token);
    const t = await ctx.db.get(id);
    if (!t) throw new ConvexError("Ticket not found.");
    await ctx.db.patch(id, { reply: clean(reply, 3000), status: close ? "closed" : "open" });
    if (t.userId && reply.trim()) await notify(ctx, t.userId, "Support replied", reply.trim().slice(0, 200), "app/help.html");
  },
});

export const getPricesAdmin = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    return await getPrices(ctx);
  },
});

export const setPrices = mutation({
  args: { token: v.string(), prices: v.any() },
  handler: async (ctx, { token, prices }) => {
    await requireAdmin(ctx, token);
    const value: Record<string, { amount: number; label: string }> = {};
    for (const k of Object.keys(DEFAULT_PRICES)) {
      const p = prices?.[k];
      if (!p) continue;
      const naira = Number(p.naira);
      if (!(naira >= 100)) throw new ConvexError(`Price for ${k} must be at least ₦100.`);
      value[k] = { amount: Math.round(naira * 100), label: clean(p.label, 60) || DEFAULT_PRICES[k].label };
    }
    const row = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "prices")).unique();
    if (row) await ctx.db.patch(row._id, { value });
    else await ctx.db.insert("settings", { key: "prices", value });
  },
});

// ---------- Pop-up ads ----------
export const listAds = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const ads = await ctx.db.query("ads").order("desc").collect();
    const out = [];
    for (const a of ads) {
      const ev = await ctx.db.query("adEvents").withIndex("by_ad", (q) => q.eq("adId", a._id)).collect();
      const n = (k: string) => ev.filter((e) => e.kind === k).length;
      const views = n("view"), clicks = n("click");
      out.push({ ...a, imageUrl: a.imageId ? await ctx.storage.getUrl(a.imageId) : null, videoSrc: a.videoId ? await ctx.storage.getUrl(a.videoId) : a.videoUrl ?? null,
        stats: { views, reach: new Set(ev.filter((e) => e.kind === "view").map((e) => e.vid)).size, clicks, skips: n("skip"), completes: n("complete"),
          ctr: views ? Math.round((clicks / views) * 1000) / 10 : 0, site: ev.filter((e) => e.kind === "view" && e.where === "site").length, app: ev.filter((e) => e.kind === "view" && e.where === "app").length } });
    }
    return out;
  },
});

// Daily views and clicks for the last 14 days, for one ad or all ads
export const adDaily = query({
  args: { token: v.string(), adId: v.optional(v.id("ads")) },
  handler: async (ctx, a) => {
    await requireAdmin(ctx, a.token);
    const since = Date.now() - 14 * DAY;
    const ev = a.adId ? await ctx.db.query("adEvents").withIndex("by_ad", (q) => q.eq("adId", a.adId!).gt("at", since)).collect()
      : (await ctx.db.query("adEvents").collect()).filter((e) => e.at > since);
    const days: { d: string; views: number; clicks: number }[] = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * DAY).toISOString().slice(0, 10); days.push({ d, views: 0, clicks: 0 }); }
    for (const e of ev) { const d = new Date(e.at).toISOString().slice(0, 10), row = days.find((x) => x.d === d); if (row) { if (e.kind === "view") row.views++; if (e.kind === "click") row.clicks++; } }
    return days;
  },
});

export const adUploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => { await requireAdmin(ctx, token); return await ctx.storage.generateUploadUrl(); },
});

export const saveAd = mutation({
  args: { token: v.string(), id: v.optional(v.id("ads")), title: v.string(), body: v.string(), ctaLabel: v.optional(v.string()), ctaUrl: v.optional(v.string()), imageId: v.optional(v.id("_storage")), videoId: v.optional(v.id("_storage")), videoUrl: v.optional(v.string()), clearVideo: v.optional(v.boolean()), placement: v.optional(v.string()),
    audience: v.optional(v.string()), startAt: v.optional(v.union(v.number(), v.null())), endAt: v.optional(v.union(v.number(), v.null())), maxShows: v.optional(v.number()), gapHours: v.optional(v.number()) },
  handler: async (ctx, a) => {
    await requireAdmin(ctx, a.token);
    const title = clean(a.title, 120);
    if (!title) throw new ConvexError("Add a title.");
    let ctaUrl = clean(a.ctaUrl, 500);
    if (ctaUrl && !/^(https?:\/\/|\/|[a-z0-9-]+\.html)/i.test(ctaUrl)) ctaUrl = "https://" + ctaUrl;
    const f: any = { title, body: clean(a.body, 600) ?? "", ctaLabel: clean(a.ctaLabel, 40), ctaUrl };
    if (a.imageId) f.imageId = a.imageId;
    if (a.videoId) f.videoId = a.videoId;
    const vu = clean(a.videoUrl, 500);
    if (vu !== undefined) { if (vu && !/^https:\/\//i.test(vu) && !/^media\/[\w\-\/]+\.(html?|mp4|webm)$/i.test(vu)) throw new ConvexError("Video link must start with https:// or be a file in your media folder, like media/ads/tallyo-ad.html"); f.videoUrl = vu || undefined; }
    if (a.clearVideo) { f.videoId = undefined; f.videoUrl = undefined; }
    if (a.placement && ["both", "site", "app"].includes(a.placement)) f.placement = a.placement;
    if (a.audience && ["all", "visitors", "free"].includes(a.audience)) f.audience = a.audience;
    if (a.startAt !== undefined) f.startAt = a.startAt ?? undefined;
    if (a.endAt !== undefined) f.endAt = a.endAt ?? undefined;
    if (a.maxShows !== undefined) f.maxShows = Math.max(1, Math.min(20, Math.round(a.maxShows)));
    if (a.gapHours !== undefined) f.gapHours = Math.max(0, Math.min(168, a.gapHours));
    if (a.id) return await ctx.db.patch(a.id, f);
    return await ctx.db.insert("ads", { ...f, active: false, createdAt: Date.now() });
  },
});

// Several ads can be live together. Each one shows to every free user at most twice, 1 hour apart, with 10 minutes between ads.
export const setAdActive = mutation({
  args: { token: v.string(), id: v.id("ads"), active: v.boolean() },
  handler: async (ctx, { token, id, active }) => {
    await requireAdmin(ctx, token);
    await ctx.db.patch(id, { active });
  },
});

export const deleteAd = mutation({
  args: { token: v.string(), id: v.id("ads") },
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    const a = await ctx.db.get(id);
    if (a?.imageId) await ctx.storage.delete(a.imageId);
    if (a?.videoId) await ctx.storage.delete(a.videoId);
    for (const x of (await ctx.db.query("adViews").collect()).filter((x) => x.adId === id)) await ctx.db.delete(x._id);
    for (const x of await ctx.db.query("adEvents").withIndex("by_ad", (q) => q.eq("adId", id)).collect()) await ctx.db.delete(x._id);
    await ctx.db.delete(id);
  },
});

// Run once from your terminal to make yourself admin:
// npx convex run admin:makeAdmin '{"email":"you@example.com"}'
export const makeAdmin = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const u = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email.toLowerCase().trim())).unique();
    if (!u) throw new Error("No user with that email. Sign up first.");
    await ctx.db.patch(u._id, { role: "admin" });
    return "done";
  },
});

// ---------- Live: who is online and what they're doing ----------
const ONLINE_MS = 90 * 1000;
async function who(ctx: any, userId: any) {
  if (!userId) return null;
  const u = await ctx.db.get(userId);
  if (!u) return null;
  const b = await ctx.db.query("businesses").withIndex("by_owner", (q: any) => q.eq("ownerId", u._id)).first();
  return { _id: u._id, name: u.name, email: u.email, plan: u.plan, business: b?.name ?? null, profession: b?.profession ?? null };
}
export const live = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const now = Date.now();
    const on = await ctx.db.query("presence").withIndex("by_lastSeen", (q) => q.gt("lastSeen", now - ONLINE_MS)).collect();
    const today = await ctx.db.query("presence").withIndex("by_lastSeen", (q) => q.gt("lastSeen", now - 24 * 3600e3)).collect();
    const users = new Map<string, any>();
    const getWho = async (id: any) => { if (!id) return null; const k = String(id); if (!users.has(k)) users.set(k, await who(ctx, id)); return users.get(k); };
    const online = [];
    for (const p of on.sort((a, b) => b.lastSeen - a.lastSeen)) online.push({ vid: p.vid, page: p.page, title: p.title, device: p.device, since: p.firstSeen, lastSeen: p.lastSeen, views: p.views, user: await getWho(p.userId) });
    const feed = [];
    for (const x of await ctx.db.query("activity").withIndex("by_at").order("desc").take(120)) feed.push({ ...x, user: await getWho(x.userId) });
    const pages: Record<string, number> = {};
    for (const p of on) pages[p.title || p.page] = (pages[p.title || p.page] || 0) + 1;
    return {
      online, feed, pages,
      counts: { online: on.length, signedIn: on.filter((p) => p.userId).length, visitors: on.filter((p) => !p.userId).length, today: today.length, todaySignedIn: new Set(today.filter((p) => p.userId).map((p) => String(p.userId))).size },
      now,
    };
  },
});
export const userActivity = query({
  args: { token: v.string(), userId: v.optional(v.id("users")), vid: v.optional(v.string()) },
  handler: async (ctx, a) => {
    await requireAdmin(ctx, a.token);
    const rows = a.userId
      ? await ctx.db.query("activity").withIndex("by_user", (q) => q.eq("userId", a.userId)).order("desc").take(200)
      : a.vid ? await ctx.db.query("activity").withIndex("by_vid", (q) => q.eq("vid", a.vid!)).order("desc").take(200) : [];
    const user = a.userId ? await who(ctx, a.userId) : null;
    let usage = null;
    if (a.userId) {
      const recs = await ctx.db.query("records").withIndex("by_owner", (q: any) => q.eq("ownerId", a.userId)).collect();
      const by: Record<string, number> = {}; for (const r of recs as any[]) by[r.module] = (by[r.module] || 0) + 1;
      const entries = await ctx.db.query("entries").withIndex("by_owner_date", (q: any) => q.eq("ownerId", a.userId)).collect();
      usage = { records: by, entries: (entries as any[]).length };
    }
    return { user, rows, usage };
  },
});

// ---------- Announcements & broadcast ----------
export const getAnnouncement = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => { await requireAdmin(ctx, token); return (await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "announcement")).unique())?.value ?? null; },
});
export const setAnnouncement = mutation({
  args: { token: v.string(), text: v.string(), link: v.optional(v.string()), linkLabel: v.optional(v.string()), tone: v.optional(v.string()), where: v.optional(v.string()), active: v.boolean() },
  handler: async (ctx, a) => {
    await requireAdmin(ctx, a.token);
    const value = { text: clean(a.text, 200) ?? "", link: clean(a.link, 300), linkLabel: clean(a.linkLabel, 30), tone: ["blue", "yellow", "ink"].includes(a.tone || "") ? a.tone : "blue", where: ["both", "site", "app"].includes(a.where || "") ? a.where : "both", active: a.active && !!clean(a.text, 200), updatedAt: Date.now() };
    const row = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "announcement")).unique();
    if (row) await ctx.db.patch(row._id, { value }); else await ctx.db.insert("settings", { key: "announcement", value });
  },
});
// Sends an in-app notification to every user (or only free / only Pro users)
export const broadcast = mutation({
  args: { token: v.string(), title: v.string(), body: v.string(), link: v.optional(v.string()), to: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const me = await requireAdmin(ctx, a.token);
    const title = clean(a.title, 80), body = clean(a.body, 400);
    if (!title || !body) throw new ConvexError("Add a title and a message.");
    let users = await ctx.db.query("users").collect();
    if (a.to === "free") users = users.filter((u) => !isPro(u)); else if (a.to === "pro") users = users.filter(isPro);
    users = users.filter((u) => !u.suspended).slice(0, 5000);
    for (const u of users) await notify(ctx, u._id, title, body, clean(a.link, 300));
    const sent = { title, body, link: clean(a.link, 300), to: a.to || "all", count: users.length, at: Date.now(), by: me.name };
    const row = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "broadcasts")).unique();
    const list = [sent, ...((row?.value as any[]) || [])].slice(0, 20);
    if (row) await ctx.db.patch(row._id, { value: list }); else await ctx.db.insert("settings", { key: "broadcasts", value: list });
    return users.length;
  },
});
export const broadcasts = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => { await requireAdmin(ctx, token); return ((await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "broadcasts")).unique())?.value as any[]) || []; },
});
// Send one user a notification
export const notifyUser = mutation({
  args: { token: v.string(), userId: v.id("users"), title: v.string(), body: v.string() },
  handler: async (ctx, a) => { await requireAdmin(ctx, a.token); const t = clean(a.title, 80), b = clean(a.body, 400); if (!t || !b) throw new ConvexError("Add a title and a message."); await notify(ctx, a.userId, t, b); },
});

// Remove admin rights from an account (use after you stop using an old owner email).
// npx convex run admin:removeAdmin '{"email":"old@example.com"}'
export const removeAdmin = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const u = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email.toLowerCase().trim())).unique();
    if (!u) throw new Error("No user with that email.");
    await ctx.db.patch(u._id, { role: "user" });
    return "done";
  },
});
