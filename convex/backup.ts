import { action, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v, ConvexError } from "convex/values";
import { requireUser } from "./lib";

// Tables a user owns, and the index that finds their rows.
const TABLES: Record<string, string> = {
  customers: "by_owner", products: "by_owner", entries: "by_owner_date", expenses: "by_owner_date", goals: "by_owner_month",
  documents: "by_owner", contracts: "by_owner", sheets: "by_owner", orders: "by_owner", receipts: "by_owner",
  links: "by_owner", records: "by_owner", files: "by_owner", staff: "by_owner", trash: "by_owner", auditLog: "by_owner",
};
const SKIP = new Set(["ownerId", "payToken", "imageIds", "storageId", "photoId", "logoId"]);

export const who = internalQuery({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const biz = await ctx.db.query("businesses").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).unique();
    const { _id, _creationTime, ownerId, logoId, paystackSubaccount, ...b }: any = biz || {};
    return { userId: u._id, account: { name: u.name, email: u.email, plan: u.plan, profession: u.profession }, business: biz ? b : null };
  },
});

export const page = internalQuery({
  args: { userId: v.id("users"), table: v.string(), cursor: v.union(v.string(), v.null()) },
  handler: async (ctx, { userId, table, cursor }) => {
    const idx = TABLES[table]; if (!idx) throw new ConvexError("Unknown table");
    const r = await (ctx.db.query(table as any) as any).withIndex(idx, (q: any) => q.eq("ownerId", userId)).paginate({ cursor, numItems: 500 });
    const rows = r.page.map((d: any) => { const o: any = {}; for (const k in d) if (!SKIP.has(k)) o[k === "_id" ? "id" : k === "_creationTime" ? "created" : k] = d[k]; return o; });
    return { rows, cursor: r.continueCursor, done: r.isDone };
  },
});

export const all = action({
  args: { token: v.string() },
  handler: async (ctx, { token }): Promise<any> => {
    const w: any = await ctx.runQuery(internal.backup.who, { token });
    const data: Record<string, any[]> = {}, counts: Record<string, number> = {};
    let total = 0;
    for (const t of Object.keys(TABLES)) {
      const rows: any[] = []; let cursor: string | null = null;
      for (let i = 0; i < 400; i++) {
        const p: any = await ctx.runQuery(internal.backup.page, { userId: w.userId, table: t, cursor });
        rows.push(...p.rows); cursor = p.cursor; total += p.rows.length;
        if (p.done) break;
        if (total > 150_000) throw new ConvexError("Your data is very large. Use the CSV downloads on each page instead.");
      }
      data[t] = rows; counts[t] = rows.length;
    }
    return { app: "Tallyo", version: 1, exportedAt: new Date().toISOString(), account: w.account, business: w.business, counts, data };
  },
});
