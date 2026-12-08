from base import *

TPL = [("blank","Blank spreadsheet","Start from an empty grid","fa-plus","#fff","#1A7F45"),
 ("sales","Daily sales log","Item, quantity, price and totals","fa-cash-register","#1A7F45","#E8F6E0"),
 ("stock","Stock / inventory","Stock in, sold, closing stock, reorder alerts","fa-boxes-stacked","#4F5E00","#F4FFD1"),
 ("budget","Monthly budget","Budget vs actual by category","fa-piggy-bank","#1A7F45","#E8F6E0"),
 ("prices","Price list","Cost, markup and selling price","fa-tags","#4F5E00","#F4FFD1"),
 ("salary","Staff salaries","Basic pay, allowances, deductions, net pay","fa-users","#1A7F45","#E8F6E0"),
 ("debtors","Debtors list","Who owes you and how much is left","fa-hand-holding-dollar","#4F5E00","#F4FFD1")]

app_page("app/sheets.html", "Spreadsheets", "sheets", '''
<div class="flex flex-wrap items-end justify-between gap-4">
  <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px] shadow-[0_10px_20px_-10px_rgba(21,23,31,.6)]"><i class="fa-solid fa-table-cells"></i></span><div><h2 class="text-2xl font-extrabold tracking-tight">Spreadsheets</h2><p class="text-muted">Formulas, templates and Excel import/export. Saved as you type.</p><p class="text-sm font-semibold mt-1" id="lim"></p></div></div>
  <a href="analyze.html" class="bz-btn bz-btn-dark"><i class="fa-solid fa-magnifying-glass-chart text-yellow"></i>Analyse an Excel file</a>
</div>
<h3 class="font-extrabold text-lg mt-8">Start something new</h3>
<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-3" id="tpls">''' + ''.join(f'''<button data-tpl="{k}" class="bz-panel p-4 text-left hover:-translate-y-1 hover:shadow-lg transition group" style="--c:{c}">
  <span class="w-12 h-12 rounded-full grid place-items-center text-lg group-hover:rotate-12 group-hover:scale-110 transition" style="background:{bg};color:{c}"><i class="fa-solid {i}"></i></span>
  <div class="font-semibold mt-3">{t}</div><div class="text-sm text-muted">{d}</div></button>''' for k,t,d,i,c,bg in TPL) + '''</div>
<div class="flex items-center justify-between mt-10"><h3 class="font-extrabold text-lg">Your spreadsheets</h3>
  <label class="bz-btn bz-btn-ghost bz-btn-sm cursor-pointer"><i class="fa-solid fa-file-import"></i>Import Excel / CSV<input type="file" id="imp" accept=".xlsx,.xls,.csv" class="sr-only"></label></div>
<div id="list" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3"></div>''', r'''
const S = window.SheetEngine;
const MAX = me.plan === "pro" ? Infinity : 3;
const H = { b: 1, bg: "#E7EDFF" }, T = { b: 1, bg: "#FFF3D1" }, N = { f: "naira" };
function build(head, rowsN, rowFn, totals) {
  const cells = {}; head.forEach((h, c) => (cells[S.refName(c, 0)] = { v: h, s: H }));
  for (let r = 1; r <= rowsN; r++) rowFn(r + 1).forEach((x, c) => { if (x && (x.v !== undefined)) cells[S.refName(c, r)] = x; });
  if (totals) totals(rowsN + 2).forEach((x, c) => { if (x) cells[S.refName(c, rowsN + 1)] = x; });
  return cells;
}
const TEMPLATES = {
  blank: () => ({ title: "Untitled spreadsheet", cells: {} }),
  sales: () => ({ title: "Daily sales log", widths: { 0: 110, 1: 200, 5: 130 }, cells: build(["Date", "Item", "Qty", "Unit price", "Total", "Payment"], 30,
    (n) => [null, null, null, { v: "", s: N }, { v: `=IF(C${n}="","",C${n}*D${n})`, s: N }], (n) => [{ v: "Total", s: T }, { v: "", s: T }, { v: `=SUM(C2:C${n - 1})`, s: T }, { v: "", s: T }, { v: `=SUM(E2:E${n - 1})`, s: { ...T, f: "naira" } }, { v: "", s: T }]) }),
  stock: () => ({ title: "Stock / inventory", widths: { 0: 190, 7: 110 }, cells: build(["Item", "Opening stock", "Stock in", "Sold", "Closing stock", "Unit cost", "Stock value", "Status"], 25,
    (n) => [null, null, null, null, { v: `=IF(A${n}="","",B${n}+C${n}-D${n})` }, { v: "", s: N }, { v: `=IF(A${n}="","",E${n}*F${n})`, s: N }, { v: `=IF(A${n}="","",IF(E${n}<5,"Reorder","OK"))` }], (n) => [{ v: "Total stock value", s: T }, null, null, null, null, null, { v: `=SUM(G2:G${n - 1})`, s: { ...T, f: "naira" } }]) }),
  budget: () => { const cats = ["Rent", "Stock / inventory", "Salaries", "Transport", "Fuel & generator", "Electricity", "Data & airtime", "Marketing", "Repairs", "Other"];
    return { title: "Monthly budget", widths: { 0: 180 }, cells: build(["Category", "Budgeted", "Actual", "Difference", "% used"], cats.length,
      (n) => [{ v: cats[n - 2] }, { v: "", s: N }, { v: "", s: N }, { v: `=B${n}-C${n}`, s: N }, { v: `=IF(B${n}=0,0,C${n}/B${n})`, s: { f: "percent" } }], (n) => [{ v: "Total", s: T }, { v: `=SUM(B2:B${n - 1})`, s: { ...T, f: "naira" } }, { v: `=SUM(C2:C${n - 1})`, s: { ...T, f: "naira" } }, { v: `=B${n}-C${n}`, s: { ...T, f: "naira" } }, { v: `=IF(B${n}=0,0,C${n}/B${n})`, s: { ...T, f: "percent" } }]) }; },
  prices: () => ({ title: "Price list", widths: { 0: 200 }, cells: build(["Product", "Cost price", "Markup %", "Selling price", "Profit per unit"], 25,
    (n) => [null, { v: "", s: N }, { v: "", s: { f: "percent" } }, { v: `=IF(B${n}="","",B${n}*(1+C${n}))`, s: N }, { v: `=IF(B${n}="","",D${n}-B${n})`, s: N }]) }),
  salary: () => ({ title: "Staff salaries", widths: { 0: 180, 1: 140 }, cells: build(["Name", "Role", "Basic pay", "Allowances", "Deductions", "Net pay"], 15,
    (n) => [null, null, { v: "", s: N }, { v: "", s: N }, { v: "", s: N }, { v: `=IF(A${n}="","",C${n}+D${n}-E${n})`, s: N }], (n) => [{ v: "Total", s: T }, null, { v: `=SUM(C2:C${n - 1})`, s: { ...T, f: "naira" } }, { v: `=SUM(D2:D${n - 1})`, s: { ...T, f: "naira" } }, { v: `=SUM(E2:E${n - 1})`, s: { ...T, f: "naira" } }, { v: `=SUM(F2:F${n - 1})`, s: { ...T, f: "naira" } }]) }),
  debtors: () => ({ title: "Debtors list", widths: { 0: 180, 1: 140 }, cells: build(["Customer", "Phone", "Amount owed", "Amount paid", "Balance", "Status"], 25,
    (n) => [null, null, { v: "", s: N }, { v: "", s: N }, { v: `=IF(A${n}="","",C${n}-D${n})`, s: N }, { v: `=IF(A${n}="","",IF(E${n}<=0,"Cleared","Owing"))` }], (n) => [{ v: "Total owed to you", s: T }, null, null, null, { v: `=SUM(E2:E${n - 1})`, s: { ...T, f: "naira" } }]) }),
};
// clean empty placeholders
const tidy = (cells) => { Object.keys(cells).forEach((k) => { const c = cells[k]; if ((c.v === "" || c.v === undefined) && (!c.s || !Object.keys(c.s).length)) delete cells[k]; }); return cells; };
async function createFrom(t, extra = {}) {
  const x = { ...t, ...extra };
  const id = await api.m("sheets:create", { title: x.title, data: JSON.stringify({ cells: tidy(x.cells), widths: x.widths || {} }), rows: x.rows || 60, cols: x.cols || 12 });
  location.href = "sheet.html?id=" + id;
}
if (param("new")) createFrom(TEMPLATES.blank(), { title: "Untitled spreadsheet" }).catch((e) => toast(e.message, "err"));
document.getElementById("tpls").onclick = (e) => { const b = e.target.closest("[data-tpl]"); if (!b) return; busy(b, () => createFrom(TEMPLATES[b.dataset.tpl]())).catch(() => {}); };
document.getElementById("imp").onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const wb = XLSX.read(await f.arrayBuffer(), { cellFormula: true }); const ws = wb.Sheets[wb.SheetNames[0]]; if (!ws["!ref"]) return toast("That file looks empty.", "err");
    const rg = XLSX.utils.decode_range(ws["!ref"]), cells = {}, maxR = me.plan === "pro" ? 2000 : 200;
    for (let r = rg.s.r; r <= Math.min(rg.e.r, maxR - 1); r++) for (let c = rg.s.c; c <= Math.min(rg.e.c, 51); c++) {
      const x = ws[XLSX.utils.encode_cell({ r, c })]; if (!x) continue;
      const raw = x.f ? "=" + x.f : x.t === "n" ? String(x.v) : String(x.w ?? x.v ?? ""); if (raw !== "") cells[S.refName(c, r)] = { v: raw };
    }
    await createFrom({ title: f.name.replace(/\.[^.]+$/, ""), cells, rows: Math.min(maxR, Math.max(50, rg.e.r + 10)), cols: Math.min(52, Math.max(10, rg.e.c + 3)) });
  } catch (err) { toast(err.message || "Couldn't read that file.", "err"); }
};
const COLORS = ["#1A7F45", "#0E0E10", "#0F5A36"];
async function load() {
  const rows = await api.q("sheets:list");
  document.getElementById("lim").textContent = me.plan === "pro" ? "Pro: unlimited spreadsheets, up to 2,000 rows each." : `Free plan: ${rows.length} of 3 spreadsheets used, up to 200 rows each.`;
  document.getElementById("list").innerHTML = rows.length ? rows.map((s, i) => `<div class="bz-panel p-4 flex gap-3 items-start hover:shadow-lg transition">
    <a href="sheet.html?id=${s._id}" class="w-12 h-12 shrink-0 rounded-full grid place-items-center text-white" style="background:${COLORS[i % COLORS.length]}"><i class="fa-solid fa-table-cells"></i></a>
    <a href="sheet.html?id=${s._id}" class="flex-1 min-w-0"><div class="font-semibold truncate">${esc(s.title)}</div><div class="text-sm text-muted">Edited ${date(s.updatedAt)} · ${s.rows} rows</div></a>
    <div class="flex gap-1"><button class="bz-btn bz-btn-ghost bz-btn-sm" data-dup="${s._id}" aria-label="Duplicate" title="Duplicate"><i class="fa-regular fa-copy"></i></button><button class="bz-btn bz-btn-danger bz-btn-sm" data-del="${s._id}" aria-label="Delete" title="Delete"><i class="fa-solid fa-trash"></i></button></div></div>`).join("")
    : `<div class="sm:col-span-2 lg:col-span-3 bz-panel">${empty("fa-table-cells", "No spreadsheets yet", "Pick a template above. The daily sales log is a good place to start.")}</div>`;
}
document.getElementById("list").onclick = async (e) => {
  const d = e.target.closest("[data-del]"), u = e.target.closest("[data-dup]");
  try {
    if (d && await BZ.confirm("Delete this spreadsheet?")) { await api.m("sheets:remove", { id: d.dataset.del }); toast("Deleted"); load(); }
    if (u) { const id = await api.m("sheets:duplicate", { id: u.dataset.dup }); toast("Copy created"); load(); }
  } catch (err) { toast(err.message, "err"); }
};
load();
''', extra='<script src="/vendor/xlsx.full.min.js"></script><script src="../js/sheet-engine.js"></script>')

