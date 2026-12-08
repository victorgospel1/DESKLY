// Swaps the earlier coral palette for Deckly teal across css/js/html/svg. Run once from the project root: node swap-teal.js
const fs = require("fs"), path = require("path");
const map = [[/#e4572e/gi, "#1f5a54"], [/#b8421f/gi, "#143f3a"], [/#fbe6df/gi, "#f0e6dc"], [/#ead0c7/gi, "#d9e4e1"], [/#f1c9bb/gi, "#cfe0db"], [/#f3b9a6/gi, "#a9c8c2"], [/#f08a6a/gi, "#4f8f86"], [/#fff7f4/gi, "#f4f8f7"], [/#fde8e4/gi, "#fbe6e2"], [/228, ?87, ?46/g, "31, 90, 84"], [/%23e4572e/gi, "%231f5a54"], [/%23b8421f/gi, "%23143f3a"], [/%23fbe6df/gi, "%23f0e6dc"]];
let n = 0;
(function walk(d) { for (const f of fs.readdirSync(d)) { if (f === "node_modules" || f === ".git") continue; const p = path.join(d, f), s = fs.statSync(p); if (s.isDirectory()) walk(p); else if (/\.(css|js|html|svg)$/.test(f)) { let t = fs.readFileSync(p, "utf8"), o = t; for (const [a, b] of map) t = t.replace(a, b); if (t !== o) { fs.writeFileSync(p, t); n++; } } } })(".");
console.log("updated", n, "files");
