import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

async function hmacSha512Hex(secret: string, body: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Paystack webhook: set this URL in your Paystack dashboard
// https://<your-deployment>.convex.site/paystack/webhook
http.route({
  path: "/paystack/webhook",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return new Response("not configured", { status: 500 });
    const body = await req.text();
    const signature = req.headers.get("x-paystack-signature") || "";
    const expected = await hmacSha512Hex(secret, body);
    if (signature !== expected) return new Response("bad signature", { status: 401 });
    const event = JSON.parse(body);
    const ref = event?.data?.reference;
    if (event.event === "charge.success" && ref) {
      await ctx.runMutation(internal.billingInternal.applyPayment, { reference: ref, amountPaid: event.data.amount });
    } else if (event.event === "charge.failed" && ref) {
      await ctx.runMutation(internal.billingInternal.markFailed, { reference: ref });
    }
    return new Response("ok", { status: 200 });
  }),
});

export default http;
