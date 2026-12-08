GK.register("minesweeper", {
  scoreLabel: "Time",
  howto: `<p>Clear every square that doesn't hide a mine. Numbers tell you how many mines touch that square.</p><ul><li><b>Tap</b> to dig. Your first tap is always safe.</li><li><b>Right-click</b>, <b>long-press</b> or switch to <b>Flag</b> mode to mark a mine.</li><li>Tap a number whose mines are all flagged to clear around it.</li></ul>`,
  async init(ctx) {
    const L = await ctx.menu({ title: "Minesweeper", options: [{ label: "Beginner", sub: "9 × 9, 10 mines", value: [9, 9, 10], icon: "fa-seedling" }, { label: "Intermediate", sub: "16 × 16, 40 mines", value: [16, 16, 40], icon: "fa-bomb" }, { label: "Expert", sub: "16 × 30, 99 mines", value: [16, 30, 99], icon: "fa-skull" }] });
    const [R, C, M] = L;
    ctx.css(`.ms-wrap{overflow-x:auto;padding-bottom:4px}.ms{display:grid;gap:2px;margin:0 auto;padding:6px;border-radius:12px;background:#D9DDE8;user-select:none}
      .ms button{aspect-ratio:1;border-radius:5px;background:linear-gradient(180deg,#F4F6FB,#E3E7F2);box-shadow:inset 0 -2px 0 rgba(0,0,0,.08);font-weight:800;font-size:var(--fs);display:grid;place-items:center;min-width:0}
      .ms button:hover:not(.o){background:#EEECFF}.ms .o{background:#fff;box-shadow:none}.ms .f{color:#E5484D}.ms .boom{background:#E5484D!important;color:#fff}.ms .mine{color:#0E0E10}
      .ms .n1{color:#3D2EFF}.ms .n2{color:#1F8A4C}.ms .n3{color:#E5484D}.ms .n4{color:#1E3A8A}.ms .n5{color:#9A3412}.ms .n6{color:#0E7490}.ms .n7{color:#0E0E10}.ms .n8{color:#62656F}
      .ms-bar{display:flex;justify-content:center;gap:.5rem;margin-bottom:.75rem}.ms-bar .on{background:#0E0E10;color:#fff}`);
    const cell = Math.max(22, Math.min(40, Math.floor(Math.min(ctx.el.clientWidth || 700, 760) / C) - 2));
    let mines = null, open = new Set(), flags = new Set(), over = false, flagMode = false;
    const clock = ctx.clock();
    const nb = (i) => { const r = i / C | 0, c = i % C, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < R && cc >= 0 && cc < C) o.push(rr * C + cc); } return o; };
    const cnt = (i) => nb(i).filter((j) => mines.has(j)).length;
    function lay(safe) { mines = new Set(); const ban = new Set([safe, ...nb(safe)]); while (mines.size < M) { const i = ctx.rand(0, R * C - 1); if (!ban.has(i)) mines.add(i); } clock.start(); }
    const $ = ctx.html(`<div class="ms-bar"><button class="tg-btn on" id="dig"><i class="fa-solid fa-person-digging"></i>Dig</button><button class="tg-btn" id="flg"><i class="fa-solid fa-flag"></i>Flag</button></div><div class="ms-wrap"><div class="ms" id="g" style="grid-template-columns:repeat(${C},${cell}px);width:max-content;--fs:${Math.round(cell * 0.5)}px"></div></div>`);
    function draw(boom) {
      let h = "";
      for (let i = 0; i < R * C; i++) {
        if (open.has(i)) { const n = cnt(i); h += `<button class="o n${n}" data-i="${i}">${n || ""}</button>`; }
        else if (over && mines && mines.has(i)) h += `<button class="o ${i === boom ? "boom" : "mine"}" data-i="${i}"><i class="fa-solid fa-bomb"></i></button>`;
        else h += `<button data-i="${i}" class="${flags.has(i) ? "f" : ""}">${flags.has(i) ? '<i class="fa-solid fa-flag"></i>' : ""}</button>`;
      }
      $("#g").innerHTML = h;
      ctx.status(`<i class="fa-solid fa-bomb"></i> <b>${M - flags.size}</b> left`);
    }
    function reveal(i) {
      if (open.has(i) || flags.has(i)) return;
      if (!mines) lay(i);
      if (mines.has(i)) { over = true; clock.stop(); ctx.beep(110, 0.5, "sawtooth", 0.05); draw(i); return ctx.after(600, () => ctx.over({ title: "Boom!", text: "You hit a mine. Try again?", win: false })); }
      const st = [i]; while (st.length) { const k = st.pop(); if (open.has(k)) continue; open.add(k); flags.delete(k); if (!cnt(k)) nb(k).forEach((j) => { if (!open.has(j) && !mines.has(j)) st.push(j); }); }
      ctx.beep(500 + Math.min(open.size, 60) * 4, 0.03, "sine", 0.02);
      if (open.size === R * C - M) { over = true; clock.stop(); draw(); ctx.beep(880, 0.3, "triangle"); return ctx.after(300, () => ctx.over({ title: "Field cleared!", big: ctx.time(clock.s), score: Math.round(clock.s), win: true })); }
    }
    function act(i, flag) {
      if (over) return;
      if (open.has(i)) { const n = cnt(i); if (n && nb(i).filter((j) => flags.has(j)).length === n) nb(i).forEach((j) => !over && reveal(j)); }
      else if (flag) { if (flags.has(i)) flags.delete(i); else flags.add(i); ctx.beep(700, 0.03); }
      else reveal(i);
      if (!over) draw();
    }
    let lp = null, lpFired = false;
    ctx.on($("#g"), "click", (e) => { const t = e.target.closest("[data-i]"); if (!t || lpFired) { lpFired = false; return; } act(+t.dataset.i, flagMode); });
    ctx.on($("#g"), "contextmenu", (e) => { e.preventDefault(); const t = e.target.closest("[data-i]"); if (t) act(+t.dataset.i, true); });
    ctx.on($("#g"), "touchstart", (e) => { const t = e.target.closest("[data-i]"); if (!t) return; lpFired = false; lp = setTimeout(() => { lpFired = true; act(+t.dataset.i, true); navigator.vibrate && navigator.vibrate(20); }, 420); }, { passive: true });
    ctx.on($("#g"), "touchend", () => clearTimeout(lp)); ctx.on($("#g"), "touchmove", () => clearTimeout(lp), { passive: true });
    ctx.on($("#dig"), "click", () => { flagMode = false; $("#dig").classList.add("on"); $("#flg").classList.remove("on"); });
    ctx.on($("#flg"), "click", () => { flagMode = true; $("#flg").classList.add("on"); $("#dig").classList.remove("on"); });
    ctx.every(500, () => ctx.score(ctx.time(clock.s)));
    ctx.score("0:00"); draw();
  },
});
