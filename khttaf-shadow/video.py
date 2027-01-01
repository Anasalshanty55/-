# "الظل يمشي قبل صاحبه": existing ChatGPT drawings, code moves them and draws the shadows and props.
# usage: shadow = ./video.py check | stills out.jpg T.. | render DIR
import os,sys,json,math,re,subprocess,importlib.util,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__));R0=D+'/..';T_=R0+'/khttaf-test-roblox';SN=R0+'/khttaf-sneeze'
sys.path.append(R0+'/khttaf-roblox-30s')
_s=importlib.util.spec_from_file_location('rb',R0+'/khttaf-roblox-30s/video.py');V=importlib.util.module_from_spec(_s);sys.modules['rb']=V;_s.loader.exec_module(V)
from rb import P,who,G_of,skeleton,M,blit,prem,clamp,span,io,lerp,kf,step,bump,walk,tr
W,H,FPS,DUR=1080,1920,30,36.0
TAU=2*math.pi;G=1215
# ---------- cast ----------
load=lambda p:prem(cv2.imread(p,-1))
FR,GU,KH=V.FR,V.GU,V.KH
TH=V.Rig(.5,[load(D+'/parts/th_head.png')],*[load(f'{D}/parts/th_{n}.png') for n in ('torso','arm_near','arm_far','leg_near','leg_far')])
TH.th=TH.torso.shape[0]*.9
def height(R):
    f=np.zeros((H,W,3),np.uint8);who(f,np.eye(3),R,P(x=540,g=1700,shadow=False))
    return 1700-np.nonzero(f.sum(2).max(1)>30)[0][0]
KH.K*=540/height(KH)
for R,r in ((FR,.93),(GU,.92),(TH,.9)):R.K*=r*540/height(R)
def eyes_shut(img,eyes,rx,ry):
    o=img.copy()
    for x,y in eyes:
        skin=tuple(float(c) for c in o[y+ry+7,x][:3])+(255.,)
        cv2.ellipse(o,(x,y),(rx+3,ry+3),0,0,360,skin,-1,cv2.LINE_AA)
        cv2.ellipse(o,(x,y+2),(rx+1,6),0,10,170,(25,30,45,255),5,cv2.LINE_AA)
    return o
FR.head=list(FR.head)+[eyes_shut(FR.head[3],[(215,182),(266,182)],10,19),eyes_shut(FR.head[0],[(209,182),(264,185)],10,19)]
GU.head=list(GU.head)+[eyes_shut(GU.head[0],[(179,195),(228,195)],12,16)]
def blinking(t,seed):return (t+seed*.77)%(2.3+.23*(seed%4))<.11
def alive(q,t,seed=0,amp=1.0):                    # breathing, sway, arm drift: nobody ever freezes
    w=t*TAU
    q['sq']*=1+.011*amp*math.sin(w*.8+seed);q['head']+=2.6*amp*math.sin(w*.47+seed*2)
    q['an']+=4*amp*math.sin(w*.55+seed);q['af']+=-4*amp*math.sin(w*.55+seed+.6);q['lean']+=1.5*amp*math.sin(w*.39+seed)
    return q
def pose(**kw):return P(**{**dict(x=540,g=G,face=V.NEU,lx=46,shadow=False),**kw})
def contact(f,C,x,g,rx=100,a=.38):V.v.shadow(f,C,x,g-4,rx,rx*.17,a)
def man(f,C,R,q,t,seed=0,patch=True):             # a living person
    if patch:contact(f,C,q['x'],q['g'],95*q['s'])
    if R is KH and blinking(t,1) and q['face'] in (V.NEU,V.WORRY,V.SURP):q['face']=V.BLINK
    if R is FR and blinking(t,2):q['face']={3:4,0:5}.get(q['face'],q['face'])
    if R is GU and blinking(t,3) and q['face']==0:q['face']=4
    who(f,C,R,q)
def run(R,q,d,sa=.52,high=.17):                   # like walk(): stance foot pinned, longer stride, arms bounded
    L=R.L;sl=2*L*sa*R.K*q['s'];p=d/sl+.5;u=p%1;even=int(p)%2==0
    st=math.degrees(math.asin(sa*(1-2*u)));sw=math.degrees(math.asin(-sa+2*sa*io(u)));li=high*L*math.sin(math.pi*u)
    q['ln'],q['lf'],q['liftn'],q['liftf']=(st,sw,0,li) if even else (sw,st,li,0)
    q['an']+=-1.8*q['ln'];q['af']+=1.8*q['ln'];q['lean']+=11+3*math.sin(TAU*u);q['head']+=-6+5*math.sin(TAU*u-1.4);q['hy']+=7*math.sin(TAU*u-1.0)
    q['lift']+=16*math.sin(math.pi*u)
    return q
def hand(R,q,far=False):
    sh=skeleton(R,q)[2 if far else 1];img=R.armF if far else R.armN;a=q['af'] if far else q['an']
    return (G_of(R,q)@M(sh[0],sh[1],img.shape[1]/2,min(img.shape[:2])*.4,a)@(img.shape[1]/2,img.shape[0]-22,1))[:2]
def headM(R,q):                                   # head image -> world, same transform who() uses
    hip=skeleton(R,q)[0];head=R.head[0];hh,hw=head.shape[:2]
    neck=tr(hip,q['lean'],0 if R.ball else R.th*.02,-R.th*.9)
    return G_of(R,q)@M(neck[0]+q['hx'],neck[1]+q['hy'],hw/2,hh*(.9 if R.ball else .88),-(q['lean']*.35+q['head'])),hw,hh
def headpt(R,q,dx=0,dy=0):                        # point relative to the head centre, head-image pixels
    A,hw,hh=headM(R,q);return (A@(hw/2+dx,hh*.5+dy,1))[:2]
# ---------- the living shadow ----------
def _mask_blit(m,A,img,grade=None):
    h,w=img.shape[:2];q=A[:2]@np.array([[0,w,0,w],[0,0,h,h],[1,1,1,1]])
    x0,y0=max(0,int(q[0].min())),max(0,int(q[1].min()));x1,y1=min(W,int(q[0].max())+2),min(H,int(q[1].max())+2)
    if x1<=x0 or y1<=y0:return
    B=A[:2].copy();B[:,2]-=(x0,y0);o=cv2.warpAffine(img[...,3],B,(x1-x0,y1-y0))
    d=m[y0:y1,x0:x1];np.maximum(d,o.astype(np.uint8),out=d)
def masks(C,R,q):                                 # silhouette of the whole rig, and of the near arm alone
    m=np.zeros((H,W),np.uint8);a=np.zeros((H,W),np.uint8);old=V.blit
    def mb(f,A,img,grade=None):
        _mask_blit(f,A,img)
        if img is R.armN:_mask_blit(a,A,img)
    V.blit=mb
    try:who(m,C,R,{**q,'shadow':False})
    finally:V.blit=old
    return m,a
def paint(f,x0,y0,mask,col,a=1.0):                # blend a colour through a mask placed at x0,y0
    h,w=mask.shape[:2];d=f[y0:y0+h,x0:x0+w];m=mask.astype(np.float32)[...,None]/255*a
    d[:]=np.clip(d*(1-m)+np.asarray(col,np.float32)*m,0,255).astype(np.uint8)
def bbox(m,pad=30):
    x,y,w,h=cv2.boundingRect(m)
    if not w:return None
    return max(0,x-pad),max(0,y-pad),min(W,x+w+pad),min(H,y+h+pad)
def cast(f,C,m,gx,gy,a=.5,col=(70,25,45)):        # flattened silhouette lying on the floor behind the feet
    p=C@(gx,gy,1)
    A=np.float32([[1,-.55,.55*p[1]],[0,-.24,1.24*p[1]]])
    n=cv2.GaussianBlur(cv2.warpAffine(m,A,(W,H)),(0,0),5);b=bbox(n)
    if b:paint(f,b[0],b[1],n[b[1]:b[3],b[0]:b[2]],col,a)
