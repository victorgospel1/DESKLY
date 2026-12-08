/* Deckly homepage: scroll tilt, reveal, Tally AI demo, trades switcher, menu */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* menu */
  const bt = $("#h7Burger"), mn = $("#h7Menu");
  if (bt) bt.onclick = () => { const o = mn.classList.toggle("open"); bt.setAttribute("aria-expanded", o); bt.innerHTML = o ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>'; };
  $$("#h7Menu a").forEach((a) => a.addEventListener("click", () => { mn.classList.remove("open"); bt.innerHTML = '<i class="fa-solid fa-bars"></i>'; }));

  /* hero tilt flattens as you scroll */
  const tilt = $(".h7-tilt");
  const onScroll = () => {
    if (!tilt || calm) return;
    const p = Math.min(1, Math.max(0, scrollY / 520));
    tilt.style.setProperty("--tx", (16 * (1 - p)).toFixed(2) + "deg");
    tilt.style.setProperty("--ts", (0.94 + 0.06 * p).toFixed(3));
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* reveal */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("h7-in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".h7-rv, .h7-replace").forEach((el) => io.observe(el));

  /* count up for the proof strip */
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, t0 = performance.now(), d = 1100;
    const step = (t) => { const k = Math.min(1, (t - t0) / d), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) requestAnimationFrame(step); };
    calm ? (el.textContent = to) : requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$("[data-to]").forEach((el) => cio.observe(el));

  /* Tally AI demo */
  const QA = [
    { q: "Who owes me money?", a: `<b>3 people owe you <em>₦347,000</em>.</b> Emeka owes the most and it's been 12 days.
      <div class="rows"><span>Emeka Obi<b>₦123,000</b></span><span>Mrs Bello<b>₦40,000</b></span><span>Greenfield School<b>₦184,000</b></span></div>
      <div class="acts"><span><i class="fa-brands fa-whatsapp"></i> Remind all on WhatsApp</span><span>Open ledger</span></div>` },
    { q: "How did I do this month?", a: `<b>You kept <em>₦759,500</em></b> from ₦985,500 in sales. That's 77 kobo of every naira, up from 61 last month.
      <div class="rows"><span>Best seller · Rice (50kg)<b>₦412,000</b></span><span>Biggest cost · Restocking<b>₦138,000</b></span><span>Best day · Tue 6 Oct<b>₦128,000</b></span></div>` },
    { q: "What should I restock?", a: `<b>2 things are running low.</b> Based on how fast they sold last month, order these this week:
      <div class="rows"><span>Cooking oil (5L) · 4 left<b>Order 24</b></span><span>Rice (50kg) · 3 bags left<b>Order 10</b></span></div>
      <div class="acts"><span>Add to tasks</span><span>See products</span></div>` },
  ];
  const chat = $("#h7Chat"), btns = $$(".h7-ai-list button");
  let busy = false, auto = null, idx = 0;
  function play(i) {
    if (!chat || busy) return; busy = true; idx = i;
    btns.forEach((b, j) => b.classList.toggle("on", j === i));
    $$(".h7-q, .h7-a, .h7-typing", chat).forEach((n) => n.remove());
    const q = document.createElement("div"); q.className = "h7-q h7-fade"; q.textContent = QA[i].q; chat.append(q);
    const t = document.createElement("div"); t.className = "h7-typing"; t.innerHTML = "<i></i><i></i><i></i>";
    setTimeout(() => { chat.append(t); }, 350);
    setTimeout(() => { t.remove(); const a = document.createElement("div"); a.className = "h7-a h7-fade"; a.innerHTML = QA[i].a; chat.append(a); busy = false; }, calm ? 400 : 1500);
  }
  btns.forEach((b, i) => b.addEventListener("click", () => { clearInterval(auto); play(i); }));
  if (chat) {
    const aio = new IntersectionObserver((es) => { if (es[0].isIntersecting) { aio.disconnect(); play(0); auto = setInterval(() => play((idx + 1) % QA.length), 6500); } }, { threshold: 0.4 });
    aio.observe(chat);
  }

  /* trades */
  const T = {
    trader: ["fa-store", "Ngozi's Provisions", "Trader", [["fa-book", "Ledger", "₦86k today"], ["fa-boxes-stacked", "Stock", "Rice & oil low"], ["fa-users", "Customers", "212 saved"], ["fa-hand-holding-dollar", "Owed to you", "₦54,000"], ["fa-receipt", "Receipts", "18 this week"], ["fa-truck", "Suppliers", "6 active"]]],
    tailor: ["fa-shirt", "Ada's Stitches", "Tailor", [["fa-ruler", "Measurements", "48 clients"], ["fa-calendar-check", "Fittings", "3 today"], ["fa-scissors", "Orders", "9 in progress"], ["fa-book", "Ledger", "₦412k this month"], ["fa-boxes-stacked", "Fabric", "2 low"], ["fa-file-invoice", "Invoices", "1 overdue"]]],
    salon: ["fa-scissors", "Glow Studio", "Salon", [["fa-calendar-days", "Bookings", "11 today"], ["fa-user-group", "Staff", "Pay on Friday"], ["fa-pump-soap", "Products", "Relaxer low"], ["fa-images", "Portfolio", "24 looks"], ["fa-book", "Ledger", "₦64k today"], ["fa-bullhorn", "Leads", "5 enquiries"]]],
    clinic: ["fa-stethoscope", "Hope Clinic", "Clinic", [["fa-user-injured", "Patients", "1,204 records"], ["fa-calendar-check", "Appointments", "16 today"], ["fa-pills", "Pharmacy", "3 low"], ["fa-file-invoice", "Bills", "₦230k unpaid"], ["fa-user-nurse", "Staff", "8 on shift"], ["fa-folder-open", "Files", "Lab results"]]],
    developer: ["fa-code", "Nexbyte", "Developer", [["fa-diagram-project", "Projects", "4 active"], ["fa-list-check", "Tasks", "12 this week"], ["fa-file-invoice", "Invoices", "₦1.2m sent"], ["fa-users", "Clients", "9 active"], ["fa-clock", "Time", "31h logged"], ["fa-file-lines", "Docs", "Specs & proposals"]]],
    baker: ["fa-cake-candles", "Sweet Crumbs", "Baker", [["fa-clipboard-list", "Orders", "7 for Saturday"], ["fa-wheat-awn", "Ingredients", "Flour low"], ["fa-book", "Ledger", "₦38k today"], ["fa-truck-fast", "Deliveries", "4 today"], ["fa-users", "Customers", "96 saved"], ["fa-receipt", "Receipts", "Scan with AI"]]],
  };
  const ws = $("#h7Ws");
  function trade(k) {
    const [ic, nm, job, cards] = T[k];
    $$(".h7-tabs button").forEach((b) => { b.classList.toggle("on", b.dataset.k === k); b.setAttribute("aria-pressed", b.dataset.k === k); });
    ws.innerHTML = `<div class="h7-ws-h"><span class="av"><i class="fa-solid ${ic}"></i></span><div><b>${nm}</b><small>Set up for a ${job.toLowerCase()} in one tap</small></div><span class="h7-chip"><i class="fa-solid fa-wand-magic-sparkles"></i>${job}</span></div>
      <div class="h7-ws-g">${cards.map(([i, t, s], j) => `<div class="h7-fade" style="animation-delay:${j * 0.04}s"><i class="fa-solid ${i}"></i><b>${t}</b><small>${s}</small></div>`).join("")}</div>`;
  }
  $$(".h7-tabs button").forEach((b) => b.addEventListener("click", () => trade(b.dataset.k)));
  if (ws) trade("trader");
})();
