from base import *

# ---------------- DASHBOARD ----------------
app_page("app/dashboard.html", "Dashboard", "dashboard", '''
<section class="relative overflow-hidden rounded-[28px] bg-forest text-white">
  <div class="absolute -right-10 -bottom-24 w-72 h-72 bg-ledger bz-blob opacity-80" aria-hidden="true"></div>
  <img src="''' + img('market_phone',700,700) + '''" alt="" class="hidden md:block absolute right-0 top-0 h-full w-[38%] object-cover" style="-webkit-mask-image:linear-gradient(90deg,transparent,#000 40%);mask-image:linear-gradient(90deg,transparent,#000 40%)">
  <div class="relative p-6 md:p-9 md:max-w-[62%]">
    <p class="text-sun font-semibold text-sm" id="today"></p>
    <h2 class="font-display font-extrabold text-3xl md:text-4xl mt-1" id="hello"></h2>
    <p class="text-white/75 mt-2">Here's how this month is going.</p>
    <div class="flex flex-wrap gap-2 mt-6">
      <a href="document.html?kind=invoice" class="bz-btn !bg-sun !text-forest !rounded-full"><i class="fa-solid fa-plus"></i>New invoice</a>
      <a href="document.html?kind=receipt" class="bz-btn !bg-white/10 !text-white !border-white/25 !rounded-full">New receipt</a>
      <a href="expenses.html?new=1" class="bz-btn !bg-white/10 !text-white !border-white/25 !rounded-full">Record expense</a>
    </div>
  </div>
</section>
<div id="setup" hidden class="mt-6 p-4 rounded-xl bg-amber-wash border border-[#efd9b0] flex flex-wrap gap-3 items-center justify-between">
  <div><b>Finish your business profile.</b> <span class="text-ink/75">Add your logo and bank details so they appear on every invoice and receipt.</span></div>
  <a href="settings.html" class="bz-btn bz-btn-ghost bz-btn-sm">Add details</a>
</div>
<div id="kpis" class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mt-6">
  ''' + ''.join(['<div class="bz-panel p-4 md:p-5"><div class="bz-skel h-4 w-20"></div><div class="bz-skel h-7 w-28 mt-3"></div></div>']*4) + '''
</div>
<div class="grid lg:grid-cols-3 gap-4 mt-4">
  <section class="bz-panel lg:col-span-2 overflow-hidden">
    <div class="flex items-center justify-between px-5 py-4 border-b border-line"><h3 class="font-semibold">Recent documents</h3><a href="files.html" class="text-sm text-ledger font-semibold">See all</a></div>
    <div id="recent" class="bz-scroll-x"></div>
  </section>
  <div class="space-y-4">
    <section class="bz-panel bz-panel-pad" id="goal"></section>
    <section class="bz-panel overflow-hidden"><div class="px-5 py-4 border-b border-line flex justify-between items-center"><h3 class="font-semibold">Customers who owe you</h3><a href="analytics.html#customers" class="text-sm text-ledger font-semibold">Details</a></div><div id="owing"></div></section>
  </div>
</div>
<section class="mt-8">
  <h3 class="font-semibold mb-3">Tools</h3>
  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
    <a href="ai-writer.html" class="bz-panel p-4 hover:border-ledger"><i class="fa-solid fa-pen-nib text-ledger"></i><div class="font-semibold mt-2 text-sm">AI writer</div></a>
    <a href="image-tools.html" class="bz-panel p-4 hover:border-ledger"><i class="fa-solid fa-image text-ledger"></i><div class="font-semibold mt-2 text-sm">Image tools</div></a>
    <a href="contracts.html" class="bz-panel p-4 hover:border-ledger"><i class="fa-solid fa-file-signature text-ledger"></i><div class="font-semibold mt-2 text-sm">Contracts</div></a>
    <a href="link-page.html" class="bz-panel p-4 hover:border-ledger"><i class="fa-solid fa-link text-ledger"></i><div class="font-semibold mt-2 text-sm">Link page</div></a>
    <a href="qr.html" class="bz-panel p-4 hover:border-ledger"><i class="fa-solid fa-qrcode text-ledger"></i><div class="font-semibold mt-2 text-sm">QR codes</div></a>
    <a href="pdf-tools.html" class="bz-panel p-4 hover:border-ledger"><i class="fa-solid fa-file-pdf text-ledger"></i><div class="font-semibold mt-2 text-sm">PDF tools</div></a>
  </div>
</section>''', '''
document.getElementById("today").textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
document.getElementById("hello").textContent = (new Date().getHours() < 12 ? "Good morning, " : new Date().getHours() < 17 ? "Good afternoon, " : "Good evening, ") + me.name.split(" ")[0];
if (param("welcome")) toast("Account created. You have " + me.credits + " free credits to try the AI tools.");
const now = new Date(); const from = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
const [r, docs, biz] = await Promise.all([api.q("analytics:report", { from, to: Date.now() }), api.q("documents:list", {}), api.q("business:get")]);
if (!biz || !biz.bankName || !biz.logoUrl) document.getElementById("setup").hidden = false;
const ch = (cur, prev, invert) => { const p = BZ.pct(cur, prev); if (!prev && !cur) return ""; const good = invert ? p <= 0 : p >= 0;
  return `<span class="text-xs font-semibold ${good ? "text-ledger" : "text-danger"}">${p >= 0 ? "+" : ""}${p.toFixed(0)}% vs last month</span>`; };
const k = (label, val, sub, tone = "") => `<div class="bz-panel p-4 md:p-5"><div class="text-sm text-muted">${label}</div><div class="font-display font-bold text-xl md:text-2xl mt-1 bz-num ${tone}">${val}</div><div class="mt-1 min-h-[1rem]">${sub}</div></div>`;
document.getElementById("kpis").innerHTML =
  k("Sales this month", money(r.totals.revenue), ch(r.totals.revenue, r.previous.revenue)) +
  k("Expenses", money(r.totals.expenses), ch(r.totals.expenses, r.previous.expenses, true)) +
  k("Profit", money(r.totals.profit), ch(r.totals.profit, r.previous.profit), r.totals.profit < 0 ? "text-danger" : "") +
  k("Owed to you", money(r.totals.outstanding), `<span class="text-xs text-muted">unpaid invoices</span>`, r.totals.outstanding > 0 ? "text-amber-owe" : "");
const recent = docs.slice(0, 7);
document.getElementById("recent").innerHTML = recent.length ? `<table class="bz-table"><thead><tr><th>Number</th><th>Customer</th><th>Date</th><th class="text-right">Total</th><th>Status</th></tr></thead><tbody>` +
  recent.map((d) => `<tr class="cursor-pointer" onclick="location.href='document.html?id=${d._id}'"><td class="font-semibold">${esc(d.number)}</td><td>${esc(d.customerName)}</td><td class="text-muted">${date(d.issueDate)}</td><td class="text-right bz-num">${money(d.total)}</td><td><span class="bz-chip bz-chip-${d.status}">${d.status}</span></td></tr>`).join("") + `</tbody></table>`
  : empty("fa-file-invoice", "No documents yet", "Create your first invoice or receipt. It takes about a minute.", `<a href="document.html?kind=invoice" class="bz-btn bz-btn-primary">Create invoice</a>`);
const g = r.goal;
document.getElementById("goal").innerHTML = g.salesTarget ? `<h3 class="font-semibold">Sales goal for ${new Date(g.month + "-01").toLocaleString("en-GB", { month: "long" })}</h3>
  <div class="font-display font-bold text-2xl mt-2 bz-num">${moneyShort(g.sales)} <span class="text-base text-muted font-normal">of ${moneyShort(g.salesTarget)}</span></div>
  <div class="h-2.5 rounded-full bg-line mt-3 overflow-hidden"><div class="h-full bg-ledger rounded-full" style="width:${Math.min(100, (g.sales / g.salesTarget) * 100)}%"></div></div>
  <p class="text-sm text-muted mt-2">${Math.min(100, Math.round((g.sales / g.salesTarget) * 100))}% reached</p>`
  : `<h3 class="font-semibold">Set a sales goal</h3><p class="text-sm text-muted mt-1">Pick a target for this month and track progress here.</p><a href="analytics.html#goals" class="bz-btn bz-btn-ghost bz-btn-sm mt-3">Set goal</a>`;
const ow = r.customers.owing;
document.getElementById("owing").innerHTML = ow.length ? ow.slice(0, 5).map((c) => `<div class="flex justify-between px-5 py-3 border-b border-line/70 last:border-0 text-sm"><span>${esc(c.name)} <span class="text-muted">· ${c.invoices} invoice${c.invoices > 1 ? "s" : ""}</span></span><b class="bz-num text-amber-owe">${money(c.amount)}</b></div>`).join("")
  : `<p class="px-5 py-6 text-sm text-muted">Nobody owes you right now.</p>`;
''')

