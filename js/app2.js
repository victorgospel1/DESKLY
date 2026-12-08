/* Deckly app polish: friendlier empty screens, and S / E shortcuts on every app page
   (S records a sale, E adds an expense). They are listed in the app's own "?" shortcuts window. */
(() => {
  "use strict";
  if (!document.querySelector('script[src*="core.js"]')) return;
  // empty screens: the floating orange icon
  const tidy = (root) => root.querySelectorAll(".text-center > .w-12.h-12.mx-auto.rounded-full:not(.a2-empty-ic)").forEach((el) => el.classList.add("a2-empty-ic"));
  const mo = new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) tidy(n); });
  const start = () => { const main = document.getElementById("bz-main"); if (!main) return; tidy(main); mo.observe(main, { childList: true, subtree: true }); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  // S / E. "G then S" still goes to Spreadsheets, so a key right after G is left alone.
  if (document.getElementById("fxDash")) return; // the dashboard has its own
  const typing = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  let lastG = 0;
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || typing(e.target) || document.querySelector(".bz-modal")) return;
    const k = e.key.toLowerCase();
    if (k === "g") { lastG = Date.now(); return; }
    if (Date.now() - lastG < 1200) return;
    if ((k === "s" || k === "e") && window.Slat && Slat.entryForm) { e.preventDefault(); Slat.entryForm({ type: k === "s" ? "sale" : "expense", onSaved: () => { if (typeof window.BZ_RELOAD === "function") window.BZ_RELOAD(); } }); }
  });
})();

/* Number bar (design B): one wide card split into boxes, each with a big amount (kobo in grey),
   a small badge and a sparkline. TLKpi.bar([{ label, value, money, chip, tone, spark, color, sub }]) returns the HTML. */
(() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const big = (n) => { n = Number(n) || 0; const neg = n < 0, a = Math.abs(n), w = Math.floor(a), k = Math.round((a - w) * 100);
    return `${neg ? "−" : ""}₦${w.toLocaleString("en-NG")}<span class="kb-dec">.${String(k).padStart(2, "0")}</span>`; };
  let uid = 0;
  const spark = (pts, col) => {
    if (!pts || pts.length < 2) return `<div class="kb-spark kb-flat"></div>`;
    const W = 120, H = 36, mx = Math.max(...pts), mn = Math.min(...pts), x = (i) => (i / (pts.length - 1)) * W, y = (v) => H - 3 - ((v - mn) / (mx - mn || 1)) * (H - 8);
    const d = pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" "), id = "kbg" + (++uid);
    return `<svg class="kb-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".2"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H}Z" fill="url(#${id})"/><path class="kb-ln" d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  };
  const bar = (items) => `<div class="kb" style="--n:${items.length}">${items.map((it) => `<div class="kb-cell"><div class="kb-top"><span class="kb-lb">${esc(it.label)}</span>${it.chip ? `<span class="kb-chip ${it.tone || (/needs attention|overdue|late|low|out of stock/i.test(it.chip) ? "r" : "")}">${esc(it.chip)}</span>` : ""}</div>
    <div class="kb-val">${it.money === false ? esc(it.value) : big(it.value)}</div>${it.spark !== undefined ? spark(it.spark, it.color || "#E4572E") : `<div class="kb-sub">${esc(it.sub || "")}</div>`}</div>`).join("")}</div>`;
  const pct = (cur, prev) => (!prev ? (cur ? "New" : "") : `${cur >= prev ? "+" : "−"}${Math.abs(((cur - prev) / Math.abs(prev)) * 100).toFixed(0)}%`);
  window.TLKpi = { bar, big, pct };
})();

/* ===== Navigation v2: the slide-out menu gets a header, quick actions, search, folding groups and a footer ===== */
(() => {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let tries = 0;
  const t = setInterval(() => {
    const side = document.getElementById("bz-side"), mob = document.getElementById("tl-side-mobile");
    if (side && mob && mob.children.length && window.BZ && BZ.me) { clearInterval(t); build(side, mob); } else if (++tries > 200) clearInterval(t);
  }, 100);
  function build(side, mob) {
    return; /* the phone drawer is built in deckly.js (same look as the desktop sidebar) */
    if (side.dataset.nv) return; side.dataset.nv = "1";
    const me = BZ.me || {}, biz = (me.businessName || me.name || "Your business").trim();
    const col = /^#E4572E$/i.test(me.bannerColor || "") || !me.bannerColor ? "#E4572E" : me.bannerColor;
    const scrim = document.getElementById("bz-scrim");
    const close = () => { if (scrim && !scrim.classList.contains("hidden")) scrim.click(); };
    // header
    const head = document.createElement("div"); head.className = "nv-head";
    head.innerHTML = `<span class="nv-av" style="background:${esc(col)}">${esc((biz[0] || "T").toUpperCase())}</span><span class="nv-who"><b>${esc(biz)}</b><small>${me.plan === "pro" ? "Pro plan" : "Free plan"}${me.email ? " · " + esc(me.email) : ""}</small></span><button type="button" class="nv-x" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button>`;
    // quick actions
    const quick = document.createElement("div"); quick.className = "nv-quick";
    quick.innerHTML = `<button type="button" data-nv="sale" class="p"><i class="fa-solid fa-plus"></i><span>Sale</span></button><button type="button" data-nv="expense"><i class="fa-solid fa-minus"></i><span>Expense</span></button><a href="m.html?k=invoices&new=1"><i class="fa-solid fa-file-invoice"></i><span>Invoice</span></a>`;
    const find = document.createElement("button"); find.type = "button"; find.className = "nv-find";
    find.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i><span>Search pages, clients, docs</span><kbd>Ctrl K</kbd>`;
    // folding groups
    const KEY = "tl_nv_closed"; let closed = {}; try { closed = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
    const kids = [...mob.children]; mob.innerHTML = ""; let g = null, n = 0;
    kids.forEach((el) => {
      if (el.classList.contains("tl-mh")) {
        const title = el.textContent.trim(); n++;
        g = document.createElement("div"); g.className = "nv-g"; g.dataset.t = title;
        g.innerHTML = `<button type="button" class="nv-gh" aria-expanded="true"><span>${esc(title)}</span><i class="fa-solid fa-chevron-down"></i></button><div class="nv-gi"></div>`;
        mob.appendChild(g);
      } else if (g) g.querySelector(".nv-gi").appendChild(el); else mob.appendChild(el);
    });
    mob.querySelectorAll(".nv-g").forEach((grp, i) => {
      const hasOn = !!grp.querySelector(".tl-item.on"), t = grp.dataset.t;
      const shut = hasOn ? false : (t in closed ? closed[t] : i > 2);
      grp.classList.toggle("shut", shut); grp.querySelector(".nv-gh").setAttribute("aria-expanded", String(!shut));
      grp.querySelector(".nv-gh").onclick = () => { const s = !grp.classList.contains("shut"); grp.classList.toggle("shut", s); grp.querySelector(".nv-gh").setAttribute("aria-expanded", String(!s)); closed[t] = s; try { localStorage.setItem(KEY, JSON.stringify(closed)); } catch {} };
    });
    // footer
    const dark = () => document.documentElement.dataset.theme === "dark";
    const foot = document.createElement("div"); foot.className = "nv-foot";
    foot.innerHTML = `<a href="settings.html"><i class="fa-solid fa-gear"></i><span>Settings</span></a><a href="help.html"><i class="fa-regular fa-circle-question"></i><span>Help</span></a><button type="button" data-nv="theme"><i class="fa-solid ${dark() ? "fa-sun" : "fa-moon"}"></i><span>${dark() ? "Light" : "Dark"}</span></button><button type="button" data-nv="out" class="out"><i class="fa-solid fa-arrow-right-from-bracket"></i><span>Log out</span></button>`;
    side.prepend(find); side.prepend(quick); side.prepend(head); side.appendChild(foot);
    head.querySelector(".nv-x").onclick = close;
    find.onclick = () => { close(); const f = document.getElementById("tl-find"); if (f) f.click(); };
    side.addEventListener("click", (e) => {
      const b = e.target.closest("[data-nv]"); if (!b) { if (e.target.closest(".tl-item")) close(); return; }
      const k = b.dataset.nv;
      if (k === "sale" || k === "expense") { close(); const q = document.querySelector(`#bz-qa-pop [data-qa="${k}"]`); if (q) q.click(); }
      else if (k === "theme") { const want = dark() ? "light" : "dark"; const m = document.querySelector(`.fx-mode [data-mode="${want}"]`); if (m) m.click(); else { document.documentElement.dataset.theme = want; try { localStorage.setItem("tl_theme", want); } catch {} }
        b.innerHTML = `<i class="fa-solid ${dark() ? "fa-sun" : "fa-moon"}"></i><span>${dark() ? "Light" : "Dark"}</span>`; }
      else if (k === "out") { const o = document.getElementById("bz-logout"); if (o) o.click(); }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }
})();

/* ===== Bottom navigation v2: Home · Money · + · Work · Menu ===== */
(() => {
  let n = 0; const t = setInterval(() => { const tabs = document.querySelector(".tl-tabs"); if (tabs && tabs.children.length) { clearInterval(t); build(tabs); } else if (++n > 200) clearInterval(t); }, 100);
  function build(tabs) {
    if (tabs.dataset.v2) return; tabs.dataset.v2 = "1";
    const links = [...tabs.querySelectorAll("a")], find = (w) => links.find((a) => a.textContent.trim().toLowerCase() === w);
    const home = find("home"), money = find("money"), work = find("work") || find("tasks");
    const add = document.createElement("button"); add.type = "button"; add.className = "nb-add"; add.setAttribute("aria-label", "Create: sale, expense and more"); add.innerHTML = '<i class="fa-solid fa-plus"></i>';
    const menu = document.createElement("button"); menu.type = "button"; menu.className = "nb"; menu.setAttribute("aria-label", "Open menu"); menu.innerHTML = '<i class="fa-solid fa-bars-staggered"></i><span>Menu</span>';
    tabs.innerHTML = ""; [home, money, add, work, menu].forEach((x) => x && tabs.appendChild(x));
    add.onclick = (e) => { e.stopPropagation(); const q = document.getElementById("bz-qa"); if (q) q.click(); };
    menu.onclick = () => { const b = document.getElementById("bz-burger"); if (b) b.click(); };
  }
})();
