"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CheckSquare, CornerDownLeft, Search } from "lucide-react";
import { Sheet } from "./Sheet";
import { useLive } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { naira, prettyDate } from "@/lib/format";
import type { Route } from "@/lib/router";

const PAGES: { id: Route; label: string; hint: string }[] = [
  { id: "home", label: "Overview", hint: "Your dashboard" },
  { id: "ledger", label: "Ledger", hint: "Every sale and expense" },
  { id: "clients", label: "Clients", hint: "People you sell to" },
  { id: "tasks", label: "Tasks", hint: "Your to-do list" },
  { id: "scan", label: "Scan receipts", hint: "Photo to expense" },
  { id: "teams", label: "Teams", hint: "Share with your group" },
  { id: "ai", label: "Tally AI", hint: "Ask about your numbers" },
  { id: "tools", label: "Tools", hint: "Calculators and spreadsheets" },
  { id: "games", label: "Games", hint: "Take a break" },
  { id: "pro", label: "Tallyo Pro", hint: "Unlimited everything" },
  { id: "profile", label: "Profile", hint: "Name, logo and banner" },
  { id: "settings", label: "Settings", hint: "Theme, install and backup" },
];

/** Jump-to search over pages, entries and tasks. Opens with / or Ctrl+K. */
export function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { entries, tasks } = useLive();
  const ui = useUI();
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setQ(""); setTimeout(() => ref.current?.focus(), 30); } }, [open]);

  const needle = q.trim().toLowerCase();
  const pages = useMemo(() => PAGES.filter((p) => !needle || `${p.label} ${p.hint}`.toLowerCase().includes(needle)).slice(0, needle ? 5 : 12), [needle]);
  const found = useMemo(() => (needle ? [...entries].filter((e) => `${e.party} ${e.category} ${e.note}`.toLowerCase().includes(needle)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6) : []), [entries, needle]);
  const foundTasks = useMemo(() => (needle ? tasks.filter((t) => t.title.toLowerCase().includes(needle)).slice(0, 4) : []), [tasks, needle]);

  const first = () => {
    if (pages[0]) { ui.go(pages[0].id); onClose(); }
    else if (found[0]) { ui.openEntry({ entry: found[0] }); onClose(); }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Search">
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input ref={ref} className="input !pl-11" placeholder="Search sales, people, tasks or pages" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && first()} aria-label="Search" />
      </div>
      <div className="mt-4 space-y-4">
        {found.length > 0 && (
          <section><h3 className="label">Entries</h3>
            <ul className="space-y-1.5">{found.map((e) => (
              <li key={e.id}><button className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-raised" onClick={() => { ui.openEntry({ entry: e }); onClose(); }}>
                <span className={`grid h-9 w-9 place-items-center rounded-full border-2 border-edge ${e.type === "sale" ? "bg-lime text-on-lime" : "bg-raised"}`}>{e.type === "sale" ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{e.party || e.category}</span><span className="text-xs text-muted">{prettyDate(e.date)} · {e.category}</span></span>
                <span className="num font-bold">{naira(e.amount)}</span>
              </button></li>
            ))}</ul>
          </section>
        )}
        {foundTasks.length > 0 && (
          <section><h3 className="label">Tasks</h3>
            <ul className="space-y-1.5">{foundTasks.map((t) => (
              <li key={t.id}><button className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-raised" onClick={() => { ui.go("tasks"); onClose(); }}>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-edge bg-raised"><CheckSquare size={16} /></span>
                <span className="min-w-0 flex-1 truncate font-semibold">{t.title}</span>
              </button></li>
            ))}</ul>
          </section>
        )}
        {pages.length > 0 && (
          <section><h3 className="label">{needle ? "Pages" : "Go to"}</h3>
            <ul className="grid gap-1.5 sm:grid-cols-2">{pages.map((p, i) => (
              <li key={p.id}><button className="flex w-full items-center justify-between gap-2 rounded-2xl p-2.5 text-left hover:bg-raised" onClick={() => { ui.go(p.id); onClose(); }}>
                <span><span className="block font-semibold">{p.label}</span><span className="text-xs text-muted">{p.hint}</span></span>
                {needle && i === 0 && <CornerDownLeft size={15} className="text-muted" />}
              </button></li>
            ))}</ul>
          </section>
        )}
        {needle && !pages.length && !found.length && !foundTasks.length && <p className="py-6 text-center text-sm text-muted">Nothing matches &ldquo;{q}&rdquo;.</p>}
      </div>
    </Sheet>
  );
}
