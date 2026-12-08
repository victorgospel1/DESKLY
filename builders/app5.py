from base import *

app_page("app/ai-writer.html", "AI writer", "ai-writer", '''
<div class="grid lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] gap-6 items-start">
  <form id="f" class="bz-panel bz-panel-pad space-y-4">
    <div><h2 class="font-display font-bold text-2xl">AI writer</h2><p class="text-muted text-sm mt-1" id="allow"></p></div>
    <div><span class="bz-label">What do you need?</span><div id="types" class="flex flex-wrap gap-1.5"></div></div>
    <div><label class="bz-label" for="prompt">Details</label><textarea id="prompt" class="bz-input" rows="6" required placeholder="e.g. New stock of Ankara fabrics, 6 yards for ₦18,000. Delivery within Onitsha. Order on WhatsApp."></textarea>
      <p class="bz-help">Include prices, location and how to order. The AI won't make these up.</p></div>
    <div class="grid grid-cols-2 gap-3">
      <div><label class="bz-label" for="tone">Tone</label><select id="tone" class="bz-input"><option value="friendly and professional">Friendly</option><option value="formal">Formal</option><option value="exciting and energetic">Exciting</option><option value="luxury and premium">Premium</option><option value="pidgin">Nigerian Pidgin</option></select></div>
      <div><label class="bz-label" for="platform">Platform</label><select id="platform" class="bz-input"><option value="">Any</option><option>Instagram</option><option>WhatsApp</option><option>Facebook</option><option>X (Twitter)</option><option>LinkedIn</option><option>TikTok</option><option>Jiji / Jumia listing</option></select></div>
    </div>
    <div><label class="bz-label" for="variants">Versions</label><select id="variants" class="bz-input"><option value="1">1 version</option><option value="2">2 versions</option><option value="3">3 versions</option></select></div>
    <button class="bz-btn bz-btn-primary w-full" data-busy="Writing…"><i class="fa-solid fa-wand-magic-sparkles"></i>Write it</button>
  </form>
  <section><div id="out" class="space-y-4"><div class="bz-panel bz-panel-pad text-muted">Your writing will appear here. You can copy it or open it straight in WhatsApp.</div></div></section>
</div>''', '''
const TYPES = [["caption", "Social caption"], ["product", "Product description"], ["ad", "Advert"], ["whatsapp", "WhatsApp broadcast"], ["email", "Business email"], ["reply", "Reply to a customer"], ["bio", "Business bio"]];
let type = param("type") && TYPES.some((t) => t[0] === param("type")) ? param("type") : "caption";
if (param("prompt")) document.getElementById("prompt").value = param("prompt");
const tEl = document.getElementById("types");
const drawTypes = () => tEl.innerHTML = TYPES.map(([k, l]) => `<button type="button" data-k="${k}" class="bz-btn bz-btn-sm ${k === type ? "bz-btn-primary" : "bz-btn-ghost"}">${l}</button>`).join("");
drawTypes(); tEl.onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) { type = b.dataset.k; drawTypes(); } };
const allow = (m) => document.getElementById("allow").textContent = `${m.freeLeft.ai} free uses left today, then 1 credit each. You have ${m.credits} credits.`;
allow(me);
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("button[data-busy]"), async () => {
  const r = await api.a("ai:write", { type, prompt: document.getElementById("prompt").value, tone: document.getElementById("tone").value, platform: document.getElementById("platform").value || undefined, variants: Number(document.getElementById("variants").value) });
  const parts = r.text.split(/\\n-{3,}\\n/).map((s) => s.trim()).filter(Boolean);
  document.getElementById("out").innerHTML = parts.map((p, i) => `<div class="bz-panel bz-panel-pad"><div class="flex justify-between items-center"><span class="text-sm text-muted">${parts.length > 1 ? "Version " + (i + 1) : "Result"}</span>
    <div class="flex gap-1.5"><button class="bz-btn bz-btn-ghost bz-btn-sm" data-copy="${i}"><i class="fa-regular fa-copy"></i>Copy</button><a class="bz-btn bz-btn-ghost bz-btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(p)}"><i class="fa-brands fa-whatsapp"></i>WhatsApp</a></div></div>
    <div class="mt-3 whitespace-pre-wrap leading-relaxed text-[15px]" contenteditable="true" spellcheck="true" id="p${i}">${esc(p)}</div></div>`).join("");
  document.querySelectorAll("[data-copy]").forEach((b) => b.onclick = async () => { await navigator.clipboard.writeText(document.getElementById("p" + b.dataset.copy).innerText); toast("Copied"); });
  allow(await BZ.refreshMe());
}).catch(() => {}); };
''')

