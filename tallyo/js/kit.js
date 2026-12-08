/* Tallyo shared UI: ledger entry form, order form, constants. Requires core.js. */
window.Slat = (function () {
  const { api, esc, toast, modal, busy, money, dateInput, fromDateInput } = BZ;
  const EXPENSE_CATS = ["Stock / inventory", "Rent", "Salaries", "Transport", "Fuel & generator", "Electricity", "Data & airtime", "Marketing", "Repairs", "Food", "Bank charges", "Tax & levies", "Other"];
  const SALE_CATS = ["Goods", "Services", "Orders", "Wholesale", "Other"];
  const METHODS = ["Cash", "Transfer", "POS", "Card", "USSD"];

  let customersCache = null, productsCache = null;
  async function lists() {
    if (!customersCache) [customersCache, productsCache] = await Promise.all([api.q("customers:list"), api.q("products:list")]);
    return { customers: customersCache, products: productsCache };
  }

  // Add or edit a ledger entry. opts: { type, entry, receipt, prefill, onSaved }
  async function entryForm(opts = {}) {
    const { customers, products } = await lists();
    const e = opts.entry || {};
    let type = e.type || opts.type || "sale";
    const pre = opts.prefill || {};
    const onCredit = e._id ? e.paid < e.amount : false;
    const m = modal(`<form class="p-6 space-y-4" autocomplete="off">
      <div class="flex items-center justify-between gap-3 pr-10"><h3 class="text-xl font-extrabold">${e._id ? "Edit entry" : "New entry"}</h3>
        <div class="bz-seg" role="tablist"><button type="button" data-t="sale">Sale</button><button type="button" data-t="expense">Expense</button></div></div>
      ${opts.receipt ? `<div class="flex items-center gap-3 p-2.5 rounded-xl bg-paper"><img src="${esc(opts.receipt.url)}" class="w-12 h-12 rounded-lg object-cover" alt=""><span class="text-sm font-semibold">Linked to this receipt</span></div>` : ""}
      <div class="grid grid-cols-[1fr_8.5rem] gap-3">
        <div><label class="bz-label" for="en-item" data-l="item"></label><input id="en-item" list="en-prods" class="bz-input" value="${esc(e.item || pre.item || "")}" required><datalist id="en-prods">${products.map((p) => `<option value="${esc(p.name)}">`).join("")}</datalist></div>
        <div><label class="bz-label" for="en-amt">Amount (₦)</label><input id="en-amt" type="number" min="0" step="any" inputmode="decimal" class="bz-input bz-num" value="${e.amount ?? pre.amount ?? ""}" required></div>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div><label class="bz-label" for="en-qty">Qty</label><input id="en-qty" type="number" min="0" step="any" class="bz-input" value="${e.qty ?? pre.qty ?? ""}" placeholder="1"></div>
        <div><label class="bz-label" for="en-method">Paid by</label><select id="en-method" class="bz-input"><option value="">—</option>${METHODS.map((x) => `<option ${x === (e.method || pre.method) ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        <div><label class="bz-label" for="en-date">Date</label><input id="en-date" type="date" class="bz-input" value="${dateInput(e.date || pre.date || Date.now())}" required></div>
      </div>
      <div><label class="bz-label" for="en-cat">Category</label><select id="en-cat" class="bz-input"></select></div>
      <div><label class="bz-label" for="en-party" data-l="party"></label><input id="en-party" list="en-custs" class="bz-input" value="${esc(e.party || pre.party || "")}"><datalist id="en-custs">${customers.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist></div>
      <label class="flex items-center gap-2.5 text-sm font-semibold"><input type="checkbox" id="en-credit" class="w-4 h-4 accent-[#3D2EFF]" ${onCredit ? "checked" : ""}><span data-l="credit"></span></label>
      <div id="en-paidwrap" class="${onCredit ? "" : "hidden"}"><label class="bz-label" for="en-paid">Amount paid so far (₦)</label><input id="en-paid" type="number" min="0" step="any" class="bz-input" value="${onCredit ? e.paid : 0}"></div>
      <div><label class="bz-label" for="en-note">Note</label><input id="en-note" class="bz-input" value="${esc(e.note || pre.note || "")}" placeholder="Optional"></div>
      <div class="flex justify-between gap-2 pt-1">${e._id ? `<button type="button" class="bz-btn bz-btn-danger" id="en-del"><i class="fa-solid fa-trash"></i></button>` : "<span></span>"}
        <div class="flex gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save</button></div></div>
    </form>`);
    const $ = (id) => m.el.querySelector("#" + id);
    function setType(t) {
      type = t;
      m.el.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("on", b.dataset.t === t));
      m.el.querySelector('[data-l="item"]').textContent = t === "sale" ? "What did you sell?" : "What did you spend on?";
      m.el.querySelector('[data-l="party"]').textContent = t === "sale" ? "Customer (optional)" : "Paid to (optional)";
      m.el.querySelector('[data-l="credit"]').textContent = t === "sale" ? "Customer hasn't paid in full (credit sale)" : "I haven't paid in full yet";
      const cats = t === "sale" ? SALE_CATS : EXPENSE_CATS, cur = e.category || pre.category || "";
      $("en-cat").innerHTML = `<option value="">—</option>` + cats.map((c) => `<option ${c === cur ? "selected" : ""}>${c}</option>`).join("") + (cur && !cats.includes(cur) ? `<option selected>${esc(cur)}</option>` : "");
    }
    setType(type);
    m.el.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => setType(b.dataset.t)));
    $("en-credit").onchange = () => $("en-paidwrap").classList.toggle("hidden", !$("en-credit").checked);
    $("en-item").addEventListener("change", () => { const p = products.find((p) => p.name.toLowerCase() === $("en-item").value.trim().toLowerCase()); if (p && type === "sale" && !$("en-amt").value) $("en-amt").value = p.price * (Number($("en-qty").value) || 1); });
    $("en-qty").addEventListener("input", () => { const p = products.find((p) => p.name.toLowerCase() === $("en-item").value.trim().toLowerCase()); if (p && type === "sale") $("en-amt").value = p.price * (Number($("en-qty").value) || 1); });
    if ($("en-del")) $("en-del").onclick = async () => { if (!(await BZ.confirm("Delete this entry?"))) return; await api.m("ledger:remove", { id: e._id }); m.close(); toast("Entry deleted"); opts.onSaved && opts.onSaved(); };
    m.el.querySelector("form").onsubmit = (ev) => { ev.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => {
      const party = $("en-party").value.trim(); const c = customers.find((x) => x.name.toLowerCase() === party.toLowerCase());
      const id = await api.m("ledger:save", {
        id: e._id, type, item: $("en-item").value, amount: Number($("en-amt").value), qty: Number($("en-qty").value) || undefined,
        method: $("en-method").value || undefined, date: fromDateInput($("en-date").value), category: $("en-cat").value || undefined,
        party: party || undefined, partyId: type === "sale" && c ? c._id : undefined, note: $("en-note").value || undefined,
        onCredit: $("en-credit").checked, paid: Number($("en-paid").value) || 0, receiptId: opts.receipt?._id || e.receiptId,
      });
      m.close(); toast(type === "sale" ? "Sale saved" : "Expense saved"); opts.onSaved && opts.onSaved(id);
    }).catch(() => {}); };
    setTimeout(() => $("en-item").focus(), 40);
  }

  function payForm(e, onSaved) {
    const bal = e.amount - e.paid;
    const m = modal(`<form class="p-6 space-y-4"><h3 class="text-xl font-extrabold">Record payment</h3>
      <p class="text-sm text-muted">${esc(e.party || "")} · ${esc(e.item)} · balance <b class="bz-num text-ink">${money(bal)}</b></p>
      <div><label class="bz-label" for="pa">Amount received (₦)</label><input id="pa" type="number" min="1" step="any" class="bz-input" value="${bal}" required></div>
      <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save payment</button></div></form>`);
    m.el.querySelector("form").onsubmit = (ev) => { ev.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => {
      await api.m("ledger:recordPayment", { id: e._id, amount: Number(m.el.querySelector("#pa").value) }); m.close(); toast("Payment recorded"); onSaved && onSaved(); }); };
  }

  async function orderForm(o = {}, onSaved) {
    const { customers, products } = await lists();
    const m = modal(`<form class="p-6 space-y-4" autocomplete="off"><h3 class="text-xl font-extrabold">${o._id ? "Edit order" : "New order"}</h3>
      <div class="grid sm:grid-cols-2 gap-3"><div><label class="bz-label" for="or-c">Customer</label><input id="or-c" list="or-cl" class="bz-input" value="${esc(o.customerName || "")}" required><datalist id="or-cl">${customers.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist></div>
      <div><label class="bz-label" for="or-p">Phone</label><input id="or-p" type="tel" class="bz-input" value="${esc(o.phone || "")}" placeholder="For WhatsApp"></div></div>
      <div><div class="flex justify-between items-center"><span class="bz-label !mb-0">Items</span><span class="text-xs text-muted">Qty × price</span></div><datalist id="or-pl">${products.map((p) => `<option value="${esc(p.name)}">`).join("")}</datalist><div id="or-items" class="space-y-2 mt-2"></div>
        <button type="button" id="or-add" class="text-sm font-bold text-blue mt-2"><i class="fa-solid fa-plus mr-1"></i>Add item</button></div>
      <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="or-d">Deposit paid (₦)</label><input id="or-d" type="number" min="0" step="any" class="bz-input" value="${o.deposit ?? 0}"></div>
      <div><label class="bz-label" for="or-due">Due date</label><input id="or-due" type="date" class="bz-input" value="${o.dueDate ? dateInput(o.dueDate) : ""}"></div></div>
      <div><label class="bz-label" for="or-n">Note</label><input id="or-n" class="bz-input" value="${esc(o.note || "")}" placeholder="Sizes, colours, delivery address…"></div>
      <div class="flex items-center justify-between rounded-xl bg-paper px-4 py-3 text-sm"><span class="font-semibold">Total <b class="bz-num text-ink" id="or-t">₦0</b></span><span class="text-muted">Balance <b class="bz-num text-ink" id="or-b">₦0</b></span></div>
      <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save order</button></div></form>`);
    const $ = (id) => m.el.querySelector("#" + id);
    const row = (it = { name: "", qty: 1, price: "" }) => { const d = document.createElement("div"); d.className = "grid grid-cols-[1fr_4rem_6.5rem_2rem] gap-2";
      d.innerHTML = `<input class="bz-input" list="or-pl" data-k="name" value="${esc(it.name)}" placeholder="Item" aria-label="Item"><input class="bz-input" type="number" min="0" step="any" data-k="qty" value="${it.qty}" aria-label="Quantity"><input class="bz-input" type="number" min="0" step="any" data-k="price" value="${it.price}" placeholder="Price" aria-label="Price"><button type="button" class="text-muted hover:text-danger" aria-label="Remove item"><i class="fa-solid fa-xmark"></i></button>`;
      d.querySelector("button").onclick = () => { d.remove(); calc(); };
      d.querySelector('[data-k="name"]').addEventListener("change", (ev) => { const p = products.find((p) => p.name.toLowerCase() === ev.target.value.trim().toLowerCase()); if (p) { d.querySelector('[data-k="price"]').value = p.price; calc(); } });
      return d; };
    const items = () => [...$("or-items").children].map((d) => ({ name: d.querySelector('[data-k="name"]').value.trim(), qty: Number(d.querySelector('[data-k="qty"]').value) || 0, price: Number(d.querySelector('[data-k="price"]').value) || 0 })).filter((i) => i.name);
    function calc() { const t = items().reduce((s, i) => s + i.qty * i.price, 0); $("or-t").textContent = money(t); $("or-b").textContent = money(Math.max(0, t - (Number($("or-d").value) || 0))); }
    (o.items && o.items.length ? o.items : [{ name: "", qty: 1, price: "" }]).forEach((i) => $("or-items").appendChild(row(i)));
    $("or-add").onclick = () => $("or-items").appendChild(row());
    m.el.querySelector("form").addEventListener("input", calc); calc();
    $("or-c").addEventListener("change", () => { const c = customers.find((x) => x.name.toLowerCase() === $("or-c").value.trim().toLowerCase()); if (c && c.phone && !$("or-p").value) $("or-p").value = c.phone; });
    m.el.querySelector("form").onsubmit = (ev) => { ev.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => {
      const c = customers.find((x) => x.name.toLowerCase() === $("or-c").value.trim().toLowerCase());
      await api.m("orders:save", { id: o._id, customerName: $("or-c").value, customerId: c?._id, phone: $("or-p").value || undefined, items: items(), deposit: Number($("or-d").value) || 0, dueDate: fromDateInput($("or-due").value), note: $("or-n").value || undefined });
      m.close(); toast("Order saved"); onSaved && onSaved(); }).catch(() => {}); };
  }

  const wa = (phone, text) => { let p = (phone || "").replace(/[^\d]/g, ""); if (p.startsWith("0")) p = "234" + p.slice(1); return `https://wa.me/${p}?text=${encodeURIComponent(text)}`; };
  const openChat = (q) => { const base = location.pathname.includes("/app/") ? "" : (location.pathname.includes("/admin/") ? "../app/" : "app/"); location.href = base + "ai.html" + (q ? "?q=" + encodeURIComponent(q) : ""); };

  return { EXPENSE_CATS, SALE_CATS, METHODS, entryForm, payForm, orderForm, wa, openChat, resetCache: () => (customersCache = productsCache = null) };
})();

/* ---------- Built-in analysis (no AI): insights + answers from the user's own records ---------- */
(function () {
  const { money, moneyShort } = BZ;
  const pct = (a, b) => (b ? ((a - b) / Math.abs(b)) * 100 : null);
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // Turns a ledger summary into plain-language insights
  function insights(S, label = "this month") {
    const out = [], T = S.totals, P = S.previous;
    const ps = pct(T.sales, P.sales);
    if (T.sales && ps !== null) out.push({ icon: ps >= 0 ? "fa-arrow-trend-up" : "fa-arrow-trend-down", tone: ps >= 0 ? "good" : "warn", text: `Sales are ${ps >= 0 ? "up" : "down"} <b>${Math.abs(ps).toFixed(0)}%</b> ${label} compared with the previous period (${moneyShort(T.sales)} vs ${moneyShort(P.sales)}).` });
    else if (T.sales) out.push({ icon: "fa-arrow-trend-up", tone: "good", text: `You've made <b>${money(T.sales)}</b> in sales ${label} across ${T.salesCount} sale${T.salesCount === 1 ? "" : "s"}.` });
    if (T.sales) out.push({ icon: "fa-sack-dollar", tone: T.profit >= 0 ? "good" : "warn", text: T.profit >= 0 ? `You keep <b>₦${Math.round(T.margin)} of every ₦100</b> you sell, after expenses.` : `You've spent <b>${money(-T.profit)}</b> more than you sold ${label}.` });
    const top = S.topItems[0];
    if (top && T.sales) out.push({ icon: "fa-crown", tone: "neutral", text: `<b>${top.name}</b> is your best seller: ${money(top.amount)}, ${Math.round((top.amount / T.sales) * 100)}% of sales.` });
    const cat = S.expenseCats[0];
    if (cat && T.expenses) out.push({ icon: "fa-wallet", tone: (cat.amount / T.expenses) > .5 ? "warn" : "neutral", text: `<b>${cat.name}</b> takes the biggest share of spending: ${money(cat.amount)} (${Math.round((cat.amount / T.expenses) * 100)}%).` });
    const wd = S.weekdays, best = wd.indexOf(Math.max(...wd));
    if (Math.max(...wd) > 0 && T.salesCount >= 3) out.push({ icon: "fa-calendar-day", tone: "neutral", text: `<b>${DAYS[best]}</b> is your busiest day for sales.` });
    if (S.owedTotal) { const o = S.owedToYou[0]; out.push({ icon: "fa-hand-holding-dollar", tone: "warn", text: `Customers owe you <b>${money(S.owedTotal)}</b>. Start with <b>${o.name}</b> (${money(o.amount)}).` }); }
    const late = (S.orders.dueSoon || []).filter((x) => x.dueDate < Date.now());
    if (late.length) out.push({ icon: "fa-clock", tone: "warn", text: `<b>${late.length} order${late.length === 1 ? " is" : "s are"} overdue</b>, starting with ${late[0].customerName}.` });
    else if ((S.orders.dueSoon || []).length) out.push({ icon: "fa-bag-shopping", tone: "neutral", text: `${S.orders.dueSoon.length} order${S.orders.dueSoon.length === 1 ? " is" : "s are"} due in the next 3 days.` });
    if (S.youOweTotal) out.push({ icon: "fa-file-invoice-dollar", tone: "neutral", text: `You still owe suppliers <b>${money(S.youOweTotal)}</b>.` });
    if (!out.length) out.push({ icon: "fa-lightbulb", tone: "neutral", text: "Record a few sales and expenses and Tallyo will start pointing out what's working." });
    return out;
  }

  // Answers common questions from the records. Returns null when the question needs the AI.
  async function answer(q) {
    q = q.toLowerCase();
    const now = Date.now(), n = new Date(), D = 864e5;
    const startDay = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    const startWeek = startDay - ((n.getDay() + 6) % 7) * D, startMonth = new Date(n.getFullYear(), n.getMonth(), 1).getTime();
    const lastMonth = /last month/.test(q), week = /week/.test(q), today = /today/.test(q), year = /year/.test(q);
    const from = today ? startDay : week ? startWeek : year ? new Date(n.getFullYear(), 0, 1).getTime() : lastMonth ? new Date(n.getFullYear(), n.getMonth() - 1, 1).getTime() : startMonth;
    const to = lastMonth ? startMonth - 1 : now;
    const label = today ? "today" : week ? "this week" : year ? "this year" : lastMonth ? "last month" : "this month";
    const S = await BZ.api.q("ledger:summary", { from, to }), T = S.totals;
    const has = (re) => re.test(q);
    if (has(/insight|summary|how (am i|is my business|are things)|overview|tell me (about|everything)/)) return `Here's ${label}:\n` + insights(S, label).slice(0, 5).map((i) => "• " + i.text.replace(/<\/?b>/g, "")).join("\n");
    if (has(/(i owe|we owe|supplier|creditor)/)) return S.youOweTotal ? `You owe ${money(S.youOweTotal)} in total:\n` + S.youOwe.slice(0, 5).map((x) => `• ${x.name}: ${money(x.amount)}`).join("\n") : "You don't owe anyone right now.";
    if (has(/owe|debt|credit|chase|unpaid|collect/)) return S.owedTotal ? `Customers owe you ${money(S.owedTotal)}:\n` + S.owedToYou.slice(0, 6).map((x) => `• ${x.name}: ${money(x.amount)}`).join("\n") + `\nStart with ${S.owedToYou[0].name}.` : "Nobody owes you right now.";
    if (has(/best|top|popular|sell(s|ing)? (most|best)|restock/)) return S.topItems.length ? `Best sellers ${label}:\n` + S.topItems.slice(0, 5).map((x, i) => `${i + 1}. ${x.name}: ${money(x.amount)} (${x.qty} sold)`).join("\n") + (has(/restock/) ? `\nThese are the items to keep in stock first.` : "") : `No sales recorded ${label} yet.`;
    if (has(/spend|spent|expense|money go|cost|where.*money/)) return T.expenses ? `You spent ${money(T.expenses)} ${label}.\n` + S.expenseCats.slice(0, 5).map((x) => `• ${x.name}: ${money(x.amount)} (${Math.round((x.amount / T.expenses) * 100)}%)`).join("\n") : `No expenses recorded ${label}.`;
    if (has(/profit|make|made|earn|gain|margin/)) return `Profit ${label}: ${money(T.profit)} (sales ${money(T.sales)} minus expenses ${money(T.expenses)}).` + (S.previous.profit || S.previous.sales ? ` Previous period: ${money(S.previous.profit)}.` : "");
    if (has(/sale|sold|revenue|income|money in/)) return `Sales ${label}: ${money(T.sales)} from ${T.salesCount} sale${T.salesCount === 1 ? "" : "s"}. You've received ${money(T.received)} of it.` + (S.previous.sales ? ` Previous period: ${money(S.previous.sales)}.` : "");
    if (has(/order|due|deliver/)) { const o = S.orders; return `You have ${o.pending} pending and ${o.ready} ready order${o.ready === 1 ? "" : "s"}, with ${money(o.openValue)} still to collect.` + (o.dueSoon.length ? `\nDue soon:\n` + o.dueSoon.slice(0, 5).map((x) => `• ${x.customerName}: ${new Date(x.dueDate).toDateString()}`).join("\n") : ""); }
    if (has(/busiest|best day|which day/)) { const wd = S.weekdays, b = wd.indexOf(Math.max(...wd)); return Math.max(...wd) ? `${DAYS[b]} is your busiest day ${label} (${money(wd[b])} in sales).` : `Not enough sales ${label} to tell yet.`; }
    if (has(/compare|vs|versus|better|worse/)) { const p = pct(T.sales, S.previous.sales); return p === null ? `Sales ${label}: ${money(T.sales)}. There's no earlier period to compare with yet.` : `Sales ${label} are ${money(T.sales)}, ${p >= 0 ? "up" : "down"} ${Math.abs(p).toFixed(0)}% on the previous period (${money(S.previous.sales)}). Profit: ${money(T.profit)} vs ${money(S.previous.profit)}.`; }
    return null;
  }
  Slat.insights = insights;
  Slat.answer = answer;
})();

/* ---------- Dashboard picture (customisable) ---------- */
(function () {
  const { api, esc, toast, modal, busy } = BZ;
  const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=500&h=500&q=75`;
  const PRESETS = [
    ["market_phone", "Market stall", U("1687422809654-579d81c29d32")],
    ["laptop_woman", "Working", U("1604933762021-54a5858c9832")],
    ["smiling_woman", "Smile", U("1769636930016-5d9f0ca653aa")],
    ["tailor", "Tailor", U("1687422809069-0fa3546b8471")],
    ["trader_thumbs", "Trader", U("1687422808565-929533931584")],
    ["team_laptop", "Team", U("1655720357872-ce227e4164ba")],
  ];
  // Default picture: the Tallyo tally mark (four bars + strike) on the user's colour
  const pattern = (color) => { const c = color || "#0E0E10";
    return `<span class="w-full h-full grid place-items-center" style="background:radial-gradient(120% 120% at 20% 0%, rgba(255,255,255,.18), transparent 55%), ${esc(c)}"><svg viewBox="0 0 32 32" class="w-[60%] h-auto" aria-hidden="true"><rect x="2.5" y="7.5" width="20" height="21" rx="6" fill="#DDFF4A" transform="rotate(-12 12.5 18)"/><rect x="9" y="3" width="20.5" height="22" rx="6.2" fill="#fff" transform="rotate(8 19.25 14)"/><g transform="rotate(8 19.25 14)" fill="none" stroke="${esc(c)}" stroke-width="3" stroke-linecap="round"><path d="M17 8.3v9.6c0 1.9 1.1 2.9 2.9 2.9h1.3"/><path d="M13.6 12.4h7.2"/></g></svg></span>`; };
  // Inner HTML for a circular frame, or "" for no picture
  function heroMedia(me) {
    const c = me.heroChoice || "pattern";
    if (c === "none") return "";
    if (c === "custom" && me.heroUrl) return `<img src="${esc(me.heroUrl)}" alt="" class="w-full h-full rounded-full object-cover">`;
    if (c === "logo" && me.logoUrl) return `<img src="${esc(me.logoUrl)}" alt="" class="w-full h-full rounded-full object-cover bg-white">`;
    const p = PRESETS.find((x) => x[0] === c);
    if (p) return `<img src="${p[2]}" alt="" class="w-full h-full rounded-full object-cover">`;
    return pattern(me.bannerColor);
  }
  async function compress(file) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const side = Math.min(img.width, img.height), out = Math.min(900, side), c = document.createElement("canvas"); c.width = c.height = out;
    c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, out, out);
    return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
  }
  function heroPicker(me, onDone) {
    const opt = (key, label, inner) => `<button type="button" data-h="${key}" class="group text-center"><span class="block w-20 h-20 mx-auto rounded-full overflow-hidden ring-2 ${(me.heroChoice || "pattern") === key ? "ring-blue ring-offset-2" : "ring-line"} group-hover:ring-blue transition">${inner}</span><span class="block text-xs font-bold mt-2">${label}</span></button>`;
    const m = modal(`<div class="p-6"><h3 class="text-xl font-extrabold pr-10">Dashboard picture</h3><p class="text-sm text-muted mt-1">Shown in the circle on your dashboard. Use your own photo, your logo, or a preset.</p>
      <div class="grid grid-cols-3 sm:grid-cols-4 gap-x-3 gap-y-5 mt-6">
        <label class="group text-center cursor-pointer"><span class="w-20 h-20 mx-auto rounded-full border-2 border-dashed border-[#D6D6CF] grid place-items-center text-muted group-hover:border-blue group-hover:text-blue group-hover:bg-blue-soft transition">${me.heroUrl ? `<img src="${esc(me.heroUrl)}" class="w-full h-full rounded-full object-cover" alt="">` : `<i class="fa-solid fa-camera text-lg"></i>`}</span><span class="block text-xs font-bold mt-2">${me.heroUrl ? "My photo" : "Upload photo"}</span><input type="file" accept="image/*" id="hp-file" class="sr-only"></label>
        ${me.heroUrl ? opt("custom", "Use my photo", `<img src="${esc(me.heroUrl)}" class="w-full h-full object-cover" alt="">`) : ""}
        ${me.logoUrl ? opt("logo", "My logo", `<img src="${esc(me.logoUrl)}" class="w-full h-full object-cover bg-white" alt="">`) : ""}
        ${opt("pattern", "Tallyo mark", pattern(me.bannerColor))}
        ${PRESETS.map(([k, l, u]) => opt(k, l, `<img src="${u}" class="w-full h-full object-cover" alt="" loading="lazy">`)).join("")}
        ${opt("none", "No picture", `<span class="w-full h-full grid place-items-center bg-paper text-muted"><i class="fa-solid fa-ban"></i></span>`)}
      </div>
      ${me.heroUrl ? `<p class="text-xs text-muted mt-5">Uploading again replaces your current photo.</p>` : `<p class="text-xs text-muted mt-5">Tip: a photo of your shop, your products or yourself works best. It's cropped to a circle.</p>`}</div>`);
    const done = async () => { m.close(); BZ.me = await BZ.refreshMe(); onDone && onDone(BZ.me); };
    m.el.querySelectorAll("[data-h]").forEach((b) => (b.onclick = async () => { try { await api.m("business:setHero", { choice: b.dataset.h }); toast("Dashboard picture updated"); done(); } catch (e) { toast(e.message, "err"); } }));
    m.el.querySelector("#hp-file").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { toast("Uploading…"); const blob = await compress(f); const url = await api.m("business:uploadUrl");
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob }); const { storageId } = await r.json();
        await api.m("business:setHero", { choice: "custom", storageId }); toast("Your photo is on your dashboard"); done(); }
      catch (err) { toast(err.message || "Upload failed", "err"); }
    };
  }
  Slat.heroMedia = heroMedia; Slat.heroPicker = heroPicker; Slat.pattern = pattern;
})();
