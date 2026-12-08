GK.register("hangman", {
  scoreLabel: "Streak",
  howto: `<p>Guess the hidden word one letter at a time. Each wrong letter adds to the drawing. Six wrong guesses and the round is lost.</p><p>Every word comes from a category shown above it. Type letters on your keyboard or tap them.</p>`,
  async init(ctx) {
    await ctx.need("words");
    const cats = Object.keys(TG_WORDS.hangman);
    const cat = await ctx.menu({ title: "Hangman", text: "Pick a category.", cols: true, options: [{ label: "Any", value: "*", main: true }, ...cats.map((c) => ({ label: c, value: c }))] });
    const C = cat === "*" ? ctx.pick(cats) : cat, word = ctx.pick(TG_WORDS.hangman[C]);
    ctx.css(`.hm{display:grid;gap:1rem;align-items:center;grid-template-columns:minmax(0,1fr)}@media(min-width:640px){.hm{grid-template-columns:220px minmax(0,1fr)}}
      .hm svg{width:min(220px,60vw);margin:0 auto;display:block}.hm svg .pt{stroke:#0E0E10;stroke-width:5;stroke-linecap:round;fill:none;opacity:0;transition:opacity .25s}.hm svg .pt.on{opacity:1}.hm svg .base{stroke:#8B8E98;stroke-width:5;stroke-linecap:round}
      .hm-w{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.hm-w span{width:clamp(24px,6vw,36px);height:46px;border-bottom:3px solid #0E0E10;display:grid;place-items:center;font-size:clamp(20px,5vw,28px);font-weight:800}.hm-w span.sp{border:0;width:14px}.hm-w span.miss{color:#E5484D}
      .hm-k{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:16px}.hm-k button{width:40px;height:44px;border-radius:10px;background:#F2F2EE;font-weight:800}.hm-k button:disabled{opacity:.35}.hm-k button.ok{background:#3D2EFF;color:#fff;opacity:1}.hm-k button.no{background:#FDECEC;color:#E5484D}`);
    let guessed = new Set(), wrong = 0, over = false, streak = ctx.S.get("tg_hang_streak", 0);
    const PARTS = [`<circle class="pt" cx="150" cy="70" r="20"/>`, `<line class="pt" x1="150" y1="90" x2="150" y2="150"/>`, `<line class="pt" x1="150" y1="105" x2="125" y2="130"/>`, `<line class="pt" x1="150" y1="105" x2="175" y2="130"/>`, `<line class="pt" x1="150" y1="150" x2="130" y2="185"/>`, `<line class="pt" x1="150" y1="150" x2="170" y2="185"/>`];
    const $ = ctx.html(`<div class="hm"><svg viewBox="0 0 220 220"><line class="base" x1="20" y1="205" x2="200" y2="205"/><line class="base" x1="60" y1="205" x2="60" y2="20"/><line class="base" x1="58" y1="20" x2="150" y2="20"/><line class="base" x1="150" y1="20" x2="150" y2="50"/>${PARTS.join("")}</svg>
      <div><p class="text-center text-[13px] font-bold text-muted mb-3"><i class="fa-solid fa-tag mr-1"></i>${ctx.esc(C)}</p><div class="hm-w" id="w"></div><div class="hm-k" id="k"></div></div></div>`);
    function draw(reveal) {
      $("#w").innerHTML = word.split("").map((ch) => ch === " " ? `<span class="sp"></span>` : `<span class="${reveal && !guessed.has(ch) ? "miss" : ""}">${guessed.has(ch) || reveal ? ch : ""}</span>`).join("");
      $("#k").innerHTML = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((L) => `<button data-l="${L}" class="${guessed.has(L) ? (word.includes(L) ? "ok" : "no") : ""}" ${guessed.has(L) || over ? "disabled" : ""}>${L}</button>`).join("");
      ctx.el.querySelectorAll(".pt").forEach((p, i) => p.classList.toggle("on", i < wrong));
      ctx.score(streak); ctx.status(over ? "" : `<b>${6 - wrong}</b> wrong guesses left`);
    }
    function guess(L) {
      if (over || guessed.has(L)) return; guessed.add(L);
      if (!word.includes(L)) { wrong++; ctx.beep(200, 0.12, "square", 0.025); } else ctx.beep(700, 0.05);
      const won = word.split("").every((ch) => ch === " " || guessed.has(ch));
      if (won) { over = true; streak++; ctx.S.set("tg_hang_streak", streak); draw(); ctx.after(400, () => ctx.over({ title: "You got it!", text: `<b>${word}</b> with ${wrong} wrong ${wrong === 1 ? "guess" : "guesses"}. Streak: ${streak}.`, score: streak, win: true })); return; }
      if (wrong >= 6) { over = true; streak = 0; ctx.S.set("tg_hang_streak", 0); draw(true); ctx.after(600, () => ctx.over({ title: "Out of guesses", text: `The answer was <b>${word}</b>.`, win: false })); return; }
      draw();
    }
    ctx.on($("#k"), "click", (e) => { const b = e.target.closest("[data-l]"); if (b) guess(b.dataset.l); });
    ctx.keys((e) => { if (/^[a-z]$/i.test(e.key)) guess(e.key.toUpperCase()); });
    draw();
  },
});