def silhouette(f,mask,t,arm=None,alpha=.86,seed=0):
    b=bbox(mask)
    if not b:return
    x0,y0,x1,y1=b;m=mask[y0:y1,x0:x1];h,w=m.shape
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    dx=(3.2*np.sin((yy+y0)*.045+t*7+seed)+1.4*np.sin((yy+y0)*.11-t*11)).astype(np.float32)
    wob=lambda i:cv2.remap(i,xx+dx,yy,cv2.INTER_LINEAR)
    m=wob(m);soft=cv2.GaussianBlur(m,(0,0),1.6)
    halo=cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9),np.uint8)),(0,0),7)
    paint(f,x0,y0,cv2.subtract(halo,soft),(255,190,175),.55)          # thin pale glow: reads on any wall
    g=np.linspace(0,1,h)[:,None,None]
    col=np.float32((178,78,104))*(1-g)+np.float32((112,34,56))*g       # violet to deep blue, one colour, no detail
    paint(f,x0,y0,soft,np.broadcast_to(col,(h,w,3)),alpha)
    rim=cv2.subtract(soft,cv2.erode(soft,np.ones((7,7),np.uint8)))
    paint(f,x0,y0,rim,(255,212,205),.85)
    if arm is not None:                                               # outline the near arm so gestures read
        am=wob(arm[y0:y1,x0:x1])
        paint(f,x0,y0,cv2.subtract(am,cv2.erode(am,np.ones((9,9),np.uint8))),(255,200,190),.75)
def poly(f,A,pts,col):
    p=(A[:2]@np.vstack([np.array(pts,float).T,np.ones(len(pts))])).T
    cv2.fillPoly(f,[np.int32(np.round(p*8))],col,cv2.LINE_AA,3)
def oval(cx,cy,rx,ry,a0=0,a1=360,n=24):return [(cx+rx*math.cos(math.radians(a)),cy+ry*math.sin(math.radians(a))) for a in np.linspace(a0,a1,n)]
WHITE=(255,250,248)
def shadow_face(f,C,q,t,mood,mouth):
    A,hw,hh=headM(KH,q);A=C@A;cx,cy=hw/2+q['lx']*.8,hh*.49+q['ly']
    if mood=='open' and blinking(t,4):mood='shut'
    for s in (-1,1):
        x=cx+s*48
        if mood=='open':poly(f,A,oval(x,cy,23,33),WHITE)
        elif mood=='shut':poly(f,A,oval(x,cy+8,25,6),WHITE)
        elif mood=='happy':poly(f,A,oval(x,cy+12,29,30,180,360)+oval(x,cy+16,15,14,360,180),WHITE)
        elif mood=='sad':poly(f,A,[(x-23,cy+2-16*s),(x+23,cy+2+16*s)]+oval(x,cy+12,23,25,10,170),WHITE)
        elif mood=='sly':poly(f,A,[(x-25,cy-4),(x+25,cy-4)]+oval(x,cy-4,25,30,0,180),WHITE)
    my=cy+66
    if mouth=='smile':poly(f,A,oval(cx,my-6,42,30,15,165)+oval(cx,my-2,30,12,165,15),WHITE)
    elif mouth=='o':poly(f,A,oval(cx,my+4,20,24),WHITE)
    elif mouth=='sad':poly(f,A,oval(cx,my+18,32,18,200,340)+oval(cx,my+26,26,14,340,200),WHITE)
    elif mouth=='chew':poly(f,A,oval(cx+5*math.sin(t*17),my,26,6+8*abs(math.sin(t*15))),WHITE)
    elif mouth=='lick':
        poly(f,A,oval(cx,my-8,38,24,10,170),WHITE);poly(f,A,oval(cx+24*math.sin(t*13),my+12,14,17),(150,130,255))
def shade(f,C,R,q,t,mood='open',mouth=None,alpha=.86,floor=True,clip=None,front_only=False):
    """a living shadow: the same rig as a translucent silhouette; KHTTAF's has eyes"""
    m,arm=masks(C,R,q)
    if clip is not None:m[clip:]=0;arm[clip:]=0
    if floor:cast(f,C,m,q['x'],q['g'],.42)
    if front_only:silhouette(f,arm,t,None,alpha,1)
    else:silhouette(f,m,t,arm,alpha)
    if R is KH and mood and not front_only:shadow_face(f,C,q,t,mood,mouth)
def tether(f,C,t,a,b,al=.55):                     # the floor ribbon that ties a shadow to its owner
    (ax,ay),(bx,by)=a,b;u=np.linspace(0,1,24)
    xs=ax+(bx-ax)*u;ys=ay+(by-ay)*u+26*np.sin(math.pi*u)+5*np.sin(u*14-t*9);w=15-7*np.sin(math.pi*u)
    pts=np.r_[np.c_[xs,ys-w*.5],np.c_[xs,ys+w*.5][::-1]]
    m=np.zeros((H,W),np.uint8);poly(m,C,pts,255);m=cv2.GaussianBlur(m,(0,0),3);paint(f,0,0,m,(80,28,48),al)
def owner_cast(f,C,R,q,a=.55):                    # a normal person's ordinary ground shadow, long and obvious
    m,_=masks(C,R,q);cast(f,C,m,q['x'],q['g'],a,(55,28,30))
# ---------- single-drawing townspeople ----------
CR={n:load(f'{SN}/parts/crowd_{n}.png') for n in ('oldman','woman','baker','boy','girl','glasses')}
CRH={'oldman':440,'woman':425,'baker':470,'boy':380,'girl':385,'glasses':465}
def person(f,C,name,x,g,t,seed,h=None,flip=False,long=False):
    img=CR[name];ih,iw=img.shape[:2];k=(h or CRH[name])/ih
    pad=40;im=cv2.copyMakeBorder(img,0,0,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0))
    yy,xx=np.mgrid[0:ih,0:iw+2*pad].astype(np.float32);up=((ih-yy)/ih)**1.7
    amp=(11*math.sin(t*2.6+seed*1.9)+5*math.sin(t*5.1+seed))/max(k,.1)*.8
    im=cv2.remap(im,xx-(amp*up).astype(np.float32),yy,cv2.INTER_LINEAR)
    if flip:im=im[:,::-1]
    A=C@M(x,g,im.shape[1]/2,ih,0,k,k*(1+.012*math.sin(t*5+seed)))
    contact(f,C,x,g,(h or CRH[name])*.18,.35)
    if long:
        m=np.zeros((H,W),np.uint8);_mask_blit(m,A,im);cast(f,C,m,x,g,.5,(55,28,30))
    blit(f,A,im)
# ---------- plates ----------
def cover(p,s=1.0,dy=0,flip=False):
    i,T=V.cover(p)
    if flip:i=i[:,::-1]
    return i,np.array([[s,0,540*(1-s)],[0,s,960*(1-s)+dy],[0,0,1.]])@T
SQ=cover(T_+'/plates/sq.png');SQF=cover(T_+'/plates/sq.png',1.06,0,True)
MARK=cover(SN+'/plates/market.png');ROOM=cover(R0+'/khttaf-roblox-30s/plates/room.png')
def bg(pl,C,blur=0):return V.bg(pl,C,blur)
def cam(z,cx=540,cy=960,shake=0,t=0,at=None):
    a=shake*math.exp(-(t-at)*7) if at is not None and t>=at else 0
    return V.v.cam(z,cx,cy,(a*math.sin(t*95),a*math.cos(t*83)))
def drift(t,a,b,z0,z1,x0,x1,cy=960,**kw):
    u=span(t,a,b);return cam(lerp(z0,z1,u),lerp(x0,x1,u),cy,t=t,**kw)
def pt(C,x,y):p=C@(x,y,1);return float(p[0]),float(p[1])
# ---------- code-drawn props: blocky, shaded, outlined ----------
LINE=(28,30,52)
def block(f,C,x0,y0,x1,y1,col,dx=16,dy=-12,th=3.5):
    """lit box: front face, brighter top, darker right side (light from the upper left)"""
    c=np.array(col,float)
    def q(pts,k):
        poly(f,C,pts,tuple(float(v) for v in np.clip(c*k,0,255)))
        p=np.int32([pt(C,*p) for p in pts]);cv2.polylines(f,[p],True,LINE,max(1,int(th*C[0,0])),cv2.LINE_AA)
    q([(x0,y0),(x0+dx,y0+dy),(x1+dx,y0+dy),(x1,y0)],1.22)
    q([(x1,y0),(x1+dx,y0+dy),(x1+dx,y1+dy),(x1,y1)],.68)
    q([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],1.0)
    poly(f,C,[(x0+4,y0+4),(x1-4,y0+4),(x1-4,y0+9),(x0+4,y0+9)],tuple(float(v) for v in np.clip(c*1.14,0,255)))
