# v2: block-body cast. KHTTAF Roblox-style test: ChatGPT plates + ChatGPT pose sheets; code keys, aligns, times, camera, light, particles, captions.
# usage: film.py stills out.jpg T... | film.py frames DIR A B
import cv2,numpy as np,math,os,sys
from PIL import Image,ImageDraw,ImageFont
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));sys.path.insert(0,os.getcwd())   # plates, font, mix are shared with v1
from sprites import key,cells
W,H,FPS,DUR=1080,1920,30,12.6
clamp=lambda x,a=0,b=1:max(a,min(b,x))
span=lambda t,a,b:clamp((t-a)/(b-a))
eo=lambda k:1-(1-k)**3
io=lambda k:k*k*(3-2*k)
lerp=lambda a,b,k:a+(b-a)*k
P=np.random.default_rng(5).random((200,5))
def pick(t,keys):
    n,at=keys[0][1],keys[0][0]
    for s,v in keys:
        if t>=s:n,at=v,s
    return n,at
# ---------- sprites ----------
def sharp(f):
    bl=cv2.GaussianBlur(f[...,:3],(0,0),1.0);f[...,:3]=cv2.addWeighted(f[...,:3],1.35,bl,-.35,0);return f
def shoes(a):
    b,g,r=[a[...,i].astype(int) for i in range(3)]
    return (a[...,3]>128)&(b>130)&(b>r+70)&(b>g+25)
def sheet(n):
    out=[]
    for f,(x0,y0,cw,ch) in cells(f'v2/sheets/{n}.png'):
        a=f[y0:y0+ch,x0:x0+cw];ys,xs=np.nonzero(a[...,3]>60)
        c=a[ys.min():ys.max()+1,xs.min():xs.max()+1].copy()
        out.append(dict(img=sharp(c),x=xs.min(),y=ys.min(),cw=cw,ch=ch))
    return out
def anchor(s,mode):
    a=s['img'];h,w=a.shape[:2]
    if mode=='head':
        band=a[:int(h*.3)];d=(band[...,3]>128)&(band[...,:3].max(2)<70);return (np.nonzero(d)[1].mean(),h)
    if mode=='shoes':
        low=shoes(a)[int(h*.78):];return (np.nonzero(low)[1].mean(),h)
    if mode=='sill':                                  # right edge and bottom of the window stone
        col=np.nonzero(a[:,int(w*.93):,3].max(1)>128)[0];return (w,col.max())
    if mode=='base':                                  # bottom centre
        row=np.nonzero(a[h-12:h-4,:,3].max(0)>128)[0];return ((row.min()+row.max())/2,h)
def ground(S,mode):
    for s in S:
        ax,ay=anchor(s,mode);s['ax'],s['ay']=ax,ay
    for j in (0,4):                                   # one ground line per sheet row, so hops stay airborne
        base=max(s['y']+s['ay'] for s in S[j:j+4])
        for s in S[j:j+4]:s['ay']=base-s['y']
    return S
