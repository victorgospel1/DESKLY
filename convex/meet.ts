// Meet: video meetings over WebRTC. Rooms are joined with a room code (abc-defg-hij).
// Tallyo's server only passes the small connection messages between people ("signalling");
// the audio and video go directly between devices (or through a TURN relay if one is set up).
import { query, mutation, action, internalMutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { getUser, requireUser, clean } from "./lib";
import { membership } from "./teams";

const MAX_PEOPLE = 8;          // everyone connects to everyone, so keep rooms small
const ALIVE_MS = 25_000;       // a person counts as "in the room" if they've checked in within 25 s

function roomCode() {
  const c = "abcdefghijkmnopqrstuvwxyz"; const r = crypto.getRandomValues(new Uint8Array(10)); let s = "";
  r.forEach((b, i) => { s += c[b % c.length]; if (i === 2 || i === 6) s += "-"; });
  return s;
}
function secretKey() { return Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, "0")).join(""); }
const normCode = (c: string) => (c || "").trim().toLowerCase().replace(/\s+/g, "").replace(/^.*[?&]code=/, "").replace(/[^a-z-]/g, "");
async function roomByCode(ctx: any, code: string) {
  const c = normCode(code), dashed = c.includes("-") ? c : c.length === 10 ? `${c.slice(0, 3)}-${c.slice(3, 7)}-${c.slice(7)}` : c;
  return await ctx.db.query("meetRooms").withIndex("by_code", (q: any) => q.eq("code", dashed)).first();
}
async function peerAuth(ctx: any, peerId: any, secret: string) {
  const p = await ctx.db.get(peerId);
  if (!p || p.secret !== secret) throw new ConvexError("You're not in this meeting. Rejoin with the room code.");
  return p;
}
// A small profile photo (the browser shrinks it to about 160px before sending)
const okPhoto = (p: string) => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p) && p.length <= 60_000;
const alive = (p: any, now: number) => !p.left && now - p.lastSeen < ALIVE_MS;

// ---------- connection settings (STUN always; TURN relay if configured) ----------
export const ice = action({
  args: {},
  handler: async () => {
    const servers: any[] = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }];
    // Option 1: Cloudflare Calls TURN (set CLOUDFLARE_TURN_KEY_ID and CLOUDFLARE_TURN_API_TOKEN)
    const kid = process.env.CLOUDFLARE_TURN_KEY_ID, tok = process.env.CLOUDFLARE_TURN_API_TOKEN;
    if (kid && tok) {
      try {
        const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${kid}/credentials/generate`, { method: "POST", headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" }, body: JSON.stringify({ ttl: 86400 }) });
        if (r.ok) { const j: any = await r.json(); if (j.iceServers) servers.push(j.iceServers); }
      } catch {}
    }
    // Option 2: any TURN server with fixed details (set TURN_URLS, TURN_USERNAME, TURN_CREDENTIAL)
    if (process.env.TURN_URLS) servers.push({ urls: process.env.TURN_URLS.split(",").map((s) => s.trim()).filter(Boolean), username: process.env.TURN_USERNAME || "", credential: process.env.TURN_CREDENTIAL || "" });
    return { iceServers: servers, relay: servers.length > 1 };
  },
});

// ---------- rooms ----------
export const create = mutation({
  args: { token: v.string(), title: v.optional(v.string()), teamId: v.optional(v.id("teams")), allowGuests: v.optional(v.boolean()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    let teamName = "";
    if (a.teamId) { const m = await membership(ctx, a.teamId, u._id); if (!m) throw new ConvexError("You're not in that team."); teamName = (await ctx.db.get(a.teamId))?.name || ""; }
    let code = roomCode(); while (await ctx.db.query("meetRooms").withIndex("by_code", (q) => q.eq("code", code)).first()) code = roomCode();
    await ctx.db.insert("meetRooms", { code, hostId: u._id, title: clean(a.title, 80) || (teamName ? `${teamName} meeting` : `${u.name.split(" ")[0]}'s meeting`), teamId: a.teamId, allowGuests: a.allowGuests ?? true, createdAt: Date.now() });
    if (a.teamId) { // let the team know
      const list = await ctx.db.query("teamMembers").withIndex("by_team", (q) => q.eq("teamId", a.teamId!)).collect();
      for (const m of list) if (m.status === "active" && m.userId && m.userId !== u._id)
        await ctx.db.insert("notifications", { userId: m.userId, title: `${u.name} started a meeting`, body: `${teamName} · room code ${code}`, link: `meet.html?code=${code}`, read: false, createdAt: Date.now() });
    }
    return code;
  },
});

export const info = query({
  args: { code: v.string(), token: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const room = await roomByCode(ctx, a.code);
    if (!room) return null;
    const u: any = await getUser(ctx, a.token);
    const now = Date.now(), peers = (await ctx.db.query("meetPeers").withIndex("by_room", (q) => q.eq("roomId", room._id)).collect()).filter((p) => alive(p, now));
    const host: any = room.hostId ? await ctx.db.get(room.hostId) : null;
    return { code: room.code, title: room.title, host: host?.name || "", ended: !!room.endedAt, locked: !!room.locked, allowGuests: room.allowGuests, inRoom: peers.length, names: peers.slice(0, 6).map((p) => p.name),
      full: peers.length >= MAX_PEOPLE, me: u ? { name: u.name, isHost: u._id === room.hostId } : null };
  },
});

