import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

async function hmacSha512Hex(secret: string, body: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
// compares every character, so the time taken doesn't leak how much of a forged signature was right
function sameString(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Paystack webhook. Set this URL in Paystack: Settings → API Keys & Webhooks
// https://<your-deployment>.convex.site/paystack/webhook
http.route({
  path: "/paystack/webhook",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return new Response("not configured", { status: 503 });
    const body = await req.text();
    if (body.length > 200_000) return new Response("too large", { status: 413 });
    const signature = (req.headers.get("x-paystack-signature") || "").toLowerCase();
    if (!sameString(signature, await hmacSha512Hex(secret, body))) return new Response("bad signature", { status: 401 });
    let event: any;
    try { event = JSON.parse(body); } catch { return new Response("bad body", { status: 400 }); }
    const ref = event?.data?.reference;
    if (typeof ref === "string" && /^inv_\d+_[a-z0-9]+$/.test(ref)) {
      // a customer paying one of our users' invoices
      if (event.event === "charge.success") {
        const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, { headers: { Authorization: `Bearer ${secret}` } });
        const data: any = await res.json().catch(() => null), d = data?.data;
        if (data?.status && d?.status === "success" && d.reference === ref && d.currency === "NGN") await ctx.runMutation(internal.invoicepayInternal.applyPaid, { reference: ref, amountKobo: d.amount, channel: d.channel });
      } else if (event.event === "charge.failed") await ctx.runMutation(internal.invoicepayInternal.markFailed, { reference: ref });
      return new Response("ok", { status: 200 });
    }
    if (typeof ref !== "string" || !/^(tly|bz)_\d+_[a-z0-9]+$/.test(ref)) return new Response("ok", { status: 200 }); // not one of ours
    if (event.event === "charge.success") {
      // Belt and braces: ask Paystack directly before giving anything away
      const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, { headers: { Authorization: `Bearer ${secret}` } });
      const data: any = await res.json().catch(() => null);
      const d = data?.data;
      if (data?.status && d?.status === "success" && d.reference === ref && d.currency === "NGN") {
        await ctx.runMutation(internal.billingInternal.applyPayment, { reference: ref, amountPaid: d.amount, channel: d.channel });
      }
    } else if (event.event === "charge.failed") {
      await ctx.runMutation(internal.billingInternal.markFailed, { reference: ref });
    }
    return new Response("ok", { status: 200 });
  }),
});

export default http;
