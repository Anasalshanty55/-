# KHTTAF "كل ما يعطس يختفي واحد": ChatGPT drawings, code moves them. Reuses the rig of khttaf-roblox-30s.
# usage: video.py check | stills out.jpg T.. | render DIR
import os,sys,json,math,re,subprocess,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__));R0=D+'/..';T_=R0+'/khttaf-test-roblox'
sys.path.insert(0,R0+'/khttaf-roblox-30s')
import video as V
from video import P,who,G_of,skeleton,M,blit,prem,clamp,span,io,lerp,kf,step,bump,walk
W,H,FPS,DUR=1080,1920,30,34.2
TAU=2*math.pi
load=lambda n:prem(cv2.imread(f'{D}/parts/{n}.png',-1))
# ---------- cast ----------
FR,GU,KH,KF=V.FR,V.GU,V.KH,V.KF
_torso=cv2.resize(load('inv_torso'),None,fx=1.13,fy=1.13)
INV=V.Rig(.5,[load('inv_head_'+n) for n in ('neutral','worried','happy')],_torso,*[load('inv_'+n) for n in ('arm_near','arm_far','leg_near','leg_far')])
INV.th=_torso.shape[0]*.55/.93
def height(R):
    f=np.zeros((1920,1080,3),np.uint8);who(f,np.eye(3),R,P(x=540,g=1700,shadow=False))
    return 1700-np.nonzero(f.sum(2).max(1)>30)[0][0]
_h=540/height(KH);KH.K*=_h;KF.K*=_h
for R,r in ((FR,.93),(INV,.92),(GU,.90)):R.K*=r*540/height(R)
def eyes_shut(img,eyes,rx,ry):
    o=img.copy()
    for x,y in eyes:
        skin=tuple(float(c) for c in o[y+ry+7,x][:3])+(255.,)
        cv2.ellipse(o,(x,y),(rx+3,ry+3),0,0,360,skin,-1,cv2.LINE_AA)
        cv2.ellipse(o,(x,y+2),(rx+1,6),0,10,170,(25,30,45,255),5,cv2.LINE_AA)
    return o
def specks(img,x0,x1,y0,y1,n,seed):               # pepper: dark dots kept on the drawing
    o=img.copy();r=np.random.default_rng(seed)
    for _ in range(n):
        x,y=int(r.uniform(x0,x1)),int(r.uniform(y0,y1))
        if o[y,x,3]>200:cv2.circle(o,(x,y),int(r.integers(3,6)),(22,24,30,255),-1,cv2.LINE_AA)
    return o
# friend heads: 3 worry, 0 shock; 4 worry blink, 5 shock blink
FR.head=list(FR.head)+[eyes_shut(FR.head[3],[(215,182),(266,182)],10,19),eyes_shut(FR.head[0],[(209,182),(264,185)],10,19)]
# guard heads: 0 frown 1 shout 2 shut 3 shock; 4 frown blink; +5 peppered
_gb=list(GU.head)+[eyes_shut(GU.head[0],[(179,195),(228,195)],12,16)]
GU.head=_gb+[specks(h,130,262,214,262,34,7) for h in _gb]
PEP=5
INV.head=list(INV.head)+[eyes_shut(INV.head[0],[(201,132),(255,135)],10,15)]
KH_CLEAN=KH.head[0];_h,_w=KH_CLEAN.shape[:2]
KH_PEP=specks(KH_CLEAN,_w*.40,_w*.90,_h*.48,_h*.82,30,11)
def blinking(t,seed):return (t+seed*.77)%(2.3+.23*(seed%4))<.1
def alive(q,t,seed=0,amp=1.0):                    # breathing, sway, small arm drift
    w=t*TAU
    q['sq']*=1+.009*amp*math.sin(w*.8+seed);q['head']+=2.4*amp*math.sin(w*.47+seed*2)
    q['an']+=3.5*amp*math.sin(w*.55+seed);q['af']+=-3.5*amp*math.sin(w*.55+seed+.6);q['lean']+=1.3*amp*math.sin(w*.39+seed)
    return q
def draw_kh(f,C,q,t,pep=False,front=False):
    R=KF if front else KH
    if blinking(t,1) and q['face'] in (V.NEU,V.WORRY,V.SURP):q['face']=V.BLINK
    R.head=[KH_PEP if pep else KH_CLEAN];who(f,C,R,q)
def draw_fr(f,C,q,t):
    if blinking(t,2):q['face']={3:4,0:5}.get(q['face'],q['face'])
    who(f,C,FR,q)
def draw_gu(f,C,q,t,pep=False):
    if blinking(t,3) and q['face']==0:q['face']=4
    if pep:q['face']+=PEP
    who(f,C,GU,q)
def draw_inv(f,C,q,t):
    if blinking(t,5) and q['face']==0:q['face']=3
    who(f,C,INV,q)
def hand(R,q,far=False):                          # world position of a hand
    sh=skeleton(R,q)[2 if far else 1];img=R.armF if far else R.armN
    a=q['af'] if far else q['an']
    return (G_of(R,q)@M(sh[0],sh[1],img.shape[1]/2,min(img.shape[:2])*.4,a)@(img.shape[1]/2,img.shape[0]-22,1))[:2]
def mouth(q,R=None):
    R=R or KH;hip=skeleton(R,q)[0];neck=V.tr(hip,q['lean'],0,-R.th*.9)
    return (G_of(R,q)@(neck[0]+q['hx']+55,neck[1]+q['hy']-R.head[0].shape[0]*.30,1))[:2]
# ---------- crowd: single drawings, bent and bobbed every frame ----------
CR={n:load('crowd_'+n) for n in ('oldman','woman','baker','boy','girl','glasses')}
CRH={'oldman':470,'woman':455,'baker':515,'boy':405,'girl':410,'glasses':500}
def person(f,C,name,x,g,t,seed,h=None,bend=0,lift=0,sx=1,sy=1,shadow=True,flip=False):
    img=CR[name];ih,iw=img.shape[:2];k=(h or CRH[name])/ih
    pad=40;im=cv2.copyMakeBorder(img,0,0,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0))
    yy,xx=np.mgrid[0:ih,0:iw+2*pad].astype(np.float32)
    up=((ih-yy)/ih)**1.7                          # upper body sways, feet stay put
    amp=(13*math.sin(t*2.6+seed*1.9)+7*math.sin(t*5.1+seed)+bend)/max(k,.1)*.8
    nod=(5*math.sin(t*4.3+seed*2.3))/max(k,.1)*np.clip((ih*.5-yy)/(ih*.15),0,1)
    im=cv2.remap(im,xx-(amp*up).astype(np.float32),(yy-nod).astype(np.float32),cv2.INTER_LINEAR)
    if flip:im=im[:,::-1]
    sy*=1+.014*math.sin(t*5+seed)
    if shadow:V.v.shadow(f,C,x,g-6,h and h*.2 or 90,18,.3)
    blit(f,C@M(x,g-lift,im.shape[1]/2,ih,0,k*sx,k*sy),im)
# ---------- code-drawn props ----------
def sprite(w,h,draw):
    s=4;im=Image.new('RGBA',(w*s,h*s),(0,0,0,0));draw(ImageDraw.Draw(im),s)
    return prem(np.array(im.resize((w,h),Image.LANCZOS))[...,[2,1,0,3]].copy())
