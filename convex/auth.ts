"use node";
// Password hashing runs in the Node runtime (scrypt). Sessions are random 256-bit tokens.
import { action, internalAction } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { scryptSync, randomBytes, timingSafeEqual } from "crypto";

function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  const h = scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${h}`;
}

function verifyPassword(pw: string, stored: string) {
  const [salt, h] = stored.split(":");
  if (!salt || !h) return false;
  const a = Buffer.from(h, "hex");
  const b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

function checkPassword(pw: string) {
  if (!pw || pw.length < 8) throw new ConvexError("Password must be at least 8 characters.");
  if (pw.length > 128) throw new ConvexError("Password is too long.");
}

function normEmail(e: string) {
  const email = (e || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ConvexError("Enter a valid email address.");
  return email;
}

export const signup = action({
  args: { name: v.string(), email: v.string(), password: v.string(), businessName: v.optional(v.string()) },
  handler: async (ctx, args): Promise<{ token: string }> => {
    const email = normEmail(args.email);
    const name = args.name.trim().slice(0, 80);
    if (!name) throw new ConvexError("Enter your name.");
    checkPassword(args.password);
    const token = randomBytes(32).toString("hex");
    await ctx.runMutation(internal.authInternal.createUser, {
      name,
      email,
      passwordHash: hashPassword(args.password),
      token,
      businessName: (args.businessName || "").trim().slice(0, 100) || `${name}'s Business`,
    });
    return { token };
  },
});

export const login = action({
  args: { email: v.string(), password: v.string() },
  handler: async (ctx, args): Promise<{ token: string }> => {
    const email = normEmail(args.email);
    await ctx.runMutation(internal.authInternal.checkAttempts, { email });
    const rec: any = await ctx.runQuery(internal.authInternal.getAuthRecord, { email });
    if (!rec || !verifyPassword(args.password, rec.passwordHash)) {
      await ctx.runMutation(internal.authInternal.failAttempt, { email });
      throw new ConvexError("Wrong email or password.");
    }
    if (rec.suspended) throw new ConvexError("This account is suspended. Contact support.");
    const token = randomBytes(32).toString("hex");
    await ctx.runMutation(internal.authInternal.createSession, { userId: rec._id, token, email });
    return { token };
  },
});

export const changePassword = action({
  args: { token: v.string(), current: v.string(), next: v.string() },
  handler: async (ctx, args) => {
    const rec: any = await ctx.runQuery(internal.authInternal.getAuthByToken, { token: args.token });
    if (!rec) throw new ConvexError("UNAUTHENTICATED");
    if (!verifyPassword(args.current, rec.passwordHash)) throw new ConvexError("Current password is wrong.");
    checkPassword(args.next);
    await ctx.runMutation(internal.authInternal.setPassword, {
      userId: rec._id,
      passwordHash: hashPassword(args.next),
      keepToken: args.token,
    });
    return { ok: true };
  },
});

export const requestReset = action({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const email = normEmail(args.email);
    const token = randomBytes(32).toString("hex");
    const created: any = await ctx.runMutation(internal.authInternal.createReset, { email, token });
    // Always respond the same way so attackers can't discover which emails exist
    if (!created) return { ok: true };
    const key = process.env.RESEND_API_KEY;
    const appUrl = process.env.APP_URL;
    const from = process.env.MAIL_FROM || "onboarding@resend.dev";
    if (!key || !appUrl) {
      console.warn("RESEND_API_KEY or APP_URL not set: reset email not sent.");
      return { ok: true };
    }
    const link = `${appUrl.replace(/\/$/, "")}/reset.html?t=${token}`;
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: email,
        subject: "Reset your password",
        html: `<p>Someone asked to reset the password for this account.</p>
               <p><a href="${link}">Set a new password</a> (link expires in 1 hour).</p>
               <p>If this wasn't you, ignore this email.</p>`,
      }),
    });
    return { ok: true };
  },
});

export const resetPassword = action({
  args: { token: v.string(), password: v.string() },
  handler: async (ctx, args) => {
    checkPassword(args.password);
    await ctx.runMutation(internal.authInternal.applyReset, {
      token: args.token,
      passwordHash: hashPassword(args.password),
    });
    return { ok: true };
  },
});

// Set a password from your own terminal (only the deployment owner can run internal functions):
// npx convex run auth:setPasswordFromCli '{"email":"you@example.com","password":"your-new-password"}'
export const setPasswordFromCli = internalAction({
  args: { email: v.string(), password: v.string() },
  handler: async (ctx, a): Promise<string> => {
    checkPassword(a.password);
    const rec: any = await ctx.runQuery(internal.authInternal.getAuthRecord, { email: normEmail(a.email) });
    if (!rec) throw new ConvexError("No account with that email. Sign up first.");
    await ctx.runMutation(internal.authInternal.setPassword, { userId: rec._id, passwordHash: hashPassword(a.password) });
    return "Password updated. Log in with the new password.";
  },
});
