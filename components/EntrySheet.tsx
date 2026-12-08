"use client";
import { useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Sheet } from "./Sheet";
import { useLive, useStore } from "@/lib/store";
import { getProfession } from "@/lib/professions";
import { groupDigits, isoDate, parseAmount } from "@/lib/format";
import type { Entry } from "@/lib/types";

export function EntrySheet({ open, onClose, initial, onSaved }: { open: boolean; onClose: () => void; initial?: { type?: "sale" | "expense"; entry?: Entry; party?: string }; onSaved: (msg: string) => void }) {
  const { data, actions } = useStore();
  const { entries } = useLive();
  const prof = getProfession(data.profile?.profession);
  const editing = initial?.entry;

  const [type, setType] = useState<"sale" | "expense">("sale");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [party, setParty] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(isoDate());
  const [paid, setPaid] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    const e = initial?.entry;
    setType(e?.type ?? initial?.type ?? "sale");
    setAmount(e ? groupDigits(String(e.amount)) : "");
    setCategory(e?.category ?? "");
    setParty(e?.party ?? initial?.party ?? "");
    setNote(e?.note ?? "");
    setDate(e?.date ?? isoDate());
    setPaid(e?.paid ?? true);
    setErr("");
  }, [open, initial]);

  const cats = type === "sale" ? prof.saleCats : prof.expenseCats;
  const parties = useMemo(() => {
    const s = new Set<string>();
    entries.filter((e) => e.type === type && e.party).forEach((e) => s.add(e.party));
    return [...s].slice(0, 40);
  }, [entries, type]);

  const save = (another: boolean) => {
    const n = parseAmount(amount);
    if (n <= 0) return setErr("Enter an amount greater than zero.");
    if (!paid && !party.trim()) return setErr(type === "sale" ? "Add the customer's name so you can chase this debt." : "Add who you owe.");
    actions.saveEntry({ id: editing?.id, type, amount: n, category: category || cats[0], party: party.trim(), note: note.trim(), date, paid });
    onSaved(editing ? "Entry updated" : type === "sale" ? "Sale added" : "Expense added");
    if (another && !editing) {
      setAmount("");
      setNote("");
      setErr("");
    } else onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Edit entry" : "New entry"}>
      <div className="space-y-4">
        <div className="seg grid-cols-2" role="tablist">
          {(["sale", "expense"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={type === t} onClick={() => { setType(t); setCategory(""); }}>
              {t === "sale" ? "Sale (money in)" : "Expense (money out)"}
            </button>
          ))}
        </div>

        <div>
          <label className="label" htmlFor="amt">Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-2xl font-bold text-muted">₦</span>
            <input id="amt" autoFocus inputMode="decimal" className="input num !min-h-[64px] !pl-10 font-display !text-3xl font-bold" placeholder="0" value={amount} onChange={(e) => setAmount(groupDigits(e.target.value))} />
          </div>
        </div>

        <div>
          <span className="label">Category</span>
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={(category || cats[0]) === c} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="party">{type === "sale" ? prof.partyLabel : "Supplier"} <span className="font-normal">(optional)</span></label>
            <input id="party" className="input" list="parties" value={party} onChange={(e) => setParty(e.target.value)} placeholder={type === "sale" ? "Who paid you?" : "Who did you pay?"} />
            <datalist id="parties">{parties.map((p) => <option key={p} value={p} />)}</datalist>
          </div>
          <div>
            <label className="label" htmlFor="date">Date</label>
            <input id="date" type="date" className="input" value={date} max={isoDate()} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="note">Note <span className="font-normal">(optional)</span></label>
          <input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What was it for?" />
        </div>

        <div className="seg grid-cols-2">
          <button type="button" aria-pressed={paid} onClick={() => setPaid(true)}>
            {type === "sale" ? "Paid" : "Paid in full"}
          </button>
          <button type="button" aria-pressed={!paid} onClick={() => setPaid(false)}>
            {type === "sale" ? "Owes me" : "I still owe"}
          </button>
        </div>

        {err && <p role="alert" className="text-sm font-medium text-loss">{err}</p>}

        <div className="flex gap-2 pt-1">
          {editing && (
            <button className="btn btn-danger" aria-label="Delete entry" onClick={() => { actions.deleteEntry(editing.id); onSaved("Entry deleted"); onClose(); }}>
              <Trash2 size={18} />
            </button>
          )}
          {!editing && <button className="btn flex-1" onClick={() => save(true)}>Save and add more</button>}
          <button className="btn btn-primary flex-1" onClick={() => save(false)}>{editing ? "Save changes" : "Save"}</button>
        </div>
      </div>
    </Sheet>
  );
}
