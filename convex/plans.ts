// Central place for plan limits, credit costs and prices.
// Prices are in KOBO (₦1 = 100 kobo). Admin can override prices from the admin panel.

export const FREE_LIMITS = {
  historyDays: 30, // how far back free users can see in summaries
  sheets: 3,
  sheetRows: 200,
  receiptsPerMonth: 20,
  links: 30,
};

export const PRO_LIMITS = {
  sheetRows: 2000,
  links: 300,
};

// Everyone gets these free uses per day before credits are charged
export const DAILY_FREE: Record<string, number> = {
  ai: 3, // AI chat questions
  receipt: 2, // AI receipt reading
};

export const CREDIT_COST: Record<string, number> = {
  ai: 1,
  receipt: 2,
};

export const DEFAULT_PRICES: Record<string, { amount: number; label: string }> = {
  pro_monthly: { amount: 350000, label: "Pro, 1 month" },
  pro_yearly: { amount: 3500000, label: "Pro, 12 months" },
  credits_100: { amount: 150000, label: "100 credits" },
  credits_500: { amount: 600000, label: "500 credits" },
};

export const PRO_GRANTS: Record<string, { days: number; credits: number }> = {
  pro_monthly: { days: 30, credits: 300 },
  pro_yearly: { days: 365, credits: 3600 },
};

export const CREDIT_GRANTS: Record<string, number> = {
  credits_100: 100,
  credits_500: 500,
};

export const WELCOME_CREDITS = 10;

export async function getPrices(ctx: any) {
  const row = await ctx.db
    .query("settings")
    .withIndex("by_key", (q: any) => q.eq("key", "prices"))
    .unique();
  return { ...DEFAULT_PRICES, ...(row?.value ?? {}) };
}
