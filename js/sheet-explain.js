/* Deckly sheet explainer.
   Reads a whole workbook (every sheet, every cell, every formula) and describes it in plain words:
   layout, every column, every formula (translated to English), totals, notes and things to check.
   Needs SheetJS (XLSX) for Excel files. */
window.SheetExplain = (() => {
  const MAX_ROWS = 20000;
  const colName = (c) => { let s = ""; c++; while (c > 0) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; };
  const colIdx = (s) => { let n = 0; for (const ch of s.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  const addr = (r, c) => colName(c) + (r + 1);
  const blank = (v) => v === "" || v === null || v === undefined || (typeof v === "string" && !v.trim());
  const num = (v) => { if (typeof v === "number") return v; if (v instanceof Date || typeof v === "boolean") return NaN; let s = String(v ?? "").trim(); if (!s) return NaN; const neg = /^\(.*\)$/.test(s); s = s.replace(/[₦$£€,\s()]|NGN|N(?=\d)/gi, ""); if (!/^-?\d*\.?\d+(e-?\d+)?%?$/i.test(s)) return NaN; const pct = s.endsWith("%"); let n = parseFloat(s); if (pct) n /= 100; return isNaN(n) ? NaN : neg ? -n : n; };
  const fmtN = (n, d = 2) => (Number.isInteger(n) ? n.toLocaleString("en-NG") : n.toLocaleString("en-NG", { maximumFractionDigits: d }));
  const naira = (n) => (n < 0 ? "-₦" : "₦") + Math.abs(n).toLocaleString("en-NG", { maximumFractionDigits: 2 });
  const dstr = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const plural = (n, a, b) => `${fmtN(n)} ${n === 1 ? a : b || a + "s"}`;
  const list = (arr, max = 6) => { const a = arr.slice(0, max); const more = arr.length - a.length; if (!a.length) return ""; if (a.length === 1) return a[0] + (more ? ` and ${more} more` : ""); return a.slice(0, -1).join(", ") + (more ? `, ${a[a.length - 1]} and ${more} more` : ` and ${a[a.length - 1]}`); };
  const q = (s) => `“${s}”`;
  const valueText = (v) => (v instanceof Date ? dstr(v.getTime()) : typeof v === "boolean" ? (v ? "TRUE" : "FALSE") : typeof v === "number" ? fmtN(v) : String(v ?? ""));

  // ---------- reading ----------
  function fromWorkbook(wb) {
    return wb.SheetNames.map((name, i) => {
      const ws = wb.Sheets[name], hidden = !!(wb.Workbook && wb.Workbook.Sheets && wb.Workbook.Sheets[i] && wb.Workbook.Sheets[i].Hidden);
      if (!ws || !ws["!ref"]) return { name, hidden, cells: [], nR: 0, nC: 0, merges: [], truncated: false };
      const rg = XLSX.utils.decode_range(ws["!ref"]), nR = Math.min(rg.e.r + 1, MAX_ROWS), nC = Math.min(rg.e.c + 1, 200), cells = [];
      for (let r = 0; r < nR; r++) { const row = new Array(nC).fill(null);
        for (let c = 0; c < nC; c++) { const a = ws[XLSX.utils.encode_cell({ r, c })]; if (a && (a.v !== undefined || a.f)) row[c] = { v: a.t === "e" ? (a.w || "#ERROR") : a.v, f: a.f, w: a.w, z: a.z, err: a.t === "e", c: a.c && a.c.length ? a.c.map((x) => x.t).join(" ") : "" }; }
        cells.push(row); }
      return { name, hidden, cells, nR, nC, merges: (ws["!merges"] || []).map((m) => XLSX.utils.encode_range(m)), truncated: rg.e.r + 1 > MAX_ROWS };
    });
  }
  // A Deckly spreadsheet: { A1: { v: "raw", s: { f: "naira" } } }, values worked out by SheetEngine
  function fromTallyo(title, cellsObj, S) {
    const eng = new S.Engine((r) => cellsObj[r]?.v); let mr = -1, mc = -1;
    Object.keys(cellsObj).forEach((k) => { const p = S.parseRef(k); if (p) { mr = Math.max(mr, p.r); mc = Math.max(mc, p.c); } });
    const cells = [];
    for (let r = 0; r <= mr; r++) { const row = new Array(mc + 1).fill(null);
      for (let c = 0; c <= mc; c++) { const ref = S.refName(c, r), raw = cellsObj[ref]; if (!raw || raw.v === undefined || raw.v === "") continue;
        const isF = typeof raw.v === "string" && raw.v[0] === "=", v = eng.value(ref), err = S.isErr(v);
        row[c] = { v: err ? v.code : v, f: isF ? raw.v.slice(1) : undefined, w: raw.s?.f === "naira" && typeof v === "number" ? "₦" + v : raw.s?.f === "percent" && typeof v === "number" ? v * 100 + "%" : undefined, err }; }
      cells.push(row); }
    return [{ name: title || "Sheet1", hidden: false, cells, nR: mr + 1, nC: mc + 1, merges: [], truncated: false }];
  }

  // ---------- formulas → plain English ----------
  function tokenize(f) {
    const t = [], re = /\s*(?:('(?:[^']|'')+'|[A-Za-z_][\w.]*)!)?(\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?|\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3})|\s*("(?:[^"]|"")*")|\s*(\d+\.?\d*(?:[eE][+-]?\d+)?%?)|\s*([A-Za-z_][\w.]*)\s*\(|\s*(TRUE|FALSE)\b|\s*(<>|>=|<=|[-+*/^&=<>%(),;:])|\s*([A-Za-z_][\w.]*)/gy;
    let m; f = f.replace(/^=/, "");
    while (re.lastIndex < f.length && (m = re.exec(f))) {
      if (m[2]) t.push({ k: "ref", sheet: m[1] ? m[1].replace(/^'|'$/g, "").replace(/''/g, "'") : null, v: m[2].replace(/\$/g, "").toUpperCase() });
      else if (m[3]) t.push({ k: "str", v: m[3].slice(1, -1).replace(/""/g, '"') });
      else if (m[4]) t.push({ k: "num", v: m[4] });
      else if (m[5]) t.push({ k: "fn", v: m[5].toUpperCase() });
      else if (m[6]) t.push({ k: "bool", v: m[6] });
      else if (m[7]) t.push({ k: "op", v: m[7] === ";" ? "," : m[7] });
      else if (m[8]) t.push({ k: "name", v: m[8] });
      if (re.lastIndex === m.index) break;
    }
    if (re.lastIndex < f.replace(/\s+$/, "").length) throw new Error("unparsed");
    return t;
  }
  function parse(tokens) {
    let i = 0; const peek = () => tokens[i], next = () => tokens[i++];
    const PREC = { "=": 1, "<>": 1, "<": 1, ">": 1, "<=": 1, ">=": 1, "&": 2, "+": 3, "-": 3, "*": 4, "/": 4, "^": 5 };
    function primary() {
      const t = next(); if (!t) throw new Error("end");
      if (t.k === "op" && (t.v === "-" || t.v === "+")) return { k: "neg", v: t.v, a: primary() };
      if (t.k === "op" && t.v === "(") { const e = expr(0); if (next()?.v !== ")") throw new Error("paren"); return e; }
      if (t.k === "fn") { const args = []; if (peek()?.v !== ")") { do { if (peek()?.v === "," || peek()?.v === ")") args.push({ k: "empty" }); else args.push(expr(0)); } while (peek()?.v === "," && next()); } if (next()?.v !== ")") throw new Error("fn"); return postfix({ k: "fn", v: t.v, args }); }
      return postfix(t);
    }
    const postfix = (n) => { if (peek()?.v === "%") { next(); return { k: "pct", a: n }; } return n; };
    function expr(min) { let left = primary(); for (;;) { const t = peek(); if (!t || t.k !== "op" || PREC[t.v] === undefined || PREC[t.v] < min) break; next(); const right = expr(PREC[t.v] + (t.v === "^" ? 0 : 1)); left = { k: "bin", v: t.v, a: left, b: right }; } return left; }
    const e = expr(0); if (i < tokens.length) throw new Error("trailing"); return e;
  }
  // ctx: { headerRow, colNames: {c: name}, dataFrom, dataTo, sheetName }
  function refWords(t, ctx, cellR) {
    const where = t.sheet && t.sheet !== ctx.sheetName ? ` on the ${q(t.sheet)} sheet` : "";
    const other = !!where, oc = other && ctx.others && ctx.others[t.sheet];
    if (oc && t.v.includes(":")) { const [a, b] = t.v.split(":"), pa = a.match(/^([A-Z]+)(\d*)$/), pb = b.match(/^([A-Z]+)(\d*)$/);
      if (pa && pb && pa[1] === pb[1] && oc[colIdx(pa[1])]) return `the ${q(oc[colIdx(pa[1])])} column${where}${pa[2] ? ` (rows ${pa[2]} to ${pb[2]})` : ""}`; }
    if (t.v.includes(":")) {
      const [a, b] = t.v.split(":");
      const pa = a.match(/^([A-Z]+)(\d*)$/), pb = b.match(/^([A-Z]+)(\d*)$/);
      if (!pa[2]) { const ca = colIdx(pa[1]), cb = colIdx(pb[1]); const nm = !other && ca === cb && ctx.colNames[ca]; return nm ? `the whole ${q(nm)} column${where}` : `columns ${pa[1]} to ${pb[1]}${where}`; }
      const ca = colIdx(pa[1]), cb = colIdx(pb[1]), ra = +pa[2], rb = +pb[2];
      if (ca === cb && !other && ctx.colNames[ca]) return `the ${q(ctx.colNames[ca])} values in rows ${ra} to ${rb}`;
      if (ra === rb && !other && ra - 1 >= ctx.dataFrom && ra - 1 <= ctx.dataTo) { const names = []; for (let c = ca; c <= cb; c++) if (ctx.colNames[c]) names.push(q(ctx.colNames[c])); if (names.length === cb - ca + 1 && names.length <= 4) return `${list(names)} in row ${ra}`; }
      return `cells ${a} to ${b}${where}`;
    }
    const m = t.v.match(/^([A-Z]+)(\d+)$/); if (!m) return t.v; const c = colIdx(m[1]), r = +m[2] - 1;
    if (!other && ctx.colNames[c] && r >= ctx.dataFrom && r <= ctx.dataTo) return r === cellR ? q(ctx.colNames[c]) : `${q(ctx.colNames[c])} in row ${r + 1}`;
    if (!other && ctx.labels && ctx.labels[t.v]) return `${t.v} (${q(ctx.labels[t.v])})`;
    return `cell ${t.v}${where}`;
  }
  const OPW = { "+": "plus", "-": "minus", "*": "×", "/": "÷", "^": "to the power of", "&": "joined with", "=": "is", "<>": "is not", "<": "is less than", ">": "is more than", "<=": "is at most", ">=": "is at least" };
  function words(n, ctx, cellR) {
    const W = (x) => words(x, ctx, cellR), A = n.args || [];
    switch (n.k) {
      case "ref": return refWords(n, ctx, cellR);
      case "num": return n.v.endsWith("%") ? n.v : fmtN(+n.v);
      case "str": return n.v === "" ? "blank" : q(n.v);
      case "bool": return n.v;
      case "name": return q(n.v);
      case "empty": return "nothing";
      case "pct": return `${W(n.a)} percent`;
      case "neg": return n.v === "-" ? `minus ${W(n.a)}` : W(n.a);
      case "bin": { const a = W(n.a), b = W(n.b); const wrap = (x, s) => (x.k === "bin" && ["+", "-"].includes(x.v) && ["*", "/"].includes(n.v) ? `(${s})` : s); return `${wrap(n.a, a)} ${OPW[n.v] || n.v} ${wrap(n.b, b)}`; }
      case "fn": {
        const f = n.v.replace(/^_XLFN\./, ""), a = A.map(W);
        const crit = (x) => { if (x.k === "str") { const m = x.v.match(/^(<>|>=|<=|>|<|=)(.*)$/); return m ? `${OPW[m[1]]} ${q(m[2])}` : `equal to ${q(x.v)}`; } return `equal to ${W(x)}`; };
        switch (f) {
          case "SUM": return `the total of ${list(a)}`;
          case "AVERAGE": return `the average of ${list(a)}`;
          case "MIN": return `the smallest of ${list(a)}`;
          case "MAX": return `the largest of ${list(a)}`;
          case "COUNT": return `how many numbers are in ${list(a)}`;
          case "COUNTA": return `how many cells are filled in ${list(a)}`;
          case "COUNTBLANK": return `how many cells are empty in ${list(a)}`;
          case "ROUND": return `${a[0]}, rounded to ${A[1] ? a[1] : 0} decimal place${a[1] === "1" ? "" : "s"}`;
          case "ROUNDUP": return `${a[0]}, rounded up`;
          case "ROUNDDOWN": return `${a[0]}, rounded down`;
          case "INT": return `${a[0]} without the decimals`;
          case "ABS": return `${a[0]} (ignoring minus signs)`;
          case "IF": return `if ${a[0]}, then ${a[1] ?? "TRUE"}, otherwise ${A[2] ? a[2] : "FALSE"}`;
          case "IFS": { const parts = []; for (let k = 0; k + 1 < a.length; k += 2) parts.push(`if ${a[k]} then ${a[k + 1]}`); return parts.join("; ") ; }
          case "IFERROR": return `${a[0]} (or ${a[1]} if that gives an error)`;
          case "AND": return list(a).replace(/, ([^,]*)$/, " and $1").replace(/ and and /, " and ");
          case "OR": return a.join(" or ");
          case "NOT": return `not (${a[0]})`;
          case "SUMIF": return `the total of ${A[2] ? a[2] : a[0]} where ${a[0]} is ${crit(A[1])}`;
          case "SUMIFS": { const conds = []; for (let k = 1; k + 1 < A.length; k += 2) conds.push(`${a[k]} is ${crit(A[k + 1])}`); return `the total of ${a[0]} where ${conds.join(" and ")}`; }
          case "COUNTIF": return `how many of ${a[0]} are ${crit(A[1])}`;
          case "COUNTIFS": { const conds = []; for (let k = 0; k + 1 < A.length; k += 2) conds.push(`${a[k]} is ${crit(A[k + 1])}`); return `how many rows have ${conds.join(" and ")}`; }
          case "AVERAGEIF": return `the average of ${A[2] ? a[2] : a[0]} where ${a[0]} is ${crit(A[1])}`;
          case "VLOOKUP": return `looks up ${a[0]} in the first column of ${a[1]} and gives back what is in column ${a[2]} of that table${A[3] && /FALSE|^0$/.test(A[3].v) ? " (exact match only)" : ""}`;
          case "HLOOKUP": return `looks up ${a[0]} in the top row of ${a[1]} and gives back row ${a[2]}`;
          case "XLOOKUP": return `finds ${a[0]} in ${a[1]} and gives back the matching value from ${a[2]}${A[3] ? `, or ${a[3]} if it isn't found` : ""}`;
          case "INDEX": return A[0] && A[1] && A[1].k === "fn" && A[1].v === "MATCH" ? `the value in ${a[0]} on the same row where ${words(A[1].args[0], ctx, cellR)} is found in ${words(A[1].args[1], ctx, cellR)}` : `the value at position ${a.slice(1).join(", ")} in ${a[0]}`;
          case "MATCH": return `the position of ${a[0]} in ${a[1]}`;
          case "TODAY": return "today's date";
          case "NOW": return "the date and time right now";
          case "DATE": return `the date ${a[2]}/${a[1]}/${a[0]}`;
          case "YEAR": case "MONTH": case "DAY": return `the ${f.toLowerCase()} of ${a[0]}`;
          case "DATEDIF": return `the time between ${a[0]} and ${a[1]} (in ${a[2]})`;
          case "CONCAT": case "CONCATENATE": case "TEXTJOIN": return `${list(a)} joined together`;
          case "LEFT": return `the first ${A[1] ? a[1] : 1} character(s) of ${a[0]}`;
          case "RIGHT": return `the last ${A[1] ? a[1] : 1} character(s) of ${a[0]}`;
          case "LEN": return `how many characters are in ${a[0]}`;
          case "UPPER": case "LOWER": case "PROPER": case "TRIM": return `${a[0]} tidied up (${f.toLowerCase()})`;
          case "TEXT": return `${a[0]} written in the format ${a[1]}`;
          case "SUMPRODUCT": return `each value in ${list(a, 3)} multiplied together, then all added up`;
          case "PRODUCT": return `${list(a)} multiplied together`;
          case "MEDIAN": return `the middle value of ${list(a)}`;
          case "MODE": case "MODE.SNGL": return `the most common value in ${list(a)}`;
          case "UNIQUE": return `the list of different values in ${a[0]}`;
          case "FILTER": return `the rows of ${a[0]} where ${a[1]}`;
          case "SORT": return `${a[0]}, sorted`;
          case "PMT": return `the regular payment on a loan (rate ${a[0]}, ${a[1]} payments, amount ${a[2]})`;
          default: return `${f}(${a.join(", ")})`;
        }
      }
    }
    return "";
  }
  function explainFormula(f, ctx, cellR) {
    try { const s = words(parse(tokenize(f)), ctx, cellR); return s.charAt(0).toUpperCase() + s.slice(1); }
    catch { return "Calculates " + f.replace(/\$?([A-Z]{1,3})\$?(\d+)/g, (m, c, r) => { const ci = colIdx(c), ri = +r - 1; return ctx.colNames[ci] && ri >= ctx.dataFrom && ri <= ctx.dataTo ? `[${ctx.colNames[ci]}${ri === cellR ? "" : " row " + r}]` : m; }); }
  }
  // same formula copied down a column → one pattern
  const pattern = (f, r, c) => f.replace(/(\$?)([A-Z]{1,3})(\$?)(\d+)/g, (m, dc, col, dr, row) => `${dc ? col : "C[" + (colIdx(col) - c) + "]"}${dr ? row : "R[" + (+row - 1 - r) + "]"}`);

  // ---------- understanding one sheet ----------
  const RX = {
    money: /amount|price|cost|total|₦|naira|ngn|salary|wage|pay|revenue|income|sales?\b|expense|spent|profit|balance|debt|owe|paid|budget|fee|value|loan|rent|tax|vat|discount|charge|selling|buying/i,
    pct: /%|percent|rate|margin|share|growth/i,
    id: /^(s\/?n|s\.?\s?no\.?|no\.?|#|id|code|ref|serial|item\s?no|invoice\s?no|receipt\s?no)\b/i,
    date: /date|day|time|period|month|week|year|dob|deadline|due/i,
    qty: /qty|quantity|units?|pcs|pieces|count|no\.? ?of|bags?|cartons?|stock|sold|bought|kg|litres?|volume/i,
    name: /name|customer|client|staff|employee|student|supplier|vendor|person|member|buyer|seller/i,
    item: /item|product|goods|description|particular|detail|service|food|menu/i,
    cat: /categor|type|group|class|dept|department|section|status|method|mode|channel|branch|location|gender|grade|level|unit/i,
    phone: /phone|tel|mobile|whatsapp|contact/i, email: /e-?mail/i,
  };
  const isPhone = (s) => /^(\+?234|0)?[789][01]\d{8}$/.test(String(s).replace(/[\s-]/g, ""));
  const isEmail = (s) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(String(s).trim());

  function profile(sh, others) {
    const P = { name: sh.name, hidden: sh.hidden, truncated: sh.truncated, merges: sh.merges, nR: sh.nR, nC: sh.nC };
    const C = sh.cells, filledRow = (r) => (C[r] || []).filter((x) => x && !blank(x.v)).length;
    let minR = -1, maxR = -1, minC = Infinity, maxC = -1;
    for (let r = 0; r < C.length; r++) for (let c = 0; c < (C[r] || []).length; c++) if (C[r][c] && !blank(C[r][c].v)) { if (minR < 0) minR = r; maxR = r; minC = Math.min(minC, c); maxC = Math.max(maxC, c); }
    P.empty = minR < 0; if (P.empty) { P.columns = []; P.formulas = []; P.groups = []; P.layout = []; P.issues = []; P.notes = []; P.totals = []; P.dataRows = []; return P; }
    Object.assign(P, { minR, maxR, minC, maxC, used: `${addr(minR, minC)}:${addr(maxR, maxC)}` });
    // header row: first row (within the top 15) that is mostly text labels and has data under it
    let header = -1;
    for (let r = minR; r <= Math.min(maxR - 1, minR + 15); r++) {
      const row = (C[r] || []).filter((x) => x && !blank(x.v)); if (row.length < 2) continue;
      const texty = row.filter((x) => typeof x.v === "string" && isNaN(num(x.v)) && !x.f).length;
      if (texty >= row.length * 0.6 && filledRow(r + 1) + filledRow(r + 2) > 0) { header = r; break; }
    }
    P.header = header;
    const width = maxC - minC + 1;
    // row roles
    const roles = {}, dataRows = [], notes = [], totals = [], above = [];
    const firstTexts = (r) => (C[r] || []).filter((x) => x && typeof x.v === "string" && x.v.trim()).slice(0, 3).map((x) => x.v.trim());
    for (let r = minR; r <= maxR; r++) {
      const n = filledRow(r);
      if (r === header) { roles[r] = "header"; continue; }
      if (!n) { roles[r] = "blank"; continue; }
      if (header >= 0 && r < header) { roles[r] = "title"; above.push(r); continue; }
      const ft = firstTexts(r);
      const sumF = (C[r] || []).some((x) => x && x.f && /^(SUM|SUBTOTAL)\(/i.test(x.f.replace(/^=/, "")) && /\d+:[A-Z]+\$?\d+/i.test(x.f) && (() => { const m = x.f.match(/[A-Z]+\$?(\d+):[A-Z]+\$?(\d+)/i); return m && +m[2] - +m[1] >= 2; })());
      if (ft.some((t) => /^(grand\s*)?(sub)?totals?\b|^sum\b|^net\b|^balance\s*(c\/?f|b\/?f)?$/i.test(t)) || (sumF && n <= Math.max(3, width / 2))) { roles[r] = "total"; totals.push(r); continue; }
      if (n === 1 && width > 2) { const x = (C[r] || []).find((y) => y && !blank(y.v)); if (typeof x.v === "string" && isNaN(num(x.v)) && (x.v.length > 24 || filledRow(r - 1) === 0)) { roles[r] = "note"; notes.push({ r, text: x.v.trim() }); continue; } }
      roles[r] = "data"; dataRows.push(r);
    }
    P.roles = roles; P.dataRows = dataRows; P.totals = totals; P.notes = notes;
    P.titles = above.map((r) => ({ r, text: (C[r] || []).filter((x) => x && !blank(x.v)).map((x) => valueText(x.v)).join(" · ") }));
    const dataFrom = dataRows.length ? dataRows[0] : (header >= 0 ? header + 1 : minR), dataTo = dataRows.length ? dataRows[dataRows.length - 1] : maxR;
    P.dataFrom = dataFrom; P.dataTo = dataTo;
    // columns
    const colNames = {}, labels = {};
    for (let c = minC; c <= maxC; c++) { const h = header >= 0 ? C[header]?.[c] : null; if (h && !blank(h.v)) colNames[c] = valueText(h.v).replace(/\s+/g, " ").trim(); }
    // labels next to single values (e.g. "VAT rate" | 7.5%) for formulas that point at them
    for (let r = minR; r <= maxR; r++) if (roles[r] !== "header" && (header < 0 || roles[r] !== "data")) for (let c = minC; c < maxC; c++) { const a = C[r]?.[c], b = C[r]?.[c + 1]; if (a && typeof a.v === "string" && a.v.trim() && b && !blank(b.v) && !isNaN(num(b.v))) labels[addr(r, c + 1)] = a.v.trim().replace(/[:=]\s*$/, ""); }
    const ctx = { headerRow: header, colNames, labels, dataFrom, dataTo, sheetName: sh.name, others: others || {} };
    P.ctx = ctx;
    const cols = [];
    let emptyCols = 0;
    for (let c = minC; c <= maxC; c++) {
      const name = colNames[c] || "", vals = dataRows.map((r) => ({ r, x: C[r]?.[c] || null }));
      const filled = vals.filter((o) => o.x && !blank(o.x.v));
      if (!filled.length && !name) { emptyCols++; continue; }
      const K = { L: colName(c), c, name: name || `Column ${colName(c)}`, unnamed: !name, rows: vals.length, filled: filled.length, blanks: vals.length - filled.length };
      let nNum = 0, nDate = 0, nBool = 0, nText = 0, nErr = 0, nF = 0, nNumText = 0, money = false, pct = false;
      const nums = [], dates = [], texts = [];
      for (const o of filled) { const x = o.x, v = x.v;
        if (x.f) nF++;
        if (x.err) { nErr++; continue; }
        if (v instanceof Date) { nDate++; dates.push({ t: v.getTime(), r: o.r }); continue; }
        if (typeof v === "boolean") { nBool++; continue; }
        if (typeof v === "number") { nNum++; nums.push({ v, r: o.r }); if (x.w && /₦|NGN|\$|£|€/.test(x.w) || x.z && /₦|NGN|\[\$|"N"/.test(x.z)) money = true; if (x.w && /%$/.test(x.w) || x.z && /%/.test(x.z)) pct = true; continue; }
        const n = num(v); if (!isNaN(n)) { nNumText++; nums.push({ v: n, r: o.r }); if (/₦|NGN/.test(v)) money = true; if (/%$/.test(String(v).trim())) pct = true; continue; }
        nText++; texts.push({ s: String(v).trim(), r: o.r }); }
      K.nF = nF; K.nErr = nErr; K.numAsText = nNumText;
      const f = filled.length || 1;
      let type = "text";
      if (nDate / f >= 0.6) type = "date";
      else if ((nNum + nNumText) / f >= 0.6) type = "number";
      else if (nBool / f >= 0.6) type = "yesno";
      else if (texts.length && texts.filter((t) => /^(yes|no|y|n|true|false|paid|unpaid|done|pending|present|absent)$/i.test(t.s)).length / f >= 0.8 && new Set(texts.map((t) => t.s.toLowerCase())).size <= 4) type = "status";
      // numbers that are really dates (Excel serials) under a date heading
      if (type === "number" && RX.date.test(name) && nums.every((n) => n.v > 20000 && n.v < 80000)) { type = "date"; nums.forEach((n) => dates.push({ t: Math.round((n.v - 25569) * 864e5), r: n.r })); }
      K.type = type;
      if (type === "number") {
        const ints = nums.every((n) => Number.isInteger(n.v));
        if (RX.phone.test(name) || (ints && nums.length && nums.filter((n) => isPhone("0" + n.v) || isPhone(n.v)).length / nums.length > 0.8)) K.type = "phone";
        else if (RX.id.test(name) || (ints && nums.length > 2 && new Set(nums.map((n) => n.v)).size === nums.length && nums.every((n, i) => i === 0 || n.v === nums[i - 1].v + 1))) K.type = "id";
        else if (ints && /year/i.test(name) && nums.every((n) => n.v >= 1900 && n.v <= 2100)) K.type = "year";
        else if (pct || (RX.pct.test(name) && nums.every((n) => Math.abs(n.v) <= 1.5))) K.type = "percent";
        else if (money || RX.money.test(name)) K.type = "money";
        else K.type = RX.qty.test(name) ? "quantity" : "number";
      }
      if (K.type === "text") {
        const uniq = new Set(texts.map((t) => t.s.toLowerCase())).size;
        if (RX.email.test(name) || texts.filter((t) => isEmail(t.s)).length / (texts.length || 1) > 0.7) K.type = "email";
        else if (RX.phone.test(name) || texts.filter((t) => isPhone(t.s)).length / (texts.length || 1) > 0.7) K.type = "phone";
        else if (RX.name.test(name)) K.type = "name";
        else if (RX.item.test(name) && !RX.cat.test(name)) K.type = "item";
        else if (RX.cat.test(name) && uniq <= Math.max(3, texts.length * 0.7)) K.type = "category";
        else if (texts.length >= 6 && uniq <= Math.max(3, texts.length * 0.4) && uniq <= 25) K.type = "category";
        else if (texts.length && texts.reduce((t, x) => t + x.s.length, 0) / texts.length > 40) K.type = "longtext";
        else if (RX.item.test(name)) K.type = "item";
      }
      if (nums.length && ["money", "number", "quantity", "percent"].includes(K.type)) {
        const sum = nums.reduce((t, n) => t + n.v, 0), mn = nums.reduce((a, b) => (b.v < a.v ? b : a)), mx = nums.reduce((a, b) => (b.v > a.v ? b : a));
        Object.assign(K, { sum, avg: sum / nums.length, min: mn, max: mx, neg: nums.filter((n) => n.v < 0).length, zeros: nums.filter((n) => n.v === 0).length, count: nums.length });
        const s = [...nums].map((n) => n.v).sort((a, b) => a - b); K.median = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
      }
      if (dates.length) { const s = [...dates].sort((a, b) => a.t - b.t); K.dmin = s[0]; K.dmax = s[s.length - 1]; K.span = Math.round((K.dmax.t - K.dmin.t) / 864e5); }
      if (texts.length) { const m = {}; texts.forEach((t) => { const k = t.s.toLowerCase(); (m[k] ??= { s: t.s, n: 0 }).n++; }); K.top = Object.values(m).sort((a, b) => b.n - a.n); K.uniq = K.top.length; K.dupes = texts.length - K.uniq; }
      if (["id"].includes(K.type) && nums.length) { const seen = new Set(), d = []; nums.forEach((n) => { if (seen.has(n.v)) d.push(n); seen.add(n.v); }); K.idDupes = d; }
      K.samples = filled.slice(0, 4).map((o) => valueText(o.x.v));
      cols.push(K);
    }
    P.emptyCols = emptyCols;
    P.columns = cols;
    // formulas: every formula on the sheet, grouped when the same formula is copied down/across
    const formulas = [];
    for (let r = 0; r < C.length; r++) for (let c = 0; c < (C[r] || []).length; c++) { const x = C[r][c]; if (x && x.f) formulas.push({ r, c, a: addr(r, c), f: x.f.replace(/^=/, ""), v: x.v, err: x.err }); }
    P.formulas = formulas;
    const groups = [], byKey = {};
    for (const F of formulas) { const key = F.c + "|" + pattern(F.f, F.r, F.c) + "|" + (roles[F.r] === "data" ? "d" : F.r); let g = byKey[key];
      if (!g || g.last.r !== F.r - 1 && !(roles[F.r] === "data" && g.role === "data")) { g = byKey[key] = { c: F.c, role: roles[F.r] === "data" ? "data" : roles[F.r] || "other", cells: [], first: F }; groups.push(g); }
      g.cells.push(F); g.last = F; }
    groups.forEach((g) => { const F = g.first; g.range = g.cells.length > 1 ? `${g.cells[0].a} to ${g.cells[g.cells.length - 1].a}` : F.a; g.f = F.f; g.col = colNames[F.c] || null;
      g.words = explainFormula(F.f, ctx, F.r); g.errors = g.cells.filter((x) => x.err).length;
      const rowLabel = (C[F.r] || []).find((x) => x && typeof x.v === "string" && x.v.trim() && !x.f); g.label = g.role !== "data" && rowLabel ? rowLabel.v.trim() : null;
      if (g.role === "data" && g.cells.length > 1) g.words = g.words.replace(/^(.)/, (m) => m.toUpperCase()); });
    P.groups = groups;
    const shift = (f, dr) => f.replace(/(\$?)([A-Z]{1,3})(\$?)(\d+)/g, (m, dc, col, ar, row) => dc + col + ar + (ar ? row : +row + dr));
    const byCol = {}; groups.filter((g) => g.role === "data").forEach((g) => (byCol[g.c] ||= []).push(g));
    P.oddFormulas = [];
    const shape = (f) => f.replace(/\$?[A-Z]{1,3}\$?\d+/g, "R");
    Object.values(byCol).forEach((gs) => { if (gs.length < 2 || header < 0) return; const main = gs.reduce((a, b) => (b.cells.length > a.cells.length ? b : a)); if (main.cells.length < 3) return;
      gs.filter((g) => g !== main && shape(g.f) === shape(main.f)).forEach((g) => g.cells.forEach((F) => { g.odd = true; P.oddFormulas.push({ a: F.a, f: F.f, expect: shift(main.f, F.r - main.first.r), col: colNames[F.c] || colName(F.c) }); })); });
    cols.forEach((K) => { const gs = groups.filter((x) => x.c === K.c && x.role === "data"); if (gs.length) K.formula = gs.reduce((a, b) => (b.cells.length > a.cells.length ? b : a)); });
    // label + value sheets (e.g. "Total sales | 50,000")
    const kv = [];
    for (let r = minR; r <= maxR; r++) { const row = (C[r] || []).map((x, c) => ({ x, c })).filter((o) => o.x && !blank(o.x.v));
      if (row.length === 2 && typeof row[0].x.v === "string" && !row[0].x.f && row[1].c > row[0].c) { const v = row[1].x; kv.push({ r, label: row[0].x.v.trim().replace(/[:=]\s*$/, ""), a: addr(r, row[1].c), v: v.v, f: v.f ? v.f.replace(/^=/, "") : null, err: v.err, words: v.f ? explainFormula(v.f, ctx, r) : null }); } }
    const nonBlank = Object.values(roles).filter((x) => x !== "blank").length;
    P.kv = kv.length >= 2 && kv.length >= nonBlank * 0.5 && header < 0 ? kv : null;
    if (P.kv) { const t = []; for (let r = minR; r < kv[0].r; r++) { const row = (C[r] || []).filter((x) => x && !blank(x.v)); if (row.length === 1 && typeof row[0].v === "string") t.push(row[0].v.trim()); } P.kvTitle = t.join(" — "); }
    // what kind of sheet is it?
    const H = sh.name.toLowerCase() + " | " + cols.map((k) => k.name.toLowerCase()).join(" | "), has = (re) => re.test(H), T = (t) => cols.some((k) => k.type === t);
    let kind = "a table of records", kindKey = "generic";
    const guess = [
      ["payroll", /salary|wage|net pay|gross|paye|pension|allowance/, "a payroll (what each person is paid)"],
      ["attendance", /present|absent|attendance|time in|clock|check.?in/, "an attendance register"],
      ["results", /score|grade|exam|test|ca\b|subject|marks?|position|student/, "a results sheet (scores for each person)"],
      ["budget", /budget|actual|variance|forecast|plan(ned)?\b/, "a budget (what was planned against what happened)"],
      ["stock", /stock|inventory|opening|closing|reorder|balance qty|in stock|restock|qty in|qty out/, "a stock / inventory record"],
      ["invoice", /invoice|bill to|due date|subtotal|vat/, "an invoice or bill"],
      ["expenses", /expense|spent|spending|cost of|purchase|bought|supplier/, "an expense record (money going out)"],
      ["sales", /sales?|sold|revenue|customer|selling price|unit price|qty|quantity|item|product/, "a sales record (money coming in)"],
      ["debts", /owe|debt|debtor|creditor|balance due|outstanding|amount paid/, "a record of who owes money"],
      ["contacts", /phone|email|address|whatsapp/, "a contact list"],
      ["schedule", /time|venue|activity|task|deadline|due/, "a schedule or task list"],
    ];
    for (const [k, re, d] of guess) if (has(re) && !(k === "contacts" && (T("money") || T("quantity")))) { kind = d; kindKey = k; break; }
    if (kindKey === "generic" && !cols.length) kind = "a few loose cells";
    if (kindKey === "generic" && header < 0 && formulas.length > dataRows.length / 2) kind = "a calculation sheet";
    if (P.kv) { kind = "a summary of key figures"; kindKey = "summary"; }
    P.kind = kind; P.kindKey = kindKey;
    // issues worth checking
    const issues = [];
    cols.forEach((K) => {
      if (K.blanks && K.rows > 3 && K.blanks / K.rows >= 0.05 && K.type !== "longtext") issues.push({ lvl: K.blanks / K.rows > 0.4 ? "warn" : "info", t: `${q(K.name)} (column ${K.L}) is empty in ${plural(K.blanks, "row")}${K.blanks <= 8 ? ": rows " + dataRows.filter((r) => !C[r]?.[K.c] || blank(C[r][K.c].v)).map((r) => r + 1).join(", ") : ""}.` });
      if (K.numAsText && K.numAsText >= 1 && ["money", "number", "quantity", "percent"].includes(K.type)) issues.push({ lvl: "warn", t: `${plural(K.numAsText, "number")} in ${q(K.name)} ${K.numAsText === 1 ? "is" : "are"} typed as text, so Excel may leave ${K.numAsText === 1 ? "it" : "them"} out of totals.` });
      if (K.nErr && header >= 0) issues.push({ lvl: "bad", t: `${plural(K.nErr, "cell")} in ${q(K.name)} show${K.nErr === 1 ? "s" : ""} an error (like #DIV/0! or #REF!).` });
      if (K.neg && K.type === "money" && K.neg < K.count) issues.push({ lvl: "info", t: `${q(K.name)} has ${plural(K.neg, "negative amount")} (refunds, losses or mistakes?).` });
      if (K.idDupes && K.idDupes.length) issues.push({ lvl: "warn", t: `${q(K.name)} looks like a serial number, but ${list(K.idDupes.map((d) => fmtN(d.v)))} appear${K.idDupes.length === 1 ? "s" : ""} more than once.` });
      if (K.type === "money" && K.count > 6) { const big = K.max.v, others = K.avg * K.count - big; if (big > 8 * (others / (K.count - 1)) && big > 0) issues.push({ lvl: "info", t: `Row ${K.max.r + 1} has a much bigger ${q(K.name)} than the rest (${naira(big)}). Check it isn't a typing mistake.` }); }
      if (K.unnamed && K.filled) issues.push({ lvl: "info", t: `Column ${K.L} has values but no heading, so it's hard to tell what it means.` });
      if (K.top && K.type === "category") { const close = []; const seen = {}; K.top.forEach((t) => { const k = t.s.toLowerCase().replace(/[^a-z0-9]/g, ""); if (seen[k] && seen[k] !== t.s) close.push(`${q(seen[k])} / ${q(t.s)}`); else seen[k] = t.s; }); if (close.length) issues.push({ lvl: "info", t: `${q(K.name)} has the same thing written in different ways: ${list(close, 3)}.` }); }
    });
    // totals that don't match the rows above
    totals.forEach((r) => (C[r] || []).forEach((x, c) => { const K = cols.find((k) => k.c === c); if (!x || typeof x.v !== "number" || !K || K.sum === undefined || x.f) return; if (Math.abs(x.v - K.sum) > Math.max(1, Math.abs(K.sum) * 0.001)) issues.push({ lvl: "warn", t: `The total in ${addr(r, c)} (${fmtN(x.v)}) is typed in, and it doesn't match the rows above, which add up to ${fmtN(K.sum)}.` }); }));
    // duplicate rows
    const seenRows = {}, dupRows = []; dataRows.forEach((r) => { const k = (C[r] || []).map((x) => (x ? valueText(x.v) : "")).join("¦"); if (seenRows[k] !== undefined) dupRows.push([seenRows[k] + 1, r + 1]); else seenRows[k] = r; });
    if (dupRows.length) issues.push({ lvl: "warn", t: `${plural(dupRows.length, "row")} ${dupRows.length === 1 ? "is an exact copy" : "are exact copies"} of another row (${dupRows.slice(0, 4).map(([a, b]) => `row ${b} = row ${a}`).join(", ")}${dupRows.length > 4 ? "…" : ""}).` });
    if (P.kv) for (let i = issues.length - 1; i >= 0; i--) if (/no heading|is empty in/.test(issues[i].t)) issues.splice(i, 1);
    if (header < 0 && dataRows.length > 2 && !P.kv) issues.push({ lvl: "info", t: "There's no heading row, so columns are named by their letter (A, B, C…)." });
    if (sh.truncated) issues.push({ lvl: "info", t: `This sheet is very long. Only the first ${fmtN(MAX_ROWS)} rows were read.` });
    const ERRW = { "#DIV/0!": "it divides by zero or by an empty cell", "#REF!": "it points at a cell or sheet that was deleted", "#NAME?": "it uses a function name Excel doesn't recognise (often a typo)", "#VALUE!": "it mixes text with numbers", "#N/A": "it couldn't find what it was looking for", "#NUM!": "the numbers it works with are impossible", "#NULL!": "two ranges in it don't meet", "#CYCLE!": "it refers back to itself" };
    groups.filter((g) => g.errors).forEach((g) => { const code = String(g.cells.find((x) => x.err).v || "").toUpperCase(), kvl = P.kv && P.kv.find((k) => k.a === g.first.a);
      issues.push({ lvl: "bad", t: `The formula in ${g.range}${kvl ? ` (${q(kvl.label)})` : g.label ? ` (${q(g.label)})` : ""} shows ${code || "an error"}${ERRW[code] ? ": " + ERRW[code] : ""}. Formula: =${g.f}.` }); });
    (P.oddFormulas || []).slice(0, 6).forEach((o) => issues.push({ lvl: "warn", t: `${o.a} has a different formula from the rest of ${q(o.col)}: =${o.f} instead of =${o.expect}. It may be using the wrong row.` }));
    P.issues = issues;
    // layout, top to bottom
    const layout = [];
    P.titles.forEach((t) => layout.push({ rows: `Row ${t.r + 1}`, what: "Title or note", text: t.text }));
    if (header >= 0) layout.push({ rows: `Row ${header + 1}`, what: "Column headings", text: list(cols.map((k) => k.name), 12) });
    if (dataRows.length) layout.push({ rows: dataRows.length > 1 ? `Rows ${dataRows[0] + 1} to ${dataRows[dataRows.length - 1] + 1}` : `Row ${dataRows[0] + 1}`, what: "The data", text: `${plural(dataRows.length, "row")} of records` });
    totals.forEach((r) => layout.push({ rows: `Row ${r + 1}`, what: "Totals", text: (C[r] || []).filter((x) => x && !blank(x.v)).map((x) => valueText(x.v)).slice(0, 6).join(" · ") }));
    notes.forEach((n) => layout.push({ rows: `Row ${n.r + 1}`, what: "Note", text: n.text }));
    if (sh.merges.length) layout.push({ rows: "Merged cells", what: `${plural(sh.merges.length, "group")} of cells joined into one`, text: list(sh.merges, 6) });
    P.layout = P.kv ? [...(P.kvTitle ? [{ rows: "Top", what: "Title", text: P.kvTitle }] : []), ...P.kv.map((k) => ({ rows: `Row ${k.r + 1}`, what: k.label, text: k.err ? "shows an error" : valueText(k.v) + (k.f ? "  ·  formula" : "") }))] : layout;
    // a sentence for every column
    cols.forEach((K) => (K.say = sayColumn(K, P)));
    return P;
  }
  const PRICE = /price|rate|unit\s?cost|per\s/i;
  const mainMoney = (cols) => { const m = cols.filter((k) => k.type === "money" && k.count); return m.find((k) => /total|amount|value|sales|revenue|paid/i.test(k.name) && !PRICE.test(k.name)) || m.find((k) => k.formula) || m.find((k) => !PRICE.test(k.name)) || null; };
  const TYPE_LABEL = { money: "Money", number: "Number", quantity: "Quantity", percent: "Percentage", id: "Serial / ID", year: "Year", date: "Date", text: "Text", item: "Items", name: "Names", category: "Category", status: "Status", yesno: "Yes / no", email: "Email", phone: "Phone", longtext: "Notes" };
  function sayColumn(K, P) {
    const n = q(K.name), s = [];
    const fN = (v) => (K.type === "money" ? naira(v) : K.type === "percent" ? fmtN(v <= 1.5 ? v * 100 : v, 1) + "%" : fmtN(v));
    switch (K.type) {
      case "money": s.push(`${n} holds amounts of money.`); if (K.count && PRICE.test(K.name)) { s.push(`Prices go from ${naira(K.min.v)} (row ${K.min.r + 1}) to ${naira(K.max.v)} (row ${K.max.r + 1}), averaging **${naira(K.avg)}**.`); break; } if (K.count) s.push(`Together they come to **${naira(K.sum)}**. The average is ${naira(K.avg)}; the smallest is ${naira(K.min.v)} (row ${K.min.r + 1}) and the biggest is ${naira(K.max.v)} (row ${K.max.r + 1}).`); break;
      case "quantity": case "number": s.push(`${n} holds ${K.type === "quantity" ? "quantities (how many)" : "numbers"}.`); if (K.count) s.push(`They add up to **${fmtN(K.sum)}**, an average of ${fmtN(K.avg)} per row. They range from ${fmtN(K.min.v)} (row ${K.min.r + 1}) to ${fmtN(K.max.v)} (row ${K.max.r + 1}).`); break;
      case "percent": s.push(`${n} holds percentages.`); if (K.count) s.push(`They range from ${fN(K.min.v)} to ${fN(K.max.v)}, averaging ${fN(K.avg)}.`); break;
      case "id": s.push(`${n} numbers each row (a serial number or ID) so rows can be told apart.`); break;
      case "year": s.push(`${n} holds years.`); break;
      case "date": s.push(`${n} holds dates.`); if (K.dmin) s.push(K.span ? `They run from **${dstr(K.dmin.t)}** to **${dstr(K.dmax.t)}** (${plural(K.span, "day")}).` : `All on ${dstr(K.dmin.t)}.`); break;
      case "category": s.push(`${n} sorts the rows into ${plural(K.uniq, "group")}.`); if (K.top) s.push(`Most common: ${list(K.top.slice(0, 4).map((t) => `${q(t.s)} (${t.n})`))}.`); break;
      case "status": s.push(`${n} marks each row with a status.`); if (K.top) s.push(`${list(K.top.map((t) => `${q(t.s)}: ${t.n}`))}.`); break;
      case "yesno": s.push(`${n} is a yes/no (TRUE/FALSE) column.`); break;
      case "name": s.push(`${n} lists people or businesses.`); if (K.top) s.push(`${plural(K.uniq, "different name")}${K.dupes ? `; some appear more than once (${list(K.top.filter((t) => t.n > 1).slice(0, 3).map((t) => `${q(t.s)} ×${t.n}`))})` : ""}.`); break;
      case "item": s.push(`${n} says what each row is about.`); if (K.top) s.push(`${plural(K.uniq, "different entry", "different entries")}${K.top[0].n > 1 ? `; the most frequent is ${q(K.top[0].s)} (${K.top[0].n} times)` : ""}.`); break;
      case "email": s.push(`${n} holds email addresses.`); break;
      case "phone": s.push(`${n} holds phone numbers.`); break;
      case "longtext": s.push(`${n} holds notes or descriptions.`); break;
      default: s.push(`${n} holds text.`); if (K.top) s.push(`${plural(K.uniq, "different value")}${K.top[0].n > 1 ? `; the most common is ${q(K.top[0].s)} (${K.top[0].n} times)` : ""}.`);
    }
    if (K.formula) s.push(`It's **worked out by a formula**: ${K.formula.words.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase())}.`);
    if (K.blanks) s.push(`${plural(K.blanks, "row")} left empty.`);
    return s.join(" ");
  }

  function profileAll(sheets) {
    const others = {};
    sheets.forEach((sh) => { const C = sh.cells; for (let r = 0; r < Math.min(16, C.length); r++) { const row = (C[r] || []).filter((x) => x && !blank(x.v)); if (row.length >= 2 && row.filter((x) => typeof x.v === "string" && !x.f).length >= row.length * 0.6) { const m = {}; (C[r] || []).forEach((x, c) => { if (x && typeof x.v === "string" && x.v.trim()) m[c] = x.v.trim(); }); others[sh.name] = m; break; } } });
    return sheets.map((sh) => profile(sh, others));
  }
  // ---------- the whole file, in words ----------
  function overview(fileName, profiles) {
    const used = profiles.filter((p) => !p.empty), lines = [];
    if (profiles.length > 1) lines.push(`**${fileName}** has ${plural(profiles.length, "sheet")} (tabs): ${list(profiles.map((p) => `${q(p.name)}${p.empty ? " (empty)" : p.hidden ? " (hidden)" : ""}`), 10)}.`);
    used.forEach((p) => lines.push(sheetStory(p, profiles.length > 1)));
    const links = []; used.forEach((p) => p.formulas.forEach((F) => { const m = F.f.match(/'([^']+)'!|([A-Za-z_][\w.]*)!/g); if (m) m.forEach((x) => { const nm = x.replace(/^'|'?!$/g, ""); if (nm !== p.name && !links.some((l) => l[0] === p.name && l[1] === nm)) links.push([p.name, nm]); }); }));
    if (links.length) lines.push(`Some sheets pull numbers from others: ${list(links.map(([a, b]) => `${q(a)} uses figures from ${q(b)}`), 5)}.`);
    return lines;
  }
  function sheetStory(p, multi) { const a = storyOf(p, multi); return a.join(" "); }
  function storyOf(p, multi) {
    const s = [], C = p.columns, money = C.filter((k) => k.type === "money" && k.count), dates = C.find((k) => k.type === "date" && k.dmin), who = C.find((k) => ["name", "item"].includes(k.type)), cat = C.find((k) => k.type === "category");
    s.push(`${multi ? `The ${q(p.name)} sheet` : "This sheet"} looks like **${p.kind}**.`);
    if (p.kv) { s.push(`It lists ${plural(p.kv.length, "figure")}: ${list(p.kv.map((k) => `**${k.label}** ${k.err ? "(shows an error)" : "= " + valueText(k.v)}${k.words ? ` (${k.words.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase())})` : ""}`), 8)}.`);
      if (p.kvTitle) s.splice(1, 0, `Its title is ${q(p.kvTitle)}.`);
      s.push(p.issues.length ? `There ${p.issues.length === 1 ? "is **1 thing**" : `are **${p.issues.length} things**`} worth checking (see below).` : "Nothing looks wrong with it."); return s; }
    if (p.header >= 0) s.push(`The headings are in row ${p.header + 1}, and under them ${p.dataRows.length === 1 ? "is **1 row**" : `are **${fmtN(p.dataRows.length)} rows**`} of data across ${plural(C.length, "column")}: ${list(C.map((k) => q(k.name)), 8)}.`);
    else s.push(`It has ${plural(p.dataRows.length, "row")} with no heading row.`);
    if (p.titles.length) s.push(`At the top it says ${q(p.titles.map((t) => t.text).join(" — ").slice(0, 120))}.`);
    if (dates) s.push(`The records run from **${dstr(dates.dmin.t)}** to **${dstr(dates.dmax.t)}**.`);
    if (who && who.top) s.push(`${q(who.name)} has ${plural(who.uniq, "different entry", "different entries")}${who.top[0].n > 1 ? `, and ${q(who.top[0].s)} comes up most (${who.top[0].n} times)` : ""}.`);
    money.slice(0, 3).forEach((k) => s.push(PRICE.test(k.name) ? `${q(k.name)} goes from ${naira(k.min.v)} to ${naira(k.max.v)} (average **${naira(k.avg)}**).` : `${q(k.name)} adds up to **${naira(k.sum)}** (average ${naira(k.avg)} per row${k.formula ? ", worked out by formula" : ""}).`));
    if (cat && cat.top) s.push(`Rows are grouped by ${q(cat.name)}: ${list(cat.top.slice(0, 4).map((t) => `${q(t.s)} (${t.n})`))}.`);
    const fGroups = p.columns.filter((k) => k.formula).map((k) => k.formula), fOther = p.groups.filter((g) => g.role !== "data");
    if (p.formulas.length) s.push(`There ${p.formulas.length === 1 ? "is **1 formula**" : `are **${fmtN(p.formulas.length)} formulas**`}${fGroups.length ? `; ${list(fGroups.map((g) => `${q(g.col || "column " + colName(g.c))} is calculated as ${g.words.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase())}`), 3)}` : ""}.`);
    if (p.totals.length) s.push(`${p.totals.length === 1 ? `Row ${p.totals[0] + 1} is a totals row` : `Rows ${list(p.totals.map((r) => r + 1))} are totals rows`}.`);
    if (fOther.length && !p.totals.length) s.push(`Other formulas: ${list(fOther.slice(0, 3).map((g) => `${g.range}${g.label ? ` (${q(g.label)})` : ""}`))}.`);
    if (p.notes.length) s.push(`${p.notes.length === 1 ? "There's a note" : "There are notes"} on the sheet: ${list(p.notes.map((n) => q(n.text.length > 90 ? n.text.slice(0, 88).replace(/\s+\S*$/, "") + "…" : n.text)), 3)}.`);
    if (p.issues.length) s.push(`There ${p.issues.length === 1 ? "is **1 thing**" : `are **${p.issues.length} things**`} worth checking (see below).`);
    else s.push("Nothing looks wrong with it.");
    return s;
  }
  // compact text version of everything, for Deckly AI
  function forAI(fileName, profiles, sheets) {
    let out = `FILE: ${fileName}\n`;
    profiles.forEach((p, i) => {
      out += `\n=== SHEET ${q(p.name)}${p.hidden ? " (hidden)" : ""} ===\n`;
      if (p.empty) { out += "(empty)\n"; return; }
      out += `Looks like: ${p.kind}. Used range ${p.used}. Header row: ${p.header >= 0 ? p.header + 1 : "none"}. Data rows: ${p.dataRows.length}.\n`;
      p.layout.forEach((l) => (out += `- ${l.rows}: ${l.what}${l.text ? " — " + l.text : ""}\n`));
      if (p.kv) { out += "KEY FIGURES:\n"; p.kv.forEach((k) => (out += `- ${k.label} (${k.a}) = ${k.err ? "ERROR" : valueText(k.v)}${k.f ? ` [=${k.f} → ${k.words}]` : ""}\n`)); }
      out += "COLUMNS:\n"; p.columns.forEach((k) => (out += `- ${k.L} ${q(k.name)} [${TYPE_LABEL[k.type]}]: ${k.say.replace(/\*\*/g, "")}\n`));
      if (p.groups.length) { out += "FORMULAS:\n"; p.groups.slice(0, 40).forEach((g) => (out += `- ${g.range}: =${g.f} → ${g.words}\n`)); }
      if (p.issues.length) { out += "ISSUES:\n"; p.issues.forEach((x) => (out += `- ${x.t}\n`)); }
      const C = sheets[i].cells, rows = [];
      for (let r = p.minR; r <= p.maxR && rows.join("\n").length < 5000; r++) { const row = C[r] || []; if (!row.some((x) => x && !blank(x.v))) continue; rows.push(`${r + 1}: ` + row.slice(p.minC, p.maxC + 1).map((x) => (x ? valueText(x.v) : "")).join(" | ")); }
      out += `CELLS (row: values)${rows.length < p.maxR - p.minR + 1 ? ", first rows only" : ""}:\n${rows.join("\n")}\n`;
    });
    return out.slice(0, 15500);
  }
  return { storyOf, mainMoney, fromWorkbook, fromTallyo, profile, profileAll, overview, forAI, explainFormula, TYPE_LABEL, colName, addr, valueText, naira, fmtN, dstr, blank };
})();
