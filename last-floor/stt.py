# python3 stt.py audio.wav words.json   (local whisper, free)
import sys,json
from faster_whisper import WhisperModel
m=WhisperModel('large-v3',device='cpu',compute_type='int8')
import subprocess,numpy as np
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
segs,_=m.transcribe(x,language='ar',word_timestamps=True,condition_on_previous_text=False,beam_size=5)
W=[{'text':w.word.strip(),'start':round(w.start,3),'end':round(w.end,3)} for s in segs for w in s.words]
json.dump(W,open(sys.argv[2],'w'),ensure_ascii=False)
print(' '.join(w['text'] for w in W))
