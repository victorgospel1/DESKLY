#!/bin/sh
cd "$(dirname "$0")"
[ -x node_modules/.bin/next ] || npm install
npm run build && (sleep 3; (open http://localhost:3000 || xdg-open http://localhost:3000) >/dev/null 2>&1 &) && npm start
