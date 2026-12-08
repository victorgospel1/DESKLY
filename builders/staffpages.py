from base import *

# ================= STAFF (owner) =================
app_page("app/staff.html", "Staff", "staff", """
<div class="tl-ph flex flex-wrap items-end justify-between gap-4"><div><h2>Staff</h2><p class="text-muted">Let a shop assistant record sales on their own phone, without your password and without seeing your profit.</p></div></div>
<div class="sf-grid mt-5">
  <form class="bz-card p-5" id="inv" autocomplete="off">
    <h3 class="sf-h">Add a staff member</h3>
    <div class="grid sm:grid-cols-2 gap-3 mt-4">
      <div><label class="bz-label" for="sn">Their name</label><input id="sn" class="bz-input" required maxlength="80" placeholder="e.g. Ada"></div>
      <div><label class="bz-label" for="se">Email they log in with</label><input id="se" type="email" class="bz-input" required placeholder="ada@gmail.com"></div>
    </div>
    <div class="sf-perm mt-4"><label><input type="checkbox" id="pe"> <span><b>Can record expenses</b><small>e.g. transport, nylon bags</small></span></label>
      <label><input type="checkbox" id="pc"> <span><b>Can sell on credit</b><small>record a customer who pays later</small></span></label></div>
    <div class="flex flex-wrap items-center gap-3 mt-5"><button class="bz-btn bz-btn-primary" data-busy="Adding…"><i class="fa-solid fa-user-plus"></i>Add staff</button><small class="text-muted" id="lim"></small></div>
  </form>
  <div class="bz-card p-5 sf-what"><h3 class="sf-h">What staff can and can't do</h3>
    <ul class="mt-3"><li class="y">Record sales from your product list, at your prices</li><li class="y">See only the sales they recorded today</li><li class="y">Add the customer and how they paid</li>
      <li class="n">See your ledger, totals or profit</li><li class="n">Delete or change anything</li><li class="n">See your settings, files, docs or billing</li></ul>
    <p class="text-[13px] text-muted mt-3">Everything they record shows in your ledger marked with their name, and in your Activity history.</p></div>
</div>
<h3 class="sf-h mt-8 mb-3">Your staff</h3>
<div id="list"></div>
<details class="bz-card p-5 mt-4 sf-how"><summary><b>How does my staff member start?</b></summary>
  <ol><li>Add them here with the email they use.</li><li>They open Tallyo on their phone and log in, or sign up with that same email.</li><li>They see your invitation and tap Accept.</li><li>They tap <b>Shop counter</b> and start recording sales.</li></ol></details>
""", r"""
const $ = (id) => document.getElementById(id);
let rows = [];
const pro = me.plan === "pro";
function draw() {
  $("lim").textContent = pro ? `${rows.length} of 10 staff on Pro` : rows.length ? "The Free plan has 1 staff member. Pro allows up to 10." : "The Free plan includes 1 staff member.";
  $("list").innerHTML = rows.length ? `<div class="sf-list">${rows.map((r) => `<div class="bz-card sf-card" data-id="${r._id}">
    <div class="flex items-center gap-3"><span class="sf-av">${esc(r.name[0].toUpperCase())}</span><div class="min-w-0 flex-1"><b class="block truncate">${esc(r.name)}</b><small class="text-muted truncate block">${esc(r.email)}</small></div>
      <span class="sf-st ${r.status}">${r.status === "active" ? "Active" : "Invited"}</span></div>
    <div class="sf-today"><span>Sales today</span><b class="bz-num">${money(r.todaySales || 0)}</b><small>${r.todayCount || 0} sale${r.todayCount === 1 ? "" : "s"}</small></div>
    <div class="sf-perm sm"><label><input type="checkbox" data-pe ${r.canExpense ? "checked" : ""}> <span><b>Expenses</b></span></label><label><input type="checkbox" data-pc ${r.canCredit ? "checked" : ""}> <span><b>Credit sales</b></span></label></div>
    <div class="flex gap-2 mt-3"><a class="bz-btn bz-btn-ghost bz-btn-sm" href="ledger.html"><i class="fa-solid fa-book"></i>See in ledger</a><button class="bz-btn bz-btn-ghost bz-btn-sm ml-auto" data-rm><i class="fa-solid fa-user-minus"></i>Remove</button></div>
    ${r.status === "invited" ? `<p class="text-[12.5px] text-muted mt-3">Waiting for ${esc(r.name)} to log in with ${esc(r.email)} and accept.</p>` : ""}</div>`).join("")}</div>`
    : `<div class="bz-card"><div class="text-center py-12 px-6"><div class="w-12 h-12 mx-auto rounded-full grid place-items-center"><i class="fa-solid fa-user-group"></i></div><h3 class="mt-4 font-semibold text-lg">No staff yet</h3><p class="text-muted mt-1 max-w-sm mx-auto text-[15px]">Add a shop assistant above. They'll record sales straight into your ledger.</p></div></div>`;
}
$("inv").onsubmit = (e) => { e.preventDefault(); busy(e.target.querySelector("[data-busy]"), async () => {
  await api.m("staff:invite", { name: $("sn").value, email: $("se").value, canExpense: $("pe").checked, canCredit: $("pc").checked });
  toast(`Added ${$("sn").value}. Ask them to log in with ${$("se").value}.`); e.target.reset(); await load(); }).catch(() => {}); };
$("list").addEventListener("change", async (e) => { const card = e.target.closest("[data-id]"); if (!card) return;
  await api.m("staff:update", { id: card.dataset.id, canExpense: card.querySelector("[data-pe]").checked, canCredit: card.querySelector("[data-pc]").checked }); toast("Saved"); });
$("list").onclick = async (e) => { const b = e.target.closest("[data-rm]"); if (!b) return; const r = rows.find((x) => x._id === b.closest("[data-id]").dataset.id);
  if (!(await BZ.confirm(`Remove ${r.name}? They won't be able to record sales any more. Sales they already recorded stay in your ledger.`, { ok: "Remove" }))) return;
  await api.m("staff:remove", { id: r._id }); toast(`${r.name} removed`); load(); };
async function load() { rows = await api.q("staff:list"); draw(); }
load();
""")

