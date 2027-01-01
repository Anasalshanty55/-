# word timings for a wav: tr.py in.wav out.json
import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('large-v3',device='cpu',compute_type='int8')
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
seg,_=m.transcribe(a,language='ar',word_timestamps=True,vad_filter=False,condition_on_previous_text=False)
w=[dict(w=x.word.strip(),s=round(x.start,2),e=round(x.end,2)) for s in seg for x in s.words]
json.dump(w,open(sys.argv[2],'w'),ensure_ascii=False)
print(len(w),' '.join(f"{x['w']}[{x['s']}-{x['e']}]" for x in w))
