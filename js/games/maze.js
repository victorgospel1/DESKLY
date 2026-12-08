GK.register("maze", {
  scoreLabel: "Level",
  realtime: true,
  howto: `<p>Guide the blue dot to the yellow exit. Use the <b>arrow keys</b>, <b>WASD</b>, swipe, or the on-screen buttons.</p><p>Every level is a new maze, a little bigger than the last. Beat the clock for bonus seconds on the next level.</p>`,
  init(ctx) {
    let level = 1, maze, n, px, py, trail, timeLeft, over = false, anim = { x: 0, y: 0 };
    const W = 600, Hh = 600, cv = ctx.canvas(W, Hh), g = cv.g;
    function build() {
      n = Math.min(6 + level * 2, 40);
      maze = Array.from({ length: n * n }, () => ({ n: 1, s: 1, e: 1, w: 1, v: 0 }));
      const st = [0]; maze[0].v = 1;
      while (st.length) { const i = st[st.length - 1], r = i / n | 0, c = i % n;
        const opts = [[r - 1, c, "n", "s"], [r + 1, c, "s", "n"], [r, c - 1, "w", "e"], [r, c + 1, "e", "w"]].filter(([a, b]) => a >= 0 && a < n && b >= 0 && b < n && !maze[a * n + b].v);
        if (!opts.length) { st.pop(); continue; }
        const [a, b, d, o] = ctx.pick(opts), j = a * n + b; maze[i][d] = 0; maze[j][o] = 0; maze[j].v = 1; st.push(j); }
      px = py = 0; anim = { x: 0, y: 0 }; trail = new Set([0]); timeLeft = (timeLeft > 0 ? Math.min(timeLeft, 20) : 0) + 15 + n * 1.6;
    }
    function step(d) {
      if (over || ctx.paused) return;
      const cell = maze[py * n + px], map = { up: ["n", 0, -1], down: ["s", 0, 1], left: ["w", -1, 0], right: ["e", 1, 0] }[d];
      if (!map || cell[map[0]]) { ctx.beep(160, 0.03, "square", 0.015); return; }
      px += map[1]; py += map[2]; trail.add(py * n + px); ctx.beep(560, 0.02, "sine", 0.015);
      if (px === n - 1 && py === n - 1) { ctx.beep(880, 0.2, "triangle"); level++; ctx.score(level); build(); }
    }
    ctx.loop((dt) => {
      if (over) return;
      timeLeft -= dt;
      if (timeLeft <= 0) { over = true; ctx.over({ title: "Out of time", text: `You reached level ${level}.`, score: level, big: "Level " + level }); }
      anim.x += (px - anim.x) * Math.min(1, dt * 18); anim.y += (py - anim.y) * Math.min(1, dt * 18);
      const s = (W - 40) / n, o = 20;
      g.fillStyle = "#0E0E10"; g.fillRect(0, 0, W, Hh);
      g.fillStyle = "rgba(61,46,255,.18)"; trail.forEach((i) => g.fillRect(o + (i % n) * s + 2, o + (i / n | 0) * s + 2, s - 4, s - 4));
      g.fillStyle = "#DDFF4A"; g.beginPath(); g.roundRect(o + (n - 1) * s + s * 0.18, o + (n - 1) * s + s * 0.18, s * 0.64, s * 0.64, s * 0.15); g.fill();
      g.strokeStyle = "#C9D6FF"; g.lineWidth = Math.max(2, s / 8); g.lineCap = "round"; g.beginPath();
      for (let i = 0; i < n * n; i++) { const x = o + (i % n) * s, y = o + (i / n | 0) * s, m = maze[i];
        if (m.n) { g.moveTo(x, y); g.lineTo(x + s, y); } if (m.w) { g.moveTo(x, y); g.lineTo(x, y + s); }
        if ((i % n) === n - 1 && m.e) { g.moveTo(x + s, y); g.lineTo(x + s, y + s); } if ((i / n | 0) === n - 1 && m.s) { g.moveTo(x, y + s); g.lineTo(x + s, y + s); } }
      g.stroke();
      g.fillStyle = "#3D2EFF"; g.shadowColor = "#3D2EFF"; g.shadowBlur = 14; g.beginPath(); g.arc(o + anim.x * s + s / 2, o + anim.y * s + s / 2, s * 0.3, 0, 7); g.fill(); g.shadowBlur = 0;
      ctx.status(`Level <b>${level}</b> · ${n} × ${n} · <b class="${timeLeft < 10 ? "text-danger" : ""}">${Math.max(0, Math.ceil(timeLeft))}s</b> left`);
    });
    ctx.keys((e, d) => { if (d) { e.preventDefault(); step(d); } });
    ctx.swipe(cv.cv, (d) => d !== "tap" && step(d));
    ctx.pad([["left", "fa-arrow-left"], ["up", "fa-arrow-up"], ["down", "fa-arrow-down"], ["right", "fa-arrow-right"]], (k, dn) => dn && step(k));
    build(); ctx.score(level);
  },
});
