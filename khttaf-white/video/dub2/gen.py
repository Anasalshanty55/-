# gen.py <en|fr> <work_dir>   Supertonic-3, preset voice M1, one wav per line; resumable (finished lines are skipped)
import sys,os,re,json,numpy as np,soundfile as sf
from supertonic import TTS
g,W=sys.argv[1],sys.argv[2];H=os.path.dirname(os.path.abspath(__file__));S=H+'/../../story/'
BASE,MAX,STEPS=1.05,1.175,16
SAY={'en':{'Khttaf':'Khataaf','Rashid':'Rasheed','Zaatar':'Zahtar','Umm ':'Oom '},'fr':{'Khttaf':'Khattaf','Rashid':'Rachid','Umm ':'Oum '}}[g]
tl=json.load(open(H+'/../engine/tl.json'));ST=tl['starts']+[tl['dur']]
L=[re.sub(r'\[.*?\]\s*','',l.strip()) for l in open(S+f'script-{g}.txt') if l.strip()];assert len(L)==239
ov=json.load(open(H+f'/say_{g}.json')) if os.path.exists(H+f'/say_{g}.json') else {}   # TTS-only respelling per line
os.makedirs(f'{W}/{g}',exist_ok=True);T=TTS(auto_download=False);V=T.get_voice_style('M1')
def make(text,sp):
    w,_=T.synthesize(text,voice_style=V,lang=g,total_steps=STEPS,speed=sp,silence_duration=.15)
    w=w.squeeze().astype(np.float32);nz=np.nonzero(np.abs(w)>.006)[0]
    return w[max(0,nz[0]-1300):nz[-1]+4000]
for i,line in enumerate(L,1):
    t=ov.get(str(i),line)
    for a,b in SAY.items(): t=t.replace(a,b)
    out=f'{W}/{g}/{i:03d}.wav';meta=out[:-3]+'json'
    if os.path.exists(out) and os.path.exists(meta) and json.load(open(meta))['say']==t: continue
    slot=ST[i]-ST[i-1]-.12;sp=BASE;w=make(t,sp);d=len(w)/T.sample_rate
    for k in range(3):
        if d<=slot or sp>=MAX: break
        sp=min(MAX,sp*d/slot+.01);w=make(t,sp);d=len(w)/T.sample_rate
    sf.write(out+'.tmp',w,T.sample_rate,format='WAV');os.replace(out+'.tmp',out)
    json.dump({'say':t,'dur':round(d,3),'slot':round(slot,3),'speed':round(sp,3)},open(meta,'w'))
    if i%40==0: print(g,i,flush=True)
M=[json.load(open(f'{W}/{g}/{i:03d}.json')) for i in range(1,240)]
print('done',g,'sped-up',sum(m['speed']>BASE for m in M),'over',[(i+1,round(m['dur']-m['slot'],2)) for i,m in enumerate(M) if m['dur']>m['slot']])
