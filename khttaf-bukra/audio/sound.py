# Original sound effects + original music, all synthesised (no copyright).
# Usage, inside the project folder (needs tl.json): python3 sound.py cues.json   ->  sfx.wav, music.wav
# cues.json: {"sfx":[[shot,seconds_in_shot,"name",gain_db,{opts}],...], "music":[[from_shot,to_shot,["Am","F"],bpm,"kind",gain],...]}
#   music kinds: fun warm sad myst    chords: Am F C G Dm Em    to_shot = "end" for the end of the video
# List the effect names:  python3 sound.py --list
import json, sys, numpy as np, wave
SR = 48000
rng = np.random.default_rng(1)
def env(n, a=.005, r=.1):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4))
def noise(d): return rng.standard_normal(int(SR * d))
def lp(x, k=.05):
    if np.ndim(k) == 0:
        from scipy.signal import lfilter
        return lfilter([k], [1, k - 1], x)
    y = np.empty_like(x); acc = 0.
    for i in range(len(x)): acc += k[i] * (x[i] - acc); y[i] = acc
    return y
def hp(x, k=.05): return x - lp(x, k)
def tone(f, d, shape='sine'):
    t = np.arange(int(SR * d)) / SR; ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape) if np.ndim(f) else np.full(t.shape, f)) / SR
    return np.sin(ph) if shape == 'sine' else np.sign(np.sin(ph)) * .5 if shape == 'square' else 2 * (ph / (2 * np.pi) % 1) - 1
L = {}
def sfx(fn): L[fn.__name__] = fn; return fn
@sfx
def pop(o): d = .12; f = np.linspace(900, 300, int(SR * d)); return tone(f, d) * env(int(SR * d), .002, .03)
@sfx
def tap(o): d = .05; return hp(noise(d), .3) * env(int(SR * d), .001, .008) * .8
@sfx
def tick(o): d = .03; return tone(2500, d) * env(int(SR * d), .0005, .004)
@sfx
def whoosh(o):
    d = o.get('d', .45); n = int(SR * d); x = noise(d); t = np.linspace(0, 1, n)
    return lp(x, .02 + .25 * np.sin(np.pi * t) ** 2) * np.sin(np.pi * t) ** 2 * 3
@sfx
def thud(o): d = .35; f = np.linspace(120, 45, int(SR * d)); return (tone(f, d) + .3 * lp(noise(d), .05)) * env(int(SR * d), .002, .09)
@sfx
def clink(o):
    d = .9; n = int(SR * d); return sum(tone(f, d) * env(n, .001, r) * g for f, r, g in [(2350, .25, 1), (3720, .18, .6), (5310, .1, .4), (1180, .3, .3)]) * .5
@sfx
def ding(o): d = 1.2; n = int(SR * d); return (tone(1320, d) + .5 * tone(2640, d) + .2 * tone(3960, d)) * env(n, .002, .35) * .5
@sfx
def alarm(o):
    d = o.get('d', 3); out = np.zeros(int(SR * d)); pat = [(1568, .09), (2093, .09), (1568, .09)]; t = 0.
    while t < d - .4:
        for f, ln in pat:
            s = int(SR * t); seg = (tone(f, ln, 'square') * .6 + tone(f * 2, ln) * .2) * env(int(SR * ln), .003, .2)
            out[s:s + len(seg)] += seg[:len(out) - s]; t += ln + .03
        t += .35
    return out * .7
@sfx
def buzz(o):
    d = o.get('d', 1.5); n = int(SR * d); t = np.arange(n) / SR
    g = ((t % .6) < .4).astype(float); return tone(160, d, 'saw') * lp(g, .01) * .4
@sfx
def snore(o):
    d = o.get('d', 1.6); n = int(SR * d); t = np.linspace(0, 1, n)
    am = (1 + np.sin(2 * np.pi * 38 * t * d)) / 2; return lp(noise(d), .04) * am * np.sin(np.pi * t) ** 1.5 * 2.2
@sfx
def gasp(o):
    d = .35; n = int(SR * d); t = np.linspace(0, 1, n); return hp(lp(noise(d), .25), .02) * np.sin(np.pi * t) ** .6 * 1.4
@sfx
def boing(o):
    d = .6; n = int(SR * d); t = np.arange(n) / SR; f = 220 + 90 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4); return tone(f, d) * env(n, .003, .25)
@sfx
def riser(o):
    d = o.get('d', 1.5); n = int(SR * d); f = np.geomspace(200, 1400, n); return tone(f, d) * np.linspace(0, 1, n) ** 2 * .35 + lp(noise(d), .1) * np.linspace(0, 1, n) ** 2 * .4
@sfx
def heartbeat(o):
    d = o.get('d', 2); out = np.zeros(int(SR * d)); t = 0.
    while t < d - .3:
        for dt in (0, .18):
            s = int(SR * (t + dt)); seg = thud({})[: int(SR * .25)] * (1 if dt == 0 else .7); out[s:s + len(seg)] += seg[:len(out) - s]
        t += .8
    return out
