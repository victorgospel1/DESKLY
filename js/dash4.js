/* Deckly dashboard extras, in the October 21 style:
   quick Record sale / Add expense buttons, a Today card (with a WhatsApp summary), Best sellers with pictures, and Stock alerts.
   The cards join the drag-and-drop board (js/fun.js). */
(() => {
  "use strict";
  const dash = document.getElementById("fxDash"); if (!dash) return;
  const $ = (s, r = document) => r.querySelector(s);
  const DAY = 864e5;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const naira = (n) => "₦" + Math.round(n || 0).toLocaleString("en-NG");
  const api = () => window.BZ && BZ.api;
  const art = (name, i) => (window.TLArt ? TLArt.product(name, i) : "");
  const sale = (type) => { if (window.Slat && Slat.entryForm) Slat.entryForm({ type, onSaved: () => { if (typeof window.BZ_RELOAD === "function") window.BZ_RELOAD(); else go(); } }); };

  /* quick buttons beside the greeting */
  const hello = $(".fx-hello", dash), cz = $("#customize2");
  if (hello && cz && !$(".d4-quick", hello)) {
    const q = document.createElement("div"); q.className = "d4-quick";
    q.innerHTML = `<button type="button" class="fx-btn lime" data-d4="sale"><i class="fa-solid fa-plus"></i>Record sale</button><button type="button" class="fx-btn soft" data-d4="expense"><i class="fa-solid fa-minus"></i>Add expense</button>`;
    q.addEventListener("click", (e) => { const b = e.target.closest("[data-d4]"); if (b) sale(b.dataset.d4); });
    cz.before(q);
  }

  /* cards */
  const today = document.createElement("article"); today.className = "fx-card d4-today fx-in"; today.id = "fxToday";
  today.innerHTML = `<div class="d4-h"><h3 class="fx-h3 !text-[17px]">Today</h3><span class="d4-date" id="d4Date"></span></div>
    <div class="d4-big bz-num" id="d4Sales">₦0</div><div class="d4-sub" id="d4Vs">Sales so far today</div>
    <div class="d4-split"><div><small>Spent</small><b class="bz-num" id="d4Out">₦0</b></div><div><small>Kept</small><b class="bz-num" id="d4Kept">₦0</b></div><div><small>Sales</small><b id="d4N">0</b></div></div>
    <div class="d4-acts"><button type="button" class="fx-mini" id="d4Share"><i class="fa-brands fa-whatsapp"></i>Send today's summary</button><a class="fx-mini" href="report.html"><i class="fa-solid fa-chart-pie"></i>Monthly report</a></div>`;
  const best = document.createElement("article"); best.className = "fx-card d4-best fx-in"; best.id = "fxBest";
  best.innerHTML = `<div class="d4-h"><h3 class="fx-h3 !text-[17px]">Best sellers this month</h3><a class="fx-mini" href="products.html">All products</a></div><div class="d4-prods" id="d4Prods"><div class="d4-empty">Loading…</div></div>`;
  const stock = document.createElement("article"); stock.className = "fx-card d4-stock fx-in"; stock.id = "fxStock";
  stock.innerHTML = `<div class="d4-h"><h3 class="fx-h3 !text-[17px]">Stock</h3><a class="fx-mini" href="products.html?low=1">Restock</a></div><div id="d4Stock"><div class="d4-empty">Loading…</div></div>`;
  const anchor = $(".fx-row1", dash) || hello;
  (anchor ? anchor : dash.firstElementChild).after(today, best, stock);

  /* data */
  let TD = null, PRODS = [];
  async function loadToday() {
    const A = api(); if (!A) return;
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    try { TD = await A.q("ledger:summary", { from: d0.getTime(), to: Date.now() }); } catch { return; }
    const T = TD.totals || {}, P = TD.previous || {};
    $("#d4Date").textContent = new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    $("#d4Sales").textContent = naira(T.sales); $("#d4Out").textContent = naira(T.expenses); $("#d4Kept").textContent = naira(T.profit); $("#d4N").textContent = T.salesCount || 0;
    const vs = $("#d4Vs");
    if (!T.sales && !P.sales) vs.textContent = "No sales yet today. Tap Record sale to add one.";
    else if (!P.sales) vs.innerHTML = `<span class="d4-up">First sales since yesterday</span>`;
    else { const p = ((T.sales - P.sales) / P.sales) * 100; vs.innerHTML = `<span class="${p >= 0 ? "d4-up" : "d4-dn"}">${p >= 0 ? "▲" : "▼"} ${Math.abs(p).toFixed(0)}%</span> vs yesterday (${naira(P.sales)})`; }
  }
  async function loadBest() {
    const A = api(); if (!A) return;
    const m0 = new Date(); m0.setHours(0, 0, 0, 0); m0.setDate(1);
    let S = null; try { S = await A.q("ledger:summary", { from: m0.getTime(), to: Date.now() }); } catch { return; }
    try { PRODS = await A.q("products:list", {}); } catch { PRODS = PRODS || []; }
    const items = (S.topItems || []).slice(0, 4), box = $("#d4Prods");
    if (!items.length) { box.innerHTML = `<div class="d4-none">${art("box", 2)}<div><b>Your best sellers show here</b><span>Record a few sales and Deckly ranks what sells most.</span></div></div>`; }
    else box.innerHTML = items.map((x, i) => { const p = PRODS.find((q) => q.name.toLowerCase() === String(x.name).toLowerCase()), st = p && typeof p.stock === "number" ? p.stock : null;
      return `<a class="d4-prod" href="ledger.html" style="animation-delay:${i * 60}ms"><span class="img">${art(x.name, i)}${i === 0 ? '<span class="d4-top">Top</span>' : ""}${st !== null ? `<span class="d4-left ${st <= ((p.lowAt ?? 0)) ? "low" : ""}">${st <= 0 ? "Out" : st + " left"}</span>` : ""}</span>
        <b>${esc(x.name)}</b><small>${x.qty} sold · ${naira(x.amount)}</small></a>`; }).join("");
    drawStock();
  }
  function drawStock() {
    const box = $("#d4Stock"), tracked = PRODS.filter((p) => typeof p.stock === "number");
    if (!tracked.length) { box.innerHTML = `<div class="d4-none sm"><span class="d4-ic"><i class="fa-solid fa-boxes-stacked"></i></span><div><b>Track your stock</b><span>Add how many you have to a product. Sales count it down and Deckly warns you before you run out.</span><a class="fx-mini mt-2" href="products.html">Set up stock</a></div></div>`; return; }
    const low = tracked.filter((p) => p.stock <= (typeof p.lowAt === "number" ? p.lowAt : 0)).sort((a, b) => a.stock - b.stock);
    if (!low.length) { box.innerHTML = `<div class="d4-none sm"><span class="d4-ic ok"><i class="fa-solid fa-check"></i></span><div><b>All stocked up</b><span>${tracked.length} item${tracked.length === 1 ? "" : "s"} tracked. Nothing is running low.</span></div></div>`; return; }
    box.innerHTML = low.slice(0, 4).map((p, i) => `<a class="d4-li" href="products.html?low=1"><span class="d4-th">${art(p.name, i)}</span><span class="grow"><b>${esc(p.name)}</b><small>${p.stock <= 0 ? "Out of stock" : `Only ${p.stock} left`}${typeof p.lowAt === "number" ? ` · warn at ${p.lowAt}` : ""}</small></span><span class="d4-tag ${p.stock <= 0 ? "out" : ""}">${p.stock <= 0 ? "Out" : "Low"}</span></a>`).join("")
      + (low.length > 4 ? `<a class="d4-more" href="products.html?low=1">+${low.length - 4} more running low</a>` : "");
  }
  $("#d4Share").addEventListener("click", () => {
    if (!TD) return; const T = TD.totals || {}, me = (window.BZ && BZ.me) || {}, it = (TD.topItems || [])[0];
    const msg = `${me.businessName || "My business"}: today, ${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}\nSales: ${naira(T.sales)} (${T.salesCount || 0})\nSpent: ${naira(T.expenses)}\nKept: ${naira(T.profit)}${it ? `\nBest seller: ${it.name}` : ""}\n\nMade with Deckly`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  const go = () => { loadToday(); loadBest(); };
  let tries = 0; const wait = setInterval(() => { const main = document.getElementById("bz-main");
    if (api() && main && !main.hidden) { clearInterval(wait); go();
      const r = window.BZ_RELOAD; if (typeof r === "function" && !r.__d4) { const w = (...a) => { const o = r(...a); go(); return o; }; w.__d4 = 1; window.BZ_RELOAD = w; } }
    else if (++tries > 100) clearInterval(wait); }, 120);
  window.TLDash4 = { reload: go };
})();
