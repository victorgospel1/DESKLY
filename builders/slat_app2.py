from base import *
SLAT = '<script src="../js/kit.js"></script>'

# ================= RECEIPTS =================
app_page("app/receipts.html", "Receipts", "receipts", '''
<div class="flex flex-wrap items-end justify-between gap-4">
  <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px] shadow-[0_10px_20px_-10px_rgba(21,23,31,.6)]"><i class="fa-solid fa-receipt"></i></span><div><h2 class="text-2xl font-extrabold tracking-tight">Receipts</h2><p class="text-muted">Snap every receipt. Label it once, find it any time.</p></div></div>
  <div class="flex gap-2">
    <label class="bz-btn bz-btn-primary cursor-pointer"><i class="fa-solid fa-camera"></i>Snap receipt<input type="file" id="cam" accept="image/*" capture="environment" class="sr-only"></label>
    <label class="bz-btn bz-btn-ghost cursor-pointer"><i class="fa-solid fa-upload"></i>Upload<input type="file" id="up" accept="image/*" multiple class="sr-only"></label>
  </div>
</div>
<div class="flex flex-wrap items-center gap-2 mt-6">
  <select id="month" class="bz-input !w-auto" aria-label="Month"></select>
  <div class="bz-seg" id="kind"><button data-k="all" class="on">All</button><button data-k="expense">Expenses</button><button data-k="sale">Sales</button><button data-k="unlinked">Not in ledger</button></div>
  <input id="q" class="bz-input sm:!w-64 sm:ml-auto" placeholder="Search vendor, category, note" aria-label="Search">
</div>
<p class="text-sm text-muted mt-3" id="allow"></p>
<div id="grid" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-3"></div>''', r'''
let rows = [], kind = "all";
const allow = () => (document.getElementById("allow").textContent = `AI reading: ${BZ.me.freeLeft.receipt} free today, then 2 credits each · ${BZ.me.credits} credits`);
allow();
document.getElementById("kind").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; kind = b.dataset.k; document.querySelectorAll("#kind button").forEach((x) => x.classList.toggle("on", x === b)); render(); };
document.getElementById("q").oninput = render; document.getElementById("month").onchange = render;

async function compress(file) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.82));
}
async function upload(file) {
  const blob = await compress(file), url = await api.m("receipts:uploadUrl");
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
  if (!r.ok) throw new Error("Upload failed. Check your connection.");
  return { storageId: (await r.json()).storageId, preview: URL.createObjectURL(blob) };
}
async function handleFiles(files) {
  for (const f of [...files].slice(0, 10)) {
    try { toast("Uploading " + f.name + "…"); const u = await upload(f); await labelForm({ storageId: u.storageId, url: u.preview, kind: "expense", date: Date.now() }, true); }
    catch (e) { toast(e.message, "err"); break; }
  }
}
document.getElementById("cam").onchange = (e) => { handleFiles(e.target.files); e.target.value = ""; };
document.getElementById("up").onchange = (e) => { handleFiles(e.target.files); e.target.value = ""; };
if (param("snap")) setTimeout(() => document.getElementById("cam").click(), 300);

function labelForm(r, isNew) {
  return new Promise((resolve) => {
    const m = modal(`<form class="grid sm:grid-cols-[.9fr_1fr]" autocomplete="off">
      <div class="bg-paper p-6 grid place-items-center"><a href="${esc(r.url)}" target="_blank" rel="noopener" title="Open full photo" class="relative block"><span class="absolute -inset-3 rounded-full border-2 border-dashed border-blue/25 bz-spin-slow"></span><img src="${esc(r.url)}" alt="Receipt" class="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full object-cover ring-8 ring-white shadow-xl"><span class="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-ink text-white grid place-items-center ring-4 ring-paper text-sm"><i class="fa-solid fa-up-right-and-down-left-from-center"></i></span></a></div>
      <div class="p-6 space-y-3.5">
        <div class="flex items-center justify-between gap-2 pr-10"><h3 class="text-xl font-extrabold">${isNew ? "Label receipt" : "Receipt"}</h3><div class="bz-seg"><button type="button" data-t="expense">Expense</button><button type="button" data-t="sale">Sale</button></div></div>
        <button type="button" id="rd" class="bz-btn bz-btn-dark w-full" data-busy="Reading receipt…"><i class="fa-solid fa-wand-magic-sparkles text-yellow"></i>Fill in with AI</button>
        <div><label class="bz-label" for="rv">Vendor / customer</label><input id="rv" class="bz-input" value="${esc(r.vendor || "")}"></div>
        <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="ra">Total (₦)</label><input id="ra" type="number" min="0" step="any" class="bz-input" value="${r.amount ?? ""}"></div><div><label class="bz-label" for="rdt">Date</label><input id="rdt" type="date" class="bz-input" value="${BZ.dateInput(r.date)}"></div></div>
        <div><label class="bz-label" for="rc">Category</label><select id="rc" class="bz-input"><option value="">—</option>${[...new Set([...Slat.EXPENSE_CATS, ...Slat.SALE_CATS])].map((c) => `<option ${c === r.category ? "selected" : ""}>${c}</option>`).join("")}</select></div>
        <div><label class="bz-label" for="rn">Note</label><input id="rn" class="bz-input" value="${esc(r.note || "")}"></div>
        <label class="flex items-center gap-2.5 text-sm font-semibold ${r.entryId ? "hidden" : ""}"><input type="checkbox" id="rl" class="w-4 h-4 accent-[#3D2EFF]" ${isNew ? "checked" : ""}>Also add it to my ledger</label>
        ${r.entryId ? `<p class="text-sm rounded-lg bg-blue-soft text-blue-deep font-semibold px-3 py-2"><i class="fa-solid fa-link mr-1"></i>Linked to a ledger entry</p>` : ""}
        <div class="flex justify-between gap-2 pt-1">${!isNew ? `<button type="button" id="rx" class="bz-btn bz-btn-danger" aria-label="Delete"><i class="fa-solid fa-trash"></i></button>` : "<span></span>"}
          <div class="flex gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Close</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save</button></div></div>
      </div></form>`, { wide: true });
    const $ = (id) => m.el.querySelector("#" + id); let kindV = r.kind || "expense";
    const setK = (k) => { kindV = k; m.el.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("on", b.dataset.t === k)); }; setK(kindV);
    m.el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => setK(b.dataset.t)));
    $("rd").onclick = (e) => busy(e.currentTarget, async () => {
      const x = await api.a("ai:readReceipt", { storageId: r.storageId });
      if (x.vendor) $("rv").value = x.vendor; if (x.amount) $("ra").value = x.amount; if (x.date) $("rdt").value = x.date; if (x.category) $("rc").value = x.category; if (x.kind) setK(x.kind);
      toast("Filled in. Check it looks right."); await BZ.refreshMe(); allow();
    }).catch(() => {});
    if ($("rx")) $("rx").onclick = async () => { if (!(await BZ.confirm("Delete this receipt photo?"))) return; await api.m("receipts:remove", { id: r._id }); m.close(); load(); resolve(); };
    m.el.addEventListener("click", (e) => { if (e.target.closest("[data-close]") || e.target === m.el) resolve(); });
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(m.el.querySelector("button[data-busy='Saving…']"), async () => {
      const f = { kind: kindV, vendor: $("rv").value || undefined, amount: Number($("ra").value) || undefined, category: $("rc").value || undefined, date: BZ.fromDateInput($("rdt").value) || Date.now(), note: $("rn").value || undefined };
      const id = await api.m("receipts:save", { id: r._id, storageId: isNew ? r.storageId : undefined, ...f });
      m.close(); toast("Receipt saved"); await load();
      if ($("rl") && $("rl").checked && !r.entryId) {
        const rec = rows.find((x) => x._id === id);
        Slat.entryForm({ type: f.kind, receipt: rec, prefill: { item: f.vendor ? (f.kind === "sale" ? "Sale to " : "") + f.vendor : "", amount: f.amount, date: f.date, category: f.category, party: f.vendor, note: f.note }, onSaved: load });
      }
      resolve();
    }).catch(() => {}); };
  });
}
function months() { const sel = document.getElementById("month"), set = new Set(rows.map((r) => new Date(r.date).toISOString().slice(0, 7))), cur = sel.value;
  sel.innerHTML = `<option value="">All months</option>` + [...set].sort().reverse().map((k) => `<option value="${k}">${new Date(k + "-01").toLocaleString("en-GB", { month: "long", year: "numeric" })}</option>`).join(""); sel.value = cur; }
function render() {
  const q = document.getElementById("q").value.toLowerCase(), mo = document.getElementById("month").value, el = document.getElementById("grid");
  const list = rows.filter((r) => (kind === "all" || (kind === "unlinked" ? !r.entryId : r.kind === kind)) && (!mo || new Date(r.date).toISOString().startsWith(mo)) && (!q || [r.vendor, r.category, r.note].join(" ").toLowerCase().includes(q)));
  if (!rows.length) { el.innerHTML = `<div class="col-span-full bz-panel">${empty("fa-receipt", "No receipts yet", "Tap Snap receipt to take a photo. Tallyo can read the vendor, total and date for you.")}</div>`; return; }
  if (!list.length) { el.innerHTML = `<div class="col-span-full bz-panel p-6 text-muted">No receipts match.</div>`; return; }
  el.innerHTML = list.map((r) => `<button class="bz-card p-5 text-center group" data-r="${r._id}">
    <span class="relative block mx-auto w-28 h-28"><span class="absolute -inset-1.5 rounded-full border-2 border-dashed border-transparent group-hover:border-blue/40 transition"></span>
      <img src="${esc(r.url)}" alt="" loading="lazy" class="relative w-28 h-28 rounded-full object-cover ring-4 ring-paper shadow-[0_12px_24px_-14px_rgba(21,23,31,.6)] group-hover:scale-105 transition duration-300">
      ${r.entryId ? '<span class="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full bg-blue text-white grid place-items-center text-[10px] ring-[3px] ring-white" title="In ledger"><i class="fa-solid fa-link"></i></span>' : ""}</span>
    <b class="block truncate text-sm mt-3">${esc(r.vendor || "Unlabelled")}</b>
    <span class="block bz-figure text-base mt-0.5">${r.amount ? money(r.amount) : "—"}</span>
    <span class="block text-xs text-muted mt-0.5">${date(r.date)}</span>
    <span class="flex gap-1.5 mt-3 flex-wrap justify-center"><span class="bz-chip bz-chip-${r.kind}">${r.kind}</span>${r.category ? `<span class="bz-chip">${esc(r.category)}</span>` : ""}</span></button>`).join("");
}
document.getElementById("grid").onclick = (e) => { const b = e.target.closest("[data-r]"); if (b) labelForm(rows.find((x) => x._id === b.dataset.r), false); };
async function load() { rows = await api.q("receipts:list"); months(); render(); }
load();
''', extra=SLAT)

