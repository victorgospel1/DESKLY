/* Deckly: dashboard-style top section for module pages (Goals, Suppliers and every Work section) */
window.ModsDash = (() => {
  const DAY = 864e5, IMG = ["t1-orange", "t2-lime", "t3-forest", "t5-cream", "t4-lime", "t6-orange"];
  const COL = [["#e4572e", "#fff"], ["#1f3d36", "#c9f03f"], ["#c9f03f", "#111"], ["#111", "#fff"]];
  const pct = (r) => { const t = Number(r.data?.target) || 0, c = Number(r.data?.current) || 0; return t ? Math.min(100, Math.round((c / t) * 100)) : 0; };
  const ini = (s) => (String(s || "?").trim()[0] || "?").toUpperCase();
  function smooth(pts) { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`; } return d; }
  function render(o) {
    const { cfg, k, rows, root, esc, money, moneyShort, date, open } = o; if (!root) return;
    const none = !rows.length;
    const isGoal = k === "goals", hasAmt = !!(cfg.amount || cfg.calc), now = Date.now();
    const sum = (a, f) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0), fmt = (n) => hasAmt ? moneyShort(n) : String(n);
    const m0 = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    // 1. three numbers
    let st;
    if (isGoal) { const hit = rows.filter((r) => pct(r) >= 100).length, avg = rows.length ? Math.round(sum(rows, pct) / rows.length) : 0; st = [["Active goals", rows.length - hit], ["Goals hit", hit + "/" + rows.length], ["Avg progress", avg + "%"]]; }
    else { const w = cfg.widget ? cfg.widget(rows) : null, last = cfg.statuses ? cfg.statuses[cfg.statuses.length - 1] : null;
      st = [[cfg.label, rows.length], w ? [w.statLabel.charAt(0).toUpperCase() + w.statLabel.slice(1), w.stat] : ["Added this month", rows.filter((r) => (r.createdAt || 0) >= m0).length], hasAmt ? ["Total value", moneyShort(sum(rows, (r) => r.amount))] : last ? [last.label, rows.filter((r) => r.status === last.k).length] : ["Added this month", rows.filter((r) => (r.createdAt || 0) >= m0).length]]; }
    // 2. feature card
    let f; if (isGoal) f = rows.filter((r) => pct(r) < 100).sort((a, b) => pct(b) - pct(a))[0] || rows[0];
    else f = rows.find((r) => cfg.overdue && cfg.overdue(r)) || rows.slice().sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))[0];
    const fMeta = none ? "" : ((cfg.meta && cfg.meta(f)) || []).filter(Boolean).join(" · ") || (f.party || "");
    const tag = none ? "Get started" : isGoal ? "Next target" : cfg.overdue && cfg.overdue(f) ? "Needs attention" : "Latest";
    const feat = none ? `<div class="md-nx"><div class="md-nxt"><span class="md-tg">${tag}</span><h3>Add your first ${esc(cfg.singular)}</h3><p>${esc(cfg.desc || "")}</p><button type="button" class="md-bt" data-new="1">New ${esc(cfg.singular)}</button></div><img src="../img/tours/c/${IMG[4]}.jpg" alt=""></div>` : `<div class="md-nx"><div class="md-nxt"><span class="md-tg">${tag}</span><h3>${esc(f.title)}</h3>${isGoal ? `<div class="md-pb"><i style="width:${pct(f)}%"></i></div><p><b>${pct(f)}%</b> done · ${esc(fMeta)}</p>` : `<p>${esc(fMeta)}${hasAmt && f.amount ? `<br><b>${money(f.amount)}</b>` : ""}</p>`}<button type="button" class="md-bt" data-open="${f._id}">${isGoal ? "Update" : "Open"}</button></div><img src="../img/tours/c/${IMG[4]}.jpg" alt=""></div>`;
    // 3. chart: last 7 days
    const days = [...Array(7)].map((_, i) => { const s = new Date(); s.setHours(0, 0, 0, 0); return s.getTime() - (6 - i) * DAY; });
    const val = days.map((d) => hasAmt ? sum(rows.filter((r) => { const t = r.date || r.createdAt || 0; return t >= d && t < d + DAY; }), (r) => r.amount) : rows.filter((r) => { const t = r.createdAt || 0; return t >= d && t < d + DAY; }).length);
    const mx = Math.max(...val, 1), W = 460, H = 130, X0 = 40, pts = val.map((v, i) => [X0 + 10 + i * ((W - X0 - 20) / 6), 104 - (v / mx) * 88]);
    const hi = val.indexOf(Math.max(...val));
    const yl = [1, .75, .5, .25, 0].map((p) => hasAmt ? moneyShort(mx * p) : String(Math.round(mx * p)));
    const chart = `<div class="md-chw"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g stroke="#ececec">${[8, 32, 56, 80, 104].map((y) => `<line x1="${X0}" y1="${y}" x2="${W}" y2="${y}"/>`).join("")}</g><g fill="#aaa" font-size="8" font-family="Inter">${yl.map((t, i) => `<text x="0" y="${[11, 35, 59, 83, 107][i]}">${esc(t)}</text>`).join("")}${days.map((d, i) => `<text x="${pts[i][0] - 5}" y="124">${String(new Date(d).getDate()).padStart(2, "0")}</text>`).join("")}</g><path d="${smooth(pts)}" stroke="#e4572e" stroke-width="2.6" fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${val.some((v) => v) ? `<span class="md-dot" style="left:${(pts[hi][0] / W) * 100}%;top:${(pts[hi][1] / H) * 100}%"></span><div class="md-tt" style="left:${Math.min(80, (pts[hi][0] / W) * 100 - 6)}%"><b>${hasAmt ? money(val[hi]) : val[hi]}</b>${hasAmt ? "on" : "added"}<br>${date(days[hi])}</div>` : ""}</div>`;
    // 4. top list
    const top = (isGoal ? rows.slice().sort((a, b) => pct(b) - pct(a)) : hasAmt ? rows.slice().sort((a, b) => (b.amount || 0) - (a.amount || 0)) : rows.slice().sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))).slice(0, 3);
    const tv = (r) => isGoal ? pct(r) + "%" : hasAmt ? moneyShort(r.amount || 0) : (cfg.statuses ? (cfg.statuses.find((s) => s.k === (r.status || cfg.def))?.label || "") : date(r.createdAt));
    const list = none ? `<li class="md-none">No ${esc(cfg.label.toLowerCase())} yet. They show up here as you add them.</li>` : top.map((r, i) => `<li data-open="${r._id}"><span class="md-av" style="background:${COL[i % 4][0]};color:${COL[i % 4][1]}">${ini(r.title)}</span><b>${esc(r.title)}</b><span class="md-h">${esc(r.party || "")}</span><em>${esc(tv(r))}</em></li>`).join("");
    // 5. cards
    let cards;
    if (isGoal) { const g = [["On track", (r) => pct(r) < 100 && !(r.date && r.date < now), "◎"], ["Behind", (r) => pct(r) < 100 && r.date && r.date < now, "!"], ["Hit", (r) => pct(r) >= 100, "✓"], ["Not started", (r) => pct(r) === 0, "○"]];
      cards = g.map(([n, fn, ic]) => ({ n, c: rows.filter(fn).length, ic })); }
    else if (cfg.statuses) cards = cfg.statuses.slice(0, 4).map((s) => ({ n: s.label, c: rows.filter((r) => (r.status || cfg.def || cfg.statuses[0].k) === s.k).length, ic: ini(s.label), v: hasAmt ? sum(rows.filter((r) => (r.status || cfg.def || cfg.statuses[0].k) === s.k), (r) => r.amount) : null }));
    else if (cfg.party) { const m = {}; rows.forEach((r) => { if (r.party) m[r.party] = (m[r.party] || []).concat(r); }); cards = Object.entries(m).sort((a, b) => b[1].length - a[1].length).slice(0, 4).map(([n, a]) => ({ n, c: a.length, ic: ini(n), v: hasAmt ? sum(a, (r) => r.amount) : null })); }
    else { const w = now - 7 * DAY; cards = [["This week", rows.filter((r) => (r.createdAt || 0) >= w)], ["This month", rows.filter((r) => (r.createdAt || 0) >= m0)], ["Earlier", rows.filter((r) => (r.createdAt || 0) < m0)], ["All", rows]].map(([n, a], i) => ({ n, c: a.length, ic: ["7", "M", "◷", "∑"][i] })); }
    if (!cards.length) cards = [{ n: cfg.label, c: rows.length, ic: ini(cfg.label) }];
    const tot = cards.reduce((s, c) => s + c.c, 0) || 1;
    const catsT = isGoal ? "Goal status" : cfg.statuses ? "By status" : cfg.party ? "By " + cfg.party.split(" (")[0].toLowerCase() : "Activity";
    const cc = cards.map((c, i) => `<div class="md-cc"><div class="md-cch"><span class="md-cic" style="background:${COL[i % 4][0]};color:${COL[i % 4][1]}">${esc(c.ic)}</span><span class="md-chg">${Math.round((c.c / tot) * 100)}%</span></div><b class="md-cn">${esc(c.n)}</b><small>${c.c} ${c.c === 1 ? cfg.singular : cfg.singular + "s"}</small><div class="md-cv">${c.v != null ? moneyShort(c.v) : c.c}</div><div class="md-cb"><i style="width:${Math.round((c.c / tot) * 100)}%;background:${COL[i % 4][0] === "#c9f03f" ? "#a9d11a" : COL[i % 4][0]}"></i></div></div>`).join("");
    root.innerHTML = `<div class="md-r1"><div class="md-st">${st.map(([l, v]) => `<div><small>${esc(l)}</small><b>${esc(String(v))}</b></div>`).join("")}</div>${feat}</div>
      <div class="md-r2"><div><div class="md-ah"><h2>Activity</h2><small>${hasAmt ? "Value added" : cfg.label + " added"} · last 7 days</small></div>${chart}</div><div class="md-tp"><h2>Top ${esc(cfg.label.toLowerCase())}</h2><ul>${list}</ul></div></div>
      <div class="md-cats"><div class="md-cth"><h2>${esc(catsT)}</h2></div><div class="md-cg">${cc}</div></div>`;
    root.onclick = (e) => { if (e.target.closest("[data-new]")) { const a = document.getElementById("add"); if (a) a.click(); return; } const t = e.target.closest("[data-open]"); if (!t) return; const r = rows.find((x) => x._id === t.dataset.open); if (r) open(r); };
  }
  // a goal as a card: soft, readable, one clear number
  function goalCard(r, o) {
    const { esc, money, date } = o, t = Number(r.data?.target) || 0, c = Number(r.data?.current) || 0, p = pct(r), u = r.data?.unit || "";
    const f = (n) => u === "₦" ? money(n) : Number(n).toLocaleString("en-NG") + (u ? " " + u : "");
    const late = r.date && r.date < Date.now() && p < 100, hit = p >= 100, left = r.date && r.date > Date.now() ? Math.ceil((r.date - Date.now()) / DAY) : 0;
    const state = hit ? ["Hit", "hit"] : late ? ["Behind", "bad"] : ["On track", "ok"];
    return `<article class="bz-rcard md-gc ${state[1]}" data-r="${r._id}" tabindex="0">
      <div class="md-gt"><span class="md-gi"><i class="fa-solid fa-bullseye"></i></span><span class="md-gs">${state[0]}</span></div>
      <h4 class="md-gn">${esc(r.title)}</h4>
      <div class="md-gp"><b>${p}<i>%</i></b><span>${f(c)} <em>of ${f(t)}</em></span></div>
      <div class="md-gb"><i style="width:${p}%"></i></div>
      <div class="md-gd">${r.date ? `<span>${hit ? "Completed" : late ? "Was due " + date(r.date) : "Due " + date(r.date)}</span>${left ? `<span>${left} days left</span>` : ""}` : "<span>No date set</span>"}</div>
      <div class="md-gf"><button class="md-gu" data-act="progress"><i class="fa-solid fa-chart-simple"></i>Update progress</button><button class="md-ge" data-edit title="Edit" aria-label="Edit"><i class="fa-solid fa-pen"></i></button></div>
    </article>`;
  }
  return { render, goalCard };
})();
