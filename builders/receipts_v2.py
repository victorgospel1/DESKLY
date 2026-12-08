from base import *

app_page("app/receipts.html", "Receipts", "receipts", '''
<header class="tl-dh">
  <div class="flex flex-wrap items-end justify-between gap-5">
    <div class="min-w-0"><div class="tl-eyebrow">Money</div><h2 class="tl-hello-h mt-4">Receipts<span class="fade">, read for you.</span></h2>
      <p class="tl-hello-sub">Drop a photo. Tally AI pulls out the shop, every item, the total and all the text.</p></div>
    <div class="flex gap-2">
      <label class="bz-btn bz-btn-primary cursor-pointer"><i class="fa-solid fa-camera"></i>Snap receipt<input type="file" id="cam" accept="image/*" capture="environment" class="sr-only"></label>
      <label class="bz-btn bz-btn-ghost cursor-pointer"><i class="fa-solid fa-upload"></i>Upload<input type="file" id="up" accept="image/*" multiple class="sr-only"></label>
    </div>
  </div>
</header>

<label class="rc-drop mt-7" id="drop" for="up2">
  <input type="file" id="up2" accept="image/*" multiple class="sr-only">
  <span class="rc-drop-stack" aria-hidden="true"><i></i><i></i><i><span class="fa-solid fa-receipt"></span></i></span>
  <span class="min-w-0"><b>Drop receipt photos here</b><small>or tap to choose · up to 20 at once · JPG, PNG or WebP</small></span>
  <span class="rc-auto" id="autoWrap" onclick="event.preventDefault()"><button type="button" class="ty-switch" id="autoSw" role="switch" aria-checked="true" aria-label="Read with AI automatically"><i></i></button><span>Read with AI<br><small id="allow"></small></span></span>
</label>

<section id="tray" class="rc-tray mt-4" hidden>
  <div class="flex flex-wrap items-center justify-between gap-3"><b class="text-[15px] font-semibold" id="trayT">Reading receipts…</b>
    <div class="flex gap-2" id="trayActs" hidden><button class="bz-btn bz-btn-sm bz-btn-primary" id="mkReport"><i class="fa-solid fa-file-invoice-dollar"></i>Make an expense report</button><button class="bz-btn bz-btn-sm bz-btn-ghost" id="trayClose">Done</button></div></div>
  <div id="trayList" class="rc-tray-list mt-3"></div>
</section>

<div class="flex flex-wrap items-center gap-2 mt-7">
  <select id="month" class="bz-input !w-auto" aria-label="Month"></select>
  <div class="bz-seg" id="kind"><button data-k="all" class="on">All</button><button data-k="expense">Expenses</button><button data-k="sale">Sales</button><button data-k="unlinked">Not in ledger</button><button data-k="unread">Not read</button></div>
  <input id="q" class="bz-input sm:!w-72 sm:ml-auto" placeholder="Search shop, item, text on the receipt…" aria-label="Search">
</div>
<div id="grid" class="rc-grid mt-4"></div>
<div class="rc-dragover" id="dragover" aria-hidden="true"><div><span class="fa-solid fa-receipt"></span><b>Drop to read your receipts</b></div></div>''', r'''
const $ = (id) => document.getElementById(id);
let rows = [], kind = "all", batch = [];
let auto = true; try { auto = localStorage.getItem("tl_rc_auto") !== "0"; } catch {}
const allow = () => { $("allow").textContent = `${BZ.me.freeLeft.receipt} free today, then 2 credits · ${BZ.me.credits} credits`; $("autoSw").setAttribute("aria-checked", auto ? "true" : "false"); };
allow();
$("autoSw").onclick = (e) => { e.preventDefault(); e.stopPropagation(); auto = !auto; try { localStorage.setItem("tl_rc_auto", auto ? "1" : "0"); } catch {} allow(); toast(auto ? "New receipts will be read automatically" : "Receipts will upload without reading. Read them one by one later."); };
$("kind").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; kind = b.dataset.k; document.querySelectorAll("#kind button").forEach((x) => x.classList.toggle("on", x === b)); render(); };
$("q").oninput = render; $("month").onchange = render;

// ---------- upload ----------
async function compress(file) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(file.name + " isn't a photo Tallyo can open.")); i.src = URL.createObjectURL(file); });
  const s = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
}
async function upload(file) {
  const blob = await compress(file), url = await api.m("receipts:uploadUrl");
  let r = null;
  for (let attempt = 0; attempt < 2 && !(r && r.ok); attempt++) { // one quiet retry for shaky connections
    try { r = await fetch(attempt ? await api.m("receipts:uploadUrl") : url, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob }); } catch { r = null; }
    if (!(r && r.ok) && !attempt) await new Promise((w) => setTimeout(w, 1200)); }
  if (!(r && r.ok)) throw new Error("Upload failed. Tap to try again.");
  return { storageId: (await r.json()).storageId, preview: URL.createObjectURL(blob) };
}
const fromAI = (x) => ({ kind: x.kind || "expense", vendor: x.vendor, amount: x.amount, category: x.category, date: x.date ? BZ.fromDateInput(x.date) || Date.now() : undefined, text: x.text, details: x.details });

function trayDraw() {
  const done = batch.filter((b) => b.state === "done" || b.state === "saved" || b.state === "failed").length, total = batch.reduce((a, b) => a + (b.amount || 0), 0);
  const failed = batch.filter((b) => b.state === "failed").length, ok = batch.length - failed;
  $("tray").hidden = !batch.length;
  $("trayT").innerHTML = done < batch.length ? `Working on ${batch.length} receipt${batch.length > 1 ? "s" : ""}… <span class="text-muted font-normal">${done} of ${batch.length} done</span>` : (!ok ? `<span class="text-danger">${failed} receipt${failed > 1 ? "s" : ""} didn't upload</span>` : failed ? `${ok} saved · <span class="text-danger">${failed} failed</span>` : "") + (ok && !failed ? `${batch.length} receipt${batch.length > 1 ? "s" : ""} saved` : "") + `${total ? ` · <span class="bz-figure">${money(total)}</span> total` : ""}`;
  $("trayActs").hidden = done < batch.length;
  $("mkReport").hidden = batch.filter((b) => b.id && b.kindV !== "sale").length < 1;
  const ST = { up: ["Uploading", "fa-arrow-up"], read: ["Reading with AI", "fa-wand-magic-sparkles"], done: ["Read", "fa-check"], saved: ["Saved, not read", "fa-image"], failed: ["Failed", "fa-triangle-exclamation"] };
  $("trayList").innerHTML = batch.map((b, i) => `<button class="rc-ti ${b.state}" data-i="${i}" ${b.id || (b.state === "failed" && b.file) ? "" : "disabled"}><span class="rc-ti-ph" style="background-image:url(${b.preview || ""})">${b.state === "up" || b.state === "read" ? '<span class="rc-spin"></span>' : ""}</span>
    <span class="min-w-0 flex-1 text-left"><b class="block truncate">${esc(b.vendor || b.name)}</b><span class="block truncate text-[11.5px] ${b.state === "failed" ? "text-danger" : "text-muted"}"><i class="fa-solid ${ST[b.state][1]} mr-1"></i>${esc(b.err || ST[b.state][0])}${b.items ? " · " + b.items + " items" : ""}</span></span>
    ${b.amount ? `<b class="bz-figure text-[14px] shrink-0">${money(b.amount)}</b>` : ""}</button>`).join("");
}
$("trayList").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const it = batch[+b.dataset.i];
  if (it.state === "failed" && it.file && !it.id) { batch.splice(+b.dataset.i, 1); trayDraw(); handleFiles([it.file]); return; } const r = rows.find((x) => x._id === it.id); if (r) review(r); };
$("trayClose").onclick = () => { batch = []; trayDraw(); };
$("mkReport").onclick = (e) => busy(e.currentTarget, async () => {
  const picked = batch.filter((b) => b.id && b.kindV !== "sale"), items = picked.map((b) => ({ name: `${b.vendor || "Receipt"} (${date(b.date || Date.now())})`, qty: 1, price: b.amount || 0, rid: b.id }));
  const amount = items.reduce((a, l) => a + (l.price || 0), 0);
  await api.m("records:save", { module: "reports", title: "Receipts · " + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }), status: "draft", amount, date: Date.now(), data: { items, reimbursable: true } });
  toast(`Expense report made with ${items.length} receipt${items.length > 1 ? "s" : ""}`); setTimeout(() => (location.href = "m.html?k=reports"), 700);
}).catch(() => {});

async function handleFiles(files) {
  const list = [...files].filter((f) => /^image\//.test(f.type)).slice(0, 20);
  if (!list.length) return toast("Drop photos of receipts (JPG, PNG or WebP).", "err");
  const start = batch.length; list.forEach((f) => batch.push({ name: f.name, state: "up", file: f })); trayDraw();
  $("tray").scrollIntoView({ behavior: "smooth", block: "nearest" });
  let firstId = null;
  for (let n = 0; n < list.length; n++) { const b = batch[start + n];
    try {
      const u = await upload(list[n]); b.preview = u.preview; trayDraw();
      b.id = await api.m("receipts:save", { storageId: u.storageId, kind: "expense", date: Date.now() }); firstId = firstId || b.id;
      if (!auto) { b.state = "saved"; trayDraw(); continue; }
      b.state = "read"; trayDraw();
      try { const x = fromAI(await api.a("ai:readReceipt", { storageId: u.storageId }));
        await api.m("receipts:save", { id: b.id, kind: x.kind, vendor: x.vendor, amount: x.amount, category: x.category, date: x.date || Date.now(), text: x.text, details: x.details });
        Object.assign(b, { state: "done", vendor: x.vendor, amount: x.amount, date: x.date, kindV: x.kind, items: (x.details?.items || []).length });
      } catch (err) { b.state = "saved"; b.err = "Saved. " + err.message; }
      trayDraw();
    } catch (err) { b.state = "failed"; b.err = err.message; trayDraw(); if (/Free plan/.test(err.message)) { batch.slice(start + n + 1).forEach((x) => { x.state = "failed"; x.err = "Not uploaded: monthly limit reached"; }); trayDraw(); break; } }
  }
  await BZ.refreshMe().catch(() => {}); allow(); await load();
  if (list.length === 1 && firstId) { const r = rows.find((x) => x._id === firstId); if (r) review(r, true); }
}
["cam", "up", "up2"].forEach((id) => ($(id).onchange = (e) => { handleFiles(e.target.files); e.target.value = ""; }));
if (param("snap")) setTimeout(() => $("cam").click(), 300);
// drag and drop anywhere on the page
let dragN = 0; const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
addEventListener("dragenter", (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragN++; document.body.classList.add("rc-dragging"); });
addEventListener("dragleave", (e) => { if (!hasFiles(e)) return; dragN = Math.max(0, dragN - 1); if (!dragN) document.body.classList.remove("rc-dragging"); });
addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
addEventListener("drop", (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragN = 0; document.body.classList.remove("rc-dragging"); handleFiles(e.dataTransfer.files); });

// ---------- review one receipt ----------
const CATS = () => [...new Set([...Slat.EXPENSE_CATS, ...Slat.SALE_CATS])];
const PAY = ["Cash", "Transfer", "POS / card", "Other"];
function review(r, isNew) {
  return new Promise((resolve) => {
    const d = { ...(r.details || {}) }; let items = (d.items || []).map((x) => ({ ...x })), text = r.text || "", kindV = r.kind || "expense", tab = "details";
    const m = modal(`<form class="rc-rev" autocomplete="off">
      <div class="rc-rev-ph"><a href="${esc(r.url)}" target="_blank" rel="noopener" title="Open the full photo"><img src="${esc(r.url)}" alt="Receipt photo"></a><span class="rc-rev-zoom"><i class="fa-solid fa-up-right-and-down-left-from-center"></i>Tap to open full size</span></div>
      <div class="rc-rev-body">
        <div class="flex items-center justify-between gap-2 pr-10"><h3 class="text-[1.45rem] font-semibold tracking-tight">${isNew ? "Check what was read" : "Receipt"}</h3><div class="bz-seg"><button type="button" data-t="expense">Expense</button><button type="button" data-t="sale">Sale</button></div></div>
        <button type="button" id="rd" class="rc-ai" data-busy="Reading every line…"><i class="fa-solid fa-wand-magic-sparkles"></i><span>${text ? "Read again with AI" : "Read everything with AI"}<small>Shop, items, totals, payment and all the text · 2 credits</small></span></button>
        <div class="tl-views mt-3" id="rtabs"><button type="button" data-tab="details" class="on">Details</button><button type="button" data-tab="items">Items <span id="icount" class="text-muted"></span></button><button type="button" data-tab="text">Full text</button></div>
        <div id="pane-details" class="space-y-3 mt-3">
          <div><label class="bz-label" for="rv">Shop / customer</label><input id="rv" class="bz-input" value="${esc(r.vendor || "")}"></div>
          <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="ra">Total (₦)</label><input id="ra" type="number" min="0" step="any" class="bz-input" value="${r.amount ?? ""}"></div><div><label class="bz-label" for="rdt">Date</label><input id="rdt" type="date" class="bz-input" value="${BZ.dateInput(r.date)}"></div></div>
          <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="rc">Category</label><select id="rc" class="bz-input"><option value="">—</option>${CATS().map((c) => `<option ${c === r.category ? "selected" : ""}>${c}</option>`).join("")}</select></div>
            <div><label class="bz-label" for="rp">Paid by</label><select id="rp" class="bz-input"><option value="">—</option>${PAY.map((c) => `<option ${c === d.payment ? "selected" : ""}>${c}</option>`).join("")}</select></div></div>
          <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="rno">Receipt no.</label><input id="rno" class="bz-input" value="${esc(d.receiptNo || "")}"></div><div><label class="bz-label" for="rtm">Time</label><input id="rtm" class="bz-input" placeholder="14:32" value="${esc(d.time || "")}"></div></div>
          <div><label class="bz-label" for="raddr">Address / phone</label><input id="raddr" class="bz-input" value="${esc([d.address, d.phone].filter(Boolean).join(" · "))}"></div>
          <div><label class="bz-label" for="rn">Note</label><input id="rn" class="bz-input" value="${esc(r.note || "")}"></div>
        </div>
        <div id="pane-items" class="mt-3" hidden>
          <div class="rc-items"><div class="rc-ih"><span>Item</span><span>Qty</span><span>Price</span><span>Total</span><span></span></div><div id="ilist"></div></div>
          <button type="button" class="tl-plink mt-2" id="iadd"><i class="fa-solid fa-plus text-[10px] mr-1"></i>Add a line</button>
          <div class="grid grid-cols-3 gap-2 mt-4"><div><label class="bz-label" for="rst">Subtotal</label><input id="rst" type="number" step="any" class="bz-input" value="${d.subtotal ?? ""}"></div><div><label class="bz-label" for="rtx">VAT / tax</label><input id="rtx" type="number" step="any" class="bz-input" value="${d.tax ?? ""}"></div><div><label class="bz-label" for="rds">Discount</label><input id="rds" type="number" step="any" class="bz-input" value="${d.discount ?? ""}"></div></div>
          <p class="bz-help" id="isum"></p>
        </div>
        <div id="pane-text" class="mt-3" hidden>
          <div class="flex justify-between items-center mb-2"><span class="text-[12.5px] text-muted">Everything printed on the receipt. You can edit it.</span><button type="button" class="tl-plink" id="tcopy"><i class="fa-regular fa-copy mr-1"></i>Copy</button></div>
          <textarea id="rtext" class="bz-input rc-text" rows="12" placeholder="Read the receipt with AI to fill this in.">${esc(text)}</textarea>
        </div>
        <label class="flex items-center gap-2.5 text-sm font-semibold mt-4 ${r.entryId ? "hidden" : ""}"><input type="checkbox" id="rl" class="w-4 h-4 accent-[#0E0E10]" ${isNew ? "checked" : ""}>Also add it to my ledger</label>
        ${r.entryId ? `<p class="text-sm rounded-full bg-blue-soft text-blue-deep font-semibold px-3 py-2 mt-4"><i class="fa-solid fa-link mr-1"></i>Linked to a ledger entry</p>` : ""}
        <div class="flex justify-between gap-2 pt-4">${!isNew ? `<button type="button" id="rx" class="bz-btn bz-btn-danger" aria-label="Delete receipt"><i class="fa-solid fa-trash"></i></button>` : "<span></span>"}
          <div class="flex gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Close</button><button class="bz-btn bz-btn-primary" data-busy="Saving…" id="rsave">Save</button></div></div>
      </div></form>`, { wide: true });
    const q = (id) => m.el.querySelector("#" + id);
    const setK = (k) => { kindV = k; m.el.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("on", b.dataset.t === k)); }; setK(kindV);
    m.el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => setK(b.dataset.t)));
    const setTab = (t) => { tab = t; ["details", "items", "text"].forEach((x) => (q("pane-" + x).hidden = x !== t)); q("rtabs").querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === t)); };
    q("rtabs").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (b) setTab(b.dataset.tab); };
    const num = (v) => (v === "" || v == null ? undefined : Number(v));
    function drawItems() {
      q("icount").textContent = items.length ? items.length : "";
      q("ilist").innerHTML = items.length ? items.map((it, i) => `<div class="rc-ir" data-i="${i}"><input data-f="name" value="${esc(it.name || "")}" aria-label="Item"><input data-f="qty" type="number" step="any" value="${it.qty ?? ""}" aria-label="Quantity"><input data-f="unitPrice" type="number" step="any" value="${it.unitPrice ?? ""}" aria-label="Unit price"><input data-f="total" type="number" step="any" value="${it.total ?? ""}" aria-label="Line total"><button type="button" data-del aria-label="Remove line"><i class="fa-solid fa-xmark"></i></button></div>`).join("")
        : `<p class="text-[13px] text-muted px-1 py-3">No items yet. Read the receipt with AI or add lines yourself.</p>`;
      const sum = items.reduce((a, it) => a + (Number(it.total) || (Number(it.qty) || 1) * (Number(it.unitPrice) || 0)), 0);
      q("isum").textContent = items.length ? `Items add up to ${money(sum)}.` : "";
    }
    q("ilist").oninput = (e) => { const row = e.target.closest("[data-i]"); if (!row) return; const it = items[+row.dataset.i], f = e.target.dataset.f; it[f] = f === "name" ? e.target.value : num(e.target.value);
      const sum = items.reduce((a, x) => a + (Number(x.total) || (Number(x.qty) || 1) * (Number(x.unitPrice) || 0)), 0); q("isum").textContent = `Items add up to ${money(sum)}.`; };
    q("ilist").onclick = (e) => { const b = e.target.closest("[data-del]"); if (!b) return; items.splice(+b.closest("[data-i]").dataset.i, 1); drawItems(); };
    q("iadd").onclick = () => { items.push({ name: "", qty: 1 }); drawItems(); q("ilist").querySelector(".rc-ir:last-child input")?.focus(); };
    drawItems();
    q("tcopy").onclick = async () => { try { await navigator.clipboard.writeText(q("rtext").value); toast("Text copied"); } catch { q("rtext").select(); document.execCommand("copy"); toast("Text copied"); } };
    q("rd").onclick = (e) => busy(e.currentTarget, async () => {
      const x = fromAI(await api.a("ai:readReceipt", { storageId: r.storageId }));
      if (x.vendor) q("rv").value = x.vendor; if (x.amount) q("ra").value = x.amount; if (x.date) q("rdt").value = BZ.dateInput(x.date); if (x.category) q("rc").value = x.category; setK(x.kind);
      const dd = x.details || {}; if (dd.payment) q("rp").value = dd.payment; q("rno").value = dd.receiptNo || q("rno").value; q("rtm").value = dd.time || q("rtm").value;
      if (dd.address || dd.phone) q("raddr").value = [dd.address, dd.phone].filter(Boolean).join(" · ");
      ["subtotal:rst", "tax:rtx", "discount:rds"].forEach((p) => { const [k, id] = p.split(":"); if (dd[k] != null) q(id).value = dd[k]; });
      items = (dd.items || []).map((it) => ({ ...it })); drawItems(); q("rtext").value = x.text || "";
      toast(`Read ${items.length} item${items.length === 1 ? "" : "s"}. Check it looks right.`); await BZ.refreshMe().catch(() => {}); allow();
    }).catch(() => {});
    if (q("rx")) q("rx").onclick = async () => { if (!(await BZ.confirm("Delete this receipt photo?"))) return; await api.m("receipts:remove", { id: r._id }); m.close(); load(); resolve(); };
    m.el.addEventListener("click", (e) => { if (e.target.closest("[data-close]") || e.target === m.el) resolve(); });
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(q("rsave"), async () => {
      const ap = q("raddr").value.split(" · ");
      const details = { ...d, items: items.filter((it) => (it.name || "").trim() || it.total), payment: q("rp").value || undefined, receiptNo: q("rno").value.trim() || undefined, time: q("rtm").value.trim() || undefined,
        address: ap[0]?.trim() || undefined, phone: ap[1]?.trim() || d.phone, subtotal: num(q("rst").value), tax: num(q("rtx").value), discount: num(q("rds").value) };
      const f = { kind: kindV, vendor: q("rv").value.trim() || undefined, amount: Number(q("ra").value) || undefined, category: q("rc").value || undefined, date: BZ.fromDateInput(q("rdt").value) || Date.now(), note: q("rn").value || undefined, text: q("rtext").value, details };
      const id = await api.m("receipts:save", { id: r._id, ...f });
      m.close(); toast("Receipt saved"); await load();
      if (q("rl") && q("rl").checked && !r.entryId) {
        const rec = rows.find((x) => x._id === id), lines = details.items.length;
        Slat.entryForm({ type: f.kind, receipt: rec, prefill: { item: f.vendor ? (f.kind === "sale" ? "Sale to " : "") + f.vendor + (lines ? ` (${lines} item${lines > 1 ? "s" : ""})` : "") : "", amount: f.amount, date: f.date, category: f.category, party: f.vendor, note: f.note, method: details.payment === "Transfer" ? "Transfer" : details.payment === "Cash" ? "Cash" : details.payment === "POS / card" ? "POS" : undefined }, onSaved: load });
      }
      resolve();
    }).catch(() => {}); };
  });
}

// ---------- list ----------
function months() { const sel = $("month"), set = new Set(rows.map((r) => new Date(r.date).toISOString().slice(0, 7))), cur = sel.value;
  sel.innerHTML = `<option value="">All months</option>` + [...set].sort().reverse().map((k) => `<option value="${k}">${new Date(k + "-01").toLocaleString("en-GB", { month: "long", year: "numeric" })}</option>`).join(""); sel.value = cur; }
const hay = (r) => [r.vendor, r.category, r.note, r.text, r.details?.receiptNo, ...(r.details?.items || []).map((i) => i.name)].join(" ").toLowerCase();
function render() {
  const q = $("q").value.toLowerCase().trim(), mo = $("month").value, el = $("grid");
  const list = rows.filter((r) => (kind === "all" || (kind === "unlinked" ? !r.entryId : kind === "unread" ? !r.text : r.kind === kind)) && (!mo || new Date(r.date).toISOString().startsWith(mo)) && (!q || hay(r).includes(q)));
  if (!rows.length) { el.innerHTML = `<div class="col-span-full tl-panel">${empty("fa-receipt", "No receipts yet", "Drop a photo above or tap Snap receipt. Tally AI reads the shop, items, total and all the text for you.")}</div>`; return; }
  if (!list.length) { el.innerHTML = `<div class="col-span-full tl-panel p-6 text-muted">No receipts match.</div>`; return; }
  el.innerHTML = list.map((r) => { const n = (r.details?.items || []).length, hit = q && r.text && r.text.toLowerCase().includes(q) && !(r.vendor || "").toLowerCase().includes(q) ? r.text.split("\n").find((l) => l.toLowerCase().includes(q)) : "";
    return `<button class="rc-card" data-r="${r._id}"><span class="rc-ph" style="background-image:url(${esc(r.url)})">
      ${r.text ? '<span class="rc-badge"><i class="fa-solid fa-wand-magic-sparkles"></i>Read</span>' : '<span class="rc-badge off">Not read</span>'}
      ${r.entryId ? '<span class="rc-link" title="In ledger"><i class="fa-solid fa-link"></i></span>' : ""}</span>
      <span class="rc-info"><b class="truncate">${esc(r.vendor || "Unlabelled")}</b><span class="bz-figure">${r.amount ? money(r.amount) : "—"}</span>
      <small>${date(r.date)}${n ? ` · ${n} item${n > 1 ? "s" : ""}` : ""}${r.category ? " · " + esc(r.category) : ""}</small>
      ${hit ? `<small class="rc-hit">“…${esc(hit.trim().slice(0, 60))}…”</small>` : ""}</span></button>`; }).join("");
}
$("grid").onclick = (e) => { const b = e.target.closest("[data-r]"); if (b) review(rows.find((x) => x._id === b.dataset.r), false); };
async function load() { rows = await api.q("receipts:list"); months(); render(); }
load();
''', extra='<script src="../js/kit.js"></script>')
print("ok")
