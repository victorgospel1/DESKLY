import { query, mutation, internalQuery } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean, isPro, DAY, monthKey, audit, toTrash, notify } from "./lib";
import { FREE_LIMITS } from "./plans";

const typeV = v.union(v.literal("sale"), v.literal("expense"));

// ---------- stock ----------
// A sale takes items out of stock, a purchase (money out for that product) puts them back.
// Only products with a stock number are tracked. When a sale drops a product to its warning level, the owner gets a notification.
async function findProduct(ctx: any, ownerId: any, productId: any, item: string) {
  if (productId) { const p = await ctx.db.get(productId); return p && p.ownerId === ownerId ? p : null; }
  const name = String(item || "").trim().toLowerCase(); if (!name) return null;
  const all = await ctx.db.query("products").withIndex("by_owner", (q: any) => q.eq("ownerId", ownerId)).collect();
  return all.find((p: any) => p.name.trim().toLowerCase() === name) || null;
}
export async function moveStock(ctx: any, ownerId: any, e: { type: string; qty?: number; productId?: any; item: string }, sign: 1 | -1) {
  const p = await findProduct(ctx, ownerId, e.productId, e.item);
  if (!p || typeof p.stock !== "number") return;
  const q = e.qty && e.qty > 0 ? e.qty : 1, delta = (e.type === "sale" ? -q : q) * sign;
  const before = p.stock, after = Math.round((before + delta) * 1000) / 1000;
  await ctx.db.patch(p._id, { stock: after });
  const low = typeof p.lowAt === "number" ? p.lowAt : 0;
  if (delta < 0 && before > low && after <= low)
    await notify(ctx, ownerId, after <= 0 ? `Out of stock: ${p.name}` : `Low stock: ${p.name}`, after <= 0 ? `You have sold the last ${p.name}. Restock soon.` : `Only ${after} ${p.unit ? p.unit + (after === 1 ? "" : "s") : "left"} of ${p.name}. Restock soon.`, "app/products.html?low=1");
}


function fields(a: any) {
  const item = clean(a.item, 160);
  if (!item) throw new ConvexError(a.type === "sale" ? "What did you sell?" : "What did you spend on?");
  if (!(a.amount > 0)) throw new ConvexError("Enter an amount above zero.");
  const onCredit = !!a.onCredit;
  const paid = onCredit ? Math.min(a.amount, Math.max(0, a.paid ?? 0)) : a.amount;
  if (onCredit && !clean(a.party)) throw new ConvexError(a.type === "sale" ? "Add the customer's name for a credit sale." : "Add who you owe.");
  return {
    type: a.type,
    amount: Math.round(a.amount * 100) / 100,
    paid,
    item,
    qty: a.qty && a.qty > 0 ? a.qty : undefined,
    category: clean(a.category, 60),
    method: clean(a.method, 30),
    party: clean(a.party, 120),
    partyId: a.partyId,
    note: clean(a.note, 500),
    date: a.date || Date.now(),
    receiptId: a.receiptId,
  };
}

export const list = query({
  args: { token: v.string(), from: v.number(), to: v.number() },
  handler: async (ctx, { token, from, to }) => {
    const u = await requireUser(ctx, token);
    let start = from;
    if (!isPro(u)) start = Math.max(from, Date.now() - FREE_LIMITS.historyDays * DAY);
    const rows = await ctx.db
      .query("entries")
      .withIndex("by_owner_date", (q) => q.eq("ownerId", u._id).gte("date", start).lte("date", to))
      .order("desc")
      .take(2000);
    return { rows, limited: start > from };
  },
});

export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("entries")),
    type: typeV,
    amount: v.number(),
    item: v.string(),
    qty: v.optional(v.number()),
    category: v.optional(v.string()),
    method: v.optional(v.string()),
    party: v.optional(v.string()),
    partyId: v.optional(v.id("customers")),
    note: v.optional(v.string()),
    date: v.optional(v.number()),
    onCredit: v.optional(v.boolean()),
    paid: v.optional(v.number()),
    receiptId: v.optional(v.id("receipts")),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    if (a.partyId) await assertOwner(ctx, a.partyId, u._id);
    if (a.receiptId) await assertOwner(ctx, a.receiptId, u._id);
    const f = fields(a);
    let id = a.id;
    if (id) {
      const prev = await assertOwner(ctx, id, u._id);
      await moveStock(ctx, u._id, prev, -1);
      await ctx.db.patch(id, f);
      await moveStock(ctx, u._id, { ...prev, ...f }, 1);
      await audit(ctx, u._id, u, "edit", "entry", `${f.type === "sale" ? "Sale" : "Expense"}: ${f.item}`, f.amount);
    } else {
      id = await ctx.db.insert("entries", { ownerId: u._id, createdAt: Date.now(), ...f });
      await moveStock(ctx, u._id, f, 1);
      await audit(ctx, u._id, u, "add", "entry", `${f.type === "sale" ? "Sale" : "Expense"}: ${f.item}`, f.amount);
    }
    if (a.receiptId) await ctx.db.patch(a.receiptId, { entryId: id });
    return id;
  },
});

