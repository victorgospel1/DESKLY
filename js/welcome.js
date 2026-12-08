/* Deckly welcome: a short onboarding the first time someone opens the app (4 screens).
   Shown once per browser; reopen any time with TLWelcome.open(). */
(() => {
  "use strict";
  const KEY = "tl_welcome_v1";
  const ROOTP = location.pathname.replace(/[^/]*$/, "").replace(/app\/$|admin\/$/, "");
  const seen = () => { try { return !!localStorage.getItem(KEY); } catch { return true; } };
  const done = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { /* storage off */ } };
  const INK = "#141416", G = "#E4572E", L = "#C8F25A";
  // simple cartoon line pictures, one per screen
  const ART = [
    `<svg viewBox="0 0 240 150" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="78" y="14" width="84" height="128" rx="16" fill="#fff"/><path d="M108 24h24"/>
      <rect x="90" y="40" width="60" height="16" rx="6" fill="#F4F5F1"/><rect x="90" y="62" width="60" height="16" rx="6" fill="#F4F5F1"/>
      <rect x="90" y="88" width="60" height="18" rx="9" fill="${G}" stroke="${INK}"/><path d="M110 97h20" stroke="#fff"/>
      <path d="M40 70l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="${L}"/><path d="M190 40c10 6 14 16 10 28M200 30c16 10 20 28 14 44"/></svg>`,
    `<svg viewBox="0 0 240 150" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="40" y="30" width="160" height="34" rx="14" fill="#fff"/><circle cx="62" cy="47" r="10" fill="#FDEBDD"/><path d="M80 42h50M80 52h30"/><rect x="150" y="38" width="40" height="18" rx="9" fill="${G}"/>
      <rect x="40" y="76" width="160" height="34" rx="14" fill="#fff"/><circle cx="62" cy="93" r="10" fill="#FBF6DC"/><path d="M80 88h40M80 98h50"/><rect x="150" y="84" width="40" height="18" rx="9" fill="${G}"/>
      <path d="M22 120c20-10 40-10 60 0s40 10 60 0 40-10 60 0"/><path d="M210 24l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="${L}"/></svg>`,
    `<svg viewBox="0 0 240 150" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M36 128h170M36 128V20"/>
      <rect x="56" y="88" width="22" height="40" rx="11" fill="${L}"/><rect x="90" y="66" width="22" height="62" rx="11" fill="${L}"/><rect x="124" y="74" width="22" height="54" rx="11" fill="${L}"/><rect x="158" y="40" width="22" height="88" rx="11" fill="${G}"/>
      <path d="M60 70l34-22 34 10 40-34"/><path d="M158 24h12v12"/><circle cx="210" cy="60" r="12" fill="#FFD34D"/><path d="M205 60h10M210 55v10" stroke-width="2.4"/></svg>`,
    `<svg viewBox="0 0 240 150" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="26" y="26" width="58" height="46" rx="12" fill="#fff"/><path d="M38 42h34M38 54h20"/>
      <rect x="92" y="26" width="58" height="46" rx="12" fill="${L}"/><path d="M104 42h34M104 54h20"/>
      <rect x="158" y="26" width="58" height="46" rx="12" fill="${G}"/><path d="M170 42h34M170 54h20" stroke="#fff"/>
      <rect x="26" y="82" width="90" height="48" rx="14" fill="#fff"/><path d="M46 106h50M71 94v24"/><circle cx="168" cy="106" r="24" fill="#fff"/><path d="M158 106l8 8 14-16"/></svg>`,
    `<svg viewBox="0 0 240 150" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="86" y="10" width="68" height="132" rx="16" fill="#fff"/><path d="M110 20h20"/>
      <rect x="102" y="44" width="36" height="36" rx="11" fill="#121214"/><path d="M120 51a11 11 0 1 1-11 11" stroke="${L}" stroke-width="4"/><path d="M119 57v7c0 2 1 3 3 3h1M116 60h6" stroke="#fff" stroke-width="2.6"/>
      <path d="M104 100h32M110 112h20"/><path d="M40 60c8-14 22-14 28 0M30 50c14-24 38-24 48 0" /><path d="M172 74l26 0M186 60v28" /><path d="M198 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="${L}"/></svg>`,
  ];
  const PICS = [1, 4, 5, 6, 2];
  const SLIDES = [
    ["Record a sale in seconds", "Tap the green + and pick what you sold. The price fills in, and your totals add themselves up."],
    ["Know who owes you", "Deckly lists everyone who owes you, oldest first, and sends a polite WhatsApp reminder with a pay link."],
    ["See your real profit", "Money in, money out and what you kept, this week and this month. Drag any card to arrange your dashboard."],
    ["More than sales", "Tasks, docs, spreadsheets, an AI helper and a Games corner are one tap away in the menu. Use what your work needs."],
    ["Take it with you", "Install Deckly on your phone or computer. It opens full screen and keeps working when the network is bad."],
  ];
  const css = `
  .tlw-wrap{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:16px;background:rgba(20,20,22,.5);backdrop-filter:blur(4px);animation:twFade .25s ease both}
  .tlw{display:block!important;width:min(500px,100%);border-radius:28px;background:#fff;color:#141416;box-shadow:0 40px 80px -30px rgba(0,0,0,.55);overflow:hidden;font:15px/1.55 Inter,system-ui,sans-serif;animation:twUp .4s cubic-bezier(.22,1,.36,1) both}
  .tlw-art{position:relative;height:230px;display:grid;place-items:center;background:radial-gradient(70% 80% at 50% 100%,#E4572E,transparent 70%),linear-gradient(180deg,#FDEBDD,#FFEFE7);overflow:hidden}
  .tlw-art svg{width:min(320px,80%);height:auto;animation:twPop .5s cubic-bezier(.22,1.2,.36,1) both}
  .tlw-art::before{content:"";position:absolute;inset:auto -10% -60px;height:120px;border-radius:50%;border-top:3px solid rgba(20,20,22,.08)}
  .tlw-skip{position:absolute;top:14px;right:14px;height:34px;padding:0 14px;border-radius:99px;border:0;background:rgba(255,255,255,.85);color:#141416;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}
  .tlw-body{display:block!important;padding:24px 26px 22px;text-align:left}
  .tlw-step{color:#121212;font-weight:600;font-size:13px}
  .tlw h2{margin:6px 0 8px;font:700 24px/1.15 Inter,system-ui,sans-serif;letter-spacing:-.03em}
  .tlw p{margin:0;color:#5F616B}
  .tlw-foot{display:flex!important;flex-wrap:wrap;align-items:center;gap:10px;margin-top:22px}
  .tlw-dots{display:flex;gap:6px;margin-right:auto}.tlw-dots i{width:8px;height:8px;border-radius:99px;background:#E2E2DC;transition:width .3s,background .3s}.tlw-dots i.on{width:24px;background:#E4572E}
  .tlw-btn{height:46px;padding:0 20px;border-radius:99px;border:0;font:600 14.5px Inter,system-ui,sans-serif;cursor:pointer}
  .tlw-back{background:#F4F5F1;color:#141416}.tlw-next{background:#141416;color:#fff}.tlw-install{background:#E4572E;color:#fff}
  .tlw-btn:focus-visible,.tlw-skip:focus-visible{outline:3px solid #121212;outline-offset:2px}
  @media (max-width:560px){.tlw-wrap{place-items:end center;padding:0}.tlw{border-radius:28px 28px 0 0}.tlw-art{height:200px}}
  @keyframes twFade{from{opacity:0}}@keyframes twUp{from{opacity:0;transform:translateY(24px) scale(.98)}}@keyframes twPop{from{opacity:0;transform:scale(.9) translateY(8px)}}
  @media (prefers-reduced-motion:reduce){.tlw-wrap,.tw,.tlw-art svg{animation:none}}`;

  function open() {
    if (document.querySelector(".tlw-wrap")) return;
    if (!document.getElementById("twCss")) { const st = document.createElement("style"); st.id = "twCss"; st.textContent = css; document.head.appendChild(st); }
    let i = 0, dir = 1;
    const w = document.createElement("div"); w.className = "tlw-wrap"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "twTitle");
    const close = () => { done(); w.style.opacity = "0"; w.style.transition = "opacity .2s"; setTimeout(() => w.remove(), 200); document.removeEventListener("keydown", key); };
    const key = (e) => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); };
    const go = (d) => { const n = Math.max(0, Math.min(SLIDES.length - 1, i + d)); if (n === i) return; dir = d > 0 ? 1 : -1; i = n; draw(); };
    const jump = (n) => { if (n === i) return; dir = n > i ? 1 : -1; i = n; draw(); };
    function draw() {
      const last = i === SLIDES.length - 1, [t, p] = SLIDES[i];
      w.innerHTML = `<div class="tlw"><div class="tlw-bar"><b style="width:${((i + 1) / SLIDES.length) * 100}%"></b></div><div class="tlw-art"><img class="tlw-logo" src="${ROOTP}img/deckly-mark.svg" alt="" width="34" height="34"><div class="tlw-slide d${dir > 0 ? "r" : "l"}" data-t="${PICS[i]}"><img class="tlw-ill" src="${ROOTP}img/tours/t${PICS[i]}.jpg" alt="" draggable="false"></div><button type="button" class="tlw-skip">Skip tour</button></div>
        <div class="tlw-body"><div class="tlw-step tlw-slide d${dir > 0 ? "r" : "l"}">${i + 1} of ${SLIDES.length}</div><h2 id="twTitle" class="tlw-slide d${dir > 0 ? "r" : "l"}">${t}</h2><p class="tlw-slide d${dir > 0 ? "r" : "l"}">${p}</p>
        <div class="tlw-foot"><div class="tlw-dots">${SLIDES.map((_, n) => `<i class="${n === i ? "on" : ""}" data-n="${n}"></i>`).join("")}</div>
        ${i ? '<button type="button" class="tlw-btn tlw-back">Back</button>' : ""}
        ${last && window.TLInstall && !document.documentElement.classList.contains("tl-standalone") ? '<button type="button" class="tlw-btn tlw-install">Install app</button>' : ""}
        <button type="button" class="tlw-btn tlw-next">${last ? "Start using Deckly" : "Next"}</button></div></div></div>`;
      w.querySelector(".tlw-skip").onclick = close;
      w.querySelectorAll(".tlw-dots i").forEach((d) => (d.onclick = () => jump(+d.dataset.n)));
      w.querySelector(".tlw-next").onclick = () => (last ? close() : go(1));
      const b = w.querySelector(".tlw-back"); if (b) b.onclick = () => go(-1);
      const ins = w.querySelector(".tlw-install"); if (ins) ins.onclick = () => { close(); window.TLInstall(); };
      w.querySelector(".tlw-next").focus();
    }
    w.addEventListener("click", (e) => { if (e.target === w) close(); });
    document.addEventListener("keydown", key);
    // swipe on phones
    let sx = null; w.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    w.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); sx = null; }, { passive: true });
    draw(); document.body.appendChild(w);
  }
  window.TLWelcome = { open };
  // first visit to the dashboard, once the app has drawn itself
  if (/\/app\/dashboard\.html$/.test(location.pathname) && !seen()) {
    let n = 0; const t = setInterval(() => { const main = document.getElementById("bz-main"); if (main && !main.hidden) { clearInterval(t); setTimeout(open, 600); } else if (++n > 80) clearInterval(t); }, 150);
  }
})();
