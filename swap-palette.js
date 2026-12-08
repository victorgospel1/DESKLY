// Moves the whole site onto the Deckly palette (orange + lime green + black). Safe to run on a coral OR teal tree. Run once from project root: node swap-palette.js
const fs = require("fs"), path = require("path");
const map = [[/#1f5a54/gi, "#e4572e"], [/#143f3a/gi, "#b8421f"], [/#d9e4e1/gi, "#f4d9cf"], [/#cfe0db/gi, "#f1c9bb"], [/#a9c8c2/gi, "#f3b9a6"], [/#4f8f86/gi, "#f08a6a"], [/#f4f8f7/gi, "#fff7f4"], [/31, ?90, ?84/g, "228, 87, 46"], [/%231f5a54/gi, "%23e4572e"], [/%23143f3a/gi, "%23b8421f"]];
let n = 0;
(function walk(d) { for (const f of fs.readdirSync(d)) { if (f === "node_modules" || f === ".git" || f === "deckly.css" || f === "dashboard.html" || f === "deckly.js") continue; const p = path.join(d, f), s = fs.statSync(p); if (s.isDirectory()) walk(p); else if (/\.(css|js|html|svg)$/.test(f)) { let t = fs.readFileSync(p, "utf8"), o = t; for (const [a, b] of map) t = t.replace(a, b); if (t !== o) { fs.writeFileSync(p, t); n++; } } } })(".");
console.log("updated", n, "files (deckly.css, deckly.js and dashboard.html are shipped already finished)");
