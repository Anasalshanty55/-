# resumable chunked render + audio mux. run from the studio root: bash projects/akher/render.sh OUT.mp4
set -e
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
FF=$(.venv/bin/python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
mkdir -p ../chunks
python3 -c "import json;d=json.load(open('projects/akher/shots.json'));d.pop('audio');json.dump(d,open('../chunks/props.json','w'),ensure_ascii=False)"
TOTAL=$(python3 -c "import json;print(sum(s['frames'] for s in json.load(open('projects/akher/shots.json'))['shots']['shots']))"); STEP=636
: > ../chunks/list.txt
for a in $(seq 0 $STEP $((TOTAL-1))); do
  b=$((a+STEP-1)); [ $b -lt $TOTAL ] || b=$((TOTAL-1)); f=../chunks/c$a.mp4
  [ -s $f ] || { npx remotion render src/index.ts Final ../chunks/tmp.mp4 --props=../chunks/props.json --frames=$a-$b --gl=swangle --browser-executable=$B --concurrency=4 --timeout=240000 --crf=19 --muted > ../chunks/c$a.log 2>&1 && mv ../chunks/tmp.mp4 $f; }
  echo "file 'c$a.mp4'" >> ../chunks/list.txt; echo "done $a-$b $(date +%T)"
done
$FF -v error -y -f concat -safe 0 -i ../chunks/list.txt -i public/audio/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$1"
echo ALL DONE
