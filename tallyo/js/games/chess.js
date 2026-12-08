/* Chess: full rules + alpha-beta computer opponent. Board index 0 = a8, 63 = h1. Uppercase = white. */
(function () {
  const PV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  const PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    ke: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50],
  };
  const KN = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]], KG = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const ORTH = [[-1,0],[1,0],[0,-1],[0,1]], DIAG = [[-1,-1],[-1,1],[1,-1],[1,1]];
  const col = (p) => (p === p.toUpperCase() ? "w" : "b");
  const opp = (c) => (c === "w" ? "b" : "w");
  const sqName = (i) => "abcdefgh"[i & 7] + (8 - (i >> 3));

  function startState() {
    const b = Array(64).fill("");
    "rnbqkbnr".split("").forEach((p, i) => { b[i] = p; b[56 + i] = p.toUpperCase(); b[8 + i] = "p"; b[48 + i] = "P"; });
    return { b, t: "w", c: { K: true, Q: true, k: true, q: true }, ep: -1, h: 0, f: 1 };
  }
  function attacked(B, sq, by) {
    const r = sq >> 3, c = sq & 7, w = by === "w";
    const pr = w ? r + 1 : r - 1, P = w ? "P" : "p";
    if (pr >= 0 && pr < 8) { if (c > 0 && B[pr * 8 + c - 1] === P) return true; if (c < 7 && B[pr * 8 + c + 1] === P) return true; }
    const N = w ? "N" : "n", K = w ? "K" : "k";
    for (const [dr, dc] of KN) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && B[rr * 8 + cc] === N) return true; }
    for (const [dr, dc] of KG) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && B[rr * 8 + cc] === K) return true; }
    const R = w ? "R" : "r", Bi = w ? "B" : "b", Q = w ? "Q" : "q";
    for (const [dr, dc] of ORTH) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const x = B[rr * 8 + cc]; if (x) { if (x === R || x === Q) return true; break; } rr += dr; cc += dc; } }
    for (const [dr, dc] of DIAG) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const x = B[rr * 8 + cc]; if (x) { if (x === Bi || x === Q) return true; break; } rr += dr; cc += dc; } }
    return false;
  }
  function gen(st) {
    const B = st.b, me = st.t, out = [], up = me === "w" ? -1 : 1;
    const add = (from, to, extra) => { const cap = B[to]; out.push({ from, to, p: B[from], cap: cap || "", ...extra }); };
    for (let i = 0; i < 64; i++) {
      const p = B[i]; if (!p || col(p) !== me) continue;
      const t = p.toLowerCase(), r = i >> 3, c = i & 7;
      if (t === "p") {
        const r1 = r + up, last = me === "w" ? 0 : 7, home = me === "w" ? 6 : 1;
        const push = (to, cap) => { if (r1 === last) for (const pr of "qrbn") out.push({ from: i, to, p, cap: cap || "", promo: pr }); else out.push({ from: i, to, p, cap: cap || "" }); };
        if (r1 >= 0 && r1 < 8) {
          if (!B[r1 * 8 + c]) { push(r1 * 8 + c); if (r === home && !B[(r + 2 * up) * 8 + c]) out.push({ from: i, to: (r + 2 * up) * 8 + c, p, cap: "", flag: "d" }); }
          for (const dc of [-1, 1]) { const cc = c + dc; if (cc < 0 || cc > 7) continue; const to = r1 * 8 + cc;
            if (B[to] && col(B[to]) !== me) push(to, B[to]);
            else if (to === st.ep) out.push({ from: i, to, p, cap: me === "w" ? "p" : "P", flag: "ep" }); }
        }
      } else if (t === "n" || t === "k") {
        for (const [dr, dc] of t === "n" ? KN : KG) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; const to = rr * 8 + cc; if (!B[to] || col(B[to]) !== me) add(i, to); }
        if (t === "k") {
          const them = opp(me);
          if (me === "w" && i === 60) {
            if (st.c.K && !B[61] && !B[62] && B[63] === "R" && !attacked(B, 60, them) && !attacked(B, 61, them) && !attacked(B, 62, them)) out.push({ from: 60, to: 62, p, cap: "", flag: "ck" });
            if (st.c.Q && !B[59] && !B[58] && !B[57] && B[56] === "R" && !attacked(B, 60, them) && !attacked(B, 59, them) && !attacked(B, 58, them)) out.push({ from: 60, to: 58, p, cap: "", flag: "cq" });
          }
          if (me === "b" && i === 4) {
            if (st.c.k && !B[5] && !B[6] && B[7] === "r" && !attacked(B, 4, them) && !attacked(B, 5, them) && !attacked(B, 6, them)) out.push({ from: 4, to: 6, p, cap: "", flag: "ck" });
            if (st.c.q && !B[3] && !B[2] && !B[1] && B[0] === "r" && !attacked(B, 4, them) && !attacked(B, 3, them) && !attacked(B, 2, them)) out.push({ from: 4, to: 2, p, cap: "", flag: "cq" });
          }
        }
      } else {
        const dirs = t === "r" ? ORTH : t === "b" ? DIAG : ORTH.concat(DIAG);
        for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const to = rr * 8 + cc; if (B[to]) { if (col(B[to]) !== me) add(i, to); break; } add(i, to); rr += dr; cc += dc; } }
      }
    }
    return out;
  }
  function make(st, m) {
    const B = st.b.slice(), p = B[m.from], w = col(p) === "w";
    B[m.to] = m.promo ? (w ? m.promo.toUpperCase() : m.promo) : p; B[m.from] = "";
    if (m.flag === "ep") B[m.to + (w ? 8 : -8)] = "";
    if (m.flag === "ck") { B[m.to - 1] = B[m.to + 1]; B[m.to + 1] = ""; }
    if (m.flag === "cq") { B[m.to + 1] = B[m.to - 2]; B[m.to - 2] = ""; }
    const c = { ...st.c };
    if (p === "K") c.K = c.Q = false; if (p === "k") c.k = c.q = false;
    if (m.from === 63 || m.to === 63) c.K = false; if (m.from === 56 || m.to === 56) c.Q = false;
    if (m.from === 7 || m.to === 7) c.k = false; if (m.from === 0 || m.to === 0) c.q = false;
    return { b: B, t: opp(st.t), c, ep: m.flag === "d" ? (m.from + m.to) / 2 : -1, h: p.toLowerCase() === "p" || m.cap ? 0 : st.h + 1, f: st.f + (st.t === "b" ? 1 : 0) };
  }
  const kingSq = (B, c) => B.indexOf(c === "w" ? "K" : "k");
  const isLegal = (st, m) => { const n = make(st, m); return !attacked(n.b, kingSq(n.b, st.t), n.t); };
  const legal = (st) => gen(st).filter((m) => isLegal(st, m));
  const inCheck = (st) => attacked(st.b, kingSq(st.b, st.t), opp(st.t));

  function evaluate(B) {
    let mat = 0, s = 0;
    for (let i = 0; i < 64; i++) { const p = B[i]; if (p) { const t = p.toLowerCase(); if (t !== "k" && t !== "p") mat += PV[t]; } }
    const end = mat <= 2600;
    for (let i = 0; i < 64; i++) {
      const p = B[i]; if (!p) continue;
      const t = p.toLowerCase(), w = p !== t, idx = w ? i : (7 - (i >> 3)) * 8 + (i & 7);
      const v = PV[t] + (t === "k" ? (end ? PST.ke : PST.k)[idx] : PST[t][idx]);
      s += w ? v : -v;
    }
    return s;
  }
  const ordScore = (m) => (m.cap ? 10 * PV[m.cap.toLowerCase()] - PV[m.p.toLowerCase()] + 1000 : 0) + (m.promo ? 800 : 0);
  let nodes = 0, deadline = 0, timeUp = false;
  function quies(st, a, b, qd) {
    nodes++;
    const stand = (st.t === "w" ? 1 : -1) * evaluate(st.b);
    if (stand >= b) return stand; if (stand > a) a = stand; if (qd >= 5) return a;
    const caps = gen(st).filter((m) => m.cap || m.promo).sort((x, y) => ordScore(y) - ordScore(x));
    for (const m of caps) { if (!isLegal(st, m)) continue; const v = -quies(make(st, m), -b, -a, qd + 1); if (v >= b) return v; if (v > a) a = v; }
    return a;
  }
  function search(st, depth, a, b, ply) {
    nodes++;
    if ((nodes & 1023) === 0 && performance.now() > deadline) timeUp = true;
    if (timeUp) return 0;
    if (st.h >= 100) return 0;
    const chk = inCheck(st);
    if (depth <= 0 && !chk) return quies(st, a, b, 0);
    const ms = gen(st).sort((x, y) => ordScore(y) - ordScore(x));
    let any = false;
    for (const m of ms) {
      const n = make(st, m); if (attacked(n.b, kingSq(n.b, st.t), n.t)) continue; any = true;
      const v = -search(n, depth - 1, -b, -a, ply + 1);
      if (v >= b) return v; if (v > a) a = v;
    }
    if (!any) return chk ? -100000 + ply : 0;
    return a;
  }
  // iterative deepening at the root, within a time budget
  function bestMove(st, level) {
    const cfg = [{ d: 1, noise: 160, ms: 300 }, { d: 2, noise: 40, ms: 700 }, { d: 3, noise: 8, ms: 1600 }, { d: 5, noise: 0, ms: 3000 }][level];
    let moves = legal(st).map((m) => ({ m, v: 0 }));
    if (moves.length === 1) return moves[0].m;
    nodes = 0; timeUp = false; deadline = performance.now() + cfg.ms;
    let best = moves[0];
    for (let d = 1; d <= cfg.d; d++) {
      let a = -1e9, done = true;
      moves.sort((x, y) => y.v - x.v || ordScore(y.m) - ordScore(x.m));
      for (const x of moves) {
        const v = -search(make(st, x.m), d - 1, -1e9, -a, 1) + (cfg.noise ? (Math.random() - 0.5) * cfg.noise : 0);
        if (timeUp) { done = false; break; }
        x.v = v; if (v > a) a = v;
      }
      if (!done && d > 1) break;
      moves.sort((x, y) => y.v - x.v); best = moves[0];
      if (best.v > 90000) break;
    }
    return best.m;
  }
  function san(st, m) {
    let s;
    if (m.flag === "ck") s = "O-O"; else if (m.flag === "cq") s = "O-O-O";
    else {
      const t = m.p.toLowerCase();
      if (t === "p") s = (m.cap ? "abcdefgh"[m.from & 7] + "x" : "") + sqName(m.to) + (m.promo ? "=" + m.promo.toUpperCase() : "");
      else {
        s = t.toUpperCase();
        const others = legal(st).filter((x) => x.to === m.to && x.from !== m.from && x.p === m.p);
        if (others.length) {
          const sf = others.some((x) => (x.from & 7) === (m.from & 7)), sr = others.some((x) => x.from >> 3 === m.from >> 3);
          s += !sf ? "abcdefgh"[m.from & 7] : !sr ? String(8 - (m.from >> 3)) : sqName(m.from);
        }
        s += (m.cap ? "x" : "") + sqName(m.to);
      }
    }
    const n = make(st, m);
    if (inCheck(n)) s += legal(n).length ? "+" : "#";
    return s;
  }
  const posKey = (st) => st.b.map((x) => x || ".").join("") + st.t + (st.c.K ? "K" : "") + (st.c.Q ? "Q" : "") + (st.c.k ? "k" : "") + (st.c.q ? "q" : "") + st.ep;
  function insufficient(B) {
    const ps = B.filter((x) => x && x.toLowerCase() !== "k");
    if (!ps.length) return true;
    if (ps.length === 1 && "nNbB".includes(ps[0])) return true;
    return false;
  }
  const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  const pc = (p) => `<span class="ch-pc ${col(p) === "w" ? "w" : "b"}">${GLYPH[p.toLowerCase()]}︎</span>`;

  GK.register("chess", {
    scoreLabel: "Turn",
    howto: `<p>Move pieces by tapping one, then tapping a highlighted square. Dots show the legal moves.</p>
      <h4>Rules included</h4><ul><li>Castling both sides, en passant and pawn promotion</li><li>Check, checkmate and stalemate</li><li>Draws by 50 moves, repetition or too little material</li></ul>
      <h4>Levels</h4><p>Easy makes mistakes, Medium plays sensibly, Hard thinks three moves deep, and Expert searches as deep as it can in three seconds.</p>
      <h4>Tips</h4><p>Undo takes back your last move. Flip turns the board around.</p>`,
    async init(ctx) {
      const mode = await ctx.menu({ title: "Chess", text: "Who do you want to play?", options: [
        { label: "Computer: Easy", sub: "Relaxed, makes mistakes", value: 0, icon: "fa-seedling" },
        { label: "Computer: Medium", sub: "Plays sensible moves", value: 1, icon: "fa-chess-pawn" },
        { label: "Computer: Hard", sub: "Thinks a few moves ahead", value: 2, icon: "fa-chess-knight" },
        { label: "Computer: Expert", sub: "Strongest, takes a few seconds", value: 3, icon: "fa-chess-queen" },
        { label: "Two players", sub: "Pass the device", value: -1, icon: "fa-user-group" }] });
      let human = "w";
      if (mode >= 0) {
        const c = await ctx.menu({ title: "Pick your colour", cols: true, options: [{ label: "White", sub: "You move first", value: "w", icon: "fa-chess-king" }, { label: "Black", value: "b", icon: "fa-chess-king" }, { label: "Random", value: "r", icon: "fa-shuffle" }] });
        human = c === "r" ? (Math.random() < 0.5 ? "w" : "b") : c;
      }
      const vsAI = mode >= 0, LV = ["Easy", "Medium", "Hard", "Expert"][mode];
      let st = startState(), hist = [], sans = [], reps = new Map([[posKey(st), 1]]), sel = -1, last = null, flip = human === "b", over = false, thinking = false, hint = null;
      const el = ctx.el;
      el.innerHTML = `<div class="ch-wrap"><div class="ch-main"><div class="ch-cap" id="chTop"></div><div class="ch-board" id="chB"></div><div class="ch-cap" id="chBot"></div></div>
        <div class="ch-side"><div class="ch-turn" id="chTurn"></div><div class="ch-moves" id="chMoves"></div>
        <div class="grid grid-cols-2 gap-2 mt-3"><button class="tg-btn" id="chUndo"><i class="fa-solid fa-rotate-left"></i>Undo</button><button class="tg-btn" id="chFlip"><i class="fa-solid fa-arrows-up-down"></i>Flip</button>
        <button class="tg-btn" id="chHint"><i class="fa-solid fa-lightbulb"></i>Hint</button><button class="tg-btn" id="chResign"><i class="fa-solid fa-flag"></i>Resign</button></div></div></div>`;
      const $ = (id) => el.querySelector("#" + id);
      function captured() {
        const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, cnt = { w: {}, b: {} };
        st.b.forEach((p) => { if (p && p.toLowerCase() !== "k") { const c = col(p); cnt[c][p.toLowerCase()] = (cnt[c][p.toLowerCase()] || 0) + 1; } });
        const lost = (c) => "qrbnp".split("").flatMap((t) => Array(Math.max(0, start[t] - (cnt[c][t] || 0))).fill(c === "w" ? t.toUpperCase() : t));
        const mat = (c) => Object.entries(cnt[c]).reduce((a, [t, n]) => a + PV[t] * n, 0), diff = Math.round((mat("w") - mat("b")) / 100);
        const row = (c) => lost(opp(c)).map(pc).join("") + ((c === "w" ? diff : -diff) > 0 ? `<b class="ml-1.5 text-[12px] text-muted">+${Math.abs(diff)}</b>` : "");
        const topC = flip ? "w" : "b";
        $("chTop").innerHTML = `<span class="ch-who">${vsAI ? (topC === human ? "You" : "Computer · " + LV) : topC === "w" ? "White" : "Black"}</span><span class="ch-taken">${row(topC)}</span>`;
        $("chBot").innerHTML = `<span class="ch-who">${vsAI ? (opp(topC) === human ? "You" : "Computer · " + LV) : opp(topC) === "w" ? "White" : "Black"}</span><span class="ch-taken">${row(opp(topC))}</span>`;
      }
      function draw() {
        const moves = sel >= 0 ? legal(st).filter((m) => m.from === sel) : [];
        const chk = inCheck(st) ? kingSq(st.b, st.t) : -1;
        let h = "";
        for (let k = 0; k < 64; k++) {
          const i = flip ? 63 - k : k, r = i >> 3, c = i & 7, p = st.b[i], dark = (r + c) % 2 === 1;
          const tgt = moves.find((m) => m.to === i);
          const cls = ["ch-sq", dark ? "d" : "l", sel === i ? "sel" : "", last && (last.from === i || last.to === i) ? "last" : "", chk === i ? "chk" : "", hint && (hint.from === i || hint.to === i) ? "hint" : ""].join(" ");
          const rowLbl = (flip ? c === 7 : c === 0) ? `<em class="rk">${8 - r}</em>` : "", colLbl = (flip ? r === 0 : r === 7) ? `<em class="fl">${"abcdefgh"[c]}</em>` : "";
          h += `<button class="${cls}" data-i="${i}" aria-label="${sqName(i)}${p ? " " + p : ""}">${rowLbl}${colLbl}${p ? pc(p) : ""}${tgt ? `<i class="${p || tgt.flag === "ep" ? "cap" : "dot"}"></i>` : ""}</button>`;
        }
        $("chB").innerHTML = h;
        let mv = "";
        for (let i = 0; i < sans.length; i += 2) mv += `<div><span>${i / 2 + 1}.</span><b>${sans[i]}</b><b>${sans[i + 1] || ""}</b></div>`;
        $("chMoves").innerHTML = mv || `<p class="text-[12.5px] text-muted p-2">Moves appear here.</p>`;
        $("chMoves").scrollTop = 1e6;
        const who = st.t === "w" ? "White" : "Black";
        $("chTurn").innerHTML = over ? `<b>Game over</b>` : thinking ? `<span class="ch-think"></span>Computer is thinking…` : `<span class="ch-dot ${st.t}"></span>${vsAI ? (st.t === human ? "Your move" : "Computer's move") : who + " to move"}${inCheck(st) ? ' <b class="text-danger ml-1">Check!</b>' : ""}`;
        ctx.score(st.f);
        captured();
        $("chUndo").disabled = !hist.length || thinking; $("chHint").disabled = over || thinking || (vsAI && st.t !== human);
      }
      function finish(title, text, win) { over = true; draw(); ctx.after(500, () => ctx.over({ title, text, win })); }
      function checkEnd() {
        const lm = legal(st);
        if (!lm.length) {
          if (inCheck(st)) { const winner = opp(st.t); ctx.beep(220, 0.4, "triangle"); return finish("Checkmate", vsAI ? (winner === human ? "Brilliant, you beat the computer on " + LV + "." : "The computer got you this time.") : (winner === "w" ? "White" : "Black") + " wins.", vsAI ? winner === human : undefined), true; }
          return finish("Stalemate", "No legal moves and no check, so it's a draw.", false), true;
        }
        if (st.h >= 100) return finish("Draw", "Fifty moves without a capture or pawn move.", false), true;
        if (insufficient(st.b)) return finish("Draw", "Neither side has enough pieces to checkmate.", false), true;
        if ((reps.get(posKey(st)) || 0) >= 3) return finish("Draw", "The same position came up three times.", false), true;
        return false;
      }
      function play(m) {
        hist.push({ st, last, sans: sans.slice(), reps: new Map(reps) });
        sans.push(san(st, m)); st = make(st, m); last = m; sel = -1; hint = null;
        reps.set(posKey(st), (reps.get(posKey(st)) || 0) + 1);
        ctx.beep(m.cap ? 300 : 520, 0.06, m.cap ? "square" : "sine", 0.03);
        draw();
        if (checkEnd()) return;
        if (vsAI && st.t !== human) aiTurn();
      }
      function aiTurn() {
        thinking = true; draw();
        ctx.after(60, () => {
          if (over) return;
          const m = bestMove(st, mode);
          thinking = false;
          if (m) play(m);
        });
      }
      function promoPick(moves) {
        return ctx.menu({ title: "Promote your pawn", icon: false, cols: true, options: [["q", "Queen"], ["r", "Rook"], ["b", "Bishop"], ["n", "Knight"]].map(([v, l]) => ({ label: l, value: v })) }).then((v) => moves.find((m) => m.promo === v));
      }
      $("chB").onclick = async (e) => {
        const b = e.target.closest("[data-i]"); if (!b || over || thinking) return;
        if (vsAI && st.t !== human) return;
        const i = +b.dataset.i, p = st.b[i];
        if (sel >= 0) {
          const ms = legal(st).filter((m) => m.from === sel && m.to === i);
          if (ms.length) { const m = ms.length > 1 ? await promoPick(ms) : ms[0]; if (m) play(m); return; }
        }
        sel = p && col(p) === st.t && sel !== i ? i : -1;
        if (sel >= 0) ctx.beep(700, 0.03, "sine", 0.02);
        draw();
      };
      $("chUndo").onclick = () => {
        if (!hist.length || thinking) return;
        let h = hist.pop();
        if (vsAI && h.st.t !== human && hist.length) h = hist.pop();
        st = h.st; last = h.last; sans = h.sans; reps = h.reps; over = false; sel = -1; hint = null; draw();
        if (vsAI && st.t !== human) aiTurn();
      };
      $("chFlip").onclick = () => { flip = !flip; draw(); };
      $("chHint").onclick = () => { if (over || thinking) return; $("chTurn").innerHTML = `<span class="ch-think"></span>Looking for a good move…`; ctx.after(30, () => { hint = bestMove(st, 2); draw(); }); };
      $("chResign").onclick = () => { if (over) return; finish(vsAI ? "You resigned" : (st.t === "w" ? "White" : "Black") + " resigned", vsAI ? "Want a rematch?" : (st.t === "w" ? "Black" : "White") + " wins.", vsAI ? false : undefined); };
      draw();
      if (vsAI && human === "b") aiTurn();
    },
  });
  GK._chess = { startState, legal, make, gen, attacked, bestMove, san, inCheck, evaluate };
})();
