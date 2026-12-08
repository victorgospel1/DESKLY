GK.register("blackjack", {
  scoreLabel: "Chips",
  howto: `<p>Get closer to 21 than the dealer without going over. Picture cards count 10 and Aces count 1 or 11.</p><ul><li>Pick a bet, then <b>Deal</b>.</li><li><b>Hit</b> takes a card, <b>Stand</b> keeps your hand, <b>Double</b> doubles your bet for exactly one more card.</li><li>The dealer draws until 17 or more.</li><li>A natural blackjack (Ace + 10) pays 3 to 2.</li></ul><p>These are pretend chips only. Your best chip count is saved.</p>`,
  async init(ctx) {
    await ctx.need("cards");
    const K = TG_CARDS;
    ctx.css(K.css + `.bj{width:min(100%,640px);margin:0 auto;background:radial-gradient(ellipse at 50% 0%,#245A3E,#163B29 70%);border-radius:22px;padding:18px;color:#fff;--cw:clamp(58px,14vw,84px)}
      .bj-h{display:flex;align-items:center;gap:8px;font-weight:800;font-size:13px;opacity:.9}.bj-h b{background:rgba(255,255,255,.14);padding:2px 9px;border-radius:999px}
      .bj-hand{position:relative;height:calc(var(--cw)*1.4 + 6px);margin:8px 0 16px}.bj-hand .cd{width:var(--cw);height:calc(var(--cw)*1.4);animation:bjIn .3s ease backwards}
      @keyframes bjIn{from{opacity:0;transform:translate(40px,-30px) rotate(8deg)}}.bj-msg{text-align:center;font-weight:800;font-size:18px;min-height:28px}
      .bj-bets{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.bj-bets button{width:54px;height:54px;border-radius:50%;font-weight:800;color:#0E0E10;border:4px dashed rgba(255,255,255,.7);box-shadow:0 3px 0 rgba(0,0,0,.25)}.bj-bets button.on{outline:3px solid #fff;outline-offset:2px}
      .bj-act{display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap}.bj-act .tg-btn{min-width:88px}`);
    let chips = ctx.S.get("tg_bj_chips", 1000), bet = Math.min(50, chips), shoe = [], P = [], D = [], phase = "bet", doubled = false;
    if (chips < 10) chips = 1000;
    const newShoe = () => { shoe = ctx.shuffle(K.deck(6)); };
    newShoe();
    const draw1 = (up = true) => { if (shoe.length < 60) newShoe(); const c = shoe.pop(); c.up = up; return c; };
    const val = (h) => { let t = 0, a = 0; for (const c of h) { if (!c.up) continue; const v = c.r === 1 ? 11 : Math.min(10, c.r); t += v; if (c.r === 1) a++; } while (t > 21 && a) { t -= 10; a--; } return t; };
    const $ = ctx.html(`<div class="bj"><div class="bj-h">Dealer <b id="dv">0</b></div><div class="bj-hand" id="dh"></div><div class="bj-msg" id="msg">Place your bet</div>
      <div class="bj-h">You <b id="pv">0</b></div><div class="bj-hand" id="ph"></div><div id="ctrl"></div></div>`);
    const hand = (h) => h.map((c, i) => K.html(c, `left:calc(${i} * var(--cw) * .42);animation-delay:${i * 90}ms`)).join("");
    function render(msg) {
      $("#dh").innerHTML = hand(D); $("#ph").innerHTML = hand(P); $("#dv").textContent = D.length ? val(D) : 0; $("#pv").textContent = P.length ? val(P) : 0;
      if (msg != null) $("#msg").innerHTML = msg;
      const CH = [[10, "#fff"], [25, "#DDFF4A"], [50, "#8FA8FF"], [100, "#FF9A9D"], [500, "#D9C3FF"]];
      $("#ctrl").innerHTML = phase === "bet" || phase === "done"
        ? `<div class="bj-bets">${CH.map(([v, c]) => `<button data-b="${v}" style="background:${c}" class="${bet === v ? "on" : ""}" ${v > chips ? "disabled style='opacity:.3;background:" + c + "'" : ""}>${v}</button>`).join("")}</div><div class="bj-act"><button class="tg-btn blue" id="deal"><i class="fa-solid fa-play"></i>Deal ${bet}</button></div>`
        : `<div class="bj-act"><button class="tg-btn" data-a="hit">Hit</button><button class="tg-btn" data-a="stand">Stand</button><button class="tg-btn" data-a="double" ${P.length === 2 && chips >= bet ? "" : "disabled"}>Double</button></div>`;
      ctx.score(chips.toLocaleString()); ctx.status(`Bet <b>${bet}</b> · ${Math.round(shoe.length / 52 * 10) / 10} decks left in the shoe`);
    }
    function settle(text, mult) { const win = Math.round(bet * mult); chips += win; ctx.S.set("tg_bj_chips", chips); phase = "done";
      ctx.record(chips);
      ctx.beep(mult > 0 ? 880 : mult < 0 ? 200 : 500, 0.15, "triangle"); if (bet > chips) bet = [500, 100, 50, 25, 10].find((v) => v <= chips) || 10;
      render(`${text} <span style="opacity:.75">${mult > 0 ? "+" + win : mult < 0 ? "−" + Math.abs(win) : "±0"}</span>`);
      if (chips < 10) ctx.after(800, () => { ctx.S.set("tg_bj_chips", 1000); ctx.over({ title: "Out of chips", text: "Here's a fresh 1,000 to play with.", win: false }); }); }
    function dealerPlay() { D[1].up = true; render(); const step = () => { const v = val(D); if (v < 17) { D.push(draw1()); ctx.beep(420, 0.03); render(); ctx.after(450, step); } else finish(); }; ctx.after(500, step); }
    function finish() { const p = val(P), d = val(D); const m = doubled ? 2 : 1;
      if (d > 21) settle("Dealer busts. You win!", m); else if (p > d) settle("You win!", m); else if (p < d) settle("Dealer wins.", -m); else settle("Push.", 0); }
    function deal() { if (bet > chips) return; doubled = false; P = [draw1(), draw1()]; D = [draw1(), draw1(false)]; phase = "play"; render(""); ctx.beep(500, 0.03);
      const pb = val(P) === 21, db = (() => { D[1].up = true; const v = val(D) === 21; D[1].up = false; return v; })();
      if (pb || db) { ctx.after(600, () => { D[1].up = true; render(); if (pb && db) settle("Both blackjack. Push.", 0); else if (pb) settle("Blackjack!", 1.5); else settle("Dealer blackjack.", -1); }); } }
    ctx.on($("#ctrl"), "click", (e) => { const b = e.target.closest("[data-b]"); if (b && !b.disabled) { bet = +b.dataset.b; render(); return; }
      if (e.target.closest("#deal")) { deal(); return; }
      const a = e.target.closest("[data-a]"); if (!a || phase !== "play") return;
      if (a.dataset.a === "hit") { P.push(draw1()); ctx.beep(420, 0.03); render(); if (val(P) > 21) { D[1].up = true; settle("Bust!", -1); } else if (val(P) === 21) { phase = "dealer"; dealerPlay(); } }
      if (a.dataset.a === "stand") { phase = "dealer"; render(); dealerPlay(); }
      if (a.dataset.a === "double") { doubled = true; P.push(draw1()); render(); if (val(P) > 21) { D[1].up = true; settle("Bust!", -2); } else { phase = "dealer"; dealerPlay(); } } });
    ctx.keys((e) => { if (phase === "play") { if (e.key === "h" || e.key === "H") ctx.el.querySelector('[data-a="hit"]').click(); if (e.key === "s" || e.key === "S") ctx.el.querySelector('[data-a="stand"]').click(); if (e.key === "d" || e.key === "D") ctx.el.querySelector('[data-a="double"]').click(); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); deal(); } });
    render("Place your bet");
  },
});
