# Joins the raw takes (vo/a1..a7.wav, never sliced) into vo.wav at 1.15x with matched loudness,
# times every word locally, then builds the timeline. Run: python3 assemble.py
import os,re,json,subprocess,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
takes=[f'vo/a{i}.wav' for i in range(1,8)]
miss=[t for t in takes if not os.path.exists(t)]
if miss:sys.exit('missing takes: '+', '.join(miss)+' (texts in vo/t<n>.txt)')
def lufs(f):
    e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
ref=lufs(takes[0]);parts=[]
for i,t in enumerate(takes):
    o=t.replace('.wav','_115.wav')
    subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-af',f'atempo=1.15,volume={ref-lufs(t):.2f}dB','-ar','48000','-ac','1',o],check=True);parts+=['-i',o]
subprocess.run(['ffmpeg','-v','error','-y',*parts,'-filter_complex',''.join(f'[{i}:a]' for i in range(7))+'concat=n=7:v=0:a=1','vo.wav'],check=True)
subprocess.run(['python3','stt.py','vo.wav','words.json'],check=True,stdout=open('vo/all.txt','w'))
# the recogniser starts a word early after a pause: move such starts to the end of the silence
e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','vo.wav','-af','silencedetect=n=-38dB:d=0.2','-f','null','-'],capture_output=True,text=True).stderr
sil=list(zip([float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',e)],[float(x) for x in re.findall(r'silence_end: (-?[\d.]+)',e)]))
W=json.load(open('words.json'))
for s,end in sil:
    for w in W:
        if s-.1<=w['start']<end<w['end']:w['start']=end
json.dump(W,open('words.json','w'),ensure_ascii=False)
# line 197 is the last line of the story: the button image holds after it
json.dump({"197":2.6},open('gaps.json','w'))
subprocess.run(['python3','timeline.py','../scripts/last-floor.txt','words.json','vo.wav','--gaps','gaps.json','--tail','1.0'],check=True)
d=json.load(open('tl.json'))['dur'];print(f'total {int(d//60)}:{d%60:05.2f}','OK' if d<=960 else 'OVER 16:00: trim repeated lines, never speed up')