// One sale (or purchase) with several items, e.g. 10 bales of shirts + 4 bales of jeans.
// Each item is saved as its own ledger line so per-product reports keep working; the server works out every total.
// Shared by the owner's sale form and the staff shop counter: one sale with several items, maths done on the server.
export async function insertBasket(ctx: any, ownerId: any, actor: any, a: any, extra: any = {}) {
  const u = { _id: ownerId };
    if (!a.lines.length) throw new ConvexError("Add at least one item.");
    if (a.lines.length > 60) throw new ConvexError("Up to 60 items in one go.");
    if (a.partyId) await assertOwner(ctx, a.partyId, u._id);
    const lines = [];
    for (const l of a.lines) {
      if (l.productId) await assertOwner(ctx, l.productId, u._id);
      const item = clean(l.item, 160);
      if (!item) throw new ConvexError("Every line needs an item.");
      if (!(l.qty > 0) || l.qty > 1e6) throw new ConvexError(`Enter a quantity for ${item}.`);
      if (!(l.unitPrice >= 0) || l.unitPrice > 1e10) throw new ConvexError(`Enter a price for ${item}.`);
      lines.push({ ...l, item, gross: Math.round(l.qty * l.unitPrice * 100) / 100 });
    }
    const gross = lines.reduce((t, l) => t + l.gross, 0);
    const discount = Math.min(gross, Math.max(0, a.discount || 0));
    const total = gross - discount;
    if (!(total > 0)) throw new ConvexError("The total must be above zero.");
    const onCredit = !!a.onCredit, paidTotal = onCredit ? Math.min(total, Math.max(0, a.paid ?? 0)) : total;
    if (onCredit && !clean(a.party)) throw new ConvexError(a.type === "sale" ? "Add the customer's name for a credit sale." : "Add who you owe.");
    // keep every line at exactly qty × price; the whole discount comes off the biggest line,
    // and a part-payment fills lines one by one (biggest first), so the numbers stay easy to read
    const batchId = lines.length > 1 ? `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}` : undefined;
    const order = [...lines.keys()].sort((x, y) => lines[y].gross - lines[x].gross);
    const amounts = lines.map((l) => l.gross);
    let leftDisc = discount;
    order.forEach((i) => { const d = Math.min(amounts[i], leftDisc); amounts[i] = Math.round((amounts[i] - d) * 100) / 100; leftDisc -= d; });
    const paidBy = amounts.map(() => 0);
    let leftPaid = paidTotal;
    [...amounts.keys()].sort((x, y) => amounts[y] - amounts[x]).forEach((i) => { const p = Math.min(amounts[i], leftPaid); paidBy[i] = Math.round(p * 100) / 100; leftPaid -= p; });
    const ids = [];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i], amount = amounts[i];
      if (!(amount > 0)) continue;
      const f = fields({ type: a.type, item: l.item, amount, qty: l.qty, category: a.category, method: a.method, party: a.party, partyId: a.partyId,
        note: a.note, date: a.date, onCredit, paid: paidBy[i] });
      ids.push(await ctx.db.insert("entries", { ownerId: u._id, createdAt: Date.now(), ...f, ...extra, paid: onCredit ? paidBy[i] : amount, batchId, productId: l.productId, unitPrice: l.unitPrice }));
      await moveStock(ctx, u._id, { type: a.type, qty: l.qty, productId: l.productId, item: l.item }, 1);
    }
    await audit(ctx, u._id, actor, "add", "entry", `${a.type === "sale" ? "Sale" : "Purchase"} of ${lines.length} item${lines.length === 1 ? "" : "s"}: ${lines.map((l) => `${l.qty} × ${l.item}`).join(", ")}`.slice(0, 200), total);
    return { ids, total, paid: paidTotal };
}

export const saveMany = mutation({
  args: {
    token: v.string(),
    type: typeV,
    lines: v.array(v.object({ productId: v.optional(v.id("products")), item: v.string(), qty: v.number(), unitPrice: v.number() })),
    discount: v.optional(v.number()),
    category: v.optional(v.string()),
    method: v.optional(v.string()),
    party: v.optional(v.string()),
    partyId: v.optional(v.id("customers")),
    note: v.optional(v.string()),
    date: v.optional(v.number()),
    onCredit: v.optional(v.boolean()),
    paid: v.optional(v.number()),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    return await insertBasket(ctx, u._id, u, a);
  },
});

