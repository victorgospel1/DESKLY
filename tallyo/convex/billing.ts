import { action, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { requireUser } from "./lib";
import { DEFAULT_PRICES, getPrices } from "./plans";

export const prices = query({
  args: {},
  handler: async (ctx) => await getPrices(ctx),
});

export const history = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    return await ctx.db.query("payments").withIndex("by_user", (q) => q.eq("userId", u._id)).order("desc").take(50);
  },
});

// Starts a Paystack checkout and returns the URL to redirect to
export const initialize = action({
  args: { token: v.string(), purpose: v.string() },
  handler: async (ctx, { token, purpose }): Promise<{ url: string; reference: string }> => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    const appUrl = process.env.APP_URL;
    if (!secret || !appUrl) throw new ConvexError("Payments aren't configured yet.");
    if (!(purpose in DEFAULT_PRICES)) throw new ConvexError("Unknown plan.");
    const user: any = await ctx.runQuery(internal.users.byToken, { token });
    if (!user) throw new ConvexError("UNAUTHENTICATED");
    const prices: any = await ctx.runQuery(internal.billingInternal.getPricesInternal, {});
    const amount = prices[purpose].amount;
    const reference = `bz_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    await ctx.runMutation(internal.billingInternal.createPending, { userId: user._id, reference, amount, purpose });
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        amount,
        reference,
        callback_url: `${appUrl.replace(/\/$/, "")}/app/billing.html`,
        metadata: { userId: user._id, purpose },
      }),
    });
    const data: any = await res.json();
    if (!data.status) throw new ConvexError(data.message || "Couldn't start payment.");
    return { url: data.data.authorization_url, reference };
  },
});

// Called when the user returns from Paystack. The webhook also confirms payments independently.
export const verify = action({
  args: { token: v.string(), reference: v.string() },
  handler: async (ctx, { token, reference }): Promise<{ status: string }> => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new ConvexError("Payments aren't configured yet.");
    const user: any = await ctx.runQuery(internal.users.byToken, { token });
    if (!user) throw new ConvexError("UNAUTHENTICATED");
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const data: any = await res.json();
    if (!data.status) return { status: "failed" };
    if (data.data.status === "success") {
      return await ctx.runMutation(internal.billingInternal.applyPayment, {
        reference,
        amountPaid: data.data.amount,
        expectUserId: user._id,
      });
    }
    return { status: data.data.status };
  },
});
