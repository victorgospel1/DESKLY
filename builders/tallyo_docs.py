from base import *

# shared doc helpers (templates, markdown->html, sanitiser) live in js/docs.js
DOCS_JS = r'''
window.TDocs = (function () {
  const esc = BZ.esc;
  const TEMPLATES = [
    { k: "brief", icon: "fa-bullseye", t: "Project brief", d: "Centralise goals and scope", md: "# Project brief\n\n## Goal\nWhat are we trying to achieve?\n\n## Scope\n- In scope:\n- Out of scope:\n\n## Timeline\n- Start:\n- Deadline:\n\n## Budget\n\n## Next steps\n- [ ] Agree scope with client\n- [ ] Send quote\n- [ ] Start work" },
    { k: "meeting", icon: "fa-people-group", t: "Meeting notes", d: "Capture decisions and actions", md: "# Meeting notes\n\n**Date:** \n**With:** \n\n## Agenda\n- \n\n## Notes\n\n## Decisions\n- \n\n## Action items\n- [ ] \n- [ ] " },
    { k: "sop", icon: "fa-book-open", t: "SOP / playbook", d: "Document how things are done", md: "# How we do it\n\n## Purpose\nWhy this process exists.\n\n## Steps\n1. \n2. \n3. \n\n## Checklist\n- [ ] \n- [ ] \n\n## Tips\n- " },
    { k: "decision", icon: "fa-scale-balanced", t: "Decision log", d: "Keep key choices visible", md: "# Decision log\n\n## Decision\nWhat did we decide?\n\n## Options considered\n- Option A:\n- Option B:\n\n## Why\n\n## Owner and date\n" },
    { k: "proposal", icon: "fa-file-signature", t: "Client proposal", d: "Win the job with a clear offer", md: "# Proposal for [client]\n\n## The problem\n\n## What we'll do\n- \n\n## Timeline\n\n## Price\n- Total: ₦\n- Deposit: ₦\n\n## Next step\nReply to approve and we'll start." },
    { k: "week", icon: "fa-calendar-week", t: "Weekly plan", d: "Plan your week in one page", md: "# This week\n\n## Top 3\n- [ ] \n- [ ] \n- [ ] \n\n## Money\n- Invoices to send:\n- Payments to chase:\n\n## Notes\n" },
  ];
  const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^\w])_(.+?)_(?=[^\w]|$)/g, "$1<i>$2</i>").replace(/`(.+?)`/g, "<code>$1</code>");
  function mdToHtml(md) {
    let out = "", list = null;
    const close = () => { if (list) { out += `</${list === "ol" ? "ol" : "ul"}>`; list = null; } };
    for (const line of String(md || "").split("\n")) {
      let m;
      if ((m = line.match(/^(#{1,3})\s+(.*)/))) { close(); out += `<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`; }
      else if ((m = line.match(/^\s*- \[( |x)\]\s?(.*)/i))) { if (list !== "todo") { close(); out += '<ul class="tl-todo">'; list = "todo"; } out += `<li${m[1].trim() ? ' data-done="1"' : ""}>${inl(m[2]) || "<br>"}</li>`; }
      else if ((m = line.match(/^\s*[-*]\s+(.*)/))) { if (list !== "ul") { close(); out += "<ul>"; list = "ul"; } out += `<li>${inl(m[1]) || "<br>"}</li>`; }
      else if ((m = line.match(/^\s*\d+\.\s+(.*)/))) { if (list !== "ol") { close(); out += "<ol>"; list = "ol"; } out += `<li>${inl(m[1]) || "<br>"}</li>`; }
      else if ((m = line.match(/^>\s?(.*)/))) { close(); out += `<blockquote>${inl(m[1])}</blockquote>`; }
      else if (/^---+$/.test(line.trim())) { close(); out += "<hr>"; }
      else { close(); out += line.trim() ? `<p>${inl(line)}</p>` : ""; }
    }
    close(); return out || "<p><br></p>";
  }
  const OK = { P: 1, H1: 1, H2: 1, H3: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, S: 1, STRIKE: 1, UL: 1, OL: 1, LI: 1, BLOCKQUOTE: 1, PRE: 1, CODE: 1, HR: 1, BR: 1, A: 1, DIV: 1, SPAN: 1 };
  function sanitize(html) {
    const t = document.createElement("template"); t.innerHTML = html;
    const walk = (n) => { [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) return;
      if (c.nodeType !== 1 || !OK[c.tagName]) { if (c.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|svg|SVG|IMG|VIDEO|AUDIO|FORM|INPUT|BUTTON|LINK|META)$/.test(c.tagName)) { walk(c); c.replaceWith(...c.childNodes); } else c.remove(); return; }
      const keep = {}; if (c.tagName === "A") { const h = c.getAttribute("href") || ""; if (/^(https?:|mailto:)/i.test(h)) keep.href = h; }
      if (c.tagName === "LI" && c.getAttribute("data-done")) keep["data-done"] = "1";
      if (c.tagName === "UL" && c.classList.contains("tl-todo")) keep.class = "tl-todo";
      [...c.attributes].forEach((a) => c.removeAttribute(a.name)); Object.entries(keep).forEach(([a, v]) => c.setAttribute(a, v));
      if (c.tagName === "A") { c.setAttribute("target", "_blank"); c.setAttribute("rel", "noopener"); }
      if (c.tagName === "DIV" || c.tagName === "SPAN") { walk(c); if (c.tagName === "DIV") { const p = document.createElement("p"); p.append(...c.childNodes); c.replaceWith(p); } else c.replaceWith(...c.childNodes); return; }
      walk(c); }); };
    walk(t.content); return t.innerHTML;
  }
  const words = (txt) => (txt || "").trim().split(/\s+/).filter(Boolean).length;
  return { TEMPLATES, mdToHtml, sanitize, words };
})();
'''
open(OUT + "/js/docs.js", "w").write(DOCS_JS)

