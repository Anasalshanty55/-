#!/bin/bash
# plates/run.sh name...  (Q=.3 for a draft) : renders set plates with Blender. PY = python with bpy installed
PY=${PY:-/tmp/claude-0/s/440646830228/scratchpad/v2/venv/bin/python}
for n in "$@"; do s=$(date +%s); $PY "$(dirname "$0")/sets.py" $n 2>&1 | grep -vE '^(Fra|Saved|Time|$)|Sample|\| (Mem|Sync|Upd)|^[0-9:. ]+ +(render|cycles)' | tail -8; echo "$n $(($(date +%s)-s))s"; done
