#!/bin/sh
# full rebuild: bash build.sh [out.mp4] [frames-dir]; flat 2D look by default, LOOK=3d for the glossy one (needs playwright chromium, ffmpeg, numpy scipy)
set -e; cd "$(dirname "$0")"; OUT=$(realpath -m "${1:-../sample-${LOOK:-2d}.mp4}"); FR=${2:-$(mktemp -d)}; export NODE_PATH=$(npm root -g)
[ -d node_modules/three ] || npm i --no-audit --no-fund --silent
npx esbuild scene.js --bundle --format=esm --outfile=scene.bundle.js --log-level=warning
N=2034; mkdir -p "$FR/fr" # 33.9 s at 60 fps
ffmpeg -v error -y -i vo_take.wav -af "adelay=100:all=1,apad" -t 33.9 -ar 48000 "$FR/voice.wav"
python3 sound.py cues.json
python3 mix.py "$FR/voice.wav" sfx.wav music.wav "$FR/mix.wav"
mkdir -p "$FR/fr"; i=0
for q in 0 1 2 3; do node shot.js f scene.html "$FR/fr" 60 $((N*q/4)) $((N*(q+1)/4)) 1 2>&1 | grep -v "GPU stall" & done; wait
[ $(ls "$FR/fr" | wc -l) -eq $N ] || { echo "missing frames $(ls "$FR/fr" | wc -l)/$N"; exit 1; }
ffmpeg -v error -y -framerate 60 -i "$FR/fr/%05d.jpg" -i "$FR/mix.wav" -frames:v $N -c:v libx264 -preset medium -crf 20 -vf scale=in_range=full:out_range=tv,format=yuv420p -color_range tv -c:a aac -b:a 192k -movflags +faststart "$OUT"
rm -f sfx.wav music.wav; ls -l "$OUT"
