GK.register("frogger", {
  realtime: true,
  howto: `<p>Hop the frog to one of the five lily pads at the top. Use the <b>arrow keys</b>, <b>WASD</b>, swipes or the buttons.</p><ul><li>Dodge the cars on the road.</li><li>On the river, ride the logs and turtles: falling in the water costs a life.</li><li>Fill all five pads to clear the level.</li></ul>`,
  init(ctx) {
    const C = 13, R = 13, S = 48, W = C * S, H = R * S, cv = ctx.canvas(W, H), g = cv.g;
    // lanes: row index -> {type, speed, items:[{x,len}]}
    let level = 1, lives = 3, score = 0, frog, lanes, pads, over = false, best, timeLeft, dying = 0;
    function makeLanes() { const sp = 1 + (level - 1) * 0.18; lanes = {};
      const L = (row, type, speed, len, gap, count) => { const items = []; for (let k = 0; k < count; k++) items.push({ x: k * (len + gap) * S + Math.random() * S, len }); lanes[row] = { type, speed: speed * sp, items }; };
      L(1, "log", 70, 4, 3, 3); L(2, "turtle", -95, 3, 3, 3); L(3, "log", 120, 6, 4, 2); L(4, "log", 55, 3, 3, 3); L(5, "turtle", -80, 2, 3, 4);
      L(7, "truck", -55, 2, 4, 3); L(8, "car", 110, 1, 4, 3); L(9, "car", -85, 1, 3, 4); L(10, "car", 140, 1, 5, 3); L(11, "car", -70, 1, 3, 4); }
    function resetFrog() { frog = { c: 6, r: 12, x: 6 * S, hop: 0 }; best = 12; timeLeft = 30; }
    pads = [false, false, false, false, false]; makeLanes(); resetFrog();
    const PADC = [1, 3, 6, 9, 11];
    function hop(d) { if (over || dying > 0 || ctx.paused) return; const m = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d]; if (!m) return;
      const nc = Math.round(frog.x / S) + m[0], nr = frog.r + m[1]; if (nc < 0 || nc >= C || nr < 0 || nr > 12) return; frog.x = nc * S; frog.r = nr; frog.hop = 0.12; ctx.beep(520, 0.03, "square", 0.015);
      if (nr < best) { best = nr; score += 10; ctx.score(score); }
      if (nr === 0) { const p = PADC.findIndex((c) => Math.abs(c * S - frog.x) < S * 0.6); if (p >= 0 && !pads[p]) { pads[p] = true; score += 50 + Math.ceil(timeLeft) * 5; ctx.score(score); ctx.beep(880, 0.15, "triangle"); if (pads.every(Boolean)) { level++; score += 500; pads = pads.map(() => false); makeLanes(); ctx.beep(990, 0.3, "triangle"); } resetFrog(); } else die(); } }
    function die() { if (dying > 0) return; lives--; dying = 0.8; ctx.beep(140, 0.4, "sawtooth", 0.05); }
    ctx.keys((e, d) => { if (d) { e.preventDefault(); hop(d); } });
    ctx.swipe(cv.cv, (d) => hop(d === "tap" ? "up" : d));
    ctx.pad([["left", "fa-arrow-left"], ["up", "fa-arrow-up"], ["down", "fa-arrow-down"], ["right", "fa-arrow-right"]], (k, dn) => dn && hop(k));
    ctx.loop((dt) => {
      if (over) return;
      for (const r in lanes) { const ln = lanes[r], span = ln.items.reduce((a, it) => Math.max(a, it.x + it.len * S), 0); const wrapW = Math.max(W + 6 * S, span + 3 * S);
        ln.items.forEach((it) => { it.x += ln.speed * dt; if (ln.speed > 0 && it.x > W + S) it.x -= wrapW; if (ln.speed < 0 && it.x + it.len * S < -S) it.x += wrapW; }); }
      if (dying > 0) { dying -= dt; if (dying <= 0) { if (lives <= 0) { over = true; ctx.over({ title: "Game over", big: score.toLocaleString(), text: `You reached level ${level}.`, score }); return; } resetFrog(); } }
      else {
        timeLeft -= dt; if (timeLeft <= 0) die(); frog.hop -= dt;
        const ln = lanes[frog.r], fx = frog.x + S / 2;
        if (ln && (ln.type === "car" || ln.type === "truck")) { if (ln.items.some((it) => fx > it.x + 6 && fx < it.x + it.len * S - 6)) die(); }
        else if (ln) { const on = ln.items.find((it) => fx > it.x + 4 && fx < it.x + it.len * S - 4 && !(ln.type === "turtle" && Math.sin(performance.now() / 700 + it.x / 300) < -0.85)); if (on) { frog.x += ln.speed * dt; if (frog.x < -S / 2 || frog.x > W - S / 2) die(); } else if (frog.hop <= 0) die(); }
      }
      // draw
      g.fillStyle = "#2A1ED6"; g.fillRect(0, S, W, S * 5);
      g.fillStyle = "#3D2EFF"; for (let i = 0; i < 30; i++) g.fillRect((i * 83 + performance.now() / 30) % W, S + ((i * 37) % (S * 5)), 18, 2);
      g.fillStyle = "#1F8A4C"; g.fillRect(0, 0, W, S); PADC.forEach((c, i) => { g.fillStyle = "#2A1ED6"; g.fillRect(c * S - 4, 4, S + 8, S - 4); g.fillStyle = pads[i] ? "#DDFF4A" : "#3CCB7F"; g.beginPath(); g.arc(c * S + S / 2, S / 2 + 2, S * 0.36, 0.3, Math.PI * 2 - 0.3); g.lineTo(c * S + S / 2, S / 2 + 2); g.fill(); });
      g.fillStyle = "#3CCB7F"; g.fillRect(0, S * 6, W, S); g.fillRect(0, S * 12, W, S);
      g.fillStyle = "#0E0E10"; g.fillRect(0, S * 7, W, S * 5); g.fillStyle = "rgba(221,255,74,.5)"; for (let r = 8; r < 12; r++) for (let x = 0; x < W; x += 40) g.fillRect(x, r * S - 1, 20, 2);
      for (const r in lanes) { const ln = lanes[r], y = r * S;
        ln.items.forEach((it) => { const w = it.len * S;
          if (ln.type === "log") { g.fillStyle = "#8B5A2B"; g.beginPath(); g.roundRect(it.x, y + 8, w, S - 16, 14); g.fill(); g.fillStyle = "#A9743E"; g.fillRect(it.x + 10, y + 14, w - 20, 4); }
          else if (ln.type === "turtle") { const sub = Math.sin(performance.now() / 700 + it.x / 300) < -0.85; for (let k = 0; k < it.len; k++) { g.globalAlpha = sub ? 0.3 : 1; g.fillStyle = "#1F8A4C"; g.beginPath(); g.ellipse(it.x + k * S + S / 2, y + S / 2, S * 0.38, S * 0.32, 0, 0, 7); g.fill(); g.fillStyle = "#3CCB7F"; g.beginPath(); g.ellipse(it.x + k * S + S / 2, y + S / 2, S * 0.24, S * 0.2, 0, 0, 7); g.fill(); g.globalAlpha = 1; } }
          else { const cc = ln.type === "truck" ? "#DDFF4A" : ["#E5484D", "#fff", "#9DB2FF", "#F5A623"][r % 4]; g.fillStyle = cc; g.beginPath(); g.roundRect(it.x + 4, y + 9, w - 8, S - 18, 7); g.fill(); g.fillStyle = "rgba(21,23,31,.55)"; const fw = ln.speed > 0 ? it.x + w - 20 : it.x + 8; g.fillRect(fw, y + 13, 12, S - 26); } }); }
      if (dying <= 0 || Math.floor(dying * 10) % 2) { const fx = frog.x, fy = frog.r * S, sc = frog.hop > 0 ? 1.15 : 1; g.save(); g.translate(fx + S / 2, fy + S / 2); g.scale(sc, sc); g.fillStyle = "#7CFC7C"; g.beginPath(); g.ellipse(0, 2, 14, 16, 0, 0, 7); g.fill(); g.fillStyle = "#3CCB7F"; [[-12, -8], [12, -8], [-13, 12], [13, 12]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); }); g.fillStyle = "#fff"; g.beginPath(); g.arc(-6, -10, 4.5, 0, 7); g.arc(6, -10, 4.5, 0, 7); g.fill(); g.fillStyle = "#0E0E10"; g.beginPath(); g.arc(-6, -10, 2, 0, 7); g.arc(6, -10, 2, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = "rgba(15,21,48,.6)"; g.fillRect(0, H - 6, W, 6); g.fillStyle = timeLeft < 8 ? "#E5484D" : "#DDFF4A"; g.fillRect(0, H - 6, (W * Math.max(0, timeLeft)) / 30, 6);
      ctx.status(`Level <b>${level}</b> · Lives <b>${Math.max(0, lives)}</b> · Pads <b>${pads.filter(Boolean).length}/5</b>`);
    });
    ctx.score(0);
  },
});
