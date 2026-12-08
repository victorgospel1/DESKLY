// node recolor.js   (run inside your tallyo folder)
// Replaces every blue (and the earlier yellow) in the app's CSS, JS and HTML with Deckly orange / black. Safe to run twice.
const fs = require("fs"), path = require("path");
const SKIP_DIR = new Set(["node_modules", ".next", "vendor", "convex", "games", ".git", "tests", "scripts", "builders", "tallyo", "public"]);
const SKIP_FILE = new Set(["v3.css", "v3.js", "deckly.css", "deckly.js", "sw.js"]);
const YEL = "#E4572E", YEL_DEEP = "#B8421F", YEL_SOFT = "#FBE6DF", INK = "#121212";   // Deckly teal

const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const isBlue = (r, g, b) => (g >= 150 && g - r >= 60 && g - b >= 60) || (r >= 190 && g >= 60 && g <= 140 && b <= 90 && r - b >= 120 && !(r > 215 && g < 110)) || (r >= 190 && g >= 60 && g <= 140 && b <= 90 && r - b >= 120) || (b >= 150 && b - r >= 55 && b - g >= 18) || (r >= 190 && b >= 240 && b - r >= 12 && b >= g && g >= r)
  || [[255,221,0],[230,199,0],[255,246,191],[255,233,77]].some((c) => c[0] === r && c[1] === g && c[2] === b);   // also the earlier yellow
const shade = (r, g, b) => { const L = lum(r, g, b); return L > 200 ? YEL_SOFT : L < 85 ? YEL_DEEP : YEL; };
const hex2 = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
const hexToRgb = (hex) => hex2(hex);

const HEX = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g;
const RGB = /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([\d.]+)\s*)?\)/g;
const RGBS = /rgba?\(\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*(\/[^)]*)?\)/g;   // space syntax used by Tailwind: rgb(37 99 235 / .5)

function recolor(str, mode) {
  str = str.replace(/%23([0-9a-fA-F]{6})(?![0-9a-zA-Z])/g, (m, h) => { const [r, g, b] = hex2(h); if (!isBlue(r, g, b)) return m; return "%23" + (mode === "ink" ? INK : shade(r, g, b)).slice(1); });   // colours inside url-encoded SVG icons           // mode: "ink" (text/border) or "fill" (backgrounds, everything else)
  str = str.replace(HEX, (m, h) => { const [r, g, b] = hex2(h); if (!isBlue(r, g, b)) return m; return mode === "ink" ? INK : shade(r, g, b); });
  str = str.replace(RGB, (m, r, g, b, a) => { r = +r; g = +g; b = +b; if (!isBlue(r, g, b)) return m;
    const base = mode === "ink" ? [18, 18, 18] : hexToRgb(shade(r, g, b)); return a !== undefined ? `rgba(${base[0]}, ${base[1]}, ${base[2]}, ${a})` : `rgb(${base[0]}, ${base[1]}, ${base[2]})`; });
  str = str.replace(RGBS, (m, r, g, b, a) => { r = +r; g = +g; b = +b; if (!isBlue(r, g, b)) return m;
    const base = mode === "ink" ? [18, 18, 18] : hexToRgb(shade(r, g, b)); return `rgb(${base[0]} ${base[1]} ${base[2]}${a ? " " + a : ""})`; });
  return str;
}
const hasBlue = (s) => { let f = false; s.replace(/%23([0-9a-fA-F]{6})(?![0-9a-zA-Z])/g, (m, h) => { const [r, g, b] = hex2(h); if (isBlue(r, g, b)) f = true; return m; }); s.replace(HEX, (m, h) => { const [r, g, b] = hex2(h); if (isBlue(r, g, b)) f = true; return m; }); s.replace(RGB, (m, r, g, b) => { if (isBlue(+r, +g, +b)) f = true; return m; }); s.replace(RGBS, (m, r, g, b) => { if (isBlue(+r, +g, +b)) f = true; return m; }); return f; };

function css(src) {
  // declarations: prop: value  (ends at ; or } or newline-closing)
  return src.replace(/([\w-]+)\s*:\s*([^;{}]*?)(?=;|\}|$)/gm, (m, prop, val) => {
    if (!hasBlue(val)) return m;
    const p = prop.toLowerCase();
    const ink = p === "color" || p === "caret-color" || p.startsWith("text-decoration") || p === "-webkit-text-fill-color" || /^border|^outline|column-rule/.test(p);
    return prop + ": " + recolor(val, ink ? "ink" : "fill");
  });
}
function code(src) {   // js / html
  // property-aware first
  src = src.replace(/((?:^|[^\w-])(?:color|border[\w-]*|outline[\w-]*|stroke|caret-color|text-blue)\s*[:=]\s*["'`]?\s*)([^;"'`}\n]*)/gi, (m, pre, val) => hasBlue(val) ? pre + recolor(val, "ink") : m);
  src = src.replace(/(text-\[|border-\[|ring-\[|outline-\[|accent-\[|decoration-\[)(#[0-9a-fA-F]{3,6})\]/g, (m, pre, h) => pre + recolor(h, "ink") + "]");
  // everything else is a fill / background
  return recolor(src, "fill");
}
let files = 0, changed = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIR.has(e.name)) walk(p); continue; }
    if (SKIP_FILE.has(e.name)) continue;
    const ext = path.extname(e.name).toLowerCase();
    if (![".css", ".js", ".html"].includes(ext)) continue;
    if (/\.min\./.test(e.name)) continue;
    const s = fs.readFileSync(p, "utf8"); files++;
    if (!hasBlue(s)) continue;
    const out = ext === ".css" ? css(s) : code(s);
    if (out !== s) { fs.writeFileSync(p, out); changed++; }
  }
}
walk(process.cwd());
console.log("Checked " + files + " files, changed " + changed + ". Blue and yellow are now Deckly orange. Hard-refresh (Ctrl+Shift+R).");
