import { query, mutation, internalQuery } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, assertOwner, clean, audit, toTrash } from "./lib";

const MODULES = new Set(["appointments", "invoices", "quotes", "measurements", "projects", "inventory", "menu", "portfolio",
  "students", "trips", "farm", "listings", "content", "events", "jobs", "snippets", "cases", "pos", "gigs", "bookings", "members", "repairs", "tasks", "notes", "goals", "reports", "aiskills", "staff", "suppliers", "purchases", "leads", "assets", "agreements", "budgets", "loans"]);
const MAX_DATA = 200_000;

function checkModule(m: string) { if (!MODULES.has(m)) throw new ConvexError("Unknown section."); }

async function withUrls(ctx: any, r: any) {
  const urls = r.imageIds?.length ? await Promise.all(r.imageIds.map((id: any) => ctx.storage.getUrl(id))) : [];
  return { ...r, imageUrls: urls };
}

const label = (m: string) => (m === "notes" ? "Doc" : m.charAt(0).toUpperCase() + m.slice(1, m.endsWith("s") && m !== "news" ? -1 : undefined));

export const list = query({
  args: { token: v.string(), module: v.string() },
  handler: async (ctx, { token, module }) => {
    const u = await requireUser(ctx, token);
    checkModule(module);
    const rows = await ctx.db.query("records").withIndex("by_owner_module", (q) => q.eq("ownerId", u._id).eq("module", module)).collect();
    rows.sort((a, b) => (b.date ?? b.createdAt) - (a.date ?? a.createdAt));
    return await Promise.all(rows.slice(0, 2000).map((r) => withUrls(ctx, r)));
  },
});

// Light listing across several modules (dashboard + AI)
export const overview = query({
  args: { token: v.string(), modules: v.array(v.string()) },
  handler: async (ctx, { token, modules }) => {
    const u = await requireUser(ctx, token);
    const out: Record<string, any[]> = {};
    for (const m of modules.slice(0, 40)) {
      if (!MODULES.has(m)) continue;
      const rows = await ctx.db.query("records").withIndex("by_owner_module", (q) => q.eq("ownerId", u._id).eq("module", m)).collect();
      out[m] = rows.map(({ imageIds, entryIds, ...r }) => ({ ...r, images: imageIds?.length ?? 0 }));
    }
    return out;
  },
});

export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("records")),
    module: v.string(),
    title: v.string(),
    status: v.optional(v.string()),
    amount: v.optional(v.number()),
    date: v.optional(v.number()),
    party: v.optional(v.string()),
    partyId: v.optional(v.id("customers")),
    data: v.optional(v.any()),
    isPublic: v.optional(v.boolean()),
    imageIds: v.optional(v.array(v.id("_storage"))),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    checkModule(a.module);
    const title = clean(a.title, 200);
    if (!title) throw new ConvexError("Add a name or title.");
    if (JSON.stringify(a.data ?? {}).length > MAX_DATA) throw new ConvexError("This record is too large.");
    if (a.partyId) await assertOwner(ctx, a.partyId, u._id);
    const f: any = {
      title, status: clean(a.status, 40), amount: typeof a.amount === "number" && isFinite(a.amount) ? Math.round(a.amount * 100) / 100 : undefined,
      date: a.date, party: clean(a.party, 160), partyId: a.partyId, data: a.data ?? {}, isPublic: a.isPublic, updatedAt: Date.now(),
    };
    if (a.imageIds) { if (a.imageIds.length > 12) throw new ConvexError("Up to 12 photos per item."); f.imageIds = a.imageIds; }
    if (a.id) {
      const r = await assertOwner(ctx, a.id, u._id);
      if (r.module !== a.module) throw new ConvexError("Section can't change.");
      // delete photos that were removed
      if (a.imageIds && r.imageIds) for (const old of r.imageIds) if (!a.imageIds.includes(old)) await ctx.storage.delete(old);
      await ctx.db.patch(a.id, f);
      await audit(ctx, u._id, u, "edit", "record", `${label(a.module)}: ${title}`, f.amount);
      return a.id;
    }
    const nid = await ctx.db.insert("records", { ownerId: u._id, module: a.module, createdAt: Date.now(), ...f });
    await audit(ctx, u._id, u, "add", "record", `${label(a.module)}: ${title}`, f.amount);
    return nid;
  },
});

