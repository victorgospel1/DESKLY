import { query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./lib";

// Activity history: read-only. There is deliberately no edit or delete for these rows.
export const list = query({
  args: { token: v.string(), before: v.optional(v.number()), kind: v.optional(v.string()), action: v.optional(v.string()) },
  handler: async (ctx, { token, before, kind, action }) => {
    const u = await requireUser(ctx, token);
    let q = ctx.db.query("auditLog").withIndex("by_owner", (x) => (before ? x.eq("ownerId", u._id).lt("at", before) : x.eq("ownerId", u._id))).order("desc");
    const out: any[] = [];
    for await (const r of q) { if ((!kind || r.kind === kind) && (!action || r.action === action)) out.push(r); if (out.length >= 60) break; }
    return out;
  },
});
