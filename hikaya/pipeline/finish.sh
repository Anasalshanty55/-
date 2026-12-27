#!/bin/bash
# Join the rendered shots, add the mix, check.  usage: finish.sh <workdir with mix.wav,tl.json> <render dir> <out.mp4>
set -e
W=$(realpath "$1"); R=$(realpath "$2"); OUT=$(realpath -m "$3")
python3 - "$W" "$R" <<'PY'
import json,sys,os
w,r=sys.argv[1:];n=len(json.load(open(w+'/tl.json'))['starts'])
miss=[i for i in range(1,n+1) if not os.path.exists(f'{r}/shots/{i:02d}.mp4')]
assert not miss,f'shots not rendered: {miss}'
open(r+'/list.txt','w').write(''.join(f"file 'shots/{i:02d}.mp4'\n" for i in range(1,n+1)))
PY
ffmpeg -v error -y -f concat -safe 0 -i "$R/list.txt" -i "$W/mix.wav" -map 0:v -map 1:a -c:v libx264 -profile:v high -preset medium -crf 21.5 -maxrate 4400k -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
CHECK=$(ls /root/.claude/plugins/synced/*/anas/skills/anas/scripts/check.py | tail -1)
cd "$W" && python3 "$CHECK" "$OUT"