def sprite(w,h,draw):
    s=4;im=Image.new('RGBA',(w*s,h*s),(0,0,0,0));draw(ImageDraw.Draw(im),s)
    return prem(np.array(im.resize((w,h),Image.LANCZOS))[...,[2,1,0,3]].copy())
def _bread(d,s):
    R=lambda b,c,r,o=True:d.rounded_rectangle([v*s for v in b],r*s,fill=c,outline=(70,38,16,255) if o else None,width=3*s)
    R((4,16,136,66),(190,116,48,255),24);R((10,14,130,46),(232,166,76,255),16,False);R((20,18,112,28),(250,204,122,255),5,False)
    for x in (34,64,94):d.line([(x*s,22*s),((x+16)*s,44*s)],fill=(255,226,160,255),width=6*s);d.line([((x+5)*s,21*s),((x+21)*s,43*s)],fill=(150,86,34,255),width=3*s)
BREAD=sprite(140,72,_bread)
def _fork(d,s):
    c=(214,220,228,255);o=(80,88,100,255)
    d.rounded_rectangle([9*s,30*s,19*s,98*s],3*s,fill=c,outline=o,width=2*s)
    d.rounded_rectangle([2*s,24*s,26*s,42*s],4*s,fill=c,outline=o,width=2*s)
    for x in (2,11,20):d.rounded_rectangle([x*s,2*s,(x+6)*s,30*s],2*s,fill=c,outline=o,width=2*s)
FORK=sprite(30,100,_fork)
def _barrel(d,s):
    o=(45,24,12,255)
    d.ellipse([4*s,4*s,176*s,176*s],fill=(118,66,30,255),outline=o,width=5*s)
    d.ellipse([18*s,18*s,162*s,162*s],fill=(182,112,52,255),outline=(90,92,104,255),width=11*s)
    for x in (52,90,128):
        h=math.sqrt(max(0,68**2-(x-90)**2));d.line([(x*s,(90-h)*s),(x*s,(90+h)*s)],fill=(96,52,22,255),width=5*s)
    d.arc([30*s,30*s,150*s,150*s],190,285,fill=(238,190,120,255),width=10*s)
    for a in range(0,360,60):
        x,y=90+68*math.cos(math.radians(a+15)),90+68*math.sin(math.radians(a+15))
        d.ellipse([(x-5)*s,(y-5)*s,(x+5)*s,(y+5)*s],fill=(220,224,232,255),outline=o,width=s)
BARREL=sprite(180,180,_barrel)
def _ball(d,s):                                   # plain unbranded football
    o=(30,30,40,255);d.ellipse([3*s,3*s,117*s,117*s],fill=(205,210,222,255),outline=o,width=4*s)
    d.ellipse([10*s,8*s,100*s,98*s],fill=(248,250,255,255))
    def pent(cx,cy,r,a):d.polygon([((cx+r*math.cos(a+i*TAU/5))*s,(cy+r*math.sin(a+i*TAU/5))*s) for i in range(5)],fill=(38,40,52,255),outline=o)
    pent(60,60,19,-math.pi/2)
    for i in range(5):
        a=-math.pi/2+i*TAU/5;pent(60+48*math.cos(a),60+48*math.sin(a),11,a+math.pi);d.line([((60+19*math.cos(a))*s,(60+19*math.sin(a))*s),((60+38*math.cos(a))*s,(60+38*math.sin(a))*s)],fill=o,width=3*s)
    d.ellipse([30*s,18*s,52*s,32*s],fill=(255,255,255,255))
    d.ellipse([3*s,3*s,117*s,117*s],outline=o,width=4*s)
BALL=sprite(120,120,_ball)
def prop(f,C,img,x,y,h,deg=0,ax=.5,ay=.5):
    k=h/img.shape[0];blit(f,C@M(x,y,img.shape[1]*ax,img.shape[0]*ay,deg,k,k),img)
def star(f,C,x,y,r,a):
    p=[(x+(r if i%2==0 else r*.45)*math.cos(a+i*math.pi/5),y+(r if i%2==0 else r*.45)*math.sin(a+i*math.pi/5)) for i in range(10)]
    poly(f,C,p,(60,215,255));cv2.polylines(f,[np.int32([pt(C,*q) for q in p])],True,(20,110,190),3,cv2.LINE_AA)
def stars(f,C,t,x,y,a,b):
    if a<=t<b:
        for i in range(3):
            an=t*6+i*TAU/3;star(f,C,x+110*math.cos(an),y+28*math.sin(an),24,t*3+i)
RN=np.random.default_rng(3).random((400,6))
def cube(o,x,y,s,an,col):
    pts=np.float32([[x+s*math.cos(an+j*math.pi/2+.79),y+s*math.sin(an+j*math.pi/2+.79)] for j in range(4)]).astype(np.int32)
    cv2.fillConvexPoly(o,pts,col,cv2.LINE_AA);cv2.polylines(o,[pts],True,tuple(int(c*.72) for c in col),max(1,int(s*.12)),cv2.LINE_AA)
def dust(f,C,t,at,x,y,size=150,seed=0,n=26,life=.55,col=(214,228,240)):
    age=t-at
    if not 0<=age<life:return
    o=f.copy();u=age/life;e=1-(1-u)**3
    for i in range(n):
        p=RN[(i+seed*41)%400];a=math.pi+p[0]*math.pi;r=size*(.3+p[1])*(.25+.75*e)
        px,py=pt(C,x+r*math.cos(a)*1.2,y+r*.45*math.sin(a))
        cube(o,px,py,size*(.08+.09*p[3])*(1-.6*u),p[4]*TAU+age*3,col)
    a=1 if u<.45 else (1-u)/.55
    cv2.addWeighted(o,a,f,1-a,0,f)
def table(f,C,x,crumbs=True,crumb_at=None):
    contact(f,C,x,G+6,170,.4);wood=(44,96,168);top=G-178
    for lx in (x-122,x+96):block(f,C,lx,top+22,lx+28,G,(36,78,138),12,-9)
    block(f,C,x-150,top,x+136,top+34,wood,22,-18)
    py=top-8
    poly(f,C,oval(x,py+3,82,17),(120,110,110));poly(f,C,oval(x,py-2,80,16),(250,246,240));poly(f,C,oval(x,py-1,54,10),(222,214,208))
    cv2.polylines(f,[np.int32([pt(C,*p) for p in oval(x,py-2,80,16)])],True,LINE,3,cv2.LINE_AA)
    for i in range(9 if crumbs else 0):
        p=RN[i+70];block(f,C,x-48+96*p[0],py-5+7*p[1],x-48+96*p[0]+9,py+2+7*p[1],(60,140,210),4,-3,1.5)
def bench(f,C,x):
    contact(f,C,x,G+4,150,.4)
    for lx in (x-110,x+82):block(f,C,lx,G-92,lx+28,G,(74,62,66),10,-8)
    block(f,C,x-130,G-118,x+126,G-88,(52,108,176),18,-14)
def stall(f,C,x,g):                               # bread counter in the market
    contact(f,C,x,g+6,210,.4)
    block(f,C,x-170,g-170,x+150,g,(52,104,176),24,-18)
    for i in range(4):block(f,C,x-150+i*76,g-140,x-150+i*76+56,g-30,(44,90,156),6,-4,2)
    block(f,C,x-184,g-188,x+164,g-166,(70,140,214),24,-18)
    for i,(dx,dy) in enumerate(((-110,0),(-20,-2),(75,1),(-62,-42),(30,-44))):prop(f,C,BREAD,x+dx,g-218+dy,70,(-6,4,-3,7,-8)[i])
