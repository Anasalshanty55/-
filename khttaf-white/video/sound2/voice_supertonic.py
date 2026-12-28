#!/usr/bin/env python3
"""voice_supertonic.py <voice M1..F5> <text.txt> <out.wav> [speed] - local Arabic take, Supertonic-3 (OpenRAIL-M: say the voice is machine generated)."""
import sys,soundfile as sf
from supertonic import TTS
v,txt,out=sys.argv[1:4];sp=float(sys.argv[4]) if len(sys.argv)>4 else 1.02
T=TTS(auto_download=False)
w,_=T.synthesize(open(txt,encoding='utf8').read().strip(),voice_style=T.get_voice_style(v),lang='ar',total_steps=24,speed=sp,max_chunk_length=300,silence_duration=.3)
sf.write(out,w.squeeze(),T.sample_rate)