@sfx
def scratch(o):
    d = .45; n = int(SR * d); t = np.linspace(0, 1, n); return hp(noise(d), .2) * np.abs(np.sin(2 * np.pi * 7 * t)) * (1 - t) * 1.2
@sfx
def sting(o):
    d = 1.0; n = int(SR * d); f = np.linspace(330, 180, n); return (tone(f, d, 'saw') * .3 + tone(f / 2, d) * .4) * env(n, .01, .5)
@sfx
def shat(o):
    d=1.1;n=int(SR*d);r=np.random.default_rng(5);y=hp(noise(d),.5)*env(n,.001,.05)*1.2
    for k in range(16):
        a=int(SR*r.uniform(0,.45));f=r.uniform(2200,6800);m=n-a;y[a:]+=tone(f,m/SR)[:m]*env(m,.001,r.uniform(.03,.16))*.3
    return y
@sfx
def baa(o):
    d=.6;n=int(SR*d);t=np.arange(n)/SR;f=o.get('f',360)*(1+.05*np.sin(2*np.pi*9*t));return lp(tone(f,d,'saw'),.16)*np.sin(np.pi*np.linspace(0,1,n))**.5*(.7+.3*np.sin(2*np.pi*9*t))
@sfx
def click(o): return tap({})
@sfx
def cheer(o):
    d=2;n=int(SR*d);x=noise(d);t=np.linspace(0,1,n);return hp(lp(x,.18),.05)*np.sin(np.pi*t)**.7*(.8+.2*np.sin(2*np.pi*6*t*d))*1.2
@sfx
def knock(o):
    y=np.zeros(int(SR*.7))
    for k in range(3):
        a=int(SR*.18*k);seg=thud({})[:int(SR*.15)];y[a:a+len(seg)]+=seg
    return y
@sfx
def ring(o):
    d=.7;n=int(SR*d);t=np.arange(n)/SR;return (tone(440,d)+tone(480,d))*.4*np.clip(np.minimum(t,d-t)*60,0,1)
@sfx
def bong(o):
    d=o.get('d',4.5);n=int(SR*d);y=np.zeros(n)
    for m,g,r in[(.5,.9,2.2),(1,1,1.6),(1.19,.55,1.1),(1.5,.35,.8),(2,.5,.7),(2.74,.25,.4),(3.0,.18,.3),(4.1,.1,.15)]: y+=tone(131*m,d)*env(n,.003,r)*g
    k=int(SR*.09);y[:k]+=hp(noise(.09),.2)[:k]*env(k,.001,.015)*.5
    return y*.45
@sfx
def lick(o):
    d=.7;n=int(SR*d);t=np.linspace(0,1,n);return lp(noise(d),.12)*np.sin(np.pi*t)**2*(1+np.sin(2*np.pi*22*t))*1.6
@sfx
def rain_(o):
    d=o.get('d',4);n=int(SR*d);t=np.arange(n)/SR;return hp(lp(noise(d),.35),.12)*.35*np.clip(np.minimum(t/.4,(d-t)/.4),0,1)
@sfx
def cricket(o):
    d=.7;n=int(SR*d);t=np.arange(n)/SR;return tone(4200,d)*((t*18%1)<.45)*.35
@sfx
def flutter(o):
    d=1.4;n=int(SR*d);t=np.arange(n)/SR;return hp(noise(d),.2)*np.clip(np.sin(2*np.pi*13*t),0,1)**2*np.exp(-t*1.6)*.7
@sfx
def laugh(o):
    y=np.zeros(int(SR*1.2))
    for k in range(5):
        a=int(SR*.2*k);s=tone(np.linspace(330,240,int(SR*.12)),.12,'saw');s=lp(s,.2)*env(len(s),.01,.05);y[a:a+len(s)]+=s
    return y
@sfx
def step(o): d=.1;return (tone(np.linspace(170,80,int(SR*d)),d)+.5*lp(noise(d),.2))*env(int(SR*d),.001,.02)
@sfx
def page(o): return whoosh({'d':.25})*.7+0
@sfx
def scrib(o): d=.5;n=int(SR*d);t=np.linspace(0,1,n);return hp(noise(d),.35)*np.abs(np.sin(2*np.pi*5*t))**2*.35
@sfx
def bike(o): return ding({})[:int(SR*.8)]

@sfx
def impact(o):   # put exactly on fx impact(t,at): low boom + short crack
    d=.7;n=int(SR*d);y=tone(np.geomspace(140,38,n),d)*env(n,.002,.18);k=int(SR*.12);y[:k]+=hp(noise(.12),.25)[:k]*env(k,.001,.025)*.7;return y
@sfx
def swish(o): return whoosh({'d':o.get('d',.24)})            # whip pan: centre it on the cut
@sfx
def bubbles(o):  # bubble/cloud wipe
    d=o.get('d',.7);y=np.zeros(int(SR*d));r=np.random.default_rng(9)
    for k in range(22):
        a=int(SR*r.uniform(0,d-.08));f=r.uniform(350,900);m=int(SR*.07);y[a:a+m]+=tone(np.linspace(f,f*1.9,m),m/SR)*env(m,.004,.02)*.5
    return y
