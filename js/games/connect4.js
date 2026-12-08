GK.register("connect4", {
  scoreLabel: "Moves",
  howto: `<p>Tap a column to drop your disc. Discs fall to the lowest free space.</p><p>Line up four of your discs in a row, column or diagonal to win. Block the computer from doing the same.</p>`,
  async init(ctx) {
    const depth = await ctx.menu({ title: "Connect Four", text: "Choose the computer's strength.", options: [{ label: "Easy", value: 2, icon: "fa-seedling" }, { label: "Medium", value: 4, icon: "fa-grip-vertical" }, { label: "Hard", value: 7, icon: "fa-crown" }] });
    ctx.css(`.c4{width:min(100%,560px);margin:0 auto;background:#3D2EFF;border-radius:20px;padding:clamp(6px,1.5vw,12px);display:grid;grid-template-columns:repeat(7,1fr);gap:clamp(4px,1vw,8px);box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),0 18px 40px -20px rgba(61,46,255,.6)}
      .c4 button{position:relative;aspect-ratio:1;border-radius:50%;background:#EEF1FB;box-shadow:inset 0 4px 6px rgba(0,0,0,.25);overflow:hidden}
      .c4 .col-h{background:#DDE5FF}.c4 i{position:absolute;inset:6%;border-radius:50%;animation:c4drop .35s cubic-bezier(.5,0,.7,1.3)}
      .c4 i.p{background:radial-gradient(circle at 35% 30%,#FFE08A,#DDFF4A 60%,#E5A800);box-shadow:inset 0 -3px 0 rgba(0,0,0,.15)}.c4 i.a{background:radial-gradient(circle at 35% 30%,#4A4E5C,#0E0E10 60%);box-shadow:inset 0 -3px 0 rgba(255,255,255,.08)}
      .c4 i.win{box-shadow:0 0 0 4px #fff;animation:c4pulse .8s infinite alternate}@keyframes c4drop{from{transform:translateY(-600%)}}@keyframes c4pulse{to{transform:scale(.85)}}`);
    const R = 6, C = 7; let g = Array(R * C).fill(0), turn = 1, over = false, busy = false, moves = 0, hover = -1, lastI = -1;
    const at = (b, r, c) => b[r * C + c];
    const drop = (b, c) => { for (let r = R - 1; r >= 0; r--) if (!b[r * C + c]) return r; return -1; };
    function lines(b) { const out = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const cells = []; for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= R || cc < 0 || cc >= C) break; cells.push(rr * C + cc); } if (cells.length === 4) out.push(cells); } return out; }
    const LINES = lines(g);
    const winner = (b) => { for (const L of LINES) { const v = b[L[0]]; if (v && L.every((i) => b[i] === v)) return { v, L }; } return null; };
    function score(b) { let s = 0; for (let r = 0; r < R; r++) if (b[r * C + 3] === 2) s += 4; else if (b[r * C + 3] === 1) s -= 4;
      for (const L of LINES) { let a = 0, p = 0; for (const i of L) { if (b[i] === 2) a++; else if (b[i] === 1) p++; } if (a && p) continue; if (a === 3) s += 6; else if (a === 2) s += 2; if (p === 3) s -= 8; else if (p === 2) s -= 2; } return s; }
    const ORDER = [3, 2, 4, 1, 5, 0, 6];
    function nega(b, d, a, be, who) {
      const w = winner(b); if (w) return w.v === who ? 100000 + d : -100000 - d;
      if (b.every((x) => x)) return 0;
      if (!d) return who === 2 ? score(b) : -score(b);
      for (const c of ORDER) { const r = drop(b, c); if (r < 0) continue; b[r * C + c] = who; const v = -nega(b, d - 1, -be, -a, 3 - who); b[r * C + c] = 0; if (v >= be) return v; if (v > a) a = v; }
      return a;
    }
    function ai() { let best = 3, bv = -1e9; for (const c of ORDER) { const r = drop(g, c); if (r < 0) continue; g[r * C + c] = 2; const v = -nega(g, depth - 1, -1e9, -bv, 1) + (depth <= 2 ? Math.random() * 6 : 0); g[r * C + c] = 0; if (v > bv) { bv = v; best = c; } } return best; }
    const $ = ctx.html(`<div class="c4" id="b"></div>`);
    function draw(win) {
      $("#b").innerHTML = g.map((v, i) => `<button data-c="${i % C}" class="${hover === i % C && !over && turn === 1 ? "col-h" : ""}" aria-label="Column ${(i % C) + 1}">${v ? `<i class="${v === 1 ? "p" : "a"} ${win && win.L.includes(i) ? "win" : ""}" style="${i === lastI ? "" : "animation:none"}"></i>` : ""}</button>`).join("");
      ctx.score(moves); ctx.status(over ? "" : busy ? "Computer is thinking…" : "Your turn. You are <b>yellow</b>.");
    }
    function place(c, who) { const r = drop(g, c); if (r < 0) return false; g[r * C + c] = who; lastI = r * C + c; moves++; ctx.beep(who === 1 ? 520 : 380, 0.07); return true; }
    function check() {
      const w = winner(g);
      if (w) { over = true; draw(w); ctx.after(900, () => ctx.over({ title: w.v === 1 ? "You win!" : "Computer wins", text: w.v === 1 ? `Four in a row in ${moves} moves.` : "It lined up four. Try blocking earlier.", win: w.v === 1 })); return true; }
      if (g.every((x) => x)) { over = true; draw(); ctx.after(500, () => ctx.over({ title: "Draw", text: "The board is full.", win: false })); return true; }
      return false;
    }
    ctx.on($("#b"), "click", (e) => { const b = e.target.closest("[data-c]"); if (!b || over || busy) return; if (!place(+b.dataset.c, 1)) return; draw(); if (check()) return; busy = true; draw(); ctx.after(250, () => { place(ai(), 2); busy = false; draw(); check(); }); });
    ctx.on($("#b"), "mousemove", (e) => { const b = e.target.closest("[data-c]"); const c = b ? +b.dataset.c : -1; if (c !== hover) { hover = c; lastI = -1; draw(); } });
    ctx.keys((e) => { const n = +e.key; if (n >= 1 && n <= 7 && !over && !busy) { $("#b").querySelector(`[data-c="${n - 1}"]`).click(); } });
    draw();
  },
});
