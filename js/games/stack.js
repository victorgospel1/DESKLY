GK.register("stack", {
  realtime: true,
  howto: `<p>A block slides back and forth. Tap, click or press <b>Space</b> to drop it on the stack.</p><p>Any part hanging over the edge gets sliced off, so the blocks get smaller. Land it perfectly to keep its full size. How high can you build?</p>`,
  init(ctx) {
    const W = 420, H = 640, cv = ctx.canvas(W, H), g = cv.g, BH = 30;
    let stack, cur, dir, speed, cam, over = false, started = false, falling = [], perfect = 0, hue = 0;
    const color = (i) => { const c = ["#3D2EFF", "#4A70FF", "#6F8DFF", "#9DB2FF", "#C9D6FF", "#FFE08A", "#DDFF4A", "#F5A623"]; return c[i % c.length]; };
    function reset() { stack = [{ x: 110, w: 200 }]; next(); cam = 0; }
    function next() { const top = stack[stack.length - 1]; dir = stack.length % 2 ? 1 : -1; speed = Math.min(420, 160 + stack.length * 8); cur = { x: dir > 0 ? -top.w * 0.6 : W - top.w * 0.4, w: top.w }; }
    reset();
    function drop() {
      if (over) return; if (!started) { started = true; return; }
      const top = stack[stack.length - 1], l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w), ov = r - l;
      if (ov <= 0) { falling.push({ x: cur.x, w: cur.w, y: stack.length, vy: 0, c: color(stack.length) }); over = true; ctx.beep(120, 0.5, "sawtooth", 0.05); const sc = stack.length - 1; ctx.after(700, () => ctx.over({ title: "It fell!", big: sc + (sc === 1 ? " block" : " blocks"), score: sc })); return; }
      if (Math.abs(cur.x - top.x) < 5) { perfect++; stack.push({ x: top.x, w: top.w, perfect: 0.5 }); ctx.beep(600 + Math.min(perfect, 10) * 60, 0.1, "triangle", 0.04); }
      else { perfect = 0; if (cur.x < top.x) falling.push({ x: cur.x, w: top.x - cur.x, y: stack.length, vy: 0, c: color(stack.length) }); else falling.push({ x: r, w: cur.x + cur.w - r, y: stack.length, vy: 0, c: color(stack.length) }); stack.push({ x: l, w: ov }); ctx.beep(400, 0.05, "square", 0.025); }
      ctx.score(stack.length - 1); next();
    }
    ctx.on(cv.cv, "pointerdown", (e) => { e.preventDefault(); drop(); });
    ctx.keys((e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); drop(); } });
    ctx.loop((dt) => {
      hue += dt;
      if (started && !over) { cur.x += dir * speed * dt; if (cur.x > W - cur.w * 0.15 && dir > 0) dir = -1; if (cur.x < -cur.w * 0.85 && dir < 0) dir = 1; }
      const target = Math.max(0, stack.length - 12) * BH; cam += (target - cam) * Math.min(1, dt * 5);
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0E0E10"); bg.addColorStop(1, "#1E2A66"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      const y = (i) => H - 60 - (i + 1) * BH + cam;
      stack.forEach((b, i) => { const yy = y(i); if (yy > H || yy < -BH) return; g.fillStyle = color(i); g.fillRect(b.x, yy, b.w, BH - 2); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(b.x, yy, b.w, 5);
        if (b.perfect > 0) { b.perfect -= dt; g.strokeStyle = `rgba(255,255,255,${b.perfect * 2})`; g.lineWidth = 3; g.strokeRect(b.x - (0.5 - b.perfect) * 30, yy - (0.5 - b.perfect) * 20, b.w + (0.5 - b.perfect) * 60, BH + (0.5 - b.perfect) * 40); } });
      if (!over) { const yy = y(stack.length); g.fillStyle = color(stack.length); g.fillRect(cur.x, yy, cur.w, BH - 2); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(cur.x, yy, cur.w, 5); }
      falling.forEach((f) => { f.vy += 1400 * dt; f.off = (f.off || 0) + f.vy * dt; g.fillStyle = f.c; g.globalAlpha = Math.max(0, 1 - f.off / 500); g.fillRect(f.x, y(f.y) + f.off, f.w, BH - 2); g.globalAlpha = 1; });
      falling = falling.filter((f) => f.off < 700);
      g.fillStyle = "#fff"; g.font = "800 54px Plus Jakarta Sans, system-ui"; g.textAlign = "center"; g.fillText(stack.length - 1, W / 2, 90);
      if (perfect >= 2 && !over) { g.font = "700 15px Plus Jakarta Sans, system-ui"; g.fillStyle = "#DDFF4A"; g.fillText(`Perfect ×${perfect}`, W / 2, 118); }
      if (!started) { g.font = "700 17px Plus Jakarta Sans, system-ui"; g.fillStyle = "#C9D6FF"; g.fillText("Tap or press Space to start", W / 2, 160); }
    });
    ctx.score(0);
  },
});