@sfx
def boom_soft(o): d=1.6;n=int(SR*d);return tone(np.linspace(70,42,n),d)*env(n,.02,.6)  # sink into dark / reveal
def _pn(f,d=1.4):n=int(SR*d);return sum(tone(f*h,d)*g for h,g in((1,1),(2.003,.5),(3.01,.25),(4.02,.12)))*env(n,.002,.4)
@sfx
def piano_crash(o):
    d=1.8;n=int(SR*d);r=np.random.default_rng(3);y=np.zeros(n);x=L['impact']({});y[:len(x)]+=x*1.2
    for f in (55,58.3,65,98,139,185,233,311,415,554):y[:int(SR*1.4)]+=_pn(f*r.uniform(.98,1.02))*.14
    for k in range(14):
        a=int(SR*r.uniform(0,.5));s=hp(noise(.08),.2)*env(int(SR*.08),.001,.015);y[a:a+len(s)]+=s*r.uniform(.2,.6)
    return y
@sfx
def jangle(o):
    y=np.zeros(int(SR*1.8));r=np.random.default_rng(4)
    for k in range(14):
        a=int(SR*(k*.055+r.uniform(0,.03)));s=_pn(440*2**(r.integers(-5,20)/12),.7)*.22;y[a:a+len(s)]+=s
    return y
if '--list' in sys.argv: print(' '.join(sorted(L))); sys.exit()
tl=json.load(open('tl.json'));ST=[None]+tl['starts'];D=tl['dur'];N=int(SR*D);sfxb=np.zeros(N);mus=np.zeros((N,2))
def put(b,t,x,db=0):
    i=int(SR*t)
    if i<0 or i>=N:return
    k=min(len(x),N-i);b[i:i+k]+=x[:k]*10**(db/20)
# ---- original music: bell / pluck / pad
mt=lambda m:440*2**((m-69)/12)
def bell(m,d=2.2): n=int(SR*d);f=mt(m);return (tone(f,d)+.35*tone(2*f,d)*env(n,.001,.3)+.12*tone(4.02*f,d)*env(n,.001,.08))*env(n,.003,.6)
def pluck(m,d=.7): n=int(SR*d);f=mt(m);return (tone(f,d)+.45*tone(2*f,d)*env(n,.001,.08)+.2*tone(3*f,d)*env(n,.001,.05))*env(n,.003,.13)
def pad(m,d): n=int(SR*d);f=mt(m);t=np.arange(n)/SR;e=np.clip(np.minimum(t/.7,(d-t)/.7),0,1);return sum(tone(f*x,d) for x in(1,1.004,.997))*e/3+.2*tone(2*f,d)*e
def M(t,x,g,p=0): put(mus[:,0],t,x*g*(1-max(0,p)),0);put(mus[:,1],t,x*g*(1+min(0,p)),0)
Am,F_,C_,G_=[57,60,64],[53,57,60],[48,55,64],[55,59,62];Dm=[50,57,65];Em=[52,59,67]
def mood(a,b,ch,bpm,kind,g):
    bt=60/bpm;t=a;i=0
    while t<b-.05:
        c=ch[(i//8)%len(ch)]
        if i%8==0:
            d=min(8*bt/2+.7,b-t+.6)
            for m in c: M(t,pad(m,d),g*(.35 if kind!='fun' else .16))
            M(t,pluck(c[0]-12 if c[0]>50 else c[0],.9),g*(.9 if kind=='fun' else .3))
        if kind=='fun':
            if i%8 in(0,3,4,6): M(t,pluck(c[[0,0,0,1,2,0,1,0][i%8]]+12),g*.8,.3)
            if i%2: M(t,hp(noise(.04),.5)*env(int(SR*.04),.001,.01),g*.25,-.3)
        elif kind=='sad':
            if i%2==0: M(t,bell(c[(i//2)%3]+12),g*.45,.25 if i%4 else -.25)
        elif kind=='myst':
            if i%4==0: M(t,bell(c[(i//4)%3]+24),g*.35,.4)
        elif kind=='warm': M(t,bell(c[[0,1,2,1,0,2,1,2][i%8]]+12,1.6),g*.4,.3*(-1)**i)
        t+=bt/2;i+=1
CH=dict(Am=Am,F=F_,C=C_,G=G_,Dm=Dm,Em=Em);cfg=json.load(open(sys.argv[1]))
for q in cfg['sfx']: put(sfxb,ST[q[0]]+q[1],L[q[2]](q[4] if len(q)>4 else {}),q[3] if len(q)>3 else -8)
for a,b,ch,bpm,kind,g in cfg['music']: mood(a,b,[CH[x] for x in ch],bpm,kind,g)
fo=int(min(1.5,D/4)*SR);mus/=max(1e-9,np.abs(mus).max());mus[-fo:]*=np.linspace(1,0,fo)[:,None]
sfxb/=max(1e-9,np.abs(sfxb).max());sfxb=np.tanh(sfxb*1.8)/np.tanh(1.8);sfxb[-fo:]*=np.linspace(1,0,fo)
def wr(f,x):
    w=wave.open(f,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes());w.close()
wr('sfx.wav',np.stack([sfxb]*2,1));wr('music.wav',mus);print('ok',D)
