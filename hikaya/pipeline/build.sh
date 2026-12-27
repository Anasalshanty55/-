#!/bin/bash
# voice take -> finished episode.  usage: build.sh <work dir outside the repo> [workers]
# needs: engine/node_modules (npm install in engine/), ffmpeg, python3 with numpy and scipy
set -e
H=$(cd "$(dirname "$0")" && pwd); W=$(realpath -m "$1"); N=${2:-4}; mkdir -p "$W"
python3 "$H/align.py" --work "$W/work"
python3 "$H/sound.py" "$W/work"
(cd "$W/work" && bash "$(ls /root/.claude/plugins/synced/*/anas/skills/anas/assets/sound/mix.sh | tail -1)")
# after changing a shot or the take, delete the affected $W/render/shots/NN.mp4 before running again
node "$H/../engine/render_all.js" "$W/render" "$N"
bash "$H/finish.sh" "$W/work" "$W/render" "$W/episode.mp4"
