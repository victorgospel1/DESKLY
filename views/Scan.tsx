"use client";
import { useRef, useState } from "react";
import { Camera, ImagePlus, Sparkles, Trash2 } from "lucide-react";
import { useLive, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { compressImage, groupDigits, isoDate, naira, parseAmount, prettyDate } from "@/lib/format";
import { getProfession } from "@/lib/professions";
import { Sheet } from "@/components/Sheet";
import { Empty, PageHead } from "@/components/PageHead";
import { FREE_RECEIPTS } from "./Pro";
import type { Receipt } from "@/lib/types";

export function ScanView() {
  const { data, actions, online, isPro } = useStore();
  const { receipts } = useLive();
  const ui = useUI();
  const prof = getProfession(data.profile?.profession);
  const file = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<{ image: string } | null>(null);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(isoDate());
  const [category, setCategory] = useState(prof.expenseCats[0]);
  const [asExpense, setAsExpense] = useState(true);
  const [busy, setBusy] = useState(false);
  const [aiNote, setAiNote] = useState("");
  const [view, setView] = useState<Receipt | null>(null);

  const sorted = [...receipts].sort((a, b) => b.updatedAt - a.updatedAt);

  const pick = async (f?: File) => {
    if (!f) return;
    if (!isPro && receipts.length >= FREE_RECEIPTS) {
      ui.toast(`Free plan holds ${FREE_RECEIPTS} receipts. Delete one or go Pro.`);
      return ui.go("pro");
    }
    try {
      const image = await compressImage(f);
      setDraft({ image });
      setLabel("");
      setAmount("");
      setDate(isoDate());
      setAsExpense(true);
      setAiNote("");
    } catch (e) {
      ui.toast(e instanceof Error ? e.message : "Could not read that photo");
    }
  };

  const readWithAi = async () => {
    if (!draft) return;
    setBusy(true);
    setAiNote("");
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "receipt", image: draft.image }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Could not read this receipt");
      if (j.vendor) setLabel(j.vendor);
      if (j.amount) setAmount(groupDigits(String(j.amount)));
      if (/^\d{4}-\d{2}-\d{2}$/.test(j.date ?? "")) setDate(j.date);
      if (j.category && prof.expenseCats.includes(j.category)) setCategory(j.category);
      setAiNote("Filled in from the photo. Check the amount before saving.");
    } catch (e) {
      setAiNote(e instanceof Error ? e.message : "Could not read this receipt");
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!draft) return;
    const n = parseAmount(amount);
    const r = actions.saveReceipt({ image: draft.image, label: label.trim() || "Receipt", amount: n || undefined, date });
    if (asExpense && n > 0) {
      const e = actions.saveEntry({ type: "expense", amount: n, category, party: label.trim(), note: "From receipt", date, paid: true, receiptId: r.id });
      actions.saveReceipt({ ...r, entryId: e.id });
    }
    setDraft(null);
    ui.toast(asExpense && n > 0 ? "Receipt saved and expense added" : "Receipt saved");
  };

  return (
    <div>
      <PageHead title="Scan receipts" sub="Take a photo and keep it with the expense."
        actions={<button className="btn btn-primary hidden sm:inline-flex" onClick={() => file.current?.click()}><Camera size={18} /> Add receipt</button>} />
      <input ref={file} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />

      <button className="panel mb-5 flex w-full flex-col items-center gap-2 border-dashed p-8 text-center sm:hidden" onClick={() => file.current?.click()}>
        <Camera size={30} className="text-brand-ink" />
        <span className="font-display text-lg font-bold">Take a photo of a receipt</span>
        <span className="text-sm text-muted">Or choose one from your gallery</span>
      </button>

      {sorted.length === 0 ? (
        <Empty title="No receipts yet" hint="Photos are shrunk to save space and stay on this device. Sign in under Settings to back them up."
          action={<button className="btn" onClick={() => file.current?.click()}><ImagePlus size={17} /> Choose a photo</button>} />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {sorted.map((r) => (
            <li key={r.id}>
              <button className="panel block w-full overflow-hidden text-left" onClick={() => setView(r)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.image} alt={r.label} className="aspect-[3/4] w-full bg-raised object-cover" loading="lazy" />
                <span className="block p-3">
                  <span className="block truncate text-sm font-semibold">{r.label}</span>
                  <span className="text-xs text-muted">{prettyDate(r.date)}{r.amount ? ` · ${naira(r.amount, true)}` : ""}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Sheet open={!!draft} onClose={() => setDraft(null)} title="Save receipt">
        {draft && (
          <div className="space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={draft.image} alt="Receipt preview" className="mx-auto max-h-56 rounded-xl border border-line object-contain" />
            <button className="btn w-full" onClick={readWithAi} disabled={busy || !online}><Sparkles size={17} /> {busy ? "Reading receipt…" : "Fill in with AI"}</button>
            {aiNote && <p className="text-sm text-muted" role="status">{aiNote}</p>}
            <div><label className="label" htmlFor="rl">Label</label><input id="rl" className="input" placeholder="Shop or what you bought" value={label} onChange={(e) => setLabel(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="ra">Amount (₦)</label><input id="ra" inputMode="decimal" className="input num" placeholder="0" value={amount} onChange={(e) => setAmount(groupDigits(e.target.value))} /></div>
              <div><label className="label" htmlFor="rd">Date</label><input id="rd" type="date" className="input" value={date} max={isoDate()} onChange={(e) => setDate(e.target.value)} /></div>
            </div>
            <label className="flex min-h-11 items-center gap-3 text-[.95rem] font-medium">
              <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={asExpense} onChange={(e) => setAsExpense(e.target.checked)} />
              Also add this as an expense
            </label>
            {asExpense && (
              <div><label className="label" htmlFor="rc">Category</label>
                <select id="rc" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>{prof.expenseCats.map((c) => <option key={c}>{c}</option>)}</select></div>
            )}
            <button className="btn btn-primary w-full" onClick={save}>Save receipt</button>
          </div>
        )}
      </Sheet>

      <Sheet open={!!view} onClose={() => setView(null)} title={view?.label ?? ""} wide>
        {view && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={view.image} alt={view.label} className="mx-auto max-h-[60dvh] rounded-xl border border-line object-contain" />
            <p className="text-sm text-muted">{prettyDate(view.date)}{view.amount ? ` · ${naira(view.amount)}` : ""}</p>
            <button className="btn btn-danger w-full" onClick={() => { actions.deleteReceipt(view.id); setView(null); ui.toast("Receipt deleted"); }}><Trash2 size={17} /> Delete receipt</button>
          </div>
        )}
      </Sheet>
    </div>
  );
}
