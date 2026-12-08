"use client";
import { useMemo, useRef, useState } from "react";
import { dailySeries } from "@/lib/stats";
import { naira } from "@/lib/format";
import type { Entry } from "@/lib/types";

const short = (v: number) => (v >= 1_000_000 ? `${+(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `${+(v / 1000).toFixed(0)}k` : String(Math.round(v)));
const niceMax = (v: number) => {
  if (v <= 0) return 4;
  const e = Math.pow(10, Math.floor(Math.log10(v)));
  return ([1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((m) => m * e >= v) ?? 10) * e;
};

/** Paired bars per day: money in (brand) and money out (yellow). Hover or tap a day for the numbers. */
export function CashFlow({ entries }: { entries: Entry[] }) {
  const [range, setRange] = useState<30 | 60 | 90>(30);
  const [sel, setSel] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const data = useMemo(() => dailySeries(entries, range), [entries, range]);
  const max = niceMax(Math.max(...data.map((d) => Math.max(d.inn, d.out))));
  const totalIn = data.reduce((s, d) => s + d.inn, 0);
  const totalOut = data.reduce((s, d) => s + d.out, 0);
  const peak = data.reduce((b, d, i) => (d.inn + d.out > (data[b]?.inn ?? 0) + (data[b]?.out ?? 0) ? i : b), 0);
  const active = sel ?? ((data[peak]?.inn ?? 0) + (data[peak]?.out ?? 0) > 0 ? peak : -1);
  const a = active >= 0 ? data[active] : null;
  const fmt = (d: Date) => d.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
  const at = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    setSel(Math.max(0, Math.min(data.length - 1, Math.floor(((x - r.left) / r.width) * data.length))));
  };
  const left = a ? Math.min(82, Math.max(14, ((active + 0.5) / data.length) * 100)) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
        <div>
          <h2 className="font-display text-xl font-extrabold">Cash flow</h2>
          <p className="num text-sm text-muted">Last {range} days · <b className="text-ink">{naira(totalIn - totalOut, true)}</b> kept</p>
        </div>
        <div className="flex items-center gap-4 pt-1 text-xs font-semibold text-muted">
          <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-brand" /> Money in</span>
          <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full border border-edge bg-accent" /> Money out</span>
        </div>
      </div>

      <div className="mt-3 flex gap-3 pt-16">
        <div className="flex h-44 flex-col justify-between text-right text-[.72rem] font-medium text-muted num" aria-hidden>
          {[1, 0.75, 0.5, 0.25, 0].map((f) => <span key={f} className="leading-none">{f ? `₦${short(max * f)}` : "₦0"}</span>)}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-44 flex-col justify-between" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => <span key={i} className="block border-t border-dashed border-line" />)}
          </div>
          <div ref={box} data-nodrag className="relative flex h-44 cursor-crosshair touch-pan-y items-end justify-between"
            onPointerMove={(e) => e.pointerType === "mouse" && at(e.clientX)} onPointerDown={(e) => at(e.clientX)} onPointerLeave={(e) => e.pointerType === "mouse" && setSel(null)}
            role="img" aria-label={`Money in and out for the last ${range} days. In ${naira(totalIn)}, out ${naira(totalOut)}.${a ? ` ${fmt(a.date)}: in ${naira(a.inn)}, out ${naira(a.out)}.` : ""}`}>
            {data.map((d, i) => (
              <div key={d.iso + range} className="flex h-full min-w-0 flex-1 items-end justify-center gap-px" style={{ opacity: active >= 0 && i !== active ? 0.55 : 1 }}>
                <div className="bar min-w-0 max-w-[6px] flex-1 rounded-t-[3px] bg-brand" style={{ height: d.inn ? `${Math.max(2.5, (d.inn / max) * 100)}%` : 0, animationDelay: `${Math.min(i * 6, 360)}ms` }} />
                <div className="bar min-w-0 max-w-[6px] flex-1 rounded-t-[3px] bg-accent" style={{ height: d.out ? `${Math.max(2.5, (d.out / max) * 100)}%` : 0, animationDelay: `${Math.min(i * 6 + 40, 400)}ms` }} />
              </div>
            ))}
            {a && (a.inn > 0 || a.out > 0) && (
              <div className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 -translate-y-[calc(100%+4px)] rounded-2xl border-2 border-edge bg-surface px-3 py-2 shadow-[0_3px_0_var(--edge)]" style={{ left: `${left}%` }}>
                <p className="whitespace-nowrap text-xs font-semibold text-muted">{fmt(a.date)}</p>
                <p className="num whitespace-nowrap text-sm font-bold"><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-brand" />{naira(a.inn)}</p>
                <p className="num whitespace-nowrap text-sm font-bold"><i className="mr-1.5 inline-block h-2 w-2 rounded-full border border-edge bg-accent" />{naira(a.out)}</p>
              </div>
            )}
          </div>
          <div className="mt-2 flex justify-between text-[.72rem] font-medium text-muted num" aria-hidden><span>{fmt(data[0].date)}</span><span>{fmt(data[Math.floor(data.length / 2)].date)}</span><span>{fmt(data[data.length - 1].date)}</span></div>
        </div>
      </div>
      <div className="seg mt-4 grid-cols-3" role="group" aria-label="Chart range">
        {([30, 60, 90] as const).map((r) => <button key={r} aria-pressed={range === r} onClick={() => { setRange(r); setSel(null); }}>Last {r} days</button>)}
      </div>
    </div>
  );
}

/** Progress ring for the get-started checklist. */
export function Ring({ done, total }: { done: number; total: number }) {
  const r = 17, c = 2 * Math.PI * r;
  return (
    <span className="relative grid h-11 w-11 place-items-center" role="img" aria-label={`${done} of ${total} done`}>
      <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--line)" strokeWidth="4.5" />
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--gain)" strokeWidth="4.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - done / total)} style={{ transition: "stroke-dashoffset .6s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      <span className="absolute text-[.68rem] font-bold">{done}/{total}</span>
    </span>
  );
}

/** Tallyo's little helper: a lime blob that blinks and bobs. */
export function Mascot({ size = 84 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="bob shrink-0" aria-hidden>
      <path d="M50 8c8 0 13 5 20 6 10 2 20 8 21 20 1 8-3 12-3 20s4 12 2 21c-3 12-15 18-26 19-8 1-12 3-20 2C33 94 18 88 12 76 8 66 12 60 10 50 8 40 6 34 14 24 22 14 36 14 42 10c3-2 5-2 8-2z" fill="#b9f23a" stroke="#0b0b0b" strokeWidth="4" strokeLinejoin="round" />
      <g className="blink"><ellipse cx="37" cy="46" rx="5.5" ry="7" fill="#0b0b0b" /><ellipse cx="63" cy="46" rx="5.5" ry="7" fill="#0b0b0b" /></g>
      <circle cx="35" cy="43.5" r="1.8" fill="#fff" /><circle cx="61" cy="43.5" r="1.8" fill="#fff" />
      <path d="M38 62c4 7 20 7 24 0" fill="none" stroke="#0b0b0b" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M82 14v10M77 19h10" stroke="#0b0b0b" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
