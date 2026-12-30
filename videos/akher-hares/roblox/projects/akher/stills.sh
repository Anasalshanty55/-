# one Remotion bundle, then stills at given frames -> contact sheet. usage: bash projects/akher/stills.sh out.jpg f1 f2 ...
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
out=$1; shift; rm -rf /tmp/claude-0/s/941579925247/scratchpad/qalaa/st; mkdir -p /tmp/claude-0/s/941579925247/scratchpad/qalaa/st
node projects/akher/stills.mjs "$B" "$@" && .venv/bin/python projects/akher/sheet.py "$out"
