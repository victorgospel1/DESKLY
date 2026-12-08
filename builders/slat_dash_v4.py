from base import *
HERO = [img(k,500,500) for k in ["market_phone","apron_phone","tailor","trader_thumbs","kitchen_phone"]]
import json
app_page("app/dashboard.html", "Dashboard", "dashboard", f'''
<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">

  <!-- A1: hero (8 cols, 2 rows) -->
  <section class="relative overflow-hidden rounded-[22px] bg-ink text-white md:col-span-2 xl:col-span-6 bz-shine min-h-[250px]">
    <div class="absolute inset-0" style="background:radial-gradient(120% 140% at 100% 0%,rgba(61,46,255,.45),transparent 55%),#0E1117" aria-hidden="true"></div>
    <div id="heroPicWrap" class="absolute right-5 md:right-7 top-1/2 -translate-y-1/2 w-36 h-36 md:w-44 md:h-44 hidden sm:block">
      <span class="absolute -inset-3 rounded-full border-2 border-dashed border-white/15 bz-spin-slow" aria-hidden="true"></span>
      <div id="heroPic" class="relative w-full h-full rounded-full overflow-hidden ring-[6px] ring-white/10 shadow-[0_20px_40px_-15px_rgba(0,0,0,.7)] bz-clip-circle"></div>
      <button id="heroEdit" class="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-yellow text-ink grid place-items-center ring-4 ring-[#0E1117] text-sm hover:scale-110 transition" title="Change dashboard picture" aria-label="Change dashboard picture"><i class="fa-solid fa-camera"></i></button>
    </div>
    <div id="heroBody" class="relative h-full p-5 md:p-6 flex flex-col sm:pr-48 md:pr-56">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="text-sm text-white/70 font-semibold"><span id="today"></span> · <span id="hello"></span></div><div class="flex items-center gap-2">
        <div class="bz-glass bz-glass-seg rounded-full p-0.5 flex text-[12px]" id="period"><button data-p="today">Today</button><button data-p="week">Week</button><button data-p="month" class="on">Month</button><button data-p="year">Year</button></div></div>
      </div>
      <div class="mt-auto pt-5">
        <div class="bz-label-xs !text-white/55" id="heroLabel">Sales this month</div>
        <div class="bz-figure text-[1.9rem] md:text-[2.3rem] leading-none mt-1.5" id="heroValue">₦0</div>
        <div class="mt-2 text-[13px]" id="heroDelta"></div>
      </div>
      <div class="grid grid-cols-3 gap-3 mt-4" id="heroFigs"></div>
      <div class="flex flex-wrap gap-1.5 mt-4">
        <button data-add="sale" class="bz-btn bz-btn-sm !rounded-full !bg-white !text-ink hover:!bg-white/90"><i class="fa-solid fa-plus"></i>Record sale</button>
        <button data-add="expense" class="bz-btn bz-btn-sm !rounded-full bz-glass !text-white hover:!bg-white/20"><i class="fa-solid fa-minus"></i>Expense</button>
        <button id="addOrder" class="bz-btn bz-btn-sm !rounded-full bz-glass !text-white hover:!bg-white/20"><i class="fa-solid fa-bag-shopping"></i>Order</button>
        <a href="receipts.html?snap=1" class="bz-btn bz-btn-sm !rounded-full bz-glass !text-white hover:!bg-white/20"><i class="fa-solid fa-camera"></i>Receipt</a>
      </div>
    </div>
  </section>

  <!-- A2/A3: KPI tiles (4 cols each, stacked) -->
  <section class="rounded-[22px] bg-blue text-white p-5 xl:col-span-3 flex flex-col" id="tileProfit"></section>
  <section class="bz-card p-5 xl:col-span-3 flex flex-col" id="tileOwed"></section>

  <!-- B: cash flow (8) + today (4) -->
  <section class="bz-card p-5 md:p-6 md:col-span-2 xl:col-span-8 flex flex-col">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="flex items-center gap-3"><span class="w-9 h-9 shrink-0 rounded-full bg-paper grid place-items-center text-sm"><i class="fa-solid fa-chart-line"></i></span><div><div class="bz-label-xs">Cash flow</div><h3 class="text-[15px] font-extrabold mt-0.5" id="flowTitle">This month</h3></div></div>
      <div class="flex gap-5" id="flowFigs"></div>
    </div>
    <div class="flex-1 min-h-[220px] mt-4"><canvas id="chart"></canvas></div>
  </section>
  <section class="bz-card md:col-span-2 xl:col-span-4 flex flex-col overflow-hidden">
    <div class="px-5 pt-5 pb-3 flex items-start justify-between"><div class="flex items-center gap-3"><span class="w-9 h-9 shrink-0 rounded-full bg-paper grid place-items-center text-sm"><i class="fa-solid fa-sun"></i></span><div><div class="bz-label-xs">Today</div><h3 class="text-[15px] font-extrabold mt-0.5" id="todayTitle"></h3></div></div><a href="ledger.html" class="text-sm font-bold text-blue">Ledger</a></div>
    <div id="todayList" class="flex-1"></div>
    <div class="px-5 py-3.5 border-t border-[#F0F0EB] grid grid-cols-3 text-sm bg-[#FAFAF8]" id="todayFoot"></div>
  </section>

  <!-- Insights from records (no AI) -->
  <section class="bz-card p-5 md:col-span-2 xl:col-span-12"><div class="flex flex-wrap justify-between items-center gap-2"><div class="flex items-center gap-3"><span class="w-9 h-9 shrink-0 rounded-full bg-paper grid place-items-center text-sm"><i class="fa-solid fa-lightbulb"></i></span><div><div class="bz-label-xs">Insights</div><h3 class="text-[15px] font-extrabold mt-0.5">What your records are saying</h3></div></div><span class="bz-chip"><i class="fa-solid fa-book"></i>Calculated from your entries</span></div>
    <div id="insights" class="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mt-4"></div></section>

  <!-- C: three lists (4 each) -->
  <section class="bz-card overflow-hidden xl:col-span-4 flex flex-col"><div class="px-5 pt-5 pb-2 flex justify-between items-start"><div class="flex items-center gap-3"><span class="w-9 h-9 shrink-0 rounded-full bg-paper grid place-items-center text-sm"><i class="fa-solid fa-hand-holding-dollar"></i></span><div><div class="bz-label-xs">Credit</div><h3 class="text-[15px] font-extrabold mt-0.5">Who owes you</h3></div></div><a href="ledger.html" class="text-sm font-bold text-blue">Ledger</a></div><div id="owed" class="flex-1"></div></section>
  <section class="bz-card overflow-hidden xl:col-span-4 flex flex-col"><div class="px-5 pt-5 pb-2 flex justify-between items-start"><div class="flex items-center gap-3"><span class="w-9 h-9 shrink-0 rounded-full bg-paper grid place-items-center text-sm"><i class="fa-solid fa-bag-shopping"></i></span><div><div class="bz-label-xs">Orders</div><h3 class="text-[15px] font-extrabold mt-0.5">Coming up</h3></div></div><a href="orders.html" class="text-sm font-bold text-blue">All orders</a></div><div id="due" class="flex-1"></div></section>
  <section class="bz-card overflow-hidden md:col-span-2 xl:col-span-4 flex flex-col"><div class="px-5 pt-5 pb-2"><div class="bz-label-xs">Products</div><h3 class="text-[15px] font-extrabold mt-0.5">Best sellers</h3></div><div id="top" class="flex-1 pb-2"></div></section>

  <!-- D: spending (6) + busiest days (6) -->
  <section class="bz-card p-5 md:p-6 xl:col-span-6 flex flex-col"><div class="flex justify-between items-start gap-3"><div class="flex items-center gap-3"><span class="w-9 h-9 shrink-0 rounded-full bg-paper grid place-items-center text-sm"><i class="fa-solid fa-wallet"></i></span><div><div class="bz-label-xs">Spending</div><h3 class="text-[15px] font-extrabold mt-0.5">Where the money goes</h3></div></div><span class="bz-figure text-lg" id="spendNote"></span></div>
    <div class="mt-5 h-3 rounded-full overflow-hidden flex bg-paper gap-0.5" id="spendBar"></div>
    <div class="grid sm:grid-cols-2 gap-x-6 gap-y-3 mt-5" id="spendList"></div></section>
  <section class="bz-card p-5 md:p-6 xl:col-span-6 flex flex-col"><div class="flex justify-between items-start gap-3"><div class="flex items-center gap-3"><span class="w-9 h-9 shrink-0 rounded-full bg-paper grid place-items-center text-sm"><i class="fa-solid fa-calendar-week"></i></span><div><div class="bz-label-xs">Patterns</div><h3 class="text-[15px] font-extrabold mt-0.5">Busiest days &amp; how people pay</h3></div></div></div>
    <div class="grid sm:grid-cols-[1.3fr_1fr] gap-6 mt-5 flex-1">
      <div><div class="flex items-end gap-2 h-24" id="days"></div><div class="flex gap-2 mt-2 text-[11px] font-bold text-muted" id="dayLbl"></div></div>
      <div class="space-y-3" id="methods"></div>
    </div></section>

  <!-- E: receipts (8) + assistant (4) -->
  <section class="bz-card p-5 md:col-span-2 xl:col-span-8 flex flex-col">
    <div class="flex justify-between items-start"><div class="flex items-center gap-3"><span class="w-9 h-9 rounded-full bg-paper grid place-items-center text-sm"><i class="fa-solid fa-receipt"></i></span><div><div class="bz-label-xs">Receipts</div><h3 class="text-[15px] font-extrabold mt-0.5">Latest receipts</h3></div></div><a href="receipts.html" class="text-sm font-bold text-blue">All receipts</a></div>
    <div id="rcpts" class="flex flex-wrap items-start gap-x-6 gap-y-5 mt-5 flex-1"></div>
  </section>
  <section class="bz-card p-5 md:col-span-2 xl:col-span-4 flex flex-col">
    <div class="flex items-center gap-3.5">
      <span class="relative shrink-0 w-14 h-14 rounded-full bg-ink text-yellow grid place-items-center text-xl ring-[3px] ring-yellow ring-offset-2"><i class="fa-solid fa-comment-dots"></i></span>
      <div><div class="bz-label-xs">Assistant</div><h3 class="text-[15px] font-extrabold mt-0.5 leading-snug">Ask about your business</h3><p class="text-xs text-muted">Answered from your records</p></div>
    </div>
    <div class="flex flex-wrap gap-2 mt-4" id="asks"></div>
    <form id="askForm" class="mt-auto pt-4 flex gap-2"><input id="askIn" class="bz-input !rounded-full !py-2.5 !text-sm" placeholder="Ask anything…" aria-label="Ask a question"><button class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center hover:bg-black" aria-label="Ask"><i class="fa-solid fa-arrow-up"></i></button></form>
  </section>
</div>
''', r'''
const HERO = ''' + json.dumps(HERO) + r''';
const hr = new Date().getHours(), $ = (id) => document.getElementById(id);
function drawHero(m) {
  const html = Slat.heroMedia(m), wrap = $("heroPicWrap"), body = $("heroBody");
  if (!html) { wrap.classList.add("!hidden"); body.classList.remove("sm:pr-48", "md:pr-56"); if (!$("heroAdd")) $("period").insertAdjacentHTML("beforebegin", `<button id="heroAdd" class="bz-glass rounded-full px-3 py-1.5 text-xs font-bold hover:bg-white/20"><i class="fa-solid fa-image mr-1"></i>Add picture</button>`); $("heroAdd").onclick = () => Slat.heroPicker(BZ.me, drawHero); }
  else { wrap.classList.remove("!hidden"); body.classList.add("sm:pr-48", "md:pr-56"); $("heroPic").innerHTML = html; $("heroAdd")?.remove(); }
}
drawHero(me);
$("heroEdit").onclick = () => Slat.heroPicker(BZ.me, drawHero);
$("today").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
$("hello").textContent = (hr < 12 ? "Good morning, " : hr < 17 ? "Good afternoon, " : "Good evening, ") + me.name.split(" ")[0];
$("todayTitle").textContent = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" });
if (param("welcome")) toast("Welcome to Slat. Record your first sale to get started.");
document.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => Slat.entryForm({ type: b.dataset.add, onSaved: load })));
$("addOrder").onclick = () => Slat.orderForm({}, load);
const ASKS = ["How am I doing?", "Who owes me?", "Best sellers", "Where is my money going?"];
$("asks").innerHTML = ASKS.map((q) => `<button data-q="${esc(q)}" class="rounded-full border border-line px-3 py-1.5 text-[13px] font-semibold hover:border-blue hover:text-blue transition">${esc(q)}</button>`).join("");
$("askForm").onsubmit = (e) => { e.preventDefault(); const q = $("askIn").value.trim(); if (!q) return; $("askIn").value = ""; Slat.openChat(q); };
$("asks").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) Slat.openChat(b.dataset.q); };

let period = "month", chart;
const LABEL = { today: "Sales today", week: "Sales this week", month: "Sales this month", year: "Sales this year" };
$("period").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; period = b.dataset.p; document.querySelectorAll("#period button").forEach((x) => x.classList.toggle("on", x === b)); load(); };
function startOf(p) { const n = new Date(), d = new Date(n); d.setHours(0, 0, 0, 0);
  if (p === "today") return d.getTime(); if (p === "week") { d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
  if (p === "year") return new Date(n.getFullYear(), 0, 1).getTime(); return new Date(n.getFullYear(), n.getMonth(), 1).getTime(); }
const delta = (cur, prev, inv, dark) => { if (!prev && !cur) return `<span class="${dark ? "text-white/50" : "text-muted"}">Nothing recorded in the previous period</span>`; if (!prev) return `<span class="${dark ? "text-white/50" : "text-muted"}">First period with data</span>`;
  const p = BZ.pct(cur, prev), good = inv ? p <= 0 : p >= 0;
  return `<span class="inline-flex items-center gap-1 font-bold ${good ? (dark ? "text-yellow" : "text-blue") : (dark ? "text-white" : "text-danger")}"><i class="fa-solid fa-arrow-${p >= 0 ? "up" : "down"} text-[11px]"></i>${Math.abs(p).toFixed(1)}%</span> <span class="${dark ? "text-white/50" : "text-muted"}">vs previous ${period === "today" ? "day" : period}</span>`; };

window.BZ_RELOAD = () => load();
async function load() {
  const now = Date.now(), from = startOf(period), t0 = startOf("today");
  const chartFrom = period === "today" ? now - 13 * 864e5 : from;
  const [K, C, todayRows, rc] = await Promise.all([
    api.q("ledger:summary", { from, to: now }),
    period === "today" ? api.q("ledger:summary", { from: chartFrom, to: now }) : null,
    api.q("ledger:list", { from: t0, to: now }), api.q("receipts:list"),
  ]);
  const S = C || K, T = K.totals, P = K.previous;
  // hero
  $("heroLabel").textContent = LABEL[period]; BZ.countTo($("heroValue"), T.sales, money, 1100); $("heroDelta").innerHTML = delta(T.sales, P.sales, false, true);
  const fig = (l, v, sub) => `<div class="border-l border-white/15 pl-4 first:border-0 first:pl-0"><div class="bz-label-xs !text-white/50">${l}</div><div class="bz-figure text-[15px] mt-0.5">${v}</div>${sub ? `<div class="text-xs text-white/50 mt-0.5">${sub}</div>` : ""}</div>`;
  $("heroFigs").innerHTML = fig("Received", moneyShort(T.received), T.sales > T.received ? moneyShort(T.sales - T.received) + " on credit" : "all paid") + fig("Expenses", moneyShort(T.expenses), T.expenseCount + " entries") + fig("Sales made", String(T.salesCount), T.salesCount ? "avg " + moneyShort(T.sales / T.salesCount) : "");
  // KPI tiles with sparklines
  const spark = (vals, color) => { const max = Math.max(1, ...vals.map(Math.abs)), w = 200, h = 46, step = w / Math.max(1, vals.length - 1);
    const pts = vals.map((v, i) => `${(i * step).toFixed(1)},${(h / 2 - (v / max) * (h / 2 - 3)).toFixed(1)}`).join(" ");
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="w-full h-12 mt-auto"><line x1="0" x2="${w}" y1="${h / 2}" y2="${h / 2}" stroke="currentColor" stroke-opacity=".15" stroke-dasharray="3 4"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`; };
  const ser = (C || K).series;
  $("tileProfit").innerHTML = `<div class="flex items-center justify-between"><span class="bz-label-xs !text-white/65">Profit</span><span class="w-9 h-9 rounded-full bg-white/15 grid place-items-center"><i class="fa-solid fa-sack-dollar"></i></span></div>
    <div class="bz-figure text-[1.65rem] leading-none mt-3" id="pv">₦0</div><div class="text-sm mt-2">${delta(T.profit, P.profit, false, true)}</div><div class="text-white mt-4 flex-1 flex">${spark(ser.map((s) => s.sales - s.expenses), "#DDFF4A")}</div>`;
  BZ.countTo(document.getElementById("pv"), T.profit, money, 1000);
  const oweTop = K.owedToYou[0];
  $("tileOwed").innerHTML = `<div class="flex items-center justify-between"><span class="bz-label-xs">Owed to you</span><span class="w-9 h-9 rounded-full bg-yellow-soft text-yellow-deep grid place-items-center"><i class="fa-solid fa-hand-holding-dollar"></i></span></div>
    <div class="bz-figure text-[1.65rem] leading-none mt-3" id="ov">₦0</div><div class="text-sm text-muted mt-2">${K.owedToYou.length ? `${K.owedToYou.length} customer${K.owedToYou.length === 1 ? "" : "s"} · biggest: <b class="text-ink">${esc(oweTop.name)}</b>` : "No unpaid credit sales"}</div>
    <div class="mt-auto pt-4 flex items-center justify-between text-sm border-t border-[#F0F0EB]"><span class="text-muted font-semibold">You owe suppliers</span><b class="bz-num">${money(K.youOweTotal)}</b></div>`;
  BZ.countTo(document.getElementById("ov"), K.owedTotal, money, 1000);
  // cash flow
  $("flowTitle").textContent = period === "today" ? "Last 14 days" : { week: "This week", month: "This month", year: "This year" }[period];
  const st = S.totals, f2 = (l, v, c) => `<div class="text-right"><div class="bz-label-xs flex items-center gap-1.5 justify-end"><i class="w-2 h-2 rounded-full" style="background:${c}"></i>${l}</div><div class="bz-figure text-base mt-0.5">${v}</div></div>`;
  $("flowFigs").innerHTML = f2("Money in", moneyShort(st.sales), "#3D2EFF") + f2("Money out", moneyShort(st.expenses), "#DDFF4A") + f2("Net", moneyShort(st.profit), "#0E0E10");
  const labels = S.series.map((s) => S.monthlySeries ? new Date(s.label + "-01").toLocaleString("en-GB", { month: "short" }) : new Date(s.label).toLocaleDateString("en-GB", { day: "numeric", month: "short" }));
  Chart.defaults.font.family = '"Inter", sans-serif'; Chart.defaults.color = "#8B8E98"; Chart.defaults.font.size = 11;
  const ctx = $("chart").getContext("2d"), g = ctx.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, "rgba(61,46,255,.18)"); g.addColorStop(1, "rgba(61,46,255,0)");
  if (chart) chart.destroy();
  chart = new Chart(ctx, { type: "line", data: { labels, datasets: [
      { label: "Money in", data: S.series.map((s) => s.sales), borderColor: "#3D2EFF", backgroundColor: g, fill: true, tension: .35, borderWidth: 2.4, pointRadius: 0, pointHoverRadius: 4 },
      { label: "Money out", data: S.series.map((s) => s.expenses), borderColor: "#DDFF4A", borderWidth: 2.2, tension: .35, pointRadius: 0, pointHoverRadius: 4 },
      { label: "Net", data: S.series.map((s) => s.sales - s.expenses), borderColor: "#0E0E10", borderDash: [4, 4], borderWidth: 1.4, tension: .35, pointRadius: 0, pointHoverRadius: 3 } ] },
    options: { responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, animation: { duration: 900 },
      plugins: { legend: { display: false }, tooltip: { backgroundColor: "#0E0E10", padding: 12, cornerRadius: 10, titleFont: { weight: "700" }, callbacks: { label: (c) => ` ${c.dataset.label}: ${money(c.parsed.y)}` } } },
      scales: { y: { ticks: { callback: (v) => moneyShort(v), maxTicksLimit: 5 }, grid: { color: "#F0F0EB" }, border: { display: false } }, x: { grid: { display: false }, border: { display: false }, ticks: { maxTicksLimit: 8 } } } } });
  // today
  const rows = todayRows.rows;
  $("todayList").innerHTML = rows.length ? `<div class="max-h-[300px] overflow-y-auto">${rows.slice(0, 8).map((e) => `<button data-e="${e._id}" class="bz-row w-full text-left hover:bg-[#FAFAF8]">
      <span class="text-xs text-muted font-semibold w-11 shrink-0 bz-num">${new Date(e.date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
      <span class="w-8 h-8 rounded-full shrink-0 grid place-items-center text-[11px] ${e.type === "sale" ? "bg-blue-soft text-blue" : "bg-yellow-soft text-yellow-deep"}"><i class="fa-solid ${e.type === "sale" ? "fa-plus" : "fa-minus"}"></i></span>
      <span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(e.item)}</span><span class="block text-xs text-muted truncate">${[e.party, e.method].filter(Boolean).map(esc).join(" · ") || (e.type === "sale" ? "Sale" : "Expense")}</span></span>
      <span class="bz-figure text-sm ${e.type === "sale" ? "" : "text-muted"}">${e.type === "sale" ? "+" : "−"}${money(e.amount)}</span></button>`).join("")}</div>`
    : `<div class="px-5 py-8 text-center"><span class="block w-20 h-20 mx-auto ring-4 ring-paper rounded-full shadow-lg">${Slat.pattern(me.bannerColor)}</span><p class="font-bold mt-4">Nothing recorded today</p><p class="text-sm text-muted mt-1">Your first sale takes ten seconds.</p><button class="bz-btn bz-btn-primary bz-btn-sm mt-4" onclick="Slat.entryForm({type:'sale'})">Record a sale</button></div>`;
  const ts = rows.filter((e) => e.type === "sale").reduce((t, e) => t + e.amount, 0), tx = rows.filter((e) => e.type === "expense").reduce((t, e) => t + e.amount, 0);
  $("todayFoot").innerHTML = [["In", ts], ["Out", tx], ["Net", ts - tx]].map(([l, v], i) => `<div class="${i ? "border-l border-line pl-3" : ""}"><div class="bz-label-xs">${l}</div><div class="bz-figure mt-0.5">${moneyShort(v)}</div></div>`).join("");
  document.querySelectorAll("#todayList [data-e]").forEach((b) => (b.onclick = () => Slat.entryForm({ entry: rows.find((x) => x._id === b.dataset.e), onSaved: load })));
  // owed

  $("owed").innerHTML = K.owedToYou.length ? K.owedToYou.slice(0, 5).map((c) => `<div class="bz-row"><span class="w-9 h-9 shrink-0 rounded-full bg-blue-soft text-blue grid place-items-center text-sm font-extrabold">${esc((c.name[0] || "?").toUpperCase())}</span><span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(c.name)}</span><span class="block text-xs text-muted">${c.entries} unpaid ${c.entries === 1 ? "sale" : "sales"}</span></span><span class="bz-figure text-sm">${money(c.amount)}</span></div>`).join("")
    : `<p class="px-5 pb-5 pt-2 text-sm text-muted">No one owes you. Credit sales appear here until they're paid.</p>`;
  // due
  const due = K.orders.dueSoon;
  $("due").innerHTML = due.length ? due.slice(0, 5).map((o) => { const late = o.dueDate < now, d = new Date(o.dueDate);
    return `<a href="orders.html" class="bz-row hover:bg-[#FAFAF8]"><span class="w-11 h-11 shrink-0 rounded-full border ${late ? "border-danger/30 bg-[#FFF5F5]" : "border-line"} text-center grid place-content-center"><span class="block text-[9px] leading-none font-bold uppercase ${late ? "text-danger" : "text-muted"}">${d.toLocaleString("en-GB", { month: "short" })}</span><span class="block font-extrabold leading-none">${d.getDate()}</span></span>
      <span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(o.customerName)}</span><span class="block text-xs ${late ? "text-danger font-bold" : "text-muted"}">${late ? "Overdue" : o.status === "ready" ? "Ready for pickup" : "Being prepared"}</span></span><span class="bz-figure text-sm">${moneyShort(o.total - o.deposit)}</span></a>`; }).join("")
    : `<p class="px-5 pb-5 pt-2 text-sm text-muted">${K.orders.pending + K.orders.ready ? `${K.orders.pending + K.orders.ready} open orders, none due in the next 3 days.` : "No open orders. Log one when a customer places an order."}</p>`;
  // best sellers
  const top = K.topItems.slice(0, 5), max = Math.max(1, ...top.map((x) => x.amount));
  $("top").innerHTML = top.length ? top.map((x, i) => `<div class="bz-row"><span class="w-7 h-7 shrink-0 rounded-full grid place-items-center text-xs font-extrabold ${i === 0 ? "bg-yellow text-ink" : "bg-paper text-muted"}">${i + 1}</span><span class="flex-1 min-w-0"><span class="flex justify-between gap-3"><span class="font-bold text-sm truncate">${esc(x.name)}</span><span class="bz-figure text-sm">${moneyShort(x.amount)}</span></span><span class="block h-1.5 rounded-full bg-[#F1F1EC] mt-2 overflow-hidden"><span class="block h-full rounded-full ${i === 0 ? "bg-blue" : "bg-ink/70"} transition-[width] duration-1000" style="width:0" data-w="${(x.amount / max) * 100}"></span></span></span></div>`).join("")
    : `<p class="px-5 pb-5 pt-2 text-sm text-muted">Your top items show up once you record sales.</p>`;
  // receipts (circular)
  const rr = rc.slice(0, 7);
  const circle = (inner, label, sub, href) => `<a href="${href}" class="group w-[84px] text-center">${inner}<div class="text-[12px] font-bold truncate mt-2">${label}</div><div class="text-[11px] text-muted bz-num truncate">${sub}</div></a>`;
  $("rcpts").innerHTML = rr.map((r) => circle(`<span class="block w-[84px] h-[84px] rounded-full overflow-hidden ring-1 ring-line shadow-[0_8px_20px_-12px_rgba(21,23,31,.5)] group-hover:ring-[3px] group-hover:ring-blue transition-all"><img src="${esc(r.url)}" alt="" loading="lazy" class="w-full h-full object-cover group-hover:scale-110 transition duration-500"></span>`, esc(r.vendor || "Unlabelled"), r.amount ? moneyShort(r.amount) : date(r.date), "receipts.html")).join("")
    + circle(`<span class="w-[84px] h-[84px] rounded-full border-2 border-dashed border-[#D6D6CF] grid place-items-center text-muted group-hover:border-blue group-hover:text-blue group-hover:bg-blue-soft transition"><i class="fa-solid fa-camera text-lg"></i></span>`, "Snap one", rr.length ? "Add receipt" : "First receipt", "receipts.html?snap=1");
  if (!rr.length) $("rcpts").insertAdjacentHTML("beforeend", `<p class="text-sm text-muted self-center max-w-[280px]">Take a photo of any receipt and Tallyo files it with the vendor, total and date.</p>`);
  // spending
  const cats = K.expenseCats, tot = cats.reduce((t, c) => t + c.amount, 0), shades = ["#0E0E10", "#3D2EFF", "#DDFF4A", "#8EA6FF", "#C9CCD4", "#E8E8E3"];
  $("spendNote").textContent = tot ? money(tot) + " spent" : "";
  $("spendBar").innerHTML = cats.slice(0, 6).map((c, i) => `<span style="width:${(c.amount / tot) * 100}%;background:${shades[i]}" title="${esc(c.name)}"></span>`).join("");
  $("spendList").innerHTML = cats.length ? cats.slice(0, 6).map((c, i) => `<div class="flex items-center gap-2.5 text-sm"><i class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:${shades[i]}"></i><span class="flex-1 truncate font-semibold">${esc(c.name)}</span><span class="bz-num text-muted font-semibold">${((c.amount / tot) * 100).toFixed(0)}%</span><span class="bz-figure">${moneyShort(c.amount)}</span></div>`).join("")
    : `<p class="text-sm text-muted col-span-full">Record expenses with a category to see where your money goes.</p>`;
  // insights from the records (no AI)
  const tone = { good: "bg-blue-soft text-blue", warn: "bg-yellow-soft text-yellow-deep", neutral: "bg-paper text-ink" };
  $("insights").innerHTML = Slat.insights(K, { today: "today", week: "this week", month: "this month", year: "this year" }[period]).slice(0, 4).map((i) => `<div class="rounded-2xl bg-[#FAFAF8] p-4 flex gap-3 items-start"><span class="w-9 h-9 shrink-0 rounded-full grid place-items-center text-sm ${tone[i.tone]}"><i class="fa-solid ${i.icon}"></i></span><p class="text-[13.5px] leading-snug">${i.text}</p></div>`).join("");
  // busiest days
  const wd = K.weekdays, order = [1, 2, 3, 4, 5, 6, 0], names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], wmax = Math.max(1, ...wd), best = wd.indexOf(Math.max(...wd));
  $("days").innerHTML = order.map((d) => `<div class="flex-1 h-full flex items-end"><div class="w-full rounded-t-lg transition-[height] duration-1000 ease-out ${d === best && wd[d] ? "bg-blue" : "bg-[#E4E8F5]"}" style="height:0" data-h="${Math.max(4, (wd[d] / wmax) * 100)}" title="${names[d]}: ${money(wd[d])}"></div></div>`).join("");
  $("dayLbl").innerHTML = order.map((d) => `<span class="flex-1 text-center ${d === best && wd[d] ? "text-blue" : ""}">${names[d]}</span>`).join("");
  const ms = K.methods.filter((m) => m.amount > 0), mtot = ms.reduce((t, m) => t + m.amount, 0);
  $("methods").innerHTML = ms.length ? ms.slice(0, 5).map((m, i) => `<div><div class="flex justify-between text-sm"><span class="font-semibold">${esc(m.name)}</span><span class="bz-num font-bold">${((m.amount / mtot) * 100).toFixed(0)}%</span></div><div class="h-1.5 rounded-full bg-[#F1F1EC] mt-1.5 overflow-hidden"><div class="h-full rounded-full ${i === 0 ? "bg-ink" : "bg-ink/40"} transition-[width] duration-1000" style="width:0" data-w="${(m.amount / mtot) * 100}"></div></div></div>`).join("")
    : `<p class="text-sm text-muted">Set “Paid by” on sales to see how customers pay.</p>`;
  setTimeout(() => document.querySelectorAll("[data-h]").forEach((b) => (b.style.height = b.dataset.h + "%")), 150);
  setTimeout(() => document.querySelectorAll("[data-w]").forEach((b) => (b.style.width = b.dataset.w + "%")), 150);
}
load();
''', extra='<script src="/vendor/chart.umd.min.js"></script><script src="../js/kit.js"></script>')
print("ok")
