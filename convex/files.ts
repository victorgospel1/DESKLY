import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, isPro, audit, toTrash } from "./lib";

const MB = 1024 * 1024;
const QUOTA = { free: 250 * MB, pro: 10 * 1024 * MB };
const MAX_FILE = { free: 25 * MB, pro: 200 * MB };

async function used(ctx: any, userId: any) {
  const all = await ctx.db.query("files").withIndex("by_owner", (q: any) => q.eq("ownerId", userId)).collect();
  // files waiting in the recycle bin still take up space until the bin is emptied
  const binned = (await ctx.db.query("trash").withIndex("by_owner", (q: any) => q.eq("ownerId", userId)).collect()).filter((t: any) => t.kind === "file");
  const inBin = binned.reduce((s: number, t: any) => { try { return s + (JSON.parse(t.data).totalSize || 0); } catch { return s; } }, 0);
  return all.reduce((s: number, f: any) => s + (f.size || 0), 0) + inBin;
}

export const list = query({
  args: { token: v.string(), parentId: v.optional(v.id("files")), recordId: v.optional(v.id("records")) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    if (a.recordId) await assertOwner(ctx, a.recordId, u._id);
    if (a.parentId) await assertOwner(ctx, a.parentId, u._id);
    const rows = await ctx.db.query("files").withIndex("by_owner_scope", (q) => q.eq("ownerId", u._id).eq("recordId", a.recordId).eq("parentId", a.parentId)).collect();
    rows.sort((x, y) => Number(y.isFolder) - Number(x.isFolder) || x.name.localeCompare(y.name));
    const items = await Promise.all(rows.map(async (f) => ({ ...f, url: f.storageId ? await ctx.storage.getUrl(f.storageId) : null })));
    // breadcrumb
    const path: { _id: any; name: string }[] = [];
    let cur = a.parentId ? await ctx.db.get(a.parentId) : null;
    while (cur && path.length < 20) { path.unshift({ _id: cur._id, name: cur.name }); cur = cur.parentId ? await ctx.db.get(cur.parentId) : null; }
    const usedBytes = await used(ctx, u._id);
    return { items, path, used: usedBytes, quota: isPro(u) ? QUOTA.pro : QUOTA.free, maxFile: isPro(u) ? MAX_FILE.pro : MAX_FILE.free };
  },
});

export const search = query({
  args: { token: v.string(), q: v.string() },
  handler: async (ctx, { token, q }) => {
    const u = await requireUser(ctx, token);
    const s = q.trim().toLowerCase(); if (s.length < 2) return [];
    const all = await ctx.db.query("files").withIndex("by_owner", (x) => x.eq("ownerId", u._id)).collect();
    const hits = all.filter((f) => f.name.toLowerCase().includes(s)).slice(0, 50);
    return await Promise.all(hits.map(async (f) => ({ ...f, url: f.storageId ? await ctx.storage.getUrl(f.storageId) : null })));
  },
});

