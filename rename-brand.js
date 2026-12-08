// Renames the visible brand Tallyo -> Deckly in every html/js/json/webmanifest file. Run once from project root: node rename-brand.js
const fs = require("fs"), path = require("path"); let n = 0;
(function walk(d) { for (const f of fs.readdirSync(d)) { if (["node_modules", ".git"].includes(f) || /^package(-lock)?\.json$/.test(f)) continue; const p = path.join(d, f), s = fs.statSync(p); if (s.isDirectory()) walk(p); else if (/\.(html|js|json|webmanifest)$/.test(f)) { const o = fs.readFileSync(p, "utf8"), t = o.replace(/\bTallyo\b/g, "Deckly").replace(/\bTALLYO\b/g, "DECKLY").replace(/tallyo\.app/g, "deckly.app"); if (t !== o) { fs.writeFileSync(p, t); n++; } } } })(".");
console.log("renamed in", n, "files");
