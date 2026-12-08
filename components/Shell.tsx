"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Bell, Calculator, Camera, CheckSquare, Cloud, CloudOff, Contact, Crown, Download, Gamepad2, House, Moon, MoreHorizontal, Plus, Search, Settings as Cog, Sparkles, Sun, User, Users, WifiOff } from "lucide-react";
import { Logo } from "./Logo";
import { Sheet } from "./Sheet";
import { EntrySheet } from "./EntrySheet";
import { SearchSheet } from "./SearchSheet";
import { AdPopup } from "./AdPopup";
import { useLive, useStore } from "@/lib/store";
import { Route, useRoute } from "@/lib/router";
import { UICtx } from "@/lib/ui";
import { taskBuckets } from "@/lib/stats";
import { useInstall } from "@/lib/install";
import type { Entry } from "@/lib/types";
import { HomeView } from "@/views/Home";
import { LedgerView } from "@/views/Ledger";
import { ClientsView } from "@/views/Clients";
import { ScanView } from "@/views/Scan";
import { TasksView } from "@/views/Tasks";
import { TeamsView } from "@/views/Teams";
import { AiView } from "@/views/Ai";
import { ToolsView } from "@/views/Tools";
import { GamesView } from "@/views/Games";
import { ProView } from "@/views/Pro";
import { ProfileView } from "@/views/Profile";
import { SettingsView } from "@/views/Settings";

const NAV: { id: Route; label: string; icon: typeof House; tab?: boolean }[] = [
  { id: "home", label: "Overview", icon: House, tab: true },
  { id: "ledger", label: "Ledger", icon: BookOpen, tab: true },
  { id: "clients", label: "Clients", icon: Contact },
  { id: "tasks", label: "Tasks", icon: CheckSquare, tab: true },
  { id: "scan", label: "Receipts", icon: Camera },
  { id: "teams", label: "Team", icon: Users },
  { id: "ai", label: "Tally AI", icon: Sparkles },
  { id: "tools", label: "Tools", icon: Calculator },
  { id: "games", label: "Games", icon: Gamepad2 },
  { id: "pro", label: "Pro", icon: Crown },
  { id: "profile", label: "Profile", icon: User },
  { id: "settings", label: "Settings", icon: Cog },
];
const TOP: { id: Route; label: string; also?: Route[] }[] = [
  { id: "home", label: "Overview" },
  { id: "ledger", label: "Money", also: ["clients"] },
  { id: "tasks", label: "Tasks" },
  { id: "scan", label: "Receipts" },
  { id: "teams", label: "Team" },
  { id: "ai", label: "Tally AI" },
];
const RAIL: Route[] = ["home", "ledger", "clients", "tasks", "scan", "teams", "ai", "tools", "games", "pro"];

function PillTab({ active, label, href, onClick, children }: { active: boolean; label: string; href?: string; onClick?: () => void; children: React.ReactNode }) {
  const cls = `pop grid h-12 w-12 place-items-center rounded-full border-2 ${active ? "border-ink bg-ink text-bg" : "border-transparent text-muted hover:text-ink"}`;
  return href ? <a href={href} aria-label={label} aria-current={active ? "page" : undefined} className={cls}>{children}</a> : <button onClick={onClick} aria-label={label} className={cls}>{children}</button>;
}

