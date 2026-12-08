from base import *
HERO = [img(k,1400,800) for k in ["market_phone","apron_phone","tailor","trader_thumbs","kitchen_phone"]]
import json
app_page("app/dashboard.html", "Dashboard", "dashboard", f'''
<!-- HERO -->
<section class="relative overflow-hidden rounded-[24px] bg-ink text-white bz-shine">
  <img id="heroImg" src="{HERO[0]}" alt="" class="bz-hero-img absolute inset-0 w-full h-full object-cover object-center">
  <div class="absolute inset-0" style="background:linear-gradient(90deg,#0E1117 0%,rgba(14,17,23,.92) 38%,rgba(14,17,23,.55) 68%,rgba(14,17,23,.15) 100%)"></div>
  <div class="relative p-6 md:p-9 flex flex-col gap-8 min-h-[340px]">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="text-sm text-white/70 font-semibold"><span id="today"></span> · <span id="hello"></span></div>
      <div class="bz-glass bz-glass-seg rounded-full p-1 flex" id="period"><button data-p="today">Today</button><button data-p="week">Week</button><button data-p="month" class="on">Month</button><button data-p="year">Year</button></div>
    </div>
    <div>
      <div class="bz-label-xs !text-white/55" id="heroLabel">Sales this month</div>
      <div class="bz-figure text-[2.9rem] md:text-[4.2rem] leading-none mt-2" id="heroValue">₦—</div>
      <div class="mt-3 text-sm" id="heroDelta"></div>
    </div>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-y-5 md:max-w-[640px] md:divide-x divide-white/15" id="heroFigs"></div>
    <div class="flex flex-wrap gap-2">
      <button data-add="sale" class="bz-btn !bg-white !text-ink hover:!bg-white/90"><i class="fa-solid fa-plus"></i>Record sale</button>
      <button data-add="expense" class="bz-btn bz-glass !text-white hover:!bg-white/20"><i class="fa-solid fa-minus"></i>Expense</button>
      <button id="addOrder" class="bz-btn bz-glass !text-white hover:!bg-white/20"><i class="fa-solid fa-bag-shopping"></i>Order</button>
      <a href="receipts.html?snap=1" class="bz-btn bz-glass !text-white hover:!bg-white/20"><i class="fa-solid fa-camera"></i>Receipt</a>
    </div>
  </div>
</section>

<!-- ROW 1 -->
<div class="grid xl:grid-cols-12 gap-4 mt-4">
  <section class="bz-card xl:col-span-8 p-5 md:p-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div><div class="bz-label-xs">Cash flow</div><h3 class="text-lg font-extrabold mt-1" id="flowTitle">This month</h3></div>
      <div class="flex gap-6" id="flowFigs"></div>
    </div>
    <div class="h-[280px] mt-5"><canvas id="chart"></canvas></div>
  </section>
  <section class="bz-card xl:col-span-4 flex flex-col overflow-hidden">
    <div class="px-5 pt-5 pb-3 flex items-start justify-between"><div><div class="bz-label-xs">Today</div><h3 class="text-lg font-extrabold mt-1" id="todayTitle"></h3></div><a href="ledger.html" class="text-sm font-bold text-blue">Ledger</a></div>
    <div id="todayList" class="flex-1"></div>
    <div class="px-5 py-3.5 border-t border-[#F0F0EB] flex justify-between text-sm bg-[#FAFAF8]" id="todayFoot"></div>
  </section>
</div>

<!-- ROW 2 -->
<div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
  <section class="bz-card overflow-hidden"><div class="px-5 pt-5 pb-2 flex justify-between items-start"><div><div class="bz-label-xs">Credit</div><h3 class="text-lg font-extrabold mt-1">Who owes you</h3></div><span class="bz-figure text-lg" id="owedTotal"></span></div><div id="owed"></div></section>
  <section class="bz-card overflow-hidden"><div class="px-5 pt-5 pb-2 flex justify-between items-start"><div><div class="bz-label-xs">Orders</div><h3 class="text-lg font-extrabold mt-1">Coming up</h3></div><a href="orders.html" class="text-sm font-bold text-blue">All</a></div><div id="due"></div></section>
  <section class="bz-card overflow-hidden md:col-span-2 xl:col-span-1"><div class="px-5 pt-5 pb-2"><div class="bz-label-xs">Products</div><h3 class="text-lg font-extrabold mt-1">Best sellers</h3></div><div id="top" class="pb-2"></div></section>
</div>

<!-- ROW 3 -->
<div class="grid xl:grid-cols-12 gap-4 mt-4">
  <section class="bz-card xl:col-span-8 p-5 md:p-6">
    <div class="flex justify-between items-start"><div><div class="bz-label-xs">Receipts</div><h3 class="text-lg font-extrabold mt-1">Latest receipts</h3></div><a href="receipts.html" class="text-sm font-bold text-blue">All receipts</a></div>
    <div id="rcpts" class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4"></div>
  </section>
  <section class="relative overflow-hidden rounded-[20px] xl:col-span-4 min-h-[300px] text-white">
    <img src="{img('laptop_woman',800,900)}" alt="" class="absolute inset-0 w-full h-full object-cover">
    <div class="absolute inset-0" style="background:linear-gradient(180deg,rgba(14,17,23,.25),rgba(14,17,23,.92) 62%)"></div>
    <div class="relative h-full p-6 flex flex-col justify-end">
      <div class="bz-label-xs !text-white/60">Assistant</div>
      <h3 class="text-2xl font-extrabold mt-1 leading-tight">Ask Tallyo about your numbers</h3>
      <div class="flex flex-col gap-2 mt-4" id="asks"></div>
    </div>
  </section>
</div>

<!-- ROW 4 -->
<section class="bz-card p-5 md:p-6 mt-4"><div class="flex flex-wrap justify-between items-start gap-3"><div><div class="bz-label-xs">Spending</div><h3 class="text-lg font-extrabold mt-1">Where the money goes</h3></div><span class="text-sm text-muted font-semibold" id="spendNote"></span></div>
  <div class="mt-5 h-3 rounded-full overflow-hidden flex bg-paper" id="spendBar"></div>
  <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 mt-5" id="spendList"></div></section>
''', r'''
const HERO = ''' + json.dumps(HERO) + r''';
const hr = new Date().getHours(), $ = (id) => document.getElementById(id);
$("heroImg").src = HERO[new Date().getDate() % HERO.length];
$("today").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
$("hello").textContent = (hr < 12 ? "Good morning, " : hr < 17 ? "Good afternoon, " : "Good evening, ") + me.name.split(" ")[0];
$("todayTitle").textContent = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" });
if (param("welcome")) toast("Welcome to Slat. Record your first sale to get started.");
document.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => Slat.entryForm({ type: b.dataset.add, onSaved: load })));
$("addOrder").onclick = () => Slat.orderForm({}, load);
const ASKS = ["How did this week compare to last week?", "Which customer should I chase first?", "What should I restock?"];
$("asks").innerHTML = ASKS.map((q) => `<button data-q="${esc(q)}" class="bz-glass rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold hover:bg-white/20 flex items-center gap-2"><i class="fa-solid fa-arrow-right text-yellow text-xs"></i>${esc(q)}</button>`).join("");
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
  const fig = (l, v, sub) => `<div class="md:px-6 first:md:pl-0"><div class="bz-label-xs !text-white/50">${l}</div><div class="bz-figure text-xl md:text-2xl mt-1">${v}</div>${sub ? `<div class="text-xs text-white/50 mt-0.5">${sub}</div>` : ""}</div>`;
  $("heroFigs").innerHTML = fig("Expenses", moneyShort(T.expenses)) + fig("Profit", moneyShort(T.profit), T.sales ? T.margin.toFixed(0) + "% margin" : "") + fig("Owed to you", moneyShort(K.owedTotal), K.owedToYou.length ? K.owedToYou.length + " customers" : "") + fig("Open orders", String(K.orders.pending + K.orders.ready), K.orders.openValue ? moneyShort(K.orders.openValue) + " to collect" : "");
  // cash flow
  $("flowTitle").textContent = period === "today" ? "Last 14 days" : { week: "This week", month: "This month", year: "This year" }[period];
  const st = S.totals, f2 = (l, v, c) => `<div class="text-right"><div class="bz-label-xs flex items-center gap-1.5 justify-end"><i class="w-2 h-2 rounded-full" style="background:${c}"></i>${l}</div><div class="bz-figure text-lg mt-0.5">${v}</div></div>`;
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
      <span class="w-1.5 h-8 rounded-full shrink-0 ${e.type === "sale" ? "bg-blue" : "bg-yellow"}"></span>
      <span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(e.item)}</span><span class="block text-xs text-muted truncate">${[e.party, e.method].filter(Boolean).map(esc).join(" · ") || (e.type === "sale" ? "Sale" : "Expense")}</span></span>
      <span class="bz-figure text-sm ${e.type === "sale" ? "" : "text-muted"}">${e.type === "sale" ? "+" : "−"}${money(e.amount)}</span></button>`).join("")}</div>`
    : `<div class="px-5 py-8 text-center"><img src="${HERO[1]}" alt="" class="w-full h-32 object-cover rounded-2xl"><p class="font-bold mt-4">Nothing recorded today</p><p class="text-sm text-muted mt-1">Your first sale takes ten seconds.</p><button class="bz-btn bz-btn-primary bz-btn-sm mt-4" onclick="Slat.entryForm({type:'sale'})">Record a sale</button></div>`;
  const ts = rows.filter((e) => e.type === "sale").reduce((t, e) => t + e.amount, 0), tx = rows.filter((e) => e.type === "expense").reduce((t, e) => t + e.amount, 0);
  $("todayFoot").innerHTML = `<span class="text-muted font-semibold">In <b class="text-ink bz-num">${money(ts)}</b></span><span class="text-muted font-semibold">Out <b class="text-ink bz-num">${money(tx)}</b></span><span class="text-muted font-semibold">Net <b class="text-ink bz-num">${money(ts - tx)}</b></span>`;
  document.querySelectorAll("#todayList [data-e]").forEach((b) => (b.onclick = () => Slat.entryForm({ entry: rows.find((x) => x._id === b.dataset.e), onSaved: load })));
  // owed
  $("owedTotal").textContent = K.owedTotal ? money(K.owedTotal) : "";
  $("owed").innerHTML = K.owedToYou.length ? K.owedToYou.slice(0, 5).map((c) => `<div class="bz-row"><span class="w-9 h-9 rounded-full bg-[#F1F1EC] grid place-items-center text-sm font-extrabold">${esc((c.name[0] || "?").toUpperCase())}</span><span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(c.name)}</span><span class="block text-xs text-muted">${c.entries} unpaid ${c.entries === 1 ? "sale" : "sales"}</span></span><span class="bz-figure text-sm">${money(c.amount)}</span></div>`).join("")
    : `<p class="px-5 pb-5 pt-2 text-sm text-muted">No one owes you. Credit sales appear here until they're paid.</p>`;
  // due
  const due = K.orders.dueSoon;
  $("due").innerHTML = due.length ? due.slice(0, 5).map((o) => { const late = o.dueDate < now, d = new Date(o.dueDate);
    return `<a href="orders.html" class="bz-row hover:bg-[#FAFAF8]"><span class="w-11 shrink-0 rounded-xl border ${late ? "border-danger/30 bg-[#FFF5F5]" : "border-line"} text-center py-1"><span class="block text-[10px] font-bold uppercase ${late ? "text-danger" : "text-muted"}">${d.toLocaleString("en-GB", { month: "short" })}</span><span class="block font-extrabold leading-none">${d.getDate()}</span></span>
      <span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(o.customerName)}</span><span class="block text-xs ${late ? "text-danger font-bold" : "text-muted"}">${late ? "Overdue" : o.status === "ready" ? "Ready for pickup" : "Being prepared"}</span></span><span class="bz-figure text-sm">${moneyShort(o.total - o.deposit)}</span></a>`; }).join("")
    : `<p class="px-5 pb-5 pt-2 text-sm text-muted">${K.orders.pending + K.orders.ready ? `${K.orders.pending + K.orders.ready} open orders, none due in the next 3 days.` : "No open orders. Log one when a customer places an order."}</p>`;
  // best sellers
  const top = K.topItems.slice(0, 5), max = Math.max(1, ...top.map((x) => x.amount));
  $("top").innerHTML = top.length ? top.map((x, i) => `<div class="bz-row"><span class="w-6 text-sm font-extrabold ${i === 0 ? "text-blue" : "text-muted"}">${i + 1}</span><span class="flex-1 min-w-0"><span class="flex justify-between gap-3"><span class="font-bold text-sm truncate">${esc(x.name)}</span><span class="bz-figure text-sm">${moneyShort(x.amount)}</span></span><span class="block h-1.5 rounded-full bg-[#F1F1EC] mt-2 overflow-hidden"><span class="block h-full rounded-full ${i === 0 ? "bg-blue" : "bg-ink/70"} transition-[width] duration-1000" style="width:0" data-w="${(x.amount / max) * 100}"></span></span></span></div>`).join("")
    : `<p class="px-5 pb-5 pt-2 text-sm text-muted">Your top items show up once you record sales.</p>`;
  // receipts
  const rr = rc.slice(0, 4);
  $("rcpts").innerHTML = rr.length ? rr.map((r) => `<a href="receipts.html" class="group relative rounded-2xl overflow-hidden aspect-[3/4] bg-paper"><img src="${esc(r.url)}" alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"><div class="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent"></div>
      <div class="absolute left-3 right-3 bottom-3 text-white"><div class="text-xs text-white/70">${date(r.date)}</div><div class="font-bold text-sm truncate">${esc(r.vendor || "Unlabelled")}</div><div class="bz-figure text-sm">${r.amount ? money(r.amount) : "—"}</div></div></a>`).join("")
      + (rr.length < 4 ? `<a href="receipts.html?snap=1" class="rounded-2xl border-2 border-dashed border-line aspect-[3/4] grid place-items-center text-center text-muted hover:border-blue hover:text-blue"><span><i class="fa-solid fa-camera text-xl"></i><span class="block text-sm font-bold mt-2">Snap a receipt</span></span></a>` : "")
    : `<a href="receipts.html?snap=1" class="col-span-full relative rounded-2xl overflow-hidden h-44 group"><img src="${HERO[3]}" alt="" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"><div class="absolute inset-0 bg-gradient-to-r from-ink/90 to-ink/20"></div><div class="relative h-full p-5 flex flex-col justify-end text-white"><div class="font-extrabold text-lg">Keep every receipt</div><div class="text-sm text-white/70">Snap it with your phone. Tallyo reads the total for you.</div></div></a>`;
  // spending
  const cats = K.expenseCats, tot = cats.reduce((t, c) => t + c.amount, 0), shades = ["#0E0E10", "#3D2EFF", "#DDFF4A", "#8EA6FF", "#C9CCD4", "#E8E8E3"];
  $("spendNote").textContent = tot ? money(tot) + " spent" : "";
  $("spendBar").innerHTML = cats.slice(0, 6).map((c, i) => `<span style="width:${(c.amount / tot) * 100}%;background:${shades[i]}" title="${esc(c.name)}"></span>`).join("");
  $("spendList").innerHTML = cats.length ? cats.slice(0, 6).map((c, i) => `<div class="flex items-center gap-2.5 text-sm"><i class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:${shades[i]}"></i><span class="flex-1 truncate font-semibold">${esc(c.name)}</span><span class="bz-num text-muted font-semibold">${((c.amount / tot) * 100).toFixed(0)}%</span><span class="bz-figure">${moneyShort(c.amount)}</span></div>`).join("")
    : `<p class="text-sm text-muted col-span-full">Record expenses with a category to see where your money goes.</p>`;
  setTimeout(() => document.querySelectorAll("[data-w]").forEach((b) => (b.style.width = b.dataset.w + "%")), 150);
}
load();
''', extra='<script src="/vendor/chart.umd.min.js"></script><script src="../js/kit.js"></script>')
print("ok")