def _pot(d,s):
    R=lambda x0,y0,x1,y1,c,r=8:d.rounded_rectangle([x0*s,y0*s,x1*s,y1*s],r*s,fill=c,outline=(35,25,25,255),width=3*s)
    R(6,34,74,124,(205,48,40,255),12);R(16,54,64,106,(250,236,208,255),8)
    d.polygon([(x*s,y*s) for x,y in ((28,66),(42,64),(54,74),(56,90),(50,100),(46,86),(36,78),(26,74))],fill=(220,38,30,255),outline=(90,14,10,255))
    d.rectangle([30*s,58*s,40*s,67*s],fill=(60,140,50,255))
    R(10,8,70,40,(176,182,190,255),7);R(16,12,64,20,(232,236,240,255),3)
    for x in (24,38,52):d.rectangle([x*s,26*s,(x+7)*s,32*s],fill=(45,45,52,255))
    d.rectangle([14*s,46*s,22*s,108*s],fill=(255,255,255,110))
POT=sprite(80,128,_pot)
def _tissue(d,s):
    d.polygon([(8*s,14*s),(74*s,6*s),(94*s,60*s),(60*s,52*s),(48*s,82*s),(14*s,66*s)],fill=(244,247,252,255),outline=(110,125,150,255),width=3*s)
    d.polygon([(8*s,14*s),(48*s,34*s),(14*s,66*s)],fill=(214,224,240,255));d.line([(48*s,34*s),(94*s,60*s)],fill=(180,194,218,255),width=4*s)
    d.line([(48*s,34*s),(48*s,82*s)],fill=(190,204,226,255),width=4*s)
TISSUE=sprite(100,90,_tissue)
def _fork(d,s):
    c=(214,220,228,255);o=(80,88,100,255)
    d.rounded_rectangle([9*s,30*s,17*s,92*s],3*s,fill=c,outline=o,width=2*s)
    d.rounded_rectangle([3*s,24*s,23*s,40*s],4*s,fill=c,outline=o,width=2*s)
    for x in (3,11,18):d.rounded_rectangle([x*s,3*s,(x+5)*s,30*s],2*s,fill=c,outline=o,width=1*s)
FORK=sprite(26,94,_fork)
BOTTLE=load('inv_bottle')
def prop(f,C,img,x,y,h,deg=0,ax=.5,ay=.5):
    k=h/img.shape[0];blit(f,C@M(x,y,img.shape[1]*ax,img.shape[0]*ay,deg,k,k),img)
# ---------- blocky air, smoke ----------
RN=np.random.default_rng(3).random((400,6))
def cube(o,x,y,s,an,col):
    pts=np.float32([[x+s*math.cos(an+j*math.pi/2+.79),y+s*math.sin(an+j*math.pi/2+.79)] for j in range(4)]).astype(np.int32)
    cv2.fillConvexPoly(o,pts,col,cv2.LINE_AA)
    cv2.polylines(o,[pts],True,tuple(int(c*.72) for c in col),max(1,int(s*.12)),cv2.LINE_AA)
    cv2.fillConvexPoly(o,((pts-(x,y))*.45+(x-s*.14,y-s*.18)).astype(np.int32),tuple(min(255,int(c*1.12)) for c in col),cv2.LINE_AA)
def pt(C,x,y):p=C@(x,y,1);return p[0],p[1]
def smoke(f,C,x,y,age,size,seed=0,col=(236,226,214),n=34,life=.75):
    if not 0<=age<life:return
    o=f.copy();u=age/life;e=1-(1-u)**3
    for i in range(n):
        p=RN[(i+seed*41)%400];a=p[0]*TAU;r=size*(.15+.95*p[1])*(.25+.75*e)
        px,py=pt(C,x+r*math.cos(a),y+r*.8*math.sin(a)-70*u*p[2])
        s=size*(.13+.2*p[3])*(1-.65*u)*min(1,.4+age*14)
        cube(o,px,py,s,p[4]*TAU+age*3*(p[5]-.5),col if p[5]>.4 else tuple(int(c*.86) for c in col))
    a=1 if u<.45 else (1-u)/.55
    cv2.addWeighted(o,a,f,1-a,0,f)
BLAST=.22
def blast_front(t,s,dist):return clamp((t-s)/BLAST)*dist          # how far the air has travelled
def vanish_at(s):return s+BLAST+.04
SNEEZES=[]                                        # (snap, distance to target): asserted in check()
def sneeze_spec(s,src,dst):
    d=math.dist(src,dst);SNEEZES.append((s,d));return s,src,dst
def blast(f,C,t,sp,amp):
    s,src,dst=sp;u=t-s
    if not 0<=u<BLAST+.28:return
    d=math.dist(src,dst);ux,uy=(dst[0]-src[0])/d,(dst[1]-src[1])/d
    o=f.copy()
    for i in range(int(46*amp)):
        p=RN[(i*7)%400];front=blast_front(t,s,d*1.08)
        r=front*(1-.75*p[0]) if u<BLAST else d*(.3+.8*p[0])+(u-BLAST)*500
        side=(p[1]-.5)*r*.55*(.7+.3*amp)
        px,py=pt(C,src[0]+ux*r-uy*side,src[1]+uy*r+ux*side)
        cube(o,px,py,(9+22*p[2])*amp*(.4+.6*min(1,r/300)),p[3]*TAU+u*14,[(255,246,232),(250,222,180),(255,255,255)][i%3])
    for i in range(7):
        side=(i-3)*.085;r1=blast_front(t,s,d);r0=max(0,r1-170)
        cv2.line(o,*[tuple(int(c) for c in pt(C,src[0]+(ux-uy*side)*r,src[1]+(uy+ux*side)*r)) for r in (r0,r1)],(255,255,255),int(7*amp),cv2.LINE_AA)
    a=.92 if u<BLAST else .92*(1-(u-BLAST)/.28)
    cv2.addWeighted(o,a,f,1-a,0,f)
def sneeze(q,t,s,a=1.0,start=.6):
    """anticipation (head back, eyes shut), fast snap forward, settle. Only touches q around the sneeze."""
    u=t-s
    if u<-start or u>.9:return q
    q['lean']+=kf(u,[(-start,0),(-.1,-11*a),(0,-13*a),(.09,20*a,'out'),(.3,16*a),(.55,-4*a),(.8,0)])
    q['head']+=kf(u,[(-start,0),(-.1,-19*a),(0,-22*a),(.09,21*a,'out'),(.3,16*a),(.55,-6*a),(.8,0)])
    q['hy']+=kf(u,[(-start,0),(-.05,-12*a),(.09,20*a,'out'),(.35,12*a),(.75,0)])
    q['sq']*=1+kf(u,[(-start,0),(-.05,.035*a),(.09,-.06*a,'out'),(.3,-.035*a),(.55,.02),(.8,0)])
    q['an']+=kf(u,[(-start,0),(-.05,22*a),(.09,-14,'out'),(.35,-10),(.8,0)])
    q['af']+=kf(u,[(-start,0),(-.05,-14*a),(.09,16,'out'),(.35,10),(.8,0)])
    if -.06>u>-start:q['x']+=2.5*a*math.sin(t*70)*span(u,-start,-.06)
    if -.32<u<.42:q['face']=V.EFF
    elif -start<u<=-.32:q['face']=V.SURP if u<-.45 else V.WORRY
    return q
