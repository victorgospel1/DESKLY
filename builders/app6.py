from base import *

app_page("app/pdf-tools.html", "PDF tools", "pdf-tools", '''
<h2 class="font-display font-bold text-2xl">PDF tools</h2><p class="text-muted">Everything runs on your device. Files are never uploaded.</p>
<div class="flex flex-wrap gap-1.5 mt-6" id="modes">
  <button data-m="merge" class="bz-btn bz-btn-sm bz-btn-primary">Merge PDFs</button><button data-m="split" class="bz-btn bz-btn-sm bz-btn-ghost">Extract pages</button>
  <button data-m="img2pdf" class="bz-btn bz-btn-sm bz-btn-ghost">Photos to PDF</button><button data-m="pdf2img" class="bz-btn bz-btn-sm bz-btn-ghost">PDF to images</button>
  <button data-m="compress" class="bz-btn bz-btn-sm bz-btn-ghost">Compress</button>
</div>
<section class="bz-panel bz-panel-pad mt-4" id="tool"></section>''', '''
pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.js";
const { PDFDocument } = PDFLib;
const MODES = {
  merge: ["Merge PDFs", "Combine several PDFs into one, in the order shown.", "application/pdf", true, "Merge and download"],
  split: ["Extract pages", "Pull out the pages you need, e.g. 1-3, 5.", "application/pdf", false, "Extract and download"],
  img2pdf: ["Photos to PDF", "Turn photos of receipts or documents into one PDF.", "image/png,image/jpeg", true, "Make PDF"],
  pdf2img: ["PDF to images", "Save each page as a JPG image.", "application/pdf", false, "Convert"],
  compress: ["Compress PDF", "Shrink large scanned PDFs for WhatsApp and email. Text becomes an image, so use this for scans.", "application/pdf", false, "Compress and download"],
};
let mode = "merge", files = [];
const T = document.getElementById("tool");
function drawMode() {
  const [t, d, acc, multi, cta] = MODES[mode]; files = [];
  document.querySelectorAll("[data-m]").forEach((b) => b.className = "bz-btn bz-btn-sm " + (b.dataset.m === mode ? "bz-btn-primary" : "bz-btn-ghost"));
  T.innerHTML = `<h3 class="font-semibold text-lg">${t}</h3><p class="text-sm text-muted">${d}</p>
    <label class="mt-4 block border-2 border-dashed border-line rounded-xl p-6 text-center cursor-pointer hover:border-ledger"><i class="fa-solid fa-file-arrow-up text-2xl text-ledger"></i><div class="font-semibold mt-2">Choose ${multi ? "files" : "a file"}</div>
    <input type="file" id="in" accept="${acc}" ${multi ? "multiple" : ""} class="sr-only"></label>
    <ol id="list" class="mt-4 space-y-2"></ol>
    ${mode === "split" ? `<div class="mt-4"><label class="bz-label" for="pages">Pages to keep</label><input id="pages" class="bz-input" placeholder="e.g. 1-3, 5"><p class="bz-help" id="pc"></p></div>` : ""}
    ${mode === "compress" ? `<div class="mt-4"><label class="bz-label" for="ql">Quality</label><select id="ql" class="bz-input"><option value="0.5">Smallest file</option><option value="0.65" selected>Balanced</option><option value="0.8">Better quality</option></select></div>` : ""}
    <button id="go" class="bz-btn bz-btn-primary mt-5" disabled data-busy="Working…">${cta}</button>`;
  T.querySelector("#in").onchange = async (e) => { files = multi ? files.concat([...e.target.files]) : [...e.target.files]; e.target.value = ""; drawList();
    if (mode === "split" && files[0]) { const d = await PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true }); T.querySelector("#pc").textContent = "This PDF has " + d.getPageCount() + " pages."; } };
  T.querySelector("#go").onclick = (e) => busy(e.currentTarget, run);
}
function drawList() {
  T.querySelector("#go").disabled = !files.length;
  T.querySelector("#list").innerHTML = files.map((f, i) => `<li class="flex items-center gap-2 text-sm border border-line rounded-lg px-3 py-2"><i class="fa-regular ${f.type.includes("pdf") ? "fa-file-pdf" : "fa-image"} text-muted"></i><span class="truncate flex-1">${esc(f.name)}</span><span class="text-muted">${(f.size / 1024 / 1024).toFixed(2)} MB</span>
    ${files.length > 1 ? `<button data-up="${i}" class="px-1.5" aria-label="Move up"><i class="fa-solid fa-arrow-up"></i></button>` : ""}<button data-x="${i}" class="px-1.5 text-muted" aria-label="Remove"><i class="fa-solid fa-xmark"></i></button></li>`).join("");
  T.querySelector("#list").onclick = (e) => { const up = e.target.closest("[data-up]"), x = e.target.closest("[data-x]");
    if (up && +up.dataset.up > 0) { const i = +up.dataset.up; [files[i - 1], files[i]] = [files[i], files[i - 1]]; } if (x) files.splice(+x.dataset.x, 1); drawList(); };
}
document.getElementById("modes").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b) { mode = b.dataset.m; drawMode(); } };
const saveDoc = async (doc, name) => BZ.download(new Blob([await doc.save()], { type: "application/pdf" }), name);
async function run() {
  if (mode === "merge") { const out = await PDFDocument.create();
    for (const f of files) { const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }); (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p)); }
    await saveDoc(out, "merged.pdf"); toast("Merged " + files.length + " files"); }
  if (mode === "split") { const src = await PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true }); const n = src.getPageCount(); const idx = [];
    for (const part of (T.querySelector("#pages").value || "").split(",")) { const [a, b] = part.split("-").map((s) => parseInt(s.trim(), 10)); if (!a) continue; for (let p = a; p <= (b || a); p++) if (p >= 1 && p <= n) idx.push(p - 1); }
    if (!idx.length) throw new Error("Enter the pages to keep, e.g. 1-3, 5.");
    const out = await PDFDocument.create(); (await out.copyPages(src, idx)).forEach((p) => out.addPage(p)); await saveDoc(out, files[0].name.replace(/\\.pdf$/i, "") + "-pages.pdf"); }
  if (mode === "img2pdf") { const out = await PDFDocument.create();
    for (const f of files) { const bytes = await f.arrayBuffer(); const img = f.type === "image/png" ? await out.embedPng(bytes) : await out.embedJpg(bytes);
      const W = 595, H = 842, s = Math.min((W - 40) / img.width, (H - 40) / img.height); const page = out.addPage([W, H]);
      page.drawImage(img, { x: (W - img.width * s) / 2, y: (H - img.height * s) / 2, width: img.width * s, height: img.height * s }); }
    await saveDoc(out, "photos.pdf"); }
  if (mode === "pdf2img" || mode === "compress") {
    const pdf = await pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise; const q = mode === "compress" ? Number(T.querySelector("#ql").value) : 0.9;
    const out = mode === "compress" ? await PDFDocument.create() : null; const zip = mode === "pdf2img" ? new JSZip() : null;
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p); const vp = page.getViewport({ scale: mode === "compress" ? 1.5 : 2 });
      const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height; await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      const url = c.toDataURL("image/jpeg", q);
      if (zip) zip.file(`page-${p}.jpg`, url.split(",")[1], { base64: true });
      else { const img = await out.embedJpg(url); const pg = out.addPage([vp.width / 1.5, vp.height / 1.5]); pg.drawImage(img, { x: 0, y: 0, width: pg.getWidth(), height: pg.getHeight() }); }
    }
    const base = files[0].name.replace(/\\.pdf$/i, "");
    if (zip) BZ.download(await zip.generateAsync({ type: "blob" }), base + "-images.zip");
    else { const bytes = await out.save(); BZ.download(new Blob([bytes], { type: "application/pdf" }), base + "-compressed.pdf");
      toast(`Done: ${(files[0].size / 1048576).toFixed(2)} MB → ${(bytes.length / 1048576).toFixed(2)} MB`); }
  }
}
drawMode();
''', extra='<script src="/vendor/pdf-lib.min.js"></script><script src="/vendor/pdf.min.js"></script><script src="/vendor/jszip.min.js"></script>')