# ================= TOOLS =================
CALCS = [
 ("profit","fa-sack-dollar","Profit & margin",[("cost","Cost price (₦)",""),("price","Selling price (₦)",""),("qty","Quantity","1")]),
 ("markup","fa-tags","Price with markup",[("cost","Cost price (₦)",""),("pct","Markup (%)","30")]),
 ("discount","fa-percent","Discount",[("price","Price (₦)",""),("pct","Discount (%)","10")]),
 ("vat","fa-landmark","VAT",[("amt","Amount (₦)",""),("rate","VAT rate (%)","7.5")]),
 ("breakeven","fa-scale-balanced","Break-even",[("fixed","Monthly fixed costs (₦)",""),("price","Price per unit (₦)",""),("cost","Cost per unit (₦)","")]),
 ("loan","fa-building-columns","Loan repayment",[("p","Loan amount (₦)",""),("rate","Interest per month (%)","4"),("n","Months","6")]),
 ("unit","fa-boxes-stacked","Bulk to unit price",[("pack","Bulk price (₦)",""),("units","Units in bulk",""),("sell","Your selling price per unit (₦)","")]),
 ("split","fa-people-arrows","Deposit & balance",[("total","Total (₦)",""),("dep","Deposit (%)","50"),("parts","Pay balance in (instalments)","1")]),
 ("target","fa-bullseye","Sales target",[("profit","Profit you want this month (₦)",""),("margin","Your profit margin (%)","25"),("days","Days you work a month","26")]),
 ("fx","fa-money-bill-transfer","Currency",[("amt","Amount",""),("rate","Rate (₦ per 1 unit)","1550")]),
]
SUMS = {"profit":"Profit, margin and markup from cost and selling price","markup":"Your selling price from cost plus a markup %","discount":"The new price after taking a % off",
 "vat":"Add 7.5% VAT, or find the VAT inside a price","breakeven":"How much to sell each month to cover your costs","loan":"Monthly repayment and total interest on a loan",
 "unit":"Cost of one piece from a bulk or bale price","split":"Deposit, balance and instalments for a job","target":"Daily sales you need to hit a profit goal","fx":"Turn dollars, pounds or any currency into naira"}