# ================= SHOP COUNTER (staff) =================
app_page("app/counter.html", "Shop counter", "counter", """
<div id="pick"></div>
<div id="pos" hidden>
  <div class="pc-head"><div class="flex items-center gap-3 min-w-0"><span class="pc-logo" id="logo"></span><div class="min-w-0"><h2 id="biz">Shop</h2><p id="who" class="text-muted text-[14px]"></p></div></div>
    <div class="bz-seg" id="mode"><button type="button" data-t="sale" class="on">Sale</button><button type="button" data-t="expense" id="expBtn" hidden>Expense</button></div></div>
  <div class="pc-grid">
    <section class="pc-prods bz-card"><label class="pc-search"><i class="fa-solid fa-magnifying-glass"></i><input id="q" placeholder="Find a product"></label>
      <div class="pc-tiles" id="tiles"></div>
      <button type="button" class="bk-add mt-3" id="other"><i class="fa-solid fa-plus"></i>Something not on the list</button></section>
    <section class="pc-cart bz-card">
      <h3 class="sf-h">This sale</h3>
      <div id="cart" class="mt-3"></div>
      <div class="bk-total mt-3"><span id="cnt">Total</span><b class="bz-num" id="tot">₦0</b></div>
      <div class="grid grid-cols-2 gap-3 mt-4">
        <div><label class="bz-label" for="party">Customer (optional)</label><input id="party" class="bz-input" list="custs" placeholder="Name"><datalist id="custs"></datalist></div>
        <div><label class="bz-label" for="method">Paid by</label><select id="method" class="bz-input"><option>Cash</option><option>Transfer</option><option>POS</option><option>USSD</option></select></div>
      </div>
      <label class="flex items-center gap-2.5 text-sm font-semibold mt-3" id="creditRow" hidden><input type="checkbox" id="credit" class="w-4 h-4"> Customer will pay the rest later</label>
      <div id="paidWrap" hidden class="mt-2"><label class="bz-label" for="paid">Amount paid now (₦)</label><input id="paid" type="number" min="0" step="any" class="bz-input" value="0"></div>
      <button type="button" class="bz-btn bz-btn-primary w-full mt-4 pc-save" id="save"><i class="fa-solid fa-check"></i>Save sale</button>
    </section>
  </div>
  <section class="bz-card p-5 mt-4"><div class="flex items-center justify-between"><h3 class="sf-h">My sales today</h3><small class="text-muted" id="myCount"></small></div><div id="mine" class="mt-2"></div></section>
</div>
""", r"""
const $ = (id) => document.getElementById(id);
let staffId = param("s"), C = null, cart = [], type = "sale", q = "";
async function showPick() {
  const work = await api.q("staff:myWork");
  if (staffId && work.some((w) => w.staffId === staffId && w.status === "active")) return openPos();
  $("pick").innerHTML = `<div class="tl-ph"><div><h2>Shop counter</h2><p class="text-muted">Record sales for shops that added you as staff.</p></div></div><div class="sf-list mt-5">${work.length ? work.map((w) => `<div class="bz-card sf-card">
    <div class="flex items-center gap-3"><span class="sf-av">${esc(w.business[0] || "S")}</span><div class="min-w-0 flex-1"><b class="block truncate">${esc(w.business)}</b><small class="text-muted">${w.status === "active" ? "You're staff here" : esc(w.ownerName) + " invited you to record sales"}</small></div></div>
    <div class="flex gap-2 mt-4">${w.status === "active" ? `<a class="bz-btn bz-btn-primary" href="counter.html?s=${w.staffId}"><i class="fa-solid fa-cash-register"></i>Open counter</a>` : `<button class="bz-btn bz-btn-primary" data-acc="${w.staffId}"><i class="fa-solid fa-check"></i>Accept</button><button class="bz-btn bz-btn-ghost" data-dec="${w.staffId}">Decline</button>`}</div></div>`).join("")
    : `<div class="bz-card"><div class="text-center py-12 px-6"><div class="w-12 h-12 mx-auto rounded-full grid place-items-center"><i class="fa-solid fa-cash-register"></i></div><h3 class="mt-4 font-semibold text-lg">No shops yet</h3><p class="text-muted mt-1 max-w-sm mx-auto text-[15px]">When a business owner adds you as staff with ${esc(me.email)}, it shows up here.</p></div></div>`}</div>`;
  $("pick").onclick = async (e) => { const a = e.target.closest("[data-acc]"), d = e.target.closest("[data-dec]");
    if (a) { await api.m("staff:accept", { staffId: a.dataset.acc }); toast("You're in. Open the counter to start."); staffId = a.dataset.acc; history.replaceState(null, "", "counter.html?s=" + staffId); openPos(); }
    if (d) { if (!(await BZ.confirm("Decline this invitation?", { ok: "Decline" }))) return; await api.m("staff:decline", { staffId: d.dataset.dec }); showPick(); } };
}
async function openPos() {
  C = await api.q("staff:counter", { staffId }); $("pick").hidden = true; $("pos").hidden = false;
  $("biz").textContent = C.business; $("who").textContent = `You're signed in as ${C.staffName} (staff)`;
  $("logo").innerHTML = C.logoUrl ? `<img src="${esc(C.logoUrl)}" alt="">` : esc(C.business[0] || "S");
  $("expBtn").hidden = !C.canExpense; $("creditRow").hidden = !C.canCredit;
  $("custs").innerHTML = C.customers.map((c) => `<option value="${esc(c.name)}">`).join("");
  drawTiles(); drawCart(); drawMine();
}
function drawTiles() { const L = C.products.filter((p) => !q || p.name.toLowerCase().includes(q));
  $("tiles").innerHTML = L.length ? L.map((p) => { const inCart = cart.find((c) => c.productId === p._id);
    return `<button type="button" class="pc-tile ${inCart ? "on" : ""}" data-p="${p._id}"><b>${esc(p.name)}</b><span class="bz-num">${money(p.price)}${p.unit ? " / " + esc(p.unit) : ""}</span>${inCart ? `<em>${inCart.qty}</em>` : ""}</button>`; }).join("")
    : `<p class="text-muted text-sm py-6 text-center">${C.products.length ? "No product matches." : "The owner hasn't added products yet. Use “Something not on the list”."}</p>`; }
function total() { return cart.reduce((t, c) => t + c.qty * c.unitPrice, 0); }
function drawCart() {
  $("cart").innerHTML = cart.length ? cart.map((c, i) => `<div class="pc-line"><div class="min-w-0 flex-1">${c.productId ? `<b class="block truncate">${esc(c.item)}</b><small class="text-muted bz-num">${money(c.unitPrice)} each</small>`
      : `<input class="bz-input" data-name="${i}" value="${esc(c.item)}" placeholder="What is it?"><input class="bz-input mt-1.5" type="number" min="0" step="any" data-price="${i}" value="${c.unitPrice || ""}" placeholder="Price each (₦)">`}</div>
    <div class="pc-qty"><button type="button" data-dec="${i}" aria-label="Less">−</button><input type="number" min="0" step="any" inputmode="decimal" data-qty="${i}" value="${c.qty}" aria-label="How many"><button type="button" data-inc="${i}" aria-label="More">+</button></div>
    <b class="bz-num pc-lt">${money(c.qty * c.unitPrice)}</b></div>`).join("") : `<p class="text-muted text-sm py-4 text-center">Tap a product to add it.</p>`;
  const n = cart.reduce((t, c) => t + (Number(c.qty) || 0), 0);
  $("cnt").textContent = cart.length ? `Total · ${n.toLocaleString()} item${n === 1 ? "" : "s"}` : "Total"; $("tot").textContent = money(total());
  $("save").innerHTML = `<i class="fa-solid fa-check"></i>Save ${type === "sale" ? "sale" : "expense"}${cart.length ? " · " + money(total()) : ""}`;
}
function drawMine() { $("myCount").textContent = C.mine.length ? `${C.mine.length} today` : "";
  $("mine").innerHTML = C.mine.length ? C.mine.map((e) => `<div class="tb-row !px-1"><span class="tb-ic" style="--c:${e.type === "sale" ? "#1A7F45" : "#D92D20"}"><i class="fa-solid ${e.type === "sale" ? "fa-arrow-down" : "fa-arrow-up"}"></i></span>
    <div class="min-w-0 flex-1"><b class="block truncate">${esc(e.item)}${e.qty ? " × " + e.qty : ""}</b><small class="text-muted">${new Date(e.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}${e.party ? " · " + esc(e.party) : ""}${e.method ? " · " + esc(e.method) : ""}${e.paid < e.amount ? " · owes " + money(e.amount - e.paid) : ""}</small></div><b class="bz-num">${money(e.amount)}</b></div>`).join("") : `<p class="text-muted text-sm py-3">Nothing yet today.</p>`; }
$("tiles").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; const p = C.products.find((x) => x._id === b.dataset.p); const c = cart.find((x) => x.productId === p._id);
  if (c) c.qty = (Number(c.qty) || 0) + 1; else cart.push({ productId: p._id, item: p.name, qty: 1, unitPrice: p.price }); drawTiles(); drawCart(); };
$("other").onclick = () => { cart.push({ item: "", qty: 1, unitPrice: 0 }); drawCart(); $("cart").querySelector(`[data-name="${cart.length - 1}"]`)?.focus(); };
$("cart").addEventListener("input", (e) => { const t = e.target; if (t.dataset.qty) cart[t.dataset.qty].qty = Number(t.value) || 0; if (t.dataset.name) cart[t.dataset.name].item = t.value; if (t.dataset.price) cart[t.dataset.price].unitPrice = Number(t.value) || 0;
  $("tot").textContent = money(total()); t.closest(".pc-line").querySelector(".pc-lt").textContent = money((Number(cart[t.dataset.qty ?? t.dataset.price ?? t.dataset.name].qty) || 0) * (cart[t.dataset.qty ?? t.dataset.price ?? t.dataset.name].unitPrice || 0)); });
$("cart").onclick = (e) => { const i = e.target.closest("[data-inc]")?.dataset.inc ?? e.target.closest("[data-dec]")?.dataset.dec; if (i === undefined) return;
  const c = cart[i]; c.qty = Math.max(0, (Number(c.qty) || 0) + (e.target.closest("[data-inc]") ? 1 : -1)); if (!c.qty) cart.splice(i, 1); drawTiles(); drawCart(); };
$("q").oninput = () => { q = $("q").value.trim().toLowerCase(); drawTiles(); };
$("mode").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; type = b.dataset.t; $("mode").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); drawCart(); };
$("credit").onchange = () => { $("paidWrap").hidden = !$("credit").checked; };
$("save").onclick = (e) => busy(e.currentTarget, async () => {
  const lines = cart.filter((c) => c.qty > 0).map((c) => ({ productId: c.productId, item: (c.item || "").trim(), qty: Number(c.qty), unitPrice: Number(c.unitPrice) }));
  if (!lines.length) throw new Error("Tap a product to add it first.");
  if (lines.some((l) => !l.item)) throw new Error("Type what the item is.");
  if (lines.some((l) => !(l.unitPrice > 0))) throw new Error("Add a price for every item.");
  if ($("credit").checked && !$("party").value.trim()) { $("party").focus(); throw new Error("Add the customer's name for a credit sale."); }
  const r = await api.m("staff:recordSale", { staffId, type, lines, method: $("method").value, party: $("party").value || undefined, onCredit: $("credit").checked, paid: Number($("paid").value) || 0 });
  toast(`${type === "sale" ? "Sale" : "Expense"} saved · ${money(r.total)}`); cart = []; $("party").value = ""; $("credit").checked = false; $("paidWrap").hidden = true; $("paid").value = 0;
  C = await api.q("staff:counter", { staffId }); drawTiles(); drawCart(); drawMine();
}).catch(() => {});
showPick();
""")
