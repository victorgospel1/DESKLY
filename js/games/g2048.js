GK.register("g2048", {
  howto: `<p>Use the <b>arrow keys</b> or <b>swipe</b> to slide every tile. Two tiles with the same number merge into one.</p><p>Reach the <b>2048</b> tile to win, then keep going for a higher score. The game ends when no moves are left.</p><p>Tip: keep your biggest tile in a corner.</p>`,
  init(ctx) {
    ctx.css(`.t48{position:relative;width:min(100%,460px);aspect-ratio:1;margin:0 auto;background:#D9DDE8;border-radius:16px;touch-action:none}
      .t48 .cell{position:absolute;width:calc((100% - 50px)/4);aspect-ratio:1;border-radius:10px;background:#EEF0F5}
      .t48 .tile{position:absolute;top:10px;left:10px;width:calc((100% - 50px)/4);aspect-ratio:1;border-radius:10px;display:grid;place-items:center;font-weight:800;transition:transform .11s ease-in-out;z-index:2}
      .t48 .tile b{display:grid;place-items:center;width:100%;height:100%;border-radius:10px}.t48 .tile.new b{animation:t48n .18s ease .08s backwards}.t48 .tile.mg b{animation:t48m .18s ease .08s}
      @keyframes t48n{from{transform:scale(0)}}@keyframes t48m{50%{transform:scale(1.14)}}
      .t48-sc{display:flex;justify-content:center;gap:.5rem;margin-bottom:.8rem}`);
    const COL = { 2: ["#fff", "#0E0E10"], 4: ["#EEECFF", "#0E0E10"], 8: ["#C9D6FF", "#0E0E10"], 16: ["#9DB2FF", "#0E0E10"], 32: ["#6F8DFF", "#fff"], 64: ["#3D2EFF", "#fff"], 128: ["#FFF0C2", "#0E0E10"], 256: ["#FFE08A", "#0E0E10"], 512: ["#DDFF4A", "#0E0E10"], 1024: ["#F5A623", "#fff"], 2048: ["#0E0E10", "#DDFF4A"] };
    let tiles = [], id = 0, score = 0, won = false, over = false, undo = null;
    const $ = ctx.html(`<div class="t48-sc"><button class="tg-btn" id="un"><i class="fa-solid fa-rotate-left"></i>Undo</button></div><div class="t48" id="b"></div>`);
    const board = $("#b"), els = new Map();
    let cells = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells += `<div class="cell" style="top:calc(10px + ${r} * ((100% - 50px)/4 + 10px));left:calc(10px + ${c} * ((100% - 50px)/4 + 10px))"></div>`;
    board.innerHTML = cells;
    const at = (r, c) => tiles.find((t) => t.r === r && t.c === c && !t.gone);
    function add() { const free = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!at(r, c)) free.push([r, c]); if (!free.length) return; const [r, c] = ctx.pick(free); tiles.push({ id: ++id, v: Math.random() < 0.9 ? 2 : 4, r, c, isNew: true }); }
    function render() {
      const fs = (v) => (v < 100 ? "clamp(24px,7vw,44px)" : v < 1000 ? "clamp(20px,6vw,36px)" : "clamp(16px,4.6vw,28px)");
      for (const t of tiles) {
        let el = els.get(t.id);
        if (!el) { el = document.createElement("div"); el.className = "tile"; el.innerHTML = "<b></b>"; board.appendChild(el); els.set(t.id, el); }
        const [bg, fg] = COL[t.v] || ["#0E0E10", "#fff"];
        el.style.transform = `translate(calc(${t.c} * (100% + 10px)), calc(${t.r} * (100% + 10px)))`;
        el.style.zIndex = t.gone ? 1 : 2;
        const b = el.firstChild; b.textContent = t.v; b.style.background = bg; b.style.color = fg; b.style.fontSize = fs(t.v);
        b.style.boxShadow = t.v >= 128 ? "0 0 0 1px rgba(221,255,74,.5), 0 8px 18px -8px rgba(245,166,35,.6)" : "0 1px 2px rgba(21,23,31,.08)";
        el.classList.toggle("new", !!t.isNew); el.classList.toggle("mg", !!t.merged);
      }
      for (const [k, el] of els) if (!tiles.some((t) => t.id === k)) { el.remove(); els.delete(k); }
      ctx.score(score);
      $("#un").disabled = !undo;
    }
    function canMove() { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const t = at(r, c); if (!t) return true; const rt = at(r, c + 1), dn = at(r + 1, c); if ((rt && rt.v === t.v) || (dn && dn.v === t.v)) return true; } return false; }
    function move(dir) {
      if (over) return;
      tiles = tiles.filter((t) => !t.gone); tiles.forEach((t) => { t.isNew = false; t.merged = false; });
      const snap = { tiles: tiles.map((t) => ({ ...t })), score };
      const vec = { left: [0, -1], right: [0, 1], up: [-1, 0], down: [1, 0] }[dir];
      const order = [0, 1, 2, 3]; const rs = vec[0] === 1 ? order.slice().reverse() : order, cs = vec[1] === 1 ? order.slice().reverse() : order;
      let moved = false;
      for (const r of rs) for (const c of cs) {
        const t = at(r, c); if (!t) continue;
        let nr = r, nc = c;
        for (;;) { const tr = nr + vec[0], tc = nc + vec[1]; if (tr < 0 || tr > 3 || tc < 0 || tc > 3) break; const o = at(tr, tc);
          if (!o) { nr = tr; nc = tc; continue; }
          if (o.v === t.v && !o.merged) { t.r = tr; t.c = tc; t.gone = true; o.v *= 2; o.merged = true; score += o.v; moved = true; if (o.v === 2048 && !won) { won = true; ctx.after(300, () => ctx.over({ title: "2048!", text: "You made the 2048 tile. Keep going for a bigger score?", score, win: true, extra: '<button class="tg-opt justify-center" data-x="go"><i class="fa-solid fa-forward"></i>Keep going</button>', onExtra: () => {} })); } }
          break; }
        if (!t.gone && (nr !== r || nc !== c)) { t.r = nr; t.c = nc; moved = true; }
      }
      if (!moved) return;
      undo = snap; add(); render(); ctx.beep(420, 0.03, "sine", 0.02);
      ctx.after(130, () => { tiles = tiles.filter((t) => !t.gone); render(); });
      if (!canMove()) { over = true; ctx.after(500, () => ctx.over({ title: "No moves left", big: score.toLocaleString(), text: `Biggest tile: ${Math.max(...tiles.map((t) => t.v))}`, score })); }
    }
    ctx.keys((e, d) => { if (d) { e.preventDefault(); move(d); } });
    ctx.swipe(board, (d) => d !== "tap" && move(d));
    ctx.on($("#un"), "click", () => { if (!undo || over) return; tiles = undo.tiles.map((t) => ({ ...t, isNew: false, merged: false })); score = undo.score; undo = null; for (const [, el] of els) el.remove(); els.clear(); render(); });
    add(); add(); render();
  },
});