def _fields(k, fields):
    return ''.join('<div><label class="bz-label" for="%s-%s">%s</label><input id="%s-%s" data-f="%s" type="number" step="any" inputmode="decimal" class="bz-input bz-num" value="%s"></div>' % (k, f, l, k, f, f, d) for f, l, d in fields)
VATSEG = '<div class="bk-mode" data-vatmode><button type="button" class="on" data-m="add">Add VAT</button><button type="button" data-m="remove">VAT included</button></div>'
WAIT = '<span class="tw-wait"><i class="fa-solid fa-calculator"></i>Fill in the boxes and the answer shows here.</span>'
calc_html = ''.join('<section class="tw-tool" data-calc="%s" hidden><div class="tw-tool-h"><span class="tw-ic"><i class="fa-solid %s"></i></span><div><h3>%s</h3><p>%s</p></div></div><div class="tw-body"><div class="tw-fields">%s%s</div><div class="tw-out" data-out>%s</div></div></section>' % (k, i, t, SUMS[k], _fields(k, fields), VATSEG if k == "vat" else "", WAIT) for k, i, t, fields in CALCS)
tile_html = ''.join('<button type="button" class="tw-tile" data-pick="%s"><span class="tw-ic"><i class="fa-solid %s"></i></span><b>%s</b><small>%s</small></button>' % (k, i, t, SUMS[k]) for k, i, t, fields in CALCS) + \
  '<button type="button" class="tw-tile" data-pick="pricelist"><span class="tw-ic"><i class="fa-solid fa-list"></i></span><b>Price list</b><small>Send your products and prices on WhatsApp or print them</small></button>' + \
  '<a href="qr.html" class="tw-tile"><span class="tw-ic"><i class="fa-solid fa-qrcode"></i></span><b>QR codes <i class="fa-solid fa-arrow-up-right-from-square tw-ext"></i></b><small>For your account number, WhatsApp, menu or website</small></a>' + \
  '<a href="pdf-tools.html" class="tw-tile"><span class="tw-ic"><i class="fa-solid fa-file-pdf"></i></span><b>PDF tools <i class="fa-solid fa-arrow-up-right-from-square tw-ext"></i></b><small>Merge, split, compress, photos to PDF</small></a>'
TOOLS_HTML = open("/home/claude/build/tools_page.html").read().replace("__N__", str(len(CALCS) + 3)).replace("__TILES__", tile_html).replace("__CALCS__", calc_html)
app_page("app/tools.html", "Business tools", "tools", TOOLS_HTML, open("/home/claude/build/tools_page.js").read())