def gone(C,x,g,t,v):                              # camera for a target that pops away; None once gone
    u=t-v
    if u<0:return C
    if u>.08:return None                          # a quick puff-up, never squeezed narrow
    sx=1+.16*u/.08;sy=1-.1*u/.08
    return C@np.array([[sx,0,x*(1-sx)],[0,sy,g*(1-sy)],[0,0,1.]])
# ---------- plates ----------
def cover(p,s=1.0,dy=0):
    i,T=V.cover(p);return i,np.array([[s,0,540*(1-s)],[0,s,960*(1-s)+dy],[0,0,1.]])@T
SQ=cover(T_+'/plates/sq.png')
SQF=(SQ[0][:,::-1].copy(),SQ[1])
WORK=cover(D+'/plates/workshop.png',1.14,-180)
MARK=cover(D+'/plates/market.png')
ROOM=cover(R0+'/khttaf-roblox-30s/plates/room.png')
def _guard():                                     # no bullet shapes, no swords: family channel
    i=cv2.imread(D+'/plates/guardroom.png');m=np.zeros(i.shape[:2],np.uint8)
    cv2.fillPoly(m,[np.int32([[850,392],[900,385],[935,415],[985,340],[1012,345],[995,400],[960,450],[1016,475],[1012,522],[965,515],[930,475],[890,528],[852,524],[850,470],[900,450]])],255)
    m[748:826,934:1022]=255
    o=i.copy();i=cv2.inpaint(i,m,9,cv2.INPAINT_TELEA)
    def patch(src,x,y):                           # soft-edged copy of something already in the room
        h,w=src.shape[:2];a=np.zeros((h,w),np.float32);a[5:-5,5:-5]=1;a=cv2.GaussianBlur(a,(0,0),3)[...,None]
        d=i[y:y+h,x:x+w];d[:]=(d*(1-a)+src*a).astype(np.uint8)
    patch(o[392:548,12:150][:,::-1],866,372)      # a medal board where the swords were
    patch(o[720:822,236:308],940,728)             # the little plant where the shells were
    k=max(W/i.shape[1],H/i.shape[0]);return i,np.array([[k,0,(W-i.shape[1]*k)/2],[0,k,(H-i.shape[0]*k)/2],[0,0,1.]])
GUARDR=_guard()
def bg(pl,C,blur=0):return V.bg(pl,C,blur)
def _night():
    sky=bg(V.SKY if isinstance(V.SKY,tuple) else V.v.BG['sky'],np.eye(3)).astype(np.float32)*(.42,.24,.2)+(38,16,12)
    floor=bg(SQ,np.eye(3)).astype(np.float32)*(.5,.34,.3)+(26,12,8)
    a=np.clip((np.arange(H)-1040)/90,0,1)[:,None,None]
    n=sky*(1-a)+floor*a
    n=np.clip(n,0,255).astype(np.uint8)
    for i in range(90):
        p=RN[i+100];cv2.circle(n,(int(p[0]*W),int(p[1]*960)),int(1+3*p[2]),(255,240,225),-1,cv2.LINE_AA)
    cv2.circle(n,(820,420),70,(205,240,252),-1,cv2.LINE_AA);cv2.circle(n,(850,400),62,(70,40,34),-1,cv2.LINE_AA)
    return n,np.eye(3)
NIGHT=_night()
# building: the flying house of the old test, without its rocks and flames
BUILD=prem(V.HOUSE[:1128].copy())
def building(f,C,x,base,s,sx=1,sy=1):
    blit(f,C@M(x,base,512,1118,0,s*sx,s*sy),BUILD)
def neighbour(f,C,name,x,y,k,t,seed):             # open window, a whole head looking out, own colours
    V.v.draw(f,V.WIN,C,x,y,k)
    img=CR[name];ih,iw=img.shape[:2];top=img[:int(ih*.56)]
    sc=min(144*k/top.shape[0],134*k/iw)
    layer=f.copy();blit(layer,C@M(x+3*k*math.sin(t*2.1+seed),y-40*k+3*k*math.sin(t*3.3+seed*2),iw/2,top.shape[0],2*math.sin(t*1.7+seed),sc,sc),top)
    m=np.zeros(f.shape[:2],np.uint8);q=np.int32([pt(C,*p) for p in ((x-66*k,y-192*k),(x+68*k,y-192*k),(x+68*k,y-40*k),(x-66*k,y-40*k))])
    cv2.fillConvexPoly(m,q,255);f[m>0]=layer[m>0]
    V.v.draw(f,V.SILL,C,x,y,k)
# ---------- timeline ----------
VOICE=D+'/audio/voice.wav'
INS=[(2.42,.2),(4.55,.25),(6.46,.25),(8.8,.2),(12.1,.6),(13.6,1.0),(25.3,.8)]    # pauses added at silences
def TM(t):return t+sum(d for c,d in INS if t>=c)
CUTS=[0,2.55,4.9,7.05,9.7,13.2,14.95,17.75,20.4,21.3,23.9,25.1,29.42]
def cam(z,cx=540,cy=960,shake=0,t=0,at=None):
    a=shake*math.exp(-(t-at)*7) if at is not None and t>=at else 0
    return V.v.cam(z,cx,cy,(a*math.sin(t*95),a*math.cos(t*83)))
KX=290;G=1300
def kh(**kw):return P(**{**dict(x=KX,g=G,face=V.NEU,lx=46),**kw})
# ---- shot A: first sneeze, the passer-by vanishes
S1=.72
A_q=kh();A_src=mouth(sneeze(kh(),S1+.1,S1,1.0));SP1=sneeze_spec(S1,A_src,(800,1010))
def sA(t):
    C=cam(1.0+.035*io(span(t,0,2.55)),540,1060,18,t,S1);f=bg(SQ,C)
    person(f,C,'girl',640,1090,t,4,h=250)
    Cv=gone(C,800,G,t,vanish_at(S1))
    if Cv is not None:
        person(f,Cv,'oldman',800,G,t,1,bend=12*math.sin(t*3.4)-26*span(t,.72,.95),flip=True)   # weight shift, feet planted
    q=sneeze(alive(kh(),t),t,S1,1.0,1.2)
    inh=1-span(t,.6,.72);q['head']-=13*inh;q['lean']-=8*inh;q['hy']-=8*inh;q['sq']*=1+.025*inh   # already inhaling on frame 0
    if t>1.5:
        q['face']=step(t,[(1.5,V.SURP),(2.05,V.WORRY)]);q['lx']=kf(t,[(1.5,50),(1.75,-30),(2.1,-30),(2.35,56)])
        q['head']+=kf(t,[(1.5,0),(1.8,-9),(2.2,11)]);q['an']+=kf(t,[(1.5,0),(1.9,46,'back')]);q['af']+=kf(t,[(1.5,0),(1.9,-30,'back')])
    draw_kh(f,C,q,t)
    blast(f,C,t,SP1,1.0);smoke(f,C,800,1050,t-vanish_at(S1),190,1)
    return f