app_page("app/image-tools.html", "Image tools", "image-tools", '''
<div class="flex flex-wrap items-end justify-between gap-3">
  <div><h2 class="font-display font-bold text-2xl">Image tools</h2><p class="text-muted">Make product photos look professional. Add one photo, or several at once.</p></div>
  <p class="text-sm text-muted" id="allow"></p>
</div>
<div class="grid lg:grid-cols-[300px_minmax(0,1fr)] gap-6 mt-6 items-start">
  <aside class="bz-panel bz-panel-pad space-y-5 lg:sticky lg:top-24">
    <label class="block border-2 border-dashed border-line rounded-xl p-5 text-center cursor-pointer hover:border-ledger">
      <i class="fa-solid fa-cloud-arrow-up text-2xl text-ledger"></i><div class="font-semibold mt-2">Add photos</div><div class="text-xs text-muted">PNG, JPG or WEBP, up to 8 MB</div>
      <input id="file" type="file" accept="image/png,image/jpeg,image/webp" multiple class="sr-only"></label>
    <div><div class="bz-label">AI tools <span class="text-muted font-normal">(uses free daily edits, then credits)</span></div>
      <div class="grid gap-2">
        <button data-op="enhance" class="bz-btn bz-btn-ghost justify-start"><i class="fa-solid fa-wand-magic-sparkles text-ledger"></i>Enhance (sharpen, fix light)</button>
        <button data-op="upscale" class="bz-btn bz-btn-ghost justify-start"><i class="fa-solid fa-up-right-and-down-left-from-center text-ledger"></i>Upscale 2x</button>
        <button data-op="removebg" class="bz-btn bz-btn-ghost justify-start"><i class="fa-solid fa-scissors text-ledger"></i>Remove background</button>
      </div></div>
    <div><div class="bz-label">Background colour</div><p class="text-xs text-muted -mt-1 mb-2">After removing the background</p>
      <div class="flex gap-2 items-center" id="bgs">''' + ''.join(f'<button data-bg="{c}" class="w-8 h-8 rounded-full border border-line" style="background:{c}" aria-label="Background {c}"></button>' for c in ['#FFFFFF','#F3F4F6','#E2F0E8','#FBF1DF','#16232E']) + '''<input type="color" id="bgc" class="w-8 h-8 rounded" aria-label="Custom colour"></div></div>
    <div><div class="bz-label">Free tools</div>
      <div class="grid grid-cols-2 gap-2">
        <select id="preset" class="bz-input col-span-2" aria-label="Resize preset"><option value="">Resize to…</option><option value="1080x1080">Instagram post 1080×1080</option><option value="1080x1350">Instagram portrait 1080×1350</option><option value="1080x1920">Status / story 1080×1920</option><option value="1200x630">Facebook / link 1200×630</option><option value="800x800">Jiji / Jumia 800×800</option></select>
        <button id="compress" class="bz-btn bz-btn-ghost bz-btn-sm">Compress</button>
        <button id="wm" class="bz-btn bz-btn-ghost bz-btn-sm">Watermark</button>
      </div></div>
    <button id="dlall" class="bz-btn bz-btn-primary w-full" disabled><i class="fa-solid fa-download"></i>Download all</button>
  </aside>
  <section id="grid" class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4"></section>
</div>''', '''
const MAXB = me.plan === "pro" ? 20 : 3;
let imgs = []; // {id, name, src (dataURL/objURL), type, transparent}
const allow = (m) => document.getElementById("allow").textContent = `Free today: ${m.freeLeft.enhance} enhance, ${m.freeLeft.upscale} upscale, ${m.freeLeft.removebg} background. Credits: ${m.credits}`;
allow(me);
const readURL = (f) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
document.getElementById("file").onchange = async (e) => {
  for (const f of [...e.target.files].slice(0, 30)) imgs.push({ id: Math.random().toString(36).slice(2), name: f.name.replace(/\\.[^.]+$/, ""), src: await readURL(f), type: f.type });
  e.target.value = ""; draw();
};
function draw() {
  document.getElementById("dlall").disabled = !imgs.length;
  document.getElementById("grid").innerHTML = imgs.length ? imgs.map((m) => `<figure class="bz-panel overflow-hidden" data-id="${m.id}">
    <div class="aspect-square grid place-items-center" style="background:repeating-conic-gradient(#eef1ef 0 25%,#fff 0 50%) 0 0/20px 20px"><img src="${m.src}" alt="" class="max-w-full max-h-full object-contain"></div>
    <figcaption class="flex items-center justify-between gap-2 px-3 py-2.5"><span class="text-sm truncate">${esc(m.name)}</span>
      <span class="flex gap-1"><button class="bz-btn bz-btn-ghost bz-btn-sm" data-dl aria-label="Download"><i class="fa-solid fa-download"></i></button><button class="bz-btn bz-btn-ghost bz-btn-sm" data-rm aria-label="Remove"><i class="fa-solid fa-xmark"></i></button></span></figcaption>
    <div class="hidden px-3 pb-3 text-sm text-muted" data-status></div></figure>`).join("")
    : `<div class="sm:col-span-2 xl:col-span-3 bz-panel">${empty("fa-image", "Add a product photo to start", "Enhance blurry phone photos, remove backgrounds, or resize for Instagram and WhatsApp.")}</div>`;
}
draw();
document.getElementById("grid").onclick = (e) => {
  const fig = e.target.closest("[data-id]"); if (!fig) return; const m = imgs.find((x) => x.id === fig.dataset.id);
  if (e.target.closest("[data-rm]")) { imgs = imgs.filter((x) => x !== m); draw(); }
  if (e.target.closest("[data-dl]")) saveOne(m);
};
async function saveOne(m) {
  const ext = m.type === "image/png" || m.transparent ? "png" : "jpg";
  const res = await fetch(m.src); BZ.download(await res.blob(), `${m.name}.${ext}`);
}
document.getElementById("dlall").onclick = async () => { for (const m of imgs) { await saveOne(m); await new Promise((r) => setTimeout(r, 350)); } };
const status = (m, txt) => { const s = document.querySelector(`[data-id="${m.id}"] [data-status]`); if (s) { s.classList.toggle("hidden", !txt); s.innerHTML = txt || ""; } };

// AI ops (server)
document.querySelectorAll("[data-op]").forEach((b) => b.onclick = () => busy(b, async () => {
  if (!imgs.length) throw new Error("Add a photo first.");
  if (imgs.length > MAXB) throw new Error(`Your plan processes ${MAXB} photos at a time. Remove some, or upgrade to Pro for batches of 20.`);
  for (const m of imgs) {
    status(m, `<i class="fa-solid fa-spinner fa-spin mr-1"></i>Working…`);
    try {
      const i = await loadImg(m.src); const c = document.createElement("canvas");
      const scale = Math.min(1, 2400 / Math.max(i.width, i.height)); c.width = i.width * scale; c.height = i.height * scale;
      c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
      const mime = b.dataset.op === "removebg" ? "image/png" : "image/jpeg";
      const data = c.toDataURL(mime, 0.92).split(",")[1];
      const r = await api.a("images:run", { op: b.dataset.op, imageBase64: data, mime });
      const blob = await (await fetch(r.url)).blob(); m.src = await readURL(blob); m.type = blob.type || "image/png";
      if (b.dataset.op === "removebg") m.transparent = true;
      m.name += "-" + b.dataset.op; status(m, ""); draw();
    } catch (err) { status(m, `<span class="text-danger">${esc(err.message)}</span>`); if (/credit|Pro/.test(err.message)) break; }
  }
  allow(await BZ.refreshMe());
}).catch(() => {}));

// Free browser-side tools
async function transform(fn, outType) {
  if (!imgs.length) return toast("Add a photo first.", "err");
  for (const m of imgs) { const i = await loadImg(m.src); const c = document.createElement("canvas"); fn(c, i, m); const t = outType || (m.transparent ? "image/png" : "image/jpeg"); m.src = c.toDataURL(t, 0.85); m.type = t; }
  draw();
}
document.querySelectorAll("[data-bg]").forEach((b) => b.onclick = () => applyBg(b.dataset.bg));
document.getElementById("bgc").onchange = (e) => applyBg(e.target.value);
function applyBg(color) {
  if (!imgs.some((m) => m.transparent)) return toast("Remove the background first, then pick a colour.", "err");
  transform((c, i, m) => { c.width = i.width; c.height = i.height; const x = c.getContext("2d"); if (m.transparent) { x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); } x.drawImage(i, 0, 0); m.transparent = false; }, "image/jpeg");
}
document.getElementById("preset").onchange = (e) => { const v = e.target.value; if (!v) return; const [W, H] = v.split("x").map(Number);
  transform((c, i) => { c.width = W; c.height = H; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); const s = Math.min(W / i.width, H / i.height); const w = i.width * s, h = i.height * s; x.drawImage(i, (W - w) / 2, (H - h) / 2, w, h); }, "image/jpeg");
  e.target.value = ""; toast("Resized to " + v); };
document.getElementById("compress").onclick = () => transform((c, i) => { const s = Math.min(1, 1600 / Math.max(i.width, i.height)); c.width = i.width * s; c.height = i.height * s; c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); }).then(() => toast("Compressed"));
document.getElementById("wm").onclick = () => {
  const m = modal(`<form class="p-6 space-y-4"><h3 class="font-display font-bold text-xl">Add watermark</h3><div><label class="bz-label" for="wt">Text</label><input id="wt" class="bz-input" value="${esc(me.businessName)}"></div>
    <div><label class="bz-label" for="wp">Position</label><select id="wp" class="bz-input"><option value="br">Bottom right</option><option value="c">Centre (large, faint)</option></select></div>
    <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary">Apply</button></div></form>`);
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); const text = m.el.querySelector("#wt").value, pos = m.el.querySelector("#wp").value; m.close();
    transform((c, i) => { c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
      const fs = Math.round(c.width * (pos === "c" ? 0.08 : 0.035)); x.font = `700 ${fs}px Figtree, sans-serif`;
      if (pos === "c") { x.globalAlpha = 0.22; x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.save(); x.translate(c.width / 2, c.height / 2); x.rotate(-0.35); x.fillText(text, 0, 0); x.restore(); }
      else { x.globalAlpha = 0.75; x.fillStyle = "#fff"; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = fs / 4; x.textAlign = "right"; x.fillText(text, c.width - fs * 0.8, c.height - fs * 0.8); } }).then(() => toast("Watermark added")); };
};
''')
print("ok")
