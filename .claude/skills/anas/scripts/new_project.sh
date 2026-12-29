#!/bin/bash
# new_project.sh <folder>  : copies the engine and sound tools, then installs three, esbuild and the font
set -e; H=$(cd "$(dirname "$0")/.." && pwd); D=$1; [ -n "$D" ] || { echo "usage: new_project.sh <folder>"; exit 1; }
[ -e "$D/shots.js" ] && { echo "$D already has a project; choose another folder"; exit 1; }
mkdir -p "$D"; cp "$H"/assets/engine/* "$H"/assets/sound/* "$H"/scripts/{sheet.sh,render.sh,check.py} "$D"/; cd "$D"; npm i --no-audit --no-fund --silent
node -e "require('playwright')" 2>/dev/null || echo "Playwright is missing: install it with its chromium"
python3 -c "import numpy,scipy" || echo "numpy/scipy missing"; echo "ready: $D  (try: node r.js s st all && bash sheet.sh st sheet.jpg)"
