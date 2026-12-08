GK.register("sudoku", {
  scoreLabel: "Time",
  howto: `<p>Fill the grid so every row, every column and every 3 × 3 box contains the digits 1 to 9 once each.</p><ul><li>Tap a square, then tap a number (or type it).</li><li><b>Notes</b> lets you pencil in small candidates.</li><li>Wrong numbers turn red. Three mistakes ends the game.</li><li><b>Hint</b> fills in one correct square.</li></ul><p>Use the arrow keys to move around the grid.</p>`,
  async init(ctx) {
    const lvl = await ctx.menu({ title: "Sudoku", text: "Pick a difficulty. Each puzzle is new and has exactly one solution.", options: [{ label: "Easy", value: 40, icon: "fa-seedling" }, { label: "Medium", value: 32, icon: "fa-table-cells" }, { label: "Hard", value: 26, icon: "fa-fire" }, { label: "Expert", value: 23, icon: "fa-skull" }] });
    ctx.status("Making your puzzle…"); await ctx.wait(20);
    ctx.css(`.sd{width:min(100%,500px);margin:0 auto}.sd-g{display:grid;grid-template-columns:repeat(9,1fr);border:2px solid #0E0E10;border-radius:10px;overflow:hidden;background:#0E0E10;gap:1px}
      .sd-g button{aspect-ratio:1;background:#fff;font-size:clamp(16px,4.4vw,26px);font-weight:600;color:#3D2EFF;position:relative;display:grid;place-items:center}
      .sd-g button.g{color:#0E0E10;font-weight:800}.sd-g button.bx{background:#F4F6FC}.sd-g button.same{background:#DDE5FF}.sd-g button.sel{background:#FFE9A8!important}.sd-g button.bad{color:#E5484D;background:#FDECEC}
      .sd-g button.r3{border-bottom:2px solid #0E0E10}.sd-g button.c3{border-right:2px solid #0E0E10}.sd-notes{position:absolute;inset:2px;display:grid;grid-template-columns:repeat(3,1fr);font-size:clamp(7px,1.7vw,11px);color:#62656F;font-weight:600;line-height:1}.sd-notes span{display:grid;place-items:center}
      .sd-pad{display:grid;grid-template-columns:repeat(9,1fr);gap:6px;margin-top:12px}.sd-pad button{aspect-ratio:1/1.1;border-radius:12px;background:#F2F2EE;font-size:clamp(16px,4vw,22px);font-weight:800}.sd-pad button:hover{background:#E6EBFB}.sd-pad button.done{opacity:.3}
      .sd-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px}.sd-tools .tg-btn{padding:.55rem .3rem;font-size:12.5px;min-width:0}.sd-tools .on{background:#0E0E10;color:#fff}`);
    // generate full solution
    const sol = Array(81).fill(0);
    const ok = (g, i, n) => { const r = i / 9 | 0, c = i % 9, br = r - (r % 3), bc = c - (c % 3); for (let k = 0; k < 9; k++) { if (g[r * 9 + k] === n || g[k * 9 + c] === n) return false; if (g[(br + (k / 3 | 0)) * 9 + bc + (k % 3)] === n) return false; } return true; };
    const fill = (g, i = 0) => { if (i === 81) return true; if (g[i]) return fill(g, i + 1); for (const n of ctx.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (ok(g, i, n)) { g[i] = n; if (fill(g, i + 1)) return true; } g[i] = 0; return false; };
    fill(sol);
    // count solutions (stop at 2) using most-constrained cell
    function count(g, lim = 2) { let best = -1, bestC = null; for (let i = 0; i < 81; i++) if (!g[i]) { const c = []; for (let n = 1; n <= 9; n++) if (ok(g, i, n)) c.push(n); if (!c.length) return 0; if (!bestC || c.length < bestC.length) { best = i; bestC = c; if (c.length === 1) break; } }
      if (best < 0) return 1; let t = 0; for (const n of bestC) { g[best] = n; t += count(g, lim - t); g[best] = 0; if (t >= lim) break; } return t; }
    const puz = sol.slice(); let filled = 81;
    for (const i of ctx.shuffle([...Array(81).keys()])) { if (filled <= lvl) break; const v = puz[i]; puz[i] = 0; if (count(puz.slice()) !== 1) puz[i] = v; else filled--; }
    const given = puz.map((v) => v > 0), cur = puz.slice(), notes = Array.from({ length: 81 }, () => new Set());
    let sel = puz.findIndex((v) => !v), noteMode = false, mistakes = 0, over = false, hist = [];
    const clock = ctx.clock(); clock.start();
    const $ = ctx.html(`<div class="sd"><div class="sd-g" id="g"></div><div class="sd-pad" id="pad"></div><div class="sd-tools"><button class="tg-btn" id="undo"><i class="fa-solid fa-rotate-left"></i>Undo</button><button class="tg-btn" id="erase"><i class="fa-solid fa-eraser"></i>Erase</button><button class="tg-btn" id="note"><i class="fa-solid fa-pencil"></i>Notes</button><button class="tg-btn" id="hint"><i class="fa-solid fa-lightbulb"></i>Hint</button></div></div>`);
    function draw() {
      const sv = cur[sel], sr = sel / 9 | 0, sc = sel % 9, sb = (sr / 3 | 0) * 3 + (sc / 3 | 0);
      $("#g").innerHTML = cur.map((v, i) => { const r = i / 9 | 0, c = i % 9, b = (r / 3 | 0) * 3 + (c / 3 | 0);
        const cls = [given[i] ? "g" : "", i === sel ? "sel" : sv && v === sv ? "same" : r === sr || c === sc || b === sb ? "bx" : "", v && !given[i] && v !== sol[i] ? "bad" : "", r === 2 || r === 5 ? "r3" : "", c === 2 || c === 5 ? "c3" : ""].join(" ");
        return `<button data-i="${i}" class="${cls}">${v || (notes[i].size ? `<span class="sd-notes">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<span>${notes[i].has(n) ? n : ""}</span>`).join("")}</span>` : "")}</button>`; }).join("");
      $("#pad").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-n="${n}" class="${cur.filter((v, i) => v === n && v === sol[i]).length >= 9 ? "done" : ""}">${n}</button>`).join("");
      $("#note").classList.toggle("on", noteMode);
      ctx.status(`Mistakes <b>${mistakes}/3</b> · ${lvl >= 40 ? "Easy" : lvl >= 32 ? "Medium" : lvl >= 26 ? "Hard" : "Expert"}`);
    }
    ctx.every(500, () => { if (!over) ctx.score(ctx.time(clock.s)); });
    function put(n) {
      if (over || sel < 0 || given[sel]) return;
      hist.push({ i: sel, v: cur[sel], n: new Set(notes[sel]) });
      if (noteMode && n) { cur[sel] = 0; notes[sel].has(n) ? notes[sel].delete(n) : notes[sel].add(n); draw(); return; }
      cur[sel] = n; notes[sel].clear();
      if (n && n !== sol[sel]) { mistakes++; ctx.beep(200, 0.15, "square", 0.03); if (mistakes >= 3) { over = true; clock.stop(); draw(); return ctx.after(400, () => ctx.over({ title: "Three mistakes", text: "Don't worry, try a fresh puzzle.", win: false })); } }
      else if (n) { ctx.beep(620, 0.05); const r = sel / 9 | 0, c = sel % 9; for (let k = 0; k < 9; k++) { notes[r * 9 + k].delete(n); notes[k * 9 + c].delete(n); } }
      draw();
      if (cur.every((v, i) => v === sol[i])) { over = true; clock.stop(); ctx.beep(880, 0.3, "triangle"); ctx.after(300, () => ctx.over({ title: "Solved!", big: ctx.time(clock.s), text: `${mistakes} mistake${mistakes === 1 ? "" : "s"}.`, score: Math.round(clock.s), win: true })); }
    }
    ctx.on($("#g"), "click", (e) => { const t = e.target.closest("[data-i]"); if (t) { sel = +t.dataset.i; draw(); } });
    ctx.on($("#pad"), "click", (e) => { const t = e.target.closest("[data-n]"); if (t) put(+t.dataset.n); });
    ctx.on($("#erase"), "click", () => { if (!given[sel]) { hist.push({ i: sel, v: cur[sel], n: new Set(notes[sel]) }); cur[sel] = 0; notes[sel].clear(); draw(); } });
    ctx.on($("#note"), "click", () => { noteMode = !noteMode; draw(); });
    ctx.on($("#undo"), "click", () => { const h = hist.pop(); if (!h || over) return; cur[h.i] = h.v; notes[h.i] = h.n; sel = h.i; draw(); });
    ctx.on($("#hint"), "click", () => { if (over) return; const empty = cur.map((v, i) => (v !== sol[i] ? i : -1)).filter((i) => i >= 0); if (!empty.length) return; const i = given[sel] || cur[sel] === sol[sel] ? ctx.pick(empty) : sel; sel = i; const nm = noteMode; noteMode = false; put(sol[i]); noteMode = nm; draw(); });
    ctx.keys((e, d) => { if (d) { e.preventDefault(); const r = sel / 9 | 0, c = sel % 9; sel = d === "up" ? ((r + 8) % 9) * 9 + c : d === "down" ? ((r + 1) % 9) * 9 + c : d === "left" ? r * 9 + (c + 8) % 9 : r * 9 + (c + 1) % 9; draw(); return; }
      if (/^[1-9]$/.test(e.key)) put(+e.key); else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") $("#erase").click(); else if (e.key === "n" || e.key === "N") $("#note").click(); });
    draw(); ctx.score("0:00");
  },
});
