/* Deckly AI start screen, after the reference: faint rings with floating app icons, a big greeting,
   the question box, and three stacked cards of things Deckly AI noticed. The chat itself is unchanged. */
(() => {
  "use strict";
  const ai = document.querySelector(".tl-ai"); if (!ai) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const naira = (n) => "₦" + Math.round(n || 0).toLocaleString("en-NG");
  document.body.classList.add("ai2");

  /* rings and floating icons */
  const ICONS = [
    ["fa-brands fa-whatsapp", "#E4572E", 12, 16], ["fa-solid fa-receipt", "#E4572E", 6, 46], ["fa-solid fa-file-invoice", "#141416", 15, 78],
    ["fa-solid fa-boxes-stacked", "#E4572E", 87, 14], ["fa-solid fa-chart-line", "#E4572E", 93, 44], ["fa-solid fa-users", "#141416", 84, 76],
    ["fa-solid fa-calendar-days", "#E4572E", 22, 22], ["fa-solid fa-wallet", "#141416", 79, 24], ["fa-solid fa-file-lines", "#E4572E", 30, 64], ["fa-solid fa-table-cells", "#E4572E", 70, 62],
  ];
  const deco = document.createElement("div"); deco.className = "ai2-deco"; deco.setAttribute("aria-hidden", "true");
  deco.innerHTML = `<div class="ai2-rings">${[1, 2, 3, 4].map((i) => `<i style="--r:${i}"></i>`).join("")}</div>`
    + ICONS.map(([c, col, x, y], i) => `<span class="ai2-ico" style="left:${x}%;top:${y}%;--d:${(i * 0.7) % 5}s"><i class="${c}" style="color:${col}"></i></span>`).join("");
  ai.prepend(deco);

  /* top line under the header, like the rating row in the reference */
  const hero = $("hero");
  if (hero && !$("ai2Top")) {
    const top = document.createElement("div"); top.id = "ai2Top"; top.className = "ai2-top";
    top.innerHTML = `<span><i class="fa-solid fa-circle-check"></i>Answers from your records are free</span><span class="dot"></span><span><i class="fa-solid fa-lock"></i>Private to your workspace</span>`;
    hero.prepend(top);
    const sub = $("heroSub"); if (sub) sub.textContent = "Ask about your money, customers, stock or docs. Deckly AI reads your whole workspace and answers in plain words.";
  }

  /* three stacked cards under the question box */
  const composer = $("composer");
  const stack = document.createElement("div"); stack.className = "ai2-stack"; stack.id = "ai2Stack";
  stack.innerHTML = `<div class="ai2-glow"></div>` + [0, 1, 2].map((i) => `<button type="button" class="ai2-card c${i}" data-i="${i}"><span class="ai2-tag">${["Customers","This month","Today"][i]}</span><span class="ai2-av sk"></span><span class="ai2-tx"><b class="sk"></b><small class="sk"></small></span><span class="ai2-go"><i class="fa-solid fa-arrow-right"></i></span></button>`).join("");
  if (composer) composer.after(stack);
  const reads = document.createElement("div"); reads.className = "ai2-reads"; reads.id = "ai2Reads";
  reads.innerHTML = `<small>Deckly AI reads everything in your workspace</small><div>${[["fa-book", "Ledger"], ["fa-users", "Customers"], ["fa-tag", "Products"], ["fa-file-invoice", "Invoices"], ["fa-list-check", "Tasks"], ["fa-file-lines", "Docs"], ["fa-receipt", "Receipts"]].map(([i, t]) => `<span><i class="fa-solid ${i}"></i>${t}</span>`).join("")}</div>`;
  stack.after(reads);

  /* quick prompt chips under the question box */
  const CH = [["fa-hand-holding-dollar", "Who owes me money?"], ["fa-chart-line", "How did I do this month?"], ["fa-file-invoice", "Draft an invoice reminder"], ["fa-box-open", "What should I restock?"], ["fa-list-check", "Plan my day"], ["fa-lightbulb", "Ideas to grow my sales"]];
  const chipRow = document.createElement("div"); chipRow.className = "ai2-chips"; chipRow.id = "ai2Chips";
  chipRow.innerHTML = CH.map(([i, t]) => `<button type="button" data-q="${esc(t)}"><i class="fa-solid ${i}"></i>${esc(t)}</button>`).join("");
  if (composer) composer.after(chipRow);
  chipRow.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { const t = $("q"); if (!t) return; t.value = b.dataset.q; t.dispatchEvent(new Event("input", { bubbles: true })); if (composer.requestSubmit) composer.requestSubmit(); else $("send").click(); } });


  /* Perplexity-style: tabs live inside the question box, two big info cards underneath */
  (() => {
    const tabs = $("tabs"), comp = $("composer"); if (!tabs || !comp || tabs.dataset.moved) return;
    const row = comp.querySelector(".flex.items-center.gap-1\\.5.mt-2"); const plus = $("scopeBtn");
    if (row && plus) { tabs.dataset.moved = "1"; tabs.classList.add("dk-tabs-in"); plus.parentElement.after(tabs); }
    const qq = $("q"); if (qq) qq.placeholder = "Ask anything…"; const sk = $("skillBtn"); if (sk && sk.parentElement) sk.parentElement.style.display = "none";
    if (!$("dkCards")) {
      const c = document.createElement("div"); c.id = "dkCards"; c.className = "dk-cards";
      c.innerHTML = `<button type="button" data-a="ask"><b><i class="fa-solid fa-magnifying-glass"></i>Ask anything</b><small>Get fast, accurate answers from your own records: money, customers, stock and docs.</small></button><button type="button" data-a="skills"><b><i class="fa-solid fa-bolt"></i>Get work done with Skills<em>NEW</em></b><small>Run ready-made jobs on your workspace: reminders, summaries and scans.</small></button>`;
      (stack || comp).after(c);
      c.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.a === "ask") { const q = $("q"); q && q.focus(); } else { const t = tabs.querySelector('[data-tab="skills"]'); t && t.click(); } });
    }
  })();
  let PROMPTS = ["Who owes me money?", "How did I do this month?", "Plan my day"];
  const ask = (q) => { const t = $("q"); if (!t) return; t.value = q; t.dispatchEvent(new Event("input", { bubbles: true })); if (composer.requestSubmit) composer.requestSubmit(); else $("send").click(); };
  stack.addEventListener("click", (e) => { const b = e.target.closest(".ai2-card"); if (b) ask(PROMPTS[+b.dataset.i]); });

  function fill(i, av, title, sub) {
    const c = stack.querySelector(`.c${i}`); if (!c) return;
    c.querySelector(".ai2-av").outerHTML = av; c.querySelector("b").outerHTML = `<b>${title}</b>`; c.querySelector("small").outerHTML = `<small>${sub}</small>`;
  }
  async function load() {
    const A = window.BZ && BZ.api; if (!A) return;
    const m0 = new Date(); m0.setHours(0, 0, 0, 0); m0.setDate(1);
    let S = null, P = []; try { S = await A.q("ledger:summary", { from: m0.getTime(), to: Date.now() }); } catch {}
    try { P = await A.q("products:list", {}); } catch {}
    const owe = (S && S.owedToYou) || [], T = (S && S.totals) || {};
    // card 1: who owes you
    if (owe.length) fill(0, `<span class="ai2-avs">${owe.slice(0, 3).map((o) => `<i>${esc(String(o.name || "?").trim()[0] || "?")}</i>`).join("")}</span>`,
      `${owe.length === 1 ? esc(owe[0].name) + " owes you" : owe.length + " people owe you"} <em>${naira(S.owedTotal)}</em>`, `${esc(owe[0].name)} owes the most · tap to send reminders`);
    else { fill(0, `<span class="ai2-av ok"><i class="fa-solid fa-check"></i></span>`, "Nobody owes you money", "Ask how to keep it that way"); PROMPTS[0] = "How can I make sure customers pay on time?"; }
    // card 2: your month
    fill(1, `<span class="ai2-av or"><i class="fa-solid fa-chart-line"></i></span>`, T.sales ? `You kept <em>${naira(T.profit)}</em> this month` : "No sales yet this month",
      T.sales ? `From ${naira(T.sales)} in sales · ask what's working` : "Ask for ideas to get your first sale", "");
    if (!T.sales) PROMPTS[1] = "Give me ideas to make more sales this month";
    // card 3: stock that is running low, or your day
    const low = P.filter((p) => typeof p.stock === "number" && p.stock <= (typeof p.lowAt === "number" ? p.lowAt : 0));
    if (low.length) { fill(2, `<span class="ai2-av dk"><i class="fa-solid fa-box-open"></i></span>`, `${esc(low[0].name)} is running low`, `${low[0].stock <= 0 ? "Out of stock" : "Only " + low[0].stock + " left"}${low.length > 1 ? ` · ${low.length - 1} more items low` : ""}`); PROMPTS[2] = "What should I restock?"; }
    else fill(2, `<span class="ai2-av dk"><i class="fa-solid fa-sun"></i></span>`, "Plan my day", "Tasks, fittings and who to follow up with");
  }

  // a clean chat once a conversation starts
  const th = $("thread");
  const sync = () => document.body.classList.toggle("ai2-chat", !!th && !th.classList.contains("hidden"));
  if (th) new MutationObserver(sync).observe(th, { attributes: true, attributeFilter: ["class"] });
  sync();
  let tries = 0; const wait = setInterval(() => { const main = $("bz-main"); if (window.BZ && BZ.api && main && !main.hidden) { clearInterval(wait); load(); } else if (++tries > 100) clearInterval(wait); }, 120);
})();
