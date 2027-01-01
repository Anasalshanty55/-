#!/bin/sh
# full render: frames + mix -> ../out/khttaf_shadow.mp4
set -e
S=/tmp/claude-0/s/203659212446/scratchpad; P=$S/venv/bin/python; cd "$(dirname "$0")"
$P video.py check; rm -rf $S/shadow_fr; mkdir -p $S/shadow_fr ../out
$P video.py render $S/shadow_fr; $P mix.py
ffmpeg -v error -y -framerate 30 -i $S/shadow_fr/%05d.jpg -i audio/mix.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest ../out/khttaf_shadow.mp4
