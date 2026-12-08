/* Deckly as an installable app.
   - registers the service worker (offline pages, updates)
   - "Install app" button in the app top bar, a "Deckly app" section in Settings,
     [data-install] buttons on the website, and a small banner on phones
   - when the browser can't show its own install prompt, shows the right steps for that device
   - "new version ready" and "you're offline" notices */
(() => {
  "use strict";
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage off */ } },
  };
  const UA = navigator.userAgent;
  const standalone = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: window-controls-overlay)").matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /android/i.test(UA);
  const mobile = ios || android;
  const browser = /edg\//i.test(UA) ? "edge" : /samsungbrowser/i.test(UA) ? "samsung" : /opr\//i.test(UA) ? "opera" : /firefox|fxios/i.test(UA) ? "firefox" : /crios|chrome/i.test(UA) ? "chrome" : /safari/i.test(UA) ? "safari" : "other";
  const secure = location.protocol === "https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const inApp = location.pathname.includes("/app/");
  if (standalone()) document.documentElement.classList.add("tl-standalone");

  const FONT = "Inter,system-ui,-apple-system,sans-serif";
  const css = `
  .pw-chip{position:fixed;z-index:120;right:18px;bottom:18px;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;border-radius:18px;background:#fff;color:#141416;border:1px solid #E6E5E0;box-shadow:0 18px 40px -18px rgba(20,20,22,.45);font:500 14px ${FONT};animation:pwIn .35s cubic-bezier(.22,1,.36,1) both;max-width:420px}
  .pw-chip img{width:40px;height:40px;border-radius:11px;flex:none}
  .pw-chip b{display:block;font-weight:700}.pw-chip small{display:block;color:#62646E;font-size:12.5px}
  .pw-chip button{height:36px;border-radius:99px;cursor:pointer;font:600 13.5px ${FONT};flex:none}
  .pw-chip .go{padding:0 16px;border:0;background:#141416;color:#fff}
  .pw-chip .x{width:36px;padding:0;border:1px solid #E6E5E0;background:#fff;color:#62646E}
  @media (max-width:760px){.pw-chip{left:12px;right:12px;bottom:${inApp ? 92 : 14}px;max-width:none}}
  .pw-bar{position:fixed;z-index:121;left:50%;top:14px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;max-width:calc(100% - 24px);padding:10px 10px 10px 16px;border-radius:14px;box-shadow:0 14px 30px -14px rgba(20,20,22,.45);font:500 14px ${FONT};animation:pwDrop .3s ease both}
  .pw-bar.off{background:#FFF4CC;color:#5C4400;border:1px solid #F0DB8A}.pw-bar.new{background:#141416;color:#fff}
  .pw-bar button{flex:none;height:32px;padding:0 14px;border-radius:99px;border:0;background:#E4572E;color:#ffffff;font:600 13px ${FONT};cursor:pointer}
  .pw-sheet{position:fixed;inset:0;z-index:130;display:grid;place-items:center;padding:12px;background:rgba(20,20,22,.45)}
  @media (max-width:640px){.pw-sheet{place-items:end center}}
  .pw-sheet>div{width:min(460px,100%);box-sizing:border-box;padding:22px;border-radius:22px;background:#fff;color:#141416;box-shadow:0 30px 60px -20px rgba(0,0,0,.5);font:15px/1.55 ${FONT};animation:pwIn .3s cubic-bezier(.22,1,.36,1) both}
  .pw-sheet .hd{display:flex;align-items:center;gap:12px;margin-bottom:12px}.pw-sheet .hd img{width:44px;height:44px;border-radius:12px}
  .pw-sheet h2{margin:0;font:700 19px ${FONT};letter-spacing:-.01em}.pw-sheet p{margin:0 0 12px;color:#55575F}
  .pw-sheet ol{margin:0 0 18px;padding-left:22px}.pw-sheet li{margin:7px 0}
  .pw-sheet kbd{display:inline-block;padding:1px 7px;border-radius:6px;background:#F1F0EB;border:1px solid #E2E1DB;font:600 13px ${FONT}}
  .pw-sheet button{height:42px;padding:0 20px;border-radius:99px;border:0;background:#141416;color:#fff;font:600 14px ${FONT};cursor:pointer}
  .pw-set{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.pw-set img{width:52px;height:52px;border-radius:14px}
  .pw-set .t{flex:1;min-width:200px}.pw-set .ok{display:inline-flex;align-items:center;gap:6px;color:#167A43;font-weight:600}
  [data-install][hidden]{display:none!important}
  @keyframes pwIn{from{opacity:0;transform:translateY(12px)}}
  @keyframes pwDrop{from{opacity:0;transform:translate(-50%,-12px)}}
  @media (prefers-reduced-motion:reduce){.pw-chip,.pw-bar,.pw-sheet>div{animation:none}}`;
  const addCss = () => { if (document.getElementById("pwCss")) return; const s = document.createElement("style"); s.id = "pwCss"; s.textContent = css; document.head.appendChild(s); };

  /* ---------- install ---------- */
  let deferred = null;
  const canShow = () => !standalone();
  const buttons = () => document.querySelectorAll("[data-install]");
  function refreshButtons() { buttons().forEach((b) => { b.hidden = !canShow(); }); }

  // the right steps for this phone / browser when there's no one-tap prompt
  function steps() {
    if (!secure) return { lead: "Installing needs the live site (https). Open Deckly at its web address and try again.", list: [] };
    if (ios) return browser === "safari" || browser === "chrome"
      ? { lead: "On iPhone and iPad it takes three taps:", list: ["Tap the <b>Share</b> button (the square with an arrow pointing up).", "Scroll down and tap <b>Add to Home Screen</b>.", "Tap <b>Add</b>. Deckly now opens from your home screen like any app."] }
      : { lead: "On iPhone, open this page in <b>Safari</b> first, then:", list: ["Tap <b>Share</b>.", "Tap <b>Add to Home Screen</b>.", "Tap <b>Add</b>."] };
    if (android) return browser === "firefox"
      ? { lead: "In Firefox for Android:", list: ["Tap the <b>⋮</b> menu.", "Tap <b>Install</b> (or <b>Add to Home screen</b>).", "Confirm. Deckly appears on your home screen."] }
      : browser === "samsung"
        ? { lead: "In Samsung Internet:", list: ["Tap the <b>≡</b> menu at the bottom.", "Tap <b>Add page to</b>, then <b>Home screen</b>.", "Tap <b>Add</b>."] }
        : { lead: "In Chrome on Android:", list: ["Tap the <b>⋮</b> menu at the top right.", "Tap <b>Install app</b> (or <b>Add to Home screen</b>).", "Tap <b>Install</b>. Deckly appears with your other apps."] };
    if (browser === "edge") return { lead: "In Microsoft Edge on your computer:", list: ["Click the <b>…</b> menu at the top right.", "Choose <b>Apps</b>, then <b>Install this site as an app</b>.", "Click <b>Install</b>. Deckly opens in its own window and gets a desktop and Start menu icon."] };
    if (browser === "chrome" || browser === "opera") return { lead: "In Chrome on your computer:", list: ["Click the <b>install icon</b> at the right end of the address bar (a small screen with a down arrow), or", "open the <b>⋮</b> menu, then <b>Cast, save and share</b>, then <b>Install page as app</b>.", "Click <b>Install</b>. Deckly opens in its own window with a desktop icon."] };
    if (browser === "safari") return { lead: "In Safari on a Mac (Sonoma or newer):", list: ["Open the <b>File</b> menu.", "Choose <b>Add to Dock</b>.", "Click <b>Add</b>. Deckly appears in your Dock like any app."] };
    return { lead: "This browser can't install apps. Open Deckly in <b>Chrome</b> or <b>Edge</b> (computer or Android), or <b>Safari</b> on iPhone, then tap Install app again.", list: [] };
  }
  function sheet() {
    addCss();
    const st = steps();
    const w = document.createElement("div"); w.className = "pw-sheet"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "pwH");
    w.innerHTML = `<div><div class="hd"><img src="/img/icons/icon-192.png" alt=""><h2 id="pwH">Install Deckly</h2></div><p>${st.lead}</p>${st.list.length ? `<ol>${st.list.map((l) => `<li>${l}</li>`).join("")}</ol>` : ""}<button type="button">Got it</button></div>`;
    const close = () => { w.remove(); document.removeEventListener("keydown", key); }; const key = (e) => { if (e.key === "Escape") close(); };
    w.querySelector("button").onclick = close; w.onclick = (e) => { if (e.target === w) close(); }; document.addEventListener("keydown", key);
    document.body.appendChild(w); w.querySelector("button").focus();
  }
  async function install() {
    if (deferred) {
      const d = deferred; deferred = null;
      d.prompt(); const r = await d.userChoice.catch(() => null);
      if (r && r.outcome === "dismissed") LS.set("tl_install_snooze", String(Date.now()));
      hideChip(); return;
    }
    sheet();
  }
  window.TLInstall = install;

  // floating banner: phones in the app, or anywhere the browser offers one-tap install
  let chip = null;
  const hideChip = () => { if (chip) { chip.remove(); chip = null; } };
  function showChip() {
    if (chip || standalone()) return;
    if (!(deferred || (inApp && mobile))) return;
    const snooze = +LS.get("tl_install_snooze") || 0; if (Date.now() - snooze < 5 * 864e5) return;
    addCss();
    chip = document.createElement("div"); chip.className = "pw-chip"; chip.setAttribute("role", "region"); chip.setAttribute("aria-label", "Install Deckly");
    chip.innerHTML = `<img src="/img/icons/icon-192.png" alt=""><span style="flex:1;min-width:0"><b>Install Deckly</b><small>Opens full screen, from your ${mobile ? "home screen" : "desktop"}.</small></span><button type="button" class="go">Install</button><button type="button" class="x" aria-label="Not now">✕</button>`;
    chip.querySelector(".go").onclick = install;
    chip.querySelector(".x").onclick = () => { LS.set("tl_install_snooze", String(Date.now())); hideChip(); };
    document.body.appendChild(chip);
  }

  // "Install app" in the app's top bar (next to the bell)
  function topButton() {
    if (!inApp || standalone() || document.getElementById("pwTop")) return true;
    const bell = document.getElementById("bz-bell"); if (!bell) return false;
    const host = bell.parentElement && bell.parentElement !== document.body ? bell.parentElement : bell;
    const b = document.createElement("button"); b.type = "button"; b.id = "pwTop"; b.className = "pw-top"; b.setAttribute("data-install", ""); b.title = "Install Deckly as an app";
    b.innerHTML = `<i class="fa-solid fa-download" aria-hidden="true"></i><span>Install app</span>`;
    b.addEventListener("click", (e) => { e.preventDefault(); install(); });
    host.before(b); return true;
  }

  // "Deckly app" section at the top of Settings
  function settingsPanel() {
    if (!/\/app\/settings\.html$/.test(location.pathname) || document.getElementById("pwSet")) return true;
    const form = document.getElementById("bf"); if (!form) return false;
    addCss();
    const p = document.createElement("section"); p.id = "pwSet"; p.className = "bz-panel bz-panel-pad";
    const installed = standalone();
    p.innerHTML = `<div class="pw-set"><img src="/img/icons/icon-192.png" alt=""><div class="t"><h2 class="font-display font-bold text-xl">Deckly app</h2><p class="text-sm text-muted">${installed ? "You're using the installed app." : "Install Deckly on this phone or computer. It opens full screen with its own icon, and pages you've opened still load without internet."}</p></div>${installed ? `<span class="pw-set ok"><i class="fa-solid fa-circle-check"></i>Installed</span>` : `<button type="button" class="bz-btn bz-btn-primary" data-install><i class="fa-solid fa-download"></i>Install app</button>`}</div>`;
    const btn = p.querySelector("[data-install]"); if (btn) btn.addEventListener("click", (e) => { e.preventDefault(); install(); });
    form.before(p); return true;
  }

  // keep trying for a few seconds while the app shell draws itself
  function mountAppButtons() {
    let n = 0; const t = setInterval(() => { const a = topButton(), b = settingsPanel(); if ((a && b) || ++n > 40) clearInterval(t); }, 250);
  }

  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; refreshButtons(); setTimeout(showChip, inApp ? 3000 : 1500); });
  addEventListener("appinstalled", () => { deferred = null; hideChip(); document.querySelectorAll("#pwTop").forEach((b) => b.remove()); refreshButtons(); if (window.BZ && BZ.toast) BZ.toast("Deckly is installed. Open it from your home screen or desktop."); });

  /* offline status is shown by js/offline.js */

  /* ---------- updates ---------- */
  function newVersion(reg) {
    addCss(); if (document.querySelector(".pw-bar.new")) return;
    const b = document.createElement("div"); b.className = "pw-bar new"; b.setAttribute("role", "status");
    b.innerHTML = `<span>A new version of Deckly is ready.</span><button type="button">Refresh</button>`;
    b.querySelector("button").onclick = () => { if (reg.waiting) reg.waiting.postMessage("skip-waiting"); else location.reload(); };
    document.body.appendChild(b);
  }
  function register() {
    if (!("serviceWorker" in navigator) || !secure) return;
    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloading) return; reloading = true; location.reload(); });
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) newVersion(reg);
      reg.addEventListener("updatefound", () => { const w = reg.installing; if (!w) return; w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) newVersion(reg); }); });
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    }).catch(() => { /* the site still works without it */ });
  }

  /* ---------- home-screen shortcuts ---------- */
  function shortcut() {
    const act = new URLSearchParams(location.search).get("do"); if (!act) return;
    const main = document.getElementById("bz-main"); let tries = 0;
    const t = setInterval(() => {
      tries++;
      if (window.Slat && Slat.entryForm && (!main || !main.hidden)) {
        clearInterval(t);
        if (act === "sale" || act === "expense") Slat.entryForm({ type: act, onSaved: () => window.BZ_RELOAD && window.BZ_RELOAD() });
        history.replaceState(null, "", location.pathname);
      } else if (tries > 60) clearInterval(t);
    }, 250);
  }

  const start = () => {
    refreshButtons();
    buttons().forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); install(); }));
    if (inApp) mountAppButtons();
    shortcut();
    if (inApp && mobile) setTimeout(showChip, 5000);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  addEventListener("load", register);
})();
