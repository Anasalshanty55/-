# sound: voice (pauses added at silences) + synthesised music and effects from the anas skill's sound.py. usage: mix.py
import os,sys,json,glob,wave,shutil,subprocess,tempfile,runpy,numpy as np
D=os.path.dirname(os.path.abspath(__file__));SR=48000
V=runpy.run_path(D+'/video.py',run_name='mixing')
CUTS,DUR,TM,INS,silences=V['CUTS'],V['DUR'],V['TM'],V['INS'],V['silences']
def read(p):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.int16)
    return a.astype(np.float64)/32768
N=int(DUR*SR);voice=np.zeros(N);x=read(D+'/audio/voice.wav');sil=silences()
edges=[0]+[c for c,_ in INS]+[len(x)/SR]
for c,_ in INS:assert any(a<=c<=b for a,b in sil),('pause is not in a silence',c)
for a,b in zip(edges,edges[1:]):
    seg=x[int(a*SR):int(b*SR)].copy();f=480;seg[:f]*=np.linspace(0,1,f);seg[-f:]*=np.linspace(1,0,f)
    i=int(TM(a+1e-6)*SR);voice[i:i+len(seg)]+=seg[:N-i]
def cue(t,name,db,**o):
    s=max(i for i,c in enumerate(CUTS) if t>=c);return [s+1,round(t-CUTS[s],3),name,db,o]
C=[cue(.02+.24*i,'step',-12) for i in range(10)]
C+=[cue(3.75,'gasp',-11),cue(3.72,'pop',-10),cue(4.6,'whoosh',-10,d=.3),cue(6.3,'thud',-9),cue(7.5,'bubbles',-11,d=.5),cue(7.75,'gasp',-8),cue(8.0,'clink',-12),
    cue(9.75,'thud',-9),cue(11.9,'swish',-14),cue(12.55,'pop',-6),cue(12.57,'swish',-10),cue(CUTS[6]+.05,'ding',-13)]
C+=[cue(16.38,'whoosh',-7,d=.35),cue(16.68,'thud',-4),cue(16.9,'boing',-10),
    cue(17.4,'riser',-14,d=.35),cue(17.74,'thud',-4),cue(17.76,'boom_soft',-9),cue(18.2,'boing',-9),
    cue(19.1,'whoosh',-8,d=.35),cue(19.44,'thud',-3),cue(19.46,'pop',-6),cue(20.0,'boom_soft',-7),cue(20.1,'flutter',-12),
    cue(21.1,'scratch',-8),cue(21.45,'swish',-9),
    cue(22.27,'whoosh',-9,d=.3),cue(22.55,'thud',-8),cue(23.05,'tick',-10),cue(23.35,'tick',-10),
    cue(24.75,'thud',-5),cue(26.45,'swish',-8),cue(26.75,'thud',-6),cue(26.77,'ding',-11),
    cue(28.7,'gasp',-13),cue(29.57,'pop',-10),cue(29.7,'ding',-14),cue(33.35,'laugh',-12),cue(34.25,'boing',-10),cue(34.27,'bubbles',-9,d=.35),
    cue(35.0,'swish',-12),cue(35.45,'pop',-9),cue(35.55,'laugh',-13)]
tmp=tempfile.mkdtemp();json.dump(dict(starts=CUTS,dur=DUR),open(tmp+'/tl.json','w'))
# shot numbers (1-based): 1-4 playful, 5-6 soft turn, 7-14 playful, 15-16 soft turn, 17-end playful return
music=[[1,4,['C','G','Am','F'],112,'fun',1.0],[5,6,['Am','F','Dm','Em'],72,'sad',1.0],[7,14,['C','F','G','C'],112,'fun',1.0],[15,16,['F','C','Am','G'],80,'warm',1.0],[17,'end',['C','G','F','C'],118,'fun',1.0]]
json.dump(dict(sfx=C,music=music),open(tmp+'/c.json','w'))
subprocess.run([sys.executable,'-B',glob.glob('/root/.claude/plugins/synced/*/anas/skills/anas/assets/sound/sound.py')[0],'c.json'],cwd=tmp,check=True,stdout=subprocess.DEVNULL)
sfx,mus=[np.pad(read(tmp+'/'+n+'.wav'),(0,N))[:N] for n in ('sfx','music')]
shutil.rmtree(tmp)
def rms(a,m):return 20*np.log10(np.sqrt(np.mean(a[m]**2))+1e-12)
def smooth(a,ms):n=int(SR*ms/1000);c=np.cumsum(np.pad(a,(n//2,n-n//2)));return (c[n:]-c[:-n])/n
speech=smooth((np.abs(voice)>.012).astype(float),120)>.02
duck=smooth(speech.astype(float),90)
vr=rms(voice,np.abs(voice)>.012)
mus*=10**((vr-20-rms(mus,np.abs(mus)>1e-4))/20)                   # bed: -20 in gaps, -28 under the voice
mus*=1-duck*(1-10**(-8/20))
sfx*=.36/max(1e-9,np.abs(sfx).max());sfx*=1-duck*(1-10**(-12/20))
loud=np.convolve(sfx**2,np.ones(4800)/4800,'same')**.5            # no effect closer than 24 dB while speaking
sfx*=1-duck*(1-np.minimum(1,10**((vr-24)/20)/(loud+1e-9)))
bed=mus+sfx;mix=voice+bed
def wr(p,a):
    w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes());w.close()
wr(D+'/audio/mix_raw.wav',mix*.9)
def lufs(p):
    r=subprocess.run(['ffmpeg','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[1]
    return float(r.split('I:')[1].split()[0]),float(r.split('Peak:')[1].split()[0])
sp=np.abs(voice)>.012
print('voice-to-(music+effects) gap while speaking: %.1f dB'%(vr-rms(bed,sp)))
print('in pauses the bed is %.1f dB under the voice'%(vr-rms(bed,~speech)))
gain=-14-lufs(D+'/audio/mix_raw.wav')[0]
for _ in range(4):
    subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/audio/mix_raw.wav','-af',f'volume={gain}dB,alimiter=limit=0.82:attack=4:release=60:level=false','-ar',str(SR),D+'/audio/mix.wav'],check=True)
    I,pk=lufs(D+'/audio/mix.wav');gain+=-14-I
print('LUFS',I,'true peak',pk)
os.remove(D+'/audio/mix_raw.wav')
