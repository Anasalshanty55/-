# rebuild: needs playwright (chromium), ffmpeg, numpy, scipy, Pillow
set -e; cd "$(dirname "$0")"
[ -d node_modules/@fontsource/alexandria ] || npm i --no-audit --no-fund --no-save @fontsource/alexandria
ffmpeg -v error -y -i vo_take.wav -af "adelay=250:all=1,apad" -t 15 -ar 48000 voice.wav
python3 sound.py cues.json
python3 - <<'P'
# music stops dead at the button press, returns after the pop
import wave,numpy as np
w=wave.open('music.wav');p=w.getparams();x=np.frombuffer(w.readframes(p.nframes),'<i2').reshape(-1,2).astype(float);w.close()
t=np.arange(len(x))/48000;g=np.where(t<11.88,1,np.where(t<14.0,0,np.clip((t-14)/.3,0,.7)))
o=wave.open('music.wav','w');o.setparams(p);o.writeframes((x*g[:,None]).astype('<i2').tobytes());o.close()
P
python3 mix.py voice.wav sfx.wav music.wav mix.wav
rm -rf fr; bash render.sh time-shop-test.mp4
