GK.register("reversi", {
  scoreLabel: "Discs",
  howto: `<p>You play dark. Place a disc so that one or more of the computer's discs are trapped in a straight line between yours. Trapped discs flip to your colour.</p><p>Dots show where you can play. If you can't move, your turn is skipped. Whoever has more discs when the board fills wins.</p><p>Corners can never be flipped, so they're worth fighting for.</p>`,
  async init(ctx) {
    const depth = await ctx.menu({ title: "Reversi", text: "Choose the computer's strength.", options: [{ label: "Easy", value: 1, icon: "fa-seedling" }, { label: "Medium", value: 3, icon: "fa-circle-half-stroke" }, { label: "Hard", value: 5, icon: "fa-crown" }] });
    ctx.css(`.rv{width:min(100%,520px);margin:0 auto;display:grid;grid-template-columns:repeat(8,1fr);gap:3px;padding:6px;background:#1E3A8A;border-radius:16px;box-shadow:0 18px 40px -20px rgba(30,58,138,.7)}
      .rv button{position:relative;aspect-ratio:1;background:#3D2EFF;border-radius:6px}.rv button:hover{background:#3D68FF}
      .rv i{position:absolute;inset:10%;border-radius:50%;transition:transform .3s}.rv i.b{background:radial-gradient(circle at 35% 30%,#4A4E5C,#0E0E10 60%)}.rv i.w{background:radial-gradient(circle at 35% 30%,#fff,#E3E6EF 70%)}
      .rv i.flip{animation:rvFlip .35s}.rv .mv::after{content:"";position:absolute;inset:38%;border-radius:50%;background:rgba(255,255,255,.35)}.rv .last i{box-shadow:0 0 0 3px #DDFF4A}
      @keyframes rvFlip{50%{transform:scaleX(.05)}}`);
    const W = [100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, -1, -1, -1, -1, -2, 10, 5, -2, -1, -1, -1, -1, -2, 5, 5, -2, -1, -1, -1, -1, -2, 5, 10, -2, -1, -1, -1, -1, -2, 10, -20, -50, -2, -2, -2, -2, -50, -20, 100, -20, 10, 5, 5, 10, -20, 100];
    let b = Array(64).fill(0); b[27] = b[36] = -1; b[28] = b[35] = 1; // 1 = you (dark), -1 = computer (light)
    const D = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    function flips(b, i, p) { if (b[i]) return []; const r = i >> 3, c = i & 7, out = []; for (const [dr, dc] of D) { const line = []; let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === -p) { line.push(rr * 8 + cc); rr += dr; cc += dc; } if (line.length && rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === p) out.push(...line); } return out; }
    const movesOf = (b, p) => { const m = []; for (let i = 0; i < 64; i++) if (!b[i] && flips(b, i, p).length) m.push(i); return m; };
    const play = (b, i, p) => { const n = b.slice(), f = flips(b, i, p); n[i] = p; f.forEach((x) => (n[x] = p)); return n; };
    // score from computer's (-1) point of view
    const aiScore = (b) => { let s = 0; for (let i = 0; i < 64; i++) s -= b[i] * W[i]; return s + (movesOf(b, -1).length - movesOf(b, 1).length) * 5; };
    function nega(b, d, a, be, p) {
      const ms = movesOf(b, p);
      if (!d || (!ms.length && !movesOf(b, -p).length)) { const v = !ms.length && !movesOf(b, -p).length ? -b.reduce((x, y) => x + y, 0) * 1000 : aiScore(b); return p === -1 ? v : -v; }
      if (!ms.length) return -nega(b, d - 1, -be, -a, -p);
      for (const m of ms) { const v = -nega(play(b, m, p), d - 1, -be, -a, -p); if (v >= be) return v; if (v > a) a = v; }
      return a;
    }
    function ai() { const ms = movesOf(b, -1); let best = ms[0], bv = -1e9; for (const m of ctx.shuffle(ms.slice())) { const v = -nega(play(b, m, -1), depth - 1, -1e9, -bv, 1); if (v > bv) { bv = v; best = m; } } return best; }
    const $ = ctx.html(`<div class="rv" id="b"></div>`);
    let over = false, busy = false, last = -1, flipped = [];
    function draw() {
      const ms = !busy && !over ? movesOf(b, 1) : [];
      $("#b").innerHTML = b.map((v, i) => `<button data-i="${i}" class="${ms.includes(i) ? "mv" : ""} ${last === i ? "last" : ""}" aria-label="Square ${i}">${v ? `<i class="${v === 1 ? "b" : "w"} ${flipped.includes(i) ? "flip" : ""}"></i>` : ""}</button>`).join("");
      const me = b.filter((x) => x === 1).length, cp = b.filter((x) => x === -1).length;
      ctx.score(me + " v " + cp); ctx.status(over ? "" : busy ? "Computer is thinking…" : "Your turn. You are <b>dark</b>.");
    }
    function finish() { over = true; draw(); const me = b.filter((x) => x === 1).length, cp = b.filter((x) => x === -1).length; ctx.after(600, () => ctx.over({ title: me > cp ? "You win!" : me < cp ? "Computer wins" : "Draw", text: `Final discs: you ${me}, computer ${cp}.`, win: me > cp ? true : false })); }
    function cpuTurn() {
      if (!movesOf(b, -1).length) { if (!movesOf(b, 1).length) return finish(); ctx.status("The computer can't move. Your turn again."); busy = false; draw(); return; }
      busy = true; draw();
      ctx.after(400, () => { const m = ai(); flipped = flips(b, m, -1); b = play(b, m, -1); last = m; ctx.beep(400, 0.06); busy = false; draw();
        if (!movesOf(b, 1).length) { if (!movesOf(b, -1).length) return finish(); ctx.status("You have no moves, so the computer goes again."); ctx.after(800, cpuTurn); } });
    }
    ctx.on($("#b"), "click", (e) => { const t = e.target.closest("[data-i]"); if (!t || busy || over) return; const i = +t.dataset.i; const f = flips(b, i, 1); if (!f.length) return; flipped = f; b = play(b, i, 1); last = i; ctx.beep(600, 0.06); draw(); cpuTurn(); });
    draw();
  },
});
