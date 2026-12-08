/* BizSuite core: API client, auth, UI helpers, app shell. Requires config.js + Convex browser bundle. */
(function () {
  const CFG = window.BZ_CONFIG;
  const path = location.pathname;
  const ROOT = /\/(app|admin)\//.test(path) ? "../" : "";
  const TOKEN_KEY = "bz_token";

  // ---------- storage-safe token ----------
  const Token = {
    get() { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
    set(t) { try { localStorage.setItem(TOKEN_KEY, t); } catch {} },
    clear() { try { localStorage.removeItem(TOKEN_KEY); } catch {} },
  };

  // ---------- API ----------
  let client = null;
  function getClient() {
    if (!client) {
      if (!window.convex) throw new Error("Convex client failed to load. Check your connection.");
      if (CFG.CONVEX_URL.includes("YOUR-DEPLOYMENT")) console.warn("⚠️ Set CONVEX_URL in js/config.js");
      client = new convex.ConvexHttpClient(CFG.CONVEX_URL);
    }
    return client;
  }

  function errMsg(e) {
    if (e && e.data !== undefined) return typeof e.data === "string" ? e.data : JSON.stringify(e.data);
    const m = (e && e.message) || String(e);
    const cleaned = m.replace(/\[CONVEX[^\]]*\]\s*/g, "").replace(/\[Request ID:[^\]]*\]\s*/g, "")
      .replace(/^Server Error\s*/i, "").replace(/Uncaught (ConvexError|Error):\s*/g, "").split("\n")[0].trim();
    return cleaned || "Something went wrong. Try again.";
  }

  async function call(kind, name, args = {}, opts = {}) {
    const a = { ...args };
    if (opts.auth !== false) { const t = Token.get(); if (t) a.token = t; }
    try {
      const out = await getClient()[kind](name, a);
      if (kind !== "query") actionLabel(name, args);
      return out;
    } catch (e) {
      const msg = errMsg(e);
      if (msg === "LOCKED") { showLock(); return new Promise(() => {}); }
      if (msg === "UNAUTHENTICATED") {
        Token.clear();
        if (!opts.silent) location.href = ROOT + "login.html?next=" + encodeURIComponent(path.replace(/^.*\/(app|admin)\//, "$1/") + location.search);
        throw new Error("Please log in again.");
      }
      throw new Error(msg);
    }
  }
  // Live subscription over Convex's websocket: the callback runs again whenever the data changes anywhere.
  let wsClient = null;
  function watch(name, args = {}, cb, opts = {}) {
    const a = { ...args }; if (opts.auth !== false) { const t = Token.get(); if (t) a.token = t; }
    if (window.convex && convex.ConvexClient) {
      try {
        wsClient = wsClient || new convex.ConvexClient(CFG.CONVEX_URL);
        const un = wsClient.onUpdate(name, a, (v) => cb(v), (e) => { console.warn(e); if (opts.onError) opts.onError(errMsg(e)); });
        return () => { try { typeof un === "function" ? un() : un.unsubscribe && un.unsubscribe(); } catch {} };
      } catch (e) { console.warn("Live updates unavailable, using refresh", e); }
    }
    let stop = false; const tick = async () => { if (stop) return; try { cb(await getClient().query(name, a)); } catch (e) { if (opts.onError) opts.onError(errMsg(e)); } if (!stop) setTimeout(tick, opts.every || 5000); };
    tick(); return () => (stop = true);
  }
  const api = {
    watch,
    q: (n, a, o) => call("query", n, a, o),
    m: (n, a, o) => call("mutation", n, a, o),
    a: (n, a, o) => call("action", n, a, o),
  };


  // ---------- Live tracking (powers the admin "Live" view) ----------
  // A random id per browser, the page being viewed, and short labels for actions. Never the content people type.
  const VID_KEY = "tl_vid";
  let vid = ""; try { vid = localStorage.getItem(VID_KEY) || ""; if (!/^[a-z0-9]{10,40}$/.test(vid)) { vid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join(""); localStorage.setItem(VID_KEY, vid); } } catch { vid = "anon" + Math.random().toString(36).slice(2, 14); }
  const pageName = () => (path.replace(/^.*\/(app|admin)\//, "$1/").replace(/^.*\//, (m) => m) || "/").replace(/^\/+/, "") + location.search;
  const pageTitle = () => (document.title || "").split(" · ")[0].trim();
  const device = () => (/Mobi|Android|iPhone/i.test(navigator.userAgent) ? "Phone" : /iPad|Tablet/i.test(navigator.userAgent) ? "Tablet" : "Computer");
  function send(fn, extra) { try { if (!window.convex) return; const t = Token.get(); getClient().mutation(fn, { vid, ...(t ? { token: t } : {}), ...extra }).catch(() => {}); } catch {} }
  function beat(view) { if (/\/admin\//.test(path)) return; send("presence:beat", { page: pageName(), title: pageTitle(), device: device(), view: !!view }); }
  function track(label) { if (/\/admin\//.test(path) || !label) return; send("presence:log", { label: String(label).slice(0, 80), page: pageName() }); }
  const LABELS = {
    "ledger:save": (a) => (a.id ? "Edited a ledger entry" : a.type === "expense" ? "Recorded an expense" : "Recorded a sale"),
    "ledger:recordPayment": () => "Recorded a payment", "ledger:remove": () => "Deleted a ledger entry", "ledger:importMany": () => "Imported entries",
    "records:save": (a) => { const M = window.Mods && Mods.M[a.module]; return (a.id ? "Updated " : "Added ") + (M ? (M.singular || M.label).toLowerCase() : a.module); },
    "records:remove": () => "Deleted a record", "records:toLedger": () => "Sent a record to the ledger",
    "ai:chat": () => "Asked Tally AI", "ai:readReceipt": () => "Scanned a receipt", "orders:save": () => "Saved an order",
    "customers:save": () => "Saved a customer", "products:save": () => "Saved a product", "sheets:save": () => "Saved a spreadsheet",
    "files:save": () => "Uploaded a file", "business:setProfession": () => "Set up their job", "business:save": () => "Updated business details",
    "auth:login": () => "Logged in", "auth:signup": () => "Created an account", "users:logout": () => "Logged out",
    "billing:start": () => "Started a checkout", "support:send": () => "Sent a support message",
  };
  function actionLabel(name, a) { const f = LABELS[name]; if (f) { try { const l = f(a || {}); if (name.startsWith("auth:")) setTimeout(() => { track(l); beat(true); }, 50); else track(l); } catch {} } }
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => beat(true), 400);
    setInterval(() => { if (!document.hidden) beat(false); }, 30000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) beat(false); });
  });

  // ---------- formatting ----------
  const nf = new Intl.NumberFormat("en-NG", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const money = (n) => "₦" + nf.format(Math.round((Number(n) || 0) * 100) / 100);
  const moneyShort = (n) => {
    n = Number(n) || 0;
    const a = Math.abs(n);
    if (a >= 1e9) return "₦" + (n / 1e9).toFixed(1) + "B";
    if (a >= 1e6) return "₦" + (n / 1e6).toFixed(1) + "M";
    if (a >= 1e4) return "₦" + (n / 1e3).toFixed(0) + "k";
    return money(n);
  };
  const date = (t) => (t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");
  const dateInput = (t) => { const d = new Date(t || Date.now()); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const fromDateInput = (s) => (s ? new Date(s + "T12:00:00").getTime() : undefined);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const param = (k) => new URLSearchParams(location.search).get(k);
  const pct = (cur, prev) => (prev ? ((cur - prev) / Math.abs(prev)) * 100 : cur ? 100 : 0);

  // ---------- UI ----------
  function toast(msg, type = "ok") {
    let box = document.getElementById("bz-toasts");
    if (!box) { box = document.createElement("div"); box.id = "bz-toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    const ms = type === "err" ? 6000 : 3500, el = document.createElement("div");
    el.className = "bz-toast" + (type === "err" ? " err" : "");
    el.innerHTML = `<i class="fa-solid ${type === "err" ? "fa-circle-exclamation" : "fa-circle-check"} mt-0.5"></i><span>${esc(msg)}</span><button class="x" aria-label="Dismiss"><i class="fa-solid fa-xmark text-xs !text-white"></i></button><span class="bar" style="animation-duration:${ms}ms"></span>`;
    const kill = () => { el.classList.add("out"); setTimeout(() => el.remove(), 260); };
    el.querySelector(".x").onclick = kill;
    box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(kill, ms);
  }

  // Animate a number into an element: BZ.countTo(el, 168000, BZ.money)
  function countTo(el, value, fmt = (n) => Math.round(n).toLocaleString("en-NG"), dur = 900) {
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, from = Number(el.dataset.v || 0);
    el.dataset.v = value;
    if (reduce || from === value) { el.textContent = fmt(value); return; }
    const t0 = performance.now(), step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(from + (value - from) * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function loadSlat() {
    if (window.Slat) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = ROOT + "js/kit.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }

  function modal(html, { wide = false, closeButton = true } = {}) {
    const wrap = document.createElement("div");
    wrap.className = "bz-modal-wrap";
    wrap.innerHTML = `<div class="bz-modal" role="dialog" aria-modal="true" style="${wide ? "max-width:860px" : ""}">${closeButton ? `<button type="button" class="bz-modal-x" data-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button>` : ""}${html}</div>`;
    let closed = false;
    const close = () => { if (closed) return; closed = true; document.removeEventListener("keydown", onKey); wrap.classList.add("is-leaving"); setTimeout(() => wrap.remove(), 210); document.body.style.overflow = ""; };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    const first = wrap.querySelector(".bz-modal input:not([type=hidden]):not([type=file]),.bz-modal select,.bz-modal textarea");
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    return { el: wrap, close };
  }

  function confirmBox(message, { ok = "Delete", danger = true } = {}) {
    return new Promise((resolve) => {
      let done = false; const fin = (v) => { if (!done) { done = true; resolve(v); } };
      const m = modal(`<div class="p-6 pt-7 text-center sm:text-left sm:flex gap-4">
        <span class="w-12 h-12 shrink-0 mx-auto sm:mx-0 rounded-2xl grid place-items-center text-lg ${danger ? "bg-[#FDECEC] text-danger" : "bg-blue-soft text-blue"}"><i class="fa-solid ${danger ? "fa-trash" : "fa-circle-question"}"></i></span>
        <div class="flex-1"><p class="text-[16px] font-bold leading-snug mt-3 sm:mt-1 pr-6">${esc(message)}</p>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-6"><button class="bz-btn bz-btn-ghost" data-close>Cancel</button>
        <button class="bz-btn ${danger ? "!bg-danger !text-white hover:!bg-[#C93C41]" : "bz-btn-primary"}" data-ok>${esc(ok)}</button></div></div></div>`, { closeButton: false });
      m.el.querySelector("[data-ok]").onclick = () => { fin(true); m.close(); };
      m.el.addEventListener("click", (e) => { if (e.target.closest("[data-close]") || e.target === m.el) fin(false); });
      document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { fin(false); document.removeEventListener("keydown", k); } });
    });
  }

  async function busy(btn, fn) {
    const html = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${btn.dataset.busy || "Working…"}`;
    try { return await fn(); } catch (e) { toast(e.message, "err"); throw e; }
    finally { btn.disabled = false; btn.innerHTML = html; }
  }

  function formData(form) {
    const o = {};
    new FormData(form).forEach((v, k) => (o[k] = typeof v === "string" ? v.trim() : v));
    return o;
  }

  function download(blobOrUrl, filename) {
    const a = document.createElement("a");
    a.href = typeof blobOrUrl === "string" ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
  }

  function empty(icon, title, text, actionHtml = "") {
    return `<div class="text-center py-14 px-6"><div class="w-12 h-12 mx-auto rounded-full bg-ledger-mint text-ledger grid place-items-center text-lg"><i class="fa-solid ${icon}"></i></div>
      <h3 class="mt-4 font-semibold text-lg">${esc(title)}</h3><p class="text-muted mt-1 max-w-sm mx-auto text-[15px]">${esc(text)}</p>${actionHtml ? `<div class="mt-5">${actionHtml}</div>` : ""}</div>`;
  }

  // ---------- App shell ----------
  const NAV = [
    { group: "Business", items: [["dashboard", "Dashboard", "fa-house"], ["ledger", "Ledger", "fa-book"], ["orders", "Orders", "fa-bag-shopping"], ["receipts", "Receipts", "fa-receipt"]] },
    { group: "Data", items: [["sheets", "Spreadsheets", "fa-table-cells"], ["analyze", "Analyse Excel", "fa-magnifying-glass-chart"], ["customers", "Customers", "fa-users"], ["products", "Products", "fa-box"]] },
    { group: "Extras", items: [["tools", "Tools", "fa-calculator"], ["links", "Quick links", "fa-link"]] },
    { group: "Account", items: [["profile", "Profile", "fa-user"], ["billing", "Plan & billing", "fa-credit-card"], ["help", "Help", "fa-circle-question"]] },
  ];
  const ALIAS = { sheet: "sheets", qr: "tools", "pdf-tools": "tools" };

  // Tallyo logo: two stacked cards (lime + indigo) with a white "t", plus the wordmark
  function logo({ size = 22, dark = false, word = true } = {}) {
    const s = Math.round(size * 1.25);
    return `<span class="ty-logo" aria-label="tallyo"><svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><rect x="2.5" y="7.5" width="20" height="21" rx="6" fill="#DDFF4A" transform="rotate(-12 12.5 18)"/><rect x="9" y="3" width="20.5" height="22" rx="6.2" fill="#3D2EFF" transform="rotate(8 19.25 14)"/><g transform="rotate(8 19.25 14)" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M17 8.3v9.6c0 1.9 1.1 2.9 2.9 2.9h1.3"/><path d="M13.6 12.4h7.2"/></g></svg>${word ? `<span class="ty-word ${dark ? "text-white" : "text-ink"}" style="font-size:${Math.round(size * 1.1)}px">tallyo</span>` : ""}</span>`;
  }

  // ---------- App shell: icon rail + contextual sidebar + top bar ----------
  // Sections the user has hidden for now (synced to their account). Keys: "g:<group>", "m-<module>", "w:<dashboard block>", page keys.
  function hiddenSet(me) { const now = Date.now(); return new Set(((me && me.hiddenSections) || []).filter((h) => !h.until || h.until > now).map((h) => h.k)); }
  function railFor(me) { const H = hiddenSet(me);
    return railAll(me).filter((g) => !H.has("g:" + g.k)).map((g) => ({ ...g, items: g.items.filter((i) => i[0] === "sections" || !(H.has(i[0]) || (i[0] === "orders" && H.has("m-orders")))) })).filter((g) => g.items.length); }
  function railAll(me) {
    const M = window.Mods ? Mods.M : {}, P = window.Mods ? Mods.prof(me.profession) : null, mods = window.Mods ? Mods.myModules(me) : [];
    const sec = (k) => [k === "orders" ? "orders" : "m-" + k, M[k].label, M[k].icon, k === "orders" ? "orders.html" : `m.html?k=${k}`];
    const money = ["invoices", "quotes"].filter((k) => mods.includes(k));
    const work = mods.filter((k) => !money.includes(k));
    const isDev = window.Mods && Mods.myExtras(me).includes("devtools");
    return [
      { k: "home", label: "Home", icon: "fa-house", title: "Home", items: [["dashboard", "Dashboard", "fa-gauge-high", "dashboard.html"], ["m-goals", "Goals", "fa-bullseye", "m.html?k=goals"], ["sections", "All sections", "fa-grip", "sections.html"]] },
      { k: "money", label: "Money", icon: "fa-wallet", title: "Money", items: [["ledger", "Ledger", "fa-book", "ledger.html"], ["receipts", "Receipts", "fa-receipt", "receipts.html"], ...money.map(sec), ["m-reports", "Expense reports", "fa-file-invoice-dollar", "m.html?k=reports"], ["customers", P?.people || "Customers", "fa-users", "customers.html"], ["products", "Products & prices", "fa-tag", "products.html"]] },
      { k: "work", label: "Work", icon: P?.icon || "fa-briefcase", title: P ? P.label.split(" (")[0] : "Your work", items: [...work.map(sec), ["sections", "Add a section", "fa-plus", "sections.html"]] },
      { k: "tasks", label: "Tasks", icon: "fa-list-check", title: "Tasks", items: [["m-tasks", "All tasks", "fa-list", "m.html?k=tasks&v=list"], ["m-tasks-board", "Board", "fa-table-columns", "m.html?k=tasks&v=board"], ["m-tasks-cal", "Calendar", "fa-calendar", "m.html?k=tasks&v=calendar"], ["m-goals", "Goals", "fa-bullseye", "m.html?k=goals"]] },
      { k: "docs", label: "Docs", icon: "fa-file-lines", title: "Docs", items: [["docs", "All docs", "fa-file-lines", "docs.html"]], dyn: "docs" },
      { k: "files", label: "Files", icon: "fa-folder-open", title: "Files", items: [["files", "My files", "fa-folder-open", "files.html"]] },
      { k: "sheets", label: "Sheets", icon: "fa-table-cells", title: "Spreadsheets", items: [["sheets", "All spreadsheets", "fa-table-cells", "sheets.html"], ["analyze", "Analyse Excel", "fa-magnifying-glass-chart", "analyze.html"]] },
      { k: "team", label: "Team", icon: "fa-people-group", title: "Team & meet", items: [["team", "Teams", "fa-people-group", "team.html"], ["meet", "Meet", "fa-video", "meet.html"]] },
      { k: "ai", label: "AI", icon: "fa-wand-magic-sparkles", title: "Tally AI", items: [["ai", "Ask Tally AI", "fa-wand-magic-sparkles", "ai.html"], ["ai-skills", "Skills", "fa-bolt", "ai.html?tab=skills"], ["ai-scan", "Workspace scan", "fa-wave-square", "ai.html?tab=scan"]], dyn: "ai" },
      { k: "games", label: "Games", icon: "fa-gamepad", title: "Games", items: [["games", "All games", "fa-gamepad", "games.html"], ["g-chess", "Chess", "fa-chess-knight", "game.html?g=chess#chess"], ["games-board", "Board games", "fa-chess-board", "games.html?c=board#board"], ["games-puzzle", "Puzzles", "fa-puzzle-piece", "games.html?c=puzzle#puzzle"], ["games-arcade", "Arcade", "fa-rocket", "games.html?c=arcade#arcade"], ["games-brain", "Brain & word", "fa-brain", "games.html?c=brain#brain"], ["games-cards", "Cards", "fa-heart", "games.html?c=cards#cards"]] },
      { k: "more", label: "More", icon: "fa-grip", title: "More", items: [["tools", "Business tools", "fa-calculator", "tools.html"], ...(isDev ? [["devtools", "Developer tools", "fa-terminal", "devtools.html"]] : []), ["links", "Quick links", "fa-link", "links.html"], ["qr", "QR codes", "fa-qrcode", "qr.html"], ["pdf-tools", "PDF tools", "fa-file-pdf", "pdf-tools.html"],
        ["sections", "All sections", "fa-grip", "sections.html"], ["profile", "Profile", "fa-user", "profile.html"], ["privacy", "Lock & privacy", "fa-lock", "privacy.html"], ["billing", "Plan & billing", "fa-credit-card", "billing.html"], ["help", "Help", "fa-circle-question", "help.html"], ...(me.role === "admin" ? [["admin", "Admin panel", "fa-shield-halved", "../admin/index.html"]] : [])] },
    ];
  }
  const GROUP_OF = { dashboard: "home", sections: "home", ledger: "money", receipts: "money", customers: "money", products: "money", "m-invoices": "money", "m-quotes": "money", "m-reports": "money",
    "m-tasks": "tasks", "m-goals": "tasks", docs: "docs", doc: "docs", "m-notes": "docs", files: "files", sheets: "sheets", sheet: "sheets", analyze: "sheets",
    team: "team", meet: "team", games: "games", game: "games", "g-chess": "games", "games-board": "games", "games-puzzle": "games", "games-arcade": "games", "games-brain": "games", "games-word": "games", "games-cards": "games", ai: "ai", "ai-skills": "ai", "ai-scan": "ai", tools: "more", devtools: "more", links: "more", qr: "more", "pdf-tools": "more", profile: "more", privacy: "more", billing: "more", help: "more", admin: "more" };
  // legacy name kept for other callers
  function navFor(me) { return railFor(me).map((g) => ({ group: g.title, items: g.items })); }

  function renderShell(me, pageKey, title) {
    const q = new URLSearchParams(location.search), modKey = q.get("k");
    if (pageKey === "m" && modKey) pageKey = "m-" + modKey;
    if (pageKey === "m-tasks" && q.get("v") === "board") pageKey = "m-tasks-board";
    if (pageKey === "m-tasks" && q.get("v") === "calendar") pageKey = "m-tasks-cal";
    if (pageKey === "ai" && q.get("tab") === "skills") pageKey = "ai-skills";
    if (pageKey === "ai" && q.get("tab") === "scan") pageKey = "ai-scan";
    { const hc = q.get("c") || (pageKey === "games" ? location.hash.slice(1) : ""); if (pageKey === "games" && hc) pageKey = "games-" + hc; }
    if (pageKey === "game" && (q.get("g") || location.hash.slice(1)) === "chess") pageKey = "g-chess";
    const groups = railFor(me);
    const base = pageKey.replace(/-(board|cal)$/, "");
    const cur = GROUP_OF[base] || (base.startsWith("m-") || base === "orders" ? (groups.find((g) => g.items.some((i) => i[0] === base))?.k || "work") : "home");
    const main = document.getElementById("bz-main");
    const href = (h) => (h.startsWith("../") ? ROOT + h.slice(3) : ROOT + "app/" + h);
    const item = ([key, label, icon, h]) => `<a href="${href(h)}" class="tl-item ${key === pageKey ? "on" : ""}" ${key === pageKey ? 'aria-current="page"' : ""}><i class="fa-solid ${icon}"></i><span>${esc(label)}</span></a>`;
    const avatar = (cls) => me.displayMode === "logo" && me.logoUrl ? `<img src="${esc(me.logoUrl)}" alt="" class="${cls} object-cover bg-white">` : `<span class="${cls} grid place-items-center font-extrabold text-white" style="background:${esc(me.bannerColor || "#3D2EFF")}">${esc((me.businessName || "?")[0].toUpperCase())}</span>`;
    const shell = document.createElement("div");
    shell.className = "tl-app";
    shell.innerHTML = `
      <header class="tl-top">
        <button id="bz-burger" class="tl-ib lg:hidden" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>
        <div class="relative"><button id="tl-ws" class="tl-ws">${avatar("w-7 h-7 rounded-lg text-[13px]")}<span class="truncate max-w-[150px] hidden sm:block">${esc(me.businessName || "My workspace")}</span><i class="fa-solid fa-chevron-down text-[10px] text-muted"></i></button>
          <div id="tl-ws-pop" class="hidden absolute left-0 mt-2 w-72 bz-menu z-50">
            <div class="flex items-center gap-3 px-3 py-2.5">${avatar("w-10 h-10 rounded-xl text-base")}<div class="min-w-0"><div class="font-extrabold truncate">${esc(me.businessName || "My workspace")}</div><div class="text-xs text-muted">${me.plan === "pro" ? "Pro plan" : "Free plan"} · ${esc(window.Mods && Mods.prof(me.profession) ? Mods.prof(me.profession).label.split(" /")[0] : "")}</div></div></div>
            <div class="h-px bg-line my-1"></div>
            <a href="${ROOT}app/profile.html"><span class="ic bg-paper"><i class="fa-solid fa-gear"></i></span>Workspace settings</a>
            <a href="${ROOT}app/onboarding.html"><span class="ic bg-paper"><i class="fa-solid fa-shapes"></i></span>Change what I do</a>
            <a href="${ROOT}app/sections.html"><span class="ic bg-paper"><i class="fa-solid fa-grip"></i></span>Add sections</a>
            ${me.plan === "pro" ? "" : `<a href="${ROOT}app/billing.html"><span class="ic bg-yellow text-ink"><i class="fa-solid fa-bolt"></i></span>Upgrade to Pro</a>`}
          </div></div>
        <a href="${ROOT}app/m.html?k=tasks&v=calendar" class="tl-ib hidden md:grid" title="Calendar" aria-label="Calendar"><i class="fa-regular fa-calendar"></i></a>
        <div class="tl-search">
          <button id="tl-find" class="tl-find"><i class="fa-solid fa-magnifying-glass"></i><span>Search</span><kbd>Ctrl K</kbd></button>
          <div class="relative"><button id="bz-qa" class="tl-create" aria-label="Create"><i class="fa-solid fa-plus sm:hidden"></i><span class="hidden sm:inline">Create</span><span class="tl-spark hidden sm:inline-block" aria-hidden="true"></span></button>
            <div id="bz-qa-pop" class="hidden absolute right-0 sm:left-1/2 sm:-translate-x-1/2 mt-2 w-[300px] bz-menu z-50 max-h-[75vh] overflow-y-auto">
              <div class="tl-mh">Money</div>
              <button data-qa="sale"><span class="ic bg-blue-soft text-blue"><i class="fa-solid fa-plus"></i></span><span>Sale<span class="block text-xs text-muted font-medium">Money coming in</span></span></button>
              <button data-qa="expense"><span class="ic bg-yellow-soft text-yellow-deep"><i class="fa-solid fa-minus"></i></span><span>Expense<span class="block text-xs text-muted font-medium">Money going out</span></span></button>
              <a href="${ROOT}app/receipts.html?snap=1"><span class="ic bg-paper"><i class="fa-solid fa-camera"></i></span><span>Receipt<span class="block text-xs text-muted font-medium">Snap and label</span></span></a>
              <div class="tl-mh">Workspace</div>
              <button data-qm="tasks"><span class="ic bg-ink text-yellow"><i class="fa-solid fa-list-check"></i></span><span>Task</span></button>
              <a href="${ROOT}app/doc.html?new=1"><span class="ic bg-ink text-yellow"><i class="fa-solid fa-file-lines"></i></span><span>Doc</span></a>
              <a href="${ROOT}app/sheets.html?new=1"><span class="ic bg-ink text-yellow"><i class="fa-solid fa-table-cells"></i></span><span>Spreadsheet</span></a>
              <button data-qm="goals"><span class="ic bg-ink text-yellow"><i class="fa-solid fa-bullseye"></i></span><span>Goal</span></button>
              <div id="tl-qa-work"></div>
            </div></div>
        </div>
        <div class="ml-auto flex items-center gap-1">
          <a href="${ROOT}app/m.html?k=tasks" class="tl-ib hidden md:grid" title="My tasks" aria-label="My tasks"><i class="fa-regular fa-circle-check"></i></a>
          <a href="${ROOT}app/billing.html" class="tl-credits hidden sm:inline-flex" title="AI credits"><i class="fa-solid fa-coins text-yellow-deep"></i><span id="bz-credits" class="bz-num">${me.credits ?? 0}</span></a>
          <div class="relative"><button id="bz-bell" class="tl-ib relative" aria-label="Notifications"><i class="fa-regular fa-bell"></i>${me.unread ? `<span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger ring-2 ring-[#F2F3F7]"></span>` : ""}</button>
            <div id="bz-bell-pop" class="hidden absolute right-0 mt-2 w-80 max-w-[90vw] bz-panel shadow-xl overflow-hidden z-50"></div></div>
          <div class="relative"><button id="bz-user" class="tl-av" aria-label="Account menu"><span class="w-8 h-8 rounded-full bg-ink text-white grid place-items-center text-[13px] font-bold">${esc((me.name || "?")[0].toUpperCase())}</span>${me.plan === "pro" ? `<span class="tl-pro">PRO</span>` : ""}</button>
            <div id="bz-user-pop" class="hidden absolute right-0 mt-2 w-64 bz-menu z-50">
              <div class="px-3 py-2"><div class="font-bold truncate">${esc(me.name)}</div><div class="text-xs text-muted truncate">${esc(me.email)}</div></div><div class="h-px bg-line my-1"></div>
              <a href="${ROOT}app/profile.html"><span class="ic bg-paper"><i class="fa-solid fa-user"></i></span>Profile</a>
              <a href="${ROOT}app/privacy.html"><span class="ic bg-paper"><i class="fa-solid fa-lock"></i></span>Lock & privacy<kbd class="tl-kbd ml-auto">Ctrl M</kbd></a>
              <a href="${ROOT}app/billing.html"><span class="ic bg-paper"><i class="fa-solid fa-credit-card"></i></span>Plan & billing</a>
              <a href="${ROOT}app/help.html"><span class="ic bg-paper"><i class="fa-solid fa-circle-question"></i></span>Help</a>
              <button id="bz-logout"><span class="ic bg-[#FDECEC] text-danger"><i class="fa-solid fa-arrow-right-from-bracket"></i></span><span class="text-danger">Log out</span></button>
            </div></div>
        </div>
      </header>
      <div class="tl-body">
        <nav class="tl-rail" aria-label="Main">
          <a href="${ROOT}app/dashboard.html" class="tl-logo" aria-label="Tallyo home">${logo({ size: 18, dark: true, word: false })}</a>
          ${groups.map((g) => `<button type="button" class="tl-r ${g.k === cur ? "on" : ""}" data-g="${g.k}"><span><i class="fa-solid ${g.icon}"></i></span><b>${g.label}</b></button>`).join("")}
          <div class="mt-auto"></div>
          ${me.plan === "pro" ? "" : `<a href="${ROOT}app/billing.html" class="tl-r tl-up"><span><i class="fa-solid fa-bolt"></i></span><b>Upgrade</b></a>`}
        </nav>
        <aside class="tl-side" id="bz-side">
          <div class="tl-side-head"><b id="tl-side-title"></b><div class="flex items-center gap-1"><button class="tl-sb" id="tl-side-add" title="Create" aria-label="Create"><i class="fa-solid fa-plus"></i></button><button class="tl-sb hidden lg:grid" id="tl-collapse" title="Hide sidebar ( [ )" aria-label="Hide sidebar"><i class="fa-solid fa-angles-left"></i></button></div></div>
          <div class="tl-side-list" id="tl-side-list"></div>
          <div class="tl-side-mobile" id="tl-side-mobile">${groups.map((g) => `<div class="tl-mh !px-3">${esc(g.title)}</div>` + g.items.map(item).join("")).join("")}</div>
        </aside>
        <div id="bz-scrim" class="fixed inset-0 bg-ink/40 z-40 hidden lg:hidden"></div>
        <section class="tl-content"><button id="tl-expand" class="tl-expand" title="Show sidebar" aria-label="Show sidebar"><i class="fa-solid fa-angles-right"></i></button><div id="tl-banner"></div></section>
      </div>
      <nav class="tl-tabs" aria-label="Quick navigation">${["home", "money", "work", "tasks", "more"].filter((k) => groups.some((x) => x.k === k)).map((k) => { const g = groups.find((x) => x.k === k); return `<a href="${href(g.items[0][3])}" class="${k === cur ? "on" : ""}"><i class="fa-solid ${g.icon}"></i><span>${g.label}</span></a>`; }).join("")}</nav>`;
    const content = shell.querySelector(".tl-content");
    main.classList.add("tl-main");
    content.appendChild(main);
    document.body.prepend(shell);
    document.body.classList.add("tl-on");
    main.hidden = false;
    // page header: tone down the big per-page header into a compact title bar
    const ph = [...main.children].find((c) => c.querySelector && c.querySelector("h2") && c.querySelector(".w-12.h-12"));
    if (ph) ph.classList.add("tl-ph");
    main.classList.add("bz-app-enter");

    // sidebar content per rail group
    let shown = cur;
    const drawSide = (k) => { shown = k; const g = groups.find((x) => x.k === k);
      shell.querySelector("#tl-side-title").textContent = g.title;
      shell.querySelectorAll(".tl-r[data-g]").forEach((b) => b.classList.toggle("on", b.dataset.g === k));
      shell.querySelector("#tl-side-list").innerHTML = g.items.map(item).join("") + (g.dyn === "docs" ? `<div class="tl-mh">Recent</div><div id="tl-docs"><div class="px-3 py-2 text-xs text-muted">Loading…</div></div>` : "") + (k === "work" && window.Mods && !Mods.myModules(me).length ? `<p class="px-3 py-2 text-xs text-muted">Pick what you do to get sections.</p>` : "");
      if (g.dyn === "ai") { let th = []; try { th = JSON.parse(localStorage.getItem("tally_ai_threads") || "[]"); } catch {}
        shell.querySelector("#tl-side-list").insertAdjacentHTML("beforeend", `<div class="tl-mh">Recents</div>` + (th.length ? th.slice(0, 12).map((t) => `<a href="${ROOT}app/ai.html?t=${encodeURIComponent(t.id)}" class="tl-item ${q.get("t") === t.id ? "on" : ""}"><i class="fa-regular fa-message"></i><span>${esc(t.title)}</span></a>`).join("") : `<div class="px-3 py-2 text-xs text-muted">Your chats show here</div>`)); }
      if (g.dyn === "docs") api.q("records:list", { module: "notes" }, { silent: true }).then((rows) => { const el = shell.querySelector("#tl-docs"); if (!el) return;
        rows.sort((a, b) => (!!b.data?.pinned - !!a.data?.pinned) || (b.updatedAt || 0) - (a.updatedAt || 0));
        el.innerHTML = rows.length ? rows.slice(0, 12).map((r) => `<a href="${ROOT}app/doc.html?id=${r._id}" class="tl-item ${q.get("id") === r._id ? "on" : ""}"><i class="fa-${r.data?.pinned ? "solid fa-thumbtack" : "regular fa-file-lines"}"></i><span>${esc(r.title)}</span></a>`).join("") : `<div class="px-3 py-2 text-xs text-muted">No docs yet</div>`; }).catch(() => {});
      };
    drawSide(cur);
    shell.querySelectorAll(".tl-r[data-g]").forEach((b) => { b.onclick = () => { if (innerWidth < 1024) { location.href = href(groups.find((x) => x.k === b.dataset.g).items[0][3]); return; } if (document.body.classList.contains("bz-collapsed")) applyCollapse(false); drawSide(b.dataset.g); }; });
    shell.querySelector("#tl-side-add").onclick = (e) => { e.stopPropagation(); shell.querySelector("#bz-qa").click(); };

    // mobile drawer
    const side = shell.querySelector("#bz-side"), scrim = shell.querySelector("#bz-scrim");
    const toggle = (open) => { side.classList.toggle("open", open); scrim.classList.toggle("hidden", !open); };
    shell.querySelector("#bz-burger").onclick = () => toggle(true);
    scrim.onclick = () => toggle(false);

    // popovers
    const pops = [["#bz-bell", "#bz-bell-pop"], ["#bz-user", "#bz-user-pop"], ["#bz-qa", "#bz-qa-pop"], ["#tl-ws", "#tl-ws-pop"]];
    pops.forEach(([b, p]) => shell.querySelector(b).addEventListener("click", (e) => {
      e.stopPropagation(); const pop = shell.querySelector(p);
      pops.forEach(([, o]) => o !== p && shell.querySelector(o).classList.add("hidden"));
      pop.classList.toggle("hidden"); pop.classList.remove("bz-pop"); void pop.offsetWidth; pop.classList.add("bz-pop");
      if (p === "#bz-bell-pop" && !pop.classList.contains("hidden")) loadBell(pop);
    }));
    document.addEventListener("click", (e) => { if (!e.target.closest(".bz-menu,#bz-bell-pop")) pops.forEach(([, p]) => shell.querySelector(p).classList.add("hidden")); });
    // Create menu: job sections
    const qaPop = shell.querySelector("#bz-qa-pop");
    if (window.Mods) {
      const extra = Mods.myModules(me).slice(0, 6);
      if (extra.length) shell.querySelector("#tl-qa-work").innerHTML = `<div class="tl-mh">Your work</div>` + extra.map((k) => k === "orders" ? `<button data-qa="order"><span class="ic bg-paper"><i class="fa-solid fa-bag-shopping"></i></span><span>Order</span></button>` : `<button data-qm="${k}"><span class="ic bg-paper"><i class="fa-solid ${Mods.M[k].icon}"></i></span><span>${esc(Mods.M[k].singular[0].toUpperCase() + Mods.M[k].singular.slice(1))}</span></button>`).join("");
    }
    qaPop.addEventListener("click", async (e) => {
      const done = () => { if (typeof window.BZ_RELOAD === "function") window.BZ_RELOAD(); };
      const m = e.target.closest("[data-qm]"); if (m) { qaPop.classList.add("hidden"); return Mods.form(m.dataset.qm, {}, done); }
      const b = e.target.closest("[data-qa]"); if (!b) return;
      qaPop.classList.add("hidden"); await loadSlat();
      if (b.dataset.qa === "order") Slat.orderForm({}, done); else Slat.entryForm({ type: b.dataset.qa, onSaved: done });
    });
    // search palette
    shell.querySelector("#tl-find").onclick = () => palette(me, groups);
    document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette(me, groups); } });
    // collapse the contextual sidebar
    function applyCollapse(on) { document.body.classList.toggle("bz-collapsed", on); try { localStorage.setItem("bz_side_collapsed", on ? "1" : "0"); } catch {} }
    let collapsed = false; try { collapsed = localStorage.getItem("bz_side_collapsed") === "1"; } catch {}
    document.body.classList.toggle("bz-collapsed", collapsed);
    shell.querySelector("#tl-collapse").onclick = () => applyCollapse(true);
    shell.querySelector("#tl-expand").onclick = () => applyCollapse(false);
    document.addEventListener("keydown", (e) => { if (e.key === "[" && !/input|textarea|select/i.test(e.target.tagName) && !e.target.isContentEditable && !e.ctrlKey && !e.metaKey) applyCollapse(!document.body.classList.contains("bz-collapsed")); });
    // free-plan banner (dismiss for a week)
    let hideBanner = 0; try { hideBanner = Number(localStorage.getItem("bz_banner_hide")) || 0; } catch {}
    if (me.plan !== "pro" && Date.now() > hideBanner && pageKey === "dashboard") {
      const bn = shell.querySelector("#tl-banner");
      bn.innerHTML = `<div class="tl-banner"><i class="fa-solid fa-bolt text-yellow"></i><span class="flex-1 min-w-0">You're on the Free plan. Go Pro for your full history, 10 GB of files and no ads.</span><a href="${ROOT}app/billing.html" class="tl-bbtn">Upgrade</a><button class="tl-bbtn !bg-transparent" data-x aria-label="Dismiss"><i class="fa-solid fa-xmark"></i></button></div>`;
      bn.querySelector("[data-x]").onclick = () => { bn.innerHTML = ""; try { localStorage.setItem("bz_banner_hide", String(Date.now() + 7 * 864e5)); } catch {} };
    }
    shell.querySelector("#bz-logout").onclick = async () => { try { await api.m("users:logout", {}, { silent: true }); } catch {} Token.clear(); location.href = ROOT + "login.html"; };
  }

  // Ctrl+K palette: pages, actions and your records
  let palCache = null;
  async function palette(me, groups) {
    if (document.querySelector(".tl-pal")) return;
    const pages = []; const seen = new Set();
    groups.forEach((g) => g.items.forEach(([k, l, i, h]) => { if (seen.has(h)) return; seen.add(h); pages.push({ t: l, s: g.title, i, href: h.startsWith("../") ? ROOT + h.slice(3) : ROOT + "app/" + h }); }));
    const acts = [{ t: "Record a sale", i: "fa-plus", run: async () => { await loadSlat(); Slat.entryForm({ type: "sale", onSaved: () => window.BZ_RELOAD && BZ_RELOAD() }); } },
      { t: "Add an expense", i: "fa-minus", run: async () => { await loadSlat(); Slat.entryForm({ type: "expense", onSaved: () => window.BZ_RELOAD && BZ_RELOAD() }); } },
      { t: "New task", i: "fa-list-check", run: () => Mods.form("tasks", {}, () => window.BZ_RELOAD && BZ_RELOAD()) },
      { t: "New doc", i: "fa-file-lines", href: ROOT + "app/doc.html?new=1" }, { t: "Snap a receipt", i: "fa-camera", href: ROOT + "app/receipts.html?snap=1" }];
    const w = document.createElement("div"); w.className = "tl-pal";
    w.innerHTML = `<div class="tl-pal-box" role="dialog" aria-label="Search"><div class="flex items-center gap-3 px-4 border-b border-line"><i class="fa-solid fa-magnifying-glass text-muted"></i><input id="tl-pq" class="flex-1 py-4 outline-none text-[15px] bg-transparent" placeholder="Search pages, tasks, docs, clients…" autocomplete="off"><kbd class="tl-kbd">Esc</kbd></div><div id="tl-pr" class="max-h-[60vh] overflow-y-auto py-2"></div></div>`;
    document.body.appendChild(w);
    const inp = w.querySelector("#tl-pq"), out = w.querySelector("#tl-pr"); inp.focus();
    let sel = 0, list = [];
    const close = () => w.remove();
    w.addEventListener("click", (e) => { if (e.target === w) close(); });
    if (!palCache && window.Mods) { try { const mods = [...new Set(["tasks", "notes", ...Mods.myModules(me).filter((k) => k !== "orders")])]; const [ov, cs] = await Promise.all([api.q("records:overview", { modules: mods }, { silent: true }), api.q("customers:list", {}, { silent: true })]);
      palCache = [...Object.entries(ov).flatMap(([m, rows]) => rows.map((r) => ({ t: r.title, s: Mods.M[m].label, i: Mods.M[m].icon, href: m === "notes" ? ROOT + "app/doc.html?id=" + r._id : ROOT + "app/m.html?k=" + m + "&open=" + r._id }))), ...cs.map((c) => ({ t: c.name, s: "Client", i: "fa-user", href: ROOT + "app/customers.html?q=" + encodeURIComponent(c.name) }))]; } catch { palCache = []; } }
    const draw = () => { const s = inp.value.trim().toLowerCase();
      const m = (x) => !s || (x.t + " " + (x.s || "")).toLowerCase().includes(s);
      list = [...acts.filter(m).map((x) => ({ ...x, s: "Action" })), ...pages.filter(m), ...(s ? (palCache || []).filter(m).slice(0, 30) : [])].slice(0, 40);
      sel = Math.min(sel, Math.max(0, list.length - 1));
      out.innerHTML = list.length ? list.map((x, i) => `<button data-i="${i}" class="tl-pi ${i === sel ? "on" : ""}"><span class="w-8 h-8 rounded-lg bg-paper grid place-items-center text-xs shrink-0"><i class="fa-solid ${x.i}"></i></span><span class="flex-1 min-w-0 text-left truncate font-semibold">${esc(x.t)}</span><span class="text-xs text-muted shrink-0">${esc(x.s || "")}</span></button>`).join("") : `<div class="px-5 py-8 text-center text-sm text-muted">Nothing found for “${esc(inp.value)}”</div>`; };
    const go = (x) => { if (!x) return; close(); if (x.run) x.run(); else location.href = x.href; };
    inp.oninput = () => { sel = 0; draw(); };
    inp.onkeydown = (e) => { if (e.key === "Escape") close(); else if (e.key === "ArrowDown") { sel = Math.min(list.length - 1, sel + 1); draw(); e.preventDefault(); } else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === "Enter") go(list[sel]); };
    out.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) go(list[+b.dataset.i]); };
    draw();
  }

  async function loadBell(pop) {
    pop.innerHTML = `<div class="p-4 text-sm text-muted">Loading…</div>`;
    try {
      const rows = await api.q("notifications:list");
      pop.innerHTML = `<div class="flex items-center justify-between px-4 py-3 border-b border-line"><span class="font-semibold">Notifications</span><button class="text-xs text-ledger font-semibold" id="bz-readall">Mark all read</button></div>` +
        (rows.length ? `<div class="max-h-96 overflow-y-auto">` + rows.map((n) => `<a href="${n.link ? ROOT + n.link : "#"}" class="block px-4 py-3 border-b border-line/60 hover:bg-paper ${n.read ? "" : "bg-ledger-mint/40"}">
          <div class="text-sm font-semibold">${esc(n.title)}</div><div class="text-sm text-muted">${esc(n.body)}</div><div class="text-xs text-muted mt-1">${date(n.createdAt)}</div></a>`).join("") + `</div>`
          : `<div class="p-6 text-sm text-muted text-center">No notifications yet.</div>`);
      const b = pop.querySelector("#bz-readall");
      if (b) b.onclick = async (e) => { e.preventDefault(); await api.m("notifications:markAllRead"); document.querySelector("#bz-bell span")?.remove(); loadBell(pop); };
    } catch (e) { pop.innerHTML = `<div class="p-4 text-sm text-danger">${esc(e.message)}</div>`; }
  }

  // ---------- Lock mode (Ctrl+M) ----------
  // The lock is kept on the server: every open tab and device greys out together, and no data loads until the code is entered.
  let lockEl = null, lockState = null;
  function showLock(wait) {
    document.documentElement.classList.add("tl-locked");
    if (lockEl) { if (wait) lockWait(wait); return; }
    lockEl = document.createElement("div"); lockEl.id = "tl-lock"; lockEl.setAttribute("role", "dialog"); lockEl.setAttribute("aria-modal", "true"); lockEl.setAttribute("aria-label", "Tallyo is locked");
    const gear = (cls) => `<i class="fa-solid fa-gear ${cls}" aria-hidden="true"></i>`;
    lockEl.innerHTML = `<div class="tl-lock-card">
      <div class="tl-gears">${gear("g1")}${gear("g2")}${gear("g3")}</div>
      <div class="tl-lock-eyebrow"><i class="fa-solid fa-lock"></i> Lock mode</div>
      <h2>Tallyo is locked.</h2>
      <p>Enter your lock code to carry on where you left off.</p>
      <form id="tl-lock-f" autocomplete="off"><input id="tl-lock-in" type="password" inputmode="text" autocomplete="off" maxlength="32" placeholder="Lock code" aria-label="Lock code"><button aria-label="Unlock"><i class="fa-solid fa-arrow-right"></i></button></form>
      <div class="tl-lock-msg" id="tl-lock-msg" aria-live="polite"></div>
      <button type="button" class="tl-lock-out" id="tl-lock-out">Forgot your code? Log out and sign back in with your password</button>
    </div>`;
    document.body.appendChild(lockEl);
    const inp = lockEl.querySelector("#tl-lock-in"), msg = lockEl.querySelector("#tl-lock-msg"), card = lockEl.querySelector(".tl-lock-card");
    setTimeout(() => inp.focus(), 60);
    lockEl.addEventListener("keydown", (e) => { if (e.key === "Tab") { e.preventDefault(); inp.focus(); } });
    lockEl.querySelector("#tl-lock-f").onsubmit = async (e) => { e.preventDefault(); const code = inp.value.trim(); if (!code) return;
      card.classList.add("busy"); msg.textContent = "Checking…";
      try { const r = await getClient().mutation("lock:unlock", { token: Token.get(), code });
        if (r.ok) { msg.textContent = "Unlocked"; card.classList.add("ok"); setTimeout(() => location.reload(), 350); return; }
        inp.value = ""; card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
        if (r.waitUntil) lockWait(r.waitUntil); else msg.textContent = `Wrong code. ${r.left} ${r.left === 1 ? "try" : "tries"} left before a 5-minute pause.`;
      } catch (err) { msg.textContent = errMsg(err); }
      card.classList.remove("busy"); };
    lockEl.querySelector("#tl-lock-out").onclick = async () => { try { await getClient().mutation("users:logout", { token: Token.get() }); } catch {} Token.clear(); location.href = ROOT + "login.html"; };
    if (wait) lockWait(wait);
  }
  function lockWait(until) {
    const msg = lockEl.querySelector("#tl-lock-msg"), inp = lockEl.querySelector("#tl-lock-in"); inp.disabled = true;
    const t = setInterval(() => { const s = Math.ceil((until - Date.now()) / 1000);
      if (s <= 0) { clearInterval(t); inp.disabled = false; msg.textContent = "Try again."; inp.focus(); return; }
      msg.textContent = `Too many wrong codes. Try again in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}.`; }, 500);
  }
  function hideLock() { document.documentElement.classList.remove("tl-locked"); if (lockEl) { lockEl.remove(); lockEl = null; } }
  async function lockNow() {
    if (lockState && !lockState.hasCode) { toast("Set a lock code first in Lock & privacy.", "err"); return; }
    if (lockState && !lockState.enabled) { toast("Ctrl+M lock is switched off. Turn it on in Lock & privacy.", "err"); return; }
    showLock();
    try { await getClient().mutation("lock:lock", { token: Token.get() }); } catch (e) { hideLock(); toast(errMsg(e), "err"); }
  }
  function initLock(me) {
    lockState = me.lock || null;
    if (lockState && lockState.locked) showLock();
    document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "m") { e.preventDefault(); if (!document.getElementById("tl-lock")) lockNow(); } }, true);
    // live: lock or unlock this page when it happens on any other tab or device
    watch("lock:state", {}, (st) => { if (!st) return; const was = lockState && lockState.locked; lockState = st;
      if (st.locked && !document.getElementById("tl-lock")) showLock(st.waitUntil);
      else if (!st.locked && was && document.getElementById("tl-lock")) location.reload(); });
  }

  // Boot an authenticated page. Returns the current user.
  async function boot({ page, title, admin = false } = {}) {
    const main = document.getElementById("bz-main");
    if (main) main.hidden = true;
    if (!Token.get()) { location.href = ROOT + "login.html?next=" + encodeURIComponent(path.replace(/^.*\/(app|admin)\//, "$1/") + location.search); return new Promise(() => {}); }
    let me;
    try { me = await api.q("users:me"); } catch (e) { toast(e.message, "err"); throw e; }
    if (!me) { Token.clear(); location.href = ROOT + "login.html"; return new Promise(() => {}); }
    if (admin && me.role !== "admin") { location.href = ROOT + "app/dashboard.html"; return new Promise(() => {}); }
    if (!me.profession && !admin) { location.href = ROOT + "app/onboarding.html"; return new Promise(() => {}); }
    renderShell(me, page, title);
    BZ.me = me;
    initLock(me);
    initAd(me);
    setTimeout(() => initAnnouncement(true), 300);
    setTimeout(() => initTips(page), 900);
    return me;
  }

  // ---------- Related tips card (slides in on every page) ----------
  const TIPS = {
    dashboard: ["Your home base", "Everything due, owed and earned at a glance.", [["Customise widgets", "fa-sliders", "#customize"], ["Plan my day with AI", "fa-wand-magic-sparkles", "ai.html?skill=plan"], ["Add a goal", "fa-bullseye", "m.html?k=goals"]]],
    ledger: ["Your money book", "Every sale and expense, grouped by day. Tap any entry to edit it.", [["Snap a receipt", "fa-camera", "receipts.html?snap=1"], ["Where is my money going?", "fa-wand-magic-sparkles", "ai.html?skill=spend"], ["Make an expense report", "fa-file-invoice-dollar", "m.html?k=reports"]]],
    receipts: ["Receipts", "Snap a photo and Tallyo reads the vendor, total and date.", [["Add to an expense report", "fa-file-invoice-dollar", "m.html?k=reports"], ["Open the ledger", "fa-book", "ledger.html"]]],
    customers: ["Your people", "Save them once; pick them on sales, invoices and bookings.", [["Who owes me?", "fa-wand-magic-sparkles", "ai.html?skill=owed"], ["New invoice", "fa-file-invoice", "m.html?k=invoices"]]],
    products: ["Products & prices", "Add a cost price to see profit per sale.", [["Price list maker", "fa-list", "tools.html"], ["Markup calculator", "fa-calculator", "tools.html"]]],
    docs: ["Docs", "Write plans, notes and proposals. Pin the ones you use most.", [["Draft a doc with AI", "fa-wand-magic-sparkles", "ai.html?skill=doc"], ["Meeting notes template", "fa-people-group", "doc.html?new=1&t=meeting"]]],
    doc: ["Writing tips", "Type / for blocks: headings, checklists, quotes and dividers. It saves as you type.", [["All docs", "fa-file-lines", "docs.html"], ["Ask Tally AI", "fa-wand-magic-sparkles", "ai.html"]]],
    sheets: ["Spreadsheets", "Start from a template or import Excel. Formulas like =SUM work.", [["Analyse an Excel file", "fa-magnifying-glass-chart", "analyze.html"], ["Blank spreadsheet", "fa-plus", "sheets.html?new=1"]]],
    sheet: ["Spreadsheet tips", "Double-click a cell to edit. Click other cells while typing a formula to add them.", [["All spreadsheets", "fa-table-cells", "sheets.html"]]],
    files: ["Files", "Drag files or whole folders in. Projects keep their own folders.", [["Projects", "fa-diagram-project", "m.html?k=projects"]]],
    tools: ["Business tools", "Calculators for profit, VAT, break-even and more.", [["Ask Tally AI to price it", "fa-wand-magic-sparkles", "ai.html?skill=price"], ["QR codes", "fa-qrcode", "qr.html"]]],
    "m-tasks": ["Tasks", "Switch between list, board and calendar. Tick them off from the dashboard too.", [["Plan my day with AI", "fa-wand-magic-sparkles", "ai.html?skill=plan"], ["Board view", "fa-table-columns", "m.html?k=tasks&v=board"]]],
    "m-invoices": ["Invoices", "Mark one paid and it lands in your ledger automatically.", [["Chase overdue invoices", "fa-wand-magic-sparkles", "ai.html?skill=overdue"], ["New quote", "fa-file-lines", "m.html?k=quotes"]]],
    "m-reports": ["Expense reports", "Use “Add receipts” to pull in receipts you've snapped, then download a PDF.", [["Snap a receipt", "fa-camera", "receipts.html?snap=1"], ["Spending breakdown", "fa-wand-magic-sparkles", "ai.html?skill=spend"]]],
    "m-inventory": ["Inventory", "Set an alert level and Tallyo flags low stock.", [["Low stock check", "fa-wand-magic-sparkles", "ai.html?skill=stock"]]],
    "m-goals": ["Goals", "Update progress any time; the bar fills as you go.", [["Monthly report", "fa-wand-magic-sparkles", "ai.html?skill=month"]]],
  };
  function initTips(page) {
    try { if (localStorage.getItem("tally_tips_off") === "1") return; } catch {}
    const k = page === "m" ? "m-" + (param("k") || "") : page;
    let t = TIPS[k];
    if (!t && k.startsWith("m-") && window.Mods && Mods.M[k.slice(2)]) { const c = Mods.M[k.slice(2)]; t = [c.label, c.desc, [["New " + c.singular, "fa-plus", "#add"], ["Ask Tally AI about " + c.label.toLowerCase(), "fa-wand-magic-sparkles", "ai.html?q=" + encodeURIComponent("Summarise my " + c.label.toLowerCase())]]]; }
    if (!t || document.querySelector(".bz-modal-wrap")) return;
    let seen = {}; try { seen = JSON.parse(localStorage.getItem("tally_tips_seen") || "{}"); } catch {}
    if ((seen[k] || 0) >= 3) return; seen[k] = (seen[k] || 0) + 1; try { localStorage.setItem("tally_tips_seen", JSON.stringify(seen)); } catch {}
    document.getElementById("tl-tip")?.remove();
    const el = document.createElement("aside"); el.id = "tl-tip"; el.className = "tl-tip"; el.setAttribute("role", "status");
    el.innerHTML = `<div class="flex items-start gap-3"><span class="tl-tip-ic"><i class="fa-solid fa-lightbulb"></i></span><div class="min-w-0 flex-1"><div class="font-extrabold text-[14px]">${esc(t[0])}</div><p class="text-[13px] text-muted leading-snug mt-0.5">${esc(t[1])}</p></div><button class="tl-tip-x" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="mt-3 space-y-1">${t[2].map(([l, i, h]) => `<a href="${h.startsWith("#") ? "#" : ROOT + "app/" + h}" data-h="${esc(h)}" class="tl-tip-a"><i class="fa-solid ${i}"></i><span>${esc(l)}</span><i class="fa-solid fa-arrow-right ml-auto text-[10px] opacity-50"></i></a>`).join("")}</div>
      <div class="flex justify-between items-center mt-3 pt-2.5 border-t border-[#EFEFEC]"><button class="text-[11.5px] font-bold text-muted hover:text-ink" data-off>Don't show tips</button><span class="tl-tip-bar"><i></i></span></div>`;
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add("in"));
    const close = () => { el.classList.remove("in"); setTimeout(() => el.remove(), 350); };
    let tm = setTimeout(close, 14000); el.onmouseenter = () => { clearTimeout(tm); el.classList.add("hold"); };
    el.querySelector(".tl-tip-x").onclick = close;
    el.querySelector("[data-off]").onclick = () => { try { localStorage.setItem("tally_tips_off", "1"); } catch {} close(); toast("Tips turned off. Turn them back on in Help."); };
    el.querySelectorAll("[data-h]").forEach((a) => { if (a.dataset.h.startsWith("#")) a.onclick = (e) => { e.preventDefault(); close(); document.querySelector(a.dataset.h)?.click(); }; });
  }
  window.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "j") { e.preventDefault(); location.href = ROOT + "app/ai.html"; } });

  // ---------- AI chat bubble (retired: Tally AI has its own page) ----------
  function initChat(me) {
    const KEY = "bz_chat";
    let msgs = []; try { msgs = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch {}
    const btn = document.createElement("button");
    btn.id = "bz-chat-btn"; btn.setAttribute("aria-label", "Ask Tallyo about your business"); btn.innerHTML = `<i class="fa-solid fa-comment-dots"></i>`;
    document.body.appendChild(btn);
    let panel = null;
    const SUGGEST = ["How much did I make this month?", "Who owes me the most?", "What sells best?", "Where is my money going?"];
    function draw() {
      const list = panel.querySelector("#bz-chat-list");
      list.innerHTML = msgs.length ? msgs.map((m) => m.role === "user" ? `<div class="bz-msg me">${esc(m.content)}</div>` : `<div><div class="bz-msg ai">${esc(m.content)}</div><div class="text-[10px] font-bold uppercase tracking-wider text-muted mt-1 ml-1">${m.src === "ai" ? '<i class="fa-solid fa-wand-magic-sparkles mr-1"></i>AI' : '<i class="fa-solid fa-book mr-1"></i>From your records'}</div></div>`).join("")
        : `<div class="text-center pt-6"><div class="w-12 h-12 mx-auto rounded-2xl bg-ink text-yellow grid place-items-center text-lg"><i class="fa-solid fa-comment-dots"></i></div>
           <div class="font-extrabold mt-3">Ask about your business</div><p class="text-sm text-muted mt-1 px-6">Common questions are answered straight from your ledger and orders. Anything else goes to the AI.</p>
           <div class="flex flex-wrap justify-center gap-2 mt-5 px-3">${SUGGEST.map((q) => `<button data-q="${esc(q)}" class="text-sm font-semibold px-3 py-1.5 rounded-full border border-line hover:border-blue hover:text-blue">${esc(q)}</button>`).join("")}</div></div>`;
      list.scrollTop = list.scrollHeight;
      panel.querySelector("#bz-chat-left").textContent = `Record questions are free · ${BZ.me.freeLeft?.ai ?? 0} AI questions left today`;
    }
    async function send(q) {
      q = q.trim(); if (!q) return;
      msgs.push({ role: "user", content: q }); draw();
      const list = panel.querySelector("#bz-chat-list");
      list.insertAdjacentHTML("beforeend", `<div class="bz-msg ai" id="bz-typing"><i class="fa-solid fa-ellipsis fa-fade"></i></div>`); list.scrollTop = list.scrollHeight;
      try {
        await loadSlat();
        // 1) Questions Tallyo can answer straight from your records (free, instant, no AI)
        const local = window.BZ_CHAT_CONTEXT ? null : await Slat.answer(q);
        if (local) msgs.push({ role: "assistant", content: local, src: "records" });
        else {
          // 2) Open-ended questions go to the AI
          try {
            const r = await api.a("ai:chat", { messages: msgs.filter((m) => m.src !== "records").slice(-10).map(({ role, content }) => ({ role, content })), context: window.BZ_CHAT_CONTEXT || undefined });
            msgs.push({ role: "assistant", content: r.text, src: "ai" });
            try { await refreshMe(); } catch {}
          } catch (e) {
            const fallback = await Slat.answer("summary");
            msgs.push({ role: "assistant", src: "records", content: (/configured|credit|free/i.test(e.message) ? e.message + "\n\n" : "") + "I can answer questions about sales, profit, spending, who owes you, what you owe, best sellers, busiest days and orders from your records.\n\n" + fallback });
          }
        }
      } catch (e) { msgs.push({ role: "assistant", content: e.message }); }
      try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-20))); } catch {}
      draw();
    }
    btn.onclick = () => {
      if (panel) { panel.remove(); panel = null; btn.innerHTML = `<i class="fa-solid fa-comment-dots"></i>`; return; }
      panel = document.createElement("section"); panel.id = "bz-chat"; panel.setAttribute("aria-label", "Business assistant");
      panel.innerHTML = `<header class="flex items-center gap-3 px-4 py-3.5 border-b border-line"><span class="w-9 h-9 rounded-xl bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-comment-dots"></i></span>
        <div class="flex-1 min-w-0"><div class="font-extrabold text-[15px]">Tallyo assistant</div><div class="text-xs text-muted truncate" id="bz-chat-left"></div></div>
        <button class="w-8 h-8 rounded-lg hover:bg-paper text-muted" id="bz-chat-clear" title="New chat" aria-label="New chat"><i class="fa-solid fa-rotate-right"></i></button></header>
        <div id="bz-chat-list" class="flex-1 overflow-y-auto p-4 space-y-3"></div>
        <form class="p-3 border-t border-line flex gap-2"><input class="bz-input" placeholder="Ask anything about your business…" aria-label="Your question"><button class="bz-btn bz-btn-primary !px-3.5" aria-label="Send"><i class="fa-solid fa-arrow-up"></i></button></form>`;
      document.body.appendChild(panel); btn.innerHTML = `<i class="fa-solid fa-xmark"></i>`;
      const input = panel.querySelector("input");
      panel.querySelector("form").onsubmit = (e) => { e.preventDefault(); const q = input.value; input.value = ""; send(q); };
      panel.querySelector("#bz-chat-list").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) send(b.dataset.q); };
      panel.querySelector("#bz-chat-clear").onclick = () => { msgs = []; try { sessionStorage.removeItem(KEY); } catch {} draw(); };
      draw(); input.focus();
    };
  }

  // ---------- Pop-up ads (free plan) ----------
  // Live admin ads first, then Tallyo's built-in video ads. Each ad shows at most twice (1 hour apart),
  // at least 10 minutes between ads, the first ~20 seconds into a session. Pro users never see ads.
  const HOUSE_ADS = [
    { id: "v-pro", video: "media/ads/ad-1.mp4", kicker: "Tallyo Pro", title: "Run all of your work with Tallyo Pro", body: "Full history, 10 GB of files, unlimited receipts, 300 AI credits a month and no ads.", ctaLabel: "Go Pro", ctaUrl: "billing.html",
      frames: [["chart", "Your whole history, not just 30 days"], ["receipts", "Unlimited receipts and spreadsheets"], ["price", "₦3,500 a month. No ads, ever."]] },
    { id: "v-tasks", video: "media/ads/ad-2.mp4", kicker: "Tallyo Pro", title: "Plan every job like a pro team", body: "Tasks with priorities, checklists, boards and a calendar, right next to your money.", ctaLabel: "Open tasks", ctaUrl: "m.html?k=tasks",
      frames: [["tasks", "Boards for every job"], ["check", "Checklists that tick themselves off"], ["price", "Go Pro for unlimited everything"]] },
    { id: "v-expense", video: "media/ads/ad-3.mp4", kicker: "Tallyo Pro", title: "Expense reports in one tap", body: "Snap receipts, add mileage, export a clean PDF and track it until you're paid back.", ctaLabel: "Try expense reports", ctaUrl: "m.html?k=reports",
      frames: [["receipts", "Snap the receipt"], ["report", "It lands in your report"], ["paid", "Get paid back faster"]] },
    { id: "v-invoice", video: "media/ads/ad-4.mp4", kicker: "Tallyo Pro", title: "Send invoices that get paid", body: "Professional PDF invoices with your logo and bank details, sent straight to WhatsApp.", ctaLabel: "Make an invoice", ctaUrl: "m.html?k=invoices",
      frames: [["invoice", "A clean invoice in seconds"], ["paid", "Mark it paid, it hits your ledger"], ["chart", "Watch your profit grow"]] },
    { id: "v-ai", video: "media/ads/ad-5.mp4", kicker: "Tallyo Pro", title: "Ask your business anything", body: "“Who owes me?” “Where is my money going?” Answers from your own records, instantly.", ctaLabel: "Go Pro", ctaUrl: "billing.html",
      frames: [["chat", "Ask in plain words"], ["chart", "Get answers from your records"], ["price", "300 AI credits every month on Pro"]] },
  ];
  let adTimer = null;
  async function initAd(me) {
    if (me.plan === "pro") return;
    clearTimeout(adTimer);
    const FIRST = 20 * 1000, HOUR = 60 * 60 * 1000, GAP = 10 * 60 * 1000;
    let start = Date.now(); try { start = Number(sessionStorage.getItem("bz_ad_start")) || Date.now(); sessionStorage.setItem("bz_ad_start", String(start)); } catch {}
    let local = {}; try { local = JSON.parse(localStorage.getItem("bz_house_ads") || "{}"); } catch {}
    const lastLocal = Math.max(0, ...Object.values(local).map((v) => v.last || 0));
    let ad = null, server = false;
    try { ad = await api.q("ads:current", {}, { silent: true }); server = !!ad; } catch {}
    if (!ad) {
      const h = HOUSE_ADS.find((x) => (local[x.id]?.count ?? 0) < 2 && (!local[x.id]?.count || Date.now() - local[x.id].last >= HOUR)) || HOUSE_ADS.find((x) => (local[x.id]?.count ?? 0) < 2);
      if (!h) return;
      const v = local[h.id] || { count: 0, last: 0 };
      ad = { ...h, count: v.count, nextAt: Math.max(v.count ? v.last + HOUR : 0, lastLocal ? lastLocal + GAP : 0) };
    }
    const wait = Math.max(0, Math.max(ad.nextAt || 0, start + FIRST) - Date.now());
    if (wait > 3 * HOUR) return;
    adTimer = setTimeout(async () => {
      if (document.querySelector(".bz-modal-wrap,.bz-drawer-wrap") || document.getElementById("bz-chat")) { adTimer = setTimeout(() => initAd(me), 30000); return; }
      if (server) { try { await api.m("ads:markShown", { adId: ad._id }, { silent: true }); } catch { return; } }
      else { const v = local[ad.id] || { count: 0 }; local[ad.id] = { count: v.count + 1, last: Date.now() }; try { localStorage.setItem("bz_house_ads", JSON.stringify(local)); } catch {} }
      showAd(ad, server);
      adTimer = setTimeout(() => initAd(me), GAP + 1000);
    }, wait);
  }
  // Animated scenes for the built-in "video" ads
  const SCENE = {
    chart: () => `<div class="bz-sc-card w-[78%]"><div class="flex justify-between text-[11px] font-bold text-white/60"><span>Profit this year</span><span class="text-yellow">+38%</span></div><div class="flex items-end gap-1.5 h-24 mt-3">${[30, 42, 38, 55, 48, 66, 72, 64, 80, 88, 94, 100].map((h, i) => `<i class="bz-sc-bar flex-1 rounded-t-md ${i > 8 ? "bg-yellow" : "bg-blue"}" style="--h:${h}%;animation-delay:${i * 70}ms"></i>`).join("")}</div></div>`,
    receipts: () => `<div class="relative w-[70%] h-40">${["Fuel · ₦18,500", "Stock · ₦142,000", "Data · ₦6,000"].map((t, i) => `<div class="bz-sc-drop absolute inset-x-0 bz-sc-card !py-3 flex items-center gap-3" style="top:${i * 48}px;animation-delay:${i * 380}ms"><span class="w-9 h-9 rounded-full bg-yellow text-ink grid place-items-center"><i class="fa-solid fa-receipt"></i></span><b class="text-sm">${t}</b><i class="fa-solid fa-circle-check text-blue ml-auto"></i></div>`).join("")}</div>`,
    price: () => `<div class="bz-sc-pop bz-sc-card w-[62%] text-center !py-6"><div class="text-[11px] font-bold uppercase tracking-widest text-yellow">Tallyo Pro</div><div class="text-4xl font-extrabold mt-2">₦3,500<span class="text-base text-white/50">/mo</span></div><div class="text-xs text-white/60 mt-2">or ₦35,000 a year</div></div>`,
    tasks: () => `<div class="grid grid-cols-3 gap-2 w-[86%]">${[["To do", ["Fabric order", "Call Ada"]], ["Doing", ["Wedding set"]], ["Done", ["Invoice sent", "Fitting"]]].map(([h, its], c) => `<div><div class="text-[10px] font-bold uppercase text-white/50 mb-1.5">${h}</div>${its.map((t, i) => `<div class="bz-sc-drop bz-sc-card !p-2 !rounded-lg text-[11px] font-bold mb-1.5" style="animation-delay:${(c * 2 + i) * 220}ms">${t}</div>`).join("")}</div>`).join("")}</div>`,
    check: () => `<div class="bz-sc-card w-[66%] space-y-2.5">${["Measure client", "Cut fabric", "Sew & fit", "Deliver"].map((t, i) => `<div class="flex items-center gap-2.5 text-sm font-bold"><span class="bz-sc-tick w-5 h-5 rounded-md border-2 border-white/40 grid place-items-center text-[10px]" style="animation-delay:${400 + i * 550}ms"><i class="fa-solid fa-check"></i></span>${t}</div>`).join("")}</div>`,
    report: () => `<div class="bz-sc-pop bz-sc-card w-[70%]"><div class="flex justify-between items-center"><b>Lagos client trip</b><span class="text-[10px] font-bold rounded-full bg-yellow text-ink px-2 py-0.5">Submitted</span></div>${[["Flight", "₦96,000"], ["Hotel · 2 nights", "₦70,000"], ["Mileage · 42 km", "₦6,300"]].map(([a, b], i) => `<div class="bz-sc-drop flex justify-between text-xs mt-2.5" style="animation-delay:${300 + i * 300}ms"><span class="text-white/70">${a}</span><b>${b}</b></div>`).join("")}<div class="flex justify-between font-extrabold mt-3 pt-2 border-t border-white/15"><span>Total</span><span>₦172,300</span></div></div>`,
    paid: () => `<div class="bz-sc-pop text-center"><span class="w-20 h-20 mx-auto rounded-full bg-blue grid place-items-center text-3xl shadow-[0_0_0_10px_rgba(61,46,255,.25)]"><i class="fa-solid fa-check"></i></span><div class="text-2xl font-extrabold mt-4">₦450,000 received</div><div class="text-xs text-white/60 mt-1">Added to your ledger</div></div>`,
    invoice: () => `<div class="bz-sc-pop rounded-xl bg-white text-ink w-[62%] p-4 text-[11px] shadow-2xl"><div class="flex justify-between"><b class="text-blue text-base">Invoice</b><b>INV-0042</b></div>${[["Website build", "₦350,000"], ["Hosting (1 yr)", "₦100,000"]].map(([a, b], i) => `<div class="bz-sc-drop flex justify-between mt-2" style="animation-delay:${300 + i * 300}ms"><span>${a}</span><b>${b}</b></div>`).join("")}<div class="flex justify-between mt-3 pt-2 border-t-2 border-ink font-extrabold text-sm"><span>Total</span><span>₦450,000</span></div></div>`,
    chat: () => `<div class="w-[72%] space-y-2"><div class="bz-sc-drop ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-blue px-3.5 py-2 text-sm font-semibold">Who owes me the most?</div><div class="bz-sc-drop w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-white text-ink px-3.5 py-2 text-sm" style="animation-delay:700ms">Chuks owes ₦45,000 from 2 sales. Start with him.</div></div>`,
  };
  function showAd(ad, sponsored, opt = {}) {
    const ev = (kind) => { if (!ad._id || opt.preview || String(ad._id).startsWith("house")) return; send("ads:event", { adId: ad._id, kind, where: /\/(app|admin)\//.test(path) ? "app" : "site" }); };
    ev("view");
    const href = /^https?:/i.test(ad.ctaUrl || "") ? ad.ctaUrl : ad.ctaUrl ? ROOT + "app/" + ad.ctaUrl.replace(/^\/?(app\/)?/, "") : "";
    const yt = (ad.videoUrl || "").match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    const isVideo = !!(ad.videoUrl || ad.frames);
    // HTML ads (e.g. media/ads/tallyo-ad.html) play inside the pop-up as an animated video
    const isHtml = /\.html?(?:[?#]|$)/i.test(ad.videoUrl || ""), htmlSrc = isHtml ? (/^https?:/i.test(ad.videoUrl) ? ad.videoUrl : ROOT + ad.videoUrl.replace(/^\/+/, "")) : "";
    if (!isVideo) {
      const img = ad.image || ad.imageUrl;
      const m = modal(`<div class="relative px-6 pt-9 pb-7 text-center overflow-hidden">
        <div class="relative mx-auto w-32 h-32">${img ? `<img src="${esc(img)}" alt="" class="w-32 h-32 rounded-full object-cover ring-4 ring-white shadow-xl">` : `<span class="w-32 h-32 rounded-full bg-blue text-white grid place-items-center text-4xl font-extrabold">${esc((ad.title || "?")[0])}</span>`}</div>
        <span class="bz-chip mt-5">${esc(ad.kicker || "Sponsored")}</span><h3 class="text-xl font-extrabold leading-snug mt-3 max-w-[22ch] mx-auto">${esc(ad.title)}</h3>
        ${ad.body ? `<p class="text-sm text-muted mt-2 leading-relaxed max-w-[38ch] mx-auto">${esc(ad.body)}</p>` : ""}
        <div class="flex flex-col sm:flex-row gap-2 justify-center mt-6">${href ? `<a href="${esc(href)}" ${/^https?:/i.test(href) ? 'target="_blank" rel="noopener"' : ""} class="bz-btn bz-btn-primary sm:min-w-[160px]">${esc(ad.ctaLabel || "Learn more")}</a>` : ""}<button class="bz-btn bz-btn-ghost" data-close>Not now</button></div>
        <p class="text-[11px] text-muted mt-4">Pro accounts never see ads.</p></div>`);
      m.el.querySelector(".bz-modal").style.maxWidth = "430px"; m.el.querySelectorAll("a.bz-btn").forEach((x) => x.addEventListener("click", () => ev("click"))); return;
    }
    const SKIP = 5, LEN = ad.frames ? ad.frames.length * 4 : 0;
    const houseVid = ad.frames && ad.video ? `<video class="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 z-[1]" src="${esc(ROOT + ad.video)}" autoplay muted playsinline loop data-hv></video>` : "";
    const media = ad.frames ? houseVid + `<div class="bz-sc absolute inset-0"><div class="absolute inset-0 grid place-items-center" id="bz-sc-stage"></div><div class="absolute left-0 right-0 bottom-9 text-center px-6"><div id="bz-sc-cap" class="text-white font-extrabold text-lg md:text-xl drop-shadow"></div></div>
        <div class="absolute top-3 left-4 flex items-center gap-2"><span class="flex gap-[3px]" aria-hidden="true">${[0, 1, 2, 3].map(() => '<i class="block w-[3px] h-4 rounded-full bg-white"></i>').join("")}</span><b class="text-white text-sm">tallyo</b></div></div>`
      : isHtml ? `<iframe class="absolute inset-0 w-full h-full border-0" src="${esc(htmlSrc + (htmlSrc.includes("?") ? "&" : "?") + "embed=1")}" title="${esc(ad.title)}" allow="autoplay" data-htmlad></iframe>`
      : yt ? `<iframe class="absolute inset-0 w-full h-full" src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&mute=1&controls=0&rel=0&playsinline=1" title="${esc(ad.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      : `<video class="absolute inset-0 w-full h-full object-cover" src="${esc(ad.videoUrl)}" ${ad.imageUrl ? `poster="${esc(ad.imageUrl)}"` : ""} autoplay muted playsinline loop></video>`;
    const m = modal(`<div class="bz-vad">
      <div class="bz-vad-media relative aspect-video bg-[#0B0E14] overflow-hidden">${media}
        <span class="absolute top-3 right-14 text-[10px] font-extrabold uppercase tracking-widest rounded-full bg-black/45 text-white px-2.5 py-1">${sponsored ? "Sponsored" : "Ad"}</span>
        ${(ad.videoUrl && !yt) || isHtml ? `<button class="absolute bottom-3 left-3 w-9 h-9 rounded-full bg-black/50 text-white grid place-items-center" id="bz-vmute" aria-label="Unmute"><i class="fa-solid fa-volume-xmark"></i></button>` : ""}
        <button class="absolute bottom-3 right-3 rounded-full bg-black/60 text-white text-xs font-bold px-3.5 py-2 disabled:opacity-80" id="bz-vskip" disabled>Skip in ${SKIP}</button>
        <div class="absolute left-0 right-0 bottom-0 h-1 bg-white/15"><div id="bz-vbar" class="h-full bg-yellow" style="width:0"></div></div>
      </div>
      <div class="bz-vad-info p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div class="flex-1 min-w-0"><span class="bz-chip bz-chip-yellow">${esc(ad.kicker || "Sponsored")}</span><h3 class="text-lg font-extrabold leading-snug mt-2">${esc(ad.title)}</h3>${ad.body ? `<p class="text-sm text-muted mt-1 leading-relaxed">${esc(ad.body)}</p>` : ""}</div>
        ${href ? `<a href="${esc(href)}" ${/^https?:/i.test(href) ? 'target="_blank" rel="noopener"' : ""} class="bz-btn bz-btn-primary shrink-0">${esc(ad.ctaLabel || "Learn more")} <i class="fa-solid fa-arrow-right"></i></a>` : ""}
      </div><p class="text-[11px] text-muted px-6 pb-4 -mt-2">Pro accounts never see ads.</p></div>`, { wide: true });
    const box = m.el.querySelector(".bz-modal"); box.style.maxWidth = "640px"; box.classList.add("overflow-hidden");
    const closeX = m.el.querySelector(".bz-modal-x"); if (closeX) closeX.style.display = "none";
    const skip = m.el.querySelector("#bz-vskip"), bar = m.el.querySelector("#bz-vbar"), t0 = Date.now(); let fi = -1, raf;
    let vid = m.el.querySelector("video:not([data-hv])"), mute = m.el.querySelector("#bz-vmute");
    const hv = m.el.querySelector("video[data-hv]");
    if (hv) { hv.addEventListener("loadeddata", () => { hv.classList.remove("opacity-0"); vid = hv; ad.frames = null; m.el.querySelector(".bz-sc")?.remove(); }); hv.addEventListener("error", () => hv.remove(), { once: true }); }
    // Fit the card to the video's own shape: tall phone videos show in full beside the text instead of being cropped
    const fitVid = (v) => { const fit = () => { if (!v.videoWidth || !v.videoHeight) return; const med = m.el.querySelector(".bz-vad-media"), r = v.videoWidth / v.videoHeight;
        med.classList.remove("aspect-video"); med.style.aspectRatio = `${v.videoWidth} / ${v.videoHeight}`;
        if (r < 0.9) { m.el.querySelector(".bz-vad").classList.add("portrait"); box.style.maxWidth = "860px"; } };
      v.addEventListener("loadedmetadata", fit); if (v.readyState >= 1) fit(); };
    if (vid) fitVid(vid); if (hv) fitVid(hv);
    const hframe = m.el.querySelector("iframe[data-htmlad]");
    if (hframe) { const med = m.el.querySelector(".bz-vad-media"); med.classList.remove("aspect-video"); med.style.aspectRatio = "9 / 16"; m.el.querySelector(".bz-vad").classList.add("portrait"); box.style.maxWidth = "860px";
      let hm = true; vid = { get duration() { return Number(ad.duration) || 33; } };
      if (mute) mute.onclick = () => { hm = !hm; try { hframe.contentWindow.postMessage({ tallyo: "mute", muted: hm }, location.origin); } catch {} mute.innerHTML = `<i class="fa-solid ${hm ? "fa-volume-xmark" : "fa-volume-high"}"></i>`; };
      mute = null; }
    if (mute) mute.onclick = () => { vid.muted = !vid.muted; mute.innerHTML = `<i class="fa-solid ${vid.muted ? "fa-volume-xmark" : "fa-volume-high"}"></i>`; };
    skip.onclick = () => { ev(done ? "complete" : "skip"); m.close(); };
    let done = false; const finish = () => { if (!done) { done = true; ev("complete"); } };
    m.el.querySelectorAll("a.bz-btn").forEach((x) => x.addEventListener("click", () => ev("click")));
    if (closeX) closeX.addEventListener("click", () => { if (!done) ev("skip"); });
    const tick = () => { if (!document.body.contains(skip)) return cancelAnimationFrame(raf);
      const s = (Date.now() - t0) / 1000, left = Math.ceil(SKIP - s);
      if (left > 0) skip.textContent = `Skip in ${left}`; else if (skip.disabled) { skip.disabled = false; skip.innerHTML = `Skip ad <i class="fa-solid fa-forward-step ml-1"></i>`; if (closeX) closeX.style.display = ""; }
      const len = (ad.frames && LEN) || (vid && isFinite(vid.duration) ? vid.duration : 15); bar.style.width = Math.min(100, ((s % len) / len) * 100) + "%";
      if (s >= len - 0.3) finish();
      if (ad.frames && m.el.querySelector("#bz-sc-stage")) { const i = Math.floor((s % LEN) / 4); if (i !== fi) { fi = i; const [sc, cap] = ad.frames[i]; const st = m.el.querySelector("#bz-sc-stage"), c = m.el.querySelector("#bz-sc-cap");
        st.innerHTML = `<div class="bz-sc-in w-full grid place-items-center">${SCENE[sc]()}</div>`; c.textContent = cap; c.classList.remove("bz-sc-captxt"); void c.offsetWidth; c.classList.add("bz-sc-captxt"); } }
      raf = requestAnimationFrame(tick); };
    tick();
  }






  // Ads on the public website (for visitors). Each ad at most twice per browser, an hour apart, with 10 minutes between any two.
  async function initSiteAd() {
    if (!window.convex || document.querySelector(".bz-modal-wrap")) return;
    let ads = []; try { ads = await getClient().query("ads:forSite", {}); } catch { return; }
    if (!ads || !ads.length) return;
    const HOUR = 3600e3, GAP = 10 * 60e3, now = Date.now();
    let seen = {}; try { seen = JSON.parse(localStorage.getItem("tl_site_ads") || "{}"); } catch {}
    const lastAny = Math.max(0, ...Object.values(seen).map((x) => x.last || 0));
    if (now - lastAny < GAP) return;
    const ad = ads.find((a) => (seen[a._id]?.count || 0) < (a.maxShows || 2) && (!seen[a._id] || now - seen[a._id].last >= (a.gapHours ?? 1) * HOUR));
    if (!ad) return;
    seen[ad._id] = { count: (seen[ad._id]?.count || 0) + 1, last: now }; try { localStorage.setItem("tl_site_ads", JSON.stringify(seen)); } catch {}
    showAd(ad, true);
  }


  // Site-wide announcement bar, set from the admin panel
  async function initAnnouncement(inApp) {
    if (!window.convex) return;
    let a = null; try { a = await getClient().query("site:announcement", {}); } catch { return; }
    if (!a || (a.where === "site" && inApp) || (a.where === "app" && !inApp)) return;
    const key = "tl_ann_x_" + a.updatedAt; try { if (localStorage.getItem(key)) return; } catch {}
    const bar = document.createElement("div");
    bar.className = "tl-ann tl-ann-" + (a.tone || "blue");
    const href = a.link ? (/^https?:/i.test(a.link) ? a.link : ROOT + a.link.replace(/^\/+/, "")) : "";
    bar.innerHTML = `<i class="fa-solid fa-bullhorn"></i><span class="flex-1 min-w-0">${esc(a.text)}</span>${href ? `<a href="${esc(href)}" class="tl-ann-btn">${esc(a.linkLabel || "Learn more")}</a>` : ""}<button class="tl-ann-x" aria-label="Dismiss"><i class="fa-solid fa-xmark"></i></button>`;
    bar.querySelector(".tl-ann-x").onclick = () => { bar.remove(); try { localStorage.setItem(key, "1"); } catch {} };
    const host = inApp ? document.getElementById("tl-banner") : null;
    if (host) host.prepend(bar); else document.body.prepend(bar);
  }

  function setCredits(n) { const el = document.getElementById("bz-credits"); if (el) el.textContent = n; }
  async function refreshMe() { const me = await api.q("users:me"); BZ.me = me; setCredits(me.credits); return me; }

  // Public pages: brand name everywhere + nav state
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-app-name]").forEach((el) => (el.textContent = CFG.APP_NAME));
    document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
    document.querySelectorAll("[data-auth-only]").forEach((el) => (el.hidden = !Token.get()));
    document.querySelectorAll("[data-guest-only]").forEach((el) => (el.hidden = !!Token.get()));
    const quiet = /\/meet\.html$/.test(path) || document.body.classList.contains("mt-body");
    if (!quiet && !/\/(app|admin)\//.test(path) && !/(login|signup|forgot|reset)\.html/.test(path)) setTimeout(initSiteAd, 2500);
    if (!quiet && !/\/(app|admin)\//.test(path)) setTimeout(() => initAnnouncement(false), 200);
    const mb = document.getElementById("bz-pub-burger");
    if (mb) mb.onclick = () => document.getElementById("bz-pub-menu").classList.toggle("hidden");
  });

  window.BZ = { hiddenSet, lockNow, track, showAd, logo, countTo, loadSlat, CFG, ROOT, Token, api, money, moneyShort, date, dateInput, fromDateInput, esc, param, pct, toast, modal, confirm: confirmBox, busy, formData, download, empty, boot, refreshMe, setCredits, me: null };
})();
