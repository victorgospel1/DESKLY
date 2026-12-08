/* Checkers (American rules): forced captures, multi-jumps, kings. You are blue (bottom), computer is dark (top). */
GK.register("checkers", {
  scoreLabel: "Pieces",
  howto: `<p>Tap one of your blue pieces, then tap a highlighted square.</p><h4>Rules</h4><ul><li>Pieces move diagonally forward one square.</li><li>Jump over an opponent's piece to capture it. If a capture is possible you must take it.</li><li>Keep jumping in one turn if you can.</li><li>Reach the far row to become a king, which moves both ways.</li></ul><p>Win by capturing or blocking all of the computer's pieces.</p>`,
  async init(ctx) {
    const lvl = await ctx.menu({ title: "Checkers", text: "Choose the computer's strength.", options: [{ label: "Easy", value: 2, icon: "fa-seedling" }, { label: "Medium", value: 4, icon: "fa-circle-dot" }, { label: "Hard", value: 7, icon: "fa-crown" }] });
    ctx.css(`.ck-b{display:grid;grid-template-columns:repeat(8,1fr);aspect-ratio:1;width:min(100%,520px);margin:0 auto;border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px #DADCE4,0 14px 30px -18px rgba(21,23,31,.35)}
      .ck-s{position:relative;display:grid;place-items:center;aspect-ratio:1}.ck-s.l{background:#EEF0F6}.ck-s.d{background:#7D8CBB}.ck-s.t::after{content:"";position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(221,255,74,.95);box-shadow:0 0 0 4px rgba(221,255,74,.35)}
      .ck-s.last{background:#5F6FA3}.ck-p{width:78%;height:78%;border-radius:50%;display:grid;place-items:center;font-size:clamp(12px,3vw,20px);transition:transform .15s;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),0 3px 6px rgba(0,0,0,.25)}
      .ck-p.me{background:radial-gradient(circle at 35% 30%,#7C9BFF,#3D2EFF 60%);color:#DDFF4A}.ck-p.ai{background:radial-gradient(circle at 35% 30%,#4A4E5C,#0E0E10 60%);color:#DDFF4A}
      .ck-s.sel .ck-p{transform:scale(1.1);box-shadow:0 0 0 3px #DDFF4A,0 6px 12px rgba(0,0,0,.3)}.ck-s.can .ck-p.me{box-shadow:0 0 0 2px rgba(255,255,255,.8),inset 0 -4px 0 rgba(0,0,0,.25)}`);
    // board: 0 empty, 1 me, 2 my king, -1 ai, -2 ai king. Row 0 is top.
    let B = Array(64).fill(0);
    for (let i = 0; i < 64; i++) { const r = i >> 3, c = i & 7; if ((r + c) % 2) { if (r < 3) B[i] = -1; else if (r > 4) B[i] = 1; } }
    const own = (v, s) => (s > 0 ? v > 0 : v < 0);
    function movesFor(B, side) {
      const jumps = [], steps = [];
      for (let i = 0; i < 64; i++) {
        const v = B[i]; if (!own(v, side)) continue;
        const r = i >> 3, c = i & 7, king = Math.abs(v) === 2;
        const dirs = king ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : side > 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
        // multi-jump DFS
        const dfs = (bd, pos, path, caps, isKing) => {
          let found = false; const pr = pos >> 3, pc = pos & 7;
          const ds = isKing ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : dirs;
          for (const [dr, dc] of ds) {
            const mr = pr + dr, mc = pc + dc, tr = pr + 2 * dr, tc = pc + 2 * dc;
            if (tr < 0 || tr > 7 || tc < 0 || tc > 7) continue;
            const mid = mr * 8 + mc, to = tr * 8 + tc;
            if (bd[mid] && !own(bd[mid], side) && !bd[to]) {
              found = true;
              const nb = bd.slice(); nb[to] = nb[pos]; nb[pos] = 0; nb[mid] = 0;
              const crowned = !isKing && (side > 0 ? tr === 0 : tr === 7);
              if (crowned) jumps.push({ path: [...path, to], caps: [...caps, mid] });
              else dfs(nb, to, [...path, to], [...caps, mid], isKing);
            }
          }
          if (!found && caps.length) jumps.push({ path, caps });
        };
        dfs(B, i, [i], [], king);
        for (const [dr, dc] of dirs) { const tr = r + dr, tc = c + dc; if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8 && !B[tr * 8 + tc]) steps.push({ path: [i, tr * 8 + tc], caps: [] }); }
      }
      return jumps.length ? jumps : steps;
    }
    function apply(B, m) {
      const nb = B.slice(), from = m.path[0], to = m.path[m.path.length - 1]; let v = nb[from];
      nb[from] = 0; m.caps.forEach((x) => (nb[x] = 0));
      if (v === 1 && to >> 3 === 0) v = 2; if (v === -1 && to >> 3 === 7) v = -2;
      nb[to] = v; return nb;
    }
    function evalB(B) { let s = 0; for (let i = 0; i < 64; i++) { const v = B[i]; if (!v) continue; const r = i >> 3; const base = Math.abs(v) === 2 ? 175 : 100 + (v > 0 ? 7 - r : r) * 3; const center = (i & 7) > 1 && (i & 7) < 6 ? 4 : 0; s += (v > 0 ? -1 : 1) * (base + center); } return s; } // from AI view
    function negamax(B, d, a, b, side) {
      const ms = movesFor(B, side);
      if (!ms.length) return -100000 - d;
      if (d === 0) return side < 0 ? evalB(B) : -evalB(B);
      for (const m of ms) { const v = -negamax(apply(B, m), d - 1, -b, -a, -side); if (v >= b) return v; if (v > a) a = v; }
      return a;
    }
    function aiMove() {
      const ms = movesFor(B, -1); if (!ms.length) return null;
      let best = null, bv = -1e9;
      for (const m of ctx.shuffle(ms.slice())) { const v = -negamax(apply(B, m), lvl - 1, -1e9, -bv, 1) + (lvl <= 2 ? Math.random() * 30 : 0); if (v > bv) { bv = v; best = m; } }
      return best;
    }
    const $ = ctx.html(`<div class="ck-b" id="ckB"></div>`);
    let sel = -1, last = null, busy = false, over = false;
    function draw() {
      const ms = movesFor(B, 1), mine = sel >= 0 ? ms.filter((m) => m.path[0] === sel) : [];
      const can = new Set(ms.map((m) => m.path[0]));
      $("#ckB").innerHTML = B.map((v, i) => {
        const r = i >> 3, c = i & 7, d = (r + c) % 2 === 1;
        const cls = ["ck-s", d ? "d" : "l", sel === i ? "sel" : "", mine.some((m) => m.path[m.path.length - 1] === i) ? "t" : "", last && last.path.includes(i) && d ? "last" : "", !busy && can.has(i) ? "can" : ""].join(" ");
        return `<button class="${cls}" data-i="${i}" ${d ? "" : "disabled"}>${v ? `<span class="ck-p ${v > 0 ? "me" : "ai"}">${Math.abs(v) === 2 ? '<i class="fa-solid fa-crown"></i>' : ""}</span>` : ""}</button>`;
      }).join("");
      const mineN = B.filter((v) => v > 0).length, aiN = B.filter((v) => v < 0).length;
      ctx.score(mineN + " v " + aiN);
      ctx.status(over ? "" : busy ? "Computer is thinking…" : ms.some((m) => m.caps.length) ? "<b>You must capture.</b> Pick a piece that can jump." : "Your move.");
    }
    function end() {
      if (!movesFor(B, -1).length) { over = true; draw(); ctx.beep(660, 0.3); ctx.after(400, () => ctx.over({ title: "You win!", text: "The computer has no moves left.", win: true })); return true; }
      if (!movesFor(B, 1).length) { over = true; draw(); ctx.after(400, () => ctx.over({ title: "Computer wins", text: "You have no moves left.", win: false })); return true; }
      return false;
    }
    $("#ckB").onclick = (e) => {
      const b = e.target.closest("[data-i]"); if (!b || busy || over) return;
      const i = +b.dataset.i, ms = movesFor(B, 1);
      if (sel >= 0) {
        const m = ms.find((m) => m.path[0] === sel && m.path[m.path.length - 1] === i);
        if (m) {
          B = apply(B, m); last = m; sel = -1; ctx.beep(m.caps.length ? 330 : 520, 0.06); draw();
          if (end()) return;
          busy = true; draw();
          ctx.after(350, () => { const am = aiMove(); if (am) { B = apply(B, am); last = am; ctx.beep(am.caps.length ? 260 : 440, 0.06); } busy = false; draw(); end(); });
          return;
        }
      }
      sel = ms.some((m) => m.path[0] === i) ? (sel === i ? -1 : i) : -1;
      if (B[i] > 0 && sel < 0 && ms.length) { b.classList.add("tg-shake"); }
      draw();
    };
    draw();
  },
});
