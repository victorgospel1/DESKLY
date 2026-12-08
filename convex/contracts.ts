import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { clean, notify } from "./lib";

// Public signing page for proposals and contracts. The link carries the
// document id and its secret sign key, so no account is needed to read or sign.
export const publicGet = query({
  args: { id: v.string(), key: v.string() },
  handler: async (ctx, { id, key }) => {
    const docId = ctx.db.normalizeId("contracts", id);
    if (!docId) return null;
    const c = await ctx.db.get(docId);
    if (!c || !key || c.signKey !== key) return null;
    const b = await ctx.db
      .query("businesses")
      .withIndex("by_owner", (q) => q.eq("ownerId", c.ownerId))
      .unique();
    return {
      title: c.title,
      kind: c.kind,
      body: c.body,
      clientName: c.clientName,
      status: c.status,
      signature: c.signature ?? null,
      signedName: c.signedName ?? null,
      signedAt: c.signedAt ?? null,
      businessName: b?.name ?? "",
      logoUrl: b?.logoId ? await ctx.storage.getUrl(b.logoId) : null,
    };
  },
});

export const sign = mutation({
  args: { id: v.string(), key: v.string(), name: v.string(), signature: v.string() },
  handler: async (ctx, a) => {
    const docId = ctx.db.normalizeId("contracts", a.id);
    if (!docId) throw new ConvexError("This link isn't valid. Ask the sender for a new one.");
    const c = await ctx.db.get(docId);
    if (!c || !a.key || c.signKey !== a.key) throw new ConvexError("This link isn't valid. Ask the sender for a new one.");
    if (c.status === "signed") throw new ConvexError("This document has already been signed.");
    const name = clean(a.name, 120);
    if (!name) throw new ConvexError("Type your full name.");
    if (typeof a.signature !== "string" || !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=\s]+$/.test(a.signature))
      throw new ConvexError("Draw your signature first.");
    if (a.signature.length > 1_000_000) throw new ConvexError("That signature is too large. Clear it and try again.");
    await ctx.db.patch(docId, { status: "signed", signature: a.signature, signedName: name, signedAt: Date.now() });
    await notify(ctx, c.ownerId, "Document signed", `${name} signed “${c.title}”.`, "app/m.html?k=agreements");
    return { ok: true };
  },
});