# ---- shot B: inventor and medicine
S2=TM(2.62)+.08
SP2=sneeze_spec(S2,mouth(sneeze(kh(),S2+.1,S2,1.15)),(790,1010))
def inv_q(t):
    return P(x=790,g=G,f=-1,face=0 if t<S2-.4 else 1,an=kf(t,[(2.55,25),(2.85,66,'back'),(3.1,62)]),af=10,lean=kf(t,[(2.55,0),(2.85,7),(S2,-6)]))
def sB(t):
    v2=vanish_at(S2);C=cam(1.03+.02*span(t,2.55,4.9),540,1060,22,t,S2);f=bg(WORK,C)
    q0=alive(inv_q(min(t,v2)),t,2);h0=hand(INV,q0)
    Cv=gone(C,790,G,t,v2)
    if Cv is not None:draw_inv(f,Cv,q0,t)
    k=sneeze(alive(kh(),t),t,S2,1.15,.38)
    if t>S2+.9:
        k['face']=step(t,[(S2+.9,V.SURP),(4.3,V.WORRY)]);k['lx']=66;k['ly']=kf(t,[(3.95,-6),(4.35,30,'in')]);k['head']+=kf(t,[(3.9,0),(4.35,12,'in')])
    draw_kh(f,C,k,t)
    # the bottle hangs in the air, wobbles, then drops and bounces
    td=4.05
    if t<td:bx,by,ang=h0[0],h0[1]+6*math.sin(t*5)*span(t,v2,v2+.2),9*math.sin(t*7)*span(t,v2,v2+.2)
    else:
        u=t-td;fall=2600*u*u;ground=G-55-h0[1];tb=math.sqrt(ground/2600)
        by=h0[1]+(fall if u<tb else ground-60*max(0,math.sin((u-tb)*11))*math.exp(-(u-tb)*4))
        bx=h0[0];ang=90*span(u,tb*.5,tb*1.3)
    prop(f,C,BOTTLE,bx,by,112,ang)
    blast(f,C,t,SP2,1.15);smoke(f,C,790,1040,t-v2,215,2)
    return f
# ---- shot C: friend and tissue
S3=TM(4.73)+.1
SP3=sneeze_spec(S3,mouth(sneeze(kh(),S3+.1,S3,1.3)),(790,1010))
def sC(t):
    v3=vanish_at(S3);C=cam(1.02+.025*span(t,4.9,7.05),540,1060,28,t,S3);f=bg(MARK,C)
    q0=P(x=790,g=G,f=-1,face=3 if t<S3-.3 else 0,an=kf(t,[(4.9,18),(5.15,72,'back')]),af=8,lean=kf(t,[(4.9,0),(5.15,8),(S3,-8)]))
    alive(q0,min(t,v3),1);h0=hand(FR,q0)
    Cv=gone(C,790,G,t,v3)
    if Cv is not None:draw_fr(f,Cv,q0,t)
    k=sneeze(alive(kh(),t),t,S3,1.3,.35)
    if t>S3+.9:
        k['face']=V.WORRY;k['lx']=62;k['ly']=kf(t,[(6.2,0),(6.9,30)]);k['head']+=kf(t,[(6.1,0),(6.9,13)])
    draw_kh(f,C,k,t)
    u=span(t,v3+.55,v3+1.6)
    prop(f,C,TISSUE,h0[0]+70*math.sin(u*9)*u**.5,lerp(h0[1],G-30,u*u*(2-u)),88,32*math.sin(u*11)+4*math.sin(t*8))
    blast(f,C,t,SP3,1.3);smoke(f,C,790,1040,t-v3,240,3)
    return f
# ---- shot D: the whole building, a hole is left
S4=TM(6.62)+.12
SP4=sneeze_spec(S4,mouth(sneeze(kh(x=230),S4+.1,S4,1.5)),(740,800))
def crater(f,C,x,y,u):
    o=f.copy()
    for ry,col in ((1.0,(60,92,132)),(.82,(38,56,86)),(.58,(22,26,40))):
        pts=[(x+360*ry*math.cos(a)*(1+.09*RN[i+200][0]),y+110*ry*math.sin(a)*(1+.16*RN[i+200][1])) for i,a in enumerate(np.linspace(0,TAU,22,endpoint=False))]
        cv2.fillPoly(o,[np.int32([pt(C,*p) for p in pts])],col,cv2.LINE_AA)
    for i in range(40):
        p=RN[i+230];a=p[0]*TAU;px,py=pt(C,x+(330+70*p[1])*math.cos(a),y+(105+25*p[1])*math.sin(a))
        cube(o,px,py,10+24*p[2],p[3]*3,[(80,120,170),(110,150,195),(70,140,90)][i%3])
    cv2.addWeighted(o,u,f,1-u,0,f)
def sD(t):
    v4=vanish_at(S4);C=cam(1.02+.02*span(t,7.05,9.7),540,1040,42,t,v4);f=bg(SQ,C,1.2)
    if t>=v4:crater(f,C,720,1135,span(t,v4,v4+.12))
    Cv=gone(C,720,1150,t,v4)
    if Cv is not None:
        neigh=Cv;building(f,neigh,720,1150,.86)
    k=sneeze(alive(kh(x=230,g=1330),t),t,S4,1.5,.34)
    if t>S4+.9:
        k['face']=step(t,[(S4+.9,V.SHOCK),(9.0,V.WORRY)]);k['lx']=68;k['head']+=kf(t,[(8.6,0),(9.0,16),(9.4,-7)]);k['ly']=kf(t,[(8.6,0),(9.0,24),(9.4,0)])
        k['an']+=kf(t,[(8.9,0),(9.35,52,'back')]);k['af']+=kf(t,[(8.9,0),(9.35,-34,'back')])
    draw_kh(f,C,k,t)
    blast(f,C,t,SP4,1.5)
    for i,(x,y,s) in enumerate(((560,1000,260),(840,900,300),(700,650,280),(720,1120,330))):smoke(f,C,x,y,t-v4-i*.035,s,4+i,n=40,life=.95)
    return f
# ---- shot E: guard, trip, pepper
GSH=TM(9.72);TRIP=11.55;HIT=12.5
GX0,GX1=1210,760
def guard_e(t):
    d=(GX0-GX1)*span(t,9.7,10.95);q=P(x=GX0-d,g=G,f=-1,face=0,an=20,af=-8)
    if t<10.95:walk(GU,q,d,.13)
    q['face']=1 if GSH-.05<t<TRIP else (3 if TRIP<=t<12.9 else 0)
    q['an']=q['an']*(1-io(span(t,10.8,11.1)))+kf(t,[(10.8,0),(11.05,74,'back'),(TRIP,70),(TRIP+.18,108,'out'),(12.4,50),(12.9,14)])
    q['af']+=kf(t,[(GSH-.15,0),(GSH+.1,64,'back'),(TRIP,60),(TRIP+.2,95,'out'),(12.4,20),(12.9,0)])*(1 if t>GSH-.15 else 0)
    q['lean']+=kf(t,[(11.0,0),(11.2,9),(TRIP,8),(TRIP+.25,24,'out'),(12.25,18),(12.8,0,'back')])
    q['tilt']=-kf(t,[(TRIP,0),(TRIP+.25,17,'out'),(12.1,14),(12.75,0,'back')])
    q['lift']+=34*bump(t,TRIP,TRIP+.3)
    q['head']+=(5*math.sin(t*22) if GSH<t<TRIP else 0)
    return q
