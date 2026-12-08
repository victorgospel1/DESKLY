GK.register("pong", {
  realtime: true,
  scoreLabel: "Match",
  howto: `<p>Move your paddle (left) with the <b>mouse</b>, a <b>finger</b>, or <b>W/S</b> and the <b>arrow keys</b>. Don't let the ball past you.</p><p>Where the ball hits your paddle changes its angle. The ball speeds up on every hit. First to 7 wins.</p>`,
  async init(ctx) {
    const lvl = await ctx.menu({ title: "Pong", text: "Choose the computer's skill.", options: [{ label: "Easy", value: 0.55, icon: "fa-seedling" }, { label: "Medium", value: 0.8, icon: "fa-grip-lines-vertical", main: true }, { label: "Hard", value: 1.05, icon: "fa-crown" }] });
    const W = 720, H = 440, cv = ctx.canvas(W, H), g = cv.g, PH = 80;
    let me = H / 2, cpu = H / 2, ball, sc = [0, 0], over = false, keys = {}, serveT = 1, trail = [];
    const serve = (dir) => { ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, dir }; serveT = 0.9; };
    serve(Math.random() < 0.5 ? -1 : 1);
    ctx.on(cv.cv, "pointermove", (e) => { me = cv.pos(e).y; });
    ctx.on(cv.cv, "touchmove", (e) => { me = cv.pos(e).y; e.preventDefault(); }, { passive: false });
    ctx.keys((e, d) => { if (d === "up" || d === "down") { keys[d] = true; e.preventDefault(); } });
    ctx.keyup((e, d) => { if (d) keys[d] = false; });
    ctx.pad([["up", "fa-arrow-up"], ["down", "fa-arrow-down"]], (k, dn) => (keys[k] = dn));
    ctx.loop((dt) => {
      if (over) return;
      if (keys.up) me -= 480 * dt; if (keys.down) me += 480 * dt; me = Math.max(PH / 2, Math.min(H - PH / 2, me));
      if (serveT > 0) { serveT -= dt; if (serveT <= 0) { const a = (Math.random() - 0.5) * 0.8, s = 360; ball.vx = Math.cos(a) * s * ball.dir; ball.vy = Math.sin(a) * s; } }
      // computer: predicts with error proportional to skill
      const target = ball.vx > 0 ? ball.y + (Math.sin(performance.now() / 600) * 40) / lvl : H / 2;
      const cs = 330 * lvl; cpu += Math.max(-cs * dt, Math.min(cs * dt, target - cpu)); cpu = Math.max(PH / 2, Math.min(H - PH / 2, cpu));
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.y < 8) { ball.y = 8; ball.vy = Math.abs(ball.vy); ctx.beep(300, 0.02, "square", 0.015); } if (ball.y > H - 8) { ball.y = H - 8; ball.vy = -Math.abs(ball.vy); ctx.beep(300, 0.02, "square", 0.015); }
      const hitPaddle = (px, py, side) => { if (Math.abs(ball.x - px) < 14 && Math.abs(ball.y - py) < PH / 2 + 8 && Math.sign(ball.vx) === side) { const off = (ball.y - py) / (PH / 2), sp = Math.min(Math.hypot(ball.vx, ball.vy) * 1.06, 900), a = off * 0.9; ball.vx = -side * Math.cos(a) * sp; ball.vy = Math.sin(a) * sp; ctx.beep(side < 0 ? 520 : 420, 0.04, "square", 0.025); } };
      hitPaddle(30, me, -1); hitPaddle(W - 30, cpu, 1);
      if (ball.x < -20 || ball.x > W + 20) { const p = ball.x > W ? 0 : 1; sc[p]++; ctx.beep(p === 0 ? 880 : 180, 0.2, "triangle"); ctx.score(sc[0] + " – " + sc[1]);
        if (sc[p] >= 7) { over = true; ctx.after(300, () => ctx.over({ title: p === 0 ? "You win!" : "Computer wins", text: `Final score ${sc[0]} – ${sc[1]}.`, win: p === 0 })); } else serve(p === 0 ? 1 : -1); }
      trail.push([ball.x, ball.y]); if (trail.length > 8) trail.shift();
      g.fillStyle = "#0E0E10"; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(201,214,255,.2)"; for (let y = 10; y < H; y += 26) g.fillRect(W / 2 - 2, y, 4, 14);
      g.fillStyle = "rgba(201,214,255,.18)"; g.font = "800 72px Plus Jakarta Sans, system-ui"; g.textAlign = "center"; g.fillText(sc[0], W / 2 - 80, 90); g.fillText(sc[1], W / 2 + 80, 90);
      g.fillStyle = "#3D2EFF"; g.beginPath(); g.roundRect(22, me - PH / 2, 12, PH, 6); g.fill(); g.fillStyle = "#DDFF4A"; g.beginPath(); g.roundRect(W - 34, cpu - PH / 2, 12, PH, 6); g.fill();
      trail.forEach(([x, y], i) => { g.globalAlpha = i / trail.length * 0.35; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }); g.globalAlpha = 1;
      g.fillStyle = "#fff"; g.beginPath(); g.arc(ball.x, ball.y, 8, 0, 7); g.fill();
      g.fillStyle = "#C9D6FF"; g.font = "700 12px Plus Jakarta Sans, system-ui"; g.fillText("YOU", 60, H - 14); g.fillText("CPU", W - 60, H - 14);
    });
    ctx.score("0 – 0");
  },
});
