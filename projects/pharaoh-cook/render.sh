#!/bin/bash
# Resumable full render: 90-frame segments (the browser grows by about 1 GB a minute, so keep launches short) in final/segments (ignored), then joined without re-encoding + sound/mix.
# Run again after an interruption; finished segments are skipped.
P=$(cd "$(dirname "$0")" && pwd); S=$P/final/segments; mkdir -p $S
B=$(ls /opt/pw-browsers/chromium_headless_shell-1243/*/chrome-headless-shell)
cd $P/../../blocky-studio
for i in $(seq 0 30); do
  a=$((i*90)); b=$((a+89)); [ $b -gt 2705 ] && b=2705; n=$(printf %02d $i)
  [ -f $S/seg_$n.mp4 ] && continue
  for try in 1 2 3; do
    rm -rf $S/f_$n
    npx remotion render src/index.ts Final $S/f_$n --props=$P/final.json --sequence --image-format=jpeg --jpeg-quality=93 --frames=$a-$b \
      --gl=swangle --browser-executable=$B --concurrency=3 --timeout=600000 > $S/seg_$n.log 2>&1
    python3 $P/check_frames.py $S/f_$n $a $b $P/final.json && break
    echo "segment $n try $try failed the frame check"
    [ $try = 3 ] && exit 1
  done
  ffmpeg -y -v error -framerate 30 -pattern_type glob -i "$S/f_$n/*.jpeg" -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -g 30 $S/tmp.mp4 && mv $S/tmp.mp4 $S/seg_$n.mp4
  echo "segment $n done $(date +%T)"
done
for i in $(seq 0 30); do printf "file 'seg_%02d.mp4'\n" $i; done > $S/list.txt
ffmpeg -y -v error -f concat -safe 0 -i $S/list.txt -i $P/final/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart $P/final/baqet-tabbakh-elfaraon.mp4 && echo FINISHED
