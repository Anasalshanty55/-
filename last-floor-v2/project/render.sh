#!/bin/bash
# render.sh <out.mp4> [workers=4] : renders every frame into fr/ (frames that exist are kept, so it resumes) and joins mix.wav
# After changing a shot, delete only that shot's frames from fr/ and run it again.
set -e; FPS=60   # video frame rate
O=$1; W=${2:-4}; N=$(node -e "eval(require('fs').readFileSync('tl.js','utf8')+';console.log(Math.ceil(DUR*$FPS-1e-6))')"); C=$(((N+W-1)/W)); [ $C -gt 245 ] && C=245; M=$(((N+C-1)/C))
# fr/.fps records the frame rate of the frames in fr/, so frames of two rates are never mixed
if ls fr/*.jpg >/dev/null 2>&1; then OLD=$(cat fr/.fps 2>/dev/null || echo unknown)
 [ "$OLD" = "$FPS" ] || { echo "stopped: fr/ holds frames made at fps=$OLD but this render is $FPS fps. Nothing was deleted. Move fr/ away (mv fr fr_old) or delete it yourself, then run again."; exit 1; }
fi
mkdir -p fr; echo $FPS > fr/.fps
P=(); for q in $(seq 0 $((W-1))); do (for c in $(seq $q $W $((M-1))); do e=$(((c+1)*C)); [ $e -gt $N ] && e=$N; node r.js f fr $FPS $((c*C)) $e; done) & P+=($!); done; for p in ${P[@]}; do wait $p; done
[ "$(ls fr | wc -l)" -ge "$N" ] || { echo "missing frames: $(ls fr | wc -l)/$N"; exit 1; }
A=(); [ -f mix.wav ] && A=(-i mix.wav -c:a aac -b:a 192k)
ffmpeg -v error -y -framerate $FPS -i fr/%05d.jpg "${A[@]}" -frames:v $N -c:v libx264 -preset veryfast -crf 21 -vf scale=in_range=full:out_range=tv,format=yuv420p -color_range tv -movflags +faststart "$O"; echo "$O $N frames"
