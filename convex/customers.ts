import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean, audit, toTrash } from "./lib";

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("customers").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect();
    return rows.sort((a, b) => a.name.localeCompare(b.name));
  },
});

export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("customers")),
    name: v.string(),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const name = clean(a.name, 120);
    if (!name) throw new ConvexError("Customer name is required.");
    const f = { name, phone: clean(a.phone, 40), email: clean(a.email, 120), address: clean(a.address, 300) };
    if (a.id) {
      await assertOwner(ctx, a.id, u._id);
      await ctx.db.patch(a.id, f);
      await audit(ctx, u._id, u, "edit", "customer", name);
      return a.id;
    }
    const nid = await ctx.db.insert("customers", { ownerId: u._id, createdAt: Date.now(), ...f });
    await audit(ctx, u._id, u, "add", "customer", name);
    return nid;
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("customers") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const c = await assertOwner(ctx, id, u._id);
    return await toTrash(ctx, u._id, u, "customer", c, c.name);
  },
});
