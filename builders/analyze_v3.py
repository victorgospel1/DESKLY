from base import *

MONEY_JS = open("/tmp/claude-0/-home-claude/5408db6a-e7b8-5c77-ace1-2becd6b31014/scratchpad/money.js", encoding="utf-8").read()

body = '''
<header class="tl-dh">
  <div class="tl-eyebrow">Analyse Excel</div>
  <h2 class="tl-hello-h mt-4">Understand any spreadsheet<span class="fade">, every cell of it.</span></h2>
  <p class="tl-hello-sub">Drop an Excel or CSV file. Tallyo reads every sheet, column and formula, and explains it in plain words.</p>
</header>

<section id="start" class="ax-start mt-8">
  <label class="ax-drop" id="drop">
    <input type="file" id="file" accept=".xlsx,.xls,.xlsm,.csv,.ods" class="sr-only">
    <span class="ax-drop-ic"><i class="fa-solid fa-file-excel"></i></span>
    <b>Drop your Excel file here</b>
    <small>or tap to choose · .xlsx, .xls, .csv</small>
    <span class="bz-btn bz-btn-primary mt-5"><i class="fa-solid fa-arrow-up-from-bracket"></i>Choose a file</span>
  </label>
  <div class="ax-side">
    <div class="ax-from"><span class="bz-label">Or explain one of my spreadsheets</span><select id="saved" class="bz-input"><option value="">Choose a spreadsheet…</option></select></div>
    <div class="ax-what">
      <span class="tl-eyebrow">What you get</span>
      <ul>
        <li><i class="fa-solid fa-align-left"></i><span><b>The story of the file</b>What it is, what's in it, and the key numbers</span></li>
        <li><i class="fa-solid fa-table-columns"></i><span><b>Every column explained</b>Type, totals, blanks and the most common values</span></li>
        <li><i class="fa-solid fa-square-root-variable"></i><span><b>Every formula in plain English</b>=D5*E5 becomes “Qty × Unit price”</span></li>
        <li><i class="fa-solid fa-triangle-exclamation"></i><span><b>Mistakes to fix</b>Errors, copies, typed-in totals, numbers saved as text</span></li>
        <li><i class="fa-solid fa-wand-magic-sparkles"></i><span><b>Ask Tally AI</b>Questions about the file, answered from every cell</span></li>
      </ul>
    </div>
  </div>
</section>

<section id="res" hidden class="mt-8">
  <div class="ax-file">
    <span class="ax-file-ic"><i class="fa-solid fa-file-excel"></i></span>
    <div class="min-w-0 flex-1"><b id="fname">file.xlsx</b><small id="fmeta"></small></div>
    <button class="bz-btn bz-btn-dark" id="askBtn"><i class="fa-solid fa-wand-magic-sparkles text-yellow"></i>Ask Tally AI</button>
    <button class="bz-btn bz-btn-ghost" id="again"><i class="fa-solid fa-rotate"></i>Another file</button>
  </div>
  <div class="ax-whole" id="whole" hidden></div>
  <div class="ax-sheets" id="sheetTabs"></div>
  <nav class="ax-views" id="views">
    <button data-v="explain" class="on"><i class="fa-solid fa-align-left"></i>Explanation</button>
    <button data-v="cols"><i class="fa-solid fa-table-columns"></i>Columns<span id="nCols"></span></button>
    <button data-v="form"><i class="fa-solid fa-square-root-variable"></i>Formulas<span id="nForm"></span></button>
    <button data-v="data"><i class="fa-solid fa-table-cells"></i>All data</button>
    <button data-v="money"><i class="fa-solid fa-naira-sign"></i>Money summary</button>
  </nav>
  <div id="vExplain" class="ax-pane"></div>
  <div id="vCols" class="ax-pane" hidden></div>
  <div id="vForm" class="ax-pane" hidden></div>
  <div id="vData" class="ax-pane" hidden></div>
  <div id="vMoney" class="ax-pane" hidden>
    <section id="map" hidden class="bz-panel p-5 md:p-6">
      <div class="flex flex-wrap items-center justify-between gap-3"><div><div class="bz-kicker">Check the columns</div><h3 class="text-lg font-semibold mt-1">Which column is which?</h3><p class="text-sm text-muted" id="fileinfo"></p></div></div>
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 mt-4" id="roles"></div>
      <div class="bz-scroll-x mt-4 rounded-xl border border-line"><table class="bz-table text-[13px]" id="preview"></table></div>
    </section>
    <section id="out" hidden class="mt-5 space-y-4"></section>
  </div>
</section>

<div class="ax-askwrap" id="askWrap" hidden>
  <aside class="ax-ask" role="dialog" aria-label="Ask Tally AI about this file">
    <header><span class="ax-ask-ic"><i class="fa-solid fa-wand-magic-sparkles"></i></span><div class="min-w-0 flex-1"><b>Ask about this file</b><small id="askFile"></small></div><button class="bz-icbtn" id="askX" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></header>
    <div class="ax-msgs" id="askMsgs"></div>
    <form id="askF" class="ax-askf"><textarea id="askIn" rows="1" placeholder="e.g. What does column F mean?" maxlength="1500"></textarea><button class="bz-btn bz-btn-primary" aria-label="Ask"><i class="fa-solid fa-arrow-up"></i></button></form>
    <p class="ax-askfoot">Tally AI reads the whole file: every sheet, column, formula and the first rows of data.</p>
  </aside>
</div>
'''

