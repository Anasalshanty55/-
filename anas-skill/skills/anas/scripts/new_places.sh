#!/bin/bash
# new_places.sh <project folder> : adds the Blender place kit to a project made by new_project.sh, with fonts and a Python that has Blender (bpy)
set -e; H=$(cd "$(dirname "$0")/.." && pwd); D=$1; [ -f "$D/lib.js" ] || { echo "usage: new_places.sh <project folder made by new_project.sh>"; exit 1; }
[ -e "$D/plates" ] && { echo "$D already has plates/"; exit 1; }
cp -r "$H"/assets/places/plates "$D"/; cp "$H"/assets/places/{places.html,r.js,eng.js,type.js,shots-demo.js,tl-demo.js} "$D"/; cd "$D"; mkdir -p plates/out plates/tex
npm i --no-audit --no-fund --silent @fontsource/{lalezar,rakkas,aref-ruqaa,amiri,marhey,playpen-sans-arabic}
[ -x .venv/bin/python ] || { python3 -m venv .venv; .venv/bin/pip -q install bpy numpy pillow uharfbuzz fonttools shapely; }
.venv/bin/python -c "import bpy;print('Blender',bpy.app.version_string)"; echo "ready: node plates/tex.js ; bash plates/run.sh kitchen ; .venv/bin/python plates/pack.py"
