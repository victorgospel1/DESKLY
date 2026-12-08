GK.register("tictactoe", {
  scoreLabel: "W · D · L",
  howto: `<p>Take turns placing your mark. Three in a row (across, down or diagonal) wins.</p><p>On Hard the computer plays perfectly, so the best you can do is a draw. On Easy it slips up.</p>`,
  async init(ctx) {
    const mode = await ctx.menu({ title: "Tic-Tac-Toe", options: [{ label: "Easy computer", value: "easy", icon: "fa-seedling" }, { label: "Hard computer", sub: "Plays perfectly", value: "hard", icon: "fa-crown" }, { label: "Two players", value: "2p", icon: "fa-user-group" }] });
    ctx.css(`.tt{width:min(100%,380px);margin:0 auto;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
      .tt button{aspect-ratio:1;border-radius:18px;background:#F5F5F3;border:1px solid #ECECE6;display:grid;place-items:center;font-size:clamp(40px,12vw,68px);font-weight:800;transition:background .15s}.tt button:hover:not(:disabled){background:#EEF1FB}
      .tt .x{color:#3D2EFF}.tt .o{color:#0E0E10}.tt .w{background:#F4FFD1;border-color:#DDFF4A}.tt span{animation:tgPop .25s}`);
    const tally = ctx.S.get("tg_ttt_" + mode, { w: 0, d: 0, l: 0 });
    let b = Array(9).fill(""), turn = "X", over = false;
    const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const win = (b) => L.find((l) => b[l[0]] && l.every((i) => b[i] === b[l[0]]));
    function mm(b, p) { const w = win(b); if (w) return b[w[0]] === "O" ? 10 : -10; if (b.every((x) => x)) return 0; let best = p === "O" ? -99 : 99; for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = p; const v = mm(b, p === "O" ? "X" : "O"); b[i] = ""; best = p === "O" ? Math.max(best, v) : Math.min(best, v); } return best; }
    function ai() { const free = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (mode === "easy" && Math.random() < 0.45) return ctx.pick(free); let bi = free[0], bv = -99; for (const i of ctx.shuffle(free)) { b[i] = "O"; const v = mm(b, "X"); b[i] = ""; if (v > bv) { bv = v; bi = i; } } return bi; }
    const $ = ctx.html(`<div class="tt" id="b"></div><div class="tg-row mt-4"><span class="tg-chip" id="t"></span></div>`);
    function draw(w) { $("#b").innerHTML = b.map((v, i) => `<button data-i="${i}" class="${w && w.includes(i) ? "w" : ""}" ${v || over ? "disabled" : ""}>${v ? `<span class="${v.toLowerCase()}">${v === "X" ? "✕" : "◯"}</span>` : ""}</button>`).join("");
      ctx.score(`${tally.w} · ${tally.d} · ${tally.l}`); $("#t").textContent = mode === "2p" ? `X wins ${tally.w} · Draws ${tally.d} · O wins ${tally.l}` : `You ${tally.w} · Draws ${tally.d} · Computer ${tally.l}`;
      ctx.status(over ? "" : mode === "2p" ? `<b>${turn}</b> to play` : turn === "X" ? "Your turn. You are <b>✕</b>." : "Computer is thinking…"); }
    function end() { const w = win(b); if (!w && !b.every((x) => x)) return false; over = true; const who = w ? b[w[0]] : null;
      if (!who) tally.d++; else if (who === "X") tally.w++; else tally.l++; ctx.S.set("tg_ttt_" + mode, tally); draw(w);
      ctx.after(700, () => ctx.over({ title: !who ? "Draw" : mode === "2p" ? who + " wins" : who === "X" ? "You win!" : "Computer wins", text: mode === "hard" && !who ? "That's the best anyone can do against perfect play." : "", win: mode === "2p" ? undefined : who === "X" ? true : false })); return true; }
    function cpu() { ctx.after(350, () => { b[ai()] = "O"; ctx.beep(380, 0.06); turn = "X"; draw(); end(); }); }
    ctx.on($("#b"), "click", (e) => { const t = e.target.closest("[data-i]"); if (!t || over) return; const i = +t.dataset.i; if (b[i]) return; if (mode !== "2p" && turn !== "X") return;
      b[i] = turn; ctx.beep(turn === "X" ? 600 : 420, 0.06); turn = turn === "X" ? "O" : "X"; draw(); if (end()) return; if (mode !== "2p") cpu(); });
    draw();
  },
});
