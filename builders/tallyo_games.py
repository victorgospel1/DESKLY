from base import *
EXTRA = f'<link rel="stylesheet" href="../css/games.css?v={V}"><script src="../js/games/gk.js"></script>'

# ---------------- hub ----------------
app_page("app/games.html", "Games", "games", """
<section class="gx">
  <div class="gx-hello fx-in" style="--i:0"><div class="min-w-0"><h1 id="gxHi">Game room</h1><p id="sub"></p></div>
    <label class="gx-search"><i class="fa-solid fa-magnifying-glass"></i><input id="q" placeholder="Search games" aria-label="Search games"><kbd>/</kbd></label></div>
  <div class="gx-row1">
    <div class="gx-feat fx-in" style="--i:1" id="feat" aria-roledescription="carousel"><div class="gx-slides" id="slides"></div>
      <div class="gx-dots" id="dots" role="tablist" aria-label="Featured games"></div></div>
    <div class="gx-side">
      <a class="gx-daily fx-in" style="--i:2" id="daily"></a>
      <div class="gx-stats fx-in" style="--i:3" id="stats"></div>
    </div>
  </div>
  <div class="gx-sec fx-in" style="--i:4" id="keepWrap"><div class="gx-sec-h"><h2>Keep playing</h2><span id="plays"></span></div><div class="gx-keep" id="recent"></div></div>
  <div class="gx-sec fx-in" style="--i:5"><div class="gx-sec-h"><h2>All games</h2><div class="gx-cats" id="cats" role="tablist"></div></div>
    <div class="gx-grid" id="grid"></div><p id="none" class="hidden gx-none">No games match that search.</p></div>
  <div class="gx-sec fx-in" style="--i:6" id="recWrap"><div class="gx-sec-h"><h2>Your records</h2><span>Saved on this device</span></div><div class="gx-rec" id="records"></div></div>
</section>
""", r"""
const $ = (id) => document.getElementById(id), L = GK.LIST, B = GK.bests(), RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const label = Object.fromEntries(GK.CATS);
{ const h = new Date().getHours(), first = ((typeof me !== "undefined" && me && me.name) || "").split(" ")[0]; $("gxHi").textContent = (h < 12 ? "Morning break" : h < 17 ? "Afternoon break" : "Evening break") + (first ? ", " + first : ""); }
$("sub").textContent = `${L.length} games to play between jobs. They work offline once loaded and keep your best scores on this device.`;
// ---- featured slider ----
const board = () => { const row = "♜♞♝♛♚♝♞♜", pcs = [row, "♟♟♟♟♟♟♟♟", "", "", "    ♙   ", "", "♙♙♙♙ ♙♙♙", "♖♘♗♕♔♗♘♖"];
  return `<div class="gx-board">${pcs.map((r, ri) => Array.from({ length: 8 }, (_, i) => { const ch = (r[i] || " ").trim(), w = "♔♕♖♗♘♙".includes(ch); return `<i class="${(ri + i) % 2 ? "d" : ""} ${w ? "w" : ""}">${ch}</i>`; }).join("")).join("")}</div>`; };
const ayo = () => `<div class="gx-ayo">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}">${Array.from({ length: 4 }, () => "<b></b>").join("")}</i>`).join("")}</div>`;
const sudoku = () => `<div class="gx-sud">${"5 3 . . 7 . . . . 6 . . 1 9 5 . . . . 9 8 . . . . 6 .".split(" ").concat(Array(54).fill(".")).slice(0, 81).map((c, i) => `<i class="${[10, 20, 30, 40, 50].includes(i) ? "hl" : ""}">${c === "." ? "" : c}</i>`).join("")}</div>`;
const wordle = () => `<div class="gx-word">${["TALLY", "SHOPS", "NAIRA"].map((w, r) => `<div>${[...w].map((ch, i) => `<i class="${r === 2 ? "g" : (i + r) % 3 === 0 ? "y" : (i + r) % 4 === 0 ? "g" : ""}" style="--d:${r * 5 + i}">${ch}</i>`).join("")}</div>`).join("")}</div>`;
const FEAT = [["chess", "Chess", "Every rule, from castling to en passant. Beat the computer at four levels, or pass the phone to a friend.", board],
  ["ayo", "Ayo", "The Yoruba seed-sowing classic. Sow, capture and be first to 25 seeds.", ayo],
  ["sudoku", "Sudoku", "Clear your head with a fresh puzzle. Pencil marks, hints and four levels.", sudoku],
  ["wordle", "Word Guess", "Six tries to find the five-letter word. A new one every round.", wordle]].filter(([k]) => GK.info(k));
$("slides").innerHTML = FEAT.map(([k, t, d, art], i) => `<a href="game.html?g=${k}#${k}" class="gx-slide ${i ? "" : "on"}" data-s="${i}" aria-hidden="${i ? "true" : "false"}">
  <div class="gx-slide-t"><span class="gx-tag"><i class="fa-solid fa-crown"></i>Featured</span><h2>${t}</h2><p>${d}</p>
    <div class="gx-cta"><span class="gx-play"><i class="fa-solid fa-play"></i>Play ${t.toLowerCase()}</span>${B[k] != null ? `<small><i class="fa-solid fa-trophy"></i>${esc(GK.fmt(k, B[k]))}</small>` : ""}</div></div>
  <div class="gx-art">${art()}</div></a>`).join("");
$("dots").innerHTML = FEAT.map((_, i) => `<button role="tab" aria-label="Show ${FEAT[i][1]}" class="${i ? "" : "on"}" data-d="${i}"><i></i></button>`).join("");
let cur = 0, hover = false;
const show = (n) => { cur = (n + FEAT.length) % FEAT.length; document.querySelectorAll(".gx-slide").forEach((s, i) => { s.classList.toggle("on", i === cur); s.setAttribute("aria-hidden", i === cur ? "false" : "true"); });
  document.querySelectorAll("#dots button").forEach((b, i) => { b.classList.toggle("on", i === cur); b.classList.remove("run"); if (i === cur && !RM) { void b.offsetWidth; b.classList.add("run"); } }); };
$("dots").onclick = (e) => { const b = e.target.closest("[data-d]"); if (b) { e.preventDefault(); show(+b.dataset.d); } };
$("feat").onmouseenter = () => (hover = true); $("feat").onmouseleave = () => (hover = false);
if (!RM) { show(0); setInterval(() => { if (!hover && document.visibilityState === "visible") show(cur + 1); }, 6000); }
// ---- daily challenge (same game for everyone on a given day) ----
const today = new Date(), seed = today.getFullYear() * 400 + today.getMonth() * 32 + today.getDate();
const pool = L.filter((g) => ["puzzle", "brain", "word"].includes(g.cat)), dg = pool[seed % pool.length];
const dayKey = today.toISOString().slice(0, 10), doneToday = (GK.S.get("tg_daily", {})[dayKey] || null);
const left = () => { const m = new Date(); m.setHours(24, 0, 0, 0); const s = Math.max(0, Math.floor((m - Date.now()) / 1000)); return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`; };
$("daily").href = `game.html?g=${dg.k}&daily=1#${dg.k}`;
$("daily").innerHTML = `<div class="gx-daily-h"><span><i class="fa-solid fa-calendar-day"></i>Daily challenge</span><em id="dLeft">New in ${left()}</em></div>
  <div class="gx-daily-b"><span class="gx-ic tg-th-${dg.cat}"><i class="fa-solid ${dg.icon}"></i></span><div><b>${esc(dg.title)}</b><small>${esc(dg.blurb)}</small></div></div>
  <span class="gx-daily-go">${doneToday ? '<i class="fa-solid fa-check"></i>Played today' : '<i class="fa-solid fa-play"></i>Play today&rsquo;s game'}</span>`;
setInterval(() => { const e = document.getElementById("dLeft"); if (e) e.textContent = "New in " + left(); }, 30000);
// ---- stats ----
const plays = GK.S.get("tg_plays", {}), total = Object.values(plays).reduce((a, b) => a + b, 0), days = GK.S.get("tg_days", []);
let streak = 0; { const d = new Date(); d.setHours(12); const key = (x) => x.toISOString().slice(0, 10); if (!days.includes(key(d))) d.setDate(d.getDate() - 1); while (days.includes(key(d))) { streak++; d.setDate(d.getDate() - 1); } }
const recCount = L.filter((g) => B[g.k] != null).length, fav = Object.entries(plays).sort((a, b) => b[1] - a[1])[0];
$("stats").innerHTML = [["green", "Games played", "fa-gamepad", total], ["", "Day streak", "fa-fire", streak], ["", "Records", "fa-trophy", recCount], ["", "Favourite", "fa-heart", fav ? (GK.info(fav[0]) || {}).title || "—" : "—"]]
  .map(([c, l, ic, v], i) => `<div class="gx-st ${c}" style="--d:${i}"><div class="gx-st-h"><span>${l}</span><span class="fx-tic"><i class="fa-solid ${ic}"></i></span></div><b data-n="${typeof v === "number" ? v : ""}">${typeof v === "number" ? 0 : esc(v)}</b></div>`).join("");
$("stats").querySelectorAll("b[data-n]").forEach((el) => { const n = +el.dataset.n; if (el.dataset.n === "") return; BZ.countTo ? BZ.countTo(el, n, (x) => Math.round(x).toLocaleString(), 900) : (el.textContent = n); });
// ---- keep playing ----
const recent = GK.S.get("tg_recent", []).map(GK.info).filter(Boolean).slice(0, 6);
$("plays").textContent = total ? `${total} game${total === 1 ? "" : "s"} played` : "Pick up where you left off";
const keep = recent.length ? recent : ["sudoku", "g2048", "wordle", "solitaire", "chess", "snake"].map(GK.info).filter(Boolean);
$("recent").innerHTML = keep.map((g, i) => `<a href="game.html?g=${g.k}#${g.k}" class="gx-k" style="--d:${i}"><span class="gx-ic tg-th-${g.cat}"><i class="fa-solid ${g.icon}"></i></span><span class="min-w-0"><b>${esc(g.title)}</b><small>${B[g.k] != null ? "Best " + esc(GK.fmt(g.k, B[g.k])) : (plays[g.k] ? plays[g.k] + " play" + (plays[g.k] === 1 ? "" : "s") : label[g.cat])}</small></span><i class="fa-solid fa-play gx-k-go"></i></a>`).join("");
// ---- records table ----
const recs = L.filter((g) => B[g.k] != null).sort((a, b) => (plays[b.k] || 0) - (plays[a.k] || 0)).slice(0, 8);
$("records").innerHTML = recs.length ? `<table><thead><tr><th>Game</th><th>Type</th><th>Best</th><th>Plays</th><th></th></tr></thead><tbody>${recs.map((g, i) => `<tr style="--d:${i}"><td><span class="gx-tdg"><span class="gx-ic sm tg-th-${g.cat}"><i class="fa-solid ${g.icon}"></i></span>${esc(g.title)}</span></td><td>${label[g.cat]}</td><td class="bz-num"><b>${esc(GK.fmt(g.k, B[g.k]))}</b></td><td class="bz-num">${plays[g.k] || 0}</td><td><a class="gx-mini" href="game.html?g=${g.k}#${g.k}">Beat it</a></td></tr>`).join("")}</tbody></table>`
  : `<div class="gx-empty"><i class="fa-solid fa-trophy"></i><b>No records yet</b><span>Play any game and your best score lands here.</span></div>`;
// ---- grid ----
let cat = param("c") || location.hash.slice(1) || "all", q = "";
if (!GK.CATS.some(([k]) => k === cat)) cat = "all";
const count = (c) => c === "all" ? L.length : L.filter((g) => g.cat === c).length;
function draw() {
  $("cats").innerHTML = GK.CATS.map(([k, l]) => `<button role="tab" aria-selected="${cat === k}" data-c="${k}" class="${cat === k ? "on" : ""}">${l}<span>${count(k)}</span></button>`).join("");
  const list = L.filter((g) => (cat === "all" || g.cat === cat) && (!q || (g.title + " " + g.blurb + " " + g.cat).toLowerCase().includes(q)));
  $("grid").innerHTML = list.map((g, i) => `<a href="game.html?g=${g.k}#${g.k}" class="gx-tile" style="--d:${Math.min(i, 18)}">
    <div class="gx-cover gx-c-${g.cat}"><span class="gx-cat">${label[g.cat]}</span><i class="fa-solid ${g.icon} gx-big"></i><span class="gx-hov"><i class="fa-solid fa-play"></i></span>${(plays[g.k] || 0) >= 5 ? '<span class="gx-hot"><i class="fa-solid fa-fire"></i>Favourite</span>' : ""}</div>
    <div class="gx-tb"><b>${esc(g.title)}</b><p>${esc(g.blurb)}</p>${B[g.k] != null ? `<span class="gx-best"><i class="fa-solid fa-trophy"></i>${esc(GK.fmt(g.k, B[g.k]))}</span>` : ""}</div></a>`).join("");
  $("none").classList.toggle("hidden", !!list.length);
}
$("cats").onclick = (e) => { const b = e.target.closest("[data-c]"); if (b) { cat = b.dataset.c; history.replaceState(null, "", cat === "all" ? "games.html" : "#" + cat); draw(); } };
$("q").oninput = () => { q = $("q").value.trim().toLowerCase(); if (q) cat = "all"; draw(); if (q) $("grid").scrollIntoView({ behavior: "smooth", block: "start" }); };
addEventListener("keydown", (e) => { if (e.key === "/" && document.activeElement !== $("q")) { e.preventDefault(); $("q").focus(); } });
draw();
""", extra=EXTRA)

