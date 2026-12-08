GK.register("fifteen", {
  scoreLabel: "Moves",
  howto: `<p>Slide the tiles into order, 1 at the top left, with the gap at the bottom right.</p><p>Tap any tile in the same row or column as the gap to slide it (and the tiles between) over. Arrow keys slide a tile into the gap.</p>`,
  async init(ctx) {
    const N = await ctx.menu({ title: "Sliding Puzzle", text: "Pick a size.", cols: true, options: [{ label: "3 × 3", value: 3 }, { label: "4 × 4", value: 4, main: true }, { label: "5 × 5", value: 5 }, { label: "6 × 6", value: 6 }] });
    ctx.css(`.fp{position:relative;width:min(100%,440px);aspect-ratio:1;margin:0 auto;background:#0E0E10;border-radius:18px;padding:8px}
      .fp button{position:absolute;border-radius:12px;background:linear-gradient(180deg,#fff,#EEF0F6);box-shadow:inset 0 -3px 0 rgba(21,23,31,.12);font-weight:800;color:#0E0E10;transition:left .12s,top .12s,background .2s}
      .fp button.ok{background:linear-gradient(180deg,#EEECFF,#D6E0FF);color:#3D2EFF}`);
    let b = [...Array(N * N).keys()].map((i) => (i + 1) % (N * N)); // 0 = gap
    let moves = 0, over = false; const clock = ctx.clock();
    const gap = () => b.indexOf(0);
    const swap = (i) => { const g = gap(); [b[i], b[g]] = [b[g], b[i]]; };
    // shuffle by random legal moves (always solvable)
    let prev = -1; for (let k = 0; k < N * N * 40; k++) { const g = gap(), r = g / N | 0, c = g % N; const ns = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, d]) => a >= 0 && a < N && d >= 0 && d < N).map(([a, d]) => a * N + d).filter((x) => x !== prev); prev = g; swap(ctx.pick(ns)); }
    const $ = ctx.html(`<div class="fp" id="b"></div>`);
    const els = {};
    for (let v = 1; v < N * N; v++) { const e = document.createElement("button"); e.textContent = v; e.dataset.v = v; e.style.fontSize = `clamp(14px, ${22 / N}vw, ${120 / N}px)`; $("#b").appendChild(e); els[v] = e; }
    function render() { const s = `calc((100% - 16px - ${(N - 1) * 6}px) / ${N})`;
      b.forEach((v, i) => { if (!v) return; const e = els[v], r = i / N | 0, c = i % N; e.style.width = e.style.height = s; e.style.left = `calc(8px + ${c} * (${s} + 6px))`; e.style.top = `calc(8px + ${r} * (${s} + 6px))`; e.classList.toggle("ok", v === i + 1); });
      ctx.score(moves); ctx.status(`Time <b>${ctx.time(clock.s)}</b>`); }
    function tap(i) { if (over) return; const g = gap(), gr = g / N | 0, gc = g % N, r = i / N | 0, c = i % N; if (r !== gr && c !== gc) return;
      clock.start(); const step = r === gr ? (c > gc ? 1 : -1) : (r > gr ? N : -N); let cur = g; while (cur !== i) { swap(cur + step); cur += step; moves++; } ctx.beep(520, 0.03); render();
      if (b.every((v, k) => v === (k + 1) % (N * N))) { over = true; clock.stop(); ctx.after(250, () => ctx.over({ title: "Solved!", text: `${moves} moves in ${ctx.time(clock.s)}.`, score: moves, win: true })); } }
    ctx.on($("#b"), "click", (e) => { const t = e.target.closest("[data-v]"); if (t) tap(b.indexOf(+t.dataset.v)); });
    ctx.keys((e, d) => { if (!d) return; e.preventDefault(); const g = gap(), r = g / N | 0, c = g % N; const m = { up: [r + 1, c], down: [r - 1, c], left: [r, c + 1], right: [r, c - 1] }[d]; if (m[0] >= 0 && m[0] < N && m[1] >= 0 && m[1] < N) tap(m[0] * N + m[1]); });
    ctx.every(1000, () => !over && render());
    render();
  },
});
