#!/bin/bash
# Voice-first mix: effects and music stay light and dip under speech.  usage (inside work dir): mix.sh
# levels: SFX and MUS are linear gains. No dynamic loudness at the end: it would lift the effects in pauses.
set -e
SFX=${SFX:-0.17}; MUS=${MUS:-0.14}
BED="[1:a]acompressor=threshold=0.12:ratio=5:attack=3:release=200,volume=$SFX[s0];[2:a]volume=$MUS[m0];[s0][k1]sidechaincompress=threshold=.03:ratio=3:attack=12:release=350[s];[m0][k2]sidechaincompress=threshold=.03:ratio=2.5:attack=20:release=450[m];[s][m]amix=inputs=2:duration=longest:normalize=0"
V="[0:a]loudnorm=I=-16:TP=-1.5,aresample=48000,aformat=channel_layouts=stereo,asplit=3[v][k1][k2]"
ffmpeg -v error -y -i voice.wav -i sfx.wav -i music.wav -filter_complex "$V;$BED[b];[b]asplit=2[b1][b2];[v]asplit=2[v1][v2];[v1][b1]amix=inputs=2:duration=longest:normalize=0[a]" -map "[a]" -c:a pcm_f32le pre.wav -map "[b2]" bed.wav -map "[v2]" vox.wav
G=$(ffmpeg -hide_banner -i pre.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print -14-$2}')
ffmpeg -v error -y -i pre.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.8:level=false:attack=2:release=60,aresample=48000" -c:a pcm_s16le mix.wav
