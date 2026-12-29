# Cuts the approved narration (vo.wav, whole sentences only) for the style reel and writes reel_tl.json with word times.
import json,wave,numpy as np
S=json.load(open('../last-floor/tl.json'))['starts'];W=json.load(open('words.json'))
h=wave.open('voice.wav');sr=h.getframerate();ch=h.getnchannels();a=np.frombuffer(h.readframes(h.getnframes()),np.int16).reshape(-1,ch).astype(float)
def e(n):return S[n]          # end of line n = start of n+1 (S is 0-based)
# (name, first line, last line, gap after)
seg=[('hook',1,9,.45),('word',17,17,.25),('tea',21,22,.3),('phone',75,75,.25),('roof',101,101,.25),('dark',152,152,.35),('years',155,155,.2),('ink',167,167,.45),('end',197,197,1.3)]
db=lambda x:20*np.log10(np.sqrt((x**2).mean())/32768+1e-9)
def quiet(t,lo,hi):  # quietest 40 ms near t
    r=[(db(a[int(u*sr):int((u+.04)*sr)]),u) for u in np.arange(t+lo,t+hi,.01)];return min(r)[1]+.02
out=[];T=0;lines=[]
for n,i,j,g in seg:
    s=0 if i==1 else quiet(S[i-1],-.25,.12);z=quiet(e(j),-.25,.1);x=a[int(s*sr):int(z*sr)].copy();f=int(.012*sr);x[:f]*=np.linspace(0,1,f)[:,None];x[-f:]*=np.linspace(1,0,f)[:,None]
    for k in range(i,j+1):lines.append(dict(seg=n,line=k,t=round(T+max(0,S[k-1]-s),3)))
    lines[-1]['w']=0
    ws=[dict(w=w['text'],t=round(T+w['start']-s,3),e=round(T+w['end']-s,3)) for w in W if w['start']>=s-.05 and w['end']<=z+.15]
    for l in lines:
        if l['seg']==n:l['w']=ws
    out+=[x,np.zeros((int(g*sr),ch))];print(n,round(T,2),round(T+(z-s),2),' '.join(f"{w['w']}@{w['t']:.2f}" for w in ws));T+=(z-s)+g
y=np.concatenate(out);json.dump(dict(dur=len(y)/sr,lines=lines),open('reel_tl.json','w'),ensure_ascii=False)
o=wave.open('reel_voice.wav','wb');o.setnchannels(ch);o.setsampwidth(2);o.setframerate(sr);o.writeframes(y.astype(np.int16).tobytes());print('dur',len(y)/sr)
