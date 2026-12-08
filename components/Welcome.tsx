"use client";
import { useState } from "react";
import { ArrowRight, ArrowUp, Check } from "lucide-react";
import { Logo } from "./Logo";
import { TallyMarks } from "./TallyMarks";
import { PROFESSIONS } from "@/lib/professions";
import { useStore } from "@/lib/store";
import { useInstall } from "@/lib/install";

export function Welcome() {
  const { actions } = useStore();
  const { canInstall, install } = useInstall();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [profession, setProfession] = useState("");
  const [business, setBusiness] = useState("");

  const finish = () => actions.createProfile({ name: name.trim(), profession, businessName: business.trim(), banner: "#050505" });

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 py-6 lg:px-10">
      <header className="flex items-center justify-between">
        <Logo />
        {canInstall && <button className="btn btn-sm" onClick={install}>Install app</button>}
      </header>

      {step === 0 && (
        <main className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-2">
          <div>
            <h1 className="font-display text-[2.7rem] font-semibold leading-[1.03] sm:text-6xl">Record every sale. Know who owes you.</h1>
            <p className="mt-5 max-w-md text-lg text-muted">Your money in and out, debts, receipts and tasks in one place. Works with no network, on your phone and your PC.</p>
            <button className="btn btn-primary mt-8 !min-h-14 !px-8 text-base" onClick={() => setStep(1)}>Get started <ArrowRight size={18} /></button>
          </div>
          <div className="rounded-[30px] bg-hero p-6 text-white shadow-[var(--shadow-float)] sm:p-8" aria-hidden>
            <p className="text-white/65">Today&apos;s sales</p>
            <p className="font-display num mt-2 text-5xl font-semibold">₦48,200</p>
            <p className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent"><ArrowUp size={15} /> +23.4% vs yesterday</p>
            <div className="mt-7 border-t border-white/12 pt-5"><TallyMarks count={13} height={56} /></div>
          </div>
        </main>
      )}

      {step === 1 && (
        <main className="mx-auto w-full max-w-md flex-1 py-12">
          <h1 className="font-display text-3xl font-semibold">What should we call you?</h1>
          <label className="label mt-6" htmlFor="nm">Your name</label>
          <input id="nm" autoFocus className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Victor" onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep(2)} />
          <label className="label mt-4" htmlFor="bz">Business or brand <span className="font-normal">(optional)</span></label>
          <input id="bz" className="input" value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="Nexbyte" />
          <button className="btn btn-primary mt-6 w-full" disabled={!name.trim()} onClick={() => setStep(2)}>Continue</button>
        </main>
      )}

      {step === 2 && (
        <main className="mx-auto w-full max-w-2xl flex-1 py-10">
          <h1 className="font-display text-3xl font-semibold">What do you do?</h1>
          <p className="mt-2 text-muted">We set up categories and your first tasks for your kind of work. You can change this later.</p>
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {PROFESSIONS.map((p) => (
              <button key={p.id} onClick={() => setProfession(p.id)} aria-pressed={profession === p.id}
                className={`row flex min-h-14 items-center justify-between px-5 text-left font-semibold transition ${profession === p.id ? "!border-ink ring-2 ring-accent" : ""}`}>
                {p.label}
                {profession === p.id && <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-on-accent"><Check size={14} /></span>}
              </button>
            ))}
          </div>
          <button className="btn btn-primary mt-6 w-full sm:w-auto sm:min-w-52" disabled={!profession} onClick={finish}>Open my Tallyo</button>
        </main>
      )}
    </div>
  );
}
