# Mix so the narration stays clear (owner's approved level): music + effects sit about 22 dB or more
# under the voice while it speaks, and are dipped there. python3 mix.py [voice.wav sfx.wav music.wav mix.wav]
import subprocess,sys,re,numpy as np
V,S,Mu,OUT=(sys.argv[1:]+['voice.wav','sfx.wav','music.wav','mix.wav'][len(sys.argv)-1:])[:4];SR=48000;H=2400  # 50 ms
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
v,s,m=load(V),load(S),load(Mu);N=len(v);fit=lambda x:np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N];s,m=fit(s),fit(m)
rms=lambda x:np.sqrt((x[:len(x)//H*H]**2).reshape(-1,H,2).mean((1,2))+1e-20);db=lambda a:20*np.log10(a+1e-12)
rv=rms(v);talk=db(rv)>db(np.percentile(rv,95))-25
if talk.sum()<4:raise SystemExit('no speech found in '+V)
L=db(np.sqrt(np.mean(rv[talk]**2)))   # speech level
def place(x,pct,under):               # scale a stem so that its loud parts (percentile) sit `under` dB below speech
    r=rms(x);r=r[r>1e-4]
    return x*10**((L-under-db(np.percentile(r,pct)))/20) if len(r) else x
m=place(m,50,21);s=place(s,90,17)
# duck under speech: -7 dB music, -5 dB effects, 150 ms look-ahead, smooth release
g=np.convolve(talk.astype(float),np.ones(9)/9,'same');g=np.maximum(g,np.r_[g[3:],np.zeros(3)])
env=np.interp(np.arange(N),(np.arange(len(g))+.5)*H,g)[:,None]
m=m*10**(-7*env/20);s=s*10**(-5*env/20);bed=m+s
# cap: no hit may come closer than 14 dB to the speech level while the narrator talks (a little louder in pauses)
rb=rms(bed);cap=10**((L-np.where(g>.5,15,9))/20);c=np.minimum(1,cap/rb);c=np.minimum(c,np.minimum(np.r_[c[1:],1],np.r_[1,c[:-1]]))
bed=bed*np.interp(np.arange(N),(np.arange(len(c))+.5)*H,c)[:,None]
r=L-db(rms(bed))[talk];med,low=np.median(r),np.percentile(r,5)
print(f'speech above music+effects while talking: median {med:.1f} dB, worst 5% {low:.1f} dB (need median >= 22, worst >= 12)')
def lufs(x):
    e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
x=(v+bed)*10**((-14-lufs(v+bed))/20)   # one gain for everything keeps the balance
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=0.84:level=false:attack=2:release=60','-ar',str(SR),OUT],input=x.astype(np.float32).tobytes(),check=True)
e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',OUT,'-af','ebur128=peak=true','-f','null','-'],capture_output=True).stderr.decode()
print(OUT,'loudness',re.findall(r'I:\s+(-?[\d.]+ LUFS)',e)[-1],'peak',re.findall(r'Peak:\s+(-?[\d.]+ dBFS)',e)[-1])
if med<22 or low<12:sys.exit('TOO LOUD under the voice: lower the gains in cues.json or remove effects, then mix again')
