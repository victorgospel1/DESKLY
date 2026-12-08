"use client";
import { useEffect, useRef, useState } from "react";
import { Brain, Timer } from "lucide-react";
import { useStore } from "@/lib/store";
import { PageHead } from "@/components/PageHead";

const ICONS = ["🧾", "💰", "📦", "🧵", "🚚", "📱", "🛒", "🔧"];

function Memory() {
  const { data, actions } = useStore();
  const [cards, setCards] = useState<string[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);

  const start = () => {
    const deck = [...ICONS, ...ICONS].map((v) => ({ v, r: Math.random() })).sort((a, b) => a.r - b.r).map((x) => x.v);
    setCards(deck); setOpen([]); setDone([]); setMoves(0);
  };
  useEffect(start, []);

  const flip = (i: number) => {
    if (lock.current || open.includes(i) || done.includes(i)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      lock.current = true;
      setTimeout(() => {
        if (cards[next[0]] === cards[next[1]]) {
          const d = [...done, ...next];
          setDone(d);
          if (d.length === cards.length) {
            const score = Math.max(1, 100 - (moves + 1 - ICONS.length) * 5);
            if (score > data.settings.best.memory) actions.updateSettings({ best: { ...data.settings.best, memory: score } });
          }
        }
        setOpen([]);
        lock.current = false;
      }, 650);
    }
  };

  const won = done.length > 0 && done.length === cards.length;
  return (
    <section className="panel p-5">
      <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 font-display text-lg font-bold"><Brain size={19} className="text-brand-ink" /> Memory match</h2><span className="text-sm text-muted">Moves {moves} · Best {data.settings.best.memory}</span></div>
      <div className="mx-auto grid max-w-sm grid-cols-4 gap-2">
        {cards.map((c, i) => {
          const shown = open.includes(i) || done.includes(i);
          return <button key={i} onClick={() => flip(i)} aria-label={shown ? c : "Hidden card"} className={`aspect-square rounded-xl text-3xl transition ${shown ? "bg-raised" : "bg-accent"} ${done.includes(i) ? "opacity-50" : ""}`}>{shown ? c : ""}</button>;
        })}
      </div>
      {won && <p className="mt-3 text-center font-semibold" role="status">You matched them all in {moves} moves.</p>}
      <button className="btn mt-4 w-full" onClick={start}>New game</button>
    </section>
  );
}

function MathRush() {
  const { data, actions } = useStore();
  const [t, setT] = useState(0);
  const [score, setScore] = useState(0);
  const [q, setQ] = useState({ a: 0, b: 0, op: "+" });
  const [ans, setAns] = useState("");
  const [running, setRunning] = useState(false);
  const scoreRef = useRef(0);

  const nextQ = () => {
    const op = ["+", "-", "×"][Math.floor(Math.random() * 3)];
    const a = Math.floor(Math.random() * (op === "×" ? 12 : 60)) + 2, b = Math.floor(Math.random() * (op === "×" ? 12 : 40)) + 2;
    setQ({ a: op === "-" ? Math.max(a, b) : a, b: op === "-" ? Math.min(a, b) : b, op });
    setAns("");
  };
  const start = () => { scoreRef.current = 0; setScore(0); setT(30); setRunning(true); nextQ(); };

  useEffect(() => {
    if (!running) return;
    if (t <= 0) {
      setRunning(false);
      if (scoreRef.current > data.settings.best.math) actions.updateSettings({ best: { ...data.settings.best, math: scoreRef.current } });
      return;
    }
    const id = setTimeout(() => setT((x) => x - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, running]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const right = q.op === "+" ? q.a + q.b : q.op === "-" ? q.a - q.b : q.a * q.b;
    if (Number(ans) === right) { scoreRef.current += 1; setScore(scoreRef.current); }
    nextQ();
  };

  return (
    <section className="panel p-5">
      <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 font-display text-lg font-bold"><Timer size={19} className="text-brand-ink" /> Quick math</h2><span className="text-sm text-muted">Best {data.settings.best.math}</span></div>
      {running ? (
        <form onSubmit={submit} className="text-center">
          <p className="num text-sm font-semibold text-muted">{t}s left · Score {score}</p>
          <p className="font-display num my-4 text-5xl font-extrabold">{q.a} {q.op} {q.b}</p>
          <input autoFocus inputMode="numeric" className="input num mx-auto max-w-40 text-center text-xl" value={ans} onChange={(e) => setAns(e.target.value)} aria-label="Answer" />
          <button className="btn btn-primary mt-3 w-full max-w-40">Next</button>
        </form>
      ) : (
        <div className="text-center">
          <p className="py-6 text-muted">{score > 0 ? `Time's up. You scored ${score}.` : "Answer as many as you can in 30 seconds."}</p>
          <button className="btn btn-primary w-full" onClick={start}>{score > 0 ? "Play again" : "Start"}</button>
        </div>
      )}
    </section>
  );
}

export function GamesView() {
  return (
    <div>
      <PageHead title="Games" sub="A quick break between customers." />
      <div className="grid gap-4 lg:grid-cols-2"><Memory /><MathRush /></div>
    </div>
  );
}