def lamp(f,C,x,g,t):
    p=pt(C,x+92,g-545);pool=np.zeros((H//4,W//4),np.float32)
    cv2.ellipse(pool,(int(pt(C,x+110,g)[0]/4),int(pt(C,x+110,g)[1]/4)),(100,26),0,0,360,.75,-1)
    yy,xx=np.mgrid[0:H//4,0:W//4];pool+=.8*np.exp(-(((xx*4-p[0])**2+(yy*4-p[1])**2)/150**2))
    pool=cv2.resize(cv2.GaussianBlur(pool,(0,0),9),(W,H))[...,None]*(1+.03*math.sin(t*9))
    f[:]=np.clip(f+pool*np.float32((50,130,190)),0,255).astype(np.uint8)
    contact(f,C,x,g,70,.5)
    block(f,C,x-34,g-34,x+26,g,(66,54,58));block(f,C,x-14,g-600,x+8,g-30,(70,58,64),8,-6)
    block(f,C,x-14,g-610,x+110,g-590,(70,58,64),8,-6);block(f,C,x+62,g-590,x+122,g-520,(110,215,255),10,-8)
    block(f,C,x+54,g-606,x+130,g-588,(60,50,56),12,-8)
def door(f,C,x,base,open_):
    w,h=240,590
    block(f,C,x-w/2-22,base-h-26,x+w/2+22,base,(40,74,130),14,-10)
    poly(f,C,[(x-w/2,base-h),(x+w/2,base-h),(x+w/2,base),(x-w/2,base)],(66,30,26))
    for i in range(14):
        p=RN[i+120];poly(f,C,oval(x-w/2+20+p[0]*(w-40),base-h+30+p[1]*h*.5,3,3),(230,215,210))
    dw=w*(1-.86*io(open_))
    block(f,C,x-w/2,base-h,x-w/2+dw,base,(52,112,190),6,-4)
    for y0 in (base-h+40,base-h+300):block(f,C,x-w/2+dw*.14,y0,x-w/2+dw*.86,y0+210,(46,98,170),4,-3,2)
    block(f,C,x-w/2+dw*.74,base-300,x-w/2+dw*.74+dw*.1,base-276,(60,190,245),4,-3,2)
PITW=170
def pit(f,C,x):
    poly(f,C,[(x-PITW,G-52),(x+PITW,G-52),(x+PITW+26,G+54),(x-PITW-26,G+54)],(18,10,20))
    poly(f,C,[(x-PITW,G-52),(x+PITW,G-52),(x+PITW-26,G-2),(x-PITW+26,G-2)],(52,76,112))
    poly(f,C,[(x-PITW,G-52),(x-PITW+26,G-2),(x-PITW+4,G+50),(x-PITW-26,G+54)],(40,58,88))
    poly(f,C,[(x+PITW,G-52),(x+PITW-26,G-2),(x+PITW-4,G+50),(x+PITW+26,G+54)],(32,46,72))
    for yy in (G-34,G-18):cv2.line(f,*[tuple(int(v) for v in pt(C,x+k*(PITW-14),yy)) for k in (-1,1)],(34,50,80),3,cv2.LINE_AA)
    cv2.polylines(f,[np.int32([pt(C,*q) for q in ((x-PITW,G-52),(x+PITW,G-52),(x+PITW+26,G+54),(x-PITW-26,G+54))])],True,LINE,5,cv2.LINE_AA)
    for i in range(16):                           # broken paving around the rim
        p=RN[i+40];side=i%4
        bx=x-PITW-30+(i//2)*50 if side<2 else (x-PITW-54 if side==2 else x+PITW+24)
        by=(G-66 if side==0 else G+54) if side<2 else G-42+p[1]*80
        block(f,C,bx,by,bx+24+14*p[0],by+12,(122,162,204),9,-7,2)
def front_clip(f,clean,C,x,y):                    # hide whatever dropped below the pit's front lip
    m=np.zeros((H,W),np.uint8);poly(m,C,[(x-PITW-90,y),(x+PITW+90,y),(x+PITW+90,y+620),(x-PITW-90,y+620)],255)
    f[m>0]=clean[m>0]
def sweat(f,C,t,x,y,seed=0):
    for i in range(3):
        u=(t*1.6+i/3+seed)%1;px,py=x-40-70*u,y-40*math.sin(math.pi*u)+60*u*u
        poly(f,C,oval(px,py,9*(1-u)+3,14*(1-u)+4),(255,214,150));poly(f,C,oval(px-2,py-2,3,5),(255,250,240))
def note(f,C,x,y,s=1.0):
    for o,col,th in ((3,LINE,9),(0,(90,230,255),6)):
        a=pt(C,x+o,y+o);b=pt(C,x+o,y-52*s+o);c=pt(C,x+24*s+o,y-42*s+o)
        cv2.line(f,(int(a[0]),int(a[1])),(int(b[0]),int(b[1])),col,th,cv2.LINE_AA);cv2.line(f,(int(b[0]),int(b[1])),(int(c[0]),int(c[1])),col,th,cv2.LINE_AA)
        cv2.ellipse(f,(int(a[0]-9),int(a[1])),(13,10),-20,0,360,col,-1,cv2.LINE_AA)
def tune(f,C,t,x,y):                              # he whistles and sees nothing
    for i in range(2):
        u=(t*.9+i*.5)%1;note(f,C,x+60+70*u+12*math.sin(u*9),y-150*u-40,.7+.3*u)
# ---------- timeline ----------
VOICE=D+'/audio/voice.wav'
INS=[(12.05,1.2),(14.1,.4),(15.2,.4),(16.35,.4),(17.85,.7),(18.95,1.0),(20.4,1.1),(21.7,.8),(23.85,.8)]   # pauses added at silences
def TM(t):return t+sum(d for c,d in INS if t>=c)
CUTS=[0,2.5,4.5,6.9,9.3,11.9,13.5,15.85,17.35,18.85,21.1,21.9,24.0,26.1,27.9,29.1,30.85,32.2,33.9]
SH=550                                            # shadows run a hair taller than the owner
def kh(**kw):return pose(**kw)
def sh(**kw):return pose(**{**dict(s=1.02,ln=13,lf=-13),**kw})
# 1: the shadow sprints in, KHTTAF pants behind
def s01(t):
    C=drift(t,0,2.5,1.04,1.08,500,660,990);f=bg(SQ,C)
    person(f,C,'woman',905,1075,t,2,h=290)
    d=170*t;qs=run(KH,sh(x=505+d,g=G+8),d+60);qs['x']=505+d*1.0
    e=150*t;q=run(KH,kh(x=215+e,face=V.EFF,lx=55),e,.40,.12);q['lean']+=10;q['head']+=8*math.sin(t*13);q['sq']*=1+.02*math.sin(t*13)
    tether(f,C,t,(q['x'],G),(qs['x']-30,G+8))
    shade(f,C,KH,qs,t,'happy','smile');man(f,C,KH,q,t)
    sweat(f,C,t,*headpt(KH,q,-110,-60))
    for i in range(5):                            # speed lines behind the shadow
        y=760+i*95+10*math.sin(t*9+i);x=qs['x']-175-40*((t*5+i*.37)%1)
        cv2.line(f,(int(pt(C,x,y)[0]),int(pt(C,x,y)[1])),(int(pt(C,x-75,y)[0]),int(pt(C,x-75,y)[1])),(255,246,240),5,cv2.LINE_AA)
    return f
# 2: the market queue
def s02(t):
    C=drift(t,2.5,4.5,1.12,1.06,600,520,975);f=bg(MARK,C)
    person(f,C,'baker',935,1120,t,3,h=400,flip=True)
    stall(f,C,905,1190)
    person(f,C,'girl',235,1200,t,6,h=320)
    qs=alive(sh(x=625,an=62,af=46,lx=50),t,2);qs['head']+=6*math.sin(t*5);qs['hy']+=5*math.sin(t*8)
    d=330*span(t,2.65,3.7);q=pose(x=40+d,face=3,an=0)
    if t<3.7:run(FR,q,d,.42,.12)
    else:alive(q,t,1);u=span(t,3.7,3.95);q['face']=2;q['an']+=74*u+10*math.sin(t*15)*u;q['af']-=30*u;q['lean']+=9*u;q['hx']+=7*math.sin(t*14)*u*(t<4.4);q['sq']*=1+.03*bump(t,3.7,3.95)
    tether(f,C,t,(q['x'],G),(qs['x']-40,G))
    shade(f,C,FR,qs,t)
    hd=hand(FR,qs);prop(f,C,BREAD,hd[0]+22,hd[1]-18,94,-14+4*math.sin(t*5))
    man(f,C,FR,q,t)
    if t>3.75:
        x,y=headpt(FR,q,40,-200)
        for i,a in enumerate((-2.2,-1.6,-1.0)):
            cv2.line(f,tuple(int(v) for v in pt(C,x+30*math.cos(a),y+30*math.sin(a))),tuple(int(v) for v in pt(C,x+70*math.cos(a),y+70*math.sin(a))),(50,60,235),9,cv2.LINE_AA)
    return f
# 3: the guard's shadow has the thief
def thief_q(t,x,lift):
    q=pose(x=x,lift=lift,f=-1,an=40+55*math.sin(t*17),af=30+55*math.sin(t*17+2.4),ln=34*math.sin(t*15),lf=-34*math.sin(t*15),
           tilt=7*math.sin(t*11),head=9*math.sin(t*13),lean=-6+5*math.sin(t*9))
    return q
def s03(t):
    C=drift(t,4.5,6.9,1.05,1.13,540,500,975,shake=10,at=4.6);f=bg(SQ,C)
    person(f,C,'oldman',150,1060,t,5,h=300)
    gs=alive(sh(x=800,s=1.17,f=-1,an=104+5*math.sin(t*17),af=62,lean=-4+3*math.sin(t*17),face=0),t,3)
    th=thief_q(t,650,48+10*math.sin(t*8.5))
    d=300*span(t,5.15,6.25);q=pose(x=-40+d,face=3)
    if t<6.25:run(GU,q,d,.40,.12);q['lean']+=7
    else:
        u=span(t,6.25,6.45);alive(q,t,3);q['lean']+=30*u+5*math.sin(t*12);q['head']+=12*u+6*math.sin(t*12);q['an']+=8*u;q['sq']*=1+.035*math.sin(t*12)
    tether(f,C,t,(q['x'],G),(gs['x']+30,G))
    shade(f,C,GU,gs,t)
    contact(f,C,th['x'],G,80,.3);man(f,C,TH,th,t,patch=False)
    shade(f,C,GU,gs,t,floor=False,front_only=True,alpha=.94)
    man(f,C,GU,q,t);sweat(f,C,t,*headpt(GU,q,-90,-40),seed=.4)
    return f
# 4 / 17 / 18: dinner. Same framing both times.
TX=545
def mouth_angle(q):                               # arm angle that brings the shadow's hand to its mouth
    m=headpt(KH,q,q['lx']*.8,75)
    return min(range(40,176,3),key=lambda a:math.dist(hand(KH,{**q,'an':a}),m))
def s04(t):
    C=drift(t,6.9,9.3,1.06,1.12,545,545,975);f=bg(ROOM,C)
    door(f,C,905,1105,0)
    qs=alive(sh(x=790,f=-1,lx=40),t,2,.6);wipe=io(span(t,7.5,7.8));a=mouth_angle(qs)
    qs['an']=lerp(qs['an'],a+9*math.sin(t*10),wipe);qs['head']+=5*math.sin(t*10)*wipe;qs['sq']*=1+.02*math.sin(t*6)
    q=alive(kh(x=285,face=V.NEU,an=76,af=10),t,0,.7)
    if t>7.75:
        u=span(t,7.75,7.95);q['face']=V.SHOCK;q['lean']-=10*u;q['head']-=7*u;q['an']+=16*u;q['af']-=38*u;q['hy']-=14*bump(t,7.75,8.1);q['sq']*=1+.05*bump(t,7.75,8.05);q['x']+=4*math.sin(t*38)*span(t,7.8,7.9)*(1-span(t,8.3,8.5))
    else:q['ly']=16;q['head']+=9
    tether(f,C,t,(q['x'],G),(qs['x']-40,G))
    man(f,C,KH,q,t);shade(f,C,KH,qs,t,'happy','lick')
    table(f,C,TX)
    hd=hand(KH,q);prop(f,C,FORK,hd[0]+4,hd[1],108,14+3*math.sin(t*7),ay=.82)
    return f
# 5a: he points at the door and shouts
def s05(t):
    C=drift(t,9.3,11.9,1.0,1.08,560,610,970,shake=22,at=9.75);f=bg(ROOM,C)
    door(f,C,915,1105,0)
    u=io(span(t,9.3,9.55));droop=io(span(t,11.0,11.75))
    q=alive(kh(x=300),t,0,.6);q['face']=V.EFF if t<11.35 else V.WORRY
    q['an']=lerp(20,78,u)+7*math.sin(t*19)*(1-droop)-22*droop;q['af']=lerp(0,-42,u)*(1-droop);q['lean']+=9*u*(1-droop);q['hx']+=6*math.sin(t*23)*(9.6<t<10.9);q['sq']*=1+.045*abs(math.sin(t*9))*(9.55<t<11.0);q['hy']+=-18*bump(t,9.75,10.1)
    qs=alive(sh(x=665,f=-1,lx=40),t,2,.6)
    qs['head']+=24*droop;qs['lean']+=9*droop-9*bump(t,9.75,10.3);qs['hy']+=26*droop;qs['an']*=1-droop*.7;qs['sq']*=1-.035*droop
    if droop>.6:qs['f']=1;qs['turn']=1
    tether(f,C,t,(q['x'],G),(qs['x']-40,G))
    shade(f,C,KH,qs,t,'sad' if t>9.8 else 'open','sad' if t>10.2 else 'o')
    man(f,C,KH,q,t)
    if 9.7<t<10.9:
        x,y=headpt(KH,q,150,-60)
        for a in (-.5,0,.5):
            cv2.line(f,tuple(int(v) for v in pt(C,x+20*math.cos(a),y+50*math.sin(a))),tuple(int(v) for v in pt(C,x+85*math.cos(a),y+130*math.sin(a))),(255,255,255),9,cv2.LINE_AA)
    return f
# 5b: the shadow drags itself out, and the ribbon snaps
def s05b(t):
    C=drift(t,11.9,13.5,1.1,1.14,590,640,975);f=bg(ROOM,C)
    op=io(span(t,11.95,12.4));door(f,C,905,1105,op)
    u=span(t,11.9,13.4);d=250*u
    qs=walk(KH,sh(x=600+d,head=24,lean=8,lx=30),d,.04);qs['g']=G-105*u;qs['s']=1.02-.2*u;qs['an']*=.4;qs['af']*=.4
    q=alive(kh(x=260,face=V.EFF if t<12.6 else V.WORRY),t,0,.6);q['af']=-14;q['an']=26;q['head']+=-8*span(t,11.9,12.3)+14*span(t,12.7,13.3)
    if t<12.55:tether(f,C,t,(q['x'],G),(qs['x']-30,qs['g']),.6)
    else:                                          # snapped: both ends shrink back
        k=span(t,12.55,12.9)
        if k<1:
            tether(f,C,t,(q['x'],G),(q['x']+170*(1-k),G),.6*(1-k));tether(f,C,t,(qs['x']-170*(1-k),qs['g']),(qs['x']-20,qs['g']),.6*(1-k))
    shade(f,C,KH,qs,t,'sad','sad',alpha=.86*(1-.85*span(t,13.0,13.45)))
    man(f,C,KH,q,t,patch=False)
    dust(f,C,t,12.55,(q['x']+qs['x'])/2,G,90,3,18,.5,(255,190,180))
    return f
# 6: happy, alone, and nothing under his feet
def s06(t):
    C=drift(t,13.5,15.85,1.06,1.13,480,600,975);f=bg(SQ,C)
    person(f,C,'oldman',930,1080,t,4,h=330,long=True)
    d=130*(t-13.5);q=walk(KH,kh(x=240+d,face=V.LAUGH,lx=40),d,.12);q['head']+=-9+5*math.sin(t*8);q['lean']-=8;q['an']+=14*math.sin(t*8)
    e=95*(t-13.5);fr=walk(FR,pose(x=920-e,g=1330-175,f=-1,face=3,s=.88),e,.07)
    owner_cast(f,C,FR,fr,.6);man(f,C,FR,fr,t)
    man(f,C,KH,q,t,patch=False)
    tune(f,C,t,*headpt(KH,q,60,-130))
    return f
# ---------- the three hits (also replayed with the shadow saving him) ----------
PX1=565
def hit_pit(t,f,C):
    pit(f,C,PX1);T0=16.3
    d=250*clamp(t-15.85,0,T0-15.85);q=walk(KH,kh(x=PX1-250*(T0-15.85)+d,face=V.LAUGH,lx=40),d,.1)
    clean=f.copy()
    if t>=T0:
        q=kh(x=PX1,face=V.SHOCK,lx=20)
        u=t-T0;drop=kf(t,[(T0,0),(T0+.08,-40,'out'),(T0+.36,330,'in'),(T0+.56,300),(T0+.8,285),(17.35,190,'back')])
        q['lift']=-drop;q['an']=kf(u,[(0,30),(.14,130,'out'),(.4,105),(.8,70)])+8*math.sin(t*21);q['af']=-q['an']*.9;q['head']+=10*math.sin(t*16);q['sq']*=1-.09*bump(t,T0+.34,T0+.62)
        if t>T0+.6:q['face']=V.EFF
    man(f,C,KH,q,t,patch=False)
    if t>=T0+.1:front_clip(f,clean,C,PX1,G+52)
    dust(f,C,t,T0+.36,PX1,G,170,1)
    stars(f,C,t,*headpt(KH,q,0,-190),T0+.55,17.35)
def barrel_roll(f,C,x,y,r):
    contact(f,C,x+40,G,130,.45*clamp(1-(G-100-y)/300))
    R_=96;bx,by=92,-40
    side=[(x,y-R_),(x+bx*.5,y+by*.5-R_-12),(x+bx,y+by-R_),(x+bx+R_*.7,y+by-R_*.6),(x+bx+R_,y+by),(x+bx+R_*.4,y+by+R_*.9),(x+bx*.5+14,y+by*.5+R_+14),(x,y+R_),(x+R_*.7,y+R_*.7),(x+R_*.8,y-R_*.6)]
    poly(f,C,side,(34,70,132));cv2.polylines(f,[np.int32([pt(C,*q) for q in side])],True,LINE,5,cv2.LINE_AA)
    for k,col,th in ((.3,(120,116,120),15),(.75,(120,116,120),15),(.52,(52,100,170),5)):
        cv2.polylines(f,[np.int32([pt(C,*q) for q in oval(x+bx*k,y+by*k,R_+6*math.sin(math.pi*k),R_+12*math.sin(math.pi*k),-105,75)])],False,col,int(th*C[0,0]),cv2.LINE_AA)
    prop(f,C,BARREL,x,y,2*R_,r)
def hit_barrel(t,f,C):
    T0=17.74
    d=120*clamp(t-17.35,0,T0-17.35);q=walk(KH,kh(x=640+d,face=V.LAUGH,lx=40),d,.1)
    X=q['x']
    if t>=T0:
        q=kh(x=640+120*(T0-17.35),face=V.SHOCK,lx=10);X=q['x'];u=t-T0
        q['tilt']=kf(u,[(0,0),(.22,-82,'out'),(.6,-82),(.98,0,'back')]);q['x']-=60*io(span(u,0,.22))*(1-span(u,.6,1))
        q['sq']*=1-.22*bump(u,.16,.46);q['an']=kf(u,[(0,0),(.12,110,'out'),(.6,70),(1,0)]);q['af']=-q['an']*.8;q['ln']=28*bump(u,.05,.7);q['lf']=-18*bump(u,.05,.7)
        if u>.55:q['face']=V.EFF
    man(f,C,KH,q,t,patch=False)
    if t<T0:
        x=lerp(1260,X+120,span(t,17.38,T0));y=G-95-120*abs(math.sin((t-17.38)*9))*(1-span(t,T0-.15,T0));r=-(t-17.38)*620
    else:
        u=t-T0;x=X+120+420*u;y=G-95-260*max(0,math.sin(math.pi*clamp(u/.5)))-70*max(0,math.sin(math.pi*span(u,.5,.85)));r=-220+u*520
    barrel_roll(f,C,x,y,r)
    dust(f,C,t,T0+.2,X-120,G,190,2);dust(f,C,t,T0+.5,X+320,G,80,5)
    stars(f,C,t,*headpt(KH,q,0,-170),T0+.3,18.85)
def hit_ball(t,f,C):
    T0=19.44
    d=110*clamp(t-18.85,0,T0-18.85);q=walk(KH,kh(x=640+d,face=V.LAUGH,lx=40),d,.1)
    bx0=640+110*(T0-18.85);H0=headpt(KH,{**kh(x=bx0),'lean':6})
    if t>=T0:
        u=t-T0;q=kh(x=bx0,face=V.SHOCK,lx=0)
        q['x']-=120*(1-(1-clamp(u/.55))**2);q['lift']=250*math.sin(math.pi*clamp(u/.55));q['tilt']=-62*math.sin(math.pi*clamp(u/.55))
        if u>=.55:
            q['tilt']=0;q['ln']=84;q['lf']=72;q['sq']*=1-.16*bump(u,.55,.85);q['an']=-22+10*math.sin(t*8);q['af']=-36;q['lean']=-8+5*math.sin(t*5);q['head']=12*math.sin(t*6);q['face']=V.EFF
        else:q['an']=120;q['af']=-100
    man(f,C,KH,q,t,patch=False)
    if t<T0:
        u=span(t,18.9,T0);x=lerp(1220,H0[0]+95,u);y=lerp(330,H0[1],u*u*.6+u*.4);r=t*800
    else:
        u=t-T0;x=H0[0]+95+430*u;y=H0[1]-520*u+800*u*u;r=t*-600
    contact(f,C,x,G,55,.35*clamp(1-(G-y)/900));prop(f,C,BALL,x,y,130,r)
    if T0<=t<T0+.16:
        for i in range(8):
            a=i*TAU/8;cv2.line(f,tuple(int(v) for v in pt(C,H0[0]+70+90*math.cos(a),H0[1]+90*math.sin(a))),tuple(int(v) for v in pt(C,H0[0]+70+170*math.cos(a),H0[1]+170*math.sin(a))),(255,255,255),12,cv2.LINE_AA)
    dust(f,C,t,T0+.55,bx0-150,G,200,6,34)
    stars(f,C,t,*headpt(KH,q,0,-180),T0+.62,21.2)
def scene_pit(t,s,a,b,z0=1.08,z1=1.14):
    C=drift(t,a,b,z0,z1,520,575,975,shake=24,at=s);f=bg(MARK,C);person(f,C,'woman',885,1245,t,2,h=340,long=True);return C,f
def scene_barrel(t,s,a,b):
    C=drift(t,a,b,1.04,1.1,640,520,975,shake=30,at=s);f=bg(SQ,C);person(f,C,'boy',180,1045,t,3,h=290,long=True);return C,f
def scene_ball(t,s,a,b):
    C=drift(t,a,b,1.05,1.11,545,575,975,shake=34,at=s);f=bg(SQF,C);person(f,C,'glasses',920,1070,t,6,h=320,long=True);return C,f
def s07(t):C,f=scene_pit(t,16.66,15.85,17.35);hit_pit(t,f,C);return f
def s08(t):C,f=scene_barrel(t,17.74,17.35,18.85);hit_barrel(t,f,C);return f
def s09(t):C,f=scene_ball(t,19.44,18.85,21.1);hit_ball(t,f,C);return f
# 8: rewind, then the same three places with the shadow one step ahead
def s10(t):
    u=span(t,21.1,21.9);t7=lerp(20.6,15.9,u)
    f=SHOTS[shot_of(t7)](t7)
    g=cv2.cvtColor(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR)
    f=np.clip(g*np.float32((1.15,.95,.9))*.75+f*.25,0,255).astype(np.uint8)
    for i in range(7):
        y=int((RN[i][0]*H+t*2600*(1+i%3))%H);h=8+int(RN[i][1]*26)
        f[y:y+h]=np.roll(f[y:y+h],int(60*math.sin(t*40+i)),axis=1)
        f[y:y+3]=np.clip(f[y:y+3].astype(int)+70,0,255)
    k=1+.07*math.sin(t*18)
    for dx in (-80,60):
        tri=np.array([(dx+70,-75),(dx-60,0),(dx+70,75)])*k+(540,330)
        cv2.fillPoly(f,[np.int32(tri)],(255,255,255),cv2.LINE_AA);cv2.polylines(f,[np.int32(tri)],True,(40,20,30),8,cv2.LINE_AA)
    return f
BLOCK=dict(pit=(22.55,23.05),barrel=(24.75,25.2),ball=(26.75,27.25))   # (shadow deals with it, KHTTAF gets there)
def whistle(q):q['face']=V.BLINK;q['head']-=9;q['lean']-=5;return q
def s11(t):                                       # the pit: his shadow lies over it like a plank
    C,f=scene_pit(t,0,21.9,24.0,1.02,1.08);pit(f,C,PX1)
    tb,tk=BLOCK['pit'];v=190;d=v*(t-21.9);x=PX1-PITW-40-v*(tk-21.9)+d
    q=walk(KH,kh(x=x,face=V.BLINK,lx=40),d,.1);whistle(q)
    land=tb;e=540*(t-21.9)
    flat=io(span(t,land-.28,land))
    if flat<1:
        qs=run(KH,sh(x=190+min(e,PX1-190-250),f=1),e)
        if t>land-.28:qs=sh(x=PX1-250,tilt=90*flat,an=160*flat,af=140*flat,lift=-2*flat,lx=0)
    else:qs=sh(x=PX1-205,s=.86,turn=.38,tilt=90,an=176,af=168,lift=-6-9*bump(t,23.15,23.6),lx=0)
    if flat>.5:
        shade(f,C,KH,qs,t,None,alpha=.76,floor=False)
        x_,y_=headpt(KH,qs,0,0);shut=23.15<=t<=23.65
        for dx in (-26,26):poly(f,C,oval(x_+dx,y_-14,13,4 if shut else 20),WHITE)
        poly(f,C,oval(x_,y_+14,30,18,15,165)+oval(x_,y_+18,20,7,165,15),WHITE)
        if tk<t<23.85:q['g']=G-14+9*bump(t,23.15,23.6)
    else:shade(f,C,KH,qs,t,'sly','smile')
    man(f,C,KH,q,t,patch=False);tune(f,C,t,*headpt(KH,q,60,-130))
    dust(f,C,t,land,PX1,G,120,7,18,.4,(255,190,180))
    return f
def s12(t):                                       # the barrel: he stops it with both hands
    C,f=scene_barrel(t,0,24.0,26.1);tb,tk=BLOCK['barrel']
    d=105*(t-24.0);q=walk(KH,kh(x=215+d,lx=40),d,.1);whistle(q)
    arrive=span(t,24.0,24.35);e=420*arrive
    qs=run(KH,sh(x=215+e+0),e) if arrive<1 else sh(x=640,an=88,af=78,lean=18,ln=36,lf=-34)
    if arrive>=1:
        hit=bump(t,tb,tb+.4);qs['x']-=34*hit;qs['lean']-=13*hit;qs['sq']*=1-.07*hit+.01*math.sin(t*9);qs['head']+=4*math.sin(t*8)
    xstop=800
    if t<tb:x=lerp(1260,xstop,span(t,24.05,tb));r=-(t)*520
    else:x=xstop-26*bump(t,tb,tb+.3)+150*io(span(t,25.35,26.0));r=-(tb)*520+230*io(span(t,25.35,26.0))
    man(f,C,KH,q,t,patch=False)
    shade(f,C,KH,qs,t,'sly' if t<25.35 else 'happy','smile')
    barrel_roll(f,C,x,G-95,r)
    if tb<=t:shade(f,C,KH,qs,t,floor=False,front_only=True)
    dust(f,C,t,tb,xstop,G,170,8);tune(f,C,t,*headpt(KH,q,30,-130))
    return f
def s13(t):                                       # the ball: he jumps and takes it
    C,f=scene_ball(t,0,26.1,27.9);tb,tk=BLOCK['ball']
    d=110*(t-26.1);q=walk(KH,kh(x=230+d,lx=40),d,.1);whistle(q)
    qs=sh(x=660,lx=44);up=span(t,tb-.3,tb+.35)
    qs['lift']=170*math.sin(math.pi*up);qs['an']=lerp(20,168,io(span(t,tb-.32,tb-.08)))*(1-span(t,tb+.25,tb+.45))+22*span(t,tb+.25,tb+.45);qs['af']=-50*bump(t,tb-.3,tb+.4)
    qs['sq']*=1-.1*bump(t,26.2,tb-.28)-.1*bump(t,tb+.35,tb+.6)
    if up<=0 or up>=1:alive(qs,t,2)
    hit=hand(KH,{**qs,'lift':170*math.sin(math.pi*span(tb,tb-.3,tb+.35)),'an':168})+np.array((24,-26))
    if t<tb:u=span(t,26.15,tb);x=lerp(1230,hit[0],u);y=lerp(260,hit[1],u*u*.5+u*.5);r=t*800
    else:u=t-tb;x=hit[0]+560*u;y=hit[1]-700*u+900*u*u;r=-t*700
    man(f,C,KH,q,t,patch=False)
    shade(f,C,KH,qs,t,'sly' if t<tb+.3 else 'happy','smile')
    contact(f,C,x,G,55,.35*clamp(1-(G-y)/900));prop(f,C,BALL,x,y,130,r)
    if tb<=t<tb+.14:
        for i in range(8):
            a=i*TAU/8;cv2.line(f,tuple(int(v) for v in pt(C,hit[0]+80*math.cos(a),hit[1]+80*math.sin(a))),tuple(int(v) for v in pt(C,hit[0]+150*math.cos(a),hit[1]+150*math.sin(a))),(255,255,255),11,cv2.LINE_AA)
    tune(f,C,t,*headpt(KH,q,30,-130))
    return f
# 9: night
def _night(pl):
    n=bg(pl,np.eye(3)).astype(np.float32)*np.float32((.62,.38,.30))+np.float32((30,12,8))
    n=np.clip(n,0,255).astype(np.uint8)
    for i in range(70):
        p=RN[i+100];cv2.circle(n,(int(p[0]*W),int(p[1]*430)),int(1+3*p[2]),(255,240,225),-1,cv2.LINE_AA)
    cv2.circle(n,(210,300),62,(205,240,252),-1,cv2.LINE_AA);cv2.circle(n,(238,282),54,(96,56,48),-1,cv2.LINE_AA)
    return n,np.eye(3)
NIGHT=_night(SQ)
def sit(t):
    q=sh(x=650,f=-1,ln=82,lf=66,lift=106,head=22,lean=10,an=34,af=24,lx=40,hy=20)
    q['sq']*=1+.018*math.sin(t*3.1);q['head']+=3*math.sin(t*1.9);q['ln']+=7*math.sin(t*2.6);q['lf']-=7*math.sin(t*2.6);q['hy']+=6*math.sin(t*3.1)
    return q
def s14(t):
    C=drift(t,27.9,29.1,1.1,1.17,640,590,955);f=bg(NIGHT,C)
    lamp(f,C,760,G,t);bench(f,C,640)
    qs=sit(t);u=span(t,28.55,28.8);qs['head']-=30*u;qs['lean']-=10*u;qs['hy']-=20*u
    shade(f,C,KH,qs,t,'sad' if t<28.65 else 'open','sad' if t<28.65 else 'o',floor=False)
    d=430*(t-28.15)
    if t>28.15:
        q=run(KH,kh(x=-60+d,face=V.WORRY,lx=55),d);man(f,C,KH,q,t,patch=False)
    return f
HUG=29.55
def s15(t):
    C=drift(t,29.1,30.85,1.06,1.18,560,560,960);f=bg(NIGHT,C)
    lamp(f,C,760,G,t);bench(f,C,800)
    u=io(span(t,29.1,29.45));d=180*span(t,29.1,HUG)
    sq=1-.07*bump(t,HUG,HUG+.3);sway=7*math.sin((t-HUG)*4.2)*span(t,HUG,HUG+.3)
    q=kh(x=250+d,face=V.WORRY if t<HUG+.5 else V.LAUGH,lx=52,an=80*span(t,29.3,HUG),af=70*span(t,29.3,HUG),lean=7*span(t,29.3,HUG)+sway,sq=sq)
    if t<HUG:run(KH,q,d,.4,.1)
    else:q['head']+=10+5*math.sin(t*5);q['hy']+=8*math.sin(t*8)*(t<30.2)
    qs=sh(x=lerp(720,655,u),f=-1,lift=lerp(100,0,u),lx=40,an=70*io(span(t,29.4,HUG+.15)),af=70*io(span(t,29.4,HUG+.2)),lean=5*u+sway*-1,head=8+5*math.sin(t*5+1),sq=sq*(1+.012*math.sin(t*7)),ln=50*(1-u),lf=36*(1-u))
    shade(f,C,KH,qs,t,'happy' if t>HUG else 'open','smile' if t>HUG else 'o',floor=True)
    man(f,C,KH,q,t,patch=False)
    if t>=HUG-.05:shade(f,C,KH,qs,t,floor=False,front_only=True)
    for i in range(6):                            # little hearts
        a=HUG+.15+i*.2
        if a<t<a+.9:
            v=(t-a)/.9;x,y=440+i*45+30*math.sin(v*7+i),640-230*v;s=(13+14*math.sin(math.pi*v))
            p=[(x+s*16*math.sin(w)**3/16,y-s*(13*math.cos(w)-5*math.cos(2*w)-2*math.cos(3*w)-math.cos(4*w))/16) for w in np.linspace(0,TAU,30)]
            poly(f,C,p,(110,90,255))
    return f
# 10a: they come home together, and the shadow is under him again
def s16(t):
    C=drift(t,30.85,32.2,1.04,1.09,600,540,975);f=bg(ROOM,C);door(f,C,905,1105,1-.4*span(t,31.8,32.2))
    u=t-30.85;d=250*u
    q=walk(KH,kh(x=690-d,f=-1,face=V.LAUGH,lx=40),d,.1);qs=walk(KH,sh(x=905-d,f=-1,lx=40),d+60,.16)
    tether(f,C,t,(q['x'],G),(qs['x']-30,G))
    shade(f,C,KH,qs,t,'happy','smile');man(f,C,KH,q,t)
    table(f,C,150,crumbs=False)
    return f
def dinner(t,a,b,z0,z1):
    C=drift(t,a,b,z0,z1,545,545,975);f=bg(ROOM,C);door(f,C,905,1105,0);return C,f
def s17(t):
    C,f=dinner(t,32.2,33.9,1.06,1.12)
    qs=alive(sh(x=790,f=-1,lx=40),t,2,.6);a=mouth_angle(qs);qs['an']=a+13*math.sin(t*11);qs['head']+=6*math.sin(t*11);qs['sq']*=1+.022*math.sin(t*6)
    q=alive(kh(x=285,an=76,af=10),t,0,.7)
    if t<33.35:q['face']=V.EFF;q['lean']+=9+3*math.sin(t*20);q['hx']+=5*math.sin(t*31);q['af']=-52+12*math.sin(t*17);q['sq']*=1+.04*abs(math.sin(t*11))
    else:u=span(t,33.35,33.6);q['face']=V.SLY if u<.6 else V.LAUGH;q['head']-=9*u;q['hy']+=10*math.sin(t*19)*u
    tether(f,C,t,(q['x'],G),(qs['x']-40,G))
    man(f,C,KH,q,t);shade(f,C,KH,qs,t,'happy','lick');table(f,C,TX)
    hd=hand(KH,q);prop(f,C,FORK,hd[0]+4,hd[1],108,14+6*math.sin(t*9),ay=.82)
    return f
BURP=34.25
def s18(t):                                       # the hold: burp, then a crumb for him
    C,f=dinner(t,33.9,DUR,1.14,1.18)
    qs=alive(sh(x=790,f=-1,lx=40),t,2,.6)
    b=bump(t,BURP,BURP+.45);qs['head']-=16*b;qs['lean']-=10*b;qs['sq']*=1+.08*b
    push=io(span(t,34.9,35.45));qs['an']=lerp(20+4*math.sin(t*5),74,io(span(t,34.75,34.95)));qs['lean']+=13*push
    q=alive(kh(x=285,an=50,af=0,face=V.LAUGH),t,0,.8);q['head']+=7*math.sin(t*9);q['hy']+=13*abs(math.sin(t*10));q['sq']*=1+.03*math.sin(t*20)
    q['af']=-30-10*math.sin(t*10)
    if 34.9<t<35.35:q['face']=V.SURP
    tether(f,C,t,(q['x'],G),(qs['x']-40,G))
    man(f,C,KH,q,t)
    mood,mo=('shut','o') if BURP<t<BURP+.5 else (('happy','lick') if t<BURP else ('sly','smile'))
    shade(f,C,KH,qs,t,mood,mo);table(f,C,TX,crumbs=False)
    x=lerp(660,440,push);top=G-200
    if t>34.8:
        prop(f,C,BREAD,x,top-10,72,6*math.sin(t*14)*(t<35.45))
        shade(f,C,KH,qs,t,floor=False,front_only=True)
    hd=hand(KH,q);prop(f,C,FORK,hd[0]+4,hd[1],108,20+6*math.sin(t*9),ay=.82)
    if t>BURP:                                    # the burp: puffs drifting from the mouth
        m=headpt(KH,qs,qs['lx']*.8,75)
        for i in range(3):
            u=(t-BURP-i*.12)/.7
            if 0<u<1:
                x_,y_=m[0]-60-150*u,m[1]-20-110*u-i*14
                r=28+50*u
                poly(f,C,oval(x_,y_,r,r*.8),(255,232,225));cv2.polylines(f,[np.int32([pt(C,*p) for p in oval(x_,y_,r,r*.8)])],True,(190,110,120),4,cv2.LINE_AA)
    return f
SHOTS=[s01,s02,s03,s04,s05,s05b,s06,s07,s08,s09,s10,s11,s12,s13,s14,s15,s16,s17,s18]
def shot_of(t):return max(i for i,s in enumerate(CUTS) if t>=s-1e-6)
# ---------- captions ----------
def script_words():
    t=open(D+'/script.md').read().split('\n')
    return [x for l in t if re.match(r'\d+\. ',l) for x in re.sub(r'[!.:؟?،,]','',re.sub(r'^\d+\. ','',l.split('|')[0])).split()]
def silences():
    r=subprocess.run(['ffmpeg','-i',VOICE,'-af','silencedetect=n=-35dB:d=0.08','-f','null','-'],capture_output=True,text=True).stderr
    return list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)],[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]))
