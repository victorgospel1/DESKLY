/* Deckly: brand name, outline icons, sidebar greeting + sections, date chip, upgrade card. */
(() => {
  "use strict";
  if (!/\/(app|admin)\//.test(location.pathname)) return;
  const NAME = "Deckly", ROOT = location.pathname.replace(/\/(app|admin)\/.*$/, "/");
  const P = {
    home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
    money: "M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2zM16 14h2",
    work: "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6",
    tasks: "M3 6l1.5 1.5L7 5M3 13l1.5 1.5L7 12M3 20l1.5 1.5L7 19M11 6h10M11 13h10M11 20h10",
    docs: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h6",
    files: "M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
    sheets: "M3 5h18v14H3zM3 10h18M3 15h18M9 5v14M15 5v14",
    team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3.5 2.7 3.5 5.5",
    ai: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
    games: "M6 8h12a4 4 0 0 1 4 4v3a3 3 0 0 1-5.4 1.8L15 15H9l-1.6 1.8A3 3 0 0 1 2 15v-3a4 4 0 0 1 4-4zM7 11v3M5.5 12.5h3M16 12h.01M18 13.5h.01",
    more: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"
  };
  const svg = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const PHOTO = "https://images.unsplash.com/photo-1573496527892-904f897eb744?auto=format&fit=crop&w=400&q=75";

  /* ---- sidebar card: "See what is new" ---- */
  const ART = '<svg class="art" viewBox="0 0 120 120" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"><circle cx="86" cy="76" r="22"/><circle cx="86" cy="76" r="40"/><circle cx="86" cy="76" r="58"/></svg>';
  function drawPromo(el) {
    // image card: the orange abstract pattern with the Deckly mark
    el.className = "d-pic";
    el.innerHTML = '<a class="d-pic-a" href="' + ROOT + 'app/help.html"><span class="dp-pat"><img class="dp-mark" src="' + ROOT + 'img/deckly-mark.svg" alt="" width="40" height="40"></span>' +
      '<span class="dp-b"><b>Grow your business faster</b><small>Tips, updates and new features</small><span class="dp-go">See what is new <i class="fa-solid fa-arrow-right"></i></span></span></a>';
  }
  function brand() {
    document.title = document.title.replace(/tallyo/gi, NAME);
    document.querySelectorAll(".fx-brand b").forEach((b) => { if (/tallyo/i.test(b.textContent)) b.textContent = NAME; });
    document.querySelectorAll(".fx-uname small").forEach((s) => { if (/@/.test(s.textContent)) s.textContent = "Business owner"; });
  }
  function date() {
    const top = document.querySelector(".tl-top"); if (!top) return;
    const find = top.querySelector("#tl-find"); if (find && !find.querySelector("kbd")) { find.insertAdjacentHTML("beforeend", "<kbd>Ctrl K</kbd>"); }
    if (top.querySelector(".d-date")) return;
    const d = new Date(), el = document.createElement("a"), L = (o) => d.toLocaleDateString("en-GB", o);
    el.className = "d-date"; el.href = ROOT + "app/tasks.html"; el.title = "Calendar";
    el.innerHTML = '<u><small>' + L({ month: "short" }).toUpperCase() + "</small><b>" + d.getDate() + "</b></u><span><b>" + L({ weekday: "long" }) + "</b><small>" + L({ day: "numeric", month: "long", year: "numeric" }) + '</small></span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
    top.insertBefore(el, top.lastElementChild);
  }
  function side() {
    const rail = document.querySelector(".tl-rail"); if (!rail) return;
    const groups = rail.querySelector(".fx-groups"); if (!groups) return;
    groups.querySelectorAll(".tl-r").forEach((b) => {
      if (b.dataset.dk) return; const lab = (b.querySelector("b") || {}).textContent || ""; const k = lab.trim().toLowerCase(), sp = b.querySelector("span");
      if (sp && P[k]) { sp.innerHTML = svg(P[k]); b.dataset.dk = "1"; }
    });
    if (rail.querySelector(".d-hey")) return;
    const hey = document.createElement("a"); hey.className = "d-hey"; hey.href = ROOT + "app/ai.html";
    hey.innerHTML = "<div><b>Hey, Need help?&#128075;</b><span>Just ask me anything!</span></div><i class=\"fa-solid fa-arrow-up-right-from-square\"></i>";
    const l1 = document.createElement("div"); l1.className = "d-lab"; l1.textContent = "HOME";
    rail.insertBefore(hey, rail.firstChild); rail.insertBefore(l1, groups);
    const items = groups.querySelectorAll(".tl-r");
    if (items[5]) { const l2 = document.createElement("div"); l2.className = "d-lab"; l2.innerHTML = '<span>TOOLS</span><a href="' + ROOT + 'app/tools.html" title="All tools">+</a>'; groups.insertBefore(l2, items[5]); }
    const promo = document.createElement("div"); promo.className = "d-pic"; rail.appendChild(promo); drawPromo(promo);
    
  }
  /* any white bordered box on a page becomes a clean borderless Deckly card */
  let tm = 0;
  function cards() {
    const root = document.querySelector(".tl-content"); if (!root || root.querySelector(".dk")) return;
    root.querySelectorAll("div,section,article,form,a,label").forEach((e) => {
      if (e.dataset.dc || e.id === "composer" || e.classList.contains("ai2-card") || e.closest("#composer")) return; const r = e.getBoundingClientRect(); if (r.width < 140 || r.height < 60) return;
      const c = getComputedStyle(e); if (c.backgroundColor !== "rgb(255, 255, 255)" || parseFloat(c.borderTopWidth) < 1 || parseFloat(c.borderTopLeftRadius) < 14) return;
      e.dataset.dc = "1"; e.style.setProperty("border-width", "0", "important"); e.style.setProperty("border-radius", "26px", "important"); e.style.setProperty("box-shadow", "none", "important");
    });
  }
  function watch() { const root = document.querySelector(".tl-content"); if (!root || root.dataset.dw) return; root.dataset.dw = "1"; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(cards, 250); }).observe(root, { childList: true, subtree: true }); cards(); }
  let n = 0;
  const t = setInterval(() => { brand(); date(); side(); watch(); if (++n > 80) clearInterval(t); }, 150);
})();