# ---------------- Docs home ----------------
app_page("app/docs.html", "Docs", "docs", '''
<div class="flex flex-wrap items-center justify-between gap-3">
  <h2 class="text-[1.35rem] font-extrabold tracking-tight">All docs</h2>
  <div class="flex gap-2">
    <label class="bz-btn bz-btn-ghost cursor-pointer"><i class="fa-solid fa-file-import"></i>Import<input type="file" id="imp" accept=".md,.txt,.markdown,text/plain,text/markdown" multiple class="sr-only"></label>
    <div class="relative"><button id="newdoc" class="bz-btn bz-btn-dark"><i class="fa-solid fa-plus"></i>New doc<i class="fa-solid fa-chevron-down text-[10px] ml-1 opacity-70"></i></button>
      <div id="newpop" class="hidden absolute right-0 mt-2 w-64 bz-menu z-30"><a href="doc.html?new=1"><span class="ic bg-paper"><i class="fa-regular fa-file"></i></span>Blank doc</a><div class="h-px bg-line my-1"></div><div id="tplmenu"></div></div></div>
  </div>
</div>

<form id="ai" class="tl-aibox mt-6 mx-auto">
  <textarea id="aiq" rows="2" placeholder="Describe what you want to create… e.g. “A proposal for a wedding outfit order of 6 aso-ebi”" aria-label="Describe a doc to create"></textarea>
  <div class="flex items-center justify-between gap-2">
    <div class="relative"><button type="button" id="aiplus" class="tl-aib" title="Start from a template" aria-label="Templates"><i class="fa-solid fa-plus"></i></button></div>
    <div class="flex items-center gap-2"><button type="button" id="mic" class="tl-aib" title="Speak" aria-label="Speak"><i class="fa-solid fa-microphone"></i></button><button id="aigo" class="tl-aisend" aria-label="Create doc" data-busy="Writing…"><i class="fa-solid fa-arrow-up"></i></button></div>
  </div>
</form>

<div id="tpls" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5 max-w-[1000px] mx-auto"></div>

<div class="flex flex-wrap items-center gap-2 mt-8">
  <div class="relative"><button id="fbtn" class="tl-fb"><i class="fa-solid fa-filter"></i>Folder: <b id="flabel">All</b></button><div id="fpop" class="hidden absolute left-0 mt-2 w-56 bz-menu z-30"></div></div>
  <button id="sbtn" class="tl-fb"><i class="fa-solid fa-arrow-down-wide-short"></i>Sort: <b id="slabel">Last updated</b></button>
  <span class="w-px h-5 bg-line mx-1"></span><div id="ftags" class="flex flex-wrap gap-1.5"></div>
  <div class="ml-auto relative"><i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted"></i><input id="q" class="bz-input !pl-8 !py-2 sm:!w-60 !text-sm" placeholder="Search docs" aria-label="Search docs"></div>
</div>
<div id="list" class="mt-3"></div>''', r'''
const $ = (id) => document.getElementById(id), T = window.TDocs;
let rows = [], folder = "", sort = "updated";
const SORTS = [["updated", "Last updated"], ["created", "Date created"], ["name", "Name"]];
$("tpls").innerHTML = T.TEMPLATES.map((t) => `<a href="doc.html?new=1&t=${t.k}" class="tl-tpl"><span class="w-9 h-9 rounded-xl bg-paper grid place-items-center text-sm"><i class="fa-solid ${t.icon}"></i></span><span class="min-w-0"><b class="block text-[13.5px] truncate">${t.t}</b><span class="block text-xs text-muted truncate">${t.d}</span></span></a>`).join("");
$("tplmenu").innerHTML = T.TEMPLATES.map((t) => `<a href="doc.html?new=1&t=${t.k}"><span class="ic bg-paper"><i class="fa-solid ${t.icon}"></i></span>${t.t}</a>`).join("");
$("newdoc").onclick = (e) => { e.stopPropagation(); $("newpop").classList.toggle("hidden"); };
$("aiplus").onclick = (e) => { e.stopPropagation(); $("newpop").classList.toggle("hidden"); $("newdoc").scrollIntoView({ block: "nearest" }); };
document.addEventListener("click", (e) => { if (!e.target.closest("#newpop,#fpop")) { $("newpop").classList.add("hidden"); $("fpop").classList.add("hidden"); } });
$("aiq").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("ai").requestSubmit(); } });
// voice input where the browser supports it
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) $("mic").classList.add("hidden"); else $("mic").onclick = () => { const r = new SR(); r.lang = "en-NG"; r.onresult = (e) => { $("aiq").value += (($("aiq").value ? " " : "") + e.results[0][0].transcript); }; r.onerror = () => toast("Couldn't hear that. Try again.", "err"); r.start(); toast("Listening…"); };
async function createDoc(title, md, folder) {
  const html = T.mdToHtml(md), tmp = document.createElement("div"); tmp.innerHTML = html;
  return await api.m("records:save", { module: "notes", title: title || "Untitled", data: { html, body: tmp.innerText, folder: folder || undefined } });
}
$("ai").onsubmit = (e) => { e.preventDefault(); const q = $("aiq").value.trim(); if (!q) return $("aiq").focus();
  busy($("aigo"), async () => {
    let md = "";
    try { const r = await api.a("ai:chat", { messages: [{ role: "user", content: `Write a well-structured document for this request: "${q}". Start with a single "# Title" line. Use ## headings, short paragraphs, bullet lists and "- [ ] " checkboxes for action items. Reply with the document in markdown only, no commentary.` }] }, { silent: true }); md = r.text || ""; } catch {}
    if (!/^#\s/m.test(md)) md = `# ${q[0].toUpperCase() + q.slice(1)}\n\n## Overview\n${q}\n\n## Details\n- \n\n## Next steps\n- [ ] \n- [ ] `;
    const title = (md.match(/^#\s+(.+)$/m) || [, q])[1].slice(0, 120);
    const id = await createDoc(title, md.replace(/^#\s+.+\n?/m, ""));
    location.href = "doc.html?id=" + id; }).catch((err) => toast(err.message, "err")); };
$("imp").onchange = async (e) => { const files = [...e.target.files]; let last;
  for (const f of files) { const txt = await f.text(); const title = (txt.match(/^#\s+(.+)$/m) || [, f.name.replace(/\.(md|markdown|txt)$/i, "")])[1]; last = await createDoc(title, txt.replace(/^#\s+.+\n?/m, ""), "Imported"); }
  toast(`${files.length} doc${files.length > 1 ? "s" : ""} imported`); if (files.length === 1) location.href = "doc.html?id=" + last; else load(); };
$("sbtn").onclick = () => { const i = SORTS.findIndex((s) => s[0] === sort); sort = SORTS[(i + 1) % SORTS.length][0]; $("slabel").textContent = SORTS.find((s) => s[0] === sort)[1]; render(); };
$("fbtn").onclick = (e) => { e.stopPropagation(); const fs = [...new Set(rows.map((r) => r.data?.folder).filter(Boolean))];
  $("fpop").innerHTML = [["", "All folders"], ...fs.map((f) => [f, f])].map(([v, l]) => `<button data-f="${esc(v)}"><span class="ic bg-paper"><i class="fa-solid ${v ? "fa-folder" : "fa-layer-group"}"></i></span>${esc(l)}</button>`).join(""); $("fpop").classList.toggle("hidden"); };
$("fpop").onclick = (e) => { const b = e.target.closest("[data-f]"); if (!b) return; folder = b.dataset.f; $("flabel").textContent = folder || "All"; $("fpop").classList.add("hidden"); render(); };
$("q").oninput = render;
function render() {
  const s = $("q").value.toLowerCase();
  const fs = [...new Set(rows.map((r) => r.data?.folder).filter(Boolean))];
  $("ftags").innerHTML = fs.slice(0, 8).map((f) => `<button data-tag="${esc(f)}" class="tl-tag ${f === folder ? "on" : ""}">${esc(f)}</button>`).join("");
  $("ftags").querySelectorAll("[data-tag]").forEach((b) => (b.onclick = () => { folder = folder === b.dataset.tag ? "" : b.dataset.tag; $("flabel").textContent = folder || "All"; render(); }));
  let list = rows.filter((r) => (!folder || r.data?.folder === folder) && (!s || (r.title + " " + (r.data?.body || "")).toLowerCase().includes(s)));
  list.sort((a, b) => (!!b.data?.pinned - !!a.data?.pinned) || (sort === "name" ? a.title.localeCompare(b.title) : sort === "created" ? b.createdAt - a.createdAt : (b.updatedAt || 0) - (a.updatedAt || 0)));
  $("list").innerHTML = !rows.length ? `<div class="tl-table p-10 text-center"><span class="w-14 h-14 mx-auto rounded-2xl bg-blue-soft text-blue grid place-items-center text-xl"><i class="fa-solid fa-file-lines"></i></span><p class="font-extrabold mt-4">No docs yet</p><p class="text-sm text-muted mt-1">Describe one above, pick a template, or start blank.</p><a href="doc.html?new=1" class="bz-btn bz-btn-primary mt-4">New doc</a></div>`
    : `<div class="tl-table"><table><thead><tr><th class="tl-tname">Name</th><th>Folder</th><th>Words</th><th>Date updated</th><th>Created</th><th class="tl-tact"></th></tr></thead><tbody>${list.map((r) => `<tr data-id="${r._id}">
      <td class="tl-tname"><span class="flex items-center gap-3"><i class="fa-solid fa-file-lines text-blue"></i><b class="truncate">${esc(r.title)}</b>${r.data?.pinned ? '<i class="fa-solid fa-thumbtack text-yellow-deep text-xs"></i>' : ""}</span></td>
      <td>${r.data?.folder ? `<span class="inline-flex items-center gap-1.5"><i class="fa-regular fa-folder text-muted"></i>${esc(r.data.folder)}</span>` : '<span class="text-[#C4C6CD]">—</span>'}</td>
      <td class="text-muted">${T.words(r.data?.body)}</td><td>${date(r.updatedAt || r.createdAt)}</td><td class="text-muted">${date(r.createdAt)}</td>
      <td class="tl-tact"><button class="bz-icbtn !w-8 !h-8" data-pin title="${r.data?.pinned ? "Unpin" : "Pin"}" aria-label="Pin"><i class="fa-solid fa-thumbtack"></i></button><button class="bz-icbtn !w-8 !h-8 hover:!text-danger" data-del title="Delete" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></td></tr>`).join("") || `<tr><td colspan="6" class="text-center text-muted py-8">No docs match.</td></tr>`}</tbody></table></div>`;
}
$("list").onclick = async (e) => { const tr = e.target.closest("tr[data-id]"); if (!tr) return; const r = rows.find((x) => x._id === tr.dataset.id);
  if (e.target.closest("[data-pin]")) { await api.m("records:patchData", { id: r._id, data: { pinned: !r.data?.pinned } }); return load(); }
  if (e.target.closest("[data-del]")) { if (await BZ.confirm(`Delete “${r.title}”?`)) { await api.m("records:remove", { id: r._id }); toast("Doc deleted"); load(); } return; }
  location.href = "doc.html?id=" + r._id; };
async function load() { rows = await api.q("records:list", { module: "notes" }); render(); }
window.BZ_RELOAD = load; load();
''', extra='<script src="../js/docs.js"></script>')

