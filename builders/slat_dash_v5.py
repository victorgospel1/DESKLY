import json
from base import *
app_page("app/dashboard.html", "Dashboard", "dashboard", '''
<section class="fx-dash" id="fxDash" aria-label="Overview">
  <div class="fx-hello fx-in" style="--i:0"><div class="min-w-0"><h1 id="fxHello">Hello</h1><p>Stay on top of your sales, spending and the people who owe you.</p></div>
    <button id="customize2" class="fx-roundbtn" title="Customise your dashboard" aria-label="Customise your dashboard"><i class="fa-solid fa-sliders"></i></button></div>
  <div id="gs" class="gs" hidden></div>
  <section id="chase" class="ch fx-in" hidden aria-label="Who to chase"></section>
  <div class="fx-row1">
    <article class="fx-card fx-bal fx-in" style="--i:1">
      <div class="fx-bal-h"><span>Money you kept</span><label class="fx-sel"><span class="sr-only">Period</span><i class="fa-regular fa-calendar fx-sel-ic"></i><select id="fxPeriod"><option value="today">Today</option><option value="week">This week</option><option value="month" selected>This month</option><option value="year">This year</option></select><i class="fa-solid fa-chevron-down"></i></label></div>
      <div class="fx-big bz-num" id="fxKept">₦0</div>
      <div class="fx-chg" id="fxKeptChg"></div>
      <div class="fx-btns"><button class="fx-btn lime" data-fxq="sale"><i class="fa-solid fa-arrow-right-arrow-left"></i>Record sale</button><button class="fx-btn soft" data-fxq="expense"><i class="fa-solid fa-arrow-right-arrow-left"></i>Add expense</button></div>
      <div class="fx-wallets"><div class="fx-wl-h"><b>How you were paid</b><span class="fx-sep"></span><span id="fxWlN">No payments yet</span></div><div class="fx-wl" id="fxWallets"></div></div>
    </article>
    <div class="fx-card fx-quadwrap fx-in" style="--i:2"><div class="fx-quad" id="fxQuad"></div></div>
    <article class="fx-card fx-chart fx-in" style="--i:3">
      <h3 class="fx-h3">Profit and loss</h3><p id="fxChartSub">See money in and money out over time</p>
      <div class="fx-pl"><div class="fx-pl-h"><b>Money in vs out</b><span class="fx-leg"><span><i class="g"></i>In</span><span><i class="k"></i>Out</span></span></div>
        <div class="fx-plot"><div class="fx-yax" id="fxY"></div><div class="fx-bars" id="fxBars"></div><div class="fx-tip" id="fxTip" hidden></div></div></div>
    </article>
  </div>
  <div class="fx-row2">
    <div class="fx-col">
      <article class="fx-card fx-limit fx-in" style="--i:4">
        <div class="flex items-center justify-between gap-2"><h3 class="fx-h3 !text-[17px]">Monthly spending limit</h3><button class="fx-mini" id="fxLimitEdit"><i class="fa-solid fa-pen"></i>Set</button></div>
        <div class="fx-lbar" aria-hidden="true"><i id="fxLimitFill"></i></div>
        <div class="fx-lfoot"><span><b class="bz-num" id="fxSpent">₦0</b> <small>spent out of</small></span><b class="bz-num" id="fxLimit">₦0</b></div>
      </article>
      <article class="fx-card fx-cards fx-in" style="--i:5">
        <div class="fx-cards-h"><span class="fx-ico"><i class="fa-regular fa-credit-card"></i></span><h3 class="fx-h3 !text-[17px]">My account</h3><a href="billing.html#credits" class="fx-addnew"><i class="fa-solid fa-plus"></i>Top up</a></div>
        <div class="fx-cc-row" id="fxCC"></div>
      </article>
    </div>
    <article class="fx-card fx-act fx-in" style="--i:6">
      <div class="fx-act-h"><h3 class="fx-h3">Recent activities</h3>
        <div class="fx-act-tools"><label class="fx-search"><i class="fa-solid fa-magnifying-glass"></i><span class="sr-only">Search activities</span><input id="fxQ" placeholder="Search"></label>
          <label class="fx-filter"><span class="sr-only">Filter</span><select id="fxF"><option value="all">Filter</option><option value="sale">Sales</option><option value="expense">Expenses</option><option value="owing">Owing</option></select><i class="fa-solid fa-sliders"></i></label></div></div>
      <div class="fx-table"><table><thead><tr><th class="fx-ck"><input type="checkbox" id="fxAll" aria-label="Select all"></th><th>Ref</th><th>Activity</th><th>Amount</th><th>Status</th><th>Date</th><th><span class="sr-only">Open</span></th></tr></thead><tbody id="fxRows"></tbody></table></div>
    </article>
  </div>
</section>
<header class="tl-dh">
  <div class="flex flex-wrap items-start justify-between gap-5">
    <div class="min-w-0">
      <div class="flex items-center gap-3"><span class="relative shrink-0 group"><span id="me-pic" class="tl-avatar"></span>
        <button id="pic-edit" class="tl-avedit" aria-label="Change picture" title="Change picture"><i class="fa-solid fa-camera"></i></button></span>
        <div class="tl-eyebrow" id="today"></div></div>
      <h2 class="tl-hello-h mt-5" id="hello"></h2>
      <p class="tl-hello-sub" id="todayLine"></p>
      <div class="flex flex-wrap gap-1.5 mt-4" id="jobs"></div>
    </div>
    <div class="flex items-center gap-2"><div class="bz-seg" id="period"><button data-p="today">Today</button><button data-p="week">Week</button><button data-p="month" class="on">Month</button><button data-p="year">Year</button></div>
      <button id="customize" class="bz-icbtn !w-10 !h-10" title="Customise your dashboard" aria-label="Customise your dashboard"><i class="fa-solid fa-sliders"></i></button></div>
  </div>
  <div class="tl-qrow mt-6" id="quick"></div>
</header>
<section data-w="cover" class="dl-cover mt-8" id="cover" aria-label="Your workplace"></section>

<section data-w="foryou" class="mt-10"><div class="tl-sec-h"><h3>For you <span class="fade">today.</span></h3><small>Based on your records</small></div><div class="tl-fy" id="foryou"></div></section>

<section data-w="money" class="tl-mstrip mt-4" id="money"></section>
<section data-w="shortcuts" class="mt-10"><div class="tl-sec-h"><h3>Jump back in<span class="fade">.</span></h3><small>Your most used places</small></div><div class="dl-shorts" id="shorts"></div></section>

<div class="tl-row tl-row-21 mt-4">
  <section data-w="chart" class="tl-panel p-5 flex flex-col min-w-0">
    <div class="flex flex-wrap justify-between items-center gap-3"><div class="tl-pt !m-0"><h3>Cash flow</h3><span class="text-[13px] text-muted" id="flowTitle"></span></div>
      <div class="flex gap-4 text-xs font-bold text-muted"><span class="flex items-center gap-1.5"><i class="w-2.5 h-2.5 rounded-full" style="background:#1F9D55"></i>Money in</span><span class="flex items-center gap-1.5"><i class="w-2.5 h-2.5 rounded-full" style="background:#141416"></i>Money out</span></div></div>
    <div class="flex-1 min-h-[230px] mt-4 relative"><canvas id="chart"></canvas></div>
  </section>
  <section data-w="assistant" class="tl-aicard min-w-0">
    <div class="tl-fluid" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="relative z-[1] flex flex-col h-full p-5">
      <div class="flex items-center gap-3"><span class="tl-tally tl-tally-sm" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span><div class="min-w-0"><h3 class="text-[16px] font-extrabold leading-tight">Tally AI</h3><p class="text-[12.5px] text-muted">Answers from your whole workspace</p></div>
        <a href="ai.html" class="ml-auto bz-icbtn" title="Open Tally AI" aria-label="Open Tally AI"><i class="fa-solid fa-up-right-and-down-left-from-center"></i></a></div>
      <form id="askForm" class="tl-minicomp"><input id="askIn" placeholder="Ask about your work…" aria-label="Ask Tally AI"><button class="tl-send !w-9 !h-9" aria-label="Ask"><i class="fa-solid fa-arrow-up"></i></button></form>
      <div class="grid grid-cols-2 gap-2 mt-3" id="asks"></div>
      <div class="mt-auto pt-4 text-[12px] text-muted flex items-center gap-1.5"><i class="fa-regular fa-keyboard"></i>Press <b class="text-ink">Ctrl J</b> anywhere</div>
    </div></section>
</div>

<div class="tl-row tl-row-3 mt-5">
  <section data-w="tasks" class="tl-panel flex flex-col overflow-hidden min-w-0">
    <div class="px-5 pt-5"><div class="tl-pt"><h3>My tasks</h3><a href="m.html?k=tasks" class="tl-plink">All tasks</a></div></div>
    <div class="tl-views px-4 pb-2" id="ttabs"></div>
    <form id="taskAdd" class="tl-taskadd mx-4 mb-2"><i class="fa-solid fa-plus text-muted text-xs"></i><input id="taskIn" placeholder="Add a task, press Enter" aria-label="New task"><button class="sr-only">Add</button></form>
    <div id="tasks" class="flex-1 pb-2"></div>
  </section>
  <section data-w="agenda" class="tl-panel flex flex-col overflow-hidden min-w-0"><div class="px-5 pt-5"><div class="tl-pt"><h3>Coming up</h3><span class="text-[12px] text-muted font-semibold">Next 7 days</span></div></div><div id="agenda" class="flex-1 pb-2"></div></section>
  <section data-w="goals" class="tl-panel p-5 flex flex-col min-w-0"><div class="tl-pt"><h3>Goals</h3><button id="goalAdd" class="tl-plink" aria-label="New goal">New goal</button></div><div id="goals" class="mt-2 space-y-4 flex-1"></div></section>
</div>

<section class="mt-10">
  <div class="tl-sec-h"><h3 id="workTitle">Your work</h3><small class="truncate" id="workSub"></small></div>
  <div id="widgets" class="tl-wgrid"></div>
  <div id="wempty" class="mt-3"></div>
</section>

<div class="tl-row tl-row-21 mt-5">
  <section data-w="insights" class="tl-panel p-5 min-w-0"><div class="tl-pt"><h3>What your records are saying</h3><span class="text-[12px] text-muted font-semibold hidden sm:inline">From your entries</span></div>
    <div id="insights" class="grid sm:grid-cols-2 gap-3 mt-3"></div></section>
  <section data-w="owed" class="tl-panel overflow-hidden flex flex-col min-w-0"><div class="px-5 pt-5 pb-1"><div class="tl-pt"><h3>Who owes you</h3><span class="bz-figure text-[15px]" id="owedTotal"></span></div></div><div id="owed" class="flex-1 pb-2"></div></section>
</div>

<div class="tl-row tl-row-2 mt-5 mb-4">
  <section data-w="docs" class="tl-panel overflow-hidden min-w-0"><div class="px-5 pt-5"><div class="tl-pt"><h3>Recent docs</h3><a href="doc.html?new=1" class="tl-plink">New doc</a></div></div><div id="rdocs" class="pb-2"></div></section>
  <section data-w="receipts" class="tl-panel p-5 min-w-0"><div class="tl-pt"><h3>Latest receipts</h3><a href="receipts.html" class="tl-plink">All receipts</a></div><div id="rcpts" class="flex flex-wrap gap-x-5 gap-y-4 mt-3"></div></section>
</div>''', r'''
const $ = (id) => document.getElementById(id), DAY = 864e5, hr = new Date().getHours();
const PHOTO = __PHOTOS__;
const WORK_PICS = [[/tailor|fashion|seam|cloth|fabric|design/i, ["tailor", "tailor_station", "fabric_paint"]], [/food|cater|chef|cook|bak|restaurant|kitchen|snack/i, ["chef_w1", "chef_w2", "bread"]],
  [/barb|salon|hair|beaut|makeup|nail|spa|braid/i, ["barber2", "makeup", "braids"]], [/mechanic|repair|auto|vulcan|technician|electric|plumb|weld/i, ["mech_engine", "mech_moto", "bike_fix"]],
  [/photo|video|film|media/i, ["photog1", "photog2", "photog3"]], [/farm|agric|poultry|fish/i, ["farmer1", "farmer_rice", "farmer_plant"]], [/teach|tutor|school|lesson|educat/i, ["teacher", "teacher2", "laptop_w2"]],
  [/doctor|nurse|health|pharm|clinic|lab/i, ["doc_coat", "doc_w", "scrubs"]], [/music|dj|artist|art|paint|creative/i, ["drummer", "guitar", "painter_woman"]], [/program|develop|tech|it\b|software|web|freelanc|consult|lawyer|account/i, ["laptop_woman", "phone_macbook", "mac_smile"]],
  [/driver|logist|deliver|transport|dispatch|ride/i, ["lagos_traffic", "lagos_bus", "phone_man"]], [/gym|fitness|trainer|coach/i, ["gym1", "gym_kettle", "smiling_woman2"]], [/trade|trader|shop|retail|sell|market|store|vendor|boutique|supermarket/i, ["market_phone", "market_tomato", "trader_thumbs"]]];
const workPics = (txt) => (WORK_PICS.find(([re]) => re.test(txt)) || [0, ["team_laptop", "smiling_woman", "market_phone"]])[1].map((k) => PHOTO[k]);
const HID = BZ.hiddenSet(me), P = Mods.prof(me.profession), MODS = Mods.myModules(me).filter((k) => !HID.has("m-" + k));
$("today").innerHTML = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + (P ? ` <span class="text-blue">· ${esc(P.label.split(" /")[0].split(" (")[0])}</span>` : "");
$("hello").innerHTML = (hr < 12 ? "Good morning," : hr < 17 ? "Good afternoon," : "Good evening,") + ` <span class="fade">${esc(me.name.split(" ")[0])}.</span>`;
$("jobs").innerHTML = [me.profession, ...(me.sideJobs || [])].filter(Boolean).map((k, i) => { const p = Mods.prof(k); return p ? `<span class="bz-dchip ${i ? "" : "on"}"><i class="fa-solid ${p.icon}"></i>${esc(p.label.split(" /")[0].split(" (")[0])}</span>` : ""; }).join("") + `<a href="onboarding.html" class="bz-dchip" title="Change what you do"><i class="fa-solid fa-pen"></i>Change</a>`;
const firstMod = MODS.find((m) => m !== "orders");
const QUICK = [["sale", "fa-plus", "Record sale", () => Slat.entryForm({ type: "sale", onSaved: load }), "primary"], ["expense", "fa-minus", "Add expense", () => Slat.entryForm({ type: "expense", onSaved: load })],
  ["task", "fa-list-check", "New task", () => Mods.form("tasks", {}, load)], ...(firstMod ? [["mod", Mods.M[firstMod].icon, "New " + Mods.M[firstMod].singular, () => Mods.form(firstMod, {}, load)]] : MODS.includes("orders") ? [["order", "fa-bag-shopping", "New order", () => Slat.orderForm({}, load)]] : []),
  ["doc", "fa-file-lines", "New doc", () => (location.href = "doc.html?new=1")], ["receipt", "fa-camera", "Snap receipt", () => (location.href = "receipts.html?snap=1")]];
$("quick").innerHTML = QUICK.map(([k, i, l, , pr]) => `<button data-qk="${k}" class="bz-qbtn ${pr ? "on" : ""}"><i class="fa-solid ${i}"></i>${esc(l)}</button>`).join("");
$("quick").onclick = (e) => { const b = e.target.closest("[data-qk]"); if (b) QUICK.find((x) => x[0] === b.dataset.qk)[3](); };
$("taskAdd").onsubmit = async (e) => { e.preventDefault(); const t = $("taskIn").value.trim(); if (!t) return; $("taskIn").value = "";
  try { await api.m("records:save", { module: "tasks", title: t, status: "todo", data: { priority: "Normal" } }); toast("Task added"); load(); } catch (err) { toast(err.message, "err"); } };
$("goalAdd").onclick = () => Mods.form("goals", {}, load);
const drawPic = (m) => { $("me-pic").innerHTML = Slat.heroMedia(m) || Slat.pattern(m.bannerColor); };
drawPic(me); $("pic-edit").onclick = () => Slat.heroPicker(BZ.me, drawPic);
if (param("welcome")) toast(P ? `Tallyo is set up for ${P.label.split(" /")[0].toLowerCase()}s. Your sections are in the sidebar.` : "Welcome to Tallyo");
const ASKS = [["plan", "fa-sun", "Plan my day"], ["owed", "fa-hand-holding-dollar", "Who owes me"], ["scan", "fa-wave-square", "Scan workspace"], ["month", "fa-chart-line", "Monthly report"]];
$("asks").innerHTML = ASKS.map(([k, i, l]) => `<a href="ai.html?skill=${k}" class="tl-askbtn"><i class="fa-solid ${i}"></i>${esc(l)}</a>`).join("");
$("asks").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) Slat.openChat(b.dataset.q); };
$("askForm").onsubmit = (e) => { e.preventDefault(); const q = $("askIn").value.trim(); if (q) { $("askIn").value = ""; Slat.openChat(q); } };

// ---- photo cover and photo shortcuts ----
const PICS = workPics(`${me.profession || ""} ${P?.label || ""}`);
function drawCover(stats) {
  const job = P ? P.label.split(" /")[0].split(" (")[0] : "your work";
  $("cover").innerHTML = `<div class="dl-cv-main" style="background-image:url(${PICS[0]})"><div class="dl-cv-in"><span class="dl-cv-tag"><i class="fa-solid ${P?.icon || "fa-briefcase"}"></i>${esc(job)}</span>
      <h3>${esc(me.businessName || "Your business")}<span>, all in one place.</span></h3>
      <div class="dl-cv-stats">${stats.map(([l, v]) => `<div><b class="bz-num">${v}</b><small>${esc(l)}</small></div>`).join("")}</div>
      <div class="flex flex-wrap gap-2 mt-5"><a href="ledger.html" class="dl-cv-btn lime"><i class="fa-solid fa-plus"></i>Record a sale</a><a href="receipts.html?snap=1" class="dl-cv-btn"><i class="fa-solid fa-camera"></i>Snap a receipt</a></div></div></div>
    <div class="dl-cv-side"><div style="background-image:url(${PICS[1]})"></div><div style="background-image:url(${PICS[2]})"><span class="dl-cv-live"><i></i>Today</span></div></div>`;
}
const SHORTS = [["ledger.html", "Ledger", "Every sale and expense", "market_phone", "fa-book"], ["receipts.html", "Receipts", "Snap, read and keep", "kitchen_phone", "fa-receipt"], ["customers.html", "Clients", "Who buys and who owes", "smiling_woman2", "fa-users"],
  ["team.html", "Team & meet", "Share and meet face to face", "team_laptop", "fa-people-group"], ["sheets.html", "Spreadsheets", "Your own tables and sums", "laptop_woman", "fa-table-cells"], ["ai.html", "Tally AI", "Ask anything about your work", "phone_laptop_m", "fa-wand-magic-sparkles"]];
$("shorts").innerHTML = SHORTS.filter(([h]) => !(h === "team.html" && HID.has("g:team"))).map(([h, t, d, k, ic]) => `<a href="${h}" class="dl-sc"><span class="dl-sc-img" style="background-image:url(${PHOTO[k]})"></span><span class="dl-sc-ic"><i class="fa-solid ${ic}"></i></span><span class="dl-sc-t"><b>${esc(t)}</b><small>${esc(d)}</small></span></a>`).join("");

// ---- the look of the dashboard (saved on this device) ----
const LOOKS = [["fx", "Studio", "Cards, profit chart and recent activity", null], ["photo", "Photo", "Photo cover and photo shortcuts", PICS[0]], ["classic", "Classic", "The original Tallyo dashboard", null], ["bold", "Bold", "Big dark photo header, white text", PICS[1]], ["minimal", "Minimal", "No photos, just your numbers", null]];
let look = "fx"; try { look = localStorage.getItem("tl_dash_look2") || "fx"; } catch {}
const applyLook = () => { const root = $("bz-main") || document.body; LOOKS.forEach(([k]) => root.classList.toggle("dl-" + k, k === look)); root.style.setProperty("--dl-bold-img", `url(${PICS[1]})`); };
applyLook();

// ---- Studio (fx) top half ----
const hrs = new Date().getHours();
$("fxHello").textContent = `${hrs < 12 ? "Good morning" : hrs < 17 ? "Good afternoon" : "Good evening"}, ${(me.name || "there").split(" ")[0]}`;
$("customize2").onclick = () => $("customize").click();
document.querySelectorAll("[data-fxq]").forEach((b) => (b.onclick = () => QUICK.find((x) => x[0] === b.dataset.fxq)[3]()));
$("fxPeriod").onchange = (e) => $("period").querySelector(`[data-p="${e.target.value}"]`)?.click();
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const count = (el, v, fmt = money) => (BZ.countTo ? BZ.countTo(el, v, fmt, 1100) : (el.textContent = fmt(v)));
let FX_ROWS = [];
const LIMIT_KEY = "tl_spend_limit";
const getLimit = () => { try { return Number(localStorage.getItem(LIMIT_KEY) || 0); } catch { return 0; } };
$("fxLimitEdit").onclick = () => { const m = modal(`<form class="p-6"><h3 class="text-xl font-semibold pr-10">Monthly spending limit</h3><p class="text-sm text-muted mt-1">The most you want to spend each month. Saved on this device.</p>
  <label class="bz-label mt-5" for="lim">Limit (₦)</label><input id="lim" class="bz-input" inputmode="numeric" value="${esc(String(getLimit() || ""))}" placeholder="e.g. 150000">
  <div class="flex justify-end gap-2 mt-6"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary">Save</button></div></form>`);
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); const v = Number(String(m.el.querySelector("#lim").value).replace(/[^\d.]/g, "")); try { if (v > 0) localStorage.setItem(LIMIT_KEY, String(v)); else localStorage.removeItem(LIMIT_KEY); } catch {} m.close(); drawLimit(); }; };
const MON = (t) => new Date(t).toLocaleDateString("en-GB", { month: "short" });
const kobo = (n) => money(n);
function drawLimit() {
  const m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0);
  const spent = FX_ROWS.filter((e) => e.type === "expense" && e.date >= m0.getTime()).reduce((t, e) => t + e.amount, 0);
  let lim = getLimit(); const auto = !lim; if (auto) lim = Math.max(Math.ceil((spent * 1.5) / 1000) * 1000, 50000);
  count($("fxSpent"), spent); $("fxLimit").textContent = money(lim) + (auto ? " (suggested)" : "");
  const f = $("fxLimitFill"); f.classList.toggle("over", spent > lim);
  requestAnimationFrame(() => requestAnimationFrame(() => (f.style.width = Math.max(2, Math.min(100, (spent / lim) * 100)) + "%")));
}
const chip = (cur, prev, inv) => { if (!prev) return `<span class="fx-pct">${cur ? "new" : "–"}</span>`; const p = BZ.pct(cur, prev), good = inv ? p <= 0 : p >= 0; return `<span class="fx-pct ${good ? "up" : "down"}"><i class="fa-solid fa-arrow-${p >= 0 ? "up" : "down"}"></i>${Math.abs(p).toFixed(0)}%</span>`; };
function drawFx(K, T, Pv) {
  const kept = T.sales - T.expenses, prevKept = (Pv.sales || 0) - (Pv.expenses || 0);
  count($("fxKept"), kept, (n) => money(n) + ".00");
  const per = { today: "yesterday", week: "last week", month: "last month", year: "last year" }[period];
  $("fxKeptChg").innerHTML = `${chip(kept, prevKept)}<span>than ${per}</span>`;
  const meth = (K.methods || []).slice(0, 3), mt = meth.reduce((t, x) => t + x.amount, 0) || 1;
  $("fxWlN").textContent = meth.length ? `Total ${(K.methods || []).length} way${(K.methods || []).length === 1 ? "" : "s"}` : "No payments yet";
  const MI = { cash: ["fa-money-bill-wave", "#2F9E44"], transfer: ["fa-building-columns", "#2E5BFF"], pos: ["fa-credit-card", "#F79009"], card: ["fa-credit-card", "#F79009"], ussd: ["fa-mobile-screen", "#7A5AF8"] };
  $("fxWallets").innerHTML = meth.length ? meth.map((x, i) => { const [ic, c] = MI[x.name.toLowerCase()] || ["fa-wallet", "#141416"]; return `<a href="ledger.html" class="fx-w" style="--d:${i}"><div class="fx-w-h"><span class="fx-w-ic" style="--c:${c}"><i class="fa-solid ${ic}"></i></span><b>${esc(x.name)}</b><i class="fa-solid fa-ellipsis-vertical fx-w-k"></i></div><div class="fx-w-amt bz-num">${money(x.amount)}</div><small>${Math.round((x.amount / mt) * 100)}% of sales · ${x.count} sale${x.count === 1 ? "" : "s"}</small><em class="${x.amount ? "on" : ""}">${x.amount ? "Active" : "Unused"}</em></a>`; }).join("")
    : `<p class="fx-none">Record a sale with how you were paid to see it here.</p>`;
  const perL = { today: "Today", week: "This week", month: "This month", year: "This year" }[period];
  const fit = (n) => (Math.abs(n) >= 1e6 ? moneyShort(n) : money(n));
  const tiles = [["green", "Money in", "fa-wallet", T.sales, chip(T.sales, Pv.sales), fit], ["", "Money out", "fa-bag-shopping", T.expenses, chip(T.expenses, Pv.expenses, true), fit],
    ["", "Owed to you", "fa-hand-holding-dollar", K.owedTotal || 0, `<span class="fx-pct">${(K.owedToYou || []).length}</span><span>${(K.owedToYou || []).length === 1 ? "person" : "people"}</span>`, fit],
    ["", "Profit margin", "fa-chart-pie", Math.round(T.margin || 0), chip(T.margin || 0, Pv.sales ? ((Pv.sales - (Pv.expenses || 0)) / Pv.sales) * 100 : 0), (n) => Math.round(n) + "%"]];
  $("fxQuad").innerHTML = tiles.map(([cls, label, ic, , foot], i) => `<div class="fx-tile ${cls}" style="--d:${i}"><div class="fx-tile-h"><span>${label}</span><span class="fx-tic"><i class="fa-solid ${ic}"></i></span></div><div class="fx-tval bz-num" data-t="${i}">0</div><div class="fx-tfoot">${foot}${cls || i < 2 || i === 3 ? `<span>${perL}</span>` : ""}</div></div>`).join("");
  tiles.forEach(([, , , v, , fmt], i) => count($("fxQuad").querySelector(`[data-t="${i}"]`), v, fmt));
}
async function loadFx() {
  const pro = me.plan === "pro", now = Date.now(), from = pro ? (() => { const d = new Date(); d.setMonth(d.getMonth() - 7, 1); d.setHours(0, 0, 0, 0); return d.getTime(); })() : now - 56 * DAY;
  const r = await api.q("ledger:list", { from, to: now }).catch(() => ({ rows: [] }));
  FX_ROWS = r.rows || [];
  const buckets = [];
  if (pro) { for (let i = 7; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() - i); const e = new Date(d); e.setMonth(e.getMonth() + 1); buckets.push({ l: MON(d), a: d.getTime(), b: e.getTime(), i: 0, o: 0 }); } $("fxChartSub").textContent = "Money in and money out, last 8 months"; }
  else { for (let i = 7; i >= 0; i--) { const b = now - i * 7 * DAY, a = b - 7 * DAY; buckets.push({ l: i ? `W${8 - i}` : "Now", a, b, i: 0, o: 0 }); } $("fxChartSub").textContent = "Money in and money out, last 8 weeks"; }
  FX_ROWS.forEach((e) => { const k = buckets.find((x) => e.date >= x.a && e.date < x.b); if (k) e.type === "sale" ? (k.i += e.amount) : (k.o += e.amount); });
  const mx = Math.max(1, ...buckets.map((x) => x.i + x.o)), step = Math.pow(10, Math.floor(Math.log10(mx))), top = Math.ceil(mx / step) * step;
  $("fxY").innerHTML = [1, .8, .6, .4, .2, 0].map((f, i) => `<span style="top:${i * 20}%">${f ? moneyShort(top * f).replace("₦", "") : "00"}</span>`).join("");
  $("fxBars").innerHTML = buckets.map((x, i) => `<div class="fx-bar" data-b="${i}" tabindex="0" aria-label="${esc(x.l)}: in ${money(x.i)}, out ${money(x.o)}"><div class="fx-stack" style="--d:${i}"><i class="k" style="height:${(x.o / top) * 100}%"></i><i class="g" style="height:${(x.i / top) * 100}%"></i></div><span>${esc(x.l)}</span></div>`).join("");
  const tip = $("fxTip"), plot = tip.parentElement;
  $("fxBars").querySelectorAll(".fx-bar").forEach((el) => { const x = buckets[el.dataset.b];
    const show = () => { tip.hidden = false; tip.innerHTML = `<b>${esc(x.l)}</b><span><i class="g"></i>In ${money(x.i)}</span><span><i class="k"></i>Out ${money(x.o)}</span><span class="fx-tip-k">Kept ${money(x.i - x.o)}</span>`;
      const pr = plot.getBoundingClientRect(), br = el.getBoundingClientRect(); let left = br.left - pr.left + br.width / 2; left = Math.max(70, Math.min(pr.width - 70, left)); tip.style.left = left + "px"; el.classList.add("hot"); };
    const hide = () => { tip.hidden = true; el.classList.remove("hot"); };
    el.onmouseenter = show; el.onfocus = show; el.onmouseleave = hide; el.onblur = hide; });
  requestAnimationFrame(() => requestAnimationFrame(() => $("fxBars").classList.add("grown")));
  drawLimit(); drawRows();
  const pr = me.plan === "pro" && me.planExpiresAt > now, exp = pr ? new Date(me.planExpiresAt).toLocaleDateString("en-GB", { month: "2-digit", year: "2-digit" }) : "--/--";
  $("fxCC").innerHTML = `<a href="billing.html" class="fx-cc dark"><span class="fx-cc-shine"></span><span class="fx-cc-top"><i class="fa-solid fa-wifi fa-rotate-90"></i><em>${pr ? "Active" : "Free"}</em><span class="fx-cc-logo"><i></i><i></i></span></span><span class="fx-cc-mid">${pr ? "Tallyo Pro" : "Go Pro →"}</span><span class="fx-cc-bot"><span><small>Plan</small><b>${pr ? "Pro" : "Free"}</b></span><span><small>Ends</small><b>${exp}</b></span><span><small>${pr ? "Days" : "Price"}</small><b>${pr ? Math.ceil((me.planExpiresAt - now) / DAY) : "₦"}</b></span></span></a>
    <a href="billing.html#credits" class="fx-cc green"><span class="fx-cc-shine"></span><span class="fx-cc-top"><i class="fa-solid fa-wifi fa-rotate-90"></i><em>Active</em></span><span class="fx-cc-spark"><i class="fa-solid fa-star a"></i><i class="fa-solid fa-star b"></i><i class="fa-solid fa-star c"></i></span><span class="fx-cc-bot"><span><small>AI credits</small><b class="bz-num">${(me.credits ?? 0).toLocaleString()}</b></span></span></a>`;
  if (!pr) $("fxCC").querySelector(".fx-cc-bot span:last-child b").textContent = "→";
  document.querySelectorAll(".fx-cc").forEach((c) => { if (RM) return; c.onmousemove = (e) => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-3px)`; c.style.setProperty("--mx", (x + .5) * 100 + "%"); }; c.onmouseleave = () => (c.style.transform = ""); });
}
const refOf = (id) => { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(-6); };
const ACT_IC = (e) => { const t = `${e.category || ""} ${e.item}`.toLowerCase(); if (e.type === "sale") return ["fa-bag-shopping", "#2F9E44"]; if (/fuel|diesel|petrol|generator|transport|bus|okada|delivery/.test(t)) return ["fa-gas-pump", "#F04438"]; if (/rent|shop|office/.test(t)) return ["fa-shop", "#2E5BFF"]; if (/food|lunch|eat/.test(t)) return ["fa-burger", "#F79009"]; if (/stock|inventory|fabric|material|supplies/.test(t)) return ["fa-boxes-stacked", "#7A5AF8"]; if (/data|airtime|internet|phone/.test(t)) return ["fa-wifi", "#06AED4"]; return ["fa-receipt", "#45474D"]; };
function drawRows() {
  const q = ($("fxQ").value || "").trim().toLowerCase(), f = $("fxF").value;
  const rows = FX_ROWS.filter((e) => (f === "all" || (f === "owing" ? e.type === "sale" && e.paid < e.amount : e.type === f)) && (!q || `${e.item} ${e.party || ""} ${e.category || ""}`.toLowerCase().includes(q))).slice(0, 6);
  const st = (e) => e.type === "expense" ? ["Expense", "grey"] : e.paid >= e.amount ? ["Completed", "green"] : e.paid > 0 ? ["Part paid", "amber"] : ["Owing", "red"];
  const when = (t) => new Date(t).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true }).replace(/ (\d{4}),/, ", $1");
  $("fxRows").innerHTML = rows.length ? rows.map((e, i) => { const [l, c] = st(e), [ic, col] = ACT_IC(e); return `<tr style="--d:${i}"><td class="fx-ck"><input type="checkbox" aria-label="Select ${esc(e.item)}"></td><td class="fx-ref">TLY_${refOf(e._id)}</td>
    <td><span class="fx-actv"><span class="fx-aic" style="--c:${col}"><i class="fa-solid ${ic}"></i></span><span class="min-w-0"><b>${esc(e.item)}</b>${e.party ? `<small>${esc(e.party)}</small>` : ""}</span></span></td>
    <td class="bz-num fx-amt ${e.type}">${e.type === "sale" ? "" : "−"}${money(e.amount)}</td><td><span class="fx-st ${c}"><i></i>${l}</span></td><td class="fx-when">${when(e.date)}</td>
    <td><a href="ledger.html" class="fx-more" aria-label="Open in ledger"><i class="fa-solid fa-ellipsis"></i></a></td></tr>`; }).join("")
    : `<tr><td colspan="7" class="fx-empty">${FX_ROWS.length ? "Nothing matches your search." : "No sales or expenses yet. Record your first sale above."}</td></tr>`;
  $("fxAll").checked = false;
}
$("fxRows").addEventListener("change", (e) => { if (e.target.type === "checkbox") e.target.closest("tr").classList.toggle("sel", e.target.checked); });
$("fxAll").onchange = (e) => $("fxRows").querySelectorAll("input[type=checkbox]").forEach((c) => { c.checked = e.target.checked; c.closest("tr").classList.toggle("sel", c.checked); });
let qT; $("fxQ").oninput = () => { clearTimeout(qT); qT = setTimeout(drawRows, 120); }; $("fxF").onchange = drawRows;
// ---- getting started: a short checklist that ticks itself off from real data ----
async function loadGs() {
  let hide = false; try { hide = localStorage.getItem("tl_gs_hide") === "1"; } catch {}
  if (hide) return;
  const [biz, prods, custs] = await Promise.all([api.q("business:get").catch(() => null), api.q("products:list").catch(() => []), api.q("customers:list").catch(() => [])]);
  let aiUsed = false; try { aiUsed = JSON.parse(localStorage.getItem("tally_ai_threads") || "[]").length > 0; } catch {}
  const sold = FX_ROWS.some((e) => e.type === "sale");
  const steps = [
    ["biz", "fa-store", "Add your business details", "Your phone, address and bank show on invoices and receipts you send.", !!(biz && (biz.phone || biz.address || biz.accountNumber)), "profile.html"],
    ["prod", "fa-tag", "Save what you sell and the price", "Then sales fill in the price for you, even 10 bales at once.", prods.length > 0, "products.html"],
    ["sale", "fa-plus", "Record your first sale", "Tap Record sale. Tallyo does the maths.", sold, "#sale"],
    ["cust", "fa-users", "Add a customer", "Keep track of who owes you and send reminders on WhatsApp.", custs.length > 0, "customers.html"],
    ["ai", "fa-wand-magic-sparkles", "Ask Tally AI a question", "Try “Who owes me money?” It reads your records.", aiUsed, "ai.html?q=" + encodeURIComponent("Who owes me money?")],
  ];
  const done = steps.filter((x) => x[4]).length, el = $("gs");
  if (done === steps.length) {
    let shown = false; try { shown = localStorage.getItem("tl_gs_done") === "1"; localStorage.setItem("tl_gs_done", "1"); } catch {}
    if (shown) return;
    el.hidden = false; el.innerHTML = `<div class="gs-done"><span class="gs-party">🎉</span><div><b>You're all set up!</b><p>Tallyo is ready to work for you.</p></div><button type="button" class="fx-mini" data-gs-hide>Close</button></div>`;
  } else {
    el.hidden = false; const next = steps.find((x) => !x[4]);
    el.innerHTML = `<div class="gs-h"><div class="gs-ring" style="--p:${(done / steps.length) * 100}"><b>${done}/${steps.length}</b></div><div class="min-w-0"><h3>Get Tallyo working for you</h3><p>${done ? `Nice, ${done} of ${steps.length} done. Next: ${esc(next[2].toLowerCase())}.` : "Five quick steps. Most take under a minute."}</p></div>
      <button type="button" class="gs-x" data-gs-hide aria-label="Hide this checklist" title="Hide"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="gs-list">${steps.map(([k, ic, t, d, ok, href], i) => `<a href="${href.startsWith("#") ? "#" : href}" data-gs="${k}" class="gs-step ${ok ? "ok" : ""} ${next[0] === k ? "next" : ""}" style="--d:${i}">
        <span class="gs-ic">${ok ? '<i class="fa-solid fa-check"></i>' : `<i class="fa-solid ${ic}"></i>`}</span><span class="min-w-0"><b>${t}</b><small>${d}</small>${ok ? '<em><i class="fa-solid fa-check"></i>Done</em>' : '<em class="go">Start <i class="fa-solid fa-arrow-right"></i></em>'}</span></a>`).join("")}</div>`;
  }
  el.querySelectorAll("[data-gs-hide]").forEach((b) => (b.onclick = () => { try { localStorage.setItem("tl_gs_hide", "1"); } catch {} el.hidden = true; toast("Checklist hidden"); }));
  const sale = el.querySelector('[data-gs="sale"]'); if (sale) sale.onclick = (ev) => { ev.preventDefault(); QUICK.find((x) => x[0] === "sale")[3](); };
}


// ---- who to chase: overdue invoices and old credit sales, with a WhatsApp nudge ----
async function loadChase() {
  const [ov, custs] = await Promise.all([api.q("records:overview", { modules: ["invoices"] }).catch(() => ({})), api.q("customers:list").catch(() => [])]);
  const now = Date.now(), day0 = new Date().setHours(0, 0, 0, 0), phoneOf = (name, id) => { const c = custs.find((x) => (id && x._id === id) || (name && x.name.toLowerCase() === String(name).toLowerCase())); return c?.phone || ""; };
  const ago = (t) => { const d = Math.max(1, Math.round((now - t) / DAY)); return d === 1 ? "1 day" : d + " days"; };
  const L = [];
  for (const r of ov.invoices || []) if (r.status !== "paid" && r.status !== "draft" && r.data?.due && r.data.due < day0) {
    const bal = Math.max(0, (r.amount || 0) - (r.data?.amountPaid || 0)); if (bal > 0) L.push({ kind: "inv", id: r._id, who: r.party || "Client", what: `Invoice ${r.data?.number || r.title}`, bal, late: ago(r.data.due) + " overdue", at: r.data.due, phone: r.data?.phone || phoneOf(r.party, r.partyId) }); }
  for (const e of FX_ROWS) if (e.type === "sale" && e.paid < e.amount - 0.01 && now - e.date > 3 * DAY && !e.disputed)
    L.push({ kind: "cr", id: e._id, who: e.party || "Customer", what: e.item, bal: e.amount - e.paid, late: "owing " + ago(e.date), at: e.date, phone: phoneOf(e.party, e.partyId) });
  const el = $("chase"); if (!L.length) { el.hidden = true; return; }
  L.sort((a, b) => a.at - b.at); const tot = L.reduce((s, x) => s + x.bal, 0), top = L.slice(0, 5);
  const msg = (x) => x.kind === "inv" ? `Hello ${x.who}, a friendly reminder that ${x.what} for ${money(x.bal)} is now ${x.late}. Please let me know when you can pay. Thank you, ${me.businessName}.`
    : `Hello ${x.who}, hope you're well. Just a reminder about the balance of ${money(x.bal)} for ${x.what}. Please let me know when you can pay. Thank you, ${me.businessName}.`;
  const wa = (x) => `https://wa.me/${String(x.phone || "").replace(/[^\d]/g, "").replace(/^0/, "234")}?text=${encodeURIComponent(msg(x))}`;
  el.hidden = false;
  el.innerHTML = `<div class="ch-h"><span class="ch-ic"><i class="fa-solid fa-bell"></i></span><div class="min-w-0 flex-1"><h3>Who to chase</h3><p><b class="bz-num">${money(tot)}</b> is late from ${L.length} ${L.length === 1 ? "payment" : "payments"}. Oldest first.</p></div>
    <a class="fx-mini" href="customers.html">All debtors</a></div>
    <div class="ch-list">${top.map((x, i) => `<div class="ch-row" style="--d:${i}"><span class="ch-av">${esc((x.who[0] || "?").toUpperCase())}</span>
      <span class="min-w-0 flex-1"><b>${esc(x.who)}</b><small>${esc(x.what)} · <span class="ch-late">${esc(x.late)}</span></small></span>
      <b class="bz-num ch-amt">${money(x.bal)}</b>
      <a class="ch-wa" target="_blank" rel="noopener" href="${wa(x)}" title="${x.phone ? "Send a WhatsApp reminder" : "No phone saved. WhatsApp will ask who to send it to."}" aria-label="Remind ${esc(x.who)} on WhatsApp"><i class="fa-brands fa-whatsapp"></i><span>Remind</span></a></div>`).join("")}</div>
    ${L.length > top.length ? `<p class="ch-more">+ ${L.length - top.length} more</p>` : ""}`;
}

// ---- customise (hide/show blocks) ----
const HKEY = "bz_dash_hidden"; let hidden = []; try { hidden = JSON.parse(localStorage.getItem(HKEY) || "[]"); } catch {}
const BLOCKS = [["cover", "Photo cover"], ["foryou", "For you today"], ["money", "Money summary"], ["shortcuts", "Jump back in"], ["tasks", "My work"], ["goals", "Goals"], ["docs", "Recent docs"], ["agenda", "Agenda"], ["chart", "Cash flow chart"], ...MODS.map((m) => ["mod-" + m, Mods.M[m].label]), ["insights", "Insights"], ["owed", "Who owes you"], ["receipts", "Receipts"], ["assistant", "Assistant"]];
const applyHidden = () => document.querySelectorAll("[data-w]").forEach((el) => el.classList.toggle("hidden", hidden.includes(el.dataset.w) || HID.has("w:" + el.dataset.w)));
$("customize").onclick = () => { const pref = BZ.getThemePref ? BZ.getThemePref() : "light";
  const m = modal(`<div class="p-6"><h3 class="text-xl font-extrabold pr-10">Customise your dashboard</h3>
  <div class="dl-sec-l">Light or dark</div><div class="dl-modes">${[["light", "fa-sun", "Light"], ["dark", "fa-moon", "Dark"], ["auto", "fa-circle-half-stroke", "Match my phone"]].map(([k, i, l]) => `<button type="button" data-mode="${k}" class="${pref === k ? "on" : ""}"><i class="fa-solid ${i}"></i>${l}</button>`).join("")}</div>
  <div class="dl-sec-l">Dashboard look</div><div class="dl-looks">${LOOKS.map(([k, l, d, img]) => `<button type="button" data-look="${k}" class="${look === k ? "on" : ""}"><span class="dl-lk-prev dl-lk-${k}" ${img ? `style="background-image:url(${img})"` : ""}><i></i><i></i><i></i></span><b>${l}</b><small>${d}</small></button>`).join("")}</div>
  <div class="dl-sec-l">What shows</div><p class="text-sm text-muted">Choose what shows. Saved on this device.</p>
  <div class="grid sm:grid-cols-2 gap-2 mt-5">${BLOCKS.map(([k, l]) => `<label class="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 font-semibold text-sm cursor-pointer hover:bg-paper"><input type="checkbox" data-b="${k}" class="w-4 h-4 accent-[#3D2EFF]" ${hidden.includes(k) ? "" : "checked"}>${esc(l)}</label>`).join("")}</div>
  <p class="text-[12.5px] text-muted mt-4">Want to hide something for a set time, on every device? Use <a href="privacy.html" class="font-semibold text-ink underline">Lock &amp; privacy</a>.</p>
  <div class="flex justify-end gap-2 mt-6"><button class="bz-btn bz-btn-ghost" data-reset>Show all</button><button class="bz-btn bz-btn-primary" data-close>Done</button></div></div>`);
  m.el.addEventListener("click", (e) => { const md = e.target.closest("[data-mode]"), lk = e.target.closest("[data-look]");
    if (md) { BZ.setTheme(md.dataset.mode); m.el.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("on", x === md)); }
    if (lk) { look = lk.dataset.look; try { localStorage.setItem("tl_dash_look2", look); } catch {} applyLook(); m.el.querySelectorAll("[data-look]").forEach((x) => x.classList.toggle("on", x === lk)); } });
  m.el.addEventListener("change", (e) => { const c = e.target.closest("[data-b]"); if (!c) return; hidden = c.checked ? hidden.filter((x) => x !== c.dataset.b) : [...hidden, c.dataset.b]; localStorage.setItem(HKEY, JSON.stringify(hidden)); applyHidden(); });
  m.el.querySelector("[data-reset]").onclick = () => { hidden = []; localStorage.setItem(HKEY, "[]"); applyHidden(); m.el.querySelectorAll("[data-b]").forEach((c) => (c.checked = true)); }; };

let period = "month", chart;
$("period").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; period = b.dataset.p; $("period").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); load(); };
function startOf(p) { const n = new Date(), d = new Date(n); d.setHours(0, 0, 0, 0); if (p === "today") return d.getTime(); if (p === "week") { d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); } if (p === "year") return new Date(n.getFullYear(), 0, 1).getTime(); return new Date(n.getFullYear(), n.getMonth(), 1).getTime(); }
const delta = (cur, prev, inv) => { if (!prev) return `<span class="text-xs text-muted">${cur ? "No earlier data" : "—"}</span>`; const p = BZ.pct(cur, prev), good = inv ? p <= 0 : p >= 0;
  return `<span class="text-xs font-bold ${good ? "text-blue" : "text-danger"}"><i class="fa-solid fa-arrow-${p >= 0 ? "up" : "down"} text-[10px]"></i> ${Math.abs(p).toFixed(0)}%</span> <span class="text-xs text-muted">vs previous</span>`; };
window.BZ_RELOAD = () => load();

async function load() {
  const now = Date.now(), from = startOf(period), t0 = startOf("today");
  const recMods = MODS.filter((m) => m !== "orders"), allMods = [...recMods, "tasks", "goals", "notes"];
  const [K, C, rc, R] = await Promise.all([
    api.q("ledger:summary", { from, to: now }), period === "today" ? api.q("ledger:summary", { from: now - 13 * DAY, to: now }) : null,
    api.q("receipts:list"), api.q("records:overview", { modules: allMods }),
  ]);
  const S = C || K, T = K.totals, Pv = K.previous;
  // KPI cards with sparklines
  const spark = (vals, color, fill) => { const mx = Math.max(1, ...vals), mn = Math.min(0, ...vals), W = 120, H = 34, pts = vals.map((v, i) => [(i / Math.max(1, vals.length - 1)) * W, H - ((v - mn) / (mx - mn || 1)) * (H - 4) - 2]);
    const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-9 mt-3" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L ${W} ${H} L 0 ${H} Z" fill="${fill}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`; };
  const ser = S.series, cum = (f) => { let t = 0; return ser.map((x) => (t += f(x))); };
  const kpi = (l, id, ic, ib, sub, svg, cls = "") => `<div class="tl-m ${cls === "lime" ? "tl-m-lime" : cls ? "tl-m-hero" : ""}"><div class="tl-m-l"><i class="fa-solid ${ic}"></i>${l}</div><div class="tl-m-v" id="${id}">₦0</div><div class="mt-1">${sub}</div>${svg}</div>`;
  const collected = T.sales ? Math.round((T.received / T.sales) * 100) : 0;
  drawFx(K, T, Pv); if ($("fxPeriod").value !== period) $("fxPeriod").value = period;
  drawCover([["In " + ({ today: "today", week: "this week", month: "this month", year: "this year" }[period]), moneyShort(T.sales)], ["Kept", moneyShort(T.sales - T.expenses)], ["Receipts kept", String((rc || []).length)]]);
  $("money").innerHTML = kpi("Money in", "mi", "fa-arrow-down-long", "bg-blue-soft text-blue", delta(T.sales, Pv.sales), spark(cum((x) => x.sales), "#0E0E10", "rgba(21,23,31,.05)"))
    + kpi("Money out", "mo", "fa-arrow-up-long", "bg-yellow-soft text-yellow-deep", delta(T.expenses, Pv.expenses, true), spark(cum((x) => x.expenses), "#8B8E98", "rgba(139,142,152,.10)"))
    + kpi("Profit", "mp", "fa-sack-dollar", "bg-white/15 text-white", `<span class="text-xs font-semibold text-muted">${T.sales ? "You keep ₦" + Math.round(T.margin) + " of every ₦100" : "No sales yet"}</span>`, spark(cum((x) => x.sales - x.expenses), "#3D2EFF", "rgba(61,46,255,.10)"), "bz-kpi-blue")
    + kpi("Owed to you", "mw", "fa-hand-holding-dollar", "bg-paper", `<span class="text-xs text-muted">${K.owedToYou.length} ${K.owedToYou.length === 1 ? "person" : "people"}${K.youOweTotal ? " · you owe " + moneyShort(K.youOweTotal) : ""}</span>`,
      `<div class="mt-4"><div class="flex justify-between text-[11px] font-bold text-muted"><span>Collected</span><span>${collected}%</span></div><div class="h-2 rounded-full bg-paper mt-1.5 overflow-hidden"><div class="h-full bg-blue rounded-full" style="width:${collected}%"></div></div></div>`, "lime");
  BZ.countTo($("mi"), T.sales, money); BZ.countTo($("mo"), T.expenses, money); BZ.countTo($("mp"), T.profit, money); BZ.countTo($("mw"), K.owedTotal, money);
  // My work: tabs like Today / Overdue / Next / No date
  const allT = (R.tasks || []).filter((r) => r.status !== "done").sort((a, b) => (a.date || 9e15) - (b.date || 9e15));
  const TT = { today: ["Today", (r) => r.date && r.date >= t0 && r.date < t0 + DAY], overdue: ["Overdue", (r) => r.date && r.date < now && r.date < t0 + DAY && !(r.date >= t0)], next: ["Next", (r) => r.date && r.date >= t0 + DAY], none: ["No date", (r) => !r.date] };
  if (!window.__ttab) window.__ttab = allT.some(TT.overdue[1]) ? "overdue" : allT.some(TT.today[1]) ? "today" : allT.some(TT.next[1]) ? "next" : "none";
  $("ttabs").innerHTML = Object.entries(TT).map(([k, [l, f]]) => `<button data-tt="${k}" class="${window.__ttab === k ? "on" : ""}">${l}<span class="text-[11px] font-bold ${k === "overdue" && allT.filter(f).length ? "text-danger" : "text-muted"}">${allT.filter(f).length}</span></button>`).join("");
  $("ttabs").onclick = (e) => { const b = e.target.closest("[data-tt]"); if (b) { window.__ttab = b.dataset.tt; load(); } };
  const tasks = allT.filter(TT[window.__ttab][1]);
  const pr = { Urgent: "text-danger", High: "text-yellow-deep", Low: "text-muted" };
  $("tasks").innerHTML = tasks.length ? tasks.slice(0, 5).map((r) => { const late = r.date && r.date < now, c = r.data?.checklist || [];
    return `<div class="bz-trow" data-t="${r._id}"><button class="bz-tcheck" data-done aria-label="Mark done"><i class="fa-solid fa-check"></i></button>
      <button class="flex-1 min-w-0 text-left" data-open><span class="block font-bold text-sm truncate">${esc(r.title)}</span><span class="block text-xs ${late ? "text-danger font-bold" : "text-muted"} truncate">${[r.date ? (late ? "Overdue · " : "Due ") + date(r.date) : "No due date", r.party, c.length ? c.filter((x) => x.done).length + "/" + c.length + " done" : ""].filter(Boolean).map(esc).join(" · ")}</span></button>
      ${r.data?.priority && r.data.priority !== "Normal" ? `<i class="fa-solid fa-flag text-xs ${pr[r.data.priority] || ""}" title="${esc(r.data.priority)}"></i>` : ""}</div>`; }).join("")
    : `<div class="px-5 py-6 text-center"><span class="w-12 h-12 mx-auto rounded-full bg-blue-soft text-blue grid place-items-center"><i class="fa-solid fa-mug-hot"></i></span><p class="font-bold mt-3 text-sm">Nothing ${TT[window.__ttab][0].toLowerCase() === "no date" ? "without a date" : TT[window.__ttab][0].toLowerCase()}</p><p class="text-xs text-muted">Add a task above to plan your day.</p></div>`;
  $("tasks").querySelectorAll("[data-t]").forEach((row) => { const r = tasks.find((x) => x._id === row.dataset.t);
    row.querySelector("[data-done]").onclick = async () => { row.classList.add("done"); try { await api.m("records:patchData", { id: r._id, status: "done" }); toast("Nice, task done"); setTimeout(load, 350); } catch (err) { toast(err.message, "err"); } };
    row.querySelector("[data-open]").onclick = () => Mods.view("tasks", r, load); });
  // recent docs
  const docs = (R.notes || []).slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 5);
  $("rdocs").innerHTML = docs.length ? docs.map((d) => `<a href="doc.html?id=${d._id}" class="bz-row"><i class="fa-solid fa-file-lines text-blue w-5 text-center"></i><span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(d.title)}</span><span class="block text-xs text-muted">${esc(d.data?.folder || "Docs")} · edited ${date(d.updatedAt || d.createdAt)}</span></span>${d.data?.pinned ? '<i class="fa-solid fa-thumbtack text-yellow-deep text-xs"></i>' : ""}</a>`).join("")
    : `<p class="px-5 pb-4 pt-1 text-sm text-muted">No docs yet. <a href="docs.html" class="font-bold text-blue">Create one</a></p>`;
  // goals
  const goals = R.goals || [];
  $("goals").innerHTML = goals.length ? goals.slice(0, 3).map((r) => `<button class="block w-full text-left group" data-g="${r._id}"><div class="flex justify-between items-baseline gap-3"><b class="text-sm truncate group-hover:text-blue">${esc(r.title)}</b><span class="text-xs text-muted shrink-0">${r.date ? "by " + date(r.date) : ""}</span></div>${Mods.M.goals.preview(r)}</button>`).join("")
    : `<div class="text-center py-4"><span class="w-12 h-12 mx-auto rounded-full bg-yellow-soft text-yellow-deep grid place-items-center"><i class="fa-solid fa-bullseye"></i></span><p class="font-bold mt-3 text-sm">Set your first goal</p><p class="text-xs text-muted">Sales this quarter, new clients, savings…</p><button class="bz-btn bz-btn-primary bz-btn-sm mt-3" onclick="Mods.form('goals', {}, BZ_RELOAD)">New goal</button></div>`;
  $("goals").querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => Mods.view("goals", goals.find((x) => x._id === b.dataset.g), load)));
  // today line
  const dueToday = allT.filter((r) => r.date && r.date < t0 + DAY).length;
  $("todayLine").innerHTML = [`<b class="text-ink">${money(K.today?.sales || 0)}</b> in today`, `<b class="text-ink">${dueToday}</b> task${dueToday === 1 ? "" : "s"} due`, K.owedTotal ? `<b class="text-ink">${moneyShort(K.owedTotal)}</b> to collect` : ""].filter(Boolean).join('<span class="mx-2 text-[#D0D0D4]">/</span>');
  // agenda
  const items = [];
  K.orders.dueSoon.forEach((o) => items.push({ at: o.dueDate, text: `Order for ${o.customerName}`, icon: "fa-bag-shopping", href: "orders.html", red: o.dueDate < now }));
  recMods.forEach((m) => (R[m] || []).forEach((r) => { const a = Mods.M[m].agenda && Mods.M[m].agenda(r); if (a && a.at < t0 + 8 * DAY && a.at >= t0 - 7 * DAY) items.push({ ...a, icon: Mods.M[m].icon, href: Mods.href(m, "../").replace("../app/", "") }); }));
  items.sort((a, b) => a.at - b.at);
  $("agenda").innerHTML = items.length ? items.slice(0, 5).map((i) => { const d = new Date(i.at), isToday = i.at >= t0 && i.at < t0 + DAY, late = i.red || i.at < t0;
    return `<a href="${i.href}" class="bz-row"><span class="w-11 h-11 shrink-0 rounded-full grid place-content-center text-center leading-none ${late ? "bg-[#FDECEC] text-danger" : isToday ? "bg-blue text-white" : "bg-paper"}"><span class="text-[9px] font-bold uppercase">${isToday ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</span><span class="font-extrabold ${isToday && (d.getHours() || d.getMinutes()) ? "text-[10px]" : "text-sm"}">${isToday && (d.getHours() || d.getMinutes()) ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : d.getDate()}</span></span>
      <span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(i.text)}</span><span class="block text-xs ${late ? "text-danger font-bold" : "text-muted"}">${late ? "Overdue" : date(i.at)}</span></span><i class="fa-solid ${i.icon} text-muted text-sm"></i></a>`; }).join("")
    : `<div class="px-5 pb-6 pt-2 text-center"><span class="w-14 h-14 mx-auto rounded-full bg-blue-soft text-blue grid place-items-center text-xl"><i class="fa-solid fa-mug-hot"></i></span><p class="font-bold mt-3">Nothing due this week</p><p class="text-sm text-muted">Bookings, deadlines and orders will show here.</p></div>`;
  // chart
  const labels = S.series.map((s) => S.monthlySeries ? new Date(s.label + "-01").toLocaleString("en-GB", { month: "short" }) : new Date(s.label).toLocaleDateString("en-GB", { day: "numeric", month: "short" }));
  Chart.defaults.font.family = '"Inter", sans-serif'; Chart.defaults.color = "#8B8E98"; Chart.defaults.font.size = 11;
  const ctx = $("chart").getContext("2d");
  if (chart) chart.destroy();
  chart = new Chart(ctx, { type: "bar", data: { labels, datasets: [{ label: "Money in", data: S.series.map((s) => s.sales), backgroundColor: "#1F9D55", borderRadius: 99, borderSkipped: false, maxBarThickness: 16, categoryPercentage: .7, barPercentage: .9 }, { label: "Money out", data: S.series.map((s) => s.expenses), backgroundColor: "#141416", borderRadius: 99, borderSkipped: false, maxBarThickness: 16, categoryPercentage: .7, barPercentage: .9 }] },
    options: { responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, plugins: { legend: { display: false }, tooltip: { backgroundColor: "#0E0E10", padding: 10, cornerRadius: 10, callbacks: { label: (c) => ` ${c.dataset.label}: ${money(c.parsed.y)}` } } },
      scales: { y: { ticks: { callback: (v) => moneyShort(v), maxTicksLimit: 5 }, grid: { color: "#F0F0EB" }, border: { display: false } }, x: { grid: { display: false }, border: { display: false }, ticks: { maxTicksLimit: 8, maxRotation: 0 } } } } });
  const inT = S.series.reduce((a, x) => a + x.sales, 0), outT = S.series.reduce((a, x) => a + x.expenses, 0), best = S.series.reduce((a, x) => (x.sales > (a?.sales || 0) ? x : a), null);
  $("flowTitle").innerHTML = `${{ today: "Last 14 days", week: "This week", month: "This month", year: "This year" }[period]} · <b class="text-ink">${moneyShort(inT - outT)}</b> kept`;
  // job widgets
  $("workTitle").textContent = P ? "Your work" : "Your sections"; $("workSub").textContent = P ? P.label : "";
  const W_ = MODS.map((m) => { const cfg = Mods.M[m]; const w = m === "orders" ? { stat: K.orders.pending + K.orders.ready, statLabel: "open orders", list: K.orders.dueSoon.slice(0, 4).map((o) => ({ t: o.customerName, s: "Due " + date(o.dueDate), v: moneyShort(o.total - o.deposit), red: o.dueDate < now })) } : cfg.widget(R[m] || []); return { m, cfg, w, has: m === "orders" ? (K.orders.pending + K.orders.ready) > 0 || K.orders.dueSoon.length > 0 : (R[m] || []).length > 0 }; });
  const fullW = W_.filter((x) => x.has), emptyW = W_.filter((x) => !x.has);
  $("wempty").innerHTML = emptyW.length ? `<div class="tl-wempty"><span class="text-[12.5px] font-bold text-muted mr-1">Start using</span>${emptyW.map(({ m, cfg }) => `<button class="tl-wchip" ${m === "orders" ? "data-new-order" : `data-new="${m}"`} data-w="mod-${m}"><i class="fa-solid ${cfg.icon}"></i>${esc(cfg.label)}<span><i class="fa-solid fa-plus"></i></span></button>`).join("")}</div>` : "";
  $("wempty").querySelectorAll("[data-new]").forEach((b) => (b.onclick = () => Mods.form(b.dataset.new, {}, load)));
  $("wempty").querySelectorAll("[data-new-order]").forEach((b) => (b.onclick = () => Slat.orderForm({}, load)));
  $("widgets").innerHTML = (fullW.length ? fullW : W_.slice(0, 4)).map(({ m }) => m).map((m) => { const cfg = Mods.M[m];
    const w = m === "orders" ? { stat: K.orders.pending + K.orders.ready, statLabel: "open orders", list: K.orders.dueSoon.slice(0, 4).map((o) => ({ t: o.customerName, s: "Due " + date(o.dueDate), v: moneyShort(o.total - o.deposit), red: o.dueDate < now })) } : cfg.widget(R[m] || []);
    const href = Mods.href(m, "../").replace("../app/", ""), top = w.list[0];
    return `<section data-w="mod-${m}" class="tl-wtile"><div class="flex items-center gap-2.5"><span class="tl-wic"><i class="fa-solid ${cfg.icon}"></i></span><a href="${href}" class="font-bold text-[14px] truncate flex-1 min-w-0 hover:text-blue">${cfg.label}</a>
      <button class="tl-wplus" ${m === "orders" ? "data-new-order" : `data-new="${m}"`} aria-label="New ${esc(cfg.singular || "item")}" title="New ${esc(cfg.singular || "item")}"><i class="fa-solid fa-plus"></i></button></div>
      <a href="${href}" class="block mt-3"><span class="bz-figure text-[1.55rem] tracking-tight">${esc(String(w.stat))}</span> <span class="text-[13px] text-muted font-semibold">${esc(w.statLabel)}</span></a>
      <div class="tl-wnext">${top ? `<span class="min-w-0 truncate ${top.red ? "text-danger font-bold" : ""}">${esc(top.t)}${top.s ? `<span class="text-muted font-normal"> · ${esc(top.s)}</span>` : ""}</span>${top.v ? `<b class="bz-num shrink-0 ${top.red ? "text-danger" : ""}">${esc(top.v)}</b>` : ""}` : `<span class="text-muted">Nothing yet</span><a href="${href}" class="font-bold text-blue shrink-0">Open</a>`}</div>
      </section>`; }).join("");
  $("widgets").querySelectorAll("[data-new]").forEach((b) => (b.onclick = () => Mods.form(b.dataset.new, {}, load)));
  $("widgets").querySelectorAll("[data-new-order]").forEach((b) => (b.onclick = () => Slat.orderForm({}, load)));
  // insights
  const tone = { good: "bg-blue-soft text-blue", warn: "bg-yellow-soft text-yellow-deep", neutral: "bg-white text-ink ring-1 ring-line" };
  $("insights").innerHTML = Slat.insights(K, { today: "today", week: "this week", month: "this month", year: "this year" }[period]).slice(0, 4).map((i) => `<div class="rounded-2xl bg-[#FAFAF8] p-4 flex gap-3 items-start"><span class="w-9 h-9 shrink-0 rounded-full grid place-items-center text-sm ${tone[i.tone]}"><i class="fa-solid ${i.icon}"></i></span><p class="text-[13.5px] leading-snug">${i.text}</p></div>`).join("");
  // owed
  $("owedTotal").textContent = K.owedTotal ? money(K.owedTotal) : "";
  $("owed").innerHTML = K.owedToYou.length ? K.owedToYou.slice(0, 5).map((c) => `<div class="bz-row"><span class="w-9 h-9 shrink-0 rounded-full bg-blue-soft text-blue grid place-items-center text-sm font-extrabold">${esc((c.name[0] || "?").toUpperCase())}</span><span class="flex-1 min-w-0"><span class="block font-bold text-sm truncate">${esc(c.name)}</span><span class="block text-xs text-muted">${c.entries} unpaid</span></span><span class="bz-figure text-sm">${money(c.amount)}</span></div>`).join("")
    : `<p class="px-5 pb-5 pt-2 text-sm text-muted">Nobody owes you right now.</p>`;
  // receipts
  const rr = rc.slice(0, 6), circle = (inner, l, s, h) => `<a href="${h}" class="group w-[78px] text-center">${inner}<div class="text-[12px] font-bold truncate mt-2">${l}</div><div class="text-[11px] text-muted truncate">${s}</div></a>`;
  $("rcpts").innerHTML = rr.map((r) => circle(`<span class="block w-[78px] h-[78px] rounded-full overflow-hidden ring-1 ring-line group-hover:ring-[3px] group-hover:ring-blue transition-all"><img src="${esc(r.url)}" alt="" loading="lazy" class="w-full h-full object-cover"></span>`, esc(r.vendor || "Unlabelled"), r.amount ? moneyShort(r.amount) : date(r.date), "receipts.html")).join("")
    + circle(`<span class="w-[78px] h-[78px] rounded-full border-2 border-dashed border-[#D6D6CF] grid place-items-center text-muted group-hover:border-blue group-hover:text-blue transition"><i class="fa-solid fa-camera"></i></span>`, "Snap one", "Add receipt", "receipts.html?snap=1");

  // For you today: short, useful nudges from the data
  const fyC = [];
  const ovd = allT.filter((r) => r.date && r.date < t0);
  if (ovd.length) fyC.push({ i: "fa-triangle-exclamation", c: "bg-[#FDECEC] text-danger", t: `${ovd.length} overdue task${ovd.length > 1 ? "s" : ""}`, s: ovd[0].title, a: "Open tasks", h: "m.html?k=tasks" });
  if (K.owedTotal > 0) fyC.push({ i: "fa-hand-holding-dollar", c: "bg-blue-soft text-blue", t: `Collect ${moneyShort(K.owedTotal)}`, s: K.owedToYou.slice(0, 2).map((x) => x.name).join(", ") + (K.owedToYou.length > 2 ? ` +${K.owedToYou.length - 2}` : "") + " owe you", a: "Who owes me", h: "ai.html?skill=owed" });
  const nextA = items.find((i) => i.at >= now); if (nextA) fyC.push({ i: "fa-calendar-day", c: "bg-yellow-soft text-yellow-deep", t: nextA.text, s: (nextA.at < t0 + DAY ? "Today" : date(nextA.at)) + (new Date(nextA.at).getHours() ? " · " + new Date(nextA.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : ""), a: "Open", h: nextA.href });
  const g0 = (R.goals || [])[0]; if (g0 && g0.data?.target) { const p = Math.round(((Number(g0.data.current) || 0) / Number(g0.data.target)) * 100); fyC.push({ i: "fa-bullseye", c: "bg-paper text-ink", t: `${p}% to “${g0.title}”`, s: g0.date ? "Target date " + date(g0.date) : "Keep going", a: "Update", h: "m.html?k=goals" }); }
  if (!T.sales && !T.expenses) fyC.push({ i: "fa-plus", c: "bg-blue text-white", t: "Record your first sale", s: "Your profit and charts fill in as you go", a: "Record sale", fn: () => Slat.entryForm({ type: "sale", onSaved: load }) });
  const bizOff = ["staff", "suppliers", "leads", "budgets"].filter((k) => Mods.M[k] && !MODS.includes(k));
  if (bizOff.length) fyC.push({ i: Mods.M[bizOff[0]].icon, c: "bg-ink text-yellow", t: `Try ${Mods.M[bizOff[0]].label}`, s: Mods.M[bizOff[0]].desc.split(".")[0], a: "Add section", h: "sections.html" });
  fyC.push({ i: "fa-gamepad", c: "bg-paper text-ink", t: "Take a 5-minute break", s: "Chess, Tag, Sudoku and 37 more", a: "Play", h: "games.html" });
  $("foryou").innerHTML = fyC.slice(0, 5).map((x, n) => `<${x.h ? `a href="${x.h}"` : `button data-fy="${n}"`} class="tl-fycard"><span class="tl-fyic ${x.c}"><i class="fa-solid ${x.i}"></i></span><span class="min-w-0 flex-1"><b>${esc(x.t)}</b><small>${esc(x.s || "")}</small></span><span class="tl-fya">${esc(x.a)} <i class="fa-solid fa-arrow-right"></i></span></${x.h ? "a" : "button"}>`).join("");
  $("foryou").querySelectorAll("[data-fy]").forEach((b) => (b.onclick = () => fyC[+b.dataset.fy].fn()));
  applyHidden();
}
load(); loadFx().then(() => { loadGs(); loadChase(); }).catch(() => {});
'''.replace("__PHOTOS__", json.dumps({k: img(k, 900) for k in PHOTOS})), extra='<script src="/vendor/chart.umd.min.js"></script>')
print("ok")
