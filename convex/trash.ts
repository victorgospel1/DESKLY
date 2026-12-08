import { query, mutation, internalMutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, audit, DAY } from "./lib";
import { moveStock } from "./ledger";

const TABLE: Record<string, string> = { entry: "entries", record: "records", customer: "customers", product: "products", receipt: "receipts", order: "orders", sheet: "sheets", file: "files" };
export const KEEP_DAYS = 30;

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("trash").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).order("desc").take(300);
    return rows.map(({ data, ...r }) => ({ ...r, purgeAt: r.deletedAt + KEEP_DAYS * DAY }));
  },
});

// Put a deleted item back and reconnect anything that pointed at it
export const restore = mutation({
  args: { token: v.string(), id: v.id("trash") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const t = await ctx.db.get(id);
    if (!t || t.ownerId !== u._id) throw new ConvexError("That item is no longer in the recycle bin.");
    const table = TABLE[t.kind]; if (!table) throw new ConvexError("This item can't be restored.");
    const data = JSON.parse(t.data);
    // links to things that were deleted since can't be restored; drop them so the insert stays valid
    for (const k of ["partyId", "receiptId", "entryId", "customerId", "orderId", "productId"]) if (data[k] && !(await ctx.db.get(data[k]))) delete data[k];
    // a client that was deleted and restored gets a new id: reconnect by name
    const who = data.party || data.customerName;
    if (who && !data.partyId && !data.customerId && (t.kind === "entry" || t.kind === "record" || t.kind === "order")) {
      const c = (await ctx.db.query("customers").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect()).find((x: any) => x.name.toLowerCase() === String(who).toLowerCase());
      if (c) { if (t.kind === "order") data.customerId = c._id; else data.partyId = c._id; }
    }
    if (t.kind === "file") return await restoreFiles(ctx, u, t, data, id);
    const newId = await ctx.db.insert(table as any, { ...data, ownerId: u._id });
    if (t.kind === "entry" && data.receiptId) await ctx.db.patch(data.receiptId, { entryId: newId });
    if (t.kind === "entry") await moveStock(ctx, u._id, data, 1); // a restored sale takes its items out of stock again
    if (t.kind === "receipt" && data.entryId) await ctx.db.patch(data.entryId, { receiptId: newId });
    if (t.kind === "record") { const files = (await ctx.db.query("files").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect()).filter((f: any) => f.recordId === t.oldId); for (const f of files) await ctx.db.patch(f._id, { recordId: newId }); }
    if (t.kind === "customer") { const es = (await ctx.db.query("entries").withIndex("by_owner_date", (q) => q.eq("ownerId", u._id)).collect()).filter((e: any) => e.partyId === t.oldId); for (const e of es) await ctx.db.patch(e._id, { partyId: newId as any }); }
    await ctx.db.delete(id);
    await audit(ctx, u._id, u, "restore", t.kind, t.label, t.amount);
    return { id: newId, kind: t.kind };
  },
});

// a file or a whole folder comes back where it was (or to the top if that folder is gone too)
async function restoreFiles(ctx: any, u: any, t: any, data: any, id: any) {
  const { kids = [], totalSize, ...root } = data;
  if (root.parentId && !(await ctx.db.get(root.parentId))) delete root.parentId;
  if (root.recordId && !(await ctx.db.get(root.recordId))) delete root.recordId;
  const newRoot = await ctx.db.insert("files", { ...root, ownerId: u._id });
  const map: Record<string, any> = { [t.oldId]: newRoot };
  // parents always come before their children in the saved list
  for (const k of kids) {
    const d = { ...k.data, ownerId: u._id, parentId: map[String(k.data.parentId)] ?? newRoot };
    if (d.recordId && !(await ctx.db.get(d.recordId))) delete d.recordId;
    map[k.oldId] = await ctx.db.insert("files", d);
  }
  await ctx.db.delete(id);
  await audit(ctx, u._id, u, "restore", t.kind, t.label, t.amount);
  return { id: newRoot, kind: t.kind };
}

async function wipe(ctx: any, t: any) {
  const data = JSON.parse(t.data);
  if (t.kind === "file") for (const f of [data, ...(data.kids || []).map((k: any) => k.data)]) { if (f.storageId) { try { await ctx.storage.delete(f.storageId); } catch {} } }
  for (const img of data.imageIds ?? []) { try { await ctx.storage.delete(img); } catch {} }
  if (t.kind === "receipt" && data.storageId) { try { await ctx.storage.delete(data.storageId); } catch {} }
  if (t.kind === "product" && data.photoId) { try { await ctx.storage.delete(data.photoId); } catch {} }
  if (t.kind === "record") { const files = (await ctx.db.query("files").withIndex("by_owner", (q: any) => q.eq("ownerId", t.ownerId)).collect()).filter((f: any) => f.recordId === t.oldId);
    for (const f of files) { if (f.storageId) { try { await ctx.storage.delete(f.storageId); } catch {} } await ctx.db.delete(f._id); } }
  await ctx.db.delete(t._id);
}

export const purge = mutation({
  args: { token: v.string(), id: v.id("trash") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const t = await ctx.db.get(id);
    if (!t || t.ownerId !== u._id) throw new ConvexError("Not found.");
    await wipe(ctx, t);
    await audit(ctx, u._id, u, "purge", t.kind, t.label, t.amount);
  },
});

export const empty = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("trash").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).take(200);
    for (const t of rows) await wipe(ctx, t);
    if (rows.length) await audit(ctx, u._id, u, "purge", "bin", `Emptied the recycle bin (${rows.length} item${rows.length === 1 ? "" : "s"})`);
    return rows.length;
  },
});

// Daily: anything in the bin for more than 30 days is removed for good
export const purgeOld = internalMutation({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - KEEP_DAYS * DAY;
    const rows = await ctx.db.query("trash").withIndex("by_deletedAt", (q) => q.lt("deletedAt", cutoff)).take(300);
    for (const t of rows) await wipe(ctx, t);
  },
});
