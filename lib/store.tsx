"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { get, set, del } from "idb-keyval";
import { ACCENTS, AppData, DEFAULT_SETTINGS, Entry, Profile, Receipt, Settings, SyncInfo, Task } from "./types";
import { isoDate, uid } from "./format";
import { cloud, cloudEnabled, cleanError, PullItem, PushItem } from "./cloud";
import { getProfession } from "./professions";

const KEY = "tallyo-data-v2";
const EMPTY: AppData = { profile: null, entries: [], receipts: [], tasks: [], settings: DEFAULT_SETTINGS };

type EntryInput = Partial<Entry> & Pick<Entry, "type" | "amount">;

type Actions = {
  createProfile: (p: Omit<Profile, "updatedAt">) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  saveEntry: (e: EntryInput) => Entry;
  importEntries: (list: EntryInput[]) => number;
  deleteEntry: (id: string) => void;
  saveReceipt: (r: Partial<Receipt> & Pick<Receipt, "image">) => Receipt;
  deleteReceipt: (id: string) => void;
  saveTask: (t: Partial<Task> & Pick<Task, "title">) => Task;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setSession: (s: Omit<SyncInfo, "lastPull" | "lastPush"> | null) => void;
  syncNow: () => Promise<void>;
  exportAll: () => string;
  importAll: (json: string) => void;
  resetAll: () => Promise<void>;
};

type Ctx = {
  data: AppData;
  ready: boolean;
  online: boolean;
  syncing: boolean;
  syncError: string | null;
  isPro: boolean;
  actions: Actions;
};

const StoreCtx = createContext<Ctx | null>(null);
export const useStore = () => {
  const v = useContext(StoreCtx);
  if (!v) throw new Error("useStore outside provider");
  return v;
};

const live = <T extends { deleted?: boolean }>(a: T[]) => a.filter((x) => !x.deleted);
export const useLive = () => {
  const { data } = useStore();
  return useMemo(
    () => ({ entries: live(data.entries), receipts: live(data.receipts), tasks: live(data.tasks) }),
    [data.entries, data.receipts, data.tasks],
  );
};

