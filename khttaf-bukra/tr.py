from faster_whisper import WhisperModel
import sys,json
m=WhisperModel("large-v3-turbo",compute_type="int8")
import numpy as np,subprocess
a=np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",sys.argv[1],"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout,np.float32)
s,_=m.transcribe(a,language="ar",word_timestamps=True)
w=[(x.word.strip(),round(x.start,2),round(x.end,2)) for seg in s for x in seg.words]
print(json.dumps(w,ensure_ascii=False))
