GK.register("anagram", {
  scoreLabel: "Solved",
  howto: `<p>Unscramble the letters to make a real word. Tap the letters in order (or type) and the word is checked when it's full.</p><ul><li><b>Shuffle</b> mixes the letters again.</li><li><b>Hint</b> places the next correct letter but costs 5 seconds.</li><li><b>Skip</b> moves on (costs 3 seconds).</li></ul><p>You have 90 seconds.</p>`,
  async init(ctx) {
    await ctx.need("words");
    ctx.css(`.an{width:min(100%,520px);margin:0 auto;text-align:center}.an-slots,.an-tiles{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
      .an-slots span{width:clamp(34px,9vw,48px);height:clamp(42px,11vw,56px);border-radius:12px;background:#F2F4FB;border:2px dashed #C9D3F0;display:grid;place-items:center;font-size:24px;font-weight:800}.an-slots span.f{border-style:solid;border-color:#3D2EFF;background:#fff;color:#3D2EFF}.an-slots.bad span{border-color:#E5484D;color:#E5484D}.an-slots.good span{background:#3D2EFF;color:#fff}
      .an-tiles{margin-top:18px}.an-tiles button{width:clamp(38px,10vw,52px);height:clamp(46px,12vw,60px);border-radius:12px;background:#0E0E10;color:#fff;font-size:24px;font-weight:800;box-shadow:inset 0 -4px 0 rgba(255,255,255,.1);transition:transform .1s,opacity .15s}.an-tiles button:active{transform:scale(.92)}.an-tiles button.used{opacity:.15;pointer-events:none}`);
    const pool = ctx.shuffle(TG_WORDS.scramble.slice());
    let word, letters, picked, solved = 0, t = 90, over = false, k = 0, msg = "", msgUntil = 0;
    const $ = ctx.html(`<div class="an"><div class="an-slots" id="s"></div><div class="an-tiles" id="t"></div>
      <div class="tg-row mt-5"><button class="tg-btn" id="sh"><i class="fa-solid fa-shuffle"></i>Shuffle</button><button class="tg-btn" id="hi"><i class="fa-solid fa-lightbulb"></i>Hint</button><button class="tg-btn" id="bk"><i class="fa-solid fa-delete-left"></i>Back</button><button class="tg-btn" id="sk"><i class="fa-solid fa-forward"></i>Skip</button></div></div>`);
    function next() { word = pool[k++ % pool.length]; do { letters = ctx.shuffle(word.split("").map((ch, i) => ({ ch, i }))); } while (letters.map((x) => x.ch).join("") === word); picked = []; draw(); }
    function draw(state = "") { $("#s").className = "an-slots " + state; $("#s").innerHTML = word.split("").map((_, i) => `<span class="${picked[i] != null ? "f" : ""}">${picked[i] != null ? letters[picked[i]].ch : ""}</span>`).join("");
      $("#t").innerHTML = letters.map((x, i) => `<button data-i="${i}" class="${picked.includes(i) ? "used" : ""}">${x.ch}</button>`).join(""); ctx.score(solved); }
    function pick(i) { if (over || picked.includes(i) || picked.length >= word.length) return; picked.push(i); ctx.beep(500 + picked.length * 40, 0.03); draw();
      if (picked.length === word.length) { const g = picked.map((p) => letters[p].ch).join("");
        if (g === word) { solved++; ctx.beep(880, 0.12, "triangle"); draw("good"); ctx.after(450, next); } else { ctx.beep(200, 0.12, "square", 0.03); draw("bad"); ctx.after(500, () => { picked = []; draw(); }); } } }
    ctx.on($("#t"), "click", (e) => { const b = e.target.closest("[data-i]"); if (b) pick(+b.dataset.i); });
    ctx.on($("#sh"), "click", () => { const kept = picked.map((p) => letters[p]); letters = [...kept, ...ctx.shuffle(letters.filter((_, i) => !picked.includes(i)))]; picked = kept.map((_, i) => i); draw(); });
    ctx.on($("#bk"), "click", () => { picked.pop(); draw(); });
    ctx.on($("#sk"), "click", () => { if (over) return; t -= 3; msg = `Skipped: it was <b>${word}</b> · `; msgUntil = performance.now() + 1800; next(); });
    ctx.on($("#hi"), "click", () => { if (over) return; // rebuild picks to be a correct prefix, then add the next letter
      let n = 0; while (n < picked.length && letters[picked[n]].ch === word[n]) n++; picked = picked.slice(0, n);
      const j = letters.findIndex((x, i) => x.ch === word[n] && !picked.includes(i)); t -= 5; if (j >= 0) pick(j); });
    ctx.keys((e) => { if (/^[a-z]$/i.test(e.key)) { const L = e.key.toUpperCase(); const j = letters.findIndex((x, i) => x.ch === L && !picked.includes(i)); if (j >= 0) pick(j); } else if (e.key === "Backspace") $("#bk").click(); });
    ctx.every(100, () => { if (over) return; t -= 0.1; if (!ctx.el.querySelector(".an")) return; if (t <= 0) { over = true; ctx.over({ title: "Time's up!", big: solved + " solved", text: `The last word was <b>${word}</b>.`, score: solved }); return; }
      ctx.status((performance.now() < msgUntil ? msg : "") + `<b>${Math.ceil(t)}s</b> left`); });
    next();
  },
});
