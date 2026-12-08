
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