export const join = mutation({
  args: { code: v.string(), token: v.optional(v.string()), name: v.optional(v.string()), mic: v.boolean(), cam: v.boolean(), photo: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const room = await roomByCode(ctx, a.code);
    if (!room) throw new ConvexError("No meeting has that code. Check it and try again.");
    if (room.endedAt) throw new ConvexError("This meeting has ended.");
    const u: any = await getUser(ctx, a.token);
    if (!u && !room.allowGuests) throw new ConvexError("This meeting is for Deckly users only. Log in to join.");
    if (room.locked && !(u && u._id === room.hostId)) throw new ConvexError("The host has locked this meeting.");
    const now = Date.now(), peers = (await ctx.db.query("meetPeers").withIndex("by_room", (q) => q.eq("roomId", room._id)).collect()).filter((p) => alive(p, now));
    if (peers.length >= MAX_PEOPLE) throw new ConvexError(`This meeting is full (${MAX_PEOPLE} people).`);
    const name = clean(u?.name || a.name, 40) || "Guest";
    const secret = secretKey();
    const peerId = await ctx.db.insert("meetPeers", { roomId: room._id, secret, userId: u?._id, name, mic: a.mic, cam: a.cam, joinedAt: now, lastSeen: now });
    if (a.photo && okPhoto(a.photo)) await ctx.db.insert("meetPhotos", { roomId: room._id, peerId, photo: a.photo, createdAt: now });
    return { roomId: room._id, peerId, secret, others: peers.map((p) => p._id), isHost: !!u && u._id === room.hostId };
  },
});

// Live room state: who's here, their mic/camera, and the chat
export const state = query({
  args: { peerId: v.id("meetPeers"), secret: v.string(), tick: v.optional(v.number()) },
  handler: async (ctx, a) => {
    const me = await ctx.db.get(a.peerId);
    if (!me || me.secret !== a.secret) return null;
    const room: any = await ctx.db.get(me.roomId);
    const now = Date.now();
    const peers = (await ctx.db.query("meetPeers").withIndex("by_room", (q) => q.eq("roomId", me.roomId)).collect()).filter((p) => alive(p, now) || p._id === me._id);
    const chat = await ctx.db.query("meetChat").withIndex("by_room", (q) => q.eq("roomId", me.roomId)).order("desc").take(80);
    return { room: { code: room.code, title: room.title, locked: !!room.locked, ended: !!room.endedAt, hostId: room.hostId ?? null, createdAt: room.createdAt },
      peers: peers.map((p) => ({ id: p._id, name: p.name, mic: p.mic, cam: p.cam, screen: !!p.screen, hand: !!p.hand, host: !!p.userId && p.userId === room.hostId, me: p._id === me._id, joinedAt: p.joinedAt })),
      chat: chat.reverse().map((c) => ({ id: c._id, from: c.peerId, name: c.name, text: c.text, at: c.createdAt })) };
  },
});

// Profile photos of the people in the room (kept apart from the room state so heartbeats don't resend them)
export const photos = query({
  args: { peerId: v.id("meetPeers"), secret: v.string() },
  handler: async (ctx, a) => {
    const me = await ctx.db.get(a.peerId);
    if (!me || me.secret !== a.secret) return {};
    const out: Record<string, string> = {};
    for (const p of await ctx.db.query("meetPhotos").withIndex("by_room", (q) => q.eq("roomId", me.roomId)).collect()) out[p.peerId] = p.photo;
    return out;
  },
});
export const setPhoto = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string(), photo: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const me = await peerAuth(ctx, a.peerId, a.secret);
    if (a.photo && !okPhoto(a.photo)) throw new ConvexError("That photo couldn't be used. Try a JPG or PNG.");
    const old = await ctx.db.query("meetPhotos").withIndex("by_peer", (q) => q.eq("peerId", me._id)).first();
    if (old) await ctx.db.delete(old._id);
    if (a.photo) await ctx.db.insert("meetPhotos", { roomId: me.roomId, peerId: me._id, photo: a.photo, createdAt: Date.now() });
  },
});

// Connection messages waiting for me
export const inbox = query({
  args: { peerId: v.id("meetPeers"), secret: v.string() },
  handler: async (ctx, a) => {
    const me = await ctx.db.get(a.peerId);
    if (!me || me.secret !== a.secret) return [];
    const rows = await ctx.db.query("meetSignals").withIndex("by_to", (q) => q.eq("to", a.peerId)).take(200);
    return rows.map((s) => ({ id: s._id, from: s.from, kind: s.kind, payload: s.payload, at: s.createdAt }));
  },
});