function mergeById<T extends { id: string; updatedAt: number }>(local: T[], incoming: T[]): T[] {
  const map = new Map(local.map((x) => [x.id, x]));
  for (const r of incoming) {
    const l = map.get(r.id);
    if (!l || r.updatedAt > l.updatedAt) map.set(r.id, r);
  }
  return Array.from(map.values());
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;
  const busy = useRef(false);

  // load
  useEffect(() => {
    (async () => {
      let saved: Partial<AppData> | undefined;
      try {
        saved = await get(KEY);
      } catch {}
      if (saved) {
        setData({
          profile: saved.profile ?? null,
          entries: saved.entries ?? [],
          receipts: saved.receipts ?? [],
          tasks: saved.tasks ?? [],
          settings: (() => {
            const st = { ...DEFAULT_SETTINGS, ...(saved.settings ?? {}) };
            if (!ACCENTS.some((a) => a.value === st.accent)) st.accent = DEFAULT_SETTINGS.accent; // older builds used other colours
            return st;
          })(),
        });
      }
      setReady(true);
    })();
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  // persist
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      set(KEY, data).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [data, ready]);

  // theme, brand colour, summary-card style
  useEffect(() => {
    const { theme, accent, hero } = data.settings;
    const root = document.documentElement;
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
      root.style.setProperty("--brand", accent);
      root.dataset.hero = hero;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0b0b0c" : "#f5f4ef");
    };
    apply();
    try {
      localStorage.setItem("tallyo-theme", theme);
      localStorage.setItem("tallyo-accent", accent);
      localStorage.setItem("tallyo-hero", hero);
    } catch {}
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [data.settings.theme, data.settings.accent, data.settings.hero]);

  const touch = <T extends object>(x: T): T & { updatedAt: number } => ({ ...x, updatedAt: Date.now() });

  const actions: Actions = useMemo(() => {
    const saveEntry: Actions["saveEntry"] = (input) => {
      // Build the entry outside setData: React may run updaters later, and callers need the result now.
      const ex = input.id ? dataRef.current.entries.find((e) => e.id === input.id) : undefined;
      const out: Entry = touch({
        id: input.id ?? uid(),
        type: input.type,
        amount: input.amount,
        category: input.category ?? ex?.category ?? "",
        note: input.note ?? ex?.note ?? "",
        party: input.party ?? ex?.party ?? "",
        paid: input.paid ?? ex?.paid ?? true,
        date: input.date ?? ex?.date ?? isoDate(),
        receiptId: input.receiptId ?? ex?.receiptId,
      });
      setData((d) => ({ ...d, entries: d.entries.some((e) => e.id === out.id) ? d.entries.map((e) => (e.id === out.id ? out : e)) : [out, ...d.entries] }));
      return out;
    };
    return {
      createProfile: (p) => {
        const prof = getProfession(p.profession);
        const now = Date.now();
        setData((d) => ({
          ...d,
          profile: { ...p, updatedAt: now },
          tasks: d.tasks.length ? d.tasks : prof.starterTasks.map((title) => ({ id: uid(), title, done: false, updatedAt: now })),
        }));
      },
      updateProfile: (patch) => setData((d) => (d.profile ? { ...d, profile: touch({ ...d.profile, ...patch }) } : d)),
      saveEntry,
      importEntries: (list) => {
        const now = Date.now();
        const made: Entry[] = list.map((e, i) => ({
          id: uid(),
          type: e.type,
          amount: e.amount,
          category: e.category ?? "Imported",
          note: e.note ?? "",
          party: e.party ?? "",
          paid: e.paid ?? true,
          date: e.date ?? isoDate(),
          updatedAt: now + i,
        }));
        setData((d) => ({ ...d, entries: [...made, ...d.entries] }));
        return made.length;
      },
      deleteEntry: (id) => setData((d) => ({ ...d, entries: d.entries.map((e) => (e.id === id ? { ...touch(e), deleted: true } : e)) })),
      saveReceipt: (input) => {
        const r: Receipt = touch({ id: input.id ?? uid(), image: input.image, label: input.label ?? "Receipt", amount: input.amount, date: input.date ?? isoDate(), entryId: input.entryId });
        setData((d) => ({ ...d, receipts: mergeById(d.receipts, [r]) }));
        return r;
      },
      deleteReceipt: (id) => setData((d) => ({ ...d, receipts: d.receipts.map((r) => (r.id === id ? { ...touch(r), image: "", deleted: true } : r)) })),
      saveTask: (input) => {
        const ex = input.id ? dataRef.current.tasks.find((t) => t.id === input.id) : undefined;
        const out: Task = touch({ id: input.id ?? uid(), title: input.title, due: input.due ?? ex?.due, done: input.done ?? ex?.done ?? false, notifiedAt: input.notifiedAt ?? ex?.notifiedAt });
        setData((d) => ({ ...d, tasks: d.tasks.some((t) => t.id === out.id) ? d.tasks.map((t) => (t.id === out.id ? out : t)) : [out, ...d.tasks] }));
        return out;
      },
      toggleTask: (id) => setData((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? touch({ ...t, done: !t.done }) : t)) })),
      deleteTask: (id) => setData((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...touch(t), deleted: true } : t)) })),
      updateSettings: (patch) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
      setSession: (s) => setData((d) => ({ ...d, settings: { ...d.settings, sync: s ? { ...s, lastPull: 0, lastPush: 0 } : null } })),
      syncNow: async () => {
        await runSync();
      },
      exportAll: () => JSON.stringify({ app: "tallyo", version: 2, exportedAt: new Date().toISOString(), ...dataRef.current, settings: { ...dataRef.current.settings, sync: null } }, null, 2),
      importAll: (json) => {
        const p = JSON.parse(json) as Partial<AppData>;
        if (!p || typeof p !== "object" || !Array.isArray(p.entries)) throw new Error("This file is not a Tallyo backup.");
        setData((d) => ({
          profile: d.profile ?? p.profile ?? null,
          entries: mergeById(d.entries, p.entries ?? []),
          receipts: mergeById(d.receipts, p.receipts ?? []),
          tasks: mergeById(d.tasks, p.tasks ?? []),
          settings: d.settings,
        }));
      },
      resetAll: async () => {
        await del(KEY).catch(() => {});
        setData({ ...EMPTY, settings: { ...DEFAULT_SETTINGS } });
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyRemote = useCallback((items: PullItem[]) => {
    const e: Entry[] = [], r: Receipt[] = [], t: Task[] = [];
    let prof: Profile | null = null;
    for (const it of items) {
      try {
        const obj = JSON.parse(it.data);
        const row = { ...obj, updatedAt: it.updatedAt, deleted: it.deleted || undefined };
        if (it.kind === "entry") e.push(row);
        else if (it.kind === "receipt") r.push(row);
        else if (it.kind === "task") t.push(row);
        else if (it.kind === "profile") prof = row;
      } catch {}
    }
    setData((d) => ({
      ...d,
      profile: prof && (!d.profile || prof.updatedAt > d.profile.updatedAt) ? prof : d.profile,
      entries: mergeById(d.entries, e),
      receipts: mergeById(d.receipts, r),
      tasks: mergeById(d.tasks, t),
    }));
  }, []);

  const runSync = useCallback(async () => {
    const d = dataRef.current;
    const s = d.settings.sync;
    if (!s || !cloudEnabled || busy.current || !navigator.onLine) return;
    busy.current = true;
    setSyncing(true);
    try {
      const started = Date.now();
      const dirty: PushItem[] = [];
      const add = (kind: string, x: { id: string; updatedAt: number; deleted?: boolean }) => {
        if (x.updatedAt > s.lastPush) dirty.push({ kind, rid: x.id, data: JSON.stringify(x), updatedAt: x.updatedAt, deleted: !!x.deleted });
      };
      d.entries.forEach((x) => add("entry", x));
      d.receipts.forEach((x) => add("receipt", x));
      d.tasks.forEach((x) => add("task", x));
      if (d.profile) add("profile", { ...d.profile, id: "me" } as never);
      for (let i = 0; i < dirty.length; i += 8) await cloud.push(s.token, dirty.slice(i, i + 8));

      let cursor = s.lastPull;
      let more = true;
      const incoming: PullItem[] = [];
      while (more) {
        const r = await cloud.pull(s.token, cursor);
        incoming.push(...r.items);
        cursor = r.cursor;
        more = r.hasMore;
      }
      if (incoming.length) applyRemote(incoming);
      setData((x) => (x.settings.sync ? { ...x, settings: { ...x.settings, sync: { ...x.settings.sync, lastPush: started, lastPull: cursor } } } : x));
      setSyncError(null);
    } catch (err) {
      const msg = cleanError(err);
      if (/sign in/i.test(msg)) {
        setData((x) => ({ ...x, settings: { ...x.settings, sync: null } }));
        setSyncError("Your session expired. Sign in again to keep syncing.");
      } else setSyncError(msg);
    } finally {
      busy.current = false;
      setSyncing(false);
    }
  }, [applyRemote]);

  // auto-sync: on change (debounced), on reconnect, and every minute
  const signedIn = !!data.settings.sync;
  useEffect(() => {
    if (!ready || !signedIn) return;
    const t = setTimeout(runSync, 3000);
    return () => clearTimeout(t);
  }, [data.entries, data.receipts, data.tasks, data.profile, signedIn, ready, runSync]);
  useEffect(() => {
    if (!signedIn) return;
    const id = setInterval(runSync, 60_000);
    window.addEventListener("online", runSync);
    return () => {
      clearInterval(id);
      window.removeEventListener("online", runSync);
    };
  }, [signedIn, runSync]);

  const isPro = data.settings.proUntil > Date.now();
  const value = useMemo(() => ({ data, ready, online, syncing, syncError, isPro, actions }), [data, ready, online, syncing, syncError, isPro, actions]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
