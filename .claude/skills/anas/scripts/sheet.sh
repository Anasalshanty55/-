#!/bin/bash
# sheet.sh <dir> <out.jpg> [cols=6] [start=0] [count=36] : contact sheet of 000.jpg, 001.jpg ...
c=${3:-6};n=${5:-36};k=$(ls "$1" | wc -l);r=$((k-${4:-0}));[ $r -lt $n ] && n=$r
ffmpeg -v error -y -start_number ${4:-0} -i "$1/%03d.jpg" -frames:v 1 -vf "scale=320:-1,tile=${c}x$(((n+c-1)/c)):padding=4" "$2"
