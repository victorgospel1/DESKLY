GK.register("solitaire", {
  scoreLabel: "Moves",
  howto: `<p>Build the four piles at the top from Ace to King, one suit each.</p><ul><li>In the seven columns, stack cards downwards in alternating colours (red on black).</li><li>Only a King can go into an empty column.</li><li><b>Tap</b> a card to send it to the best place, or <b>drag</b> it where you want.</li><li>Tap the deck to draw. When it runs out, tap again to turn the pile over.</li></ul><p>When every card is face up, press <b>Finish</b> to auto-complete.</p>`,
  async init(ctx) {
    await ctx.need("cards");
    const draw3 = await ctx.menu({ title: "Solitaire", text: "Klondike. How many cards per draw?", cols: true, options: [{ label: "Draw 1", sub: "Relaxed", value: false, main: true }, { label: "Draw 3", sub: "Classic", value: true }] });
    const K = TG_CARDS;
    ctx.css(K.css + `.sl{position:relative;width:100%;max-width:760px;margin:0 auto;touch-action:none}.sl .slot{position:absolute;border-radius:9%/6.5%;border:2px dashed #D3D6DF;display:grid;place-items:center;color:#C5C8D2;font-size:calc(var(--cw)*.36)}
      .sl .cd{cursor:pointer;transition:transform .12s}.sl .cd.drag{transition:none;z-index:1000!important;box-shadow:0 14px 30px rgba(21,23,31,.3)}.sl .cd.hint{box-shadow:0 0 0 3px #DDFF4A}
      .sl-bar{display:flex;justify-content:center;gap:.5rem;margin-bottom:.8rem;flex-wrap:wrap}`);
    let st, hist = [], moves = 0, over = false; const clock = ctx.clock();
    function deal() { const d = ctx.shuffle(K.deck()); const tab = []; for (let i = 0; i < 7; i++) { tab.push(d.splice(0, i + 1)); tab[i][i].up = true; } st = { stock: d, waste: [], found: [[], [], [], []], tab }; }
    const snap = () => JSON.stringify(st);
    const save = () => { hist.push(snap()); if (hist.length > 200) hist.shift(); };
    const top = (a) => a[a.length - 1];
    const canFound = (c, f) => (f.length ? top(f).s === c.s && c.r === top(f).r + 1 : c.r === 1);
    const canTab = (c, col) => (col.length ? top(col).up && K.red(top(col)) !== K.red(c) && c.r === top(col).r - 1 : c.r === 13);
    function flipTops() { st.tab.forEach((col) => { if (col.length && !top(col).up) { top(col).up = true; } }); }
    // source: {from:"waste"|"tab"|"found", i, k(index in column)}
    function cardsAt(src) { if (src.from === "waste") return [top(st.waste)]; if (src.from === "found") return [top(st.found[src.i])]; return st.tab[src.i].slice(src.k); }
    function take(src) { if (src.from === "waste") st.waste.pop(); else if (src.from === "found") st.found[src.i].pop(); else st.tab[src.i].splice(src.k); }
    function tryMove(src, dst) { const cs = cardsAt(src); if (!cs[0]) return false;
      if (dst.to === "found") { if (cs.length !== 1 || !canFound(cs[0], st.found[dst.i])) return false; save(); take(src); st.found[dst.i].push(cs[0]); }
      else { if (src.from === "tab" && src.i === dst.i) return false; if (!canTab(cs[0], st.tab[dst.i])) return false; save(); take(src); st.tab[dst.i].push(...cs); }
      moves++; flipTops(); clock.start(); ctx.beep(dst.to === "found" ? 760 : 520, 0.04); return true; }
    function autoMove(src) { const cs = cardsAt(src); if (!cs[0]) return false;
      if (cs.length === 1) for (let i = 0; i < 4; i++) if (tryMove(src, { to: "found", i })) return true;
      const order = [...Array(7).keys()].sort((a, b) => (st.tab[b].length ? 1 : 0) - (st.tab[a].length ? 1 : 0));
      for (const i of order) if (tryMove(src, { to: "tab", i })) return true; return false; }
    function drawStock() { save(); if (!st.stock.length) { if (!st.waste.length) { hist.pop(); return; } st.stock = st.waste.reverse().map((c) => ({ ...c, up: false })); st.waste = []; }
      else { const n = draw3 ? Math.min(3, st.stock.length) : 1; for (let k = 0; k < n; k++) { const c = st.stock.pop(); c.up = true; st.waste.push(c); } } moves++; clock.start(); ctx.beep(400, 0.03); }
    const $ = ctx.html(`<div class="sl-bar"><button class="tg-btn" id="un"><i class="fa-solid fa-rotate-left"></i>Undo</button><button class="tg-btn" id="hn"><i class="fa-solid fa-lightbulb"></i>Hint</button><button class="tg-btn pri hidden" id="fin"><i class="fa-solid fa-wand-magic-sparkles"></i>Finish</button></div><div class="sl" id="sl"></div>`);
    const box = $("#sl"); let L = {};
    function layout() { const W = box.clientWidth || 700, gap = Math.max(6, W * 0.018), cw = (W - gap * 6) / 7, ch = cw * 1.4; L = { W, gap, cw, ch, x: (i) => i * (cw + gap), down: cw * 0.17, upo: cw * 0.32, ty: ch + gap * 2 }; box.style.setProperty("--cw", cw + "px"); }
    function render(hint) {
      layout(); const { cw, ch, x, ty } = L; let h = "", maxY = ty + ch;
      const pos = (l, t, z) => `left:${l}px;top:${t}px;width:${cw}px;height:${ch}px;z-index:${z}`;
      h += `<div class="slot" data-drop="stock" style="${pos(x(0), 0, 0)}"><i class="fa-solid fa-rotate"></i></div>`;
      if (st.stock.length) h += K.html({ up: false }, pos(x(0), 0, 1), "") .replace('class="cd', 'data-stock="1" class="cd');
      const wv = st.waste.slice(-(draw3 ? 3 : 1)); wv.forEach((c, k) => { const isTop = k === wv.length - 1; h += K.html(c, pos(x(1) + k * cw * 0.22, 0, 2 + k), isTop && hint && hint.from === "waste" ? "hint" : "").replace('class="cd', isTop ? 'data-src="waste" class="cd' : 'class="cd'); });
      for (let i = 0; i < 4; i++) { h += `<div class="slot" data-drop="found,${i}" style="${pos(x(3 + i), 0, 0)}">A</div>`; const f = st.found[i]; if (f.length) h += K.html(top(f), pos(x(3 + i), 0, 1)).replace('class="cd', `data-src="found,${i}" data-drop="found,${i}" class="cd`); }
      st.tab.forEach((col, i) => { h += `<div class="slot" data-drop="tab,${i}" style="${pos(x(i), ty, 0)}"></div>`; let y = ty;
        const comp = col.length > 12 ? 0.72 : 1;
        col.forEach((c, k) => { const isHint = hint && hint.from === "tab" && hint.i === i && hint.k === k; h += K.html(c, pos(x(i), y, 1 + k), isHint ? "hint" : "").replace('class="cd', c.up ? `data-src="tab,${i},${k}" data-drop="tab,${i}" class="cd` : `data-drop="tab,${i}" class="cd`); y += (c.up ? L.upo : L.down) * comp; });
        maxY = Math.max(maxY, y + ch); });
      box.innerHTML = h; box.style.height = maxY + 10 + "px";
      ctx.score(moves); ctx.status(`Time <b>${ctx.time(clock.s)}</b> · ${st.stock.length} in deck`);
      $("#un").disabled = !hist.length; $("#fin").classList.toggle("hidden", !(st.stock.length === 0 && st.waste.length === 0 && st.tab.every((c) => c.every((x) => x.up))) || over);
    }
    function parseSrc(s) { const [f, i, k] = s.split(","); return { from: f, i: +i, k: +k }; }
    function won() { if (st.found.every((f) => f.length === 13)) { over = true; clock.stop(); render(); ctx.beep(880, 0.4, "triangle"); ctx.after(400, () => ctx.over({ title: "You won!", text: `${moves} moves in ${ctx.time(clock.s)}.`, big: ctx.time(clock.s), score: Math.round(clock.s), win: true })); return true; } return false; }
    function findHint() { const srcs = []; if (st.waste.length) srcs.push({ from: "waste" }); st.tab.forEach((col, i) => col.forEach((c, k) => c.up && srcs.push({ from: "tab", i, k })));
      for (const s of srcs) { const cs = cardsAt(s); if (cs.length === 1) for (let i = 0; i < 4; i++) if (canFound(cs[0], st.found[i])) return s;
        for (let i = 0; i < 7; i++) { if (s.from === "tab" && s.i === i) continue; if (canTab(cs[0], st.tab[i]) && !(cs[0].r === 13 && s.from === "tab" && s.k === 0)) return s; } } return null; }
    // pointer: tap = auto move, drag = drop
    let drag = null;
    ctx.on(box, "pointerdown", (e) => { if (over) return; const el = e.target.closest(".cd"); if (!el) { if (e.target.closest('[data-drop="stock"]')) { drawStock(); render(); } return; }
      if (el.dataset.stock) { drawStock(); render(); return; }
      if (!el.dataset.src) return; const src = parseSrc(el.dataset.src); const els = src.from === "tab" ? [...box.querySelectorAll(`[data-src^="tab,${src.i},"]`)].filter((x) => +x.dataset.src.split(",")[2] >= src.k) : [el];
      drag = { src, els, x0: e.clientX, y0: e.clientY, moved: false, base: els.map((x) => [parseFloat(x.style.left), parseFloat(x.style.top)]) }; box.setPointerCapture(e.pointerId); });
    ctx.on(box, "pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0; if (!drag.moved && Math.hypot(dx, dy) < 6) return; drag.moved = true;
      drag.els.forEach((x, k) => { x.classList.add("drag"); x.style.left = drag.base[k][0] + dx + "px"; x.style.top = drag.base[k][1] + dy + "px"; x.style.zIndex = 900 + k; }); });
    ctx.on(box, "pointerup", (e) => { if (!drag) return; const d = drag; drag = null;
      if (!d.moved) { if (autoMove(d.src)) { render(); won(); } else { d.els[0].classList.add("tg-shake"); } return; }
      d.els.forEach((x) => (x.style.visibility = "hidden")); const under = document.elementFromPoint(e.clientX, e.clientY); d.els.forEach((x) => (x.style.visibility = ""));
      const dz = under && under.closest && under.closest("[data-drop]"); let ok = false;
      if (dz && dz.dataset.drop !== "stock") { const [t, i] = dz.dataset.drop.split(","); ok = tryMove(d.src, { to: t, i: +i }); }
      render(); if (ok) won(); });
    ctx.on($("#un"), "click", () => { if (!hist.length || over) return; st = JSON.parse(hist.pop()); moves++; render(); });
    ctx.on($("#hn"), "click", () => { const h = findHint(); if (h) render(h); else ctx.status(st.stock.length || st.waste.length ? "No moves on the table. Try drawing from the deck." : "No moves left. Try Undo or start again."); });
    ctx.on($("#fin"), "click", async () => { if (over) return; $("#fin").classList.add("hidden");
      for (let guard = 0; guard < 60 && !st.found.every((f) => f.length === 13); guard++) { let moved = false; for (let i = 0; i < 7 && !moved; i++) { const col = st.tab[i]; if (!col.length) continue; for (let f = 0; f < 4; f++) if (tryMove({ from: "tab", i, k: col.length - 1 }, { to: "found", i: f })) { moved = true; break; } } render(); await ctx.wait(70); if (!moved) break; }
      won(); });
    ctx.on(window, "resize", () => render());
    ctx.every(1000, () => !over && !drag && ctx.status(`Time <b>${ctx.time(clock.s)}</b> · ${st.stock.length} in deck`));
    deal(); render();
  },
});
