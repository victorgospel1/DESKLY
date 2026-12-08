"use client";
import { useEffect, useRef } from "react";

/** One tally stroke per count. Every fifth stroke crosses the previous four, as in a real tally. */
export function TallyMarks({ count, max = 25, height = 44 }: { count: number; max?: number; height?: number }) {
  const prev = useRef(count);
  const fresh = count > prev.current ? count - 1 : -1;
  useEffect(() => {
    prev.current = count;
  }, [count]);

  const shown = Math.min(count, max);
  const groups = Math.ceil(shown / 5);
  const gw = 44; // group width
  const lastCount = shown === 0 ? 4 : shown % 5 === 0 ? 5 : shown % 5;
  const w = Math.max(groups - 1, 0) * gw + (lastCount === 5 ? 42 : 6 + lastCount * 8 + 4);
  const strokes: React.ReactNode[] = [];
  for (let i = 0; i < shown; i++) {
    const g = Math.floor(i / 5);
    const k = i % 5;
    const ox = g * gw;
    const cls = `tally-stroke${i === fresh ? " tally-new" : ""}`;
    if (k < 4) {
      const x = ox + 6 + k * 8;
      strokes.push(<line key={i} className={cls} pathLength={1} x1={x + 2} y1={6} x2={x - 2} y2={height - 6} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />);
    } else {
      strokes.push(<line key={i} className={cls} pathLength={1} x1={ox + 2} y1={height - 10} x2={ox + 38} y2={10} stroke="var(--accent)" strokeWidth={3.2} strokeLinecap="round" />);
    }
  }
  if (shown === 0) {
    // empty state: five faint slots waiting for today's first sale
    for (let k = 0; k < 4; k++) {
      const x = 6 + k * 8;
      strokes.push(<line key={`g${k}`} x1={x + 2} y1={6} x2={x - 2} y2={height - 6} stroke="currentColor" strokeOpacity={0.14} strokeWidth={3} strokeLinecap="round" strokeDasharray="1 7" />);
    }
  }
  return (
    <svg role="img" aria-label={`${count} sales today`} width={w} height={height} viewBox={`0 0 ${w} ${height}`} className="max-w-full overflow-visible">
      {strokes}
    </svg>
  );
}
