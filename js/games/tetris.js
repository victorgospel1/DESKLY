GK.register("tetris", {
  realtime: true,
  howto: `<p>Fit the falling blocks together to fill whole rows. Full rows clear and score points. Clearing four at once scores the most.</p>
    <h4>Keys</h4><ul><li><span class="tg-kbd">←</span> <span class="tg-kbd">→</span> move, <span class="tg-kbd">↓</span> soft drop</li><li><span class="tg-kbd">↑</span> or <span class="tg-kbd">X</span> rotate, <span class="tg-kbd">Z</span> rotate back</li><li><span class="tg-kbd">Space</span> hard drop, <span class="tg-kbd">C</span> hold</li><li><span class="tg-kbd">P</span> pause</li></ul><p>On a phone, use the buttons or swipe: sideways to move, up to rotate, down to drop.</p>`,
  init(ctx) {
    const COLS = 10, ROWS = 20, CS = 30, W = 480, H = 600;
    const cv = ctx.canvas(W, H), g = cv.g;
    const SH = { I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], O: [[1, 1], [1, 1]], T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]] };
    const COL = { I: "#5B8CFF", O: "#DDFF4A", T: "#9B6BFF", S: "#3CCB7F", Z: "#FF6B6E", J: "#3D2EFF", L: "#FF9F43" };
    const rot = (m) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
    let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null)), bag = [], queue = [], cur, hold = null, canHold = true;
    let score = 0, lines = 0, level = 1, drop = 0, lock = 0, lockMoves = 0, over = false, started = false, clearing = null;
    const nextType = () => { if (!bag.length) bag = ctx.shuffle(Object.keys(SH)); return bag.pop(); };
    const fill = () => { while (queue.length < 4) queue.push(nextType()); };
    function spawn(t) { fill(); const type = t || queue.shift(); fill(); const m = SH[type].map((r) => r.slice()); cur = { t: type, m, x: Math.floor((COLS - m[0].length) / 2), y: type === "I" ? -1 : 0 }; lock = 0; lockMoves = 0;
      if (hit(cur.m, cur.x, cur.y)) { over = true; ctx.beep(110, 0.6, "sawtooth", 0.05); ctx.after(300, () => ctx.over({ title: "Game over", big: score.toLocaleString(), text: `${lines} lines · level ${level}`, score })); } }
    function hit(m, x, y) { for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) { if (!m[r][c]) continue; const gx = x + c, gy = y + r; if (gx < 0 || gx >= COLS || gy >= ROWS) return true; if (gy >= 0 && grid[gy][gx]) return true; } return false; }
    const ground = () => hit(cur.m, cur.x, cur.y + 1);
    function move(dx) { if (!hit(cur.m, cur.x + dx, cur.y)) { cur.x += dx; if (ground() && lockMoves < 15) { lock = 0; lockMoves++; } ctx.beep(300, 0.015, "square", 0.01); return true; } return false; }
    function rotate(dir) { let m = cur.m; m = dir > 0 ? rot(m) : rot(rot(rot(m))); for (const [kx, ky] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0], [0, 1]]) if (!hit(m, cur.x + kx, cur.y + ky)) { cur.m = m; cur.x += kx; cur.y += ky; if (ground() && lockMoves < 15) { lock = 0; lockMoves++; } ctx.beep(520, 0.02, "square", 0.012); return; } }
    function place() {
      for (let r = 0; r < cur.m.length; r++) for (let c = 0; c < cur.m[r].length; c++) if (cur.m[r][c]) { const y = cur.y + r; if (y < 0) { over = true; ctx.after(200, () => ctx.over({ title: "Game over", big: score.toLocaleString(), text: `${lines} lines · level ${level}`, score })); return; } grid[y][cur.x + c] = cur.t; }
      const full = []; grid.forEach((row, i) => row.every((x) => x) && full.push(i));
      if (full.length) { clearing = { rows: full, t: 0 }; ctx.beep([0, 520, 620, 740, 980][full.length], 0.15, "triangle", 0.05); }
      else { ctx.beep(200, 0.03, "square", 0.015); spawn(); }
      canHold = true;
    }
    function finishClear() { const n = clearing.rows.length; grid = grid.filter((_, i) => !clearing.rows.includes(i)); while (grid.length < ROWS) grid.unshift(Array(COLS).fill(null));
      score += [0, 100, 300, 500, 800][n] * level; lines += n; level = 1 + Math.floor(lines / 10); clearing = null; ctx.score(score); spawn(); }
    function hardDrop() { let d = 0; while (!hit(cur.m, cur.x, cur.y + 1)) { cur.y++; d++; } score += d * 2; ctx.score(score); place(); }
    function holdPiece() { if (!canHold) return; const t = cur.t; if (hold) { const h = hold; hold = t; spawn(h); } else { hold = t; spawn(); } canHold = false; ctx.beep(440, 0.04); }
    const act = (a) => { if (!started) { started = true; return; } if (over || ctx.paused || clearing) return;
      if (a === "left") move(-1); else if (a === "right") move(1); else if (a === "down") { if (!hit(cur.m, cur.x, cur.y + 1)) { cur.y++; score++; ctx.score(score); drop = 0; } } else if (a === "rot") rotate(1); else if (a === "rotl") rotate(-1); else if (a === "drop") hardDrop(); else if (a === "hold") holdPiece(); };
    ctx.keys((e, d) => { const k = e.key; let a = null;
      if (d === "left" || d === "right" || d === "down") a = d; else if (d === "up" || k === "x" || k === "X") a = "rot"; else if (k === "z" || k === "Z") a = "rotl"; else if (k === " ") a = "drop"; else if (k === "c" || k === "C" || k === "Shift") a = "hold"; else if (k === "Enter") a = "start";
      if (a) { e.preventDefault(); act(a); } });
    ctx.swipe(cv.cv, (d) => act(d === "tap" || d === "up" ? "rot" : d === "down" ? "drop" : d));
    const rep = {}; ctx.pad([["left", "fa-arrow-left"], ["rot", "fa-rotate-right"], ["right", "fa-arrow-right"], ["down", "fa-arrow-down"], ["drop", "fa-angles-down"], ["hold", "Hold"]], (k, dn) => {
      clearInterval(rep[k]); if (!dn) return; act(k); if (k === "left" || k === "right" || k === "down") { const t0 = setTimeout(() => { rep[k] = setInterval(() => act(k), 60); }, 170); rep[k] = t0; } });
    ctx.cleanup(() => Object.values(rep).forEach((x) => { clearInterval(x); clearTimeout(x); }));
    function cell(x, y, color, alpha = 1, size = CS) { g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); g.roundRect(x + 1, y + 1, size - 2, size - 2, size * 0.18); g.fill(); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x + 3, y + 3, size - 6, size * 0.18); g.globalAlpha = 1; }
    function mini(t, x, y, s = 18) { if (!t) return; const m = SH[t], w = m[0].length * s, hgt = m.filter((r) => r.some((v) => v)).length * s, off = m.findIndex((r) => r.some((v) => v)); m.forEach((r, ry) => r.forEach((v, rx) => v && cell(x - w / 2 + rx * s, y - hgt / 2 + (ry - off) * s, COL[t], 1, s))); }
    spawn();
    ctx.loop((dt) => {
      if (started && !over) {
        if (clearing) { clearing.t += dt; if (clearing.t > 0.28) finishClear(); }
        else { const speed = Math.max(0.05, 0.8 * Math.pow(0.85, level - 1)); drop += dt; if (ground()) { lock += dt; if (lock > 0.5) place(); } else if (drop >= speed) { drop = 0; cur.y++; } }
      }
      // draw
      g.fillStyle = "#0E0E10"; g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgba(255,255,255,.04)"; g.lineWidth = 1; for (let x = 0; x <= COLS; x++) { g.beginPath(); g.moveTo(x * CS + 0.5, 0); g.lineTo(x * CS + 0.5, H); g.stroke(); } for (let y = 0; y <= ROWS; y++) { g.beginPath(); g.moveTo(0, y * CS + 0.5); g.lineTo(COLS * CS, y * CS + 0.5); g.stroke(); }
      grid.forEach((row, y) => row.forEach((t, x) => { if (!t) return; const flash = clearing && clearing.rows.includes(y); cell(x * CS, y * CS, flash ? "#fff" : COL[t], flash ? 1 - clearing.t * 2 : 1); }));
      if (cur && !over && !clearing) { let gy = cur.y; while (!hit(cur.m, cur.x, gy + 1)) gy++;
        cur.m.forEach((r, ry) => r.forEach((v, rx) => { if (!v) return; if (gy + ry >= 0) { g.strokeStyle = COL[cur.t]; g.globalAlpha = 0.45; g.lineWidth = 2; g.strokeRect((cur.x + rx) * CS + 3, (gy + ry) * CS + 3, CS - 6, CS - 6); g.globalAlpha = 1; } if (cur.y + ry >= 0) cell((cur.x + rx) * CS, (cur.y + ry) * CS, COL[cur.t]); })); }
      // side panel
      const sx = COLS * CS; g.fillStyle = "#151B3A"; g.fillRect(sx, 0, W - sx, H);
      g.fillStyle = "#9FB3FF"; g.font = "700 13px Plus Jakarta Sans, system-ui"; g.textAlign = "center"; const cx = sx + (W - sx) / 2;
      g.fillText("NEXT", cx, 30); queue.slice(0, 3).forEach((t, i) => mini(t, cx, 75 + i * 70, i ? 15 : 20));
      g.fillText("HOLD", cx, 300); mini(hold, cx, 345); if (!canHold && hold) { g.fillStyle = "rgba(21,27,58,.6)"; g.fillRect(sx + 10, 315, W - sx - 20, 60); }
      g.fillStyle = "#9FB3FF"; g.fillText("SCORE", cx, 420); g.fillText("LINES", cx, 480); g.fillText("LEVEL", cx, 540);
      g.fillStyle = "#fff"; g.font = "800 22px Plus Jakarta Sans, system-ui"; g.fillText(score.toLocaleString(), cx, 446); g.fillText(lines, cx, 506); g.fillText(level, cx, 566);
      if (!started) { g.fillStyle = "rgba(15,21,48,.82)"; g.fillRect(0, 0, COLS * CS, H); g.fillStyle = "#fff"; g.font = "800 28px Plus Jakarta Sans, system-ui"; g.fillText("BLOCKS", COLS * CS / 2, 260); g.font = "600 15px Plus Jakarta Sans, system-ui"; g.fillStyle = "#C9D6FF"; g.fillText("Press any key or tap to start", COLS * CS / 2, 295); }
    });
    ctx.on(cv.cv, "pointerdown", () => { if (!started) started = true; });
    ctx.score(0);
  },
});