/* custom period dropdown replacing the native select on the dashboard */
(function () {
  function go() {
    const s = document.getElementById("slSel"); if (!s || s.dataset.dd) return; s.dataset.dd = 1;
    const w = document.createElement("div"); w.className = "dk-dd";
    const lab = () => s.options[s.selectedIndex].text;
    w.innerHTML = '<button type="button"><i class="ti ti-calendar" style="font-size:0"></i><span></span><svg width="12" height="8" viewBox="0 0 12 8"><path d="M1 1.5l5 5 5-5" fill="none" stroke="#111" stroke-width="1.8" stroke-linecap="round"/></svg></button><div class="lst"></div>';
    const b = w.querySelector("button span"), l = w.querySelector(".lst");
    const draw = () => { b.textContent = lab(); l.innerHTML = [...s.options].map(o => '<a data-v="' + o.value + '" class="' + (o.value === s.value ? "on" : "") + '">' + o.text + '</a>').join(""); };
    draw(); s.style.display = "none"; s.after(w);
    w.querySelector("button").onclick = (e) => { e.stopPropagation(); w.classList.toggle("open"); };
    l.onclick = (e) => { const a = e.target.closest("a"); if (!a) return; s.value = a.dataset.v; s.dispatchEvent(new Event("change")); draw(); w.classList.remove("open"); };
    document.addEventListener("click", () => w.classList.remove("open"));
  }
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true }); go();
})();

/* wrap bare label text in menu rows so trailing badges/switches sit on the right */
(function () {
  function wrap() {
    document.querySelectorAll(".bz-menu a, .bz-menu button").forEach((r) => {
      [...r.childNodes].forEach((n) => { if (n.nodeType === 3 && n.textContent.trim()) { const s = document.createElement("span"); s.className = "dk-lbl"; s.textContent = n.textContent; r.replaceChild(s, n); } });
    });
  }
  new MutationObserver(wrap).observe(document.documentElement, { childList: true, subtree: true }); wrap();
})();

/* tag record pages so the Ledger-style skin can target them */
(function () { try { const n = location.pathname.split("/").pop().replace(".html", ""); document.documentElement.setAttribute("data-pg", n); } catch (e) {} })();


/* load the intro (js/intro.js + css/intro.css) */
(function () { try { const R = location.pathname.replace(/\/(app|admin)\/.*$/, "/").replace(/[^/]*$/, ""); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = R + "css/intro.css?v=2"; document.head.appendChild(l); const s = document.createElement("script"); s.src = R + "js/intro.js?v=2"; document.body.appendChild(s); } catch (e) {} })();

/* page-to-page fade */
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a[href]"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const h = a.getAttribute("href"); if (!h || h[0] === "#" || /^(mailto|tel|javascript):/.test(h) || a.target === "_blank" || a.hasAttribute("download")) return;
  let u; try { u = new URL(a.href, location.href); } catch (er) { return; } if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
  e.preventDefault(); document.documentElement.classList.add("dk-leave"); setTimeout(() => { location.href = a.href; }, 200);
});
addEventListener("pageshow", () => document.documentElement.classList.remove("dk-leave"));

