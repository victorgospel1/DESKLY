from base import *

QUICK = [("document.html?kind=invoice","fa-file-invoice","Invoice","#2D5BFF"),("document.html?kind=receipt","fa-receipt","Receipt","#1F44D6"),("document.html?kind=quotation","fa-file-lines","Quotation","#4C74FF"),
         ("expenses.html?new=1","fa-wallet","Expense","#4C74FF"),("sheets.html","fa-table-cells","Spreadsheet","#2D5BFF"),("ai-writer.html","fa-pen-nib","AI caption","#C77A12")]
TOOLS = [("analytics.html","fa-chart-line","Analytics","#2D5BFF","#E7EDFF"),("sheets.html","fa-table-cells","Spreadsheets","#2D5BFF","#E7EDFF"),("image-tools.html","fa-image","Photo studio","#1F44D6","#E7EDFF"),
         ("contracts.html","fa-file-signature","Contracts","#1F44D6","#E7EDFF"),("link-page.html","fa-link","Link page","#4C74FF","#E7EDFF"),("qr.html","fa-qrcode","QR codes","#C77A12","#FFF3D1"),("pdf-tools.html","fa-file-pdf","PDF tools","#4C74FF","#FFF3D1"),("customers.html","fa-users","Customers","#5F6683","#EEF0F6")]