# ================= QUICK LINKS =================
app_page("app/links.html", "Quick links", "links", '''
<div class="flex flex-wrap items-end justify-between gap-4">
  <div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px] shadow-[0_10px_20px_-10px_rgba(21,23,31,.6)]"><i class="fa-solid fa-link"></i></span><div><h2 class="text-2xl font-extrabold tracking-tight">Quick links</h2><p class="text-muted">Keep the links you open every day in one place. Share the ones you choose as a public page.</p></div></div>
</div>
<form id="f" class="bz-panel p-4 mt-6 grid md:grid-cols-[1.4fr_1fr_.8fr_auto_auto] gap-2 items-end" autocomplete="off">
  <div><label class="bz-label !text-xs" for="lu">Link</label><input id="lu" class="bz-input" placeholder="paste a link, e.g. instagram.com/yourshop" required></div>
  <div><label class="bz-label !text-xs" for="lt">Name</label><input id="lt" class="bz-input" placeholder="Optional"></div>
  <div><label class="bz-label !text-xs" for="lc">Group</label><input id="lc" class="bz-input" list="cats" placeholder="e.g. Suppliers"><datalist id="cats"></datalist></div>
  <label class="flex items-center gap-2 text-sm font-semibold h-11 px-2"><input type="checkbox" id="lp" class="w-4 h-4 accent-[#3D2EFF]">Public</label>
  <button class="bz-btn bz-btn-primary h-11" data-busy="Saving…"><i class="fa-solid fa-plus"></i>Save</button>
</form>
<div class="grid lg:grid-cols-[1fr_320px] gap-4 mt-4 items-start">
  <div><input id="q" class="bz-input mb-3" placeholder="Search links" aria-label="Search links"><div id="list" class="space-y-5"></div></div>
  <aside class="bz-panel p-5 lg:sticky lg:top-24" id="pub"></aside>
</div>''', r'''
let rows = [], biz = await api.q("business:get");
const fav = (u) => `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(u)}`;
const pubUrl = (slug) => location.origin + location.pathname.replace(/app\/[^/]*$/, "") + "p.html?u=" + slug;
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => {
  await api.m("links:save", { url: document.getElementById("lu").value, title: document.getElementById("lt").value, category: document.getElementById("lc").value || undefined, public: document.getElementById("lp").checked });
  e.target.reset(); toast("Link saved"); load(); }).catch(() => {}); };
document.getElementById("q").oninput = render;
function render() {
  const q = document.getElementById("q").value.toLowerCase(), el = document.getElementById("list");
  document.getElementById("cats").innerHTML = [...new Set(rows.map((r) => r.category).filter(Boolean))].map((c) => `<option value="${esc(c)}">`).join("");
  const list = rows.filter((r) => !q || [r.title, r.url, r.category].join(" ").toLowerCase().includes(q));
  if (!rows.length) { el.innerHTML = `<div class="bz-panel">${empty("fa-link", "No links saved yet", "Save your bank app, supplier WhatsApp groups, social pages, anything you open often.")}</div>`; return; }
  const groups = {}; list.forEach((r) => (groups[r.category || "Other"] ??= []).push(r));
  el.innerHTML = Object.entries(groups).sort((a, b) => (a[0] === "Other") - (b[0] === "Other") || a[0].localeCompare(b[0])).map(([g, ls]) => `<div><div class="bz-kicker mb-2">${esc(g)}</div><div class="grid sm:grid-cols-2 gap-2">${ls.map((l) => `<div class="bz-panel p-3 flex items-center gap-3 group">
    <a href="${esc(l.url)}" target="_blank" rel="noopener" data-open="${l._id}" class="flex items-center gap-3 flex-1 min-w-0"><span class="w-10 h-10 rounded-full bg-paper ring-1 ring-line grid place-items-center shrink-0"><img src="${fav(l.url)}" alt="" class="w-5 h-5" loading="lazy"></span>
    <span class="min-w-0"><span class="block font-bold truncate">${esc(l.title)}</span><span class="block text-xs text-muted truncate">${esc(l.url.replace(/^https?:\/\//, ""))}</span></span></a>
    ${l.public ? '<span class="bz-chip bz-chip-blue" title="Shown on your public page">public</span>' : ""}
    <div class="flex opacity-60 group-hover:opacity-100"><button class="w-8 h-8 rounded-lg hover:bg-paper" data-copy="${l._id}" aria-label="Copy link"><i class="fa-regular fa-copy"></i></button><button class="w-8 h-8 rounded-lg hover:bg-paper" data-edit="${l._id}" aria-label="Edit"><i class="fa-solid fa-pen"></i></button><button class="w-8 h-8 rounded-lg hover:bg-paper text-danger" data-del="${l._id}" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></div></div>`).join("")}</div></div>`).join("") || `<div class="bz-panel p-6 text-muted">No links match.</div>`;
}
document.getElementById("list").onclick = async (e) => {
  const get = (a) => rows.find((r) => r._id === e.target.closest(`[${a}]`)?.getAttribute(a));
  if (e.target.closest("[data-open]")) api.m("links:trackOwn", { id: e.target.closest("[data-open]").dataset.open }).catch(() => {});
  const c = get("data-copy"); if (c) { await navigator.clipboard.writeText(c.url); toast("Copied"); }
  const d = get("data-del"); if (d && await BZ.confirm("Delete this link?")) { await api.m("links:remove", { id: d._id }); load(); }
  const ed = get("data-edit"); if (ed) { const m = modal(`<form class="p-6 space-y-4"><h3 class="text-xl font-extrabold">Edit link</h3>
    <div><label class="bz-label" for="eu">Link</label><input id="eu" class="bz-input" value="${esc(ed.url)}" required></div><div><label class="bz-label" for="et">Name</label><input id="et" class="bz-input" value="${esc(ed.title)}"></div>
    <div><label class="bz-label" for="ec">Group</label><input id="ec" class="bz-input" value="${esc(ed.category || "")}"></div><label class="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" id="ep" class="w-4 h-4" ${ed.public ? "checked" : ""}>Show on my public page</label>
    <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save</button></div></form>`);
    m.el.querySelector("form").onsubmit = (ev) => { ev.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => { await api.m("links:save", { id: ed._id, url: m.el.querySelector("#eu").value, title: m.el.querySelector("#et").value, category: m.el.querySelector("#ec").value || undefined, public: m.el.querySelector("#ep").checked }); m.close(); load(); }); }; }
};
function drawPub() {
  const el = document.getElementById("pub"), pubs = rows.filter((r) => r.public).length, slug = biz?.linksSlug || "";
  el.innerHTML = `<h3 class="font-extrabold">Your public page</h3><p class="text-sm text-muted mt-1">${pubs} public link${pubs === 1 ? "" : "s"}. Tick “Public” on any link to add it.</p>
    <form id="sf" class="mt-4 space-y-2"><label class="bz-label !text-xs" for="sl">Page name</label><div class="flex gap-2"><input id="sl" class="bz-input" value="${esc(slug)}" placeholder="yourshop"><button class="bz-btn bz-btn-dark" data-busy="…">Save</button></div></form>
    ${slug ? `<div class="mt-4 rounded-xl bg-paper p-3 text-sm break-all font-semibold">${esc(pubUrl(slug))}</div><div class="flex gap-2 mt-2"><button id="cpu" class="bz-btn bz-btn-ghost bz-btn-sm flex-1"><i class="fa-regular fa-copy"></i>Copy</button><a href="${esc(pubUrl(slug))}" target="_blank" class="bz-btn bz-btn-ghost bz-btn-sm flex-1"><i class="fa-solid fa-arrow-up-right-from-square"></i>Open</a></div>` : ""}`;
  el.querySelector("#sf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => {
    biz = biz || {}; await api.m("business:save", { name: biz.name || me.businessName || "My business", phone: biz.phone, email: biz.email, address: biz.address, bankName: biz.bankName, accountName: biz.accountName, accountNumber: biz.accountNumber, footerNote: biz.footerNote, displayMode: biz.displayMode, bannerColor: biz.bannerColor, linksSlug: el.querySelector("#sl").value });
    biz = await api.q("business:get"); toast("Public page saved"); drawPub(); }).catch(() => {}); };
  const cpu = el.querySelector("#cpu"); if (cpu) cpu.onclick = async () => { await navigator.clipboard.writeText(pubUrl(slug)); toast("Copied"); };
}
async function load() { rows = await api.q("links:list"); render(); drawPub(); }
load();
''')

