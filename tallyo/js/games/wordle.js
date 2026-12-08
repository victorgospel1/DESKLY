GK.register("wordle", {
  scoreLabel: "Streak",
  howto: `<p>Guess the hidden five-letter word in six tries. Type a word and press <b>Enter</b>.</p><ul><li><b style="color:#3D2EFF">Blue</b>: right letter, right spot.</li><li><b style="color:#4F5E00">Yellow</b>: the letter is in the word, but somewhere else.</li><li><b>Grey</b>: the letter isn't in the word.</li></ul><p>Win in a row to build your streak.</p>`,
  async init(ctx) {
    await ctx.need("words");
    const LIST = TG_WORDS.five.filter((w) => w.length === 5).map((w) => w.toUpperCase()), answer = ctx.pick(LIST);
    ctx.css(`.wd{width:min(100%,360px);margin:0 auto}.wd-g{display:grid;grid-template-rows:repeat(6,1fr);gap:6px}.wd-r{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
      .wd-c{aspect-ratio:1;border:2px solid #E2E3E8;border-radius:10px;display:grid;place-items:center;font-size:clamp(22px,6vw,30px);font-weight:800;text-transform:uppercase;transition:transform .1s}
      .wd-c.t{border-color:#9A9DA6;animation:tgPop .12s}.wd-c.k{background:#3D2EFF;border-color:#3D2EFF;color:#fff}.wd-c.p{background:#DDFF4A;border-color:#DDFF4A;color:#0E0E10}.wd-c.a{background:#8B8E98;border-color:#8B8E98;color:#fff}
      .wd-c.rv{animation:wdFlip .45s ease backwards}@keyframes wdFlip{0%{transform:rotateX(90deg)}100%{transform:rotateX(0)}}
      .wd-kb{margin-top:14px;display:grid;gap:6px}.wd-kr{display:flex;gap:5px;justify-content:center}.wd-kr button{flex:1;max-width:42px;height:52px;border-radius:8px;background:#E8E9EE;font-weight:800;font-size:14px}.wd-kr button.wide{max-width:66px;font-size:12px}
      .wd-kr button.k{background:#3D2EFF;color:#fff}.wd-kr button.p{background:#DDFF4A}.wd-kr button.a{background:#8B8E98;color:#fff}`);
    const rows = [], keys = {}; let cur = "", over = false, streak = ctx.S.get("tg_wordle_streak", 0);
    const $ = ctx.html(`<div class="wd"><div class="wd-g" id="g"></div><div class="wd-kb" id="kb"></div></div>`);
    const KB = ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"];
    function grade(g) { const res = Array(5).fill("a"), a = answer.split(""); for (let i = 0; i < 5; i++) if (g[i] === a[i]) { res[i] = "k"; a[i] = null; } for (let i = 0; i < 5; i++) if (res[i] !== "k") { const j = a.indexOf(g[i]); if (j >= 0) { res[i] = "p"; a[j] = null; } } return res; }
    function draw(revealRow = -1) {
      let h = "";
      for (let r = 0; r < 6; r++) { const row = rows[r]; h += `<div class="wd-r">`; for (let i = 0; i < 5; i++) { if (row) h += `<div class="wd-c ${row.res[i]} ${r === revealRow ? "rv" : ""}" style="${r === revealRow ? `animation-delay:${i * 120}ms` : ""}">${row.w[i]}</div>`; else if (r === rows.length) h += `<div class="wd-c ${cur[i] ? "t" : ""}">${cur[i] || ""}</div>`; else h += `<div class="wd-c"></div>`; } h += `</div>`; }
      $("#g").innerHTML = h;
      $("#kb").innerHTML = KB.map((r) => `<div class="wd-kr">${r.split("").map((k) => k === "+" ? `<button class="wide" data-k="Enter">ENTER</button>` : k === "-" ? `<button class="wide" data-k="Backspace" aria-label="Delete"><i class="fa-solid fa-delete-left"></i></button>` : `<button data-k="${k}" class="${keys[k] || ""}">${k}</button>`).join("")}</div>`).join("");
      ctx.score(streak);
    }
    function key(k) {
      if (over) return;
      if (k === "Enter") {
        if (cur.length < 5) { $("#g").children[rows.length].classList.add("tg-shake"); ctx.status("Not enough letters."); return; }
        const res = grade(cur); rows.push({ w: cur, res });
        res.forEach((r, i) => { const L = cur[i], rank = { k: 3, p: 2, a: 1 }; if (!keys[L] || rank[r] > rank[keys[L]]) keys[L] = r; });
        const won = cur === answer; cur = ""; draw(rows.length - 1); ctx.status(""); ctx.beep(won ? 880 : 520, 0.08);
        if (won) { over = true; streak++; ctx.S.set("tg_wordle_streak", streak); ctx.score(streak); ctx.after(900, () => ctx.over({ title: ["Genius!", "Magnificent!", "Impressive!", "Splendid!", "Great!", "Phew!"][rows.length - 1], text: `You got <b>${answer}</b> in ${rows.length}. Streak: ${streak}.`, score: streak, win: true })); }
        else if (rows.length === 6) { over = true; const s = streak; streak = 0; ctx.S.set("tg_wordle_streak", 0); ctx.after(900, () => ctx.over({ title: "Out of guesses", text: `The word was <b>${answer}</b>.${s ? ` Your streak of ${s} ends here.` : ""}`, win: false })); }
        return;
      }
      if (k === "Backspace") { cur = cur.slice(0, -1); draw(); return; }
      if (/^[A-Z]$/.test(k) && cur.length < 5) { cur += k; ctx.beep(600, 0.02, "sine", 0.015); draw(); }
    }
    ctx.on($("#kb"), "click", (e) => { const b = e.target.closest("[data-k]"); if (b) key(b.dataset.k); });
    ctx.keys((e) => { if (e.key === "Enter" || e.key === "Backspace") { e.preventDefault(); key(e.key); } else if (/^[a-z]$/i.test(e.key)) key(e.key.toUpperCase()); });
    draw();
  },
});