app_page("app/dashboard.html", "Dashboard", "dashboard", '''
<div class="flex flex-wrap items-end justify-between gap-4">
  <div><p class="text-sm font-semibold text-violet" id="today"></p><h2 class="font-display font-extrabold text-3xl md:text-4xl mt-0.5" id="hello"></h2></div>
  <div class="flex flex-wrap gap-2">
    <a href="document.html?kind=invoice" class="bz-btn bz-btn-primary !rounded-full"><i class="fa-solid fa-plus"></i>New invoice</a>
    <a href="sheets.html" class="bz-btn !rounded-full !bg-green !text-white"><i class="fa-solid fa-table-cells"></i>Spreadsheet</a>
  </div>
</div>

<div id="setup" hidden class="mt-5 p-4 rounded-2xl bg-sun-soft border border-sun/40 flex flex-wrap gap-3 items-center justify-between">
  <div class="flex items-center gap-3"><span class="w-10 h-10 rounded-xl bg-sun text-navy grid place-items-center"><i class="fa-solid fa-store"></i></span><div><b>Finish your business profile.</b> <span class="text-ink/70">Add your logo and bank details so they show on every invoice.</span></div></div>
  <a href="settings.html" class="bz-btn !bg-navy !text-white bz-btn-sm !rounded-full">Add details</a>
</div>

<div id="kpis" class="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mt-6">''' + ''.join('<div class="rounded-[22px] p-5 bg-white border border-line"><div class="bz-skel h-4 w-20"></div><div class="bz-skel h-8 w-32 mt-3"></div><div class="bz-skel h-8 w-full mt-4"></div></div>' for _ in range(4)) + '''</div>

<div class="grid xl:grid-cols-3 gap-4 mt-4">
  <section class="bz-panel !rounded-[22px] p-5 md:p-6 xl:col-span-2">
    <div class="flex flex-wrap items-center justify-between gap-3"><div><h3 class="font-display font-bold text-lg">Money in vs money out</h3><p class="text-sm text-muted">Last 30 days</p></div>
      <div class="flex gap-3 text-sm"><span class="flex items-center gap-1.5"><i class="w-3 h-3 rounded-full bg-cobalt"></i>Sales</span><span class="flex items-center gap-1.5"><i class="w-3 h-3 rounded-full bg-sun"></i>Expenses</span></div></div>
    <div class="mt-4 h-[260px]"><canvas id="chart"></canvas></div>
  </section>
  <div class="grid gap-4">
    <section class="rounded-[22px] p-5 text-white relative overflow-hidden" style="background:linear-gradient(135deg,#1F44D6,#2D5BFF)" id="goal"></section>
    <section class="bz-panel !rounded-[22px] p-5"><h3 class="font-display font-bold">Quick create</h3>
      <div class="grid grid-cols-3 gap-2 mt-3">''' + ''.join(f'<a href="{h}" class="group rounded-2xl p-3 text-center hover:-translate-y-1 transition" style="background:{c}14"><span class="w-10 h-10 mx-auto rounded-xl grid place-items-center text-white group-hover:rotate-[-8deg] transition" style="background:{c}"><i class="fa-solid {i}"></i></span><div class="text-xs font-semibold mt-2">{t}</div></a>' for h,i,t,c in QUICK) + '''</div></section>
  </div>
</div>

<div class="grid xl:grid-cols-3 gap-4 mt-4">
  <section class="bz-panel !rounded-[22px] overflow-hidden xl:col-span-2">
    <div class="flex items-center justify-between px-5 py-4 border-b border-line"><h3 class="font-display font-bold">Recent documents</h3><a href="files.html" class="text-sm text-cobalt font-semibold">See all</a></div>
    <div id="recent"></div>
  </section>
  <section class="bz-panel !rounded-[22px] overflow-hidden">
    <div class="flex items-center justify-between px-5 py-4 border-b border-line"><h3 class="font-display font-bold">Who owes you</h3><a href="analytics.html#customers" class="text-sm text-cobalt font-semibold">Details</a></div>
    <div id="owing"></div>
  </section>
</div>

<div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
  <section class="bz-panel !rounded-[22px] p-5"><div class="flex justify-between items-center"><h3 class="font-display font-bold">Best sellers this month</h3><i class="fa-solid fa-crown text-sun"></i></div><div id="top" class="mt-4 space-y-3"></div></section>
  <section class="bz-panel !rounded-[22px] p-5"><div class="flex justify-between items-center"><h3 class="font-display font-bold">Spreadsheets</h3><a href="sheets.html" class="text-sm text-green font-semibold">All sheets</a></div><div id="sheets" class="mt-3"></div></section>
  <a href="ai-writer.html" class="relative rounded-[22px] overflow-hidden min-h-[220px] group block md:col-span-2 xl:col-span-1">
    <img src="''' + img('laptop_woman',700,500) + '''" alt="" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700">
    <div class="absolute inset-0" style="background:linear-gradient(160deg,rgba(255,79,163,.85),rgba(16,22,51,.9))"></div>
    <div class="relative p-5 text-white h-full flex flex-col justify-end"><span class="w-10 h-10 rounded-xl bg-white/20 grid place-items-center"><i class="fa-solid fa-pen-nib"></i></span>
      <h3 class="font-display font-bold text-xl mt-3">Need a caption for today's post?</h3><p class="text-white/80 text-sm mt-1" id="aitip"></p>
      <span class="inline-flex items-center gap-1.5 font-semibold text-sm mt-3">Open AI writer <i class="fa-solid fa-arrow-right text-xs group-hover:translate-x-1 transition"></i></span></div>
  </a>
</div>

<section class="mt-8">
  <h3 class="font-display font-bold text-lg mb-3">All tools</h3>
  <div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">''' + ''.join(f'<a href="{h}" class="bz-panel !rounded-2xl p-4 group"><span class="w-10 h-10 rounded-xl grid place-items-center group-hover:scale-110 group-hover:rotate-[-6deg] transition" style="background:{bg};color:{c}"><i class="fa-solid {i}"></i></span><div class="font-semibold mt-2.5 text-sm">{t}</div></a>' for h,i,t,c,bg in TOOLS) + '''</div>
</section>''', r'''
const hr = new Date().getHours();
document.getElementById("today").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
document.getElementById("hello").textContent = (hr < 12 ? "Good morning, " : hr < 17 ? "Good afternoon, " : "Good evening, ") + me.name.split(" ")[0] + " 👋";
document.getElementById("aitip").textContent = `${me.freeLeft.ai} free AI uses left today.`;
if (param("welcome")) toast("Account created. You have " + me.credits + " free credits to try the AI tools.");

const DAY = 864e5, now = new Date(), monthFrom = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
const [M, L, docs, biz, sheets] = await Promise.all([
  api.q("analytics:report", { from: monthFrom, to: Date.now() }),
  api.q("analytics:report", { from: Date.now() - 29 * DAY, to: Date.now() }),
  api.q("documents:list", {}), api.q("business:get"), api.q("sheets:list"),
]);
if (!biz || !biz.bankName || !biz.logoUrl) document.getElementById("setup").hidden = false;

// KPI cards with sparklines
const spark = (vals, color) => { const max = Math.max(1, ...vals), w = 120, h = 34, step = w / Math.max(1, vals.length - 1);
  const pts = vals.map((v, i) => `${(i * step).toFixed(1)},${(h - (v / max) * (h - 4) - 2).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" class="w-full h-9 mt-3" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`; };
const last14 = L.series.slice(-14);
const pill = (cur, prev, invert) => { if (!prev && !cur) return `<span class="text-xs opacity-75">No data last month</span>`; const p = BZ.pct(cur, prev), good = invert ? p <= 0 : p >= 0;
  return `<span class="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-white/20"><i class="fa-solid fa-arrow-${p >= 0 ? "up" : "down"}"></i>${Math.abs(p).toFixed(0)}%</span> <span class="text-xs opacity-75">vs last month</span>`; };
const T = M.totals, P = M.previous;
const card = (label, icon, val, sub, bg, fg, sp) => `<div class="rounded-[22px] p-5 relative overflow-hidden hover:-translate-y-1 transition" style="background:${bg};color:${fg}">
  <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10" aria-hidden="true"></div>
  <div class="flex items-center gap-2.5 relative"><span class="w-9 h-9 rounded-xl bg-white/20 grid place-items-center"><i class="fa-solid ${icon}"></i></span><span class="text-sm font-semibold opacity-90">${label}</span></div>
  <div class="font-display font-extrabold text-2xl md:text-[1.9rem] mt-3 bz-num relative">${val}</div><div class="mt-1 relative">${sub}</div>${sp}</div>`;
document.getElementById("kpis").innerHTML =
  card("Sales this month", "fa-arrow-trend-up", money(T.revenue), pill(T.revenue, P.revenue), "#2D5BFF", "#fff", spark(last14.map((s) => s.revenue), "rgba(255,255,255,.9)")) +
  card("Expenses", "fa-wallet", money(T.expenses), pill(T.expenses, P.expenses, true), "#FFC23D", "#101633", spark(last14.map((s) => s.expenses), "rgba(16,22,51,.7)")) +
  card("Profit", "fa-sack-dollar", money(T.profit), pill(T.profit, P.profit), T.profit < 0 ? "#D92D20" : "#1F44D6", "#fff", spark(last14.map((s) => s.revenue - s.expenses), "rgba(255,255,255,.9)")) +
  card("Owed to you", "fa-hand-holding-dollar", money(T.outstanding), `<span class="text-xs opacity-75">${M.customers.owing.length} customer${M.customers.owing.length === 1 ? "" : "s"} owing</span>`, "#101633", "#fff", `<div class="mt-3 h-9 flex items-end text-xs font-semibold opacity-80"><a href="analytics.html#customers" class="underline">See who owes you</a></div>`);

// Main chart
Chart.defaults.font.family = "Figtree, sans-serif"; Chart.defaults.color = "#5F6683";
const ctx = document.getElementById("chart").getContext("2d");
const grad = (c1) => { const g = ctx.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, c1 + "55"); g.addColorStop(1, c1 + "00"); return g; };
new Chart(ctx, { type: "line", data: { labels: L.series.map((s) => new Date(s.label).toLocaleDateString("en-GB", { day: "numeric", month: "short" })),
  datasets: [{ label: "Sales", data: L.series.map((s) => s.revenue), borderColor: "#2D5BFF", backgroundColor: grad("#2D5BFF"), fill: true, tension: .35, pointRadius: 0, borderWidth: 2.5 },
             { label: "Expenses", data: L.series.map((s) => s.expenses), borderColor: "#FFC23D", backgroundColor: grad("#FFC23D"), fill: true, tension: .35, pointRadius: 0, borderWidth: 2.5 }] },
  options: { responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, animation: { duration: 1400, easing: "easeOutQuart" },
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${money(c.parsed.y)}` } } },
    scales: { y: { ticks: { callback: (v) => moneyShort(v) }, grid: { color: "#EEF0F6" }, border: { display: false } }, x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } } } } });

// Goal ring
const G = M.goal, gEl = document.getElementById("goal"), monthName = new Date(G.month + "-01").toLocaleString("en-GB", { month: "long" });
if (G.salesTarget) {
  const pct = Math.min(100, Math.round((G.sales / G.salesTarget) * 100)), C = 2 * Math.PI * 48;
  gEl.innerHTML = `<div class="absolute -right-8 -bottom-10 w-32 h-32 bg-white/10 bz-blob"></div><div class="flex items-center gap-5 relative">
    <svg viewBox="0 0 110 110" class="w-28 h-28 shrink-0 -rotate-90"><circle cx="55" cy="55" r="48" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="11"/>
      <circle id="ring" cx="55" cy="55" r="48" fill="none" stroke="#FFC23D" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="transition:stroke-dashoffset 1.6s cubic-bezier(.16,1,.3,1)"/></svg>
    <div><div class="text-sm opacity-85">${monthName} sales goal</div><div class="font-display font-extrabold text-4xl">${pct}%</div><div class="text-sm opacity-85 bz-num">${moneyShort(G.sales)} of ${moneyShort(G.salesTarget)}</div></div></div>`;
  requestAnimationFrame(() => setTimeout(() => (document.getElementById("ring").style.strokeDashoffset = C * (1 - pct / 100)), 120));
} else gEl.innerHTML = `<div class="absolute -right-8 -bottom-10 w-32 h-32 bg-white/10 bz-blob"></div><div class="relative"><span class="w-10 h-10 rounded-xl bg-white/20 grid place-items-center"><i class="fa-solid fa-bullseye"></i></span>
  <h3 class="font-display font-bold text-xl mt-3">Set a goal for ${monthName}</h3><p class="text-sm opacity-85 mt-1">Pick a sales target and watch the ring fill up as you sell.</p>
  <a href="analytics.html#goals" class="bz-btn !bg-white !text-violet bz-btn-sm !rounded-full mt-4">Set goal</a></div>`;

// Recent documents
const KIND = { invoice: ["fa-file-invoice", "#2D5BFF"], receipt: ["fa-receipt", "#1F44D6"], quotation: ["fa-file-lines", "#4C74FF"] };
const recent = docs.slice(0, 6);
document.getElementById("recent").innerHTML = recent.length ? `<div class="divide-y divide-line">` + recent.map((d) => `<a href="document.html?id=${d._id}" class="flex items-center gap-3 px-5 py-3 hover:bg-paper">
  <span class="w-10 h-10 shrink-0 rounded-xl grid place-items-center text-white" style="background:${KIND[d.kind][1]}"><i class="fa-solid ${KIND[d.kind][0]}"></i></span>
  <div class="min-w-0 flex-1"><div class="font-semibold truncate">${esc(d.customerName)}</div><div class="text-xs text-muted">${esc(d.number)} · ${date(d.issueDate)}</div></div>
  <div class="text-right"><div class="font-semibold bz-num">${money(d.total)}</div><span class="bz-chip bz-chip-${d.status}">${d.status}</span></div></a>`).join("") + `</div>`
  : empty("fa-file-invoice", "No documents yet", "Create your first invoice or receipt. It takes about a minute.", `<a href="document.html?kind=invoice" class="bz-btn bz-btn-primary !rounded-full">Create invoice</a>`);

// Owing
const AV = ["#2D5BFF", "#4C74FF", "#2D5BFF", "#1F44D6", "#4C74FF", "#C77A12"];
const ow = M.customers.owing;
document.getElementById("owing").innerHTML = ow.length ? ow.slice(0, 6).map((c, i) => `<div class="flex items-center gap-3 px-5 py-3 border-b border-line/70 last:border-0">
  <span class="w-9 h-9 rounded-full grid place-items-center text-white font-bold text-sm" style="background:${AV[i % AV.length]}">${esc(c.name[0] || "?").toUpperCase()}</span>
  <div class="flex-1 min-w-0"><div class="font-semibold truncate text-sm">${esc(c.name)}</div><div class="text-xs text-muted">${c.invoices} invoice${c.invoices > 1 ? "s" : ""}</div></div><b class="bz-num text-amber-owe text-sm">${money(c.amount)}</b></div>`).join("")
  : `<div class="p-6 text-center"><span class="w-12 h-12 mx-auto rounded-full bg-green-soft text-green grid place-items-center text-lg"><i class="fa-solid fa-face-smile"></i></span><p class="text-sm text-muted mt-3">Nobody owes you right now.</p></div>`;

// Top products
const tp = M.products.slice(0, 5), maxR = Math.max(1, ...tp.map((p) => p.revenue)), BC = ["#2D5BFF", "#2D5BFF", "#4C74FF", "#4C74FF", "#1F44D6"];
document.getElementById("top").innerHTML = tp.length ? tp.map((p, i) => `<div><div class="flex justify-between text-sm"><span class="font-semibold truncate pr-3">${esc(p.name)}</span><span class="bz-num text-muted">${moneyShort(p.revenue)}</span></div>
  <div class="h-2.5 rounded-full bg-paper mt-1.5 overflow-hidden"><div class="h-full rounded-full transition-all duration-1000" style="width:0;background:${BC[i]}" data-w="${(p.revenue / maxR) * 100}"></div></div></div>`).join("")
  : `<p class="text-sm text-muted">Sales by product appear here once you send invoices or receipts.</p>`;
setTimeout(() => document.querySelectorAll("#top [data-w]").forEach((b) => (b.style.width = b.dataset.w + "%")), 200);

// Sheets
document.getElementById("sheets").innerHTML = sheets.length ? sheets.slice(0, 4).map((s, i) => `<a href="sheet.html?id=${s._id}" class="flex items-center gap-3 py-2.5 border-b border-line/70 last:border-0 group">
  <span class="w-9 h-9 rounded-lg grid place-items-center text-white text-sm" style="background:${BC[i % BC.length]}"><i class="fa-solid fa-table-cells"></i></span>
  <div class="flex-1 min-w-0"><div class="font-semibold text-sm truncate group-hover:text-green">${esc(s.title)}</div><div class="text-xs text-muted">Edited ${date(s.updatedAt)}</div></div><i class="fa-solid fa-chevron-right text-xs text-muted"></i></a>`).join("")
  : `<p class="text-sm text-muted">Track stock, budgets or salaries with ready-made templates.</p><a href="sheets.html" class="bz-btn !bg-green !text-white bz-btn-sm !rounded-full mt-3">Create a spreadsheet</a>`;
''', extra='<script src="/vendor/chart.umd.min.js"></script>')
print("dash ok")
