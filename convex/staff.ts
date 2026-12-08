import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, clean, isPro, audit, notify, DAY } from "./lib";
import { insertBasket } from "./ledger";

const LIMIT_FREE = 1, LIMIT_PRO = 10;
const okEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// ---------- owner side ----------
export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("staff").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect();
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const today = await ctx.db.query("entries").withIndex("by_owner_date", (q) => q.eq("ownerId", u._id).gte("date", start.getTime() - DAY)).collect();
    return rows.map((r) => { const mine = today.filter((e) => e.staffId === r._id && e.createdAt >= start.getTime());
      return { ...r, todaySales: mine.filter((e) => e.type === "sale").reduce((t, e) => t + e.amount, 0), todayCount: mine.filter((e) => e.type === "sale").length }; });
  },
});

export const invite = mutation({
  args: { token: v.string(), email: v.string(), name: v.string(), canExpense: v.optional(v.boolean()), canCredit: v.optional(v.boolean()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const email = a.email.trim().toLowerCase(), name = clean(a.name, 80);
    if (!okEmail(email)) throw new ConvexError("Enter a valid email address.");
    if (!name) throw new ConvexError("Add their name.");
    if (email === u.email.toLowerCase()) throw new ConvexError("That's your own email. Add the email your staff member will log in with.");
    const mine = await ctx.db.query("staff").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect();
    if (mine.some((r) => r.email === email)) throw new ConvexError("You've already added that email.");
    const max = isPro(u) ? LIMIT_PRO : LIMIT_FREE;
    if (mine.length >= max) throw new ConvexError(isPro(u) ? `You can have up to ${LIMIT_PRO} staff.` : "The Free plan has 1 staff member. Upgrade to Pro for up to 10.");
    const id = await ctx.db.insert("staff", { ownerId: u._id, email, name, status: "invited", canExpense: !!a.canExpense, canCredit: !!a.canCredit, createdAt: Date.now() });
    const existing = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).unique();
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).unique();
    if (existing) await notify(ctx, existing._id, "You've been added as staff", `${biz?.name || u.name} added you to record sales at their shop counter.`, "app/dashboard.html");
    await audit(ctx, u._id, u, "add", "staff", `Added ${name} as staff (${email})`);
    return id;
  },
});

export const update = mutation({
  args: { token: v.string(), id: v.id("staff"), canExpense: v.boolean(), canCredit: v.boolean() },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const r = await ctx.db.get(a.id); if (!r || r.ownerId !== u._id) throw new ConvexError("Not found.");
    await ctx.db.patch(a.id, { canExpense: a.canExpense, canCredit: a.canCredit });
    await audit(ctx, u._id, u, "edit", "staff", `Changed what ${r.name} can do`);
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("staff") },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const r = await ctx.db.get(a.id); if (!r || r.ownerId !== u._id) throw new ConvexError("Not found.");
    await ctx.db.delete(a.id); // their past sales stay in the ledger, marked with their name
    await audit(ctx, u._id, u, "delete", "staff", `Removed ${r.name} from staff`);
  },
});

// ---------- staff side ----------
async function membership(ctx: any, token: string, staffId: any) {
  const me = await requireUser(ctx, token);
  const s = await ctx.db.get(staffId);
  if (s && s.status === "invited" && s.email === me.email.toLowerCase()) throw new ConvexError("Accept the invitation first.");
  if (!s || s.userId !== me._id || s.status !== "active") throw new ConvexError("You're not staff here any more. Ask the owner to add you again.");
  return { me, s };
}

// Shops this person has been invited to or works at
export const myWork = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const me = await requireUser(ctx, token);
    const rows = (await ctx.db.query("staff").withIndex("by_email", (q) => q.eq("email", me.email.toLowerCase())).collect()).filter((r) => r.status === "invited" || r.userId === me._id);
    const out = [];
    for (const r of rows) { const owner = await ctx.db.get(r.ownerId); const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", r.ownerId)).unique();
      out.push({ staffId: r._id, status: r.status, business: biz?.name || owner?.name || "A shop", ownerName: owner?.name || "" }); }
    return out;
  },
});

