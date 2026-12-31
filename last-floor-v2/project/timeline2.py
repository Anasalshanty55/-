# film voice + timeline: whole recorded stretches, cut only at dropped lines and new paragraphs. Out: voice.wav tl2.js tl2.json
import json,re,subprocess,wave,numpy as np
from difflib import SequenceMatcher
V1='../last-floor/';SR=48000
def run(*a,**k):return subprocess.run(a,capture_output=True,check=True,**k)
def lufs(f):return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',run('ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128','-f','null','-').stderr.decode())[-1])
def load(f,af='anull'):return np.frombuffer(run('ffmpeg','-v','error','-i',f,'-af',af,'-ar',str(SR),'-ac','1','-f','f32le','-').stdout,np.float32).copy()
ref=lufs(V1+'vo/a1.wav')
base=np.concatenate([load(V1+f'vo/a{i}.wav',f'atempo=1.15,volume={ref-lufs(V1+f"vo/a{i}.wav"):.2f}dB,aresample=48000') for i in range(1,8)])
old=json.load(open(V1+'tl.json'))['starts'];assert len(old)==200,len(old)
S={i+1:s-(2.6 if i>=197 else 0) for i,s in enumerate(old)}
words=json.load(open(V1+'words.json'))
def cut(n):                                   # quietest moment just before line n
    s=S[n];a=int((s-.26)*SR);b=int((s+.08)*SR);h=480
    return a+min(range(0,b-a-h,h//2),key=lambda j:np.abs(base[a+j:a+j+h]).mean())+h//2
keys=[];new={}
for l in open('/home/user/-/last-floor-v2/script-v2.txt',encoding='utf8'):
    m=re.match(r'\[(KEEP|NEW)\s+(\d+)\]\s*([^|]*)\|',l)
    if not m:continue
    if m[1]=='KEEP':keys.append(str(int(m[2])))
    else:new.setdefault(m[2],[]).append(m[3].strip());keys.append(m[2]+'abcd'[len(new[m[2]])-1])
# word times inside the new paragraphs
nz=lambda w:re.sub(r'[^\w]','',re.sub('[\u064b-\u0652\u0640]','',w)).translate(str.maketrans('أإآىة','ااايه'))
import os
if not os.path.exists('newwords.json'):
    code="import sys,wave,json,numpy as np\nfrom faster_whisper import WhisperModel\nm=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=4)\nr={}\nfor k in '1234':\n s,_=m.transcribe(np.frombuffer(wave.open('nv%s.wav'%k).readframes(10**9),np.int16).astype(np.float32)/32768,language='ar',word_timestamps=True)\n r[k]=[[w.word,w.start,w.end] for x in s for w in x.words]\njson.dump(r,open('newwords.json','w'),ensure_ascii=False)"
    subprocess.run(['/root/.cache/video-perception/venv/bin/python','-c',code],check=True)
NW=json.load(open('newwords.json'))
def nfile(k):
    f=f'../newvo/n{k}.wav';x=load(f,f'atempo=1.15,volume={ref-lufs(f):.2f}dB,aresample=48000')
    sw=[(i,nz(w)) for i,l in enumerate(new[k]) for w in l.split() if nz(w)];W=[w for w in NW[k] if nz(w[0])];T=[None]*len(sw)
    for op,a,a2,b,b2 in SequenceMatcher(None,[x[1] for x in sw],[nz(w[0]) for w in W],autojunk=False).get_opcodes():
        if op in('equal','replace'):
            for q in range(a2-a):T[a+q]=W[b+q*(b2-b)//(a2-a)][1]
    for q in range(len(T)):
        if T[q] is None:T[q]=(T[q-1]+.3) if q else 0
    heard=len(SequenceMatcher(None,[x[1] for x in sw],[nz(w[0]) for w in W],autojunk=False).get_matching_blocks()) 
    print('n'+k,'match',round(SequenceMatcher(None,[x[1] for x in sw],[nz(w[0]) for w in W],autojunk=False).ratio(),2),'dur',round(len(x)/SR,1))
    return x,[[T[q]/1.15 for q,s in enumerate(sw) if s[0]==i] for i in range(len(new[k]))]
out=[];pos=0;start={};WT={}
def sil(d):
    global pos;n=int(d*SR);out.append(np.zeros(n,np.float32));pos+=n
def piece(a,b,lines):                        # recorded stretch [a,b) of base, holding these lines
    global pos;q=base[a:b].copy();n=960
    if a:q[:n]*=np.linspace(0,1,n)
    if b<len(base):q[-n:]*=np.linspace(1,0,n)
    for l in lines:
        start[str(l)]=(pos+(S[l]*SR-a))/SR;nx=S.get(l+1,len(base)/SR)
        WT[str(l)]=[w['start']-S[l] for w in words if S[l]-.12<=w['start']<nx-.12]
    out.append(q);pos+=len(q)
def para(k):
    global pos;sil(.32);x,T=nfile(k);x[:480]*=np.linspace(0,1,480);x[-960:]*=np.linspace(1,0,960)
    for i,o in enumerate(T):
        key=k+'abcd'[i];start[key]=pos/SR+o[0];WT[key]=[q-o[0] for q in o]
    out.append(x);pos+=len(x);sil(.4)
rg=lambda a,b:range(a,b+1)
piece(0,cut(76),rg(1,75));piece(cut(78),cut(99),rg(78,98));para('1');piece(cut(105),cut(171),rg(105,170));para('2')
piece(cut(171),cut(181),rg(171,180));para('3');piece(cut(181),cut(195),rg(181,194));para('4')
piece(cut(195),cut(198),rg(195,197));sil(2.6);piece(cut(198),len(base),rg(198,200));sil(4.0)
a=np.concatenate(out);D=round(len(a)/SR,3)
run('ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','1','-i','-','voice.wav',input=a.tobytes())
assert set(keys)==set(start),(set(keys)^set(start))
HOOK=[0,2.03,4.35,6.49,11.35,15.25,17.66,20.44,25.37,28.05,30.74,32.56,34.86,38.1]
ST=HOOK+[round(start[k]-.1,3) for k in keys[14:]]
assert keys[:14]==[str(i) for i in range(1,15)] and all(y>x for x,y in zip(ST,ST[1:])),'order'
assert abs(start['14']-.1-38.1)<.15,start['14']
WO=[[round(max(0,q+start[k]-s),2) for q in WT[k]] or [0] for k,s in zip(keys,ST)]
json.dump(dict(dur=D,keys=keys,starts=ST,WO=WO,voice_start=start),open('tl2.json','w'))
open('tl2.js','w').write(f'const DUR={D},ST={json.dumps(ST)},WO={json.dumps(WO)},KEYS={json.dumps(keys)},OUT={{}};')
d=np.diff(ST+[D]);print('dur',D,'shots',len(ST),'longest',[(keys[i],round(float(d[i]),1)) for i in np.argsort(d)[-12:]])
