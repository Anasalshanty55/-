#!/usr/bin/env python3
"""Align ONE voice take to the 71 script lines and write voice.wav + timeline.js + align-report.json.
usage: python3 align.py [config.json] [--work DIR]
- word timings (words.json) are matched to the script by character similarity, then each line break is
  snapped to the longest real pause (silence detection) around it. Doubtful lines are reported, not guessed.
- replace a few lines: put replacements/NN.wav (NN = line number) next to the take and run again.
- "tempo" in config.json (1.0 = original, pitch kept by atempo) is the single speed setting."""
import json,re,sys,os,subprocess,difflib,wave
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))
args=sys.argv[1:];work=os.path.join(HERE,'work')
if '--work' in args: i=args.index('--work');work=args[i+1];del args[i:i+2]
cfgp=os.path.abspath(args[0]) if args else os.path.join(HERE,'config.json')
C=json.load(open(cfgp));base=os.path.dirname(cfgp);P=lambda k:os.path.normpath(os.path.join(base,C[k]))
os.makedirs(work,exist_ok=True);SR=48000;FPS=30;tempo=float(C.get('tempo',1.0))

def load(path,af=None):
    cmd=['ffmpeg','-v','error','-i',path]+(['-af',af] if af else [])+['-f','f32le','-ac','1','-ar',str(SR),'-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True,check=True).stdout,np.float32).copy()
def norm(s):
    s=re.sub('[\u064b-\u0652\u0640]','',s)
    for a,b in (('أ','ا'),('إ','ا'),('آ','ا'),('ة','ه'),('ى','ي'),('ؤ','و'),('ئ','ي')): s=s.replace(a,b)
    return re.sub('[^\u0621-\u064a]','',s)

blocks=[[l for l in b.split('\n') if l.strip()] for b in open(P('script'),encoding='utf-8').read().split('\n\n') if b.strip()]
lines=[(sc+1,l) for sc,b in enumerate(blocks) for l in b]
assert len(lines)==71,len(lines)
words=json.load(open(P('words'),encoding='utf-8'))
x=load(P('take'),f"volume={C.get('gain_db',-3)}dB")
total=len(x)/SR

# ---- character level match: script <-> transcript, each transcript char has a time
S='';owner=[]
for i,(_,l) in enumerate(lines):
    n=norm(l);S+=n;owner+=[i]*len(n)
W='';wt=[]
for w in words:
    n=norm(w['text'])
    for k in range(len(n)):
        d=(w['end']-w['start'])/len(n);wt.append((w['start']+d*k,w['start']+d*(k+1)))
    W+=n
sm=difflib.SequenceMatcher(None,S,W,autojunk=False)
hit=[[] for _ in lines]
for a,b,n in sm.get_matching_blocks():
    for k in range(n):
        if n>=2: hit[owner[a+k]].append(wt[b+k])
ratio=[len(h)/max(1,owner.count(i)) for i,h in enumerate(hit)]
assert all(hit),['line without any match',[i+1 for i,h in enumerate(hit) if not h]]
span=[(min(h)[0],max(e for _,e in h)) for h in hit]

# ---- real pauses from the audio
hop=int(SR*.01);rms=np.sqrt(np.convolve(x**2,np.ones(hop*2)/(hop*2),'same')[::hop])
quiet=20*np.log10(rms+1e-9)<-42
pauses=[];i=0
while i<len(quiet):
    if quiet[i]:
        j=i
        while j<len(quiet) and quiet[j]: j+=1
        if j-i>=8: pauses.append((i*.01,j*.01))
        i=j
    else: i+=1

cuts=[0.0];notes={}
for i in range(len(lines)-1):
    e,s=span[i][1],span[i+1][0];lo,hi=min(e,s)-.45,max(e,s)+.45
    cand=[p for p in pauses if p[1]>lo and p[0]<hi and (p[0]+p[1])/2>cuts[-1]+.6]
    if cand:
        best=max(cand,key=lambda p:(p[1]-p[0])-.35*abs((p[0]+p[1])/2-(e+s)/2))
        cuts.append(round((best[0]+best[1])/2,3))
        if best[1]-best[0]<.15: notes.setdefault(i+1,[]).append(f'short pause after line ({best[1]-best[0]:.2f}s)')
    else:
        cuts.append(round((e+s)/2,3));notes.setdefault(i+1,[]).append('no pause found after line: cut taken from word timings')
cuts.append(total)

def trim(a):
    env=np.abs(a)>10**(-45/20);idx=np.flatnonzero(env)
    return a[max(0,idx[0]-int(.08*SR)):min(len(a),idx[-1]+int(.25*SR))] if len(idx) else a
def fade(a,ms=8):
    n=min(len(a)//2,int(SR*ms/1000));r=np.linspace(0,1,n,dtype=np.float32);a=a.copy();a[:n]*=r;a[-n:]*=r[::-1];return a

out=[];shots=[];mouth={};env_all=[];pos=0;cum=0.0
pad={int(k):v for k,v in C.get('pad_after',{}).items()};repl=C.get('replacements') and P('replacements')
ref=np.percentile(rms[~quiet],90)
for i,(sc,text) in enumerate(lines):
    n=i+1;seg=x[int(cuts[i]*SR):int(cuts[i+1]*SR)].copy();src='take'
    if i==len(lines)-1: seg=fade(seg,60);seg=np.concatenate([seg,np.zeros(int(.4*SR),np.float32)])
    rp=repl and os.path.join(repl,f'{n:02d}.wav')
    if rp and os.path.exists(rp): seg=fade(trim(load(rp,f"volume={C.get('gain_db',-3)}dB")),15);src='replacement'
    if tempo!=1.0:
        raw=os.path.join(work,'seg.f32');seg.astype(np.float32).tofile(raw)
        seg=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i',raw,'-af',f'atempo={tempo}','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    if pad.get(n):
        seg=np.concatenate([fade(seg),np.zeros(int(pad[n]*SR),np.float32)])
    # snap every shot to whole frames so picture and sound never drift
    cum+=len(seg)/SR;end=round(cum*FPS)/FPS;want=int(round(end*SR))-pos
    seg=np.pad(seg,(0,max(0,want-len(seg))))[:want];pos+=want
    d=want/SR;nf=int(round(d*FPS))
    e=[float(np.sqrt(np.mean(seg[int(f*SR/FPS):int((f+1)*SR/FPS)]**2)+1e-12)) for f in range(nf)]
    mouth[n]=[int(round(9*min(1,max(0,(v-.12*ref)/(.9*ref))))) for v in e]
    out.append(seg)
    shots.append({'n':n,'scene':sc,'dur':round(d,4),'words':len(text.split()),'text':text,'src':src,'take':[round(cuts[i],3),round(cuts[i+1],3)],'match':round(ratio[i],2)})
    if src=='take':
        if ratio[i]<.6: notes.setdefault(n,[]).append(f'transcript matches only {ratio[i]:.0%} of the line (check wording/pronunciation and the cut)')
        rate=len(norm(text))/max(.3,span[i][1]-span[i][0])
        if not 6<rate<19: notes.setdefault(n,[]).append(f'unusual speaking rate {rate:.1f} letters/s (cut may be wrong)')
v=np.concatenate(out)
with wave.open(os.path.join(work,'voice.wav'),'wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(v,-1,1)*32767).astype(np.int16).tobytes())
tl={'fps':FPS,'provisional':False,'tempo':tempo,'total':round(len(v)/SR,3),'mouth':mouth,'shots':shots}
js='// written by pipeline/align.py from the recorded take; do not edit by hand\nwindow.TL='+json.dumps(tl,ensure_ascii=False,separators=(',',':'))+';\n'
open(os.path.join(HERE,'../01-philadelphia/video/timeline.js'),'w',encoding='utf-8').write(js)
starts=[0]
for s in shots: starts.append(round(starts[-1]+s['dur'],4))
json.dump({'starts':starts[:-1],'dur':tl['total']},open(os.path.join(work,'tl.json'),'w'))
rep={'total_s':tl['total'],'lines':71,'mean_match':round(float(np.mean(ratio)),3),'uncertain':[{'line':n,'text':lines[n-1][1],'why':notes[n]} for n in sorted(notes)]}
json.dump(rep,open(os.path.join(work,'align-report.json'),'w'),ensure_ascii=False,indent=1)
print(f"total {tl['total']}s  mean match {rep['mean_match']}  uncertain {len(rep['uncertain'])}")
for u in rep['uncertain']: print(u['line'],'|'.join(u['why']))
print('durations',' '.join(f"{s['n']}:{s['dur']:.1f}" for s in shots))
