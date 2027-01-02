#!/usr/bin/env python3
# timeline.py [voice_words.json] : writes tl.json [{t,d,text,level}] from the script.
# Without real word timings each line is estimated at 119 words/min (measured on the approved Achird sample).
import json,re,sys,os
here=os.path.dirname(os.path.abspath(__file__))
md=open(os.path.join(here,'../../maze-story.md'),encoding='utf-8').read()
body=md.split('## السكربت')[1].split('## قواعد المتاهة')[0]
L=[];lv=-1
for row in body.splitlines():
    if row.startswith('### '):lv+=1;continue
    if lv<0 or '|' not in row or row.startswith('|'):continue
    L.append({'text':row.split('|')[0].strip(),'level':lv})
WPS=119/60;t=0.43
n=lambda s:len([w for w in s.split() if re.search('[ء-ي]',w)])
# real starts of the sample passage (first lines), measured on the approved take, black hold included
REAL=[0.43,4.0,7.3,10.84,13.88,17.17,20.05,23.47,29.35,32.3]
REAL_END=36.5
for i,l in enumerate(L):
    if i<len(REAL):
        l['t']=REAL[i];l['d']=(REAL[i+1] if i+1<len(REAL) else REAL_END)-REAL[i];continue
    if i==len(REAL):t=REAL_END
    if l['level']!=L[i-1]['level']:t+=.8
    l['t']=round(t,3);l['d']=round(max(1.7,n(l['text'])/WPS+.35),3);t+=l['d']
end=L[-1]['t']+L[-1]['d']+3.0
# the real narration (voice.py) replaces the estimate
vf=os.path.join(here,'starts.json')
if os.path.exists(vf):
    V=json.load(open(vf));end=V['dur'];assert len(V['starts'])==len(L)
    for i,l in enumerate(L):l['t']=V['starts'][i];l['d']=round((V['starts'][i+1] if i+1<len(L) else end)-l['t'],3)
json.dump({'lines':L,'starts':[l['t'] for l in L],'dur':round(end,2)},open(os.path.join(here,'tl.json'),'w'),ensure_ascii=False)
print(len(L),'lines',round(end,1),'s')