script = r'''
const X = window.SheetExplain, S = window.SheetEngine, $ = (id) => document.getElementById(id);
let SHEETS = [], PROF = [], cur = 0, view = "explain", fname = "", aiText = "", moneyFor = -1;
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const TYPE_IC = { money: "fa-naira-sign", number: "fa-hashtag", quantity: "fa-cubes", percent: "fa-percent", id: "fa-list-ol", year: "fa-calendar", date: "fa-calendar-day", text: "fa-font", item: "fa-tag", name: "fa-user", category: "fa-layer-group", status: "fa-circle-check", yesno: "fa-toggle-on", email: "fa-at", phone: "fa-phone", longtext: "fa-align-left" };
const chip = (t) => `<span class="ax-type t-${t}"><i class="fa-solid ${TYPE_IC[t] || "fa-font"}"></i>${X.TYPE_LABEL[t] || "Text"}</span>`;

// ---------- loading ----------
const sheets = await api.q("sheets:list").catch(() => []);
$("saved").innerHTML += sheets.map((s) => `<option value="${s._id}">${esc(s.title)}</option>`).join("");
$("saved").onchange = async (e) => { if (!e.target.value) return; const doc = await api.q("sheets:get", { id: e.target.value });
  const cells = (JSON.parse(doc.data || "{}").cells) || {}; show(doc.title, X.fromTallyo(doc.title, cells, S)); };
$("file").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) readFile(f); };
const drop = $("drop");
["dragover", "dragenter"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => { const f = e.dataTransfer.files[0]; if (f) readFile(f); });
async function readFile(f) {
  drop.classList.add("busy");
  try { const wb = XLSX.read(await f.arrayBuffer(), { cellDates: true, cellFormula: true, cellNF: true, cellStyles: false }); show(f.name, X.fromWorkbook(wb)); }
  catch (e) { console.error(e); toast("Couldn't read that file. Use .xlsx, .xls or .csv.", "err"); }
  finally { drop.classList.remove("busy"); }
}
$("again").onclick = () => { $("res").hidden = true; $("start").hidden = false; $("saved").value = ""; closeAsk(); };

function show(name, sheets) {
  fname = name; SHEETS = sheets; PROF = X.profileAll(sheets); moneyFor = -1;
  cur = Math.max(0, PROF.findIndex((p) => !p.empty && !p.hidden)); if (PROF[cur].empty) cur = 0;
  $("start").hidden = true; $("res").hidden = false;
  const used = PROF.filter((p) => !p.empty), rows = used.reduce((t, p) => t + p.dataRows.length, 0), fx = used.reduce((t, p) => t + p.formulas.length, 0);
  $("fname").textContent = name;
  $("fmeta").textContent = `${PROF.length} sheet${PROF.length === 1 ? "" : "s"} · ${rows.toLocaleString()} rows of data · ${fx.toLocaleString()} formula${fx === 1 ? "" : "s"}`;
  const ov = X.overview(name, PROF);
  $("whole").hidden = PROF.length < 2;
  if (PROF.length > 1) $("whole").innerHTML = `<span class="tl-eyebrow">The whole file</span><p>${md(ov[0])}${ov.length > PROF.filter((p) => !p.empty).length + 1 ? " " + md(ov[ov.length - 1]) : ""}</p>`;
  aiText = X.forAI(name, PROF, SHEETS); askMsgs = []; drawAsk();
  drawTabs(); drawSheet();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function drawTabs() {
  $("sheetTabs").hidden = PROF.length < 2;
  $("sheetTabs").innerHTML = PROF.map((p, i) => `<button data-s="${i}" class="${i === cur ? "on" : ""}"><i class="fa-solid fa-table"></i>${esc(p.name)}<small>${p.empty ? "empty" : p.kv ? p.kv.length + " figures" : p.dataRows.length.toLocaleString() + " rows"}</small>${p.hidden ? '<em>hidden</em>' : ""}${p.issues?.length ? `<b title="Things to check">${p.issues.length}</b>` : ""}</button>`).join("");
}
$("sheetTabs").onclick = (e) => { const b = e.target.closest("[data-s]"); if (!b) return; cur = +b.dataset.s; drawTabs(); drawSheet(); };
$("views").onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; view = b.dataset.v; drawViews(); };
function drawViews() {
  document.querySelectorAll("#views [data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === view));
  [["explain", "vExplain"], ["cols", "vCols"], ["form", "vForm"], ["data", "vData"], ["money", "vMoney"]].forEach(([k, id]) => ($(id).hidden = k !== view));
  if (view === "money" && moneyFor !== cur) { moneyFor = cur; const sh = SHEETS[cur]; $("out").hidden = true; if (PROF[cur].empty) { $("map").hidden = true; $("out").hidden = false; $("out").innerHTML = `<div class="bz-panel p-6 text-muted">This sheet is empty.</div>`; } else loadTable(sh.cells.map((row) => (row || []).map((x) => (x ? x.v ?? "" : "")))); }
}
function drawSheet() {
  const P = PROF[cur];
  $("nCols").textContent = P.columns?.length ? P.columns.length : ""; $("nForm").textContent = P.formulas?.length ? P.formulas.length.toLocaleString() : "";
  if (P.empty) { ["vExplain", "vCols", "vForm", "vData"].forEach((id) => ($(id).innerHTML = `<div class="ax-card ax-emptys"><i class="fa-regular fa-file"></i><b>${esc(P.name)} is empty</b><span>There's nothing on this sheet.</span></div>`)); drawViews(); return; }
  drawExplain(P); drawCols(P); drawForm(P); dataLimit = 300; dataQ = ""; drawData(P); drawViews();
}

// ---------- Explanation ----------
function drawExplain(P) {
  const story = X.overview(fname, [P]).filter((l) => !/has \d+ sheets/.test(l))[0] || "";
  const C = P.columns, dates = C.find((k) => k.type === "date" && k.dmin), mm = X.mainMoney(C);
  const sd = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const sent = X.storyOf(P, false), lead = sent.shift();
  const facts = [
    [P.kv ? "Figures" : "Rows of data", (P.kv ? P.kv.length : P.dataRows.length).toLocaleString()],
    ["Columns", C.length], ["Formulas", P.formulas.length.toLocaleString()],
    dates ? ["Dates", `${sd(dates.dmin.t)} – ${sd(dates.dmax.t)}`] : ["Used area", P.used],
    mm ? [/^total/i.test(mm.name) ? mm.name : `Total ${mm.name}`, X.naira(mm.sum)] : null,
    ["To check", P.issues.length || "None"],
  ].filter(Boolean);
  $("vExplain").innerHTML = `
    <section class="ax-story"><span class="tl-eyebrow">What this sheet is</span><h3 class="ax-lead">${md(lead)}</h3>${sent.length ? `<ul class="ax-points">${sent.map((x) => `<li>${md(x)}</li>`).join("")}</ul>` : ""}
      <div class="ax-facts">${facts.map(([l, v]) => `<div><small>${esc(l)}</small><b>${esc(String(v))}</b></div>`).join("")}</div></section>
    <div class="ax-two">
      <section class="ax-card"><h3>How it's laid out<span class="fade">.</span></h3><p class="ax-sub">From the top of the sheet to the bottom.</p>
        <ol class="ax-layout">${P.layout.map((l) => `<li><span class="ax-rows">${esc(l.rows)}</span><span class="min-w-0"><b>${esc(l.what)}</b>${l.text ? `<small>${esc(l.text)}</small>` : ""}</span></li>`).join("")}</ol></section>
      <section class="ax-card"><h3>Things to check<span class="fade">.</span></h3><p class="ax-sub">${P.issues.length ? "Worth a look before you trust the numbers." : "We looked for errors, copies, gaps and typed-in totals."}</p>
        ${P.issues.length ? `<ul class="ax-issues">${P.issues.map((x) => `<li class="${x.lvl}"><i class="fa-solid ${x.lvl === "bad" ? "fa-circle-xmark" : x.lvl === "warn" ? "fa-triangle-exclamation" : "fa-circle-info"}"></i><span>${md(x.t)}</span></li>`).join("")}</ul>` : `<div class="ax-ok"><i class="fa-solid fa-circle-check"></i><span><b>Nothing looks wrong.</b> No errors, copied rows or gaps found.</span></div>`}</section>
    </div>
    ${P.kv ? `<section class="ax-card"><h3>Key figures<span class="fade">.</span></h3><p class="ax-sub">Each figure on this sheet and how it's worked out.</p><div class="ax-kv">${P.kv.map((k) => `<div class="${k.err ? "err" : ""}"><small>${esc(k.label)} · ${k.a}</small><b>${k.err ? esc(String(k.v)) : esc(X.valueText(k.v))}</b>${k.words ? `<p>${md(k.words)}</p>` : `<p class="text-muted">Typed in</p>`}</div>`).join("")}</div></section>` : ""}
    ${C.length ? `<section class="ax-card"><div class="flex flex-wrap items-end justify-between gap-2"><div><h3>Every column, in one line<span class="fade">.</span></h3><p class="ax-sub">Open the Columns tab for the full detail on each one.</p></div></div>
      <div class="ax-colist">${C.map((k) => `<button data-col="${k.c}"><span class="ax-L">${k.L}</span><span class="min-w-0 flex-1"><span class="flex flex-wrap items-center gap-2"><b>${esc(k.name)}</b>${chip(k.type)}</span><small>${md(k.say)}</small></span><i class="fa-solid fa-chevron-right"></i></button>`).join("")}</div></section>` : ""}
    <section class="ax-card ax-askcta"><div class="min-w-0 flex-1"><h3>Still not sure what something means?</h3><p class="ax-sub">Ask Tally AI. It has read the whole file.</p></div>
      <div class="flex flex-wrap gap-2">${["Explain this sheet like I'm new to Excel", "What mistakes should I fix?", "What do these numbers say about my business?"].map((q) => `<button class="ax-sugg" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div></section>`;
  $("vExplain").querySelectorAll("[data-col]").forEach((b) => (b.onclick = () => { view = "cols"; drawViews(); document.getElementById("col-" + b.dataset.col)?.scrollIntoView({ behavior: "smooth", block: "start" }); }));
}

// ---------- Columns ----------
function drawCols(P) {
  const st = (l, v) => `<div><small>${l}</small><b>${v}</b></div>`;
  $("vCols").innerHTML = P.columns.length ? `<div class="ax-cols">${P.columns.map((k) => {
    const isM = k.type === "money", f = (v) => (isM ? X.naira(v) : X.fmtN(v));
    const stats = [st("Filled", `${k.filled.toLocaleString()} / ${k.rows.toLocaleString()}`), st("Empty", k.blanks.toLocaleString())];
    if (k.sum !== undefined) stats.push(st("Total", f(k.sum)), st("Average", f(k.avg)), st("Smallest", `${f(k.min.v)} <em>row ${k.min.r + 1}</em>`), st("Biggest", `${f(k.max.v)} <em>row ${k.max.r + 1}</em>`));
    if (k.dmin) stats.push(st("Earliest", `${X.dstr(k.dmin.t)} <em>row ${k.dmin.r + 1}</em>`), st("Latest", `${X.dstr(k.dmax.t)} <em>row ${k.dmax.r + 1}</em>`));
    if (k.uniq !== undefined) stats.push(st("Different values", k.uniq.toLocaleString()));
    if (k.nF) stats.push(st("Formulas", k.nF.toLocaleString()));
    const top = k.top && k.type !== "longtext" ? k.top.slice(0, 6) : null, mx = top ? top[0].n : 1;
    return `<article class="ax-col" id="col-${k.c}"><header><span class="ax-L">${k.L}</span><div class="min-w-0 flex-1"><b>${esc(k.name)}</b>${chip(k.type)}</div></header>
      <p class="ax-say">${md(k.say)}</p>
      <div class="ax-stats">${stats.join("")}</div>
      ${k.formula ? `<div class="ax-fx"><small>Formula in ${esc(k.formula.range)}</small><code>=${esc(k.formula.f)}</code><span>${md(k.formula.words)}</span></div>` : ""}
      ${top && top.length > 1 ? `<div class="ax-top"><small>Most common</small>${top.map((t) => `<div><span class="truncate">${esc(t.s)}</span><i style="width:${Math.max(4, (t.n / mx) * 100)}%"></i><b>${t.n}</b></div>`).join("")}</div>` : ""}
      ${!top && k.samples.length ? `<div class="ax-samp"><small>Examples</small>${k.samples.map((s) => `<span>${esc(s)}</span>`).join("")}</div>` : ""}
    </article>`; }).join("")}</div>` : `<div class="ax-card text-muted">No columns found.</div>`;
}

// ---------- Formulas ----------
function drawForm(P) {
  if (!P.groups.length) { $("vForm").innerHTML = `<div class="ax-card ax-emptys"><i class="fa-solid fa-square-root-variable"></i><b>No formulas on this sheet</b><span>Every value here was typed in by hand.</span></div>`; return; }
  const vt = (v) => X.valueText(v);
  $("vForm").innerHTML = `<div class="ax-card"><h3>${P.formulas.length.toLocaleString()} formula${P.formulas.length === 1 ? "" : "s"}, explained<span class="fade">.</span></h3><p class="ax-sub">When the same formula is copied down a column, it's shown once.</p>
    <div class="ax-flist">${P.groups.map((g) => `<div class="ax-f ${g.errors ? "bad" : ""} ${g.odd ? "odd" : ""}">
      <div class="ax-f-h"><span class="ax-cell">${esc(g.range)}</span>${g.col ? `<span class="ax-fcol">in ${esc(g.col)}</span>` : ""}${g.label ? `<span class="ax-fcol">${esc(g.label)}</span>` : ""}${g.cells.length > 1 ? `<span class="ax-fcol">${g.cells.length} cells</span>` : ""}${g.errors ? `<span class="ax-ferr"><i class="fa-solid fa-circle-xmark"></i>Error</span>` : ""}${g.odd ? `<span class="ax-ferr warn"><i class="fa-solid fa-triangle-exclamation"></i>Different from the rest</span>` : ""}</div>
      <code>=${esc(g.f)}</code><p>${md(g.words)}</p>
      <small class="ax-res">Result${g.cells.length > 1 ? "s" : ""}: ${g.cells.slice(0, 4).map((c) => `<b>${esc(vt(c.v))}</b>`).join(", ")}${g.cells.length > 4 ? " …" : ""}</small></div>`).join("")}</div></div>`;
}

// ---------- All data ----------
let dataLimit = 300, dataQ = "";
function drawData(P) {
  const C = SHEETS[cur].cells, cols = []; for (let c = P.minC; c <= P.maxC; c++) cols.push(c);
  const rows = []; for (let r = P.minR; r <= P.maxR; r++) rows.push(r);
  const q = dataQ.trim().toLowerCase();
  const match = q ? rows.filter((r) => r === P.header || (C[r] || []).some((x) => x && X.valueText(x.v).toLowerCase().includes(q))) : rows;
  const shown = match.slice(0, dataLimit);
  const roleLbl = { header: "Headings", total: "Total", note: "Note", title: "Title" };
  $("vData").innerHTML = `<div class="ax-card !p-0 overflow-hidden"><div class="ax-dh"><div><h3>Everything on ${esc(P.name)}<span class="fade">.</span></h3><p class="ax-sub">${(P.maxR - P.minR + 1).toLocaleString()} rows × ${cols.length} columns · cells ${P.used}. <span class="ax-k fx">ƒ</span> = formula (hover to see it).</p></div>
      <label class="ax-search"><i class="fa-solid fa-magnifying-glass"></i><input id="dq" placeholder="Find anything in the sheet" value="${esc(dataQ)}"></label></div>
    <div class="ax-grid"><table><thead><tr><th class="rn"></th>${cols.map((c) => `<th>${X.colName(c)}</th>`).join("")}</tr></thead><tbody>
    ${shown.map((r) => { const role = P.roles[r]; return `<tr class="r-${role || "data"}"><th class="rn">${r + 1}${roleLbl[role] ? `<em>${roleLbl[role]}</em>` : ""}</th>${cols.map((c) => { const x = C[r]?.[c]; if (!x) return "<td></td>"; const v = esc(X.valueText(x.v)); const hit = q && v.toLowerCase().includes(q);
      return `<td class="${typeof x.v === "number" ? "n" : ""} ${x.f ? "fx" : ""} ${x.err ? "err" : ""} ${hit ? "hit" : ""}" ${x.f ? `title="=${esc(x.f)}"` : x.c ? `title="Note: ${esc(x.c)}"` : ""}>${v}${x.f ? '<sup>ƒ</sup>' : ""}</td>`; }).join("")}</tr>`; }).join("")}
    </tbody></table></div>
    ${match.length > shown.length ? `<div class="ax-more"><button class="bz-btn bz-btn-ghost" id="dmore">Show ${Math.min(500, match.length - shown.length).toLocaleString()} more rows</button><small>${shown.length.toLocaleString()} of ${match.length.toLocaleString()} shown</small></div>` : ""}</div>`;
  const dq = $("dq"); dq.oninput = () => { dataQ = dq.value; dataLimit = 300; clearTimeout(dq._t); dq._t = setTimeout(() => { drawData(P); const n = $("dq"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220); };
  if ($("dmore")) $("dmore").onclick = () => { dataLimit += 500; drawData(P); };
}

// ---------- Ask Tally AI ----------
let askMsgs = [];
function drawAsk() {
  $("askFile").textContent = fname;
  $("askMsgs").innerHTML = askMsgs.length ? askMsgs.map((m) => `<div class="ax-m ${m.role === "user" ? "me" : "ai"}">${m.role === "user" ? esc(m.content) : mdFull(m.content)}</div>`).join("")
    : `<div class="ax-ask0"><b>Ask anything about ${esc(fname)}</b><span>Tally AI has read every sheet, column and formula.</span>${["Explain this sheet like I'm new to Excel", "How is the total worked out?", "What mistakes should I fix?", "Summarise the numbers in 3 points"].map((q) => `<button class="ax-sugg" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div>`;
  $("askMsgs").scrollTop = $("askMsgs").scrollHeight;
}
const mdFull = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/^#{1,4}\s*(.+)$/gm, "<b>$1</b>").replace(/^\s*[-*•]\s+(.+)$/gm, "<li>$1</li>").replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`).replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");
function openAsk(q) { $("askWrap").hidden = false; document.body.classList.add("ax-asking"); drawAsk(); if (q) send(q); else setTimeout(() => $("askIn").focus(), 50); }
function closeAsk() { $("askWrap").hidden = true; document.body.classList.remove("ax-asking"); }
$("askBtn").onclick = () => openAsk(); $("askX").onclick = closeAsk;
$("askWrap").onclick = (e) => { if (e.target === $("askWrap")) closeAsk(); };
document.addEventListener("click", (e) => { const b = e.target.closest("[data-ask]"); if (b) { if ($("askWrap").hidden) openAsk(b.dataset.ask); else send(b.dataset.ask); } });
$("askIn").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("askF").requestSubmit(); } });
$("askF").onsubmit = (e) => { e.preventDefault(); const q = $("askIn").value.trim(); if (q) { $("askIn").value = ""; send(q); } };
let asking = false;
async function send(q) {
  if (asking) return; asking = true; askMsgs.push({ role: "user", content: q }); drawAsk();
  $("askMsgs").insertAdjacentHTML("beforeend", `<div class="ax-m ai" id="axTyping"><i class="fa-solid fa-ellipsis fa-fade"></i></div>`); $("askMsgs").scrollTop = $("askMsgs").scrollHeight;
  try {
    const sheetNote = `The user is looking at the ${JSON.stringify(PROF[cur].name)} sheet right now. Explain spreadsheets in plain, friendly words for someone who may be new to Excel. Refer to columns by their heading and letter, and rows by number. Use ONLY the file details below for questions about the file.\n\n`;
    const r = await api.a("ai:chat", { messages: askMsgs.slice(-8).map(({ role, content }) => ({ role, content })), context: sheetNote + aiText });
    askMsgs.push({ role: "assistant", content: r.text });
  } catch (e) { askMsgs.push({ role: "assistant", content: e.message || "Tally AI couldn't answer right now." }); }
  asking = false; drawAsk();
}
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("askWrap").hidden) closeAsk(); });

// ---------- Money summary (sales / expense analysis, from the earlier version) ----------
''' + MONEY_JS

app_page("app/analyze.html", "Analyse Excel", "analyze", body, script,
         extra='<script src="/vendor/xlsx.full.min.js"></script><script src="/vendor/chart.umd.min.js"></script><script src="../js/sheet-engine.js"></script><script src="../js/sheet-explain.js"></script><script src="../js/kit.js"></script>')
print("ok")