export const setDisputed = mutation({
  args: { token: v.string(), id: v.id("entries"), disputed: v.boolean(), note: v.optional(v.string()) },
  handler: async (ctx, { token, id, disputed, note }) => {
    const u = await requireUser(ctx, token);
    const e = await assertOwner(ctx, id, u._id);
    await ctx.db.patch(id, { disputed: disputed || undefined, disputeNote: disputed ? clean(note, 400) : undefined });
    await audit(ctx, u._id, u, "edit", "entry", `${disputed ? "Marked as disputed" : "Dispute cleared"}: ${e.item}${note && disputed ? " · " + note : ""}`.slice(0, 200), e.amount);
  },
});

export const recordPayment = mutation({
  args: { token: v.string(), id: v.id("entries"), amount: v.number() },
  handler: async (ctx, { token, id, amount }) => {
    const u = await requireUser(ctx, token);
    const e = await assertOwner(ctx, id, u._id);
    if (!(amount > 0)) throw new ConvexError("Enter an amount above zero.");
    await ctx.db.patch(id, { paid: Math.min(e.amount, e.paid + amount) });
    await audit(ctx, u._id, u, "payment", "entry", `Payment for ${e.item}${e.party ? " from " + e.party : ""}`, amount);
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("entries") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const e = await assertOwner(ctx, id, u._id);
    if (e.receiptId) { const r = await ctx.db.get(e.receiptId); if (r) await ctx.db.patch(e.receiptId, { entryId: undefined }); }
    await moveStock(ctx, u._id, e, -1);
    return await toTrash(ctx, u._id, u, "entry", e, `${e.type === "sale" ? "Sale" : "Expense"}: ${e.item}${e.party ? " · " + e.party : ""}`, e.amount);
  },
});

// Rows come from Excel analysis on the client
export const importMany = mutation({
  args: {
    token: v.string(),
    type: typeV,
    rows: v.array(v.object({ item: v.string(), amount: v.number(), date: v.number(), qty: v.optional(v.number()), category: v.optional(v.string()) })),
  },
  handler: async (ctx, { token, type, rows }) => {
    const u = await requireUser(ctx, token);
    if (rows.length > 1000) throw new ConvexError("Import at most 1,000 rows at a time.");
    let n = 0;
    for (const r of rows) {
      if (!(r.amount > 0)) continue;
      await ctx.db.insert("entries", {
        ownerId: u._id, type, amount: r.amount, paid: r.amount, item: (r.item || (type === "sale" ? "Sale" : "Expense")).slice(0, 160),
        qty: r.qty && r.qty > 0 ? r.qty : undefined, category: clean(r.category, 60), date: r.date || Date.now(), createdAt: Date.now(),
      });
      n++;
    }
    return n;
  },
});

