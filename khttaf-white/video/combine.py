# combine.py <vo_dir> : joins ar1..ar6 takes (directive trimmed from ar1) -> vo_all.wav, words.json, gaps.json in cwd
import json,sys,subprocess,numpy as np,re
V=sys.argv[1];SR=48000;out=[];W=[];pos=0.0
AL=json.load(open(f'{V}/ar_lines.json'));SL=[l.split('|')[0].split() for l in open('script.txt',encoding='utf8') if l.strip() and not l.startswith('#')];B=[1,30,75,120,157,199,240]
for c in range(1,7):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{V}/ar{c}.wav','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    w=json.load(open(f'{V}/ar{c}.words.json'));t0=0.0
    if c==1:
        k=next(i for i,q in enumerate(w) if q['text'].strip().startswith('السم'));w=w[k:]
        a=int((w[0]['start']-.3)*SR);b=int((w[0]['start']+.02)*SR);h=480;e=[np.abs(x[j:j+h]).mean() for j in range(a,b-h,h//2)];cut=a+int(np.argmin(e))*(h//2)+h//2;t0=cut/SR;x=x[cut:]
    for i in range(B[c-1],B[c]):
        sw=[x for x in SL[i-1] if re.sub(r'[^\w]','',x)]
        for wd,t in zip(sw,AL[str(i)]['w']):
            if t is not None: W.append({'text':wd,'start':round(t-t0+pos,3),'end':round(t-t0+pos+.2,3)})
    out.append(x);pos+=len(x)/SR
    out.append(np.zeros(int(SR*.25),np.float32));pos+=.25
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 1 -i - vo_all.wav'.split(),input=np.concatenate(out).tobytes(),check=True)
json.dump(W,open('words.json','w'),ensure_ascii=False)
L=[l for l in open('script.txt',encoding='utf8') if l.strip() and not l.startswith('#')]
G={i:.24 for i in range(1,len(L))}
for i in (6,29,51,78,119,137,156,181,217,235):G[i]=1.1   # chapter breaks
for i in (2,4,9,35,37,93,148,190):G[i]=max(G[i],.6)
json.dump(G,open('gaps.json','w'))
print(round(pos,1),len(W))
