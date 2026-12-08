import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean } from "./lib";

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("products").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect();
    return rows.sort((a, b) => a.name.localeCompare(b.name));
  },
});

export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("products")),
    name: v.string(),
    price: v.number(),
    cost: v.optional(v.number()),
    unit: v.optional(v.string()),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const name = clean(a.name, 120);
    if (!name) throw new ConvexError("Product name is required.");
    if (!(a.price >= 0)) throw new ConvexError("Price must be zero or more.");
    const f = { name, price: a.price, cost: a.cost && a.cost >= 0 ? a.cost : undefined, unit: clean(a.unit, 20) };
    if (a.id) {
      await assertOwner(ctx, a.id, u._id);
      await ctx.db.patch(a.id, f);
      return a.id;
    }
    return await ctx.db.insert("products", { ownerId: u._id, createdAt: Date.now(), ...f });
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("products") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    await assertOwner(ctx, id, u._id);
    await ctx.db.delete(id);
  },
});
