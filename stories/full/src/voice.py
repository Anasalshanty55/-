#!/usr/bin/env python3
# The narration: the approved sample (lines 0-9) + the owner's take (line 10 to the end) at 1.15x.
# python3 voice.py take.wav [voice-words.json] [voice-sample.m4a]  ->  voice.wav, starts.json
# voice-words.json: [{w,s,e}] word times of the take at its original speed.
import sys,json,re,difflib,subprocess,wave,numpy as np
SR,SPEED=48000,1.15
take,wf,smp=(sys.argv[1:]+['voice-words.json','voice-sample.m4a'][len(sys.argv)-2:])[:3]
load=lambda f,af='anull':np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64).copy()
a=load(smp);b=load(take,f'atempo={SPEED},highshelf=f=8500:g=-3')
def level(x):
    h=SR//100;r=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1));return np.sqrt((r[r>.01]**2).mean()),np.where(r>.01)[0][-1]/100
la,a_end=level(a);b*=la/level(b)[0]
md=open('../../maze-story.md',encoding='utf-8').read().split('## السكربت')[1].split('## قواعد المتاهة')[0]
L=[];lv=-1
for row in md.splitlines():
    if row.startswith('### '):lv+=1;continue
    if lv<0 or '|' not in row or row.startswith('|'):continue
    L.append((row.split('|')[0].strip(),lv))
norm=lambda s:re.sub('[إأآ]','ا',re.sub('[^ء-ي]','',s)).replace('ة','ه').replace('ى','ي')
W=[x for x in json.load(open(wf)) if norm(x['w'])]
T=[(norm(w),i) for i in range(10,len(L)) for w in L[i][0].split() if norm(w)]
# map every script word to a spoken word (unequal blocks: in proportion)
m={}
for op,i,j,k,l in difflib.SequenceMatcher(None,[t[0] for t in T],[norm(x['w']) for x in W],autojunk=False).get_opcodes():
    for n in range(i,j):m[n]=min(len(W)-1,k+(n-i if op=='equal' else int((n-i)*(l-k)/(j-i))))
first={}
for n,(_,i) in enumerate(T):first.setdefault(i,m[n])
assert len(first)==len(L)-10
keys=[first[i] for i in range(10,len(L))];assert all(x<y for x,y in zip(keys,keys[1:])),'lines out of order'
# quietest 30 ms between two words
def quiet(t0,t1):
    i0,i1=int(max(0,t0-.06)*SR),int((t1+.06)*SR);step=SR//200
    return min(range(i0,max(i0+1,i1-3*step),step),key=lambda i:np.abs(b[i:i+3*step]).mean()+0)+int(1.5*step)
OFF=a_end+.45   # where the take starts in the film
starts_take={};cuts=[]
for i in range(10,len(L)):
    k=first[i];s=W[k]['s']/SPEED
    if i==10:starts_take[i]=0;continue
    e=W[k-1]['e']/SPEED;q=quiet(min(e,s),max(e,s));starts_take[i]=max(q/SR,s-.15)
    gap=max(0,s-e)
    if i==110:cuts.append((i,q,3.0))          # wordless hold before the outro
    elif L[i][1]!=L[i-1][1]:cuts.append((i,q,round(max(.25,.75-gap),2)))
fade=int(.008*SR);ramp=np.linspace(0,1,fade)
out=[];p=0
for i,q,sil in cuts:
    seg=b[p:q].copy();seg[:fade]*=ramp;seg[-fade:]*=ramp[::-1];out+=[seg,np.zeros(int(sil*SR))];p=q
seg=b[p:].copy();seg[:fade]*=ramp;seg[-fade:]*=ramp[::-1];out.append(seg)
head=np.pad(a[:int((a_end+.2)*SR)],(0,int(OFF*SR)-int((a_end+.2)*SR)));head[int((a_end+.2)*SR)-fade:int((a_end+.2)*SR)]*=ramp[::-1]
v=np.concatenate([head]+out+[np.zeros(int(2.0*SR))])
shift=lambda i:sum(s for j,_,s in cuts if j<=i)
REAL=[.43,4.0,7.3,10.84,13.88,17.17,20.05,23.47,29.35,32.3]
starts=REAL+[round(OFF+starts_take[i]+shift(i),3) for i in range(10,len(L))]
dur=round(len(v)/SR,2)
assert all(y-x>.8 for x,y in zip(starts,starts[1:]+[dur])),[(i,round(y-x,2)) for i,(x,y) in enumerate(zip(starts,starts[1:]+[dur])) if y-x<=.8]
json.dump({'starts':starts,'dur':dur,'holds':[[i,s] for i,_,s in cuts]},open('starts.json','w'))
with wave.open('voice.wav','w') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(v,-1,1)*32767).astype(np.int16).tobytes())
print('voice',dur,'s; take starts at',round(OFF,2),'; breaths',[(i,s) for i,_,s in cuts])
