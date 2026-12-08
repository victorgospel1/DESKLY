/* Deckly dashboard, laid out exactly like the reference ("Sales Overview").
   Builds: title + date-range pill, four stat cards, Revenue analytics, Total Income (profit and loss),
   Recent orders. The cards join the drag-and-drop board (js/fun.js). */
(() => {
  "use strict";
  const dash = document.getElementById("fxDash"); if (!dash) return;
  const $ = (s, r = document) => r.querySelector(s);
  const DAY = 864e5;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const naira = (n) => "₦" + Math.round(n || 0).toLocaleString("en-NG");
  const short = (n) => { n = Math.round(n || 0); const a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "m" : a >= 1e3 ? Math.round(n / 1e3) + "k" : String(n); };
  const fmtD = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const fmtR = (t) => new Date(t).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const api = () => window.BZ && BZ.api;
  const I = (k, n) => (window.TLIcon ? TLIcon(k, n) : "");

  /* ---------- periods ---------- */
  const startOfDay = (d) => { d = new Date(d); d.setHours(0, 0, 0, 0); return d; };
  const PERIODS = {
    week: { label: "This week", last: "Last week", range() { const d = startOfDay(Date.now()); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return [d.getTime(), Date.now()]; } },
    month: { label: "This month", last: "Last month", range() { const d = startOfDay(Date.now()); d.setDate(1); return [d.getTime(), Date.now()]; } },
    lastmonth: { label: "Last month", last: "Month before", range() { const a = startOfDay(Date.now()); a.setDate(1); a.setMonth(a.getMonth() - 1); const b = new Date(a); b.setMonth(b.getMonth() + 1); return [a.getTime(), b.getTime() - 1]; } },
    year: { label: "This year", last: "Last year", range() { const d = startOfDay(Date.now()); d.setMonth(0, 1); return [d.getTime(), Date.now()]; } },
  };
  let period = "month", revMode = "week", sortBy = "new", query = "";
  try { period = localStorage.getItem("tl_d3_period") || "month"; } catch { /* storage off */ }
  if (!PERIODS[period]) period = "month";

  /* ---------- markup ---------- */
  const head = document.createElement("section"); head.id = "d3"; head.setAttribute("aria-label", "Sales overview");
  head.innerHTML = `<div class="d3-head"><h1>Sales Overview</h1><div class="d3-tools">
      <div class="d3-sel"><button type="button" class="d3-pill" id="d3Range" aria-haspopup="true" aria-expanded="false">${I("calendar", 24)}<span id="d3RangeT"></span><i class="fa-solid fa-chevron-down"></i></button>
        <div class="d3-menu" id="d3RangeM" role="menu">${Object.entries(PERIODS).map(([k, p]) => `<button type="button" role="menuitem" data-p="${k}">${p.label}</button>`).join("")}<div class="d3-sep"></div><button type="button" role="menuitem" data-act="custom">Customise cards</button><button type="button" role="menuitem" data-act="reset">Reset card layout</button></div></div>
    </div></div>`;
  const stats = document.createElement("div"); stats.className = "d3-stats";
  const STAT = [["sales", "Total Sales", "cart"], ["cust", "New Customers", "users"], ["out", "Money Out", "box"], ["profit", "Total Profit", "naira"]];
  stats.innerHTML = STAT.map(([k, l, ic]) => `<div class="d3-card d3-stat" data-k="${k}"><div class="top"><span class="lbl">${l}</span><span class="ic">${I(ic, 26)}</span></div>
    <div class="mid"><span class="val">…</span><span class="d3-chip na">…</span></div><div class="foot"><span class="lst">Last month</span>: <b>…</b></div></div>`).join("");
  const rev = document.createElement("section"); rev.className = "d3-card d3-rev";
  rev.innerHTML = `<div class="hd"><h3>Revenue analytics</h3><div class="d3-sel"><button type="button" id="d3Rev" aria-haspopup="true" aria-expanded="false"><span id="d3RevT">This week</span><i class="fa-solid fa-chevron-down"></i></button>
    <div class="d3-menu" id="d3RevM" role="menu"><button type="button" data-r="week">This week</button><button type="button" data-r="lastweek">Last week</button><button type="button" data-r="weeks">Last 8 weeks</button></div></div></div>
    <div class="d3-plot"><div class="d3-y" id="d3RevY"></div><div class="d3-area"><div class="d3-grid" id="d3RevG"></div><div class="d3-bars" id="d3RevB"></div><span class="d3-tip" id="d3Tip" hidden></span><span class="d3-dot" id="d3Dot" hidden></span></div></div>`;
  const inc = document.createElement("section"); inc.className = "d3-card d3-inc";
  inc.innerHTML = `<h3>Total Income</h3><p class="sub">View your income in a certain period of time</p>
    <div class="d3-pl"><div class="hd"><span>Profit and Loss</span><span class="d3-leg"><span><i style="background:#E4572E"></i>Profit</span><span><i style="background:var(--d3ink)"></i>Loss</span></span></div>
    <div class="d3-plot sm"><div class="d3-y" id="d3IncY"></div><div class="d3-area"><div class="d3-grid" id="d3IncG"></div><div class="d3-bars" id="d3IncB"></div></div></div></div>`;
  const ord = document.createElement("section"); ord.className = "d3-card d3-orders";
  ord.innerHTML = `<div class="hd"><h3>Recent orders</h3><div class="tools"><label class="d3-search">${I("search", 20)}<span class="sr-only">Search orders</span><input id="d3Q" placeholder="Search"></label>
    <div class="d3-sel"><button type="button" class="d3-pill" id="d3Sort" style="height:52px;font-size:16px" aria-haspopup="true" aria-expanded="false">${I("sort", 20)}Sort by<i class="fa-solid fa-chevron-down"></i></button>
    <div class="d3-menu" id="d3SortM" role="menu"><button type="button" data-s="new" class="on">Newest first</button><button type="button" data-s="old">Oldest first</button><button type="button" data-s="hi">Highest total</button><button type="button" data-s="lo">Lowest total</button></div></div></div></div>
    <div class="d3-tblwrap"><table class="d3-tbl"><thead><tr><th><input type="checkbox" id="d3All" aria-label="Select all"></th><th>Order Id</th><th>Date</th><th>Customer</th><th>Item</th><th>Status</th><th>Items</th><th>Total</th></tr></thead><tbody id="d3Rows"><tr><td colspan="8" class="d3-empty">Loading…</td></tr></tbody></table></div>`;

  dash.prepend(ord); dash.prepend(inc); dash.prepend(rev); dash.prepend(stats); dash.prepend(head);
  const shell = () => document.querySelector(".tl-app"); const markOn = () => { const s = shell(); if (s) s.classList.add("d3-on"); };
  markOn(); setTimeout(markOn, 300); setTimeout(markOn, 1200);

  /* ---------- menus ---------- */
  function menu(btn, box, onPick) {
    btn.addEventListener("click", (e) => { e.stopPropagation(); document.querySelectorAll(".d3-menu.on").forEach((m) => m !== box && m.classList.remove("on")); const on = box.classList.toggle("on"); btn.setAttribute("aria-expanded", on); });
    box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; box.classList.remove("on"); btn.setAttribute("aria-expanded", "false"); onPick(b); });
  }
  document.addEventListener("click", () => document.querySelectorAll(".d3-menu.on").forEach((m) => m.classList.remove("on")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".d3-menu.on").forEach((m) => m.classList.remove("on")); });
  menu($("#d3Range"), $("#d3RangeM"), (b) => { if (b.dataset.act === "custom") { const c = document.getElementById("customize2") || document.getElementById("customize"); if (c) c.click(); return; }
    if (b.dataset.act === "reset") { const r = document.getElementById("tbReset"); if (r) r.click(); return; } period = b.dataset.p; try { localStorage.setItem("tl_d3_period", period); } catch {} loadStats(); });
  menu($("#d3Rev"), $("#d3RevM"), (b) => { revMode = b.dataset.r; $("#d3RevT").textContent = b.textContent; drawRev(); });
  menu($("#d3Sort"), $("#d3SortM"), (b) => { sortBy = b.dataset.s; $("#d3SortM").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); drawRows(); });
  $("#d3Q").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); drawRows(); });
  $("#d3All").addEventListener("change", (e) => document.querySelectorAll("#d3Rows input[type=checkbox]").forEach((c) => (c.checked = e.target.checked)));
  // only the reference cards by default; everything else is one tap away
  const more = document.createElement("div"); more.className = "d3-morebar";
  let showMore = false; try { showMore = localStorage.getItem("tl_d3_more") === "1"; } catch {}
  const setMore = (on) => { showMore = on; const sh = shell(); if (sh) sh.classList.toggle("d3-more", on); more.innerHTML = `<button type="button">${on ? "Show fewer cards" : "Show more cards: who to chase, tasks, goals…"}</button>`; more.querySelector("button").onclick = () => { setMore(!showMore); try { localStorage.setItem("tl_d3_more", showMore ? "1" : "0"); } catch {} }; };
  dash.appendChild(more); setMore(showMore); setTimeout(() => setMore(showMore), 400);

  /* ---------- data ---------- */
  let ROWS = [], CUST = [];
  const chip = (cur, prev, goodUp = true) => {
    if (!prev && !cur) return `<span class="d3-chip na">–</span>`;
    if (!prev) return `<span class="d3-chip">new</span>`;
    const p = ((cur - prev) / Math.abs(prev)) * 100, up = p >= 0, good = up === goodUp;
    return `<span class="d3-chip ${good ? "" : "dn"}"><i class="fa-solid fa-arrow-${up ? "up" : "down"}"></i>${Math.abs(p).toFixed(1)}%</span>`;
  };
  function setStat(k, val, chipHtml, last, lastLabel) {
    const c = stats.querySelector(`[data-k="${k}"]`); if (!c) return;
    c.querySelector(".val").textContent = val; c.querySelector(".mid .d3-chip").outerHTML = chipHtml;
    c.querySelector(".lst").textContent = lastLabel; c.querySelector(".foot b").textContent = last;
  }
  async function loadStats() {
    const P = PERIODS[period], [from, to] = P.range();
    const sh = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    $("#d3RangeT").textContent = innerWidth < 640 ? `${sh(from)} - ${sh(to)}, ${new Date(to).getFullYear()}` : `${fmtR(from)} - ${fmtR(to)}`;
    $("#d3RangeM").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.p === period));
    const A = api(); if (!A) return;
    let S = null; try { S = await A.q("ledger:summary", { from, to }); } catch { return; }
    const T = S.totals || {}, Pv = S.previous || {};
    // badge on Money in the sidebar: how many people owe you
    const owe = (S.owedToYou || []).length, mb = document.querySelector('.tl-rail .tl-r[data-g="money"]');
    if (mb) { let bd = mb.querySelector(".t-badge"); if (owe) { if (!bd) { bd = document.createElement("span"); bd.className = "t-badge"; mb.appendChild(bd); } bd.textContent = owe > 99 ? "99+" : owe; bd.title = owe + " owe you"; } else if (bd) bd.remove(); }
    setStat("sales", naira(T.sales), chip(T.sales, Pv.sales), naira(Pv.sales), P.last);
    setStat("out", naira(T.expenses), chip(T.expenses, Pv.expenses, false), naira(Pv.expenses), P.last);
    setStat("profit", naira(T.profit), chip(T.profit, Pv.profit), naira(Pv.profit), P.last);
    try { CUST = await A.q("customers:list", {}); } catch { CUST = CUST || []; }
    const span = to - from, nowC = CUST.filter((c) => c._creationTime >= from && c._creationTime <= to).length, prevC = CUST.filter((c) => c._creationTime >= from - span && c._creationTime < from).length;
    setStat("cust", String(nowC), chip(nowC, prevC), String(prevC), P.last);
  }
  async function loadRows() {
    const A = api(); if (!A) return;
    const from = (() => { const d = startOfDay(Date.now()); d.setDate(1); d.setMonth(d.getMonth() - 7); return d.getTime(); })();
    try { const r = await A.q("ledger:list", { from, to: Date.now() + DAY }); ROWS = (r && r.rows) || []; } catch { ROWS = ROWS || []; }
    drawRev(); drawInc(); drawRows();
  }

  /* ---------- charts ---------- */
  // round axis: top = steps × a tidy step (1, 2, 2.5, 5 or 10 × a power of ten)
  const niceStep = (x) => { if (x <= 0) return 1000; const p = Math.pow(10, Math.floor(Math.log10(x))), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
  const nice = (mx, steps = 5) => niceStep(mx / steps) * steps;
  function axis(yEl, gEl, top, steps = 6) {
    yEl.innerHTML = ""; gEl.innerHTML = "";
    for (let i = 0; i <= steps; i++) { const v = top - (top / steps) * i, y = (i / steps) * 100;
      yEl.insertAdjacentHTML("beforeend", `<span style="top:calc(${y}% * (1 - 32 / var(--h, 360)))">${short(v)}</span>`);
      gEl.insertAdjacentHTML("beforeend", `<i style="top:${y}%"></i>`); }
  }
  function placeY(yEl, gEl) { // line labels up with the grid lines (the grid stops 32px above the bottom)
    const h = gEl.getBoundingClientRect().height; yEl.querySelectorAll("span").forEach((s, i, all) => { s.style.top = (h / (all.length - 1)) * i + "px"; });
  }
  function drawRev() {
    const now = startOfDay(Date.now()); let buckets = [];
    if (revMode === "weeks") { for (let i = 7; i >= 0; i--) { const b = now.getTime() + DAY - i * 7 * DAY, a = b - 7 * DAY; buckets.push({ l: i ? `W${8 - i}` : "Now", a, b, v: 0 }); } }
    else { const mon = new Date(now); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7) - (revMode === "lastweek" ? 7 : 0));
      for (let i = 0; i < 7; i++) { const a = mon.getTime() + i * DAY; buckets.push({ l: new Date(a).toLocaleDateString("en-US", { weekday: "short" }), a, b: a + DAY, v: 0 }); } }
    ROWS.forEach((e) => { if (e.type !== "sale") return; const k = buckets.find((x) => e.date >= x.a && e.date < x.b); if (k) k.v += e.amount; });
    const top = nice(Math.max(...buckets.map((x) => x.v)), 5), hot = buckets.reduce((m, x, i) => (x.v > buckets[m].v ? i : m), 0);
    const Y = $("#d3RevY"), G = $("#d3RevG"), B = $("#d3RevB"); axis(Y, G, top, 5);
    B.innerHTML = buckets.map((x, i) => `<div class="d3-bar ${i === hot && x.v ? "hot" : ""}" data-i="${i}" tabindex="0" aria-label="${x.l}: ${naira(x.v)}"><div class="b${x.v ? "" : " zero"}" style="height:${x.v ? Math.max(4, (x.v / top) * 100) : 0}%;animation-delay:${i * 50}ms"></div><span class="d">${x.l}</span></div>`).join("");
    requestAnimationFrame(() => { placeY(Y, G); tip(hot, buckets, top); });
    B.querySelectorAll(".d3-bar").forEach((el) => { const show = () => { B.querySelectorAll(".d3-bar").forEach((x) => x.classList.toggle("hot", x === el)); tip(+el.dataset.i, buckets, top); };
      el.addEventListener("mouseenter", show); el.addEventListener("focus", show); el.addEventListener("click", show); });
  }
  function tip(i, buckets, top) {
    // worked out from the numbers, not the drawn bar, so it lands right even while bars are still growing
    const B = $("#d3RevB"), el = B.children[i], t = $("#d3Tip"), d = $("#d3Dot"); if (!el || !buckets[i]) return;
    const area = B.getBoundingClientRect(), col = el.getBoundingClientRect(), plotH = area.height - 32;
    const h = Math.max(4, (buckets[i].v / (top || 1)) * 100) / 100 * plotH, barW = Math.min(col.width * .64, 64);
    const x = col.left - area.left + col.width / 2, y = plotH - h + Math.min(barW / 2, 14);
    t.hidden = false; d.hidden = !buckets[i].v; t.textContent = naira(buckets[i].v);
    t.style.left = x + "px"; t.style.top = (y - 24) + "px"; d.style.left = x + "px"; d.style.top = y + "px";
  }
  function drawInc() {
    const months = []; for (let i = 7; i >= 0; i--) { const a = startOfDay(Date.now()); a.setDate(1); a.setMonth(a.getMonth() - i); const b = new Date(a); b.setMonth(b.getMonth() + 1); months.push({ l: a.toLocaleDateString("en-US", { month: "short" }), a: a.getTime(), b: b.getTime(), i: 0, o: 0 }); }
    ROWS.forEach((e) => { const k = months.find((x) => e.date >= x.a && e.date < x.b); if (k) e.type === "sale" ? (k.i += e.amount) : (k.o += e.amount); });
    months.forEach((m) => { m.loss = m.o; m.profit = Math.max(0, m.i - m.o); });
    const top = nice(Math.max(...months.map((m) => m.loss + m.profit)), 5), Y = $("#d3IncY"), G = $("#d3IncG"), B = $("#d3IncB"); axis(Y, G, top, 5);
    B.innerHTML = months.map((m, i) => `<div class="d3-stack" title="${m.l}: profit ${naira(m.profit)}, money out ${naira(m.loss)}"><div class="s loss" style="height:${(m.loss / top) * 100}%;animation-delay:${i * 50}ms"></div><div class="s profit" style="height:${(m.profit / top) * 100}%;animation-delay:${i * 50 + 120}ms"></div><span class="d">${m.l}</span></div>`).join("");
    requestAnimationFrame(() => placeY(Y, G));
  }

  /* ---------- table ---------- */
  // short, stable order number from the record id
  const ref = (v) => { let h = 2166136261; for (const c of String(v || "")) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return String((h >>> 0) % 900000 + 100000); };
  function drawRows() {
    let rows = ROWS.filter((e) => e.type === "sale");
    if (query) rows = rows.filter((e) => [e.item, e.party, e._id].some((v) => String(v || "").toLowerCase().includes(query)));
    rows.sort((a, b) => sortBy === "old" ? a.date - b.date : sortBy === "hi" ? b.amount - a.amount : sortBy === "lo" ? a.amount - b.amount : b.date - a.date);
    rows = rows.slice(0, 6);
    const tb = $("#d3Rows");
    if (!rows.length) { tb.innerHTML = `<tr><td colspan="8" class="d3-empty">${query ? "No orders match your search." : "Your sales show here. Tap Record sale to add the first one."}</td></tr>`; return; }
    tb.innerHTML = rows.map((e) => { const paid = (e.paid ?? e.amount) >= e.amount, id = "#" + ref(e._id);
      return `<tr data-href="ledger.html"><td><input type="checkbox" aria-label="Select ${esc(id)}" onclick="event.stopPropagation()"></td><td>${esc(id)}</td><td>${fmtD(e.date)}</td><td>${esc(e.party || "Walk-in customer")}</td><td>${esc(e.item || "Sale")}</td>
        <td><span class="d3-st ${paid ? "ok" : "pend"}">${paid ? "Completed" : "Pending"}</span></td><td>${e.qty || 1} ${(e.qty || 1) === 1 ? "Item" : "Items"}</td><td>${naira(e.amount)}</td></tr>`; }).join("");
    tb.querySelectorAll("tr[data-href]").forEach((tr) => tr.addEventListener("click", () => { location.href = tr.dataset.href; }));
  }

  addEventListener("resize", () => { placeY($("#d3RevY"), $("#d3RevG")); placeY($("#d3IncY"), $("#d3IncG")); });
  const go = () => { loadStats(); loadRows(); };
  let tries = 0; const wait = setInterval(() => { if (api() && document.getElementById("bz-main") && !document.getElementById("bz-main").hidden) { clearInterval(wait); go();
      const r = window.BZ_RELOAD; if (typeof r === "function" && !r.__d3) { const w = (...a) => { const o = r(...a); go(); return o; }; w.__d3 = 1; window.BZ_RELOAD = w; } } else if (++tries > 100) clearInterval(wait); }, 120);
  window.TLDash3 = { reload: go };
})();
