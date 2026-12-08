GK.register("gomoku", {
  scoreLabel: "Moves",
  howto: `<p>Take turns placing stones on the crossings. You play dark and go first.</p><p>Get exactly five or more of your stones in an unbroken line (across, down or diagonal) to win.</p><p>Watch out for open threes and fours from the computer: block them early.</p>`,
  async init(ctx) {
    const lvl = await ctx.menu({ title: "Five in a Row", text: "Choose the computer's strength.", options: [{ label: "Easy", value: 0, icon: "fa-seedling" }, { label: "Medium", value: 1, icon: "fa-border-all" }, { label: "Hard", value: 2, icon: "fa-crown" }] });
    const N = 15;
    ctx.css(`.gm{width:min(100%,560px);margin:0 auto;aspect-ratio:1;background:#E9D7AE;border-radius:14px;padding:3.2%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08),0 18px 40px -22px rgba(90,60,10,.6)}
      .gm-g{position:relative;width:100%;height:100%;display:grid;grid-template-columns:repeat(${N},1fr)}
      .gm-g::before{content:"";position:absolute;inset:calc(100%/${N * 2});background-image:linear-gradient(#8A6D3B 1px,transparent 1px),linear-gradient(90deg,#8A6D3B 1px,transparent 1px);background-size:calc(100%/${N - 1}) calc(100%/${N - 1});border-right:1px solid #8A6D3B;border-bottom:1px solid #8A6D3B;opacity:.7}
      .gm-g button{position:relative;z-index:1;aspect-ratio:1;border-radius:50%}.gm-g button:not(.s):hover::after{content:"";position:absolute;inset:18%;border-radius:50%;background:rgba(21,23,31,.25)}
      .gm-g .s::after{content:"";position:absolute;inset:8%;border-radius:50%}.gm-g .s.p::after{background:radial-gradient(circle at 35% 30%,#555A69,#0E0E10 60%)}.gm-g .s.a::after{background:radial-gradient(circle at 35% 30%,#fff,#DADDE6 70%);box-shadow:0 1px 2px rgba(0,0,0,.3)}
      .gm-g .last::before{content:"";position:absolute;z-index:2;inset:38%;border-radius:50%;background:#3D2EFF}.gm-g .win::after{box-shadow:0 0 0 3px #3D2EFF}`);
    let b = Array(N * N).fill(0), over = false, busy = false, moves = 0, last = -1;
    const D = [[0, 1], [1, 0], [1, 1], [1, -1]];
    const inb = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
    function lineInfo(b, i, p, dr, dc) { const r = i / N | 0, c = i % N; let cnt = 1, open = 0;
      for (const s of [1, -1]) { let rr = r + dr * s, cc = c + dc * s; while (inb(rr, cc) && b[rr * N + cc] === p) { cnt++; rr += dr * s; cc += dc * s; } if (inb(rr, cc) && !b[rr * N + cc]) open++; }
      return [cnt, open]; }
    const VAL = (cnt, open) => cnt >= 5 ? 1e7 : cnt === 4 ? (open === 2 ? 5e5 : open ? 6e4 : 0) : cnt === 3 ? (open === 2 ? 2e4 : open ? 1200 : 0) : cnt === 2 ? (open === 2 ? 400 : open ? 50 : 0) : open ? 5 : 0;
    function cellScore(b, i, p) { let s = 0, threats = 0; for (const [dr, dc] of D) { const [c, o] = lineInfo(b, i, p, dr, dc); const v = VAL(c, o); if (v >= 2e4) threats++; s += v; } return s + (threats >= 2 ? 2e5 : 0); }
    function winLine(b, i) { const p = b[i]; for (const [dr, dc] of D) { const cells = [i]; for (const s of [1, -1]) { let r = (i / N | 0) + dr * s, c = (i % N) + dc * s; while (inb(r, c) && b[r * N + c] === p) { cells.push(r * N + c); r += dr * s; c += dc * s; } } if (cells.length >= 5) return cells; } return null; }
    function candidates(b) { const out = []; for (let i = 0; i < N * N; i++) { if (b[i]) continue; const r = i / N | 0, c = i % N; let near = false; for (let dr = -2; dr <= 2 && !near; dr++) for (let dc = -2; dc <= 2; dc++) if (inb(r + dr, c + dc) && b[(r + dr) * N + c + dc]) { near = true; break; } if (near) out.push(i); } return out.length ? out : [112]; }
    function ai() {
      const cs = candidates(b); let best = cs[0], bv = -1;
      for (const i of cs) {
        let v = cellScore(b, i, -1) * (lvl === 2 ? 1.15 : 1) + cellScore(b, i, 1) * (lvl === 0 ? 0.5 : 1);
        if (lvl === 2 && v < 5e5) { // look one step ahead: penalise moves that leave the player a winning reply
          b[i] = -1; let worst = 0; for (const j of candidates(b)) { const t = cellScore(b, j, 1); if (t > worst) worst = t; } b[i] = 0; v -= worst * 0.35;
        }
        if (lvl === 0) v *= 0.6 + Math.random() * 0.8;
        if (v > bv) { bv = v; best = i; }
      }
      return best;
    }
    const $ = ctx.html(`<div class="gm"><div class="gm-g" id="g"></div></div>`);
    function draw(win) { $("#g").innerHTML = b.map((v, i) => `<button data-i="${i}" class="${v ? "s " + (v === 1 ? "p" : "a") : ""} ${i === last ? "last" : ""} ${win && win.includes(i) ? "win" : ""}" aria-label="Point ${i}"></button>`).join(""); ctx.score(moves); ctx.status(over ? "" : busy ? "Computer is thinking…" : "Your turn. You are <b>dark</b>."); }
    function check(i) { const w = winLine(b, i); if (w) { over = true; draw(w); const me = b[i] === 1; ctx.after(800, () => ctx.over({ title: me ? "You win!" : "Computer wins", text: me ? `Five in a row in ${moves} moves.` : "It made five in a row.", win: me })); return true; } if (b.every((x) => x)) { over = true; draw(); ctx.over({ title: "Draw", win: false }); return true; } return false; }
    ctx.on($("#g"), "click", (e) => { const t = e.target.closest("[data-i]"); if (!t || busy || over) return; const i = +t.dataset.i; if (b[i]) return; b[i] = 1; last = i; moves++; ctx.beep(600, 0.05); draw(); if (check(i)) return; busy = true; draw(); ctx.after(200, () => { const m = ai(); b[m] = -1; last = m; ctx.beep(420, 0.05); busy = false; draw(); check(m); }); });
    draw();
  },
});
