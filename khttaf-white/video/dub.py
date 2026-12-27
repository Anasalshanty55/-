# dub.py <lang>  (run in the engine work folder, after align.py <lang> wrote <vo>/<lang>_lines.json)
# usage: python dub.py en <vo_dir>   -> <lang>_voice.wav (exactly video length), then: bash mixv.sh <lang>_voice.wav <lang>_mix.wav
import json,sys,subprocess,numpy as np
lang,V=sys.argv[1],sys.argv[2];SR=48000;tl=json.load(open('tl.json'));ST=tl['starts']+[tl['dur']];L=json.load(open(f'{V}/{lang}_lines.json'));B=[1,30,75,120,157,199,240]
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def quiet(x,a,b):
    a=max(0,int(a*SR));b=min(len(x),int(b*SR));h=480
    if b-a<=h*2: return (a+b)//2
    e=[np.abs(x[j:j+h]).mean() for j in range(a,b-h,h//2)];return a+int(np.argmin(e))*(h//2)+h//2
out=np.zeros(int(ST[-1]*SR),np.float32);cur=0;au={};missing=[];fast=[];drift=0
for i in range(1,240):
    v=L.get(str(i))
    if not v or v['s'] is None: missing.append(i);continue
    c=v['c']
    if c not in au:
        au[c]=load(f'{V}/{lang}{c}.wav').copy()
        # acting tags the voice read aloud (found by transcript): silence them
        for a0,b0 in {'en1':[(2.96,3.72),(17.3,17.88),(47.5,48.06)],'en3':[(56.4,56.8)],'en5':[(35.94,36.54)]}.get(f'{lang}{c}',[]): au[c][int((a0-.08)*SR):int((b0+.1)*SR)]=0
    x=au[c];p=L.get(str(i-1));n=L.get(str(i+1))
    a=0 if not p or p['c']!=c else quiet(x,p['e']-.02,v['s']+.02)
    b=len(x) if not n or n['c']!=c else quiet(x,v['e']-.02,n['s']+.02)
    q=x[a:b];nz=np.nonzero(np.abs(q)>.012)[0]
    if len(nz): q=q[max(0,nz[0]-960):nz[-1]+2400]
    start=max(ST[i-1]+.04,cur);room=ST[i]-start;f=len(q)/SR/max(.3,room);f=min(1.12,max(1,f))
    if f>1.001: q=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={f:.4f}','-f','f32le','-'],input=q.tobytes(),capture_output=True,check=True).stdout,np.float32)
    q=q.copy();k=min(240,len(q)//2);q[:k]*=np.linspace(0,1,k);q[len(q)-k:]*=np.linspace(1,0,k)
    s=int(start*SR);m=min(len(q),len(out)-s);out[s:s+m]+=q[:m];cur=start+len(q)/SR
    drift=max(drift,start-ST[i-1]);over=cur-ST[i]
    if over>.35: fast.append((i,round(over,2)))
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 1 -i - {lang}_voice.wav'.split(),input=out.tobytes(),check=True)
print('video',ST[-1],'s; missing lines',missing[:5],'...' if len(missing)>5 else '','(',len(missing),')')
print('max start delay',round(drift,2),'s; lines running >0.35s past their slot (shorten translation):',fast)
