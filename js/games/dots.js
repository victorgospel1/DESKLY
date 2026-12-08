GK.register("dots", {
  scoreLabel: "Boxes",
  howto: `<p>Take turns drawing a line between two neighbouring dots. Tap the gap between dots to draw.</p><p>Draw the fourth side of a box to claim it, and then you go again. The player with the most boxes at the end wins.</p><p>Tip: avoid drawing the third side of a box, because that hands it to your opponent.</p>`,
  async init(ctx) {
    const size = await ctx.menu({ title: "Dots & Boxes", text: "Pick a board size.", cols: true, options: [{ label: "4 × 4", value: 4 }, { label: "5 × 5", value: 5, main: true }, { label: "6 × 6", value: 6 }, { label: "7 × 7", value: 7 }] });
    const N = size; // boxes per side
    ctx.css(`.db{width:min(100%,480px);margin:0 auto;aspect-ratio:1;position:relative}.db svg{width:100%;height:100%;display:block}
      .db .ln{stroke:#E4E5EC;stroke-width:9;stroke-linecap:round;cursor:pointer;transition:stroke .15s}.db .ln:hover{stroke:#B8C6F5}.db .ln.p{stroke:#3D2EFF;cursor:default}.db .ln.a{stroke:#0E0E10;cursor:default}.db .ln.new{stroke-width:11}
      .db .bx.p{fill:#EEECFF}.db .bx.a{fill:#ECECEA}.db .dot{fill:#0E0E10}.db text{font-weight:800;font-size:22px;text-anchor:middle;dominant-baseline:central}`);
    // lines: horizontal h[r][c] r=0..N c=0..N-1, vertical v[r][c] r=0..N-1 c=0..N
    const H = Array.from({ length: N + 1 }, () => Array(N).fill(0)), V = Array.from({ length: N }, () => Array(N + 1).fill(0));
    const owner = Array.from({ length: N }, () => Array(N).fill(0));
    let turn = 1, sc = { 1: 0, 2: 0 }, over = false, last = null;
    const sides = (r, c) => (H[r][c] ? 1 : 0) + (H[r + 1][c] ? 1 : 0) + (V[r][c] ? 1 : 0) + (V[r][c + 1] ? 1 : 0);
    const allLines = () => { const out = []; for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) if (!H[r][c]) out.push(["h", r, c]); for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) if (!V[r][c]) out.push(["v", r, c]); return out; };
    const boxesOf = ([t, r, c]) => (t === "h" ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]]).filter(([a, b]) => a >= 0 && a < N && b >= 0 && b < N);
    function draw(t, r, c, who) { (t === "h" ? H : V)[r][c] = who; let got = 0; for (const [a, b] of boxesOf([t, r, c])) if (sides(a, b) === 4 && !owner[a][b]) { owner[a][b] = who; got++; } sc[who] += got; return got; }
    function undraw(t, r, c) { (t === "h" ? H : V)[r][c] = 0; for (const [a, b] of boxesOf([t, r, c])) if (owner[a][b] && sides(a, b) < 4) { sc[owner[a][b]]--; owner[a][b] = 0; } }
    // how many boxes the opponent could chain if we draw this line
    function giveaway(l) {
      const saved = { H: H.map((x) => x.slice()), V: V.map((x) => x.slice()), O: owner.map((x) => x.slice()), s: { ...sc } };
      draw(l[0], l[1], l[2], 2); let n = 0, again = true;
      while (again) { again = false; for (const m of allLines()) { if (boxesOf(m).some(([a, b]) => sides(a, b) === 3)) { n += draw(m[0], m[1], m[2], 1); again = true; break; } } }
      for (let r = 0; r <= N; r++) H[r] = saved.H[r]; for (let r = 0; r < N; r++) V[r] = saved.V[r]; for (let r = 0; r < N; r++) owner[r] = saved.O[r]; sc = saved.s;
      return n;
    }
    function aiMove() {
      const ls = ctx.shuffle(allLines());
      const take = ls.find((l) => boxesOf(l).some(([a, b]) => sides(a, b) === 3)); if (take) return take;
      const safe = ls.filter((l) => boxesOf(l).every(([a, b]) => sides(a, b) < 2)); if (safe.length) return safe[0];
      let best = ls[0], bv = 1e9; for (const l of ls) { const g = giveaway(l); if (g < bv) { bv = g; best = l; } } return best;
    }
    const S = 100, P = 30, W = N * S + P * 2;
    const $ = ctx.html(`<div class="db"><svg viewBox="0 0 ${W} ${W}" id="sv"></svg></div>`);
    function render() {
      let h = "";
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (owner[r][c]) h += `<rect class="bx ${owner[r][c] === 1 ? "p" : "a"}" x="${P + c * S + 6}" y="${P + r * S + 6}" width="${S - 12}" height="${S - 12}" rx="10"/><text x="${P + c * S + S / 2}" y="${P + r * S + S / 2}" fill="${owner[r][c] === 1 ? "#3D2EFF" : "#0E0E10"}">${owner[r][c] === 1 ? "You" : "CPU"}</text>`;
      const isNew = (t, r, c) => last && last[0] === t && last[1] === r && last[2] === c;
      for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) h += `<line class="ln ${H[r][c] === 1 ? "p" : H[r][c] === 2 ? "a" : ""} ${isNew("h", r, c) ? "new" : ""}" data-l="h,${r},${c}" x1="${P + c * S + 14}" y1="${P + r * S}" x2="${P + (c + 1) * S - 14}" y2="${P + r * S}"/>`;
      for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) h += `<line class="ln ${V[r][c] === 1 ? "p" : V[r][c] === 2 ? "a" : ""} ${isNew("v", r, c) ? "new" : ""}" data-l="v,${r},${c}" x1="${P + c * S}" y1="${P + r * S + 14}" x2="${P + c * S}" y2="${P + (r + 1) * S - 14}"/>`;
      for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) h += `<circle class="dot" cx="${P + c * S}" cy="${P + r * S}" r="7"/>`;
      $("#sv").innerHTML = h;
      ctx.score(sc[1] + " v " + sc[2]); ctx.status(over ? "" : turn === 1 ? "Your turn. Draw a line." : "Computer is drawing…");
    }
    function finished() { if (allLines().length) return false; over = true; render(); ctx.after(500, () => ctx.over({ title: sc[1] > sc[2] ? "You win!" : sc[1] < sc[2] ? "Computer wins" : "Draw", text: `Boxes: you ${sc[1]}, computer ${sc[2]}.`, win: sc[1] > sc[2] })); return true; }
    function cpu() { ctx.after(380, () => { if (over) return; const l = aiMove(); last = l; const got = draw(l[0], l[1], l[2], 2); ctx.beep(got ? 760 : 380, 0.06); render(); if (finished()) return; if (got) cpu(); else { turn = 1; render(); } }); }
    ctx.on($("#sv"), "click", (e) => { const t = e.target.closest("[data-l]"); if (!t || turn !== 1 || over) return; const [k, r, c] = t.dataset.l.split(","); if ((k === "h" ? H : V)[+r][+c]) return;
      last = [k, +r, +c]; const got = draw(k, +r, +c, 1); ctx.beep(got ? 880 : 520, 0.06); render(); if (finished()) return; if (!got) { turn = 2; render(); cpu(); } });
    void undraw; render();
  },
});
