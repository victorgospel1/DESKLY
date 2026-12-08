import { internalMutation, internalQuery } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { DAY, notify, isOwnerEmail } from "./lib";
import { WELCOME_CREDITS } from "./plans";

const SESSION_DAYS = 30;
const MAX_ATTEMPTS = 5;
const WINDOW = 15 * 60 * 1000;

export const createUser = internalMutation({
  args: { name: v.string(), email: v.string(), passwordHash: v.string(), token: v.string(), businessName: v.string() },
  handler: async (ctx, a) => {
    const exists = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", a.email)).unique();
    if (exists) throw new ConvexError("An account with this email already exists. Log in instead.");
    const userId = await ctx.db.insert("users", {
      email: a.email,
      name: a.name,
      passwordHash: a.passwordHash,
      role: isOwnerEmail(a.email) ? "admin" : "user",
      plan: "free",
      credits: WELCOME_CREDITS,
      suspended: false,
      createdAt: Date.now(),
    });
    await ctx.db.insert("businesses", { ownerId: userId, name: a.businessName, currency: "NGN" });
    await ctx.db.insert("sessions", { userId, token: a.token, expiresAt: Date.now() + SESSION_DAYS * DAY });
    await notify(ctx, userId, "Welcome aboard", `You have ${WELCOME_CREDITS} free credits for the AI assistant and receipt reading.`, "app/dashboard.html");
    return userId;
  },
});

export const getAuthRecord = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, { email }) =>
    await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).unique(),
});

export const getAuthByToken = internalQuery({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const s = await ctx.db.query("sessions").withIndex("by_token", (q) => q.eq("token", token)).unique();
    if (!s || s.expiresAt < Date.now()) return null;
    return await ctx.db.get(s.userId);
  },
});

export const checkAttempts = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const r = await ctx.db.query("loginAttempts").withIndex("by_email", (q) => q.eq("email", email)).unique();
    if (r && Date.now() - r.windowStart < WINDOW && r.count >= MAX_ATTEMPTS) {
      throw new ConvexError("Too many failed attempts. Try again in 15 minutes.");
    }
  },
});

export const failAttempt = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const r = await ctx.db.query("loginAttempts").withIndex("by_email", (q) => q.eq("email", email)).unique();
    if (!r) return await ctx.db.insert("loginAttempts", { email, count: 1, windowStart: Date.now() });
    if (Date.now() - r.windowStart > WINDOW) return await ctx.db.patch(r._id, { count: 1, windowStart: Date.now() });
    await ctx.db.patch(r._id, { count: r.count + 1 });
  },
});

export const createSession = internalMutation({
  args: { userId: v.id("users"), token: v.string(), email: v.string() },
  handler: async (ctx, a) => {
    await ctx.db.insert("sessions", { userId: a.userId, token: a.token, expiresAt: Date.now() + SESSION_DAYS * DAY });
    const u = await ctx.db.get(a.userId);
    if (u && u.role !== "admin" && isOwnerEmail(u.email)) await ctx.db.patch(a.userId, { role: "admin" });
    // Logging in with the account password releases lock mode (the "forgot my code" route)
    if (u && u.locked) await ctx.db.patch(a.userId, { locked: false, lockFails: 0, lockWaitUntil: undefined });
    const r = await ctx.db.query("loginAttempts").withIndex("by_email", (q) => q.eq("email", a.email)).unique();
    if (r) await ctx.db.delete(r._id);
  },
});

export const setPassword = internalMutation({
  args: { userId: v.id("users"), passwordHash: v.string(), keepToken: v.optional(v.string()) },
  handler: async (ctx, a) => {
    await ctx.db.patch(a.userId, { passwordHash: a.passwordHash });
    // Sign out every other device
    const sessions = await ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", a.userId)).collect();
    for (const s of sessions) if (s.token !== a.keepToken) await ctx.db.delete(s._id);
  },
});

export const createReset = internalMutation({
  args: { email: v.string(), token: v.string() },
  handler: async (ctx, a) => {
    const u = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", a.email)).unique();
    if (!u) return false;
    await ctx.db.insert("resetTokens", { userId: u._id, token: a.token, expiresAt: Date.now() + 60 * 60 * 1000, used: false });
    return true;
  },
});

export const applyReset = internalMutation({
  args: { token: v.string(), passwordHash: v.string() },
  handler: async (ctx, a) => {
    const r = await ctx.db.query("resetTokens").withIndex("by_token", (q) => q.eq("token", a.token)).unique();
    if (!r || r.used || r.expiresAt < Date.now()) throw new ConvexError("This reset link is invalid or has expired. Request a new one.");
    await ctx.db.patch(r._id, { used: true });
    await ctx.db.patch(r.userId, { passwordHash: a.passwordHash });
    const sessions = await ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", r.userId)).collect();
    for (const s of sessions) await ctx.db.delete(s._id);
  },
});
