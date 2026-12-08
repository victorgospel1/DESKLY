"use client";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Camera, Check, Clock, HandCoins, LayoutGrid, MessageCircle, PenLine, PiggyBank, Plus, Receipt, RotateCcw, SlidersHorizontal, Smile, Sparkles, Store, TrendingUp, UserPlus, Wallet, X } from "lucide-react";
import { useLive, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { useInstall } from "@/lib/install";
import { computeStats, taskBuckets } from "@/lib/stats";
import { addDays, daysBetween, greeting, groupDigits, isoDate, naira, parseAmount, prettyDate, prettyDue, uid, waLink } from "@/lib/format";
import { Sheet } from "@/components/Sheet";
import { Marquee } from "@/components/Marquee";
import { WidgetGrid } from "@/components/WidgetGrid";
import { CashFlow, Mascot, Ring } from "@/components/Charts";
import { CardId, CardLayout, Client, DEFAULT_CARDS, Entry, Goal, WIDGET_META } from "@/lib/types";

const pct = (now: number, before: number) => (before !== 0 ? Math.round(((now - before) / Math.abs(before)) * 100) : null);
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

function Delta({ value, inverse = false, light = false }: { value: number | null; inverse?: boolean; light?: boolean }) {
  if (value === null) return null;
  const good = inverse ? value <= 0 : value >= 0;
  return (
    <span className={`num inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[.72rem] font-bold ${light ? "bg-white/20 text-white" : good ? "bg-lime/70 text-on-lime" : "bg-loss/15 text-loss"}`}>
      {value >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}{value >= 0 ? "+" : ""}{value}%
    </span>
  );
}

function Stat({ icon: Icon, label, value, foot }: { icon: typeof Wallet; label: string; value: string; foot: ReactNode }) {
  return (
    <div className="flex h-full flex-col justify-between gap-5">
      <div className="flex items-center gap-2 pr-6"><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-current/80 bg-white/15"><Icon size={15} /></span><p className="text-sm font-bold opacity-80">{label}</p></div>
      <div>
        <p className="font-display num truncate text-[1.65rem] font-extrabold leading-none">{value}</p>
        <div className="mt-2 flex min-h-5 flex-wrap items-center gap-1.5 text-xs font-semibold opacity-90">{foot}</div>
      </div>
    </div>
  );
}

const niceUp = (v: number) => { const e = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(v, 1))) - 1)); return Math.ceil(v / e) * e; };

type Ui = ReturnType<typeof useUI>;
type Acts = ReturnType<typeof useStore>["actions"];

function TasksCard({ buckets, today, actions }: { buckets: ReturnType<typeof taskBuckets>; today: string; actions: Acts }) {
  const [tab, setTab] = useState<"overdue" | "today" | "next" | "none">(buckets.overdue.length ? "overdue" : "today");
  const [title, setTitle] = useState("");
  const lists = { overdue: buckets.overdue, today: buckets.today, next: buckets.later, none: buckets.nodate };
  const tabs: { k: typeof tab; l: string }[] = [{ k: "today", l: "Today" }, { k: "overdue", l: "Overdue" }, { k: "next", l: "Next" }, { k: "none", l: "No date" }];
  const add = (e: FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    actions.saveTask({ title: t, due: tab === "today" ? `${today}T23:59` : undefined });
    setTitle("");
  };
  return (
    <div>
      <div className="flex items-center justify-between gap-2 pr-8"><h2 className="font-display text-xl font-extrabold">My tasks</h2><a href="#/tasks" className="btn btn-sm">All tasks</a></div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {tabs.map(({ k, l }) => <button key={k} className="chip !min-h-8 !px-3 !text-xs" aria-pressed={tab === k} onClick={() => setTab(k)}>{l} <span className="opacity-70">{lists[k].length}</span></button>)}
      </div>
      <form onSubmit={add} className="mt-3"><input className="input !min-h-10 !text-sm" placeholder="Add a task, press Enter" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="New task" /></form>
      <ul className="mt-2">
        {lists[tab].slice(0, 4).map((t) => (
          <li key={t.id} className="flex items-start gap-3 border-b border-line py-2.5 last:border-0">
            <button className="group mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-edge hover:bg-lime" onClick={() => actions.toggleTask(t.id)} aria-label={`Mark ${t.title} done`}><Check size={11} strokeWidth={3} className="opacity-0 group-hover:opacity-100" /></button>
            <div className="min-w-0"><p className="truncate text-sm font-semibold">{t.title}</p>{t.due && <p className={`text-xs ${tab === "overdue" ? "font-bold text-loss" : "text-muted"}`}>{tab === "overdue" ? "Overdue · " : ""}{prettyDue(t.due)}</p>}</div>
          </li>
        ))}
        {lists[tab].length === 0 && <li className="py-4 text-sm text-muted">Nothing here. Type above to add one.</li>}
      </ul>
    </div>
  );
}

