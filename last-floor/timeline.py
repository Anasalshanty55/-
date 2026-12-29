# Aligns the recorded voice to the script and builds the shot timeline.
# python3 timeline.py script.txt words.json vo.mp3 [--gap .14] [--gaps gaps.json] [--tail 1.5]
#  script.txt: line 1 "# title", then one shot per line "spoken text | what is seen" (only the spoken part is used)
#  words.json: word timings from speech-to-text: [{"text","start","end"},...]
#  gaps.json : {"17":0.8,...} extra silence (s) after a line; only at the end of a paragraph, for a reveal or a sound
# The recording is not sliced between lines: silence goes only after the lines listed in gaps.json (paragraph ends).
# Out: voice.wav, tl.json, tl.js (ST = shot starts, WO = word offsets inside each shot)
import json,re,subprocess,argparse,numpy as np
from difflib import SequenceMatcher
p=argparse.ArgumentParser();p.add_argument('script');p.add_argument('words');p.add_argument('audio');p.add_argument('--gap',type=float,default=0);p.add_argument('--gaps');p.add_argument('--tail',type=float,default=1.5);A=p.parse_args()
nz=lambda w:re.sub(r'[^\w]','',re.sub('[\u064b-\u0652\u0640]','',w)).translate(str.maketrans('أإآىة','ااايه'))
L=[l.split('|')[0].strip() for l in open(A.script,encoding='utf8') if l.strip() and not l.startswith('#')]
W=[w for w in json.load(open(A.words)) if w.get('type','word')=='word' and not w['text'].startswith('[') and nz(w['text'])]
sw=[(i,j,nz(w)) for i,l in enumerate(L) for j,w in enumerate([x for x in l.split() if nz(x)])]
T=[None]*len(sw)
for op,a,a2,b,b2 in SequenceMatcher(None,[x[2] for x in sw],[nz(w['text']) for w in W],autojunk=False).get_opcodes():
    # words the recogniser spelled differently still take the time of the word heard in their place
    if op in('equal','replace'):
        for k in range(a2-a):T[a+k]=W[b+k*(b2-b)//(a2-a)]['start']
miss=[k for k,t in enumerate(T) if t is None];known=[k for k,t in enumerate(T) if t is not None]
if not known:raise SystemExit('no script word was found in the transcript')
for k in miss:
    lo=max([q for q in known if q<k],default=None);hi=min([q for q in known if q>k],default=None)
    T[k]=T[hi]-.3*(hi-k) if lo is None else T[lo]+.3*(k-lo) if hi is None else T[lo]+(T[hi]-T[lo])*(k-lo)/(hi-lo)
off=[[T[k] for k,x in enumerate(sw) if x[0]==i] for i in range(len(L))];S=[max(0,o[0]) for o in off];SR=48000
first={i:next(k for k,x in enumerate(sw) if x[0]==i) for i in range(len(L))};guess=[i+1 for i in range(len(L)) if first[i] in miss]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',A.audio,'-ar','48000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
cuts=[0]
for s in S[1:]: # cut at the quietest moment just before the line
    a=max(0,int((s-.26)*SR));b=int((s+.03)*SR);h=480;e=[np.abs(x[j:j+h]).mean() for j in range(a,b-h,h//2)];cuts.append(a+int(np.argmin(e))*(h//2)+h//2)
cuts.append(len(x));prev=0;G={int(k):v for k,v in (json.load(open(A.gaps)) if A.gaps else {}).items()};out=[];pos=0;at=[]
for i in range(len(L)):
    q=x[cuts[i]:cuts[i+1]].copy();n=min(240,len(q)//2);g=int(SR*G.get(i+1,A.gap if i<len(L)-1 else A.tail))
    # the take stays uncut unless a pause was asked for: fade only at the edges of a real pause
    if i==0 or prev:q[:n]*=np.linspace(0,1,n)
    if g:q[len(q)-n:]*=np.linspace(1,0,n)
    prev=g;at.append(pos/SR+S[i]-cuts[i]/SR);out.append(q);pos+=len(q)
    out.append(np.zeros(g,np.float32));pos+=g
subprocess.run('ffmpeg -v error -y -f f32le -ar 48000 -ac 1 -i - voice.wav'.split(),input=np.concatenate(out).tobytes(),check=True)
D=round(pos/SR,2);st=[0]+[round(l-.1,3) for l in at[1:]];O=[[round(q-o[0]+(.1 if k else at[0]),2) for q in o] for k,o in enumerate(off)]
json.dump({'dur':D,'starts':st,'off':O},open('tl.json','w'));open('tl.js','w').write(f'const DUR={D},ST={json.dumps(st)},WO={json.dumps(O)},OUT={{}};')
print(f'{len(L)} shots, {D}s. Words matched {len(known)}/{len(sw)}.',f'CHECK these lines, their first word was not heard and is a guess: {guess}' if guess else 'All line starts matched.')
