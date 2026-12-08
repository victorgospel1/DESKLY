from base import *
SLAT = '<script src="../js/kit.js"></script>'
CHART = '<script src="/vendor/chart.umd.min.js"></script>'

# ================= DASHBOARD =================
app_page("app/dashboard.html", "Dashboard", "dashboard", '''
<div class="flex flex-wrap items-end justify-between gap-4">
  <div><p class="text-sm font-semibold text-muted" id="today"></p><h2 class="text-2xl font-extrabold tracking-tight mt-0.5" id="hello"></h2></div>
  <div class="flex flex-wrap gap-2">
    <button data-add="sale" class="bz-btn bz-btn-primary"><i class="fa-solid fa-plus"></i>Sale</button>
    <button data-add="expense" class="bz-btn bz-btn-yellow"><i class="fa-solid fa-minus"></i>Expense</button>
    <button id="addOrder" class="bz-btn bz-btn-ghost"><i class="fa-solid fa-bag-shopping"></i>Order</button>
    <a href="receipts.html?snap=1" class="bz-btn bz-btn-ghost"><i class="fa-solid fa-camera"></i>Receipt</a>
  </div>
</div>
<div id="setup" hidden class="mt-5 rounded-2xl bg-yellow-soft border border-[#F3DFA5] p-4 flex flex-wrap gap-3 items-center justify-between">
  <span class="text-[15px]"><b>Make Tallyo yours.</b> Add your logo, colour and bank details in your profile.</span><a href="profile.html" class="bz-btn bz-btn-dark bz-btn-sm">Open profile</a>
</div>
<div class="flex items-center justify-between mt-7"><div class="bz-seg" id="period"><button data-p="today">Today</button><button data-p="week">This week</button><button data-p="month" class="on">This month</button></div>
  <span class="text-sm text-muted hidden sm:inline" id="range"></span></div>
<div id="kpis" class="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mt-4">''' + ''.join('<div class="bz-panel p-5"><div class="bz-skel h-4 w-20"></div><div class="bz-skel h-8 w-32 mt-3"></div></div>' for _ in range(4)) + '''</div>
<div class="grid xl:grid-cols-[1.7fr_1fr] gap-4 mt-4">
  <section class="bz-panel p-5 md:p-6"><div class="flex flex-wrap justify-between items-center gap-3"><div><h3 class="font-extrabold text-lg">Money in and out</h3><p class="text-sm text-muted" id="chartsub"></p></div>
    <div class="flex gap-4 text-sm font-semibold"><span class="flex items-center gap-1.5"><i class="w-3 h-3 rounded-sm bg-blue"></i>Sales</span><span class="flex items-center gap-1.5"><i class="w-3 h-3 rounded-sm bg-yellow"></i>Expenses</span></div></div>
    <div class="h-[270px] mt-4"><canvas id="chart"></canvas></div></section>
  <section class="bz-panel overflow-hidden flex flex-col"><div class="flex justify-between items-center px-5 py-4 border-b border-line"><h3 class="font-extrabold">Orders due soon</h3><a href="orders.html" class="text-sm font-bold text-blue">All orders</a></div><div id="due" class="flex-1"></div></section>
</div>
<div class="grid lg:grid-cols-3 gap-4 mt-4">
  <section class="bz-panel overflow-hidden lg:col-span-2"><div class="flex justify-between items-center px-5 py-4 border-b border-line"><h3 class="font-extrabold">Recent entries</h3><a href="ledger.html" class="text-sm font-bold text-blue">Open ledger</a></div><div id="recent"></div></section>
  <div class="grid gap-4 content-start">
    <section class="bz-panel overflow-hidden"><div class="px-5 py-4 border-b border-line flex justify-between items-center"><h3 class="font-extrabold">Who owes you</h3><span class="font-extrabold bz-num" id="owedTotal"></span></div><div id="owed"></div></section>
    <button id="askAi" class="text-left rounded-2xl bg-ink text-white p-5 hover:bg-black transition group"><div class="flex items-center gap-3"><span class="w-10 h-10 rounded-xl bg-yellow text-ink grid place-items-center"><i class="fa-solid fa-comment-dots"></i></span><div><div class="font-extrabold">Ask Tallyo</div><div class="text-sm text-white/65">“How did this week compare to last week?”</div></div><i class="fa-solid fa-arrow-right ml-auto group-hover:translate-x-1 transition"></i></div></button>
  </div>
</div>
<div class="grid md:grid-cols-2 gap-4 mt-4">
  <section class="bz-panel p-5"><h3 class="font-extrabold">Best sellers</h3><div id="top" class="mt-4 space-y-3.5"></div></section>
  <section class="bz-panel p-5"><h3 class="font-extrabold">Where money goes</h3><div id="cats" class="mt-4 space-y-3.5"></div></section>
</div>''', r'''
const hr = new Date().getHours();
document.getElementById("today").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
document.getElementById("hello").textContent = (hr < 12 ? "Good morning, " : hr < 17 ? "Good afternoon, " : "Good evening, ") + me.name.split(" ")[0];
if (param("welcome")) toast("Welcome to Slat. Add your first sale to get started.");
if (!me.logoUrl || me.bannerColor === "#3D2EFF") document.getElementById("setup").hidden = false;
document.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => Slat.entryForm({ type: b.dataset.add, onSaved: load })));
document.getElementById("addOrder").onclick = () => Slat.orderForm({}, load);
document.getElementById("askAi").onclick = () => Slat.openChat();
let period = "month", chart;
document.getElementById("period").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; period = b.dataset.p;
  document.querySelectorAll("#period button").forEach((x) => x.classList.toggle("on", x === b)); load(); };
function rangeFor(p) { const n = new Date(); if (p === "today") { const d = new Date(n); d.setHours(0, 0, 0, 0); return { from: d.getTime() - 6 * 864e5, kpiFrom: d.getTime() }; }
  if (p === "week") { const d = new Date(n); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return { from: d.getTime(), kpiFrom: d.getTime() }; }
  const d = new Date(n.getFullYear(), n.getMonth(), 1).getTime(); return { from: d, kpiFrom: d }; }
const delta = (cur, prev, inv) => { if (!prev && !cur) return `<span class="text-xs text-muted">No earlier data</span>`; const p = BZ.pct(cur, prev), good = inv ? p <= 0 : p >= 0;
  return `<span class="text-xs font-bold ${good ? "text-blue" : "text-danger"}"><i class="fa-solid fa-arrow-${p >= 0 ? "up" : "down"} mr-0.5"></i>${Math.abs(p).toFixed(0)}%</span> <span class="text-xs text-muted">vs previous</span>`; };
async function load() {
  const r = rangeFor(period), now = Date.now();
  const [S, K, L] = await Promise.all([api.q("ledger:summary", { from: r.from, to: now }), period === "today" ? api.q("ledger:summary", { from: r.kpiFrom, to: now }) : null, api.q("ledger:list", { from: now - 60 * 864e5, to: now })]);
  const T = (K || S).totals, P = (K || S).previous;
  document.getElementById("range").textContent = period === "today" ? date(now) : date(S.range.from) + " – " + date(now);
  const card = (label, icon, val, sub, cls, ic) => `<div class="rounded-2xl p-5 ${cls}"><div class="flex items-center gap-2.5"><span class="w-9 h-9 rounded-xl grid place-items-center ${ic}"><i class="fa-solid ${icon}"></i></span><span class="text-sm font-bold opacity-80">${label}</span></div>
    <div class="text-[1.65rem] md:text-[1.9rem] font-extrabold tracking-tight mt-3 bz-num">${val}</div><div class="mt-1">${sub}</div></div>`;
  document.getElementById("kpis").innerHTML =
    card("Sales", "fa-arrow-trend-up", money(T.sales), delta(T.sales, P.sales).replace(/text-muted/g, "text-white/70").replace("text-blue", "text-yellow").replace("text-danger", "text-white"), "bg-blue text-white", "bg-white/15") +
    card("Expenses", "fa-wallet", money(T.expenses), delta(T.expenses, P.expenses, true), "bg-white border border-line", "bg-yellow-soft text-yellow-deep") +
    card("Profit", "fa-sack-dollar", money(T.profit), `<span class="text-xs text-white/60">${T.margin.toFixed(0)}% margin</span>`, "bg-ink text-white", "bg-white/10 text-yellow") +
    card("Owed to you", "fa-hand-holding-dollar", money(S.owedTotal), `<span class="text-xs text-muted">${S.owedToYou.length} customer${S.owedToYou.length === 1 ? "" : "s"}${S.youOweTotal ? ` · you owe ${moneyShort(S.youOweTotal)}` : ""}</span>`, "bg-white border border-line", "bg-blue-soft text-blue");
  // chart
  const labels = S.series.map((s) => S.monthlySeries ? new Date(s.label + "-01").toLocaleString("en-GB", { month: "short" }) : new Date(s.label).toLocaleDateString("en-GB", { day: "numeric", month: "short" }));
  document.getElementById("chartsub").textContent = period === "today" ? "Last 7 days" : period === "week" ? "This week, by day" : "This month, by day";
  Chart.defaults.font.family = '"Inter", sans-serif'; Chart.defaults.color = "#62656F";
  if (chart) chart.destroy();
  chart = new Chart(document.getElementById("chart"), { type: "bar", data: { labels, datasets: [{ label: "Sales", data: S.series.map((s) => s.sales), backgroundColor: "#3D2EFF", borderRadius: 6, maxBarThickness: 22 }, { label: "Expenses", data: S.series.map((s) => s.expenses), backgroundColor: "#DDFF4A", borderRadius: 6, maxBarThickness: 22 }] },
    options: { responsive: true, maintainAspectRatio: false, animation: { duration: 900, easing: "easeOutQuart" }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${money(c.parsed.y)}` } } },
      scales: { y: { ticks: { callback: (v) => moneyShort(v) }, grid: { color: "#EFEFEA" }, border: { display: false } }, x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } } } } });
  // due orders
  const due = S.orders.dueSoon;
  document.getElementById("due").innerHTML = due.length ? due.map((o) => { const late = o.dueDate < now; return `<a href="orders.html" class="flex items-center gap-3 px-5 py-3 border-b border-line/70 last:border-0 hover:bg-paper">
    <span class="w-10 h-10 rounded-xl grid place-items-center ${late ? "bg-[#FDECEC] text-danger" : "bg-yellow-soft text-yellow-deep"}"><i class="fa-solid fa-bag-shopping"></i></span>
    <div class="flex-1 min-w-0"><div class="font-bold truncate">${esc(o.customerName)}</div><div class="text-xs ${late ? "text-danger font-bold" : "text-muted"}">${late ? "Overdue · " : "Due "}${date(o.dueDate)}</div></div><span class="bz-chip bz-chip-${o.status}">${o.status}</span></a>`; }).join("")
    : `<div class="p-8 text-center text-sm text-muted"><div class="w-11 h-11 mx-auto rounded-xl bg-blue-soft text-blue grid place-items-center mb-3"><i class="fa-solid fa-check"></i></div>No orders due in the next 3 days.<br><span class="font-semibold text-ink">${S.orders.pending + S.orders.ready}</span> open orders in total.</div>`;
  // recent
  const rec = L.rows.slice(0, 7);
  document.getElementById("recent").innerHTML = rec.length ? rec.map((e) => `<button data-e="${e._id}" class="w-full text-left flex items-center gap-3 px-5 py-3 border-b border-line/70 last:border-0 hover:bg-paper">
    <span class="w-9 h-9 rounded-full grid place-items-center text-sm ${e.type === "sale" ? "bg-blue-soft text-blue" : "bg-yellow-soft text-yellow-deep"}"><i class="fa-solid ${e.type === "sale" ? "fa-plus" : "fa-minus"}"></i></span>
    <div class="flex-1 min-w-0"><div class="font-bold truncate">${esc(e.item)}</div><div class="text-xs text-muted truncate">${[date(e.date), e.party, e.method].filter(Boolean).map(esc).join(" · ")}</div></div>
    ${e.paid < e.amount ? `<span class="bz-chip bz-chip-credit">owes ${moneyShort(e.amount - e.paid)}</span>` : ""}<b class="bz-num ${e.type === "sale" ? "text-blue" : ""}">${e.type === "sale" ? "+" : "−"}${money(e.amount)}</b></button>`).join("")
    : empty("fa-book", "Your ledger is empty", "Add your first sale or expense. It takes ten seconds.", `<button class="bz-btn bz-btn-primary" onclick="Slat.entryForm({type:'sale'})">Add a sale</button>`);
  document.querySelectorAll("#recent [data-e]").forEach((b) => (b.onclick = () => Slat.entryForm({ entry: rec.find((x) => x._id === b.dataset.e), onSaved: load })));
  // owed
  document.getElementById("owedTotal").textContent = S.owedTotal ? money(S.owedTotal) : "";
  document.getElementById("owed").innerHTML = S.owedToYou.length ? S.owedToYou.slice(0, 5).map((c) => `<div class="flex items-center gap-3 px-5 py-3 border-b border-line/70 last:border-0"><span class="w-9 h-9 rounded-full bg-paper grid place-items-center font-extrabold text-sm">${esc((c.name[0] || "?").toUpperCase())}</span><div class="flex-1 min-w-0"><div class="font-bold truncate text-sm">${esc(c.name)}</div><div class="text-xs text-muted">${c.entries} unpaid</div></div><b class="bz-num text-sm">${money(c.amount)}</b></div>`).join("")
    : `<p class="p-5 text-sm text-muted">Nobody owes you. Credit sales show up here.</p>`;
  // bars
  const bars = (rows, el, color) => { const max = Math.max(1, ...rows.map((r) => r.amount));
    document.getElementById(el).innerHTML = rows.length ? rows.slice(0, 5).map((r) => `<div><div class="flex justify-between text-sm"><span class="font-semibold truncate pr-3">${esc(r.name)}</span><span class="bz-num text-muted font-semibold">${moneyShort(r.amount)}</span></div><div class="h-2 rounded-full bg-paper mt-1.5 overflow-hidden"><div class="h-full rounded-full transition-[width] duration-1000 ease-out" style="width:0;background:${color}" data-w="${(r.amount / max) * 100}"></div></div></div>`).join("") : `<p class="text-sm text-muted">Nothing recorded for this period yet.</p>`; };
  bars(S.topItems, "top", "#3D2EFF"); bars(S.expenseCats, "cats", "#DDFF4A");
  setTimeout(() => document.querySelectorAll("[data-w]").forEach((b) => (b.style.width = b.dataset.w + "%")), 120);
}
load();
''', extra=CHART + SLAT)