export function Shell() {
  const { route, params, go } = useRoute();
  const { data, online, syncing, syncError, isPro, actions } = useStore();
  const { tasks } = useLive();
  const { canInstall, install } = useInstall();
  const [entryOpen, setEntryOpen] = useState(false);
  const [entryInit, setEntryInit] = useState<{ type?: "sale" | "expense"; entry?: Entry; party?: string }>();
  const [more, setMore] = useState(false);
  const [search, setSearch] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((m: string) => {
    setToast(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const openEntry = useCallback((o?: { type?: "sale" | "expense"; entry?: Entry; party?: string }) => {
    setEntryInit(o);
    setEntryOpen(true);
  }, []);

  // shortcut links: /#/ledger?new=sale
  useEffect(() => {
    const t = params.get("new");
    if (t === "sale" || t === "expense") {
      openEntry({ type: t });
      history.replaceState(null, "", `#/${route}`);
    }
  }, [params, route, openEntry]);

  // keyboard: N = new entry (when not typing)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
        return;
      }
      const el = e.target as HTMLElement;
      if (/input|textarea|select/i.test(el.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") {
        e.preventDefault();
        setSearch(true);
        return;
      }
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        openEntry();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [openEntry]);

  // task reminders: in-app toast plus a system notification when allowed
  useEffect(() => {
    const tick = async () => {
      const now = Date.now();
      for (const t of tasks) {
        if (t.done || !t.due || t.notifiedAt) continue;
        if (new Date(t.due).getTime() > now) continue;
        actions.saveTask({ id: t.id, title: t.title, notifiedAt: now });
        showToast(`Due now: ${t.title}`);
        if ("Notification" in window && Notification.permission === "granted") {
          const reg = await navigator.serviceWorker?.getRegistration();
          if (reg) reg.showNotification("Tallyo task due", { body: t.title, icon: "/icons/icon-192.png", data: { url: "/#/tasks" } });
          else new Notification("Tallyo task due", { body: t.title });
        }
      }
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [tasks, actions, showToast]);

  const ui = useMemo(() => ({ go, openEntry, toast: showToast }), [go, openEntry, showToast]);

  const view = (() => {
    switch (route) {
      case "ledger": return <LedgerView />;
      case "clients": return <ClientsView />;
      case "scan": return <ScanView />;
      case "tasks": return <TasksView />;
      case "teams": return <TeamsView />;
      case "ai": return <AiView />;
      case "tools": return <ToolsView />;
      case "games": return <GamesView />;
      case "pro": return <ProView />;
      case "profile": return <ProfileView />;
      case "settings": return <SettingsView />;
      default: return <HomeView />;
    }
  })();

  const Status = () => (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted" title={syncError ?? undefined}>
      {!online ? <><WifiOff size={14} /> Offline</> : data.settings.sync ? (syncError ? <><CloudOff size={14} className="text-loss" /> Sync paused</> : <><Cloud size={14} /> {syncing ? "Syncing" : "Backed up"}</>) : null}
    </span>
  );
  const initial = (data.profile?.name?.[0] ?? "T").toUpperCase();
  const urgent = useMemo(() => { const b = taskBuckets(tasks); return b.overdue.length + b.today.length; }, [tasks]);
  const email = data.settings.sync?.email || data.profile?.businessName || "";
  const toggleTheme = () => actions.updateSettings({ theme: document.documentElement.classList.contains("dark") ? "light" : "dark" });
  const Avatar = ({ size = 36 }: { size?: number }) => (
    <span className="grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-edge bg-[#ff5a64] text-sm font-bold text-white" style={{ width: size, height: size }}>
      {data.profile?.logo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={data.profile.logo} alt="" className="h-full w-full object-cover" /> : initial}
    </span>
  );
  const bell = (
    <a href="#/tasks" className="orb relative h-10 w-10" aria-label={urgent ? `${urgent} tasks due` : "Tasks"}>
      <Bell size={18} />
      {urgent > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-surface bg-loss" />}
    </a>
  );
  const dark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");

  return (
    <UICtx.Provider value={ui}>
      <div className="min-h-dvh">
        {(!online || syncError) && (
          <div className="fixed inset-x-0 top-0 z-[60] bg-ink px-4 py-1.5 text-center text-xs font-semibold text-bg" role="status">
            {!online ? "You're offline. Your changes are saved here and will sync later." : "Sync paused. " + syncError}
          </div>
        )}

        {/* desktop header: logo, pill navigation, tools, you */}
        <header className="fixed inset-x-0 top-0 z-30 hidden h-[76px] items-center justify-between gap-4 px-5 lg:flex">
          <a href="#/home" className="panel flex h-12 items-center !rounded-full px-3 !shadow-[0_3px_0_var(--edge)]"><Logo size={28} /></a>
          <nav className="pillnav" aria-label="Main">
            {TOP.map((t) => <a key={t.id} href={`#/${t.id}`} aria-current={route === t.id || t.also?.includes(route) ? "page" : undefined}>{t.label}</a>)}
          </nav>
          <div className="flex items-center gap-2.5">
            <button className="orb h-10 w-10" onClick={() => setSearch(true)} aria-label="Search" title="Search ( / )"><Search size={18} /></button>
            <button className="orb h-10 w-10" onClick={() => openEntry()} aria-label="New entry" title="New entry ( N )"><Plus size={19} /></button>
            {bell}
            <a href="#/profile" className="panel flex h-12 items-center gap-2.5 !rounded-full pl-1.5 pr-4 !shadow-[0_3px_0_var(--edge)]">
              <Avatar size={34} />
              <span className="hidden min-w-0 max-w-[170px] leading-tight xl:block">
                <span className="block truncate text-[.84rem] font-bold">{data.profile?.name}</span>
                <span className="block truncate text-[.7rem] text-muted">{email || <Status />}</span>
              </span>
            </a>
          </div>
        </header>

        {/* desktop rail */}
        <aside className="fixed bottom-4 left-4 top-[84px] z-20 hidden flex-col justify-between lg:flex">
          <div className="rail" aria-label="Shortcuts">
            <a href="#/settings" data-tip="Settings" aria-label="Settings" aria-current={route === "settings" ? "page" : undefined}><Cog size={18} /></a>
            <button data-tip={dark ? "Light mode" : "Dark mode"} aria-label="Toggle dark mode" onClick={toggleTheme}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <span className="my-1 h-px w-6 bg-line" aria-hidden />
            {RAIL.map((id) => { const n = NAV.find((x) => x.id === id)!; return <a key={id} href={`#/${id}`} data-tip={n.label} aria-label={n.label} aria-current={route === id ? "page" : undefined}><n.icon size={18} /></a>; })}
          </div>
          <div className="rail">
            {canInstall && <button data-tip="Install Tallyo" aria-label="Install Tallyo" onClick={install}><Download size={18} /></button>}
            <a href="#/profile" data-tip="Profile" aria-label="Profile" aria-current={route === "profile" ? "page" : undefined}><User size={18} /></a>
          </div>
        </aside>

        {/* phone header */}
        <header className="sticky top-0 z-30 flex items-center justify-between bg-bg/90 px-4 pb-2 pt-[max(env(safe-area-inset-top),.75rem)] backdrop-blur lg:hidden">
          <a href="#/home"><Logo size={30} /></a>
          <div className="flex items-center gap-2">
            <button className="orb h-10 w-10" onClick={() => setSearch(true)} aria-label="Search"><Search size={18} /></button>
            {bell}
            <a href="#/profile" aria-label="Profile"><Avatar size={40} /></a>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 pb-36 pt-3 lg:pb-12 lg:pl-[92px] lg:pr-6 lg:pt-[88px]">{view}</main>

        {/* phone bottom pill: home, ledger, add, tasks, more */}
        <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-5 pb-[max(env(safe-area-inset-bottom),1rem)] lg:hidden" aria-label="Main">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border-2 border-edge bg-surface p-2 shadow-[var(--shadow-float)]">
            {[
              { id: "home" as Route, label: "Overview", Icon: House },
              { id: "ledger" as Route, label: "Money", Icon: BookOpen },
            ].map(({ id, label, Icon }) => <PillTab key={id} active={route === id || (id === "ledger" && route === "clients")} label={label} href={`#/${id}`}><Icon size={21} /></PillTab>)}
            <button onClick={() => openEntry()} aria-label="New entry" className="pop grid h-12 w-12 place-items-center rounded-full border-2 border-edge bg-lime text-on-lime shadow-[0_3px_0_var(--edge)]"><Plus size={24} strokeWidth={2.6} /></button>
            <PillTab active={route === "tasks"} label="Tasks" href="#/tasks"><CheckSquare size={21} /></PillTab>
            <PillTab active={!["home", "ledger", "clients", "tasks"].includes(route)} label="More" onClick={() => setMore(true)}><MoreHorizontal size={22} /></PillTab>
          </div>
        </nav>

        <Sheet open={more} onClose={() => setMore(false)} title="More">
          <div className="grid grid-cols-3 gap-3">
            {NAV.filter((n) => !n.tab).map(({ id, label, icon: Icon }) => (
              <a key={id} href={`#/${id}`} onClick={() => setMore(false)} className="row flex min-h-24 flex-col items-center justify-center gap-2 text-sm font-bold">
                <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-edge bg-lime text-on-lime"><Icon size={19} /></span> {label}
              </a>
            ))}
          </div>
          <button className="btn mt-4 w-full" onClick={toggleTheme}>{dark ? <Sun size={16} /> : <Moon size={16} />} {dark ? "Light mode" : "Dark mode"}</button>
          {canInstall && <button className="btn mt-3 w-full" onClick={install}><Download size={16} /> Install Tallyo</button>}
        </Sheet>

        <SearchSheet open={search} onClose={() => setSearch(false)} />
        <EntrySheet open={entryOpen} onClose={() => setEntryOpen(false)} initial={entryInit} onSaved={showToast} />
        <AdPopup onUpgrade={() => go("pro")} />

        {toast && (
          <div role="status" className="sheet fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-1/2 z-[70] -translate-x-1/2 rounded-full border-2 border-edge bg-ink px-5 py-3 text-sm font-bold text-bg shadow-[var(--shadow-float)] lg:bottom-8">
            {toast}
          </div>
        )}
      </div>
    </UICtx.Provider>
  );
}
