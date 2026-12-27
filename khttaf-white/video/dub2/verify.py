# verify.py <en|fr> <work_dir>   transcribe every line (fast model, then large-v3-turbo for doubtful ones); cached in <work>/<lang>_asr.json
import sys,os,re,json,difflib,unicodedata,subprocess,numpy as np
def pcm(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
from faster_whisper import WhisperModel
g,W=sys.argv[1],sys.argv[2];P=f'{W}/{g}_asr.json';R=json.load(open(P)) if os.path.exists(P) else {}
NAMES=r'\b(kh?att?[ao]u?[fv]+|khata+f\w*|kata+f+\w*|cat(t)?af|rash[ei]+[dt]|rachid\w*|za+h?t[ao]r|zatt?ar|zathar|jass?[ei]m\w*|oum+|oom|um+)\b'
def n(s):
    s=unicodedata.normalize('NFKD',s.lower());s=''.join(c for c in s if not unicodedata.combining(c))
    s=re.sub(NAMES,'nm',s);return ''.join(re.findall(r'\w+',s))
def score(a,b): return difflib.SequenceMatcher(None,n(a),n(b),autojunk=False).ratio()
for model,need in (('small',lambda r:r is None),('large-v3-turbo',lambda r:r['sc']<.93 and r['m']!='large-v3-turbo')):
    todo=[]
    for i in range(1,240):
        say=json.load(open(f'{W}/{g}/{i:03d}.json'))['say'];r=R.get(str(i))
        if r and r['say']!=say: r=None;R.pop(str(i))
        if need(r): todo.append((i,say))
    if not todo: continue
    M=WhisperModel(model,device='cpu',compute_type='int8',cpu_threads=4)
    for i,say in todo:
        h=' '.join(s.text for s in M.transcribe(pcm(f'{W}/{g}/{i:03d}.wav'),language=g,beam_size=5,condition_on_previous_text=False)[0]).strip()
        R[str(i)]={'say':say,'h':h,'sc':round(score(say,h),3),'m':model};json.dump(R,open(P,'w'),ensure_ascii=False)
bad=[(int(i),r) for i,r in R.items() if r['sc']<.93]
print(g,'lines',len(R),'ok',len(R)-len(bad),'mean %.3f'%(sum(r['sc'] for r in R.values())/len(R)))
for i,r in sorted(bad): print(i,r['sc'],'| SAY',r['say'],'| HEARD',r['h'])
