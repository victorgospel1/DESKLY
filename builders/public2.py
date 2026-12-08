from base import *

lp = head("Links", 0, '''<style>
.t-ledger{--bg:#2D5BFF;--fg:#fff;--btn:#fff;--btnfg:#1F44D6}
.t-ink{--bg:#16232E;--fg:#fff;--btn:#F7F8F5;--btnfg:#16232E}
.t-sand{--bg:#F3EDE2;--fg:#2B2418;--btn:#2B2418;--btnfg:#F3EDE2}
.t-clay{--bg:#7A3B2E;--fg:#fff;--btn:#FBEFE9;--btnfg:#7A3B2E}
</style>''') + '''<body class="min-h-screen" id="body">
<main id="page" class="max-w-md mx-auto px-5 py-14 text-center"><div class="bz-skel h-20 w-20 rounded-full mx-auto"></div></main>
<script>
(async () => {
  const slug = BZ.param("u") || location.hash.slice(1);
  const p = await BZ.api.q("linkpage:publicGet", { slug: slug || "" }, { auth: false }).catch(() => null);
  const main = document.getElementById("page");
  if (!p) { main.innerHTML = `<h1 class="font-display font-bold text-2xl">Page not found</h1><a href="index.html" class="text-ledger mt-4 inline-block">Go home</a>`; return; }
  document.title = p.title;
  document.body.className = "min-h-screen t-" + p.theme;
  document.body.style.background = "var(--bg)"; document.body.style.color = "var(--fg)";
  const btn = (href, label, i, icon) => `<a href="${BZ.esc(href)}" target="_blank" rel="noopener" data-i="${i}" class="flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl font-semibold" style="background:var(--btn);color:var(--btnfg)">${icon ? `<i class="${icon}"></i>` : ""}${BZ.esc(label)}</a>`;
  main.innerHTML = `
    ${p.logoUrl ? `<img src="${BZ.esc(p.logoUrl)}" alt="" class="w-20 h-20 rounded-full mx-auto object-cover bg-white">` : `<div class="w-20 h-20 rounded-full mx-auto grid place-items-center text-3xl font-bold" style="background:var(--btn);color:var(--btnfg)">${BZ.esc(p.title[0] || "?")}</div>`}
    <h1 class="font-display font-bold text-2xl mt-4">${BZ.esc(p.title)}</h1>
    ${p.bio ? `<p class="mt-2 opacity-85">${BZ.esc(p.bio)}</p>` : ""}
    <div class="mt-8 space-y-3">
      ${p.whatsapp ? btn("https://wa.me/" + p.whatsapp, "Chat on WhatsApp", -1, "fa-brands fa-whatsapp") : ""}
      ${p.links.map((l, i) => btn(l.url, l.label, i)).join("")}
    </div>
    <p class="mt-12 text-xs opacity-70">Made with <a href="index.html" class="underline">${BZ.esc(BZ.CFG.APP_NAME)}</a></p>`;
  main.querySelectorAll("a[data-i]").forEach((a) => a.addEventListener("click", () => {
    const i = Number(a.dataset.i); if (i >= 0) BZ.api.m("linkpage:trackClick", { slug, index: i }, { auth: false }).catch(() => {});
  }));
  BZ.api.m("linkpage:trackView", { slug }, { auth: false }).catch(() => {});
})();
</script></body></html>'''
write("p.html", lp)

sign = head("Review and sign", 0) + '''<body>
<main class="max-w-3xl mx-auto px-5 py-10" id="wrap"><div class="bz-skel h-10 w-1/2"></div></main>
<script>
(async () => {
  const id = BZ.param("id") || "", key = BZ.param("k") || "";
  const wrap = document.getElementById("wrap");
  const c = await BZ.api.q("contracts:publicGet", { id, key }, { auth: false }).catch(() => null);
  if (!c) { wrap.innerHTML = `<h1 class="font-display font-bold text-2xl">This link isn't valid</h1><p class="text-muted mt-2">Ask the sender for a new link.</p>`; return; }
  document.title = c.title;
  const body = BZ.esc(c.body).split(/\\n{2,}/).map((p) => `<p class="mt-4">${p.replace(/\\n/g, "<br>")}</p>`).join("");
  wrap.innerHTML = `
    <div class="flex items-center gap-3">${c.logoUrl ? `<img src="${BZ.esc(c.logoUrl)}" class="w-12 h-12 rounded-lg object-cover" alt="">` : ""}<div><div class="font-semibold">${BZ.esc(c.businessName)}</div><div class="text-sm text-muted">${c.kind === "contract" ? "Contract" : "Proposal"} for ${BZ.esc(c.clientName)}</div></div></div>
    <article class="bz-panel bz-panel-pad mt-6"><h1 class="font-display font-bold text-3xl">${BZ.esc(c.title)}</h1><div class="leading-relaxed text-[15px]">${body}</div></article>
    <section class="bz-panel bz-panel-pad mt-6" id="sig"></section>`;
  const sig = document.getElementById("sig");
  if (c.status === "signed") {
    sig.innerHTML = `<h2 class="font-semibold text-lg">Signed</h2><img src="${c.signature}" alt="Signature" class="h-24 mt-3"><p class="text-sm text-muted mt-2">${BZ.esc(c.signedName)} · ${BZ.date(c.signedAt)}</p>`;
    return;
  }
  sig.innerHTML = `<h2 class="font-semibold text-lg">Sign this document</h2><p class="text-sm text-muted mt-1">Draw your signature in the box, then type your full name.</p>
    <canvas id="pad" class="mt-4 w-full h-40 border border-line rounded-lg bg-white touch-none"></canvas>
    <button id="clr" class="text-sm text-ledger font-semibold mt-2">Clear signature</button>
    <div class="mt-4"><label class="bz-label" for="nm">Full name</label><input id="nm" class="bz-input"></div>
    <label class="flex gap-2 items-start mt-4 text-sm"><input type="checkbox" id="agree" class="mt-1">I have read this document and agree to it.</label>
    <button id="go" class="bz-btn bz-btn-primary mt-5" data-busy="Signing…">Sign document</button>`;
  const pad = document.getElementById("pad"), ctx = pad.getContext("2d");
  const fit = () => { const r = pad.getBoundingClientRect(); pad.width = r.width * 2; pad.height = r.height * 2; ctx.scale(2, 2); ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.strokeStyle = "#16232E"; };
  fit(); let drawing = false, drawn = false;
  const pos = (e) => { const r = pad.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  pad.addEventListener("pointerdown", (e) => { drawing = true; drawn = true; ctx.beginPath(); ctx.moveTo(...pos(e)); pad.setPointerCapture(e.pointerId); });
  pad.addEventListener("pointermove", (e) => { if (!drawing) return; ctx.lineTo(...pos(e)); ctx.stroke(); });
  pad.addEventListener("pointerup", () => (drawing = false));
  document.getElementById("clr").onclick = () => { ctx.clearRect(0, 0, pad.width, pad.height); drawn = false; };
  document.getElementById("go").onclick = (e) => BZ.busy(e.currentTarget, async () => {
    if (!drawn) throw new Error("Draw your signature first.");
    if (!document.getElementById("agree").checked) throw new Error("Tick the box to confirm you agree.");
    await BZ.api.m("contracts:sign", { id, key, name: document.getElementById("nm").value, signature: pad.toDataURL("image/png") }, { auth: false });
    BZ.toast("Signed. The sender has been notified."); setTimeout(() => location.reload(), 900);
  });
})();
</script></body></html>'''
write("sign.html", sign)
print("ok")
