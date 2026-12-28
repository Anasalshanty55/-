# Builds text/p1..p6.txt (what the narrator reads, flowing paragraphs) and text/p1..p6.lines.txt (line|text, for alignment)
# from story/script.txt. Only punctuation and light connectives change; the story does not. Acting tags are dropped.
import re,os
H=os.path.dirname(os.path.abspath(__file__))
L=[l.split('|')[0].strip() for l in open(H+'/../../story/script.txt',encoding='utf8') if l.strip() and not l.startswith('#')]
assert len(L)==239
L=[re.sub(r'\[.*?\]\s*','',l) for l in L]
B=[1,30,79,120,157,199,240]
# connectives added in front of a line
ADD={11:'وهي ',16:'وكانوا ',21:'وفي ',23:'وبعدين ',24:'وكمّل: ',28:'بس ',38:'وقال: ',39:'وفجأة ',40:'وطلع له ',45:'وقال: ',48:'وترى ',58:'حتى إن ',63:'فـ',65:'فـ',66:'بس ',68:'وبعدها ',73:'',76:'فـ',79:'وفي ',84:'بس ',87:'فـ',88:'و',92:'حتى ',97:'بس ',106:'وهنا ',110:'وقتها ',112:'بس ',115:'ومع هذا ',120:'وفي ',125:'فـ',133:'وقتها ',138:'بس ',147:'في ',148:'وفي ',149:'وفي ',151:'فـ',158:'وهو ',161:'وقتها ',168:'تذكر إنه ',175:'وبعدين، ',183:'وهو ',188:'وهناك ',192:'بس ',199:'بس ',206:'فـ',218:'وبعدها ',225:'فـ',231:'',236:'وانت، '}
# word fixes so an added connective reads naturally
SUB={21:('ذاك اليوم كان حر.','ذاك اليوم الجو كان حر،'),38:('قال: ',''),40:('ضفدع أخضر','ضفدع أخضر'),58:('وأم جاسم','أم جاسم'),102:('أم جاسم ما تبيع الخبز.','أم جاسم ما عادت تبيع الخبز.'),168:('كان عمره','كان عمره'),231:('وبعد شهرين','وبعد شهرين')}
# dramatic pauses that keep "..." ; every other one becomes a comma so the telling flows
KEEP={1,31,33,76,117,156,166,191,213,232}
def fix(i,s):
    if i in SUB: s=s.replace(*SUB[i])
    a=ADD.get(i,'')
    if a and s.startswith('و') and a.startswith('و'): a=''
    if a=='فـ': s=s[1:] if s.startswith('و') else s; a='ف'
    s=a+s
    if i not in KEEP: s=s.replace('...','،')
    return s
BREAK={3,6,9,15,21,27,35,39,45,52,64,69,79,87,101,110,120,126,137,147,157,165,168,177,182,190,199,207,218,225,231,236}
os.makedirs(H+'/text',exist_ok=True)
for p in range(6):
    r=range(B[p],B[p+1]);T=[(i,fix(i,L[i-1])) for i in r]
    open(f'{H}/text/p{p+1}.lines.txt','w').write(''.join(f'{i}|{s}\n' for i,s in T))
    open(f'{H}/text/p{p+1}.txt','w').write(''.join(('\n\n' if i in BREAK and i!=B[p] else (' ' if i!=B[p] else ''))+s for i,s in T)+'\n')
# sample: the opening passage
T=[(i,fix(i,L[i-1])) for i in range(1,11)]
open(H+'/text/sample.lines.txt','w').write(''.join(f'{i}|{s}\n' for i,s in T))
open(H+'/text/sample.txt','w').write(''.join(('\n\n' if i in BREAK and i>1 else (' ' if i>1 else ''))+s for i,s in T)+'\n')
