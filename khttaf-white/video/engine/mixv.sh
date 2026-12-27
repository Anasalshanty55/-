# mixv.sh <voice.wav> <out.wav>
set -e
ffmpeg -v error -y -i "$1" -i bed.wav -filter_complex "[0:a]loudnorm=I=-16:TP=-1.5,aresample=48000,aformat=channel_layouts=stereo[v];[v][1:a]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5,aresample=192000,alimiter=limit=0.75:level=false:attack=2:release=60,aresample=48000[a]" -map "[a]" "$2"
ffmpeg -hide_banner -nostats -i "$2" -af ebur128=peak=true -f null - 2>&1 | tail -12 | grep -E "I:|Peak:"
