GK.register("memory", {
  scoreLabel: "Moves",
  howto: `<p>All the cards start face down. Flip two at a time. If they match they stay up; if not they flip back.</p><p>Remember where each picture is and find every pair in as few moves as possible.</p>`,
  async init(ctx) {
    const P = await ctx.menu({ title: "Memory Match", text: "Pick a board.", cols: true, options: [{ label: "Small", sub: "8 pairs", value: 8 }, { label: "Medium", sub: "12 pairs", value: 12, main: true }, { label: "Large", sub: "18 pairs", value: 18 }] });
    const ICONS = ["fa-sun", "fa-moon", "fa-star", "fa-heart", "fa-bolt", "fa-leaf", "fa-fish", "fa-dove", "fa-car", "fa-bicycle", "fa-music", "fa-gem", "fa-bell", "fa-anchor", "fa-mug-hot", "fa-pizza-slice", "fa-rocket", "fa-umbrella", "fa-crown", "fa-key", "fa-tree", "fa-cloud"];
    const cols = P === 8 ? 4 : P === 12 ? 6 : 6;
    ctx.css(`.mg{display:grid;gap:clamp(6px,1.4vw,10px);margin:0 auto;width:min(100%,${cols * 92}px);perspective:900px}
      .mg button{aspect-ratio:3/4;position:relative;transform-style:preserve-3d;transition:transform .35s}.mg button.up,.mg button.ok{transform:rotateY(180deg)}
      .mg span{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;display:grid;place-items:center}.mg .bk{background:#0E0E10;background-image:radial-gradient(rgba(255,255,255,.12) 1px,transparent 1.5px);background-size:10px 10px}
      .mg .bk::after{content:"";width:34%;aspect-ratio:1;border-radius:50%;border:2px solid rgba(221,255,74,.6)}.mg .fr{background:#fff;border:1px solid #E4E5E0;transform:rotateY(180deg);font-size:clamp(20px,5vw,32px);color:#3D2EFF}.mg .ok .fr{background:#EEECFF;border-color:#C9D6FF}`);
    const deck = ctx.shuffle([...ctx.shuffle(ICONS.slice()).slice(0, P), ...[]].flatMap((x) => [x, x]));
    let up = [], ok = new Set(), moves = 0, lock = false; const clock = ctx.clock();
    const $ = ctx.html(`<div class="mg" id="g" style="grid-template-columns:repeat(${cols},1fr)"></div>`);
    $("#g").innerHTML = deck.map((ic, i) => `<button data-i="${i}" aria-label="Card ${i + 1}"><span class="bk"></span><span class="fr"><i class="fa-solid ${ic}"></i></span></button>`).join("");
    const btn = (i) => $("#g").children[i];
    function upd() { ctx.score(moves); ctx.status(`Pairs <b>${ok.size / 2}/${P}</b> · ${ctx.time(clock.s)}`); }
    ctx.on($("#g"), "click", (e) => { const t = e.target.closest("[data-i]"); if (!t || lock) return; const i = +t.dataset.i; if (up.includes(i) || ok.has(i)) return;
      clock.start(); up.push(i); btn(i).classList.add("up"); ctx.beep(500, 0.03);
      if (up.length === 2) { moves++; const [a, b] = up;
        if (deck[a] === deck[b]) { ok.add(a); ok.add(b); btn(a).classList.add("ok"); btn(b).classList.add("ok"); up = []; ctx.beep(760, 0.1, "triangle");
          if (ok.size === deck.length) { clock.stop(); ctx.after(500, () => ctx.over({ title: "All pairs found!", text: `${moves} moves in ${ctx.time(clock.s)}.`, score: P === 12 ? moves : undefined, win: true })); } }
        else { lock = true; ctx.after(750, () => { btn(a).classList.remove("up"); btn(b).classList.remove("up"); up = []; lock = false; }); } }
      upd(); });
    ctx.every(1000, upd); upd();
  },
});