# ---------------- player ----------------
app_page("app/game.html", "Game", "game", '''
<div class="tg-bar">
  <a href="games.html" class="tg-tbtn" title="All games" aria-label="All games"><i class="fa-solid fa-arrow-left"></i></a>
  <span class="tg-ic" id="gic"></span>
  <div class="min-w-0 mr-auto"><h1 class="text-[1.35rem] font-extrabold tracking-tight leading-tight" id="gt"></h1><p class="text-[12.5px] text-muted" id="gc"></p></div>
  <div class="flex items-center gap-2 w-full sm:w-auto">
  <div class="tg-stat"><span id="scoreL">Score</span><b id="score">—</b></div>
  <div class="tg-stat"><span>Best</span><b id="best">—</b></div>
  <div class="flex gap-1.5 ml-auto sm:ml-1">
    <button class="tg-tbtn" id="restart" title="Restart (R)" aria-label="Restart"><i class="fa-solid fa-rotate-right"></i></button>
    <button class="tg-tbtn hidden" id="pause" title="Pause (P)" aria-label="Pause"><i class="fa-solid fa-pause"></i></button>
    <button class="tg-tbtn" id="mute" title="Sound" aria-label="Sound"><i class="fa-solid fa-volume-high"></i></button>
    <button class="tg-tbtn" id="fs" title="Full screen" aria-label="Full screen"><i class="fa-solid fa-expand"></i></button>
  </div></div>
</div>
<div class="tg-play mt-5">
  <div class="min-w-0">
    <div class="tg-box" id="box"><div class="tg-stage" id="stage"></div><div class="tg-status" id="status"></div><div class="tg-pad" id="pad"></div>
      <div class="tg-ov" id="ov" hidden></div></div>
  </div>
  <aside class="flex flex-col gap-4 min-w-0">
    <div class="tg-side tg-howto"><b class="text-[14px]">How to play</b><div id="howto" class="mt-1"></div></div>
    <div class="tg-side"><b class="text-[14px]">More like this</b><div id="more" class="mt-2 space-y-1"></div></div>
  </aside>
</div>
''', r'''
const $ = (id) => document.getElementById(id), key = param("g") || decodeURIComponent(location.hash.slice(1)).replace(/^g=/, ""), G = GK.info(key);
if (!G) { location.href = "games.html"; return; }
document.title = G.title + " · Tallyo Games";
const label = Object.fromEntries(GK.CATS);
$("gt").textContent = G.title; $("gc").textContent = label[G.cat] + " game";
$("gic").className = "tg-ic tg-th-" + G.cat; $("gic").innerHTML = `<i class="fa-solid ${G.icon}"></i>`;
const showBest = () => { $("best").textContent = GK.fmt(key, GK.bests()[key]); };
showBest();
if (param("daily")) { const d = GK.S.get("tg_daily", {}); d[new Date().toISOString().slice(0, 10)] = key; GK.S.set("tg_daily", d); $("gc").innerHTML = `<span class="gx-dchip"><i class="fa-solid fa-calendar-day"></i>Today's challenge</span> ${label[G.cat]} game`; }
$("more").innerHTML = GK.LIST.filter((g) => g.cat === G.cat && g.k !== key).slice(0, 5).map((g) => `<a href="game.html?g=${g.k}#${g.k}" class="flex items-center gap-2.5 py-1.5 group"><span class="w-8 h-8 rounded-[10px] grid place-items-center tg-th-${g.cat} text-[13px] shrink-0"><i class="fa-solid ${g.icon}"></i></span><span class="min-w-0"><span class="block text-[13px] font-bold group-hover:text-blue">${esc(g.title)}</span><span class="block text-[11.5px] text-muted truncate">${esc(g.blurb)}</span></span></a>`).join("")
  + `<a href="games.html" class="block text-[13px] font-bold text-blue pt-2">All ${GK.LIST.length} games</a>`;
const setMute = () => { $("mute").innerHTML = `<i class="fa-solid ${GK.muted ? "fa-volume-xmark" : "fa-volume-high"}"></i>`; };
setMute(); $("mute").onclick = () => { GK.setMuted(!GK.muted); setMute(); };
$("fs").onclick = () => { const b = $("box"); if (document.fullscreenElement) document.exitFullscreen(); else b.requestFullscreen && b.requestFullscreen().catch(() => {}); };

// overlay used for menus and game over
let menuResolve = null;
function overlay(html) { $("ov").innerHTML = `<div class="tg-card">${html}</div>`; $("ov").hidden = false; }
function closeOv() { $("ov").hidden = true; $("ov").innerHTML = ""; }
const hooks = {
  best: () => showBest(),
  score(n) { $("score").textContent = n == null ? "—" : typeof n === "number" ? n.toLocaleString() : n; },
  status(h) { $("status").innerHTML = h || ""; },
  over(o) {
    showBest();
    overlay(`<span class="w-14 h-14 mx-auto rounded-full grid place-items-center text-xl ${o.win === false ? "bg-paper text-muted" : "bg-yellow-soft text-yellow-deep"}"><i class="fa-solid ${o.win === false ? "fa-face-meh" : o.win ? "fa-trophy" : "fa-flag-checkered"}"></i></span>
      <h3 class="mt-3">${esc(o.title || "Game over")}</h3>${o.text ? `<p>${o.text}</p>` : ""}${o.big ? `<div class="tg-big">${esc(o.big)}</div>` : ""}
      ${o.record ? `<span class="tg-rec"><i class="fa-solid fa-star"></i>${G.fmt === "wins" ? "Win recorded" : "New best!"}</span>` : ""}
      <div class="tg-opts"><button class="tg-opt main" data-again><i class="fa-solid fa-rotate-right"></i>Play again</button>${o.extra || ""}<a href="games.html" class="tg-opt justify-center"><i class="fa-solid fa-grip"></i>All games</a></div>`);
    $("ov").querySelector("[data-again]").onclick = () => start();
    $("ov").querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => { closeOv(); o.onExtra && o.onExtra(b.dataset.x); }));
  },
  menu(o) {
    return new Promise((res) => {
      menuResolve = res;
      overlay(`${o.icon !== false ? `<span class="w-14 h-14 mx-auto rounded-[16px] grid place-items-center text-xl tg-th-${G.cat}"><i class="fa-solid ${o.icon || G.icon}"></i></span>` : ""}
        <h3 class="mt-3">${esc(o.title || G.title)}</h3>${o.text ? `<p>${o.text}</p>` : ""}
        <div class="tg-opts ${o.cols ? "cols2" : ""}">${o.options.map((x, i) => `<button class="tg-opt ${x.main ? "main" : ""}" data-i="${i}">${x.icon ? `<i class="fa-solid ${x.icon} w-4 text-center"></i>` : ""}<span>${esc(x.label)}${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</span></button>`).join("")}</div>`);
      $("ov").querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { const v = o.options[+b.dataset.i].value; closeOv(); menuResolve = null; res(v); }));
    });
  },
  pad(btns, fn) {
    const p = $("pad");
    if (!btns.length) { p.className = "tg-pad"; p.innerHTML = ""; return; }
    const touchOnly = !btns.always;
    p.className = "tg-pad on" + (touchOnly ? " touch-only" : "");
    p.innerHTML = btns.map(([n, l]) => `<button data-n="${n}" aria-label="${n}">${l.startsWith("fa-") ? `<i class="fa-solid ${l}"></i>` : esc(l)}</button>`).join("");
    p.querySelectorAll("[data-n]").forEach((b) => {
      const dn = (e) => { e.preventDefault(); b.classList.add("dn"); fn(b.dataset.n, true); };
      const up = (e) => { if (!b.classList.contains("dn")) return; b.classList.remove("dn"); fn(b.dataset.n, false); };
      b.addEventListener("pointerdown", dn); b.addEventListener("pointerup", up); b.addEventListener("pointerleave", up); b.addEventListener("pointercancel", up);
      b.addEventListener("contextmenu", (e) => e.preventDefault());
    });
  },
};
let ctx = null;
async function load() {
  if (GK.get(key)) return GK.get(key);
  await new Promise((res, rej) => { const s = document.createElement("script"); s.src = `../js/games/${key}.js?v=${window.TG_V || ""}`; s.onload = res; s.onerror = () => rej(new Error("Couldn't load this game.")); document.head.appendChild(s); });
  return GK.get(key);
}
async function start() {
  closeOv();
  if (ctx) ctx._destroy();
  hooks.score(null); hooks.status(""); hooks.pad([], null);
  const def = await load().catch((e) => { toast(e.message, "err"); return null; });
  if (!def) return;
  $("howto").innerHTML = def.howto || "";
  $("scoreL").textContent = def.scoreLabel || "Score";
  $("pause").classList.toggle("hidden", !def.realtime);
  ctx = GK.makeCtx(key, $("stage"), hooks);
  GK.played(key);
  try { await def.init(ctx); } catch (e) { console.error(e); toast("Something went wrong in this game. Try restarting.", "err"); }
}
const setPause = (p) => { if (!ctx) return; ctx.paused = p; $("pause").innerHTML = `<i class="fa-solid ${p ? "fa-play" : "fa-pause"}"></i>`; hooks.status(p ? "<b>Paused.</b> Press P or the play button to carry on." : ""); };
$("pause").onclick = () => setPause(!ctx.paused);
document.addEventListener("click", (e) => { const b = e.target.closest(".tg-bar button, .tg-pad button, .tg-stage button"); if (b) b.blur(); });
$("restart").onclick = () => start();
addEventListener("keydown", (e) => {
  if ((e.target.closest && e.target.closest("input,textarea")) || e.ctrlKey || e.metaKey) return;
  const def = GK.get(key);
  if ((e.key === "p" || e.key === "P") && def && def.realtime) setPause(!ctx.paused);
  if ((e.key === "r" || e.key === "R") && def && def.realtime && !def.noR) start();
  if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) && !(e.target.closest && e.target.closest(".tg-ov"))) e.preventDefault();
});
document.addEventListener("visibilitychange", () => { const def = GK.get(key); if (document.hidden && def && def.realtime && ctx && !ctx.paused) setPause(true); });
start();
''', extra=EXTRA + f'<script>window.TG_V="{V}"</script>')
print("ok")
