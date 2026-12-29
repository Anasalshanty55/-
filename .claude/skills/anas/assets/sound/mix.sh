#!/bin/bash
# voice.wav + sfx.wav + music.wav -> mix.wav, narration clearly in front (see mix.py)
exec python3 "$(dirname "$0")/mix.py" "$@"
