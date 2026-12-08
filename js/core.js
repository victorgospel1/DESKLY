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
    clear() { try { localStorage.removeItem(TOKEN_KEY); } catch {} try { window.TLOffline && TLOffline.wipe(); } catch {} },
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

  try { if (localStorage.getItem("tl_text") === "big") document.documentElement.classList.add("tl-big"); } catch {}
  try { if (localStorage.getItem("tl_sun") === "1") document.documentElement.classList.add("tl-sun"); } catch {}
  function setSun(on) { document.documentElement.classList.toggle("tl-sun", on); try { localStorage.setItem("tl_sun", on ? "1" : "0"); } catch {} document.querySelectorAll("[data-sun]").forEach((b) => b.setAttribute("aria-checked", on)); }
  // ---------- Pidgin: swaps common words on screen. Covers the main buttons and menus, not every sentence. ----------
  const PCM = { "Record sale": "Write sale", "Record expense": "Write expense", "Money in": "Money wey enter", "Money out": "Money wey comot", "Owed to you": "Wetin dem owe you", "Money you kept": "Money wey remain",
    "Profit and loss": "Gain and loss", "Profit": "Gain", "Profit margin": "Gain margin", "Save": "Save am", "Cancel": "Leave am", "Delete": "Comot am", "Edit": "Change am", "Search": "Find", "Close": "Close am",
    "New entry": "New one", "Edit entry": "Change this one", "What did you sell?": "Wetin you sell?", "What did you spend on?": "Wetin you spend money on?", "Customer (optional)": "Customer (if you like)", "Paid to (optional)": "Who you pay (if you like)",
    "Amount (₦)": "How much (₦)", "Paid by": "How dem pay", "Category": "Which kind", "Note": "Small note", "Optional": "If you like", "Qty": "How many", "How many": "How many", "One item": "One thing", "Several items": "Plenty things",
    "Add another item": "Add another one", "Subtotal": "Before discount", "Discount (₦)": "Discount (₦)", "Customer hasn't paid in full (credit sale)": "Customer never finish pay (na credit)", "I haven't paid in full yet": "I never finish pay",
    "Amount paid so far (₦)": "How much dem don pay (₦)", "Record payment": "Write payment", "Save payment": "Save payment", "Amount received (₦)": "How much you collect (₦)",
    "Today": "Today", "Yesterday": "Yesterday", "This week": "This week", "This month": "This month", "Sales": "Sales", "Expenses": "Wetin you spend", "Unpaid by customers": "Customers never pay",
    "Who to chase": "Who you go follow", "Remind": "Remind am", "All debtors": "All who dey owe", "Customers": "Customers", "Products": "Things wey you dey sell", "Orders": "Orders", "Receipts": "Receipts", "Ledger": "Book", "Dashboard": "Dashboard",
    "Help": "Help", "Profile": "Your profile", "Plan & billing": "Plan and payment", "Lock & privacy": "Lock and privacy", "Log out": "Comot", "Upgrade to Pro": "Go Pro", "Larger text": "Big letters", "Outdoor mode": "Sun mode (for outside)",
    "Recycle bin": "Dustbin", "Move to bin": "Throw am for dustbin", "Undo": "Undo am", "Restore": "Bring am back", "Activity history": "Wetin don happen", "Staff": "Workers", "Shop counter": "Shop counter",
    "Payment link": "Payment link", "Make invoice": "Make invoice", "Send on WhatsApp": "Send am for WhatsApp", "Copy": "Copy am", "Download backup": "Download everything", "Show more": "Show more",
    "Paid": "Don pay", "Sent": "Don send", "Overdue": "Time don pass", "Draft": "Draft", "Pending": "E still dey", "Ready": "E don ready", "Delivered": "Dem don deliver",
    "Get Deckly working for you": "Make Deckly work for you", "Add a sale": "Add sale", "Add a customer": "Add customer", "Nothing recorded in this period": "Nothing dey for this time", "Language": "Language" };
  const PCM_PH = { "Optional": "If you like", "Search": "Find" };
  let pcmOn = false; try { pcmOn = localStorage.getItem("tl_lang") === "pcm"; } catch {}
  function pcmWalk(root) { if (!pcmOn || !root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest("input,textarea,script,style,[contenteditable],.bz-num,.tl-no-pcm") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    for (let n; (n = w.nextNode()); ) { const t = n.nodeValue, k = t.trim(); if (k && PCM[k] && PCM[k] !== k) { n.__en = n.__en || k; n.nodeValue = t.replace(k, PCM[k]); } }
    root.querySelectorAll && root.querySelectorAll("input[placeholder]").forEach((i) => { const ph = i.getAttribute("placeholder"); if (PCM_PH[ph]) i.setAttribute("placeholder", PCM_PH[ph]); }); }
  let pcmQ = false; const pcmObs = new MutationObserver(() => { if (pcmQ) return; pcmQ = true; requestAnimationFrame(() => { pcmQ = false; pcmWalk(document.body); }); });
  function startPcm() { if (pcmOn && document.body) { pcmWalk(document.body); pcmObs.observe(document.body, { childList: true, subtree: true, characterData: false }); } }
  if (/\/(app|admin)\//.test(location.pathname)) document.addEventListener("DOMContentLoaded", startPcm);
  function setLang(l) { try { localStorage.setItem("tl_lang", l); } catch {} location.reload(); }
  function setBigText(on) { document.documentElement.classList.toggle("tl-big", on); try { localStorage.setItem("tl_text", on ? "big" : "normal"); } catch {} document.querySelectorAll("[data-bigtext]").forEach((b) => b.setAttribute("aria-checked", on)); }
  // amounts: show 850000 as ₦850,000 under any money box while typing
  document.addEventListener("input", (e) => { const el = e.target; if (!el.matches || !el.matches('input[type="number"]') || el.closest(".tw-calc, .bk-row")) return;
    const lab = el.id ? document.querySelector(`label[for="${el.id}"]`) : null, txt = ((lab && lab.textContent) || "") + " " + (el.placeholder || "") + " " + (el.getAttribute("aria-label") || "");
    if (!/₦|naira|amount|price|cost|paid|total|balance|loan|budget|salary|limit|deposit/i.test(txt) || /%|qty|quantity|how many|units|months|days|rate \(/i.test(txt)) return;
    let hint = el.nextElementSibling && el.nextElementSibling.classList && el.nextElementSibling.classList.contains("fx-naira") ? el.nextElementSibling : null;
    const n = parseFloat(el.value);
    if (!(n >= 1000) || !isFinite(n)) { if (hint) hint.remove(); return; }
    if (!hint) { hint = document.createElement("small"); hint.className = "fx-naira"; el.insertAdjacentElement("afterend", hint); }
    hint.textContent = "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 2 }); }, true);
  // turn technical errors into plain words
  function friendly(m) {
    const t = String(m || "");
    if (/failed to fetch|networkerror|network request failed|load failed|err_internet|offline/i.test(t)) return "No internet connection. Check your data or Wi-Fi and try again.";
    if (/timeout|timed out/i.test(t)) return "That took too long. Check your connection and try again.";
    if (/too many requests|rate limit|429/i.test(t)) return "Too many tries in a short time. Wait a minute and try again.";
    if (/^(internal server error|server error|500)$/i.test(t.trim()) || /\bat\s+\w+\s*\(/.test(t)) return "Something went wrong on our side. Please try again.";
    if (/is not a function|cannot read prop|undefined is not|unexpected token/i.test(t)) return "Something went wrong. Refresh the page and try again.";
    return t;
  }
  function errMsg(e) {
    if (e && e.data !== undefined) return typeof e.data === "string" ? e.data : JSON.stringify(e.data);
    const m = (e && e.message) || String(e);
    const cleaned = m.replace(/\[CONVEX[^\]]*\]\s*/g, "").replace(/\[Request ID:[^\]]*\]\s*/g, "")
      .replace(/^Server Error\s*/i, "").replace(/Uncaught (ConvexError|Error):\s*/g, "").split("\n")[0].trim();
    return cleaned || "Something went wrong. Try again.";
  }

  // thin lime bar at the very top while anything is loading (only shows if it takes over 200ms)
  let progN = 0, progT = null;
  function prog(d) { progN = Math.max(0, progN + d); let bar = document.getElementById("fx-prog");
    if (!bar && document.body) { bar = document.createElement("div"); bar.id = "fx-prog"; bar.innerHTML = "<i></i>"; document.body.appendChild(bar); }
    if (!bar) return; clearTimeout(progT);
    if (progN > 0) progT = setTimeout(() => bar.classList.add("on"), 200); else { if (bar.classList.contains("on")) { bar.classList.add("done"); setTimeout(() => bar.classList.remove("on", "done"), 380); } } }
  async function call(kind, name, args = {}, opts = {}) {
    prog(1); try { return await call0(kind, name, args, opts); } finally { prog(-1); }
  }
  async function call0(kind, name, args = {}, opts = {}) {
    const a = { ...args };
    if (opts.auth !== false) { const t = Token.get(); if (t) a.token = t; }
    const OFF = window.TLOffline;
    try {
      if (OFF && !navigator.onLine) throw new TypeError("Failed to fetch (offline)");
      // reads give up after 12 seconds on a bad connection (then use saved data) and try once more on a blip;
      // saves are never timed out or retried here, so nothing gets recorded twice
      const run = () => kind === "query" ? Promise.race([getClient().query(name, a), new Promise((_, no) => setTimeout(() => no(new TypeError("Request timed out")), 10000))]) : getClient()[kind](name, a);
      let out;
      try { out = await run(); }
      catch (e1) {
        if (kind === "query" && navigator.onLine && /failed to fetch|networkerror|load failed|timed out/i.test(String(e1 && e1.message))) {
          // saved data on hand? show it now instead of waiting again
          if (OFF) { const r = await OFF.fallback(kind, name, args, a, e1, errMsg(e1)); if (r !== OFF.NONE) return r; }
          await new Promise((r) => setTimeout(r, 1200)); out = await run();
        } else throw e1;
      }
      if (kind !== "query") actionLabel(name, args);
      if (OFF && kind === "query") OFF.remember(name, args, out);
      return out;
    } catch (e) {
      const msg = errMsg(e);
      if (OFF && msg !== "LOCKED" && msg !== "UNAUTHENTICATED") { const r = await OFF.fallback(kind, name, args, a, e, msg); if (r !== OFF.NONE) return r; }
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
  function toast(msg, type = "ok", opts = {}) {
    let box = document.getElementById("bz-toasts");
    if (!box) { box = document.createElement("div"); box.id = "bz-toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    const ms = opts.ms || (opts.action ? 7000 : type === "err" ? 6000 : 3500), el = document.createElement("div");
    el.className = "bz-toast" + (type === "err" ? " err" : "");
    msg = type === "err" ? friendly(msg) : msg;
    el.innerHTML = `<i class="fa-solid ${type === "err" ? "fa-circle-exclamation" : opts.icon || "fa-circle-check"} mt-0.5"></i><span>${esc(msg)}</span>${opts.action ? `<button type="button" class="bz-undo">${esc(opts.action.label || "Undo")}</button>` : ""}<button class="x" aria-label="Dismiss"><i class="fa-solid fa-xmark text-xs !text-white"></i></button><span class="bar" style="animation-duration:${ms}ms"></span>`;
    const kill = () => { el.classList.add("out"); setTimeout(() => el.remove(), 260); };
    el.querySelector(".x").onclick = kill;
    if (opts.action) el.querySelector(".bz-undo").onclick = async (ev) => { ev.currentTarget.disabled = true; kill(); try { await opts.action.run(); } catch (e) { toast(errMsg(e), "err"); } };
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
    // don't lose typing: clicking outside or pressing Esc on a form you've changed asks first
    let dirty = false;
    wrap.addEventListener("input", (e) => { if (e.target.matches("input:not([type=file]):not([type=checkbox]):not([type=radio]), textarea, [contenteditable]")) dirty = true; });
    const soft = () => { if (!dirty || !wrap.querySelector("form")) return close();
      let bar = wrap.querySelector(".fx-discard"); if (bar) { bar.classList.remove("fx-nudge"); void bar.offsetWidth; bar.classList.add("fx-nudge"); return; }
      bar = document.createElement("div"); bar.className = "fx-discard"; bar.innerHTML = `<span><i class="fa-solid fa-triangle-exclamation"></i>Discard what you typed?</span><button type="button" data-keep>Keep editing</button><button type="button" data-drop>Discard</button>`;
      wrap.querySelector(".bz-modal").appendChild(bar); bar.querySelector("[data-keep]").onclick = () => bar.remove(); bar.querySelector("[data-drop]").onclick = () => close(); };
    const onKey = (e) => { if (e.key === "Escape") soft(); };
    wrap.addEventListener("click", (e) => { if (e.target === wrap) soft(); else if (e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    // keep Cancel / Save visible on long forms
    requestAnimationFrame(() => { const f = wrap.querySelector(".bz-modal form"); if (!f) return; const last = f.lastElementChild;
      if (last && last.querySelector("button.bz-btn-primary, button[type=submit]") && last.querySelector("button") && f.scrollHeight > innerHeight * .75) last.classList.add("fx-stickyfoot"); });
    const first = wrap.querySelector(".bz-modal input:not([type=hidden]):not([type=file]),.bz-modal select,.bz-modal textarea");
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    return { el: wrap, close };
  }

  document.addEventListener("invalid", (e) => { const el = e.target; if (!el.matches || !el.matches("input, select, textarea")) return;
    e.preventDefault(); el.classList.remove("fx-shake"); void el.offsetWidth; el.classList.add("fx-shake", "fx-bad");
    let msg = el.parentElement.querySelector(":scope > .fx-errmsg"); if (!msg) { msg = document.createElement("small"); msg.className = "fx-errmsg"; el.insertAdjacentElement("afterend", msg); }
    msg.textContent = el.validity.valueMissing ? "Please fill this in." : el.validity.typeMismatch ? (el.type === "email" ? "That doesn't look like an email address." : "That doesn't look right.") : el.validity.tooShort ? `Use at least ${el.minLength} characters.` : el.validationMessage;
    const firstBad = el.form && el.form.querySelector(":invalid"); if (firstBad === el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: "center", behavior: "smooth" }); }
    const fix = () => { if (el.checkValidity()) { el.classList.remove("fx-bad"); msg.remove(); el.removeEventListener("input", fix); el.removeEventListener("change", fix); } };
    el.addEventListener("input", fix); el.addEventListener("change", fix); }, true);
  if (/\/(app|admin)\//.test(location.pathname)) document.addEventListener("DOMContentLoaded", () => document.body.classList.add("tl-acc"));
  function confirmBox(message, { ok = "Delete", danger = true } = {}) {
    return new Promise((resolve) => {
      let done = false; const fin = (v) => { if (!done) { done = true; resolve(v); } };
      const m = modal(`<div class="p-6 pt-7 text-center sm:text-left sm:flex gap-4">
        <span class="w-12 h-12 shrink-0 mx-auto sm:mx-0 rounded-2xl grid place-items-center text-lg ${danger ? "bg-[#FDECEC] text-danger" : "bg-blue-soft text-blue"}"><i class="fa-solid ${danger ? "fa-trash" : "fa-circle-question"}"></i></span>
        <div class="flex-1"><p class="text-[16px] font-bold leading-snug mt-3 sm:mt-1 pr-6">${esc(message)}</p>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-6"><button class="bz-btn bz-btn-ghost" data-close>Cancel</button>
        <button class="bz-btn ${danger ? "!bg-danger !text-white hover:!bg-[#E4572E]" : "bz-btn-primary"}" data-ok>${esc(ok)}</button></div></div></div>`, { closeButton: false });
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

  // Deckly logo: two stacked cards (lime + indigo) with a white "t", plus the wordmark
  function logo({ size = 22, dark = false, word = true } = {}) {
    const s = Math.round(size * 1.25);
    return `<span class="ty-logo" aria-label="Deckly"><img class="dk-mk" src="${ROOT}img/deckly-mark.svg" width="${s}" height="${s}" alt="">${word ? `<span class="ty-word ${dark ? "text-white" : "text-ink"}" style="font-size:${Math.round(size * 1.1)}px">Deckly</span>` : ""}</span>`;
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
      { k: "money", label: "Money", icon: "fa-wallet", title: "Money", items: [["ledger", "Ledger", "fa-book", "ledger.html"], ["receipts", "Receipts", "fa-receipt", "receipts.html"], ["report", "Monthly report", "fa-chart-pie", "report.html"], ...money.map(sec), ["m-reports", "Expense reports", "fa-file-invoice-dollar", "m.html?k=reports"], ["customers", P?.people || "Customers", "fa-users", "customers.html"], ["products", "Products & prices", "fa-tag", "products.html"]] },
      { k: "work", label: "Work", icon: P?.icon || "fa-briefcase", title: P ? P.label.split(" (")[0] : "Your work", items: [...work.map(sec), ["sections", "Add a section", "fa-plus", "sections.html"]] },
      { k: "tasks", label: "Tasks", icon: "fa-list-check", title: "Tasks", items: [["m-tasks", "All tasks", "fa-list", "m.html?k=tasks&v=list"], ["m-tasks-board", "Board", "fa-table-columns", "m.html?k=tasks&v=board"], ["m-tasks-cal", "Calendar", "fa-calendar", "m.html?k=tasks&v=calendar"], ["m-goals", "Goals", "fa-bullseye", "m.html?k=goals"]] },
      { k: "docs", label: "Docs", icon: "fa-file-lines", title: "Docs", items: [["docs", "All docs", "fa-file-lines", "docs.html"]], dyn: "docs" },
      { k: "files", label: "Files", icon: "fa-folder-open", title: "Files", items: [["files", "My files", "fa-folder-open", "files.html"]] },
      { k: "sheets", label: "Sheets", icon: "fa-table-cells", title: "Spreadsheets", items: [["sheets", "All spreadsheets", "fa-table-cells", "sheets.html"], ["analyze", "Analyse Excel", "fa-magnifying-glass-chart", "analyze.html"]] },
      { k: "team", label: "Team", icon: "fa-people-group", title: "Team & meet", items: [["team", "Teams", "fa-people-group", "team.html"], ["meet", "Meet", "fa-video", "meet.html"]] },
      { k: "ai", label: "AI", icon: "fa-wand-magic-sparkles", title: "Tally AI", items: [["ai", "Ask Tally AI", "fa-wand-magic-sparkles", "ai.html"], ["ai-skills", "Skills", "fa-bolt", "ai.html?tab=skills"], ["ai-scan", "Workspace scan", "fa-wave-square", "ai.html?tab=scan"]], dyn: "ai" },
      { k: "games", label: "Games", icon: "fa-gamepad", title: "Games", items: [["games", "All games", "fa-gamepad", "games.html"], ["g-chess", "Chess", "fa-chess-knight", "game.html?g=chess#chess"], ["games-board", "Board games", "fa-chess-board", "games.html?c=board#board"], ["games-puzzle", "Puzzles", "fa-puzzle-piece", "games.html?c=puzzle#puzzle"], ["games-arcade", "Arcade", "fa-rocket", "games.html?c=arcade#arcade"], ["games-brain", "Brain & word", "fa-brain", "games.html?c=brain#brain"], ["games-cards", "Cards", "fa-heart", "games.html?c=cards#cards"]] },
      { k: "more", label: "More", icon: "fa-grip", title: "More", items: [["tools", "Business tools", "fa-calculator", "tools.html"], ...(isDev ? [["devtools", "Developer tools", "fa-terminal", "devtools.html"]] : []), ["links", "Quick links", "fa-link", "links.html"], ["qr", "QR codes", "fa-qrcode", "qr.html"], ["pdf-tools", "PDF tools", "fa-file-pdf", "pdf-tools.html"],
        ["sections", "All sections", "fa-grip", "sections.html"], ["profile", "Profile", "fa-user", "profile.html"], ["privacy", "Lock & privacy", "fa-lock", "privacy.html"], ["staff", "Staff", "fa-user-group", "staff.html"], ...((me.staffOf || []).length || me.staffInvites ? [["counter", "Shop counter", "fa-cash-register", (me.staffOf || []).length === 1 ? "counter.html?s=" + me.staffOf[0] : "counter.html"]] : []), ["activity", "Activity history", "fa-clock-rotate-left", "activity.html"], ["trash", "Recycle bin", "fa-trash-can", "trash.html"], ["billing", "Plan & billing", "fa-credit-card", "billing.html"], ["help", "Help", "fa-circle-question", "help.html"], ...(me.role === "admin" ? [["admin", "Admin panel", "fa-shield-halved", "../admin/index.html"]] : [])] },
    ];
  }
  const GROUP_OF = { dashboard: "home", sections: "home", ledger: "money", report: "money", receipts: "money", customers: "money", products: "money", "m-invoices": "money", "m-quotes": "money", "m-reports": "money",
    "m-tasks": "tasks", "m-goals": "tasks", docs: "docs", doc: "docs", "m-notes": "docs", files: "files", sheets: "sheets", sheet: "sheets", analyze: "sheets",
    team: "team", meet: "team", games: "games", game: "games", "g-chess": "games", "games-board": "games", "games-puzzle": "games", "games-arcade": "games", "games-brain": "games", "games-word": "games", "games-cards": "games", ai: "ai", "ai-skills": "ai", "ai-scan": "ai", tools: "more", devtools: "more", links: "more", qr: "more", "pdf-tools": "more", profile: "more", activity: "more", trash: "more", staff: "more", counter: "more", privacy: "more", privacy: "more", billing: "more", help: "more", admin: "more" };
  // legacy name kept for other callers
  function navFor(me) { return railFor(me).map((g) => ({ group: g.title, items: g.items })); }

  // ---------- page upgrades: Finexy look for Money + Tools, Planner-style intro elsewhere ----------
  const FX_NUM = (t) => { const m = String(t).replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : null; };
  const FX_ICON = (label) => { const l = label.toLowerCase();
    return /sale|income|paid in|revenue|money in/.test(l) ? "fa-wallet" : /expense|spent|out\b|cost/.test(l) ? "fa-bag-shopping" : /profit|margin|kept/.test(l) ? "fa-chart-pie" : /unpaid|owe|owed|debt|due|overdue|late/.test(l) ? "fa-hand-holding-dollar"
      : /value|total ₦|amount/.test(l) ? "fa-coins" : /client|customer|people/.test(l) ? "fa-users" : /product|item|stock/.test(l) ? "fa-tag" : /declin|reject/.test(l) ? "fa-circle-xmark" : /await|pending|reply/.test(l) ? "fa-hourglass-half" : /reimburs/.test(l) ? "fa-rotate-left" : "fa-layer-group"; };
  function fxMoneyPage(main) {
    document.body.classList.add("fx-pg");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tidy = () => {
      const first = [...main.children].find((c) => c.matches && !c.matches(".fx-intro, script, style") && c.offsetHeight > 0);
      if (first && !first.classList.contains("tl-ph") && !first.classList.contains("fx-ph") && first.querySelector(":scope h2, :scope > div h2, :scope > h2") && !first.querySelector(".bz-kicker, .tl-eyebrow") && first.offsetHeight < 160) first.classList.add("tl-ph");
      main.querySelectorAll(".tl-ph:not(.fx-ph)").forEach((ph) => { ph.classList.add("fx-ph");
        const prim = ph.querySelector(".bz-btn-primary"); if (prim) prim.classList.add("fx-lime");
        ph.querySelectorAll(".bz-btn:not(.fx-lime)").forEach((b) => b.classList.add("fx-softbtn")); });
      // stat strips: a grid whose children are all "label + number" boxes
      main.querySelectorAll(".grid").forEach((g) => { if ((g.classList.contains("fx-stats") && [...g.children].every((k) => k.classList.contains("fx-stile"))) || g.closest(".fx-stats:not(.grid), .bz-modal, .tl-side") || (g.parentElement && g.parentElement.closest(".fx-stats"))) return;
        const kids = [...g.children]; if (kids.length < 2 || kids.length > 5) return;
        const ok = kids.every((k) => (k.classList.contains("tl-stat") || k.classList.contains("bz-panel") || k.classList.contains("bz-card")) && k.children.length >= 2 && k.children.length <= 3 && FX_NUM(k.children[1].textContent) !== null && k.children[0].textContent.trim().length < 40);
        if (!ok) return;
        g.classList.add("fx-stats");
        kids.forEach((k, i) => { k.classList.add("fx-stile"); if (i === 0) k.classList.add("green"); k.style.setProperty("--d", i);
          const lab = k.children[0], val = k.children[1]; lab.classList.add("fx-slab"); val.classList.add("fx-sval");
          const tn = [...lab.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (tn) tn.textContent = tn.textContent.replace(/^\s*([a-z])/, (m, c) => m.replace(c, c.toUpperCase()));
          if (!lab.querySelector(".fx-tic")) lab.insertAdjacentHTML("beforeend", `<span class="fx-tic"><i class="fa-solid ${FX_ICON(lab.textContent)}"></i></span>`);
          if (!reduce && !val.dataset.fxc) { val.dataset.fxc = "1"; const txt = val.textContent.trim(), n = FX_NUM(txt);
            if (n !== null && Math.abs(n) > 0 && /^[₦\-−+]?[\d,.]+%?$/.test(txt.replace(/\s/g, ""))) { const pre = txt.match(/^[^\d-]*/)[0], suf = txt.match(/[^\d]*$/)[0], dec = (txt.split(".")[1] || "").replace(/\D/g, "").length;
              const t0 = performance.now(); const step = (t) => { if (val.textContent.trim() !== val.dataset.fxlast && val.dataset.fxlast) return; const p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 4);
                val.textContent = pre + (n * e).toLocaleString("en-NG", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; val.dataset.fxlast = val.textContent.trim(); if (p < 1) requestAnimationFrame(step); else delete val.dataset.fxlast; };
              requestAnimationFrame(step); } } }); });
      main.querySelectorAll(".text-center.py-14:not(.fx-empty-st), .text-center.py-12:not(.fx-empty-st), .text-center.py-10:not(.fx-empty-st)").forEach((e) => e.classList.add("fx-empty-st"));
      main.querySelectorAll(".bg-yellow-soft:not(.fx-note)").forEach((e) => e.classList.add("fx-note"));
      main.querySelectorAll("p, div, span, td").forEach((e) => { if (e.children.length || e.classList.contains("fx-loading")) return; if (/^\s*Loading(…|\.\.\.)\s*$/.test(e.textContent)) { e.classList.add("fx-loading"); e.setAttribute("aria-label", "Loading"); } });
    };
    tidy();
    let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(tidy, 60); }).observe(main, { childList: true, subtree: true });
  }
  // Planner-style intro: big headline, get-started buttons, sliding feature cards
  const TPIC = { cal: 5, list: 1, board: 3, goals: 5, doc: 4, ai: 6, files: 2, share: 1, sheet: 3, chart: 4, people: 2, blocks: 6 };
  const TOURPIC = (k) => TPIC[k] || 1 + ([...String(k)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 6);
  const MOCK = {
    cal: `<div class="mk-cal"><div class="mk-tabs"><span>Task planning</span><span class="on">Schedule meeting</span></div><div class="mk-cols"><div><i class="b" style="--h:2">Fitting: Emeka<small>12 – 1pm</small></i><i class="p">Call Ada<small>1pm</small></i><i class="p">Team lunch<small>1:30pm</small></i><i class="b" style="--h:2">Deliver uniforms<small>2 – 3pm</small></i></div><div><i class="dash">Book meeting</i><i class="b" style="--h:2">Cut fabric<small>1 – 2pm</small></i><i class="v">Inbox<small>2:30pm</small></i><i class="pk">Weekly review</i></div></div><div class="mk-avs">${["#E4572E", "#E4572E", "#8B8D94", "#E4572E", "#E4572E", "#E4572E", "#E4572E"].map((c) => `<b style="--c:${c}"></b>`).join("")}</div></div>`,
    list: `<div class="mk-list">${[["Cut fabric for Mrs Bello", "#E4572E", "Today"], ["Call Emeka for fitting", "#E4572E", "Tue"], ["Buy zips and lining", "#E4572E", "Wed"], ["Post new designs", "#E4572E", "Fri"]].map(([t, c, d], i) => `<div class="mk-row" style="--i:${i}"><span class="mk-ck ${i === 0 ? "on" : ""}"></span><span class="mk-t">${t}</span><span class="mk-flag" style="--c:${c}"></span><span class="mk-d">${d}</span></div>`).join("")}</div>`,
    board: `<div class="mk-board">${[["To do", "#8B8D94", 3], ["Doing", "#E4572E", 2], ["Done", "#E4572E", 2]].map(([h, c, n], j) => `<div class="mk-colm"><b style="--c:${c}">${h}</b>${Array.from({ length: n }, (_, i) => `<i style="--i:${i + j}"><em></em><em class="s"></em></i>`).join("")}</div>`).join("")}</div>`,
    goals: `<div class="mk-goals">${[["Sales this quarter", 72, "#E4572E"], ["New clients", 45, "#E4572E"], ["Save for machine", 88, "#E4572E"]].map(([t, p, c]) => `<div class="mk-goal"><span class="mk-ring" style="--p:${p};--c:${c}"><b>${p}%</b></span><span>${t}</span></div>`).join("")}</div>`,
    doc: `<div class="mk-doc"><b class="h">Proposal: Wedding outfits</b><i style="--w:92%"></i><i style="--w:80%"></i><i style="--w:86%"></i><div class="mk-chip">✦ Tally AI is writing…</div><i style="--w:70%"></i><i style="--w:40%" class="type"></i></div>`,
    ai: `<div class="mk-ai"><div class="q">Draft a price list for my shop</div><div class="a"><span>✦</span><i style="--w:90%"></i><i style="--w:75%"></i><i style="--w:55%"></i></div></div>`,
    files: `<div class="mk-files">${[["Designs", "#E4572E", "fa-folder"], ["Receipts", "#E4572E", "fa-folder"], ["Price list.pdf", "#E4572E", "fa-file-pdf"], ["Logo.png", "#E4572E", "fa-image"], ["Contract.docx", "#E4572E", "fa-file-word"], ["Stock.xlsx", "#E4572E", "fa-file-excel"]].map(([n, c, ic], i) => `<span style="--i:${i};--c:${c}"><i class="fa-solid ${ic}"></i><small>${n}</small></span>`).join("")}</div>`,
    share: `<div class="mk-share"><div class="mk-link"><i class="fa-solid fa-link"></i><span>deckly.app/f/price-list</span><b>Copy</b></div><div class="mk-avs">${["#E4572E", "#E4572E", "#8B8D94", "#E4572E"].map((c) => `<b style="--c:${c}"></b>`).join("")}<em>+3 can view</em></div></div>`,
    sheet: `<div class="mk-sheet">${Array.from({ length: 24 }, (_, i) => `<i class="${[5, 9, 10, 14].includes(i) ? "hl" : ""} ${i < 4 ? "hd" : ""}" style="--i:${i}">${i < 4 ? ["Item", "Qty", "Price", "Total"][i] : ""}</i>`).join("")}<div class="mk-fx">=SUM(D2:D6)</div></div>`,
    chart: `<div class="mk-chart">${[40, 65, 50, 80, 58, 92, 74].map((h, i) => `<i style="--h:${h}%;--i:${i}"></i>`).join("")}</div>`,
    people: `<div class="mk-people"><div class="mk-msg l"><b style="--c:#E4572E"></b><span>Closing report is up 👍</span></div><div class="mk-msg r"><span>Great, sales up 12%!</span><b style="--c:#E4572E"></b></div><div class="mk-msg l"><b style="--c:#8B8D94"></b><span>Meeting at 4pm?</span></div></div>`,
    blocks: `<div class="mk-blocks">${[["fa-scissors", "#E4572E"], ["fa-ruler", "#E4572E"], ["fa-calendar", "#E4572E"], ["fa-truck", "#E4572E"], ["fa-file-invoice", "#E4572E"], ["fa-plus", "#8B8D94"]].map(([ic, c], i) => `<span style="--i:${i};--c:${c}"><i class="fa-solid ${ic}"></i></span>`).join("")}</div>`,
  };
  const INTROS = {
    tasks: { h: "You, but better organized", p: "Lists, boards and a calendar for everything on your plate, with reminders that actually reach you.", go: [["fa-plus", "New task", "#add"], ["fa-wand-magic-sparkles", "Plan my day with AI", "ai.html?q=" + encodeURIComponent("Plan my day")]],
      cards: [["list", "Your tasks", "Every job in one list. Tick it off, set who it's for and when it's due."], ["cal", "Your calendar", "See the week at a glance and block time for the work that matters."], ["board", "Boards", "Drag work from To do to Done and see what's stuck."], ["goals", "Goals", "Set a target, track progress and celebrate when you hit it."]] },
    goals: { h: "Set it. Track it. Hit it.", p: "Turn big plans into goals with a number, a date and a progress bar you can watch fill up.", go: [["fa-plus", "New goal", "#add"], ["fa-list-check", "See my tasks", "m.html?k=tasks"]],
      cards: [["goals", "Goals that move", "Progress updates by itself from your sales and tasks."], ["chart", "See the trend", "Know if you're ahead or behind before the month ends."], ["list", "Break it down", "Link tasks to a goal and knock them out one by one."]] },
    docs: { h: "Write it down. Find it fast.", p: "Proposals, notes, price lists and plans, written with Tally AI and shared in one tap.", go: [["fa-plus", "New doc", "doc.html?new=1"], ["fa-wand-magic-sparkles", "Write with AI", "ai.html?q=" + encodeURIComponent("Write a proposal")]],
      cards: [["doc", "Docs that write with you", "Start from a template or describe what you need and let Tally AI draft it."], ["share", "Share in one tap", "Send a link on WhatsApp. People can view without signing up."], ["ai", "Ask your docs", "Find the answer inside every doc you've written."]] },
    files: { h: "Every file, one tidy place.", p: "Designs, receipts, contracts and photos in folders you can open from any phone or computer.", go: [["fa-cloud-arrow-up", "Upload files", "#fx-upload"], ["fa-folder-plus", "New folder", "#fx-newfolder"]],
      cards: [["files", "Folders that make sense", "Keep work, receipts and designs apart and find them in seconds."], ["share", "Share a link", "Send any file to a customer with a link, no attachment limits."], ["blocks", "Works with everything", "PDFs, photos, Word, Excel and code. Preview right here."]] },
    sheets: { h: "Spreadsheets, minus the headache.", p: "Start from a ready template, type your numbers and let the totals, charts and checks happen for you.", go: [["fa-plus", "Blank spreadsheet", "sheets.html?new=1"], ["fa-magnifying-glass-chart", "Analyse an Excel file", "analyze.html"]],
      cards: [["sheet", "Formulas that just work", "SUM, totals and more. Type them like you would in Excel."], ["chart", "Charts in a click", "Turn any column into a chart you can share."], ["ai", "Explain my sheet", "Upload any Excel file and Tally AI explains every part of it."]] },
    ledger: { h: "Every naira, written down.", p: "Record sales and expenses in three taps. Your day, week and month add up on their own.", go: [["fa-plus", "Add a sale", "#add"], ["fa-camera", "Snap a receipt", "receipts.html?snap=1"]],
      cards: [["chart", "Totals that add themselves", "See money in, money out and what you kept without a calculator."], ["list", "Tap to edit anything", "Fix a price or a date in one tap. Your totals update straight away."], ["share", "Share with your accountant", "Download a clean report or send it on WhatsApp."]] },
    receipts: { h: "Snap it. Deckly reads it.", p: "Take a photo of any receipt and Deckly fills in the vendor, date and total for you.", go: [["fa-camera", "Snap a receipt", "#add"], ["fa-file-invoice-dollar", "Expense reports", "m.html?k=reports"]],
      cards: [["files", "No more paper piles", "Every receipt kept safe and easy to find by date or vendor."], ["ai", "Reads it for you", "Vendor, date and total are filled in automatically."], ["doc", "Ready for reports", "Add receipts to an expense report and download a PDF."]] },
    customers: { h: "Know every customer by name.", p: "Save people once, then pick them on sales, invoices and bookings. See who owes you at a glance.", go: [["fa-user-plus", "New customer", "#add"], ["fa-wand-magic-sparkles", "Who owes me?", "ai.html?skill=owed"]],
      cards: [["people", "One place for everyone", "Names, phone numbers and history together."], ["chart", "See who owes you", "Oldest debts first, with a polite WhatsApp reminder."], ["share", "Message in one tap", "Open WhatsApp straight from their card."]] },
    products: { h: "Prices, stock and profit in one list.", p: "Add what you sell with a cost price and Deckly shows your profit on every sale.", go: [["fa-plus", "Add a product", "#add"], ["fa-list", "Price list maker", "tools.html"]],
      cards: [["blocks", "Everything you sell", "Photos, prices and stock levels together."], ["chart", "Profit per sale", "Add a cost price and see what you really kept."], ["share", "Share your price list", "Send a clean list to customers on WhatsApp."]] },
    report: { h: "See what you really kept.", p: "Money in, money out and profit for any week, month or year.", go: [["fa-file-arrow-down", "Download report", "#add"], ["fa-wand-magic-sparkles", "Explain my month", "ai.html?skill=month"]],
      cards: [["chart", "Clear numbers", "Totals and trends that make sense at a glance."], ["doc", "Download a PDF", "A neat report you can print or send."], ["ai", "Ask in plain words", "Let Tally AI explain where your money went."]] },
    games: { h: "Take a break. Play.", p: "Arcade, board, word and brain games, right inside Deckly. Scores are saved on your device.", go: [["fa-person-running", "Play Lagos Dash", "game.html?g=dash"], ["fa-dice", "Browse games", "#fx-scroll"]],
      cards: [["goals", "Beat your best", "Every game keeps your high score."], ["people", "Play with friends", "Pass the phone around for board and card games."], ["blocks", "Something for everyone", "Arcade, puzzles, words and brain teasers."]] },
    tools: { h: "Calculators for your business.", p: "Profit, VAT, break-even, price lists and QR codes, ready when you need them.", go: [["fa-calculator", "Markup calculator", "#fx-scroll"], ["fa-qrcode", "QR codes", "qr.html"]],
      cards: [["chart", "Know your numbers", "Work out profit and break-even in seconds."], ["list", "Price it right", "Build a price list you can share."], ["share", "Share anything", "QR codes and links for your shop."]] },
    team: { h: "Your people, all in sync.", p: "Share sheets, files and updates with your team and meet face to face from anywhere.", go: [["fa-plus", "New team", "#fx-newteam"], ["fa-video", "Start a meeting", "meet.html"]],
      cards: [["people", "Team updates", "Post the day's report and everyone sees it straight away."], ["cal", "Team schedules", "See who is free and book a meeting in seconds."], ["share", "Share anything", "Sheets, files and charts with view or edit access."]] },
    sections: { h: "Build the app you need.", p: "Add only the sections your work uses. Tailors get measurements, caterers get orders, everyone gets a cleaner app.", go: [["fa-grip", "Browse sections", "#fx-scroll"], ["fa-user-pen", "Change what I do", "profile.html"]],
      cards: [["blocks", "Made for your trade", "Sections built for over 40 kinds of work."], ["board", "Track every job", "From first message to delivered, paid and reviewed."], ["chart", "See what's working", "Every section feeds your dashboard and reports."]] },
  };
  function introFor(key, label, desc) {
    if (INTROS[key]) return INTROS[key];
    return { h: `${label}, sorted.`, p: desc || `Keep every ${label.toLowerCase()} in one place, track progress and share with customers.`, go: [["fa-plus", "Add new", "#add"], ["fa-wand-magic-sparkles", "Ask Tally AI", "ai.html"]],
      cards: [["board", "Track every job", "See what's new, in progress and done at a glance."], ["cal", "Never miss a date", "Due dates and reminders land on your calendar."], ["share", "Share with customers", "Send a neat link or PDF on WhatsApp."], ["chart", "See the numbers", "Totals and trends update as you work."]] };
  }
  function fxIntro(main, key, label, desc) {
    const I = introFor(key, label, desc); let hidden = false; try { hidden = localStorage.getItem("tl_intro_" + key) === "0"; } catch {}
    const el = document.createElement("section"); el.className = "fx-intro" + (hidden ? " mini" : "");
    const kb = [...String(key)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), pic = (i) => ((kb + i * 2) % 6) + 1;
    const card = ([m, t, d], i) => `<article class="fx-ic-card" style="--i:${i}"><div class="fx-mock fx-ill" data-t="${pic(i)}"><img src="${ROOT}img/tours/t${pic(i)}.jpg" alt="" loading="lazy" draggable="false"></div><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`;
    el.innerHTML = `<div class="fx-intro-bar"><span><i class="fa-solid fa-wand-magic-sparkles"></i>${esc(I.h)}</span><button type="button" data-show><i class="fa-solid fa-play"></i>Show the tour</button></div>
      <div class="fx-intro-in"><button type="button" class="fx-intro-x" data-hide title="Hide" aria-label="Hide the intro"><i class="fa-solid fa-xmark"></i></button>
        <div class="fx-intro-l"><h1>${esc(I.h)}</h1><p>${esc(I.p)}</p><div class="fx-go"><small>Get started with</small><div>${I.go.map(([ic, t, h]) => `<a href="${h.startsWith("#") ? "#" : h}" data-go="${esc(h)}"><i class="fa-solid ${ic}"></i>${esc(t)}</a>`).join("")}</div></div></div>
        <div class="fx-intro-r"><div class="fx-track">${I.cards.map(card).join("")}</div><div class="fx-arrows"><button type="button" data-dir="-1" aria-label="Previous"><i class="fa-solid fa-arrow-left"></i></button><div class="fx-dots">${I.cards.map((_, n) => `<i data-n="${n}"></i>`).join("")}</div><button type="button" data-dir="1" aria-label="Next"><i class="fa-solid fa-arrow-right"></i></button></div></div></div>`;
    main.prepend(el); document.body.classList.add("fx-intro-pg");
    const set = (h) => { el.classList.toggle("mini", h); try { localStorage.setItem("tl_intro_" + key, h ? "0" : "1"); } catch {} };
    el.querySelector("[data-hide]").onclick = () => set(true); el.querySelector("[data-show]").onclick = () => set(false);
    el.querySelectorAll("[data-go]").forEach((a) => (a.onclick = (e) => { const h = a.dataset.go; if (!h.startsWith("#")) return; e.preventDefault();
      const map = { "#add": "#add, #new, #addTask, [data-act=new], .tl-ph .bz-btn-primary", "#fx-upload": "#upload, #up, [data-act=upload], .tl-ph .bz-btn-primary", "#fx-newfolder": "#newFolder, #new-folder, #mkdir, [data-act=folder]", "#fx-newteam": "#newTeam, #new-team, [data-act=newteam], .bz-btn-primary" };
      const target = map[h] ? main.querySelector(map[h]) : null; if (target && !el.contains(target)) target.click(); else (el.nextElementSibling || main).scrollIntoView({ behavior: "smooth" }); }));
    const track = el.querySelector(".fx-track"), go = (d) => { const c = track.querySelector(".fx-ic-card"); if (!c) return; const w = c.offsetWidth + 22; const max = track.scrollWidth - track.clientWidth;
      track.scrollTo({ left: track.scrollLeft + d * w > max + 4 ? 0 : track.scrollLeft + d * w < -4 ? max : track.scrollLeft + d * w, behavior: "smooth" }); };
    el.querySelectorAll("[data-dir]").forEach((b) => (b.onclick = () => go(Number(b.dataset.dir))));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { let hov = false; el.onmouseenter = () => (hov = true); el.onmouseleave = () => (hov = false); setInterval(() => { if (!hov && !el.classList.contains("mini") && document.visibilityState === "visible") go(1); }, 6500); }
    const dots = el.querySelectorAll(".fx-dots i"); dots.forEach((d) => (d.onclick = () => { const c = track.querySelectorAll(".fx-ic-card")[+d.dataset.n]; if (c) track.scrollTo({ left: c.offsetLeft - track.offsetLeft - 4, behavior: "smooth" }); }));
    const mark = () => { const cs = [...track.querySelectorAll(".fx-ic-card")]; let b = 0, bd = 1e9; cs.forEach((c, n) => { const d = Math.abs(c.offsetLeft - track.offsetLeft - track.scrollLeft); if (d < bd) { bd = d; b = n; } }); dots.forEach((d, n) => d.classList.toggle("on", n === b)); cs.forEach((c) => { const r = c.getBoundingClientRect(), tr = track.getBoundingClientRect(); c.classList.toggle("dim", r.left < tr.left - 20 || r.right > tr.right + 20); }); };
    track.addEventListener("scroll", () => requestAnimationFrame(mark)); setTimeout(mark, 50);
  }
  const EXTRA = { qr: ["QR codes", "Make QR codes for your shop, your prices and your payment links."], links: ["Links", "Short links and pages you can share with customers."], "pdf-tools": ["PDF tools", "Merge, split and tidy PDFs without leaving Deckly."], counter: ["Counter", "Count stock and sales by tapping."], staff: ["Staff", "Add your team and control what each person can see."] };
  function fxPages(me, cur, pageKey, main) {
    if (innerWidth < 0) return;
    const base = pageKey.replace(/-(board|cal)$/, "");
    if (!["dashboard", "doc", "sheet", "meet", "admin", "ai", "billing", "analyze", "games", "game", "onboarding"].includes(base)) fxMoneyPage(main);
    if (/\/(sheet|doc|game)\.html$/.test(location.pathname)) return; // editors and game screens get no intro
    if (base === "ai") { document.body.classList.add("fx-ai"); return; }
    const skip = ["dashboard", "doc", "sheet", "analyze", "ai", "meet", "admin"];
    if (skip.includes(base)) return;
    let key = null, label = "", desc = "";
    if (base === "m-tasks") key = "tasks"; else if (base === "m-goals") key = "goals"; else if (["docs", "files", "sheets", "sections", "ledger", "receipts", "customers", "products", "report", "team", "games", "tools"].includes(base)) key = base;
    else if (EXTRA[base]) { key = base; label = EXTRA[base][0]; desc = EXTRA[base][1]; }
    else if (base.startsWith("m-") || base === "orders") { const k = base === "orders" ? "orders" : base.slice(2); const M = window.Mods ? Mods.M[k] : null; if (!M) return; key = "mod-" + k; label = M.label.split(" (")[0]; desc = M.desc || ""; }
    if (!key) return;
    document.body.classList.add("fx-clean");
    fxIntro(main, key, label, desc);
  }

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
    const avatar = (cls) => me.displayMode === "logo" && me.logoUrl ? `<img src="${esc(me.logoUrl)}" alt="" class="${cls} object-cover bg-white">` : `<span class="${cls} grid place-items-center font-extrabold text-white" style="background:${esc(/^#E4572E$/i.test(me.bannerColor || "") ? "#E4572E" : (me.bannerColor || "#E4572E"))}">${esc((me.businessName || "?")[0].toUpperCase())}</span>`;
    const shell = document.createElement("div");
    shell.className = "tl-app";
    shell.innerHTML = `
      <header class="tl-top fx-top">
        <button id="bz-burger" class="tl-ib lg:hidden" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>
        <div class="relative"><button id="tl-ws" class="fx-brand" aria-label="Workspace menu">${logo({ size: 22, dark: true, word: false })}<b>Deckly</b></button>
          <div id="tl-ws-pop" class="hidden absolute left-0 mt-2 w-72 bz-menu z-50">
            <div class="flex items-center gap-3 px-3 py-2.5">${avatar("w-10 h-10 rounded-xl text-base")}<div class="min-w-0"><div class="font-extrabold truncate">${esc(me.businessName || "My workspace")}</div><div class="text-xs text-muted">${me.plan === "pro" ? "Pro plan" : "Free plan"} · ${esc(window.Mods && Mods.prof(me.profession) ? Mods.prof(me.profession).label.split(" /")[0] : "")}</div></div></div>
            <div class="h-px bg-line my-1"></div>
            <a href="${ROOT}app/profile.html"><span class="ic bg-paper"><i class="fa-solid fa-gear"></i></span>Workspace settings</a>
            <a href="${ROOT}app/onboarding.html"><span class="ic bg-paper"><i class="fa-solid fa-shapes"></i></span>Change what I do</a>
            <a href="${ROOT}app/sections.html"><span class="ic bg-paper"><i class="fa-solid fa-grip"></i></span>Add sections</a>
            ${me.plan === "pro" ? "" : `<a href="${ROOT}app/billing.html?buy=pro_monthly"><span class="ic bg-yellow text-ink"><i class="fa-solid fa-bolt"></i></span>Upgrade to Pro</a>`}
          </div></div>
        <nav class="fx-nav" aria-label="Sections">${[["home", "Overview"], ["money", "Money"], ["tasks", "Tasks"], ["docs", "Docs"], ["team", "Team"], ["ai", "Tally AI"]].filter(([k]) => groups.some((x) => x.k === k)).map(([k, l]) => { const g = groups.find((x) => x.k === k); return `<a href="${href(g.items[0][3])}" class="${k === cur ? "on" : ""}" ${k === cur ? 'aria-current="page"' : ""}>${l}</a>`; }).join("")}</nav>
        <div class="ml-auto flex items-center gap-2">
          <div class="fx-icons">
            <button id="tl-find" class="fx-ic" title="Search (Ctrl K)" aria-label="Search"><i class="fa-solid fa-magnifying-glass"></i></button>
            <div class="relative"><button id="bz-qa" class="fx-ic" title="Create" aria-label="Create"><i class="fa-solid fa-plus"></i></button>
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
            <div class="relative"><button id="bz-bell" class="fx-ic relative" title="Notifications" aria-label="Notifications"><i class="fa-regular fa-bell"></i>${me.unread ? `<span class="fx-dot"></span>` : ""}</button>
              <div id="bz-bell-pop" class="hidden absolute right-0 mt-2 w-80 max-w-[90vw] bz-panel shadow-xl overflow-hidden z-50"></div></div>
            <a href="${ROOT}app/help.html" class="fx-ic hidden sm:grid" title="Help" aria-label="Help"><i class="fa-solid fa-circle-info"></i></a>
          </div>
          <div class="relative"><button id="bz-user" class="fx-user" aria-label="Account menu">${avatar("fx-av")}<span class="fx-uname hidden md:block"><b>${esc(me.name || "You")}</b><small>${esc(me.email || "")}</small></span><i class="fa-solid fa-chevron-down hidden md:block"></i>${me.plan === "pro" ? `<span class="tl-pro">PRO</span>` : ""}</button>
            <div id="bz-user-pop" class="hidden absolute right-0 mt-2 w-64 bz-menu z-50">
              <div class="px-3 py-2"><div class="font-bold truncate">${esc(me.name)}</div><div class="text-xs text-muted truncate">${esc(me.email)}</div></div>
              <a href="${ROOT}app/billing.html#credits"><span class="ic bg-yellow-soft text-yellow-deep"><i class="fa-solid fa-coins"></i></span>AI credits<b id="bz-credits" class="ml-auto bz-num">${me.credits ?? 0}</b></a><div class="h-px bg-line my-1"></div>
              <a href="${ROOT}app/profile.html"><span class="ic bg-paper"><i class="fa-solid fa-user"></i></span>Profile</a>
              ${me.role === "admin" ? `<a href="${ROOT}admin/index.html" data-admin-link><span class="ic bg-ink text-yellow"><i class="fa-solid fa-shield-halved"></i></span>Admin panel</a>` : ""}
              <a href="${ROOT}app/privacy.html"><span class="ic bg-paper"><i class="fa-solid fa-lock"></i></span>Lock & privacy<kbd class="tl-kbd ml-auto">Ctrl M</kbd></a>
              <a href="${ROOT}app/billing.html"><span class="ic bg-paper"><i class="fa-solid fa-credit-card"></i></span>Plan & billing</a>
              <a href="${ROOT}app/help.html"><span class="ic bg-paper"><i class="fa-solid fa-circle-question"></i></span>Help</a>
              <button type="button" data-sun role="switch" aria-checked="${document.documentElement.classList.contains("tl-sun")}"><span class="ic bg-paper"><i class="fa-solid fa-sun"></i></span>Outdoor mode<span class="fx-switch ml-auto"><i></i></span></button>
              <button type="button" data-lang><span class="ic bg-paper"><i class="fa-solid fa-language"></i></span>Language<span class="ml-auto text-xs font-bold tl-no-pcm">${pcmOn ? "Pidgin" : "English"}</span></button>
              <button type="button" data-bigtext role="switch" aria-checked="${document.documentElement.classList.contains("tl-big")}"><span class="ic bg-paper"><i class="fa-solid fa-text-height"></i></span>Larger text<span class="fx-switch ml-auto"><i></i></span></button>
              <button id="bz-logout"><span class="ic bg-[#FDECEC] text-danger"><i class="fa-solid fa-arrow-right-from-bracket"></i></span><span class="text-danger">Log out</span></button>
            </div></div>
        </div>
      </header>
      <div class="tl-body">
        <nav class="tl-rail fx-rail" aria-label="Main">
          <div class="fx-pill fx-mode" role="group" aria-label="Light or dark"><button type="button" data-mode="light" class="${document.documentElement.dataset.theme === "dark" ? "" : "on"}" title="Light" aria-label="Light mode"><i class="fa-regular fa-sun"></i></button><button type="button" data-mode="dark" class="${document.documentElement.dataset.theme === "dark" ? "on" : ""}" title="Dark" aria-label="Dark mode"><i class="fa-regular fa-moon"></i></button></div>
          <div class="fx-pill fx-groups">${groups.map((g) => `<button type="button" class="tl-r ${g.k === cur ? "on" : ""}" data-g="${g.k}" title="${esc(g.title)}" aria-label="${esc(g.title)}"><span><i class="fa-solid ${g.icon}"></i></span><b>${g.label}</b></button>`).join("")}</div>
          <div class="mt-auto"></div>
          <div class="fx-pill"><a href="${ROOT}app/help.html" class="fx-rb" title="Help" aria-label="Help"><i class="fa-regular fa-circle-question"></i></a><button type="button" class="fx-rb" id="tl-rail-out" title="Log out" aria-label="Log out"><i class="fa-solid fa-arrow-right-from-bracket"></i></button></div>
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
    try { fxPages(me, cur, pageKey, main); } catch (e) { console.error(e); }
    if (me.staffInvites && pageKey !== "counter") { const host = shell.querySelector("#tl-banner"); if (host) { const bar = document.createElement("div"); bar.className = "tl-ann tl-ann-blue";
      bar.innerHTML = `<i class="fa-solid fa-user-group"></i><span class="flex-1 min-w-0">A shop added you as staff. Accept to record sales for them.</span><a href="${ROOT}app/counter.html" class="tl-ann-btn">See invitation</a>`; host.prepend(bar); } }
    try { const it = groups.flatMap((g) => g.items).find((i) => i[0] === pageKey) || groups.flatMap((g) => g.items).find((i) => i[0] === base);
      const rec = { t: title || (it && it[1]) || document.title.split("·")[0].trim(), i: (it && it[2]) || "fa-file", href: location.pathname.split("/").pop() + location.search };
      const old = JSON.parse(localStorage.getItem("tl_recent") || "[]").filter((x) => x.href !== rec.href);
      if (rec.t) localStorage.setItem("tl_recent", JSON.stringify([rec, ...old].slice(0, 6))); } catch {}
    // keyboard: "?" shows every shortcut, "g" then a letter jumps to a page
    const JUMP = { d: ["Dashboard", "dashboard.html"], l: ["Ledger", "ledger.html"], t: ["Tasks", "m.html?k=tasks"], o: ["Docs", "docs.html"], f: ["Files", "files.html"], s: ["Spreadsheets", "sheets.html"], a: ["Tally AI", "ai.html"], m: ["Team", "team.html"], r: ["Receipts", "receipts.html"], b: ["Plan & billing", "billing.html"] };
    const typing = (e) => /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
    let gAt = 0;
    document.addEventListener("keydown", (e) => { if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "?") { e.preventDefault(); shortcuts(); return; }
      if (e.key === "g") { gAt = Date.now(); return; }
      if (gAt && Date.now() - gAt < 1200 && JUMP[e.key]) { e.preventDefault(); gAt = 0; location.href = ROOT + "app/" + JUMP[e.key][1]; } else gAt = 0; });
    function shortcuts() { if (document.querySelector(".fx-keys")) return;
      const row = (k, t) => `<div class="fx-krow"><span>${t}</span><span>${k.map((x) => `<kbd>${x}</kbd>`).join("")}</span></div>`;
      modal(`<div class="p-6 fx-keys"><h3 class="text-xl font-semibold pr-10">Keyboard shortcuts</h3><p class="text-sm text-muted mt-1">Work faster without the mouse.</p>
        <div class="fx-kgrid mt-5"><div><b>Anywhere</b>${row(["Ctrl", "K"], "Search everything")}${row(["Ctrl", "M"], "Lock Deckly")}${row(["["], "Open or close the side card")}${row(["Esc"], "Close a pop-up")}${row(["?"], "Show this list")}${row(["S"], "Record a sale")}${row(["E"], "Add an expense")}</div>
        <div><b>Go to</b>${Object.entries(JUMP).map(([k, [t]]) => row(["G", k.toUpperCase()], t)).join("")}</div></div></div>`); }
    // offline notice
    const net = () => { let el = document.getElementById("fx-offline"); if (navigator.onLine) { if (el) { el.classList.add("back"); el.innerHTML = '<i class="fa-solid fa-wifi"></i>Back online'; setTimeout(() => el.remove(), 1800); } return; }
      if (!el) { el = document.createElement("div"); el.id = "fx-offline"; document.body.appendChild(el); } el.className = ""; el.innerHTML = '<i class="fa-solid fa-plug-circle-xmark"></i>You\'re offline. Sales, expenses and payments save on this device and sync when you reconnect.'; };
    addEventListener("offline", net); addEventListener("online", net); if (!navigator.onLine) net();

    // sidebar content per rail group
    let shown = cur;
    const drawSide = (k) => { shown = k; const g = groups.find((x) => x.k === k);
      shell.querySelector("#tl-side-title").textContent = g.title;
      shell.querySelectorAll(".tl-r[data-g]").forEach((b) => b.classList.toggle("open", b.dataset.g === k));
      shell.querySelector("#tl-side-list").innerHTML = g.items.map(item).join("") + (g.dyn === "docs" ? `<div class="tl-mh">Recent</div><div id="tl-docs"><div class="px-3 py-2 grid gap-2"><span class="fx-skel h-3"></span><span class="fx-skel h-3 w-2/3"></span><span class="fx-skel h-3 w-4/5"></span></div></div>` : "") + (k === "work" && window.Mods && !Mods.myModules(me).length ? `<p class="px-3 py-2 text-xs text-muted">Pick what you do to get sections.</p>` : "");
      let foot = shell.querySelector("#tl-side-foot"); if (!foot) { foot = document.createElement("div"); foot.id = "tl-side-foot"; foot.className = "tl-side-foot"; shell.querySelector("#bz-side").appendChild(foot); }
      foot.hidden = k !== "ai";
      if (k === "ai") { const fl = me.freeLeft?.ai ?? 0, fp = Math.max(0, Math.min(100, Math.round((fl / 3) * 100)));
        foot.innerHTML = `<a href="${ROOT}app/billing.html#credits"><span class="tl-ring" style="--p:${me.plan === "pro" ? 100 : fp}"></span><b>${me.plan === "pro" ? "Pro" : fl + " free"}</b><small>${me.plan === "pro" ? "Plan active" : "AI questions today"}</small></a><a href="${ROOT}app/billing.html#credits"><span class="tl-ring" style="--p:${Math.min(100, (me.credits || 0) / 5)}"></span><b>${(me.credits ?? 0).toLocaleString()}</b><small>Credits left</small></a>`; }
      if (g.dyn === "ai") { let th = []; try { th = JSON.parse(localStorage.getItem("tally_ai_threads") || "[]"); } catch {}
        shell.querySelector("#tl-side-list").insertAdjacentHTML("beforeend", `<div class="tl-mh">Recents</div>` + (th.length ? th.slice(0, 12).map((t) => `<a href="${ROOT}app/ai.html?t=${encodeURIComponent(t.id)}" class="tl-item ${q.get("t") === t.id ? "on" : ""}"><i class="fa-regular fa-message"></i><span>${esc(t.title)}</span></a>`).join("") : `<div class="px-3 py-2 text-xs text-muted">Your chats show here</div>`)); }
      if (g.dyn === "docs") api.q("records:list", { module: "notes" }, { silent: true }).then((rows) => { const el = shell.querySelector("#tl-docs"); if (!el) return;
        rows.sort((a, b) => (!!b.data?.pinned - !!a.data?.pinned) || (b.updatedAt || 0) - (a.updatedAt || 0));
        el.innerHTML = rows.length ? rows.slice(0, 12).map((r) => `<a href="${ROOT}app/doc.html?id=${r._id}" class="tl-item ${q.get("id") === r._id ? "on" : ""}"><i class="fa-${r.data?.pinned ? "solid fa-thumbtack" : "regular fa-file-lines"}"></i><span>${esc(r.title)}</span></a>`).join("") : `<div class="px-3 py-2 text-xs text-muted">No docs yet</div>`; }).catch(() => {});
      };
    drawSide(cur);
    shell.querySelectorAll(".tl-r[data-g]").forEach((b) => { b.onclick = () => { if (innerWidth < 1024) { location.href = href(groups.find((x) => x.k === b.dataset.g).items[0][3]); return; } const open = document.body.classList.contains("fx-side-open");
      if (open && shown === b.dataset.g) { sideOpen(false); return; } drawSide(b.dataset.g); sideOpen(true); }; });
    // top nav: a black pill that glides to whatever you point at
    (() => { const nav = shell.querySelector(".fx-nav"); if (!nav) return; const ind = document.createElement("span"); ind.className = "fx-nav-ind"; nav.prepend(ind);
      const to = (el, instant) => { nav.querySelectorAll("a").forEach((x) => x.classList.toggle("hl", x === el)); if (!el) { ind.style.opacity = 0; return; } ind.style.transition = instant ? "none" : ""; ind.style.opacity = 1; ind.style.width = el.offsetWidth + "px"; ind.style.transform = `translateX(${el.offsetLeft}px)`; };
      const home = () => to(nav.querySelector("a.on"));
      nav.querySelectorAll("a").forEach((a) => (a.onmouseenter = () => to(a)));
      nav.onmouseleave = home; requestAnimationFrame(() => { to(nav.querySelector("a.on"), true); nav.classList.add("fx-nav-ready"); });
      addEventListener("resize", () => to(nav.querySelector("a.on"), true)); })();
    shell.querySelectorAll("[data-sun]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); setSun(!document.documentElement.classList.contains("tl-sun")); toast(document.documentElement.classList.contains("tl-sun") ? "Outdoor mode is on: stronger contrast for bright sun" : "Outdoor mode is off"); }));
    shell.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = async (e) => { e.stopPropagation();
      const m = modal(`<div class="p-6"><h3 class="text-xl font-extrabold pr-10">Language</h3><p class="text-sm text-muted mt-1">Pidgin changes the main buttons, menus and labels. Longer help text stays in English for now.</p>
        <div class="grid gap-2 mt-4 tl-no-pcm"><button type="button" class="lg-opt ${pcmOn ? "" : "on"}" data-l="en"><b>English</b><small>Record sale · Money in</small></button><button type="button" class="lg-opt ${pcmOn ? "on" : ""}" data-l="pcm"><b>Pidgin</b><small>Write sale · Money wey enter</small></button></div></div>`);
      m.el.querySelectorAll("[data-l]").forEach((x) => (x.onclick = () => setLang(x.dataset.l))); }));
    shell.querySelectorAll("[data-bigtext]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); setBigText(!document.documentElement.classList.contains("tl-big")); toast(document.documentElement.classList.contains("tl-big") ? "Larger text is on" : "Normal text size"); }));
    shell.querySelector("#tl-rail-out").onclick = () => shell.querySelector("#bz-logout").click();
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
    // the side panel is a floating card: closed until a rail icon is clicked
    function sideOpen(on) { document.body.classList.toggle("fx-side-open", on); if (!on) shell.querySelectorAll(".tl-r.open").forEach((x) => x.classList.remove("open")); else shell.querySelectorAll(".tl-r[data-g]").forEach((x) => x.classList.toggle("open", x.dataset.g === shown)); }
    function applyCollapse(on) { sideOpen(!on); }
    sideOpen(false);
    document.addEventListener("pointerdown", (e) => { if (innerWidth >= 1024 && document.body.classList.contains("fx-side-open") && !e.target.closest(".tl-side, .tl-rail, .bz-menu, .bz-modal, [role=dialog]")) sideOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("fx-side-open")) sideOpen(false); });
    shell.querySelector("#tl-collapse").onclick = () => applyCollapse(true);
    shell.querySelector("#tl-expand").onclick = () => applyCollapse(false);
    document.addEventListener("keydown", (e) => { if (e.key === "[" && !/input|textarea|select/i.test(e.target.tagName) && !e.target.isContentEditable && !e.ctrlKey && !e.metaKey) sideOpen(!document.body.classList.contains("fx-side-open")); });
    // free-plan banner (dismiss for a week)
    let hideBanner = 0; try { hideBanner = Number(localStorage.getItem("bz_banner_hide")) || 0; } catch {}
    if (me.plan !== "pro" && Date.now() > hideBanner && pageKey === "dashboard") {
      const bn = shell.querySelector("#tl-banner");
      bn.innerHTML = `<div class="tl-banner"><i class="fa-solid fa-bolt text-yellow"></i><span class="flex-1 min-w-0">You're on the Free plan. Go Pro for your full history, 10 GB of files and no ads.</span><a href="${ROOT}app/billing.html?buy=pro_monthly" class="tl-bbtn">Upgrade</a><button class="tl-bbtn !bg-transparent" data-x aria-label="Dismiss"><i class="fa-solid fa-xmark"></i></button></div>`;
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
      let recent = []; try { recent = s ? [] : JSON.parse(localStorage.getItem("tl_recent") || "[]").slice(1, 6).map((x) => ({ ...x, s: "Recent", href: ROOT + "app/" + x.href })); } catch {}
      list = [...recent, ...acts.filter(m).map((x) => ({ ...x, s: "Action" })), ...pages.filter(m), ...(s ? (palCache || []).filter(m).slice(0, 30) : [])].slice(0, 40);
      sel = Math.min(sel, Math.max(0, list.length - 1));
      out.innerHTML = list.length ? list.map((x, i) => `<button data-i="${i}" class="tl-pi ${i === sel ? "on" : ""}"><span class="w-8 h-8 rounded-lg bg-paper grid place-items-center text-xs shrink-0"><i class="fa-solid ${x.i}"></i></span><span class="flex-1 min-w-0 text-left truncate font-semibold">${esc(x.t)}</span><span class="text-xs text-muted shrink-0">${esc(x.s || "")}</span></button>`).join("") : `<div class="px-5 py-8 text-center text-sm text-muted">Nothing found for “${esc(inp.value)}”</div>`; };
    const go = (x) => { if (!x) return; close(); if (x.run) x.run(); else location.href = x.href; };
    inp.oninput = () => { sel = 0; draw(); };
    inp.onkeydown = (e) => { if (e.key === "Escape") close(); else if (e.key === "ArrowDown") { sel = Math.min(list.length - 1, sel + 1); draw(); e.preventDefault(); } else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === "Enter") go(list[sel]); };
    out.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) go(list[+b.dataset.i]); };
    w.querySelector(".tl-pal-box").insertAdjacentHTML("beforeend", `<div class="fx-palfoot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span><span class="ml-auto"><kbd>?</kbd> all shortcuts</span></div>`);
    draw();
  }

  async function loadBell(pop) {
    pop.innerHTML = `<div class="p-4 grid gap-2.5" aria-label="Loading"><span class="fx-skel h-4"></span><span class="fx-skel h-4 w-3/4"></span><span class="fx-skel h-4 w-1/2"></span></div>`;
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
    lockEl = document.createElement("div"); lockEl.id = "tl-lock"; lockEl.setAttribute("role", "dialog"); lockEl.setAttribute("aria-modal", "true"); lockEl.setAttribute("aria-label", "Deckly is locked");
    const gear = (cls) => `<i class="fa-solid fa-gear ${cls}" aria-hidden="true"></i>`;
    lockEl.innerHTML = `<div class="tl-lock-card">
      <div class="tl-gears">${gear("g1")}${gear("g2")}${gear("g3")}</div>
      <div class="tl-lock-eyebrow"><i class="fa-solid fa-lock"></i> Lock mode</div>
      <h2>Deckly is locked.</h2>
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
  // what device this is, in plain words
  function deviceName() { const u = navigator.userAgent;
    const os = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android phone" : /Windows/.test(u) ? "Windows" : /Mac OS X|Macintosh/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "device";
    const br = /Edg\//.test(u) ? "Edge" : /OPR\/|Opera/.test(u) ? "Opera" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "Browser";
    return `${br} on ${os}`; }
  function touchSession() { try { const last = Number(sessionStorage.getItem("tl_touch") || 0); if (Date.now() - last < 9 * 60000) return; sessionStorage.setItem("tl_touch", String(Date.now())); } catch {}
    api.m("users:touchSession", { device: deviceName() }, { silent: true }).catch(() => {}); }
  // auto-lock after a few idle minutes (set in Lock & privacy, remembered on this device)
  function autoLockMins() { try { return Number(localStorage.getItem("tl_autolock") || 0); } catch { return 0; } }
  function initAutoLock() {
    let last = Date.now(), hiddenAt = 0;
    const bump = () => { last = Date.now(); };
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) => addEventListener(ev, bump, { passive: true, capture: true }));
    const due = () => { const m = autoLockMins(); return m > 0 && lockState && lockState.hasCode && lockState.enabled && !document.getElementById("tl-lock"); };
    document.addEventListener("visibilitychange", () => { if (document.hidden) hiddenAt = Date.now(); else { if (hiddenAt && due() && Date.now() - hiddenAt > autoLockMins() * 60000) lockNow(); hiddenAt = 0; bump(); } });
    setInterval(() => { if (due() && Date.now() - last > autoLockMins() * 60000) lockNow(); }, 15000);
  }
  function initLock(me) {
    lockState = me.lock || null;
    touchSession(); setInterval(touchSession, 10 * 60000); initAutoLock();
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
    receipts: ["Receipts", "Snap a photo and Deckly reads the vendor, total and date.", [["Add to an expense report", "fa-file-invoice-dollar", "m.html?k=reports"], ["Open the ledger", "fa-book", "ledger.html"]]],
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
    "m-inventory": ["Inventory", "Set an alert level and Deckly flags low stock.", [["Low stock check", "fa-wand-magic-sparkles", "ai.html?skill=stock"]]],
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
    const tn = TOURPIC(k); el.innerHTML = `<div class="tl-tip-img" data-t="${tn}"><img src="${ROOT}img/tours/t${tn}.jpg" alt="" draggable="false"></div><div class="flex items-start gap-3"><span class="tl-tip-ic"><i class="fa-solid fa-lightbulb"></i></span><div class="min-w-0 flex-1"><div class="font-extrabold text-[14px]">${esc(t[0])}</div><p class="text-[13px] text-muted leading-snug mt-0.5">${esc(t[1])}</p></div><button class="tl-tip-x" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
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
    btn.id = "bz-chat-btn"; btn.setAttribute("aria-label", "Ask Deckly about your business"); btn.innerHTML = `<i class="fa-solid fa-comment-dots"></i>`;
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
        // 1) Questions Deckly can answer straight from your records (free, instant, no AI)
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
        <div class="flex-1 min-w-0"><div class="font-extrabold text-[15px]">Deckly assistant</div><div class="text-xs text-muted truncate" id="bz-chat-left"></div></div>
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
  // Only ads set by the admin are shown. Each ad shows at most twice (1 hour apart),
  // at least 10 minutes between ads, the first ~20 seconds into a session. Pro users never see ads.
  const HOUSE_ADS = []; // built-in demo ads removed: only ads set by the admin are shown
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
    price: () => `<div class="bz-sc-pop bz-sc-card w-[62%] text-center !py-6"><div class="text-[11px] font-bold uppercase tracking-widest text-yellow">Deckly Pro</div><div class="text-4xl font-extrabold mt-2">₦3,500<span class="text-base text-white/50">/mo</span></div><div class="text-xs text-white/60 mt-2">or ₦35,000 a year</div></div>`,
    tasks: () => `<div class="grid grid-cols-3 gap-2 w-[86%]">${[["To do", ["Fabric order", "Call Ada"]], ["Doing", ["Wedding set"]], ["Done", ["Invoice sent", "Fitting"]]].map(([h, its], c) => `<div><div class="text-[10px] font-bold uppercase text-white/50 mb-1.5">${h}</div>${its.map((t, i) => `<div class="bz-sc-drop bz-sc-card !p-2 !rounded-lg text-[11px] font-bold mb-1.5" style="animation-delay:${(c * 2 + i) * 220}ms">${t}</div>`).join("")}</div>`).join("")}</div>`,
    check: () => `<div class="bz-sc-card w-[66%] space-y-2.5">${["Measure client", "Cut fabric", "Sew & fit", "Deliver"].map((t, i) => `<div class="flex items-center gap-2.5 text-sm font-bold"><span class="bz-sc-tick w-5 h-5 rounded-md border-2 border-white/40 grid place-items-center text-[10px]" style="animation-delay:${400 + i * 550}ms"><i class="fa-solid fa-check"></i></span>${t}</div>`).join("")}</div>`,
    report: () => `<div class="bz-sc-pop bz-sc-card w-[70%]"><div class="flex justify-between items-center"><b>Lagos client trip</b><span class="text-[10px] font-bold rounded-full bg-yellow text-ink px-2 py-0.5">Submitted</span></div>${[["Flight", "₦96,000"], ["Hotel · 2 nights", "₦70,000"], ["Mileage · 42 km", "₦6,300"]].map(([a, b], i) => `<div class="bz-sc-drop flex justify-between text-xs mt-2.5" style="animation-delay:${300 + i * 300}ms"><span class="text-white/70">${a}</span><b>${b}</b></div>`).join("")}<div class="flex justify-between font-extrabold mt-3 pt-2 border-t border-white/15"><span>Total</span><span>₦172,300</span></div></div>`,
    paid: () => `<div class="bz-sc-pop text-center"><span class="w-20 h-20 mx-auto rounded-full bg-blue grid place-items-center text-3xl shadow-[0_0_0_10px_rgba(228, 87, 46, .25)]"><i class="fa-solid fa-check"></i></span><div class="text-2xl font-extrabold mt-4">₦450,000 received</div><div class="text-xs text-white/60 mt-1">Added to your ledger</div></div>`,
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
        <div class="relative mx-auto w-32 h-32">${img ? `<img src="${esc(img)}" alt="" class="w-32 h-32 rounded-full object-cover ring-4 ring-white shadow-xl">` : `<span class="fx-adart" aria-hidden="true"><em>Deckly</em><span class="fx-cc-logo"><i></i><i></i></span><b>${esc((ad.title || "?")[0])}</b><small>**** **** 2026</small></span>`}</div>
        <span class="bz-chip mt-5">${esc(ad.kicker || "Sponsored")}</span><h3 class="text-xl font-extrabold leading-snug mt-3 max-w-[22ch] mx-auto">${esc(ad.title)}</h3>
        ${ad.body ? `<p class="text-sm text-muted mt-2 leading-relaxed max-w-[38ch] mx-auto">${esc(ad.body)}</p>` : ""}
        <div class="flex flex-col sm:flex-row gap-2 justify-center mt-6">${href ? `<a href="${esc(href)}" ${/^https?:/i.test(href) ? 'target="_blank" rel="noopener"' : ""} class="bz-btn bz-btn-primary sm:min-w-[160px]">${esc(ad.ctaLabel || "Learn more")}</a>` : ""}<button class="bz-btn bz-btn-ghost" data-close>Not now</button></div>
        <p class="text-[11px] text-muted mt-4">Pro accounts never see ads.</p></div>`);
      m.el.querySelector(".bz-modal").style.maxWidth = "430px"; m.el.querySelectorAll("a.bz-btn").forEach((x) => x.addEventListener("click", () => ev("click"))); return;
    }
    const SKIP = 5, LEN = ad.frames ? ad.frames.length * 4 : 0;
    const houseVid = ad.frames && ad.video ? `<video class="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 z-[1]" src="${esc(ROOT + ad.video)}" autoplay muted playsinline loop data-hv></video>` : "";
    const media = ad.frames ? houseVid + `<div class="bz-sc absolute inset-0"><div class="absolute inset-0 grid place-items-center" id="bz-sc-stage"></div><div class="absolute left-0 right-0 bottom-9 text-center px-6"><div id="bz-sc-cap" class="text-white font-extrabold text-lg md:text-xl drop-shadow"></div></div>
        <div class="absolute top-3 left-4 flex items-center gap-2"><span class="flex gap-[3px]" aria-hidden="true">${[0, 1, 2, 3].map(() => '<i class="block w-[3px] h-4 rounded-full bg-white"></i>').join("")}</span><b class="text-white text-sm">Deckly</b></div></div>`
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

  // ---------- light / dark ----------
  function themeOf(pref) { return pref === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : pref === "dark" ? "dark" : "light"; }
  function getThemePref() { try { return localStorage.getItem("tl_theme") || "light"; } catch { return "light"; } }
  function setTheme(pref) {
    try { localStorage.setItem("tl_theme", pref); } catch {}
    const t = themeOf(pref); document.documentElement.dataset.theme = t;
    document.querySelectorAll("#tl-theme i").forEach((i) => (i.className = "fa-solid " + (t === "dark" ? "fa-sun" : "fa-moon")));
    document.querySelectorAll(".fx-mode [data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === t));
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === "dark" ? "#0F0F12" : "#F7F7F5";
    document.dispatchEvent(new CustomEvent("tl-theme", { detail: t }));
  }
  // In dark mode, text sitting on lime / bright fills must stay dark to be readable
  let brightT = null;
  function markBright() {
    const dark = document.documentElement.dataset.theme === "dark";
    document.querySelectorAll(".tl-on-bright").forEach((e) => { if (!dark) e.classList.remove("tl-on-bright"); });
    if (!dark) return;
    const els = document.querySelectorAll("#bz-main *, .tl-content *, .bz-modal *, .bz-menu *");
    for (let i = 0; i < els.length && i < 6000; i++) {
      const el = els[i], m = getComputedStyle(el).backgroundColor.match(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/);
      if (!m || (m[4] !== undefined && +m[4] < 0.75)) continue;
      const L = (+m[1] * 0.3 + +m[2] * 0.59 + +m[3] * 0.11);
      el.classList.toggle("tl-on-bright", L > 175);
    }
  }
  const brightSoon = () => { clearTimeout(brightT); brightT = setTimeout(markBright, 250); };
  document.addEventListener("tl-theme", brightSoon);
  document.addEventListener("DOMContentLoaded", () => { brightSoon(); new MutationObserver(() => { if (document.documentElement.dataset.theme === "dark") brightSoon(); }).observe(document.body, { childList: true, subtree: true }); });
  document.addEventListener("click", (e) => { const fm = e.target.closest(".fx-mode [data-mode]"); if (fm) return setTheme(fm.dataset.mode); if (e.target.closest("#tl-theme")) setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); });
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (getThemePref() === "auto") setTheme("auto"); }); } catch {}
  window.BZ = { deviceName, setBigText, setSun, setLang, friendly, hiddenSet, setTheme, getThemePref, lockNow, track, showAd, logo, countTo, loadSlat, CFG, ROOT, Token, api, money, moneyShort, date, dateInput, fromDateInput, esc, param, pct, toast, modal, confirm: confirmBox, busy, formData, download, empty, boot, refreshMe, setCredits, me: null };
})();
