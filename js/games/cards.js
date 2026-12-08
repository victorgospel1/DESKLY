/* Shared playing-card helpers. */
window.TG_CARDS = {
  SUITS: ["♠", "♥", "♦", "♣"],
  RANKS: ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"],
  deck(n = 1) { const d = []; for (let k = 0; k < n; k++) for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ s, r, up: false }); return d; },
  red: (c) => c.s === 1 || c.s === 2,
  css: `.cd{position:absolute;border-radius:9%/6.5%;background:#fff;box-shadow:0 0 0 1px rgba(21,23,31,.14),0 2px 4px rgba(21,23,31,.12);font-weight:800;line-height:1;overflow:hidden;user-select:none;color:#0E0E10}
    .cd.r{color:#E5484D}.cd .tl{position:absolute;left:7%;top:6%;text-align:center;font-size:calc(var(--cw)*.2)}.cd .tl i{display:block;font-style:normal;font-size:calc(var(--cw)*.17);margin-top:1px}
    .cd .mid{position:absolute;inset:0;display:grid;place-items:center;font-size:calc(var(--cw)*.46)}.cd .br{position:absolute;right:7%;bottom:6%;transform:rotate(180deg);text-align:center;font-size:calc(var(--cw)*.2)}.cd .br i{display:block;font-style:normal;font-size:calc(var(--cw)*.17)}
    .cd.face .mid{font-size:calc(var(--cw)*.34);background:linear-gradient(180deg,#F7F8FC,#EEF1F9);inset:20% 16%;border-radius:8px}
    .cd.bk{background:#0E0E10;background-image:radial-gradient(rgba(221,255,74,.22) 1px,transparent 1.6px),linear-gradient(135deg,#1E2230,#0E0E10);background-size:8px 8px,100% 100%;box-shadow:0 0 0 1px rgba(255,255,255,.08) inset,0 0 0 1px rgba(21,23,31,.3),0 2px 4px rgba(21,23,31,.15)}
    .cd.bk::after{content:"";position:absolute;inset:8%;border-radius:7%/5%;border:1.5px solid rgba(221,255,74,.35)}.cd.sel{box-shadow:0 0 0 3px #3D2EFF,0 6px 14px rgba(21,23,31,.25)}`,
  html(c, style = "", extra = "") {
    if (!c.up) return `<div class="cd bk ${extra}" style="${style}"></div>`;
    const R = this.RANKS[c.r - 1], S = this.SUITS[c.s], face = c.r > 10;
    return `<div class="cd ${this.red(c) ? "r" : ""} ${face ? "face" : ""} ${extra}" style="${style}"><span class="tl">${R}<i>${S}</i></span><span class="mid">${face ? R + S : S}</span><span class="br">${R}<i>${S}</i></span></div>`;
  },
};
