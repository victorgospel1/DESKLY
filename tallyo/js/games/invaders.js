GK.register("invaders", {
  realtime: true,
  howto: `<p>Move with <b>←</b> <b>→</b> (or A/D) and fire with <b>Space</b>. On a phone use the buttons.</p><p>Shoot every invader before they reach the ground. Hide behind the shields, which wear away. The saucer at the top is worth bonus points. Each wave comes faster.</p>`,
  init(ctx) {
    const W = 640, H = 620, cv = ctx.canvas(W, H), g = cv.g;
    const SPR = [["00100000100", "00010001000", "00111111100", "01101110110", "11111111111", "10111111101", "10100000101", "00011011000"], ["00011111000", "01111111110", "11111111111", "11100100111", "11111111111", "00111011100", "01100000110", "00110001100"], ["00001110000", "00011111000", "00111111100", "01101110110", "01111111110", "00010001000", "00101110100", "01010001010"]];
    const SPR2 = [["00100000100", "10010001001", "10111111101", "11101110111", "11111111111", "01111111110", "00100000100", "01000000010"], ["00011111000", "01111111110", "11111111111", "11100100111", "11111111111", "00011011000", "00110100110", "11000000011"], ["00001110000", "00011111000", "00111111100", "01101110110", "01111111110", "00101110100", "01000000010", "00100000100"]];
    const COLR = ["#DDFF4A", "#9DB2FF", "#6F8DFF"];
    let wave = 1, score = 0, lives = 3, over = false, aliens, dirX, stepT, frame, shots, bombs, shields, ship, keys = {}, ufo = null, dead = 0, parts = [];
    function setup() { aliens = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) aliens.push({ x: 70 + c * 48, y: 90 + Math.min(wave - 1, 5) * 14 + r * 40, t: r === 0 ? 0 : r < 3 ? 1 : 2, alive: true });
      dirX = 1; stepT = 0; frame = 0; shots = []; bombs = []; ship = ship || { x: W / 2 };
      shields = []; for (let s = 0; s < 4; s++) { const bx = 80 + s * 150; for (let y = 0; y < 8; y++) for (let x = 0; x < 14; x++) { if ((y < 2 && (x < 2 - y || x > 11 + y)) || (y > 5 && x > 3 && x < 10)) continue; shields.push({ x: bx + x * 5, y: 500 + y * 5, hp: 2 }); } } }
    setup();
    const fire = () => { if (over || dead > 0) return; if (shots.length < 2) { shots.push({ x: ship.x, y: H - 60 }); ctx.beep(880, 0.04, "square", 0.02); } };
    ctx.keys((e, d) => { if (d === "left" || d === "right") { keys[d] = true; e.preventDefault(); } if (e.key === " " || d === "up") { e.preventDefault(); fire(); } });
    ctx.keyup((e, d) => { if (d) keys[d] = false; });
    ctx.on(cv.cv, "pointerdown", (e) => { ship.x = cv.pos(e).x; fire(); }); ctx.on(cv.cv, "pointermove", (e) => { if (e.pointerType !== "mouse" || e.buttons) ship.x = cv.pos(e).x; });
    ctx.pad([["left", "fa-arrow-left"], ["fire", "fa-crosshairs"], ["right", "fa-arrow-right"]], (k, dn) => { if (k === "fire") { if (dn) fire(); } else keys[k] = dn; });
    const burst = (x, y, c, n = 12) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, t: 0.45, c }); };
    function sprite(s, x, y, c, px = 3) { g.fillStyle = c; s.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] === "1") g.fillRect(x - (row.length * px) / 2 + i * px, y - 12 + r * px, px, px); }); }
    ctx.loop((dt) => {
      if (over) return;
      const alive = aliens.filter((a) => a.alive);
      if (dead > 0) { dead -= dt; if (dead <= 0 && lives <= 0) { over = true; ctx.over({ title: "Game over", big: score.toLocaleString(), text: `You reached wave ${wave}.`, score }); return; } }
      else { if (keys.left) ship.x -= 300 * dt; if (keys.right) ship.x += 300 * dt; ship.x = Math.max(24, Math.min(W - 24, ship.x)); }
      // alien march
      stepT += dt; const interval = Math.max(0.06, 0.75 * (alive.length / 50) + 0.04 - wave * 0.02);
      if (stepT > interval) { stepT = 0; frame ^= 1; ctx.beep(frame ? 90 : 75, 0.05, "square", 0.02);
        const edge = alive.some((a) => (dirX > 0 ? a.x > W - 34 : a.x < 34));
        if (edge) { dirX = -dirX; alive.forEach((a) => (a.y += 18)); } else alive.forEach((a) => (a.x += dirX * 10)); }
      if (lives > 0 && alive.some((a) => a.y > 480)) { lives = 0; dead = 1; burst(ship.x, H - 40, "#fff", 30); }
      // alien bombs
      if (Math.random() < dt * (0.9 + wave * 0.3) && alive.length) { const cols = {}; alive.forEach((a) => { const k = Math.round(a.x / 10); if (!cols[k] || a.y > cols[k].y) cols[k] = a; }); const shooter = ctx.pick(Object.values(cols)); bombs.push({ x: shooter.x, y: shooter.y + 14, v: 190 + wave * 15 }); }
      if (!ufo && Math.random() < dt * 0.08) ufo = { x: -30, v: 120 };
      if (ufo) { ufo.x += ufo.v * dt; if (ufo.x > W + 40) ufo = null; }
      shots.forEach((s) => (s.y -= 560 * dt)); bombs.forEach((b) => (b.y += b.v * dt));
      for (const s of shots) {
        for (const a of alive) if (Math.abs(s.x - a.x) < 17 && Math.abs(s.y - a.y) < 14) { a.alive = false; s.dead = true; score += [30, 20, 10][a.t] * (1 + (wave - 1) * 0.2) | 0; burst(a.x, a.y, COLR[a.t]); ctx.beep(220, 0.06, "sawtooth", 0.02); break; }
        if (!s.dead && ufo && Math.abs(s.x - ufo.x) < 24 && Math.abs(s.y - 50) < 12) { s.dead = true; const pts = ctx.pick([50, 100, 150, 300]); score += pts; burst(ufo.x, 50, "#E5484D", 20); ufo = null; ctx.beep(1200, 0.2, "triangle"); }
        if (!s.dead) for (const sh of shields) if (sh.hp > 0 && s.x > sh.x - 2 && s.x < sh.x + 7 && s.y > sh.y && s.y < sh.y + 5) { sh.hp--; s.dead = true; break; }
      }
      for (const b of bombs) { for (const sh of shields) if (sh.hp > 0 && b.x > sh.x - 2 && b.x < sh.x + 7 && b.y > sh.y && b.y < sh.y + 5) { sh.hp = 0; b.dead = true; break; }
        if (!b.dead && dead <= 0 && Math.abs(b.x - ship.x) < 20 && b.y > H - 56 && b.y < H - 30) { b.dead = true; lives--; dead = 1.2; burst(ship.x, H - 42, "#3D2EFF", 30); ctx.beep(100, 0.5, "sawtooth", 0.05); bombs = []; } }
      aliens.forEach((a) => { if (!a.alive) return; for (const sh of shields) if (sh.hp > 0 && Math.abs(sh.x - a.x) < 18 && Math.abs(sh.y - a.y) < 14) sh.hp = 0; });
      shots = shots.filter((s) => !s.dead && s.y > 0); bombs = bombs.filter((b) => !b.dead && b.y < H);
      if (!aliens.some((a) => a.alive)) { wave++; score += 200; ctx.beep(990, 0.3, "triangle"); setup(); }
      parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); parts = parts.filter((p) => p.t > 0);
      ctx.score(score);
      // draw
      g.fillStyle = "#0B1026"; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(201,214,255,${0.15 + (i % 3) * 0.12})`; g.fillRect((i * 97) % W, (i * 53 + performance.now() / 60 * (i % 3 + 1)) % H, 2, 2); }
      aliens.forEach((a) => a.alive && sprite((frame ? SPR2 : SPR)[a.t], a.x, a.y, COLR[a.t]));
      if (ufo) { g.fillStyle = "#E5484D"; g.beginPath(); g.ellipse(ufo.x, 50, 24, 8, 0, 0, 7); g.fill(); g.fillStyle = "#FF9A9D"; g.beginPath(); g.ellipse(ufo.x, 44, 10, 7, 0, Math.PI, 0); g.fill(); }
      shields.forEach((s) => { if (s.hp > 0) { g.fillStyle = s.hp > 1 ? "#3CCB7F" : "#1F8A4C"; g.fillRect(s.x, s.y, 5, 5); } });
      g.fillStyle = "#fff"; shots.forEach((s) => g.fillRect(s.x - 1.5, s.y - 10, 3, 12));
      g.fillStyle = "#DDFF4A"; bombs.forEach((b) => { g.beginPath(); g.moveTo(b.x - 3, b.y - 6); g.lineTo(b.x + 3, b.y - 2); g.lineTo(b.x - 3, b.y + 2); g.lineTo(b.x + 3, b.y + 6); g.strokeStyle = "#DDFF4A"; g.lineWidth = 2; g.stroke(); });
      if (dead <= 0 || Math.floor(dead * 10) % 2) { g.fillStyle = "#3D2EFF"; g.beginPath(); g.moveTo(ship.x, H - 58); g.lineTo(ship.x + 22, H - 32); g.lineTo(ship.x - 22, H - 32); g.closePath(); g.fill(); g.fillStyle = "#9DB2FF"; g.fillRect(ship.x - 3, H - 62, 6, 10); }
      parts.forEach((p) => { g.globalAlpha = p.t * 2; g.fillStyle = p.c; g.fillRect(p.x, p.y, 3, 3); }); g.globalAlpha = 1;
      g.fillStyle = "#3CCB7F"; g.fillRect(0, H - 22, W, 2);
      g.fillStyle = "#C9D6FF"; g.font = "700 14px Plus Jakarta Sans, system-ui"; g.textAlign = "left"; g.fillText(`Wave ${wave}`, 16, 26); g.textAlign = "right"; g.fillText("♥ ".repeat(Math.max(0, lives)).trim() || "—", W - 16, 26);
    });
    ctx.score(0);
  },
});