WALK=ground(sheet('walk'),'head');AFT=ground(sheet('react'),'shoes')
PRESS=sheet('press');WIN=sheet('win');LEAN=sheet('lean');FG=ground(sheet('friend'),'base');WFG=sheet('wfg');CROWD=ground(sheet('town'),'head')
PED=PRESS[0];PED['ax'],PED['ay']=anchor(PED,'base')
tmpl=PED['img'][int(PED['img'].shape[0]*.5):,:,:3]
for s in PRESS[1:]:                                   # anchor every press key on its own drawn pedestal
    h,w=s['img'].shape[:2];r=cv2.matchTemplate(s['img'][:,:,:3],tmpl,cv2.TM_SQDIFF);r[:,:w//3]=r.max()
    _,_,loc,_=cv2.minMaxLoc(r);s['ax'],s['ay']=loc[0]+PED['ax'],loc[1]+tmpl.shape[0]
for s in WIN:s['ax'],s['ay']=anchor(s,'sill')
for s in LEAN+WFG:
    h,w=s['img'].shape[:2];row=np.nonzero(s['img'][h-6:h-2,:,3].max(0)>128)[0];s['ax'],s['ay']=(row.min()+row.max())/2,h
TALL=660
K={'walk':TALL/WALK[2]['img'].shape[0],'aft':TALL/AFT[2]['img'].shape[0],'press':TALL/PRESS[1]['img'].shape[0],'fg':470/FG[0]['img'].shape[0]}
left=WIN[0]['img'][:,:int(WIN[0]['img'].shape[1]*.4),3];ys=np.nonzero(left.max(1)>128)[0];K['win']=TALL/(ys.max()-ys.min())
K={k:min(v,2.0) for k,v in K.items()}
def shoe_span(s):
    a=shoes(s['img'])[int(s['img'].shape[0]*.75):];x=np.nonzero(a)[1];return x.max()-x.min()
STEP=(np.mean([shoe_span(WALK[i]) for i in (0,4)])-np.mean([shoe_span(WALK[i]) for i in (2,6)]))/4*K['walk']
PX,GY=830,1570
XS=PX+(np.nonzero(shoes(PRESS[1]['img']))[1].mean()-PRESS[1]['ax'])*K['press']   # where the hero stands to press
# ---------- drawing ----------
def cam(z,cx=540,cy=960,sh=(0,0),rot=0):
    hw,hh=W/2/z,H/2/z;cx=clamp(cx,hw,W-hw);cy=clamp(cy,hh,H-hh)
    M=cv2.getRotationMatrix2D((cx,cy),rot,z);M[0,2]+=W/2-cx+sh[0];M[1,2]+=H/2-cy+sh[1]
    return np.vstack([M,[0,0,1]])
def draw(f,s,C,x,y,k,sx=1,sy=1,rot=0,flip=False,grade=(.94,.98,1.02),a=1.0):
    img=s['img'];ax,ay=s['ax'],s['ay']
    if flip:img=img[:,::-1];ax=img.shape[1]-ax
    T=np.array([[k*sx,0,x-k*sx*ax],[0,k*sy,y-k*sy*ay],[0,0,1.]])
    if rot:T=np.vstack([cv2.getRotationMatrix2D((x,y),rot,1),[0,0,1]])@T
    M=(C@T)[:2]
    h,w=img.shape[:2];q=M@np.array([[0,w,0,w],[0,0,h,h],[1,1,1,1]])
    x0,y0=max(0,int(q[0].min())),max(0,int(q[1].min()));x1,y1=min(W,int(q[0].max())+2),min(H,int(q[1].max())+2)
    if x1<=x0 or y1<=y0:return
    M=M.copy();M[0,2]-=x0;M[1,2]-=y0
    o=cv2.warpAffine(img,M,(x1-x0,y1-y0),flags=cv2.INTER_CUBIC).astype(np.float32)
    al=o[...,3:]/255*a;d=f[y0:y1,x0:x1]
    d[:]=np.clip(d*(1-al)+o[...,:3]*np.float32(grade)*al,0,255).astype(np.uint8)
def cover(p):
    i=cv2.imread(p);k=max(W/i.shape[1],H/i.shape[0]);return i,np.array([[k,0,(W-i.shape[1]*k)/2],[0,k,(H-i.shape[0]*k)/2],[0,0,1.]])
BG={n:cover(f'plates/{n}.png') for n in ('sq','in','sky')}
def plate(n,C,flip=False,blur=0,extra=None):
    i,T=BG[n]
    if flip:i=i[:,::-1]
    M=C@(extra if extra is not None else np.eye(3))@T
    f=cv2.warpAffine(i,M[:2],(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    return cv2.GaussianBlur(f,(0,0),blur) if blur else f
def shadow(f,C,x,y,rx,ry,a=.45):
    p=C@[x,y,1];z=np.hypot(C[0,0],C[0,1])
    m=np.zeros((H//4,W//4),np.float32);cv2.ellipse(m,(int(p[0]/4),int(p[1]/4)),(max(1,int(rx*z/4)),max(1,int(ry*z/4))),0,0,360,a,-1,cv2.LINE_AA)
    m=cv2.resize(cv2.GaussianBlur(m,(0,0),max(1,ry*z/9)),(W,H))[...,None];f[:]=(f*(1-m)+np.float32((30,22,48))*m).astype(np.uint8)
def glow(f,C,x,y,r,col,k):
    if k<=0:return
    p=C@[x,y,1];yy,xx=np.ogrid[0:H:4,0:W:4];g=np.exp(-((xx*1-p[0])**2+(yy-p[1])**2)/(r*r)).astype(np.float32)
    g=cv2.resize(g,(W,H))[...,None]*k;f[:]=np.clip(f+g*np.float32(col),0,255).astype(np.uint8)
def dots(f,t,n,col,vx,vy,r,a,streak=0):
    o=f.copy()
    for p in P[:n]:
        x=(p[0]*W+vx*t*(.5+p[2]))%W;y=(p[1]*H+vy*t*(.5+p[2]))%H
        if streak:cv2.line(o,(int(x),int(y)),(int(x-vx*streak),int(y-vy*streak)),col,max(1,int(r*p[3])),cv2.LINE_AA)
        else:cv2.circle(o,(int(x),int(y)),int(1+r*p[3]),col,-1,cv2.LINE_AA)
    cv2.addWeighted(o,a,f,1-a,0,f)
def ring(f,C,x,y,u):
    if 0<=u<1:
        p=C@[x,y,1];o=f.copy()
        cv2.ellipse(o,(int(p[0]),int(p[1])),(int(60+620*eo(u)),int(30+300*eo(u))),0,0,360,(235,248,255),int(24*(1-u))+2,cv2.LINE_AA)
        for i in range(12):
            an=i*math.pi/6+.2;r0,r1=90+360*eo(u),130+430*eo(u)
            cv2.line(o,(int(p[0]+r0*math.cos(an)),int(p[1]+r0*.7*math.sin(an))),(int(p[0]+r1*math.cos(an)),int(p[1]+r1*.7*math.sin(an))),(120,220,255),int(10*(1-u))+2,cv2.LINE_AA)
        cv2.addWeighted(o,1-u,f,u,0,f)
def pop(t,at,amp=.045):
    u=t-at
    if u<0 or u>.22:return 1,1
    q=math.exp(-u*16)*math.cos(u*32)*amp;return 1-q*.6,1+q
def hero(f,C,s,x,y,k,t,at,lift=0,breathe=True,sh=True,**kw):
    sx,sy=pop(t,at)
    if breathe:sy*=1+.007*math.sin(t*6)
    if sh:shadow(f,C,x,y-6,170 if not lift else 130,30 if not lift else 22,.45 if not lift else .28)
    draw(f,s,C,x,y-lift,k,sx,sy,**kw)
def crowd(f,C,g):                                     # inventor and rival stroll in the far layer
    for i,(who,x0,y,h,d) in enumerate(((0,380,1200,250,1),(1,760,1175,240,-1))):
        fr=CROWD[who*4+int(g*7.5+i)%4];k=h/CROWD[who*4]['img'].shape[0]
        x=(x0+d*h*.5*g+200)%1480-200;shadow(f,C,x,y-3,h*.2,h*.04,.3)
        draw(f,fr,C,x,y-4*abs(math.sin(g*7.5*math.pi/2+i)),k,flip=(d<0),grade=(.98,1.0,1.04))
def friends(f,C,fi,gi,gx=190,hop=0):                  # worried friend behind the button, grumpy guard at the left
    for i,x,y,h in ((fi,955,1420,0),(gi,gx,1400,hop)):
        if i is None:continue
        shadow(f,C,x,y-4,95,18,.35);draw(f,FG[i],C,x,y-h,K['fg'])
def make_sign():                                      # drawn at 4x of the pedestal sprite; front face x 37..145, y 95..162
    w,h=432,268;q=np.float32([[0,0],[431,4],[431,262],[0,267]])       # left edge a touch taller, like the face
    b=np.zeros((h,w,4),np.uint8);cv2.fillConvexPoly(b,q.astype(int),(28,40,70,255),cv2.LINE_AA)
    cv2.fillConvexPoly(b,np.int32([[10,9],[420,13],[420,247],[10,251]]),(150,226,255,255),cv2.LINE_AA)
    im=Image.new('RGBA',(w,h),(0,0,0,0))
    d=ImageDraw.Draw(im);size=150
    while True:                                       # largest size that fits inside the board
        font=ImageFont.truetype('Lalezar-arabic.ttf',size,layout_engine=ImageFont.Layout.RAQM)
        x0,y0,x1,y1=d.textbbox((216,134),'لا تضغط!',font=font,anchor='mm',direction='rtl',stroke_width=2)
        if x1-x0<=350 and y1-y0<=190:break
        size-=4
    assert 20<x0 and x1<412
    d.text((216,134),'لا تضغط!',font=font,anchor='mm',direction='rtl',fill=(190,20,20,255),stroke_width=2,stroke_fill=(110,10,10,255))
    t=np.array(im)[...,[2,1,0,3]].astype(np.float32);al=t[...,3:]/255
    b[...,:3]=(b[...,:3]*(1-al)+t[...,:3]*al).astype(np.uint8)
    for x,y in ((30,30),(400,33),(30,232),(400,229)):cv2.circle(b,(x,y),9,(120,120,128,255),-1,cv2.LINE_AA);cv2.circle(b,(x-3,y-3),3,(235,235,240,255),-1,cv2.LINE_AA)
    light=np.linspace(1.05,.8,h)[:,None,None]*np.linspace(.94,1.02,w)[None,:,None]     # same top-down light as the block
    b[...,:3]=np.clip(b[...,:3]*light,0,255).astype(np.uint8)
    ph,pw=PED['img'].shape[:2];u=.84*pw/108                 # board covers 84 % of the block's front
    return dict(img=b,ax=(PED['ax']-.08*pw)*4/u,ay=(PED['ay']-.52*ph)*4/u,u=u)
def sign(f,C,x,y,k,sx=1,sy=1,rot=0):draw(f,SIGN,C,x,y,k*SIGN['u']/4,sx,sy,rot)
def pedestal(f,C):
    shadow(f,C,PX,GY-8,190,34,.55);draw(f,PED,C,PX,GY,K['press']);sign(f,C,PX,GY,K['press'])
SHIFT=np.array([[1,0,0],[0,1,-320],[0,0,1.]])         # square shots: ground raised so the caption sits below the sign
SQ=np.array([[1.18,0,-97],[0,1.18,0],[0,0,1.]])
# ---------- shots ----------
def shot1(t):
    z=1.02+.09*io(span(t,0,2.28));C=cam(z,lerp(500,560,io(span(t,0,2.28))),1080)@SHIFT
    f=plate('sq',C,extra=SQ);crowd(f,C,t);dots(f,t,40,(200,235,255),20,-30,4,.35)
    hold=.1;total=min(8,int((XS-240)/STEP));WT=total*hold                     # walk on 3s, stride matched to ground speed
    n=int(min(t,WT-.001)/hold)
    gx=lerp(-180,190,span(t,1.45,2.2))
    friends(f,C,None if t<0 else (0 if t<1.34 else int((t-1.34)/.13)%2),(5+int(t/.14)%2) if t<2.2 else 4,gx if t>=1.45 else -300)
    pedestal(f,C);glow(f,C,PX,GY-330,170,(40,40,255),.16+.1*math.sin(t*7))
    if t<WT:hero(f,C,WALK[(n-total+2)%8],XS-(total-n)*STEP,GY,K['walk'],t,-1,breathe=False)
    else:
        i,at=pick(t,[(WT,None),(.95,3),(1.34,0),(1.72,3),(1.98,7)])
        s,k=(WALK[2],K['walk']) if i is None else (AFT[i],K['aft'])
        hop=26*math.sin(math.pi*span(t,1.34,1.52))
        hero(f,C,s,XS,GY,k,t,at,lift=hop,rot=2.5*math.sin((t-1.98)*26) if i==7 else 0)
    return f
PK=[(0,1),(.62,2),(.86,3),(1.14,4),(1.25,5),(1.34,6),(1.5,7),(1.6,6),(1.68,7)]
def shot2(t):                                          # local; contact at 1.36 (global 3.64)
    a=math.exp(-(t-1.36)*8) if t>=1.36 else 0
    z=1.17+.08*io(span(t,0,1.36))+.07*a
    C=cam(z,575,lerp(1130,1180,io(span(t,.9,1.36))),(20*a*math.sin(t*95),24*a*math.cos(t*83)))@SHIFT
    f=plate('sq',C,blur=1.2,extra=SQ);crowd(f,C,t+2.28)
    n,at=pick(t,PK);s=PRESS[n];sx,sy=pop(t,at,.035)
    friends(f,C,0 if t<1.36 else 2,4 if t<1.36 else 7,hop=0 if t<1.36 else 45*math.sin(math.pi*span(t,1.36,1.62)))
    glow(f,C,PX,GY-330,190,(40,40,255),.14+.1*math.sin(t*9)+.3*a)
    shadow(f,C,PX,GY-8,190,34,.55);shadow(f,C,XS,GY-8,180,32,.45)
    wob=1+.006*math.sin(t*6) if n in(1,2) else 1
    draw(f,s,C,PX,GY,K['press'],1,sy*wob);sign(f,C,PX,GY,K['press'],1,sy*wob)
    ring(f,C,PX,GY-340,(t-1.36)/.34)
    h=span(t,1.34,1.37)*(1-span(t,1.37,1.5))
    if h>0:f=cv2.addWeighted(f,1-.3*h,np.full_like(f,255),.3*h,0)
    dots(f,t,40,(200,235,255),20,-30,4,.35)
    return f
def shot3(t):                                          # 3.98-5.00 nothing happens
    z=1.0+.07*io(span(t,0,1.02));C=cam(z,540,1120)@SHIFT
    f=plate('sq',C,flip=True,extra=SQ)
    draw(f,dict(img=HOUSE,ax=512,ay=768),np.eye(3),lerp(1220,850,eo(span(t,0,.9))),360+8*math.sin(t*5),.3,rot=4*math.sin(t*3))   # the building, seen floating before it is his
    crowd(f,C,t+3.98);friends(f,C,2 if t<.45 else 3,4);pedestal(f,C)
    n,at=pick(t,[(0,1),(.3,0),(.45,2),(.62,3),(.8,4)])
    lift=110*math.sin(math.pi*span(t,0,.3)) if t<.3 else 0
    x=XS-70*eo(span(t,0,.25))
    hero(f,C,AFT[n],x,GY,K['aft'],t,at,lift=lift)
    dots(f,t+4,40,(200,235,255),20,-30,4,.3)
    return f
WX,WY=1010,1290                                        # window: right edge / sill bottom on the plain wall
def shot4(t):                                          # 5.00-5.96 laughs, runs to the window
    C=cam(1.02+.07*io(span(t,0,.96)),540,1050);f=plate('in',C)
    draw(f,WINONLY,C,WX,WY,K['win'])
    standx=WX+(np.nonzero(shoes(WIN[0]['img']))[1].mean()-WIN[0]['ax'])*K['win']
    if t<.6:
        n,at=pick(t,[(0,5),(.16,6),(.3,5),(.43,6)])
        hero(f,C,AFT[n],270,1640,K['aft'],t,at,lift=34*abs(math.sin(t*math.pi/.15)))
    else:
        u=span(t,.6,.96);n=int((t-.6)/.05)
        s,k=WALK[(n+1)%8],K['walk']
        hero(f,C,s,lerp(270,standx,u),lerp(1640,FY,u),k,t,.6,lift=25*abs(math.sin(n*1.6)),breathe=False)
    dots(f,t,30,(170,220,255),12,-22,3,.35)
    return f
# window-only drawing for the shot before he reaches it: the closed window cut from key 1
_w=WIN[0]['img'];_c=int(_w.shape[1]*.52);_col=np.nonzero((_w[:,:,3]>128).sum(0)>_w.shape[0]*.2)[0]
_al=(_w[:,:,3]>128).astype(np.uint8)
def window_only():
    a=_w.copy();h,w=a.shape[:2]
    rows=np.nonzero(a[:,int(w*.93),3]>128)[0];top,bot=rows.min()-8,rows.max()+10
    xs=np.nonzero(a[rows.max()-18,:,3]>128)[0];xs=xs[xs>w*.45]          # sill row is clear of his hands
    lo,hi=xs.min(),xs.max();cx=(lo+hi)//2
    half=a[:,cx:hi+4].copy();a[...,3]=0;a[:,cx:hi+4]=half;a[:,cx-half.shape[1]:cx]=half[:,::-1]
    a[:max(0,top),:,3]=0;a[bot:,:,3]=0
    return dict(img=a,ax=WIN[0]['ax'],ay=WIN[0]['ay'])
WINONLY=window_only()
_ys=np.nonzero(left.max(1)>128)[0]
FY=WY+(_ys.max()-WIN[0]['ay'])*K['win']                # floor under his feet at the window
def shot5(t):                                          # 5.96-7.14 pushes the shutters
    op=span(t,.45,.8);b=math.exp(-(t-.9)*5) if t>=.9 else 0
    C=cam(1.06+.08*io(span(t,0,.9))-.1*eo(span(t,.9,1.1)),600,1110,(18*b*math.sin(t*90),16*b*math.cos(t*70)))
    f=plate('in',C,blur=.8)
    n,at=pick(t,[(0,0),(.17,1),(.4,2),(.58,3),(.74,4),(.88,5),(.96,6),(1.08,7)])
    shadow(f,C,WX-520,FY-6,170,28,.4)
    glow(f,C,WX-170,WY-190,260,(255,215,170),.25*op)
    sx,sy=pop(t,at,.03);draw(f,WIN[n],C,WX,WY,K['win'],1,1 if n<5 else sy)
    glow(f,C,WX-170,WY-190,430,(255,210,170),.55*op*math.exp(-max(0,t-.8)*3))
    if t>.8:dots(f,t,45,(255,245,235),-1500,120,5,.6,.05)
    dots(f,t,30,(170,220,255),12,-22,3,.3)
    return f
# flying building: ChatGPT house + ChatGPT window drawing on its plain wall
def house_key():
    i=cv2.imread('plates/house.png').astype(np.float32);b,g,r=i[...,0],i[...,1],i[...,2]
    d=g-np.maximum(r,b);al=np.clip((170-d)/70,0,1)
    edge=cv2.dilate((al<.5).astype(np.uint8),np.ones((5,5),np.uint8))>0
    g2=np.where(edge,np.minimum(g,np.maximum(r,b)+8),g)
    return np.dstack([b,g2,r,al*255]).astype(np.uint8)
HOUSE=house_key();HX,HY=507,1000                        # sill position on the plain wall
def house_with(n,t,at,qx=1,qy=1,fi=0,gi=4):
    h=HOUSE.copy();s=LEAN[n];sx,sy=pop(t,at,.03);sx*=qx;sy*=qy
    for i,dx in ((fi,-292),(gi,292)):
        w=WFG[i];u=205/w['img'].shape[1];paste(h,w['img'],np.float32([[u,0,HX+dx-u*w['ax']],[0,u,HY-55-u*w['ay']]]))
    T=np.array([[SC*sx,0,HX-SC*sx*s['ax']],[0,SC*sy,HY-SC*sy*s['ay']]])
    paste(h,s['img'],T)
    return dict(img=h,ax=HX,ay=HY-190)                  # anchor = middle of the window
def paste(h,img,T):
    o=cv2.warpAffine(img,T,(h.shape[1],h.shape[0]),flags=cv2.INTER_CUBIC).astype(np.float32)
    al=o[...,3:]/255;h[...,:3]=(h[...,:3]*(1-al)+o[...,:3]*al).astype(np.uint8);h[...,3]=np.maximum(h[...,3],o[...,3].astype(np.uint8))
SC=372/LEAN[0]['img'].shape[1]
def flame(f,C,x,y,k,t):
    for dx,s in ((-250,.7),(0,1.2),(235,.7)):
        glow(f,C,x+dx*k,y+(560+40*math.sin(t*37+dx))*k,110*k*s,(60,170,255),.55+.25*math.sin(t*43+dx))
def shot6(t):                                          # 7.14-8.84 the ground drops away
    u=io(span(t,0,1.7));sk=lerp(1.5,1.02,eo(span(t,0,1.5)))
    Z=np.array([[sk,0,540*(1-sk)],[0,sk,1400*(1-sk)+lerp(-330,0,eo(span(t,0,1.5)))],[0,0,1.]])
    j=5+12*math.exp(-t*3);C=cam(1.015,540,960,(j*math.sin(t*47),j*math.cos(t*39)),1.2*math.sin(t*2.2))
    f=plate('sky',C,extra=Z);dots(f,t,16,(255,215,170),0,2300,7,.35,.025)
    n,at=pick(t,[(0,0),(.4,1),(.86,2),(1.32,3)])
    k=lerp(1.06,1.3,u);x,y=540+10*math.sin(t*5),lerp(1150,890,eo(span(t,0,.5)))+9*math.sin(t*9)
    flame(f,C,x,y,k,t);draw(f,house_with(n,t,at,fi=0 if t<.86 else 2,gi=4 if t<.86 else 6),C,x,y,k,rot=1.6*math.sin(t*3),grade=(.96,.98,1.02))
    return f
def shot7(t):                                          # 8.84-10.30 the whole building takes off
    C=cam(1.02,540,960,(7*math.sin(t*44),7*math.cos(t*38)));Z=np.array([[1.1,0,-54-90*t],[0,1.1,-192+110*t],[0,0,1.]])
    f=plate('sky',C,extra=Z);dots(f,t,22,(255,215,170),-700,1900,7,.35,.03)
    u=span(t,0,1.46);x=lerp(330,700,io(u))+40*math.sin(t*6);y=lerp(1290,640,eo(u));k=lerp(.92,.5,io(u))
    rot=-14*io(span(t,0,.5))+6*math.sin(t*5)
    for i in range(14):                                # exhaust puffs trail behind
        v=(t*2.4+i/14)%1
        glow(f,C,x-v*260*k*2+30*math.sin(i*3),y+(520+v*900)*k,(40+90*v)*k*1.4,(90,180,255) if v<.3 else (170,190,215),.55*(1-v))
    n,at=pick(t,[(0,3),(.5,2),(.95,3)])
    draw(f,house_with(n,t,at,fi=2,gi=5),C,x,y,k,rot=rot,grade=(.96,.98,1.02))
    return f
def shot8(t):                                          # 10.30-12.60 searches, misses the button, it drops on his head
    g=t+10.3;z=1.0+.09*io(span(t,0,1.76));bonk=12.06;hit=g>=bonk;q=math.exp(-(g-bonk)*9) if hit else 0
    C=cam(z,540,900,(3*math.sin(t*31)+22*q*math.sin(g*90),3*math.cos(t*27)+26*q*math.cos(g*75)),.8*math.sin(min(g,bonk)*1.8))
    f=plate('sky',C,extra=np.array([[1.15,0,-81-15*t],[0,1.15,-290],[0,0,1.]]))
    dots(f,t,70,(255,240,225),-60,260,3,.6)
    n,at=pick(g,[(10.3,4),(11.05,5),(11.45,6),(11.9,2),(bonk,7)])
    k=1.35;s=min(g,bonk);x,y=520+14*math.sin(s*1.7),880+16*math.sin(s*2.6)
    qy=1-.04-.16*q*math.cos((g-bonk)*34) if hit else 1;qx=1+(1-qy)*.6      # squashed, and stays squashed
    flame(f,C,x,y,k,t);draw(f,house_with(n,g,at,qx,qy,fi=3 if g>=bonk+.12 else 0,gi=7 if g>=bonk+.12 else 4),C,x,y,k,rot=1.2*math.sin(s*2),grade=(.96,.98,1.02))
    head=y+190*k-165*SC*k*qy+22                             # where the pedestal rests on the hood
    if 11.1<=g<11.62:u=io(span(g,11.1,11.62));p=(lerp(1300,930,u),lerp(760,930,u),-25*(1-u))
    elif 11.62<=g<11.9:u=span(g,11.62,11.9)**2;p=(lerp(930,700,u),lerp(930,-80,u),120*u)
    elif 11.9<=g<bonk:u=span(g,11.9,bonk)**2;p=(x,lerp(-60,head,u),0)
    elif hit:p=(x,head,9*q*math.sin((g-bonk)*30)-6)
    else:p=None
    if p:PS=205/PED['img'].shape[0];draw(f,PED,C,p[0],p[1],PS,rot=p[2]);sign(f,C,p[0],p[1],PS,rot=p[2])
    ring(f,C,540,head-40,(g-bonk)/.22)
    h=1-span(g,bonk,bonk+.1) if hit else 0             # impact flash hides the pose change
    if h>0:f=cv2.addWeighted(f,1-.6*h,np.full_like(f,255),.6*h,0)
    return f
# ---------- captions: one white word, baseline at 71% ----------
WORDS=("زرّ أحمر مكتوب عليه لا تضغط! وخطّاف؟ طبعاً ضغط ولا شي صار قال مقلب! وفتح الشبّاك الأرض صارت تحته! طيّر العمارة كلها! طيّب وين زرّ الرجوع؟").split()
TIMES=[0,.3,.7,1.16,1.34,1.78,2.28,3.06,3.64,3.98,4.56,4.7,5.0,5.54,5.96,6.62,7.14,8.0,8.46,8.84,9.44,9.9,10.3,11.12,11.42,11.6]
assert len(WORDS)==len(TIMES)==26
FONT=ImageFont.truetype('Lalezar-arabic.ttf',132,layout_engine=ImageFont.Layout.RAQM)
CAP={}
def caption(f,t):
    i=0
    for j,s in enumerate(TIMES):
        if t>=s:i=j
    if t>TIMES[-1]+.75:return
    if i not in CAP:
        im=Image.new('RGBA',(900,340),(0,0,0,0));d=ImageDraw.Draw(im)
        d.text((450,230),WORDS[i],font=FONT,anchor='ms',direction='rtl',fill=(255,255,255,255),stroke_width=7,stroke_fill=(20,16,28,255))
        a=np.array(im)[...,[2,1,0,3]];CAP[i]=dict(img=a,ax=450,ay=230)
    s=1+.12*max(0,1-(t-TIMES[i])/.1)
    draw(f,CAP[i],np.eye(3),540,int(H*.71),s,grade=(1,1,1))
SIGN=make_sign()
CUTS=[(2.28,shot2),(3.98,shot3),(5.0,shot4),(5.96,shot5),(7.14,shot6),(8.84,shot7),(10.3,shot8)]
def scene(t):
    fn,s=shot1,0
    for c,g in CUTS:
        if t>=c-1e-6:fn,s=g,c
    return fn(t-s)
def frame(t):
    f=scene(t)
    for c in (5.0,7.14):                               # whip pans
        u=t-c
        if abs(u)<.11:
            a=1-abs(u)/.11;dx=(-1 if u<0 else 1)*int(420*a*a)*(1)
            f=cv2.warpAffine(f,np.float32([[1,0,dx if u<0 else -dx]]+[[0,1,0]]),(W,H),borderMode=cv2.BORDER_REFLECT)
            f=cv2.blur(f,(int(1+180*a),1))
    f=np.clip(f*np.float32((.97,1.0,1.025))+np.float32((3,2,4)),0,255).astype(np.uint8)   # warm haze
    caption(f,t);return f
if __name__=='__main__':
    if sys.argv[1]=='stills':
        ims=[cv2.resize(frame(float(a)),(360,640),interpolation=cv2.INTER_AREA) for a in sys.argv[3:]]
        for a,im in zip(sys.argv[3:],ims):cv2.putText(im,a,(6,632),0,.6,(0,255,255),2)
        while len(ims)%6:ims.append(np.zeros_like(ims[0]))
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(ims[i:i+6]) for i in range(0,len(ims),6)]))
    else:
        for i in range(int(sys.argv[3]),int(sys.argv[4])):cv2.imwrite(f'{sys.argv[2]}/{i:05d}.jpg',frame(i/FPS),[cv2.IMWRITE_JPEG_QUALITY,95])
