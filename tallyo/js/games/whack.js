GK.register("whack", {
  howto: `<p>Moles pop up from the holes. Tap or click them before they hide. Keys 1 to 9 also work (laid out like a phone keypad).</p><p>Golden moles are worth 3. Don't hit the blue ones wearing helmets, they cost you a point. You have 45 seconds and the moles get quicker.</p>`,
  init(ctx) {
    ctx.css(`.wm{width:min(100%,460px);margin:0 auto;display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(10px,3vw,20px);padding:clamp(14px,3vw,24px);background:linear-gradient(180deg,#9FD08A,#74B35F);border-radius:24px;cursor:crosshair}
      .wm button{position:relative;aspect-ratio:1;overflow:hidden;border-radius:50%/42%}.wm .hole{position:absolute;left:6%;right:6%;bottom:6%;height:34%;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#2D1B0E,#4A2F18 70%)}
      .wm .mole{position:absolute;left:18%;right:18%;bottom:-70%;height:72%;border-radius:50% 50% 40% 40%;background:radial-gradient(circle at 50% 30%,#A0703F,#7A4F26 70%);transition:bottom .12s ease-out}.wm .up .mole{bottom:14%}
      .wm .mole::before,.wm .mole::after{content:"";position:absolute;top:28%;width:12%;height:14%;border-radius:50%;background:#0E0E10}.wm .mole::before{left:28%}.wm .mole::after{right:28%}
      .wm .mole i{position:absolute;left:38%;right:38%;top:46%;height:13%;border-radius:50%;background:#E58A8C}.wm .gold .mole{background:radial-gradient(circle at 50% 30%,#FFE08A,#F5A623 70%)}.wm .helm .mole{background:radial-gradient(circle at 50% 30%,#8FA8FF,#3D2EFF 70%)}
      .wm .helm .mole b{position:absolute;inset:-6% 4% 64% 4%;border-radius:50% 50% 8px 8px;background:#0E0E10}.wm .hit .mole{filter:brightness(1.6);transform:scaleY(.8)}
      .wm .lip{position:absolute;left:4%;right:4%;bottom:2%;height:14%;border-radius:50%;background:#5C9A49;z-index:2}`);
    const $ = ctx.html(`<div class="wm" id="g">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}" aria-label="Hole ${i + 1}"><span class="hole"></span><span class="mole"><b></b><i></i></span><span class="lip"></span></button>`).join("")}</div>`);
    const holes = [...$("#g").children], state = Array(9).fill(null);
    let score = 0, t = 45, over = false, combo = 0;
    function pop() { if (over) return; const free = state.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0); if (free.length) { const i = ctx.pick(free), r = Math.random(), kind = r < 0.12 ? "gold" : r < 0.27 ? "helm" : "mole", life = Math.max(0.45, 1.25 - (45 - t) * 0.018);
        state[i] = { kind, until: performance.now() + life * 1000 }; holes[i].className = "up " + (kind === "mole" ? "" : kind); }
      ctx.after(Math.max(260, 750 - (45 - t) * 11) * (0.6 + Math.random() * 0.6), pop); }
    function whack(i) { if (over) return; const s = state[i]; if (!s) { combo = 0; return; } state[i] = null; holes[i].classList.add("hit");
      if (s.kind === "helm") { score = Math.max(0, score - 1); combo = 0; ctx.beep(160, 0.15, "square", 0.03); } else { combo++; score += s.kind === "gold" ? 3 : 1; ctx.beep(s.kind === "gold" ? 990 : 520 + Math.min(combo, 8) * 40, 0.06, "square", 0.03); }
      ctx.score(score); ctx.after(160, () => { holes[i].className = ""; }); }
    ctx.on($("#g"), "pointerdown", (e) => { const b = e.target.closest("[data-i]"); if (b) { e.preventDefault(); whack(+b.dataset.i); } });
    const KEYMAP = { 7: 0, 8: 1, 9: 2, 4: 3, 5: 4, 6: 5, 1: 6, 2: 7, 3: 8 };
    ctx.keys((e) => { if (KEYMAP[e.key] != null) whack(KEYMAP[e.key]); });
    ctx.every(50, () => { if (over) return; const now = performance.now(); state.forEach((s, i) => { if (s && now > s.until) { state[i] = null; holes[i].className = ""; } }); t -= 0.05;
      ctx.status(`<b>${Math.ceil(Math.max(0, t))}s</b> left${combo >= 3 ? ` · combo ×${combo}` : ""}`);
      if (t <= 0) { over = true; holes.forEach((h) => (h.className = "")); ctx.over({ title: "Time's up!", big: score + " points", score }); } });
    ctx.score(0); ctx.after(500, pop); ctx.after(1200, pop);
  },
});
