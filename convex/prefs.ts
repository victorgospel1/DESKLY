// Small per-user preferences that should follow the user to every device.
import { mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser } from "./lib";

// Sections hidden from the sidebar and dashboard for now. `until` empty = until shown again.
export const setHidden = mutation({
  args: { token: v.string(), hidden: v.array(v.object({ k: v.string(), until: v.optional(v.number()) })) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).unique();
    if (!biz) throw new ConvexError("Set up your workspace first.");
    const now = Date.now(), seen = new Set<string>();
    const clean = a.hidden
      .filter((h) => /^[a-z0-9:_-]{1,40}$/i.test(h.k) && (!h.until || h.until > now) && !seen.has(h.k) && seen.add(h.k))
      .slice(0, 80)
      .map((h) => (h.until ? { k: h.k, until: h.until } : { k: h.k }));
    await ctx.db.patch(biz._id, { hiddenSections: clean });
  },
});
