"use client";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Download, Minus, Plus, Search } from "lucide-react";
import { useLive, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { useRoute } from "@/lib/router";
import { addDays, downloadFile, isoDate, monthKey, naira, prettyDate } from "@/lib/format";
import { Empty, PageHead } from "@/components/PageHead";

type F = "all" | "sale" | "expense" | "owing";
type R = "month" | "30" | "all";

export function LedgerView() {
  const { actions } = useStore();
  const { entries } = useLive();
  const ui = useUI();
  const { params } = useRoute();
  const [f, setF] = useState<F>("all");
  const [range, setRange] = useState<R>("month");
  const [q, setQ] = useState("");

  useEffect(() => {
    const p = params.get("f");
    if (p === "owing" || p === "sale" || p === "expense") {
      setF(p);
      setRange("all");
    }
  }, [params]);

  const list = useMemo(() => {
    const since = isoDate(addDays(new Date(), -30));
    const mk = monthKey();
    const needle = q.trim().toLowerCase();
    return entries
      .filter((e) => (f === "all" ? true : f === "owing" ? !e.paid : e.type === f))
      .filter((e) => (range === "all" || f === "owing" ? true : range === "month" ? e.date.startsWith(mk) : e.date >= since))
      .filter((e) => !needle || `${e.party} ${e.category} ${e.note}`.toLowerCase().includes(needle))
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt);
  }, [entries, f, range, q]);

  const totals = useMemo(() => {
    let inn = 0, out = 0, owed = 0, owe = 0;
    for (const e of list) {
      if (e.type === "sale") inn += e.amount; else out += e.amount;
      if (!e.paid) e.type === "sale" ? (owed += e.amount) : (owe += e.amount);
    }
    return { inn, out, owed, owe };
  }, [list]);

  const groups = useMemo(() => {
    const m = new Map<string, typeof list>();
    list.forEach((e) => m.set(e.date, [...(m.get(e.date) ?? []), e]));
    return [...m.entries()];
  }, [list]);

  const exportCsv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const rows = [["Date", "Type", "Amount", "Category", "Party", "Note", "Paid"].join(",")].concat(
      list.map((e) => [e.date, e.type, e.amount, esc(e.category), esc(e.party), esc(e.note), e.paid ? "yes" : "no"].join(",")),
    );
    downloadFile(`tallyo-ledger-${isoDate()}.csv`, rows.join("\n"), "text/csv");
  };

  const FILTERS: [F, string][] = [["all", "All"], ["sale", "Sales"], ["expense", "Expenses"], ["owing", "Unpaid"]];

  return (
    <div>
      <PageHead title="Ledger" sub="Every sale and expense, day by day."
        actions={<>
          <button className="btn btn-primary" onClick={() => ui.openEntry({ type: "sale" })}><Plus size={16} /> Sale</button>
          <button className="btn btn-dark" onClick={() => ui.openEntry({ type: "expense" })}><Minus size={16} /> Expense</button>
          <button className="orb h-11 w-11" onClick={exportCsv} disabled={!list.length} aria-label="Download CSV" title="Download CSV"><Download size={17} /></button>
        </>} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select className="input !min-h-10 !w-auto !rounded-full !px-4 !text-sm font-bold" value={range} onChange={(e) => setRange(e.target.value as R)} aria-label="Date range">
          <option value="month">This month</option>
          <option value="30">Last 30 days</option>
          <option value="all">All time</option>
        </select>
        <div className="flex gap-1.5 overflow-x-auto">{FILTERS.map(([id, label]) => <button key={id} className="chip" aria-pressed={f === id} onClick={() => setF(id)}>{label}</button>)}</div>
        <div className="relative ml-auto w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input !min-h-10 !rounded-full !pl-10 !text-sm" placeholder="Search item, customer, category" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search entries" />
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Sales" value={naira(totals.inn)} cls="card-green" />
        <Stat label="Expenses" value={naira(totals.out)} />
        <Stat label="Profit" value={naira(totals.inn - totals.out)} />
        <Stat label="Unpaid by customers" value={naira(totals.owed)} sub={totals.owe ? `You owe ${naira(totals.owe, true)}` : undefined} />
      </div>

      {groups.length === 0 ? (
        <Empty title={entries.length ? "Nothing matches" : "No entries yet"} hint={entries.length ? "Try another filter or date range." : "Add your first sale or expense. It takes about ten seconds."}
          action={<button className="btn btn-primary" onClick={() => ui.openEntry()}><Plus size={17} /> New entry</button>} />
      ) : (
        <div className="space-y-4">
          {groups.map(([date, items]) => {
            const d = new Date(date + "T00:00:00");
            const dIn = items.filter((e) => e.type === "sale").reduce((x, e) => x + e.amount, 0);
            const dOut = items.filter((e) => e.type === "expense").reduce((x, e) => x + e.amount, 0);
            return (
              <section key={date} className="panel overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b-2 border-edge bg-raised px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid w-11 place-items-center rounded-xl border-2 border-edge bg-surface py-0.5 text-center leading-tight"><span className="text-[.58rem] font-bold uppercase text-muted">{d.toLocaleDateString("en-NG", { month: "short" })}</span><span className="text-base font-extrabold">{d.getDate()}</span></span>
                    <h2 className="font-display text-lg font-extrabold">{d.toLocaleDateString("en-NG", { weekday: "long" })}</h2>
                  </div>
                  <p className="num text-sm font-bold"><span className="text-gain">+{naira(dIn)}</span><span className="text-muted"> · </span><span className="text-loss">−{naira(dOut)}</span></p>
                </div>
                <ul className="divide-y divide-line">
                  {items.map((e) => (
                    <li key={e.id} className="flex items-center gap-3 px-4 py-3">
                      <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => ui.openEntry({ entry: e })}>
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-edge text-base font-bold ${e.type === "sale" ? "bg-lime text-on-lime" : "bg-raised"}`} aria-hidden>{e.type === "sale" ? "+" : "−"}</span>
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{e.note || e.party || e.category}</span>
                          <span className="block truncate text-xs text-muted">{[e.category, e.note ? e.party : ""].filter(Boolean).join(" · ")}</span>
                        </span>
                      </button>
                      <div className="shrink-0 text-right">
                        <p className={`num font-bold ${e.type === "sale" ? "text-gain" : "text-loss"}`}>{e.type === "sale" ? "+" : "−"}{naira(e.amount)}</p>
                        {!e.paid && (
                          <button className="mt-0.5 inline-flex items-center gap-1 rounded-full border-2 border-edge bg-accent px-2 py-0.5 text-[.7rem] font-bold text-on-accent" onClick={() => { actions.saveEntry({ ...e, paid: true }); ui.toast(e.type === "sale" ? "Marked as paid" : "Marked as paid in full"); }}>
                            <CheckCircle2 size={11} /> {e.type === "sale" ? `${e.party ? "owes " + naira(e.amount, true) : "Owes you"}` : "You owe"} · Mark paid
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, sub, cls = "" }: { label: string; value: string; sub?: string; cls?: string }) {
  return (
    <div className={`panel p-4 ${cls}`}>
      <p className="text-sm font-bold opacity-80">{label}</p>
      <p className="font-display num mt-3 truncate text-[1.6rem] font-extrabold leading-none">{value}</p>
      {sub && <p className="mt-1.5 text-xs font-semibold opacity-80">{sub}</p>}
    </div>
  );
}
