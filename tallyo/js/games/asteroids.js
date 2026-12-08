GK.register("asteroids", {
  realtime: true,
  howto: `<p><b>←</b> <b>→</b> rotate, <b>↑</b> thrust, <b>Space</b> fire. On a phone use the buttons.</p><p>Big rocks break into smaller, faster rocks. The edges wrap around. You're safe for a moment after each new ship. Clear every rock to start the next wave.</p>`,
  init(ctx) {
    const W = 720, H = 540, cv = ctx.canvas(W, H), g = cv.g;
    let ship, rocks = [], bullets = [], parts = [], keys = {}, score = 0, lives = 3, wave = 0, over = false, cool = 0, respawn = 0;
    const wrap = (o) => { o.x = (o.x + W) % W; o.y = (o.y + H) % H; };
    const newShip = () => ({ x: W / 2, y: H / 2, a: -Math.PI / 2, vx: 0, vy: 0, safe: 2.5 });
    function rock(x, y, size) { const n = 10, pts = Array.from({ length: n }, (_, i) => [((i / n) * Math.PI * 2), 0.72 + Math.random() * 0.36]); const sp = (1.6 - size * 0.35) * (50 + wave * 8) * (0.6 + Math.random()); const a = Math.random() * 7; return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: [0, 14, 28, 46][size], size, pts, rot: (Math.random() - 0.5) * 1.4, ang: 0 }; }
    function nextWave() { wave++; for (let i = 0; i < 3 + wave; i++) { let x, y; do { x = Math.random() * W; y = Math.random() * H; } while (Math.hypot(x - W / 2, y - H / 2) < 160); rocks.push(rock(x, y, 3)); } }
    const burst = (x, y, n, c = "#C9D6FF") => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, s = 40 + Math.random() * 180; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0.4 + Math.random() * 0.5, c }); } };
    ship = newShip(); nextWave();
    const fire = () => { if (!ship || cool > 0 || bullets.length > 5) return; cool = 0.18; bullets.push({ x: ship.x + Math.cos(ship.a) * 16, y: ship.y + Math.sin(ship.a) * 16, vx: Math.cos(ship.a) * 520 + ship.vx, vy: Math.sin(ship.a) * 520 + ship.vy, t: 1.1 }); ctx.beep(900, 0.03, "square", 0.015); };
    ctx.keys((e, d) => { if (d) { keys[d] = true; e.preventDefault(); } if (e.key === " ") { e.preventDefault(); keys.fire = true; } });
    ctx.keyup((e, d) => { if (d) keys[d] = false; if (e.key === " ") keys.fire = false; });
    ctx.pad([["left", "fa-rotate-left"], ["up", "fa-fire-flame-curved"], ["right", "fa-rotate-right"], ["fire", "fa-crosshairs"]], (k, dn) => (keys[k] = dn));
    ctx.loop((dt) => {
      if (over) return;
      cool -= dt;
      if (ship) {
        if (keys.left) ship.a -= 4.2 * dt; if (keys.right) ship.a += 4.2 * dt;
        if (keys.up) { ship.vx += Math.cos(ship.a) * 300 * dt; ship.vy += Math.sin(ship.a) * 300 * dt; if (Math.random() < 0.6) parts.push({ x: ship.x - Math.cos(ship.a) * 12, y: ship.y - Math.sin(ship.a) * 12, vx: -Math.cos(ship.a) * 120 + (Math.random() - 0.5) * 60, vy: -Math.sin(ship.a) * 120 + (Math.random() - 0.5) * 60, t: 0.25, c: "#DDFF4A" }); }
        ship.vx *= Math.pow(0.6, dt); ship.vy *= Math.pow(0.6, dt); ship.x += ship.vx * dt; ship.y += ship.vy * dt; wrap(ship); ship.safe -= dt;
        if (keys.fire) fire();
      } else { respawn -= dt; if (respawn <= 0) { if (lives <= 0) { over = true; ctx.over({ title: "Game over", big: score.toLocaleString(), text: `You reached wave ${wave}.`, score }); return; } ship = newShip(); } }
      bullets.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; wrap(b); }); bullets = bullets.filter((b) => b.t > 0);
      rocks.forEach((r) => { r.x += r.vx * dt; r.y += r.vy * dt; r.ang += r.rot * dt; wrap(r); });
      const born = [];
      for (const r of rocks) { for (const b of bullets) if (!b.dead && Math.hypot(b.x - r.x, b.y - r.y) < r.r) { b.dead = true; r.dead = true; score += [0, 100, 50, 20][r.size]; burst(r.x, r.y, 10 + r.size * 4); ctx.beep(200 - r.size * 40, 0.12, "sawtooth", 0.03); if (r.size > 1) for (let k = 0; k < 2; k++) born.push(rock(r.x, r.y, r.size - 1)); break; }
        if (!r.dead && ship && ship.safe <= 0 && Math.hypot(ship.x - r.x, ship.y - r.y) < r.r + 10) { burst(ship.x, ship.y, 40, "#3D2EFF"); ship = null; lives--; respawn = 1.5; ctx.beep(80, 0.6, "sawtooth", 0.05); } }
      rocks = rocks.filter((r) => !r.dead).concat(born); bullets = bullets.filter((b) => !b.dead);
      if (!rocks.length) { score += 250; nextWave(); if (ship) ship.safe = 2; }
      parts.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); parts = parts.filter((p) => p.t > 0);
      ctx.score(score);
      g.fillStyle = "#0B1026"; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(201,214,255,${0.08 + (i % 4) * 0.06})`; g.fillRect((i * 131) % W, (i * 71) % H, 2, 2); }
      g.strokeStyle = "#C9D6FF"; g.lineWidth = 2;
      for (const r of rocks) { g.beginPath(); r.pts.forEach(([a, m], i) => { const x = r.x + Math.cos(a + r.ang) * r.r * m, y = r.y + Math.sin(a + r.ang) * r.r * m; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = "rgba(159,179,255,.08)"; g.fill(); g.stroke(); }
      g.fillStyle = "#DDFF4A"; bullets.forEach((b) => { g.beginPath(); g.arc(b.x, b.y, 2.5, 0, 7); g.fill(); });
      parts.forEach((p) => { g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = p.c; g.fillRect(p.x, p.y, 2.5, 2.5); }); g.globalAlpha = 1;
      if (ship && (ship.safe <= 0 || Math.floor(ship.safe * 8) % 2)) { g.save(); g.translate(ship.x, ship.y); g.rotate(ship.a); g.beginPath(); g.moveTo(16, 0); g.lineTo(-11, -10); g.lineTo(-6, 0); g.lineTo(-11, 10); g.closePath(); g.fillStyle = "#3D2EFF"; g.fill(); g.strokeStyle = "#fff"; g.stroke(); g.restore(); }
      g.fillStyle = "#C9D6FF"; g.font = "700 14px Plus Jakarta Sans, system-ui"; g.textAlign = "left"; g.fillText(`Wave ${wave}`, 16, 26); g.textAlign = "right"; g.fillText("▲ ".repeat(Math.max(0, lives)).trim() || "—", W - 16, 26);
    });
    ctx.score(0);
  },
});