# ---------------- Doc editor ----------------
app_page("app/doc.html", "Doc", "doc", '''
<div class="tl-docbar">
  <nav class="flex items-center gap-1.5 text-sm text-muted min-w-0"><a href="docs.html" class="hover:text-ink font-semibold"><i class="fa-solid fa-file-lines mr-1"></i>Docs</a><i class="fa-solid fa-chevron-right text-[9px]"></i><span id="crumb" class="truncate font-semibold text-ink">Untitled</span></nav>
  <div class="flex items-center gap-1.5 ml-auto"><span id="saved" class="text-xs text-muted font-semibold mr-2"></span>
    <button class="bz-icbtn" id="pin" title="Pin" aria-label="Pin"><i class="fa-solid fa-thumbtack"></i></button>
    <div class="relative"><button class="bz-icbtn" id="more" title="More" aria-label="More"><i class="fa-solid fa-ellipsis"></i></button>
      <div id="morepop" class="hidden absolute right-0 mt-2 w-56 bz-menu z-30"><button data-m="md"><span class="ic bg-paper"><i class="fa-brands fa-markdown"></i></span>Download as Markdown</button><button data-m="print"><span class="ic bg-paper"><i class="fa-solid fa-print"></i></span>Print or save as PDF</button><button data-m="copy"><span class="ic bg-paper"><i class="fa-regular fa-copy"></i></span>Copy text</button><button data-m="task"><span class="ic bg-paper"><i class="fa-solid fa-list-check"></i></span>Turn checklist into tasks</button><div class="h-px bg-line my-1"></div><button data-m="del"><span class="ic bg-[#FDECEC] text-danger"><i class="fa-solid fa-trash"></i></span><span class="text-danger">Delete doc</span></button></div></div>
  </div>
</div>
<article class="tl-doc">
  <div class="flex flex-wrap items-center gap-2 mb-4"><button id="folderBtn" class="tl-tag"><i class="fa-regular fa-folder mr-1"></i><span id="folderL">Add to folder</span></button><span id="meta" class="text-xs text-muted"></span></div>
  <h1 id="title" class="tl-dtitle" contenteditable="true" spellcheck="true" data-ph="Untitled"></h1>
  <div class="tl-tools" id="tools" role="toolbar" aria-label="Formatting">
    <select id="block" class="tl-tsel" aria-label="Text style"><option value="P">Text</option><option value="H1">Heading 1</option><option value="H2">Heading 2</option><option value="H3">Heading 3</option><option value="BLOCKQUOTE">Quote</option><option value="PRE">Code</option></select>
    <span class="tl-tsep"></span>
    <button data-c="bold" title="Bold (Ctrl B)" aria-label="Bold"><i class="fa-solid fa-bold"></i></button><button data-c="italic" title="Italic (Ctrl I)" aria-label="Italic"><i class="fa-solid fa-italic"></i></button><button data-c="underline" title="Underline" aria-label="Underline"><i class="fa-solid fa-underline"></i></button><button data-c="strikeThrough" title="Strikethrough" aria-label="Strikethrough"><i class="fa-solid fa-strikethrough"></i></button>
    <span class="tl-tsep"></span>
    <button data-c="insertUnorderedList" title="Bullet list" aria-label="Bullet list"><i class="fa-solid fa-list-ul"></i></button><button data-c="insertOrderedList" title="Numbered list" aria-label="Numbered list"><i class="fa-solid fa-list-ol"></i></button><button data-c="todo" title="Checklist" aria-label="Checklist"><i class="fa-regular fa-square-check"></i></button>
    <span class="tl-tsep"></span>
    <button data-c="link" title="Link" aria-label="Link"><i class="fa-solid fa-link"></i></button><button data-c="insertHorizontalRule" title="Divider" aria-label="Divider"><i class="fa-solid fa-minus"></i></button>
    <span class="ml-auto text-[11px] text-muted hidden md:inline">Type <kbd class="tl-kbd">/</kbd> for blocks</span>
  </div>
  <div id="ed" class="tl-ed" contenteditable="true" spellcheck="true" data-ph="Start writing, or type / for headings, lists and checklists…"></div>
</article>
<div id="slash" class="tl-slash hidden" role="listbox" aria-label="Insert block"></div>''', r'''
const $ = (id) => document.getElementById(id), T = window.TDocs, P = new URLSearchParams(location.search);
let id = P.get("id"), rec = null, dirty = false, timer = null, saving = false;
const ed = $("ed"), ti = $("title");
document.execCommand("defaultParagraphSeparator", false, "p");
async function init() {
  if (!id) { const tpl = T.TEMPLATES.find((t) => t.k === P.get("t")); const md = tpl ? tpl.md : "";
    const title = tpl ? tpl.t : "Untitled", body = md.replace(/^#\s+.+\n?/m, ""), html = T.mdToHtml(body);
    id = await api.m("records:save", { module: "notes", title, data: { html, body: "" } }); history.replaceState(null, "", "doc.html?id=" + id); }
  const rows = await api.q("records:list", { module: "notes" }); rec = rows.find((r) => r._id === id);
  if (!rec) { $("bz-main").innerHTML = `<div class="tl-table p-10 text-center mt-10"><p class="font-extrabold">This doc doesn't exist any more.</p><a href="docs.html" class="bz-btn bz-btn-primary mt-4">Back to docs</a></div>`; return; }
  ti.textContent = rec.title === "Untitled" ? "" : rec.title;
  ed.innerHTML = T.sanitize(rec.data?.html || T.mdToHtml(rec.data?.body || ""));
  document.title = (rec.title || "Doc") + " · tallyo";
  drawMeta(); if (!ti.textContent) ti.focus(); else ed.focus();
}
function drawMeta() { $("crumb").textContent = ti.textContent.trim() || "Untitled"; $("folderL").textContent = rec.data?.folder || "Add to folder";
  $("meta").textContent = `${T.words(ed.innerText)} words · edited ${date(rec.updatedAt || rec.createdAt)}`; $("pin").classList.toggle("!bg-yellow-soft", !!rec.data?.pinned); $("pin").classList.toggle("!text-yellow-deep", !!rec.data?.pinned); }
function changed() { dirty = true; $("saved").textContent = "Editing…"; clearTimeout(timer); timer = setTimeout(save, 700); drawMeta(); }
async function save() {
  if (!dirty || !rec || saving) return; saving = true; dirty = false;
  const html = T.sanitize(ed.innerHTML), body = ed.innerText.slice(0, 150000), title = ti.textContent.trim().slice(0, 200) || "Untitled";
  try { await api.m("records:save", { id, module: "notes", title, data: { ...rec.data, html, body } }, { silent: true }); rec = { ...rec, title, updatedAt: Date.now(), data: { ...rec.data, html, body } }; $("saved").innerHTML = '<i class="fa-solid fa-check text-blue mr-1"></i>Saved'; }
  catch (e) { dirty = true; $("saved").innerHTML = '<span class="text-danger">Not saved, retrying…</span>'; setTimeout(save, 3000); }
  finally { saving = false; if (dirty) save(); }
}
window.addEventListener("beforeunload", (e) => { if (dirty) { save(); e.preventDefault(); e.returnValue = ""; } });
ti.addEventListener("input", changed); ed.addEventListener("input", changed);
ti.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ed.focus(); } });
ti.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData.getData("text/plain") || "").replace(/\n/g, " ")); });
ed.addEventListener("paste", (e) => { const h = e.clipboardData.getData("text/html"); e.preventDefault();
  if (h) document.execCommand("insertHTML", false, T.sanitize(h)); else { const t = e.clipboardData.getData("text/plain"); document.execCommand("insertHTML", false, /^#|\n- /m.test(t) ? T.mdToHtml(t) : BZ.esc(t).replace(/\n/g, "<br>")); } });
// toolbar
function blockOf(n) { while (n && n !== ed) { if (n.nodeType === 1 && /^(P|H1|H2|H3|BLOCKQUOTE|PRE|LI)$/.test(n.tagName)) return n; n = n.parentNode; } return null; }
function setBlock(tag) { document.execCommand("formatBlock", false, tag); changed(); }
function toggleTodo() { const sel = getSelection(); let b = blockOf(sel.anchorNode);
  const ul = b && b.closest("ul"); if (ul && ul.classList.contains("tl-todo")) { ul.classList.remove("tl-todo"); return changed(); }
  if (!ul) document.execCommand("insertUnorderedList"); const ul2 = blockOf(getSelection().anchorNode)?.closest("ul"); if (ul2) ul2.classList.add("tl-todo"); changed(); }
$("tools").addEventListener("mousedown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
$("tools").onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; ed.focus(); const c = b.dataset.c;
  if (c === "todo") return toggleTodo();
  if (c === "link") { const u = prompt("Link address (https://…)"); if (u && /^(https?:|mailto:)/i.test(u.trim())) document.execCommand("createLink", false, u.trim()); return changed(); }
  document.execCommand(c); changed(); };
$("block").onchange = () => { ed.focus(); setBlock($("block").value); };
document.addEventListener("selectionchange", () => { const b = blockOf(getSelection().anchorNode); if (b) $("block").value = /^(H1|H2|H3|BLOCKQUOTE|PRE)$/.test(b.tagName) ? b.tagName : "P";
  $("tools").querySelectorAll("[data-c]").forEach((x) => { try { x.classList.toggle("on", ["bold", "italic", "underline", "strikeThrough", "insertUnorderedList", "insertOrderedList"].includes(x.dataset.c) && document.queryCommandState(x.dataset.c)); } catch {} }); });
// checklist ticking: click the box area of a todo item
ed.addEventListener("click", (e) => { const li = e.target.closest("ul.tl-todo > li"); if (!li) return; const r = li.getBoundingClientRect(); if (e.clientX - r.left < 26) { li.toggleAttribute("data-done"); if (li.hasAttribute("data-done")) li.setAttribute("data-done", "1"); changed(); } });
// markdown shortcuts at line start + slash menu
const SL = [["H1", "Heading 1", "fa-heading", "Big section heading"], ["H2", "Heading 2", "fa-heading", "Medium heading"], ["H3", "Heading 3", "fa-heading", "Small heading"], ["P", "Text", "fa-paragraph", "Plain paragraph"], ["UL", "Bullet list", "fa-list-ul", "Simple list"], ["OL", "Numbered list", "fa-list-ol", "Ordered steps"], ["TODO", "Checklist", "fa-square-check", "Tick things off"], ["BLOCKQUOTE", "Quote", "fa-quote-left", "Highlight a note"], ["PRE", "Code", "fa-code", "Monospace block"], ["HR", "Divider", "fa-minus", "Separate sections"]];
let slashOn = false, slashSel = 0, slashList = SL, slashQ = "";
function caretIn(el) { const r = document.createRange(), sel = getSelection(); if (!el.textContent) { el.innerHTML = "<br>"; r.setStart(el, 0); r.collapse(true); } else { r.selectNodeContents(el); r.collapse(false); } sel.removeAllRanges(); sel.addRange(r); }
// leave a list: turn the current (empty) list item into a paragraph after the list
function escapeList(li) { const list = li.parentNode, p = document.createElement("p"); p.innerHTML = li.innerHTML.trim() ? li.innerHTML : "<br>";
  const after = [...list.children].slice([...list.children].indexOf(li) + 1); li.remove();
  list.after(p); if (after.length) { const rest = document.createElement(list.tagName); if (list.className) rest.className = list.className; after.forEach((x) => rest.appendChild(x)); p.after(rest); }
  if (!list.children.length) list.remove(); caretIn(p); return p; }
function slashApply(k) { const sel = getSelection(); let b = blockOf(sel.anchorNode); if (b) { const t = b.textContent; const i = t.lastIndexOf("/"); if (i >= 0) { b.textContent = t.slice(0, i); caretIn(b); } }
  hideSlash(); if (b && b.tagName === "LI" && !["UL", "OL", "TODO"].includes(k)) b = escapeList(b); if (k === "UL") document.execCommand("insertUnorderedList"); else if (k === "OL") document.execCommand("insertOrderedList"); else if (k === "TODO") toggleTodo(); else if (k === "HR") document.execCommand("insertHorizontalRule"); else setBlock(k); changed(); }
function showSlash() { const r = getSelection().getRangeAt(0).getBoundingClientRect(), s = $("slash");
  slashList = SL.filter((x) => !slashQ || x[1].toLowerCase().includes(slashQ)); slashSel = Math.min(slashSel, Math.max(0, slashList.length - 1));
  if (!slashList.length) return hideSlash();
  s.innerHTML = `<div class="tl-mh">Blocks</div>` + slashList.map((x, i) => `<button data-k="${x[0]}" class="${i === slashSel ? "on" : ""}"><span class="w-8 h-8 rounded-lg bg-paper grid place-items-center text-xs"><i class="fa-solid ${x[2]}"></i></span><span class="text-left"><b class="block text-[13px]">${x[1]}</b><span class="block text-[11px] text-muted">${x[3]}</span></span></button>`).join("");
  s.style.left = Math.min(innerWidth - 270, r.left) + "px"; s.style.top = Math.min(innerHeight - 320, r.bottom + 8) + "px"; s.classList.remove("hidden"); slashOn = true; }
function hideSlash() { $("slash").classList.add("hidden"); slashOn = false; slashQ = ""; slashSel = 0; }
$("slash").addEventListener("mousedown", (e) => { const b = e.target.closest("[data-k]"); if (b) { e.preventDefault(); slashApply(b.dataset.k); } });
ed.addEventListener("keydown", (e) => {
  if (slashOn) { if (e.key === "ArrowDown") { slashSel = (slashSel + 1) % slashList.length; showSlash(); e.preventDefault(); return; } if (e.key === "ArrowUp") { slashSel = (slashSel - 1 + slashList.length) % slashList.length; showSlash(); e.preventDefault(); return; }
    if (e.key === "Enter") { e.preventDefault(); slashApply(slashList[slashSel][0]); return; } if (e.key === "Escape") { hideSlash(); return; } }
  if (e.key === " ") { const b = blockOf(getSelection().anchorNode);
    if (b && b.tagName === "LI" && b.textContent === "[]") { e.preventDefault(); b.textContent = ""; caretIn(b); const ul = b.parentNode; if (ul.tagName === "UL") { ul.classList.add("tl-todo"); changed(); } return; }
    if (b && b.tagName === "LI" && /^#{1,3}$/.test(b.textContent)) { e.preventDefault(); const lv = b.textContent.length; b.textContent = ""; escapeList(b); setBlock("H" + lv); return; }
    if (b && b.tagName === "P") { const t = b.textContent, map = { "#": "H1", "##": "H2", "###": "H3", ">": "BLOCKQUOTE" };
    if (map[t]) { e.preventDefault(); b.textContent = ""; caretIn(b); setBlock(map[t]); return; } if (t === "-" || t === "*") { e.preventDefault(); b.textContent = ""; caretIn(b); document.execCommand("insertUnorderedList"); return changed(); } if (t === "1.") { e.preventDefault(); b.textContent = ""; caretIn(b); document.execCommand("insertOrderedList"); return changed(); } if (t === "[]") { e.preventDefault(); b.textContent = ""; caretIn(b); toggleTodo(); return; } } }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); dirty = true; save(); }
});
ed.addEventListener("input", (e) => { const b = blockOf(getSelection().anchorNode); const t = b ? b.textContent : ""; const i = t.lastIndexOf("/");
  if (i >= 0 && (i === 0 || /\s/.test(t[i - 1])) && !/\s/.test(t.slice(i + 1))) { slashQ = t.slice(i + 1).toLowerCase(); showSlash(); } else if (slashOn) hideSlash(); });
ed.addEventListener("blur", () => setTimeout(hideSlash, 150));
// header actions
$("pin").onclick = async () => { await api.m("records:patchData", { id, data: { pinned: !rec.data?.pinned } }); rec.data = { ...rec.data, pinned: !rec.data?.pinned }; drawMeta(); toast(rec.data.pinned ? "Pinned" : "Unpinned"); };
$("folderBtn").onclick = () => { const m = modal(`<form class="p-6 space-y-4"><h3 class="text-xl font-extrabold pr-10">Folder</h3><input id="fn" class="bz-input" value="${esc(rec.data?.folder || "")}" placeholder="e.g. Clients, Ideas, SOPs"><div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary">Save</button></div></form>`);
  m.el.querySelector("form").onsubmit = async (e) => { e.preventDefault(); const f = m.el.querySelector("#fn").value.trim() || undefined; await api.m("records:patchData", { id, data: { folder: f } }); rec.data = { ...rec.data, folder: f }; drawMeta(); m.close(); }; };
$("more").onclick = (e) => { e.stopPropagation(); $("morepop").classList.toggle("hidden"); };
document.addEventListener("click", (e) => { if (!e.target.closest("#morepop")) $("morepop").classList.add("hidden"); });
function toMd() { const out = []; const walk = (n) => n.childNodes.forEach((c) => { if (c.nodeType !== 1) { if (c.textContent.trim()) out.push(c.textContent); return; } const t = c.tagName, tx = c.innerText.trim();
  if (/^H[123]$/.test(t)) out.push("#".repeat(+t[1]) + " " + tx); else if (t === "UL" || t === "OL") [...c.children].forEach((li, i) => out.push((c.classList.contains("tl-todo") ? (li.hasAttribute("data-done") ? "- [x] " : "- [ ] ") : t === "OL" ? i + 1 + ". " : "- ") + li.innerText.trim()));
  else if (t === "BLOCKQUOTE") out.push("> " + tx); else if (t === "HR") out.push("---"); else if (t === "PRE") out.push("```\n" + c.innerText + "\n```"); else out.push(tx); out.push(""); }); walk(ed); return `# ${ti.textContent.trim() || "Untitled"}\n\n` + out.join("\n").replace(/\n{3,}/g, "\n\n"); }
$("morepop").onclick = async (e) => { const b = e.target.closest("[data-m]"); if (!b) return; $("morepop").classList.add("hidden"); const k = b.dataset.m;
  if (k === "md") BZ.download(new Blob([toMd()], { type: "text/markdown" }), (ti.textContent.trim() || "doc").replace(/[^\w-]+/g, "-") + ".md");
  if (k === "copy") { await navigator.clipboard.writeText(ed.innerText); toast("Copied"); }
  if (k === "print") { const w = window.open("", "_blank"); w.document.write(`<title>${esc(ti.textContent)}</title><style>body{font:16px/1.7 system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;color:#0E0E10}ul.tl-todo{list-style:none;padding-left:0}ul.tl-todo li::before{content:"☐ "}ul.tl-todo li[data-done]::before{content:"☑ "}blockquote{border-left:3px solid #3D2EFF;margin:0;padding-left:14px;color:#555}pre{background:#f4f4f4;padding:12px;border-radius:8px}</style><h1>${esc(ti.textContent)}</h1>${T.sanitize(ed.innerHTML)}`); w.document.close(); w.print(); }
  if (k === "task") { const items = [...ed.querySelectorAll("ul.tl-todo > li:not([data-done])")].map((li) => li.innerText.trim()).filter(Boolean); if (!items.length) return toast("No unticked checklist items in this doc.", "err");
    for (const t of items) await api.m("records:save", { module: "tasks", title: t.slice(0, 200), status: "todo", party: ti.textContent.trim().slice(0, 100) || undefined, data: { priority: "Normal" } }); toast(`${items.length} task${items.length > 1 ? "s" : ""} created`); }
  if (k === "del") { if (await BZ.confirm("Delete this doc?")) { dirty = false; await api.m("records:remove", { id }); location.href = "docs.html"; } } };
init().catch((e) => toast(e.message, "err"));
''', extra='<script src="../js/docs.js"></script>')
print("ok")