# ================= LEDGER =================
app_page("app/ledger.html", "Ledger", "ledger", '''
<div class="flex flex-wrap items-end justify-between gap-4">
  <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px] shadow-[0_10px_20px_-10px_rgba(21,23,31,.6)]"><i class="fa-solid fa-book"></i></span><div><h2 class="text-2xl font-extrabold tracking-tight">Ledger</h2><p class="text-muted">Every sale and expense, day by day.</p></div></div>
  <div class="flex flex-wrap gap-2"><button data-add="sale" class="bz-btn bz-btn-primary"><i class="fa-solid fa-plus"></i>Sale</button><button data-add="expense" class="bz-btn bz-btn-yellow"><i class="fa-solid fa-minus"></i>Expense</button><button id="csv" class="bz-btn bz-btn-ghost" title="Download CSV"><i class="fa-solid fa-download"></i></button></div>
</div>
<div class="flex flex-wrap items-center gap-2 mt-6">
  <select id="range" class="bz-input !w-auto" aria-label="Period"><option value="today">Today</option><option value="7">Last 7 days</option><option value="month" selected>This month</option><option value="lastmonth">Last month</option><option value="90">Last 3 months</option><option value="year">This year</option></select>
  <div class="bz-seg" id="kind"><button data-k="all" class="on">All</button><button data-k="sale">Sales</button><button data-k="expense">Expenses</button><button data-k="credit">Unpaid</button></div>
  <input id="q" class="bz-input sm:!w-64 sm:ml-auto" placeholder="Search item, customer, category" aria-label="Search">
</div>
<div id="limited" hidden class="mt-4 rounded-xl bg-yellow-soft px-4 py-3 text-sm flex flex-wrap justify-between gap-2 items-center"><span>Free plan shows the last 30 days. Your older entries are safe.</span><a href="billing.html" class="font-bold text-blue">Upgrade to see everything</a></div>
<div id="sum" class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4"></div>
<div id="list" class="mt-4 space-y-4"></div>''', r'''
document.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => Slat.entryForm({ type: b.dataset.add, onSaved: load })));
let rows = [], kind = "all";
document.getElementById("kind").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; kind = b.dataset.k; document.querySelectorAll("#kind button").forEach((x) => x.classList.toggle("on", x === b)); render(); };
document.getElementById("q").oninput = () => { SHOWN = 150; render(); }; document.getElementById("range").onchange = () => { SHOWN = 150; load(); };
function range() { const v = document.getElementById("range").value, n = new Date(), D = 864e5;
  if (v === "today") { const d = new Date(); d.setHours(0, 0, 0, 0); return [d.getTime(), Date.now()]; }
  if (v === "month") return [new Date(n.getFullYear(), n.getMonth(), 1).getTime(), Date.now()];
  if (v === "lastmonth") return [new Date(n.getFullYear(), n.getMonth() - 1, 1).getTime(), new Date(n.getFullYear(), n.getMonth(), 1).getTime() - 1];
  if (v === "year") return [new Date(n.getFullYear(), 0, 1).getTime(), Date.now()];
  return [Date.now() - Number(v) * D, Date.now()]; }
function filtered() { const q = document.getElementById("q").value.toLowerCase();
  return rows.filter((e) => (kind === "all" || (kind === "credit" ? e.paid < e.amount : e.type === kind)) && (!q || [e.item, e.party, e.category, e.method, e.note].join(" ").toLowerCase().includes(q))); }
let SHOWN = 150;
function render() {
  const list = filtered(), s = list.filter((e) => e.type === "sale"), x = list.filter((e) => e.type === "expense");
  const tot = (a) => a.reduce((t, e) => t + e.amount, 0), owed = s.reduce((t, e) => t + e.amount - e.paid, 0);
  const box = (l, v, cls = "") => `<div class="bz-panel px-4 py-3.5"><div class="text-xs font-bold text-muted">${l}</div><div class="text-xl font-extrabold bz-num mt-0.5 ${cls}">${v}</div></div>`;
  document.getElementById("sum").innerHTML = box("Sales", money(tot(s)), "text-blue") + box("Expenses", money(tot(x))) + box("Profit", money(tot(s) - tot(x))) + box("Unpaid by customers", money(owed), owed ? "text-yellow-deep" : "");
  const days = {}; list.slice(0, SHOWN).forEach((e) => { const k = new Date(e.date).toDateString(); (days[k] ??= []).push(e); });
  const el = document.getElementById("list");
  if (!rows.length) { el.innerHTML = `<div class="bz-panel">${empty("fa-book", "Nothing recorded in this period", "Add a sale or expense, or pick a different period.", `<button class="bz-btn bz-btn-primary" onclick="document.querySelector('[data-add=sale]').click()">Add a sale</button>`)}</div>`; return; }
  if (!list.length) { el.innerHTML = `<div class="bz-panel p-6 text-muted">No entries match.</div>`; return; }
  el.innerHTML = Object.entries(days).map(([d, es]) => { const ds = es.filter((e) => e.type === "sale").reduce((t, e) => t + e.amount, 0), dx = es.filter((e) => e.type === "expense").reduce((t, e) => t + e.amount, 0);
    return `<section class="bz-panel overflow-hidden"><div class="flex flex-wrap justify-between items-center gap-2 px-5 py-3 bg-[#FAFAF8] border-b border-line"><span class="flex items-center gap-3"><span class="w-10 h-10 rounded-full bg-white ring-1 ring-line grid place-content-center text-center leading-none"><span class="text-[9px] font-bold uppercase text-muted">${new Date(d).toLocaleDateString("en-GB", { month: "short" })}</span><span class="font-extrabold text-sm">${new Date(d).getDate()}</span></span><b>${new Date(d).toLocaleDateString("en-GB", { weekday: "long" })}</b></span>
      <span class="text-sm font-semibold bz-num"><span class="text-blue">+${money(ds)}</span> <span class="text-muted mx-1">·</span> −${money(dx)}</span></div>
      ${es.map((e) => `<div class="flex items-center gap-3 px-5 py-3 border-b border-line/70 last:border-0 hover:bg-paper cursor-pointer" data-e="${e._id}">
        <span class="w-9 h-9 shrink-0 rounded-full grid place-items-center text-sm ${e.type === "sale" ? "bg-blue-soft text-blue" : "bg-yellow-soft text-yellow-deep"}"><i class="fa-solid ${e.type === "sale" ? "fa-plus" : "fa-minus"}"></i></span>
        <div class="flex-1 min-w-0"><div class="font-bold truncate">${esc(e.item)}${e.qty ? ` <span class="text-muted font-semibold">× ${e.qty}</span>` : ""}</div>
          <div class="text-xs text-muted truncate">${[new Date(e.date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }), e.party, e.method, e.category].filter(Boolean).map(esc).join(" · ")}${e.byName ? ` · <span class="tl-by"><i class="fa-solid fa-user-tag"></i>by ${esc(e.byName)}</span>` : ""}${e.disputed ? ' · <span class="tl-disp"><i class="fa-solid fa-flag"></i>Disputed</span>' : ""}${e.receiptId ? ' · <i class="fa-solid fa-receipt"></i>' : ""}${e.orderId ? ' · <i class="fa-solid fa-bag-shopping"></i>' : ""}</div></div>
        ${e.paid < e.amount ? `<button class="bz-chip bz-chip-credit hover:ring-2 ring-yellow" data-pay="${e._id}" title="Record payment">owes ${money(e.amount - e.paid)}</button>` : ""}
        <b class="bz-num whitespace-nowrap ${e.type === "sale" ? "text-blue" : ""}">${e.type === "sale" ? "+" : "−"}${money(e.amount)}</b></div>`).join("")}</section>`; }).join("");
  if (list.length > SHOWN) { const more = document.createElement("div"); more.className = "ld-more"; more.innerHTML = `<span>Showing ${SHOWN.toLocaleString()} of ${list.length.toLocaleString()} entries</span><button type="button" class="bz-btn bz-btn-ghost"><i class="fa-solid fa-chevron-down"></i>Show ${Math.min(150, list.length - SHOWN)} more</button>`;
    more.querySelector("button").onclick = () => { const y = scrollY; SHOWN += 150; render(); scrollTo(0, y); }; el.appendChild(more); }
}
document.getElementById("list").onclick = (ev) => { const p = ev.target.closest("[data-pay]"); if (p) { ev.stopPropagation(); return Slat.payForm(rows.find((r) => r._id === p.dataset.pay), load); }
  const r = ev.target.closest("[data-e]"); if (r) Slat.entryForm({ entry: rows.find((x) => x._id === r.dataset.e), onSaved: load }); };
document.getElementById("csv").onclick = () => { const L = filtered(); if (!L.length) return toast("Nothing to download.", "err");
  const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const csv = ["Date,Type,Item,Qty,Amount,Paid,Balance,Customer/Supplier,Method,Category,Note,Recorded by,Disputed", ...L.map((e) => [BZ.dateInput(e.date), e.type, q(e.item), e.qty || "", e.amount, e.paid, e.amount - e.paid, q(e.party), e.method || "", q(e.category), q(e.note), q(e.byName), e.disputed ? "yes" : ""].join(","))].join("\n");
  BZ.download(new Blob(["\ufeff" + csv], { type: "text/csv" }), "tallyo-ledger.csv"); };
window.BZ_RELOAD = () => load();
async function load() { const [f, t] = range(); const r = await api.q("ledger:list", { from: f, to: t }); rows = r.rows; document.getElementById("limited").hidden = !r.limited; render(); }
load();
''', extra=SLAT)

