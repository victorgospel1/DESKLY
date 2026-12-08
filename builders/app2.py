from base import *

app_page("app/document.html", "Document", "invoice", '''
<div class="flex flex-wrap items-center gap-3">
  <a id="back" class="w-9 h-9 grid place-items-center rounded-lg border border-line bg-white" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></a>
  <h2 class="font-display font-bold text-2xl" id="ttl">New invoice</h2><span id="chip"></span>
  <div id="actions" class="ml-auto flex flex-wrap gap-2"></div>
</div>
<div class="lg:hidden flex gap-1 mt-5 p-1 bg-white border border-line rounded-lg w-fit" role="tablist">
  <button data-tab="edit" class="bz-btn bz-btn-sm bz-btn-primary">Edit</button><button data-tab="preview" class="bz-btn bz-btn-sm">Preview</button>
</div>
<div class="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6 mt-5 items-start">
  <form id="f" class="space-y-5" data-pane="edit" autocomplete="off">
    <section class="bz-panel bz-panel-pad space-y-4">
      <div><label class="bz-label" for="cust">Customer</label><input id="cust" list="custlist" class="bz-input" placeholder="Start typing a name" required><datalist id="custlist"></datalist>
        <label id="savecust-wrap" class="hidden mt-2 text-sm items-center gap-2"><input type="checkbox" id="savecust" checked> Save to my customers</label>
        <div id="custphone-wrap" class="hidden mt-2"><input id="custphone" class="bz-input" placeholder="Customer phone (optional, for WhatsApp)"></div></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="bz-label" for="issue">Date</label><input id="issue" type="date" class="bz-input" required></div>
        <div id="due-wrap"><label class="bz-label" for="due" id="due-label">Due date</label><input id="due" type="date" class="bz-input"></div>
      </div>
    </section>
    <section class="bz-panel bz-panel-pad">
      <div class="flex justify-between items-center"><h3 class="font-semibold">Items</h3><span class="text-xs text-muted">Pick a saved product or type a new one</span></div>
      <datalist id="prodlist"></datalist>
      <div id="items" class="mt-3 space-y-3"></div>
      <button type="button" id="additem" class="bz-btn bz-btn-ghost bz-btn-sm mt-3"><i class="fa-solid fa-plus"></i>Add item</button>
    </section>
    <section class="bz-panel bz-panel-pad grid grid-cols-2 gap-3">
      <div><label class="bz-label" for="discount">Discount (₦)</label><input id="discount" type="number" min="0" step="any" class="bz-input" value="0"></div>
      <div><label class="bz-label" for="tax">VAT / tax (%)</label><input id="tax" type="number" min="0" max="100" step="any" class="bz-input" value="0"><p class="bz-help">Nigeria VAT is 7.5%</p></div>
      <div id="paid-wrap"><label class="bz-label" for="paid">Amount paid so far (₦)</label><input id="paid" type="number" min="0" step="any" class="bz-input" value="0"></div>
      <div id="method-wrap"><label class="bz-label" for="method">Payment method</label><select id="method" class="bz-input"><option value="">Not set</option><option>Transfer</option><option>Cash</option><option>POS</option><option>Card</option><option>USSD</option></select></div>
      <div class="col-span-2"><label class="bz-label" for="notes">Notes</label><textarea id="notes" class="bz-input" rows="3" placeholder="e.g. Thank you for your business. Goods once sold are not returnable."></textarea></div>
    </section>
    <div class="flex flex-wrap gap-2 sticky bottom-0 bg-paper/95 py-3 -mx-1 px-1">
      <button type="submit" class="bz-btn bz-btn-primary flex-1 sm:flex-none" id="save" data-busy="Saving…">Save</button>
      <button type="button" class="bz-btn bz-btn-ghost" id="savedraft" data-busy="Saving…">Save as draft</button>
    </div>
  </form>
  <div class="lg:sticky lg:top-24 hidden lg:block" data-pane="preview">
    <div class="bz-panel overflow-hidden"><div class="bz-scroll-x"><div id="bz-print" class="bz-paper p-8 min-w-[520px]"></div></div></div>
  </div>
</div>''', '''
const id = param("id");
let kind = ["invoice", "receipt", "quotation"].includes(param("kind")) ? param("kind") : "invoice";
const [customers, products, biz] = await Promise.all([api.q("customers:list"), api.q("products:list"), api.q("business:get")]);
let doc = id ? await api.q("documents:get", { id }) : null;
if (doc) kind = doc.kind;
const LABEL = { invoice: "Invoice", receipt: "Receipt", quotation: "Quotation" };
document.querySelectorAll(".bz-nav a").forEach((a) => a.classList.toggle("is-active", a.href.includes("kind=" + kind)));
document.getElementById("back").href = "documents.html?kind=" + kind;
(document.querySelector("header h1") || {}).textContent = LABEL[kind] + "s";
const $ = (s) => document.querySelector(s);
const F = $("#f");

// mobile tabs
document.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => {
  document.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("bz-btn-primary", x === b));
  document.querySelectorAll("[data-pane]").forEach((p) => { p.classList.toggle("hidden", p.dataset.pane !== b.dataset.tab); p.classList.toggle("lg:block", true); });
  renderPreview();
});

// per-kind fields
if (kind === "receipt") { $("#due-wrap").hidden = true; $("#paid-wrap").hidden = true; $("#savedraft").hidden = true; }
if (kind === "quotation") { $("#due-label").textContent = "Valid until"; $("#paid-wrap").hidden = true; $("#method-wrap").hidden = true; }

$("#custlist").innerHTML = customers.map((c) => `<option value="${esc(c.name)}">`).join("");
$("#prodlist").innerHTML = products.map((p) => `<option value="${esc(p.name)}">${money(p.price)}</option>`).join("");
const findCust = () => customers.find((c) => c.name.toLowerCase() === $("#cust").value.trim().toLowerCase());
$("#cust").addEventListener("input", () => {
  const isNew = $("#cust").value.trim() && !findCust();
  $("#savecust-wrap").classList.toggle("hidden", !isNew); $("#savecust-wrap").classList.toggle("flex", isNew);
  $("#custphone-wrap").classList.toggle("hidden", !isNew); renderPreview();
});

function itemRow(it = { name: "", qty: 1, price: 0 }) {
  const row = document.createElement("div");
  row.className = "grid grid-cols-[1fr_4.5rem_7rem_2rem] gap-2 items-start";
  row.innerHTML = `<input class="bz-input" list="prodlist" placeholder="Item or service" data-k="name" value="${esc(it.name)}" aria-label="Item">
    <input class="bz-input" type="number" min="0" step="any" data-k="qty" value="${it.qty}" aria-label="Quantity">
    <input class="bz-input" type="number" min="0" step="any" data-k="price" value="${it.price}" aria-label="Unit price">
    <button type="button" class="w-8 h-10 text-muted hover:text-danger" aria-label="Remove item"><i class="fa-solid fa-xmark"></i></button>`;
  row.querySelector("button").onclick = () => { row.remove(); if (!$("#items").children.length) $("#items").appendChild(itemRow()); renderPreview(); };
  row.querySelector('[data-k="name"]').addEventListener("change", (e) => {
    const p = products.find((p) => p.name.toLowerCase() === e.target.value.trim().toLowerCase());
    if (p) { row.querySelector('[data-k="price"]').value = p.price; row.dataset.pid = p._id; } else delete row.dataset.pid;
    renderPreview();
  });
  if (it.productId) row.dataset.pid = it.productId;
  return row;
}
$("#additem").onclick = () => { const r = itemRow(); $("#items").appendChild(r); r.querySelector("input").focus(); };
F.addEventListener("input", renderPreview);

function readItems() {
  return [...$("#items").children].map((r) => ({
    productId: r.dataset.pid || undefined,
    name: r.querySelector('[data-k="name"]').value.trim(),
    qty: Number(r.querySelector('[data-k="qty"]').value) || 0,
    price: Number(r.querySelector('[data-k="price"]').value) || 0,
  })).filter((i) => i.name);
}
function totals() {
  const items = readItems(); const sub = items.reduce((s, i) => s + i.qty * i.price, 0);
  const disc = Math.max(0, Number($("#discount").value) || 0); const after = Math.max(0, sub - disc);
  const tax = (after * (Number($("#tax").value) || 0)) / 100; return { items, sub, disc, tax, total: after + tax };
}

function renderPreview() {
  const t = totals(); const paid = kind === "receipt" ? t.total : Math.min(t.total, Number($("#paid").value) || 0);
  const c = findCust() || (doc && doc.customer) || null;
  $("#bz-print").innerHTML = `
    <div style="display:flex;justify-content:space-between;gap:24px;align-items:flex-start">
      <div>${biz && biz.logoUrl ? `<img src="${esc(biz.logoUrl)}" crossorigin="anonymous" style="height:52px;max-width:160px;object-fit:contain;margin-bottom:10px">` : ""}
        <div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:19px">${esc(biz?.name || "Your business")}</div>
        <div style="font-size:12px;color:#5B6B66;line-height:1.5;margin-top:2px">${[biz?.address, biz?.phone, biz?.email].filter(Boolean).map(esc).join("<br>")}</div></div>
      <div style="text-align:right"><div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:26px;color:#2D5BFF">${LABEL[kind]}</div>
        <div style="font-size:13px;margin-top:4px"><b>${esc(doc?.number || "Draft")}</b></div>
        <div style="font-size:12px;color:#5B6B66;margin-top:4px">Date: ${date(BZ.fromDateInput($("#issue").value))}${kind !== "receipt" && $("#due").value ? `<br>${kind === "quotation" ? "Valid until" : "Due"}: ${date(BZ.fromDateInput($("#due").value))}` : ""}</div></div>
    </div>
    <div style="margin-top:26px;font-size:12px;color:#5B6B66">${kind === "receipt" ? "Received from" : kind === "quotation" ? "Prepared for" : "Billed to"}</div>
    <div style="font-weight:600;font-size:15px">${esc($("#cust").value || "Customer name")}</div>
    ${c && (c.phone || c.address) ? `<div style="font-size:12px;color:#5B6B66">${[c.phone, c.address].filter(Boolean).map(esc).join(" · ")}</div>` : ""}
    <table style="margin-top:20px"><thead><tr><th>Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Amount</th></tr></thead><tbody>
      ${t.items.length ? t.items.map((i) => `<tr><td>${esc(i.name)}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${money(i.price)}</td><td style="text-align:right">${money(i.qty * i.price)}</td></tr>`).join("") : `<tr><td colspan="4" style="color:#5B6B66">Items will appear here</td></tr>`}
    </tbody></table>
    <div style="display:flex;justify-content:flex-end;margin-top:14px"><div style="min-width:240px;font-size:13px">
      <div style="display:flex;justify-content:space-between;padding:4px 0"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      ${t.disc ? `<div style="display:flex;justify-content:space-between;padding:4px 0"><span>Discount</span><span>-${money(t.disc)}</span></div>` : ""}
      ${t.tax ? `<div style="display:flex;justify-content:space-between;padding:4px 0"><span>Tax (${Number($("#tax").value)}%)</span><span>${money(t.tax)}</span></div>` : ""}
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #141A33;margin-top:4px;font-weight:700;font-size:16px"><span>Total</span><span>${money(t.total)}</span></div>
      ${kind === "invoice" && paid > 0 ? `<div style="display:flex;justify-content:space-between;padding:3px 0"><span>Paid</span><span>${money(paid)}</span></div><div style="display:flex;justify-content:space-between;padding:3px 0;font-weight:700;color:${t.total - paid > 0 ? "#C77A12" : "#2D5BFF"}"><span>Balance due</span><span>${money(t.total - paid)}</span></div>` : ""}
      ${kind === "receipt" ? `<div style="display:flex;justify-content:space-between;padding:3px 0;color:#2D5BFF;font-weight:700"><span>Paid${$("#method").value ? " by " + esc($("#method").value) : ""}</span><span>${money(t.total)}</span></div>` : ""}
    </div></div>
    ${kind !== "receipt" && biz?.bankName ? `<div style="margin-top:22px;padding:12px 14px;background:#F1F4FF;border-radius:8px;font-size:12px"><b>Payment details</b><br>${esc(biz.bankName)} · ${esc(biz.accountNumber || "")}<br>${esc(biz.accountName || "")}</div>` : ""}
    ${$("#notes").value ? `<div style="margin-top:18px;font-size:12px;color:#5B6B66;white-space:pre-wrap">${esc($("#notes").value)}</div>` : ""}
    ${biz?.footerNote ? `<div style="margin-top:22px;padding-top:12px;border-top:1px solid #e6ebe8;font-size:11px;color:#5B6B66;text-align:center">${esc(biz.footerNote)}</div>` : ""}`;
}

// fill form
if (doc) {
  $("#ttl").textContent = doc.number; document.title = doc.number;
  $("#chip").innerHTML = `<span class="bz-chip bz-chip-${doc.status}">${doc.status}</span>`;
  $("#cust").value = doc.customerName; $("#issue").value = BZ.dateInput(doc.issueDate);
  if (doc.dueDate) $("#due").value = BZ.dateInput(doc.dueDate);
  doc.items.forEach((i) => $("#items").appendChild(itemRow(i)));
  $("#discount").value = doc.discount; $("#tax").value = doc.taxRate; $("#paid").value = doc.amountPaid;
  $("#method").value = doc.paymentMethod || ""; $("#notes").value = doc.notes || "";
  renderActions();
} else {
  $("#ttl").textContent = "New " + LABEL[kind].toLowerCase(); document.title = $("#ttl").textContent;
  $("#issue").value = BZ.dateInput(); if (kind !== "receipt") $("#due").value = BZ.dateInput(Date.now() + 7 * 864e5);
  $("#items").appendChild(itemRow());
  if (param("customer")) $("#cust").value = param("customer");
}
renderPreview();

async function save(draft, btn) {
  await busy(btn, async () => {
    const t = totals(); let c = findCust();
    if (!c && $("#savecust").checked && $("#cust").value.trim()) {
      const cid = await api.m("customers:save", { name: $("#cust").value, phone: $("#custphone").value || undefined });
      c = { _id: cid };
    }
    const newId = await api.m("documents:save", {
      id: doc?._id, kind, customerId: c?._id, customerName: $("#cust").value, items: t.items,
      discount: Number($("#discount").value) || 0, taxRate: Number($("#tax").value) || 0,
      issueDate: BZ.fromDateInput($("#issue").value) || Date.now(), dueDate: kind === "receipt" ? undefined : BZ.fromDateInput($("#due").value),
      notes: $("#notes").value || undefined, paymentMethod: $("#method").value || undefined,
      amountPaid: Number($("#paid").value) || 0, draft,
    });
    toast(draft ? "Draft saved" : LABEL[kind] + " saved");
    location.href = "document.html?id=" + newId;
  }).catch(() => {});
}
F.onsubmit = (e) => { e.preventDefault(); save(false, $("#save")); };
$("#savedraft").onclick = (e) => save(true, e.currentTarget);

function phoneIntl(p) { p = (p || "").replace(/[^\\d]/g, ""); if (p.startsWith("0")) p = "234" + p.slice(1); return p; }
async function makePdf() {
  const el = $("#bz-print");
  return await html2pdf().set({ margin: 8, filename: doc.number + ".pdf", image: { type: "jpeg", quality: 0.95 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: "mm", format: "a4" } }).from(el).outputPdf("blob");
}
function renderActions() {
  const A = $("#actions"); const bal = doc.total - doc.amountPaid;
  A.innerHTML = `
    <button class="bz-btn bz-btn-ghost bz-btn-sm" id="a-pdf" data-busy="Preparing…"><i class="fa-solid fa-download"></i>PDF</button>
    <button class="bz-btn bz-btn-ghost bz-btn-sm" id="a-share" data-busy="Preparing…"><i class="fa-brands fa-whatsapp"></i>Share</button>
    <button class="bz-btn bz-btn-ghost bz-btn-sm" id="a-print"><i class="fa-solid fa-print"></i>Print</button>
    ${kind === "invoice" && bal > 0 ? `<button class="bz-btn bz-btn-primary bz-btn-sm" id="a-pay"><i class="fa-solid fa-money-bill"></i>Record payment</button>` : ""}
    ${kind === "quotation" && doc.status !== "accepted" ? `<button class="bz-btn bz-btn-primary bz-btn-sm" id="a-conv" data-busy="Converting…">Convert to invoice</button><button class="bz-btn bz-btn-ghost bz-btn-sm" id="a-decl">Mark declined</button>` : ""}
    <button class="bz-btn bz-btn-danger bz-btn-sm" id="a-del" aria-label="Delete"><i class="fa-solid fa-trash"></i></button>`;
  $("#a-pdf").onclick = (e) => busy(e.currentTarget, async () => { renderPreview(); BZ.download(await makePdf(), doc.number + ".pdf"); });
  $("#a-print").onclick = () => { renderPreview(); window.print(); };
  $("#a-share").onclick = (e) => busy(e.currentTarget, async () => {
    renderPreview();
    const blob = await makePdf(); const file = new File([blob], doc.number + ".pdf", { type: "application/pdf" });
    const text = `Hello ${doc.customerName}, here is your ${LABEL[kind].toLowerCase()} ${doc.number} from ${biz?.name || ""}. Total: ${money(doc.total)}` +
      (kind === "invoice" && bal > 0 ? `. Balance: ${money(bal)}` + (biz?.bankName ? `. Pay to ${biz.bankName} ${biz.accountNumber || ""} (${biz.accountName || ""})` : "") : "") + ". Thank you.";
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text }); return; } catch (err) { if (err.name === "AbortError") return; } }
    BZ.download(blob, doc.number + ".pdf");
    const ph = phoneIntl(doc.customer?.phone);
    window.open(`https://wa.me/${ph}?text=${encodeURIComponent(text)}`, "_blank");
    toast("PDF downloaded. Attach it in the WhatsApp chat.");
  });
  const pay = $("#a-pay");
  if (pay) pay.onclick = () => {
    const m = modal(`<form class="p-6 space-y-4"><h3 class="font-display font-bold text-xl">Record payment</h3><p class="text-sm text-muted">Balance due: <b class="bz-num">${money(bal)}</b></p>
      <div><label class="bz-label" for="pa">Amount received (₦)</label><input id="pa" type="number" min="1" step="any" class="bz-input" value="${bal}" required></div>
      <div><label class="bz-label" for="pm">Method</label><select id="pm" class="bz-input"><option>Transfer</option><option>Cash</option><option>POS</option><option>Card</option><option>USSD</option></select></div>
      <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save payment</button></div></form>`);
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector(".bz-btn-primary"), async () => {
      await api.m("documents:recordPayment", { id: doc._id, amount: Number(m.el.querySelector("#pa").value), method: m.el.querySelector("#pm").value });
      toast("Payment saved"); location.reload(); }); };
  };
  const conv = $("#a-conv");
  if (conv) conv.onclick = (e) => busy(e.currentTarget, async () => { const nid = await api.m("documents:convertToInvoice", { id: doc._id }); toast("Invoice created"); location.href = "document.html?id=" + nid; });
  const decl = $("#a-decl");
  if (decl) decl.onclick = async () => { await api.m("documents:setStatus", { id: doc._id, status: "declined" }); location.reload(); };
  $("#a-del").onclick = async () => { if (!(await BZ.confirm(`Delete ${doc.number}? This also removes it from your analytics.`))) return;
    await api.m("documents:remove", { id: doc._id }); toast("Deleted"); location.href = "documents.html?kind=" + kind; };
}
''', extra='<script src="/vendor/html2pdf.bundle.min.js"></script>')
print("ok")