// ---------- Summary used by the dashboard and AI ----------
export async function buildSummary(ctx: any, u: any, fromIn: number, toIn: number) {
  const now = Date.now();
  const pro = isPro(u);
  let from = fromIn;
  let limited = false;
  if (!pro && from < now - FREE_LIMITS.historyDays * DAY) { from = now - FREE_LIMITS.historyDays * DAY; limited = true; }
  const to = Math.min(toIn, now + DAY);
  const span = Math.max(DAY, to - from);
  const prevFrom = from - span;

  const rows = await ctx.db.query("entries").withIndex("by_owner_date", (q: any) => q.eq("ownerId", u._id).gte("date", prevFrom).lte("date", to)).collect();
  const cur = rows.filter((e: any) => e.date >= from);
  const prev = rows.filter((e: any) => e.date < from);
  const sum = (arr: any[], f: (x: any) => number) => arr.reduce((s, x) => s + f(x), 0);
  const sales = cur.filter((e: any) => e.type === "sale"), exps = cur.filter((e: any) => e.type === "expense");
  const totals = {
    sales: sum(sales, (e) => e.amount),
    received: sum(sales, (e) => e.paid),
    expenses: sum(exps, (e) => e.amount),
    salesCount: sales.length,
    expenseCount: exps.length,
  };
  const profit = totals.sales - totals.expenses;
  const prevSales = sum(prev.filter((e: any) => e.type === "sale"), (e) => e.amount);
  const prevExp = sum(prev.filter((e: any) => e.type === "expense"), (e) => e.amount);

  // Today
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const today = rows.filter((e: any) => e.date >= d0.getTime());
  const todayTotals = { sales: sum(today.filter((e: any) => e.type === "sale"), (e) => e.amount), expenses: sum(today.filter((e: any) => e.type === "expense"), (e) => e.amount) };

  // Series
  const monthly = span > 62 * DAY;
  const keyOf = (t: number) => (monthly ? monthKey(t) : new Date(t).toISOString().slice(0, 10));
  const buckets: Record<string, { sales: number; expenses: number }> = {};
  for (let t = from; t <= to; t += monthly ? 28 * DAY : DAY) buckets[keyOf(t)] = { sales: 0, expenses: 0 };
  for (const e of cur) { const b = (buckets[keyOf(e.date)] ??= { sales: 0, expenses: 0 }); if (e.type === "sale") b.sales += e.amount; else b.expenses += e.amount; }
  const series = Object.keys(buckets).sort().map((k) => ({ label: k, ...buckets[k] }));

  const group = (arr: any[], key: (e: any) => string) => {
    const m: Record<string, { name: string; amount: number; qty: number; count: number }> = {};
    for (const e of arr) { const k = key(e); const r = (m[k.toLowerCase()] ??= { name: k, amount: 0, qty: 0, count: 0 }); r.amount += e.amount; r.qty += e.qty || 1; r.count++; }
    return Object.values(m).sort((a, b) => b.amount - a.amount);
  };
  const topItems = group(sales, (e) => e.item).slice(0, 10);
  const expenseCats = group(exps, (e) => e.category || "Other").slice(0, 10);
  const methods = group(sales, (e) => e.method || "Not set");

  // Weekday pattern
  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  for (const e of sales) weekdays[new Date(e.date).getDay()] += e.amount;

  // Credit (all time)
  const allCredit = await ctx.db.query("entries").withIndex("by_owner_date", (q: any) => q.eq("ownerId", u._id)).filter((q: any) => q.lt(q.field("paid"), q.field("amount"))).collect();
  const owedMap: Record<string, { name: string; amount: number; entries: number }> = {}, oweMap: Record<string, { name: string; amount: number; entries: number }> = {};
  for (const e of allCredit) {
    const m = e.type === "sale" ? owedMap : oweMap, k = (e.party || "Unknown").toLowerCase();
    const r = (m[k] ??= { name: e.party || "Unknown", amount: 0, entries: 0 }); r.amount += e.amount - e.paid; r.entries++;
  }
  const owedToYou = Object.values(owedMap).sort((a, b) => b.amount - a.amount);
  const youOwe = Object.values(oweMap).sort((a, b) => b.amount - a.amount);

  // Orders
  const orders = await ctx.db.query("orders").withIndex("by_owner", (q: any) => q.eq("ownerId", u._id)).collect();
  const open = orders.filter((o: any) => o.status === "pending" || o.status === "ready");
  const dueSoon = open.filter((o: any) => o.dueDate && o.dueDate < now + 3 * DAY).sort((a: any, b: any) => (a.dueDate ?? 0) - (b.dueDate ?? 0)).slice(0, 8)
    .map((o: any) => ({ _id: o._id, customerName: o.customerName, total: o.total, deposit: o.deposit, dueDate: o.dueDate, status: o.status }));

  return {
    range: { from, to, limited, pro },
    totals: { ...totals, profit, margin: totals.sales ? (profit / totals.sales) * 100 : 0 },
    previous: { sales: prevSales, expenses: prevExp, profit: prevSales - prevExp },
    today: todayTotals,
    series, monthlySeries: monthly, topItems, expenseCats, methods, weekdays,
    owedToYou: owedToYou.slice(0, 10), owedTotal: sum(owedToYou, (x) => x.amount),
    youOwe: youOwe.slice(0, 10), youOweTotal: sum(youOwe, (x) => x.amount),
    orders: { pending: orders.filter((o: any) => o.status === "pending").length, ready: orders.filter((o: any) => o.status === "ready").length, openValue: sum(open, (o) => o.total - o.deposit), dueSoon },
  };
}

export const summary = query({
  args: { token: v.string(), from: v.number(), to: v.number() },
  handler: async (ctx, { token, from, to }) => {
    const u = await requireUser(ctx, token);
    return await buildSummary(ctx, u, from, to);
  },
});

export const summaryForUser = internalQuery({
  args: { userId: v.id("users"), from: v.number(), to: v.number() },
  handler: async (ctx, { userId, from, to }) => {
    const u = await ctx.db.get(userId);
    const s = await buildSummary(ctx, u, from, to);
    const recent = await ctx.db.query("entries").withIndex("by_owner_date", (q: any) => q.eq("ownerId", userId)).order("desc").take(40);
    const receipts = await ctx.db.query("receipts").withIndex("by_owner", (q: any) => q.eq("ownerId", userId)).order("desc").take(20);
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q: any) => q.eq("ownerId", userId)).unique();
    return {
      business: biz?.name ?? "",
      summary: s,
      recentEntries: recent.map((e: any) => ({ type: e.type, item: e.item, amount: e.amount, paid: e.paid, party: e.party, category: e.category, method: e.method, date: new Date(e.date).toDateString() })),
      recentReceipts: receipts.map((r: any) => ({ vendor: r.vendor, amount: r.amount, category: r.category, kind: r.kind, date: new Date(r.date).toDateString() })),
    };
  },
});
