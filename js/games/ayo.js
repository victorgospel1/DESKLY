/* Ayo (Oware abapa rules). Pits 0-5 are yours (left to right), 6-11 the computer's (right to left on screen). */
GK.register("ayo", {
  scoreLabel: "Seeds",
  howto: `<p>Ayo is played across West Africa (Oware, Ayò Olópón). You own the bottom row of six pits.</p><h4>Your turn</h4><ul><li>Tap one of your pits. Its seeds are sown one by one, anticlockwise.</li><li>If your last seed lands in the computer's row and makes 2 or 3 seeds, you capture them, plus any 2s and 3s just before it.</li><li>A pit with 12 or more seeds skips its own pit when sowing.</li><li>If the computer has no seeds, you must give it some if you can.</li></ul><p>First to 25 seeds wins. 24 each is a draw.</p>`,
  async init(ctx) {
    const depth = await ctx.menu({ title: "Ayo", text: "Choose the computer's strength.", options: [{ label: "Easy", value: 1, icon: "fa-seedling" }, { label: "Medium", value: 4, icon: "fa-leaf" }, { label: "Hard", value: 7, icon: "fa-tree" }] });
    ctx.css(`.ay-wrap{width:min(100%,700px);margin:0 auto;background:linear-gradient(180deg,#8B5A2B,#6E431D);border-radius:28px;padding:clamp(10px,2vw,18px);display:grid;grid-template-columns:auto 1fr auto;gap:clamp(6px,1.4vw,14px);align-items:center;box-shadow:inset 0 2px 0 rgba(255,255,255,.15),0 18px 40px -20px rgba(60,30,0,.6)}
      .ay-rows{display:grid;gap:clamp(6px,1.4vw,14px)}.ay-row{display:grid;grid-template-columns:repeat(6,1fr);gap:clamp(5px,1.2vw,12px)}
      .ay-pit{position:relative;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 40%,#4A2C10,#5E3815 70%);box-shadow:inset 0 6px 12px rgba(0,0,0,.45),0 1px 0 rgba(255,255,255,.12);display:grid;place-items:center;transition:transform .15s}
      .ay-pit.mine:not([disabled]):hover{transform:translateY(-2px);box-shadow:inset 0 6px 12px rgba(0,0,0,.45),0 0 0 3px #DDFF4A}.ay-pit[disabled]{cursor:default}
      .ay-pit.hl{box-shadow:inset 0 6px 12px rgba(0,0,0,.45),0 0 0 3px rgba(255,255,255,.7)}.ay-pit.cap{animation:ayCap .5s}
      @keyframes ayCap{50%{background:#DDFF4A}}
      .ay-n{position:absolute;bottom:-2px;right:-2px;min-width:22px;height:22px;padding:0 5px;border-radius:999px;background:#F4FFD1;color:#5E3815;font-size:11px;font-weight:800;display:grid;place-items:center}
      .ay-seeds{position:absolute;inset:16%;}.ay-seeds i{position:absolute;width:22%;height:22%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F4EBD9,#BFA77A);box-shadow:0 1px 1px rgba(0,0,0,.4)}
      .ay-store{width:clamp(46px,9vw,74px);height:100%;min-height:120px;border-radius:999px;background:radial-gradient(circle at 50% 40%,#4A2C10,#5E3815 70%);box-shadow:inset 0 6px 12px rgba(0,0,0,.45);display:grid;place-items:center;color:#F4FFD1;font-weight:800;font-size:clamp(16px,3vw,24px);text-align:center;line-height:1.1}
      .ay-store small{display:block;font-size:10px;font-weight:700;opacity:.7}`);
    let pits = Array(12).fill(4), store = [0, 0], turn = 0, busy = false, over = false;
    const $ = ctx.html(`<div class="ay-wrap"><div class="ay-store" id="s1"></div><div class="ay-rows"><div class="ay-row" id="top"></div><div class="ay-row" id="bot"></div></div><div class="ay-store" id="s0"></div></div>`);
    const side = (p) => (p === 0 ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11]);
    // returns {pits, gained, last, caps}
    function sow(P, i, who) {
      const p = P.slice(); let n = p[i], j = i; p[i] = 0; const path = [];
      while (n) { j = (j + 1) % 12; if (j === i) continue; p[j]++; n--; path.push(j); }
      let gained = 0; const caps = [];
      const oppS = side(1 - who);
      if (oppS.includes(j)) {
        const trial = p.slice(); let k = j, g = 0; const cs = [];
        while (oppS.includes(k) && (trial[k] === 2 || trial[k] === 3)) { g += trial[k]; cs.push(k); trial[k] = 0; k = (k + 11) % 12; }
        // grand slam: capturing everything is not allowed, so no capture
        if (g && oppS.some((x) => trial[x] > 0)) { for (const c of cs) p[c] = 0; gained = g; caps.push(...cs); }
      }
      return { pits: p, gained, path, caps };
    }
    function legal(P, who) {
      const mine = side(who).filter((i) => P[i] > 0);
      const oppEmpty = side(1 - who).every((i) => P[i] === 0);
      if (!oppEmpty) return mine;
      const feeding = mine.filter((i) => side(1 - who).some((x) => sow(P, i, who).pits[x] > 0));
      return feeding;
    }
    function minimax(P, S, who, d, a, b) {
      const ms = legal(P, who);
      if (S[0] > 24 || S[1] > 24 || !ms.length || d === 0) {
        let s0 = S[0], s1 = S[1];
        if (!ms.length) { const rest = P.reduce((x, y) => x + y, 0); if (who === 0) s1 += rest; else s0 += rest; }
        return (s1 - s0) * 10 + (d === 0 ? side(1).reduce((x, i) => x + P[i], 0) * 0.5 - side(0).reduce((x, i) => x + P[i], 0) * 0.5 : 0);
      }
      if (who === 1) { let v = -1e9; for (const m of ms) { const r = sow(P, m, 1); const S2 = [S[0], S[1] + r.gained]; v = Math.max(v, minimax(r.pits, S2, 0, d - 1, a, b)); a = Math.max(a, v); if (a >= b) break; } return v; }
      let v = 1e9; for (const m of ms) { const r = sow(P, m, 0); const S2 = [S[0] + r.gained, S[1]]; v = Math.min(v, minimax(r.pits, S2, 1, d - 1, a, b)); b = Math.min(b, v); if (a >= b) break; } return v;
    }
    const seedsHTML = (n) => { const k = Math.min(n, 14); let h = ""; for (let s = 0; s < k; s++) { const ang = s * 2.4, rad = s ? 18 + (s % 4) * 8 : 0; h += `<i style="left:${39 + Math.cos(ang) * rad}%;top:${39 + Math.sin(ang) * rad}%"></i>`; } return h; };
    function draw(hl = -1, caps = []) {
      const can = !busy && !over && turn === 0 ? legal(pits, 0) : [];
      const pit = (i) => `<button class="ay-pit ${i < 6 ? "mine" : ""} ${hl === i ? "hl" : ""} ${caps.includes(i) ? "cap" : ""}" data-i="${i}" ${can.includes(i) ? "" : "disabled"} aria-label="Pit with ${pits[i]} seeds"><span class="ay-seeds">${seedsHTML(pits[i])}</span><span class="ay-n">${pits[i]}</span></button>`;
      $("#top").innerHTML = [11, 10, 9, 8, 7, 6].map(pit).join("");
      $("#bot").innerHTML = [0, 1, 2, 3, 4, 5].map(pit).join("");
      $("#s0").innerHTML = `<div><small>You</small>${store[0]}</div>`; $("#s1").innerHTML = `<div><small>CPU</small>${store[1]}</div>`;
      ctx.score(store[0] + " v " + store[1]);
      ctx.status(over ? "" : busy ? (turn === 1 ? "Computer is sowing…" : "Sowing…") : "Your turn. Tap one of your pits.");
    }
    async function move(i, who) {
      busy = true; turn = who;
      const r = sow(pits, i, who);
      let n = pits[i]; pits[i] = 0; draw();
      for (const j of r.path) { await ctx.wait(n > 12 ? 70 : 140); pits[j]++; ctx.beep(500 + j * 25, 0.04, "sine", 0.02); draw(j); }
      if (r.gained) { await ctx.wait(200); draw(-1, r.caps); await ctx.wait(350); r.caps.forEach((c) => (pits[c] = 0)); store[who] += r.gained; ctx.beep(780, 0.15, "triangle"); }
      pits = r.pits; turn = 1 - who; busy = false; draw();
      if (finished()) return;
      if (turn === 1) { busy = true; draw(); await ctx.wait(450); const best = aiPick(); if (best != null) move(best, 1); }
    }
    function aiPick() {
      const ms = legal(pits, 1); if (!ms.length) return null;
      let best = ms[0], bv = -1e9;
      for (const m of ctx.shuffle(ms.slice())) { const r = sow(pits, m, 1); const v = minimax(r.pits, [store[0], store[1] + r.gained], 0, depth - 1, -1e9, 1e9); if (v > bv) { bv = v; best = m; } }
      return best;
    }
    function finished() {
      const ms = legal(pits, turn);
      if (store[0] > 24 || store[1] > 24 || !ms.length) {
        if (!ms.length) { const rest = pits.reduce((a, b) => a + b, 0); store[1 - turn] += rest; pits = pits.map(() => 0); }
        over = true; draw();
        const w = store[0] > store[1];
        ctx.after(500, () => ctx.over({ title: store[0] === store[1] ? "Draw" : w ? "You win!" : "Computer wins", text: `Final seeds: you ${store[0]}, computer ${store[1]}.`, win: store[0] === store[1] ? false : w }));
        return true;
      }
      return false;
    }
    ctx.el.onclick = (e) => { const b = e.target.closest(".ay-pit[data-i]"); if (!b || b.disabled || busy || over) return; move(+b.dataset.i, 0); };
    ctx.cleanup(() => (ctx.el.onclick = null));
    draw();
  },
});
