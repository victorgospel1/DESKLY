from base import *

app_page("app/customers.html", "Customers", "customers", '''
<div class="flex flex-wrap items-center justify-between gap-3">
  <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px] shadow-[0_10px_20px_-10px_rgba(21,23,31,.6)]"><i class="fa-solid fa-users"></i></span><div><h2 class="text-2xl font-extrabold tracking-tight">Customers</h2><p class="text-muted">Saved once, used for sales, orders and credit tracking.</p></div></div>
  <button id="add" class="bz-btn bz-btn-primary"><i class="fa-solid fa-plus"></i>Add customer</button>
</div>
<input id="search" class="bz-input mt-6 sm:!w-72" placeholder="Search customers" aria-label="Search customers">
<div id="tbl" class="mt-5"></div>''', '''
let rows = [];
const PL = (window.Mods && Mods.prof(me.profession)?.people) || "Customers", ONE = PL === "Customers" ? "customer" : PL === "Patients" ? "patient" : PL === "Buyers" ? "buyer" : PL === "Brands" ? "brand" : "client";
document.querySelector("main h2").textContent = PL; (document.querySelector("header h1") || {}).textContent = PL; document.title = PL + " · tallyo";
document.getElementById("add").innerHTML = `<i class="fa-solid fa-plus"></i>Add ${ONE}`; document.getElementById("search").placeholder = "Search " + PL.toLowerCase();
function form(c = {}) {
  const m = modal(`<form class="p-6 space-y-4"><h3 class="font-display font-bold text-xl pr-10">${c._id ? "Edit " + ONE : "Add " + ONE}</h3>
    <div><label class="bz-label" for="n">Name</label><input id="n" name="name" class="bz-input" value="${esc(c.name || "")}" required></div>
    <div class="grid sm:grid-cols-2 gap-3"><div><label class="bz-label" for="p">Phone</label><input id="p" name="phone" type="tel" class="bz-input" value="${esc(c.phone || "")}"></div>
    <div><label class="bz-label" for="e">Email</label><input id="e" name="email" type="email" class="bz-input" value="${esc(c.email || "")}"></div></div>
    <div><label class="bz-label" for="a">Address</label><input id="a" name="address" class="bz-input" value="${esc(c.address || "")}"></div>
    <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save customer</button></div></form>`);
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector(".bz-btn-primary"), async () => {
    const d = formData(e.target); await api.m("customers:save", { id: c._id, name: d.name, phone: d.phone || undefined, email: d.email || undefined, address: d.address || undefined });
    m.close(); toast("Customer saved"); load(); }); };
}
document.getElementById("add").onclick = () => form();
document.getElementById("search").oninput = render;
const HUES = ["#0E0E10", "#3A3D46", "#3D2EFF", "#55585F"];
const hue = (n) => HUES[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
const ini = (n) => n.split(/\\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join("");
const wa = (p) => "https://wa.me/" + p.replace(/[^\\d]/g, "").replace(/^0/, "234");
let owed = {};
function render() {
  const q = document.getElementById("search").value.toLowerCase(); const el = document.getElementById("tbl");
  if (!rows.length) { el.innerHTML = `<div class="bz-card">${empty("fa-users", "No " + PL.toLowerCase() + " yet", "Save the people you work with so you can pick them quickly for sales, invoices and bookings.", `<button class="bz-btn bz-btn-primary" onclick="document.getElementById('add').click()">Add ${ONE}</button>`)}</div>`; return; }
  const list = rows.filter((c) => !q || [c.name, c.phone, c.email, c.address].join(" ").toLowerCase().includes(q));
  el.innerHTML = list.length ? `<div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">${list.map((c) => { const o = owed[c.name.toLowerCase()];
    return `<article class="bz-rcard" style="--acc:${hue(c.name)}" data-c="${c._id}">
      <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full grid place-items-center font-extrabold text-white" style="background:${hue(c.name)}">${esc(ini(c.name))}</span>
        <div class="min-w-0 flex-1"><div class="font-extrabold text-[15.5px] truncate">${esc(c.name)}</div><div class="text-xs text-muted truncate">${esc(c.address || (c.email ? c.email : c.phone || "No contact details yet"))}</div></div>
        ${o ? `<span class="bz-chip bz-chip-yellow shrink-0" title="Owes you">Owes ${moneyShort(o)}</span>` : ""}</div>
      <div class="space-y-1.5 text-[13px]">${c.phone ? `<div class="flex items-center gap-2.5"><i class="fa-solid fa-phone w-4 text-center text-muted text-xs"></i><a href="tel:${esc(c.phone)}" class="font-semibold hover:text-blue">${esc(c.phone)}</a></div>` : ""}${c.email ? `<div class="flex items-center gap-2.5"><i class="fa-solid fa-envelope w-4 text-center text-muted text-xs"></i><a href="mailto:${esc(c.email)}" class="font-semibold hover:text-blue truncate">${esc(c.email)}</a></div>` : ""}</div>
      <div class="flex items-center gap-1.5 mt-auto pt-3 border-t border-[#F0F0EB]">
        <button class="bz-btn bz-btn-sm bz-btn-dark" data-sale="${c._id}"><i class="fa-solid fa-plus"></i>Record sale</button><span class="flex-1"></span>
        ${c.phone ? `<a class="bz-icbtn" href="${wa(c.phone)}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>` : ""}
        <button class="bz-icbtn" data-edit="${c._id}" title="Edit" aria-label="Edit"><i class="fa-solid fa-pen"></i></button>
        <button class="bz-icbtn hover:!text-danger" data-del="${c._id}" title="Delete" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></div></article>`; }).join("")}</div>` : `<div class="bz-card p-6 text-muted">Nobody matches “${esc(q)}”.</div>`;
}
document.getElementById("tbl").onclick = async (e) => {
  const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]"), sale = e.target.closest("[data-sale]");
  if (sale) { const c = rows.find((r) => r._id === sale.dataset.sale); return Slat.entryForm({ type: "sale", prefill: { party: c.name }, onSaved: load }); }
  if (ed) form(rows.find((r) => r._id === ed.dataset.edit));
  if (del) { const c = rows.find((r) => r._id === del.dataset.del); const tid = await api.m("customers:remove", { id: c._id }); load();
    toast(`Moved ${c.name} to the recycle bin. Their past entries stay.`, "ok", { icon: "fa-trash", action: { label: "Undo", run: async () => { await api.m("trash:restore", { id: tid }); toast("Brought back"); load(); } } }); }
};
async function load() { const now = Date.now(); const [c, S] = await Promise.all([api.q("customers:list"), api.q("ledger:summary", { from: now - 365 * 864e5, to: now }).catch(() => null)]);
  rows = c; owed = {}; (S?.owedToYou || []).forEach((o) => (owed[o.name.toLowerCase()] = o.amount)); render(); }
load();
''')

