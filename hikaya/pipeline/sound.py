#!/usr/bin/env python3
"""Sound design for the episode: uses the synth functions of the anas skill (read, never edited), adds sea, wind,
wood, crowd, feet, cannon and fire, and places everything by (shot, offset) so new voice timing moves it.
usage: python3 sound.py <workdir>   (workdir holds tl.json from align.py) -> sfx.wav, music.wav"""
import sys,os,glob,json,numpy as np
from scipy.signal import lfilter,butter
work=sys.argv[1]
src=sorted(glob.glob('/root/.claude/plugins/synced/*/anas/skills/anas/assets/sound/sound.py')+[os.environ.get('ANAS_SOUND','')])
src=[p for p in src if p and os.path.exists(p)][-1]
code=open(src,encoding='utf-8').read()
# take only the effect definitions and the music functions, not the skill's own loading / writing steps
def _put(b,t,x,db=0):
    i=int(48000*t)
    if i<0 or i>=len(b): return
    k=min(len(x),len(b)-i);b[i:i+k]+=x[:k]*10**(db/20)
A={'put':_put};exec(compile(code.split("if '--list' in sys.argv")[0],src,'exec'),A)
exec(compile('# ----'+code.split('# ---- original music')[1].split('CH=dict')[0],src,'exec'),A)
SR=A['SR'];L=A['L'];noise,lp,hp,tone,env=A['noise'],A['lp'],A['hp'],A['tone'],A['env']
rng=np.random.default_rng(7)
def band(x,a,b): bb,aa=butter(2,[a/(SR/2),b/(SR/2)],'band');return lfilter(bb,aa,x)
def norm(x): return x/max(1e-9,np.abs(x).max())
def slow(n,rate,lo=0.,hi=1.):
    k=max(3,int(n/SR*rate)+3);v=rng.uniform(lo,hi,k);return np.interp(np.linspace(0,k-1,n),np.arange(k),v)
def scatter(d,every,make):
    y=np.zeros(int(SR*d));t=rng.uniform(0,every)
    while t<d:
        s=make();a=int(SR*t);k=min(len(s),len(y)-a);y[a:a+k]+=s[:k]*rng.uniform(.5,1);t+=every*rng.uniform(.5,1.5)
    return y
# ---- beds (length in seconds)
def sea(d): n=int(SR*d);t=np.arange(n)/SR;w=.55+.45*np.sin(2*np.pi*t/5.3+slow(n,.2,0,3))**2;return norm(band(noise(d),80,900)*w+.25*band(noise(d),1500,5000)*w**3)*.8
def storm(d): return norm(sea(d)+.7*wind(d))
def wind(d): n=int(SR*d);return norm(band(noise(d),180,700)*slow(n,.6,.25,1)+.5*band(noise(d),500,1300)*slow(n,.9,0,1)**3)*.7
def wood(d): return norm(.5*sea(d)+scatter(d,1.7,lambda:creak()))
def lapping(d): return norm(scatter(d,.75,lambda:band(noise(.35),250,1600)*np.sin(np.pi*np.linspace(0,1,int(SR*.35)))**2)+.3*sea(d))*.8
def crowd(d):
    n=int(SR*d);y=sum(band(noise(d),f,f*1.5)*slow(n,5,0,1)**2 for f in(220,330,480,700));return norm(y)*.7
def fire(d): n=int(SR*d);return norm(band(noise(d),60,500)*slow(n,7,.4,1)+scatter(d,.045,lambda:hp(noise(.012),.6)*env(int(SR*.012),.0005,.003)*rng.uniform(1,5))*.4)
def market(d): return norm(crowd(d)+scatter(d,3.1,lambda:gull())*.5+scatter(d,2.3,lambda:L['clink']({}))*.12)
def rain(d): return norm(hp(lp(noise(d),.35),.12))*.6
def night(d): return norm(.5*sea(d)+scatter(d,1.4,lambda:L['cricket']({}))*.15)
def room(d): return norm(lp(noise(d),.02))*.35+scatter(d,2.6,lambda:L['tick']({}))*.05
def desert(d): return wind(d)
BEDS=dict(sea=sea,storm=storm,wind=wind,wood=wood,lapping=lapping,crowd=crowd,fire=fire,market=market,rain=rain,night=night,room=room,desert=desert)
# ---- single events
def creak(o=None):
    d=rng.uniform(.3,.8);n=int(SR*d);f=rng.uniform(70,150)*(1+.35*np.sin(np.linspace(0,3,n)));return band(tone(f,d,'saw'),300,1400)*np.sin(np.pi*np.linspace(0,1,n))**2*(.6+.4*slow(n,30))
def gull(o=None):
    d=.45;n=int(SR*d);f=np.linspace(1500,900,n)*(1+.06*np.sin(np.linspace(0,40,n)));return tone(f,d)*np.sin(np.pi*np.linspace(0,1,n))**.7*.4