export const signal = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string(), to: v.id("meetPeers"), kind: v.string(), payload: v.string() },
  handler: async (ctx, a) => {
    const me = await peerAuth(ctx, a.peerId, a.secret);
    const to = await ctx.db.get(a.to);
    if (!to || to.roomId !== me.roomId) return;
    if (!["offer", "answer", "ice", "bye"].includes(a.kind) || a.payload.length > 20000) throw new ConvexError("Bad signal.");
    await ctx.db.insert("meetSignals", { roomId: me.roomId, from: me._id, to: a.to, kind: a.kind, payload: a.payload, createdAt: Date.now() });
  },
});

export const ack = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string(), ids: v.array(v.id("meetSignals")) },
  handler: async (ctx, a) => {
    await peerAuth(ctx, a.peerId, a.secret);
    for (const id of a.ids.slice(0, 200)) { const s = await ctx.db.get(id); if (s && s.to === a.peerId) await ctx.db.delete(id); }
  },
});

export const beat = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string(), mic: v.optional(v.boolean()), cam: v.optional(v.boolean()), screen: v.optional(v.boolean()), hand: v.optional(v.boolean()) },
  handler: async (ctx, a) => {
    const me = await peerAuth(ctx, a.peerId, a.secret);
    const room: any = await ctx.db.get(me.roomId);
    if (!room || room.endedAt) return { ended: true };
    if (me.left) return { removed: true };
    const patch: any = { lastSeen: Date.now() };
    for (const k of ["mic", "cam", "screen", "hand"] as const) if (a[k] !== undefined) patch[k] = a[k];
    await ctx.db.patch(me._id, patch);
    return { ok: true };
  },
});

export const chat = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string(), text: v.string() },
  handler: async (ctx, a) => {
    const me = await peerAuth(ctx, a.peerId, a.secret);
    const text = clean(a.text, 600); if (!text) return;
    await ctx.db.insert("meetChat", { roomId: me.roomId, peerId: me._id, name: me.name, text, createdAt: Date.now() });
  },
});

export const leave = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string() },
  handler: async (ctx, a) => {
    const me = await ctx.db.get(a.peerId);
    if (!me || me.secret !== a.secret) return;
    await ctx.db.patch(me._id, { left: true, lastSeen: Date.now() });
    for (const s of await ctx.db.query("meetSignals").withIndex("by_to", (q) => q.eq("to", me._id)).collect()) await ctx.db.delete(s._id);
  },
});

// Host controls
async function hostOnly(ctx: any, peerId: any, secret: string) {
  const me = await peerAuth(ctx, peerId, secret);
  const room: any = await ctx.db.get(me.roomId);
  if (!room || !me.userId || me.userId !== room.hostId) throw new ConvexError("Only the host can do that.");
  return { me, room };
}
export const setLock = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string(), locked: v.boolean() },
  handler: async (ctx, a) => { const { room } = await hostOnly(ctx, a.peerId, a.secret); await ctx.db.patch(room._id, { locked: a.locked }); },
});
export const removePeer = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string(), target: v.id("meetPeers") },
  handler: async (ctx, a) => { const { room } = await hostOnly(ctx, a.peerId, a.secret); const t = await ctx.db.get(a.target); if (t && t.roomId === room._id) await ctx.db.patch(t._id, { left: true }); },
});
export const end = mutation({
  args: { peerId: v.id("meetPeers"), secret: v.string() },
  handler: async (ctx, a) => {
    const { room } = await hostOnly(ctx, a.peerId, a.secret);
    await ctx.db.patch(room._id, { endedAt: Date.now() });
    for (const p of await ctx.db.query("meetPeers").withIndex("by_room", (q) => q.eq("roomId", room._id)).collect()) if (!p.left) await ctx.db.patch(p._id, { left: true });
  },
});

// My meetings (for the Meet page)
export const mine = query({
  args: { token: v.string() },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const rooms = await ctx.db.query("meetRooms").withIndex("by_host", (q) => q.eq("hostId", u._id)).order("desc").take(12);
    const now = Date.now();
    return await Promise.all(rooms.map(async (r) => {
      const peers = (await ctx.db.query("meetPeers").withIndex("by_room", (q) => q.eq("roomId", r._id)).collect());
      return { code: r.code, title: r.title, createdAt: r.createdAt, ended: !!r.endedAt, live: peers.filter((p) => alive(p, now)).length, total: peers.length, teamId: r.teamId ?? null };
    }));
  },
});

// Housekeeping (cron): old connection messages and long-gone people
export const prune = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const sig = await ctx.db.query("meetSignals").filter((q) => q.lt(q.field("createdAt"), now - 10 * 60_000)).take(1000);
    for (const s of sig) await ctx.db.delete(s._id);
    const peers = await ctx.db.query("meetPeers").filter((q) => q.lt(q.field("lastSeen"), now - 24 * 3600_000)).take(500);
    for (const p of peers) { for (const ph of await ctx.db.query("meetPhotos").withIndex("by_peer", (q) => q.eq("peerId", p._id)).collect()) await ctx.db.delete(ph._id); await ctx.db.delete(p._id); }
  },
});
