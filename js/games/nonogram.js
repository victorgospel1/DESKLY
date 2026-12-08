GK.register("nonogram", {
  scoreLabel: "Time",
  howto: `<p>Each number is a run of filled squares in that row or column, in order, with at least one gap between runs.</p><ul><li>Tap to fill a square. Right-click or use <b>Cross</b> mode to mark a square you know is empty.</li><li>Drag to fill several squares at once.</li><li>A clue turns grey when its line is right.</li></ul><p>Fill every line to match its clues to win.</p>`,
  async init(ctx) {
    const N = await ctx.menu({ title: "Picross", text: "Pick a grid size.", cols: true, options: [{ label: "5 × 5", value: 5 }, { label: "10 × 10", value: 10, main: true }, { label: "15 × 15", value: 15 }] });
    ctx.css(`.ng{display:grid;margin:0 auto;width:min(100%,560px);gap:0}.ng .cl{font-size:var(--f);font-weight:800;color:#0E0E10;display:flex;gap:.55em;align-items:flex-end;justify-content:flex-end;padding:2px 4px}.ng .cl.col{flex-direction:column;align-items:center;justify-content:flex-end}.ng .cl.done{color:#B8BBC4}
      .ng .c{aspect-ratio:1;background:#fff;border:1px solid #DADDE6;margin:-.5px;position:relative}.ng .c.f{background:#0E0E10;border-color:#0E0E10}.ng .c.x::after{content:"✕";position:absolute;inset:0;display:grid;place-items:center;color:#9A9DA6;font-size:var(--f)}
      .ng .c.b5r{border-right:2px solid #8E9CC9}.ng .c.b5b{border-bottom:2px solid #8E9CC9}.ng-bar{display:flex;justify-content:center;gap:.5rem;margin-bottom:.8rem}.ng-bar .on{background:#0E0E10;color:#fff}`);
    const sol = Array.from({ length: N * N }, () => (Math.random() < 0.58 ? 1 : 0));
    const runs = (arr) => { const o = []; let k = 0; for (const v of arr) { if (v) k++; else if (k) { o.push(k); k = 0; } } if (k) o.push(k); return o.length ? o : [0]; };
    const row = (a, r) => a.slice(r * N, r * N + N), col = (a, c) => Array.from({ length: N }, (_, r) => a[r * N + c]);
    const RC = [...Array(N).keys()].map((r) => runs(row(sol, r))), CC = [...Array(N).keys()].map((c) => runs(col(sol, c)));
    const st = Array(N * N).fill(0); // 0 empty, 1 filled, 2 crossed
    let mode = 1, over = false, drag = null; const clock = ctx.clock();
    const maxR = Math.max(...RC.map((x) => x.length)), maxC = Math.max(...CC.map((x) => x.length));
    const $ = ctx.html(`<div class="ng-bar"><button class="tg-btn on" id="mf"><i class="fa-solid fa-square"></i>Fill</button><button class="tg-btn" id="mx"><i class="fa-solid fa-xmark"></i>Cross</button></div><div class="ng" id="g"></div>`);
    const f = N <= 5 ? "15px" : N <= 10 ? "12px" : "10px";
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    function draw() {
      const g = $("#g"); g.style.gridTemplateColumns = `minmax(${maxR * 1.6}em, auto) repeat(${N}, 1fr)`; g.style.setProperty("--f", f);
      const filled = st.map((v) => (v === 1 ? 1 : 0));
      let h = `<div></div>`;
      for (let c = 0; c < N; c++) h += `<div class="cl col ${same(runs(col(filled, c)), CC[c]) ? "done" : ""}" style="min-height:${maxC * 1.25}em">${CC[c].map((x) => `<span>${x}</span>`).join("")}</div>`;
      for (let r = 0; r < N; r++) { h += `<div class="cl ${same(runs(row(filled, r)), RC[r]) ? "done" : ""}">${RC[r].map((x) => `<span>${x}</span>`).join("")}</div>`;
        for (let c = 0; c < N; c++) { const i = r * N + c; h += `<div class="c ${st[i] === 1 ? "f" : st[i] === 2 ? "x" : ""} ${(c + 1) % 5 === 0 && c < N - 1 ? "b5r" : ""} ${(r + 1) % 5 === 0 && r < N - 1 ? "b5b" : ""}" data-i="${i}"></div>`; } }
      g.innerHTML = h; ctx.score(ctx.time(clock.s));
    }
    function check() { const filled = st.map((v) => (v === 1 ? 1 : 0)); for (let r = 0; r < N; r++) if (!same(runs(row(filled, r)), RC[r])) return; for (let c = 0; c < N; c++) if (!same(runs(col(filled, c)), CC[c])) return;
      over = true; clock.stop(); ctx.beep(880, 0.3, "triangle"); st.forEach((v, i) => { if (v === 2) st[i] = 0; }); draw(); ctx.after(400, () => ctx.over({ title: "Picture complete!", big: ctx.time(clock.s), score: N >= 10 ? Math.round(clock.s) : undefined, win: true, text: N < 10 ? "Try 10 × 10 to set a best time." : "" })); }
    function paint(i) { if (over || i == null) return; if (st[i] === drag.to) return; if (drag.from !== st[i]) return; st[i] = drag.to; ctx.beep(drag.to === 1 ? 600 : 360, 0.02, "sine", 0.015); draw(); }
    const cellAt = (e) => { const p = e.touches ? e.touches[0] : e; const el = document.elementFromPoint(p.clientX, p.clientY); return el && el.closest && el.closest(".c[data-i]") ? +el.closest(".c[data-i]").dataset.i : null; };
    ctx.on($("#g"), "pointerdown", (e) => { const i = cellAt(e); if (i == null || over) return; e.preventDefault(); clock.start(); const m = e.button === 2 ? 2 : mode; drag = { from: st[i], to: st[i] === m ? 0 : m }; paint(i); });
    ctx.on(window, "pointermove", (e) => { if (drag) paint(cellAt(e)); });
    ctx.on(window, "pointerup", () => { if (drag) { drag = null; check(); } });
    ctx.on($("#g"), "contextmenu", (e) => e.preventDefault());
    $("#g").style.touchAction = "none";
    ctx.on($("#mf"), "click", () => { mode = 1; $("#mf").classList.add("on"); $("#mx").classList.remove("on"); });
    ctx.on($("#mx"), "click", () => { mode = 2; $("#mx").classList.add("on"); $("#mf").classList.remove("on"); });
    ctx.every(1000, () => !over && ctx.score(ctx.time(clock.s)));
    draw();
  },
});