def pot_pos(t):
    rel=TRIP+.12
    h=hand(GU,guard_e(min(t,rel)))
    if t<rel:return h[0],h[1]-30,0.0
    u=span(t,rel,HIT);end=(430,790)
    return lerp(h[0],end[0],u),lerp(h[1]-30,end[1],u)-330*math.sin(math.pi*u),u*690
def pepper(f,C,x,y,age,r,seed,life=1.0):
    if not 0<=age<life:return
    o=f.copy();u=age/life
    for i in range(70):
        p=RN[(i+seed)%400];a=p[0]*TAU;d=r*p[1]**.5*(.3+.9*(1-(1-u)**3))
        px,py=pt(C,x+d*math.cos(a),y+d*.75*math.sin(a)+60*u*u*p[2])
        cube(o,px,py,3+9*p[3]*(1-.5*u),p[4]*6+age*5,(30,40,190) if i%3 else (30,34,60))
    al=1-u*u;cv2.addWeighted(o,al,f,1-al,0,f)
def sE(t):
    C=cam(1.0+.04*io(span(t,9.7,13.2)),540,1060,26,t,TRIP+.22);f=bg(SQF,C)
    k=alive(kh(x=290,lx=58),t)
    if t>GSH:k['face']=V.SURP;k['lean']-=kf(t,[(GSH,0),(GSH+.2,8,'back')]);k['an']+=kf(t,[(GSH,0),(GSH+.2,34,'back')]);k['af']-=kf(t,[(GSH,0),(GSH+.2,22,'back')])
    if t>TRIP:k['face']=V.SHOCK;k['ly']=-14*bump(t,TRIP,HIT)
    if t>HIT:
        k['face']=V.EFF if t<12.85 else V.WORRY;k['head']+=kf(t,[(HIT,0),(HIT+.08,-20,'out'),(12.8,-6),(13.2,-10)])+6*math.sin(t*34)*span(t,12.75,13.2)
        k['lean']-=kf(t,[(HIT,0),(HIT+.1,10,'out'),(13.0,4)])
    g=alive(guard_e(t),t,3,.6)
    draw_kh(f,C,k,t,pep=t>HIT+.05)
    draw_gu(f,C,g,t,pep=t>TRIP+.2)
    if t<HIT+.05:
        x,y,a=pot_pos(t);prop(f,C,POT,x,y,146,a)
    else:
        u=t-HIT;prop(f,C,POT,430+420*u,790+min(480,1500*u*u-200*u),146,690+u*500)
    gm=(guard_e(TRIP+.15)['x']-80,880)
    pepper(f,C,gm[0],gm[1],t-TRIP-.12,130,90,.8)
    pepper(f,C,400,830,t-HIT,240,10,1.1)
    return f
