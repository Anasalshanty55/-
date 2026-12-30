# one bundle, then stills -> contact sheet(s). usage: bash projects/akher/stills.sh out.jpg "labels,.." cols per frame...
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
out=$1; lab=$2; cols=$3; per=$4; shift 4; rm -rf ../st; mkdir -p ../st
node projects/akher/stills.mjs "$B" "$@" && .venv/bin/python projects/akher/sheet.py "$out" "$lab" $cols $per
