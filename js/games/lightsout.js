GK.register("lightsout", {
  scoreLabel: "Level",
  howto: `<p>Pressing a light flips it and the lights directly above, below, left and right of it.</p><p>Turn every light off to clear the level. Each level starts with more lights scrambled. Try to finish in as few presses as you can.</p>`,
  init(ctx) {
    ctx.css(`.lo{width:min(100%,400px);margin:0 auto;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:10px;background:#0E0E10;border-radius:20px}
      .lo button{aspect-ratio:1;border-radius:14px;background:#2A2D38;transition:background .2s,box-shadow .2s,transform .1s}.lo button:active{transform:scale(.94)}
      .lo button.on{background:radial-gradient(circle at 50% 40%,#FFE9A8,#DDFF4A 70%);box-shadow:0 0 22px rgba(221,255,74,.55)}`);
    let level = 1, b, presses, over = false, par;
    const $ = ctx.html(`<div class="lo" id="b"></div><div class="tg-row mt-4"><span class="tg-chip" id="info"></span><button class="tg-btn" id="reset"><i class="fa-solid fa-rotate"></i>Reset level</button></div>`);
    const flip = (bd, i) => { const r = i / 5 | 0, c = i % 5; for (const [dr, dc] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 5 && cc >= 0 && cc < 5) bd[rr * 5 + cc] ^= 1; } };
    let start;
    function newLevel() { b = Array(25).fill(0); const picks = new Set(); par = Math.min(3 + level * 2, 15); while (picks.size < par) picks.add(ctx.rand(0, 24)); picks.forEach((i) => flip(b, i)); if (b.every((x) => !x)) flip(b, 12); start = b.slice(); presses = 0; draw(); }
    function draw() { $("#b").innerHTML = b.map((v, i) => `<button data-i="${i}" class="${v ? "on" : ""}" aria-label="Light ${i + 1} ${v ? "on" : "off"}"></button>`).join(""); ctx.score(level); $("#info").textContent = `Presses: ${presses} · Target: ${par} or fewer`; }
    ctx.on($("#b"), "click", (e) => { const t = e.target.closest("[data-i]"); if (!t || over) return; flip(b, +t.dataset.i); presses++; ctx.beep(b[+t.dataset.i] ? 700 : 420, 0.04); draw();
      if (b.every((x) => !x)) { ctx.beep(880, 0.25, "triangle"); ctx.score(level); const L = level; ctx.over({ title: `Level ${L} cleared`, text: presses <= par ? `In ${presses} presses. Nice and efficient.` : `In ${presses} presses.`, score: L, win: true, extra: '<button class="tg-opt main" data-x="next"><i class="fa-solid fa-forward"></i>Next level</button>', onExtra: () => { level++; newLevel(); } }); } });
    ctx.on($("#reset"), "click", () => { b = start.slice(); presses = 0; draw(); });
    newLevel();
  },
});