export const patchData = mutation({
  args: { token: v.string(), id: v.id("records"), status: v.optional(v.string()), data: v.optional(v.any()), amount: v.optional(v.number()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const r = await assertOwner(ctx, a.id, u._id);
    const patch: any = { updatedAt: Date.now() };
    if (a.status !== undefined) patch.status = clean(a.status, 40);
    if (a.amount !== undefined) patch.amount = a.amount;
    if (a.data !== undefined) { const merged = { ...(r.data ?? {}), ...a.data }; if (JSON.stringify(merged).length > MAX_DATA) throw new ConvexError("This record is too large."); patch.data = merged; }
    await ctx.db.patch(a.id, patch);
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("records") },
  handler: async (ctx, { token, id }) => {
    const u = await requireUser(ctx, token);
    const r = await assertOwner(ctx, id, u._id);
    // photos and attached files stay with the item in the recycle bin; they're removed when the bin is emptied
    return await toTrash(ctx, u._id, u, "record", r, `${label(r.module)}: ${r.title}`, r.amount);
  },
});

export const uploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => { await requireUser(ctx, token); return await ctx.storage.generateUploadUrl(); },
});

// Turn a record into ledger entries (e.g. paid invoice → sale, trip → earning + fuel expense)
export const toLedger = mutation({
  args: {
    token: v.string(), id: v.id("records"),
    entries: v.array(v.object({ type: v.union(v.literal("sale"), v.literal("expense")), amount: v.number(), paid: v.optional(v.number()), item: v.string(), category: v.optional(v.string()), method: v.optional(v.string()) })),
    status: v.optional(v.string()),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const r = await assertOwner(ctx, a.id, u._id);
    const ids = [...(r.entryIds ?? [])];
    for (const e of a.entries) {
      if (!(e.amount > 0)) continue;
      ids.push(await ctx.db.insert("entries", {
        ownerId: u._id, type: e.type, amount: e.amount, paid: Math.min(e.amount, Math.max(0, e.paid ?? e.amount)),
        item: e.item.slice(0, 160), category: clean(e.category, 60), method: clean(e.method, 30),
        party: r.party, partyId: r.partyId, date: Date.now(), createdAt: Date.now(),
      }));
    }
    await ctx.db.patch(a.id, { entryIds: ids, status: a.status ?? r.status, updatedAt: Date.now() });
    return ids.length;
  },
});

// Public pages: menu and portfolio
export const publicList = query({
  args: { slug: v.string(), module: v.string() },
  handler: async (ctx, { slug, module }) => {
    if (module !== "menu" && module !== "portfolio") return null;
    const b = await ctx.db.query("businesses").withIndex("by_links_slug", (q) => q.eq("linksSlug", slug.toLowerCase())).unique();
    if (!b) return null;
    const rows = (await ctx.db.query("records").withIndex("by_owner_module", (q) => q.eq("ownerId", b.ownerId).eq("module", module)).collect())
      .filter((r) => r.isPublic !== false && (module !== "menu" || r.data?.available !== false));
    const items = await Promise.all(rows.map(async (r) => ({
      title: r.title, amount: r.amount, category: r.data?.category, description: r.data?.description, special: !!r.data?.special,
      imageUrls: r.imageIds?.length ? await Promise.all(r.imageIds.map((id) => ctx.storage.getUrl(id))) : [],
    })));
    return { name: b.name, phone: b.phone, address: b.address, bannerColor: b.bannerColor ?? "#2E5BFF", logoUrl: b.logoId ? await ctx.storage.getUrl(b.logoId) : null, items };
  },
});

export const forAI = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const rows = await ctx.db.query("records").withIndex("by_owner", (q) => q.eq("ownerId", userId)).collect();
    rows.sort((a, b) => b.updatedAt - a.updatedAt);
    return rows.slice(0, 60).map((r) => ({ section: r.module, title: r.title, status: r.status, amount: r.amount, date: r.date ? new Date(r.date).toDateString() : undefined, client: r.party,
      details: JSON.stringify(r.data ?? {}).slice(0, 300) }));
  },
});
