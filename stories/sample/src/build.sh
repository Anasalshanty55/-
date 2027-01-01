#!/bin/sh
# bash build.sh out.mp4  (voice.wav and mix.wav come from: sound.py cues.json && mix.py voice.wav sfx.wav music.wav mix.wav)
set -e; cd "$(dirname "$0")"; OUT=${1:-out.mp4}; N=2190
[ -d node_modules/three ] || npm i --no-audit --no-fund --silent
npx esbuild scene.js --bundle --outfile=scene.bundle.js --log-level=warning
FR=${FR:-fr}; mkdir -p $FR
for q in 0 1 2 3; do node shot.js f scene.html $FR 60 $((q*N/4)) $(((q+1)*N/4)) 1 2>&1 | grep -v "GPU stall" & done; wait
[ $(ls $FR | wc -l) -eq $N ] || { echo "missing frames $(ls $FR | wc -l)/$N"; exit 1; }
ffmpeg -v error -y -framerate 60 -i $FR/%05d.jpg -i mix.wav -frames:v $N -c:v libx264 -preset medium -crf 22 -maxrate 7M -bufsize 14M -vf scale=in_range=full:out_range=tv,format=yuv420p -color_range tv -c:a aac -b:a 192k -movflags +faststart "$OUT"
ls -l "$OUT"
