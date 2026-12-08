/* Deckly dashboard board: drag a card to move it, drag its corner to resize it, expand it to full screen. */
(() => {
  "use strict";
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* storage off */ } },
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SPRING = "cubic-bezier(.22,1,.36,1)";

  /* ---------------- board ---------------- */
  const KEY = "tl_board_v10", GAP = 20, ROW = 6;
  // id, how to find it, default width out of 12
  const DEF = [["sdbal", "#sdBal", 6], ["sdinc", "#sdInc", 3], ["sdexp", "#sdExp", 3], ["sdnet", "#sdNet", 3], ["sdrep", "#sdRep", 3], ["sdearn", "#sdEarn", 6], ["sdgoals", "#sdGoals", 6], ["sdpics", "#sdPics", 12],
    ["quad", ".fx-quadwrap", 12], ["pl", ".fx-chart", 7], ["cash", '[data-w="chart"]', 5], ["act", ".fx-act", 12],
    ["kept", ".fx-bal", 4], ["chase", "#chase", 4], ["limit", ".fx-limit", 4], ["account", ".fx-cards", 4], ["foryou", '[data-w="foryou"]', 12],
    ["ai", '[data-w="assistant"]', 4], ["tasks", '[data-w="tasks"]', 4], ["agenda", '[data-w="agenda"]', 4], ["goals", '[data-w="goals"]', 4],
    ["work", "#tbWork", 12], ["insights", '[data-w="insights"]', 8], ["owed", '[data-w="owed"]', 4], ["docs", '[data-w="docs"]', 6], ["receipts", '[data-w="receipts"]', 6]];
  const NAMES = { sdbal: "Total balance", sdinc: "Income", sdexp: "Total expenses", sdnet: "Net profit", sdrep: "Monthly report", sdearn: "Earning overview", sdgoals: "My goals", sdpics: "Quick actions", chase: "Who to chase", kept: "Money you kept", quad: "Money at a glance", pl: "Revenue analytics", limit: "Spending limit", act: "Recent activities", account: "My account",
    foryou: "For you", cash: "Cash flow", ai: "Tally AI", tasks: "My tasks", agenda: "Coming up", goals: "Goals", work: "Your work", insights: "Insights", owed: "Who owes you", docs: "Recent docs", receipts: "Latest receipts" };
  const ICON = {
    grip: `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><circle cx="5" cy="3.5" r="1.6"/><circle cx="11" cy="3.5" r="1.6"/><circle cx="5" cy="8" r="1.6"/><circle cx="11" cy="8" r="1.6"/><circle cx="5" cy="12.5" r="1.6"/><circle cx="11" cy="12.5" r="1.6"/></svg>`,
    max: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2h4v4M6 14H2v-4M14 2 9.5 6.5M2 14l4.5-4.5"/></svg>`,
    min: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 7H9V3M3 9h4v4M9 7l5-5M7 9l-5 5"/></svg>`,
  };
  let board, items = [], cols = 12, saved = store.get(KEY) || { order: [], size: {} };
  const save = () => { const ord = [...board.children].filter((c) => c.classList.contains("tb-item")).map((c) => c.dataset.tb); saved.order = ord; store.set(KEY, saved); };
  const def = (id) => DEF.find((d) => d[0] === id);
  const w12 = (it) => (saved.size[it.dataset.tb] && saved.size[it.dataset.tb].w) || +it.dataset.tbw;
  const spanFor = (w) => (cols === 12 ? w : cols === 6 ? (w >= 7 ? 6 : 3) : 1);
  const minW = () => (cols === 12 ? 3 : cols === 6 ? 3 : 1);
  const colW = () => (board.clientWidth - (cols - 1) * GAP) / cols;

  function measure(it) {
    if (it.classList.contains("tb-full")) return;
    const s = saved.size[it.dataset.tb] || {};
    const card = it.querySelector(".tb-body > *");
    const hidden = !card || card.hidden || card.classList.contains("hidden") || getComputedStyle(card).display === "none";
    it.classList.toggle("tb-empty", hidden);
    if (hidden) return;
    // a card can be made taller than its contents, never shorter: no scrollbars inside cards
    it.classList.remove("tb-fixed"); it.style.height = "";
    const natural = card.offsetHeight;
    const want = s.h && cols > 1 ? Math.max(s.h, natural) : 0;
    it.classList.toggle("tb-fixed", !!want && want > natural + 2);
    it.style.height = want ? want + "px" : "";
    const h = want || natural;
    it.style.gridColumn = "span " + spanFor(w12(it));
    it.style.gridRow = "span " + Math.max(1, Math.ceil((h + GAP) / ROW));
  }
  const layoutAll = () => { const bw = board.clientWidth; cols = bw >= 980 ? 12 : bw >= 600 ? 6 : 1; board.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`; items.forEach(measure); };

  // FLIP: animate every card (except skip) from where it was to where it now is
  function flip(mutate, skip) {
    const others = items.filter((i) => i !== skip && i.isConnected && !i.classList.contains("tb-empty"));
    const first = new Map(others.map((i) => [i, i.getBoundingClientRect()]));
    mutate();
    for (const i of others) {
      i.getAnimations().filter((a) => a.id === "tbflip").forEach((a) => a.cancel());
      const a = first.get(i), b = i.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if ((Math.abs(dx) > .5 || Math.abs(dy) > .5) && !RM) { const an = i.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 420, easing: SPRING }); an.id = "tbflip"; }
    }
  }

  function scroller() { let e = board.parentElement; while (e && e !== document.body) { const o = getComputedStyle(e).overflowY; if ((o === "auto" || o === "scroll") && e.scrollHeight > e.clientHeight) return e; e = e.parentElement; } return document.scrollingElement; }

  /* drag to move */
  function startDrag(e, it) {
    if (e.button !== undefined && e.button !== 0) return;
    if (it.classList.contains("tb-full")) return;
    e.preventDefault();
    const grip = e.currentTarget; grip.setPointerCapture(e.pointerId);
    const br = board.getBoundingClientRect();
    const ox = e.clientX - (br.left + it.offsetLeft), oy = e.clientY - (br.top + it.offsetTop);
    let px = e.clientX, py = e.clientY, vx = 0, lastSwap = 0, raf = 0, alive = true, tilt = 0, lastTgt = null;
    const sc = scroller();
    const ghost = document.createElement("div"); ghost.className = "tb-ghost"; board.appendChild(ghost);
    const placeGhost = () => { Object.assign(ghost.style, { left: it.offsetLeft + "px", top: it.offsetTop + "px", width: it.offsetWidth + "px", height: it.offsetHeight + "px" }); };
    placeGhost();
    it.classList.add("tb-drag"); document.body.classList.add("tb-dragging");
    const tick = () => {
      if (!alive) return;
      // auto-scroll near the edges
      const sr = sc === document.scrollingElement ? { top: 0, bottom: innerHeight } : sc.getBoundingClientRect();
      const edge = 90; let ds = 0;
      if (py < sr.top + edge) ds = -Math.ceil((sr.top + edge - py) / 6); else if (py > sr.bottom - edge) ds = Math.ceil((py - (sr.bottom - edge)) / 6);
      if (ds) sc.scrollTop += ds;
      const b = board.getBoundingClientRect();
      tilt += (Math.max(-1.5, Math.min(1.5, vx * .2)) - tilt) * .2;
      it.style.transform = `translate(${px - ox - (b.left + it.offsetLeft)}px, ${py - oy - (b.top + it.offsetTop)}px) rotate(${tilt}deg) scale(1.01)`;
      // which card is under the pointer?
      const x = px - b.left, y = py - b.top, now = performance.now();
      if (now - lastSwap > 140) {
        const over = (o) => x >= o.offsetLeft && x <= o.offsetLeft + o.offsetWidth && y >= o.offsetTop && y <= o.offsetTop + o.offsetHeight;
        // after a swap, cards of different sizes can slide back under the pointer: wait until it leaves that card
        if (lastTgt && !over(lastTgt)) lastTgt = null;
        const tgt = items.find((o) => o !== it && o !== lastTgt && o.isConnected && !o.classList.contains("tb-empty") && over(o));
        if (tgt) {
          const kids = [...board.children], a = kids.indexOf(it), z = kids.indexOf(tgt);
          // only swap once the pointer is past the middle of the target, so cards don't flicker
          const pastMid = a < z ? (cols === 1 ? y > tgt.offsetTop + tgt.offsetHeight * .5 : true) : (cols === 1 ? y < tgt.offsetTop + tgt.offsetHeight * .5 : true);
          if (pastMid) { flip(() => { if (a < z) tgt.after(it); else tgt.before(it); }, it); placeGhost(); lastSwap = now; lastTgt = tgt; }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    const move = (ev) => { vx = ev.clientX - px; px = ev.clientX; py = ev.clientY; };
    const end = () => {
      alive = false; cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
      // the release can land on a button under the card: swallow that one click
      const eat = (c) => { c.stopPropagation(); c.preventDefault(); }; addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => removeEventListener("click", eat, { capture: true }), 0);
      const from = it.style.transform; it.style.transform = ""; it.classList.remove("tb-drag"); document.body.classList.remove("tb-dragging"); ghost.remove();
      if (!RM && from) it.animate([{ transform: from }, { transform: "none" }], { duration: 460, easing: SPRING });
      save();
    };
    // listen on the window: moving the card in the page drops the grip's pointer capture
    addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
    raf = requestAnimationFrame(tick);
  }

  /* drag the corner to resize */
  function startResize(e, it) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault(); const h0 = e.currentTarget; h0.setPointerCapture(e.pointerId);
    const id = it.dataset.tb, sx = e.clientX, sy = e.clientY, w0 = it.offsetWidth, ht0 = it.offsetHeight;
    const badge = document.createElement("span"); badge.className = "tb-badge"; it.appendChild(badge);
    it.classList.add("tb-resizing"); document.body.classList.add("tb-dragging");
    let lastKey = "";
    const move = (ev) => {
      const cw = colW(), span = Math.max(minW(), Math.min(cols, Math.round((w0 + ev.clientX - sx + GAP) / (cw + GAP))));
      const h = Math.max(140, Math.min(1600, Math.round(ht0 + ev.clientY - sy)));
      const w = cols === 12 ? span : cols === 6 ? span * 2 : w12(it);
      const key = w + ":" + Math.round(h / ROW);
      badge.textContent = cols === 1 ? `${h}px tall` : `${Math.round((span / cols) * 100)}% wide · ${h}px tall`;
      if (key === lastKey) return; lastKey = key;
      saved.size[id] = { w, h: cols > 1 ? h : undefined };
      flip(() => measure(it), it);
    };
    const end = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); badge.remove(); it.classList.remove("tb-resizing"); document.body.classList.remove("tb-dragging"); save(); };
    addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
  }
  const resetSize = (it) => { delete saved.size[it.dataset.tb]; flip(() => measure(it)); save(); };

  /* expand to (almost) full screen */
  let scrim = null;
  function toggleFull(it) {
    const btn = it.querySelector(".tb-max");
    if (it.classList.contains("tb-full")) {
      const a = it.getBoundingClientRect(), ph = board.querySelector(".tb-ph");
      it.classList.remove("tb-full"); if (ph) ph.remove(); measure(it);
      const b = it.getBoundingClientRect();
      if (!RM) it.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: 420, easing: SPRING });
      if (scrim) { const s = scrim; s.classList.remove("on"); setTimeout(() => s.remove(), 300); scrim = null; }
      btn.innerHTML = ICON.max; btn.setAttribute("aria-label", "Expand " + NAMES[it.dataset.tb]); btn.title = "Expand";
      document.removeEventListener("keydown", escClose); btn.focus();
      return;
    }
    const open = board.querySelector(".tb-full"); if (open) toggleFull(open);
    settleAncestors();
    const a = it.getBoundingClientRect();
    const ph = document.createElement("div"); ph.className = "tb-ph"; ph.style.gridColumn = it.style.gridColumn; ph.style.gridRow = it.style.gridRow; it.before(ph);
    scrim = document.createElement("div"); scrim.className = "tb-scrim"; it.before(scrim); requestAnimationFrame(() => scrim && scrim.classList.add("on"));
    scrim.onclick = () => toggleFull(it);
    it.classList.add("tb-full"); it.classList.remove("tb-fixed"); it.style.height = "";
    const b = it.getBoundingClientRect();
    if (!RM) it.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: 480, easing: SPRING });
    btn.innerHTML = ICON.min; btn.setAttribute("aria-label", "Shrink " + NAMES[it.dataset.tb]); btn.title = "Shrink back";
    document.addEventListener("keydown", escClose); btn.focus();
    setTimeout(() => dispatchEvent(new Event("resize")), 500);
  }
  // a finished entrance animation still pins position:fixed to its element in Chrome; bake the end state in
  function settleAncestors() {
    for (let p = board.parentElement; p && p !== document.documentElement; p = p.parentElement)
      for (const an of p.getAnimations()) { if (an.playState === "finished" || an.playState === "running") { try { an.finish(); an.commitStyles(); } catch { /* not committable */ } an.cancel(); } }
  }
  function escClose(e) { if (e.key === "Escape") { const f = document.querySelector(".tb-item.tb-full"); if (f) toggleFull(f); } }

  function keyMove(e, it) {
    const kids = [...board.children].filter((c) => c.classList.contains("tb-item") && !c.classList.contains("tb-empty")), i = kids.indexOf(it);
    let j = -1; if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = i - 1; else if (e.key === "ArrowRight" || e.key === "ArrowDown") j = i + 1; else return;
    e.preventDefault(); if (j < 0 || j >= kids.length) return;
    flip(() => { if (j < i) kids[j].before(it); else kids[j].after(it); });
    save(); it.querySelector(".tb-grip").focus();
  }

  function wrap(card, id, w) {
    const it = document.createElement("div"); it.className = "tb-item"; it.dataset.tb = id; it.dataset.tbw = w;
    const name = NAMES[id] || "card";
    it.innerHTML = `<div class="tb-tools"><button type="button" class="tb-grip" aria-label="Move ${esc(name)}. Drag, or use the arrow keys" title="Drag to move">${ICON.grip}</button><button type="button" class="tb-max" aria-label="Expand ${esc(name)}" title="Expand">${ICON.max}</button></div><div class="tb-body"></div><button type="button" class="tb-size" aria-label="Resize ${esc(name)}. Double-click to reset" title="Drag to resize · double-click to reset"></button>`;
    card.before(it); it.querySelector(".tb-body").appendChild(card);
    const grip = it.querySelector(".tb-grip");
    grip.addEventListener("pointerdown", (e) => startDrag(e, it));
    grip.addEventListener("keydown", (e) => keyMove(e, it));
    it.querySelector(".tb-max").addEventListener("click", () => toggleFull(it));
    const sz = it.querySelector(".tb-size");
    sz.addEventListener("pointerdown", (e) => startResize(e, it));
    sz.addEventListener("dblclick", () => resetSize(it));
    sz.addEventListener("keydown", (e) => { const s = saved.size[id] || { w: w12(it) }; let ch = false;
      if (e.key === "ArrowRight") { s.w = Math.min(12, (s.w || w12(it)) + (cols === 6 ? 6 : 1)); ch = true; } else if (e.key === "ArrowLeft") { s.w = Math.max(3, (s.w || w12(it)) - (cols === 6 ? 6 : 1)); ch = true; }
      else if (e.key === "ArrowDown") { s.h = (s.h || it.offsetHeight) + 40; ch = true; } else if (e.key === "ArrowUp") { s.h = Math.max(140, (s.h || it.offsetHeight) - 40); ch = true; }
      if (ch) { e.preventDefault(); saved.size[id] = s; flip(() => measure(it)); save(); } });
    return it;
  }

  function hint(host) {
    if (store.get("tl_board_tip")) return;
    const h = document.createElement("div"); h.className = "tb-hint"; h.setAttribute("role", "note");
    h.innerHTML = `<i class="fa-solid fa-up-down-left-right" aria-hidden="true"></i>
      <span><b>Arrange your dashboard.</b> Drag the dots on a card to move it. Drag its bottom-right corner to resize it.</span><button type="button">Got it</button>`;
    h.querySelector("button").onclick = () => { store.set("tl_board_tip", 1); h.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.9)" }], { duration: 220 }).onfinish = () => h.remove(); };
    host.before(h);
  }

  function addReset() {
    const c = document.getElementById("customize2"); if (!c || document.getElementById("tbReset")) return;
    const b = document.createElement("button"); b.id = "tbReset"; b.className = c.className + " tb-reset"; b.title = "Put cards back in their places"; b.setAttribute("aria-label", "Reset card layout");
    b.innerHTML = '<i class="fa-solid fa-rotate-left"></i>'; c.before(b);
    if (c.parentElement) { c.parentElement.style.display = c.parentElement.style.display || ""; }
    b.onclick = () => { saved = { order: [], size: {} }; store.del(KEY);
      flip(() => { const byId = Object.fromEntries(items.map((i) => [i.dataset.tb, i])); DEF.forEach(([id]) => byId[id] && board.appendChild(byId[id])); items.forEach(measure); });
      window.BZ && BZ.toast && BZ.toast("Cards are back in their places"); };
  }

  function initBoard() {
    const dash = document.getElementById("fxDash"), main = document.getElementById("bz-main");
    if (!dash || !main || document.getElementById("tlBoard")) return;
    const work = document.getElementById("widgets"); if (work && work.closest("section")) { const s = work.closest("section"); s.id = "tbWork"; s.classList.add("tb-panel"); }
    const fy = main.querySelector('[data-w="foryou"]'); if (fy) fy.classList.add("tb-panel");
    board = document.createElement("div"); board.id = "tlBoard"; board.className = "tb";
    const gs = document.getElementById("gs"), d3 = document.getElementById("sdHead") || document.getElementById("d3"); (d3 || gs || dash.firstElementChild).after(board);
    const found = DEF.map(([id, sel, w]) => { const el = main.querySelector(sel); return el ? wrap(el, id, w) : null; }).filter(Boolean);
    items = found;
    // saved order first, anything new keeps its default spot
    const order = (saved.order || []).filter((id) => def(id));
    const byId = Object.fromEntries(items.map((i) => [i.dataset.tb, i]));
    const seq = [...order.filter((id) => byId[id])];
    DEF.forEach(([id], n) => { if (byId[id] && !seq.includes(id)) { const prev = DEF.slice(0, n).map((d) => d[0]).reverse().find((p) => seq.includes(p)); seq.splice(prev ? seq.indexOf(prev) + 1 : 0, 0, id); } });
    seq.forEach((id, n) => { byId[id].style.setProperty("--tb-i", n); board.appendChild(byId[id]); });
    // tidy the now-empty old rows
    main.querySelectorAll(".fx-row1, .fx-row2, .fx-col, .tl-row").forEach((r) => { if (!r.closest("#tlBoard") && !r.querySelector("*:not(:empty)") && r.children.length === 0) r.remove(); });
    main.querySelectorAll(".fx-row2 .fx-col, .fx-row1, .fx-row2, .tl-row").forEach((r) => { if (!r.closest("#tlBoard") && r.children.length === 0) r.remove(); });
    if (matchMedia("(hover: none)").matches) board.classList.add("tb-touch");
    layoutAll();
    const ro = new ResizeObserver((ents) => { for (const en of ents) { const it = en.target.closest(".tb-item"); if (it && !it.classList.contains("tb-drag")) measure(it); } });
    items.forEach((i) => { const c = i.querySelector(".tb-body > *"); if (c) ro.observe(c); });
    new ResizeObserver(() => layoutAll()).observe(board);
    // hidden/shown widgets (customise sheet) change sizes
    let mq = 0; new MutationObserver(() => { if (!mq) mq = requestAnimationFrame(() => { mq = 0; items.forEach(measure); }); }).observe(main, { attributes: true, subtree: true, attributeFilter: ["class", "hidden"] });
    hint(board); addReset();
  }

  function whenShown() {
    const main = document.getElementById("bz-main");
    if (!main) return;
    const go = () => { if (!main.hidden) { setTimeout(initBoard, 60); return true; } return false; };
    if (go()) return;
    const mo = new MutationObserver(() => { if (go()) mo.disconnect(); }); mo.observe(main, { attributes: true, attributeFilter: ["hidden"] });
  }

  const start = () => { if (document.getElementById("fxDash")) whenShown(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
