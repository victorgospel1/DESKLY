// Adds the Deckly stylesheet + script to every app/admin page and removes the older v3 design links.
const fs = require("fs"), path = require("path");
const CSS = '<link rel="stylesheet" href="../css/deckly.css?v=' + Date.now() + '">', JS = '<script src="../js/deckly.js?v=' + Date.now() + '"></script>';
let n = 0;
for (const dir of ["app", "admin"]) {
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".html"))) {
    const p = path.join(dir, f); let h = fs.readFileSync(p, "utf8"), o = h;
    h = h.replace(/<link[^>]*(v3|deckly)\.css[^>]*>/g, "").replace(/<script[^>]*(v3|deckly)\.js[^>]*><\/script>/g, "");
    h = h.replace("</head>", CSS + "</head>");
    h = h.replace(/<\/body>/i, JS + "</body>");
    if (h !== o) { fs.writeFileSync(p, h); n++; }
  }
}
for (const f of ["css/v3.css", "js/v3.js"]) if (fs.existsSync(f)) { fs.unlinkSync(f); console.log("removed", f); }
console.log("Deckly applied to", n, "pages");
