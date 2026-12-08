"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { useLive, useStore } from "@/lib/store";
import { useRoute } from "@/lib/router";
import { aiContext, computeStats } from "@/lib/stats";
import { getProfession } from "@/lib/professions";
import { isoDate, naira } from "@/lib/format";
import { PageHead } from "@/components/PageHead";

type Msg = { role: "user" | "model"; text: string };
const FREE_DAILY = 10;
const CHIPS = ["How is my month going?", "Who should I chase for money?", "Where am I overspending?", "What should I do this week?"];

function usedToday() {
  try { return Number(localStorage.getItem(`tallyo-ai-${isoDate()}`) || 0); } catch { return 0; }
}
function bump() {
  try { localStorage.setItem(`tallyo-ai-${isoDate()}`, String(usedToday() + 1)); } catch {}
}

export function AiView() {
  const { data, isPro, online, actions } = useStore();
  const { entries, tasks } = useLive();
  const { params, go } = useRoute();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [used, setUsed] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  const sent = useRef(false);
  const context = useMemo(() => aiContext(entries, tasks, getProfession(data.profile?.profession).label), [entries, tasks, data.profile?.profession]);

  useEffect(() => setUsed(usedToday()), []);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [msgs, busy]);

  const local = () => {
    const s = computeStats(entries);
    const lines = [`This month: ${naira(s.inM)} in, ${naira(s.outM)} out, ${naira(s.netM)} left.`];
    if (s.owedList[0]) lines.push(`Most owed to you: ${s.owedList[0].name}, ${naira(s.owedList[0].amount)}. Chase this first.`);
    if (s.topCats[0]) lines.push(`Biggest expense: ${s.topCats[0].name}, ${naira(s.topCats[0].amount)}.`);
    return lines.join("\n") + "\n\n(Tally AI is not connected on this build, so this is a basic summary.)";
  };

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    if (!isPro && usedToday() >= FREE_DAILY) {
      setMsgs((m) => [...m, { role: "user", text: t }, { role: "model", text: `You've used your ${FREE_DAILY} free answers for today. They reset tomorrow, or go Pro for unlimited.` }]);
      return;
    }
    const next: Msg[] = [...msgs, { role: "user", text: t }];
    if (!data.settings.askedAi) actions.updateSettings({ askedAi: true });
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      if (!online) throw new Error("offline");
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "chat", messages: next.slice(-10), context }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "failed");
      setMsgs([...next, { role: "model", text: j.text }]);
      bump();
      setUsed(usedToday());
    } catch (e) {
      const why = e instanceof Error && e.message === "offline" ? "You're offline, so here is a basic summary from your data." : "";
      setMsgs([...next, { role: "model", text: (why ? why + "\n\n" : "") + local() }]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const q = params.get("q");
    if (q && !sent.current) {
      sent.current = true;
      send(q);
      history.replaceState(null, "", "#/ai");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return (
    <div className="flex min-h-[calc(100dvh-13rem)] flex-col lg:min-h-[calc(100dvh-8rem)]">
      <PageHead title="Tally AI" sub="Ask about your sales, debts and spending." />
      <div className="flex-1 space-y-3">
        {msgs.length === 0 && (
          <div className="panel p-5">
            <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-accent text-on-accent"><Sparkles size={20} /></div>
            <p className="font-display text-lg font-bold">What do you want to know?</p>
            <p className="mt-1 text-sm text-muted">Answers come from the entries on this device.</p>
            <div className="mt-4 flex flex-wrap gap-2">{CHIPS.map((c) => <button key={c} className="chip" onClick={() => send(c)}>{c}</button>)}</div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : ""}`}>
            <div className={`max-w-[88%] whitespace-pre-wrap rounded-[22px] px-4 py-3 text-[.95rem] leading-relaxed ${m.role === "user" ? "bg-brand text-white" : "panel"}`}>{m.text}</div>
          </div>
        ))}
        {busy && <div className="panel inline-block px-4 py-3 text-sm text-muted" role="status">Thinking…</div>}
        <div ref={end} />
      </div>
      <div className="sticky bottom-[4.8rem] mt-4 lg:bottom-4">
        {!isPro && <p className="mb-1.5 text-xs text-muted">{Math.max(0, FREE_DAILY - used)} free answers left today. <button className="font-semibold underline underline-offset-4" onClick={() => go("pro")}>Go Pro for unlimited</button></p>}
        <form className="flex gap-2 rounded-full border border-line bg-surface p-2 shadow-[var(--shadow-float)]" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input className="min-h-11 flex-1 bg-transparent px-3 outline-none" placeholder="Ask Tally AI" value={input} onChange={(e) => setInput(e.target.value)} aria-label="Message" />
          <button className="btn btn-accent !min-h-11 !w-11 !px-0" disabled={busy || !input.trim()} aria-label="Send"><Send size={18} /></button>
        </form>
      </div>
    </div>
  );
}
