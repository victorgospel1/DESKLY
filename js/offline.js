/* Deckly offline: keeps working without internet.
   - Every successful read is kept on this device, so pages still show your last data offline.
   - New sales, expenses, payments, customers and records made offline are saved on this device
     and sent automatically when the connection comes back.
   core.js calls TLOffline.remember() after each read and TLOffline.fallback() when a call fails.
   Data is stored per account and wiped on logout. */
(() => {
  "use strict";
  const NONE = Symbol("none");
  const DB = "tallyo-offline", V = 1;
  // writes that are safe to keep and send later (they only add or update; nothing is deleted)
  const QUEUE_OK = new Set(["ledger:save", "ledger:saveMany", "ledger:recordPayment", "customers:save", "records:save", "records:patchData", "orders:save", "products:save"]);
  const LABEL = { "ledger:save": (a) => (a.type === "expense" ? "expense" : "sale"), "ledger:saveMany": () => "sale", "ledger:recordPayment": () => "payment", "customers:save": () => "customer", "orders:save": () => "order", "products:save": () => "product" };

  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((ok, no) => {
      if (!("indexedDB" in window)) return no(new Error("no idb"));
      const r = indexedDB.open(DB, V);
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains("reads")) d.createObjectStore("reads"); if (!d.objectStoreNames.contains("queue")) d.createObjectStore("queue", { keyPath: "id" }); if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta"); };
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    });
    return dbp;
  }
  const tx = async (store, mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(store, mode); const s = t.objectStore(store); const out = fn(s); t.oncomplete = () => ok(out && "result" in out ? out.result : out); t.onerror = () => no(t.error); }); };
  const get = (store, k) => tx(store, "readonly", (s) => s.get(k));
  const put = (store, v, k) => tx(store, "readwrite", (s) => (k === undefined ? s.put(v) : s.put(v, k)));
  const del = (store, k) => tx(store, "readwrite", (s) => s.delete(k));
  const all = (store) => tx(store, "readonly", (s) => s.getAll());
  const clear = (store) => tx(store, "readwrite", (s) => s.clear());

  const token = () => { try { return localStorage.getItem("bz_token") || localStorage.getItem("tl_token") || ""; } catch { return ""; } };
  // a short fingerprint of the login, so one account never sees another's saved data
  function who() { const t = token(); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return t ? (h >>> 0).toString(36) : ""; }
  const clean = (a) => { const o = { ...(a || {}) }; delete o.token; return o; };
  const sorted = (o) => JSON.stringify(o, Object.keys(o).sort());
  const keyOf = (name, args) => who() + "|" + name + "|" + sorted(clean(args));
  // pages often ask "from the 1st of the month to now"; "now" changes every time, so also keep looser keys:
  // timestamps rounded to the day, and the same question with no dates at all
  const isTs = (v) => typeof v === "number" && v > 1e12 && v < 1e13;
  const dayKey = (name, args) => { const o = clean(args); for (const k in o) if (isTs(o[k])) o[k] = Math.floor(o[k] / 864e5); return who() + "|~d|" + name + "|" + sorted(o); };
  const anyKey = (name, args) => { const o = clean(args); for (const k in o) if (isTs(o[k])) delete o[k]; return who() + "|~a|" + name + "|" + sorted(o); };

  // wipe everything when a different person logs in on this device
  // (unsent items stay, tagged with their owner, and send when that person logs in again)
  async function guard() { try { const w = who(), last = await get("meta", "who"); if (last && last !== w) await clear("reads"); if (w) await put("meta", w, "who"); } catch { /* storage off */ } }

  const isNetErr = (e, msg) => !navigator.onLine || /failed to fetch|networkerror|load failed|network request failed|fetch failed|err_internet|timed? ?out|offline/i.test(String((e && e.message) || msg || ""));

  async function remember(name, args, value) {
    if (!who()) return;
    const rec = { v: value, at: Date.now() };
    try { await put("reads", rec, keyOf(name, args)); await put("reads", rec, dayKey(name, args)); await put("reads", rec, anyKey(name, args)); } catch { /* full or blocked: skip */ }
  }

  function toast(msg, type) { if (window.BZ && BZ.toast) BZ.toast(msg, type || "ok", { ms: 4500 }); }

  async function fallback(kind, name, args, _withToken, err, msg) {
    if (!isNetErr(err, msg)) return NONE;
    if (kind === "query") {
      try { for (const k of [keyOf(name, args), dayKey(name, args), anyKey(name, args)]) { const hit = await get("reads", k); if (hit) { markStale(hit.at); return hit.v; } } } catch { /* nothing saved */ }
      return NONE;
    }
    if (kind === "mutation" && QUEUE_OK.has(name) && who()) {
      const id = "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      try { await put("queue", { id, who: who(), name, args: clean(args), at: Date.now() }); } catch { return NONE; }
      const what = (LABEL[name] || (() => "change"))(args || {});
      toast(`No internet. Your ${what} is saved on this device and will sync when you're back online.`);
      updateBadge();
      return { offline: true, id };
    }
    return NONE;
  }

  /* one status pill under the top bar: offline, how old the data is, and anything waiting to sync */
  let staleAt = 0, pend = 0;
  function render() {
    const off = !navigator.onLine;
    let n = document.getElementById("tlNet");
    if (!pend && !(off && staleAt)) { if (n) n.remove(); return; }
    if (!n) {
      n = document.createElement("div"); n.id = "tlNet"; n.setAttribute("role", "status");
      n.style.cssText = "position:fixed;z-index:119;left:50%;top:92px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100% - 24px);padding:8px 8px 8px 14px;border-radius:99px;font:500 13.5px Inter,system-ui,sans-serif;box-shadow:0 12px 26px -14px rgba(0,0,0,.45)";
      (document.body || document.documentElement).appendChild(n);
    }
    const when = staleAt ? (new Date().toDateString() === new Date(staleAt).toDateString() ? new Date(staleAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : new Date(staleAt).toLocaleDateString()) : "";
    const parts = [];
    if (off && when) parts.push(`Showing data saved at ${when}`);
    if (pend) parts.push(`${pend} waiting to sync`);
    n.style.background = off ? "#FFF4CC" : "#141416"; n.style.color = off ? "#5C4400" : "#fff"; n.style.border = off ? "1px solid #F0DB8A" : "0";
    n.innerHTML = `<span>${parts.join(" · ")}</span>${!off && pend ? '<button type="button" style="height:30px;padding:0 12px;border-radius:99px;border:0;background:#C8F25A;color:#141416;font:600 13px Inter,system-ui,sans-serif;cursor:pointer">Send now</button>' : '<span style="width:6px"></span>'}`;
    const btn = n.querySelector("button"); if (btn) btn.onclick = () => flush(true);
  }
  function markStale(at) { staleAt = Math.max(staleAt, at); render(); }
  async function pendingCount() { try { return (await mine()).length; } catch { return 0; } }
  const mine = async () => { const w = who(); return w ? (await all("queue")).filter((i) => i.who === w) : []; };
  async function pending() { return pendingCount(); }
  async function updateBadge() { pend = await pendingCount(); render(); }
  addEventListener("online", () => { staleAt = 0; render(); });
  addEventListener("offline", () => render());

  let flushing = false;
  async function flush(manual) {
    if (flushing || !who()) return; if (!navigator.onLine) { if (manual) toast("Still offline. It will send by itself once you're connected.", "err"); return; }
    flushing = true; let sent = 0, failed = 0;
    try {
      const items = (await mine()).sort((a, b) => a.at - b.at);
      for (const it of items) {
        try { await window.convexSend(it.name, { ...it.args, token: token() }); await del("queue", it.id); sent++; }
        catch (e) { if (isNetErr(e)) break; failed++; await del("queue", it.id); console.warn("Offline item could not be saved", it, e); }
      }
    } finally { flushing = false; }
    if (sent) { toast(`${sent} offline ${sent === 1 ? "record" : "records"} synced.`); if (typeof window.BZ_RELOAD === "function") window.BZ_RELOAD(); }
    if (failed) toast(`${failed} offline ${failed === 1 ? "record" : "records"} couldn't be saved. Please check and add again.`, "err");
    updateBadge();
  }
  // a direct send that doesn't loop back into the offline queue
  window.convexSend = (name, args) => { if (!window.convex || !window.BZ_CONFIG) return Promise.reject(new Error("offline")); const c = (window.__tlSendClient ||= new convex.ConvexHttpClient(BZ_CONFIG.CONVEX_URL)); return c.mutation(name, args); };

  // on logout: forget saved reads (unsent items wait for the same person to log in again)
  async function wipe() { try { await clear("reads"); await del("meta", "who"); pend = 0; staleAt = 0; render(); } catch { /* storage off */ } }

  window.TLOffline = { NONE, remember, fallback, flush, pending, wipe };
  guard();
  addEventListener("online", () => setTimeout(() => flush(false), 800));
  addEventListener("load", () => { updateBadge(); if (navigator.onLine) setTimeout(() => flush(false), 1500); });
  if (!navigator.onLine) addEventListener("DOMContentLoaded", render);
})();
