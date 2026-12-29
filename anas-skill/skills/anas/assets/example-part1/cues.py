import sys
SND=src=open('sound.py').read()
head=src[:src.index("C=[(1,.0")].replace("ST=[0]+tl['starts']","ST=[None]+tl['starts']")
exec(head)
O=tl
# deep tower bell: inharmonic partials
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
C=[(1,.1,'snore',-14),(1,1.4,'gasp',-10),(1,1.5,'cheer',-20),(1,2,'whoosh',-14),(2,2.5,'riser',-15,{'d':1.6}),(2,4.0,'whoosh',-8),(3,4.2,'bong',-9)]+[(3,.3+i*.16,'tick',-7) for i in range(24)]
C+=[(4,.3,'bike',-9),(4,.6,'bike',-10),(4,4.15,'pop',-6),(5,2.1,'ding',-8),(6,2.65,'whoosh',-14,{'d':2}),(7,.1,'knock',-6),(7,2.1,'gasp',-9),(8,.05,'pop',-9),(8,2.4,'alarm',-13,{'d':1.0}),(8,3.3,'pop',-6),(9,1.4,'pop',-10),(9,2.3,'ding',-14)]
C+=[(10,.3+i*.5,'tick',-5) for i in range(5)]+[(11,.4,'whoosh',-18,{'d':2.5}),(12,2.2,'thud',-16)]+[(12,.1+i*.42,'step',-13) for i in range(14)]+[(13,.1+i*.4,'step',-12) for i in range(7)]+[(13,3,'thud',-7),(14,.1,'thud',-6),(14,.7,'sting',-14),(15,1.45,'pop',-12),(15,1.75,'tick',-3),(15,2.0,'tick',-7),(15,2.75,'ding',-7),(16,1.85,'pop',-6),(16,3,'clink',-12)]
C+=[(17,1.3,'bong',3,{'d':7}),(18,.1,'flutter',-7)]+[(18,.25+i*.13,'pop',-12) for i in range(6)]+[(19,2.2,'thud',-9),(19,3.6,'snore',-12),(20,.1,'whoosh',-14,{'d':1.2}),(20,1.4,'pop',-9),(21,.1,'ding',-10),(21,4.8,'cheer',-19),(21,4.9,'clink',-10),(22,.65,'boing',-9),(22,1.95,'boing',-10),(22,2.8,'boing',-11),(23,.05,'pop',-8),(24,1.2,'heartbeat',-9,{'d':1.8}),(25,3.3,'pop',-9)]
C+=[(26,1.6,'cricket',-13),(26,2.4,'cricket',-13),(27,.15,'bong',3,{'d':6}),(27,.3,'clink',-12),(28,.7,'thud',-1),(28,1.0,'boing',-9),(28,4,'ding',-10),(29,.1,'gasp',-5),(29,1.5,'lick',-2),(29,2.2,'pop',-10)]
C+=[(30,.1,'bong',-9),(30,.2,'whoosh',-5,{'d':2}),(30,2.4,'whoosh',-6,{'d':2.2}),(30,4.7,'thud',-8),(30,5,'clink',-12),(31,.1,'bong',-9),(31,3.5,'thud',-2),(31,3.9,'cheer',-7),(32,.1,'bong',-9),(32,2,'pop',-6),(33,.1,'bong',-9),(33,2.2,'riser',-14,{'d':.7}),(33,2.9,'thud',-2),(34,.1,'bong',-9),(34,.4,'bike',-10),(34,3.2,'bike',-10)]
C+=[(35,i*1.25,'bong',-5) for i in range(4)]+[(36,.1+i*.32,'step',-12) for i in range(4)]+[(36,1.6,'knock',-10),(38,1.6,'heartbeat',-11,{'d':1.4}),(39,2.9,'bong',-1,{'d':5}),(39,4.15,'pop',-6),(39,5.2,'sting',-11),(40,3.0,'pop',-7),(41,.1,'whoosh',-18,{'d':1.5}),(42,.2,'pop',-12)]
C+=[(43,2.7+i*.4,'tick',-4) for i in range(3)]+[(44,1.45,'thud',-2),(44,1.5,'cheer',-16),(44,3.1,'whoosh',-9),(44,3.6,'pop',-9)]+[(45,4.2+i*.28,'thud',-6) for i in range(4)]+[(45,4.1,'whoosh',-8,{'d':1.2}),(46,2.5,'pop',-14)]+[(46,3.95+i*1.25,'laugh',-6) for i in range(3)]+[(47,.1,'cheer',-13),(47,2.5,'cheer',-4),(47,3.6,'cheer',-7)]
C+=[(s,0,'rain_',-13,{'d':O['starts'][s]-O['starts'][s-1]+.2}) for s in(48,49,50,51,53)]+[(50,.7,'laugh',-9),(51,3.1,'pop',-11),(52,.1,'heartbeat',-3,{'d':2.8}),(53,2.95,'bong',-1,{'d':4})]
C+=[(54,.05+i*.147,'step',-9) for i in range(39)]+[(54,3.5,'whoosh',-7,{'d':1}),(54,.2,'heartbeat',-10,{'d':5})]+[(55,.05+i*.227,'step',-11) for i in range(13)]+[(55,2.95,'pop',-10)]+[(55,4.8+i*.7,'tap',-6) for i in range(3)]+[(56,3,'thud',-2),(56,3,'riser',-14,{'d':1.2})]
C+=[(57,.2+i*.5,'tick',-8) for i in range(9)]+[(57,2.2,'scrib',-6),(57,3.4,'scrib',-6),(58,.4,'scrib',-8),(58,3.4,'thud',-6),(58,5.4,'thud',-13),(60,2.9,'whoosh',-14,{'d':1.6}),(61,2,'whoosh',-9,{'d':1.2}),(61,4.0,'thud',-5),(61,4.1,'clink',-8)]
C+=[(62,.9+i*.12,'tick',-6) for i in range(6)]+[(62,2.4+i*.3,'scrib',-8) for i in range(6)]+[(63,a,'thud',-5) for a in(0,1.2,2.1)]+[(63,4.1+i*.25,'whoosh',-9) for i in range(3)]+[(64,3.7,'boing',-12),(64,5.75,'pop',-3),(64,6.0,'boing',-7),(64,6.2,'cheer',-19)]
C+=[(65,.05+i*.17,'page',-5) for i in range(17)]+[(65,2.9,'thud',-6),(66,.2,'heartbeat',-6,{'d':3.2}),(67,.1,'heartbeat',-5,{'d':1.6}),(67,1.4,'scrib',-3),(67,1.9,'scrib',-3),(67,2.4,'scrib',-3),(67,.6,'riser',-12,{'d':3.4}),(68,.12,'bong',5,{'d':5.2})]+[(68,2.8+i*.5,'tick',-6) for i in range(5)]
c=tl.get('ct') or json.load(open('outro.json'))
C+=[(69,.1,'whoosh',-10)]+[(69,c[k],'pop',-5) for k in('like','sub','bell','com')]+[(69,c[k]+.6,'click',4) for k in('like','sub')]+[(69,c['like']+.65,'ding',-10),(69,c['sub']+.65,'ding',-8),(69,c['bell']+.4,'bong',-7,{'d':3}),(69,c['bell']+.42,'ding',-9),(69,c['end'],'bong',-2,{'d':3.3})]
for q in C: put(sfxb,ST[q[0]]+q[1],L[q[2]](q[4] if len(q)>4 else {}),q[3])
print({s:round(ST[s],1) for s in(17,27,43,68,69)})
mid=SND[SND.index("# ---- original music"):SND.index("\nmood(")]
exec(mid)
S_=lambda a,b,*r:mood(ST[a],ST[b],*r)
S_(1,3,[Am,F_],84,'myst',.5);S_(3,4,[Am],84,'myst',.4);S_(4,9,[C_,G_,F_,G_],116,'fun',.48);S_(9,11,[C_,F_,G_,C_],80,'warm',.48);S_(11,13,[Am,Em,F_,Am],66,'sad',.45);S_(13,15,[Dm,Am],88,'myst',.5);S_(15,17,[C_,G_],112,'fun',.42)
S_(18,19,[Am],70,'myst',.35);S_(19,20,[F_,G_],72,'warm',.35);S_(20,24,[C_,Am,F_,G_],116,'fun',.5);S_(24,25,[Am],70,'myst',.4);S_(25,26,[F_,G_],112,'fun',.36)
S_(28,35,[C_,Am,F_,G_],126,'fun',.52);S_(35,36,[Am,F_],96,'myst',.5);S_(36,38,[C_,F_],78,'warm',.42);S_(38,39,[Am],60,'sad',.4);S_(39,40,[Dm,G_],108,'fun',.34);S_(40,43,[C_,F_,Am,G_],70,'warm',.42)
S_(44,46,[C_,Am,F_,G_],122,'fun',.5);S_(46,47,[Am,Em],66,'sad',.42);S_(47,48,[F_,G_],126,'fun',.5);S_(48,52,[Am,F_,Dm,Em],62,'sad',.5);S_(52,54,[Am],64,'myst',.5);S_(54,57,[Am,F_,Dm,Em],138,'myst',.6)
S_(57,61,[Am,F_,Dm,Em],72,'myst',.48);S_(61,64,[Am,F_,Dm,Em],62,'sad',.52);S_(64,65,[C_,G_],108,'fun',.36);S_(65,67,[Am,Dm],120,'myst',.55)
mood(ST[68]+2.7,ST[69]-.3,[F_,C_],66,'warm',.42);mood(ST[69],D-1,[C_,G_,Am,F_],112,'fun',.5)
mus/=np.abs(mus).max()
fo=int(1.5*SR);mus[-fo:]*=np.linspace(1,0,fo)[:,None]
from scipy.ndimage import maximum_filter1d
sfxb/=np.abs(sfxb).max();sfxb=np.tanh(sfxb*1.8)/np.tanh(1.8);sfxb[-fo:]*=np.linspace(1,0,fo)
exec(SND[SND.index("def wr(f,x):"):])
