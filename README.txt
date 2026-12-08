DECKLY (InvestIQ look) - how to apply
1. BACK UP your tallyo folder first.
2. Copy these files into your tallyo folder, keeping the same sub-folders:
   css/deckly.css, js/deckly.js, app/dashboard.html, img/deckly-mark.svg, img/deckly-logo.svg (replaces your dashboard), apply-deckly.js, recolor.js
3. In the tallyo folder run:
   node recolor.js        (removes every blue/yellow, makes the accent orange)
   node apply-deckly.js   (adds the new design to every page, deletes the old v3 design files)
4. Restart "npx serve", then Ctrl+Shift+R in the browser.

TEAL UPDATE: after copying files run: node swap-palette.js (moves the whole site to orange + lime + black), then node recolor.js, node apply-deckly.js.

BRAND UPDATE: copy img/icons/* into img/icons/, img/shot-*.webp and img/tallyo-mark.svg into img/, img/public-icons/favicon-64.png into public/icons/, and manifest.webmanifest to the root. Public brand/mark.svg = img/deckly-mark.svg. Then run: node rename-brand.js (renames Tallyo to Deckly everywhere), then node swap-palette.js, node recolor.js, node apply-deckly.js.
