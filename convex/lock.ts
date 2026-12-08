// Lock mode: press Ctrl+M and Tallyo greys out behind a lock screen until the lock code is entered.
// The lock lives on the server, so every tab and device locks together and no data loads while locked.
import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { getUser } from "./lib";

const MAX_TRIES = 5;          // wrong codes before a pause
const PAUSE_MS = 5 * 60_000;  // pause length after too many wrong codes

function hex(buf: ArrayBuffer) { return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join(""); }
async function sha(salt: string, code: string) { return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${code}`))); }
async function hashCode(code: string) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  return `${salt}:${await sha(salt, code)}`;
}
async function codeMatches(code: string, stored?: string) {
  if (!stored) return false;
  const [salt, h] = stored.split(":");
  if (!salt || !h) return false;
  const got = await sha(salt, code);
  let diff = got.length ^ h.length;
  for (let i = 0; i < Math.min(got.length, h.length); i++) diff |= got.charCodeAt(i) ^ h.charCodeAt(i);
  return diff === 0;
}
function checkCode(code: string) {
  const c = (code || "").trim();
  if (c.length < 4) throw new ConvexError("Use at least 4 characters for your lock code.");
  if (c.length > 32) throw new ConvexError("Keep the lock code under 32 characters.");
  return c;
}
async function signedIn(ctx: any, token: string) {
  const u = await getUser(ctx, token);
  if (!u) throw new ConvexError("UNAUTHENTICATED");
  return u;
}

// Live lock state for the signed-in user (watched by every open page)
export const state = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    const u = await getUser(ctx, token);
    if (!u) return null;
    return { hasCode: !!u.lockHash, enabled: !!u.lockEnabled, locked: !!u.locked, waitUntil: u.lockWaitUntil && u.lockWaitUntil > Date.now() ? u.lockWaitUntil : null };
  },
});

// Set or change the lock code. Changing an existing code needs the current one.
export const setCode = mutation({
  args: { token: v.string(), code: v.string(), current: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const u = await signedIn(ctx, a.token);
    if (u.locked) throw new ConvexError("LOCKED");
    if (u.lockHash && !(await codeMatches((a.current || "").trim(), u.lockHash))) throw new ConvexError("Your current lock code is wrong.");
    await ctx.db.patch(u._id, { lockHash: await hashCode(checkCode(a.code)), lockEnabled: u.lockHash ? u.lockEnabled : true, lockFails: 0 });
  },
});

// Turn the Ctrl+M shortcut on or off
export const setEnabled = mutation({
  args: { token: v.string(), enabled: v.boolean() },
  handler: async (ctx, a) => {
    const u = await signedIn(ctx, a.token);
    if (u.locked) throw new ConvexError("LOCKED");
    if (a.enabled && !u.lockHash) throw new ConvexError("Set a lock code first.");
    await ctx.db.patch(u._id, { lockEnabled: a.enabled });
  },
});

// Remove the lock code completely (needs the current code)
export const removeCode = mutation({
  args: { token: v.string(), current: v.string() },
  handler: async (ctx, a) => {
    const u = await signedIn(ctx, a.token);
    if (u.locked) throw new ConvexError("LOCKED");
    if (!(await codeMatches(a.current.trim(), u.lockHash))) throw new ConvexError("That lock code is wrong.");
    await ctx.db.patch(u._id, { lockHash: undefined, lockEnabled: false, locked: false, lockFails: 0, lockWaitUntil: undefined });
  },
});

// Lock now (Ctrl+M)
export const lock = mutation({
  args: { token: v.string() },
  handler: async (ctx, a) => {
    const u = await signedIn(ctx, a.token);
    if (!u.lockHash) throw new ConvexError("Set a lock code in Lock & privacy first.");
    if (!u.lockEnabled) throw new ConvexError("Lock mode is switched off. Turn it on in Lock & privacy.");
    await ctx.db.patch(u._id, { locked: true });
    return true;
  },
});

// Unlock with the code. Five wrong tries pauses unlocking for five minutes.
export const unlock = mutation({
  args: { token: v.string(), code: v.string() },
  handler: async (ctx, a) => {
    const u = await signedIn(ctx, a.token);
    if (!u.locked) return { ok: true };
    const now = Date.now();
    if (u.lockWaitUntil && u.lockWaitUntil > now) return { ok: false, waitUntil: u.lockWaitUntil, left: 0 };
    if (await codeMatches(a.code.trim(), u.lockHash)) {
      await ctx.db.patch(u._id, { locked: false, lockFails: 0, lockWaitUntil: undefined });
      return { ok: true };
    }
    const fails = (u.lockFails || 0) + 1;
    if (fails >= MAX_TRIES) { await ctx.db.patch(u._id, { lockFails: 0, lockWaitUntil: now + PAUSE_MS }); return { ok: false, waitUntil: now + PAUSE_MS, left: 0 }; }
    await ctx.db.patch(u._id, { lockFails: fails });
    return { ok: false, left: MAX_TRIES - fails };
  },
});
