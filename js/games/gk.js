/* Deckly Games kit: game list, scores, sound, input helpers and the per-game context. */
window.GK = (function () {
  // [key, title, category, icon, blurb, score format]  formats: num | time (lower) | ms (lower) | wins | moves (lower)
  const LIST = [
    ["chess", "Chess", "board", "fa-chess-knight", "Full rules: castling, en passant, promotion. Play the computer at four levels or a friend.", "wins"],
    ["checkers", "Checkers", "board", "fa-circle-dot", "Draughts with forced captures, multi-jumps and kings.", "wins"],
    ["ayo", "Ayo", "board", "fa-seedling", "The Yoruba seed-sowing game. Capture 25 seeds to win.", "wins"],
    ["connect4", "Connect Four", "board", "fa-grip-vertical", "Drop discs and line up four before the computer does.", "wins"],
    ["reversi", "Reversi", "board", "fa-circle-half-stroke", "Trap discs to flip them. Own the board at the end.", "wins"],
    ["gomoku", "Five in a Row", "board", "fa-border-all", "Gomoku on a 15 by 15 board against a sharp computer.", "wins"],
    ["tictactoe", "Tic-Tac-Toe", "board", "fa-hashtag", "Simple to learn, impossible to beat on Hard.", "wins"],
    ["dots", "Dots & Boxes", "board", "fa-vector-square", "Draw lines, close boxes, and chain your turns.", "wins"],
    ["battleship", "Battleship", "board", "fa-ship", "Hunt down the hidden fleet before yours sinks.", "wins"],
    ["sudoku", "Sudoku", "puzzle", "fa-table-cells", "Fresh puzzles every time, with notes and hints.", "time"],
    ["minesweeper", "Minesweeper", "puzzle", "fa-bomb", "Clear the field without touching a mine.", "time"],
    ["g2048", "2048", "puzzle", "fa-square", "Slide and merge tiles to reach 2048.", "num"],
    ["fifteen", "Sliding Puzzle", "puzzle", "fa-puzzle-piece", "Put the numbered tiles back in order.", "moves"],
    ["lightsout", "Lights Out", "puzzle", "fa-lightbulb", "Every press flips its neighbours. Turn them all off.", "num"],
    ["maze", "Maze Run", "puzzle", "fa-route", "Find the exit. Each maze gets bigger.", "num"],
    ["nonogram", "Picross", "puzzle", "fa-chess-board", "Use the number clues to reveal the hidden picture.", "time"],
    ["mastermind", "Code Breaker", "brain", "fa-key", "Crack the secret colour code in ten tries.", "moves"],
    ["memory", "Memory Match", "brain", "fa-clone", "Flip cards and find every pair.", "moves"],
    ["simon", "Simon", "brain", "fa-circle-nodes", "Repeat the growing pattern of lights and sounds.", "num"],
    ["math", "Math Sprint", "brain", "fa-calculator", "Answer as many sums as you can in 60 seconds.", "num"],
    ["reaction", "Reaction Time", "brain", "fa-stopwatch", "Tap the moment the screen turns blue.", "ms"],
    ["wordle", "Word Guess", "word", "fa-spell-check", "Guess the five-letter word in six tries.", "num"],
    ["hangman", "Hangman", "word", "fa-font", "Guess the word letter by letter before the drawing is done.", "num"],
    ["typing", "Typing Speed", "word", "fa-keyboard", "How many words per minute can you type?", "num"],
    ["anagram", "Word Scramble", "word", "fa-shuffle", "Unscramble as many words as you can in a minute.", "num"],
    ["solitaire", "Solitaire", "cards", "fa-heart", "Classic Klondike. Tap a card to move it.", "time"],
    ["blackjack", "Blackjack", "cards", "fa-diamond", "Beat the dealer to 21 without going bust.", "num"],
    ["higherlower", "Higher or Lower", "cards", "fa-arrow-up-wide-short", "Will the next card be higher or lower?", "num"],
    ["tag", "Tag", "arcade", "fa-people-arrows", "Pass the bomb before it blows! Platform chase for 1 or 2 players against bots.", "wins"],
    ["tetris", "Blocks", "arcade", "fa-cubes", "Falling blocks with hold, ghost piece and levels.", "num"],
    ["snake", "Snake", "arcade", "fa-worm", "Eat, grow, and don't bite yourself.", "num"],
    ["breakout", "Breakout", "arcade", "fa-bars-staggered", "Smash every brick with the ball and paddle.", "num"],
    ["pong", "Pong", "arcade", "fa-grip-lines-vertical", "First to seven against the computer.", "wins"],
    ["invaders", "Space Invaders", "arcade", "fa-rocket", "Hold off the waves before they land.", "num"],
    ["asteroids", "Asteroids", "arcade", "fa-meteor", "Steer, thrust and blast rocks into pieces.", "num"],
    ["flappy", "Flappy", "arcade", "fa-dove", "Tap to fly through the gaps.", "num"],
    ["dash", "Lagos Dash", "arcade", "fa-person-running", "3D street run: dodge danfo buses, jump barriers, grab naira coins, escape the inspector.", "num"],
    ["runner", "Runner", "arcade", "fa-person-running", "Jump and duck as the road speeds up.", "num"],
    ["whack", "Whack-a-Mole", "arcade", "fa-hammer", "Hit the moles. Miss and they laugh.", "num"],
    ["stack", "Stack", "arcade", "fa-layer-group", "Drop each block right on top. How high can you go?", "num"],
    ["frogger", "Road Cross", "arcade", "fa-frog", "Cross the road and the river without getting hit.", "num"],
  ].map(([k, title, cat, icon, blurb, fmt]) => ({ k, title, cat, icon, blurb, fmt }));
  const CATS = [["all", "All games"], ["board", "Board"], ["puzzle", "Puzzle"], ["arcade", "Arcade"], ["brain", "Brain"], ["word", "Word"], ["cards", "Cards"]];
  const LOWER = { time: 1, ms: 1, moves: 1 };

  const S = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const bests = () => S.get("tg_best", {});
  const info = (k) => LIST.find((g) => g.k === k);
  function record(k, score) {
    if (score == null || isNaN(score)) return false;
    const g = info(k), lower = g && LOWER[g.fmt], b = bests(), cur = b[k];
    if (!lower && score <= 0) return false;
    const better = cur == null || (lower ? score < cur : score > cur);
    if (better) { b[k] = score; S.set("tg_best", b); }
    return better;
  }
  function addWin(k) { const b = bests(); b[k] = (b[k] || 0) + 1; S.set("tg_best", b); return b[k]; }
  function played(k) {
    try { if (window.BZ && BZ.track) BZ.track("Played " + ((info(k) || {}).title || k)); } catch {}
    S.set("tg_recent", [k, ...S.get("tg_recent", []).filter((x) => x !== k)].slice(0, 8));
    const c = S.get("tg_plays", {}); c[k] = (c[k] || 0) + 1; S.set("tg_plays", c);
    const d = new Date(), day = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    S.set("tg_days", [day, ...S.get("tg_days", []).filter((x) => x !== day)].slice(0, 90));
  }
  const pad2 = (n) => String(n).padStart(2, "0");
  function fmt(k, v) {
    if (v == null) return "—";
    const f = (info(k) || {}).fmt;
    if (f === "time") return Math.floor(v / 60) + ":" + pad2(Math.floor(v % 60));
    if (f === "ms") return Math.round(v) + " ms";
    if (f === "wins") return v + (v === 1 ? " win" : " wins");
    if (f === "moves") return v + (v === 1 ? " move" : " moves");
    return Number(v).toLocaleString();
  }

  // ---- sound ----
  let actx, muted = S.get("tg_mute", false);
  function beep(f = 440, d = 0.08, type = "sine", vol = 0.04) {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + 0.02);
    } catch {}
  }
  const setMuted = (m) => { muted = m; S.set("tg_mute", m); };

  const reg = {};
  const DIRS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "left", d: "right", w: "up", s: "down", A: "left", D: "right", W: "up", S: "down" };

  // Context handed to each game. Everything registered through it is cleaned up on restart.
  function makeCtx(key, host, hooks) {
    const clean = [];
    const ctx = {
      key, el: host, S, beep, paused: false,
      rand: (a, b) => Math.floor(Math.random() * (b - a + 1)) + a,
      pick: (a) => a[Math.floor(Math.random() * a.length)],
      shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
      score(n) { hooks.score(n); },
      status(html) { hooks.status(html); },
      best() { return bests()[key]; },
      fmt: (v) => fmt(key, v),
      time: (s) => Math.floor(s / 60) + ":" + pad2(Math.floor(s % 60)),
      // finish a round: {title, text, score, win}
      over(o = {}) {
        let rec = false;
        if (o.win && (info(key) || {}).fmt === "wins") { addWin(key); rec = true; }
        else if (o.score != null) rec = record(key, o.score);
        hooks.over({ ...o, record: rec });
      },
      record(score) { const r = record(key, score); hooks.best && hooks.best(); return r; },
      menu(o) { return hooks.menu(o); },
      on(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); clean.push(() => t.removeEventListener(ev, fn, opt)); },
      keys(fn) {
        ctx.on(window, "keydown", (e) => {
          if (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]") && !e.target.closest(".tg-stage")) return;
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          fn(e, DIRS[e.key]);
        });
      },
      keyup(fn) { ctx.on(window, "keyup", (e) => fn(e, DIRS[e.key])); },
      loop(fn) {
        let last = performance.now(), id, stop = false;
        const tick = (t) => { if (stop) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (!ctx.paused) fn(dt, t); id = requestAnimationFrame(tick); };
        id = requestAnimationFrame(tick); clean.push(() => { stop = true; cancelAnimationFrame(id); });
      },
      every(ms, fn) { const id = setInterval(() => { if (!ctx.paused) fn(); }, ms); clean.push(() => clearInterval(id)); return id; },
      after(ms, fn) { const id = setTimeout(fn, ms); clean.push(() => clearTimeout(id)); return id; },
      wait(ms) { return new Promise((r) => ctx.after(ms, r)); },
      // seconds timer shown in the status line by the game itself
      clock() { let t0 = 0, acc = 0, run = false; return { start() { if (!run) { run = true; t0 = performance.now(); } }, stop() { if (run) { acc += performance.now() - t0; run = false; } }, get s() { return (acc + (run ? performance.now() - t0 : 0)) / 1000; }, reset() { acc = 0; run = false; } }; },
      canvas(w, h) {
        const cv = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = w * dpr; cv.height = h * dpr; cv.className = "tg-canvas"; cv.style.aspectRatio = w + " / " + h;
        const g = cv.getContext("2d"); g.scale(dpr, dpr); host.appendChild(cv);
        return { cv, g, w, h, pos(e) { const r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] || e.changedTouches[0] : e; return { x: ((p.clientX - r.left) * w) / r.width, y: ((p.clientY - r.top) * h) / r.height }; } };
      },
      swipe(el, fn) {
        let sx = null, sy = 0;
        ctx.on(el, "touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        ctx.on(el, "touchmove", (e) => { if (sx != null) e.preventDefault(); }, { passive: false });
        ctx.on(el, "touchend", (e) => {
          if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return fn("tap");
          fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
        });
      },
      // on-screen buttons under the stage (shown on touch screens): [[name, icon or text], ...]
      pad(btns, fn) { hooks.pad(btns, fn); clean.push(() => hooks.pad([], null)); },
      cleanup(fn) { clean.push(fn); },
      css(text) { if (document.getElementById("tgcss-" + key)) return; const s = document.createElement("style"); s.id = "tgcss-" + key; s.textContent = text; document.head.appendChild(s); },
      html(h) { host.innerHTML = h; return (sel) => host.querySelector(sel); },
      need(name) { if (window["TG_LOADED_" + name]) return Promise.resolve(); return new Promise((res, rej) => { const s = document.createElement("script"); s.src = `../js/games/${name}.js?v=${window.TG_V || ""}`; s.onload = () => { window["TG_LOADED_" + name] = 1; res(); }; s.onerror = rej; document.head.appendChild(s); }); },
      _destroy() { clean.splice(0).reverse().forEach((f) => { try { f(); } catch (e) { console.error(e); } }); host.innerHTML = ""; host.className = "tg-stage"; },
    };
    return ctx;
  }

  return { LIST, CATS, info, S, bests, fmt, played, beep, setMuted, get muted() { return muted; }, register(k, def) { reg[k] = def; }, get: (k) => reg[k], makeCtx };
})();
