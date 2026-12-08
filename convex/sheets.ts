import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean, isPro, toTrash } from "./lib";
import { FREE_LIMITS, PRO_LIMITS } from "./plans";
import { sharedAccess } from "./teams";

const MAX_BYTES = 900_000; // stay under Convex's 1 MB document limit

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("sheets").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect();
    return rows
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((s) => ({ _id: s._id, title: s.title, rows: s.rows, cols: s.cols, updatedAt: s.updatedAt, createdAt: s.createdAt, size: s.data.length }));
  },
});

export const get = query({
  args: { token: v.string(), id: v.id("sheets") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const s = await ctx.db.get(id);
    if (!s) throw new ConvexError("Not found.");
    const own = s.ownerId === u._id;
    // shared through a team: view or edit, depending on what the sharer allowed
    if (!own && !(await sharedAccess(ctx, u._id, id, "view"))) throw new ConvexError("Not found.");
    const owner: any = own ? u : await ctx.db.get(s.ownerId);
    return { ...s, readOnly: !own && !(await sharedAccess(ctx, u._id, id, "edit")), shared: !own, ownerName: own ? null : owner?.name ?? "",
      maxRows: isPro(owner) ? PRO_LIMITS.sheetRows : FREE_LIMITS.sheetRows };
  },
});

export const create = mutation({
  args: { token: v.string(), title: v.string(), data: v.optional(v.string()), rows: v.optional(v.number()), cols: v.optional(v.number()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    if (!isPro(u)) {
      const n = (await ctx.db.query("sheets").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect()).length;
      if (n >= FREE_LIMITS.sheets) throw new ConvexError(`Free plan keeps ${FREE_LIMITS.sheets} spreadsheets. Delete one or upgrade to Pro for unlimited.`);
    }
    const data = a.data ?? JSON.stringify({ cells: {} });
    if (data.length > MAX_BYTES) throw new ConvexError("This spreadsheet is too large to save. Split it into smaller sheets.");
    const maxRows = isPro(u) ? PRO_LIMITS.sheetRows : FREE_LIMITS.sheetRows;
    const now = Date.now();
    return await ctx.db.insert("sheets", {
      ownerId: u._id,
      title: clean(a.title, 120) || "Untitled spreadsheet",
      data,
      rows: Math.min(maxRows, Math.max(20, a.rows ?? 50)),
      cols: Math.min(52, Math.max(5, a.cols ?? 12)),
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const save = mutation({
  args: { token: v.string(), id: v.id("sheets"), data: v.string(), rows: v.number(), cols: v.number(), title: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const doc = await ctx.db.get(a.id);
    if (!doc) throw new ConvexError("Not found.");
    if (doc.ownerId !== u._id && !(await sharedAccess(ctx, u._id, a.id, "edit"))) throw new ConvexError("You have view-only access to this spreadsheet.");
    const sheetOwner: any = doc.ownerId === u._id ? u : await ctx.db.get(doc.ownerId);
    if (a.data.length > MAX_BYTES) throw new ConvexError("This spreadsheet is too large to save. Remove some rows or split it.");
    const maxRows = isPro(sheetOwner) ? PRO_LIMITS.sheetRows : FREE_LIMITS.sheetRows;
    if (a.rows > maxRows) throw new ConvexError(`Your plan allows ${maxRows} rows per sheet. Upgrade to Pro for ${PRO_LIMITS.sheetRows}.`);
    const patch: any = { data: a.data, rows: Math.max(1, a.rows), cols: Math.min(52, Math.max(1, a.cols)), updatedAt: Date.now() };
    if (a.title !== undefined) patch.title = clean(a.title, 120) || "Untitled spreadsheet";
    await ctx.db.patch(a.id, patch);
    return patch.updatedAt;
  },
});

export const duplicate = mutation({
  args: { token: v.string(), id: v.id("sheets") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const s = await assertOwner(ctx, id, u._id);
    if (!isPro(u)) {
      const n = (await ctx.db.query("sheets").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect()).length;
      if (n >= FREE_LIMITS.sheets) throw new ConvexError(`Free plan keeps ${FREE_LIMITS.sheets} spreadsheets. Upgrade to Pro for unlimited.`);
    }
    const now = Date.now();
    return await ctx.db.insert("sheets", { ownerId: u._id, title: (s.title + " (copy)").slice(0, 120), data: s.data, rows: s.rows, cols: s.cols, createdAt: now, updatedAt: now });
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("sheets") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const sh = await assertOwner(ctx, id, u._id);
    return await toTrash(ctx, u._id, u, "sheet", sh, `Spreadsheet: ${sh.title || "Untitled"}`);
  },
});