export const accept = mutation({
  args: { token: v.string(), staffId: v.id("staff") },
  handler: async (ctx, { token, staffId }) => {
    const me = await requireUser(ctx, token);
    const s = await ctx.db.get(staffId);
    if (!s || s.email !== me.email.toLowerCase()) throw new ConvexError("This invitation isn't for your account.");
    if (s.status === "active" && s.userId === me._id) return;
    await ctx.db.patch(staffId, { status: "active", userId: me._id, joinedAt: Date.now() });
    await notify(ctx, s.ownerId, "Staff joined", `${s.name} accepted and can now record sales.`, "app/staff.html");
    await audit(ctx, s.ownerId, me, "add", "staff", `${s.name} joined as staff`);
  },
});

export const decline = mutation({
  args: { token: v.string(), staffId: v.id("staff") },
  handler: async (ctx, { token, staffId }) => {
    const me = await requireUser(ctx, token);
    const s = await ctx.db.get(staffId);
    if (!s || s.email !== me.email.toLowerCase()) throw new ConvexError("Not found.");
    await ctx.db.delete(staffId);
    await notify(ctx, s.ownerId, "Staff invite declined", `${s.name} (${s.email}) declined the invitation.`, "app/staff.html");
  },
});

// What the counter needs: products and prices, client names, permissions and this person's own sales today. No totals, no profit.
export const counter = query({
  args: { token: v.string(), staffId: v.id("staff") },
  handler: async (ctx, { token, staffId }) => {
    const { me, s } = await membership(ctx, token, staffId);
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", s.ownerId)).unique();
    const products = (await ctx.db.query("products").withIndex("by_owner", (q) => q.eq("ownerId", s.ownerId)).collect()).map((p) => ({ _id: p._id, name: p.name, price: p.price, unit: p.unit }));
    const customers = (await ctx.db.query("customers").withIndex("by_owner", (q) => q.eq("ownerId", s.ownerId)).collect()).map((c) => ({ _id: c._id, name: c.name }));
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const mine = (await ctx.db.query("entries").withIndex("by_owner_date", (q) => q.eq("ownerId", s.ownerId).gte("date", start.getTime() - DAY)).collect())
      .filter((e) => e.staffId === staffId && e.createdAt >= start.getTime()).sort((a, b) => b.createdAt - a.createdAt)
      .map((e) => ({ item: e.item, qty: e.qty, amount: e.amount, paid: e.paid, type: e.type, party: e.party, method: e.method, at: e.createdAt }));
    return { business: biz?.name || "Shop", logoUrl: biz?.logoId ? await ctx.storage.getUrl(biz.logoId) : null, staffName: s.name, canExpense: s.canExpense, canCredit: s.canCredit, products, customers, mine };
  },
});

export const recordSale = mutation({
  args: {
    token: v.string(), staffId: v.id("staff"), type: v.optional(v.union(v.literal("sale"), v.literal("expense"))),
    lines: v.array(v.object({ productId: v.optional(v.id("products")), item: v.string(), qty: v.number(), unitPrice: v.number() })),
    method: v.optional(v.string()), party: v.optional(v.string()), note: v.optional(v.string()), onCredit: v.optional(v.boolean()), paid: v.optional(v.number()),
  },
  handler: async (ctx, a) => {
    const { me, s } = await membership(ctx, a.token, a.staffId);
    const type = a.type || "sale";
    if (type === "expense" && !s.canExpense) throw new ConvexError("You can't record expenses here. Ask the owner.");
    if (a.onCredit && !s.canCredit) throw new ConvexError("You can't give credit here. Ask the owner.");
    const party = clean(a.party, 120);
    let partyId: any;
    if (party) { const c = (await ctx.db.query("customers").withIndex("by_owner", (q) => q.eq("ownerId", s.ownerId)).collect()).find((x) => x.name.toLowerCase() === party.toLowerCase()); if (c) partyId = c._id; }
    return await insertBasket(ctx, s.ownerId, { _id: me._id, name: `${s.name} (staff)` }, { type, lines: a.lines, method: a.method, party, partyId, note: a.note, onCredit: !!a.onCredit, paid: a.paid, date: Date.now() },
      { staffId: s._id, byName: s.name });
  },
});
