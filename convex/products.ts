import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean, audit, toTrash } from "./lib";

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("products").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect();
    rows.sort((a, b) => a.name.localeCompare(b.name));
    return await Promise.all(rows.map(async (r) => ({ ...r, photoUrl: r.photoId ? await ctx.storage.getUrl(r.photoId) : null })));
  },
});

const PICS = new Set(["gown", "suit", "shirt", "agbada", "fabric", "kaftan", "food", "drink", "cake", "phone", "shoe", "bag", "hair", "tool", "book", "service", "box"]);
const picOk = (p: string) => { const [k, n] = String(p || "").split(":"); return PICS.has(k) ? (n && /^\d$/.test(n) ? `${k}:${n}` : k) : undefined; };

// change a product's picture: one of the drawings, or the owner's own photo (null clears it)
export const setPic = mutation({
  args: { token: v.string(), id: v.id("products"), pic: v.optional(v.union(v.string(), v.null())), photoId: v.optional(v.union(v.id("_storage"), v.null())) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const p = await assertOwner(ctx, a.id, u._id);
    const f: any = {};
    if (a.pic !== undefined) f.pic = a.pic === null ? undefined : picOk(a.pic);
    if (a.photoId !== undefined) {
      if (p.photoId && p.photoId !== a.photoId) { try { await ctx.storage.delete(p.photoId); } catch {} }
      f.photoId = a.photoId === null ? undefined : a.photoId;
      if (a.photoId) f.pic = undefined;
    }
    if (a.pic) { if (p.photoId) { try { await ctx.storage.delete(p.photoId); } catch {} } f.photoId = undefined; }
    await ctx.db.patch(a.id, f);
  },
});

export const uploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => { await requireUser(ctx, token); return await ctx.storage.generateUploadUrl(); },
});

export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("products")),
    name: v.string(),
    price: v.number(),
    cost: v.optional(v.number()),
    unit: v.optional(v.string()),
    stock: v.optional(v.union(v.number(), v.null())),
    lowAt: v.optional(v.union(v.number(), v.null())),
    pic: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const name = clean(a.name, 120);
    if (!name) throw new ConvexError("Product name is required.");
    if (!(a.price >= 0)) throw new ConvexError("Price must be zero or more.");
    const num = (x: any, max = 1e9) => (typeof x === "number" && isFinite(x) && x >= 0 && x <= max ? Math.round(x * 1000) / 1000 : undefined);
    const f: any = { name, price: a.price, cost: a.cost && a.cost >= 0 ? a.cost : undefined, unit: clean(a.unit, 20) };
    // stock is only touched when the form sends it; null switches tracking off
    if (a.stock !== undefined) f.stock = a.stock === null ? undefined : num(a.stock);
    if (a.lowAt !== undefined) f.lowAt = a.lowAt === null ? undefined : num(a.lowAt);
    if (a.pic !== undefined) f.pic = a.pic === null ? undefined : picOk(a.pic);
    if (a.id) {
      await assertOwner(ctx, a.id, u._id);
      await ctx.db.patch(a.id, f);
      await audit(ctx, u._id, u, "edit", "product", `${name} · ₦${f.price.toLocaleString("en-NG")}`);
      return a.id;
    }
    const nid = await ctx.db.insert("products", { ownerId: u._id, createdAt: Date.now(), ...f });
    await audit(ctx, u._id, u, "add", "product", `${name} · ₦${f.price.toLocaleString("en-NG")}`);
    return nid;
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("products") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const p = await assertOwner(ctx, id, u._id);
    return await toTrash(ctx, u._id, u, "product", p, p.name, p.price);
  },
});
