GK.register("math", {
  howto: `<p>You have 60 seconds. Answer each sum by typing it (or using the keypad) and pressing <b>Enter</b>.</p><p>The sums get harder as you go. Every five right in a row adds 3 seconds back on the clock. A wrong answer resets your streak.</p>`,
  async init(ctx) {
    const lvl = await ctx.menu({ title: "Math Sprint", text: "60 seconds. How many can you get?", options: [{ label: "Warm-up", sub: "Adding and taking away", value: 0, icon: "fa-seedling" }, { label: "Mixed", sub: "Includes times tables", value: 1, icon: "fa-calculator", main: true }, { label: "Tough", sub: "Bigger numbers, division too", value: 2, icon: "fa-fire" }] });
    ctx.css(`.ms2{width:min(100%,380px);margin:0 auto;text-align:center}.ms2-q{font-size:clamp(34px,9vw,54px);font-weight:800;letter-spacing:-.03em;padding:18px 0 6px}
      .ms2-a{height:64px;border-radius:16px;background:#F2F4FB;font-size:30px;font-weight:800;display:grid;place-items:center;border:2px solid transparent}.ms2-a.ok{border-color:#3D2EFF;background:#EEECFF}.ms2-a.bad{border-color:#E5484D;background:#FDECEC}
      .ms2-bar{height:8px;border-radius:999px;background:#ECECE7;overflow:hidden;margin-top:6px}.ms2-bar i{display:block;height:100%;background:#3D2EFF;transition:width .2s linear}
      .ms2-k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}.ms2-k button{height:54px;border-radius:14px;background:#F2F2EE;font-size:20px;font-weight:800}.ms2-k button:active{background:#0E0E10;color:#fff}`);
    const $ = ctx.html(`<div class="ms2"><div class="ms2-bar"><i id="bar" style="width:100%"></i></div><div class="ms2-q" id="q"></div><div class="ms2-a" id="a"></div>
      <div class="ms2-k" id="k">${["7", "8", "9", "4", "5", "6", "1", "2", "3", "−", "0", "⌫"].map((x) => `<button data-k="${x}">${x}</button>`).join("")}</div><button class="tg-btn pri w-full mt-2 !py-3" id="go">Enter</button></div>`);
    let q, ans = "", right = 0, streak = 0, t = 60, over = false;
    function next() { const n = right, hard = lvl + n / 12; let a, b, op;
      const ops = lvl === 0 ? ["+", "−"] : lvl === 1 ? ["+", "−", "×"] : ["+", "−", "×", "÷"]; op = ctx.pick(ops);
      const big = Math.round(9 + hard * 8);
      if (op === "+") { a = ctx.rand(1, big); b = ctx.rand(1, big); q = { t: `${a} + ${b}`, v: a + b }; }
      else if (op === "−") { a = ctx.rand(1, big); b = ctx.rand(1, a); q = { t: `${a} − ${b}`, v: a - b }; }
      else if (op === "×") { a = ctx.rand(2, Math.min(12, 5 + Math.round(hard * 2))); b = ctx.rand(2, 12); q = { t: `${a} × ${b}`, v: a * b }; }
      else { b = ctx.rand(2, 12); const v = ctx.rand(2, 12); q = { t: `${b * v} ÷ ${b}`, v }; }
      $("#q").textContent = q.t; ans = ""; $("#a").textContent = "?"; $("#a").className = "ms2-a"; }
    function submit() { if (over || ans === "" || ans === "-") return; const ok = +ans === q.v; $("#a").className = "ms2-a " + (ok ? "ok" : "bad");
      if (ok) { right++; streak++; if (streak % 5 === 0) t = Math.min(60, t + 3); ctx.beep(660 + Math.min(streak, 10) * 30, 0.06); } else { streak = 0; ctx.beep(180, 0.15, "square", 0.03); $("#a").textContent = q.v; }
      ctx.score(right); ctx.after(ok ? 160 : 650, next); }
    const key = (k) => { if (over) return; if (k === "⌫") ans = ans.slice(0, -1); else if (k === "−") ans = ans.startsWith("-") ? ans.slice(1) : "-" + ans; else if (ans.length < 5) ans += k; $("#a").textContent = ans || "?"; };
    ctx.on($("#k"), "click", (e) => { const b = e.target.closest("[data-k]"); if (b) key(b.dataset.k); });
    ctx.on($("#go"), "click", submit);
    ctx.keys((e) => { if (/^\d$/.test(e.key)) key(e.key); else if (e.key === "Backspace") key("⌫"); else if (e.key === "-") key("−"); else if (e.key === "Enter") { e.preventDefault(); submit(); } });
    ctx.every(100, () => { if (over) return; t -= 0.1; $("#bar").style.width = Math.max(0, (t / 60) * 100) + "%"; ctx.status(`<b>${Math.ceil(Math.max(0, t))}s</b> left · streak ${streak}${streak >= 5 ? " 🔥" : ""}`);
      if (t <= 0) { over = true; ctx.over({ title: "Time's up!", big: right + " right", score: right }); } });
    ctx.score(0); next();
  },
});