function RecentCard({ entries, ui }: { entries: Entry[]; ui: Ui }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const rows = [...entries].filter((e) => !needle || `${e.party} ${e.category} ${e.note}`.toLowerCase().includes(needle)).sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt).slice(0, 7);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
        <h2 className="font-display text-xl font-extrabold">Recent activities</h2>
        <div className="flex items-center gap-2"><input className="input !min-h-9 !w-40 !rounded-full !px-3.5 !text-sm" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search activities" /><a href="#/ledger" className="btn btn-sm">View all</a></div>
      </div>
      <div className="mt-3 hidden grid-cols-[84px_minmax(0,1fr)_110px_100px_92px] gap-3 px-2 pb-2 text-xs font-bold text-muted md:grid"><span>Ref</span><span>Activity</span><span>Amount</span><span>Status</span><span>Date</span></div>
      <ul className="md:border-t md:border-line">
        {rows.length === 0 && <li className="py-6 text-sm text-muted">{needle ? "No match." : "No entries yet. Your first sale takes ten seconds."}</li>}
        {rows.map((e) => (
          <li key={e.id} className="border-b border-line last:border-0">
            <button onClick={() => ui.openEntry({ entry: e })} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-raised md:grid-cols-[84px_minmax(0,1fr)_110px_100px_92px]">
              <span className="num hidden text-xs font-semibold text-muted md:block">TLY-{e.id.replace(/[^a-z0-9]/gi, "").slice(-5).toUpperCase()}</span>
              <span className="flex min-w-0 items-center gap-2.5">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-edge ${e.type === "sale" ? "bg-lime text-on-lime" : "bg-raised"}`}>{e.type === "sale" ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}</span>
                <span className="min-w-0"><span className="block truncate text-sm font-bold">{e.note || e.category || e.party}</span><span className="block truncate text-xs text-muted">{e.party || e.category}<span className="md:hidden"> · {prettyDate(e.date)}</span></span></span>
              </span>
              <span className={`num text-right text-sm font-bold md:text-left ${e.type === "sale" ? "text-gain" : "text-loss"}`}>{e.type === "sale" ? "+" : "−"}{naira(e.amount)}</span>
              <span className="hidden items-center gap-1.5 text-xs font-semibold md:inline-flex"><i className={`h-2 w-2 rounded-full ${e.type === "expense" ? "bg-muted" : e.paid ? "bg-gain" : "bg-[#f59e0b]"}`} />{e.type === "expense" ? "Expense" : e.paid ? "Completed" : "Unpaid"}</span>
              <span className="num hidden text-xs text-muted md:block">{prettyDate(e.date)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AiCard({ ui }: { ui: Ui }) {
  const [q, setQ] = useState("");
  const ask = (text: string) => ui.go("ai", `q=${encodeURIComponent(text)}`);
  return (
    <div className="relative z-[1]">
      <div className="flex items-center gap-3 pr-8">
        <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-white/60 bg-white text-brand"><Sparkles size={18} /></span>
        <div><p className="font-display text-lg font-extrabold leading-tight">Tally AI</p><p className="text-xs text-white/80">Answers from your whole workspace</p></div>
      </div>
      <form className="mt-4 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (q.trim()) ask(q.trim()); }}>
        <input className="input !min-h-11 !border-white/50 !bg-white/15 !text-sm !text-white placeholder:!text-white/75" placeholder="Ask about your work..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ask Tally AI" />
        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-edge bg-lime text-on-lime" aria-label="Ask"><ArrowRight size={18} strokeWidth={2.6} /></button>
      </form>
      <div className="mt-3 grid grid-cols-2 gap-2 pb-8">
        {["Plan my day", "Who owes me money?", "Where am I overspending?", "Monthly report"].map((p) => <button key={p} className="rounded-full border border-white/50 bg-white/15 px-3 py-2 text-left text-xs font-semibold leading-tight hover:bg-white/25" onClick={() => ask(p === "Monthly report" ? "Write my monthly report" : p)}>{p}</button>)}
      </div>
    </div>
  );
}

function GoalSheet({ goal: g, goals, actions, ui, onClose }: { goal: Goal | null; goals: Goal[]; actions: Acts; ui: Ui; onClose: () => void }) {
  const n = new Date();
  const [kind, setKind] = useState<Goal["kind"]>(g?.kind ?? "sales");
  const [target, setTarget] = useState(g ? groupDigits(String(g.target)) : "");
  const [start, setStart] = useState(g?.start ?? isoDate(new Date(n.getFullYear(), n.getMonth(), 1)));
  const [by, setBy] = useState(g?.by ?? isoDate(new Date(n.getFullYear(), n.getMonth() + 1, 0)));
  const ok = parseAmount(target) > 0 && by >= start;
  return (
    <Sheet open onClose={onClose} title={g ? "Edit goal" : "New goal"}>
      <div className="space-y-4">
        <div className="seg grid-cols-2" role="group" aria-label="Goal type">{([["sales", "Sales"], ["clients", "New clients"]] as const).map(([k, l]) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{l}</button>)}</div>
        <div><span className="label">{kind === "sales" ? "How much do you want to sell?" : "How many new clients?"}</span><input className="input num" inputMode="numeric" placeholder={kind === "sales" ? "1,500,000" : "20"} value={target} onChange={(e) => setTarget(groupDigits(e.target.value))} aria-label="Target" /></div>
        <div className="grid grid-cols-2 gap-3"><div><span className="label">From</span><input type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} /></div><div><span className="label">By</span><input type="date" className="input" value={by} onChange={(e) => setBy(e.target.value)} /></div></div>
        <div className="flex gap-2">
          {g && <button className="btn btn-danger flex-1" onClick={() => { actions.updateSettings({ goals: goals.filter((x) => x.id !== g.id) }); onClose(); }}>Delete</button>}
          <button className="btn btn-primary flex-1" disabled={!ok} onClick={() => { const goal: Goal = { id: g?.id ?? uid(), kind, target: parseAmount(target), start, by }; actions.updateSettings({ goals: g ? goals.map((x) => (x.id === g.id ? goal : x)) : [...goals, goal] }); onClose(); ui.toast("Goal saved"); }}>Save goal</button>
        </div>
      </div>
    </Sheet>
  );
}

function LimitSheet({ current, suggested, actions, ui, onClose }: { current: number; suggested: number; actions: Acts; ui: Ui; onClose: () => void }) {
  const [v, setV] = useState(current ? groupDigits(String(current)) : "");
  return (
    <Sheet open onClose={onClose} title="Monthly spending limit">
      <div className="space-y-4">
        <p className="text-sm text-muted">The most you want to spend in a month. The bar turns yellow at 80% and red when you pass it.</p>
        <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-xl font-bold text-muted">₦</span><input autoFocus inputMode="numeric" className="input num !min-h-14 !pl-10 !text-2xl font-bold" placeholder={groupDigits(String(suggested))} value={v} onChange={(e) => setV(groupDigits(e.target.value))} aria-label="Limit" /></div>
        <div className="flex gap-2">
          {current > 0 && <button className="btn flex-1" onClick={() => { actions.updateSettings({ spendLimit: 0 }); onClose(); }}>Use suggested</button>}
          <button className="btn btn-primary flex-1" onClick={() => { const n = parseAmount(v); if (n > 0) { actions.updateSettings({ spendLimit: n }); onClose(); ui.toast("Limit saved"); } }}>Save limit</button>
        </div>
      </div>
    </Sheet>
  );
}

function PhoneSheet({ target, clients, who, actions, onClose }: { target: { name: string; amount: number }; clients: Client[]; who: string; actions: Acts; onClose: () => void }) {
  const [ph, setPh] = useState("");
  return (
    <Sheet open onClose={onClose} title={`Remind ${target.name}`}>
      <div className="space-y-4">
        <p className="text-sm text-muted">Add their WhatsApp number once. Tallyo saves it with the client and opens a ready-to-send message.</p>
        <input autoFocus type="tel" inputMode="tel" className="input" placeholder="0803 123 4567" value={ph} onChange={(e) => setPh(e.target.value)} aria-label="WhatsApp number" />
        <button className="btn btn-primary w-full" disabled={ph.replace(/\D/g, "").length < 7} onClick={() => {
          const rest = clients.filter((c) => c.name.toLowerCase() !== target.name.toLowerCase());
          actions.updateSettings({ clients: [...rest, { name: target.name, phone: ph.trim() }] });
          window.open(waLink(ph, `Hi ${target.name}, a friendly reminder that ${naira(target.amount)} is still outstanding with ${who}. Thank you!`), "_blank", "noopener");
          onClose();
        }}><MessageCircle size={16} /> Save and open WhatsApp</button>
      </div>
    </Sheet>
  );
}

export function HomeView() {
  const { data, actions, isPro } = useStore();
  const { entries, tasks, receipts } = useLive();
  const ui = useUI();
  const { canInstall, install, ios, installed } = useInstall();
  const st = data.settings;
  const [arranging, setArranging] = useState(false);
  const [custom, setCustom] = useState(false);
  const [goalSheet, setGoalSheet] = useState<Goal | "new" | null>(null);
  const [limitOpen, setLimitOpen] = useState(false);
  const [phoneFor, setPhoneFor] = useState<{ name: string; amount: number } | null>(null);

  const stats = useMemo(() => computeStats(entries), [entries]);
  const buckets = useMemo(() => taskBuckets(tasks), [tasks]);
  const urgent = buckets.overdue.length + buckets.today.length;
  const firstName = (data.profile?.name ?? "").split(" ")[0];
  const today = isoDate();

  // older builds kept a single monthly target; it becomes a goal
  useEffect(() => {
    if (st.monthlyTarget > 0 && st.goals.length === 0) {
      const n = new Date();
      actions.updateSettings({ monthlyTarget: 0, goals: [{ id: uid(), kind: "sales", target: st.monthlyTarget, start: isoDate(new Date(n.getFullYear(), n.getMonth(), 1)), by: isoDate(new Date(n.getFullYear(), n.getMonth() + 1, 0)) }] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const layout: CardLayout[] = useMemo(() => {
    const seen = new Set<string>();
    const have: CardLayout[] = [];
    for (const c of st.cards as Partial<CardLayout>[]) {
      if (!c?.id || !(c.id in WIDGET_META) || seen.has(c.id)) continue;
      seen.add(c.id);
      have.push({ id: c.id, w: clamp(c.w ?? WIDGET_META[c.id].w, 2, 12), h: c.h, hidden: c.hidden });
    }
    return [...have, ...DEFAULT_CARDS.filter((d) => !seen.has(d.id))];
  }, [st.cards]);
  const save = (next: CardLayout[]) => actions.updateSettings({ cards: next });

  // who owes money, oldest debt first
  const debtors = useMemo(() => {
    const m = new Map<string, { name: string; amount: number; oldest: string }>();
    for (const e of entries) {
      if (e.type !== "sale" || e.paid) continue;
      const name = e.party || "Unnamed";
      const r = m.get(name) ?? { name, amount: 0, oldest: e.date };
      r.amount += e.amount;
      if (e.date < r.oldest) r.oldest = e.date;
      m.set(name, r);
    }
    return [...m.values()].map((r) => ({ ...r, days: daysBetween(r.oldest) })).sort((a, b) => b.days - a.days || b.amount - a.amount);
  }, [entries]);

  const phoneOf = (name: string) => st.clients.find((c) => c.name.toLowerCase() === name.toLowerCase())?.phone ?? "";
  const remind = (name: string, amount: number) => {
    const phone = phoneOf(name);
    if (!phone) { setPhoneFor({ name, amount }); return; }
    const who = data.profile?.businessName || data.profile?.name || "me";
    window.open(waLink(phone, `Hi ${name}, a friendly reminder that ${naira(amount)} is still outstanding with ${who}. Thank you!`), "_blank", "noopener");
  };

  const goalProgress = (g: Goal) => {
    const sales = entries.filter((e) => e.type === "sale" && e.date >= g.start && e.date <= g.by);
    return g.kind === "sales" ? sales.reduce((s, e) => s + e.amount, 0) : new Set(sales.map((e) => e.party.trim().toLowerCase()).filter(Boolean)).size;
  };

  const monthCount = entries.filter((e) => e.date.startsWith(today.slice(0, 7))).length;
  const margin = stats.inM > 0 ? Math.round((stats.netM / stats.inM) * 100) : null;

  /* ---- widget bodies ---- */
  const Checklist = () => {
    const steps = [
      { icon: Store, title: "Add your business details", text: "Your name and business show on your profile.", done: !!data.profile?.businessName, go: () => ui.go("profile") },
      { icon: PenLine, title: "Record your first sale", text: "Tap Record sale. Tallyo does the maths.", done: entries.some((e) => e.type === "sale"), go: () => ui.openEntry({ type: "sale" }) },
      { icon: UserPlus, title: "Add a customer", text: "Know who owes you and remind them on WhatsApp.", done: st.clients.length > 0 || entries.some((e) => e.type === "sale" && !!e.party), go: () => ui.go("clients") },
      { icon: Camera, title: "Scan a receipt", text: "Snap it and Tallyo fills in the expense.", done: receipts.length > 0, go: () => ui.go("scan") },
      { icon: Sparkles, title: "Ask Tally AI a question", text: "Try “Who owes me money?”", done: st.askedAi, go: () => ui.go("ai", `q=${encodeURIComponent("Who owes me money?")}`) },
    ];
    const done = steps.filter((s) => s.done).length;
    const next = steps.find((s) => !s.done);
    return (
      <div>
        <div className="flex items-center gap-3 pr-9">
          <Ring done={done} total={steps.length} />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-extrabold leading-tight">Get Tallyo working for you</h2>
            <p className="text-sm text-muted">{done === steps.length ? "All done. You're set." : `Nice, ${done} of ${steps.length} done. Next: ${next!.title.charAt(0).toLowerCase() + next!.title.slice(1)}.`}</p>
          </div>
          <button className="orb h-9 w-9" onClick={() => actions.updateSettings({ checklistDismissed: true })} aria-label="Hide checklist"><X size={16} /></button>
        </div>
        <div className="no-scrollbar -mx-1 mt-4 flex snap-x gap-3 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-5">
          {steps.map(({ icon: Icon, title, text, done: d, go }) => (
            <div key={title} className={`w-[15rem] shrink-0 snap-start rounded-2xl border-2 border-edge p-3.5 sm:w-auto ${d ? "bg-raised" : "bg-surface"}`}>
              <div className="flex items-start gap-2.5">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-edge ${d ? "bg-lime text-on-lime" : "bg-accent text-on-accent"}`}>{d ? <Check size={17} strokeWidth={3} /> : <Icon size={17} />}</span>
                <div className="min-w-0"><p className="text-[.9rem] font-bold leading-tight">{title}</p><p className="mt-1 text-xs leading-snug text-muted">{text}</p></div>
              </div>
              <div className="mt-3">{d ? <span className="inline-flex items-center gap-1 text-xs font-bold text-gain"><Check size={13} /> Done</span> : <button className="inline-flex items-center gap-1 text-xs font-bold underline-offset-4 hover:underline" onClick={go}>Start <ArrowRight size={13} /></button>}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const Maths = () => (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4 sm:w-[17rem] sm:shrink-0">
        <Mascot />
        <div className="pr-6"><h2 className="font-display text-[1.6rem] font-extrabold leading-[1.05]">Tallyo did the maths</h2><p className="mt-1.5 text-sm text-muted">Here&apos;s what that&apos;s worth to you this month.</p></div>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { c: "tint-mint", i: PenLine, v: String(monthCount), t: "sales and expenses written down" },
          { c: "tint-peach", i: HandCoins, v: naira(stats.owedTotal, true), t: `still owed by ${stats.owedList.length} ${stats.owedList.length === 1 ? "person" : "people"}` },
          { c: "tint-sky", i: TrendingUp, v: naira(stats.netM, true), t: "profit you can actually keep" },
          { c: "tint-sun", i: Clock, v: `${(entries.length * 4 / 60).toFixed(1)} hrs`, t: "of notebook work saved (est.)" },
        ].map(({ c, i: Icon, v, t }) => (
          <div key={t} className={`rise rounded-2xl border-2 border-edge p-3.5 ${c}`}>
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-edge bg-surface"><Icon size={15} /></span>
            <p className="font-display num mt-3 text-[1.6rem] font-extrabold leading-none">{v}</p>
            <p className="mt-1.5 text-xs font-semibold leading-snug text-muted">{t}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const limit = st.spendLimit || niceUp(Math.max(stats.outLast, stats.outM) * 1.2);
  const spendPct = limit > 0 ? Math.round((stats.outM / limit) * 100) : 0;

  const bodies: Record<CardId, () => { node: ReactNode; className?: string; bare?: boolean }> = {
    checklist: () => ({ node: Checklist() }),
    maths: () => ({ node: Maths() }),
    kept: () => ({
      node: (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <p className="pr-6 text-sm font-bold text-muted">Money you kept</p>
            <p className="font-display num mt-1 truncate text-[2.2rem] font-extrabold leading-none">{naira(stats.netM)}</p>
            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted"><Delta value={pct(stats.netM, stats.netLast)} /> {pct(stats.netM, stats.netLast) === null ? "This month" : "than last month"}</p>
          </div>
          <div className="flex gap-2"><button className="btn btn-primary btn-sm flex-1" onClick={() => ui.openEntry({ type: "sale" })}><Plus size={15} /> Record sale</button><button className="btn btn-dark btn-sm flex-1" onClick={() => ui.openEntry({ type: "expense" })}>Add expense</button></div>
        </div>
      ),
    }),
    moneyIn: () => ({ className: "card-green", node: <Stat icon={Wallet} label="Money in" value={naira(stats.inM, true)} foot={<><Delta light value={pct(stats.inM, stats.inLast)} /> This month</>} /> }),
    moneyOut: () => ({ node: <Stat icon={Receipt} label="Money out" value={naira(stats.outM, true)} foot={<><Delta inverse value={pct(stats.outM, stats.outLast)} /> This month</>} /> }),
    owed: () => ({ node: <Stat icon={HandCoins} label="Owed to you" value={naira(stats.owedTotal, true)} foot={<>{stats.owedList.length} {stats.owedList.length === 1 ? "person" : "people"}</>} /> }),
    margin: () => ({ node: <Stat icon={PiggyBank} label="Profit margin" value={margin === null ? "—" : `${margin}%`} foot={<>of sales you keep</>} /> }),
    chase: () => ({
      node: (
        <div>
          <div className="flex items-start justify-between gap-3 pr-8">
            <div><h2 className="font-display text-xl font-extrabold">Who to chase</h2><p className="text-sm text-muted">{debtors.length ? `${naira(debtors.reduce((s, d) => s + d.amount, 0))} is late from ${debtors.length} ${debtors.length === 1 ? "person" : "people"}. Oldest first.` : "Nobody owes you right now."}</p></div>
            <button className="btn btn-sm" onClick={() => ui.go("ledger", "f=owing")}>All debtors</button>
          </div>
          <ul className="mt-3 space-y-2">
            {debtors.slice(0, 5).map((d) => (
              <li key={d.name} className="flex items-center gap-3 rounded-2xl bg-raised p-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-edge bg-surface text-sm font-bold">{d.name[0]?.toUpperCase()}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{d.name}</span><span className="text-xs font-semibold text-loss">owing {d.days === 0 ? "since today" : `${d.days} day${d.days === 1 ? "" : "s"}`}</span></span>
                <span className="num text-sm font-bold">{naira(d.amount)}</span>
                <button className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-edge bg-[#25d366] px-3 text-xs font-bold text-[#06280f] shadow-[0_2px_0_var(--edge)] active:translate-y-0.5 active:shadow-none" onClick={() => remind(d.name, d.amount)}><MessageCircle size={14} /> Remind</button>
              </li>
            ))}
            {debtors.length === 0 && <li className="rounded-2xl bg-raised p-4 text-sm text-muted">Mark a sale &ldquo;Owes me&rdquo; and it shows up here with a WhatsApp reminder button.</li>}
          </ul>
        </div>
      ),
    }),
    goals: () => ({
      node: (
        <div>
          <div className="flex items-center justify-between gap-2 pr-8"><h2 className="font-display text-xl font-extrabold">Goals</h2><button className="btn btn-sm btn-dark" onClick={() => setGoalSheet("new")}><Plus size={14} /> New goal</button></div>
          <ul className="mt-3 space-y-4">
            {st.goals.map((g) => {
              const got = goalProgress(g), p = clamp(Math.round((got / g.target) * 100), 0, 100);
              return (
                <li key={g.id}>
                  <button className="block w-full text-left" onClick={() => setGoalSheet(g)}>
                    <div className="flex items-baseline justify-between gap-2"><p className="truncate text-sm font-bold">{g.kind === "sales" ? `${naira(g.target, true)} in sales` : `${g.target} new clients`}</p><p className="num text-sm font-extrabold">{p}%</p></div>
                    <p className="text-xs text-muted">by {new Date(g.by + "T00:00:00").toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</p>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border-2 border-edge bg-raised"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${p}%` }} /></div>
                    <p className="num mt-1 text-xs text-muted">{g.kind === "sales" ? `${groupDigits(String(got))} of ${groupDigits(String(g.target))}` : `${got} of ${g.target}`}</p>
                  </button>
                </li>
              );
            })}
            {st.goals.length === 0 && <li className="text-sm text-muted">Set a sales target or a client goal and watch the bar fill.</li>}
          </ul>
        </div>
      ),
    }),
    cashflow: () => ({ node: <CashFlow entries={entries} /> }),
    tasks: () => ({ node: <TasksCard buckets={buckets} today={today} actions={actions} /> }),
    recent: () => ({ node: <RecentCard entries={entries} ui={ui} /> }),
    ai: () => ({ className: "card-brand", node: <AiCard ui={ui} /> }),
    spend: () => ({
      node: (
        <div>
          <div className="flex items-center justify-between gap-2 pr-8"><h2 className="font-display text-lg font-extrabold leading-tight">Monthly spending limit</h2><button className="btn btn-sm" onClick={() => setLimitOpen(true)}>Set</button></div>
          {limit > 0 ? (
            <>
              <div className="mt-4 h-3 overflow-hidden rounded-full border-2 border-edge bg-raised" role="progressbar" aria-valuenow={clamp(spendPct, 0, 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Spent this month"><div className="h-full rounded-full transition-all" style={{ width: `${clamp(spendPct, 2, 100)}%`, background: spendPct > 100 ? "var(--loss)" : spendPct > 80 ? "var(--accent)" : "var(--gain)" }} /></div>
              <p className="num mt-2 text-xs font-semibold text-muted"><b className="text-ink">{naira(stats.outM)}</b> spent out of {naira(limit)}{st.spendLimit ? "" : " (suggested)"}</p>
            </>
          ) : <p className="mt-3 text-sm text-muted">Set a limit and Tallyo will warn you before you overspend.</p>}
        </div>
      ),
    }),
    coming: () => {
      const horizon = isoDate(addDays(new Date(), 7));
      const list = tasks.filter((t) => !t.done && t.due && t.due.slice(0, 10) <= horizon).sort((a, b) => (a.due ?? "").localeCompare(b.due ?? "")).slice(0, 4);
      return {
        node: (
          <div>
            <div className="flex items-baseline justify-between gap-2 pr-8"><h2 className="font-display text-lg font-extrabold">Coming up</h2><span className="text-xs font-semibold text-muted">Next 7 days</span></div>
            <ul className="mt-3 space-y-2.5">
              {list.map((t) => {
                const d = new Date(t.due!), late = d < new Date();
                return (
                  <li key={t.id} className="flex items-center gap-3">
                    <span className={`grid w-11 shrink-0 place-items-center rounded-xl border-2 border-edge py-0.5 text-center leading-tight ${late ? "bg-loss/15" : "bg-sun"}`}><span className="text-[.6rem] font-bold uppercase">{d.toLocaleDateString("en-NG", { weekday: "short" })}</span><span className="text-base font-extrabold">{d.getDate()}</span></span>
                    <span className="min-w-0"><span className="block truncate text-sm font-bold">{t.title}</span><span className={`text-xs ${late ? "font-bold text-loss" : "text-muted"}`}>{late ? "Overdue" : prettyDue(t.due!)}</span></span>
                  </li>
                );
              })}
              {list.length === 0 && <li className="text-sm text-muted">Nothing coming up. Add a task with a date and it appears here.</li>}
            </ul>
          </div>
        ),
      };
    },
    plan: () => ({
      node: (
        <div>
          <h2 className="font-display text-lg font-extrabold">My account</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <a href="#/pro" className="card-dark rounded-2xl border-2 border-edge p-3.5">
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[.65rem] font-bold">{isPro ? "Pro" : "Free"}</span>
              <p className="mt-5 text-sm font-bold">{isPro ? "Pro is on" : "Go Pro"} <ArrowRight size={13} className="inline" /></p>
              <p className="text-xs text-white/70">{isPro && st.proUntil ? `Until ${new Date(st.proUntil).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}` : "Unlimited AI"}</p>
            </a>
            <a href="#/settings" className="card-green rounded-2xl border-2 border-edge p-3.5">
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[.65rem] font-bold">{st.sync ? "On" : "Local"}</span>
              <p className="mt-5 text-sm font-bold">Backup <ArrowRight size={13} className="inline" /></p>
              <p className="truncate text-xs text-white/80">{st.sync ? st.sync.email : "This device only"}</p>
            </a>
          </div>
        </div>
      ),
    }),
  };

  const visible = layout.filter((c) => !(c.id === "checklist" && st.checklistDismissed));

  return (
    <div>
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[2rem] font-extrabold leading-[1.05] sm:text-[2.6rem]">{greeting()}, {firstName}</h1>
          <p className="mt-1.5 text-[.95rem] text-muted">Stay on top of your sales, spending and the people who owe you.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className={`orb h-11 w-11 ${arranging ? "!bg-lime !text-on-lime" : ""}`} onClick={() => setArranging((v) => !v)} aria-pressed={arranging} aria-label="Arrange cards" title="Arrange cards"><LayoutGrid size={18} /></button>
          <button className="orb h-11 w-11" onClick={() => { save(DEFAULT_CARDS); ui.toast("Layout reset"); }} aria-label="Reset layout" title="Reset layout"><RotateCcw size={18} /></button>
          <button className="orb h-11 w-11" onClick={() => setCustom(true)} aria-label="Customise widgets" title="Customise widgets"><SlidersHorizontal size={18} /></button>
        </div>
      </header>

      <div className="mb-3 lg:hidden"><Marquee /></div>

      {!st.tipDismissed && (
        <div className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-edge bg-accent px-4 py-2.5 text-on-accent shadow-[var(--shadow-card)]">
          <Smile size={22} className="shrink-0" />
          <p className="min-w-0 flex-1 text-sm font-semibold"><b>Make it yours.</b> <span className="lg:hidden">Press and hold a card, then move it. Or grab the dots.</span><span className="hidden lg:inline">Grab any card and move it. Pull the green corner to make it bigger or smaller.</span></p>
          <button className="btn btn-dark btn-sm" onClick={() => actions.updateSettings({ tipDismissed: true })}>Got it</button>
        </div>
      )}

      {!installed && !st.installDismissed && (canInstall || ios) && (
        <div className="panel mb-4 flex items-center justify-between gap-3 !rounded-2xl p-3.5">
          <p className="text-sm"><b>Use Tallyo like an app.</b> {ios ? "Tap Share, then Add to Home Screen." : "Install it and open it with no browser."}</p>
          <div className="flex shrink-0 items-center gap-1.5">{canInstall && <button className="btn btn-primary btn-sm" onClick={install}>Install</button>}<button className="orb h-9 w-9" onClick={() => actions.updateSettings({ installDismissed: true })} aria-label="Dismiss"><X size={15} /></button></div>
        </div>
      )}

      <WidgetGrid items={visible} arranging={arranging} onChange={(next) => save([...next, ...layout.filter((c) => !next.some((n) => n.id === c.id))])} render={(id) => bodies[id]()} />

      <Sheet open={custom} onClose={() => setCustom(false)} title="Customise widgets">
        <p className="mb-3 text-sm text-muted">Choose what shows on your overview. Drag cards on the page to reorder them.</p>
        <ul className="space-y-2">
          {layout.map((c) => (
            <li key={c.id}>
              <label className="row flex cursor-pointer items-center justify-between gap-3 !rounded-xl px-3.5 py-2.5 !shadow-none">
                <span className="text-sm font-bold">{WIDGET_META[c.id].title}</span>
                <input type="checkbox" className="h-5 w-5 accent-[var(--brand)]" checked={!c.hidden} onChange={(e) => { if (c.id === "checklist") actions.updateSettings({ checklistDismissed: !e.target.checked }); save(layout.map((x) => (x.id === c.id ? { ...x, hidden: !e.target.checked } : x))); }} />
              </label>
            </li>
          ))}
        </ul>
        <button className="btn mt-4 w-full" onClick={() => { save(DEFAULT_CARDS); actions.updateSettings({ checklistDismissed: false, tipDismissed: false }); setCustom(false); }}><RotateCcw size={15} /> Reset to the default layout</button>
      </Sheet>
      {goalSheet !== null && <GoalSheet key={typeof goalSheet === "string" ? "new" : goalSheet.id} goal={goalSheet === "new" ? null : goalSheet} goals={st.goals} actions={actions} ui={ui} onClose={() => setGoalSheet(null)} />}
      {limitOpen && <LimitSheet current={st.spendLimit} suggested={limit} actions={actions} ui={ui} onClose={() => setLimitOpen(false)} />}
      {phoneFor && <PhoneSheet target={phoneFor} clients={st.clients} who={data.profile?.businessName || data.profile?.name || "me"} actions={actions} onClose={() => setPhoneFor(null)} />}
    </div>
  );
}
