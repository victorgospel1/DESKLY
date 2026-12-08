import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean, audit, toTrash } from "./lib";

const itemV = v.object({ name: v.string(), qty: v.number(), price: v.number() });

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    return await ctx.db.query("orders").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).order("desc").take(1000);
  },
});

export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("orders")),
    customerName: v.string(),
    customerId: v.optional(v.id("customers")),
    phone: v.optional(v.string()),
    items: v.array(itemV),
    deposit: v.number(),
    dueDate: v.optional(v.number()),
    note: v.optional(v.string()),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const customerName = clean(a.customerName, 120);
    if (!customerName) throw new ConvexError("Add the customer's name.");
    const items = a.items.map((i) => ({ name: i.name.trim().slice(0, 160), qty: Math.max(0, i.qty), price: Math.max(0, i.price) })).filter((i) => i.name && i.qty > 0);
    if (!items.length) throw new ConvexError("Add at least one item.");
    if (a.customerId) await assertOwner(ctx, a.customerId, u._id);
    const total = Math.round(items.reduce((s, i) => s + i.qty * i.price, 0) * 100) / 100;
    const f = { customerName, customerId: a.customerId, phone: clean(a.phone, 40), items, total, deposit: Math.min(total, Math.max(0, a.deposit || 0)), dueDate: a.dueDate, note: clean(a.note, 600) };
    if (a.id) {
      const o = await assertOwner(ctx, a.id, u._id);
      if (o.status === "delivered") throw new ConvexError("Delivered orders can't be edited.");
      await ctx.db.patch(a.id, f);
      await audit(ctx, u._id, u, "edit", "order", `Order for ${customerName}`, total);
      return a.id;
    }
    const nid = await ctx.db.insert("orders", { ownerId: u._id, status: "pending", createdAt: Date.now(), ...f });
    await audit(ctx, u._id, u, "add", "order", `Order for ${customerName}`, total);
    return nid;
  },
});

export const setStatus = mutation({
  args: { token: v.string(), id: v.id("orders"), status: v.string(), method: v.optional(v.string()), paidNow: v.optional(v.number()) },
  handler: async (ctx, { token, id, status, method, paidNow }) => {
    const u = await requireUser(ctx, token);
    const o = await assertOwner(ctx, id, u._id);
    if (!["pending", "ready", "delivered", "cancelled"].includes(status)) throw new ConvexError("Unknown status.");
    if (o.status === "delivered") throw new ConvexError("This order is already delivered.");
    let entryId = o.entryId;
    if (status === "delivered") {
      // Delivered orders become a sale in the ledger
      const paid = Math.min(o.total, o.deposit + Math.max(0, paidNow ?? 0));
      entryId = await ctx.db.insert("entries", {
        ownerId: u._id, type: "sale", amount: o.total, paid,
        item: o.items.length === 1 ? o.items[0].name : `${o.items[0].name} + ${o.items.length - 1} more`,
        qty: o.items.reduce((s, i) => s + i.qty, 0), category: "Orders", method: clean(method, 30),
        party: o.customerName, partyId: o.customerId, date: Date.now(), orderId: o._id, createdAt: Date.now(),
      });
    }
    await ctx.db.patch(id, { status, entryId });
    return entryId;
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("orders") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const o = await assertOwner(ctx, id, u._id);
    return await toTrash(ctx, u._id, u, "order", o, `Order for ${o.customerName}`, o.total);
  },
});