app_page("app/products.html", "Products & services", "products", '''
<div class="flex flex-wrap items-center justify-between gap-3">
  <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px] shadow-[0_10px_20px_-10px_rgba(21,23,31,.6)]"><i class="fa-solid fa-box"></i></span><div><h2 class="text-2xl font-extrabold tracking-tight">Products</h2><p class="text-muted">Add your cost price to see profit per product in analytics.</p></div></div>
  <button id="add" class="bz-btn bz-btn-primary"><i class="fa-solid fa-plus"></i>Add product</button>
</div>
<div class="flex flex-wrap gap-3 mt-6" id="pstats"></div><input id="psearch" class="bz-input mt-4 sm:!w-72" placeholder="Search products" aria-label="Search products"><div id="tbl" class="mt-4"></div>''', '''
let rows = [];
function form(p = {}) {
  const m = modal(`<form class="p-6 space-y-4"><h3 class="font-display font-bold text-xl">${p._id ? "Edit product" : "Add product or service"}</h3>
    <div><label class="bz-label" for="n">Name</label><input id="n" name="name" class="bz-input" value="${esc(p.name || "")}" required></div>
    <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="pr">Selling price (₦)</label><input id="pr" name="price" type="number" min="0" step="any" class="bz-input" value="${p.price ?? ""}" required></div>
    <div><label class="bz-label" for="c">Cost price (₦)</label><input id="c" name="cost" type="number" min="0" step="any" class="bz-input" value="${p.cost ?? ""}"><p class="bz-help">Optional, for profit</p></div></div>
    <div><label class="bz-label" for="u">Unit</label><input id="u" name="unit" class="bz-input" placeholder="e.g. piece, yard, carton, hour" value="${esc(p.unit || "")}"></div>
    <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save product</button></div></form>`);
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector(".bz-btn-primary"), async () => {
    const d = formData(e.target); await api.m("products:save", { id: p._id, name: d.name, price: Number(d.price), cost: d.cost ? Number(d.cost) : undefined, unit: d.unit || undefined });
    m.close(); toast("Product saved"); load(); }); };
}
document.getElementById("add").onclick = () => form();
document.getElementById("psearch").oninput = () => render();
function render() {
  const el = document.getElementById("tbl"), q = document.getElementById("psearch").value.toLowerCase();
  if (!rows.length) { document.getElementById("pstats").innerHTML = ""; el.innerHTML = `<div class="bz-card">${empty("fa-box", "No products yet", "Save what you sell so prices fill in automatically on sales, orders and invoices.", `<button class="bz-btn bz-btn-primary" onclick="document.getElementById('add').click()">Add product</button>`)}</div>`; return; }
  const withCost = rows.filter((p) => p.cost && p.price), avg = withCost.length ? Math.round(withCost.reduce((s, p) => s + (p.price - p.cost) / p.price, 0) / withCost.length * 100) : null;
  document.getElementById("pstats").innerHTML = [["Products", rows.length], ["Average margin", avg === null ? "—" : avg + "%"], ["Highest price", money(Math.max(...rows.map((p) => p.price)))]].map(([l, v]) => `<div class="bz-kpi !py-3 min-w-[150px]"><div class="bz-label-xs">${l}</div><div class="bz-figure text-xl mt-1">${v}</div></div>`).join("");
  const list = rows.filter((p) => !q || p.name.toLowerCase().includes(q));
  el.innerHTML = `<div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">${list.map((p) => { const mg = p.cost && p.price ? Math.round(((p.price - p.cost) / p.price) * 100) : null;
    return `<article class="bz-rcard" style="--acc:${mg === null ? "#D6D6CF" : mg >= 30 ? "#3D2EFF" : mg >= 10 ? "#DDFF4A" : "#E5484D"}">
      <div class="flex items-start gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-paper grid place-items-center text-lg"><i class="fa-solid fa-tag"></i></span>
        <div class="min-w-0 flex-1"><div class="font-extrabold text-[15.5px] leading-snug">${esc(p.name)}</div><div class="text-xs text-muted">${p.unit ? "per " + esc(p.unit) : "Product / service"}</div></div>
        <div class="text-right"><div class="bz-figure text-lg">${money(p.price)}</div>${p.cost ? `<div class="text-[11px] text-muted font-semibold">cost ${moneyShort(p.cost)}</div>` : ""}</div></div>
      ${mg !== null ? `<div><div class="flex justify-between text-[11px] font-bold text-muted"><span>Profit per sale ${moneyShort(p.price - p.cost)}</span><span>${mg}% margin</span></div><div class="h-2 rounded-full bg-paper mt-1.5 overflow-hidden"><div class="h-full rounded-full ${mg >= 30 ? "bg-blue" : mg >= 10 ? "bg-yellow" : "bg-danger"}" style="width:${Math.max(3, Math.min(100, mg))}%"></div></div></div>` : `<div class="text-xs text-muted">Add a cost price to see your profit.</div>`}
      <div class="flex items-center gap-1.5 mt-auto pt-3 border-t border-[#F0F0EB]"><button class="bz-btn bz-btn-sm bz-btn-dark" data-sell="${p._id}"><i class="fa-solid fa-cash-register"></i>Sell</button><span class="flex-1"></span>
        <button class="bz-icbtn" data-edit="${p._id}" title="Edit" aria-label="Edit"><i class="fa-solid fa-pen"></i></button><button class="bz-icbtn hover:!text-danger" data-del="${p._id}" title="Delete" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></div></article>`; }).join("")}</div>`;
}
document.getElementById("tbl").onclick = async (e) => {
  const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
  if (ed) form(rows.find((r) => r._id === ed.dataset.edit));
  const sell = e.target.closest("[data-sell]"); if (sell) { const p = rows.find((r) => r._id === sell.dataset.sell); return Slat.entryForm({ type: "sale", prefill: { item: p.name, amount: p.price, qty: 1 }, onSaved: () => toast("Sale recorded") }); }
  if (del) { const p = rows.find((r) => r._id === del.dataset.del); const tid = await api.m("products:remove", { id: p._id }); load();
    toast(`Moved “${p.name}” to the recycle bin`, "ok", { icon: "fa-trash", action: { label: "Undo", run: async () => { await api.m("trash:restore", { id: tid }); toast("Brought back"); load(); } } }); }
};
async function load() { rows = await api.q("products:list"); render(); }
load();
''')

