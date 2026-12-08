"use client";
import { useState } from "react";
import { cloud, cleanError } from "@/lib/cloud";
import { useStore } from "@/lib/store";

export function AuthForm({ onDone }: { onDone?: () => void }) {
  const { data, actions } = useStore();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address.");
    if (password.length < 8) return setErr("Use a password of at least 8 characters.");
    setBusy(true);
    try {
      const s = mode === "up" ? await cloud.signUp(email.trim(), data.profile?.name || "Me", password) : await cloud.signIn(email.trim(), password);
      actions.setSession({ token: s.token, email: s.email, name: s.name });
      onDone?.();
    } catch (er) {
      setErr(cleanError(er));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="seg grid-cols-2">
        {(["up", "in"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {m === "up" ? "Create account" : "Sign in"}
          </button>
        ))}
      </div>
      <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" autoComplete={mode === "up" ? "new-password" : "current-password"} className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      {err && <p role="alert" className="text-sm font-medium text-loss">{err}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : mode === "up" ? "Create account and back up" : "Sign in"}</button>
    </form>
  );
}
