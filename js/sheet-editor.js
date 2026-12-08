/* BizSuite spreadsheet editor. Requires core.js + sheet-engine.js (+ SheetJS for import/export). */
window.SheetEditor = async function (sheetId) {
  const { api, esc, toast, busy } = BZ;
  const S = window.SheetEngine;
  const $ = (id) => document.getElementById(id);

  const doc = await api.q("sheets:get", { id: sheetId });
  let parsed = {}; try { parsed = JSON.parse(doc.data || "{}"); } catch {}
  let cells = parsed.cells || {};           // { A1: { v: "raw", s: { b, i, al, bg, c, f } } }
  let widths = parsed.widths || {};          // { colIndex: px }
  let rows = doc.rows, cols = doc.cols;
  const maxRows = doc.maxRows;
  const RO = !!doc.readOnly;
  const engine = new S.Engine((ref) => cells[ref]?.v);
  let sel = { r: 0, c: 0, r2: 0, c2: 0 };
  let editing = false, dirty = false, saveTimer = null;
  const undo = [], redo = [];

  $("title").value = doc.title; document.title = doc.title;

  // ---------- render ----------
  const W = (c) => widths[c] || (c === 0 ? 150 : 120);
  function render() {
    let h = `<colgroup><col style="width:46px">`;
    for (let c = 0; c < cols; c++) h += `<col data-col="${c}" style="width:${W(c)}px">`;
    h += `</colgroup><thead><tr><th></th>`;
    for (let c = 0; c < cols; c++) h += `<th data-hc="${c}" style="position:sticky">${S.colName(c)}<span class="rz" data-rz="${c}"></span></th>`;
    h += `</tr></thead><tbody>`;
    for (let r = 0; r < rows; r++) {
      h += `<tr><th data-hr="${r}">${r + 1}</th>`;
      for (let c = 0; c < cols; c++) h += `<td data-r="${r}" data-c="${c}"></td>`;
      h += `</tr>`;
    }
    $("grid").innerHTML = h + `</tbody>`;
    recalc(); paintSel();
  }
  const td = (r, c) => $("grid").querySelector(`td[data-r="${r}"][data-c="${c}"]`);

  let painted = new Set();
  function recalc() {
    engine.reset();
    const now = new Set(Object.keys(cells));
    painted.forEach((ref) => { if (!now.has(ref)) { const p = S.parseRef(ref), el = p && td(p.r, p.c); if (el) { el.textContent = ""; el.className = ""; el.removeAttribute("style"); } } });
    now.forEach((ref) => {
      const p = S.parseRef(ref); if (!p || p.r >= rows || p.c >= cols) return;
      const el = td(p.r, p.c); if (!el) return;
      const cell = cells[ref], st = cell.s || {}, val = engine.value(ref);
      el.textContent = S.format(val, st.f);
      const isNum = typeof val === "number";
      el.className = (isNum && !st.al ? "n" : "") + (S.isErr(val) ? " err" : "");
      el.style.cssText = [st.b ? "font-weight:700" : "", st.i ? "font-style:italic" : "", st.al ? `text-align:${st.al}` : "", st.bg ? `background:${st.bg}` : "", st.c ? `color:${st.c}` : ""].filter(Boolean).join(";");
      el.title = S.isErr(val) ? errHelp(val.code) : "";
    });
    painted = now;
    paintSel(); stats();
  }
  const errHelp = (c) => ({ "#DIV/0!": "Dividing by zero", "#CYCLE!": "This formula refers back to itself", "#NAME?": "Unknown function name", "#REF!": "Reference to a cell that doesn't exist", "#VALUE!": "Wrong type of value (e.g. text where a number is needed)", "#ERR!": "The formula couldn't be read" }[c] || c);

  // ---------- selection ----------
  const norm = () => ({ r1: Math.min(sel.r, sel.r2), r2: Math.max(sel.r, sel.r2), c1: Math.min(sel.c, sel.c2), c2: Math.max(sel.c, sel.c2) });
  function paintSel() {
    $("grid").querySelectorAll(".sel,.act,.hl").forEach((e) => e.classList.remove("sel", "act", "hl"));
    const n = norm();
    if ((n.r2 - n.r1 + 1) * (n.c2 - n.c1 + 1) <= 5000) for (let r = n.r1; r <= n.r2; r++) for (let c = n.c1; c <= n.c2; c++) { const e = td(r, c); if (e && (r !== sel.r || c !== sel.c)) e.classList.add("sel"); }
    const a = td(sel.r, sel.c); if (a) a.classList.add("act");
    for (let c = n.c1; c <= n.c2; c++) $("grid").querySelector(`th[data-hc="${c}"]`)?.classList.add("hl");
    for (let r = n.r1; r <= n.r2; r++) $("grid").querySelector(`th[data-hr="${r}"]`)?.classList.add("hl");
    const ref = S.refName(sel.c, sel.r);
    $("ref").textContent = n.r1 === n.r2 && n.c1 === n.c2 ? ref : `${S.refName(n.c1, n.r1)}:${S.refName(n.c2, n.r2)}`;
    if (!editing) $("fx").value = cells[ref]?.v ?? "";
    syncToolbar(); stats();
  }
  function move(dr, dc, extend) {
    if (extend) { sel.r2 = clamp(sel.r2 + dr, 0, rows - 1); sel.c2 = clamp(sel.c2 + dc, 0, cols - 1); }
    else { sel.r = clamp(sel.r + dr, 0, rows - 1); sel.c = clamp(sel.c + dc, 0, cols - 1); sel.r2 = sel.r; sel.c2 = sel.c; }
    paintSel(); scrollTo(extend ? sel.r2 : sel.r, extend ? sel.c2 : sel.c);
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function scrollTo(r, c) {
    const e = td(r, c), wrap = $("wrap"); if (!e) return;
    const top = e.offsetTop, left = e.offsetLeft;
    if (top - 30 < wrap.scrollTop) wrap.scrollTop = top - 30; else if (top + e.offsetHeight > wrap.scrollTop + wrap.clientHeight) wrap.scrollTop = top + e.offsetHeight - wrap.clientHeight + 4;
    if (left - 46 < wrap.scrollLeft) wrap.scrollLeft = left - 46; else if (left + e.offsetWidth > wrap.scrollLeft + wrap.clientWidth) wrap.scrollLeft = left + e.offsetWidth - wrap.clientWidth + 4;
  }

  function stats() {
    const n = norm(); const vals = [];
    if ((n.r2 - n.r1 + 1) * (n.c2 - n.c1 + 1) > 1 && (n.r2 - n.r1 + 1) * (n.c2 - n.c1 + 1) <= 20000)
      for (let r = n.r1; r <= n.r2; r++) for (let c = n.c1; c <= n.c2; c++) { const v = engine.value(S.refName(c, r)); if (typeof v === "number") vals.push(v); }
    $("stats").innerHTML = vals.length ? `Sum <b>${S.format(vals.reduce((a, b) => a + b, 0), "number")}</b> &nbsp; Average <b>${S.format(vals.reduce((a, b) => a + b, 0) / vals.length, "number")}</b> &nbsp; Count <b>${vals.length}</b>` : "";
  }

  // ---------- changes + undo ----------
  const clone = (x) => (x ? JSON.parse(JSON.stringify(x)) : null);
  function change(map) {
    if (RO) return toast("View only. Ask the owner for edit access.", "err");
    const before = {}, after = {};
    for (const ref of Object.keys(map)) { before[ref] = clone(cells[ref]); apply(ref, map[ref]); after[ref] = clone(cells[ref]); }
    record(before, after); recalc(); markDirty();
  }
  function record(before, after) { undo.push({ before, after }); if (undo.length > 100) undo.shift(); redo.length = 0; }
  function apply(ref, cell) {
    if (!cell || ((cell.v === undefined || cell.v === "") && (!cell.s || !Object.keys(cell.s).length))) delete cells[ref];
    else cells[ref] = cell;
  }
  function snapshotOp(prev) { const all = new Set([...Object.keys(prev), ...Object.keys(cells)]), before = {}, after = {}; all.forEach((r) => { before[r] = clone(prev[r]); after[r] = clone(cells[r]); }); record(before, after); }
  function doUndo() { if (RO) return; const op = undo.pop(); if (!op) return; for (const ref of Object.keys(op.before)) apply(ref, clone(op.before[ref])); redo.push(op); recalc(); markDirty(); }
  function doRedo() { if (RO) return; const op = redo.pop(); if (!op) return; for (const ref of Object.keys(op.after)) apply(ref, clone(op.after[ref])); undo.push(op); recalc(); markDirty(); }
  function setRaw(r, c, raw) { const ref = S.refName(c, r); change({ [ref]: { ...(clone(cells[ref]) || {}), v: raw } }); }

  // ---------- saving ----------
  function markDirty() { if (RO) return; dirty = true; $("status").innerHTML = `<i class="fa-solid fa-circle text-[6px] text-sun mr-1.5 align-middle"></i>Unsaved`; clearTimeout(saveTimer); saveTimer = setTimeout(save, 1200); }
  async function save() {
    clearTimeout(saveTimer); if (!dirty) return; dirty = false;
    $("status").innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Saving…`;
    try {
      await api.m("sheets:save", { id: sheetId, data: JSON.stringify({ cells, widths }), rows, cols, title: $("title").value });
      $("status").innerHTML = `<i class="fa-solid fa-check text-green mr-1.5"></i>Saved`;
    } catch (e) { dirty = true; $("status").innerHTML = `<span class="text-danger"><i class="fa-solid fa-triangle-exclamation mr-1.5"></i>Not saved</span>`; toast(e.message, "err"); }
  }
  addEventListener("beforeunload", (e) => { if (dirty) { save(); e.preventDefault(); e.returnValue = ""; } });
  $("title").addEventListener("input", () => { document.title = $("title").value || "Spreadsheet"; markDirty(); });

  // ---------- cell editor ----------
  const ed = document.createElement("input"); ed.id = "bz-celled"; ed.hidden = true; ed.setAttribute("aria-label", "Cell value"); $("wrap").appendChild(ed);
  function startEdit(initial) {
    if (RO) return;
    const e = td(sel.r, sel.c); if (!e) return;
    editing = true; sel.r2 = sel.r; sel.c2 = sel.c; paintSel();
    ed.style.left = e.offsetLeft + "px"; ed.style.top = e.offsetTop + "px"; ed.style.minWidth = e.offsetWidth + "px"; ed.style.height = e.offsetHeight + "px";
    ed.hidden = false; ed.value = initial !== undefined ? initial : cells[S.refName(sel.c, sel.r)]?.v ?? "";
    $("fx").value = ed.value; ed.focus(); ed.setSelectionRange(ed.value.length, ed.value.length);
  }
  function commit(dr = 1, dc = 0) {
    if (!editing) return; editing = false; ed.hidden = true;
    const ref = S.refName(sel.c, sel.r);
    if ((cells[ref]?.v ?? "") !== ed.value) setRaw(sel.r, sel.c, ed.value);
    move(dr, dc); $("wrap").focus({ preventScroll: true });
  }
  function cancel() { editing = false; ed.hidden = true; paintSel(); $("wrap").focus({ preventScroll: true }); }
  ed.addEventListener("input", () => ($("fx").value = ed.value));
  ed.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); commit(e.shiftKey ? -1 : 1, 0); }
    else if (e.key === "Tab") { e.preventDefault(); commit(0, e.shiftKey ? -1 : 1); }
    else if (e.key === "Escape") { e.preventDefault(); cancel(); }
  });
  ed.addEventListener("blur", () => { if (editing && !pickingRef) commit(0, 0); });
  $("fx").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); editing = false; ed.hidden = true; setRaw(sel.r, sel.c, $("fx").value); move(1, 0); $("wrap").focus({ preventScroll: true }); }
    if (e.key === "Escape") { $("fx").value = cells[S.refName(sel.c, sel.r)]?.v ?? ""; $("wrap").focus(); }
  });

  // ---------- mouse ----------
  let dragging = false, pickingRef = false;
  $("grid").addEventListener("mousedown", (e) => {
    const rz = e.target.closest("[data-rz]");
    if (rz) { e.preventDefault(); startResize(+rz.dataset.rz, e.clientX); return; }
    const hc = e.target.closest("th[data-hc]"), hr = e.target.closest("th[data-hr]");
    if (hc) { if (editing) commit(0, 0); const c = +hc.dataset.hc; sel = { r: 0, c, r2: rows - 1, c2: c }; paintSel(); return; }
    if (hr) { if (editing) commit(0, 0); const r = +hr.dataset.hr; sel = { r, c: 0, r2: r, c2: cols - 1 }; paintSel(); return; }
    const cell = e.target.closest("td[data-r]"); if (!cell) return;
    const r = +cell.dataset.r, c = +cell.dataset.c;
    if (editing && ed.value.startsWith("=") && !(r === sel.r && c === sel.c)) {
      e.preventDefault(); pickingRef = true; insertAtCursor(S.refName(c, r)); setTimeout(() => { pickingRef = false; ed.focus(); }, 0); return;
    }
    if (editing) commit(0, 0);
    if (e.shiftKey) { sel.r2 = r; sel.c2 = c; } else sel = { r, c, r2: r, c2: c };
    dragging = true; paintSel(); $("wrap").focus({ preventScroll: true });
  });
  $("grid").addEventListener("mouseover", (e) => { if (!dragging) return; const cell = e.target.closest("td[data-r]"); if (cell) { sel.r2 = +cell.dataset.r; sel.c2 = +cell.dataset.c; paintSel(); } });
  addEventListener("mouseup", () => (dragging = false));
  $("grid").addEventListener("dblclick", (e) => { if (e.target.closest("td[data-r]")) startEdit(); });
  function insertAtCursor(t) { const s = ed.selectionStart ?? ed.value.length, en = ed.selectionEnd ?? s; ed.value = ed.value.slice(0, s) + t + ed.value.slice(en); ed.setSelectionRange(s + t.length, s + t.length); $("fx").value = ed.value; }

  function startResize(c, x0) {
    const w0 = W(c);
    const mv = (e) => { widths[c] = Math.max(48, Math.min(600, w0 + e.clientX - x0)); $("grid").querySelector(`col[data-col="${c}"]`).style.width = widths[c] + "px"; };
    const up = () => { removeEventListener("mousemove", mv); removeEventListener("mouseup", up); markDirty(); };
    addEventListener("mousemove", mv); addEventListener("mouseup", up);
  }

  // ---------- keyboard ----------
  $("wrap").tabIndex = 0;
  $("wrap").addEventListener("keydown", (e) => {
    if (editing || e.target !== $("wrap")) return;
    const k = e.key, mod = e.ctrlKey || e.metaKey;
    if (mod && k.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
    if (mod && k.toLowerCase() === "y") { e.preventDefault(); doRedo(); return; }
    if (mod && k.toLowerCase() === "b") { e.preventDefault(); toggleStyle("b"); return; }
    if (mod && k.toLowerCase() === "i") { e.preventDefault(); toggleStyle("i"); return; }
    if (mod && k.toLowerCase() === "a") { e.preventDefault(); sel = { r: 0, c: 0, r2: rows - 1, c2: cols - 1 }; paintSel(); return; }
    if (mod) return; // copy/paste handled by events
    const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (arrows[k]) { e.preventDefault(); move(...arrows[k], e.shiftKey); return; }
    if (k === "Enter" || k === "F2") { e.preventDefault(); startEdit(); return; }
    if (k === "Tab") { e.preventDefault(); move(0, e.shiftKey ? -1 : 1); return; }
    if (k === "Delete" || k === "Backspace") { e.preventDefault(); clearRange(false); return; }
    if (k.length === 1) { e.preventDefault(); startEdit(k); }
  });
  function rangeRefs() { const n = norm(), out = []; for (let r = n.r1; r <= n.r2; r++) for (let c = n.c1; c <= n.c2; c++) out.push(S.refName(c, r)); return out; }
  function clearRange(withFormat) {
    const map = {}; rangeRefs().forEach((ref) => { if (cells[ref]) map[ref] = withFormat ? null : { ...cells[ref], v: "" }; });
    if (Object.keys(map).length) change(map);
  }

  document.addEventListener("copy", (e) => {
    if (editing || document.activeElement !== $("wrap")) return;
    const n = norm(), lines = [];
    for (let r = n.r1; r <= n.r2; r++) { const row = []; for (let c = n.c1; c <= n.c2; c++) { const v = engine.value(S.refName(c, r)); row.push(S.isErr(v) ? v.code : v); } lines.push(row.join("\t")); }
    e.clipboardData.setData("text/plain", lines.join("\n"));
    const raw = {}; rangeRefs().forEach((ref) => { if (cells[ref]) raw[ref] = cells[ref]; });
    e.clipboardData.setData("application/x-bizsuite", JSON.stringify({ from: { r: n.r1, c: n.c1 }, cells: raw }));
    e.preventDefault(); toast("Copied");
  });
  document.addEventListener("paste", (e) => {
    if (editing || document.activeElement !== $("wrap")) return;
    e.preventDefault();
    const map = {}, internal = e.clipboardData.getData("application/x-bizsuite");
    if (internal) {
      const { from, cells: src } = JSON.parse(internal), dr = sel.r - from.r, dc = sel.c - from.c;
      for (const ref of Object.keys(src)) { const p = S.parseRef(ref), r = p.r + dr, c = p.c + dc; if (r >= rows || c >= cols) continue;
        map[S.refName(c, r)] = { ...src[ref], v: S.shiftFormula(src[ref].v, dc, dr) }; }
    } else {
      const text = e.clipboardData.getData("text/plain"); if (!text) return;
      text.replace(/\r/g, "").replace(/\n$/, "").split("\n").forEach((line, i) => line.split("\t").forEach((v, j) => {
        const r = sel.r + i, c = sel.c + j; if (r >= rows || c >= cols) return; const ref = S.refName(c, r); map[ref] = { ...(cells[ref] || {}), v };
      }));
    }
    change(map); toast("Pasted");
  });

  // ---------- toolbar ----------
  function styleRange(fn) { const map = {}; rangeRefs().forEach((ref) => { const old = cells[ref] ? JSON.parse(JSON.stringify(cells[ref])) : { v: "" }; old.s = old.s || {}; fn(old.s); Object.keys(old.s).forEach((k) => (old.s[k] === undefined || old.s[k] === null || old.s[k] === "") && delete old.s[k]); map[ref] = old; }); change(map); }
  function toggleStyle(k) { const on = !(cells[S.refName(sel.c, sel.r)]?.s?.[k]); styleRange((s) => (s[k] = on ? 1 : undefined)); }
  function syncToolbar() { const s = cells[S.refName(sel.c, sel.r)]?.s || {};
    $("tb-b").classList.toggle("on", !!s.b); $("tb-i").classList.toggle("on", !!s.i);
    ["left", "center", "right"].forEach((a) => $("tb-" + a).classList.toggle("on", s.al === a)); $("tb-fmt").value = s.f || ""; }
  $("tb-b").onclick = () => toggleStyle("b");
  $("tb-i").onclick = () => toggleStyle("i");
  ["left", "center", "right"].forEach((a) => ($("tb-" + a).onclick = () => styleRange((s) => (s.al = s.al === a ? undefined : a))));
  $("tb-fmt").onchange = (e) => { styleRange((s) => (s.f = e.target.value || undefined)); $("wrap").focus(); };
  $("tb-clear").onclick = () => styleRange((s) => Object.keys(s).forEach((k) => delete s[k]));
  document.querySelectorAll("[data-bg]").forEach((b) => (b.onclick = () => styleRange((s) => (s.bg = b.dataset.bg || undefined))));
  document.querySelectorAll("[data-fc]").forEach((b) => (b.onclick = () => styleRange((s) => (s.c = b.dataset.fc || undefined))));
  $("tb-undo").onclick = doUndo; $("tb-redo").onclick = doRedo;

  $("tb-sum").onclick = () => {
    const n = norm();
    if (n.r2 > n.r1 || n.c2 > n.c1) {
      if (n.r2 + 1 >= rows) return toast("Add a row below first.", "err");
      const map = {}; for (let c = n.c1; c <= n.c2; c++) map[S.refName(c, n.r2 + 1)] = { ...(cells[S.refName(c, n.r2 + 1)] || {}), v: `=SUM(${S.refName(c, n.r1)}:${S.refName(c, n.r2)})`, s: { ...(cells[S.refName(c, n.r2 + 1)]?.s || {}), b: 1 } };
      change(map); return;
    }
    let r = sel.r - 1; while (r >= 0 && typeof engine.value(S.refName(sel.c, r)) === "number") r--;
    if (r === sel.r - 1) return startEdit("=SUM(");
    setRaw(sel.r, sel.c, `=SUM(${S.refName(sel.c, r + 1)}:${S.refName(sel.c, sel.r - 1)})`);
  };

  function adjustRows(raw, at, delta) {
    if (typeof raw !== "string" || raw[0] !== "=") return raw;
    return raw.replace(/("[^"]*")|(\$?)([A-Za-z]{1,2})(\$?)(\d{1,5})(?![A-Za-z0-9(])/g, (m, str, ca, col, ra, row) => {
      if (str) return str; const r = parseInt(row, 10) - 1;
      if (delta < 0 && r === at) return "#REF!";
      return ca + col + ra + (r >= at ? r + delta + 1 : r + 1);
    });
  }
  function shiftRows(at, delta) {
    const prev = clone(cells), next = {};
    for (const ref of Object.keys(cells)) { const p = S.parseRef(ref); if (delta < 0 && p.r === at) continue;
      const nr = p.r >= at ? p.r + delta : p.r; next[S.refName(p.c, nr)] = { ...cells[ref], v: adjustRows(cells[ref].v, at, delta) }; }
    cells = next; snapshotOp(prev);
  }
  $("tb-insrow").onclick = () => { if (rows >= maxRows) return toast(`Your plan allows ${maxRows} rows.`, "err"); shiftRows(sel.r, 1); rows++; render(); markDirty(); };
  $("tb-delrow").onclick = async () => { const n = norm(); if (n.r2 > n.r1 && !(await BZ.confirm(`Delete ${n.r2 - n.r1 + 1} rows?`))) return;
    for (let r = n.r2; r >= n.r1; r--) shiftRows(r, -1); rows = Math.max(1, rows - (n.r2 - n.r1 + 1)); sel = { r: Math.min(n.r1, rows - 1), c: sel.c, r2: Math.min(n.r1, rows - 1), c2: sel.c }; render(); markDirty(); };
  $("tb-addrows").onclick = () => { if (rows >= maxRows) return toast(`Your plan allows ${maxRows} rows per sheet. Upgrade to Pro for more.`, "err"); rows = Math.min(maxRows, rows + 20); render(); markDirty(); toast("20 rows added"); };
  $("tb-addcol").onclick = () => { if (cols >= 52) return toast("Maximum 52 columns.", "err"); cols++; render(); markDirty(); };

  // ---------- import / export ----------
  $("imp").onclick = () => $("impfile").click();
  $("impfile").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    if (Object.keys(cells).length && !(await BZ.confirm("Importing replaces everything in this sheet. Continue?", { ok: "Replace", danger: true }))) return;
    try {
      const wb = XLSX.read(await f.arrayBuffer(), { cellFormula: true }); const ws = wb.Sheets[wb.SheetNames[0]];
      if (!ws["!ref"]) return toast("That file looks empty.", "err");
      const rg = XLSX.utils.decode_range(ws["!ref"]), next = {};
      const lastR = Math.min(rg.e.r, maxRows - 1), lastC = Math.min(rg.e.c, 51);
      for (let r = rg.s.r; r <= lastR; r++) for (let c = rg.s.c; c <= lastC; c++) {
        const x = ws[XLSX.utils.encode_cell({ r, c })]; if (!x) continue;
        const raw = x.f ? "=" + x.f : x.t === "n" ? String(x.v) : x.t === "b" ? (x.v ? "TRUE" : "FALSE") : String(x.w ?? x.v ?? "");
        if (raw !== "") next[S.refName(c, r)] = { v: raw };
      }
      if (ws["!cols"]) ws["!cols"].forEach((cw, i) => { if (cw && cw.wpx) widths[i] = Math.round(cw.wpx); else if (cw && cw.wch) widths[i] = Math.round(cw.wch * 7.5); });
      const prev = clone(cells); cells = next; snapshotOp(prev); rows = Math.max(rows, Math.min(maxRows, lastR + 2)); cols = Math.max(cols, lastC + 1);
      if (rg.e.r >= maxRows) toast(`Only the first ${maxRows} rows were imported on your plan.`, "err"); else toast("Imported " + f.name);
      render(); markDirty();
    } catch (err) { toast("Couldn't read that file. Use .xlsx, .xls or .csv.", "err"); }
  };
  function bounds() { let mr = 0, mc = 0; Object.keys(cells).forEach((ref) => { const p = S.parseRef(ref); if (p) { mr = Math.max(mr, p.r); mc = Math.max(mc, p.c); } }); return { mr, mc }; }
  $("exp-xlsx").onclick = () => {
    engine.reset(); const ws = {}, { mr, mc } = bounds();
    Object.keys(cells).forEach((ref) => { const c = cells[ref], v = engine.value(ref), val = S.isErr(v) ? v.code : v;
      const x = typeof val === "number" ? { t: "n", v: val } : typeof val === "boolean" ? { t: "b", v: val } : { t: "s", v: String(val ?? "") };
      if (typeof c.v === "string" && c.v[0] === "=") x.f = c.v.slice(1);
      if (c.s?.f === "naira") x.z = '"₦"#,##0.00'; else if (c.s?.f === "percent") x.z = "0.00%"; else if (c.s?.f === "number") x.z = "#,##0.00";
      ws[ref] = x; });
    ws["!ref"] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: mr, c: mc } });
    ws["!cols"] = Array.from({ length: mc + 1 }, (_, i) => ({ wpx: W(i) }));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, ($("title").value || "spreadsheet").replace(/[^\w\- ]+/g, "") + ".xlsx");
  };
  $("exp-csv").onclick = () => {
    engine.reset(); const { mr, mc } = bounds(), lines = [];
    for (let r = 0; r <= mr; r++) { const row = []; for (let c = 0; c <= mc; c++) { const v = engine.value(S.refName(c, r)), s = S.isErr(v) ? v.code : String(v ?? ""); row.push(/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s); } lines.push(row.join(",")); }
    BZ.download(new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv" }), ($("title").value || "spreadsheet") + ".csv");
  };
  $("exp-print").onclick = () => window.print();
  $("del").onclick = async () => { if (!(await BZ.confirm("Delete this spreadsheet? This can't be undone."))) return; dirty = false; await api.m("sheets:remove", { id: sheetId }); location.href = "sheets.html"; };

  $("help").onclick = () => BZ.modal(`<div class="p-6"><h3 class="font-display font-bold text-xl">Formulas you can use</h3>
    <p class="text-sm text-muted mt-1">Start with <b>=</b>. Click cells while typing a formula to add them.</p>
    <div class="grid sm:grid-cols-2 gap-x-6 gap-y-2 mt-4 text-sm">${[["=A1+B1", "Add cells (also - * / ^)"], ["=SUM(B2:B20)", "Total of a range"], ["=AVERAGE(B2:B20)", "Average"], ["=MIN(…) / =MAX(…)", "Smallest / largest"], ["=COUNT(B2:B20)", "How many numbers"], ["=IF(C2>0,\"Owing\",\"Paid\")", "Choose by condition"], ["=SUMIF(A2:A20,\"Rice\",C2:C20)", "Total where a condition matches"], ["=COUNTIF(F2:F20,\"Transfer\")", "Count matches"], ["=ROUND(B2*7.5%,2)", "Round to 2 decimals"], ["=IFERROR(B2/C2,0)", "Fallback if there's an error"], ["=\"Total: \"&B21", "Join text"], ["=TODAY()", "Today's date"]].map(([f, d]) => `<div><code class="text-ledger font-semibold">${esc(f)}</code><div class="text-muted">${d}</div></div>`).join("")}</div>
    <h4 class="font-semibold mt-5">Shortcuts</h4><p class="text-sm text-muted mt-1">Enter edit/confirm · Tab next cell · Delete clear · Ctrl+C / Ctrl+V copy & paste · Ctrl+Z undo · Ctrl+B bold · Shift+arrows select</p>
    <div class="text-right mt-6"><button class="bz-btn bz-btn-primary" data-close>Got it</button></div></div>`);

  if (doc.shared) {
    const bar = document.createElement("div");
    bar.className = "tm-sharebar";
    bar.innerHTML = `<i class="fa-solid ${RO ? "fa-eye" : "fa-user-pen"}"></i><span>${RO ? "View only" : "You can edit"} · shared by <b>${esc(doc.ownerName || "a teammate")}</b></span><a href="team.html">Team</a>`;
    $("wrap").parentNode.insertBefore(bar, $("wrap"));
    $("del").hidden = true;
  }
  if (RO) {
    $("title").readOnly = true; if ($("imp")) $("imp").disabled = true;
    document.querySelectorAll(".bz-tb, [id^='tb-'], #fx").forEach((b) => { if (!/^(tb-)?exp|help/.test(b.id)) b.disabled = true; });
    $("status").innerHTML = `<i class="fa-solid fa-eye mr-1.5"></i>View only`;
  }
  render();
  $("wrap").focus({ preventScroll: true });
  setInterval(() => { if (dirty) save(); }, 15000);
};
