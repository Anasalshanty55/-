# Joins the raw takes (vo/a1..a7.wav, never sliced) into vo.wav at 1.15x with matched loudness,
# times the words of each take locally (cached), then builds the timeline.  python3 assemble.py [--partial]
# --partial (testing only): a missing take becomes silence of the estimated length, with estimated word times.
import os,re,json,subprocess,sys,wave
os.chdir(os.path.dirname(os.path.abspath(__file__)))
partial='--partial' in sys.argv
takes=[f'vo/a{i}.wav' for i in range(1,8)]
miss=[t for t in takes if not os.path.exists(t)]
if miss and not partial:sys.exit('missing takes: '+', '.join(miss)+' (texts in vo/t<n>.txt)')
if not miss and partial:partial=False
B=[0,11,43,74,111,141,165,200]   # first script line of each take
LINES=[l.split('|')[0].strip() for l in open('../scripts/last-floor.txt',encoding='utf8') if l.strip() and not l.startswith('#')]
def run(*a):return subprocess.run(a,capture_output=True,text=True,check=True)
def lufs(f):
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',run('ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128','-f','null','-').stderr)[-1])
ref=lufs(takes[0]);W=[];files=[];at=0.
for i,t in enumerate(takes):
    o=t.replace('.wav','_115.wav');text=' '.join(LINES[B[i]:B[i+1]])
    if t in miss:
        n=len(text.split());d=n*60/132;run('ffmpeg','-v','error','-y','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t',f'{d:.3f}',o)
        w=[{'text':x,'start':j*d/n,'end':(j+1)*d/n} for j,x in enumerate(text.split())]
    else:
        if i and open(f'vo/t{i+1}.txt',encoding='utf8').read().strip()!=text:
            print(f'WARNING: the script lines of take {i+1} differ from vo/t{i+1}.txt: listen before trusting the timing')
        run('ffmpeg','-v','error','-y','-i',t,'-af',f'atempo=1.15,volume={ref-lufs(t):.2f}dB','-ar','48000','-ac','1',o)
        cache=f'vo/a{i+1}.words.json'
        cache=f'vo/a{i+1}.words.json'   # a1.words.json is the approved sample's timing: never re-made
        if i and (not os.path.exists(cache) or os.path.getmtime(cache)<os.path.getmtime(t)):run('python3','stt.py',o,cache)
        w=json.load(open(cache))
        # the recogniser starts a word early after a pause: move such starts to the end of the silence
        e=run('ffmpeg','-hide_banner','-nostats','-i',o,'-af','silencedetect=n=-38dB:d=0.2','-f','null','-').stderr
        for s,end in zip(map(float,re.findall(r'silence_start: (-?[\d.]+)',e)),map(float,re.findall(r'silence_end: (-?[\d.]+)',e))):
            for x in w if i else []:
                if s-.1<=x['start']<end<x['end']:x['start']=end
    W+=[dict(x,start=round(x['start']+at,3),end=round(x['end']+at,3)) for x in w]
    with wave.open(o) as h:at+=h.getnframes()/h.getframerate()
    files+=['-i',o]
run('ffmpeg','-v','error','-y',*files,'-filter_complex',''.join(f'[{i}:a]' for i in range(7))+'concat=n=7:v=0:a=1','vo.wav')
json.dump(W,open('words.json','w'),ensure_ascii=False)
# line 197 is the last line of the story: the button image holds after it
json.dump({"197":2.6},open('gaps.json','w'))
subprocess.run(['python3','timeline.py','../scripts/last-floor.txt','words.json','vo.wav','--gaps','gaps.json','--tail','1.0'],check=True)
d=json.load(open('tl.json'))['dur'];print(f'total {int(d//60)}:{d%60:05.2f}',('(ESTIMATE, takes missing) ' if partial else '')+('OK' if d<=955 else 'within 16:00' if d<=960 else 'OVER 16:00: trim repeated lines, never speed up'))
