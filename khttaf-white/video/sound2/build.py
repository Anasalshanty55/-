#!/usr/bin/env python3
"""Arabic sound, stage 5: whole narration takes (never sliced inside), picture timing taken from the voice, sampled score, sparse effects.
  python build.py OUT --sample take.wav                       40-50 s sample (lines 1-10, text/sample.txt)
  python build.py OUT p1.wav p2.wav p3.wav p4.wav p5.wav p6.wav   the whole video (text/p1..p6.txt)
  --ranges 1-29,30-74,... : use other line ranges (technical tests with other takes)
Writes OUT/{mix.wav,mix.m4a,tl.json,tl.js,report.json}. Needs numpy, faster-whisper, mido, ffmpeg, fluidsynth, SFX_DIR."""
import sys,os,re,json,subprocess,argparse,numpy as np
from difflib import SequenceMatcher
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import score,effects
SR=48000;SFX=os.environ.get('SFX_DIR',H+'/sfx')
p=argparse.ArgumentParser();p.add_argument('out');p.add_argument('takes',nargs='*');p.add_argument('--sample');p.add_argument('--ranges');A=p.parse_args();os.makedirs(A.out+'/cues',exist_ok=True)
def load(f,ch=1,af=None,rate=SR):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f]+(['-af',af] if af else [])+['-ac',str(ch),'-ar',str(rate),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    return a if ch==1 else a.reshape(-1,ch)
def save(f,x):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(1 if x.ndim==1 else x.shape[1]),'-i','-','-c:a','pcm_f32le',f],input=x.astype(np.float32).tobytes(),check=True)
def ebur(f):
    s=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[1]
    return float(re.search(r'I:\s+(-?[\d.]+)',s)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',s)[1])
db=lambda d:10**(d/20)
nz=lambda w:re.sub(r'[^\w]','',re.sub('[\u064b-\u0652\u0640]','',w)).translate(str.maketrans('أإآىة','ااايه'))
# ---- script lines and takes
rd=lambda n:[(int(a),b) for a,b in (l.rstrip('\n').split('|',1) for l in open(f'{H}/text/{n}.lines.txt',encoding='utf8'))]
if A.sample: takes=[A.sample];groups=[rd('sample')]
else:
    takes=A.takes
    if A.ranges:
        allL=dict(x for n in range(1,7) for x in rd(f'p{n}'));groups=[[(i,allL[i]) for i in range(int(a),int(b)+1)] for a,b in (r.split('-') for r in A.ranges.split(','))]
    else: groups=[rd(f'p{n+1}') for n in range(len(takes))]
assert len(groups)==len(takes)
M=None
def words(f):
    global M
    c=f'{A.out}/{os.path.basename(f)}.words.json'
    if os.path.exists(c) and os.path.getmtime(c)>os.path.getmtime(f): return json.load(open(c))
    if M is None:
        from faster_whisper import WhisperModel
        M=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=4)
    seg,_=M.transcribe(load(f,rate=16000),language='ar',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
    W=[{'text':w.word.strip(),'start':w.start,'end':w.end} for s in seg for w in s.words];json.dump(W,open(c,'w'),ensure_ascii=False);return W
def quiet(x,a,b):
    a=max(0,int(a*SR));b=min(len(x),int(b*SR));h=480
    if b-a<=h: return max(a,0)
    e=[np.abs(x[j:j+h]).mean() for j in range(a,b-h,h//2)];return a+int(np.argmin(e))*(h//2)+h//2
parts=[];pos=0.0;start={};wo={};speech=[];tone=None;report={'takes':[]}
def put(a): 
    global pos; parts.append(a);pos+=len(a)/SR
def roomtone(n):
    k=len(tone);f=2400;out=np.zeros(n+k,np.float32);ramp=np.sqrt(np.linspace(0,1,f))
    g=tone.copy();g[:f]*=ramp;g[-f:]*=ramp[::-1]
    for j in range(0,n,k-f): out[j:j+k]+=g[:max(0,min(k,len(out)-j))]
    return out[:n]
for ti,(f,G) in enumerate(zip(takes,groups)):
    x=load(f).copy();W=[w for w in words(f) if nz(w['text'])]
    sw=[(i,nz(w)) for i,l in G for w in l.split() if nz(w)]
    T=[None]*len(sw);Te=[None]*len(sw)
    for a,b,n in SequenceMatcher(None,[s[1] for s in sw],[nz(w['text']) for w in W],autojunk=False).get_matching_blocks():
        for k in range(n): T[a+k]=W[b+k]['start'];Te[a+k]=W[b+k]['end']
    known=[k for k,t in enumerate(T) if t is not None];rate=len(known)/len(sw)
    assert rate>.7,f'{f}: only {rate:.0%} of the script words were heard - wrong or bad take'
    for k,t in enumerate(T):
        if t is None:
            lo=max([q for q in known if q<k],default=None);hi=min([q for q in known if q>k],default=None)
            T[k]=max(0,T[hi]-.3*(hi-k)) if lo is None else T[lo]+.3*(k-lo) if hi is None else T[lo]+(T[hi]-T[lo])*(k-lo)/(hi-lo)
    # only the outer ends of a take are trimmed (anything said before the first script word, trailing dead air); nothing inside
    head=quiet(x,T[0]-.45,T[0]-.04);tail=min(len(x),int((max(e for e in Te if e is not None)+.7)*SR))
    q=x[head:tail].copy();q[:480]*=np.linspace(0,1,480);q[-1440:]*=np.linspace(1,0,1440)
    if tone is None:
        h=int(.4*SR);e=[(np.sqrt((q[j:j+h]**2).mean()),j) for j in range(0,len(q)-h,h//4)]
        e=[v for v in e if v[0]>1e-6] or e;tone=q[min(e)[1]:min(e)[1]+h].copy()
        if np.sqrt((tone**2).mean())>db(-55): tone*=db(-55)/np.sqrt((tone**2).mean())
    if ti==0: put(roomtone(int(.3*SR)))
    else: put(roomtone(int(1.4*SR)))
    off=pos-head/SR
    for i,_ in G:
        ks=[k for k,s in enumerate(sw) if s[0]==i];start[i]=T[ks[0]]+off;wo[i]=[T[k]+off for k in ks]
    speech+=[(w['start']+off,w['end']+off) for w in W if w['start']*SR>=head]
    missed=[i for i,_ in G if all(Te[k] is None for k,s in enumerate(sw) if s[0]==i)]
    report['takes'].append({'file':os.path.basename(f),'words_matched':round(rate,3),'lines_not_heard':missed,'trimmed_head_s':round(head/SR,2)})
    put(q)
put(roomtone(int((2.5 if A.sample else 5)*SR)))
voice=np.concatenate(parts);N=len(voice);DUR=round(N/SR,2);ids=[i for _,g in zip(takes,groups) for i,_ in g]
ST=[0.0]
for i in ids[1:]: ST.append(round(max(start[i]-.15,ST[-1]+.4),3))
WO=[[round(max(0,q-s),2) for q in wo[i]] for i,s in zip(ids,ST)]
json.dump({'dur':DUR,'starts':ST,'off':WO},open(A.out+'/tl.json','w'));open(A.out+'/tl.js','w').write(f'const DUR={DUR},ST={json.dumps(ST)},WO={json.dumps(WO)},OUT={{}};')
at={i:(ST[k],ST[k+1] if k+1<len(ST) else DUR) for k,i in enumerate(ids)}
# ---- voice: light warm EQ, gentle de-ess and compression, level set with gain only
save(A.out+'/v0.wav',voice)
v=load(A.out+'/v0.wav',af='highpass=f=70,equalizer=f=180:t=q:w=0.8:g=1.5,deesser=i=0.25:f=0.5,equalizer=f=9000:t=h:w=4000:g=-1.5,acompressor=threshold=0.125:ratio=2:attack=20:release=250')[:N]
v=np.pad(v,(0,N-len(v)));save(A.out+'/v0.wav',v);v=v*db(-14.3-ebur(A.out+'/v0.wav')[0]);save(A.out+'/v0.wav',v)
VI=ebur(A.out+'/v0.wav')[0]
win=int(.4*SR);r=np.array([np.sqrt((v[j:j+win]**2).mean()) for j in range(0,N-win,win)]);VR=float(np.percentile(r[r>r.max()*.1],50))
# ---- music: each cue set to the same loudness, constant under the voice, slow 3 dB lift only in pauses over 3 s
mus=np.zeros((N,2),np.float32);cues=[]
for c,(a,b,mood) in enumerate(score.CUES):
    have=[i for i in ids if a<=i<=b]
    if not have or mood=='rest': continue
    t0=max(0,at[have[0]][0]-.6);t1=at[have[-1]][1]
    nxt=[m for x,y,m in score.CUES if x==b+1]
    t1=t1-.3 if nxt==['rest'] else min(DUR,t1+1.2)
    t0=at[have[0]][0]+.2 if any(m=='rest' and y==a-1 for x,y,m in score.CUES) else t0
    y=score.render(mood,t1-t0+1,A.out+'/cues',c)[:int((t1-t0)*SR)].copy()
    save(A.out+'/cues/n.wav',y);y*=db(VI-22.5-ebur(A.out+'/cues/n.wav')[0])
    fi=min(len(y)//2,int((2.0)*SR));fo=min(len(y)//2,int((1.0 if nxt==['rest'] else 2.2)*SR))
    y[:fi]*=np.linspace(0,1,fi)[:,None]**1.5;y[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5
    s=int(t0*SR);m=min(len(y),N-s);mus[s:s+m]+=y[:m];cues.append((mood,round(t0,1),round(t1,1)))
hz=100;act=np.zeros(int(DUR*hz)+2)
for a,b in speech: act[max(0,int((a-.6)*hz)):int((b+1.5)*hz)]=1
# gaps between speech shorter than 3 s count as speech (no pumping)
idx=np.nonzero(act)[0]
for i,j in zip(idx[:-1],idx[1:]):
    if 1<j-i<=int(.9*hz): act[i:j]=1
k=int(1.8*hz);act=np.convolve(np.pad(act,k,mode='edge'),np.ones(k)/k,'same')[k:-k]
gain=db(3*(1-np.interp(np.arange(N)/SR,np.arange(len(act))/hz,act))).astype(np.float32);mus*=gain[:,None]
# ---- effects
fx=np.zeros((N,2),np.float32);used=0;cache={}
def smp(n):
    if n not in cache:
        y=load(f'{SFX}/{n}.mp3',2,'highpass=f=80,lowpass=f=7500').copy();e=np.abs(y).max(1);j=np.nonzero(e>e.max()*.03)[0];y=y[j[0]:] 
        w=min(len(y),int(.4*SR));peak=max(np.sqrt((y[q:q+w]**2).mean()) for q in range(0,len(y)-w+1,max(1,w//4)));cache[n]=y/peak
    return cache[n]
def place(y,t,fi=.01,fo=.25):
    y=y.copy();a=min(len(y)//2,int(fi*SR));b=min(len(y)//2,int(fo*SR));y[:a]*=np.linspace(0,1,a)[:,None];y[len(y)-b:]*=np.linspace(1,0,b)[:,None]
    s=max(0,int(t*SR));m=min(len(y),N-s);fx[s:s+m]+=y[:m]
for line,frac,name,rel,mx in effects.FX:
    if line not in at: continue
    a,b=at[line];y=smp(name)[:int(mx*SR)]*VR*db(-8+rel/2);y=y*min(1,VR*db(7)/(np.abs(y).max()+1e-9));place(y,a+frac*(b-a),.02 if mx<=3 else .3,min(.6,mx/3));used+=1
for a,b,name,rel in effects.AMB:
    have=[i for i in ids if a<=i<=b]
    if not have: continue
    t0,t1=at[have[0]][0],at[have[-1]][1];y=smp(name);x=int(1.5*SR);n=int((t1-t0)*SR);z=np.zeros((n+len(y),2),np.float32);g=y.copy();g[:x]*=np.linspace(0,1,x)[:,None];g[-x:]*=np.linspace(1,0,x)[:,None]
    for j in range(0,n,len(y)-x): z[j:j+len(y)]+=g
    place(z[:n]*VR*db(rel),t0,2,3)
# ---- sum, loudness by gain only, a light peak limiter for the last few dB of voice transients
# a faint air noise so that pauses are never digital silence
rn=np.random.default_rng(1).standard_normal(N+64).astype(np.float32);rn=np.convolve(rn,np.ones(64,np.float32)/64,'valid')[:N];rn*=db(-62)/np.sqrt((rn**2).mean())
mix=v[:,None]+mus+fx+rn[:,None];save(A.out+'/sum.wav',mix);mix*=db(-14.0-ebur(A.out+'/sum.wav')[0]);save(A.out+'/sum.wav',mix)
over=float((np.abs(mix).max(1)>db(-2.2)).mean())
save(A.out+'/mix.wav',load(A.out+'/sum.wav',2,'aresample=192000,alimiter=limit=0.776:level=false:attack=4:release=60,aresample=48000')[:N])
subprocess.run(['ffmpeg','-v','error','-y','-i',A.out+'/mix.wav','-c:a','aac','-b:a','192k',A.out+'/mix.m4a'],check=True)
# ---- measured levels (while the narrator speaks)
sp=np.zeros(N,bool)
for a,b in speech: sp[int(a*SR):int(b*SR)]=1
def stem(y):
    save(A.out+'/m.wav',y);return ebur(A.out+'/m.wav')[0]
vs=stem(v[sp]);ms=stem(mus[sp])
ev=[]
for line,frac,name,rel,mx in effects.FX:
    if line in at:
        a,b=at[line];s=int((a+frac*(b-a))*SR);w=fx[s:s+int(min(mx,1.5)*SR)];h=int(.4*SR)
        if len(w)>h: ev.append(20*np.log10(max(np.sqrt((w[q:q+h]**2).mean()) for q in range(0,len(w)-h+1,h//4))/VR+1e-9))
I,TP=ebur(A.out+'/mix.m4a')
report.update(dur=DUR,final_LUFS=I,true_peak=TP,share_of_samples_limited=round(over,5),voice_LUFS=vs,music_below_voice_dB=round(vs-ms,1),effects_below_voice_dB_median=round(float(-np.median(ev)),1) if ev else None,effects=used,
  shortest_shot_s=round(min(np.diff(ST+[DUR])),2),longest_shot_s=round(max(np.diff(ST+[DUR])),2),cues=len(cues))
for f in ('v0.wav','sum.wav','m.wav','cues/n.wav'): os.remove(A.out+'/'+f)
json.dump(report,open(A.out+'/report.json','w'),indent=1,ensure_ascii=False);print(json.dumps(report,ensure_ascii=False))