# ================= ORDERS =================
app_page("app/orders.html", "Orders", "orders", '''
<div class="flex flex-wrap items-end justify-between gap-4">
  <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px] shadow-[0_10px_20px_-10px_rgba(21,23,31,.6)]"><i class="fa-solid fa-bag-shopping"></i></span><div><h2 class="text-2xl font-extrabold tracking-tight">Orders</h2><p class="text-muted">Who ordered what, what's paid, and what's due.</p></div></div>
  <button id="add" class="bz-btn bz-btn-primary"><i class="fa-solid fa-plus"></i>New order</button>
</div>
<div class="flex flex-wrap items-center gap-2 mt-6"><div class="bz-seg" id="view"><button data-v="open" class="on">Open</button><button data-v="delivered">Delivered</button><button data-v="cancelled">Cancelled</button></div>
  <input id="q" class="bz-input sm:!w-64 sm:ml-auto" placeholder="Search customer or item" aria-label="Search"></div>
<div id="board" class="mt-4"></div>''', r'''
let rows = [], view = "open";
document.getElementById("add").onclick = () => Slat.orderForm({}, load);
document.getElementById("view").onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; view = b.dataset.v; document.querySelectorAll("#view button").forEach((x) => x.classList.toggle("on", x === b)); render(); };
document.getElementById("q").oninput = render;
const now = Date.now();
function card(o) {
  const bal = o.total - o.deposit, late = o.dueDate && o.dueDate < now && o.status !== "delivered" && o.status !== "cancelled";
  const next = { pending: ["ready", "Mark ready", "fa-check"], ready: ["delivered", "Delivered", "fa-truck"] }[o.status];
  const msg = `Hello ${o.customerName}, ` + (o.status === "ready" ? `your order is ready.` : `about your order:`) + ` ${o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}. Total ${money(o.total)}` + (bal > 0 ? `, balance ${money(bal)}.` : `, fully paid.`) + ` Thank you, ${me.businessName}.`;
  return `<article class="bz-card p-4 flex flex-col gap-3" data-o="${o._id}">
    <div class="flex justify-between items-start gap-2"><div class="flex items-center gap-3 min-w-0"><span class="w-10 h-10 shrink-0 rounded-full bg-blue-soft text-blue grid place-items-center font-extrabold">${esc((o.customerName[0] || "?").toUpperCase())}</span><div class="min-w-0"><div class="font-extrabold truncate">${esc(o.customerName)}</div><div class="text-xs text-muted">${o.phone ? esc(o.phone) + " · " : ""}${date(o.createdAt)}</div></div></div><span class="bz-chip bz-chip-${late ? "overdue" : o.status}">${late ? "overdue" : o.status}</span></div>
    <ul class="text-sm space-y-1">${o.items.map((i) => `<li class="flex justify-between gap-2"><span class="truncate">${i.qty} × ${esc(i.name)}</span><span class="bz-num text-muted">${money(i.qty * i.price)}</span></li>`).join("")}</ul>
    ${o.note ? `<p class="text-xs text-muted bg-paper rounded-lg px-2.5 py-1.5">${esc(o.note)}</p>` : ""}
    <div class="grid grid-cols-3 gap-2 text-center text-xs rounded-xl bg-paper p-2"><div><div class="text-muted font-semibold">Total</div><b class="bz-num text-sm">${moneyShort(o.total)}</b></div><div><div class="text-muted font-semibold">Paid</div><b class="bz-num text-sm">${moneyShort(o.deposit)}</b></div><div><div class="text-muted font-semibold">Balance</div><b class="bz-num text-sm ${bal > 0 ? "text-yellow-deep" : "text-blue"}">${moneyShort(bal)}</b></div></div>
    <div class="flex items-center justify-between text-xs ${late ? "text-danger font-bold" : "text-muted font-semibold"}"><span>${o.dueDate ? (late ? "Was due " : "Due ") + date(o.dueDate) : "No due date"}</span></div>
    <div class="flex gap-2 mt-auto">
      ${next ? `<button class="bz-btn ${next[0] === "delivered" ? "bz-btn-primary" : "bz-btn-dark"} bz-btn-sm flex-1" data-next="${next[0]}"><i class="fa-solid ${next[2]}"></i>${next[1]}</button>` : ""}
      ${o.phone ? `<a class="bz-btn bz-btn-ghost bz-btn-sm" target="_blank" rel="noopener" href="${Slat.wa(o.phone, msg)}" aria-label="WhatsApp customer"><i class="fa-brands fa-whatsapp"></i></a>` : ""}
      ${o.status !== "delivered" && o.status !== "cancelled" ? `<button class="bz-btn bz-btn-ghost bz-btn-sm" data-edit aria-label="Edit"><i class="fa-solid fa-pen"></i></button><button class="bz-btn bz-btn-ghost bz-btn-sm" data-cancel aria-label="Cancel order" title="Cancel order"><i class="fa-solid fa-ban"></i></button>` : `<button class="bz-btn bz-btn-danger bz-btn-sm" data-del aria-label="Delete"><i class="fa-solid fa-trash"></i></button>`}
    </div></article>`;
}
function render() {
  const q = document.getElementById("q").value.toLowerCase(), el = document.getElementById("board");
  const match = (o) => !q || (o.customerName + " " + o.items.map((i) => i.name).join(" ")).toLowerCase().includes(q);
  if (!rows.length) { el.innerHTML = `<div class="bz-panel">${empty("fa-bag-shopping", "No orders yet", "Log orders as customers place them. When you deliver, Tallyo adds the sale to your ledger.", `<button class="bz-btn bz-btn-primary" onclick="document.getElementById('add').click()">New order</button>`)}</div>`; return; }
  if (view === "open") {
    const col = (st, title, hint) => { const list = rows.filter((o) => o.status === st && match(o)).sort((a, b) => (a.dueDate || 9e15) - (b.dueDate || 9e15));
      return `<div><div class="flex items-center gap-2 mb-3"><h3 class="font-extrabold">${title}</h3><span class="bz-chip">${list.length}</span><span class="text-xs text-muted ml-auto">${hint}</span></div><div class="space-y-3">${list.map(card).join("") || `<div class="rounded-2xl border-2 border-dashed border-line p-6 text-center text-sm text-muted">Nothing here</div>`}</div></div>`; };
    el.innerHTML = `<div class="grid md:grid-cols-2 gap-5">${col("pending", "Pending", "Being prepared")}${col("ready", "Ready", "Waiting for pickup or delivery")}</div>`;
  } else { const list = rows.filter((o) => o.status === view && match(o));
    el.innerHTML = list.length ? `<div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">${list.map(card).join("")}</div>` : `<div class="bz-panel p-6 text-muted">No ${view} orders.</div>`; }
}
document.getElementById("board").onclick = async (ev) => {
  const a = ev.target.closest("[data-o]"); if (!a) return; const o = rows.find((x) => x._id === a.dataset.o);
  try {
    if (ev.target.closest("[data-edit]")) return Slat.orderForm(o, load);
    if (ev.target.closest("[data-cancel]")) { if (await BZ.confirm("Cancel this order?", { ok: "Cancel order" })) { await api.m("orders:setStatus", { id: o._id, status: "cancelled" }); toast("Order cancelled"); load(); } return; }
    if (ev.target.closest("[data-del]")) { if (await BZ.confirm("Delete this order? Any sale it created stays in your ledger.")) { await api.m("orders:remove", { id: o._id }); load(); } return; }
    const n = ev.target.closest("[data-next]"); if (!n) return;
    if (n.dataset.next === "ready") { await api.m("orders:setStatus", { id: o._id, status: "ready" }); toast("Marked ready"); return load(); }
    const bal = o.total - o.deposit;
    const m = modal(`<form class="p-6 space-y-4"><h3 class="text-xl font-extrabold">Deliver order</h3><p class="text-sm text-muted">This adds a <b class="text-ink">${money(o.total)}</b> sale for ${esc(o.customerName)} to your ledger.</p>
      <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="dv-p">Balance paid now (₦)</label><input id="dv-p" type="number" min="0" step="any" class="bz-input" value="${bal}"></div>
      <div><label class="bz-label" for="dv-m">Paid by</label><select id="dv-m" class="bz-input"><option value="">—</option>${Slat.METHODS.map((x) => `<option>${x}</option>`).join("")}</select></div></div>
      <p class="bz-help">Anything left unpaid is tracked as money owed to you.</p>
      <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Mark delivered</button></div></form>`);
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => {
      await api.m("orders:setStatus", { id: o._id, status: "delivered", paidNow: Number(m.el.querySelector("#dv-p").value) || 0, method: m.el.querySelector("#dv-m").value || undefined });
      m.close(); toast("Delivered and added to your ledger"); load(); }); };
  } catch (err) { toast(err.message, "err"); }
};
window.BZ_RELOAD = () => load();
async function load() { rows = await api.q("orders:list"); render(); }
load();
''', extra=SLAT)
print("ok")
