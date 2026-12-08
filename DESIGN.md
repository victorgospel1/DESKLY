# Tallyo design

**App:** Finexy-style layout in Tallyo colours (green #1F9D55, lime #C8F25A, ink; no red): white header bar with
search, labelled sidebar (Menu / General), pop-out card beside the clicked item, white stat tiles.
Files: `css/shell2.css`, `js/shell2.js`.
**Onboarding:** `js/welcome.js` shows four welcome screens the first time someone opens the dashboard.
**Website:** Baseline-style homepage (`index.html`, `css/site2.css`, builder `site_baseline.py`) using real
screenshots of the app (`img/hero-dash.webp`, `img/hero-ledger.webp`, `img/hero-phone.webp`).

Base: the October 21 look (green and lime, top tab bar, icon rail, light and dark), with the
Progress O logo (dark tile, lime ring, white t).

Extra layer, kept in its own files so the page builders never overwrite it:
- `css/fun.css`: the dashboard board, calm motion (cards rise in, chart bars grow, the spending
  bar fills), the "Install app" button and the homepage "What Tallyo does for you" section.
- `js/fun.js`: the dashboard board.
- `js/pwa.js`, `sw.js`, `manifest.webmanifest`, `offline.html`, `img/icons/`: the installable app.
- `vendor/`: pinned copies of every outside library (Convex client, icons, charts, PDF and Excel tools).
  Versions are in `vendor/VERSIONS.txt`. Nothing loads from a CDN any more.
- `js/offline.js`: keeps the last data each page loaded (IndexedDB, per account, wiped on logout)
  and queues sales, expenses, payments, customers and record edits made offline, then syncs them.

## Dashboard board
- Every dashboard card sits in one 12-column grid (6 on tablets, 1 on phones) that packs itself.
- Move: drag the dots in a card's top-right corner (or focus them and use the arrow keys).
- Resize: drag the lines in the bottom-right corner. Double-click them to reset.
- Expand: the arrows button opens the card almost full screen. Esc or a click outside closes it.
- Layout is saved per browser in `tl_board_v1`. The reset button next to "Customise" restores it.

## Installing
- "Install app" in the app top bar, a "Tallyo app" section at the top of Settings, an
  "Install the app" button on the homepage, and a small banner on phones.
- If the browser has a one-tap install prompt, the button opens it; otherwise it shows the steps
  for that phone or browser.
