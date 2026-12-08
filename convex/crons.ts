import { cronJobs } from "convex/server";
import { internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { DAY, notify } from "./lib";

export const orderReminders = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    for (const status of ["pending", "ready"]) {
      const rows = await ctx.db.query("orders").withIndex("by_status", (q) => q.eq("status", status)).collect();
      for (const o of rows) {
        if (o.dueDate && o.dueDate > now && o.dueDate < now + DAY) {
          await notify(ctx, o.ownerId, "Order due tomorrow", `${o.customerName}'s order (₦${o.total.toLocaleString("en-NG")}) is due ${new Date(o.dueDate).toDateString()}.`, "app/orders.html");
        }
      }
    }
  },
});

export const expirePlans = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const pros = await ctx.db.query("users").withIndex("by_plan", (q) => q.eq("plan", "pro")).collect();
    for (const u of pros) {
      const exp = u.planExpiresAt ?? 0;
      if (exp < now) {
        await ctx.db.patch(u._id, { plan: "free" });
        await notify(ctx, u._id, "Pro has ended", "Your account is back on the free plan. Renew anytime.", "app/billing.html");
      } else if (exp - now < 3 * DAY && exp - now > 2 * DAY) {
        await notify(ctx, u._id, "Pro ends soon", `Your Pro plan ends on ${new Date(exp).toDateString()}.`, "app/billing.html");
      }
    }
    // Clean up expired sessions
    const old = await ctx.db.query("sessions").filter((q) => q.lt(q.field("expiresAt"), now)).take(500);
    for (const s of old) await ctx.db.delete(s._id);
  },
});

const crons = cronJobs();
crons.daily("order reminders", { hourUTC: 6, minuteUTC: 0 }, internal.crons.orderReminders, {});
crons.daily("expire plans", { hourUTC: 0, minuteUTC: 30 }, internal.crons.expirePlans, {});
crons.daily("empty old recycle bin items", { hourUTC: 1, minuteUTC: 10 }, internal.trash.purgeOld, {});
crons.hourly("prune presence", { minuteUTC: 17 }, internal.presence.prune, {});
crons.hourly("prune meetings", { minuteUTC: 41 }, internal.meet.prune, {});
export default crons;
