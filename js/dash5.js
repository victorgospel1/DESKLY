/* Deckly dashboard, laid out like the "Financial Overview" reference:
   Total balance, Income, Total expenses, Net profit, Monthly report, Earning overview, Goals.
   Seven cards only. They float like cartoon cards and join the drag-and-drop board (js/fun.js). */
(() => {
  "use strict";
  const dash = document.getElementById("fxDash"); if (!dash) return;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // ₦128,430.50 with the kobo in grey, like the reference
  const big = (n) => { n = Number(n) || 0; const neg = n < 0, a = Math.abs(n), w = Math.floor(a), k = Math.round((a - w) * 100);
    return `${neg ? "−" : ""}₦${w.toLocaleString("en-NG")}<span class="sd-dec">.${String(k).padStart(2, "0")}</span>`; };
  // numbers count up to their value once, then just change
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const setN = (el, n) => { if (!el) return; el.classList.remove("sd-load"); const to = Number(n) || 0, from = Number(el.dataset.v || 0); el.dataset.v = to;
    if (RM || el.dataset.done) { el.innerHTML = big(to); el.dataset.done = 1; return; } el.dataset.done = 1; const t0 = performance.now(), dur = 900;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.innerHTML = big(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); else el.innerHTML = big(to); }; requestAnimationFrame(step); };
  const naira = (n) => "₦" + Math.round(n || 0).toLocaleString("en-NG");
  const short = (n) => { n = Math.round(n || 0); const a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "m" : a >= 1e3 ? Math.round(n / 1e3) + "k" : String(n); };
  const api = () => window.BZ && BZ.api;
  const day0 = (d) => { d = new Date(d); d.setHours(0, 0, 0, 0); return d; };
  const PERIODS = {
    week: ["This Week", "last week", () => { const d = day0(Date.now()); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }],
    month: ["This Month", "last month", () => { const d = day0(Date.now()); d.setDate(1); return d.getTime(); }],
    year: ["This Year", "last year", () => { const d = day0(Date.now()); d.setMonth(0, 1); return d.getTime(); }],
  };
  let period = "month", yearOff = 0;
  try { period = localStorage.getItem("tl_sd_period") || "month"; } catch { /* storage off */ }
  if (!PERIODS[period]) period = "month";

  /* little line doodles that make the cards feel hand-made */
  const D = {
    spark: `<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M30 8l5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/><path d="M50 44l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>`,
    coins: `<svg viewBox="0 0 70 60" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><ellipse cx="30" cy="46" rx="20" ry="6"/><path d="M10 46v-8c0 3 9 6 20 6s20-3 20-6v8"/><ellipse cx="30" cy="30" rx="20" ry="6"/><path d="M10 30v8M50 30v8"/><path d="M56 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>`,
    arrow: `<svg viewBox="0 0 70 50" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 40c14-2 22-10 30-20s18-14 28-14"/><path d="M54 4l10 2-4 10"/><circle cx="10" cy="14" r="3"/></svg>`,
    receipt: `<svg viewBox="0 0 50 60" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h34v52l-6-4-5 4-6-4-6 4-5-4-6 4z"/><path d="M16 18h18M16 27h18M16 36h10"/></svg>`,
  };
  const ic = {
    wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7a2 2 0 0 1 2-2h11v4"/><path d="M4 7v10a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H6a2 2 0 0 1-2-2z"/><circle cx="16" cy="14" r="1.2" fill="currentColor"/></svg>`,
    inc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/></svg>`,
    exp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16l-1.4 10.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>`,
    net: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h16"/><path d="M8 15l4-4 3 3 5-6"/></svg>`,
    goal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    minus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>`,
    inv: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/></svg>`,
    chev: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    dots: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>`,
    up: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>`,
    down: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7l10 10M17 9v8H9"/></svg>`,
    arrowR: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  };
  const card = (cls, id, html, doodle) => `<article class="sd-card ${cls}" id="${id}">${doodle ? `<span class="sd-doo" aria-hidden="true">${D[doodle]}</span>` : ""}${html}</article>`;

  /* header: title, period, tabs */
  const head = document.createElement("section"); head.id = "sdHead"; head.className = "sd-head";
  head.innerHTML = `<div class="sd-title"><div><h1>Financial Overview</h1><p>Real-time view of your sales, spending and profit, so you can make better decisions.</p></div>
      <label class="sd-pill sd-sel"><span class="sr-only">Period</span><select id="sdPeriod">${Object.entries(PERIODS).map(([k, p]) => `<option value="${k}" ${k === period ? "selected" : ""}>${p[0]}</option>`).join("")}</select>${ic.chev}</label></div>
    <div class="sd-tabsrow"><nav class="sd-tabs" aria-label="Money views"><a class="on" href="dashboard.html" aria-current="page">Overview</a><a href="ledger.html">Transactions</a><a href="products.html">Products</a><a href="report.html">Reports</a></nav>
      <div class="sd-right"><button type="button" class="sd-reset" id="sdReset" title="Put the cards back in their places"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Reset layout</button><span class="sd-live"><i></i>Live Update</span></div></div>`;

  const wrap = document.createElement("div"); wrap.className = "sd-cards";
  wrap.innerHTML =
    card("sd-bal", "sdBal", `<div class="sd-h"><span class="sd-ic">${ic.wallet}</span><b>Total Balance</b><span class="sd-cur"><span class="sd-flag" aria-hidden="true"><i></i><i></i><i></i></span>NGN</span></div>
      <div class="sd-amt"><div class="sd-big sd-money sd-load" id="sdBalV">₦0<span class="sd-dec">.00</span></div><button type="button" class="sd-eye" id="sdEye" aria-pressed="false" title="Hide amounts"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div><div class="sd-chg" id="sdBalC"></div>
      <div class="sd-acts"><button type="button" class="sd-btn dark" data-sd="sale" title="Record a sale (S)">${ic.plus}Record Sale</button><button type="button" class="sd-btn" data-sd="expense" title="Add an expense (E)">${ic.minus}Add Expense</button><a class="sd-btn" href="m.html?k=invoices&new=1" data-sd="invoice" title="Create and send an invoice">${ic.inv}Send Invoice</a></div>`, "coins")
    + card("sd-sm", "sdInc", `<div class="sd-h"><span class="sd-ic">${ic.inc}</span><b>Income</b></div><div class="sd-mid sd-money sd-load" id="sdIncV">₦0<span class="sd-dec">.00</span></div><div class="sd-chg sm" id="sdIncC"></div>`, "arrow")
    + card("sd-sm", "sdExp", `<div class="sd-h"><span class="sd-ic">${ic.exp}</span><b>Total Expenses</b></div><div class="sd-mid sd-money sd-load" id="sdExpV">₦0<span class="sd-dec">.00</span></div><div class="sd-chg sm" id="sdExpC"></div>`, "receipt")
    + card("sd-sm sd-net", "sdNet", `<div class="sd-h"><span class="sd-ic">${ic.net}</span><b>Net Profit</b></div><div class="sd-mid sd-money sd-load" id="sdNetV">₦0<span class="sd-dec">.00</span></div>
      <div class="sd-segw"><span class="sd-segtag" id="sdSegTag" hidden></span><div class="sd-seg" id="sdSeg" aria-hidden="true"></div></div><div class="sd-leg"><span><i class="k"></i>Kept</span><span><i class="s"></i>Spent</span><span><i class="o"></i>Owed</span></div>`)
    + `<a class="sd-card sd-rep sd-photo" id="sdRep" href="report.html"><img class="sd-ph-img" id="sdRepImg" alt="" loading="lazy" onerror="this.closest('.sd-photo').classList.add('noimg')"><span role="button" tabindex="0" class="sd-ph-edit" id="sdRepPick" title="Change this photo" aria-label="Change this photo"><i class="fa-solid fa-camera"></i><em>Change photo</em></span>
      <div class="sd-rep-b"><span class="sd-ph-tag">This month</span><div class="sd-rep-n"><div><small>Money in</small><span class="sd-money" id="sdRepIn">₦0</span></div><div><small>Kept</small><span class="sd-money" id="sdRepK">₦0</span></div></div><b>See monthly report</b></div><span class="sd-go">${ic.arrowR}</span></a>`
    + card("sd-earn", "sdEarn", `<div class="sd-eh"><div><small>Earning Overview</small><div class="sd-mid sd-money sd-load" id="sdEarnV">₦0<span class="sd-dec">.00</span></div><div class="sd-chg sm" id="sdEarnC"></div></div>
        <label class="sd-pill sd-sel sm"><span class="sr-only">Year</span><select id="sdYear"><option value="0">This Year</option><option value="1">Last Year</option></select>${ic.chev}</label></div>
      <div class="sd-plot"><div class="sd-y" id="sdY"></div><div class="sd-area"><div class="sd-grid" id="sdG"></div><div class="sd-bars" id="sdBars"></div></div></div>`, "spark")
    + card("sd-goals", "sdGoals", `<div class="sd-h"><span class="sd-ic dk">${ic.goal}</span><b>My Goals</b><span class="sd-gall-p" id="sdGoalAll" hidden></span><button type="button" class="sd-add" id="sdAddGoal">${ic.plus}Add Goal</button></div><div id="sdGoalList" class="sd-glist"><div class="sd-empty">Loading…</div></div>`);
  /* image shortcut cards */
  const PXI = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`;
  const PICS = [["receipts.html?snap=1", 30689327, "fa-camera", "Snap a supplier receipt", "Tally AI reads it for you", "pcRec"],
    ["products.html?low=1", 3213283, "fa-box-open", "See what's running low", "Restock before you run out", "pcLow"],
    ["ledger.html", 30020992, "fa-hand-holding-dollar", "Remind who owes you", "One tap on WhatsApp", "pcOwe"],
    ["staff.html", 5894255, "fa-user-plus", "Add a shop assistant", "They sell, you see everything", "pcStaff"]];
  wrap.insertAdjacentHTML("beforeend", `<article class="sd-card sd-pics" id="sdPics"><div class="sd-h"><span class="sd-ic"><i class="fa-solid fa-bolt"></i></span><b>Quick actions</b></div><div class="sd-pgrid">${PICS.map(([h, id, i, t, sub, k]) =>
    `<a class="sd-pc" href="${h}"><img src="${PXI(id)}" alt="" loading="lazy" onload="this.parentNode.classList.add('ok')" onerror="this.remove()"><span class="sd-pc-i"><i class="fa-solid ${i}"></i></span><span class="sd-pc-b" id="${k}" hidden></span><span class="sd-pc-t"><b>${t}</b><small>${sub}</small></span></a>`).join("")}</div></article>`);
  dash.prepend(wrap); dash.prepend(head);
  const on = () => { const sh = document.querySelector(".tl-app"); if (sh) sh.classList.add("sd-on"); document.body.classList.add("sd-on"); };
  on(); setTimeout(on, 400);

  /* the photo card: the business's own dashboard picture, or a shop photo */
  const DEF_PH = "https://images.pexels.com/photos/30688912/pexels-photo-30688912.jpeg?auto=compress&cs=tinysrgb&w=800";
  const setPhoto = () => { const img = document.getElementById("sdRepImg"); if (!img) return; const card = img.closest(".sd-photo");
    const me = (window.BZ && BZ.me) || {}; const c = me.heroChoice || "pattern"; let src = DEF_PH;
    try { const h = window.Slat && Slat.heroMedia ? Slat.heroMedia(me) : ""; const m = /src="([^"]+)"/.exec(h || ""); if (m && c !== "pattern") src = m[1].replace(/&amp;/g, "&"); } catch {}
    card.classList.toggle("noimg", c === "none"); card.classList.remove("loaded");
    if (c === "none") { img.removeAttribute("src"); return; }
    img.onload = () => card.classList.add("loaded"); img.src = src; };
  setTimeout(setPhoto, 50);
  (async () => { const A = window.BZ && BZ.api; if (!A) return; const b = (id, txt) => { const e = document.getElementById(id); if (e && txt) { e.textContent = txt; e.hidden = false; } };
    try { const P = await A.q("products:list", {}); const low = P.filter((p) => typeof p.stock === "number" && p.stock <= (typeof p.lowAt === "number" ? p.lowAt : 0)).length; if (low) b("pcLow", low + " low"); } catch {}
    try { const m0 = new Date(); m0.setHours(0, 0, 0, 0); m0.setDate(1); const S = await A.q("ledger:summary", { from: m0.getTime(), to: Date.now() }); const n = (S.owedToYou || []).length; if (n) b("pcOwe", n + (n === 1 ? " person" : " people")); } catch {} })();

  document.addEventListener("click", (e) => { const b = e.target.closest("#sdRepPick"); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (window.Slat && Slat.heroPicker) Slat.heroPicker(BZ.me, () => setPhoto()); }, true);
  document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target && e.target.id === "sdRepPick") { e.preventDefault(); e.target.click(); } }, true);
  /* actions */
  const reload = () => { if (typeof window.BZ_RELOAD === "function") window.BZ_RELOAD(); else go(); };
  // the cards get moved into the drag-and-drop board, so listen on the whole page, not just the original wrapper
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sd]"); if (!b) return;
    e.preventDefault();
    const t = b.dataset.sd;
    if (t === "invoice") { if (window.Mods && Mods.form) Mods.form("invoices", {}, reload); else location.href = "m.html?k=invoices&new=1"; return; }
    if (window.Slat && Slat.entryForm) Slat.entryForm({ type: t, onSaved: reload });
  });
  $("#sdReset").addEventListener("click", () => { const r = document.getElementById("tbReset"); if (r) r.click(); });
  $("#sdPeriod").addEventListener("change", (e) => { period = e.target.value; try { localStorage.setItem("tl_sd_period", period); } catch {} loadTop(); });
  $("#sdYear").addEventListener("change", (e) => { yearOff = +e.target.value; loadEarn(); });
  // S records a sale, E adds an expense (when you are not typing somewhere)
  let lastG = 0;
  addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (e.key.toLowerCase() === "g") { lastG = Date.now(); return; } if (Date.now() - lastG < 1200) return; const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; if (document.querySelector(".bz-modal, [role=dialog]")) return;
    const k = e.key.toLowerCase(); if ((k === "s" || k === "e") && window.Slat && Slat.entryForm) { e.preventDefault(); Slat.entryForm({ type: k === "s" ? "sale" : "expense", onSaved: reload }); } });
  // hide or show amounts (for when someone is looking over your shoulder)
  const setHide = (h) => { document.body.classList.toggle("sd-hide", h); const e = $("#sdEye"); e.setAttribute("aria-pressed", String(h)); e.title = h ? "Show amounts" : "Hide amounts"; try { localStorage.setItem("tl_sd_hide", h ? "1" : "0"); } catch {} };
  let hid = false; try { hid = localStorage.getItem("tl_sd_hide") === "1"; } catch {} setHide(hid);
  $("#sdEye").addEventListener("click", () => setHide(!document.body.classList.contains("sd-hide")));
  $("#sdAddGoal").addEventListener("click", () => { if (window.Mods && Mods.form) Mods.form("goals", {}, () => loadGoals()); else location.href = "m.html?k=goals"; });

  const chip = (cur, prev, label, goodUp = true) => {
    if (!prev && !cur) return `<span class="sd-c na">–</span><span class="sd-vs">${label}</span>`;
    if (!prev) return `<span class="sd-c">${ic.up}New</span><span class="sd-vs">${label}</span>`;
    const p = ((cur - prev) / Math.abs(prev)) * 100, up = p >= 0;
    return `<span class="sd-c ${up === goodUp ? "" : "dn"}">${up ? ic.up : ic.down}${up ? "+" : "−"}${Math.abs(p).toFixed(1)}%</span><span class="sd-vs">${label}</span>`;
  };

  /* data */
  async function loadTop() {
    const A = api(); if (!A) return;
    const P = PERIODS[period], from = P[2]();
    let S; try { S = await A.q("ledger:summary", { from, to: Date.now() }); } catch { return; }
    const T = S.totals || {}, V = S.previous || {}, vs = "vs " + P[1];
    // Total balance = money actually in hand: what customers paid minus what you spent
    const owedNow = Math.max(0, (T.sales || 0) - (T.received || 0));
    setN($("#sdBalV"), (T.received || 0) - (T.expenses || 0));
    $("#sdBalC").innerHTML = chip(T.profit, V.profit, vs);
    $("#sdBal").title = owedNow ? `${naira(owedNow)} more is still owed to you` : "";
    setN($("#sdIncV"), T.sales); $("#sdIncC").innerHTML = chip(T.sales, V.sales, vs);
    setN($("#sdExpV"), T.expenses); $("#sdExpC").innerHTML = chip(T.expenses, V.expenses, vs, false);
    setN($("#sdNetV"), T.profit);
    // the split bar: what you kept, what you spent, what is still owed, out of everything that came in
    const owed = Math.max(0, (T.sales || 0) - (T.received || 0)), kept = Math.max(0, (T.received || 0) - (T.expenses || 0)), spent = T.expenses || 0, all = kept + spent + owed;
    const seg = $("#sdSeg"); const cells = 44, tag = $("#sdSegTag");
    if (!all) seg.innerHTML = Array.from({ length: cells }, () => `<i></i>`).join("");
    else { const nk = Math.round((kept / all) * cells), ns = Math.round((spent / all) * cells), no = Math.max(0, cells - nk - ns);
      seg.innerHTML = Array.from({ length: cells }, (_, i) => `<i class="${i < nk ? "k" : i < nk + ns ? "s" : no ? "o" : ""}" style="animation-delay:${i * 18}ms"></i>`).join(""); }
    seg.title = `Kept ${naira(kept)} · Spent ${naira(spent)} · Owed ${naira(owed)}`;
    if (all && kept) { const pk = Math.round((kept / all) * 100); tag.hidden = false; tag.textContent = pk + "%"; tag.style.left = Math.min(88, Math.max(6, (kept / all) * 100 / 2)) + "%"; } else tag.hidden = true;
    // monthly report card always shows this month
    if (period === "month") { $("#sdRepIn").textContent = naira(T.sales); $("#sdRepK").textContent = naira(T.profit); }
    else { const m0 = PERIODS.month[2](); try { const M = await A.q("ledger:summary", { from: m0, to: Date.now() }); $("#sdRepIn").textContent = naira(M.totals.sales); $("#sdRepK").textContent = naira(M.totals.profit); } catch {} }
  }
  const niceStep = (x) => { if (x <= 0) return 25000; const p = Math.pow(10, Math.floor(Math.log10(x))), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
  async function loadEarn() {
    const A = api(); if (!A) return;
    const y = new Date().getFullYear() - yearOff, from = new Date(y, 0, 1).getTime(), to = yearOff ? new Date(y + 1, 0, 1).getTime() - 1 : Date.now();
    let S; try { S = await A.q("ledger:summary", { from, to }); } catch { return; }
    const months = Array.from({ length: 12 }, (_, i) => ({ l: new Date(y, i, 1).toLocaleDateString("en-US", { month: "short" }), v: 0 }));
    (S.series || []).forEach((b) => { const m = /^(\d{4})-(\d{2})/.exec(b.label); if (m && +m[1] === y) months[+m[2] - 1].v += b.sales; });
    const T = S.totals || {}, V = S.previous || {};
    setN($("#sdEarnV"), T.sales); $("#sdEarnC").innerHTML = chip(T.sales, V.sales, "vs last year");
    const mx = Math.max(...months.map((m) => m.v)), step = niceStep(mx / 5), top = step * 5 || 125000;
    const hot = yearOff ? months.reduce((b, m, i) => (m.v > months[b].v ? i : b), 0) : new Date().getMonth();
    $("#sdY").innerHTML = Array.from({ length: 6 }, (_, i) => `<span>${short(top - step * i)}</span>`).join("");
    $("#sdG").innerHTML = Array.from({ length: 6 }, () => `<i></i>`).join("");
    $("#sdBars").innerHTML = months.map((m, i) => `<div class="sd-bar ${i === hot ? "hot" : ""} ${!yearOff && i > new Date().getMonth() ? "fut" : ""}" tabindex="0" aria-label="${m.l}: ${naira(m.v)}">
      <div class="b" style="height:${Math.max(m.v ? 4 : 2, (m.v / top) * 100)}%;animation-delay:${i * 40}ms">${i === hot && m.v ? `<span class="sd-tip">₦${short(m.v)}</span>` : ""}<span class="sd-tt">${naira(m.v)}</span></div><span class="d">${m.l}</span></div>`).join("");
  }
  // goals: an overall ring, then each goal with its own ring, a pace marker and an on-track badge
  const ring = (p, size, stroke, cls = "") => { const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    return `<svg class="sd-ring ${cls}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}" class="tr"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}" stroke-linecap="round" class="fg" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - Math.min(1, p / 100))).toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="--c:${c.toFixed(2)}"/></svg>`; };
  const fmtG = (n, money) => money ? "₦" + short(n) : Math.round(n).toLocaleString("en-NG");
  async function loadGoals() {
    const A = api(); if (!A) return;
    let R = {}; try { R = await A.q("records:overview", { modules: ["goals"] }); } catch { R = {}; }
    const all = (R.goals || []).filter((g) => g.data && Number(g.data.target)), box = $("#sdGoalList"), now = Date.now();
    if (!all.length) { box.innerHTML = `<div class="sd-gnone"><svg class="sd-hill" viewBox="0 0 160 90" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 84c20-30 44-46 74-46s54 16 74 46"/><path d="M80 38V8"/><path d="M80 8h26l-7 8 7 8H80" fill="#E4572E" stroke="#121212"/><path d="M30 70l4-6 4 6M118 66l4-6 4 6" opacity=".5"/></svg>
      <b>Set your first goal</b><span>Sales this quarter, new customers, money for a new machine. Deckly tracks the progress for you.</span><button type="button" class="sd-gcta" id="sdGoalCta">${ic.plus}Create a goal</button></div>`;
      $("#sdGoalCta").onclick = () => $("#sdAddGoal").click(); return; }
    const G = all.map((g) => { const cur = Number(g.data.current) || 0, tgt = Number(g.data.target) || 1, p = Math.min(100, Math.round((cur / tgt) * 100));
      const money = g.data.unit === "₦" || (!g.data.unit && /₦|naira|sales|save|saving|money|revenue|profit/i.test(g.title));
      const start = g._creationTime || g.createdAt || now, end = g.date || 0, exp = end > start ? Math.max(0, Math.min(1, (now - start) / (end - start))) : null;
      const days = end ? Math.ceil((end - now) / 864e5) : null;
      const st = p >= 100 ? "done" : exp === null ? "go" : days !== null && days < 0 ? "late" : p / 100 + 0.08 >= exp ? "ok" : "behind";
      return { g, cur, tgt, p, money, exp, days, st }; }).sort((a, b) => (a.st === "done") - (b.st === "done") || (a.days ?? 1e9) - (b.days ?? 1e9));
    const avg = Math.round(G.reduce((t, x) => t + x.p, 0) / G.length), nOk = G.filter((x) => x.st === "ok" || x.st === "go").length, nBe = G.filter((x) => x.st === "behind" || x.st === "late").length, nDone = G.filter((x) => x.st === "done").length;
    const LBL = { done: "Done", ok: "On track", go: "In progress", behind: "Behind", late: "Past date" };
    const GI = ["fa-sack-dollar", "fa-users", "fa-store", "fa-piggy-bank", "fa-rocket"];
    const sum = `<div class="sd-gsum">${ring(avg, 64, 7, "big")}<span class="sd-gsum-p">${avg}<small>%</small></span>
      <div class="sd-gsum-t"><b>${G.length} goal${G.length === 1 ? "" : "s"} · ${avg}% of the way</b><span>${[nOk && `${nOk} on track`, nBe && `${nBe} behind`, nDone && `${nDone} done`].filter(Boolean).join(" · ") || "Keep going"}</span></div>
      <svg class="sd-troph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 8h18v10a9 9 0 0 1-18 0z"/><path d="M15 12H8c0 6 3 9 7 9M33 12h7c0 6-3 9-7 9M24 27v7M17 40h14M19 34h10v6H19z"/><path d="M40 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg></div>`;
    const rows = G.slice(0, 3).map((x, i) => `<button type="button" class="sd-goal st-${x.st}" data-g="${esc(x.g._id)}" style="animation-delay:${i * 80}ms">
        <span class="sd-gico2">${ring(x.p, 46, 4)}<i class="fa-solid ${x.st === "done" ? "fa-trophy" : GI[i % GI.length]}"></i></span>
        <span class="sd-gmain"><span class="sd-gtop"><b>${esc(x.g.title)}</b><span class="sd-gst">${LBL[x.st]}</span></span>
          <span class="sd-gtrack"><i class="fill" style="width:${x.p}%"></i>${x.exp !== null && x.exp > .03 && x.st !== "done" ? `<i class="pace" style="left:${(x.exp * 100).toFixed(1)}%" title="Where you should be by today"></i>` : ""}</span>
          <span class="sd-gmeta"><span class="sd-money"><b>${fmtG(x.cur, x.money)}</b> of ${fmtG(x.tgt, x.money)}</span><span>${x.st === "done" ? "Goal reached" : x.days === null ? "No date set" : x.days < 0 ? `${-x.days} day${x.days === -1 ? "" : "s"} past` : x.days === 0 ? "Due today" : `${x.days} day${x.days === 1 ? "" : "s"} left`}</span></span></span>
        <span class="sd-gpct">${x.p}%</span></button>`).join("");
    const ga = $("#sdGoalAll"); ga.hidden = false; ga.innerHTML = `${ring(avg, 20, 3)}${avg}% overall`; ga.title = [nOk && `${nOk} on track`, nBe && `${nBe} behind`, nDone && `${nDone} done`].filter(Boolean).join(" · ");
    box.innerHTML = `<div class="sd-grows">${rows}</div>` + (G.length > 3 ? `<a class="sd-gall" href="m.html?k=goals">View all ${G.length} goals ${ic.arrowR}</a>` : `<a class="sd-gall" href="m.html?k=goals">Manage goals ${ic.arrowR}</a>`);
    box.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => { const g = all.find((x) => x._id === b.dataset.g); if (window.Mods && Mods.view) Mods.view("goals", g, () => loadGoals()); else location.href = "m.html?k=goals"; }));
  }

  const go = () => { loadTop(); loadEarn(); loadGoals(); };
  let tries = 0; const wait = setInterval(() => { const main = document.getElementById("bz-main");
    if (api() && main && !main.hidden) { clearInterval(wait); go();
      const r = window.BZ_RELOAD; if (typeof r === "function" && !r.__sd) { const w = (...a) => { const o = r(...a); go(); return o; }; w.__sd = 1; window.BZ_RELOAD = w; }
      setInterval(() => { if (!document.hidden) loadTop(); }, 60000); // live update
    } else if (++tries > 100) clearInterval(wait); }, 120);
  window.TLDash5 = { reload: go };
})();
