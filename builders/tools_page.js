document.querySelectorAll('.tw-tile').forEach((t, i) => t.style.setProperty('--d', i));
const N = (n) => money(n), P = (n) => (isFinite(n) ? n.toFixed(1) + "%" : "—");
const row = (k, v, strong) => strong ? `<div class="tw-big"><span>${k}</span><b class="bz-num">${v}</b></div>` : `<div class="tw-row"><span>${k}</span><b class="bz-num">${v}</b></div>`;
const WAIT = `<span class="tw-wait"><i class="fa-solid fa-calculator"></i>Fill in the boxes and the answer shows here.</span>`;
const $pl = document.getElementById("plPrev");
let vatMode = "add";
const CALC = {
  profit: (v) => { if (!v.cost || !v.price) return; const u = v.price - v.cost, q = v.qty || 1; return row(`Total profit (${q.toLocaleString("en-NG")})`, N(u * q), true) + row("Profit per unit", N(u)) + row("Margin", P((u / v.price) * 100)) + row("Markup", P((u / v.cost) * 100)); },
  markup: (v) => { if (!v.cost) return; const s = v.cost * (1 + (v.pct || 0) / 100); return row("Selling price", N(s), true) + row("Profit per unit", N(s - v.cost)); },
  discount: (v) => { if (!v.price) return; const off = v.price * (v.pct || 0) / 100; return row("New price", N(v.price - off), true) + row("You knock off", N(off)); },
  vat: (v) => { if (!v.amt) return; const r = (v.rate || 0) / 100; if (vatMode === "add") return row("Total with VAT", N(v.amt * (1 + r)), true) + row("VAT", N(v.amt * r));
    const net = v.amt / (1 + r); return row("VAT inside it", N(v.amt - net), true) + row("Price before VAT", N(net)); },
  breakeven: (v) => { if (!v.fixed || !v.price) return; const m = v.price - (v.cost || 0); if (m <= 0) return `<span class="text-danger font-bold">Your price must be higher than your cost.</span>`;
    const u = Math.ceil(v.fixed / m); return row("Units to sell a month", u.toLocaleString("en-NG"), true) + row("Profit per unit", N(m)) + row("Sales needed", N(u * v.price)); },
  loan: (v) => { if (!v.p || !v.n) return; const r = (v.rate || 0) / 100, pay = r ? (v.p * r) / (1 - Math.pow(1 + r, -v.n)) : v.p / v.n; return row("Monthly payment", N(pay), true) + row("Total to repay", N(pay * v.n)) + row("Total interest", N(pay * v.n - v.p)); },
  unit: (v) => { if (!v.pack || !v.units) return; const c = v.pack / v.units; if (!v.sell) return row("Cost per unit", N(c), true); return row("Profit on the whole bulk", N((v.sell - c) * v.units), true) + row("Cost per unit", N(c)) + row("Profit per unit", N(v.sell - c)); },
  target: (v) => { if (!v.profit || !v.margin) return; const sales = v.profit / (v.margin / 100), d = Math.max(1, v.days || 26); return row("Sales needed each day", N(sales / d), true) + row("Sales needed this month", N(sales)) + row("Per week", N(sales / (d / 6.5))); },
  fx: (v) => { if (!v.amt || !v.rate) return; return row("In naira", N(v.amt * v.rate), true) + row("1 unit", N(v.rate)) + row("₦" + v.amt.toLocaleString("en-NG") + " is", (v.amt / v.rate).toFixed(2) + " units"); },
  split: (v) => { if (!v.total) return; const d = v.total * (v.dep || 0) / 100, b = v.total - d, n = Math.max(1, Math.round(v.parts || 1)); return row(n > 1 ? `Each of ${n} instalments` : "Balance to collect", N(b / n), true) + row("Deposit", N(d)) + row("Balance", N(b)); },
};
const pop = (el) => { el.classList.remove("tw-pop"); void el.offsetWidth; el.classList.add("tw-pop"); };
document.querySelectorAll("[data-calc]").forEach((sec) => {
  const k = sec.dataset.calc, out = sec.querySelector("[data-out]");
  const run = (anim) => { const v = {}; sec.querySelectorAll("[data-f]").forEach((i) => (v[i.dataset.f] = parseFloat(i.value) || 0)); const html = CALC[k](v); out.innerHTML = html || WAIT; out.classList.toggle("has", !!html); if (html && anim) pop(out); };
  sec.addEventListener("input", () => run(true));
  sec.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { vatMode = b.dataset.m; sec.querySelectorAll("[data-m]").forEach((x) => x.classList.toggle("on", x === b)); run(true); }));
  run(false);
});
// ---- open one tool at a time ----
function pick(k, scroll) {
  document.querySelectorAll("#bench > [data-calc], #bench > [data-tool]").forEach((s) => (s.hidden = (s.dataset.calc || s.dataset.tool) !== k));
  document.querySelectorAll("[data-pick]").forEach((b) => { const on = b.dataset.pick === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  try { localStorage.setItem("tl_tool", k); } catch {}
  history.replaceState(null, "", "#" + k);
  if (k === "pricelist") plPreview();
  if (scroll) { const sec = document.querySelector(`#bench [data-calc="${k}"], #bench [data-tool="${k}"]`); sec.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => sec.querySelector("input, button")?.focus({ preventScroll: true }), 380); }
}
document.querySelectorAll("[data-pick]").forEach((b) => (b.onclick = () => pick(b.dataset.pick, true)));
// ---- price list ----
let plText = null;
async function priceList() { const ps = await api.q("products:list"); if (!ps.length) return null;
  return `*${me.businessName} price list*\n` + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + "\n\n" + ps.map((p) => `• ${p.name}${p.unit ? " (" + p.unit + ")" : ""}: ${money(p.price)}`).join("\n") + "\n\nPrices may change. Message us to order."; }
async function plPreview() { plText = await priceList().catch(() => null); $pl.classList.toggle("has", !!plText);
  $pl.innerHTML = plText ? `<pre class="tw-pre">${esc(plText.replace(/\*/g, ""))}</pre>` : `<span class="tw-wait"><i class="fa-solid fa-tag"></i>No products yet. <a href="products.html" class="underline">Add your products</a> and they show up here.</span>`; }
const need = async () => { if (!plText) await plPreview(); if (!plText) { toast("Add your products first (Products & prices).", "err"); return null; } return plText; };
document.getElementById("pl-wa").onclick = async () => { const t = await need(); if (t) window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank"); };
document.getElementById("pl-copy").onclick = async () => { const t = await need(); if (t) { await navigator.clipboard.writeText(t.replace(/\*/g, "")); toast("Price list copied"); } };
document.getElementById("pl-print").onclick = async () => { const t = await need(); if (!t) return; const w = window.open("", "_blank"); w.document.write(`<pre style="font:16px/1.7 sans-serif;padding:32px;white-space:pre-wrap">${esc(t.replace(/\*/g, ""))}</pre>`); w.document.close(); w.print(); };
{ let k = location.hash.slice(1); try { k = k || localStorage.getItem("tl_tool"); } catch {} pick(document.querySelector(`[data-pick="${k}"]`) ? k : "profit", false); }

// ---- calculator: a small parser (no eval) for + − × ÷ and shop-style % (200 + 10% = 220) ----
let expr = "", lastRes = null, justEq = false;
const OPS = "+-*/";
function tokens(s) { const t = []; let i = 0; while (i < s.length) { const c = s[i];
    if (/[\d.]/.test(c)) { let j = i; while (j < s.length && /[\d.]/.test(s[j])) j++; const n = s.slice(i, j); if ((n.match(/\./g) || []).length > 1 || n === ".") throw 0; t.push({ n: parseFloat(n) }); i = j; }
    else if (OPS.includes(c) || c === "%") { t.push({ o: c }); i++; } else throw 0; } return t; }
function evaluate(s) {
  s = s.replace(/[+\-*/]+$/, ""); if (!s) return null;
  const t = tokens(s); let pos = 0;
  const peek = () => t[pos], take = () => t[pos++];
  const factor = () => { let x = take(), sign = 1; if (!x) throw 0; while (x.o === "-" || x.o === "+") { if (x.o === "-") sign = -sign; x = take(); if (!x) throw 0; } if (x.n === undefined) throw 0;
    const pct = peek() && peek().o === "%" ? (take(), true) : false; return { v: sign * x.n, pct }; };
  const term = (first) => { const a = first || factor(); let v = a.pct ? a.v / 100 : a.v; while (peek() && (peek().o === "*" || peek().o === "/")) { const o = take().o, b = factor(), bv = b.pct ? b.v / 100 : b.v; v = o === "*" ? v * bv : v / bv; } return v; };
  let v = term();
  while (peek() && (peek().o === "+" || peek().o === "-")) { const o = take().o, b = factor();
    let bv; if (b.pct && !(peek() && (peek().o === "*" || peek().o === "/"))) bv = v * b.v / 100; // 200 + 10% = 220
    else bv = term(b);
    v = o === "+" ? v + bv : v - bv; }
  if (pos < t.length) throw 0;
  return isFinite(v) ? Math.round(v * 1e8) / 1e8 : NaN;
}
const fmtNum = (n) => (n == null ? "0" : !isFinite(n) ? "Can't divide by 0" : n.toLocaleString("en-NG", { maximumFractionDigits: 8 }));
const pretty = (s) => s.replace(/\d+(\.\d*)?/g, (m) => { const [a, b] = m.split("."); return Number(a).toLocaleString("en-NG") + (b !== undefined ? "." + b : ""); }).replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/\+/g, " + ").replace(/-/g, " − ");
const $res = document.getElementById("cRes"), $expr = document.getElementById("cExpr");
let HIST = []; try { HIST = JSON.parse(localStorage.getItem("tl_calc_hist") || "[]"); } catch {}
function show() { let v = null; try { v = evaluate(expr); } catch { v = undefined; }
  $expr.innerHTML = expr ? esc(pretty(expr)) + (justEq ? " =" : "") : "&nbsp;";
  $res.textContent = justEq ? fmtNum(lastRes) : v === undefined ? fmtNum(lastRes ?? 0) : fmtNum(v ?? 0);
  $res.classList.toggle("small", $res.textContent.length > 11); $res.classList.toggle("tiny", $res.textContent.length > 16); $res.classList.toggle("err", !/\d/.test($res.textContent)); }
function drawHist() { document.getElementById("cHist").innerHTML = HIST.length ? `<div class="tw-hist-h"><span>History</span><button type="button" id="cClr">Clear</button></div>` + HIST.slice(0, 6).map((h, i) => `<button type="button" data-h="${i}"><span>${esc(pretty(h.e))}</span><b class="bz-num">${fmtNum(h.r)}</b></button>`).join("") : ""; }
function flash() { const s = document.querySelector(".tw-screen"); s.classList.remove("fx-shake"); void s.offsetWidth; s.classList.add("fx-shake"); }
function equals() { let v; try { v = evaluate(expr); } catch { v = undefined; } if (v === undefined || v === null) return flash();
  if (isFinite(v) && expr !== String(v)) { HIST.unshift({ e: expr, r: v }); HIST = HIST.slice(0, 20); try { localStorage.setItem("tl_calc_hist", JSON.stringify(HIST)); } catch {} drawHist(); }
  lastRes = v; justEq = true; show(); pop($res); }
function press(k) {
  if (k === "AC") { expr = ""; lastRes = null; justEq = false; }
  else if (k === "back") { if (justEq) { justEq = false; } else expr = expr.slice(0, -1); }
  else if (k === "=") return equals();
  else {
    if (justEq) { expr = (OPS.includes(k) || k === "%") && isFinite(lastRes) ? String(lastRes) : ""; justEq = false; }
    const last = expr.slice(-1);
    if (OPS.includes(k)) { if (!expr && k !== "-") return flash(); if (OPS.includes(last)) expr = expr.slice(0, -1); if (!expr && k !== "-") return; expr += k; }
    else if (k === "%") { if (!/[\d.]$/.test(expr)) return flash(); expr += "%"; }
    else if (k === ".") { const cur = expr.split(/[+\-*/%]/).pop(); if (cur.includes(".")) return; if (last === "%") expr += "*"; expr += cur ? "." : "0."; }
    else { if (last === "%") expr += "*"; if (expr.replace(/\D/g, "").length >= 30) return flash(); expr += k; }
  }
  show();
}
const curVal = () => { if (justEq) return lastRes; try { return evaluate(expr); } catch { return null; } };
const tap = (b) => { b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); };
document.getElementById("keys").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; tap(b); press(b.dataset.k); };
document.querySelector(".tw-quick").onclick = async (e) => { const b = e.target.closest("[data-q]"); if (!b) return; tap(b); const v = curVal();
  if (v == null || !isFinite(v)) return flash();
  if (b.dataset.q === "copy") { try { await navigator.clipboard.writeText(String(v)); toast("Copied " + fmtNum(v)); } catch { toast("Couldn't copy here.", "err"); } return; }
  const f = { vat: "*1.075", off: "*0.9", half: "/2" }[b.dataset.q];
  expr = String(v) + f; justEq = false; equals(); };