# ---------------- DOCUMENT LIST ----------------
app_page("app/documents.html", "Documents", "invoice", '''
<div class="flex flex-wrap items-center justify-between gap-3">
  <div><h2 class="font-display font-bold text-2xl" id="ttl"></h2><p class="text-muted" id="sub"></p></div>
  <a id="newbtn" class="bz-btn bz-btn-primary"><i class="fa-solid fa-plus"></i><span></span></a>
</div>
<div class="flex flex-wrap gap-2 mt-6 items-center">
  <div id="filters" class="flex flex-wrap gap-1.5"></div>
  <input id="search" class="bz-input !w-full sm:!w-64 sm:ml-auto" placeholder="Search customer or number" aria-label="Search">
</div>
<section class="bz-panel mt-4 overflow-hidden"><div id="tbl" class="bz-scroll-x"><div class="p-6"><div class="bz-skel h-5 w-full"></div><div class="bz-skel h-5 w-full mt-3"></div></div></div></section>''', '''
const kind = ["invoice", "receipt", "quotation"].includes(param("kind")) ? param("kind") : "invoice";
const META = { invoice: ["Invoices", "Bill customers and track who has paid.", "New invoice", ["all", "unpaid", "partial", "overdue", "paid", "draft"]],
  receipt: ["Receipts", "Proof of payment for completed sales.", "New receipt", ["all"]],
  quotation: ["Quotations", "Send prices before the job. Convert accepted ones to invoices.", "New quotation", ["all", "draft", "sent", "accepted", "declined"]] };
const [t, s, nb, statuses] = META[kind];
document.title = t; (document.querySelector("header h1") || {}).textContent = t;
document.querySelectorAll(".bz-nav a").forEach((a) => a.classList.toggle("is-active", a.href.includes("kind=" + kind)));
document.getElementById("ttl").textContent = t; document.getElementById("sub").textContent = s;
const nbtn = document.getElementById("newbtn"); nbtn.href = "document.html?kind=" + kind; nbtn.querySelector("span").textContent = nb;
let rows = [], status = "all";
const fEl = document.getElementById("filters");
if (statuses.length > 1) fEl.innerHTML = statuses.map((x) => `<button data-s="${x}" class="bz-btn bz-btn-sm ${x === "all" ? "bz-btn-primary" : "bz-btn-ghost"}">${x[0].toUpperCase() + x.slice(1)}</button>`).join("");
fEl.onclick = (e) => { const b = e.target.closest("[data-s]"); if (!b) return; status = b.dataset.s;
  fEl.querySelectorAll("button").forEach((x) => x.className = "bz-btn bz-btn-sm " + (x === b ? "bz-btn-primary" : "bz-btn-ghost")); render(); };
document.getElementById("search").oninput = render;
function render() {
  const q = document.getElementById("search").value.toLowerCase();
  const list = rows.filter((d) => (status === "all" || d.status === status) && (!q || d.customerName.toLowerCase().includes(q) || d.number.toLowerCase().includes(q)));
  const el = document.getElementById("tbl");
  if (!rows.length) { el.innerHTML = empty("fa-file-invoice", "No " + t.toLowerCase() + " yet", s, `<a href="document.html?kind=${kind}" class="bz-btn bz-btn-primary">${nb}</a>`); return; }
  if (!list.length) { el.innerHTML = `<p class="p-6 text-muted">Nothing matches that filter.</p>`; return; }
  el.innerHTML = `<table class="bz-table"><thead><tr><th>Number</th><th>Customer</th><th>Date</th>${kind === "invoice" ? "<th>Due</th>" : ""}<th class="text-right">Total</th>${kind === "invoice" ? '<th class="text-right">Balance</th>' : ""}<th>Status</th></tr></thead><tbody>` +
    list.map((d) => `<tr class="cursor-pointer" onclick="location.href='document.html?id=${d._id}'"><td class="font-semibold">${esc(d.number)}</td><td>${esc(d.customerName)}</td><td class="text-muted">${date(d.issueDate)}</td>
      ${kind === "invoice" ? `<td class="text-muted">${date(d.dueDate) || "-"}</td>` : ""}<td class="text-right bz-num">${money(d.total)}</td>
      ${kind === "invoice" ? `<td class="text-right bz-num ${d.total - d.amountPaid > 0 ? "text-amber-owe font-semibold" : "text-muted"}">${money(d.total - d.amountPaid)}</td>` : ""}
      <td><span class="bz-chip bz-chip-${d.status}">${d.status}</span></td></tr>`).join("") + `</tbody></table>`;
}
rows = await api.q("documents:list", { kind }); render();
''')
print("ok")
