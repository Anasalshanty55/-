set -e
# bed = effects + music ducked under the Arabic voice; reused as-is by the other language tracks
ffmpeg -v error -y -i voice.wav -i sfx.wav -i music.wav -filter_complex "[0:a]loudnorm=I=-16:TP=-1.5,aresample=48000,aformat=channel_layouts=stereo[k];[1:a]volume=0.38[s];[2:a]volume=0.3[m];[m][k]sidechaincompress=threshold=.05:ratio=2.5:attack=20:release=300[md];[s][md]amix=inputs=2:duration=longest:normalize=0[b]" -map "[b]" -ar 48000 bed.wav
bash mixv.sh voice.wav mix.wav
