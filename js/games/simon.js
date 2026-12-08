GK.register("simon", {
  scoreLabel: "Length",
  howto: `<p>Watch the pads light up, then repeat the same order by tapping them (or press keys 1 to 4).</p><p>Each round adds one more step. One wrong tap and it's over.</p>`,
  init(ctx) {
    const PADS = [["#3D2EFF", "#8FA8FF", 330], ["#DDFF4A", "#FFE6A3", 392], ["#0E0E10", "#6B6F7D", 262], ["#E5484D", "#FF9A9D", 440]];
    ctx.css(`.sm{width:min(100%,380px);aspect-ratio:1;margin:0 auto;position:relative;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px;border-radius:50%;background:#EDEDE8}
      .sm button{transition:filter .1s,transform .1s;filter:saturate(.75) brightness(.92)}.sm button.lit{filter:none;transform:scale(1.03)}
      .sm button:nth-child(1){border-radius:100% 12px 12px 12px}.sm button:nth-child(2){border-radius:12px 100% 12px 12px}.sm button:nth-child(3){border-radius:12px 12px 12px 100%}.sm button:nth-child(4){border-radius:12px 12px 100% 12px}
      .sm .mid{position:absolute;inset:32%;border-radius:50%;background:#fff;box-shadow:0 0 0 10px #EDEDE8;display:grid;place-items:center;text-align:center;font-weight:800;font-size:clamp(20px,6vw,32px);pointer-events:none}.sm .mid small{display:block;font-size:11px;color:#8B8E98;font-weight:700}`);
    const $ = ctx.html(`<div class="sm" id="b">${PADS.map(([c], i) => `<button data-i="${i}" style="background:${c}" aria-label="Pad ${i + 1}"></button>`).join("")}<div class="mid"><div><span id="n">0</span><small>steps</small></div></div></div>`);
    let seq = [], pos = 0, input = false, over = false;
    const pad = (i) => $("#b").children[i];
    async function flash(i, ms = 380) { pad(i).classList.add("lit"); pad(i).style.background = PADS[i][1]; ctx.beep(PADS[i][2], ms / 1000, "triangle", 0.05); await ctx.wait(ms); pad(i).classList.remove("lit"); pad(i).style.background = PADS[i][0]; }
    async function round() { input = false; seq.push(ctx.rand(0, 3)); $("#n").textContent = seq.length - 1; ctx.status("Watch…"); await ctx.wait(600);
      const sp = Math.max(170, 420 - seq.length * 18); for (const i of seq) { await flash(i, sp); await ctx.wait(sp * 0.35); }
      pos = 0; input = true; ctx.status("Your turn. Repeat the pattern."); }
    async function press(i) { if (!input || over) return; flash(i, 220);
      if (i !== seq[pos]) { over = true; input = false; ctx.beep(120, 0.5, "sawtooth", 0.05); const n = seq.length - 1; ctx.after(500, () => ctx.over({ title: "Wrong pad", big: n + (n === 1 ? " step" : " steps"), score: n })); return; }
      pos++; if (pos === seq.length) { input = false; ctx.score(seq.length); $("#n").textContent = seq.length; await ctx.wait(500); round(); } }
    ctx.on($("#b"), "pointerdown", (e) => { const t = e.target.closest("[data-i]"); if (t) { e.preventDefault(); press(+t.dataset.i); } });
    ctx.keys((e) => { const n = +e.key; if (n >= 1 && n <= 4) press(n - 1); });
    ctx.score(0); ctx.after(400, round);
  },
});
