GK.register("breakout", {
  realtime: true,
  howto: `<p>Move the paddle with your <b>mouse</b>, <b>finger</b> or the <b>arrow keys</b>. Press <b>Space</b> or tap to launch the ball.</p><p>Break every brick to clear the level. Darker bricks take two hits. Catch falling power-ups:</p><ul><li><b>W</b> wider paddle</li><li><b>M</b> three balls</li><li><b>S</b> slower ball</li><li><b>+</b> extra life</li></ul>`,
  init(ctx) {
    const W = 640, H = 560, cv = ctx.canvas(W, H), g = cv.g;
    const ROWC = ["#DDFF4A", "#FFB020", "#9DB2FF", "#6F8DFF", "#3D2EFF", "#2A1ED6"];
    let level = 1, lives = 3, score = 0, bricks, balls, pad, drops, over = false, keys = {}, parts = [];
    const BW = 56, BH = 20, GAP = 6, OX = (W - (10 * BW + 9 * GAP)) / 2, OY = 70;
    const PATTERNS = [(r, c) => true, (r, c) => (r + c) % 2 === 0 || r < 2, (r, c) => Math.abs(c - 4.5) < r + 1.5, (r, c) => c !== 4 && c !== 5, (r, c) => (r % 2 === 0) !== (c % 3 === 0)];
    function buildLevel() { bricks = []; const pat = PATTERNS[(level - 1) % PATTERNS.length], rows = Math.min(6, 4 + Math.floor(level / 2));
      for (let r = 0; r < rows; r++) for (let c = 0; c < 10; c++) if (pat(r, c)) bricks.push({ x: OX + c * (BW + GAP), y: OY + r * (BH + GAP), hp: r < Math.min(2, level - 1) ? 2 : 1, color: ROWC[r % 6], pts: (rows - r) * 10 });
      pad = { x: W / 2, w: 100, wide: 0 }; balls = [newBall()]; drops = []; }
    const speed0 = () => 330 + level * 25;
    function newBall() { return { x: W / 2, y: H - 52, vx: 0, vy: 0, stuck: true, slow: 0 }; }
    function launch() { balls.forEach((b) => { if (b.stuck) { b.stuck = false; const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.6, s = speed0(); b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; } }); }
    const burst = (x, y, c) => { for (let i = 0; i < 8; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 240, vy: (Math.random() - 0.5) * 240, t: 0.5, c }); };
    ctx.on(cv.cv, "pointermove", (e) => { pad.x = cv.pos(e).x; });
    ctx.on(cv.cv, "pointerdown", (e) => { pad.x = cv.pos(e).x; launch(); });
    ctx.keys((e, d) => { if (d) { keys[d] = true; e.preventDefault(); } if (e.key === " ") { e.preventDefault(); launch(); } });
    ctx.keyup((e, d) => { if (d) keys[d] = false; });
    ctx.pad([["left", "fa-arrow-left"], ["launch", "fa-circle-up"], ["right", "fa-arrow-right"]], (k, dn) => { if (k === "launch") { if (dn) launch(); } else keys[k] = dn; });
    buildLevel();
    ctx.loop((dt) => {
      if (over) return;
      if (keys.left) pad.x -= 560 * dt; if (keys.right) pad.x += 560 * dt;
      const pw = pad.w + (pad.wide > 0 ? 60 : 0); pad.wide -= dt; pad.x = Math.max(pw / 2, Math.min(W - pw / 2, pad.x));
      const py = H - 36;
      for (const b of balls) {
        if (b.stuck) { b.x = pad.x; b.y = py - 10; continue; }
        b.slow -= dt; const f = b.slow > 0 ? 0.65 : 1, steps = 4;
        for (let s = 0; s < steps; s++) {
          b.x += (b.vx * f * dt) / steps; b.y += (b.vy * f * dt) / steps;
          if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); } if (b.x > W - 8) { b.x = W - 8; b.vx = -Math.abs(b.vx); } if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); }
          if (b.vy > 0 && b.y > py - 8 && b.y < py + 8 && Math.abs(b.x - pad.x) < pw / 2 + 6) { const off = (b.x - pad.x) / (pw / 2), sp = Math.min(Math.hypot(b.vx, b.vy) * 1.01, 720), a = -Math.PI / 2 + off * 1.05; b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.y = py - 8; ctx.beep(440, 0.03, "square", 0.02); }
          for (const br of bricks) { if (br.hp <= 0) continue;
            if (b.x + 7 > br.x && b.x - 7 < br.x + BW && b.y + 7 > br.y && b.y - 7 < br.y + BH) {
              const ox = Math.min(b.x + 7 - br.x, br.x + BW - (b.x - 7)), oy = Math.min(b.y + 7 - br.y, br.y + BH - (b.y - 7));
              if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy;
              br.hp--; if (br.hp <= 0) { score += br.pts; burst(br.x + BW / 2, br.y + BH / 2, br.color); if (Math.random() < 0.13) drops.push({ x: br.x + BW / 2, y: br.y, t: ctx.pick(["W", "M", "S", "W", "+"]) }); }
              ctx.beep(br.hp > 0 ? 300 : 600 + Math.random() * 200, 0.04, "square", 0.02); ctx.score(score); break; } }
        }
      }
      balls = balls.filter((b) => b.y < H + 20);
      if (!balls.length) { lives--; ctx.beep(150, 0.4, "sawtooth", 0.04); if (lives <= 0) { over = true; ctx.after(200, () => ctx.over({ title: "Game over", big: score.toLocaleString(), text: `You reached level ${level}.`, score })); } else balls = [newBall()]; }
      for (const d of drops) { d.y += 170 * dt; if (d.y > py - 10 && d.y < py + 10 && Math.abs(d.x - pad.x) < pw / 2 + 10) { d.got = true; ctx.beep(880, 0.1, "triangle");
        if (d.t === "W") pad.wide = 10; if (d.t === "+") lives++; if (d.t === "S") balls.forEach((b) => (b.slow = 8));
        if (d.t === "M") { const src = balls.find((b) => !b.stuck) || balls[0]; for (const k of [-0.5, 0.5]) { const sp = Math.hypot(src.vx, src.vy) || speed0(), a = Math.atan2(src.vy || -1, src.vx) + k; balls.push({ x: src.x, y: src.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, stuck: false, slow: 0 }); } } } }
      drops = drops.filter((d) => !d.got && d.y < H);
      if (bricks.every((b) => b.hp <= 0)) { level++; score += 100; ctx.beep(990, 0.3, "triangle"); buildLevel(); }
      parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); parts = parts.filter((p) => p.t > 0);
      // draw
      g.fillStyle = "#0E0E10"; g.fillRect(0, 0, W, H);
      for (const br of bricks) { if (br.hp <= 0) continue; g.fillStyle = br.color; g.globalAlpha = br.hp > 1 ? 1 : 0.92; g.beginPath(); g.roundRect(br.x, br.y, BW, BH, 5); g.fill(); if (br.hp > 1) { g.fillStyle = "rgba(15,21,48,.35)"; g.beginPath(); g.roundRect(br.x + 4, br.y + 4, BW - 8, BH - 8, 3); g.fill(); } g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(br.x + 4, br.y + 3, BW - 8, 3); }
      g.globalAlpha = 1;
      parts.forEach((p) => { g.globalAlpha = p.t * 2; g.fillStyle = p.c; g.fillRect(p.x, p.y, 4, 4); }); g.globalAlpha = 1;
      for (const d of drops) { g.fillStyle = "#fff"; g.beginPath(); g.roundRect(d.x - 14, d.y - 10, 28, 20, 10); g.fill(); g.fillStyle = "#3D2EFF"; g.font = "800 13px Plus Jakarta Sans, system-ui"; g.textAlign = "center"; g.fillText(d.t, d.x, d.y + 5); }
      g.fillStyle = pad.wide > 0 ? "#DDFF4A" : "#fff"; g.beginPath(); g.roundRect(pad.x - pw / 2, py - 7, pw, 14, 7); g.fill();
      for (const b of balls) { g.fillStyle = b.slow > 0 ? "#9DB2FF" : "#fff"; g.shadowColor = "#9DB2FF"; g.shadowBlur = 12; g.beginPath(); g.arc(b.x, b.y, 7, 0, 7); g.fill(); g.shadowBlur = 0; }
      g.fillStyle = "#C9D6FF"; g.font = "700 14px Plus Jakarta Sans, system-ui"; g.textAlign = "left"; g.fillText(`Level ${level}`, 16, 32); g.textAlign = "right"; g.fillText("♥ ".repeat(Math.max(0, lives)).trim(), W - 16, 32);
      if (balls.some((b) => b.stuck)) { g.textAlign = "center"; g.fillStyle = "#fff"; g.font = "600 15px Plus Jakarta Sans, system-ui"; g.fillText("Press Space or tap to launch", W / 2, H - 90); }
    });
    ctx.score(0);
  },
});
