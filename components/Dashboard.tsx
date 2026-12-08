"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowDownRight, ArrowUpRight, TrendingUp, Receipt, Banknote, HandCoins } from "lucide-react";
import Topbar from "./Topbar";
import Modal from "./Modal";
import { dues, kpis, monthlyExpenses, monthlySales, months, naira, paymentSplit } from "@/lib/data";

const icons = { sales: Receipt, expense: Banknote, profit: TrendingUp, owed: HandCoins };

function Delta({ v }: { v: number }) {
  const up = v >= 0;
  return (
    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
      <span className={`flex items-center gap-0.5 rounded px-1 py-0.5 font-semibold ${up ? "bg-green-50 text-up" : "bg-red-50 text-down"}`}>
        {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
        {up ? "+" : ""}
        {v}%
      </span>
      from the last month
    </p>
  );
}

function SalesChart() {
  const [hover, setHover] = useState<number | null>(7);
  const max = 500;
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Sales Overview</h2>
        <select className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm" defaultValue="Month" aria-label="Range">
          <option>Month</option>
          <option>Week</option>
          <option>Year</option>
        </select>
      </div>
      <div className="mt-6 flex gap-3">
        <div className="flex h-56 flex-col justify-between pb-0 text-[11px] text-muted">
          {["500K", "400K", "300K", "200K", "100K", "0K"].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-12 gap-2 sm:gap-3">
          {months.map((m, i) => {
            const active = hover === i;
            return (
              <div key={m} className="relative flex flex-col items-center" onMouseEnter={() => setHover(i)}>
                {active && (
                  <div className="anim-fade absolute -top-14 z-10 whitespace-nowrap rounded-lg bg-black px-3 py-2 text-xs text-white">
                    <div className="flex gap-4">
                      <div>
                        <p className="text-neutral-400">Sales</p>
                        <p className="font-semibold">{monthlySales[i]}K</p>
                      </div>
                      <div>
                        <p className="text-neutral-400">Expense</p>
                        <p className="font-semibold">{monthlyExpenses[i]}K</p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex h-56 w-full items-end rounded-md bg-neutral-100">
                  <div
                    className={`anim-grow w-full rounded-md ${active ? "bg-brand" : "bg-brand/60"}`}
                    style={{ height: `${(monthlySales[i] / max) * 100}%` }}
                  />
                </div>
                <span className="mt-2 text-[11px] text-muted">{m}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function PaymentSplit() {
  return (
    <section className="card p-5">
      <h2 className="text-xl font-semibold">How customers pay</h2>
      <div className="mt-5 grid gap-6 sm:grid-cols-3">
        {paymentSplit.map((p) => (
          <div key={p.label}>
            <p className="text-sm text-muted">{p.label}</p>
            <p className="mt-1 text-3xl font-bold">{p.pct}%</p>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-neutral-100">
              <div className="h-full rounded-full bg-brand" style={{ width: `${p.pct}%` }} />
            </div>
            <p className="mt-2 text-xs text-muted">
              <span className={p.delta >= 0 ? "font-semibold text-up" : "font-semibold text-down"}>
                {p.delta >= 0 ? "+" : ""}
                {p.delta}%
              </span>{" "}
              from the last month
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Week() {
  const today = new Date();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState(today.toDateString());
  const days = useMemo(() => {
    const d = new Date(today);
    const dow = (d.getDay() + 6) % 7; // Monday first
    d.setDate(d.getDate() - dow + offset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const x = new Date(d);
      x.setDate(d.getDate() + i);
      return x;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset]);
  const label = days[0].toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{label}</h2>
        <div className="flex gap-2">
          <button aria-label="Previous week" onClick={() => setOffset(offset - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:bg-neutral-100">
            <ChevronLeft size={16} />
          </button>
          <button aria-label="Next week" onClick={() => setOffset(offset + 1)} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:bg-neutral-100">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-7 text-center">
        {days.map((d) => {
          const sel = d.toDateString() === selected;
          return (
            <button key={d.toISOString()} onClick={() => setSelected(d.toDateString())} className="flex flex-col items-center gap-2 py-1">
              <span className="text-xs text-muted">{d.toLocaleDateString("en-GB", { weekday: "short" })}</span>
              <span className={`grid h-9 w-9 place-items-center rounded-full text-sm font-medium ${sel ? "bg-brand text-white" : "hover:bg-neutral-100"}`}>
                {d.getDate()}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Dues() {
  const [done, setDone] = useState<number[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const item = dues.find((d) => d.id === open);
  return (
    <section className="card overflow-hidden">
      <h2 className="p-5 pb-3 text-lg font-semibold">Due payments &amp; tasks</h2>
      <ul>
        {dues.map((d) => {
          const checked = done.includes(d.id);
          return (
            <li key={d.id} className={`flex items-center gap-3 px-5 py-3 ${checked ? "bg-neutral-50" : ""}`}>
              <input
                type="checkbox"
                aria-label={`Mark ${d.title} done`}
                checked={checked}
                onChange={() => setDone(checked ? done.filter((x) => x !== d.id) : [...done, d.id])}
                className="h-4 w-4 accent-black"
              />
              <button onClick={() => setOpen(d.id)} className="min-w-0 flex-1 text-left">
                <p className={`truncate text-sm font-semibold ${checked ? "text-muted line-through" : ""}`}>{d.title}</p>
                <p className="text-xs text-muted">
                  {d.when} · {d.who}
                </p>
              </button>
              {d.amount > 0 && <span className="text-sm font-medium">{naira(d.amount)}</span>}
            </li>
          );
        })}
      </ul>
      <Modal title={item?.title ?? ""} open={!!item} onClose={() => setOpen(null)}>
        {item && (
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-neutral-600">Type:</span> {item.who}
            </p>
            <p>
              <span className="text-neutral-600">When:</span> {item.when}
            </p>
            {item.amount > 0 && (
              <p>
                <span className="text-neutral-600">Amount:</span> <b>{naira(item.amount)}</b>
              </p>
            )}
            <button onClick={() => setOpen(null)} className="mt-3 w-full rounded-full bg-black py-2.5 font-semibold text-white">
              Done
            </button>
          </div>
        )}
      </Modal>
    </section>
  );
}

export default function Dashboard() {
  return (
    <div className="p-5 sm:p-8">
      <Topbar title="Welcome back, Victor!" subtitle="Track your sales and money owed, and stay in control of your shop." />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = icons[k.icon];
          return (
            <div key={k.label} className="card p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">{k.label}</p>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-neutral-100">
                  <Icon size={16} />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{naira(k.value)}</p>
              <Delta v={k.delta} />
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <SalesChart />
          <PaymentSplit />
        </div>
        <div className="space-y-4">
          <Week />
          <Dues />
        </div>
      </div>
    </div>
  );
}
