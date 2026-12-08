GK.register("mastermind", {
  scoreLabel: "Tries",
  howto: `<p>The computer has hidden a code of 4 colours. Colours can repeat.</p><ul><li>Tap colours to fill your guess, then press <b>Check</b>.</li><li>A <b>dark pin</b> means a right colour in the right place.</li><li>A <b>white pin</b> means a right colour in the wrong place.</li></ul><p>Crack the code within 10 tries.</p>`,
  init(ctx) {
    const COLS = ["#3D2EFF", "#DDFF4A", "#E5484D", "#1F8A4C", "#0E0E10", "#9B6BFF"], NAMES = ["Blue", "Yellow", "Red", "Green", "Black", "Purple"];
    ctx.css(`.mm{width:min(100%,420px);margin:0 auto}.mm-row{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:12px}.mm-row.cur{background:#F2F4FB}
      .mm-n{width:20px;font-size:12px;font-weight:800;color:#9A9DA6}.mm-pegs{display:flex;gap:8px;flex:1}.mm-peg{width:clamp(30px,8vw,40px);aspect-ratio:1;border-radius:50%;background:#E8E9EE;box-shadow:inset 0 2px 3px rgba(0,0,0,.12)}
      .mm-peg.f{box-shadow:inset 0 -3px 0 rgba(0,0,0,.2),0 2px 4px rgba(0,0,0,.15)}.mm-keys{display:grid;grid-template-columns:repeat(2,10px);gap:4px}.mm-keys i{width:10px;height:10px;border-radius:50%;background:#E8E9EE}.mm-keys i.b{background:#0E0E10}.mm-keys i.w{background:#fff;box-shadow:0 0 0 1.5px #0E0E10}
      .mm-pal{display:flex;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap}.mm-pal button{width:46px;height:46px;border-radius:50%;box-shadow:inset 0 -4px 0 rgba(0,0,0,.2);transition:transform .1s}.mm-pal button:hover{transform:scale(1.08)}`);
    const secret = Array.from({ length: 4 }, () => ctx.rand(0, 5)), rows = [];
    let cur = [], over = false;
    const $ = ctx.html(`<div class="mm"><div id="rows"></div><div class="mm-pal" id="pal">${COLS.map((c, i) => `<button data-c="${i}" style="background:${c}" aria-label="${NAMES[i]}"></button>`).join("")}</div>
      <div class="tg-row mt-3"><button class="tg-btn" id="del"><i class="fa-solid fa-delete-left"></i>Back</button><button class="tg-btn pri" id="chk"><i class="fa-solid fa-check"></i>Check</button></div></div>`);
    function score(g) { let b = 0, w = 0; const s = secret.slice(), gg = g.slice(); for (let i = 0; i < 4; i++) if (gg[i] === s[i]) { b++; s[i] = gg[i] = -1; } for (let i = 0; i < 4; i++) if (gg[i] >= 0) { const j = s.indexOf(gg[i]); if (j >= 0) { w++; s[j] = -1; } } return [b, w]; }
    function draw(reveal) {
      let h = "";
      for (let r = 0; r < 10; r++) { const row = rows[r], isCur = r === rows.length && !over, g = row ? row.g : isCur ? cur : [];
        const keys = row ? [...Array(row.b).fill("b"), ...Array(row.w).fill("w")] : [];
        h += `<div class="mm-row ${isCur ? "cur" : ""}"><span class="mm-n">${r + 1}</span><div class="mm-pegs">${[0, 1, 2, 3].map((k) => g[k] != null ? `<span class="mm-peg f" style="background:${COLS[g[k]]}"></span>` : `<span class="mm-peg"></span>`).join("")}</div><div class="mm-keys">${[0, 1, 2, 3].map((k) => `<i class="${keys[k] || ""}"></i>`).join("")}</div></div>`; }
      if (reveal) h += `<div class="mm-row" style="background:#F4FFD1"><span class="mm-n"><i class="fa-solid fa-key"></i></span><div class="mm-pegs">${secret.map((c) => `<span class="mm-peg f" style="background:${COLS[c]}"></span>`).join("")}</div></div>`;
      $("#rows").innerHTML = h; ctx.score(rows.length); ctx.status(over ? "" : `Try <b>${rows.length + 1}</b> of 10`);
    }
    ctx.on($("#pal"), "click", (e) => { const t = e.target.closest("[data-c]"); if (!t || over || cur.length >= 4) return; cur.push(+t.dataset.c); ctx.beep(400 + cur.length * 80, 0.04); draw(); });
    ctx.on($("#del"), "click", () => { cur.pop(); draw(); });
    ctx.on($("#chk"), "click", () => { if (over) return; if (cur.length < 4) { $("#rows").querySelector(".cur").classList.add("tg-shake"); return; }
      const [b, w] = score(cur); rows.push({ g: cur, b, w }); cur = []; ctx.beep(b === 4 ? 880 : 520, 0.08);
      if (b === 4) { over = true; draw(true); return ctx.after(400, () => ctx.over({ title: "Code cracked!", text: `In ${rows.length} ${rows.length === 1 ? "try" : "tries"}.`, score: rows.length, win: true })); }
      if (rows.length >= 10) { over = true; draw(true); return ctx.after(400, () => ctx.over({ title: "Out of tries", text: "The code is shown at the bottom.", win: false })); }
      draw(); });
    ctx.keys((e) => { const n = +e.key; if (n >= 1 && n <= 6) $("#pal").querySelector(`[data-c="${n - 1}"]`).click(); if (e.key === "Enter") $("#chk").click(); if (e.key === "Backspace") $("#del").click(); });
    draw();
  },
});
