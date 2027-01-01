# sound: voice (pauses added at silences) + synthesised music and effects from the anas skill's sound.py. usage: mix.py
import os,sys,json,glob,wave,shutil,subprocess,tempfile,runpy,numpy as np
D=os.path.dirname(os.path.abspath(__file__));SR=48000
V=runpy.run_path(D+'/video.py',run_name='mixing');os.chdir(D)
CUTS,DUR,TM,INS=V['CUTS'],V['DUR'],V['TM'],V['INS']
def read(p):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.int16)
    return a.astype(np.float64)/32768
N=int(DUR*SR);voice=np.zeros(N);x=read(D+'/audio/voice.wav');sil=V['silences']()
edges=[0]+[c for c,_ in INS]+[len(x)/SR]
for c,_ in INS:assert any(a<=c<=b for a,b in sil),('cut is not in a silence',c)
for a,b in zip(edges,edges[1:]):
    seg=x[int(a*SR):int(b*SR)].copy();f=480;seg[:f]*=np.linspace(0,1,f);seg[-f:]*=np.linspace(1,0,f)
    i=int(TM(a+1e-6)*SR);voice[i:i+len(seg)]+=seg[:N-i]
def cue(t,name,db,**o):
    s=max(i for i,c in enumerate(CUTS) if t>=c);return [s+1,round(t-CUTS[s],3),name,db,o]
S=[v for v,_ in V['SNEEZES']];S1,S2,S3,S4,S6,S8,S7=S[0],S[1],S[2],S[3],S[4],S[5],V['S7']
va=V['vanish_at'];cues=[]
for i,(s,g) in enumerate([(S1,-9),(S2,-8),(S3,-7),(S4,-6),(S7,-8),(S8,-4)]):
    cues+=[cue(max(0,s-.42),'gasp',g-3),cue(s,'whoosh',g,d=.3),cue(s+.02,'impact',g-1),cue(va(s),'pop',g-2)]
cues+=[cue(va(S4)+.02,'boom_soft',-6),cue(va(S4)+.05,'shat',-14)]
for s in (S1,S2,S3,S4):cues.append(cue(va(s)+.03,'ding',-18))
cues+=[cue(4.45,'clink',-13),cue(6.5,'flutter',-20)]
cues+=[cue(9.9+.25*i,'step',-10) for i in range(5)]
cues+=[cue(11.55,'whoosh',-9,d=.3),cue(11.78,'thud',-4),cue(11.7,'boing',-14),cue(12.5,'clink',-6),cue(12.52,'bubbles',-12,d=.5),cue(12.75,'gasp',-7)]
cues+=[cue(13.05,'riser',-5,d=.85),cue(13.35,'gasp',-4),cue(va(S6)+.7,'ding',-16)]
cues+=[cue(18.35,'swish',-14),cue(20.5,'pop',-6),cue(20.72,'thud',-6),cue(21.18,'swish',-5),cue(21.4,'cheer',-17),
       cue(22.0,'clink',-14),cue(23.4,'clink',-16),cue(25.15,'laugh',-13),cue(26.1,'laugh',-16),cue(27.3,'scratch',-9),cue(28.0,'tick',-8),
       cue(29.4,'bubbles',-9,d=.5),cue(31.75,'boing',-10),cue(33.0,'scratch',-12),cue(33.45,'gasp',-6),cue(33.7,'swish',-10)]
cues+=[cue(a+.17,'pop' if i else 'thud',-9) for i,a in enumerate(sorted(V['DROP'].values()))]
tmp=tempfile.mkdtemp();json.dump(dict(starts=CUTS,dur=DUR),open(tmp+'/tl.json','w'))
music=[[1,6,['C','G','Am','F'],112,'fun',1.0],[7,8,['Am','F'],76,'myst',1.0],[9,12,['C','F','G','C'],104,'warm',1.0],[13,'end',['C','G','F','C'],118,'fun',1.0]]
def synth(c,m):
    json.dump(dict(sfx=c,music=m),open(tmp+'/c.json','w'))
    subprocess.run([sys.executable,'-B',glob.glob('/root/.claude/plugins/synced/*/anas/skills/anas/assets/sound/sound.py')[0],'c.json'],cwd=tmp,check=True,stdout=subprocess.DEVNULL)
    return [np.pad(read(tmp+'/'+n+'.wav'),(0,N))[:N] for n in ('sfx','music')]
sfx,mus=synth(cues,music)
boom,_=synth([cue(S6,'impact',0),cue(S6+.03,'boom_soft',0),cue(S6,'whoosh',-6,d=.9)],[])
shutil.rmtree(tmp)
def rms(a,m):return 20*np.log10(np.sqrt(np.mean(a[m]**2))+1e-12)
def smooth(a,ms):n=int(SR*ms/1000);c=np.cumsum(np.pad(a,(n//2,n-n//2)));return (c[n:]-c[:-n])/n
speech=smooth((np.abs(voice)>.012).astype(float),120)>.02
duck=smooth(speech.astype(float),90)
vr=rms(voice,np.abs(voice)>.012)
hush=np.ones(N);hush[int(15.15*SR):int(16.4*SR)]=0;hush=smooth(hush,60)           # the empty city is really silent
mus*=10**((vr-18-rms(mus,np.abs(mus)>1e-4))/20)                                   # bed: -18 in gaps, -26 under the voice
mus*=1-duck*(1-10**(-8/20))
sfx*=.42/max(1e-9,np.abs(sfx).max());sfx*=1-duck*(1-10**(-12/20))
loud=np.convolve(sfx**2,np.ones(4800)/4800,'same')**.5                            # no effect closer than 22 dB while speaking
sfx*=1-duck*(1-np.minimum(1,10**((vr-23)/20)/(loud+1e-9)))
boom*=.62/max(1e-9,np.abs(boom).max());boom*=1-duck*(1-10**(-7/20))
bed=(mus+sfx)*hush
mix=voice+bed+boom*hush
def wr(p,a):
    w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes());w.close()
wr(D+'/audio/mix_raw.wav',mix*.9)
sp=np.abs(voice)>.012
print('voice-to-(music+light effects) gap while speaking: %.1f dB'%(vr-rms(bed,sp)))
print('in gaps bed is %.1f dB under voice'%(vr-rms(bed,~speech&(hush>.99))))
print('hush rms dB %.1f'%rms(mix,np.arange(int(15.25*SR),int(16.3*SR))))
g=-14.0
for _ in range(5):                                # gain + limiter to -14 LUFS, peak <= -1.5
    r=subprocess.run(['ffmpeg','-i',D+'/audio/mix_raw.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    I=float(r.split('Integrated loudness:')[1].split('I:')[1].split()[0])
    if _==0:gain=g-I
    else:
        r=subprocess.run(['ffmpeg','-i',D+'/audio/mix.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
        gain+=g-float(r.split('Integrated loudness:')[1].split('I:')[1].split()[0])
    subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/audio/mix_raw.wav','-af',f'volume={gain}dB,alimiter=limit=0.76:attack=4:release=60:level=false','-ar','48000',D+'/audio/mix.wav'],check=True)
os.remove(D+'/audio/mix_raw.wav')
