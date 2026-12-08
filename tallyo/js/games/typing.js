GK.register("typing", {
  scoreLabel: "WPM",
  howto: `<p>Start typing the words shown. The clock starts on your first key.</p><ul><li>Press <b>Space</b> after each word.</li><li>Correct words turn blue, mistakes turn red.</li></ul><p>Your score is words per minute, counting only correct characters.</p>`,
  async init(ctx) {
    await ctx.need("words");
    const secs = await ctx.menu({ title: "Typing Speed", text: "How long a test?", cols: true, options: [{ label: "15 seconds", value: 15 }, { label: "30 seconds", value: 30 }, { label: "60 seconds", value: 60, main: true }, { label: "2 minutes", value: 120 }] });
    ctx.css(`.ty{width:min(100%,680px);margin:0 auto}.ty-box{position:relative;border-radius:16px;background:#F5F5F3;padding:18px 20px;height:150px;overflow:hidden;font-size:clamp(18px,3.4vw,24px);line-height:1.65;font-weight:600;color:#9A9DA6;cursor:text}
      .ty-box.focus{box-shadow:0 0 0 3px rgba(61,46,255,.2)}.ty-inner{transition:transform .2s}.ty-w{display:inline-block;margin-right:.45em;border-radius:6px}.ty-w.cur{color:#0E0E10;background:#fff;box-shadow:0 0 0 4px #fff}.ty-w.ok{color:#3D2EFF}.ty-w.bad{color:#E5484D;text-decoration:underline}
      .ty-w .x{color:#E5484D}.ty-w .y{color:#0E0E10}.ty-in{position:absolute;opacity:0;pointer-events:none;left:0;top:0;width:1px;height:1px}
      .ty-stats{display:flex;justify-content:center;gap:.6rem;margin-top:12px;flex-wrap:wrap}`);
    const words = Array.from({ length: 260 }, () => ctx.pick(TG_WORDS.common));
    let i = 0, typed = [], cur = "", t0 = 0, over = false, okChars = 0, allChars = 0;
    const $ = ctx.html(`<div class="ty"><div class="ty-box" id="box"><div class="ty-inner" id="in"></div><input id="inp" class="ty-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type here"></div>
      <div class="ty-stats"><span class="tg-chip" id="tm"></span><span class="tg-chip" id="wp"></span><span class="tg-chip" id="ac"></span></div><p class="text-center text-[12.5px] text-muted mt-2" id="hint">Click the box and start typing.</p></div>`);
    const inp = $("#inp");
    function draw() {
      $("#in").innerHTML = words.map((w, k) => { if (k < i) return `<span class="ty-w ${typed[k] === w ? "ok" : "bad"}">${w}</span>`;
        if (k === i) { let h = ""; for (let c = 0; c < Math.max(w.length, cur.length); c++) { const a = cur[c], b = w[c]; h += a == null ? b : a === b ? `<span class="y">${b}</span>` : `<span class="x">${b ?? a}</span>`; } return `<span class="ty-w cur" id="cw">${h}</span>`; }
        return k < i + 80 ? `<span class="ty-w">${w}</span>` : ""; }).join("");
      const cw = $("#cw"); if (cw) { const top = cw.offsetTop; $("#in").style.transform = `translateY(${-Math.max(0, top - 6)}px)`; }
      stats();
    }
    const elapsed = () => (t0 ? Math.min(secs, (performance.now() - t0) / 1000) : 0);
    function stats() { const e = elapsed(), wpm = e > 1 ? Math.round(okChars / 5 / (e / 60)) : 0, acc = allChars ? Math.round((okChars / allChars) * 100) : 100;
      $("#tm").innerHTML = `<i class="fa-regular fa-clock"></i>${Math.ceil(secs - e)}s`; $("#wp").textContent = wpm + " wpm"; $("#ac").textContent = acc + "% accuracy"; ctx.score(wpm); return { wpm, acc }; }
    function finish() { over = true; inp.blur(); const { wpm, acc } = stats(); ctx.over({ title: "Time!", big: wpm + " wpm", text: `${acc}% accuracy · ${i} words typed`, score: wpm }); }
    const focus = () => { if (!over) { inp.focus(); $("#box").classList.add("focus"); $("#hint").textContent = "Keep going…"; } };
    ctx.on($("#box"), "click", focus);
    ctx.on(inp, "blur", () => $("#box").classList.remove("focus"));
    ctx.on(inp, "input", () => {
      if (over) return; if (!t0) { t0 = performance.now(); }
      const v = inp.value;
      if (v.endsWith(" ")) { const w = v.trim(); if (!w) { inp.value = ""; return; } typed[i] = w; const target = words[i];
        allChars += Math.max(w.length, target.length) + 1; if (w === target) { okChars += w.length + 1; ctx.beep(640, 0.02, "sine", 0.012); } else { for (let c = 0; c < Math.min(w.length, target.length); c++) if (w[c] === target[c]) okChars++; ctx.beep(220, 0.04, "square", 0.012); }
        i++; cur = ""; inp.value = ""; }
      else cur = v;
      draw();
    });
    ctx.every(200, () => { if (t0 && !over) { stats(); if (elapsed() >= secs) finish(); } });
    draw(); ctx.after(100, focus);
  },
});
