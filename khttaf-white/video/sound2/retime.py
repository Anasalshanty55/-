#!/usr/bin/env python3
"""retime.py OLD_tl.json NEW_tl.json : moves subtitles-*.srt, chapters.txt and the chapters in description.txt to the new shot times."""
import sys,json,re,os
F=os.path.dirname(os.path.abspath(__file__))+'/../../final/'
o,n=(json.load(open(p)) for p in sys.argv[1:3]);O=o['starts']+[o['dur']];N=n['starts']+[n['dur']]
ts=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t*1000)%1000)
for l in ('ar','en','fr'):
    b=[c.split('\n',2)[2] for c in re.split(r'\n\s*\n',open(F+f'subtitles-{l}.srt',encoding='utf8').read().strip())]
    assert len(b)==len(N)-1
    open(F+f'subtitles-{l}.srt','w',encoding='utf8').write('\n\n'.join(f'{i+1}\n{ts(N[i]+.05)} --> {ts(N[i+1]-.05)}\n{t}' for i,t in enumerate(b))+'\n')
def f(m):
    t=int(m[1])*60+int(m[2]);k=min(range(len(O)),key=lambda i:abs(O[i]-t));q=int(N[k]);return '%02d:%02d'%(q//60,q%60)
for x in ('chapters.txt','description.txt'):
    s=open(F+x,encoding='utf8').read();open(F+x,'w',encoding='utf8').write(re.sub(r'(?m)^(\d\d):(\d\d)',f,s))