# ---- shot F: the big one, the city vanishes in a wave
S6=TM(12.28)+.14
SRC6=mouth(sneeze(kh(x=380),S6+.1,S6,2.0))
SNEEZES.append((S6,math.dist(SRC6,(830,1000))))
def wave_r(t):return 2100*span(t,vanish_at(S6)-.12,vanish_at(S6)+.75)**1.15
BYST=[('woman',640,1085,330),('baker',960,1110,370),('boy',120,1095,290),('girl',520,1065,270),('glasses',800,1075,350)]
def sF(t):
    z=1.04-.04*io(span(t,13.2,S6));C=cam(z,540,1040,60,t,S6);f=bg(SQ,C)
    r=wave_r(t);cx,cy=pt(C,*SRC6)
    def reached(x,y):return r>math.dist((x,y),SRC6)
    for i,(n,x,y,h) in enumerate(BYST):
        Cv=gone(C,x,y,t,vanish_at(S6)-.12+(math.dist((x,y-h*.6),SRC6)/2100)**(1/1.15)*.87)
        if Cv is not None:person(f,Cv,n,x,y,t,i+2,h=h,bend=26*span(t,13.3,13.9),lift=12*bump(t,13.25,13.55))
    gq=alive(P(x=830,g=G+10,f=-1,face=3,an=40,af=30,lean=-6-5*span(t,13.4,13.9)),t,3)
    Cv=gone(C,830,G+10,t,vanish_at(S6)+.06)
    if Cv is not None:draw_gu(f,Cv,gq,t,pep=True)
    if r>0:
        night=bg(NIGHT,C);m=np.zeros((H//4,W//4),np.uint8);cv2.circle(m,(int(cx/4),int(cy/4)),int(r/4),255,-1)
        m=cv2.resize(m,(W,H),interpolation=cv2.INTER_NEAREST);f[m>0]=night[m>0]
    k=alive(kh(x=380),t,0,.5)
    sneeze(k,t,S6,2.0,.75)
    gr=1+.09*io(span(t,13.25,S6-.08))*(1-span(t,S6,S6+.08));k['s']=gr
    if t>S6+.6:k['face']=V.SURP;k['lx']=kf(t,[(14.55,50),(14.9,-40)])
    # sucked-in air before the sneeze
    if 13.25<t<S6-.05:
        o=f.copy()
        for i in range(40):
            p=RN[i+300];u=(t*2.2+p[0])%1;a=p[1]*1.9-.95;d=(1-u)*(260+220*p[2])
            px,py=pt(C,SRC6[0]+d*math.cos(a),SRC6[1]+d*math.sin(a));cube(o,px,py,6+13*u*p[3],t*6+i,(255,245,232))
        cv2.addWeighted(o,.85,f,.15,0,f)
    if r>0 and r<2050:
        o=f.copy()
        for i in range(150):
            p=RN[(i*3)%400];a=i/150*TAU+p[0]*.04;d=r+(p[1]-.5)*110
            px,py=pt(C,SRC6[0]+d*math.cos(a),SRC6[1]+d*math.sin(a))
            if -60<px<W+60 and -60<py<H+60:cube(o,px,py,18+34*p[2],t*8+i,[(255,246,232),(250,222,180),(255,255,255)][i%3])
        f=o
    blast(f,C,t,(S6,SRC6,(1100,880)),2.0)
    smoke(f,C,830,1050,t-vanish_at(S6)-.06,250,9)
    draw_kh(f,C,k,t,pep=True)
    f=cv2.addWeighted(f,1-.55*(1-span(t,S6,S6+.1))*(t>=S6),np.full_like(f,255),.55*(1-span(t,S6,S6+.1))*(t>=S6),0)
    return f
# ---- shot G/H: nobody left; he sneezes on himself
def dust(f,t,a=.5):V.v.dots(f,t,40,(220,200,190),160,-14,4,a)
def sG(t):
    C=cam(1.0+.05*span(t,14.95,17.75));f=bg(NIGHT,C)
    k=alive(kh(x=540,g=1195,s=.9),t,0,1.4)
    k['face']=step(t,[(0,V.SURP),(16.2,V.WORRY)])
    k['lx']=kf(t,[(15.1,0),(15.45,-55),(15.9,-55),(16.3,58),(16.8,58),(17.15,0),(17.75,0)])
    k['head']+=kf(t,[(15.1,0),(15.45,-9),(15.9,-9),(16.3,9),(16.8,9),(17.1,0),(17.5,14)])
    k['lean']+=kf(t,[(16.9,0),(17.5,6)]);k['an']+=kf(t,[(15.9,4),(16.4,30,'io'),(17.0,6)]);k['af']+=kf(t,[(15.9,-4),(16.4,-28,'io'),(17.0,-6)])
    draw_kh(f,C,k,t,pep=True);dust(f,t)
    return f
S7=TM(16.57)+.06
def sH(t):
    v7=S7+.42;C=cam(1.1+.03*span(t,17.75,20.4),540,1060,30,t,S7);f=bg(NIGHT,C)
    k=alive(kh(x=540,g=1185),t,0,.6)
    up=io(span(t,18.25,18.75))
    k['an']+=112*up;k['head']+=8*up;k['face']=V.WORRY if t<18.0 else V.BLINK
    sneeze(k,t,S7,1.4,.55);k['an']=min(k['an'],128)
    if 18.0<=t<S7-.32:k['face']=V.BLINK
    Cv=gone(C,540,1185,t,v7)
    if Cv is not None:
        draw_kh(f,Cv,k,t,pep=True)
    hx=hand(KH,k)
    if S7<=t<v7+.1:                               # the air bounces off his own hand back onto him
        o=f.copy();u=span(t,S7,v7)
        for i in range(60):
            p=RN[i+60];a=p[0]*TAU;d=(40+230*p[1])*math.sin(math.pi*min(1,u*.95))
            px,py=pt(C,lerp(hx[0],540,u)+d*math.cos(a),lerp(hx[1],905,u)+d*1.2*math.sin(a))
            cube(o,px,py,9+24*p[2],t*12+i,(255,244,230))
        cv2.addWeighted(o,.9,f,.1,0,f)
    smoke(f,C,540,915,t-v7,300,11,n=50,life=.85);dust(f,t)
    return f
# ---- shot I: home
def sI(t):
    C=cam(1.08-.05*span(t,20.4,21.3),540,1040,20,t,20.5);f=bg(ROOM,C)
    k=alive(kh(x=540,g=1320),t)
    k['lift']=kf(t,[(20.5,260),(20.72,0,'in')]);k['sq']*=1-.1*bump(t,20.72,20.95)
    k['face']=step(t,[(0,V.EFF),(20.75,V.SURP)]);k['lx']=kf(t,[(20.8,0),(21.0,-50),(21.25,55)]);k['head']+=kf(t,[(20.8,0),(21.0,-8),(21.25,9)])
    k['an']+=kf(t,[(20.5,60),(20.75,80),(21.0,15)]);k['af']-=kf(t,[(20.5,60),(20.75,50),(21.0,10)])
    if t>20.48:draw_kh(f,C,k,t,pep=True)
    smoke(f,C,540,1050,t-20.42,240,12,life=.65)
    return f
# ---------- dinner (beats 9-12): the vanished people, and later the same things in the guard's room ----------
TABLE=load('table')
def table(f,C,x,y,w,dy=0):
    k=w/TABLE.shape[1];blit(f,C@M(x,y+dy,TABLE.shape[1]/2,0,0,k,k),TABLE)
def eat(t,seed):return max(0,math.sin(t*3.6+seed*2.1))**.6
def diner(f,C,name,x,g,t,seed,h=1.0,look=0,laugh=0,freeze=0,face=1):
    """one person eating; h = size, look = lean toward the guard (screen right)"""
    e=eat(t,seed)*(1-max(laugh,freeze));ha=laugh*abs(math.sin(t*13+seed));chew=e>.55 and math.sin(t*15+seed)>0
    if name in CR:
        person(f,C,name,x,g,t,seed,h=CRH[name]*.92*h,bend=34*look+13*e+(9*math.sin(t*15)*(e>.55)),shadow=False,sy=1+.035*ha+.012*chew)
        return
    R,draw={'FR':(FR,draw_fr),'INV':(INV,draw_inv)}[name]
    q=P(x=x,g=g,f=face,s=h,an=22+(74 if name=='INV' else 38)*e,af=12,head=8*e+3*chew+10*look,lean=7*e+9*look-4*ha,shadow=False)
    if name=='FR':q['face']=0 if chew else 3
    else:q['face']=2 if (chew or laugh>.5) else 0
    alive(q,t,seed);hd=hand(R,q);draw(f,C,q,t);prop(f,C,FORK,hd[0],hd[1]-6,88*h,8*math.sin(t*3+seed),ay=.86)
def windows(f,C,x,y,k,t,gap=150):
    neighbour(f,C,'girl',x-gap,y,k,t,1);neighbour(f,C,'boy',x+gap,y,k,t,2)
def table_kh(t,**kw):return P(**{**dict(x=150,g=1330,face=V.NEU,lx=58,s=.93),**kw})
def sJ(t):                                        # beat 10a: who vanished, eating, up front
    C=cam(1.0+.035*span(t,21.3,23.9),540,1000);f=bg(ROOM,C)
    for i,(n,x) in enumerate((('woman',385),('baker',705))):diner(f,C,n,x,1035,t,i+1,h=.95)
    for i,(n,x,g,h) in enumerate((('oldman',210,1200,1.17),('INV',540,1200,1.1),('FR',865,1200,1.14))):diner(f,C,n,x,g,t,i+4,h=h)
    table(f,C,540,1055,1010)
    return f
def sJ2(t):                                       # beat 10b: wider, his whole building squeezed in
    C=cam(1.0+.025*span(t,23.9,25.1),540,980);f=bg(ROOM,C)
    building(f,C,560,1060,.82,1,1+.005*math.sin(t*5))
    windows(f,C,560,540,1.3,t,210)
    for i,(n,x) in enumerate((('baker',300),('FR',455),('INV',630),('glasses',960))):diner(f,C,n,x,1070,t,i+1,h=.86)
    for i,(n,x) in enumerate((('oldman',370),('woman',545))):diner(f,C,n,x,1160,t,i+7,h=.85)
    q=P(x=800,g=1180,f=-1,s=.86,an=30+66*eat(t,9),af=8,head=7*eat(t,9),shadow=False);alive(q,t,9);hd=hand(GU,q)
    draw_gu(f,C,q,t,pep=True);prop(f,C,FORK,hd[0],hd[1]-6,80,6*math.sin(t*3),ay=.86)
    table(f,C,590,990,800)
    k=alive(table_kh(t,x=135),t,0,1.2);k['face']=V.SURP;k['an']+=30;k['af']-=20;k['head']+=7*math.sin(t*4)
    draw_kh(f,C,k,t,pep=True)
    return f
RUB=27.15;STOP=28.0;S8=TM(25.46)+.12;GX=915;GY_=1335
def guard_k(t,rub=None):
    e=eat(t,9)*(1-span(t,RUB-.45,RUB-.1))
    q=P(x=GX,g=GY_,f=-1,s=1.0,face=0,an=24+66*e,af=8,head=6*e,lean=4*e)
    up=io(span(t,RUB,RUB+.3))*(1-io(span(t,S8-.65,S8-.35)))
    q['an']=lerp(q['an'],NOSE if rub is None else rub,up);q['head']+=9*up
    wig=math.sin(t*26)*span(t,RUB+.3,RUB+.4)*(1-span(t,STOP,STOP+.1))
    q['an']+=7*wig;q['head']+=5*wig;q['hx']+=5*wig
    q['nofork']=t>RUB-.2
    u=t-S8
    if u>-.75:                                    # head back, eyes shut, snap forward
        q['lean']+=kf(u,[(-.75,0),(-.05,-19),(.08,27,'out'),(.35,20)])
        q['head']+=kf(u,[(-.75,0),(-.05,-30),(.08,26,'out'),(.35,18)])
        q['hy']+=kf(u,[(-.75,0),(-.05,-18),(.08,26,'out'),(.35,16)])
        q['sq']*=1+kf(u,[(-.75,0),(-.05,.07),(.08,-.09,'out'),(.35,-.05)])
        q['an']+=kf(u,[(-.75,0),(-.05,38),(.08,-16,'out')]);q['af']+=kf(u,[(-.75,0),(-.05,-18),(.08,22,'out')])
        if -.5<u<-.05:q['x']+=3*math.sin(t*70)
        q['face']=3 if u<-.38 else 2
    return q
def moustache(q):                                 # world position of the guard's moustache
    hip=skeleton(GU,q)[0];hh,hw=GU.head[0].shape[:2];neck=V.tr(hip,q['lean'],GU.th*.02,-GU.th*.9)
    return (G_of(GU,q)@M(neck[0]+q['hx'],neck[1]+q['hy'],hw/2,hh*.88,-(q['lean']*.35+q['head']))@(205,236,1))[:2]
NOSE=60
def _nose():                                      # arm angle that puts the hand on the moustache
    best=min(range(60,176),key=lambda a:math.dist(hand(GU,guard_k(RUB+.3,a)),moustache(guard_k(RUB+.3,a))))
    return best,math.dist(hand(GU,guard_k(RUB+.3,best)),moustache(guard_k(RUB+.3,best)))
NOSE,NOSE_MISS=_nose()
G_SRC=mouth(guard_k(S8+.1),GU);G_SRC=(G_SRC[0]-55,G_SRC[1])
SNEEZES.append((S8,math.dist(G_SRC,(140,900))))
def sK(t):                                        # beats 11-12: the guard alone at the table's end
    C=cam(1.0+.035*io(span(t,STOP-.6,S8-.1)),540,1060,34,t,S8);f=bg(ROOM,C)
    laugh=span(t,25.15,25.4)*(1-span(t,27.3,STOP));look=io(span(t,STOP-.15,STOP+.25))
    building(f,C,430,1010,.62);windows(f,C,430,585,1.05,t,150)
    for i,(n,x) in enumerate((('baker',270),('glasses',640))):diner(f,C,n,x,1030,t,i+1,.8,look,laugh,look)
    for i,(n,x) in enumerate((('oldman',300),('INV',425),('FR',555),('woman',665))):diner(f,C,n,x,1120,t,i+7,.82,look,laugh,look)
    table(f,C,475,1010,540)
    ha=laugh*math.sin(t*13);q=guard_k(t);nofork=q.pop('nofork');V.v.shadow(f,C,GX,GY_-5,110,20,.4);q['shadow']=False
    hd=hand(GU,q);draw_gu(f,C,q,t,pep=True)
    if not nofork:prop(f,C,FORK,hd[0],hd[1]-6,88,0,ay=.86)
    k=alive(table_kh(t,x=135,s=1.0),t,0,.5)
    k['face']=V.LAUGH if t<27.55 else (V.NEU if t<STOP else (V.SURP if t<S8-.3 else V.SHOCK))
    k['sq']*=1+.035*ha;k['hy']-=13*max(0,ha);k['head']+=8*math.sin(t*6)*laugh;k['an']+=44*laugh+14*ha;k['af']-=28*laugh+12*ha
    k['lean']+=-9*laugh+8*look;k['head']+=7*look;k['lx']=lerp(52,72,look)
    u=span(t,S8-.25,S8+.1);k['lean']-=9*u;k['an']+=70*u;k['af']+=30*u           # braces for it
    draw_kh(f,C,k,t,pep=True)
    blast(f,C,t,(S8,G_SRC,(140,900)),1.7);blast(f,C,t,(S8,G_SRC,(200,640)),1.4)
    for i in range(12):                           # the puff swallows the room, right to left
        p=RN[i+140];cx=1000-(i%4)*320;cy=420+(i//4)*380;a=S8+.2+.018*(i%4)
        smoke(f,C,cx,cy,t-a,370,20+i,n=30,life=.8)
    return f
# the same things land in the guard's room
def _wide(img):                                   # pulled back so medals, sofa and lamp stay on screen
    k=1.08;pad=139;img=cv2.copyMakeBorder(img,pad,0,0,0,cv2.BORDER_REPLICATE)
    shade=np.clip(.55+.45*np.arange(pad)/pad,0,1)[:,None,None];img[:pad]=(cv2.GaussianBlur(img[:pad],(0,0),5)*shade).astype(np.uint8)
    return img,np.array([[k,0,540-512*k],[0,k,0],[0,0,1.]])
GUARDW=_wide(GUARDR[0])
DROP=dict(table=29.82,building=29.96,oldman=30.1,woman=30.18,baker=30.26,INV=30.34,FR=30.42,KH=30.52,guard=30.66)
def fall(t,name):                                 # height above the landing spot, None before it appears
    u=t-DROP[name]
    return None if u<0 else 520*(1-span(u,0,.17)**2)
def squash(t,name):return 1-.1*bump(t,DROP[name]+.17,DROP[name]+.34)
def sM(t):
    C=cam(1.0+.035*io(span(t,31.0,DUR)),540,960,20,t,DROP['guard']+.17);f=bg(GUARDW,C)
    shift=lambda dy:C@np.array([[1,0,0],[0,1,-dy],[0,0,1.]])
    d=fall(t,'building')
    if d is not None:
        Cb=shift(d);building(f,Cb,655,1000,.56,1,squash(t,'building'));windows(f,Cb,655,615,.95,t,135)
    for i,(n,x,g,h) in enumerate((('baker',420,1000,.74),('woman',560,1040,.72),('oldman',330,1080,.74),('INV',760,1070,.74),('FR',905,1070,.76))):
        d=fall(t,n)
        if d is not None:diner(f,shift(d),n,x,g,t,i+1,h)
    d=fall(t,'table')
    if d is not None:table(f,shift(d),600,985,720)
    d=fall(t,'guard')
    if d is not None:
        u=t-33.0
        q=P(x=420,g=1275,f=-1,face=0,an=20,af=8,s=1.02)
        q['sq']*=squash(t,'guard')*(1+.008*math.sin(t*5));q['head']+=1.5*math.sin(t*2.7)
        q['an']+=26*io(span(t,31.1,31.5));q['head']+=5*io(span(t,31.1,31.5));q['lean']+=4*io(span(t,31.1,31.5))
        if 0<u<.45:w=math.sin(t*34);q['hx']+=7*w;q['head']+=6*w;q['face']=2 if u>.2 else 0
        if u>=.45:                                # a new inhale, cut mid-way
            a=io(span(u,.45,1.2));q['lean']-=17*a;q['head']-=28*a;q['hy']-=16*a;q['sq']*=1+.06*a;q['an']+=20*a;q['face']=3 if u<.95 else 2
        draw_gu(f,shift(d),q,t,pep=True)
    d=fall(t,'KH')
    if d is not None:
        k=alive(P(x=865,g=1280,f=-1,s=.98,face=V.SHOCK,lx=46),t,0,.6)
        shrug=kf(t,[(31.55,0),(31.95,1,'back'),(33.05,1),(33.35,.5)])
        duck=io(span(t,33.4,33.85))
        k['face']=step(t,[(0,V.SHOCK),(31.0,V.WORRY),(31.6,V.SLY),(33.0,V.SURP),(33.6,V.EFF)])
        k['sq']*=squash(t,'KH')*(1-.2*duck);k['an']=lerp(k['an']+62*shrug,132,duck);k['af']=lerp(k['af']-52*shrug,-135,duck)
        k['hy']+=-18*shrug*(1-duck)+26*duck;k['head']+=10*shrug*(1-duck)+16*duck;k['lean']+=-3*shrug+12*duck;k['lx']=lerp(46,10,shrug*(1-duck))
        draw_kh(f,shift(d),k,t,pep=True)
    for i,(n,x,y) in enumerate((('table',600,1130),('building',650,800),('oldman',330,950),('woman',560,900),('baker',420,880),('INV',760,950),('FR',900,950),('KH',865,1230),('guard',420,1230))):
        smoke(f,C,x,y,t-DROP[n]-.15,120 if n!='table' else 220,40+i,n=16,life=.45)
    return f
SHOTS=[sA,sB,sC,sD,sE,sF,sG,sH,sI,sJ,sJ2,sK,sM]
def shot_of(t):return max(i for i,s in enumerate(CUTS) if t>=s-1e-6)
# ---------- captions and counter ----------
def script_words():
    t=open(D+'/script.md').read().split('\n')
    return [x for l in t if re.match(r'\d+\. ',l) for x in re.sub(r'^\d+\. |[!.:]','',l.split('|')[0]).replace('؟','').split()]
def silences():
    r=subprocess.run(['ffmpeg','-i',VOICE,'-af','silencedetect=n=-35dB:d=0.08','-f','null','-'],capture_output=True,text=True).stderr
    return list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)],[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]))
