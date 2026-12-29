#!/bin/bash
# plates/run.sh name...  (Q=.3 for a fast draft) : renders places with Blender on the CPU
cd "$(dirname "$0")/.."; PY=${PY:-$PWD/.venv/bin/python}
for n in "$@"; do s=$(date +%s); $PY plates/sets.py $n 2>&1 | grep -vE '^(Fra|Saved|Time|$)|Sample|\| (Mem|Sync|Upd)|^[0-9:. ]+ +(render|cycles)' | tail -8; echo "$n $(($(date +%s)-s))s"; done