app_page("app/expenses.html", "Expenses", "expenses", '''
<div class="flex flex-wrap items-center justify-between gap-3">
  <div><h2 class="font-display font-bold text-2xl">Expenses</h2><p class="text-muted">Everything you spend, so your profit figure is real.</p></div>
  <div class="flex gap-2"><button id="imp" class="bz-btn bz-btn-ghost"><i class="fa-solid fa-file-import"></i>Import</button><button id="add" class="bz-btn bz-btn-primary"><i class="fa-solid fa-plus"></i>Record expense</button></div>
</div>
<div class="flex flex-wrap gap-3 mt-6 items-end">
  <div><label class="bz-label" for="m">Month</label><input id="m" type="month" class="bz-input"></div>
  <div class="bz-panel px-4 py-2.5"><div class="text-xs text-muted">Total this month</div><div class="font-display font-bold text-xl bz-num" id="tot">₦0</div></div>
</div>
<div id="tbl" class="mt-5"></div>''', '''
const CATS = ["Stock / inventory", "Rent", "Salaries & wages", "Transport & delivery", "Fuel & generator", "Electricity", "Data & airtime", "Marketing & ads", "Packaging", "Repairs & maintenance", "Bank charges", "Tax & levies", "Equipment", "Other"];
const mEl = document.getElementById("m"); mEl.value = new Date().toISOString().slice(0, 7);
let rows = [];
function form(x = {}) {
  const m = modal(`<form class="p-6 space-y-4"><h3 class="font-display font-bold text-xl">${x._id ? "Edit expense" : "Record expense"}</h3>
    <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="am">Amount (₦)</label><input id="am" name="amount" type="number" min="1" step="any" class="bz-input" value="${x.amount ?? ""}" required></div>
    <div><label class="bz-label" for="dt">Date</label><input id="dt" name="date" type="date" class="bz-input" value="${BZ.dateInput(x.date)}" required></div></div>
    <div><label class="bz-label" for="ct">Category</label><select id="ct" name="category" class="bz-input">${CATS.map((c) => `<option ${c === x.category ? "selected" : ""}>${c}</option>`).join("")}</select></div>
    <div><label class="bz-label" for="pm">Paid by</label><select id="pm" name="paymentMethod" class="bz-input"><option value="">Not set</option>${["Cash", "Transfer", "POS", "Card"].map((p) => `<option ${p === x.paymentMethod ? "selected" : ""}>${p}</option>`).join("")}</select></div>
    <div><label class="bz-label" for="nt">Note</label><input id="nt" name="note" class="bz-input" value="${esc(x.note || "")}" placeholder="e.g. 2 bags of rice for resale"></div>
    <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save expense</button></div></form>`);
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector(".bz-btn-primary"), async () => {
    const d = formData(e.target);
    await api.m("expenses:save", { id: x._id, amount: Number(d.amount), date: BZ.fromDateInput(d.date), category: d.category, paymentMethod: d.paymentMethod || undefined, note: d.note || undefined });
    m.close(); toast("Expense saved"); load(); }); };
}
document.getElementById("add").onclick = () => form();
if (param("new")) form();
document.getElementById("imp").onclick = () => {
  const m = modal(`<div class="p-6 space-y-4"><h3 class="font-display font-bold text-xl">Import expenses</h3>
    <p class="text-sm text-muted">Upload an Excel or CSV file with columns named <b>date</b>, <b>category</b>, <b>amount</b> and optionally <b>note</b>. Dates like 2026-10-03 or 03/10/2026 both work.</p>
    <input type="file" id="file" accept=".csv,.xlsx,.xls" class="bz-input"><div id="prev" class="text-sm"></div>
    <div class="flex justify-end gap-2"><button class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" id="go" disabled data-busy="Importing…">Import</button></div></div>`);
  let parsed = [];
  m.el.querySelector("#file").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    const wb = XLSX.read(await f.arrayBuffer(), { cellDates: true }); const raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
    const pick = (r, k) => { const key = Object.keys(r).find((x) => x.trim().toLowerCase() === k); return key ? r[key] : ""; };
    const toDate = (v) => { if (v instanceof Date) return v.getTime(); const s = String(v).trim(); const m2 = s.match(/^(\\d{1,2})[\\/\\-.](\\d{1,2})[\\/\\-.](\\d{4})$/);
      if (m2) return new Date(+m2[3], +m2[2] - 1, +m2[1], 12).getTime(); const t = Date.parse(s); return isNaN(t) ? Date.now() : t; };
    parsed = raw.map((r) => ({ date: toDate(pick(r, "date")), category: String(pick(r, "category") || "Other").slice(0, 60), amount: Number(String(pick(r, "amount")).replace(/[^\\d.]/g, "")), note: String(pick(r, "note") || "") || undefined })).filter((r) => r.amount > 0);
    m.el.querySelector("#prev").innerHTML = parsed.length ? `Found <b>${parsed.length}</b> expenses totalling <b class="bz-num">${money(parsed.reduce((s, r) => s + r.amount, 0))}</b>.` : `<span class="text-danger">No rows with an amount were found. Check the column names.</span>`;
    m.el.querySelector("#go").disabled = !parsed.length;
  };
  m.el.querySelector("#go").onclick = (e) => busy(e.currentTarget, async () => { const n = await api.m("expenses:importMany", { rows: parsed.slice(0, 500) }); m.close(); toast(n + " expenses imported"); load(); });
};
mEl.onchange = load;
function render() {
  const el = document.getElementById("tbl");
  document.getElementById("tot").textContent = money(rows.reduce((s, r) => s + r.amount, 0));
  if (!rows.length) { el.innerHTML = empty("fa-wallet", "No expenses this month", "Record what you spend on stock, rent, transport and more.", `<button class="bz-btn bz-btn-primary" onclick="document.getElementById('add').click()">Record expense</button>`); return; }
  el.innerHTML = `<table class="bz-table"><thead><tr><th>Date</th><th>Category</th><th>Note</th><th class="text-right">Amount</th><th></th></tr></thead><tbody>` + rows.map((x) => `<tr>
    <td class="text-muted whitespace-nowrap">${date(x.date)}</td><td>${esc(x.category)}</td><td class="text-muted">${esc(x.note || "")}</td><td class="text-right bz-num font-semibold">${money(x.amount)}</td>
    <td class="text-right whitespace-nowrap"><button class="bz-btn bz-btn-ghost bz-btn-sm" data-edit="${x._id}" aria-label="Edit"><i class="fa-solid fa-pen"></i></button>
    <button class="bz-btn bz-btn-danger bz-btn-sm" data-del="${x._id}" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></td></tr>`).join("") + `</tbody></table>`;
}
document.getElementById("tbl").onclick = async (e) => {
  const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
  if (ed) form(rows.find((r) => r._id === ed.dataset.edit));
  if (del && await BZ.confirm("Delete this expense?")) { await api.m("expenses:remove", { id: del.dataset.del }); toast("Deleted"); load(); }
};
async function load() {
  const [y, mo] = mEl.value.split("-").map(Number);
  rows = await api.q("expenses:list", { from: new Date(y, mo - 1, 1).getTime(), to: new Date(y, mo, 1).getTime() - 1 }); render();
}
load();
''', extra='<script src="/vendor/xlsx.full.min.js"></script>')
print("ok")