app_page("app/qr.html", "QR codes", "qr", '''
<h2 class="font-display font-bold text-2xl">QR codes</h2><p class="text-muted">For your counter, flyers, packaging and menus.</p>
<div class="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-6 mt-6 items-start">
  <form id="f" class="bz-panel bz-panel-pad space-y-4">
    <div><span class="bz-label">Type</span><div id="types" class="flex flex-wrap gap-1.5"></div></div>
    <div id="fields" class="space-y-4"></div>
    <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="fg">Colour</label><input id="fg" type="color" value="#16232E" class="bz-input !p-1 h-11"></div><div><label class="bz-label" for="bg">Background</label><input id="bg" type="color" value="#FFFFFF" class="bz-input !p-1 h-11"></div></div>
    <div><label class="bz-label" for="logo">Logo in the middle (optional)</label><input id="logo" type="file" accept="image/*" class="bz-input"></div>
    <div><label class="bz-label" for="cap">Caption under the code (optional)</label><input id="cap" class="bz-input" placeholder="e.g. Scan to chat with us"></div>
  </form>
  <aside class="bz-panel bz-panel-pad text-center lg:sticky lg:top-24"><canvas id="out" class="mx-auto max-w-full rounded-lg border border-line"></canvas>
    <button id="dl" class="bz-btn bz-btn-primary w-full mt-4"><i class="fa-solid fa-download"></i>Download PNG</button><p class="text-xs text-muted mt-2">Test the code with your phone camera before printing.</p></aside>
</div><div id="tmp" class="hidden"></div>''', '''
const TYPES = { link: "Website link", whatsapp: "WhatsApp chat", bank: "Bank details", wifi: "Wi-Fi", text: "Plain text" };
let type = "link", logoImg = null;
const FIELDS = {
  link: `<div><label class="bz-label" for="url">Link</label><input id="url" class="bz-input" placeholder="https://"></div>`,
  whatsapp: `<div><label class="bz-label" for="ph">WhatsApp number</label><input id="ph" class="bz-input" placeholder="0803 000 0000"></div><div><label class="bz-label" for="msg">Starting message</label><input id="msg" class="bz-input" placeholder="Hello, I want to order…"></div>`,
  bank: `<div><label class="bz-label" for="bn">Bank</label><input id="bn" class="bz-input"></div><div><label class="bz-label" for="an">Account number</label><input id="an" class="bz-input" inputmode="numeric"></div><div><label class="bz-label" for="am">Account name</label><input id="am" class="bz-input"></div>`,
  wifi: `<div><label class="bz-label" for="ss">Network name</label><input id="ss" class="bz-input"></div><div><label class="bz-label" for="pw">Password</label><input id="pw" class="bz-input"></div>`,
  text: `<div><label class="bz-label" for="tx">Text</label><textarea id="tx" class="bz-input" rows="3"></textarea></div>`,
};
const v = (id) => (document.getElementById(id)?.value || "").trim();
function payload() {
  if (type === "link") return v("url");
  if (type === "whatsapp") { let p = v("ph").replace(/[^\\d]/g, ""); if (p.startsWith("0")) p = "234" + p.slice(1); return p ? `https://wa.me/${p}${v("msg") ? "?text=" + encodeURIComponent(v("msg")) : ""}` : ""; }
  if (type === "bank") return [v("bn") && "Bank: " + v("bn"), v("an") && "Account: " + v("an"), v("am") && "Name: " + v("am")].filter(Boolean).join("\\n");
  if (type === "wifi") return v("ss") ? `WIFI:T:WPA;S:${v("ss").replace(/([\\\\;,:"])/g, "\\\\$1")};P:${v("pw").replace(/([\\\\;,:"])/g, "\\\\$1")};;` : "";
  return v("tx");
}
function drawTypes() {
  document.getElementById("types").innerHTML = Object.entries(TYPES).map(([k, l]) => `<button type="button" data-k="${k}" class="bz-btn bz-btn-sm ${k === type ? "bz-btn-primary" : "bz-btn-ghost"}">${l}</button>`).join("");
  document.getElementById("fields").innerHTML = FIELDS[type]; render();
}
document.getElementById("types").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) { type = b.dataset.k; drawTypes(); } };
document.getElementById("f").addEventListener("input", render);
document.getElementById("logo").onchange = (e) => { const f = e.target.files[0]; if (!f) { logoImg = null; return render(); } const i = new Image(); i.onload = () => { logoImg = i; render(); }; i.src = URL.createObjectURL(f); };
function render() {
  const text = payload() || "https://example.com"; const tmp = document.getElementById("tmp"); tmp.innerHTML = "";
  new QRCode(tmp, { text, width: 640, height: 640, colorDark: v("fg") || "#16232E", colorLight: v("bg") || "#FFFFFF", correctLevel: QRCode.CorrectLevel.H });
  const src = tmp.querySelector("canvas"); const cap = v("cap"); const pad = 48, capH = cap ? 70 : 0;
  const out = document.getElementById("out"); out.width = 640 + pad * 2; out.height = 640 + pad * 2 + capH; const x = out.getContext("2d");
  x.fillStyle = v("bg") || "#fff"; x.fillRect(0, 0, out.width, out.height); x.drawImage(src, pad, pad);
  if (logoImg) { const s = 140, cx = pad + 320 - s / 2; x.fillStyle = v("bg") || "#fff"; x.fillRect(cx - 10, cx - 10, s + 20, s + 20); const r = Math.min(s / logoImg.width, s / logoImg.height); x.drawImage(logoImg, cx + (s - logoImg.width * r) / 2, cx + (s - logoImg.height * r) / 2, logoImg.width * r, logoImg.height * r); }
  if (cap) { x.fillStyle = v("fg") || "#16232E"; x.font = "600 34px Figtree, sans-serif"; x.textAlign = "center"; x.fillText(cap, out.width / 2, 640 + pad + 50); }
  out.style.width = "300px";
}
document.getElementById("dl").onclick = () => document.getElementById("out").toBlob((b) => BZ.download(b, "qr-" + type + ".png"));
drawTypes();
''', extra='<script src="/vendor/qrcode.min.js"></script>')
print("ok")
