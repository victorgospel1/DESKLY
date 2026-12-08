import { mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { getUser, clean } from "./lib";

export const submit = mutation({
  args: { token: v.optional(v.string()), name: v.string(), email: v.string(), message: v.string() },
  handler: async (ctx, a) => {
    const u = await getUser(ctx, a.token);
    const name = clean(a.name, 100);
    const email = clean(a.email, 120);
    const message = clean(a.message, 3000);
    if (!name || !email || !message) throw new ConvexError("Fill in your name, email and message.");
    await ctx.db.insert("support", { userId: u?._id, name, email, message, status: "open", createdAt: Date.now() });
  },
});