document.getElementById("cHist").onclick = (e) => { if (e.target.closest("#cClr")) { HIST = []; try { localStorage.removeItem("tl_calc_hist"); } catch {} drawHist(); return; }
  const b = e.target.closest("[data-h]"); if (!b) return; const h = HIST[+b.dataset.h]; expr = String(h.r); justEq = false; show(); pop($res); };
const rec = async (type) => { const v = curVal(); if (v == null || !isFinite(v) || v <= 0) { toast("Work out an amount first.", "err"); return flash(); }
  if (!window.Slat) await BZ.loadSlat(); Slat.entryForm({ type, prefill: { amount: Math.round(v * 100) / 100 }, onSaved: () => {} }); };
document.getElementById("cSale").onclick = () => rec("sale"); document.getElementById("cExp").onclick = () => rec("expense");
addEventListener("keydown", (e) => { if (/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable || e.ctrlKey || e.metaKey || e.altKey || document.querySelector(".bz-modal, .tl-pal")) return;
  const map = { Enter: "=", "=": "=", Backspace: "back", Escape: "AC", Delete: "AC", x: "*", X: "*" }; const k = map[e.key] || ("0123456789.+-*/%".includes(e.key) && e.key.length === 1 ? e.key : null);
  if (!k) return; e.preventDefault(); const b = document.querySelector(`#keys [data-k="${k}"]`); if (b) tap(b); press(k); });
drawHist(); show();
