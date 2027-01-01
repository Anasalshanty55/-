#!/bin/sh
# bash build.sh out.mp4 [fps scale]   (needs mix.wav; final is 60 1, a timing preview is 30 0.5)
set -e; cd "$(dirname "$0")"; OUT=${1:-out.mp4}; FPS=${2:-60}; SC=${3:-1}
[ -d node_modules/three ] || npm i --no-audit --no-fund --silent
npx esbuild film.js --bundle --outfile=film.bundle.js --log-level=warning
N=$(python3 -c "import json;print(int(json.load(open('tl.json'))['dur']*$FPS))")
FR=${FR:-fr}; mkdir -p $FR
for q in 0 1 2 3; do node shot.js f film.html $FR $FPS $((q*N/4)) $(((q+1)*N/4)) $SC 2>&1 | grep -v "GPU stall" & done; wait
[ $(ls $FR | wc -l) -eq $N ] || { echo "missing frames $(ls $FR | wc -l)/$N"; exit 1; }
ffmpeg -v error -y -framerate $FPS -i $FR/%05d.jpg -i mix.wav -frames:v $N -c:v libx264 -preset medium -crf 22 -maxrate 7M -bufsize 14M -vf scale=in_range=full:out_range=tv,format=yuv420p -color_range tv -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
ls -l "$OUT"
