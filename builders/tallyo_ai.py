from base import *

BODY = r'''
<div class="tl-ai">
  <div class="tl-fluid" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="relative z-[1]">
    <div class="flex justify-end gap-2 px-1"><button id="ctxBtn" class="tl-aibtn"><i class="fa-regular fa-eye"></i>What Tally AI can see</button><button id="newChat" class="tl-aibtn"><i class="fa-solid fa-pen-to-square"></i>New chat</button></div>
    <div id="hero" class="text-center pt-8 md:pt-14">
      <div class="fx-brain"><span class="fx-flower" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span><span class="fx-brain-w">Tally<sup>AI</sup></span></div>
      <h2 class="tl-ai-h mt-6" id="heroH">Tally AI</h2>
      <p class="text-[15.5px] text-muted mt-2" id="heroSub">Ask about your money, work, clients or docs. I read your whole workspace.</p>
    </div>
    <div class="max-w-[760px] mx-auto mt-7 flex flex-col">
      <div class="tl-aiseg mx-auto" role="tablist" id="tabs"><button data-tab="ask" class="on"><span class="fx-flower xs" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Ask</button><button data-tab="skills" ><i class="fa-solid fa-bolt"></i>Skills</button><button data-tab="scan" ><i class="fa-solid fa-wave-square"></i><span class="sm:hidden">Scan</span><span class="hidden sm:inline">Workspace scan</span></button></div>
      <!-- ASK -->
      <section data-panel="ask">
        <div id="thread" class="space-y-5 mb-5 hidden"></div>
        <form id="composer" class="tl-composer">
          <div id="chips" class="flex flex-wrap gap-1.5 px-1 pb-2 empty:hidden"></div>
          <textarea id="q" rows="2" class="tl-q" placeholder="Get instant answers, insights and ideas from your workspace…" aria-label="Ask Tally AI"></textarea>
          <div class="flex items-center gap-1.5 mt-2">
            <div class="relative"><button type="button" id="scopeBtn" class="tl-cbtn" aria-label="Choose what to include" title="Choose what to include"><i class="fa-solid fa-plus"></i></button>
              <div id="scopePop" class="hidden absolute left-0 bottom-12 w-64 bz-menu z-30"></div></div>
            <div class="relative"><button type="button" id="skillBtn" class="tl-cbtn !w-auto px-3 gap-1.5 font-bold text-[13px]"><i class="fa-solid fa-bolt"></i>Skills</button>
              <div id="skillPop" class="hidden absolute left-0 bottom-12 w-72 max-h-80 overflow-y-auto bz-menu z-30"></div></div>
            <span class="flex-1"></span>
            <select id="mode" class="tl-mode" aria-label="Answer mode"><option value="smart">Smart</option><option value="records">Records only (free)</option><option value="ai">Max (deep AI)</option></select>
            <button type="button" id="mic" class="tl-cbtn" aria-label="Speak your question" title="Speak"><i class="fa-solid fa-microphone"></i></button>
            <button id="send" class="tl-send" aria-label="Send"><i class="fa-solid fa-arrow-up"></i></button>
          </div>
        </form>
        <div id="suggest" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-4"></div>
        <p class="text-[11.5px] text-muted text-center mt-4" id="credits"></p>
      </section>
      <!-- SKILLS -->
      <section data-panel="skills" class="hidden">
        <div class="flex items-center justify-between mt-2"><div><h3 class="font-extrabold text-lg">Skills</h3><p class="text-sm text-muted">Ready-made functions that run on your records. Create your own for jobs you repeat.</p></div><button id="newSkill" class="bz-btn bz-btn-primary bz-btn-sm"><i class="fa-solid fa-plus"></i>Create skill</button></div>
        <div id="skillGrid" class="grid sm:grid-cols-2 gap-2.5 mt-4"></div>
        <h4 class="bz-kicker mt-8 mb-3">Your skills</h4><div id="mySkills" class="grid sm:grid-cols-2 gap-2.5"></div>
      </section>
      <!-- SCAN -->
      <section data-panel="scan" class="hidden">
        <div class="tl-scancard mt-2"><div class="flex flex-wrap items-center gap-4"><span class="tl-tally tl-tally-sm" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span>
          <div class="flex-1 min-w-[220px]"><h3 class="font-extrabold text-lg">Analyse my whole workspace</h3><p class="text-sm text-muted">Reads your money, tasks, every section, docs, clients, products, sheets and files, then tells you what needs attention.</p></div>
          <button id="runScan" class="bz-btn bz-btn-primary"><i class="fa-solid fa-wave-square"></i>Run scan</button></div></div>
        <div id="scanOut" class="mt-5"></div>
      </section>
    </div>
  </div>
</div>'''