def captions():
    w=json.load(open(D+'/audio/words_aligned.json'));sil=silences();out=[]
    assert len(w)==len(script_words())
    w[0]['e']=max(w[0]['e'],.12);w[1]['s']=max(w[1]['s'],w[0]['e'])
    for x,s in zip(w,script_words()):
        a,b=x['s'],x['e']
        for _ in range(3):
            for p,q in sil:
                if p-.12<=a<q-.02:a=q
        out.append([s,TM(a),TM(max(b,a+.2))])
    for i in range(len(out)-1):out[i][2]=max(out[i][1]+.1,min(out[i+1][1],out[i][2]+.3))
    out[-1][2]+=.4
    return out
CAPS=captions()
FONT=T_+'/Lalezar-arabic.ttf'
def text_img(s):
    im=Image.new('RGBA',(900,340),(0,0,0,0));d=ImageDraw.Draw(im)
    d.text((450,170),s,font=ImageFont.truetype(FONT,128,layout_engine=ImageFont.Layout.RAQM),anchor='mm',direction='rtl',fill=(255,255,255,255),stroke_width=9,stroke_fill=(20,16,28,255))
    return prem(np.array(im)[...,[2,1,0,3]].copy())
_TX={}
def caption(f,t):
    for s,a,b in CAPS:
        if a<=t<b:
            if s not in _TX:_TX[s]=text_img(s)
            k=1+.14*max(0,1-(t-a)/.12)
            blit(f,M(540,int(H*.71),450,170,0,k,k),_TX[s]);return