def captions():
    w=json.load(open(D+'/audio/words.json'));sil=silences();out=[]
    for x,s in zip(w,script_words()):
        a,b=x['s'],x['e']
        for _ in range(3):
            for p,q in sil:
                if p-.05<=a<q-.02:a=q
        out.append([s,TM(a),TM(max(b,a+.25))])
    for i in range(len(out)-1):out[i][2]=min(out[i+1][1],out[i][2]+.35)
    out[-1][2]+=.5
    return out
CAPS=captions()
FONT=T_+'/Lalezar-arabic.ttf'
def text_img(s,size,fill,stroke,w=900,h=340):
    im=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(im)
    d.text((w/2,h/2),s,font=ImageFont.truetype(FONT,size,layout_engine=ImageFont.Layout.RAQM),anchor='mm',direction='rtl' if re.search('[\u0600-\u06ff]',s) else 'ltr',fill=fill,stroke_width=8,stroke_fill=stroke)
    return prem(np.array(im)[...,[2,1,0,3]].copy())
_TX={}
def caption(f,t):
    for s,a,b in CAPS:
        if a<=t<b:
            if s not in _TX:_TX[s]=text_img(s,140,(255,255,255,255),(20,16,28,255))
            k=1+.14*max(0,1-(t-a)/.12);img=_TX[s]
            blit(f,M(540,int(H*.71),450,170,0,k,k),img);return