def cannon(o): d=2.0;n=int(SR*d);return norm(lp(noise(d),.03)*env(n,.002,.45)*3+tone(np.linspace(90,32,n),d)*env(n,.002,.5)+hp(noise(d),.3)*env(n,.001,.02)*.6)
def farcannon(o): return lp(cannon(o),.04)*.8
def splash(o): d=1.2;n=int(SR*d);return norm(band(noise(d),300,5000)*env(n,.02,.25)+.6*lp(noise(d),.04)*env(n,.005,.12))
def crash(o):
    d=1.8;n=int(SR*d);y=lp(noise(d),.06)*env(n,.002,.4)*2+tone(np.linspace(100,30,n),d)*env(n,.002,.5)
    y+=scatter(d,.09,lambda:L['knock']({})[:int(SR*.12)])*env(n,.01,.55);return norm(y)
def chop(o): d=.25;n=int(SR*d);return norm(band(noise(d),900,4000)*env(n,.001,.02)+tone(np.linspace(240,110,n),d)*env(n,.001,.05))
def hammer(o): return norm(scatter(o.get('d',2),.45,lambda:chop({})))
def feet(o): return scatter(o.get('d',3),o.get('every',.42),lambda:L['step']({}))
def horde(o): return norm(scatter(o.get('d',3),.11,lambda:L['step']({})))
def oars(o): return norm(scatter(o.get('d',4),1.45,lambda:splash({})*.5+np.pad(creak(),(0,int(SR*1.2)))[:int(SR*1.2)]))*.8
def drum(o):
    y=np.zeros(int(SR*o.get('d',3)));t=0.
    while t<o.get('d',3)-.4:
        s=L['thud']({});a=int(SR*t);k=min(len(s),len(y)-a);y[a:a+k]+=s[:k];t+=o.get('every',.6)
    return y
def swords(o): return norm(scatter(o.get('d',2),.28,lambda:L['clink']({})[:int(SR*.3)]))
def shout(o):
    d=o.get('d',1.2);n=int(SR*d);y=sum(band(tone(f*(1+.08*np.sin(np.linspace(0,9,n)+f)),d,'saw'),400,1800) for f in(150,190,235,280));return norm(y*np.sin(np.pi*np.linspace(0,1,n))**.6+band(noise(d),500,2000)*.6*np.sin(np.pi*np.linspace(0,1,n)))
def flap(o): return norm(scatter(o.get('d',1.5),.22,lambda:L['whoosh']({'d':.2})))*.7
def whistle(o): d=.9;n=int(SR*d);f=np.concatenate([np.linspace(1700,2600,n//2),np.full(n-n//2,2600)]);return tone(f,d)*np.sin(np.pi*np.linspace(0,1,n))**.4*.35
def bell(o): return L['bong']({'d':3})
def hush(o): d=1.4;n=int(SR*d);return band(noise(d),2000,6000)*np.sin(np.pi*np.linspace(0,1,n))**2
def flame(o): d=1.6;n=int(SR*d);return norm(L['whoosh']({'d':d})+fire(d)*np.linspace(0,1,n))
def blip(o): d=.3;n=int(SR*d);return tone(np.linspace(250,900,n),d)*env(n,.01,.09)
for f in(creak,gull,cannon,farcannon,splash,crash,chop,hammer,feet,horde,oars,drum,swords,shout,flap,whistle,bell,hush,flame,blip): L[f.__name__]=f

cues=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cues.json')))
tl=json.load(open(os.path.join(work,'tl.json')));ST=[None]+tl['starts']+[tl['dur']];D=tl['dur'];N=int(SR*D)
sfxb=np.zeros(N);mus=np.zeros((N,2));A.update(N=N,mus=mus,sfxb=sfxb,D=D)
def at(shot,off):
    if isinstance(off,str): off=float(off.rstrip('%'))/100*(ST[shot+1]-ST[shot])
    return ST[shot]+off
def put(t,x,db):
    i=int(SR*max(0,t));k=min(len(x),N-i)
    if k>0: sfxb[i:i+k]+=x[:k]*10**(db/20)
for a,b,name,db in cues['beds']:
    t0=ST[a];t1=ST[b+1];d=t1-t0+1.0;y=norm(BEDS[name](d));f=int(SR*.5);y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);put(t0-.5 if t0>.5 else 0,y,db)
for c in cues['sfx']:
    shot,off,name=c[:3];put(at(shot,off),norm(L[name](c[4] if len(c)>4 else {})),c[3])
CH=dict(Am=A['Am'],F=A['F_'],C=A['C_'],G=A['G_'],Dm=A['Dm'],Em=A['Em'])
for a,b,ch,bpm,kind,g in cues['music']:
    before=mus.copy();mus[:]=0
    A['mood'](ST[a],ST[b+1],[CH[x] for x in ch],bpm,kind,1.0)
    seg=mus[int(SR*ST[a]):int(SR*(ST[b+1]+1.5))];pk=np.abs(seg).max() or 1
    mus[:]=before+mus/pk*g
def wr(f,x):
    import wave
    w=wave.open(os.path.join(work,f),'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes());w.close()
mus/=max(1e-9,np.abs(mus).max())
sfxb/=max(1e-9,np.abs(sfxb).max());s=np.tanh(sfxb*1.8)/np.tanh(1.8);fo=int(1.5*SR);s[-fo:]*=np.linspace(1,0,fo);mus[-fo:]*=np.linspace(1,0,fo)[:,None]
wr('sfx.wav',np.stack([s]*2,1));wr('music.wav',mus);print('sound ok',D)