# ================= PROFILE =================
SWATCHES = ["#3D2EFF","#2A1ED6","#0E0E10","#0E0E10","#DDFF4A","#0F766E","#B42318","#7C3AED","#C2410C","#475569"]
app_page("app/profile.html", "Profile", "profile", '''
<div class="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
  <div class="space-y-5">
    <form id="bf" class="bz-panel p-6 space-y-5">
      <div><h2 class="text-xl font-extrabold">Brand</h2><p class="text-sm text-muted">How your business shows across Tallyo and on your public links page.</p></div>
      <div><span class="bz-label">Show as</span><div class="bz-seg" id="mode"><button type="button" data-m="text">Business name</button><button type="button" data-m="logo">Logo image</button></div></div>
      <div class="flex items-center gap-4"><div id="logoBox" class="w-20 h-20 rounded-full border border-line bg-paper grid place-items-center overflow-hidden text-muted"><i class="fa-regular fa-image text-xl"></i></div>
        <div><label class="bz-btn bz-btn-ghost bz-btn-sm cursor-pointer"><i class="fa-solid fa-upload"></i>Upload logo<input type="file" id="lf" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="sr-only"></label><p class="bz-help">A square image works best; it shows in a circle. Max 2 MB.</p></div></div>
      <div><label class="bz-label" for="bn">Business name</label><input id="bn" class="bz-input" required></div>
      <div><span class="bz-label">Banner colour</span><div class="flex flex-wrap items-center gap-2" id="sw">''' + ''.join(f'<button type="button" data-c="{c}" class="w-9 h-9 rounded-full border-2 border-white ring-1 ring-line" style="background:{c}" aria-label="Colour {c}"></button>' for c in SWATCHES) + '''<label class="w-9 h-9 rounded-full ring-1 ring-line grid place-items-center cursor-pointer bg-white" title="Custom colour"><i class="fa-solid fa-eye-dropper text-sm text-muted"></i><input type="color" id="cc" class="sr-only"></label></div></div>
      <div class="flex items-center gap-4 rounded-2xl bg-paper p-4"><span id="heroPrev" class="block w-16 h-16 rounded-full overflow-hidden ring-4 ring-white shadow shrink-0"></span>
        <div class="flex-1 min-w-0"><div class="font-bold">Dashboard picture</div><div class="text-sm text-muted">Your own photo, your logo, a preset, or none.</div></div>
        <button type="button" id="heroBtn" class="bz-btn bz-btn-ghost bz-btn-sm"><i class="fa-solid fa-camera"></i>Change</button></div>
      <hr class="border-line">
      <div><h2 class="text-xl font-extrabold">Business details</h2><p class="text-sm text-muted">Used by the AI and on your public page.</p></div>
      <div class="grid sm:grid-cols-2 gap-3"><div><label class="bz-label" for="bp">Phone / WhatsApp</label><input id="bp" class="bz-input"></div><div><label class="bz-label" for="be">Email</label><input id="be" type="email" class="bz-input"></div></div>
      <div><label class="bz-label" for="ba">Address</label><input id="ba" class="bz-input"></div>
      <div class="grid sm:grid-cols-3 gap-3"><div><label class="bz-label" for="bk">Bank</label><input id="bk" class="bz-input"></div><div><label class="bz-label" for="bacn">Account number</label><input id="bacn" inputmode="numeric" class="bz-input"></div><div><label class="bz-label" for="bacm">Account name</label><input id="bacm" class="bz-input"></div></div>
      <button class="bz-btn bz-btn-primary" data-busy="Saving…">Save profile</button>
    </form>
    <section class="bz-panel p-6"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-xl font-extrabold">What you do</h2><p class="text-sm text-muted">Tallyo shows the sections for your jobs.</p></div><a href="onboarding.html" class="bz-btn bz-btn-ghost bz-btn-sm"><i class="fa-solid fa-pen"></i>Change</a></div>
      <div id="jobsNow" class="flex flex-wrap gap-2 mt-4"></div></section>
    <section id="payouts" class="bz-panel p-6 scroll-mt-24"><div class="flex flex-wrap items-start justify-between gap-3"><div><h2 class="text-xl font-extrabold">Get paid online</h2><p class="text-sm text-muted">Customers pay your invoice links by card, transfer or USSD. Paystack sends the money to your bank and the invoice marks itself paid.</p></div><span id="poBadge"></span></div>
      <div id="poNow" class="mt-4"></div>
      <form id="pof" class="mt-4 grid sm:grid-cols-2 gap-3" hidden>
        <div class="sm:col-span-2"><label class="bz-label" for="poBank">Your bank</label><select id="poBank" class="bz-input" required><option value="">Loading banks…</option></select></div>
        <div><label class="bz-label" for="poAcct">Account number</label><input id="poAcct" class="bz-input" inputmode="numeric" maxlength="10" pattern="[0-9]{10}" required placeholder="10 digits"></div>
        <div><span class="bz-label">Account name</span><p id="poName" class="py-2.5 text-muted font-semibold min-h-[44px]">Type the number to check</p></div>
        <p class="sm:col-span-2 text-xs text-muted">Paystack's usual transaction fee comes out of each payment. Tallyo adds nothing on top.</p>
        <div class="sm:col-span-2 flex gap-2"><button class="bz-btn bz-btn-primary" data-busy="Connecting…"><i class="fa-solid fa-building-columns"></i>Connect bank</button><button type="button" id="poCancel" class="bz-btn bz-btn-ghost" hidden>Cancel</button></div>
      </form></section>
    <section class="bz-panel p-6"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-xl font-extrabold">Back up everything</h2><p class="text-sm text-muted">Download all your sales, expenses, clients, products, records, docs and notes in one file. Keep it somewhere safe.</p></div>
      <button type="button" id="bkAll" class="bz-btn bz-btn-dark" data-busy="Packing…"><i class="fa-solid fa-download"></i>Download backup</button></div></section>
    <form id="pf" class="bz-panel p-6 space-y-4"><h2 class="text-xl font-extrabold">Your account</h2>
      <div class="grid sm:grid-cols-2 gap-3"><div><label class="bz-label" for="un">Your name</label><input id="un" class="bz-input" required></div><div><span class="bz-label">Email</span><p id="ue" class="py-2.5 text-muted font-semibold"></p></div></div>
      <button class="bz-btn bz-btn-dark" data-busy="Saving…">Save name</button></form>
    <form id="wf" class="bz-panel p-6 space-y-4"><h2 class="text-xl font-extrabold">Password</h2>
      <div class="grid sm:grid-cols-2 gap-3"><div><label class="bz-label" for="cp">Current password</label><input id="cp" type="password" class="bz-input" autocomplete="current-password" required></div><div><label class="bz-label" for="np">New password</label><input id="np" type="password" minlength="8" class="bz-input" autocomplete="new-password" required></div></div>
      <div class="flex flex-wrap gap-2 items-center"><button class="bz-btn bz-btn-dark" data-busy="Saving…">Change password</button><button type="button" id="outall" class="bz-btn bz-btn-danger">Sign out of all devices</button></div></form>
  </div>
  <aside class="lg:sticky lg:top-24 space-y-3"><div class="bz-kicker">Preview</div>
    <div id="prev" class="rounded-[22px] p-5 text-white transition-colors duration-300 shadow-[0_20px_40px_-24px_rgba(21,23,31,.5)]"></div>
    <div class="rounded-[18px] bg-[#0E1117] p-3"><div class="text-[10px] font-bold uppercase tracking-widest text-white/40 px-1 mb-2">In your sidebar</div><div id="prevSide" class="rounded-full pl-1.5 pr-4 py-1.5 flex items-center gap-3 border border-white/10"></div></div>
    <p class="text-sm text-muted">The large card is how your public links page starts; the small one sits at the top of your sidebar.</p></aside>
</div>''', r'''
const $ = (id) => document.getElementById(id);
let biz = (await api.q("business:get")) || {}, mode = biz.displayMode || "text", color = biz.bannerColor || "#3D2EFF", logoUrl = biz.logoUrl;
$("bn").value = biz.name || me.businessName || ""; $("bp").value = biz.phone || ""; $("be").value = biz.email || ""; $("ba").value = biz.address || ""; $("bk").value = biz.bankName || ""; $("bacn").value = biz.accountNumber || ""; $("bacm").value = biz.accountName || "";
$("un").value = me.name; $("ue").textContent = me.email;
const light = (hex) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return r * .299 + g * .587 + b * .114 > 170; };
function prev() {
  const fg = light(color) ? "#0E0E10" : "#fff", name = $("bn").value || "Your business", sub = $("ba").value || $("bp").value || "tallyo";
  const mark = mode === "logo" && logoUrl
    ? `<img src="${esc(logoUrl)}" alt="" class="w-16 h-16 rounded-full object-cover bg-white ring-4 ring-white/30 shadow-lg">`
    : `<span class="w-16 h-16 rounded-full grid place-items-center text-2xl font-extrabold ring-4 ring-white/25 shadow-lg" style="background:rgba(255,255,255,.18)">${esc(name[0].toUpperCase())}</span>`;
  $("prev").style.background = color; $("prev").style.color = fg;
  $("prev").innerHTML = `<div class="flex items-start justify-between">${mark}<div class="flex gap-1" aria-hidden="true"><i class="block w-1.5 h-5 rounded-sm" style="background:${fg};opacity:.9;transform:skewX(-24deg)"></i><i class="block w-1.5 h-5 rounded-sm" style="background:${fg};opacity:.45;transform:skewX(-24deg)"></i><i class="block w-1.5 h-5 rounded-sm bg-yellow" style="transform:skewX(-24deg)"></i></div></div>
    <div class="mt-8"><div class="text-xl font-extrabold tracking-tight leading-tight">${esc(name)}</div><div class="text-sm opacity-75 mt-0.5 truncate">${esc(sub)}</div></div>`;
  // small sidebar preview
  $("prevSide").innerHTML = `${mode === "logo" && logoUrl ? `<img src="${esc(logoUrl)}" alt="" class="w-11 h-11 rounded-full object-cover bg-white ring-2 ring-white/20">` : `<span class="w-11 h-11 rounded-full grid place-items-center font-extrabold ring-2 ring-white/20" style="background:${esc(color)};color:${fg}">${esc(name[0].toUpperCase())}</span>`}
    <span class="min-w-0 flex-1"><span class="block font-bold text-sm text-white truncate">${esc(name)}</span><span class="block text-[11px] text-white/45">${me.plan === "pro" ? "Pro plan" : "Free plan"}</span></span>`;
  $("logoBox").innerHTML = logoUrl ? `<img src="${esc(logoUrl)}" alt="Logo" class="w-full h-full object-cover">` : `<i class="fa-regular fa-image text-xl"></i>`;
  document.querySelectorAll("#mode button").forEach((b) => b.classList.toggle("on", b.dataset.m === mode));
  document.querySelectorAll("#sw [data-c]").forEach((b) => b.style.boxShadow = b.dataset.c.toLowerCase() === color.toLowerCase() ? "0 0 0 3px #0E0E10" : "");
}
document.getElementById("mode").onclick = (e) => { const b = e.target.closest("[data-m]"); if (!b) return; if (b.dataset.m === "logo" && !logoUrl) toast("Upload a logo first."); mode = b.dataset.m; prev(); };
document.getElementById("sw").onclick = (e) => { const b = e.target.closest("[data-c]"); if (b) { color = b.dataset.c; prev(); } };
$("cc").oninput = (e) => { color = e.target.value; prev(); };
$("bf").addEventListener("input", prev); prev();
const drawHeroPrev = (m) => { const h = Slat.heroMedia(m); $("heroPrev").innerHTML = h || `<span class="w-full h-full grid place-items-center bg-white text-muted"><i class="fa-solid fa-ban"></i></span>`; };
$("jobsNow").innerHTML = [me.profession, ...(me.sideJobs || [])].filter(Boolean).map((k, i) => { const j = Mods.prof(k); return j ? `<span class="inline-flex items-center gap-2 rounded-full ${i ? "bg-paper" : "bg-blue-soft text-blue-deep"} pl-1.5 pr-3.5 py-1.5 font-bold text-sm"><span class="w-7 h-7 rounded-full ${i ? "bg-white" : "bg-blue text-white"} grid place-items-center text-xs"><i class="fa-solid ${j.icon}"></i></span>${esc(j.label)}</span>` : ""; }).join("");
drawHeroPrev(me); $("heroBtn").onclick = () => Slat.heroPicker(BZ.me, drawHeroPrev);
$("lf").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 2 * 1024 * 1024) return toast("Logo must be under 2 MB.", "err");
  try { const url = await api.m("business:uploadUrl"); const r = await fetch(url, { method: "POST", headers: { "Content-Type": f.type }, body: f });
    const { storageId } = await r.json(); await api.m("business:setLogo", { storageId }); biz = await api.q("business:get"); logoUrl = biz.logoUrl; mode = "logo";
    await api.m("business:save", { name: $("bn").value || biz.name, phone: biz.phone, email: biz.email, address: biz.address, bankName: biz.bankName, accountNumber: biz.accountNumber, accountName: biz.accountName, footerNote: biz.footerNote, displayMode: "logo", bannerColor: color });
    prev(); toast("Logo added to your sidebar"); setTimeout(() => location.reload(), 700); }
  catch (err) { toast(err.message, "err"); } };
$("bf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => {
  const v = (id) => $(id).value.trim() || undefined;
  await api.m("business:save", { name: $("bn").value, phone: v("bp"), email: v("be"), address: v("ba"), bankName: v("bk"), accountNumber: v("bacn"), accountName: v("bacm"), footerNote: biz.footerNote, displayMode: mode === "logo" && logoUrl ? "logo" : "text", bannerColor: color });
  toast("Profile saved"); setTimeout(() => location.reload(), 500); }).catch(() => {}); };
$("pf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => { await api.m("users:updateProfile", { name: $("un").value }); toast("Name saved"); }); };
$("wf").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => { await api.a("auth:changePassword", { current: $("cp").value, next: $("np").value }); e.target.reset(); toast("Password changed"); }); };
// ----- get paid online
const poDraw = async () => { const st = await api.q("invoicepay:payoutStatus").catch(() => null);
  $("poBadge").innerHTML = st ? `<span class="tl-pill-ok"><i class="fa-solid fa-circle-check"></i>Connected</span>` : "";
  $("poNow").innerHTML = st ? `<div class="flex flex-wrap items-center gap-3 rounded-2xl bg-paper p-4"><span class="w-11 h-11 rounded-full bg-white grid place-items-center"><i class="fa-solid fa-building-columns"></i></span><div class="flex-1 min-w-0"><div class="font-bold">${esc(st.accountName || "")}</div><div class="text-sm text-muted">${esc(st.bankName || "")} ••••${esc(st.last4 || "")}</div></div><button type="button" id="poChange" class="bz-btn bz-btn-ghost bz-btn-sm">Change bank</button></div>` : "";
  $("pof").hidden = !!st; $("poCancel").hidden = true;
  if (st) $("poChange").onclick = () => { $("pof").hidden = false; $("poCancel").hidden = false; loadBanks(); }; else loadBanks(); };
let banksLoaded = false;
const loadBanks = async () => { if (banksLoaded) return; try { const bs = await api.a("invoicepay:banks"); banksLoaded = true;
  $("poBank").innerHTML = `<option value="">Choose your bank</option>` + bs.map((b) => `<option value="${esc(b.code)}">${esc(b.name)}</option>`).join(""); }
  catch (e) { $("poBank").innerHTML = `<option value="">Couldn't load banks — refresh to try again</option>`; } };
let poOk = false, poT;
const poCheck = () => { clearTimeout(poT); poOk = false; const n = $("poAcct").value.replace(/\D/g, ""), c = $("poBank").value;
  if (n.length !== 10 || !c) { $("poName").textContent = n.length && n.length < 10 ? `${10 - n.length} more digit${n.length === 9 ? "" : "s"}` : "Type the number to check"; return; }
  $("poName").innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Checking…`;
  poT = setTimeout(async () => { try { const r = await api.a("invoicepay:resolveAccount", { bankCode: c, accountNumber: n }); poOk = true; $("poName").innerHTML = `<span class="text-ink"><i class="fa-solid fa-circle-check text-green-600"></i> ${esc(r.accountName)}</span>`; }
    catch (e) { $("poName").innerHTML = `<span class="text-red-600">${esc(BZ.friendly(e.message))}</span>`; } }, 350); };
$("poAcct").addEventListener("input", poCheck); $("poBank").addEventListener("change", poCheck);
$("poCancel").onclick = () => { $("pof").hidden = true; $("poCancel").hidden = true; };
$("pof").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => {
  const sel = $("poBank"); const r = await api.a("invoicepay:setupPayouts", { bankCode: sel.value, bankName: sel.options[sel.selectedIndex].text, accountNumber: $("poAcct").value.replace(/\D/g, "") });
  toast(`Connected. Online payments now go to ${r.accountName}.`); $("pof").reset(); await poDraw(); }); };
poDraw(); if (location.hash === "#payouts") setTimeout(() => $("payouts").scrollIntoView({ behavior: "smooth" }), 300);
// ----- backup
$("bkAll").onclick = (e) => busy(e.currentTarget, async () => { const d = await api.a("backup:all");
  const blob = new Blob([JSON.stringify(d, null, 1)], { type: "application/json" }), a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `tallyo-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(`Backup downloaded: ${Object.values(d.counts).reduce((x, y) => x + y, 0).toLocaleString()} items`); });
$("outall").onclick = async () => { if (!(await BZ.confirm("Sign out of every device, including this one?", { ok: "Sign out everywhere" }))) return; await api.m("users:logoutAll", {}, { silent: true }).catch(() => {}); BZ.Token.clear(); location.href = "../login.html"; };
''', extra='<script src="../js/kit.js"></script>')
print("ok")
