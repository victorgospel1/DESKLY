"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, FileText, LogOut, Paperclip, Plus, Send, UserPlus } from "lucide-react";
import { cloud, cleanError, cloudEnabled, TeamInfo, TeamPost } from "@/lib/cloud";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { AuthForm } from "@/components/AuthForm";
import { Empty, PageHead } from "@/components/PageHead";

export function TeamsView() {
  const { data, online } = useStore();
  const ui = useUI();
  const token = data.settings.sync?.token;
  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [active, setActive] = useState<TeamInfo | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setTeams(await cloud.teams(token));
      setErr("");
    } catch (e) {
      setErr(cleanError(e));
    } finally {
      setLoaded(true);
    }
  }, [token]);
  useEffect(() => { load(); }, [load]);

  if (!cloudEnabled)
    return (
      <div>
        <PageHead title="Teams" sub="Share files and updates with the people you work with." />
        <Empty title="Teams needs the cloud connection" hint="Add NEXT_PUBLIC_CONVEX_URL to .env.local and run npx convex dev. The README has the three steps." />
      </div>
    );

  if (!token)
    return (
      <div>
        <PageHead title="Teams" sub="Sign in so your team can find you." />
        <div className="panel mx-auto max-w-md p-5"><AuthForm /></div>
      </div>
    );

  if (active) return <TeamRoom team={active} token={token} onBack={() => { setActive(null); load(); }} />;

  const create = async () => {
    if (!name.trim()) return;
    try {
      await cloud.createTeam(token, name.trim());
      setName("");
      ui.toast("Team created");
      load();
    } catch (e) { setErr(cleanError(e)); }
  };
  const join = async () => {
    if (!code.trim()) return;
    try {
      await cloud.joinTeam(token, code.trim().toUpperCase());
      setCode("");
      ui.toast("You joined the team");
      load();
    } catch (e) { setErr(cleanError(e)); }
  };

  return (
    <div>
      <PageHead title="Teams" sub="Post files and updates for the people you work with." />
      {!online && <p className="mb-4 text-sm font-medium text-loss">You're offline. Teams needs a connection.</p>}
      {err && <p role="alert" className="mb-4 text-sm font-medium text-loss">{err}</p>}
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <div className="panel p-4"><label className="label" htmlFor="tn">Start a team</label>
          <div className="flex gap-2"><input id="tn" className="input" placeholder="Team name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && create()} /><button className="btn btn-primary shrink-0" onClick={create}><Plus size={18} /></button></div></div>
        <div className="panel p-4"><label className="label" htmlFor="tc">Join with a code</label>
          <div className="flex gap-2"><input id="tc" className="input uppercase" placeholder="6-letter code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && join()} /><button className="btn shrink-0" onClick={join}><UserPlus size={18} /></button></div></div>
      </div>
      {loaded && teams.length === 0 ? (
        <Empty title="No teams yet" hint="Create one and share its code, or enter a code someone sent you." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {teams.map((t) => (
            <li key={t.id}><button className="panel w-full p-4 text-left transition hover:border-accent" onClick={() => setActive(t)}>
              <p className="font-display text-lg font-bold">{t.name}</p>
              <p className="text-sm text-muted">{t.members} {t.members === 1 ? "member" : "members"}</p>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TeamRoom({ team, token, onBack }: { team: TeamInfo; token: string; onBack: () => void }) {
  const ui = useUI();
  const [posts, setPosts] = useState<TeamPost[]>([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try { setPosts(await cloud.feed(token, team.id)); setErr(""); } catch (e) { setErr(cleanError(e)); }
  }, [token, team.id]);
  useEffect(() => {
    load();
    const id = setInterval(() => !document.hidden && load(), 6000);
    return () => clearInterval(id);
  }, [load]);

  const send = async () => {
    if (!text.trim() && !file) return;
    if (file && file.size > 8 * 1024 * 1024) return setErr("Files must be under 8 MB.");
    setBusy(true);
    try {
      const fileId = file ? await cloud.upload(token, file) : undefined;
      await cloud.post(token, team.id, text.trim(), fileId, file?.name);
      setText(""); setFile(null);
      await load();
    } catch (e) { setErr(cleanError(e)); } finally { setBusy(false); }
  };

  return (
    <div>
      <button className="btn btn-sm mb-4" onClick={onBack}><ArrowLeft size={16} /> All teams</button>
      <PageHead title={team.name} sub={`${team.members} ${team.members === 1 ? "member" : "members"}`}
        actions={<>
          <button className="btn btn-sm" onClick={() => { navigator.clipboard?.writeText(team.code); ui.toast("Code copied"); }}><Copy size={15} /> Code {team.code}</button>
          <button className="btn btn-sm btn-danger" onClick={async () => { try { await cloud.leaveTeam(token, team.id); onBack(); } catch (e) { setErr(cleanError(e)); } }}><LogOut size={15} /> Leave</button>
        </>} />
      {err && <p role="alert" className="mb-3 text-sm font-medium text-loss">{err}</p>}

      <div className="panel mb-5 p-4">
        <textarea className="input" placeholder="Share an update or a file" value={text} onChange={(e) => setText(e.target.value)} aria-label="Post text" />
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <input ref={fileRef} type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <button className="btn btn-sm" onClick={() => fileRef.current?.click()}><Paperclip size={15} /> Attach</button>
            {file && <span className="truncate text-sm text-muted">{file.name}</span>}
          </div>
          <button className="btn btn-primary btn-sm" onClick={send} disabled={busy || (!text.trim() && !file)}><Send size={15} /> {busy ? "Posting…" : "Post"}</button>
        </div>
      </div>

      {posts.length === 0 ? <Empty title="Nothing posted yet" hint="Post the first update or share a file with the team." /> : (
        <ul className="space-y-3">
          {posts.map((p) => (
            <li key={p.id} className={`panel p-4 ${p.mine ? "border-accent/40" : ""}`}>
              <div className="flex items-baseline justify-between gap-3"><p className="font-semibold">{p.mine ? "You" : p.authorName}</p><p className="text-xs text-muted">{new Date(p.createdAt).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p></div>
              {p.text && <p className="mt-1 whitespace-pre-wrap text-[.95rem]">{p.text}</p>}
              {p.fileUrl && <a href={p.fileUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-raised px-3 py-2 text-sm font-semibold"><FileText size={16} /> {p.fileName ?? "Download file"}</a>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