SCRIPT = r'''
const $ = (id) => document.getElementById(id), DAY = 864e5, now = Date.now();
const md = (t) => Mods.md(t);
const mdHtml = (t) => (window.TDocs ? TDocs.sanitize(TDocs.mdToHtml(t)) : esc(t));
const FIRST = me.name.split(" ")[0]; { const h = new Date().getHours(); document.getElementById("heroH").textContent = (h < 12 ? "Good morning, " : h < 17 ? "Good afternoon, " : "Good evening, ") + FIRST; }
// ---------- workspace gather ----------
let W = null;
async function gather() {
  if (W && Date.now() - W.at < 60000) return W;
  const mods = Object.keys(Mods.M).filter((k) => !Mods.M[k].page && k !== "aiskills");
  const [S, R, cust, prods, sheets, rc, files, orders] = await Promise.all([
    api.q("ledger:summary", { from: now - 90 * DAY, to: now }), api.q("records:overview", { modules: mods }), api.q("customers:list").catch(() => []), api.q("products:list").catch(() => []),
    api.q("sheets:list").catch(() => []), api.q("receipts:list").catch(() => []), api.q("files:list", {}).catch(() => ({ items: [] })), api.q("orders:list", {}).catch(() => [])]);
  W = { at: Date.now(), S, R, cust, prods, sheets, rc, files: files.items || [], orders, mine: [...Mods.myModules(me), ...Mods.CORE] };
  return W;
}
function contextText(w, scope) {
  const pick = (rows, n = 15) => rows.slice(0, n).map((r) => ({ title: r.title, status: r.status, amount: r.amount, date: r.date ? new Date(r.date).toDateString() : undefined, client: r.party, ...(r.data?.priority ? { priority: r.data.priority } : {}), ...(r.data?.due ? { due: new Date(r.data.due).toDateString() } : {}), ...(r.data?.folder ? { folder: r.data.folder } : {}) }));
  const sec = {}; Object.entries(w.R).forEach(([k, rows]) => { if (!rows.length) return; if (scope && scope !== "all" && !(SCOPES[scope].mods || []).includes(k)) return; sec[Mods.M[k].label] = { count: rows.length, items: pick(rows) }; });
  const o = { today: new Date().toDateString(), user: me.name, business: me.businessName, job: Mods.prof(me.profession)?.label, sections: sec };
  if (!scope || scope === "all" || scope === "money") Object.assign(o, { money90days: w.S.totals, owedToYou: w.S.owedToYou, youOwe: w.S.youOwe, topItems: w.S.topItems, spending: w.S.expenseCats, orders: w.orders.slice(0, 15).map((x) => ({ customer: x.customerName, total: x.total, deposit: x.deposit, status: x.status, due: x.dueDate ? new Date(x.dueDate).toDateString() : undefined })) });
  if (!scope || scope === "all" || scope === "people") Object.assign(o, { clients: w.cust.slice(0, 40).map((c) => ({ name: c.name, phone: c.phone ? "yes" : "no", email: c.email ? "yes" : "no" })), products: w.prods.slice(0, 40).map((p) => ({ name: p.name, price: p.price, cost: p.cost })) });
  if (!scope || scope === "all" || scope === "docs") Object.assign(o, { docs: (w.R.notes || []).slice(0, 25).map((d) => ({ title: d.title, folder: d.data?.folder, preview: (d.data?.body || "").slice(0, 200) })), spreadsheets: w.sheets.map((s) => s.title), files: w.files.slice(0, 30).map((f) => f.name), receipts: w.rc.length });
  return JSON.stringify(o).slice(0, 15500);
}
const SCOPES = {
  all: { l: "Whole workspace", i: "fa-layer-group" }, money: { l: "Money & ledger", i: "fa-wallet", mods: ["invoices", "quotes", "reports", "pos"] },
  work: { l: "My work sections", i: Mods.prof(me.profession)?.icon || "fa-briefcase", mods: Mods.myModules(me) }, tasks: { l: "Tasks & goals", i: "fa-list-check", mods: ["tasks", "goals"] },
  docs: { l: "Docs, sheets & files", i: "fa-file-lines", mods: ["notes"] }, people: { l: "Clients & products", i: "fa-users", mods: [] },
};
let scope = "all";
// ---------- local analysis helpers ----------
const sumBy = (a, f) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
const t0 = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); })();
function findings(w) {
  const out = [], R = w.R, add = (tone, icon, title, detail, href) => out.push({ tone, icon, title, detail, href });
  const tasks = (R.tasks || []).filter((r) => r.status !== "done"), late = tasks.filter((r) => r.date && r.date < now), today = tasks.filter((r) => r.date && r.date >= t0 && r.date < t0 + DAY);
  if (late.length) add("red", "fa-list-check", `${late.length} overdue task${late.length > 1 ? "s" : ""}`, late.slice(0, 3).map((r) => r.title).join(", "), "m.html?k=tasks");
  if (today.length) add("blue", "fa-calendar-day", `${today.length} task${today.length > 1 ? "s" : ""} due today`, today.slice(0, 3).map((r) => r.title).join(", "), "m.html?k=tasks");
  const inv = (R.invoices || []).filter((r) => r.status !== "paid" && r.data?.due && r.data.due < t0);
  if (inv.length) add("red", "fa-file-invoice", `${inv.length} overdue invoice${inv.length > 1 ? "s" : ""} · ${money(sumBy(inv, (r) => r.amount))}`, inv.slice(0, 3).map((r) => r.party || r.title).join(", "), "m.html?k=invoices");
  if (w.S.owedTotal) add("yellow", "fa-hand-holding-dollar", `${money(w.S.owedTotal)} owed to you`, w.S.owedToYou.slice(0, 3).map((o) => `${o.name} (${moneyShort(o.amount)})`).join(", "), "customers.html");
  const low = (R.inventory || []).filter((r) => (Number(r.data?.qty) || 0) <= (Number(r.data?.reorder) || 0));
  if (low.length) add("yellow", "fa-boxes-stacked", `${low.length} item${low.length > 1 ? "s" : ""} running low`, low.slice(0, 4).map((r) => `${r.title} (${r.data?.qty ?? 0})`).join(", "), "m.html?k=inventory");
  const dueOrders = w.orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled" && o.dueDate && o.dueDate < t0 + 2 * DAY);
  if (dueOrders.length) add(dueOrders.some((o) => o.dueDate < t0) ? "red" : "blue", "fa-bag-shopping", `${dueOrders.length} order${dueOrders.length > 1 ? "s" : ""} due soon`, dueOrders.slice(0, 3).map((o) => o.customerName).join(", "), "orders.html");
  ["repairs", "bookings", "cases", "gigs", "appointments", "events", "projects"].forEach((k) => { const rows = R[k] || []; if (!rows.length || !Mods.M[k].agenda) return;
    const up = rows.map((r) => Mods.M[k].agenda(r)).filter((a) => a && a.at >= t0 && a.at < t0 + 3 * DAY); if (up.length) add("blue", Mods.M[k].icon, `${up.length} ${Mods.M[k].label.toLowerCase()} in the next 3 days`, up.slice(0, 3).map((a) => a.text).join(" · "), "m.html?k=" + k); });
  const reports = (R.reports || []).filter((r) => r.status !== "reimbursed" && r.data?.reimbursable !== false && r.amount);
  if (reports.length) add("yellow", "fa-file-invoice-dollar", `${money(sumBy(reports, (r) => r.amount))} in expense reports not paid back`, reports.slice(0, 3).map((r) => r.title).join(", "), "m.html?k=reports");
  const T = w.S.totals, P = w.S.previous;
  if (T.sales) add(T.profit >= 0 ? "blue" : "red", "fa-chart-line", `Profit (90 days): ${money(T.profit)}`, `Sales ${money(T.sales)}, spending ${money(T.expenses)}${P.sales ? ` · sales ${T.sales >= P.sales ? "up" : "down"} ${Math.abs(BZ.pct(T.sales, P.sales)).toFixed(0)}% on the period before` : ""}`, "ledger.html");
  (R.goals || []).forEach((g) => { const t = Number(g.data?.target) || 0, c = Number(g.data?.current) || 0; if (t) add(c >= t ? "blue" : "neutral", "fa-bullseye", `Goal: ${g.title}`, `${Math.min(100, Math.round((c / t) * 100))}% done${g.date ? " · due " + date(g.date) : ""}`, "m.html?k=goals"); });
  const noPhone = w.cust.filter((c) => !c.phone).length, noCost = w.prods.filter((p) => !p.cost).length;
  if (noPhone) add("neutral", "fa-address-book", `${noPhone} client${noPhone > 1 ? "s have" : " has"} no phone number`, "Add numbers so you can send WhatsApp reminders.", "customers.html");
  if (noCost) add("neutral", "fa-tag", `${noCost} product${noCost > 1 ? "s have" : " has"} no cost price`, "Add costs to see your profit per sale.", "products.html");
  if (!out.length) add("blue", "fa-mug-hot", "Nothing urgent", "Your workspace is in good shape. Keep recording sales and tasks.", "dashboard.html");
  return out;
}
const toneCls = { red: "bg-[#FDECEC] text-[#B4282D]", yellow: "bg-[#FFF6DC] text-[#4F5E00]", blue: "bg-blue-soft text-blue", neutral: "bg-paper text-ink" };
const findCard = (f) => `<a href="${f.href}" class="tl-fnd"><span class="w-9 h-9 shrink-0 rounded-xl grid place-items-center text-sm ${toneCls[f.tone]}"><i class="fa-solid ${f.icon}"></i></span><span class="min-w-0 flex-1"><b class="block text-[14px]">${esc(f.title)}</b><span class="block text-[12.5px] text-muted leading-snug mt-0.5">${esc(f.detail)}</span></span><i class="fa-solid fa-chevron-right text-[10px] text-muted mt-1.5"></i></a>`;
// ---------- built-in skills ----------
const SKILLS = [
  { id: "scan", icon: "fa-wave-square", t: "Analyse my workspace", d: "Everything that needs attention, across every section.", run: async (w) => ({ html: `<p class="mb-3">Here's what I found across your workspace, ${esc(FIRST)}:</p><div class="space-y-2">${findings(w).map(findCard).join("")}</div>`, ai: "Look across my whole workspace and give me the 5 most important things to do this week, in priority order, with numbers." }) },
  { id: "plan", icon: "fa-sun", t: "Plan my day", d: "Today's tasks, bookings and follow-ups in order.", run: async (w) => { const tasks = (w.R.tasks || []).filter((r) => r.status !== "done" && r.date && r.date < t0 + DAY).sort((a, b) => a.date - b.date);
      const ag = []; Object.entries(w.R).forEach(([k, rows]) => { if (k === "tasks" || !Mods.M[k].agenda) return; rows.forEach((r) => { const a = Mods.M[k].agenda(r); if (a && a.at >= t0 && a.at < t0 + DAY) ag.push(a); }); });
      const lines = [...ag.sort((a, b) => a.at - b.at).map((a) => `- **${new Date(a.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}** ${a.text}`), ...tasks.map((r) => `- [ ] ${r.title}${r.date < now ? " _(overdue)_" : ""}${r.data?.priority && r.data.priority !== "Normal" ? " · **" + r.data.priority + "**" : ""}`), ...w.S.owedToYou.slice(0, 2).map((o) => `- [ ] Follow up ${o.name} about ${money(o.amount)}`)];
      return { text: lines.length ? `## Your plan for today\n${lines.join("\n")}` : "Nothing is scheduled for today. A good moment to plan the week or chase payments.", ai: "Turn my tasks, bookings and follow-ups into a realistic schedule for today with time blocks." }; } },
  { id: "owed", icon: "fa-hand-holding-dollar", t: "Who owes me", d: "Everyone with a balance, with WhatsApp reminders ready.", run: async (w) => { const o = w.S.owedToYou; if (!o.length) return { text: "Nobody owes you right now. 🎉" };
      return { html: `<p class="mb-3">Customers owe you <b>${money(w.S.owedTotal)}</b> in total:</p><div class="space-y-2">${o.map((x) => { const c = w.cust.find((c) => c.name.toLowerCase() === x.name.toLowerCase()); const msg = `Hello ${x.name}, a friendly reminder that ${money(x.amount)} is still outstanding with ${me.businessName}. Thank you!`;
        return `<div class="tl-fnd"><span class="w-9 h-9 shrink-0 rounded-xl grid place-items-center bg-paper font-extrabold text-sm">${esc(x.name[0] || "?")}</span><span class="flex-1 min-w-0"><b class="block text-[14px]">${esc(x.name)}</b><span class="text-[12.5px] text-muted">${x.entries} unpaid entr${x.entries > 1 ? "ies" : "y"}</span></span><b class="bz-num text-[14px] mr-2">${money(x.amount)}</b>${c?.phone ? `<a class="bz-btn bz-btn-sm bz-btn-dark" target="_blank" rel="noopener" href="${Slat.wa(c.phone, msg)}"><i class="fa-brands fa-whatsapp"></i>Remind</a>` : `<button class="bz-btn bz-btn-sm bz-btn-ghost" data-copy="${esc(msg)}"><i class="fa-regular fa-copy"></i>Copy message</button>`}</div>`; }).join("")}</div>`, ai: "Write a short, polite WhatsApp reminder for each person who owes me, personalised with their amount." }; } },
  { id: "spend", icon: "fa-chart-pie", t: "Where my money goes", d: "Spending by category, biggest costs first.", run: async (w) => { const c = w.S.expenseCats, T = w.S.totals.expenses; if (!T) return { text: "No expenses recorded in the last 90 days." };
      return { html: `<p class="mb-3">You spent <b>${money(T)}</b> in the last 90 days:</p><div class="space-y-2.5">${c.slice(0, 8).map((x) => { const p = Math.round((x.amount / T) * 100); return `<div><div class="flex justify-between text-[13.5px]"><b>${esc(x.name)}</b><span class="bz-num">${money(x.amount)} · ${p}%</span></div><div class="h-2 rounded-full bg-paper mt-1.5 overflow-hidden"><div class="h-full bg-blue rounded-full" style="width:${p}%"></div></div></div>`; }).join("")}</div>`, ai: "Look at my spending and suggest 3 concrete ways to cut costs without hurting the business." }; } },
  { id: "month", icon: "fa-chart-line", t: "Monthly report", d: "Sales, spending, profit and best sellers this month.", run: async () => { const f = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(); const S = await api.q("ledger:summary", { from: f, to: now }), T = S.totals, P = S.previous;
      return { text: `## ${new Date().toLocaleString("en-GB", { month: "long", year: "numeric" })}\n- **Sales:** ${money(T.sales)}${P.sales ? ` (${T.sales >= P.sales ? "up" : "down"} ${Math.abs(BZ.pct(T.sales, P.sales)).toFixed(0)}% on last period)` : ""}\n- **Spending:** ${money(T.expenses)}\n- **Profit:** ${money(T.profit)}${T.sales ? ` · you keep ₦${Math.round(T.margin)} of every ₦100` : ""}\n- **Owed to you:** ${money(S.owedTotal)}\n${S.topItems.length ? "\n### Best sellers\n" + S.topItems.slice(0, 5).map((x, i) => `${i + 1}. ${x.name}: ${money(x.amount)}`).join("\n") : ""}`, ai: "Write my monthly business report: what went well, what didn't, and 3 actions for next month." }; } },
  { id: "overdue", icon: "fa-triangle-exclamation", t: "Overdue & at risk", d: "Late invoices, tasks, orders, repairs and unpaid bookings.", run: async (w) => { const f = findings(w).filter((x) => x.tone === "red" || x.tone === "yellow"); return { html: f.length ? `<div class="space-y-2">${f.map(findCard).join("")}</div>` : "<p>Nothing is overdue. Nice work.</p>", ai: "List everything overdue or at risk and tell me exactly what to do about each, most urgent first." }; } },
  { id: "stock", icon: "fa-boxes-stacked", t: "Low stock check", d: "Items at or below their alert level, and what to restock.", run: async (w) => { const inv = w.R.inventory || []; if (!inv.length) return { text: "You haven't added inventory yet. Add it from All sections → Inventory." };
      const low = inv.filter((r) => (Number(r.data?.qty) || 0) <= (Number(r.data?.reorder) || 0)); return { text: low.length ? `## Restock these\n${low.map((r) => `- **${r.title}**: ${r.data?.qty ?? 0} left (alert at ${r.data?.reorder ?? 0})${r.data?.cost ? ` · about ${money((Number(r.data.reorder) || 5) * r.data.cost)} to restock` : ""}`).join("\n")}` : `All ${inv.length} items are above their alert level.`, ai: "Based on my stock and best sellers, what should I restock first and how much?" }; } },
  { id: "doc", icon: "fa-file-pen", t: "Draft a doc", d: "Proposal, plan, SOP or letter, written from your details.", ask: "What should the document be? e.g. “A proposal for Kings College's school portal”", needsAI: true, run: async (w, extra) => ({ text: `I'll draft **${esc(extra || "your document")}**. Choose "Deep AI" to have it written for you, or start from a template in Docs.`, ai: `Write a complete, ready-to-send document in Markdown: ${extra || "a short business proposal"}. Use my business name, real figures and client names from my workspace where relevant.` }) },
  { id: "price", icon: "fa-tags", t: "Price it right", d: "Selling prices for 20%, 30% and 40% profit from your cost.", ask: "What does it cost you? e.g. “cost 42000”", run: async (w, extra) => { const c = Number(String(extra || "").replace(/[^\d.]/g, "")) || 0; if (!c) return { text: "Tell me your cost price, e.g. *cost 42000*." };
      return { text: `## Prices for a cost of ${money(c)}\n${[20, 30, 40, 50].map((m) => `- **${m}% profit margin:** sell at ${money(Math.ceil(c / (1 - m / 100) / 50) * 50)} (you keep ${money(Math.ceil(c / (1 - m / 100) / 50) * 50 - c)})`).join("\n")}\n\nTip: compare with what similar sellers charge before you settle.`, ai: `My cost is ${money(c)}. Suggest a selling price for my market and explain briefly.` }; } },
  { id: "clean", icon: "fa-broom", t: "Tidy my data", d: "Find missing phone numbers, due dates and cost prices.", run: async (w) => { const l = []; const np = w.cust.filter((c) => !c.phone), nc = w.prods.filter((p) => !p.cost), nd = (w.R.invoices || []).filter((r) => r.status !== "paid" && !r.data?.due), nt = (w.R.tasks || []).filter((r) => r.status !== "done" && !r.date);
      if (np.length) l.push(`- **${np.length} client(s) without a phone:** ${np.slice(0, 5).map((c) => c.name).join(", ")}`); if (nc.length) l.push(`- **${nc.length} product(s) without a cost price:** ${nc.slice(0, 5).map((p) => p.name).join(", ")}`);
      if (nd.length) l.push(`- **${nd.length} unpaid invoice(s) without a due date**`); if (nt.length) l.push(`- **${nt.length} open task(s) without a due date**`);
      return { text: l.length ? `## Worth fixing\n${l.join("\n")}` : "Your data looks complete. 👍" }; } },
];
let MY = [];
async function loadMySkills() { MY = (await api.q("records:list", { module: "aiskills" }).catch(() => [])).map((r) => ({ id: "c-" + r._id, rid: r._id, icon: r.data?.icon || "fa-star", t: r.title, d: r.data?.desc || (r.data?.prompt || "").slice(0, 80), custom: true, scope: r.data?.scope || "all", needsAI: true,
  run: async (w) => ({ html: `<p class="mb-3">Here's what stands out first:</p><div class="space-y-2">${findings(w).slice(0, 4).map(findCard).join("")}</div>`, ai: r.data?.prompt || r.title }) })); }
const allSkills = () => [...SKILLS, ...MY];
// ---------- threads ----------
const TK = "tally_ai_threads";
let threads = []; try { threads = JSON.parse(localStorage.getItem(TK) || "[]"); } catch {}
let cur = null;
const saveThreads = () => { try { localStorage.setItem(TK, JSON.stringify(threads.slice(0, 40))); } catch {} };
function newThread(title) { cur = { id: "t" + Date.now().toString(36), title: (title || "New chat").slice(0, 60), at: Date.now(), msgs: [] }; threads.unshift(cur); saveThreads(); }
// ---------- rendering ----------
function bubble(m, i) {
  if (m.role === "user") return `<div class="flex justify-end tl-msg-in"><div class="tl-umsg">${esc(m.content)}</div></div>`;
  const src = { records: '<i class="fa-solid fa-book"></i>From your records', ai: '<i class="fa-solid fa-wand-magic-sparkles"></i>Tally AI', skill: '<i class="fa-solid fa-bolt"></i>Skill' }[m.src] || "";
  return `<div class="flex gap-3 tl-msg-in"><span class="tl-tally tl-tally-xs tl-still shrink-0 mt-0.5" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span><div class="min-w-0 flex-1">
    <div class="tl-amsg">${m.html || md(m.content || "")}</div>
    <div class="flex flex-wrap items-center gap-1.5 mt-2"><span class="tl-src">${src}</span>
      ${m.ai && !m.deep ? `<button class="tl-act" data-deep="${i}"><i class="fa-solid fa-wand-magic-sparkles"></i>Go deeper with AI</button>` : ""}
      <button class="tl-act" data-copym="${i}"><i class="fa-regular fa-copy"></i>Copy</button>
      ${(m.content || "").length > 120 ? `<button class="tl-act" data-doc="${i}"><i class="fa-regular fa-file-lines"></i>Save as doc</button>` : ""}
      ${m.src === "ai" || m.src === "records" ? `<button class="tl-act" data-task="${i}"><i class="fa-solid fa-list-check"></i>Make tasks</button>` : ""}</div></div></div>`;
}
function draw() {
  const has = cur && cur.msgs.length;
  $("thread").classList.toggle("hidden", !has); $("hero").classList.toggle("tl-hero-mini", !!has); $("suggest").classList.toggle("hidden", !!has);
  if (has) $("thread").innerHTML = cur.msgs.map(bubble).join("");
  $("chips").innerHTML = scope !== "all" ? `<span class="tl-chip"><i class="fa-solid ${SCOPES[scope].i}"></i>${SCOPES[scope].l}<button type="button" data-unscope aria-label="Remove"><i class="fa-solid fa-xmark"></i></button></span>` : "";
  if (has) $("composer").scrollIntoView({ block: "end", behavior: "smooth" });
}
function typing(on) { $("thread").querySelector("#typing")?.remove(); if (on) { $("thread").classList.remove("hidden"); $("thread").insertAdjacentHTML("beforeend", `<div id="typing" class="flex gap-3"><span class="tl-tally tl-tally-xs thinking" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span><div class="tl-amsg text-muted">Reading your workspace<span class="tl-dots"><i></i><i></i><i></i></span></div></div>`); } }
// ---------- ask ----------
async function aiCall(prompt, w, sc) {
  const msgs = cur.msgs.filter((m) => m.role === "user" || m.src === "ai").slice(-8).map((m) => ({ role: m.role, content: m.role === "user" ? m.content : (m.content || "").slice(0, 1800) }));
  if (prompt) msgs.push({ role: "user", content: prompt });
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  const r = await api.a("ai:chat", { messages: msgs, context: contextText(w, sc) }, { silent: true });
  try { BZ.refreshMe && BZ.refreshMe().then((m) => { BZ.me = m; credits(); }); } catch {}
  return r.text;
}
async function ask(q) {
  q = (q || "").trim(); if (!q) return;
  if (!cur) newThread(q);
  cur.msgs.push({ role: "user", content: q }); if (cur.msgs.length === 1) cur.title = q.slice(0, 60); draw(); typing(true);
  const mode = $("mode").value, w = await gather().catch(() => null);
  let reply;
  try {
    const local = mode !== "ai" && !/write|draft|create|plan|suggest|idea|why|how (should|can|do)|advice|strategy|email|message|proposal|letter/i.test(q) ? await Slat.answer(q).catch(() => null) : null;
    if (local) reply = { role: "assistant", content: local, src: "records", ai: q };
    else if (mode === "records") reply = { role: "assistant", content: "That needs AI to answer. Switch to **Smart** or **Deep AI**, or try a Skill.\n\nI can answer from your records alone for things like sales, profit, spending, who owes you, best sellers, orders and busiest days.", src: "records" };
    else reply = { role: "assistant", content: await aiCall(null, w, scope), src: "ai", deep: true };
  } catch (e) {
    const m = (e && (e.data || e.message)) || "";
    reply = { role: "assistant", src: "records", content: (/configured yet/i.test(m) ? "_AI isn't switched on yet (add GEMINI_API_KEY in Convex settings)._\n\n" : m ? `_${m}_\n\n` : "") + "Here's what your records say:", html: null };
    reply.html = md(reply.content) + `<div class="space-y-2 mt-3">${w ? findings(w).slice(0, 5).map(findCard).join("") : ""}</div>`;
  }
  typing(false); cur.msgs.push(reply); cur.at = Date.now(); saveThreads(); draw();
}
async function runSkill(id, extra) {
  const s = allSkills().find((x) => x.id === id); if (!s) return;
  setTab("ask");
  if (s.ask && extra === undefined) { const v = await promptBox(s.t, s.ask); if (v === null) return; extra = v; }
  if (!cur || cur.msgs.length) newThread(s.t);
  cur.title = s.t; cur.msgs.push({ role: "user", content: s.t + (extra ? ": " + extra : "") }); draw(); typing(true);
  const w = await gather(); let r = await s.run(w, extra); typing(false);
  const msg = { role: "assistant", src: "skill", content: r.text || "", html: r.html ? r.html : null, ai: r.ai };
  if (r.html && !r.text) msg.content = (r.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).slice(0, 2000);
  cur.msgs.push(msg); saveThreads(); draw();
  if ((s.needsAI && $("mode").value !== "records") || $("mode").value === "ai") deep(cur.msgs.length - 1, s.scope);
}
async function deep(i, sc) {
  const m = cur.msgs[i]; if (!m || !m.ai) return; m.deep = true; draw(); typing(true);
  try { const w = await gather(); const t = await aiCall(m.ai, w, sc || scope); typing(false); cur.msgs.push({ role: "assistant", content: t, src: "ai", deep: true }); }
  catch (e) { typing(false); const em = (e && (e.data || e.message)) || ""; cur.msgs.push({ role: "assistant", src: "records", content: /configured yet/i.test(em) ? "AI isn't switched on yet. Add **GEMINI_API_KEY** (free) in your Convex settings. The answer above came straight from your records." : `${em}` }); }
  saveThreads(); draw();
}
function promptBox(title, ph) { return new Promise((res) => { const m = modal(`<form class="p-6"><h3 class="text-lg font-extrabold pr-10">${esc(title)}</h3><input id="pb" class="bz-input mt-4" placeholder="${esc(ph)}"><div class="flex justify-end gap-2 mt-5"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary">Run</button></div></form>`);
  let done = false; m.el.addEventListener("click", (e) => { if (!done && (e.target.closest("[data-close]") || e.target === m.el)) { done = true; res(null); } });
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); done = true; const v = m.el.querySelector("#pb").value; m.close(); res(v); }; setTimeout(() => m.el.querySelector("#pb").focus(), 60); }); }
// ---------- UI wiring ----------
function setTab(t) { document.querySelectorAll("#tabs [data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === t)); document.querySelectorAll("[data-panel]").forEach((p) => p.classList.toggle("hidden", p.dataset.panel !== t));
  const u = new URL(location.href); if (t === "ask") u.searchParams.delete("tab"); else u.searchParams.set("tab", t); history.replaceState(null, "", u); if (t === "skills") drawSkills(); }
$("tabs").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (b) setTab(b.dataset.tab); };
$("composer").onsubmit = (e) => { e.preventDefault(); const q = $("q").value; $("q").value = ""; autosize(); ask(q); };
const autosize = () => { const t = $("q"); t.style.height = "auto"; t.style.height = Math.min(220, t.scrollHeight) + "px"; };
$("q").addEventListener("input", autosize);
$("q").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("composer").requestSubmit(); } });
$("newChat").onclick = () => { cur = null; const u = new URL(location.href); u.searchParams.delete("t"); u.searchParams.delete("q"); u.searchParams.delete("skill"); history.replaceState(null, "", u); setTab("ask"); draw(); $("q").focus(); };
const pop = (btn, el, html) => { btn.onclick = (e) => { e.stopPropagation(); document.querySelectorAll("#scopePop,#skillPop").forEach((p) => p !== el && p.classList.add("hidden")); el.innerHTML = html(); el.classList.toggle("hidden"); }; };
pop($("scopeBtn"), $("scopePop"), () => `<div class="tl-mh">Include</div>` + Object.entries(SCOPES).map(([k, s]) => `<button type="button" data-scope="${k}"><span class="ic bg-paper"><i class="fa-solid ${s.i}"></i></span><span class="flex-1">${s.l}</span>${scope === k ? '<i class="fa-solid fa-check text-blue"></i>' : ""}</button>`).join(""));
pop($("skillBtn"), $("skillPop"), () => `<div class="tl-mh">Run a skill</div>` + allSkills().map((s) => `<button type="button" data-skill="${s.id}"><span class="ic bg-paper"><i class="fa-solid ${s.icon}"></i></span><span class="min-w-0"><span class="block truncate">${esc(s.t)}</span><span class="block text-xs text-muted font-medium truncate">${esc(s.d)}</span></span></button>`).join(""));
document.addEventListener("click", (e) => { const sc = e.target.closest("[data-scope]"), sk = e.target.closest("[data-skill]"), us = e.target.closest("[data-unscope]");
  if (sc) { scope = sc.dataset.scope; $("scopePop").classList.add("hidden"); draw(); }
  if (sk) { $("skillPop").classList.add("hidden"); runSkill(sk.dataset.skill); }
  if (us) { scope = "all"; draw(); }
  if (!e.target.closest("#scopePop,#scopeBtn,#skillPop,#skillBtn")) document.querySelectorAll("#scopePop,#skillPop").forEach((p) => p.classList.add("hidden")); });
$("thread").addEventListener("click", async (e) => {
  const dp = e.target.closest("[data-deep]"), cp = e.target.closest("[data-copym]"), dc = e.target.closest("[data-doc]"), tk = e.target.closest("[data-task]"), cpy = e.target.closest("[data-copy]");
  if (dp) deep(+dp.dataset.deep);
  if (cp) { await navigator.clipboard.writeText(cur.msgs[+cp.dataset.copym].content || ""); toast("Copied"); }
  if (cpy) { await navigator.clipboard.writeText(cpy.dataset.copy); toast("Message copied"); }
  if (dc) { const m = cur.msgs[+dc.dataset.doc], title = (m.content.match(/^#\s+(.+)$/m) || [, cur.title])[1].slice(0, 120);
    const id = await api.m("records:save", { module: "notes", title, data: { html: mdHtml(m.content), body: m.content, folder: "From Tally AI" } }); toast("Saved to Docs"); setTimeout(() => (location.href = "doc.html?id=" + id), 500); }
  if (tk) { const m = cur.msgs[+tk.dataset.task]; const items = (m.content.match(/^\s*(?:[-*]|\d+\.)\s+(?:\[ \]\s*)?(.+)$/gm) || []).map((l) => l.replace(/^\s*(?:[-*]|\d+\.)\s+(?:\[ \]\s*)?/, "").replace(/\*\*/g, "").replace(/_/g, "").trim()).filter((x) => x.length > 2).slice(0, 10);
    if (!items.length) return toast("No list items to turn into tasks.", "err");
    for (const t of items) await api.m("records:save", { module: "tasks", title: t.slice(0, 200), status: "todo", data: { priority: "Normal" } }); toast(`${items.length} task${items.length > 1 ? "s" : ""} added`); }
});
// suggestions from real data
async function suggestions() {
  const w = await gather().catch(() => null); const f = w ? findings(w) : [];
  const cards = [
    f.find((x) => /task/.test(x.title)) ? { i: "fa-sun", t: "Plan my day", s: f.find((x) => /task/.test(x.title)).title, run: "plan" } : { i: "fa-sun", t: "Plan my day", s: "Tasks, bookings and follow-ups", run: "plan" },
    w && w.S.owedTotal ? { i: "fa-hand-holding-dollar", t: "Who owes me", s: money(w.S.owedTotal) + " to collect", run: "owed" } : { i: "fa-chart-line", t: "Monthly report", s: "Sales, profit, best sellers", run: "month" },
    { i: "fa-wave-square", t: "Analyse my workspace", s: f.length + " thing" + (f.length === 1 ? "" : "s") + " to look at", run: "scan" },
    { i: "fa-file-pen", t: "Draft a doc", s: "Proposal, plan or SOP", run: "doc" },
  ];
  $("suggest").innerHTML = cards.map((c) => `<button class="tl-sug" data-skill="${c.run}"><i class="fa-solid ${c.i}"></i><b>${esc(c.t)}</b><span>${esc(c.s)}</span></button>`).join("");
}
function credits() { const m = BZ.me || me; $("credits").textContent = `Answers from your records are free · ${m.freeLeft?.ai ?? 0} free AI questions left today · ${m.credits ?? 0} credits`; }
// skills tab
function drawSkills() {
  const card = (s) => `<div class="tl-skill"><span class="w-10 h-10 rounded-xl bg-paper grid place-items-center shrink-0"><i class="fa-solid ${s.icon}"></i></span><div class="min-w-0 flex-1"><b class="block text-[14.5px]">${esc(s.t)}</b><span class="block text-[12.5px] text-muted leading-snug mt-0.5">${esc(s.d)}</span></div>
    <div class="flex items-center gap-1 shrink-0">${s.custom ? `<button class="bz-icbtn" data-del-skill="${s.rid}" aria-label="Delete skill" title="Delete"><i class="fa-solid fa-trash"></i></button>` : ""}<button class="bz-btn bz-btn-sm bz-btn-dark" data-skill="${s.id}">Run</button></div></div>`;
  $("skillGrid").innerHTML = SKILLS.map(card).join("");
  $("mySkills").innerHTML = MY.length ? MY.map(card).join("") : `<button class="tl-skill !border-dashed justify-center text-muted font-bold text-sm" onclick="document.getElementById('newSkill').click()"><i class="fa-solid fa-plus"></i>Create your first skill, e.g. “Weekly client update”</button>`;
}
$("mySkills").addEventListener("click", async (e) => { const d = e.target.closest("[data-del-skill]"); if (!d) return; if (!(await BZ.confirm("Delete this skill?"))) return; await api.m("records:remove", { id: d.dataset.delSkill }); await loadMySkills(); drawSkills(); });
$("newSkill").onclick = () => { const ICONS = ["fa-star", "fa-envelope", "fa-chart-simple", "fa-calendar-week", "fa-users", "fa-bullhorn", "fa-receipt", "fa-lightbulb"];
  const m = modal(`<form class="p-6 space-y-4"><h3 class="text-xl font-extrabold pr-10">Create a skill</h3><p class="text-sm text-muted -mt-2">A skill is an instruction you run again and again. Tally AI runs it on your workspace data.</p>
    <div><label class="bz-label" for="sk-t">Name</label><input id="sk-t" class="bz-input" placeholder="Weekly client update" required></div>
    <div><label class="bz-label" for="sk-p">What should Tally AI do?</label><textarea id="sk-p" class="bz-input" rows="4" placeholder="Summarise what I did for each client this week, what's unpaid, and write a short update message for each." required></textarea></div>
    <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="sk-s">Look at</label><select id="sk-s" class="bz-input">${Object.entries(SCOPES).map(([k, s]) => `<option value="${k}">${s.l}</option>`).join("")}</select></div>
      <div><span class="bz-label">Icon</span><div class="flex flex-wrap gap-1.5" id="sk-i">${ICONS.map((i, n) => `<button type="button" data-i="${i}" class="w-9 h-9 rounded-lg border ${n ? "border-line" : "border-ink bg-paper"} grid place-items-center"><i class="fa-solid ${i}"></i></button>`).join("")}</div></div></div>
    <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save skill</button></div></form>`);
  let icon = ICONS[0]; m.el.querySelector("#sk-i").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; icon = b.dataset.i; m.el.querySelectorAll("#sk-i button").forEach((x) => { x.classList.toggle("border-ink", x === b); x.classList.toggle("bg-paper", x === b); x.classList.toggle("border-line", x !== b); }); };
  m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => { const p = m.el.querySelector("#sk-p").value.trim();
    await api.m("records:save", { module: "aiskills", title: m.el.querySelector("#sk-t").value, data: { prompt: p, desc: p.slice(0, 90), icon, scope: m.el.querySelector("#sk-s").value } }); m.close(); toast("Skill saved"); await loadMySkills(); drawSkills(); }); }; };
// scan tab
$("runScan").onclick = (e) => busy(e.currentTarget, async () => { W = null; const w = await gather(); const f = findings(w);
  const counts = Object.entries(w.R).filter(([, r]) => r.length).map(([k, r]) => `<span class="tl-chip"><i class="fa-solid ${Mods.M[k].icon}"></i>${r.length} ${esc(Mods.M[k].label.toLowerCase())}</span>`).join("");
  $("scanOut").innerHTML = `<div class="flex flex-wrap gap-1.5 mb-4">${counts}<span class="tl-chip"><i class="fa-solid fa-users"></i>${w.cust.length} clients</span><span class="tl-chip"><i class="fa-solid fa-tag"></i>${w.prods.length} products</span><span class="tl-chip"><i class="fa-solid fa-table-cells"></i>${w.sheets.length} sheets</span><span class="tl-chip"><i class="fa-solid fa-receipt"></i>${w.rc.length} receipts</span></div>
    <div class="space-y-2">${f.map(findCard).join("")}</div>
    <div class="flex flex-wrap gap-2 mt-5"><button class="bz-btn bz-btn-dark bz-btn-sm" data-skill="scan"><i class="fa-solid fa-wand-magic-sparkles"></i>Ask AI what to do first</button><button class="bz-btn bz-btn-ghost bz-btn-sm" data-skill="clean"><i class="fa-solid fa-broom"></i>Tidy my data</button></div>`; });
$("ctxBtn").onclick = async () => { const w = await gather(); const rows = [["Money (last 90 days)", money(w.S.totals.sales) + " sales"], ...Object.entries(w.R).filter(([, r]) => r.length).map(([k, r]) => [Mods.M[k].label, r.length + " records"]), ["Clients", w.cust.length], ["Products", w.prods.length], ["Spreadsheets", w.sheets.length], ["Files (top folder)", w.files.length], ["Receipts", w.rc.length]];
  modal(`<div class="p-6"><h3 class="text-lg font-extrabold pr-10">What Tally AI can see</h3><p class="text-sm text-muted mt-1">Only your own workspace. Nothing is shared with other users.</p><div class="mt-4 divide-y divide-line">${rows.map(([a, b]) => `<div class="flex justify-between py-2.5 text-sm"><span>${esc(a)}</span><b>${esc(String(b))}</b></div>`).join("")}</div></div>`); };
// voice
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) $("mic").classList.add("hidden"); else $("mic").onclick = () => { const r = new SR(); r.lang = "en-NG"; r.interimResults = false; $("mic").classList.add("tl-rec"); r.onresult = (e) => { $("q").value = e.results[0][0].transcript; autosize(); $("q").focus(); }; r.onend = () => $("mic").classList.remove("tl-rec"); r.start(); };
// boot
credits(); await loadMySkills(); suggestions();
const tid = param("t"); if (tid) { cur = threads.find((x) => x.id === tid) || null; }
const tab = param("tab"); if (tab === "skills" || tab === "scan") setTab(tab);
draw();
if (param("q")) { const q = param("q"); history.replaceState(null, "", "ai.html"); ask(q); }
else if (param("skill")) { const s = param("skill"); history.replaceState(null, "", "ai.html"); runSkill(s); }
if (tab === "scan") $("runScan").click();
'''

app_page("app/ai.html", "Tally AI", "ai", BODY, SCRIPT, extra='<script src="../js/docs.js"></script>')
print("ok")
