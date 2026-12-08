GK.register("reaction", {
  scoreLabel: "Average",
  howto: `<p>Tap the panel (or press Space) to start. Wait for it to turn <b>blue</b>, then tap as fast as you can.</p><p>Tap too early and that round doesn't count. Five rounds make one score: your average time.</p>`,
  init(ctx) {
    ctx.css(`.rx{width:100%;height:min(60vh,380px);border-radius:20px;display:grid;place-items:center;text-align:center;color:#fff;font-weight:800;cursor:pointer;transition:background .15s;user-select:none}
      .rx h3{font-size:clamp(26px,6vw,42px);letter-spacing:-.03em}.rx p{font-weight:600;opacity:.8;margin-top:6px}.rx.idle{background:#0E0E10}.rx.wait{background:#3A3E4B}.rx.go{background:#3D2EFF}.rx.early{background:#E5484D}
      .rx-res{display:flex;justify-content:center;gap:.5rem;margin-top:.9rem;flex-wrap:wrap}`);
    const $ = ctx.html(`<div class="rx idle" id="p"><div><h3 id="h">Tap to start</h3><p id="s">Five rounds. Wait for blue.</p></div></div><div class="rx-res" id="r"></div>`);
    let state = "idle", t0 = 0, times = [], timer = null;
    const set = (cls, h, s) => { $("#p").className = "rx " + cls; $("#h").textContent = h; $("#s").textContent = s; };
    const showRes = () => { $("#r").innerHTML = times.map((t, i) => `<span class="tg-chip">#${i + 1} ${t} ms</span>`).join(""); };
    function arm() { state = "wait"; set("wait", "Wait for blue…", "Don't tap yet"); timer = ctx.after(1200 + Math.random() * 2800, () => { state = "go"; t0 = performance.now(); set("go", "TAP!", ""); ctx.beep(880, 0.06); }); }
    function hit() {
      if (state === "idle" || state === "done") { if (state === "done") { times = []; showRes(); } arm(); return; }
      if (state === "wait") { clearTimeout(timer); state = "early"; set("early", "Too soon!", "Tap to try that round again"); ctx.beep(160, 0.2, "square", 0.03); return; }
      if (state === "early") { arm(); return; }
      if (state === "go") { const ms = Math.round(performance.now() - t0); times.push(ms); showRes(); ctx.score(ms + " ms");
        if (times.length >= 5) { state = "done"; const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length); set("idle", avg + " ms", "Your average. Tap to go again.");
          ctx.over({ title: "Your reaction time", big: avg + " ms", text: avg < 220 ? "Lightning fast." : avg < 300 ? "Faster than most people." : "Keep practising, you'll get quicker.", score: avg }); }
        else { state = "between"; set("idle", ms + " ms", `Round ${times.length} of 5. Tap for the next one.`); } return; }
      if (state === "between") arm();
    }
    ctx.on($("#p"), "pointerdown", (e) => { e.preventDefault(); hit(); });
    ctx.keys((e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); hit(); } });
  },
});
