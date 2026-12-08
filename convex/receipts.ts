import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean, isPro, toTrash } from "./lib";
import { FREE_LIMITS } from "./plans";

export const uploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    if (!isPro(u)) {
      const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0);
      const n = (await ctx.db.query("receipts").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).filter((q) => q.gte(q.field("createdAt"), start.getTime())).collect()).length;
      if (n >= FREE_LIMITS.receiptsPerMonth) throw new ConvexError(`Free plan saves ${FREE_LIMITS.receiptsPerMonth} receipts a month. Upgrade to Pro for unlimited.`);
    }
    return await ctx.storage.generateUploadUrl();
  },
});

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("receipts").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).order("desc").take(500);
    return await Promise.all(rows.map(async (r) => ({ ...r, url: await ctx.storage.getUrl(r.storageId) })));
  },
});

export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("receipts")),
    storageId: v.optional(v.id("_storage")),
    kind: v.string(),
    vendor: v.optional(v.string()),
    amount: v.optional(v.number()),
    category: v.optional(v.string()),
    date: v.number(),
    note: v.optional(v.string()),
    text: v.optional(v.string()),
    details: v.optional(v.any()),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    if (a.details !== undefined && JSON.stringify(a.details).length > 20000) throw new ConvexError("Too many details on this receipt.");
    const f: any = {
      kind: a.kind === "sale" ? "sale" : "expense",
      vendor: clean(a.vendor, 120), amount: a.amount && a.amount > 0 ? a.amount : undefined,
      category: clean(a.category, 60), date: a.date, note: clean(a.note, 500),
    };
    if (a.text !== undefined) f.text = clean(a.text, 6000);
    if (a.details !== undefined) f.details = a.details;
    if (a.id) { await assertOwner(ctx, a.id, u._id); await ctx.db.patch(a.id, f); return a.id; }
    if (!a.storageId) throw new ConvexError("Add a photo first.");
    return await ctx.db.insert("receipts", { ownerId: u._id, storageId: a.storageId, createdAt: Date.now(), ...f });
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("receipts") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const r = await assertOwner(ctx, id, u._id);
    if (r.entryId) { const e = await ctx.db.get(r.entryId); if (e) await ctx.db.patch(r.entryId, { receiptId: undefined }); }
    // the photo stays in storage while the receipt is in the recycle bin
    return await toTrash(ctx, u._id, u, "receipt", r, `Receipt${r.vendor ? ": " + r.vendor : ""}`, r.amount);
  },
});
