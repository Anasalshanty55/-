#!/bin/sh
# Once vo/a3, a5, a6, a7 exist: timeline, sound, mix, render, check. render.sh resumes if stopped.
set -e
cd "$(dirname "$0")"
python3 assemble.py
python3 cues.py
sh build.sh
python3 sound.py cues.json
bash mix.sh
bash render.sh last-floor.mp4 4
python3 check.py last-floor.mp4
