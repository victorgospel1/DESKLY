const { chromium } = require('playwright'); const fs = require('fs');
const INK = '#121214';
const INNER = `<circle cx="32" cy="32" r="19" fill="none" stroke="#2A2A30" stroke-width="7"/><path d="M32 13a19 19 0 1 1 -19 19" fill="none" stroke="#60A5FA" stroke-width="7" stroke-linecap="round"/><path d="M30 23v12c0 3 1.6 4.5 4.5 4.5H36M25 28h11" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/>`;
const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="18" fill="${INK}"/>${INNER}</svg>`;
const full = (sc) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${INK}"/><g transform="translate(32 32) scale(${sc}) translate(-32 -32)">${INNER}</g></svg>`;
(async () => { const b = await chromium.launch(); const pg = await b.newPage(); const out = (process.env.TALLYO_ROOT || require('path').join(__dirname, '..', 'tallyo')) + '/img/icons/';
  for (const [name, svg, size, transparent] of [['icon-192.png', tile, 192, true], ['icon-512.png', tile, 512, true], ['maskable-192.png', full(.82), 192], ['maskable-512.png', full(.82), 512], ['apple-touch-icon.png', full(1), 180], ['favicon-32.png', tile, 32, true]]) {
    await pg.setViewportSize({ width: size, height: size });
    await pg.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await pg.screenshot({ path: out + name, omitBackground: !!transparent, clip: { x: 0, y: 0, width: size, height: size } }); }
  await b.close(); })();
