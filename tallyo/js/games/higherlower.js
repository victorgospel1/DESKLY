GK.register("higherlower", {
  scoreLabel: "Streak",
  howto: `<p>Is the next card higher or lower than the one showing? Aces are low, Kings are high.</p><p>A card of the same value is a free pass. One wrong guess ends your streak. Keys: <span class="tg-kbd">↑</span> higher, <span class="tg-kbd">↓</span> lower.</p>`,
  async init(ctx) {
    await ctx.need("cards");
    const K = TG_CARDS;
    ctx.css(K.css + `.hl{width:min(100%,460px);margin:0 auto;text-align:center;--cw:clamp(110px,30vw,150px)}.hl-row{display:flex;justify-content:center;gap:16px;align-items:center;height:calc(var(--cw)*1.4 + 10px)}
      .hl-slot{position:relative;width:var(--cw);height:calc(var(--cw)*1.4)}.hl-slot .cd{inset:0;width:100%;height:100%}.hl-slot .cd.in{animation:hlIn .35s ease}@keyframes hlIn{from{transform:rotateY(90deg)}}
      .hl-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}.hl-btns button{height:58px;border-radius:14px;font-weight:800;font-size:16px}.hl-hist{display:flex;gap:4px;justify-content:center;margin-top:14px;flex-wrap:wrap;min-height:22px}`);
    let deck = ctx.shuffle(K.deck()), cur = deck.pop(), next = null, streak = 0, over = false, past = [];
    cur.up = true;
    const $ = ctx.html(`<div class="hl"><div class="hl-row"><div class="hl-slot" id="a"></div><div class="hl-slot" id="b"></div></div>
      <div class="hl-btns"><button class="tg-btn blue" id="hi"><i class="fa-solid fa-arrow-up"></i>Higher</button><button class="tg-btn pri" id="lo"><i class="fa-solid fa-arrow-down"></i>Lower</button></div><div class="hl-hist" id="h"></div><p class="text-[12px] text-muted mt-2" id="left"></p></div>`);
    const R = (c) => c.r;
    function render(fresh) { $("#a").innerHTML = K.html(cur); $("#b").innerHTML = next ? K.html(next, "", fresh ? "in" : "") : K.html({ up: false });
      $("#h").innerHTML = past.slice(-12).map((c) => `<span class="tg-chip" style="color:${K.red(c) ? "#E5484D" : "#0E0E10"}">${K.RANKS[c.r - 1]}${K.SUITS[c.s]}</span>`).join("");
      $("#left").textContent = `${deck.length} cards left in the deck`; ctx.score(streak); }
    function guess(up) { if (over || next) return; if (!deck.length) { deck = ctx.shuffle(K.deck()); }
      next = deck.pop(); next.up = true; render(true); const ok = R(next) === R(cur) || (up ? R(next) > R(cur) : R(next) < R(cur));
      if (ok) { if (R(next) !== R(cur)) streak++; ctx.beep(660 + Math.min(streak, 12) * 25, 0.07); ctx.status(R(next) === R(cur) ? "Same value: free pass." : `<b>Right!</b> Streak ${streak}.`);
        ctx.after(700, () => { past.push(cur); cur = next; next = null; render(); }); }
      else { over = true; ctx.beep(180, 0.3, "sawtooth", 0.04); ctx.status(""); ctx.after(700, () => ctx.over({ title: "Wrong call", big: streak + " in a row", score: streak, text: streak >= 10 ? "That's a seriously good run." : "" })); } }
    ctx.on($("#hi"), "click", () => guess(true)); ctx.on($("#lo"), "click", () => guess(false));
    ctx.keys((e, d) => { if (d === "up") { e.preventDefault(); guess(true); } if (d === "down") { e.preventDefault(); guess(false); } });
    render();
  },
});
