import { query } from "./_generated/server";

// Public: the site-wide announcement bar (website and app)
export const announcement = query({
  args: {},
  handler: async (ctx) => {
    const v: any = (await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "announcement")).unique())?.value;
    return v && v.active ? { text: v.text, link: v.link, linkLabel: v.linkLabel, tone: v.tone, where: v.where, updatedAt: v.updatedAt } : null;
  },
});
