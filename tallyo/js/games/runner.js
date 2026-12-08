GK.register("runner", {
  realtime: true,
  howto: `<p>Your runner keeps going on their own. <b>Space</b>, <b>↑</b> or a tap makes them jump. Hold to jump higher. <b>↓</b> or swiping down ducks under birds.</p><p>The road speeds up the further you go. Your score is the distance run.</p>`,
  init(ctx) {
    const W = 760, H = 300, cv = ctx.canvas(W, H), g = cv.g, GY = 240;
    let p, obs, speed, dist, state = "ready", t = 0, holding = false, duck = false, spawnT = 0, hills = [0, 0];
    function reset() { p = { y: GY, v: 0, onGround: true }; obs = []; speed = 330; dist = 0; spawnT = 1; ctx.score(0); }
    reset();
    const jump = () => { if (state === "ready") { state = "play"; } if (state === "play" && p.onGround && !duck) { p.v = -620; p.onGround = false; ctx.beep(520, 0.06, "square", 0.02); } };
    ctx.keys((e, d) => { if (e.key === " " || d === "up") { e.preventDefault(); holding = true; jump(); } if (d === "down") { e.preventDefault(); duck = true; if (!p.onGround) p.v += 500; } });
    ctx.keyup((e, d) => { if (e.key === " " || d === "up") holding = false; if (d === "down") duck = false; });
    ctx.on(cv.cv, "pointerdown", (e) => { e.preventDefault(); holding = true; jump(); }); ctx.on(window, "pointerup", () => (holding = false));
    ctx.swipe(cv.cv, (d) => { if (d === "down") { duck = true; ctx.after(500, () => (duck = false)); } });
    ctx.pad([["jump", "fa-arrow-up"], ["duck", "fa-arrow-down"]], (k, dn) => { if (k === "jump") { holding = dn; if (dn) jump(); } else duck = dn; });
    ctx.loop((dt) => {
      t += dt;
      if (state === "play") {
        speed += dt * 9; dist += speed * dt / 10;
        p.v += (holding && p.v < 0 ? 1500 : 2600) * dt; p.y += p.v * dt; if (p.y >= GY) { p.y = GY; p.v = 0; p.onGround = true; }
        spawnT -= dt; if (spawnT <= 0) { const bird = dist > 300 && Math.random() < 0.3; obs.push(bird ? { x: W + 20, w: 34, h: 22, y: GY - (Math.random() < 0.5 ? 34 : 70), bird: true } : { x: W + 20, w: 18 + Math.random() * 22, h: 30 + Math.random() * 30, y: GY, bird: false }); if (!bird && Math.random() < 0.25 && dist > 150) obs.push({ x: W + 50, w: 20, h: 36, y: GY, bird: false }); spawnT = 0.75 + Math.random() * 0.9 * (360 / speed); }
        obs.forEach((o) => (o.x -= speed * dt * (o.bird ? 1.15 : 1))); obs = obs.filter((o) => o.x > -60);
        const ph = duck && p.onGround ? 26 : 46, pw = duck && p.onGround ? 44 : 26, px = 80;
        for (const o of obs) { const oy = o.bird ? o.y - o.h : o.y - o.h; if (px + pw / 2 - 4 > o.x && px - pw / 2 + 4 < o.x + o.w && p.y - 4 > oy && p.y - ph + 4 < oy + o.h) { state = "dead"; ctx.beep(130, 0.45, "sawtooth", 0.05); const sc = Math.floor(dist); ctx.after(500, () => ctx.over({ title: "Tripped up!", big: sc + " m", score: sc })); } }
        const sc = Math.floor(dist); ctx.score(sc); if (sc > 0 && sc % 100 === 0 && Math.floor((dist - speed * dt / 10)) % 100 !== 0) ctx.beep(990, 0.08, "triangle", 0.03);
        hills[0] = (hills[0] - speed * dt * 0.2) % 400; hills[1] = (hills[1] - speed * dt * 0.5) % 300;
      }
      g.fillStyle = "#EEECFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#D6E0FF"; for (let x = hills[0] - 400; x < W + 400; x += 400) { g.beginPath(); g.ellipse(x + 200, GY + 30, 240, 110, 0, Math.PI, 0); g.fill(); }
      g.fillStyle = "#C9D6FF"; for (let x = hills[1] - 300; x < W + 300; x += 300) { g.beginPath(); g.ellipse(x + 150, GY + 20, 130, 60, 0, Math.PI, 0); g.fill(); }
      g.fillStyle = "#0E0E10"; g.fillRect(0, GY, W, H - GY); g.fillStyle = "#DDFF4A"; for (let x = (hills[1] * 2) % 60; x < W; x += 60) g.fillRect(x, GY + 26, 28, 4);
      for (const o of obs) { if (o.bird) { const fl = Math.sin(t * 16) > 0; g.fillStyle = "#0E0E10"; g.beginPath(); g.ellipse(o.x + o.w / 2, o.y - o.h / 2, 14, 8, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(o.x + 10, o.y - o.h / 2); g.lineTo(o.x + 18, o.y - o.h / 2 + (fl ? -18 : 14)); g.lineTo(o.x + 26, o.y - o.h / 2); g.fill(); g.fillStyle = "#DDFF4A"; g.fillRect(o.x - 2, o.y - o.h / 2 - 2, 6, 3); }
        else { g.fillStyle = "#3D2EFF"; g.beginPath(); g.roundRect(o.x, o.y - o.h, o.w, o.h, 5); g.fill(); g.fillStyle = "#2A1ED6"; g.fillRect(o.x + o.w - 6, o.y - o.h + 4, 4, o.h - 4); } }
      // runner
      const px = 80, d = duck && p.onGround, run = state === "play" && p.onGround ? Math.sin(t * 22) : 0.4;
      g.strokeStyle = "#0E0E10"; g.lineWidth = 5; g.lineCap = "round";
      if (d) { g.fillStyle = "#0E0E10"; g.beginPath(); g.roundRect(px - 22, p.y - 26, 40, 16, 8); g.fill(); g.beginPath(); g.arc(px + 20, p.y - 22, 8, 0, 7); g.fill(); g.beginPath(); g.moveTo(px - 10, p.y - 12); g.lineTo(px - 14 + run * 6, p.y); g.moveTo(px + 6, p.y - 12); g.lineTo(px + 8 - run * 6, p.y); g.stroke(); }
      else { g.beginPath(); g.moveTo(px, p.y - 22); g.lineTo(px + run * 10, p.y); g.moveTo(px, p.y - 22); g.lineTo(px - run * 10, p.y); g.moveTo(px, p.y - 22); g.lineTo(px + 2, p.y - 40); g.moveTo(px + 1, p.y - 36); g.lineTo(px - run * 12, p.y - 26); g.moveTo(px + 1, p.y - 36); g.lineTo(px + run * 12, p.y - 26); g.stroke(); g.fillStyle = "#0E0E10"; g.beginPath(); g.arc(px + 3, p.y - 48, 8, 0, 7); g.fill(); g.fillStyle = "#DDFF4A"; g.fillRect(px - 5, p.y - 55, 16, 4); }
      g.fillStyle = "#0E0E10"; g.font = "800 18px Plus Jakarta Sans, system-ui"; g.textAlign = "right"; g.fillText(Math.floor(dist) + " m", W - 18, 32);
      if (state === "ready") { g.textAlign = "center"; g.font = "700 18px Plus Jakarta Sans, system-ui"; g.fillText("Press Space or tap to run", W / 2, 110); }
    });
  },
});
