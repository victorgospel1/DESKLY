import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, clean } from "./lib";

async function getBiz(ctx: any, userId: any) {
  return await ctx.db.query("businesses").withIndex("by_owner", (q: any) => q.eq("ownerId", userId)).unique();
}

export const get = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const b = await getBiz(ctx, u._id);
    if (!b) return null;
    return {
      ...b,
      logoUrl: b.logoId ? await ctx.storage.getUrl(b.logoId) : null,
      heroUrl: b.heroImageId ? await ctx.storage.getUrl(b.heroImageId) : null,
    };
  },
});

export const save = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    address: v.optional(v.string()),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    bankName: v.optional(v.string()),
    accountName: v.optional(v.string()),
    accountNumber: v.optional(v.string()),
    footerNote: v.optional(v.string()),
    displayMode: v.optional(v.string()),
    bannerColor: v.optional(v.string()),
    linksSlug: v.optional(v.string()),
  },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const name = clean(a.name, 100);
    if (!name) throw new ConvexError("Business name is required.");
    const fields = {
      name,
      address: clean(a.address, 300),
      phone: clean(a.phone, 40),
      email: clean(a.email, 120),
      bankName: clean(a.bankName, 80),
      accountName: clean(a.accountName, 120),
      accountNumber: clean(a.accountNumber, 20),
      footerNote: clean(a.footerNote, 300),
      displayMode: a.displayMode === "logo" ? "logo" : "text",
      bannerColor: /^#[0-9a-fA-F]{6}$/.test(a.bannerColor || "") ? a.bannerColor : undefined,
    } as any;
    const b = await getBiz(ctx, u._id);
    if (a.linksSlug !== undefined) {
      const slug = a.linksSlug.trim().toLowerCase();
      if (slug) {
        if (!/^[a-z0-9-]{3,30}$/.test(slug)) throw new ConvexError("Link page name must be 3 to 30 letters, numbers or dashes.");
        const taken = await ctx.db.query("businesses").withIndex("by_links_slug", (q) => q.eq("linksSlug", slug)).unique();
        if (taken && taken.ownerId !== u._id) throw new ConvexError("That link page name is taken.");
        fields.linksSlug = slug;
      } else fields.linksSlug = undefined;
    }
    if (b) await ctx.db.patch(b._id, fields);
    else await ctx.db.insert("businesses", { ownerId: u._id, currency: "NGN", ...fields });
  },
});

export const uploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireUser(ctx, token);
    return await ctx.storage.generateUploadUrl();
  },
});

export const setLogo = mutation({
  args: { token: v.string(), storageId: v.id("_storage") },
  handler: async (ctx, { token, storageId }) => {
    const u = await requireUser(ctx, token);
    const b = await getBiz(ctx, u._id);
    if (!b) throw new ConvexError("Save your business details first.");
    if (b.logoId) await ctx.storage.delete(b.logoId);
    await ctx.db.patch(b._id, { logoId: storageId });
  },
});

// Dashboard picture: upload your own, use your logo, pick a preset, or none
export const setHero = mutation({
  args: { token: v.string(), choice: v.string(), storageId: v.optional(v.id("_storage")) },
  handler: async (ctx, { token, choice, storageId }) => {
    const u = await requireUser(ctx, token);
    const b = await getBiz(ctx, u._id);
    if (!b) throw new ConvexError("Save your business details first.");
    const c = (choice || "").slice(0, 40);
    if (!/^(custom|logo|none|[a-z_]+)$/.test(c)) throw new ConvexError("Unknown picture option.");
    const patch: any = { heroChoice: c };
    if (storageId) {
      if (b.heroImageId) await ctx.storage.delete(b.heroImageId);
      patch.heroImageId = storageId;
      patch.heroChoice = "custom";
    }
    if (patch.heroChoice === "custom" && !storageId && !b.heroImageId) throw new ConvexError("Upload a picture first.");
    await ctx.db.patch(b._id, patch);
  },
});

const PROFESSIONS = new Set(["trader","tailor","food","artisan","salon","photographer","transport","health","realestate","events","programmer","freelancer","tutor","creator","farmer","other","lawyer","pos","music","shortlet","church","fitness","repair","printing","laundry","cardealer","baker","makeup","cleaner","writer","school","doctor"]);
export const setProfession = mutation({
  args: { token: v.string(), profession: v.string(), sideJobs: v.array(v.string()) },
  handler: async (ctx, { token, profession, sideJobs }) => {
    const u = await requireUser(ctx, token);
    if (!PROFESSIONS.has(profession)) throw new ConvexError("Pick what you do.");
    const side = [...new Set(sideJobs.filter((s) => PROFESSIONS.has(s) && s !== profession))].slice(0, 4);
    const b = await getBiz(ctx, u._id);
    if (b) await ctx.db.patch(b._id, { profession, sideJobs: side });
    else await ctx.db.insert("businesses", { ownerId: u._id, name: u.name + "'s business", currency: "NGN", profession, sideJobs: side });
  },
});

const ALL_MODS = new Set(["orders","appointments","invoices","quotes","measurements","projects","inventory","menu","portfolio","students","trips","farm","listings","content","events","jobs","snippets","cases","pos","gigs","bookings","members","repairs","staff","suppliers","purchases","leads","assets","agreements","budgets","loans"]);
export const setExtraMods = mutation({
  args: { token: v.string(), mods: v.array(v.string()) },
  handler: async (ctx, { token, mods }) => {
    const u = await requireUser(ctx, token);
    const b = await getBiz(ctx, u._id);
    if (!b) throw new ConvexError("Save your business details first.");
    await ctx.db.patch(b._id, { extraMods: [...new Set(mods.filter((m) => ALL_MODS.has(m)))].slice(0, 40) });
  },
});
