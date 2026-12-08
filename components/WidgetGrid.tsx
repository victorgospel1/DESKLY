"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { GripVertical } from "lucide-react";
import type { CardId, CardLayout } from "@/lib/types";
import { WIDGET_META } from "@/lib/types";

type Props = {
  items: CardLayout[];
  onChange: (next: CardLayout[]) => void;
  /** Phone: cards pick up instantly instead of after a press-and-hold. */
  arranging: boolean;
  render: (id: CardId) => { node: ReactNode; className?: string; bare?: boolean };
};

const GAP = 16;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
/** Things inside a card that keep their own click/drag behaviour. */
const INTERACTIVE = "button, a, input, select, textarea, label, summary, [role=button], [role=tab], [data-nodrag]";

/**
 * Drag-and-drop dashboard. Hold any card (or its dots) and move it; on a phone press and hold first.
 * Pull the lime corner to make a card bigger or smaller. 12 columns on a desktop, 2 on a phone.
 */
export function WidgetGrid({ items, onChange, arranging, render }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<CardLayout[] | null>(null);
  const [dragId, setDragId] = useState<CardId | null>(null);
  const liveRef = useRef<CardLayout[] | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const pos = useRef({ x: 0, y: 0 });
  const lastSwap = useRef(0);

  // The DOM order stays put while a card is held; CSS order shows the live preview.
  const list = items.filter((c) => !c.hidden);
  const slot = new Map((live ?? items).map((c, i) => [c.id, i]));

  // keep the page scrolling while a card is held near the top or bottom edge
  useEffect(() => {
    if (!dragId) return;
    const id = setInterval(() => {
      const y = pos.current.y, h = window.innerHeight;
      if (y < 90) window.scrollBy(0, -(90 - y) / 4 - 4);
      else if (y > h - 90) window.scrollBy(0, (y - (h - 90)) / 4 + 4);
    }, 16);
    return () => clearInterval(id);
  }, [dragId]);
  useEffect(() => {
    if (dragId && chip.current) chip.current.style.transform = `translate(${pos.current.x + 14}px, ${pos.current.y + 14}px)`;
  }, [dragId]);

  /** Moves the held card to where the pointer is, if it is over another card. */
  const swapAt = (id: CardId, x: number, y: number, force = false) => {
    if (!force && performance.now() - lastSwap.current < 120) return;
    const over = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>("[data-wid]")?.dataset.wid as CardId | undefined;
    const cur = liveRef.current;
    if (!over || over === id || !cur) return;
    const from = cur.findIndex((c) => c.id === id), to = cur.findIndex((c) => c.id === over);
    if (from < 0 || to < 0) return;
    const next = [...cur];
    const [m] = next.splice(from, 1);
    next.splice(to, 0, m);
    liveRef.current = next;
    lastSwap.current = performance.now();
    setLive(next);
  };

  /**
   * Starts tracking a pointer on a card. A mouse picks the card up after a few pixels of movement;
   * a finger picks it up after a short hold (or at once with `now`), so scrolling still works.
   */
  const begin = (e: React.PointerEvent, id: CardId, now: boolean, holdMs = 320) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const touch = e.pointerType !== "mouse";
    const sx = e.clientX, sy = e.clientY;
    pos.current = { x: sx, y: sy };
    let started = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const block = (ev: Event) => { if (started) ev.preventDefault(); };

    const start = () => {
      started = true;
      liveRef.current = [...itemsRef.current];
      setLive(liveRef.current);
      setDragId(id);
      document.body.classList.add("dragging-widget");
      window.getSelection()?.removeAllRanges();
      if (touch) navigator.vibrate?.(12);
    };
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("touchmove", block);
      document.body.classList.remove("dragging-widget");
    };
    const move = (ev: PointerEvent) => {
      pos.current = { x: ev.clientX, y: ev.clientY };
      if (!started) {
        const d = Math.hypot(ev.clientX - sx, ev.clientY - sy);
        if (touch) { if (d > 10) cleanup(); } // they are scrolling
        else if (d > 4) start();
        return;
      }
      ev.preventDefault();
      if (chip.current) chip.current.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 14}px)`;
      swapAt(id, ev.clientX, ev.clientY);
    };
    const end = (ev: PointerEvent) => {
      if (started) {
        if (ev.type === "pointerup") swapAt(id, ev.clientX, ev.clientY, true); // a quick flick still lands
        const next = liveRef.current;
        if (next && next.some((c, i) => c.id !== itemsRef.current[i]?.id)) onChangeRef.current(next);
        liveRef.current = null;
        setLive(null);
        setDragId(null);
      }
      cleanup();
    };

    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    window.addEventListener("touchmove", block, { passive: false });
    if (now) { e.preventDefault(); start(); }
    else if (touch) timer = setTimeout(start, holdMs);
  };

  const onCardDown = (e: React.PointerEvent<HTMLElement>, id: CardId) => {
    const t = e.target as HTMLElement;
    if (t.closest(".grip, .resize") || t.closest(INTERACTIVE)) return;
    begin(e, id, false, arranging ? 180 : 320);
  };

  const nudge = (id: CardId, dir: -1 | 1) => {
    const i = items.findIndex((c) => c.id === id), j = i + dir;
    if (i < 0 || j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const startResize = (e: React.PointerEvent<HTMLElement>, c: CardLayout) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const card = el.closest<HTMLElement>("[data-wid]")!;
    const gridW = grid.current!.getBoundingClientRect().width;
    const colW = (gridW - GAP * 11) / 12;
    const startX = e.clientX, startY = e.clientY;
    const r0 = card.getBoundingClientRect();
    const natural = (card.firstElementChild as HTMLElement).getBoundingClientRect().height + 40;
    const move = (ev: PointerEvent) => {
      const w = clamp(Math.round((r0.width + (ev.clientX - startX) + GAP) / (colW + GAP)), 2, 12);
      const wantH = r0.height + (ev.clientY - startY);
      const h = wantH > natural + 28 ? Math.round(wantH / 8) * 8 : undefined;
      onChange(itemsRef.current.map((x) => (x.id === c.id ? { ...x, w, h } : x)));
    };
    const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };
  const resizeKey = (e: React.KeyboardEvent, c: CardLayout) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step) { e.preventDefault(); onChange(items.map((x) => (x.id === c.id ? { ...x, w: clamp(x.w + step, 2, 12) } : x))); }
  };

  return (
    <>
      <div ref={grid} className={`widgets ${arranging ? "arranging" : ""}`}>
        {list.map((c) => {
          const r = render(c.id);
          const meta = WIDGET_META[c.id];
          const style = { "--w": c.w, "--m": meta.half ? 1 : 2, minHeight: c.h, order: slot.get(c.id) } as CSSProperties;
          return (
            <section key={c.id} data-wid={c.id} style={style} aria-label={meta.title} onPointerDown={(e) => onCardDown(e, c.id)}
              className={`widget ${r.bare ? "bare" : ""} ${r.className ?? ""} ${dragId === c.id ? "dragging" : ""}`}>
              <div className="relative">{r.node}</div>
              <button className="grip" aria-label={`Move ${meta.title}. Drag, or use the arrow keys.`} onPointerDown={(e) => begin(e, c.id, true)}
                onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); nudge(c.id, -1); } else if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); nudge(c.id, 1); } }}>
                <GripVertical size={17} />
              </button>
              <button className="resize" aria-label={`Resize ${meta.title}. Drag the corner, or use the left and right arrow keys.`} onPointerDown={(e) => startResize(e, c)} onKeyDown={(e) => resizeKey(e, c)} />
            </section>
          );
        })}
      </div>
      {dragId && (
        <div ref={chip} className="pointer-events-none fixed left-0 top-0 z-[80] rounded-full border-2 border-edge bg-lime px-3.5 py-1.5 text-sm font-bold text-on-lime shadow-[0_3px_0_var(--edge)]" aria-hidden>
          {WIDGET_META[dragId].title}
        </div>
      )}
    </>
  );
}
