// Copy this file to js/config.js, then put in your own Convex URL.
// CONVEX_URL is public (it's the address of your backend), so it's fine in the browser.
// Never put secret keys (Paystack, Gemini, Resend...) in this file or anywhere in the site:
// they go into Convex with `npx convex env set NAME value`.
window.BZ_CONFIG = {
  CONVEX_URL: "https://YOUR-DEPLOYMENT.convex.cloud",
  APP_NAME: "tallyo",
  SUPPORT_EMAIL: "support@yourdomain.com",
};
