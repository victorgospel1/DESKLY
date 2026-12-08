import { ConvexError } from "convex/values";

export const DAY = 24 * 60 * 60 * 1000;

// The owner account. Logging in (or signing up) with one of these emails turns on the admin panel for that account.
// Add more owners with the Convex environment variable ADMIN_EMAILS (comma separated).
const OWNER_EMAILS: string[] = []; // owners now come only from the ADMIN_EMAILS environment variable
export function isOwnerEmail(email?: string | null) {
  const e = (email || "").trim().toLowerCase();
  if (!e) return false;
  const extra = (process.env.ADMIN_EMAILS || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
  return [...OWNER_EMAILS, ...extra].includes(e);
}

export async function getUser(ctx: any, token?: string | null) {
  if (!token) return null;
  const s = await ctx.db
    .query("sessions")
    .withIndex("by_token", (q: any) => q.eq("token", token))
    .unique();
  if (!s || s.expiresAt < Date.now()) return null;
  const u = await ctx.db.get(s.userId);
  if (!u || u.suspended) return null;
  return u;
}

export async function requireUser(ctx: any, token?: string | null) {
  const u = await getUser(ctx, token);
  if (!u) throw new ConvexError("UNAUTHENTICATED");
  // Lock mode: nothing can be read or changed until the lock code is entered
  if (u.locked) throw new ConvexError("LOCKED");
  return u;
}

export async function requireAdmin(ctx: any, token?: string | null) {
  const u = await requireUser(ctx, token);
  if (u.role !== "admin") throw new ConvexError("Admins only.");
  return u;
}

export function isPro(u: any) {
  return u.plan === "pro" && (u.planExpiresAt ?? 0) > Date.now();
}

export function dayKey(t = Date.now()) {
  return new Date(t).toISOString().slice(0, 10);
}

export function monthKey(t = Date.now()) {
  return new Date(t).toISOString().slice(0, 7);
}

export async function assertOwner(ctx: any, id: any, userId: any) {
  const doc = await ctx.db.get(id);
  if (!doc || doc.ownerId !== userId) throw new ConvexError("Not found.");
  return doc;
}

export function randomKey(len = 24) {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function clean(s?: string | null, max = 2000) {
  if (s === undefined || s === null) return undefined;
  const t = String(s).trim().slice(0, max);
  return t.length ? t : undefined;
}

export async function notify(ctx: any, userId: any, title: string, body: string, link?: string) {
  await ctx.db.insert("notifications", { userId, title, body, link, read: false, createdAt: Date.now() });
}

// ---------- activity history + recycle bin ----------
export async function audit(ctx: any, ownerId: any, actor: any, action: string, kind: string, label: string, amount?: number) {
  await ctx.db.insert("auditLog", { ownerId, actorId: actor?._id, actorName: actor?.name, action, kind, label: String(label || "").slice(0, 200), amount: typeof amount === "number" && isFinite(amount) ? amount : undefined, at: Date.now() });
}
// Move a document into the recycle bin (photos and files are kept until the bin is emptied)
export async function toTrash(ctx: any, ownerId: any, actor: any, kind: string, doc: any, label: string, amount?: number) {
  const { _id, _creationTime, ...data } = doc;
  const id = await ctx.db.insert("trash", { ownerId, kind, oldId: String(_id), label: String(label || "Item").slice(0, 200), amount: typeof amount === "number" ? amount : undefined,
    module: doc.module, data: JSON.stringify(data), deletedAt: Date.now(), deletedBy: actor?._id, deletedByName: actor?.name });
  await ctx.db.delete(_id);
  await audit(ctx, ownerId, actor, "delete", kind, label, amount);
  return id;
}