COLS = ["", "#F4FFD1", "#DDFF4A", "#E8F6E0", "#BFD0FF", "#F1F1EC"]
FCS = ["", "#E5484D", "#1A7F45", "#0F5A36", "#4F5E00"]
app_page("app/sheet.html", "Spreadsheet", "sheets", '''
<div class="flex flex-wrap items-center gap-3">
  <a href="sheets.html" class="w-9 h-9 grid place-items-center rounded-lg border border-line bg-white" aria-label="Back to spreadsheets"><i class="fa-solid fa-arrow-left"></i></a>
  <span class="w-9 h-9 rounded-lg grid place-items-center text-white" style="background:#1A7F45"><i class="fa-solid fa-table-cells"></i></span>
  <input id="title" class="font-display font-bold text-xl bg-transparent border border-transparent hover:border-line focus:border-ledger focus:bg-white rounded-lg px-2 py-1 min-w-0 flex-1 sm:flex-none sm:w-80 outline-none" aria-label="Spreadsheet name">
  <span id="status" class="text-sm text-muted"><i class="fa-solid fa-check text-green mr-1.5"></i>Saved</span>
  <div class="ml-auto flex flex-wrap gap-2">
    <button id="help" class="bz-btn bz-btn-ghost bz-btn-sm"><i class="fa-solid fa-square-root-variable"></i><span class="hidden sm:inline">Formulas</span></button>
    <button id="imp" class="bz-btn bz-btn-ghost bz-btn-sm"><i class="fa-solid fa-file-import"></i><span class="hidden sm:inline">Import</span></button><input type="file" id="impfile" accept=".xlsx,.xls,.csv" class="hidden">
    <div class="relative group"><button class="bz-btn bz-btn-primary bz-btn-sm"><i class="fa-solid fa-download"></i>Export</button>
      <div class="hidden group-focus-within:block group-hover:block absolute right-0 top-full pt-1 z-30"><div class="bz-panel shadow-xl py-1.5 w-44">
        <button id="exp-xlsx" class="w-full text-left px-4 py-2 text-sm hover:bg-paper"><i class="fa-solid fa-file-excel text-blue mr-2"></i>Excel (.xlsx)</button>
        <button id="exp-csv" class="w-full text-left px-4 py-2 text-sm hover:bg-paper"><i class="fa-solid fa-file-csv text-blue mr-2"></i>CSV</button>
        <button id="exp-print" class="w-full text-left px-4 py-2 text-sm hover:bg-paper"><i class="fa-solid fa-print text-blue mr-2"></i>Print / PDF</button></div></div></div>
    <button id="del" class="bz-btn bz-btn-danger bz-btn-sm" aria-label="Delete spreadsheet"><i class="fa-solid fa-trash"></i></button>
  </div>
</div>
<div class="bz-panel mt-4 px-2 py-1.5 flex flex-wrap items-center gap-0.5" role="toolbar" aria-label="Formatting">
  <button class="bz-tb" id="tb-undo" title="Undo (Ctrl+Z)" aria-label="Undo"><i class="fa-solid fa-rotate-left"></i></button>
  <button class="bz-tb" id="tb-redo" title="Redo (Ctrl+Y)" aria-label="Redo"><i class="fa-solid fa-rotate-right"></i></button>
  <span class="w-px h-6 bg-line mx-1"></span>
  <select id="tb-fmt" class="bz-input !w-auto !py-1.5 !text-sm" aria-label="Number format"><option value="">General</option><option value="naira">₦ Naira</option><option value="number">1,234.00</option><option value="int">1,234</option><option value="percent">Percent %</option></select>
  <span class="w-px h-6 bg-line mx-1"></span>
  <button class="bz-tb font-bold" id="tb-b" title="Bold (Ctrl+B)" aria-label="Bold">B</button>
  <button class="bz-tb italic" id="tb-i" title="Italic (Ctrl+I)" aria-label="Italic">I</button>
  <button class="bz-tb" id="tb-left" title="Align left" aria-label="Align left"><i class="fa-solid fa-align-left"></i></button>
  <button class="bz-tb" id="tb-center" title="Align centre" aria-label="Align centre"><i class="fa-solid fa-align-center"></i></button>
  <button class="bz-tb" id="tb-right" title="Align right" aria-label="Align right"><i class="fa-solid fa-align-right"></i></button>
  <span class="w-px h-6 bg-line mx-1"></span>
  <div class="relative group"><button class="bz-tb" title="Fill colour" aria-label="Fill colour"><i class="fa-solid fa-fill-drip"></i></button>
    <div class="hidden group-hover:flex group-focus-within:flex absolute left-0 top-full pt-1 z-30"><div class="bz-panel shadow-xl p-2 flex gap-1.5">''' + ''.join(f'<button class="bz-sw" data-bg="{c}" style="background:{c or "#fff"}" aria-label="Fill {c or "none"}">{"" if c else "<i class=\'fa-solid fa-ban text-[10px] text-muted\'></i>"}</button>' for c in COLS) + '''</div></div></div>
  <div class="relative group"><button class="bz-tb" title="Text colour" aria-label="Text colour"><i class="fa-solid fa-font"></i></button>
    <div class="hidden group-hover:flex group-focus-within:flex absolute left-0 top-full pt-1 z-30"><div class="bz-panel shadow-xl p-2 flex gap-1.5">''' + ''.join(f'<button class="bz-sw grid place-items-center font-bold text-xs" data-fc="{c}" style="color:{c or "#141A33"}" aria-label="Text {c or "default"}">A</button>' for c in FCS) + '''</div></div></div>
  <button class="bz-tb" id="tb-clear" title="Clear formatting" aria-label="Clear formatting"><i class="fa-solid fa-eraser"></i></button>
  <span class="w-px h-6 bg-line mx-1"></span>
  <button class="bz-tb text-green font-bold" id="tb-sum" title="AutoSum" aria-label="AutoSum">Σ</button>
  <button class="bz-tb" id="tb-insrow" title="Insert row above" aria-label="Insert row"><i class="fa-solid fa-arrows-down-to-line"></i></button>
  <button class="bz-tb" id="tb-delrow" title="Delete row" aria-label="Delete row"><i class="fa-solid fa-delete-left"></i></button>
  <button class="bz-tb text-sm" id="tb-addrows" title="Add 20 rows">+20 rows</button>
  <button class="bz-tb text-sm" id="tb-addcol" title="Add column">+ column</button>
</div>
<div class="flex items-stretch mt-2 bz-panel !rounded-xl overflow-hidden">
  <span id="ref" class="w-24 shrink-0 grid place-items-center text-sm font-semibold border-r border-line bg-paper">A1</span>
  <span class="px-3 grid place-items-center text-green font-bold italic">fx</span>
  <input id="fx" class="flex-1 min-w-0 px-2 py-2 outline-none text-sm" placeholder="Type a value or a formula like =SUM(B2:B10)" aria-label="Formula bar">
</div>
<div id="wrap" class="bz-gridwrap mt-2 outline-none"><table id="grid" class="bz-grid"></table></div>
<div class="flex justify-between text-sm text-muted mt-2 px-1"><span id="stats"></span><span class="hidden sm:inline">Double-click or start typing to edit · Click cells while writing a formula</span></div>''', '''
const id = param("id"); if (!id) { location.href = "sheets.html"; return; }
(document.querySelector("header h1") || {}).textContent = "Spreadsheets";
try { await SheetEditor(id); } catch (e) { toast(e.message, "err"); }
''', extra='<script src="/vendor/xlsx.full.min.js"></script><script src="../js/sheet-engine.js"></script><script src="../js/sheet-editor.js"></script>')
print("ok")