WHIPS=[CUTS[10],CUTS[14]]
def frame(t):
    f=SHOTS[shot_of(t)](t)
    for c in WHIPS:
        d=t-c
        if abs(d)<.11:
            a=1-abs(d)/.11;dx=int(460*a*a)*(1 if d<0 else -1)
            f=cv2.warpAffine(f,np.float32([[1,0,-dx],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REFLECT);f=cv2.blur(f,(int(1+180*a),1))
    caption(f,t);return f
def check():
    assert [c[0] for c in CAPS]==script_words(),'captions differ from script.md'
    assert all(a<b for _,a,b in CAPS) and all(CAPS[i][1]<=CAPS[i+1][1] for i in range(len(CAPS)-1))
    assert len(CUTS)==len(SHOTS) and CAPS[-1][2]<DUR
    for n,(tb,tk) in BLOCK.items():assert tb+.2<tk,('shadow must be there before KHTTAF',n)
    print('ok words',len(CAPS),'last word ends',round(CAPS[-1][2],2),'dur',DUR,'longest shot',round(max(np.diff(CUTS+[DUR])),2))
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
        cv2.setNumThreads(1)
        with Pool(os.cpu_count()) as p:p.map(_one,[(i,sys.argv[2]) for i in range(int(DUR*FPS))],chunksize=8)
        print('frames',int(DUR*FPS))
