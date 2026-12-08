import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean } from "./lib";

// The expenses screen still uses the old `expenses:*` API. Expenses now live in
// the `entries` table (type "expense") so they show up in the ledger, dashboard
// and reports. These functions keep the screen working without duplicating data.
export const list = query({
  args: { token: v.string(), from: v.number(), to: v.number() },
  handler: async (ctx, { token, from, to }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db
      .query("entries")
      .withIndex("by_owner_date", (q) => q.eq("ownerId", u._id).gte("date", from).lte("date", to))
      .order("desc")
      .take(2000);
    return rows.filter((e) => e.type === "expense");
  },
});

export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("entries")),
    amount: v.number(),
    date: v.optional(v.number()),
    category: v.optional(v.string()),
    paymentMethod: v.optional(v.string()),
    note: v.optional(v.string()),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    if (!(a.amount > 0) || !isFinite(a.amount)) throw new ConvexError("Enter an amount above zero.");
    const category = clean(a.category, 60) ?? "Other";
    const fields = {
      type: "expense" as const,
      amount: Math.round(a.amount * 100) / 100,
      paid: Math.round(a.amount * 100) / 100,
      item: category,
      category,
      method: clean(a.paymentMethod, 30),
      note: clean(a.note, 500),
      date: a.date || Date.now(),
    };
    if (a.id) {
      const e = await assertOwner(ctx, a.id, u._id);
      if (e.type !== "expense") throw new ConvexError("That is not an expense.");
      await ctx.db.patch(a.id, fields);
      return a.id;
    }
    return await ctx.db.insert("entries", { ownerId: u._id, createdAt: Date.now(), ...fields });
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("entries") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const e = await assertOwner(ctx, id, u._id);
    if (e.type !== "expense") throw new ConvexError("That is not an expense.");
    if (e.receiptId) {
      const r = await ctx.db.get(e.receiptId);
      if (r) await ctx.db.patch(e.receiptId, { entryId: undefined });
    }
    await ctx.db.delete(id);
  },
});

export const importMany = mutation({
  args: {
    token: v.string(),
    rows: v.array(
      v.object({
        date: v.number(),
        category: v.optional(v.string()),
        amount: v.number(),
        note: v.optional(v.string()),
      }),
    ),
  },
  handler: async (ctx, { token, rows }) => {
    const u = await requireUser(ctx, token);
    if (rows.length > 1000) throw new ConvexError("Import at most 1,000 rows at a time.");
    let n = 0;
    for (const r of rows) {
      if (!(r.amount > 0) || !isFinite(r.amount)) continue;
      const category = clean(r.category, 60) ?? "Other";
      await ctx.db.insert("entries", {
        ownerId: u._id,
        type: "expense",
        amount: Math.round(r.amount * 100) / 100,
        paid: Math.round(r.amount * 100) / 100,
        item: category,
        category,
        note: clean(r.note, 500),
        date: r.date || Date.now(),
        createdAt: Date.now(),
      });
      n++;
    }
    return n;
  },
});
