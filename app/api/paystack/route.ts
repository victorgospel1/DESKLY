import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

/** Confirms a Paystack payment with the secret key, which must never reach the browser. */
export async function POST(req: NextRequest) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || secret.startsWith("PLACEHOLDER")) return NextResponse.json({ ok: false, error: "Payments are not set up on this server." }, { status: 503 });
  let b: { reference?: string; amount?: number };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 }); }
  if (!b.reference || !/^[\w-]{6,64}$/.test(b.reference)) return NextResponse.json({ ok: false, error: "Missing payment reference." }, { status: 400 });

  const price = Number(process.env.NEXT_PUBLIC_PRO_PRICE_NGN || 2500);
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(b.reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
  if (!res.ok) return NextResponse.json({ ok: false, error: "We could not confirm your payment." }, { status: 502 });
  const j = await res.json();
  const d = j?.data;
  const ok = j?.status === true && d?.status === "success" && d?.currency === "NGN" && d?.amount >= price * 100;
  return NextResponse.json(ok ? { ok: true } : { ok: false, error: "Payment was not completed." });
}
