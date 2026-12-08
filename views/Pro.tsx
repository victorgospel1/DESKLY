"use client";
import { useState } from "react";
import { Check, Crown } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { naira, uid } from "@/lib/format";
import { PageHead } from "@/components/PageHead";

export const FREE_RECEIPTS = 30;
const KEY = process.env.NEXT_PUBLIC_PAYSTACK_KEY ?? "";
const PRICE = Number(process.env.NEXT_PUBLIC_PRO_PRICE_NGN || 2500);
const ready = KEY.startsWith("pk_");

declare global {
  interface Window { PaystackPop?: { setup: (o: Record<string, unknown>) => { openIframe: () => void } } }
}

const loadPaystack = () =>
  new Promise<void>((res, rej) => {
    if (window.PaystackPop) return res();
    const s = document.createElement("script");
    s.src = "https://js.paystack.co/v1/inline.js";
    s.onload = () => res();
    s.onerror = () => rej(new Error("Could not load Paystack. Check your connection."));
    document.head.appendChild(s);
  });

export function ProView() {
  const { data, isPro, online, actions } = useStore();
  const ui = useUI();
  const [email, setEmail] = useState(data.settings.sync?.email ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const pay = async () => {
    setErr("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter the email for your receipt.");
    setBusy(true);
    try {
      await loadPaystack();
      const ref = `tallyo_${uid().replace(/-/g, "").slice(0, 14)}`;
      window.PaystackPop!.setup({
        key: KEY, email, amount: PRICE * 100, currency: "NGN", ref,
        callback: function (r: { reference: string }) {
          fetch("/api/paystack", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference: r.reference, amount: PRICE }) })
            .then((x) => x.json())
            .then((j) => {
              if (!j.ok) throw new Error(j.error || "We could not confirm your payment.");
              const base = Math.max(Date.now(), data.settings.proUntil);
              actions.updateSettings({ proUntil: base + 30 * 86_400_000 });
              ui.toast("Tallyo Pro is on for 30 days");
            })
            .catch((e: Error) => setErr(e.message))
            .finally(() => setBusy(false));
        },
        onClose: function () { setBusy(false); },
      }).openIframe();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Payment could not start.");
      setBusy(false);
    }
  };

  const perks = ["Unlimited receipt photos", "Unlimited Tally AI answers every day", "No Pro pop-ups"];
  const left = Math.ceil((data.settings.proUntil - Date.now()) / 86_400_000);

  return (
    <div>
      <PageHead title="Tallyo Pro" sub="For businesses that scan a lot and ask a lot." />
      <div className="panel mx-auto max-w-lg p-6">
        <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-on-accent"><Crown size={22} /></span>
          <div><p className="font-display text-3xl font-extrabold">{naira(PRICE)}<span className="text-base font-medium text-muted"> a month</span></p></div></div>
        <ul className="mt-5 space-y-2.5">{perks.map((p) => <li key={p} className="flex items-center gap-2.5 font-medium"><Check size={18} className="text-gain" /> {p}</li>)}</ul>
        <p className="mt-4 text-sm text-muted">Free plan: {FREE_RECEIPTS} receipts and 10 Tally AI answers a day. Everything else in Tallyo is free, including backup and Teams.</p>

        {isPro ? (
          <p className="mt-6 rounded-xl bg-gain/15 p-4 font-semibold text-gain" role="status">Pro is active. {left} {left === 1 ? "day" : "days"} left.</p>
        ) : null}

        {ready ? (
          <div className="mt-6 space-y-3">
            <div><label className="label" htmlFor="pe">Email for your receipt</label><input id="pe" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            {err && <p role="alert" className="text-sm font-medium text-loss">{err}</p>}
            <button className="btn btn-primary w-full" onClick={pay} disabled={busy || !online}>{busy ? "Waiting for payment…" : isPro ? "Add 30 more days" : "Pay with Paystack"}</button>
            {!online && <p className="text-sm text-muted">Connect to the internet to pay.</p>}
          </div>
        ) : (
          <p className="mt-6 rounded-xl bg-raised p-4 text-sm text-muted">Payments are not set up in this build yet. Add NEXT_PUBLIC_PAYSTACK_KEY and PAYSTACK_SECRET_KEY to .env.local.</p>
        )}
      </div>
    </div>
  );
}
