GK.register("flappy", {
  realtime: true,
  howto: `<p>Tap, click or press <b>Space</b> to flap. Fly through the gaps between the pillars. Each pillar you pass is one point.</p><p>The gaps get a little tighter as you go.</p>`,
  init(ctx) {
    const W = 420, H = 640, cv = ctx.canvas(W, H), g = cv.g;
    let bird, pipes, score, state = "ready", t = 0, groundX = 0, clouds = Array.from({ length: 5 }, (_, i) => ({ x: i * 110, y: 60 + (i * 47) % 200, s: 0.6 + (i % 3) * 0.3 }));
    function reset() { bird = { y: H / 2 - 40, v: 0, r: 15 }; pipes = []; score = 0; t = 0; ctx.score(0); }
    reset();
    const flap = () => { if (state === "ready") state = "play"; if (state === "play") { bird.v = -330; ctx.beep(620, 0.05, "sine", 0.03); } };
    ctx.on(cv.cv, "pointerdown", (e) => { e.preventDefault(); flap(); });
    ctx.keys((e) => { if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); flap(); } });
    ctx.loop((dt) => {
      t += dt;
      if (state === "play") {
        bird.v += 980 * dt; bird.y += bird.v * dt;
        if (!pipes.length || pipes[pipes.length - 1].x < W - 210) { const gap = Math.max(130, 175 - score * 2); pipes.push({ x: W + 30, top: 70 + Math.random() * (H - 230 - gap), gap, done: false }); }
        for (const p of pipes) { p.x -= 150 * dt; if (!p.done && p.x + 30 < 90) { p.done = true; score++; ctx.score(score); ctx.beep(880, 0.06, "triangle", 0.03); }
          if (90 + bird.r > p.x - 2 && 90 - bird.r < p.x + 62 && (bird.y - bird.r < p.top || bird.y + bird.r > p.top + p.gap)) state = "dead"; }
        pipes = pipes.filter((p) => p.x > -80);
        if (bird.y + bird.r > H - 70 || bird.y < -40) state = "dead";
        if (state === "dead") { ctx.beep(140, 0.4, "sawtooth", 0.05); ctx.after(600, () => ctx.over({ title: "Ouch!", big: String(score), text: score === 1 ? "1 pillar" : `${score} pillars`, score })); }
        groundX = (groundX - 150 * dt) % 24;
      } else if (state === "ready") bird.y = H / 2 - 40 + Math.sin(t * 4) * 8;
      else if (state === "dead" && bird.y < H - 85) { bird.v += 980 * dt; bird.y = Math.min(H - 85, bird.y + bird.v * dt); }
      // draw
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#9DB2FF"); sky.addColorStop(1, "#EEECFF"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.8)"; clouds.forEach((c) => { if (state === "play") c.x -= 20 * c.s * dt; if (c.x < -80) c.x = W + 20; g.beginPath(); g.arc(c.x, c.y, 22 * c.s, 0, 7); g.arc(c.x + 24 * c.s, c.y - 8 * c.s, 26 * c.s, 0, 7); g.arc(c.x + 50 * c.s, c.y, 20 * c.s, 0, 7); g.fill(); });
      for (const p of pipes) { for (const [y, h] of [[0, p.top], [p.top + p.gap, H - 70 - p.top - p.gap]]) { g.fillStyle = "#3D2EFF"; g.fillRect(p.x, y, 60, h); g.fillStyle = "#2A1ED6"; g.fillRect(p.x + 44, y, 16, h); g.fillStyle = "#0E0E10"; g.beginPath(); g.roundRect(p.x - 5, y === 0 ? p.top - 24 : y, 70, 24, 6); g.fill(); } }
      g.fillStyle = "#0E0E10"; g.fillRect(0, H - 70, W, 70); g.fillStyle = "#DDFF4A"; for (let x = groundX; x < W; x += 24) g.fillRect(x, H - 70, 12, 6);
      g.save(); g.translate(90, bird.y); g.rotate(Math.max(-0.5, Math.min(1.2, bird.v / 500)));
      g.fillStyle = "#DDFF4A"; g.beginPath(); g.ellipse(0, 0, bird.r + 3, bird.r, 0, 0, 7); g.fill();
      g.fillStyle = "#F5A623"; g.beginPath(); g.ellipse(-4, 4 + Math.sin(t * 22) * (state === "play" ? 3 : 1), 9, 6, -0.3, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(7, -5, 5.5, 0, 7); g.fill(); g.fillStyle = "#0E0E10"; g.beginPath(); g.arc(8.5, -5, 2.6, 0, 7); g.fill();
      g.fillStyle = "#E5484D"; g.beginPath(); g.moveTo(14, 0); g.lineTo(24, 3); g.lineTo(14, 7); g.fill(); g.restore();
      g.fillStyle = "#fff"; g.font = "800 46px Plus Jakarta Sans, system-ui"; g.textAlign = "center"; g.strokeStyle = "#0E0E10"; g.lineWidth = 6; g.strokeText(score, W / 2, 80); g.fillText(score, W / 2, 80);
      if (state === "ready") { g.font = "700 17px Plus Jakarta Sans, system-ui"; g.lineWidth = 4; g.strokeText("Tap or press Space to fly", W / 2, H / 2 + 60); g.fillText("Tap or press Space to fly", W / 2, H / 2 + 60); }
    });
  },
});