/* small-screen menu: the desktop sidebar itself (help card, HOME / TOOLS rows, picture card); tapping a row opens its pages */
(function () {
  const R = location.pathname.replace(/\/(app|admin)\/.*$/, "/").replace(/[^/]*$/, "");
  function build(late) {
    const box = document.getElementById("tl-side-mobile"); if (!box || box.dataset.mn) return;
    const rail = document.querySelector(".tl-rail"); const btns = rail ? [...rail.querySelectorAll(".fx-groups .tl-r")] : [];
    if (!late && !(rail && rail.querySelector(".d-hey") && btns.length)) return; box.dataset.mn = "1";
    const secs = []; [...box.children].forEach((c) => { if (c.classList.contains("tl-mh")) secs.push({ t: c.textContent.trim(), items: [] }); else if (c.matches("a.tl-item") && secs.length) secs[secs.length - 1].items.push(c); });
    const dark = document.documentElement.dataset.theme === "dark";
    const row = (sec, i, b) => {
      const ic = b ? (b.querySelector("span") || {}).innerHTML || "" : '<i class="fa-solid fa-circle"></i>';
      const on = sec.items.some((a) => a.classList.contains("on")) || (b && b.classList.contains("on"));
      return `<div class="sb-g${on ? " open" : ""}"><button type="button" class="sb-r${on ? " on" : ""}"><span>${ic}</span><b>${b ? ((b.querySelector("b") || {}).textContent || sec.t) : sec.t}</b></button><div class="sb-sub">${sec.items.map((a) => `<a href="${a.getAttribute("href")}" class="${a.classList.contains("on") ? "on" : ""}">${(a.querySelector("span") || a).textContent.trim()}</a>`).join("")}</div></div>`;
    };
    const rows = secs.map((sec, i) => { const b = btns.find((x) => (x.getAttribute("title") || "").toLowerCase() === sec.t.toLowerCase()) || btns[i]; return row(sec, i, b); });
    const k = Math.min(5, rows.length);
    box.innerHTML = `<div class="sb-top"><a class="d-hey" href="${R}app/ai.html"><div><b>Hey, Need help?&#128075;</b><span>Just ask me anything!</span></div><i class="fa-solid fa-arrow-up-right-from-square"></i></a><button type="button" class="mn-x" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="sb-lab">HOME</div>${rows.slice(0, k).join("")}
      ${rows.length > k ? `<div class="sb-lab"><span>TOOLS</span><a href="${R}app/tools.html" title="All tools">+</a></div>${rows.slice(k).join("")}` : ""}
      <div class="mn-pw"><div class="d-pic"><a class="d-pic-a" href="${R}app/help.html"><span class="dp-pat"><img class="dp-mark" src="${R}img/deckly-mark.svg" alt="" width="40" height="40"></span><span class="dp-b"><b>Grow your business faster</b><small>Tips, updates and new features</small><span class="dp-go">See what is new <i class="fa-solid fa-arrow-right"></i></span></span></a></div></div>
      <div class="mn-foot">
      <div class="mn-two"><a href="${R}app/help.html" class="mn-fl"><i class="fa-regular fa-circle-question"></i>Help</a><button type="button" class="mn-fl out" data-out><i class="fa-solid fa-arrow-right-from-bracket"></i>Log out</button></div></div>`;
    box.addEventListener("click", (e) => {
      if (e.target.closest(".mn-x")) { document.getElementById("bz-scrim").click(); return; }
      const r = e.target.closest(".sb-r"); if (r) { const g = r.parentElement, o = g.classList.contains("open"); box.querySelectorAll(".sb-g").forEach((x) => { x.classList.remove("open"); }); if (!o) g.classList.add("open"); return; }
      const m = e.target.closest("[data-mm]"); if (m) { const b = document.querySelector('.fx-mode [data-mode="' + m.dataset.mm + '"]'); if (b) b.click(); box.querySelectorAll("[data-mm]").forEach((x) => x.classList.toggle("on", x === m)); return; }
      if (e.target.closest("[data-out]")) { const o = document.getElementById("bz-logout"); if (o) o.click(); }
    });
  }
  let n = 0; const t = setInterval(() => { n++; build(n > 20); const b = document.getElementById("tl-side-mobile"); if ((b && b.dataset.mn) || n > 80) clearInterval(t); }, 150);
})();
