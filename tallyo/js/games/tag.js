/* Tag: platform chase. Whoever is "it" when the bomb timer runs out is knocked out. Last one standing wins. */
GK.register("tag", {
  realtime: true,
  scoreLabel: "Round",
  howto: `<p>One player is <b>IT</b> and carries the bomb. Touch another player to pass it on. When the timer hits zero, whoever is IT is knocked out. The last player left wins.</p>
    <h4>Controls</h4><ul><li><b>Player 1</b>: <span class="tg-kbd">A</span> <span class="tg-kbd">D</span> to run, <span class="tg-kbd">W</span> to jump (or the arrow keys when playing alone)</li><li><b>Player 2</b>: <span class="tg-kbd">←</span> <span class="tg-kbd">→</span> to run, <span class="tg-kbd">↑</span> to jump</li><li>Jump again in the air for a double jump. Push into a wall and jump to wall-jump.</li></ul>
    <p>Grab the lightning bolt for a speed boost. Whoever is IT runs a little faster, so keep moving!</p>`,
  async init(ctx) {
    const mode = await ctx.menu({ title: "Tag", text: "Who's playing?", options: [
      { label: "You vs 3 computer players", value: { humans: 1, bots: 3 }, icon: "fa-user", main: true },
      { label: "You vs 1 computer player", value: { humans: 1, bots: 1 }, icon: "fa-user" },
      { label: "2 players + 2 computers", sub: "Share the keyboard", value: { humans: 2, bots: 2 }, icon: "fa-user-group" },
      { label: "2 players, head to head", value: { humans: 2, bots: 0 }, icon: "fa-user-group" }] });
    const mapK = await ctx.menu({ title: "Pick a map", cols: true, options: [{ label: "Rooftops", value: 0, icon: "fa-city" }, { label: "Jungle", value: 1, icon: "fa-tree" }, { label: "Factory", value: 2, icon: "fa-industry" }, { label: "Random", value: -1, icon: "fa-shuffle" }] });
    const W = 960, H = 540, cv = ctx.canvas(W, H), g = cv.g;
    const MAPS = [
      { name: "Rooftops", sky: ["#1B2559", "#3B4F9E"], ground: "#0E0E10", plat: "#2E3550", top: "#DDFF4A",
        solids: [[0, 500, 960, 40], [-40, 0, 40, 540], [960, 0, 40, 540], [430, 380, 100, 120]],
        plats: [[60, 400, 200], [700, 400, 200], [250, 300, 160], [550, 300, 160], [80, 200, 150], [730, 200, 150], [380, 170, 200], [0, 110, 90], [870, 110, 90]] },
      { name: "Jungle", sky: ["#0F3D2E", "#2F7A52"], ground: "#3B2A17", plat: "#5A3E1F", top: "#3CCB7F",
        solids: [[0, 500, 960, 40], [-40, 0, 40, 540], [960, 0, 40, 540], [0, 420, 140, 80], [820, 420, 140, 80]],
        plats: [[180, 410, 140], [640, 410, 140], [400, 340, 160], [120, 280, 140], [700, 280, 140], [300, 210, 120], [540, 210, 120], [420, 120, 120], [40, 160, 110], [810, 160, 110]] },
      { name: "Factory", sky: ["#2A2D38", "#4A4E5C"], ground: "#0E0E10", plat: "#62656F", top: "#FF9F43",
        solids: [[0, 500, 960, 40], [-40, 0, 40, 540], [960, 0, 40, 540], [300, 250, 40, 160], [620, 250, 40, 160]],
        plats: [[40, 420, 200], [720, 420, 200], [340, 410, 280], [120, 320, 160], [680, 320, 160], [380, 250, 200], [60, 210, 140], [760, 210, 140], [330, 130, 300]] },
    ];
    const MAP = MAPS[mapK < 0 ? ctx.rand(0, 2) : mapK];
    const COL = [["#3D2EFF", "You"], ["#DDFF4A", "P2"], ["#E5484D", "Red"], ["#3CCB7F", "Green"]];
    const names = mode.humans === 2 ? ["Player 1", "Player 2", "Bot Red", "Bot Green"] : ["You", "Bot Yellow", "Bot Red", "Bot Green"];
    const n = mode.humans + mode.bots, spawns = [[120, 300], [820, 300], [300, 100], [640, 100]];
    const P = Array.from({ length: n }, (_, i) => ({ i, x: spawns[i][0], y: spawns[i][1], vx: 0, vy: 0, w: 28, h: 36, color: COL[i][0], name: names[i], human: i < mode.humans, alive: true,
      onGround: false, jumps: 0, wall: 0, coyote: 0, face: 1, boost: 0, tagCool: 0, botT: 0, botDir: 0, squash: 0, wins: 0 }));
    let it = ctx.rand(0, n - 1), timer = 20, round = 1, state = "intro", introT = 2.2, parts = [], power = null, powerT = 6, shake = 0, message = "", msgT = 0, keys = {};
    const KEYS = mode.humans === 2 ? [{ l: ["a", "A"], r: ["d", "D"], j: ["w", "W"] }, { l: ["ArrowLeft"], r: ["ArrowRight"], j: ["ArrowUp"] }]
      : [{ l: ["a", "A", "ArrowLeft"], r: ["d", "D", "ArrowRight"], j: ["w", "W", "ArrowUp", " "] }];
    const pressed = (pi, k) => KEYS[pi][k].some((x) => keys[x]);
    const jumpQ = [false, false];
    ctx.keys((e) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) e.preventDefault(); if (!keys[e.key]) KEYS.forEach((K, pi) => { if (K.j.includes(e.key)) jumpQ[pi] = true; }); keys[e.key] = true; });
    ctx.keyup((e) => { keys[e.key] = false; });
    ctx.pad([["left", "fa-arrow-left"], ["right", "fa-arrow-right"], ["jump", "fa-arrow-up"]], (k, dn) => { const map = { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp" }; if (k === "jump" && dn && !keys.ArrowUp) jumpQ[mode.humans === 2 ? 1 : 0] = true; keys[map[k]] = dn; });
    const solidsR = MAP.solids.map(([x, y, w, h]) => ({ x, y, w, h })), platsR = MAP.plats.map(([x, y, w]) => ({ x, y, w, h: 14 }));
    const burst = (x, y, c, k = 14, sp = 260) => { for (let i = 0; i < k; i++) { const a = Math.random() * 7, s = sp * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, t: 0.5 + Math.random() * 0.4, c }); } };
    const say = (m, t = 1.6) => { message = m; msgT = t; };
    function bot(p, dt) {
      const alive = P.filter((q) => q.alive && q !== p); if (!alive.length) return { mx: 0, jump: false };
      const itP = P[it], chasing = p.i === it;
      const target = chasing ? alive.reduce((a, b) => (Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a)) : itP;
      p.botT -= dt; let mx = 0, jump = false;
      const dx = target.x - p.x, dy = target.y - p.y;
      if (chasing) { mx = Math.abs(dx) > 8 ? Math.sign(dx) : 0; if (dy < -60 && p.onGround && Math.random() < 0.08) jump = true; if (Math.abs(dx) < 120 && dy < -20 && Math.random() < 0.06) jump = true; }
      else {
        const d = Math.hypot(dx, dy);
        if (p.botT <= 0) { p.botDir = dx > 0 ? -1 : 1; if (p.x < 90) p.botDir = 1; if (p.x > W - 90) p.botDir = -1; p.botT = 0.35 + Math.random() * 0.5; }
        mx = d < 420 ? p.botDir : Math.random() < 0.02 ? -p.botDir : 0;
        if (d < 170 && Math.random() < 0.09) jump = true;
        if (dy > 40 && d < 220 && Math.random() < 0.06) jump = true; // get above the chaser
      }
      if (p.wall && Math.random() < 0.3) jump = true; // wall jump when stuck
      if (p.onGround && Math.random() < 0.004) jump = true;
      return { mx, jump };
    }
    function physics(p, dt, mx, jump) {
      const isIt = p.i === it, max = (isIt ? 360 : 330) * (p.boost > 0 ? 1.35 : 1), acc = p.onGround ? 2600 : 1700;
      if (mx) { p.vx += mx * acc * dt; p.face = mx; } else { const f = p.onGround ? 2200 : 500; p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), f * dt); }
      p.vx = Math.max(-max, Math.min(max, p.vx));
      p.coyote -= dt;
      if (jump) {
        if (p.onGround || p.coyote > 0) { p.vy = -760; p.jumps = 1; p.coyote = 0; p.squash = 0.15; ctx.beep(520 + p.i * 60, 0.05, "square", 0.015); }
        else if (p.wall) { p.vy = -700; p.vx = -p.wall * 420; p.jumps = 1; ctx.beep(600, 0.04, "square", 0.015); }
        else if (p.jumps < 2) { p.vy = -660; p.jumps = 2; burst(p.x + p.w / 2, p.y + p.h, "rgba(255,255,255,.6)", 6, 90); ctx.beep(700, 0.04, "square", 0.015); }
      }
      const grav = p.vy < 0 && !(p.human ? pressed(p.i, "j") : true) ? 3200 : 2000;
      p.vy = Math.min(p.vy + grav * dt, p.wall && p.vy > 0 ? 260 : 1100);
      // horizontal move & collide
      p.x += p.vx * dt; p.wall = 0;
      for (const s of solidsR) if (p.x < s.x + s.w && p.x + p.w > s.x && p.y < s.y + s.h && p.y + p.h > s.y) { if (p.vx > 0) { p.x = s.x - p.w; p.wall = 1; } else if (p.vx < 0) { p.x = s.x + s.w; p.wall = -1; } p.vx = 0; }
      if (p.wall && p.onGround) p.wall = 0;
      const wasGround = p.onGround; p.onGround = false;
      const prevBottom = p.y + p.h; p.y += p.vy * dt;
      for (const s of solidsR) if (p.x < s.x + s.w && p.x + p.w > s.x && p.y < s.y + s.h && p.y + p.h > s.y) { if (p.vy > 0) { p.y = s.y - p.h; p.onGround = true; } else { p.y = s.y + s.h; } p.vy = 0; }
      const dropping = p.human ? KEYS[p.i] && (p.i === 0 ? keys.s || keys.S || (mode.humans === 1 && keys.ArrowDown) : keys.ArrowDown) : false;
      if (p.vy >= 0 && !dropping) for (const s of platsR) if (p.x + p.w > s.x + 2 && p.x < s.x + s.w - 2 && prevBottom <= s.y + 1 && p.y + p.h >= s.y) { p.y = s.y - p.h; p.vy = 0; p.onGround = true; }
      if (p.onGround) { p.jumps = 0; if (!wasGround) p.squash = 0.12; } else if (wasGround) p.coyote = 0.09;
      if (p.y > H + 100) { p.x = W / 2 - 14; p.y = 40; p.vy = 0; }
      p.squash -= dt; p.boost -= dt; p.tagCool -= dt;
    }
    function drawPlayer(p, t) {
      if (!p.alive) return;
      const isIt = p.i === it, sq = p.squash > 0 ? 1 + p.squash * 1.6 : 1, run = p.onGround && Math.abs(p.vx) > 40 ? Math.sin(t * 22 + p.i) * 3 : 0;
      g.save(); g.translate(p.x + p.w / 2, p.y + p.h); g.scale(sq, 1 / sq);
      if (p.boost > 0) { g.globalAlpha = 0.35; g.fillStyle = p.color; g.fillRect(-p.w / 2 - p.vx * 0.04, -p.h, p.w, p.h); g.globalAlpha = 1; }
      g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-p.w / 2 + 3, -4, p.w - 6, 4);
      g.fillStyle = p.color; g.beginPath(); g.roundRect(-p.w / 2, -p.h + Math.abs(run) * 0.3, p.w, p.h - 6, 8); g.fill();
      g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(-p.w / 2 + 4, -10, 8, 8 + run); g.fillRect(p.w / 2 - 12, -10, 8, 8 - run);
      g.fillStyle = "#fff"; const ex = p.face * 4; g.beginPath(); g.arc(-5 + ex, -p.h + 14, 5, 0, 7); g.arc(6 + ex, -p.h + 14, 5, 0, 7); g.fill();
      g.fillStyle = "#0E0E10"; g.beginPath(); g.arc(-4 + ex + p.face * 1.5, -p.h + 14, 2.4, 0, 7); g.arc(7 + ex + p.face * 1.5, -p.h + 14, 2.4, 0, 7); g.fill();
      if (isIt) { g.fillStyle = "#0E0E10"; g.fillRect(-11, -p.h - 4, 22, 4); }
      g.restore();
      // label + IT bomb
      g.textAlign = "center"; g.font = "800 11px Plus Jakarta Sans, system-ui"; g.fillStyle = "rgba(255,255,255,.85)"; g.fillText(p.name, p.x + p.w / 2, p.y - (isIt ? 34 : 8));
      if (isIt) { const bx = p.x + p.w / 2, by = p.y - 18, pulse = 1 + Math.sin(t * (timer < 5 ? 26 : 10)) * 0.08;
        g.save(); g.translate(bx, by); g.scale(pulse, pulse); g.fillStyle = "#0E0E10"; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.strokeStyle = "#DDFF4A"; g.lineWidth = 2; g.beginPath(); g.moveTo(5, -7); g.quadraticCurveTo(10, -14, 14, -12); g.stroke();
        g.fillStyle = Math.floor(t * 12) % 2 ? "#DDFF4A" : "#E5484D"; g.beginPath(); g.arc(14, -12, 3, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "800 9px Plus Jakarta Sans"; g.fillText("IT", 0, 3); g.restore(); }
    }
    function nextRound() {
      const alive = P.filter((p) => p.alive);
      if (alive.length <= 1) { state = "done"; const w = alive[0]; const human = w && w.human;
        ctx.after(1200, () => ctx.over({ title: w ? (mode.humans === 2 ? w.name + " wins!" : human ? "You win!" : w.name + " wins") : "Draw", text: w ? (human ? `Last one standing after ${round} rounds.` : "Better luck next time.") : "", win: mode.humans === 1 ? !!human : undefined })); return; }
      round++; it = ctx.pick(alive).i; timer = Math.max(10, 20 - round * 1.5); state = "intro"; introT = 1.6; ctx.score(round);
    }
    ctx.loop((dt, t) => {
      t /= 1000;
      if (state === "intro") { introT -= dt; if (introT <= 0) { state = "play"; say(`${P[it].name} ${P[it].human && mode.humans === 1 ? "are" : "is"} IT!`); } }
      if (state === "play") {
        timer -= dt;
        P.forEach((p) => { if (!p.alive) return; let mx = 0, jump = false;
          if (p.human) { mx = (pressed(p.i, "r") ? 1 : 0) - (pressed(p.i, "l") ? 1 : 0); jump = jumpQ[p.i]; jumpQ[p.i] = false; } else ({ mx, jump } = bot(p, dt));
          physics(p, dt, mx, jump); });
        // tagging
        const itP = P[it];
        if (itP.tagCool <= 0) for (const q of P) { if (q === itP || !q.alive) continue;
          if (itP.x < q.x + q.w && itP.x + itP.w > q.x && itP.y < q.y + q.h && itP.y + itP.h > q.y) { it = q.i; q.tagCool = 0.7; itP.tagCool = 0.1; burst(q.x + q.w / 2, q.y + q.h / 2, "#DDFF4A", 18); shake = 0.15; ctx.beep(880, 0.08, "triangle", 0.04); say(`${q.name} ${q.human && mode.humans === 1 ? "are" : "is"} IT!`, 1); break; } }
        // power-up
        powerT -= dt; if (!power && powerT <= 0) { const pl = ctx.pick(platsR); power = { x: pl.x + pl.w / 2, y: pl.y - 22 }; }
        if (power) for (const p of P) if (p.alive && Math.hypot(p.x + p.w / 2 - power.x, p.y + p.h / 2 - power.y) < 28) { p.boost = 4; power = null; powerT = 7 + Math.random() * 5; ctx.beep(990, 0.12, "triangle", 0.04); burst(p.x + p.w / 2, p.y, "#DDFF4A", 10, 160); break; }
        if (timer <= 0) { const v = P[it]; v.alive = false; burst(v.x + v.w / 2, v.y + v.h / 2, "#FF9F43", 50, 420); burst(v.x + v.w / 2, v.y + v.h / 2, "#0E0E10", 30, 300); shake = 0.5; ctx.beep(70, 0.7, "sawtooth", 0.06); say(`${v.name} ${v.human && mode.humans === 1 ? "are" : "is"} out!`, 2); state = "boom"; introT = 1.6; }
      } else if (state === "boom") { introT -= dt; if (introT <= 0) nextRound(); }
      parts.forEach((p) => { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); parts = parts.filter((p) => p.t > 0);
      msgT -= dt; shake -= dt;
      // draw
      g.save(); if (shake > 0) g.translate((Math.random() - 0.5) * 14 * shake * 2, (Math.random() - 0.5) * 14 * shake * 2);
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, MAP.sky[0]); sky.addColorStop(1, MAP.sky[1]); g.fillStyle = sky; g.fillRect(-20, -20, W + 40, H + 40);
      g.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 9; i++) { const bw = 70 + (i * 37) % 60, bh = 120 + (i * 53) % 160; g.fillRect(i * 110 + 10, H - 40 - bh, bw, bh); }
      for (const s of solidsR) { g.fillStyle = MAP.ground; g.fillRect(s.x, s.y, s.w, s.h); g.fillStyle = MAP.top; g.fillRect(s.x, s.y, s.w, 4); }
      for (const s of platsR) { g.fillStyle = MAP.plat; g.beginPath(); g.roundRect(s.x, s.y, s.w, s.h, 5); g.fill(); g.fillStyle = MAP.top; g.fillRect(s.x + 4, s.y, s.w - 8, 3); }
      if (power) { const bob = Math.sin(t * 5) * 4; g.save(); g.translate(power.x, power.y + bob); g.fillStyle = "rgba(221,255,74,.25)"; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.fillStyle = "#DDFF4A"; g.beginPath(); g.moveTo(3, -11); g.lineTo(-6, 2); g.lineTo(0, 2); g.lineTo(-3, 11); g.lineTo(6, -2); g.lineTo(0, -2); g.closePath(); g.fill(); g.restore(); }
      P.forEach((p) => drawPlayer(p, t));
      parts.forEach((p) => { g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = p.c; g.fillRect(p.x - 3, p.y - 3, 6, 6); }); g.globalAlpha = 1;
      g.restore();
      // HUD
      const tl = Math.max(0, timer), urgent = tl < 5 && state === "play";
      g.fillStyle = "rgba(15,21,48,.7)"; g.beginPath(); g.roundRect(W / 2 - 70, 12, 140, 46, 14); g.fill();
      g.fillStyle = urgent ? (Math.floor(t * 6) % 2 ? "#E5484D" : "#fff") : "#fff"; g.font = "800 28px Plus Jakarta Sans, system-ui"; g.textAlign = "center"; g.fillText(state === "play" ? tl.toFixed(1) : "—", W / 2, 45);
      g.font = "700 12px Plus Jakarta Sans, system-ui"; g.textAlign = "left";
      P.forEach((p, k) => { const x = k < 2 ? 16 + k * 116 : W - 16 - (4 - k) * 116 + (n === 3 && k === 2 ? 116 : 0); g.fillStyle = "rgba(15,21,48,.6)"; g.beginPath(); g.roundRect(x, 14, 108, 26, 9); g.fill(); g.fillStyle = p.alive ? p.color : "#62656F"; g.fillRect(x + 8, 22, 10, 10); g.fillStyle = p.alive ? "#fff" : "#8B8E98"; g.fillText((p.i === it && p.alive ? "💣 " : "") + p.name + (p.alive ? "" : " ✕"), x + 24, 32); });
      g.textAlign = "center"; g.fillStyle = "rgba(255,255,255,.75)"; g.fillText(`Round ${round} · ${MAP.name}`, W / 2, 74);
      g.textAlign = "left";
      if (state === "intro") { g.textAlign = "center"; g.fillStyle = "rgba(15,21,48,.6)"; g.fillRect(0, H / 2 - 50, W, 100); g.fillStyle = "#fff"; g.font = "800 40px Plus Jakarta Sans, system-ui"; g.fillText(round === 1 ? "GET READY" : "ROUND " + round, W / 2, H / 2 + 4); g.font = "700 16px Plus Jakarta Sans, system-ui"; g.fillStyle = "#DDFF4A"; g.fillText(`${P[it].name} starts with the bomb`, W / 2, H / 2 + 32); }
      else if (msgT > 0) { g.textAlign = "center"; g.globalAlpha = Math.min(1, msgT * 2); g.fillStyle = "#fff"; g.font = "800 26px Plus Jakarta Sans, system-ui"; g.strokeStyle = "#0E0E10"; g.lineWidth = 6; g.strokeText(message, W / 2, 118); g.fillText(message, W / 2, 118); g.globalAlpha = 1; }
    });
    ctx.score(1);
  },
});
