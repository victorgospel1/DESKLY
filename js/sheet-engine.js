/* BizSuite spreadsheet engine: cell references, ranges and formulas.
   Safe recursive-descent parser (never uses eval). */
(function () {
  const colName = (i) => { let s = ""; i += 1; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const colIndex = (s) => { let n = 0; for (const ch of s.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };
  const refName = (c, r) => colName(c) + (r + 1);
  const parseRef = (ref) => { const m = /^\$?([A-Za-z]{1,2})\$?(\d{1,5})$/.exec(ref); return m ? { c: colIndex(m[1]), r: parseInt(m[2], 10) - 1 } : null; };

  class FErr { constructor(code) { this.code = code; } toString() { return this.code; } }
  const isErr = (x) => x instanceof FErr;

  // ---------- tokenizer ----------
  function tokenize(src) {
    const out = []; let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"') { let j = i + 1, s = ""; while (j < src.length && src[j] !== '"') s += src[j++]; if (src[j] !== '"') throw new FErr("#ERR!"); out.push({ t: "str", v: s }); i = j + 1; continue; }
      const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));
      if (num) { out.push({ t: "num", v: parseFloat(num[0]) }); i += num[0].length; continue; }
      const word = /^\$?[A-Za-z_][A-Za-z0-9_.$]*/.exec(src.slice(i));
      if (word) {
        const w = word[0]; i += w.length;
        if (src[i] === ":" ) { const w2 = /^\$?[A-Za-z]{1,2}\$?\d{1,5}/.exec(src.slice(i + 1)); if (w2 && parseRef(w)) { out.push({ t: "range", a: w, b: w2[0] }); i += 1 + w2[0].length; continue; } }
        if (parseRef(w) && src[i] !== "(") out.push({ t: "ref", v: w });
        else if (/^(TRUE|FALSE)$/i.test(w)) out.push({ t: "bool", v: w.toUpperCase() === "TRUE" });
        else out.push({ t: "name", v: w.toUpperCase() });
        continue;
      }
      const two = src.slice(i, i + 2);
      if (["<=", ">=", "<>"].includes(two)) { out.push({ t: "op", v: two }); i += 2; continue; }
      if ("+-*/^&=<>(),%;".includes(ch)) { out.push({ t: ch === ";" ? "op" : "op", v: ch === ";" ? "," : ch }); i++; continue; }
      throw new FErr("#ERR!");
    }
    return out;
  }

  // ---------- coercion ----------
  function toNum(x) {
    if (isErr(x)) throw x;
    if (Array.isArray(x)) throw new FErr("#VALUE!");
    if (x === "" || x === null || x === undefined) return 0;
    if (typeof x === "boolean") return x ? 1 : 0;
    if (typeof x === "number") return x;
    const n = parseNumber(x); if (n === null) throw new FErr("#VALUE!"); return n;
  }
  function parseNumber(s) {
    if (typeof s === "number") return s;
    const t = String(s).trim().replace(/^₦/, "").replace(/,/g, "");
    if (t === "") return null;
    if (/^-?\d+(\.\d+)?%$/.test(t)) return parseFloat(t) / 100;
    if (/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return parseFloat(t);
    return null;
  }
  const toStr = (x) => { if (isErr(x)) throw x; if (Array.isArray(x)) throw new FErr("#VALUE!"); if (typeof x === "boolean") return x ? "TRUE" : "FALSE"; return x === undefined || x === null ? "" : String(x); };
  const toBool = (x) => { if (typeof x === "boolean") return x; if (typeof x === "string") { if (/^true$/i.test(x)) return true; if (/^false$/i.test(x)) return false; } return toNum(x) !== 0; };
  const flat = (args) => args.flatMap((a) => (Array.isArray(a) ? a : [a]));
  const nums = (args, strict) => flat(args).filter((x) => { if (isErr(x)) throw x; return typeof x === "number" || (!strict && typeof x === "boolean"); }).map(Number);

  function criteria(c) {
    if (typeof c === "number") return (x) => toNumSafe(x) === c;
    const m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(c)); const op = m[1] || "=", rhs = m[2]; const rn = parseNumber(rhs);
    return (x) => {
      const xn = toNumSafe(x);
      if (rn !== null && xn !== null) { switch (op) { case "=": return xn === rn; case "<>": return xn !== rn; case "<": return xn < rn; case ">": return xn > rn; case "<=": return xn <= rn; case ">=": return xn >= rn; } }
      const a = String(x ?? "").toLowerCase(), b = rhs.toLowerCase();
      return op === "<>" ? a !== b : op === "=" ? a === b : false;
    };
  }
  function toNumSafe(x) { if (typeof x === "number") return x; const n = parseNumber(x); return n; }

  const FN = {
    SUM: (a) => nums(a).reduce((s, x) => s + x, 0),
    AVERAGE: (a) => { const n = nums(a); if (!n.length) throw new FErr("#DIV/0!"); return n.reduce((s, x) => s + x, 0) / n.length; },
    MIN: (a) => { const n = nums(a); return n.length ? Math.min(...n) : 0; },
    MAX: (a) => { const n = nums(a); return n.length ? Math.max(...n) : 0; },
    COUNT: (a) => nums(a, true).length,
    COUNTA: (a) => flat(a).filter((x) => x !== "" && x !== null && x !== undefined).length,
    ROUND: (a) => { const d = a.length > 1 ? toNum(a[1]) : 0, f = Math.pow(10, d); return Math.round(toNum(a[0]) * f) / f; },
    ABS: (a) => Math.abs(toNum(a[0])),
    IF: (a) => (toBool(a[0]) ? (a[1] ?? true) : (a[2] ?? false)),
    IFERROR: (a) => a[0],
    AND: (a) => flat(a).every(toBool),
    OR: (a) => flat(a).some(toBool),
    NOT: (a) => !toBool(a[0]),
    CONCAT: (a) => flat(a).map(toStr).join(""),
    UPPER: (a) => toStr(a[0]).toUpperCase(),
    LOWER: (a) => toStr(a[0]).toLowerCase(),
    LEN: (a) => toStr(a[0]).length,
    TODAY: () => new Date().toLocaleDateString("en-GB"),
    SUMIF: (a) => { const rng = flat([a[0]]), test = criteria(a[1]), sumR = a[2] ? flat([a[2]]) : rng; let s = 0; rng.forEach((x, i) => { if (test(x)) { const v = toNumSafe(sumR[i]); if (v !== null) s += v; } }); return s; },
    COUNTIF: (a) => { const test = criteria(a[1]); return flat([a[0]]).filter(test).length; },
    AVERAGEIF: (a) => { const rng = flat([a[0]]), test = criteria(a[1]), r2 = a[2] ? flat([a[2]]) : rng; const v = []; rng.forEach((x, i) => { if (test(x)) { const n = toNumSafe(r2[i]); if (n !== null) v.push(n); } }); if (!v.length) throw new FErr("#DIV/0!"); return v.reduce((s, x) => s + x, 0) / v.length; },
  };
  FN.AVG = FN.AVERAGE; FN.CONCATENATE = FN.CONCAT;
  const LAZY = new Set(["IF", "IFERROR"]);

  // ---------- engine ----------
  class Engine {
    constructor(getRaw) { this.getRaw = getRaw; this.cache = new Map(); this.stack = new Set(); }
    reset() { this.cache.clear(); }
    value(ref) {
      if (this.cache.has(ref)) return this.cache.get(ref);
      if (this.stack.has(ref)) return new FErr("#CYCLE!");
      this.stack.add(ref);
      let out;
      try { out = this.evalRaw(this.getRaw(ref)); } catch (e) { out = isErr(e) ? e : new FErr("#ERR!"); }
      this.stack.delete(ref); this.cache.set(ref, out);
      return out;
    }
    evalRaw(raw) {
      if (raw === undefined || raw === null || raw === "") return "";
      if (typeof raw !== "string") return raw;
      if (raw[0] === "=" && raw.length > 1) return this.formula(raw.slice(1));
      const n = parseNumber(raw); return n === null ? raw : n;
    }
    formula(src) {
      const toks = tokenize(src); let p = 0;
      const peek = () => toks[p], eat = (v) => { const t = toks[p]; if (!t || (v && t.v !== v)) throw new FErr("#ERR!"); p++; return t; };
      const self = this;
      function cellVal(ref) { const r = parseRef(ref); if (!r) throw new FErr("#REF!"); const v = self.value(refName(r.c, r.r)); if (isErr(v)) throw v; return v; }
      function rangeVals(a, b) { const A = parseRef(a), B = parseRef(b); if (!A || !B) throw new FErr("#REF!"); const out = [];
        for (let r = Math.min(A.r, B.r); r <= Math.max(A.r, B.r); r++) for (let c = Math.min(A.c, B.c); c <= Math.max(A.c, B.c); c++) { const v = self.value(refName(c, r)); if (isErr(v)) throw v; out.push(v); }
        if (out.length > 200000) throw new FErr("#REF!"); return out; }
      function primary() {
        const t = peek(); if (!t) throw new FErr("#ERR!");
        if (t.t === "num") { p++; return t.v; }
        if (t.t === "str") { p++; return t.v; }
        if (t.t === "bool") { p++; return t.v; }
        if (t.t === "ref") { p++; return cellVal(t.v); }
        if (t.t === "range") { p++; return rangeVals(t.a, t.b); }
        if (t.t === "name") {
          p++; const fn = FN[t.v]; if (!fn) throw new FErr("#NAME?"); eat("(");
          const args = [];
          if (peek() && peek().v !== ")") {
            do {
              if (LAZY.has(t.v)) { const start = p; try { args.push(compare()); } catch (e) { if (!isErr(e)) throw e; args.push(e); skipArg(start); } }
              else args.push(compare());
            } while (peek() && peek().v === "," && eat(","));
          }
          eat(")");
          if (t.v === "IFERROR") return isErr(args[0]) ? (args[1] ?? "") : args[0];
          if (t.v === "IF") { if (isErr(args[0])) throw args[0]; const pick = toBool(args[0]) ? args[1] : args[2]; if (isErr(pick)) throw pick; return pick ?? (toBool(args[0]) ? true : false); }
          return fn(args);
        }
        if (t.v === "(") { p++; const v = compare(); eat(")"); return v; }
        throw new FErr("#ERR!");
      }
      function skipArg(start) { let depth = 0; p = start; while (p < toks.length) { const v = toks[p].v; if (v === "(") depth++; else if (v === ")") { if (depth === 0) return; depth--; } else if (v === "," && depth === 0) return; p++; } }
      function postfix() { let v = primary(); while (peek() && peek().v === "%") { p++; v = toNum(v) / 100; } return v; }
      function unary() { const t = peek(); if (t && (t.v === "-" || t.v === "+") && t.t === "op") { p++; const v = unary(); return t.v === "-" ? -toNum(v) : toNum(v); } return postfix(); }
      function power() { let v = unary(); while (peek() && peek().v === "^") { p++; v = Math.pow(toNum(v), toNum(unary())); } return v; }
      function term() { let v = power(); while (peek() && (peek().v === "*" || peek().v === "/")) { const op = toks[p++].v, r = toNum(power()); if (op === "/" && r === 0) throw new FErr("#DIV/0!"); v = op === "*" ? toNum(v) * r : toNum(v) / r; } return v; }
      function additive() { let v = term(); while (peek() && (peek().v === "+" || peek().v === "-") && peek().t === "op") { const op = toks[p++].v, r = toNum(term()); v = op === "+" ? toNum(v) + r : toNum(v) - r; } return v; }
      function concat() { let v = additive(); while (peek() && peek().v === "&") { p++; v = toStr(v) + toStr(additive()); } return v; }
      function compare() {
        let v = concat();
        while (peek() && ["=", "<>", "<", ">", "<=", ">="].includes(peek().v)) {
          const op = toks[p++].v, r = concat();
          const a = typeof v === "number" || typeof r === "number" ? toNumSafe(v) : String(v).toLowerCase();
          const b = typeof v === "number" || typeof r === "number" ? toNumSafe(r) : String(r).toLowerCase();
          v = op === "=" ? a === b : op === "<>" ? a !== b : op === "<" ? a < b : op === ">" ? a > b : op === "<=" ? a <= b : a >= b;
        }
        return v;
      }
      const result = compare();
      if (p < toks.length) throw new FErr("#ERR!");
      if (Array.isArray(result)) return result.length === 1 ? result[0] : new FErr("#VALUE!");
      if (typeof result === "number" && !isFinite(result)) return new FErr("#NUM!");
      return result;
    }
  }

  // Shift relative references in a formula (for copy/paste and fill)
  function shiftFormula(raw, dc, dr) {
    if (typeof raw !== "string" || raw[0] !== "=") return raw;
    return raw.replace(/("[^"]*")|(\$?)([A-Za-z]{1,2})(\$?)(\d{1,5})(?![A-Za-z0-9(])/g, (m, str, cAbs, col, rAbs, row) => {
      if (str) return str;
      const c = cAbs ? colIndex(col) : colIndex(col) + dc, r = rAbs ? parseInt(row, 10) - 1 : parseInt(row, 10) - 1 + dr;
      if (c < 0 || r < 0) return "#REF!";
      return cAbs + colName(c) + rAbs + (r + 1);
    });
  }

  function format(v, fmt) {
    if (isErr(v)) return v.code;
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v !== "number") return v === undefined || v === null ? "" : String(v);
    switch (fmt) {
      case "naira": return (v < 0 ? "-₦" : "₦") + Math.abs(v).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      case "number": return v.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      case "int": return Math.round(v).toLocaleString("en-NG");
      case "percent": return (v * 100).toLocaleString("en-NG", { maximumFractionDigits: 2 }) + "%";
      default: return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e10) / 1e10);
    }
  }

  window.SheetEngine = { Engine, FErr, isErr, colName, colIndex, refName, parseRef, shiftFormula, format, parseNumber };
})();
