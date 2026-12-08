from base import *

app_page("app/analytics.html", "Business analytics", "analytics", '''
<div class="flex flex-wrap items-end justify-between gap-3">
  <div><h2 class="font-display font-bold text-2xl">Business analytics</h2><p class="text-muted" id="rangeText">Loading…</p></div>
  <div class="flex flex-wrap gap-2 items-end">
    <select id="range" class="bz-input !w-auto" aria-label="Date range">
      <option value="month">This month</option><option value="lastmonth">Last month</option><option value="30">Last 30 days</option>
      <option value="90">Last 3 months</option><option value="year">This year</option><option value="custom">Custom range</option></select>
    <div id="custom" class="hidden gap-2"><input type="date" id="cf" class="bz-input !w-auto" aria-label="From"><input type="date" id="ct" class="bz-input !w-auto" aria-label="To"><button id="capply" class="bz-btn bz-btn-ghost">Apply</button></div>
  </div>
</div>
<div id="limited" hidden class="mt-4 p-3.5 rounded-xl bg-amber-wash border border-[#efd9b0] text-sm flex flex-wrap gap-3 justify-between items-center"><span>Free plan shows the last 30 days. Upgrade to Pro to see your full history.</span><a href="billing.html" class="bz-btn bz-btn-primary bz-btn-sm">Upgrade</a></div>
<nav class="flex gap-1 mt-6 border-b border-line bz-scroll-x" id="tabs" aria-label="Analytics sections">
''' + ''.join(f'<a href="#{k}" data-t="{k}" class="px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 border-transparent text-muted hover:text-ink">{l}</a>' for k,l in [("overview","Overview"),("sales","Sales"),("expenses","Expenses"),("profit","Profit & loss"),("customers","Customers"),("products","Products"),("goals","Goals"),("reports","Reports"),("insights","AI insights")]) + '''
</nav>
<div id="view" class="mt-6"><div class="bz-skel h-64 w-full"></div></div>''', r'''
const $ = (s) => document.querySelector(s);
const DAY = 864e5; let R = null, range = { from: 0, to: 0 }; const charts = [];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
Chart.defaults.font.family = "Figtree, sans-serif"; Chart.defaults.color = "#5B6B66";
function calcRange(v) {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth();
  if (v === "month") return { from: new Date(y, m, 1).getTime(), to: Date.now() };
  if (v === "lastmonth") return { from: new Date(y, m - 1, 1).getTime(), to: new Date(y, m, 1).getTime() - 1 };
  if (v === "year") return { from: new Date(y, 0, 1).getTime(), to: Date.now() };
  if (v === "custom") return { from: BZ.fromDateInput($("#cf").value) || Date.now() - 30 * DAY, to: (BZ.fromDateInput($("#ct").value) || Date.now()) + DAY / 2 };
  return { from: Date.now() - Number(v) * DAY, to: Date.now() };
}
$("#range").onchange = () => { const c = $("#range").value === "custom"; $("#custom").classList.toggle("hidden", !c); $("#custom").classList.toggle("flex", c); if (!c) load(); };
$("#capply").onclick = load;
$("#cf").value = BZ.dateInput(Date.now() - 30 * DAY); $("#ct").value = BZ.dateInput();
window.addEventListener("hashchange", render);

async function load() {
  range = calcRange($("#range").value);
  $("#view").innerHTML = `<div class="bz-skel h-64 w-full"></div>`;
  try { R = await api.q("analytics:report", range); } catch (e) { $("#view").innerHTML = `<p class="text-danger">${esc(e.message)}</p>`; return; }
  $("#rangeText").textContent = date(R.range.from) + " to " + date(Math.min(R.range.to, Date.now()));
  $("#limited").hidden = !R.range.limited;
  render();
}
const tab = () => (location.hash.slice(1) || "overview");
const kpi = (label, val, sub = "", tone = "") => `<div class="bz-panel p-4 md:p-5"><div class="text-sm text-muted">${label}</div><div class="font-display font-bold text-xl md:text-2xl mt-1 bz-num ${tone}">${val}</div><div class="text-xs mt-1 min-h-[1rem]">${sub}</div></div>`;
const change = (cur, prev, invert) => { if (!prev && !cur) return '<span class="text-muted">No data in the previous period</span>';
  const p = BZ.pct(cur, prev), good = invert ? p <= 0 : p >= 0; return `<span class="font-semibold ${good ? "text-ledger" : "text-danger"}">${p >= 0 ? "+" : ""}${p.toFixed(0)}%</span> <span class="text-muted">vs previous period</span>`; };
const panel = (title, inner, cls = "") => `<section class="bz-panel bz-panel-pad ${cls}"><h3 class="font-semibold">${title}</h3>${inner}</section>`;
const canvas = (id, h = 260) => `<div class="mt-4" style="height:${h}px"><canvas id="${id}"></canvas></div>`;
const lbl = (s) => R.monthlySeries ? new Date(s + "-01").toLocaleString("en-GB", { month: "short", year: "2-digit" }) : new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
function chart(id, cfg) { const el = document.getElementById(id); if (el) charts.push(new Chart(el, cfg)); }
const axisMoney = { ticks: { callback: (v) => moneyShort(v) }, grid: { color: "#eef1ef" } };
const baseOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => " " + (c.dataset.label ? c.dataset.label + ": " : "") + money(c.parsed.y ?? c.parsed) } } } };
const PALETTE = ["#2D5BFF", "#FFC23D", "#1F44D6", "#FFD970", "#101633", "#6F8DFF", "#B9C7FF", "#C77A12", "#FFE9A8", "#4C74FF"];
const rowList = (rows, fmt) => rows.length ? `<div class="mt-3 divide-y divide-line/70">${rows.map(fmt).join("")}</div>` : `<p class="text-sm text-muted mt-3">Nothing to show for this period.</p>`;

function render() {
  if (!R) return;
  charts.splice(0).forEach((c) => c.destroy());
  document.querySelectorAll("#tabs a").forEach((a) => { const on = a.dataset.t === tab(); a.classList.toggle("border-ledger", on); a.classList.toggle("text-ink", on); a.classList.toggle("text-muted", !on); });
  const T = R.totals, P = R.previous, V = $("#view");
  const views = {
    overview() {
      V.innerHTML = `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">${kpi("Sales (money received)", money(T.revenue), change(T.revenue, P.revenue))}${kpi("Expenses", money(T.expenses), change(T.expenses, P.expenses, true))}
        ${kpi("Profit", money(T.profit), change(T.profit, P.profit), T.profit < 0 ? "text-danger" : "")}${kpi("Owed to you", money(T.outstanding), "all unpaid invoices", T.outstanding ? "text-amber-owe" : "")}</div>
        <div class="grid lg:grid-cols-3 gap-4 mt-4">${panel("Sales and expenses", canvas("c1"), "lg:col-span-2")}
        ${panel("At a glance", `<dl class="mt-3 space-y-3 text-sm">${[["Orders", T.orders], ["Average order", money(T.avgOrder)], ["Profit margin", T.margin.toFixed(1) + "%"], ["Billed (incl. unpaid)", money(T.billed)], ["Best day", R.weekdays.some((x) => x) ? DAYS[R.weekdays.indexOf(Math.max(...R.weekdays))] : "-"], ["Top product", R.products[0]?.name || "-"], ["Top customer", R.customers.top[0]?.name || "-"]].map(([k, v]) => `<div class="flex justify-between gap-3"><dt class="text-muted">${k}</dt><dd class="font-semibold bz-num text-right">${esc(v)}</dd></div>`).join("")}</dl>`)}</div>`;
      chart("c1", { type: "bar", data: { labels: R.series.map((s) => lbl(s.label)), datasets: [{ label: "Sales", data: R.series.map((s) => s.revenue), backgroundColor: "#2D5BFF", borderRadius: 4 }, { label: "Expenses", data: R.series.map((s) => s.expenses), backgroundColor: "#FFC23D", borderRadius: 4 }] },
        options: { ...baseOpts, plugins: { ...baseOpts.plugins, legend: { display: true, position: "bottom" } }, scales: { y: axisMoney, x: { grid: { display: false } } } } });
    },
    sales() {
      V.innerHTML = `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">${kpi("Money received", money(T.revenue), change(T.revenue, P.revenue))}${kpi("Billed", money(T.billed))}${kpi("Orders", T.orders)}${kpi("Average order", money(T.avgOrder))}</div>
        <div class="grid lg:grid-cols-2 gap-4 mt-4">${panel("Sales over time", canvas("s1"), "lg:col-span-2")}${panel("Sales by day of week", canvas("s2", 220))}${panel("How customers pay", canvas("s3", 220))}</div>`;
      chart("s1", { type: "line", data: { labels: R.series.map((s) => lbl(s.label)), datasets: [{ data: R.series.map((s) => s.revenue), borderColor: "#2D5BFF", backgroundColor: "rgba(45,91,255,.10)", fill: true, tension: .3, pointRadius: 0 }] }, options: { ...baseOpts, scales: { y: axisMoney, x: { grid: { display: false } } } } });
      chart("s2", { type: "bar", data: { labels: DAYS, datasets: [{ data: R.weekdays, backgroundColor: R.weekdays.map((x) => x === Math.max(...R.weekdays) && x > 0 ? "#2D5BFF" : "#B9C7FF"), borderRadius: 4 }] }, options: { ...baseOpts, scales: { y: axisMoney, x: { grid: { display: false } } } } });
      chart("s3", { type: "doughnut", data: { labels: R.paymentMethods.map((p) => p.method), datasets: [{ data: R.paymentMethods.map((p) => p.amount), backgroundColor: PALETTE }] }, options: { ...baseOpts, plugins: { ...baseOpts.plugins, legend: { display: true, position: "right" } } } });
    },
    expenses() {
      const cats = R.expensesByCategory;
      V.innerHTML = `<div class="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">${kpi("Total expenses", money(T.expenses), change(T.expenses, P.expenses, true))}${kpi("Biggest cost", esc(cats[0]?.category || "-"), cats[0] ? money(cats[0].amount) : "")}${kpi("Expenses as % of sales", T.revenue ? ((T.expenses / T.revenue) * 100).toFixed(0) + "%" : "-")}</div>
        <div class="grid lg:grid-cols-2 gap-4 mt-4">${panel("By category", canvas("e1", 280))}
        ${panel("Change from previous period", rowList(cats, (c) => { const prev = R.prevExpensesByCategory[c.category] || 0, p = BZ.pct(c.amount, prev);
          return `<div class="flex justify-between py-2.5 text-sm"><span>${esc(c.category)}</span><span class="bz-num"><b>${money(c.amount)}</b> <span class="${p > 0 ? "text-danger" : "text-ledger"} text-xs font-semibold ml-1">${prev ? (p >= 0 ? "+" : "") + p.toFixed(0) + "%" : "new"}</span></span></div>`; }))}</div>
        <p class="mt-4 text-sm"><a href="expenses.html" class="text-ledger font-semibold">Record or edit expenses</a></p>`;
      chart("e1", { type: "doughnut", data: { labels: cats.map((c) => c.category), datasets: [{ data: cats.map((c) => c.amount), backgroundColor: PALETTE }] }, options: { ...baseOpts, plugins: { ...baseOpts.plugins, legend: { display: true, position: "bottom" } } } });
    },
    profit() {
      const rows = [["Sales (money received)", T.revenue], ...R.expensesByCategory.map((c) => ["  " + c.category, -c.amount]), ["Total expenses", -T.expenses]];
      V.innerHTML = `<div class="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">${kpi("Net profit", money(T.profit), change(T.profit, P.profit), T.profit < 0 ? "text-danger" : "")}${kpi("Profit margin", T.margin.toFixed(1) + "%")}${kpi("Previous period profit", money(P.profit))}</div>
        <div class="grid lg:grid-cols-2 gap-4 mt-4">
        <section class="bz-panel bz-panel-pad" id="pl"><div class="flex justify-between items-center"><h3 class="font-semibold">Profit & loss statement</h3><span class="text-sm text-muted">${date(R.range.from)} to ${date(Math.min(R.range.to, Date.now()))}</span></div>
          <table class="w-full mt-4 text-sm bz-num">${rows.map(([k, v], i) => `<tr class="${i === 0 || k === "Total expenses" ? "font-semibold" : "text-muted"}"><td class="py-1.5 whitespace-pre">${esc(k)}</td><td class="text-right">${money(v)}</td></tr>`).join("")}
          <tr class="border-t-2 border-ink font-bold text-base"><td class="pt-3">Net profit</td><td class="text-right pt-3 ${T.profit < 0 ? "text-danger" : "text-ledger"}">${money(T.profit)}</td></tr></table></section>
        ${panel("Profit over time", canvas("p1"))}</div>`;
      chart("p1", { type: "bar", data: { labels: R.series.map((s) => lbl(s.label)), datasets: [{ data: R.series.map((s) => s.revenue - s.expenses), backgroundColor: R.series.map((s) => s.revenue - s.expenses >= 0 ? "#2D5BFF" : "#D92D20"), borderRadius: 4 }] }, options: { ...baseOpts, scales: { y: axisMoney, x: { grid: { display: false } } } } });
    },
    customers() {
      const C = R.customers;
      V.innerHTML = `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">${kpi("Customers who bought", C.newCustomers + C.returningCustomers)}${kpi("New customers", C.newCustomers)}${kpi("Returning customers", C.returningCustomers)}${kpi("Owed to you", money(T.outstanding), "", T.outstanding ? "text-amber-owe" : "")}</div>
        <div class="grid lg:grid-cols-2 gap-4 mt-4">
        ${panel("Top customers", rowList(C.top, (c) => `<div class="flex justify-between py-2.5 text-sm"><span>${esc(c.name)} <span class="text-muted">· ${c.count} order${c.count > 1 ? "s" : ""}</span></span><b class="bz-num">${money(c.total)}</b></div>`))}
        ${panel("Customers who owe you", rowList(C.owing, (c) => `<div class="flex justify-between py-2.5 text-sm"><span>${esc(c.name)} <span class="text-muted">· ${c.invoices} invoice${c.invoices > 1 ? "s" : ""}</span></span><b class="bz-num text-amber-owe">${money(c.amount)}</b></div>`))}
        ${panel("Gone quiet (no purchase in 60+ days)", rowList(C.dormant, (c) => `<div class="flex justify-between py-2.5 text-sm"><span>${esc(c.name)}</span><span class="text-muted">last bought ${date(c.last)}</span></div>`) + (C.dormant.length ? `<a href="ai-writer.html?type=whatsapp&prompt=${encodeURIComponent("Message to bring back customers who haven't bought in a while, with a small discount offer")}" class="bz-btn bz-btn-ghost bz-btn-sm mt-4">Write a come-back message</a>` : ""), "lg:col-span-2")}</div>`;
    },
    products() {
      const rows = R.products;
      V.innerHTML = `<div class="grid lg:grid-cols-2 gap-4">${panel("Revenue by product", canvas("pr1", Math.max(220, Math.min(10, rows.length) * 34)))}
        ${panel("Not selling this period", R.notSelling.length ? `<p class="text-sm text-muted mt-1">Saved products with no sales in this period.</p><div class="flex flex-wrap gap-2 mt-3">${R.notSelling.map((n) => `<span class="bz-chip">${esc(n)}</span>`).join("")}</div>` : `<p class="text-sm text-muted mt-3">Every saved product sold at least once.</p>`)}</div>
        <section class="bz-panel mt-4 overflow-hidden"><div class="bz-scroll-x">${rows.length ? `<table class="bz-table"><thead><tr><th>Product</th><th class="text-right">Qty sold</th><th class="text-right">Revenue</th><th class="text-right">Est. profit</th></tr></thead><tbody>${rows.map((p) => `<tr><td class="font-semibold">${esc(p.name)}</td><td class="text-right bz-num">${p.qty}</td><td class="text-right bz-num">${money(p.revenue)}</td><td class="text-right bz-num">${p.cost ? money(p.revenue - p.cost) : '<span class="text-muted">add cost price</span>'}</td></tr>`).join("")}</tbody></table>` : `<p class="p-6 text-muted">No product sales in this period.</p>`}</div></section>`;
      chart("pr1", { type: "bar", data: { labels: rows.slice(0, 10).map((p) => p.name), datasets: [{ data: rows.slice(0, 10).map((p) => p.revenue), backgroundColor: "#2D5BFF", borderRadius: 4 }] }, options: { ...baseOpts, indexAxis: "y", plugins: { ...baseOpts.plugins, tooltip: { callbacks: { label: (c) => " " + money(c.parsed.x) } } }, scales: { x: axisMoney, y: { grid: { display: false } } } } });
    },
    goals() {
      const G = R.goal, month = new Date(G.month + "-01").toLocaleString("en-GB", { month: "long", year: "numeric" });
      const bar = (label, cur, target) => target ? `<div class="mt-5"><div class="flex justify-between text-sm"><span class="font-semibold">${label}</span><span class="bz-num">${money(cur)} of ${money(target)}</span></div>
        <div class="h-3 rounded-full bg-line mt-2 overflow-hidden"><div class="h-full rounded-full ${cur >= target ? "bg-ledger" : "bg-ledger/80"}" style="width:${Math.max(0, Math.min(100, (cur / target) * 100))}%"></div></div>
        <div class="text-xs text-muted mt-1">${cur >= target ? "Target reached" : money(target - cur) + " to go"}</div></div>` : "";
      V.innerHTML = `<div class="grid lg:grid-cols-2 gap-4">${panel("Progress for " + month, (G.salesTarget || G.profitTarget) ? bar("Sales", G.sales, G.salesTarget) + bar("Profit", G.profit, G.profitTarget) : `<p class="text-sm text-muted mt-2">No targets set for this month yet.</p>`)}
        <form class="bz-panel bz-panel-pad space-y-4" id="gf"><h3 class="font-semibold">Set targets for ${month}</h3>
        <div><label class="bz-label" for="gs">Sales target (₦)</label><input id="gs" type="number" min="0" step="any" class="bz-input" value="${G.salesTarget ?? ""}"></div>
        <div><label class="bz-label" for="gp">Profit target (₦)</label><input id="gp" type="number" min="0" step="any" class="bz-input" value="${G.profitTarget ?? ""}"></div>
        <button class="bz-btn bz-btn-primary" data-busy="Saving…">Save targets</button></form></div>`;
      $("#gf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("button"), async () => {
        await api.m("goals:set", { month: G.month, salesTarget: Number($("#gs").value) || undefined, profitTarget: Number($("#gp").value) || undefined }); toast("Targets saved"); load(); }); };
    },
    reports() {
      const pro = me.plan === "pro";
      V.innerHTML = `<div class="grid md:grid-cols-2 gap-4">
        <section class="bz-panel bz-panel-pad"><h3 class="font-semibold">Business report (PDF)</h3><p class="text-sm text-muted mt-1">Summary, profit & loss, top products and customers for the selected period. Good for partners, investors and loan applications.</p>
          <button id="r-pdf" class="bz-btn bz-btn-primary mt-4" data-busy="Building PDF…" ${pro ? "" : "disabled"}><i class="fa-solid fa-file-pdf"></i>Download PDF</button></section>
        <section class="bz-panel bz-panel-pad"><h3 class="font-semibold">Spreadsheet (Excel)</h3><p class="text-sm text-muted mt-1">All the numbers in separate sheets: summary, sales over time, expenses, products and customers.</p>
          <button id="r-xls" class="bz-btn bz-btn-primary mt-4" ${pro ? "" : "disabled"}><i class="fa-solid fa-file-excel"></i>Download Excel</button></section></div>
        ${pro ? "" : `<p class="mt-4 text-sm">Report downloads are part of Pro. <a href="billing.html" class="text-ledger font-semibold">Upgrade</a></p>`}
        <p class="mt-4 text-sm text-muted">Tip: pick "Last month" or "This year" above before downloading.</p>`;
      if (!pro) return;
      $("#r-xls").onclick = () => {
        const wb = XLSX.utils.book_new(), add = (name, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), name);
        add("Summary", [{ Item: "Period", Value: date(R.range.from) + " - " + date(Math.min(R.range.to, Date.now())) }, { Item: "Sales received", Value: T.revenue }, { Item: "Billed", Value: T.billed }, { Item: "Expenses", Value: T.expenses }, { Item: "Profit", Value: T.profit }, { Item: "Margin %", Value: +T.margin.toFixed(1) }, { Item: "Orders", Value: T.orders }, { Item: "Owed to you", Value: T.outstanding }]);
        add("Over time", R.series.map((s) => ({ Period: s.label, Sales: s.revenue, Expenses: s.expenses, Profit: s.revenue - s.expenses })));
        add("Expenses", R.expensesByCategory.map((c) => ({ Category: c.category, Amount: c.amount })));
        add("Products", R.products.map((p) => ({ Product: p.name, Qty: p.qty, Revenue: Math.round(p.revenue), Cost: p.cost || "" })));
        add("Customers", R.customers.top.map((c) => ({ Customer: c.name, Orders: c.count, Spent: c.total })));
        add("Owing", R.customers.owing.map((c) => ({ Customer: c.name, Invoices: c.invoices, Owed: c.amount })));
        XLSX.writeFile(wb, `business-report-${BZ.dateInput(R.range.from)}.xlsx`);
      };
      $("#r-pdf").onclick = (e) => busy(e.currentTarget, async () => {
        const el = document.createElement("div"); el.className = "bz-paper"; el.style.cssText = "padding:28px;width:760px";
        const row = (k, v, b) => `<tr${b ? ' style="font-weight:700"' : ""}><td>${esc(k)}</td><td style="text-align:right">${v}</td></tr>`;
        el.innerHTML = `<div style="font-family:'Bricolage Grotesque';font-weight:800;font-size:24px">${esc(me.businessName)}</div><div style="color:#5B6B66;font-size:13px">Business report · ${date(R.range.from)} to ${date(Math.min(R.range.to, Date.now()))}</div>
          <h3 style="margin-top:22px;font-weight:700">Summary</h3><table>${row("Sales received", money(T.revenue))}${row("Billed (incl. unpaid)", money(T.billed))}${row("Expenses", money(T.expenses))}${row("Net profit", money(T.profit), 1)}${row("Profit margin", T.margin.toFixed(1) + "%")}${row("Orders", T.orders)}${row("Owed to you", money(T.outstanding))}</table>
          <h3 style="margin-top:22px;font-weight:700">Expenses by category</h3><table>${R.expensesByCategory.map((c) => row(c.category, money(c.amount))).join("") || row("No expenses", "")}</table>
          <h3 style="margin-top:22px;font-weight:700">Top products</h3><table><tr><th>Product</th><th style="text-align:right">Revenue</th></tr>${R.products.slice(0, 10).map((p) => row(p.name + " (" + p.qty + ")", money(p.revenue))).join("")}</table>
          <h3 style="margin-top:22px;font-weight:700">Top customers</h3><table><tr><th>Customer</th><th style="text-align:right">Spent</th></tr>${R.customers.top.slice(0, 10).map((c) => row(c.name, money(c.total))).join("")}</table>
          <p style="margin-top:24px;font-size:11px;color:#5B6B66">Generated ${new Date().toLocaleString("en-GB")} with ${esc(BZ.CFG.APP_NAME)}</p>`;
        const blob = await html2pdf().set({ margin: 10, html2canvas: { scale: 2 }, jsPDF: { unit: "mm", format: "a4" } }).from(el).outputPdf("blob");
        BZ.download(blob, `business-report-${BZ.dateInput(R.range.from)}.pdf`);
      });
    },
    insights() {
      const pro = me.plan === "pro";
      V.innerHTML = `<div class="grid lg:grid-cols-[1fr_.9fr] gap-4">
        <section class="bz-panel bz-panel-pad"><div class="flex flex-wrap justify-between gap-3 items-center"><h3 class="font-semibold">What your numbers are saying</h3>
          <button id="ins" class="bz-btn bz-btn-primary bz-btn-sm" data-busy="Reading your numbers…" ${pro ? "" : "disabled"}><i class="fa-solid fa-wand-magic-sparkles"></i>Get insights</button></div>
          <div id="insout" class="mt-4 text-[15px] leading-relaxed text-muted">${pro ? "Get plain-language insights about the selected period. Uses 1 credit after your free daily uses." : 'AI insights are part of Pro. <a href="billing.html" class="text-ledger font-semibold">Upgrade</a>'}</div></section>
        <section class="bz-panel bz-panel-pad"><h3 class="font-semibold">Ask a question</h3>
          <form id="askf" class="mt-3 flex gap-2"><input id="q" class="bz-input" placeholder="e.g. Which product made me the most money?" ${pro ? "" : "disabled"}><button class="bz-btn bz-btn-primary" data-busy="…" ${pro ? "" : "disabled"} aria-label="Ask"><i class="fa-solid fa-paper-plane"></i></button></form>
          <div id="askout" class="mt-4 space-y-4 text-[15px] leading-relaxed"></div></section></div>`;
      if (!pro) return;
      const fmt = (t) => esc(t).split("\n").filter(Boolean).map((l) => l.startsWith("- ") ? `<li class="ml-5 list-disc mt-2 text-ink">${l.slice(2)}</li>` : `<p class="mt-3 text-ink ${l.startsWith("Next step:") ? "font-semibold" : ""}">${l}</p>`).join("");
      $("#ins").onclick = (e) => busy(e.currentTarget, async () => { const r = await api.a("ai:insights", range); $("#insout").innerHTML = `<ul>${fmt(r.text)}</ul>`; BZ.refreshMe(); });
      $("#askf").onsubmit = (e) => { e.preventDefault(); const q = $("#q").value.trim(); if (!q) return;
        busy(e.target.querySelector("button"), async () => { const r = await api.a("ai:insights", { ...range, question: q });
          $("#askout").insertAdjacentHTML("afterbegin", `<div><div class="font-semibold">${esc(q)}</div><div class="text-ink/85 mt-1">${esc(r.text)}</div></div>`); $("#q").value = ""; BZ.refreshMe(); }); };
    },
  };
  (views[tab()] || views.overview)();
}
load();
''', extra='<script src="/vendor/chart.umd.min.js"></script><script src="/vendor/xlsx.full.min.js"></script><script src="/vendor/html2pdf.bundle.min.js"></script>')
print("ok")
