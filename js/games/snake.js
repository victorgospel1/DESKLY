GK.register("snake", {
  realtime: true,
  howto: `<p>Steer the snake with the <b>arrow keys</b>, <b>WASD</b>, swipes or the buttons. Eat the yellow food to grow.</p><p>The gold star is a bonus worth 5, but it disappears fast. Hitting a wall or your own tail ends the game. The snake speeds up as it grows.</p>`,
  async init(ctx) {
    const wrap = await ctx.menu({ title: "Snake", text: "Choose the walls.", cols: true, options: [{ label: "Solid walls", sub: "Classic", value: false, main: true }, { label: "Wrap around", sub: "Go through edges", value: true }] });
    const N = 24, S = 25, W = N * S, cv = ctx.canvas(W, W), g = cv.g;
    let snake = [[12, 12], [11, 12], [10, 12]], dir = [1, 0], qd = [], food, bonus = null, score = 0, acc = 0, over = false, started = false, eaten = 0, pulse = 0;
    const free = () => { for (;;) { const p = [ctx.rand(0, N - 1), ctx.rand(0, N - 1)]; if (!snake.some(([x, y]) => x === p[0] && y === p[1]) && !(food && food[0] === p[0] && food[1] === p[1])) return p; } };
    food = free();
    const turn = (d) => { if (!started) started = true; const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d]; if (!v) return; const last = qd.length ? qd[qd.length - 1] : dir; if (v[0] === -last[0] && v[1] === -last[1]) return; if (v[0] === last[0] && v[1] === last[1]) return; if (qd.length < 3) qd.push(v); };
    ctx.keys((e, d) => { if (d) { e.preventDefault(); turn(d); } else if (e.key === " " && !started) { e.preventDefault(); started = true; } });
    ctx.swipe(cv.cv, (d) => (d === "tap" ? (started = true) : turn(d)));
    ctx.pad([["left", "fa-arrow-left"], ["up", "fa-arrow-up"], ["down", "fa-arrow-down"], ["right", "fa-arrow-right"]], (k, dn) => dn && turn(k));
    function step() {
      if (qd.length) dir = qd.shift();
      let [hx, hy] = snake[0]; hx += dir[0]; hy += dir[1];
      if (wrap) { hx = (hx + N) % N; hy = (hy + N) % N; }
      if (hx < 0 || hy < 0 || hx >= N || hy >= N || snake.slice(0, -1).some(([x, y]) => x === hx && y === hy)) { over = true; ctx.beep(110, 0.5, "sawtooth", 0.05); ctx.after(300, () => ctx.over({ title: "Game over", big: score.toLocaleString(), text: `Length ${snake.length}`, score })); return; }
      snake.unshift([hx, hy]);
      if (hx === food[0] && hy === food[1]) { score++; eaten++; food = free(); ctx.beep(660, 0.05, "square", 0.03); if (eaten % 5 === 0) bonus = { p: free(), t: 6 }; }
      else if (bonus && hx === bonus.p[0] && hy === bonus.p[1]) { score += 5; bonus = null; ctx.beep(990, 0.12, "triangle"); snake.push(snake[snake.length - 1]); }
      else snake.pop();
      ctx.score(score);
    }
    ctx.loop((dt) => {
      pulse += dt;
      if (started && !over) { const speed = Math.max(0.055, 0.13 - snake.length * 0.0018); acc += dt; while (acc >= speed && !over) { acc -= speed; step(); } if (bonus) { bonus.t -= dt; if (bonus.t <= 0) bonus = null; } }
      g.fillStyle = "#0E0E10"; g.fillRect(0, 0, W, W);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) { g.fillStyle = "rgba(255,255,255,.025)"; g.fillRect(x * S, y * S, S, S); }
      if (!wrap) { g.strokeStyle = "rgba(201,214,255,.35)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, W - 3); }
      const r = S * (0.32 + Math.sin(pulse * 6) * 0.04);
      g.fillStyle = "#DDFF4A"; g.shadowColor = "#DDFF4A"; g.shadowBlur = 12; g.beginPath(); g.arc(food[0] * S + S / 2, food[1] * S + S / 2, r, 0, 7); g.fill(); g.shadowBlur = 0;
      if (bonus) { g.save(); g.translate(bonus.p[0] * S + S / 2, bonus.p[1] * S + S / 2); g.rotate(pulse * 2); g.fillStyle = bonus.t < 2 && Math.floor(pulse * 8) % 2 ? "#fff" : "#FFE08A"; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? S * 0.2 : S * 0.46, a = (i * Math.PI) / 5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); g.restore(); }
      snake.forEach(([x, y], i) => { const t = i / snake.length; g.fillStyle = i === 0 ? "#fff" : `rgb(${46 + t * 60},${91 + t * 60},255)`; g.beginPath(); g.roundRect(x * S + 2, y * S + 2, S - 4, S - 4, i === 0 ? 8 : 6); g.fill(); });
      const [hx, hy] = snake[0], px = -dir[1], py = dir[0], cx = hx * S + S / 2 + dir[0] * S * 0.15, cy = hy * S + S / 2 + dir[1] * S * 0.15; g.fillStyle = "#0E0E10";
      for (const k of [1, -1]) { g.beginPath(); g.arc(cx + px * S * 0.2 * k, cy + py * S * 0.2 * k, 2.6, 0, 7); g.fill(); }
      if (!started) { g.fillStyle = "rgba(15,21,48,.75)"; g.fillRect(0, 0, W, W); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "800 30px Plus Jakarta Sans, system-ui"; g.fillText("SNAKE", W / 2, W / 2 - 10); g.font = "600 15px Plus Jakarta Sans, system-ui"; g.fillStyle = "#C9D6FF"; g.fillText("Press an arrow key or swipe to start", W / 2, W / 2 + 22); }
    });
    ctx.score(0);
  },
});