function cleanName(n: string) {
  const name = (n || "").replace(/[\\/:*?"<>|]+/g, "-").trim().slice(0, 140);
  if (!name) throw new ConvexError("Give it a name.");
  return name;
}

export const createFolder = mutation({
  args: { token: v.string(), name: v.string(), parentId: v.optional(v.id("files")), recordId: v.optional(v.id("records")) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    if (a.recordId) await assertOwner(ctx, a.recordId, u._id);
    if (a.parentId) { const p = await assertOwner(ctx, a.parentId, u._id); if (!p.isFolder) throw new ConvexError("Not a folder."); }
    return await ctx.db.insert("files", { ownerId: u._id, recordId: a.recordId, parentId: a.parentId, name: cleanName(a.name), isFolder: true, size: 0, createdAt: Date.now() });
  },
});

export const uploadUrl = mutation({
  args: { token: v.string(), size: v.number() },
  handler: async (ctx, { token, size }) => {
    const u = await requireUser(ctx, token);
    const pro = isPro(u), max = pro ? MAX_FILE.pro : MAX_FILE.free;
    if (size > max) throw new ConvexError(`Files can be up to ${Math.round(max / MB)} MB on your plan.`);
    if ((await used(ctx, u._id)) + size > (pro ? QUOTA.pro : QUOTA.free)) throw new ConvexError(pro ? "Your storage is full." : "Your 250 MB of free storage is full. Upgrade to Pro for 10 GB.");
    return await ctx.storage.generateUploadUrl();
  },
});

export const addFile = mutation({
  args: { token: v.string(), name: v.string(), storageId: v.id("_storage"), parentId: v.optional(v.id("files")), recordId: v.optional(v.id("records")) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    if (a.recordId) await assertOwner(ctx, a.recordId, u._id);
    if (a.parentId) await assertOwner(ctx, a.parentId, u._id);
    const meta: any = await ctx.db.system.get(a.storageId);
    if (!meta) throw new ConvexError("Upload not found.");
    return await ctx.db.insert("files", { ownerId: u._id, recordId: a.recordId, parentId: a.parentId, name: cleanName(a.name), isFolder: false, storageId: a.storageId, size: meta.size, type: meta.contentType || undefined, createdAt: Date.now() });
  },
});

export const rename = mutation({
  args: { token: v.string(), id: v.id("files"), name: v.string() },
  handler: async (ctx, { token, id, name }) => {
    const u = await requireUser(ctx, token);
    await assertOwner(ctx, id, u._id);
    await ctx.db.patch(id, { name: cleanName(name) });
  },
});

export const move = mutation({
  args: { token: v.string(), id: v.id("files"), parentId: v.optional(v.id("files")) },
  handler: async (ctx, { token, id, parentId }) => {
    const u = await requireUser(ctx, token);
    const f = await assertOwner(ctx, id, u._id);
    if (parentId) {
      const p = await assertOwner(ctx, parentId, u._id);
      if (!p.isFolder) throw new ConvexError("Not a folder.");
      let cur: any = p; while (cur) { if (cur._id === id) throw new ConvexError("Can't move a folder inside itself."); cur = cur.parentId ? await ctx.db.get(cur.parentId) : null; }
      if (p.recordId !== f.recordId) throw new ConvexError("Move within the same space.");
    }
    await ctx.db.patch(id, { parentId });
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("files") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const root = await assertOwner(ctx, id, u._id);
    // a folder goes to the recycle bin with everything inside it; the stored files are kept until the bin is emptied
    const kids: any[] = [];
    const stack = root.isFolder ? [root] : [];
    while (stack.length && kids.length < 2000) {
      const f = stack.pop();
      const inner = await ctx.db.query("files").withIndex("by_owner_scope", (q) => q.eq("ownerId", u._id).eq("recordId", f.recordId).eq("parentId", f._id)).collect();
      for (const k of inner) { kids.push(k); if (k.isFolder) stack.push(k); }
    }
    const strip = ({ _id, _creationTime, ...d }: any) => d;
    const size = [root, ...kids].reduce((t, f) => t + (f.size || 0), 0);
    const tid = await ctx.db.insert("trash", { ownerId: u._id, kind: "file", oldId: String(root._id),
      label: (root.isFolder ? `Folder: ${root.name}${kids.length ? ` (${kids.length} item${kids.length === 1 ? "" : "s"} inside)` : ""}` : `File: ${root.name}`).slice(0, 200),
      data: JSON.stringify({ ...strip(root), kids: kids.map((k) => ({ oldId: String(k._id), data: strip(k) })), totalSize: size }),
      deletedAt: Date.now(), deletedBy: u._id, deletedByName: u.name });
    for (const k of kids) await ctx.db.delete(k._id);
    await ctx.db.delete(root._id);
    await audit(ctx, u._id, u, "delete", "file", root.name);
    return tid;
  },
});
