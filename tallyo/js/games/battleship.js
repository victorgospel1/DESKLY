GK.register("battleship", {
  scoreLabel: "Shots",
  howto: `<p>Both fleets are hidden on 10 × 10 grids. Tap a square on the computer's grid to fire.</p><ul><li><b>Hit</b>: you hit a ship. <b>Miss</b>: open water.</li><li>A hit earns you another shot.</li><li>Sink every ship before the computer sinks yours.</li></ul><p>Fleet: carrier (5), battleship (4), cruiser (3), submarine (3), destroyer (2). Tap <b>Shuffle</b> before the first shot to move your ships.</p>`,
  async init(ctx) {
    const N = 10, FLEET = [["Carrier", 5], ["Battleship", 4], ["Cruiser", 3], ["Submarine", 3], ["Destroyer", 2]];
    ctx.css(`.bs{display:grid;gap:1.25rem;grid-template-columns:minmax(0,1fr)}@media(min-width:720px){.bs{grid-template-columns:1fr 1fr}}
      .bs h4{font-size:13px;font-weight:800;margin-bottom:.4rem;display:flex;justify-content:space-between;align-items:center}.bs-g{display:grid;grid-template-columns:repeat(${N},1fr);gap:2px;padding:4px;border-radius:12px;background:#C9D6FF}
      .bs-g button{aspect-ratio:1;border-radius:4px;background:#EEECFF;position:relative}.bs-g.enemy button:not(.h):not(.m):hover{background:#F4FFD1}
      .bs-g .ship{background:#8E9CC9}.bs-g .m::after{content:"";position:absolute;inset:38%;border-radius:50%;background:#8E9CC9}.bs-g .h{background:#E5484D}.bs-g .h::after{content:"✕";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-weight:800;font-size:clamp(9px,1.6vw,14px)}
      .bs-g .sunk{background:#0E0E10}.bs-fleet{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.5rem}.bs-fleet span{font-size:11px;font-weight:700;padding:.15rem .45rem;border-radius:999px;background:#F2F2EE}.bs-fleet span.x{text-decoration:line-through;color:#9A9DA6}`);
    function place() { const g = Array(N * N).fill(-1), ships = [];
      FLEET.forEach(([, len], si) => { for (;;) { const hor = Math.random() < 0.5, r = ctx.rand(0, hor ? N - 1 : N - len), c = ctx.rand(0, hor ? N - len : N - 1); const cells = Array.from({ length: len }, (_, k) => (r + (hor ? 0 : k)) * N + c + (hor ? k : 0));
        if (cells.every((i) => g[i] < 0 && !neighbours(i).some((j) => g[j] >= 0))) { cells.forEach((i) => (g[i] = si)); ships.push({ cells, hits: 0 }); break; } } });
      return { g, ships, shots: new Set() }; }
    const neighbours = (i) => { const r = i / N | 0, c = i % N, o = []; for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < N && cc >= 0 && cc < N) o.push(rr * N + cc); } return o; };
    let me = place(), cpu = place(), over = false, busy = false, shots = 0, started = false, targets = [];
    const $ = ctx.html(`<div class="bs"><div><h4><span>Enemy waters</span><span class="text-muted font-semibold" id="eLeft"></span></h4><div class="bs-g enemy" id="e"></div><div class="bs-fleet" id="ef"></div></div>
      <div><h4><span>Your fleet</span><button class="tg-btn !py-1 !px-2.5 !text-[12px]" id="shuf"><i class="fa-solid fa-shuffle"></i>Shuffle</button></h4><div class="bs-g" id="m"></div><div class="bs-fleet" id="mf"></div></div></div>`);
    const sunk = (side, si) => side.ships[si].hits >= side.ships[si].cells.length;
    function grid(side, enemy) { return side.g.map((s, i) => { const shot = side.shots.has(i); let cls = ""; if (shot) cls = s >= 0 ? (sunk(side, s) ? "h sunk" : "h") : "m"; else if (!enemy && s >= 0) cls = "ship"; return `<button data-i="${i}" class="${cls}" ${enemy && !shot && !over ? "" : "tabindex=-1"} aria-label="${"ABCDEFGHIJ"[i % N]}${(i / N | 0) + 1}"></button>`; }).join(""); }
    const fleet = (side) => FLEET.map(([n], si) => `<span class="${sunk(side, si) ? "x" : ""}">${n}</span>`).join("");
    function draw() { $("#e").innerHTML = grid(cpu, true); $("#m").innerHTML = grid(me, false); $("#ef").innerHTML = fleet(cpu); $("#mf").innerHTML = fleet(me);
      $("#eLeft").textContent = cpu.ships.filter((_, i) => !sunk(cpu, i)).length + " ships left"; $("#shuf").disabled = started; ctx.score(shots); ctx.status(over ? "" : busy ? "The computer is firing…" : "Your turn. Fire at the enemy grid."); }
    function fire(side, i) { side.shots.add(i); const s = side.g[i]; if (s >= 0) { side.ships[s].hits++; return sunk(side, s) ? "sunk" : "hit"; } return "miss"; }
    const allSunk = (side) => side.ships.every((_, i) => sunk(side, i));
    function cpuShot() {
      let i;
      targets = targets.filter((t) => !me.shots.has(t));
      if (targets.length) i = targets.pop();
      else { const free = []; for (let k = 0; k < N * N; k++) if (!me.shots.has(k) && ((k / N | 0) + (k % N)) % 2 === 0) free.push(k); i = free.length ? ctx.pick(free) : [...Array(N * N).keys()].find((k) => !me.shots.has(k)); }
      const res = fire(me, i);
      if (res === "hit") targets.push(...ctx.shuffle(neighbours(i).filter((j) => !me.shots.has(j))));
      if (res === "sunk") { const s = me.g[i]; const cells = new Set(me.ships[s].cells); targets = targets.filter((t) => !cells.has(t)); }
      return res;
    }
    ctx.on($("#e"), "click", (e) => { const t = e.target.closest("[data-i]"); if (!t || over || busy) return; const i = +t.dataset.i; if (cpu.shots.has(i)) return;
      started = true; shots++; const r = fire(cpu, i); ctx.beep(r === "miss" ? 300 : r === "sunk" ? 900 : 660, r === "sunk" ? 0.25 : 0.08, r === "miss" ? "sine" : "square", 0.03); draw();
      if (allSunk(cpu)) { over = true; draw(); return ctx.after(500, () => ctx.over({ title: "You win!", text: `You sank the whole fleet in ${shots} shots.`, win: true })); }
      if (r !== "miss") { ctx.status(r === "sunk" ? "<b>Sunk!</b> Fire again." : "<b>Hit!</b> Fire again."); return; }
      busy = true; draw();
      const go = () => ctx.after(550, () => { const res = cpuShot(); ctx.beep(res === "miss" ? 260 : 520, 0.08); draw();
        if (allSunk(me)) { over = true; busy = false; draw(); return ctx.after(500, () => ctx.over({ title: "Your fleet sank", text: "The computer found every ship.", win: false })); }
        if (res !== "miss") go(); else { busy = false; draw(); } });
      go(); });
    ctx.on($("#shuf"), "click", () => { if (started) return; me = place(); draw(); });
    draw();
  },
});
