#!/bin/bash
# still.sh t1,t2,... out.jpg cols
cd "$(dirname "$0")"; rm -rf st; npx esbuild scene.js --bundle --outfile=scene.bundle.js --log-level=warning && node shot.js s scene.html st $1 | grep -v "GPU stall" ; n=$(ls st|wc -l); c=${3:-4}
ffmpeg -v error -y -pattern_type glob -i 'st/*.jpg' -vf "scale=480:270,tile=${c}x$(( (n+c-1)/c ))" -frames:v 1 $2
