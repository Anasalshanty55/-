# align.py <lang> : script lines <-> chunk transcripts (<lang>N.wav / .words.json in cwd). Writes <lang>_lines.json {line:{chunk,start,end,words}}
import json,re,sys,unicodedata
from difflib import SequenceMatcher
lang=sys.argv[1];S='/home/user/-/khttaf-white/story/'
if lang=='ar': L=[l.split('|')[0] for l in open(S+'script.txt',encoding='utf8') if l.strip() and not l.startswith('#')]
else: L=[l for l in open(S+f'script-{lang}.txt',encoding='utf8') if l.strip()]
L=[re.sub(r'\[.*?\]','',l).strip() for l in L]
B=[1,30,75,120,157,199,240]
def nz(w):
    w=unicodedata.normalize('NFKD',w.lower()); w=''.join(c for c in w if not unicodedata.combining(c))
    return re.sub(r'[^\w]','',w.replace('ـ','')).translate(str.maketrans('أإآىةؤئ','ااايهوي'))
out={}
for c,(a,z) in enumerate(zip(B,B[1:]),1):
    try: W=[w for w in json.load(open(f'{lang}{c}.words.json')) if nz(w['text'])]
    except FileNotFoundError: continue
    sw=[(i,w) for i in range(a-1,z-1) for w in (nz(x) for x in L[i].replace("'",' ').split()) if w]
    HW=[];
    for w in W:
        parts=[nz(x) for x in w['text'].replace("'",' ').split() if nz(x)] or [nz(w['text'])]
        for p in parts: HW.append((p,w['start'],w['end']))
    sm=SequenceMatcher(None,''.join(x[1]+' ' for x in sw),''.join(x[0]+' ' for x in HW),autojunk=False)
    A=''.join(x[1]+' ' for x in sw);H=''.join(x[0]+' ' for x in HW)
    a_idx=[k for k,x in enumerate(sw) for _ in x[1]+' ']; h_idx=[k for k,x in enumerate(HW) for _ in x[0]+' ']
    m=[set() for _ in sw];cnt=[0]*len(sw)
    for i,j,n in sm.get_matching_blocks():
        for k in range(n):
            if A[i+k]!=' ': m[a_idx[i+k]].add(h_idx[j+k]);cnt[a_idx[i+k]]+=1
    used=[h for s in m for h in s]
    for i in range(a-1,z-1):
        ks=[k for k,x in enumerate(sw) if x[0]==i]
        chars=sum(len(sw[k][1]) for k in ks); got=sum(cnt[k] for k in ks)
        hs=sorted({h for k in ks for h in m[k] if cnt[k]>=max(1,len(sw[k][1])*.4)})
        out[i+1]={'c':c,'cov':round(got/max(1,chars),2),'t':[HW[h][1] for h in hs][:1],'s':HW[hs[0]][1] if hs else None,'e':HW[hs[-1]][2] if hs else None,
                  'w':[HW[sorted(m[k])[0]][1] if m[k] else None for k in ks],'h':' '.join(HW[h][0] for h in range(hs[0],hs[-1]+1)) if hs else ''}
    extra=[HW[h][0] for h in range(len(HW)) if h not in set(used)]
    print(f'chunk {c}: script words {len(sw)}, heard {len(HW)}, heard-but-unmatched {len(extra)}:',' '.join(extra)[:300])
json.dump(out,open(f'{lang}_lines.json','w'),ensure_ascii=False)
bad=[(i,v['cov'],L[i-1],v['h']) for i,v in out.items() if v['cov']<.7 or v['s'] is None]
print(len(out),'lines;',len(bad),'below 70% match')
for b in bad: print(b)