COUNT=[(vanish_at(S1),1),(vanish_at(S2),2),(vanish_at(S3),3),(vanish_at(S4),50),(vanish_at(S6)+.5,1000)]
def counter(f,t):
    v=[n for a,n in COUNT if t>=a]
    if not v or t>=CUTS[8]:return
    a=[a for a,n in COUNT if t>=a][-1];u=t-a
    k=1+.6*math.exp(-u*9)*math.cos(u*16)
    if v[-1] not in _TX:
        s=str(v[-1]);im=Image.new('RGBA',(360,170),(0,0,0,0));d=ImageDraw.Draw(im)
        d.rounded_rectangle([20,15,340,155],36,fill=(40,30,70,235),outline=(255,196,40,255),width=9)
        d.text((180,88),s,font=ImageFont.truetype(FONT,118),anchor='mm',fill=(255,255,255,255),stroke_width=5,stroke_fill=(20,16,28,255))
        _TX[v[-1]]=prem(np.array(im)[...,[2,1,0,3]].copy())
    blit(f,M(540,190,180,85,0,k,k),_TX[v[-1]])
def frame(t):
    f=SHOTS[shot_of(t)](t)
    d=t-CUTS[9]                                   # whip pan into the reveal
    if abs(d)<.12:
        a=1-abs(d)/.12;dx=int(480*a*a)*(1 if d<0 else -1)
        f=cv2.warpAffine(f,np.float32([[1,0,-dx],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REFLECT);f=cv2.blur(f,(int(1+190*a),1))
    counter(f,t);caption(f,t);return f
def check():
    for s,d in SNEEZES:
        v=vanish_at(s);assert v>s and blast_front(v,s,d)>=d,('target vanishes before the air reaches it',s,d)
        assert blast_front(s,s,d)==0
    assert [c[0] for c in CAPS]==script_words(),'captions differ from script.md'
    assert all(a<b for _,a,b in CAPS) and all(CAPS[i][1]<=CAPS[i+1][1] for i in range(len(CAPS)-1))
    assert len(CUTS)==len(SHOTS) and CAPS[-1][2]<DUR
    print('ok sneezes',[(round(s,2),round(vanish_at(s),2)) for s,_ in SNEEZES],'words',len(CAPS),'last',round(CAPS[-1][2],2))
def _one(a):
    i,d=a;cv2.imwrite(f'{d}/{i:05d}.jpg',frame(i/FPS),[cv2.IMWRITE_JPEG_QUALITY,94])
if __name__=='__main__':
    m=sys.argv[1]
    if m=='check':check()
    elif m=='stills':
        ims=[]
        for a in sys.argv[3:]:
            im=cv2.resize(frame(float(a)),(360,640),interpolation=cv2.INTER_AREA);cv2.putText(im,a,(6,630),0,.6,(0,255,255),2);ims.append(im)
        while len(ims)%6:ims.append(np.zeros_like(ims[0]))
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(ims[i:i+6]) for i in range(0,len(ims),6)]))
    else:
        from multiprocessing import Pool
        with Pool(os.cpu_count()) as p:p.map(_one,[(i,sys.argv[2]) for i in range(int(DUR*FPS))],chunksize=8)
        print('frames',int(DUR*FPS))
