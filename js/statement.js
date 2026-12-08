/* Bank statement import: read a CSV / Excel / PDF statement, sort lines into sales and expenses, review, import.
   Nothing leaves the browser until the user taps Import. Uses ledger:importMany (one call for sales, one for expenses). */
window.TLStatement = (function () {
  const NUM = /(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}/g;
  const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

  function parseDate(v) {
    if (v == null || v === "") return null;
    if (v instanceof Date && !isNaN(v)) return v.getTime();
    if (typeof v === "number") { if (v > 20000 && v < 80000) return Math.round((v - 25569) * 864e5); return null; }
    const s = String(v).trim().replace(/\s+/g, " "); let m;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))) return new Date(+m[1], +m[2] - 1, +m[3]).getTime();
    if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))) { let y = +m[3]; if (y < 100) y += 2000; return new Date(y, +m[2] - 1, +m[1]).getTime(); }
    if ((m = s.match(/^(\d{1,2})[ -]([A-Za-z]{3})[a-z]*[ ,-]*(\d{2,4})/))) { let y = +m[3]; if (y < 100) y += 2000; const mo = MON[m[2].toLowerCase()]; if (mo != null) return new Date(y, mo, +m[1]).getTime(); }
    if ((m = s.match(/^([A-Za-z]{3})[a-z]* (\d{1,2}),? (\d{4})/))) { const mo = MON[m[1].toLowerCase()]; if (mo != null) return new Date(+m[3], mo, +m[2]).getTime(); }
    return null;
  }
  const num = (v) => { if (typeof v === "number") return v; const s = String(v ?? "").replace(/[₦,\s]/g, "").replace(/^\((.*)\)$/, "-$1"); const n = parseFloat(s); return isFinite(n) ? n : 0; };

  // ----- sorting rules: first match wins -----
  const OUT_RULES = [
    [/airtime|data bundle|mtn|glo\b|airtel|9mobile|etisalat|recharge/i, "Airtime & data"],
    [/uber|bolt|indrive|fuel|petrol|diesel|transport|fare|parking|toll/i, "Transport"],
    [/nepa|phcn|ikedc|ekedc|disco|electric|prepaid meter|dstv|gotv|startimes|water bill|internet|spectranet|smile/i, "Utilities"],
    [/rent|landlord|lease/i, "Rent"],
    [/salary|wage|payroll|staff/i, "Salaries"],
    [/charge|commission|sms alert|stamp duty|\bvat\b|maintenance fee|card fee|account fee|levy|\bfee\b/i, "Bank charges"],
    [/atm\b|cash withdrawal|withdrawal/i, "Cash withdrawal"],
    [/restaurant|food|kitchen|bakery|chicken|suya|mart|supermarket|shoprite|spar\b/i, "Food"],
    [/tax|firs|lirs|cac\b/i, "Tax & fees"],
    [/advert|facebook|meta ads|google ads|instagram|promo/i, "Marketing"],
    [/stock|supplier|wholesale|material|fabric|restock|goods|purchase|market/i, "Stock & supplies"],
  ];
  const IN_RULES = [
    [/reversal|refund|reversed/i, "Refund / reversal"],
    [/interest|bonus|cashback/i, "Interest & bonus"],
    [/loan|credit alert from.*bank|overdraft/i, "Loan"],
  ];
  function sort(desc, dir) {
    const rules = dir === "in" ? IN_RULES : OUT_RULES;
    for (const [re, cat] of rules) if (re.test(desc)) return cat;
    return dir === "in" ? "Customer payment" : "Transfer out";
  }
  // keep the useful part of a long narration
  function tidy(d) {
    let s = String(d || "").replace(/\s+/g, " ").trim();
    s = s.replace(/\b(NIP|FIP|TRF|TRANSFER)[\/:\-]?\s*(FROM|TO)?\b/gi, (m) => (/from/i.test(m) ? "From " : /to/i.test(m) ? "To " : "")).replace(/\b\d{12,}\b/g, "").replace(/[\/|]{2,}/g, "/").replace(/\s{2,}/g, " ").trim();
    return (s || "Bank entry").slice(0, 90);
  }

  // ----- table (CSV / Excel) -----
  function fromTable(grid) {
    let hi = -1, cols = {};
    for (let i = 0; i < Math.min(grid.length, 40); i++) {
      const r = grid[i].map((c) => String(c ?? "").toLowerCase().trim());
      const find = (re) => r.findIndex((c) => re.test(c));
      const date = find(/^(trans(action)?\.? ?date|date|value date|posted|booking date|txn date)/), desc = find(/desc|narrat|detail|particular|remark|reference|memo/);
      const debit = find(/debit|withdraw|money out|paid out|dr\b/), credit = find(/credit|deposit|money in|paid in|cr\b/), amount = find(/^amount|^value$|^amt/), type = find(/^(type|cr\/dr|dr\/cr|direction)/);
      if (date >= 0 && (debit >= 0 || credit >= 0 || amount >= 0)) { hi = i; cols = { date, desc, debit, credit, amount, type }; break; }
    }
    if (hi < 0) throw new Error("Couldn't find the date and amount columns. Make sure the file has the header row.");
    const out = [];
    for (let i = hi + 1; i < grid.length; i++) {
      const r = grid[i]; const t = parseDate(r[cols.date]); if (!t) continue;
      const desc = tidy(cols.desc >= 0 ? r[cols.desc] : "");
      let dr = cols.debit >= 0 ? Math.abs(num(r[cols.debit])) : 0, cr = cols.credit >= 0 ? Math.abs(num(r[cols.credit])) : 0;
      if (!dr && !cr && cols.amount >= 0) {
        const a = num(r[cols.amount]), ty = cols.type >= 0 ? String(r[cols.type]).toLowerCase() : "";
        if (/^(dr|debit|d)\b/.test(ty)) dr = Math.abs(a); else if (/^(cr|credit|c)\b/.test(ty)) cr = Math.abs(a); else if (a < 0) dr = -a; else cr = a;
      }
      if (cr > 0) out.push({ date: t, desc, amount: cr, dir: "in" });
      else if (dr > 0) out.push({ date: t, desc, amount: dr, dir: "out" });
    }
    return out;
  }
  async function readSheet(file) {
    if (!window.XLSX) throw new Error("Spreadsheet reader not loaded.");
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
    let best = [];
    for (const n of wb.SheetNames) { try { const rows = fromTable(XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: "" })); if (rows.length > best.length) best = rows; } catch {} }
    if (!best.length) throw new Error("No transactions found in that file.");
    return best;
  }

  // ----- PDF: read text lines, use the running balance to tell money in from money out -----
  async function readPdf(file) {
    if (!window.pdfjsLib) throw new Error("PDF reader not loaded.");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.js";
    const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise, lines = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const items = (await (await pdf.getPage(p)).getTextContent()).items.filter((i) => i.str.trim());
      const rowsY = [];
      items.sort((a, b) => b.transform[5] - a.transform[5] || a.transform[4] - b.transform[4]);
      for (const it of items) { const y = it.transform[5]; let row = rowsY.find((r) => Math.abs(r.y - y) < 3); if (!row) rowsY.push((row = { y, t: [] })); row.t.push(it); }
      rowsY.sort((a, b) => b.y - a.y).forEach((r) => lines.push(r.t.sort((a, b) => a.transform[4] - b.transform[4]).map((i) => i.str).join(" ")));
    }
    // a transaction can wrap onto the next line: glue lines that don't start with a date onto the one before
    const recs = [];
    for (const l of lines) { const startsDate = /^\s*(\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4}|\d{4}-\d{2}-\d{2}|\d{1,2} [A-Za-z]{3}[a-z]* \d{2,4}|[A-Za-z]{3}[a-z]* \d{1,2},? \d{4})/.test(l); if (startsDate) recs.push(l); else if (recs.length && !/balance|page \d|total/i.test(l)) recs[recs.length - 1] += " " + l; }
    const out = []; let prevBal = null;
    for (const l of recs) {
      const dm = l.match(/^\s*(\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4}|\d{4}-\d{2}-\d{2}|\d{1,2} [A-Za-z]{3}[a-z]* \d{2,4}|[A-Za-z]{3}[a-z]* \d{1,2},? \d{4})/);
      const t = parseDate(dm[1]); if (!t) continue;
      const rest = l.slice(dm[0].length), nums = [...rest.matchAll(NUM)].map((m) => ({ v: num(m[0]), i: m.index }));
      if (!nums.length) continue;
      if (nums.length === 1 && /balance|b\/f|brought forward|carried|opening|closing/i.test(rest)) { prevBal = nums[0].v; continue; }
      let amount, bal = null;
      if (nums.length >= 2) { bal = nums[nums.length - 1].v; amount = nums[nums.length - 2].v; } else amount = nums[0].v;
      if (!(amount > 0)) continue;
      const first = nums[0].i, desc = tidy(rest.slice(0, first).replace(/^\s*(\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4}|\d{4}-\d{2}-\d{2})\s*/, ""));
      let dir;
      if (bal != null && prevBal != null) { const d = Math.round((bal - prevBal) * 100) / 100; dir = d > 0 ? "in" : d < 0 ? "out" : null; if (dir && Math.abs(Math.abs(d) - amount) > 0.05) amount = Math.abs(d); }
      if (!dir) dir = /\b(cr|credit|deposit|inward|received|from)\b/i.test(rest) && !/\b(dr|debit|withdraw|to\b|pos|atm|charge)\b/i.test(rest) ? "in" : "out";
      if (bal != null) prevBal = bal;
      out.push({ date: t, desc, amount, dir });
    }
    if (!out.length) throw new Error("Couldn't read transactions from this PDF. If it's a scanned image, download the CSV or Excel version from your bank app.");
    return out;
  }

  async function readFile(file) {
    const n = file.name.toLowerCase();
    if (/\.pdf$/.test(n)) return readPdf(file);
    if (/\.(csv|xlsx|xls|xlsm|ods|tsv|txt)$/.test(n)) return readSheet(file);
    throw new Error("Use a PDF, CSV or Excel statement.");
  }

  // ----- UI -----
  function open({ onDone } = {}) {
    const { api, money, esc, toast, busy, modal } = BZ;
    const m = modal(`<div class="st-box"><h3 class="st-h">Import bank statement</h3>
      <p class="st-sub">Deckly reads your statement and sorts every line into a sale or an expense. You check it, then import. Nothing is saved until you tap Import.</p>
      <label class="st-drop" id="stDrop"><span class="st-dic"><i class="fa-solid fa-file-arrow-up"></i></span><b>Choose your bank statement</b><small>Drop the file here, or tap to pick it</small><input type="file" id="stFile" accept=".pdf,.csv,.xlsx,.xls,.xlsm,.ods,.tsv,.txt" class="sr-only"></label>
      <div class="st-tips"><span>PDF</span><span>CSV</span><span>Excel</span><em>GTBank, Access, UBA, Zenith, First Bank, Opay, Moniepoint, Kuda</em></div>
      <div id="stBody"></div></div>`, { wide: true });
    const $ = (s) => m.el.querySelector(s); let rows = [];
    const drop = $("#stDrop");
    ["dragover", "dragenter"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("on"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("on")));
    drop.addEventListener("drop", (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) run(e.dataTransfer.files[0]); });
    $("#stFile").onchange = (e) => { if (e.target.files[0]) run(e.target.files[0]); };

    async function run(file) {
      $("#stBody").innerHTML = `<div class="st-wait"><i class="fa-solid fa-circle-notch fa-spin"></i>Reading ${esc(file.name)}…</div>`;
      try {
        const got = await readFile(file); if (got.length > 1000) got.length = 1000;
        const lo = Math.min(...got.map((r) => r.date)), hi = Math.max(...got.map((r) => r.date)) + 864e5;
        let have = []; try { have = (await api.q("ledger:list", { from: lo - 864e5, to: hi })).rows; } catch {}
        const key = (t, a, ty) => new Date(t).toDateString() + "|" + Math.round(a * 100) + "|" + ty;
        const seen = new Set(have.map((r) => key(r.date, r.amount, r.type)));
        rows = got.map((r, i) => { const type = r.dir === "in" ? "sale" : "expense", dup = seen.has(key(r.date, r.amount, type)); return { i, ...r, type, cat: sort(r.desc, r.dir), dup, on: !dup }; });
        draw(); $("#stDrop").hidden = true; m.el.querySelector(".st-tips").hidden = true;
      } catch (e) { $("#stBody").innerHTML = `<div class="st-err"><i class="fa-solid fa-triangle-exclamation"></i>${esc(e.message || "Couldn't read that file.")}</div>`; }
    }
    function totals() { const on = rows.filter((r) => r.on); return { n: on.length, inn: on.filter((r) => r.type === "sale").reduce((t, r) => t + r.amount, 0), out: on.filter((r) => r.type === "expense").reduce((t, r) => t + r.amount, 0) }; }
    function draw() {
      const dups = rows.filter((r) => r.dup).length;
      $("#stBody").innerHTML = `<div class="st-sum" id="stSum"></div>${dups ? `<p class="st-dup"><i class="fa-solid fa-clone"></i>${dups} line${dups > 1 ? "s are" : " is"} already in your ledger, so ${dups > 1 ? "they are" : "it is"} unticked.</p>` : ""}
      <div class="st-tools"><span>Tap the arrow to switch a line between sale and expense</span><span><button type="button" class="st-lnk" data-all="1">Select all</button><button type="button" class="st-lnk" data-all="0">None</button></span></div>
      <div class="st-list">${rows.map((r) => `<div class="st-row${r.on ? "" : " off"}" data-i="${r.i}">
        <label class="st-ck"><input type="checkbox" ${r.on ? "checked" : ""} data-on aria-label="Include"><i class="fa-solid fa-check"></i></label>
        <button type="button" class="st-ar ${r.type}" data-ty title="Switch sale / expense"><i class="fa-solid ${r.type === "sale" ? "fa-arrow-down" : "fa-arrow-up"}"></i></button>
        <div class="st-mid"><input class="st-in st-t" value="${esc(r.desc)}" data-desc aria-label="Description"><div class="st-sub2"><span>${new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span><input class="st-in st-c" value="${esc(r.cat)}" data-cat aria-label="Category">${r.dup ? '<em class="st-tag">Already added</em>' : ""}</div></div>
        <b class="st-a ${r.type === "sale" ? "pos" : "neg"}">${r.type === "sale" ? "+" : "−"}${money(r.amount)}</b></div>`).join("")}</div>
      <div class="st-foot"><button type="button" class="st-cancel" data-close>Cancel</button><button type="button" class="st-go" id="stGo"></button></div>`;
      sum();
    }
    function sum() { const t = totals(); $("#stSum").innerHTML = `<div><small>Selected</small><b>${t.n}</b></div><div class="in"><small>Sales (money in)</small><b>${money(t.inn)}</b></div><div class="out"><small>Expenses (money out)</small><b>${money(t.out)}</b></div>`;
      const g = $("#stGo"); g.disabled = !t.n; g.innerHTML = `<i class="fa-solid fa-check"></i>Import ${t.n} entr${t.n === 1 ? "y" : "ies"}`; }
    m.el.addEventListener("click", (e) => {
      const tr = e.target.closest(".st-row"), r = tr && rows[+tr.dataset.i];
      if (e.target.closest("[data-ty]") && r) { r.type = r.type === "sale" ? "expense" : "sale"; r.cat = sort(r.desc, r.type === "sale" ? "in" : "out"); draw(); return; }
      const a = e.target.closest("[data-all]"); if (a) { rows.forEach((x) => (x.on = a.dataset.all === "1")); draw(); return; }
      if (e.target.closest("[data-flip]")) { rows.filter((x) => x.on).forEach((x) => { x.type = x.type === "sale" ? "expense" : "sale"; x.cat = sort(x.desc, x.type === "sale" ? "in" : "out"); }); draw(); return; }
      if (e.target.closest("#stGo")) go(e.target.closest("#stGo"));
    });
    m.el.addEventListener("input", (e) => { const tr = e.target.closest(".st-row"); if (!tr) return; const r = rows[+tr.dataset.i];
      if (e.target.matches("[data-desc]")) r.desc = e.target.value; else if (e.target.matches("[data-cat]")) r.cat = e.target.value; });
    m.el.addEventListener("change", (e) => { if (!e.target.matches("[data-on]")) return; const tr = e.target.closest(".st-row"), r = rows[+tr.dataset.i]; r.on = e.target.checked; tr.classList.toggle("off", !r.on); sum(); });
    function go(btn) {
      busy(btn, async () => {
        const pick = (ty) => rows.filter((r) => r.on && r.type === ty).map((r) => ({ item: (r.desc || "Bank entry").slice(0, 160), amount: r.amount, date: r.date, category: (r.cat || "").slice(0, 60) }));
        const s = pick("sale"), x = pick("expense"); let n = 0;
        for (let i = 0; i < s.length; i += 500) n += await api.m("ledger:importMany", { type: "sale", rows: s.slice(i, i + 500) });
        for (let i = 0; i < x.length; i += 500) n += await api.m("ledger:importMany", { type: "expense", rows: x.slice(i, i + 500) });
        m.close(); toast(`${n} entr${n === 1 ? "y" : "ies"} imported`); if (onDone) onDone();
      }).catch((err) => toast(err.message || "Import failed", "err"));
    }
  }
  return { open, parseDate, fromTable, sort, tidy, readFile };
})();
