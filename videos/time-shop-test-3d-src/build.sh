#!/bin/sh
# full rebuild: bash build.sh [out.mp4]   (needs playwright chromium, ffmpeg, python3 numpy scipy)
# with no node_modules: npm i three esbuild @fontsource/alexandria
set -e; cd "$(dirname "$0")"; OUT=${1:-../time-shop-test-3d.mp4}
[ -d node_modules/three ] || npm i --no-audit --no-fund --silent
npx esbuild scene.js --bundle --outfile=scene.bundle.js --log-level=warning
npx esbuild turn.js --bundle --outfile=turn.bundle.js --log-level=warning
ffmpeg -v error -y -i vo_take.wav -af "adelay=250:all=1,apad" -t 15 -ar 48000 voice.wav
python3 sound.py cues.json
python3 - <<'P'
# music stops dead at the button press, returns after the pop
import wave,numpy as np
w=wave.open('music.wav');p=w.getparams();x=np.frombuffer(w.readframes(p.nframes),'<i2').reshape(-1,2).astype(float);w.close()
t=np.arange(len(x))/48000;g=np.where(t<11.88,1,np.where(t<14.0,0,np.clip((t-14)/.3,0,.7)))
o=wave.open('music.wav','w');o.setparams(p);o.writeframes((x*g[:,None]).astype('<i2').tobytes());o.close()
P
python3 mix.py voice.wav sfx.wav music.wav mix.wav
rm -rf fr; mkdir fr
for q in 0 1 2 3; do node shot.js f scene.html fr 60 $((q*225)) $(((q+1)*225)) 1 2>&1 | grep -v "GPU stall" & done; wait
[ $(ls fr | wc -l) -eq 900 ] || { echo "missing frames $(ls fr | wc -l)/900"; exit 1; }
ffmpeg -v error -y -framerate 60 -i fr/%05d.jpg -i mix.wav -frames:v 900 -c:v libx264 -preset medium -crf 21 -vf scale=in_range=full:out_range=tv,format=yuv420p -color_range tv -c:a aac -b:a 192k -movflags +faststart "$OUT"
rm -rf fr; ls -l "$OUT"
