#!/bin/sh
# Rebuild css/tw.css after adding new Tailwind classes to any page (replaces the slow CDN script).
cd /tmp/claude-0/sp/twb && NODE_PATH=/tmp/vend/node_modules /tmp/vend/node_modules/.bin/tailwindcss -c tailwind.config.js -i in.css -o /home/claude/bizsuite/css/tw.css --minify
