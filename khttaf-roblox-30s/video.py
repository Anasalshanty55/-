# KHTTAF 30s: ChatGPT parts/plates (v2 look), code only cuts, rigs, times and composites them.
# usage: video.py stills out.jpg T.. | video.py render DIR A B | video.py check
import sys,os,math,json,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
D=os.path.dirname(os.path.abspath(__file__));T=D+'/../khttaf-test-roblox'
sys.path[:0]=[T+'/v2',T];import film as v;from sprites import key
W,H,FPS,DUR=1080,1920,30,32.0
clamp=lambda x,a=0,b=1:max(a,min(b,x))
span=lambda t,a,b:clamp((t-a)/(b-a))
io=lambda u:u*u*(3-2*u)
lerp=lambda a,b,u:a+(b-a)*u
def kf(t,keys):                                  # (time, value[, ease into it])
    if t<=keys[0][0]:return keys[0][1]
    for a,b in zip(keys,keys[1:]):
        if t<b[0]:
            u=(t-a[0])/(b[0]-a[0]);e=b[2] if len(b)>2 else 'io'
            u={'io':io(u),'in':u*u,'out':1-(1-u)**3,'back':1+2.7*(u-1)**3+1.7*(u-1)**2,'lin':u}[e]
            return lerp(a[1],b[1],u)
    return keys[-1][1]
step=lambda t,keys:[val for s,val in keys if t>=s-1e-6][-1]
bump=lambda t,a,b:math.sin(math.pi*span(t,a,b))
def prem(a):
    a=a.astype(np.float32);a[...,:3]*=a[...,3:]/255;return a
# ---------- parts ----------
def parts(name,n,flip=False):
    img=cv2.imread(f'{D}/parts/v_{name}.png');i=img.astype(int)
    m=((i[...,1]-np.maximum(i[...,0],i[...,2]))<60).astype(np.uint8)
    k,lab,st,ce=cv2.connectedComponentsWithStats(m,8)
    ids=sorted([j for j in range(1,k) if st[j,4]>1500],key=lambda j:(ce[j][1]>512,ce[j][0]));assert len(ids)==n,(name,len(ids))
    s=key(img);out=[]
    for j in ids:
        x,y,w,h=st[j,:4];near=cv2.dilate((lab==j).astype(np.uint8),np.ones((5,5),np.uint8))
        c=(s*np.dstack([np.ones_like(near)]*3+[near]))[y-3:y+h+3,x-3:x+w+3].copy()
        out.append(prem(c[:,::-1] if flip else c))
    return out
class Rig:
    def __init__(s,K,head,torso,armN,armF,legN,legF,ball=False):
        s.K,s.head,s.torso,s.armN,s.armF,s.legN,s.legF,s.ball=K,head,torso,armN,armF,legN,legF,ball
        s.th,s.tw=torso.shape[:2];lh,lw=legN.shape[:2];s.lp=(lw/2,lw*.3);s.L=lh-lw*.3-8
        s.ah=armN.shape[0]-min(armN.shape[:2])*.4-14
p=parts('khttaf',10)
KH=Rig(.84,[p[0]],p[1],p[5],p[6],p[7],p[8],True)
KF=Rig(.84,[p[0]],p[2],p[3],p[4],p[9],p[9][:,::-1],True);KF.front=True
p=parts('friend',9,True)                          # flipped so every rig faces right natively
FR=Rig(.47,p[:4][::-1],p[4],p[5],p[6],p[7],p[8])
p=parts('guard',9)
GU=Rig(.55,p[:4],p[4],p[5],p[5][:,::-1],p[7],p[8])
p=parts('town',10)
INV=Rig(.29,[p[0]],p[1],p[2],p[2],p[3],p[4]);RIV=Rig(.29,[p[5]],p[6],p[7],p[7],p[8],p[9])
FRh={'worry':0,'shout':1,'shut':2,'shock':3}
# friend heads were reversed by the flip: map names to the flipped order
FRh={'worry':3,'shout':2,'shut':1,'shock':0};GUh={'frown':0,'shout':1,'shut':2,'shock':3}
face=key(cv2.imread(D+'/parts/faces.png'))
FACE=[prem(face[y-110:y+200,x-170:x+170]) for y in (248,745) for x in (192,576,960,1344)]
NEU,BLINK,SLY,EFF,SHOCK,LAUGH,WORRY,SURP=range(8)
def blit(f,A,img,grade=(1,1,1)):                  # img premultiplied BGRA, A: 3x3 image->screen
    h,w=img.shape[:2];q=A[:2]@np.array([[0,w,0,w],[0,0,h,h],[1,1,1,1]])
    x0,y0=max(0,int(q[0].min())),max(0,int(q[1].min()));x1,y1=min(W,int(q[0].max())+2),min(H,int(q[1].max())+2)
    if x1<=x0 or y1<=y0:return
    M=A[:2].copy();M[:,2]-=(x0,y0);o=cv2.warpAffine(img,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR)
    d=f[y0:y1,x0:x1];d[:]=np.clip(d*(1-o[...,3:]/255)+o[...,:3]*np.float32(grade),0,255).astype(np.uint8)
def M(wx,wy,px,py,deg=0,sx=1,sy=1):               # put image pivot (px,py) at (wx,wy); +deg swings a hanging limb right
    c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    A=np.array([[c*sx,s*sy,0],[-s*sx,c*sy,0],[0,0,1.]]);A[:2,2]=(wx,wy)-A[:2,:2]@(px,py);return A
def tr(hip,lean,x,y):                             # point on the leaning torso (offset from the hips)
    c,s=math.cos(math.radians(lean)),math.sin(math.radians(lean));return (hip[0]+x*c-y*s,hip[1]+x*s+y*c)
def P(**kw):
    d=dict(x=0,g=1570,lift=0,f=1,turn=1,sq=1,tilt=0,lean=0,an=0,af=0,ln=0,lf=0,head=0,hx=0,hy=0,lx=46,ly=0,face=0,liftn=0,liftf=0,front=False,afront=False,legs=True,s=1,shadow=True)
    d.update(kw);return d
def G_of(R,q):                                    # character local (sheet px, feet at 0) -> world
    k=R.K*q['s'];c,s=math.cos(math.radians(q['tilt'])),math.sin(math.radians(q['tilt']))
    S=np.diag([k*q['f']*q['turn'],k*q['sq'],1.]);Rt=np.array([[c,-s,0],[s,c,0],[0,0,1.]])
    Tr=np.array([[1,0,q['x']],[0,1,q['g']-q['lift']],[0,0,1.]]);return Tr@Rt@S
def skeleton(R,q):
    hip=(0,-max(R.L*math.cos(math.radians(q['ln']))-q['liftn'],R.L*math.cos(math.radians(q['lf']))-q['liftf']))
    fr=q['front'];th,tw=R.th,R.tw;aw=R.armN.shape[1]
    sh_n=tr(hip,q['lean'],-(tw/2+aw*.18) if fr else -tw*.40,-th*.74)
    sh_f=tr(hip,q['lean'],(tw/2+aw*.18) if fr else tw*.44,-th*.74)
    lx=tw*(.23 if fr else .2)
    return hip,sh_n,sh_f,(hip[0]-lx,hip[1]),(hip[0]+lx,hip[1]-(0 if fr else 8))
def who(f,C,R,q,cl=None):
    if cl is None:cl=C@G_of(R,q)
    else:cl=C@G_of(R,q)
    hip,shn,shf,hn,hf=skeleton(R,q);fr=q['front'];th=R.th
    if q['shadow'] and q['legs']:
        u=clamp(q['lift']/(300*q['s']));k=R.K*q['s']
        v.shadow(f,C,q['x'],q['g']-4,R.tw*.85*k*(1-u*.5),R.tw*.15*k*(1-u*.5),.45*(1-u*.6))
    far=(1,1,1) if fr else (.82,.82,.84)
    def arm(img,sh,ang,gr):
        blit(f,cl@M(sh[0],sh[1],img.shape[1]/2,min(img.shape[:2])*.4,ang),img,gr)
    def leg(img,h,ang,li,gr):blit(f,cl@M(h[0],h[1]-li,R.lp[0],R.lp[1],ang),img,gr)
    an=-q['an'] if fr else q['an']
    if not q['afront']:arm(R.armF,shf,q['af'],far)
    if q['legs']:
        leg(R.legF,hf,q['lf'],q['liftf'],far);leg(R.legN,hn,-q['ln'] if fr else q['ln'],q['liftn'],(1,1,1))
    blit(f,cl@M(hip[0],hip[1],R.torso.shape[1]/2,R.th*.93,-q['lean']),R.torso)
    head=R.head[min(q['face'],len(R.head)-1)] if not R.ball else R.head[0]
    hh,hw=head.shape[:2]
    if R.ball:
        head=head.copy();n=q['face'];lx=0 if fr else q['lx']
        fs=.70;sx=fs*(1-abs(lx)/420);cx,cy=hw/2+lx,hh*.49+q['ly']
        o=cv2.warpAffine(FACE[n],np.float32([[sx,0,cx-sx*170],[0,fs,cy-fs*110]]),(hw,hh),flags=cv2.INTER_LINEAR)
        o*=head[...,3:]/255;head[...,:3]=head[...,:3]*(1-o[...,3:]/255)+o[...,:3]
    neck=tr(hip,q['lean'],0 if (fr or R.ball) else th*.02,-th*.9)
    blit(f,cl@M(neck[0]+q['hx'],neck[1]+q['hy'],hw/2,hh*(.9 if R.ball else .88),-(q['lean']*.35+q['head'])),head)
    if q['afront']:arm(R.armF,shf,q['af'],(.97,.97,.97))
    arm(R.armN,shn,an,(1,1,1))
def alive(q,t,seed=0,amp=1.0):                    # nobody ever freezes: breathing, sway, small arm drift
    w=t*2*math.pi
    q['sq']*=1+.007*amp*math.sin(w*.8+seed);q['head']+=2.2*amp*math.sin(w*.47+seed*2)
    q['an']+=3*amp*math.sin(w*.55+seed);q['af']+=-3*amp*math.sin(w*.55+seed+.6);q['lean']+=1.2*amp*math.sin(w*.39+seed)
    if q['face']==NEU and seed==0 and (t%1.9)<.09:q['face']=BLINK
    return q
SA=.36
def walk(R,q,dist,high=.07):                      # stance foot pinned: hips advance exactly 2*L*sinA per step
    L=R.L;sl=2*L*SA*R.K*q['s'];p=dist/sl+.5;u=p%1;even=int(p)%2==0
    st=math.degrees(math.asin(SA*(1-2*u)));sw=math.degrees(math.asin(-SA+2*SA*io(u)));li=high*L*math.sin(math.pi*u)
    q['ln'],q['lf'],q['liftn'],q['liftf']=(st,sw,0,li) if even else (sw,st,li,0)
    a=q['ln'];q['an']+=-1.9*a;q['af']+=1.9*a
    b=math.sin(2*math.pi*u)
    q['lean']+=6+2.5*b;q['head']+=4*math.sin(2*math.pi*u-1.4);q['hy']+=6*math.sin(2*math.pi*u-1.0)
    return q
def turn(t,at,d=.09):return 1-.55*max(0,1-abs(t-at)/d)   # fast turn that hides a facing/view swap
# ---------- set pieces ----------
def sign_make(text,fill,edge,board):
    w,h=432,268;q=np.int32([[0,0],[431,4],[431,262],[0,267]])
    b=np.zeros((h,w,4),np.uint8);cv2.fillConvexPoly(b,q,(28,40,70,255),cv2.LINE_AA)
    cv2.fillConvexPoly(b,np.int32([[10,9],[420,13],[420,247],[10,251]]),board+(255,),cv2.LINE_AA)
    im=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(im);size=170
    while True:
        font=ImageFont.truetype(T+'/Lalezar-arabic.ttf',size,layout_engine=ImageFont.Layout.RAQM)
        x0,y0,x1,y1=d.textbbox((216,134),text,font=font,anchor='mm',direction='rtl',stroke_width=2)
        if x1-x0<=350 and y1-y0<=190:break
        size-=4
    d.text((216,134),text,font=font,anchor='mm',direction='rtl',fill=fill,stroke_width=2,stroke_fill=edge)
    t=np.array(im)[...,[2,1,0,3]].astype(np.float32);al=t[...,3:]/255
    b[...,:3]=(b[...,:3]*(1-al)+t[...,:3]*al).astype(np.uint8)
    for x,y in ((30,30),(400,33),(30,232),(400,229)):cv2.circle(b,(x,y),9,(120,120,128,255),-1,cv2.LINE_AA);cv2.circle(b,(x-3,y-3),3,(235,235,240,255),-1,cv2.LINE_AA)
    b[...,:3]=np.clip(b[...,:3]*(np.linspace(1.05,.8,h)[:,None,None]*np.linspace(.94,1.02,w)[None,:,None]),0,255).astype(np.uint8)
    return dict(img=b,ax=v.SIGN['ax'],ay=v.SIGN['ay'])
SIGNS={'red':sign_make('لا تضغط!',(190,20,20,255),(110,10,10,255),(150,226,255)),
       'green':sign_make('رجوع',(20,120,30,255),(8,70,15,255),(190,255,215))}
PED=v.PED;KP=v.K['press'];PX,GY=830,1570
g_=PED['img'].copy();b_,gg,r_=[g_[...,i].astype(int) for i in range(3)];red=(r_>gg+45)&(r_>b_+45)
g_[...,1]=np.where(red,r_,gg);g_[...,2]=np.where(red,gg,r_);PEDS={'red':PED['img'],'green':g_}
PH=PED['img'].shape[0];DOME=GY-PED['ay']*KP
CAP_H=int(np.nonzero(red.sum(1)>8)[0].max())+1;SQUASH=.45
CAP_TOP=GY-PED['ay']*KP+CAP_H*KP*(1-SQUASH)        # world y of the pressed dome
def button(f,C,col='red',x=PX,g=GY,press=None,s=1):   # press = seconds since contact
    v.shadow(f,C,x,g-8,190*s,34*s,.55);k=KP*s;cut=CAP_H
    img=PEDS[col];base=img.copy();base[:cut-1,:,3]=0
    v.draw(f,dict(img=base,ax=PED['ax'],ay=PED['ay']),C,x,g,k)
    sy=1 if press is None or press<0 else (SQUASH if press<.3 else 1-(1-SQUASH)*math.exp(-(press-.3)*12)*math.cos((press-.3)*28))
    v.draw(f,dict(img=img[:cut],ax=PED['ax'],ay=cut),C,x,g-(PED['ay']-cut)*k,k,1,sy)
    SG=SIGNS[col];v.draw(f,SG,C,x,g,k*v.SIGN['u']/4)
SHIFT=v.SHIFT;SQ=v.SQ;cam=v.cam
def sq(C,flip=False,blur=0):return v.plate('sq',C,flip=flip,extra=SQ,blur=blur)
def cover(path):
    i=cv2.imread(path);k=max(W/i.shape[1],H/i.shape[0]);return i,np.array([[k,0,(W-i.shape[1]*k)/2],[0,k,(H-i.shape[0]*k)/2],[0,0,1.]])
ROOM=cover(D+'/plates/room.png');SKY=v.BG['sky']
def bg(pl,A,blur=0):
    i,T_=pl;f=cv2.warpAffine(i,(A@T_)[:2],(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    return cv2.GaussianBlur(f,(0,0),blur) if blur else f
def crowd(f,C,g):                                  # inventor and rival walk in the far layer
    for i,(R,x0,y,d) in enumerate(((INV,330,1210,1),(RIV,790,1185,-1))):
        dist=(70 if i==0 else 85)*g;x=(x0+d*dist+150)%1380-150
        who(f,C,R,alive(walk(R,P(x=x,g=y,f=d),dist),g,i+3))
# window: ChatGPT's open window with the real sky behind the glass, and its closed shutters as two hinged doors
def win_assets():
    a=v.WIN[4]['img'].copy()[:214,120:350];ax=239-120;sky=cv2.resize(cv2.imread(T+'/plates/sky.png')[150:900,150:800],(120,139))
    gl=a[28:167,58:178];orig=gl[...,:3].copy();gl[...,:3]=sky
    for sl in (np.s_[:,52:67],np.s_[57:72,:]):gl[...,:3][sl]=orig[sl]          # keep the drawn cross bars
    c=v.WIN[0]['img'][16:182,156:304];half=c.shape[1]//2
    return dict(img=a,ax=ax,ay=214),prem(c[:,:half]),prem(c[:,half:])
WIN,SHL,SHR=win_assets()
SILL=WIN['img'].copy();SILL[:170,:,3]=0;SILL=dict(img=SILL,ax=WIN['ax'],ay=WIN['ay'])
def window(f,C,x,y,k,ang=180):                     # x,y = sill bottom centre; shutters: 0 closed, 180 open
    v.draw(f,WIN,C,x,y,k)
    if ang>=179:return
    # closed panels hinge on their outer edges; cos() turns them through edge-on to the open side
    gl=WIN['img'][28:167,58:178]
    co=math.cos(math.radians(ang));hh=SHL.shape[0]
    if ang>90:return
    for img,hinge,px in ((SHL,-71,0),(SHR,77,SHR.shape[1])):
        A=C@np.array([[k*max(co,.04),0,x+k*hinge],[0,k,y-k*198],[0,0,1.]])@np.array([[1,0,-px],[0,1,0],[0,0,1.]])
        blit(f,A,img,(.7+.3*co,)*3)
def in_window(f,C,R,x,y,k,q,ch=1.0):               # upper body leaning out over the sill
    q.update(x=x,s=ch,legs=False);q['g']=y-40*k+R.K*ch*R.L*.93
    who(f,C,R,q)
def house_key():
    i=cv2.imread(T+'/plates/house.png').astype(np.float32);b,g,r=i[...,0],i[...,1],i[...,2]
    al=np.clip((170-(g-np.maximum(r,b)))/70,0,1)
    edge=cv2.dilate((al<.5).astype(np.uint8),np.ones((5,5),np.uint8))>0
    return np.dstack([b,np.where(edge,np.minimum(g,np.maximum(r,b)+8),g),r,al*255]).astype(np.uint8)
HOUSE=house_key();HX,HY=507,1000
def house(f,C,x,y,k,rot,qk=None,qf=None,qg=None,qy=1.0):   # x,y = world position of the main window centre
    Hm=np.array([[k,0,x-k*512],[0,k*qy,y-k*qy*(HY-190)],[0,0,1.]])
    Hm=np.vstack([cv2.getRotationMatrix2D((x,y),rot,1),[0,0,1]])@Hm;C2=C@Hm
    blit(f,C2,prem(HOUSE))
    for R,q,wx,wy,wk,ch in ((FR,qf,HX-292,HY-40,1.05,.66),(GU,qg,HX+292,HY-40,1.05,.6),(KF,qk,HX,HY,1.4,.54)):
        window(f,C2,wx,wy,wk)
        if q is not None:
            v.shadow(f,C2,wx+14,wy-100*wk,48*wk,62*wk,.5)        # his shadow on the room behind
            in_window(f,C2,R,wx,wy,wk,q,ch);v.draw(f,SILL,C2,wx,wy,wk)
            v.shadow(f,C2,wx,wy-36*wk,62*wk,5*wk,.35)           # and on the sill
def island_key():
    i=cv2.imread(D+'/parts/v_island.png');f=i.astype(np.float32);d=f[...,1]-np.maximum(f[...,0],f[...,2])
    al=np.clip((150-d)/60,0,1);al=cv2.erode(al,np.ones((2,2),np.uint8))
    f[...,1]=np.where(d>40,np.maximum(f[...,0],f[...,2])+40,f[...,1])
    return dict(img=np.dstack([f,al*255]).astype(np.uint8),ax=768,ay=575)   # anchor = the square's floor
ISLE=island_key()
def plate_sprite():                                # the square as ground far below, soft top edge
    i=cv2.resize(cv2.imread(T+'/plates/sq.png'),(1080,1620));al=np.clip((np.arange(1620)-520)/420,0,1)[:,None]*np.ones((1,1080))
    return dict(img=np.dstack([i,al*255]).astype(np.uint8),ax=540,ay=1620)
GROUNDS=plate_sprite()
def puffs(f,t,x,y,rx,n,a,col=(190,205,225),rise=90,seed=0):
    o=f.copy()
    for i in range(n):
        p=v.P[(i+seed)%200];u=(t*(.5+p[2])+p[4])%1
        cv2.circle(o,(int(x+(p[0]-.5)*rx*(1+u)),int(y-u*rise*(.5+p[1]))),int(10+46*u*p[3]+6),col,-1,cv2.LINE_AA)
    cv2.addWeighted(cv2.GaussianBlur(o,(0,0),5),a,f,1-a,0,f)
def rubble(f,t,n,a=1.0,vy=900,seed=40):
    for i in range(n):
        p=v.P[(i+seed)%200];x=int(p[0]*W+30*math.sin(t*3+i));y=int((p[1]*H+vy*t*(.4+p[2]))%H);s=int(8+26*p[3]);an=t*3*(p[4]-.5)+i
        pts=np.int32([[x+s*math.cos(an+j*math.pi/2),y+s*math.sin(an+j*math.pi/2)] for j in range(4)])
        cv2.fillConvexPoly(f,pts,[(52,84,128),(90,120,160),(70,120,70),(120,130,140)][i%4],cv2.LINE_AA)
def flash(f,k):
    if k>0:f[:]=cv2.addWeighted(f,1-k,np.full_like(f,255),k,0)
# ---------- press geometry: lean and stand so the straight arm reaches the dome (never stretched) ----------
XP=520;SINK=16
_a=KH.armF;_rows=np.nonzero(_a[...,3].max(1)>128)[0];TIPY=_rows.max();_xs=np.nonzero(_a[TIPY-14,:,3]>128)[0]
TIPX=(_xs.min()+_xs.max())/2;HANDW=(_xs.max()-_xs.min())*KH.K;PIVY=min(_a.shape[:2])*.4
def hand(q,R=KH):                                  # world position of the far hand's end, through the drawing matrices
    shf=skeleton(R,q)[2]
    return (G_of(R,q)@M(shf[0],shf[1],R.armF.shape[1]/2,PIVY,q['af'])@(TIPX,TIPY,1))[:2]
def solve():
    best=None
    for lean in np.arange(0,40,.25):
        for ang in np.arange(15,85,.25):
            p=hand(P(x=XP,lean=lean,af=ang))
            ty=CAP_TOP+SINK-HANDW/2*math.sin(math.radians(ang))*.6
            e=abs(p[0]-(PX+12))+abs(p[1]-ty)
            if best is None or e<best[0]:best=(e,float(lean),float(ang),(PX+12,ty))
    assert best[0]<5,best
    return best[1:]
LEAN,APRESS,TGT=solve()
def friends_sq(f,C,t,qf,qg):
    if qg is not None:who(f,C,GU,alive(qg,t,2.0))
    if qf is not None:who(f,C,FR,alive(qf,t,1.0))
def jump(q,t,at,h=90,d=.5):
    u=span(t,at,at+d)
    if 0<u<1:
        s=math.sin(math.pi*u);q['lift']+=h*s;q['ln']+=24*s;q['lf']-=22*s;q['an']+=((150 if q['front'] else -150)-q['an'])*s;q['af']+=((-150 if q['front'] else 150)-q['af'])*s;q['sq']*=1+.05*s
    if at+d<=t<at+d+.18:q['sq']*=1-.07*math.sin(math.pi*(t-at-d)/.18)
    return q
FX,FY_,GX=975,1420,175
def fr_base(**kw):return P(**{**dict(x=FX,g=FY_,f=-1,face=FRh['worry']),**kw})
def gu_base(**kw):return P(**{**dict(x=GX,g=1400,face=GUh['frown']),**kw})
PRESS_T=7.82;GREEN_T=24.86
def strike(t,at):                                  # wind up beside the head, hold, one arc down onto the cap
    return kf(t,[(at-.75,0),(at-.42,150,'io'),(at-.2,158),(at,APRESS,'in'),(at+.3,APRESS)])
def zc(z,cx,cy,t=0,sh=0,at=None):
    a=sh*math.exp(-(t-at)*9) if at is not None and t>=at else 0
    return cam(z,cx,cy,(a*math.sin(t*95),a*math.cos(t*83)))@SHIFT
# ---------- shots (t = global seconds, u = seconds into the shot) ----------
def s1(t,u):                                       # walk in
    C=zc(1.02+.04*u/1.5,520,1080);f=sq(C);crowd(f,C,t)
    friends_sq(f,C,t,fr_base(an=60+10*math.sin(t*5),lx=0),None)
    d=320*(.75*span(u,0,1.45)+.25*io(span(u,0,1.45)))
    q=walk(KH,P(x=60+d,face=NEU),d) ;button(f,C)
    who(f,C,KH,alive(q,t,0,.5));v.dots(f,t,30,(200,235,255),20,-30,4,.3);return f
def s2(t,u):                                       # reads the sign, leans in, sly
    C=zc(1.1+.05*u/1.9,600,1120);f=sq(C,blur=.6);crowd(f,C,t)
    friends_sq(f,C,t,fr_base(an=kf(u,[(0,60),(.4,20),(1.4,95,'back')]),face=FRh['worry']),None)
    button(f,C)
    d=min(XP-380,230*u);q=P(x=380+d,face=NEU)
    if d<XP-380:walk(KH,q,d)
    q['lean']+=kf(u,[(.5,0),(.9,16,'back'),(1.3,16),(1.6,2)]);q['head']+=kf(u,[(.5,0),(.9,14),(1.3,14),(1.55,-8)])
    q['ly']=kf(u,[(.5,0),(.8,28),(1.3,28),(1.5,0)]);q['lx']=kf(u,[(.5,46),(.8,66),(1.3,66),(1.5,-36,'out'),(1.75,-36),(1.9,50)])
    q['face']=step(u,[(0,NEU),(.55,BLINK),(.66,NEU),(1.42,SLY)])
    q['an']+=kf(u,[(1.4,0),(1.75,28,'back')])
    who(f,C,KH,alive(q,t));return f
def s3(t,u):                                       # friend: no! then covers his eyes
    C=zc(1.14+.04*u,660,1070);f=sq(C,blur=1.0);crowd(f,C,t)
    q=fr_base(x=FX+14-18*io(span(u,0,.35)),g=1440)
    wave=math.sin(t*2*math.pi*3.2)
    cov=io(span(u,.82,1.02))
    q['an']=lerp(112+34*wave,152,cov);q['af']=lerp(118-34*wave,166,cov);q['afront']=cov>.4
    q['hx']=(1-cov)*14*math.sin(t*2*math.pi*3.2+1.4);q['lean']=lerp(8,-9,cov);q['head']=(1-cov)*5*wave
    q['face']=FRh['shout'] if .05<u<.8 else (FRh['shut'] if u>=.8 else FRh['worry'])
    jump(q,u,.02,36,.3)
    k=P(x=XP,face=SLY,lx=kf(u,[(0,50),(.2,66),(.9,66),(1.1,50)]),head=kf(u,[(0,0),(.3,-6,'back')]),an=20,af=-6)
    friends_sq(f,C,t,q,None);button(f,C);who(f,C,KH,alive(k,t));return f
def s4(t,u):                                       # guard marches in and points
    C=zc(1.06-.03*u/1.44,500,1070,t,10,4.64+.72);f=sq(C);crowd(f,C,t)
    d=330*span(u,0,.72);q=gu_base(x=GX-330+d)
    if d<330:
        walk(GU,q,d,.16);q['an']*=1.3;q['lean']+=4
    else:
        q['af']=kf(u,[(.72,0),(.94,96,'back')])+4*math.sin(t*22)*(u>1.0);q['afront']=u>.8;q['an']=kf(u,[(.72,0),(.94,-22)]);q['lean']=kf(u,[(.72,4),(.95,12,'back')]);q['head']=6*math.sin(t*15)*(u>1.0)
    q['face']=step(u,[(0,GUh['frown']),(.72,GUh['shout'])])
    button(f,C)
    k=P(x=XP,lx=52,face=SLY,f=1 if u<.85 else -1,turn=turn(u,.85),an=kf(u,[(.9,10),(1.15,46,'back')]),af=kf(u,[(.9,-6),(1.15,-46,'back')]),
        hy=-kf(u,[(.9,0),(1.15,14,'back')]))
    k['face']=step(u,[(0,SURP),(.5,NEU),(1.05,SLY)])
    friends_sq(f,C,t,fr_base(face=FRh['shut'] if u<.5 else FRh['worry'],an=kf(u,[(0,150),(.5,40)]),af=kf(u,[(0,160),(.5,20)]),afront=u<.3),q)
    who(f,C,KH,alive(k,t));return f
def hero_press(t,at):
    q=P(x=XP,face=SLY)
    q['af']=strike(t,at);q['afront']=q['af']>25;q['lean']=kf(t,[(at-.75,0),(at-.42,-9,'io'),(at-.2,-11),(at,LEAN,'in')])
    q['head']=kf(t,[(at-.75,0),(at-.42,-7),(at-.2,-8),(at,11,'in')]);q['an']=kf(t,[(at-.75,6),(at-.4,-16),(at-.2,-20),(at,-48,'in'),(at+.3,-44)])
    q['face']=SLY if t<at-.2 else EFF
    return q
def boom(f,C,x,y,u):                               # a light ring that leaves the cap visible
    if 0<=u<1:
        o=f.copy();v.ring(o,C,x,y,u);cv2.addWeighted(o,.4,f,.6,0,f)
def s5(t,u):                                       # THE press
    C=zc(1.08+.05*io(span(u,0,1.7)),580,1080,t,11,PRESS_T);f=sq(C);crowd(f,C,t)
    if t<PRESS_T:
        qf=fr_base(an=70+26*math.sin(t*19),af=88-26*math.sin(t*19),face=FRh['shout'],lean=8)
        qg=gu_base(x=GX+30*span(u,0,1.7),an=96+3*math.sin(t*20),face=GUh['shout'],lean=12)
    else:
        qf=jump(fr_base(face=FRh['shock']),t,PRESS_T,110,.34);qg=jump(gu_base(x=GX+30,face=GUh['shock']),t,PRESS_T+.03,90,.36)
    friends_sq(f,C,t,qf,qg)
    q=hero_press(t,PRESS_T)
    button(f,C,press=t-PRESS_T);who(f,C,KH,q)
    boom(f,C,PX,CAP_TOP,(t-PRESS_T-.04)/.25);flash(f,.12*(1-span(t,PRESS_T,PRESS_T+.07)) if t>=PRESS_T else 0);return f
def s6(t,u):                                       # nothing happens
    C=zc(1.0+.05*u/1.24,540,1080);f=sq(C,flip=True);crowd(f,C,t)
    back=io(span(u,0,.3))
    qf=fr_base(face=FRh['shock'] if u<.6 else FRh['worry'],an=kf(u,[(0,150),(.35,40),(1.0,70)]),af=kf(u,[(0,-150),(.35,-10),(1.0,50)]),lx=0,head=kf(u,[(.5,0),(.75,14),(1.0,-12)]))
    qg=gu_base(x=GX+30,face=GUh['frown'],an=kf(u,[(0,165),(.35,6),(.85,6),(1.1,60,'back')]),af=kf(u,[(0,-165),(.35,-6),(.85,-6),(1.1,-46,'back')]),head=kf(u,[(.4,0),(.65,-14),(.9,12)]))
    friends_sq(f,C,t,qf,qg);button(f,C,press=t-PRESS_T)
    k=P(x=lerp(XP,XP-30,back),face=NEU,lean=lerp(LEAN,0,back),an=kf(u,[(0,-44),(.3,0),(.62,0),(.85,50,'back')]),af=kf(u,[(0,APRESS),(.3,0),(.62,0),(.85,-50,'back')]),afront=u<.18,
        lx=kf(u,[(.25,52),(.42,-58,'out'),(.6,-58),(.72,56,'out')]),head=kf(u,[(.8,0),(1.0,10,'back')]),hy=-kf(u,[(.65,0),(.88,16,'back')]))
    who(f,C,KH,alive(k,t,0,.7));v.dots(f,t,30,(200,235,255),20,-30,4,.3);return f
def s7(t,u):                                       # laughs: a trick!
    C=zc(1.1+.04*u/2.2,560,1090);f=sq(C,blur=.8);crowd(f,C,t)
    ha=math.sin(t*2*math.pi*4)
    front=u>=.34
    if not front:k=P(x=XP-30,face=SURP,lx=kf(u,[(0,56),(.3,0)]),turn=turn(u,.34),head=-6)
    else:
        big=io(span(u,1.35,1.6))
        k=P(x=lerp(XP-30,500,io(span(u,.4,.9))),front=True,turn=turn(u,.34),face=LAUGH,an=lerp(34+14*ha,142+16*math.sin(t*14),big),af=lerp(-34-14*ha,-30,big),
            hy=-9*max(0,ha),sq=1+.022*ha,head=7*math.sin(t*5.5),tilt=3*math.sin(t*5.5),lift=46*bump(u,1.38,1.72))
    relief=io(span(u,.3,.8))
    qf=fr_base(x=985,face=FRh['shut'] if 1.2<u else FRh['worry'],an=lerp(40,18,relief)+6*math.sin(t*7),af=lerp(20,148,io(span(u,1.25,1.5))),afront=u>1.35,lean=lerp(0,10,relief))
    qg=gu_base(x=150,face=GUh['shut'] if u>1.0 else GUh['frown'],af=kf(u,[(.7,0),(1.0,158,'back')]),afront=u>.85,head=kf(u,[(.8,0),(1.1,18,'back')])+3*math.sin(t*9)*(u>1.1),lean=kf(u,[(.8,0),(1.1,10)]))
    friends_sq(f,C,t,qf,qg);button(f,C,x=880,press=9);who(f,C,KF if front else KH,alive(k,t,0,.5));return f
RG=1330
def room(A,blur=0):return bg(ROOM,A,blur)
def dust(f,t,a=.7):
    v.dots(f,t,46,(225,215,235),6,150,3,a)
def rcam(t,u,z,cx,cy,shake,roll):
    return cam(z,cx,cy,(shake*math.sin(t*41),shake*math.cos(t*33)),roll*math.sin(t*2.1))
WX_,WYs,WK=780,1085,2.35                           # room window: sill centre, sill bottom, scale
def s8(t,u):                                       # home: the floor is already lifting
    lift=span(u,.25,1.28)
    C=rcam(t,u,1.04+.03*u,540,1060,1.5+5*lift,1.6*lift);f=room(C,0)
    window(f,C,WX_,WYs,WK,0)
    d=400*span(u,0,1.28)
    q=walk(KH,P(x=20+d,g=RG,face=NEU),d)
    q['face']=step(u,[(0,LAUGH),(.6,SURP)]);q['ly']=kf(u,[(.5,0),(.75,30),(.95,30),(1.15,-10)])
    for R,x0,x1,face,seed,gy in ((FR,-200,262,FRh['worry'],1,RG-40),(GU,-420,105,GUh['shout'],2,RG+14)):
        d2=(x1-x0)*span(u,.25,1.28);p=walk(R,P(x=x0+d2,g=gy,face=face),d2,.13);who(f,C,R,alive(p,t,seed))
    who(f,C,KH,q);dust(f,t,.35+.4*lift);return f
def s9(t,u):                                       # opens the window, wind throws him back
    op=kf(u,[(.42,0),(.52,14),(.92,180,'in')]);blast=span(u,.72,.86)
    C=rcam(t,u,1.06+.06*io(span(u,0,.9)),560,1030,4+14*blast*(1-span(u,1.1,1.38)),1.5);f=room(C,.8)
    if op>90:v.glow(f,C,WX_,WYs-230,380,(255,214,170),.22*span(u,.5,.9))
    window(f,C,WX_,WYs,WK,op)
    d=min(WX_-260-420,250*u/.4) if u<.4 else WX_-260-420
    q=P(x=420+d,g=RG,face=NEU)
    if u<.34:walk(KH,q,d)
    push=io(span(u,.26,.44))
    q['an']+=kf(u,[(.26,0),(.44,92,'back'),(.7,96),(.92,214,'out'),(1.38,232)]);q['af']+=kf(u,[(.26,0),(.44,80,'back'),(.7,86),(.92,146,'out'),(1.38,110)])
    q['lean']+=kf(u,[(.26,0),(.44,14),(.68,18),(.92,-22,'out'),(1.38,-10)])
    q['x']-=190*io(span(u,.74,1.3));q['lift']=80*bump(u,.76,1.2);q['tilt']=-14*bump(u,.76,1.3)
    q['face']=step(u,[(0,NEU),(.44,EFF),(.74,SHOCK)]);q['lx']=50
    who(f,C,KH,alive(q,t,0,.5))
    if u>.72:v.dots(f,t,60,(250,240,235),-1600,160,5,.55,.05)
    dust(f,t);return f
def s10(t,u):                                      # the ground is far below
    e=io(span(u,0,1.72));C=cam(1.02,540,960,(6*math.sin(t*44),6*math.cos(t*36)),2.2*math.sin(t*2.3))
    f=bg(SKY,C@np.array([[1.14,0,-75],[0,1.14,-180+110*e],[0,0,1.]]))
    v.draw(f,GROUNDS,C,540,lerp(2150,3250,io(span(u,.15,1.5))),lerp(1.75,1.15,e))   # the square drops out of frame
    for i in range(3):puffs(f,t+i,230+i*320,1500+i*60-300*e,200,12,.5*(1-.3*i/3),(235,238,245),60,i*30)
    q=P(face=step(u,[(0,SURP),(.55,SHOCK)]),lx=20,ly=24,head=kf(u,[(0,0),(.4,18),(1.0,18),(1.3,-6)]),an=kf(u,[(0,16),(.9,16),(1.15,120,'back')]),
        af=kf(u,[(0,-16),(.9,-16),(1.15,-120,'back')]),lean=kf(u,[(0,6),(.4,16),(1.1,16),(1.35,-4)]),front=True)
    rubble(f,t,12,vy=-700)
    qf,qg=neighbours(t)
    house(f,C,540+8*math.sin(t*5),lerp(1010,780,e)+7*math.sin(t*8),1.12,2*math.sin(t*3),qk=alive(q,t),qf=qf,qg=qg)
    return f
def neighbours(t):
    return (P(face=FRh['shock'] if int(t*3)%2 else FRh['worry'],an=-112+24*math.sin(t*13),af=110+22*math.sin(t*13+2),head=6*math.sin(t*8),hx=5*math.sin(t*11)),
            P(f=-1,face=GUh['shock'] if int(t*4)%2 else GUh['frown'],an=-100+22*math.sin(t*12),af=96+14*math.sin(t*9),head=6*math.sin(t*10),hx=4*math.sin(t*12)))
def exhaust(f,C,t,x,y,k):
    for i in range(14):
        a=(t*2.4+i/14)%1
        v.glow(f,C,x-a*120*k+30*math.sin(i*3),y+(560+a*800)*k,(46+90*a)*k*1.4,(90,180,255) if a<.3 else (170,190,215),.6*(1-a))
def s11(t,u):                                      # the whole building is flying
    e=io(span(u,0,1.44));C=cam(1.02,540,960,(7*math.sin(t*44),7*math.cos(t*38)))
    f=bg(SKY,C@np.array([[1.14,0,-75-70*u],[0,1.14,-220+130*u],[0,0,1.]]))
    v.dots(f,t,24,(255,215,170),-700,1900,7,.4,.03)
    x=lerp(330,660,e)+26*math.sin(t*6);y=lerp(1180,680,1-(1-span(u,0,1.44))**2);k=lerp(.98,.66,e)
    exhaust(f,C,t,x,y,k)
    q=P(face=SHOCK,an=140+40*math.sin(t*17),af=-140+40*math.sin(t*17+1.5),front=True,hx=10*math.sin(t*13),head=8*math.sin(t*9))
    qf,qg=neighbours(t)
    house(f,C,x,y,k,-12*io(span(u,0,.5))+6*math.sin(t*5),qk=q,qf=qf,qg=qg)
    rubble(f,t,18,vy=1300);return f
def s12(t,u):                                      # friend and guard shout from their windows
    pan=io(span(u,.85,1.45));C=cam(1.0+.03*u/2.5,540,960,(4*math.sin(t*39),4*math.cos(t*31)))
    f=bg(SKY,C@np.array([[1.14,0,-75-30*u],[0,1.14,-200],[0,0,1.]]),1.0);v.dots(f,t,30,(255,235,215),-500,700,4,.35,.03)
    y=760+12*math.sin(t*6);x=lerp(1010,90,pan)+6*math.sin(t*4);k=1.62;rot=2.2*math.sin(t*3.1)
    qf=P(face=FRh['shout'] if int(t*6)%4 else FRh['shock'],an=-122+22*math.sin(t*16),af=118+22*math.sin(t*16+2),hx=8*math.sin(t*14),head=8*math.sin(t*8),lean=8)
    qg=P(f=-1,face=GUh['shout'] if int(t*5)%4 else GUh['shock'],an=-112+24*math.sin(t*14),af=104+14*math.sin(t*9),head=7*math.sin(t*10),lean=10,hx=6*math.sin(t*12))
    house(f,C,x,y,k,rot,qf=qf,qg=qg)
    rubble(f,t,10,vy=900);return f
def s13(t,u):                                      # where is the return button?
    C=cam(1.06,540,1080,(6*math.sin(t*37),6*math.cos(t*29)),4.5*math.sin(t*2.6));f=room(C,.5)
    window(f,C,WX_,WYs,WK,180)
    d=kf(u,[(0,0),(.55,330,'io'),(.68,330),(1.26,80,'io')]);fc=1 if u<.61 else -1
    q=P(x=250+d,g=RG,f=fc,turn=turn(u,.61),face=WORRY,lx=50)
    walk(KH,q,d if fc==1 else 660-d,.14);q['lean']+=8;q['ly']=24*math.sin(t*6);q['head']+=10*math.sin(t*7)
    q['an']+=40+30*math.sin(t*9);q['af']+=30-30*math.sin(t*9)
    who(f,C,KH,q);rubble(f,t,6,vy=500,seed=90);dust(f,t);return f
GBX=840
def s14(t,u):                                      # found it: a green button
    C=rcam(t,u,1.04+.07*io(span(u,.3,2.3)),600,1090,3,2.0);f=room(C,.4)
    window(f,C,300,1060,1.9,180)
    v.glow(f,C,GBX,RG-330,200,(60,255,90),.22+.12*math.sin(t*8))
    button(f,C,'green',GBX,RG)
    xp=XP-PX+GBX;d=(xp-260)*span(u,.35,1.5)
    q=P(x=260+d,g=RG,face=step(u,[(0,WORRY),(.25,SURP),(1.6,NEU),(1.95,LAUGH)]),lx=kf(u,[(0,-40),(.25,60,'out')]))
    if u<.35:
        jump(q,u,.08,50,.27)
    elif d<xp-260:walk(KH,q,d)
    q['lean']+=kf(u,[(1.5,0),(1.75,16,'back'),(2.05,16),(2.3,0)]);q['ly']=kf(u,[(1.5,0),(1.7,26),(2.05,26),(2.25,0)])
    q['an']+=kf(u,[(.0,0),(.25,95,'back'),(.5,0),(1.95,0),(2.25,60,'back')]);q['lift']+=34*bump(u,2.0,2.3)
    who(f,C,KH,alive(q,t));dust(f,t,.4);return f
def s15(t,u):                                      # presses it
    at=GREEN_T;C=rcam(t,u,1.12,620,1070,3+10*math.exp(-(t-at)*8)*(t>=at),1.6);f=room(C,.8)
    window(f,C,300,1060,1.9,180)
    v.glow(f,C,GBX,RG-330,210,(60,255,90),.2+.15*math.exp(-(t-at)*5)*(t>=at))
    q=hero_press(t,at);q['x']=XP-PX+GBX;q['g']=RG;q['shadow']=True
    if t<at-.75:q['face']=NEU;q['an']=kf(t,[(at-1.4,50),(at-.75,0)]);alive(q,t)
    if t>at+.3:
        e=io(span(t,at+.3,at+.9));q['af']=lerp(APRESS,150,e);q['an']=lerp(-44,-150,e);q['lean']=lerp(LEAN,-4,e);q['afront']=True;q['face']=LAUGH;q['x']-=60*e;q['lift']=30*bump(t,at+.35,at+.75)
    button(f,C,'green',GBX,RG,press=t-at);who(f,C,KH,q)
    boom(f,C,GBX,CAP_TOP-GY+RG,(t-at-.04)/.25);flash(f,.12*(1-span(t,at,at+.07)) if t>=at else 0);return f
LAND=26.68
def s16(t,u):                                      # the building comes home
    a=span(t,25.8,LAND);hit=t>=LAND;b=math.exp(-(t-LAND)*7) if hit else 0
    C=cam(1.02,540,960,(30*b*math.sin(t*90),34*b*math.cos(t*73)));f=bg(v.BG['sq'],C@np.eye(3))
    y=lerp(-360,965,a*a);ground=f.copy()
    qy=1-.07*b*math.cos((t-LAND)*30) if hit else 1
    if not hit:exhaust(f,C,t,540,y-330,.6)
    v.shadow(f,C,540,1290,430*a+60,70*a+10,.5*a)
    qk=P(face=LAUGH if hit else EFF,an=lerp(30,150,io(span(t,LAND+.05,LAND+.3))),af=lerp(-30,-150,io(span(t,LAND+.05,LAND+.3))),front=True,head=6*math.sin(t*9))
    qf,qg=neighbours(t)
    if hit:qf.update(face=FRh['worry']);qg.update(face=GUh['frown'])
    house(f,C,540,y,1.05,(1-a)*6*math.sin(t*9),qk=alive(qk,t),qf=qf,qg=qg,qy=qy)
    if y>700:f[1300:]=ground[1300:]                # the rocky underside drops back into its hole
    if hit:
        puffs(f,t,540,1310,900,40,.65*max(.25,b**.4),(175,200,225),160)
    return f
def trio(f,C,t,u,mode):
    if mode=='calm':                               # relief, then the ground starts to shake
        sh=io(span(t,27.95,28.25))
        qf=fr_base(x=880,g=1520,face=FRh['worry'] if t<28.2 else FRh['shock'],an=lerp(20+14*math.sin(t*6),96,sh),af=lerp(140+20*math.sin(t*9),-70,sh))
        qg=gu_base(x=215,g=1510,face=GUh['frown'] if t<28.35 else GUh['shock'],an=lerp(10,80,sh),af=lerp(-10,-80,sh),head=10*math.sin(t*4))
        q=P(x=540,g=1570,front=True,face=step(t,[(0,LAUGH),(28.05,SURP),(28.55,WORRY)]),an=lerp(40+24*math.sin(t*8),70,sh),af=lerp(-40-24*math.sin(t*8),-70,sh),
            head=kf(t,[(28.1,0),(28.35,-14),(28.6,14),(28.85,-8)]),hy=-10*bump(t,28.0,28.25))
        for c,s in ((qf,1),(qg,2),(q,0)):
            c['x']+=sh*7*math.sin(t*46+s);c['ln']+=sh*10;c['lf']-=sh*10
        who(f,C,GU,alive(qg,t,2));who(f,C,FR,alive(qf,t,1));who(f,C,KF,alive(q,t))
def s17(t,u):
    sh=io(span(t,27.95,28.3));C=cam(1.06+.05*u/1.56,540,1060,(9*sh*math.sin(t*47),9*sh*math.cos(t*39)),1.2*sh*math.sin(t*9))@SHIFT
    f=sq(C);crowd(f,C,t);button(f,C,'red',900,1420,s=.75);trio(f,C,t,u,'calm')
    if sh>0:
        puffs(f,t,540,1270,1100,30,.5*sh,(150,180,215),200);rubble(f,t,int(14*sh),vy=-800,seed=120)
    return f
def s18(t,u):                                      # the whole square tears off
    e=1-(1-span(u,0,1.22))**2.2;C=cam(1.0,540,960,(14*math.sin(t*44)*(1-e*.6),14*math.cos(t*36)*(1-e*.6)),2*math.sin(t*3))
    f=bg(SKY,C@np.array([[1.14,0,-75],[0,1.14,-260+230*e],[0,0,1.]]))
    v.draw(f,GROUNDS,C,540,2060+500*e,1.15-.5*e)
    puffs(f,t,540,lerp(1500,1850,e),1000,46,.7*(1-.5*e),(160,185,215),420)
    y=lerp(1380,800,e)+8*math.sin(t*7);k=lerp(1.25,.74,e);x=540+10*math.sin(t*5)
    v.draw(f,ISLE,C,x,y,k,rot=3*math.sin(t*2.6))
    for R,dx,s,q in ((GU,-170,.34,P(face=GUh['shock'],an=150+30*math.sin(t*15),af=-150)),(FR,190,.36,P(f=-1,face=FRh['shock'],an=150,af=-150+30*math.sin(t*17))),(KH,0,.34,P(front=True,face=SHOCK,an=140+40*math.sin(t*13),af=-140))):
        q.update(x=x+dx*k/.74,g=y+12,s=s*k/.74,shadow=False)
        who(f,C,KF if R is KH else R,q)
    for i in range(12):v.glow(f,C,x+(i-5.5)*95*k,y+330*k+60*((t*2+i/12)%1),70*k,(80,170,255),.5)
    rubble(f,t,40,vy=1500,seed=60);flash(f,.5*(1-span(u,0,.12)));return f
def s19(t,u):                                      # the trio on the flying square: hold
    C=cam(1.0+.06*io(span(u,0,1.8)),540,1000,(5*math.sin(t*33),5*math.cos(t*27)),2.6*math.sin(t*2.4))
    f=bg(SKY,C@np.array([[1.16,0,-85-110*u],[0,1.16,-120],[0,0,1.]]),1.2)
    v.dots(f,t,50,(250,240,235),-1700,90,5,.5,.05)
    v.draw(f,ISLE,C,540,1250+14*math.sin(t*6),2.35)
    yb=1330+14*math.sin(t*6)
    calm=io(span(u,.4,.7));sway=math.sin(t*5)*(1-calm)
    # panicking outwards, then both slowly turn on him
    tg=.5+.5*io(abs(span(u,.62,1.12)*2-1));side=1 if u<.87 else -1
    idle=math.sin(t*2.4)
    qg=P(x=205,g=yb-20,f=-side,turn=tg,face=GUh['shock'] if u<.87 else GUh['frown'],an=lerp(150+14*math.sin(t*11),10,calm),af=lerp(-140-14*math.sin(t*11),-8,calm),
         lean=kf(u,[(1.1,0),(1.45,11,'back')])+idle,tilt=5*sway,head=lerp(8*math.sin(t*6),6,calm))
    qf=P(x=875,g=yb-15,f=side,turn=tg,face=FRh['shock'] if u<.87 else FRh['worry'],an=lerp(140+26*math.sin(t*15),14,calm),af=lerp(-140,-10,calm),
         lean=kf(u,[(1.1,0),(1.45,10,'back')])-idle,tilt=5*sway,head=lerp(6*math.sin(t*17),8,calm))
    shrug=kf(u,[(1.15,0),(1.42,1,'back')])
    q=P(x=540,g=yb+40,front=True,face=step(u,[(0,SHOCK),(.55,WORRY),(.9,SURP),(1.2,SLY),(1.58,BLINK),(1.66,SLY)]),
        an=lerp(lerp(150+12*math.sin(t*12),16,calm),66,shrug),af=lerp(lerp(-150-12*math.sin(t*12),-16,calm),-66,shrug),tilt=6*sway,
        head=kf(u,[(.5,0),(.9,-9),(1.05,-9),(1.2,9),(1.45,12)])+1.5*idle,hy=-13*shrug+2*idle,ln=8*(1-calm)+2,lf=-8*(1-calm)-2)
    jump(q,u,.02,60,.4);jump(qg,u,.06,50,.4);jump(qf,u,.1,60,.4)
    button(f,C,'red',945,yb-200,s=.5)
    who(f,C,GU,alive(qg,t,2));who(f,C,FR,alive(qf,t,1));who(f,C,KF,alive(q,t))
    rubble(f,t,22,vy=-900,seed=150);return f
SHOTS=[(0,s1),(1.5,s2),(3.4,s3),(4.64,s4),(6.08,s5),(8.12,s6),(9.36,s7),(11.56,s8),(12.84,s9),(14.22,s10),(15.94,s11),(17.38,s12),
       (19.88,s13),(21.14,s14),(23.48,s15),(25.8,s16),(27.42,s17),(28.98,s18),(30.22,s19)]
WHIPS=(11.56,14.22,25.8)
def scene(t):
    for s,fn in reversed(SHOTS):
        if t>=s-1e-6:return fn(t,t-s)
# ---------- captions: one white word, baseline at 71% ----------
WORDS=("زرّ أحمر في وسط الساحة مكتوب عليه لا تضغط! صاحبه قال لا! الحارس قال لا! وخطّاف؟ طبعاً ضغط ولا شي صار ضحك وقال مقلب! روّح للحوش وفتح الشبّاك الأرض صارت تحته! العمارة كلها طايرة! صاحبه يعيّط والحارس يعيّط وين زرّ الرجوع؟ خطّاف لقاه! زرّ أخضر مكتوب عليه رجوع ضغطه والعمارة رجعت لمكانها بس الساحة كلها طارت!").split()
TIMES=[0,.28,.66,.82,1.1,1.5,2.18,2.42,2.98,3.4,4.3,4.44,4.64,5.7,5.88,6.08,7.14,7.82,8.12,8.98,9.1,9.36,10.1,10.42,11.56,12.44,12.84,13.66,14.22,15.32,15.6,15.94,16.84,17.04,17.38,18.44,18.82,19.5,19.88,20.54,20.74,21.14,22.1,22.42,23.08,23.48,23.92,24.18,24.86,25.8,26.66,26.92,27.42,28.16,28.58,28.98]
assert len(WORDS)==len(TIMES)==56
FONT=ImageFont.truetype(T+'/Lalezar-arabic.ttf',132,layout_engine=ImageFont.Layout.RAQM);CAP={}
def caption(f,t):
    i=sum(t>=s-1e-6 for s in TIMES)-1
    if t>TIMES[-1]+1.4:return
    if i not in CAP:
        im=Image.new('RGBA',(900,340),(0,0,0,0));d=ImageDraw.Draw(im)
        d.text((450,230),WORDS[i],font=FONT,anchor='ms',direction='rtl',fill=(255,255,255,255),stroke_width=7,stroke_fill=(20,16,28,255))
        CAP[i]=dict(img=np.array(im)[...,[2,1,0,3]],ax=450,ay=230)
    v.draw(f,CAP[i],np.eye(3),540,int(H*.71),1+.12*max(0,1-(t-TIMES[i])/.1),grade=(1,1,1))
def frame(t):
    f=scene(t)
    for c in WHIPS:
        d=t-c
        if abs(d)<.11:
            a=1-abs(d)/.11;dx=int(420*a*a)
            f=cv2.warpAffine(f,np.float32([[1,0,-dx],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REFLECT);f=cv2.blur(f,(int(1+180*a),1))
    f=np.clip(f*np.float32((.97,1.0,1.025))+np.float32((3,2,4)),0,255).astype(np.uint8)
    caption(f,t);return f
def check():
    # walk: the planted foot's world x must not move within a step, measured through the drawing matrices
    worst=0
    for R,s in ((KH,1),(GU,1),(INV,1)):
        prev=None
        for i in range(400):
            d=i*2.0;q=walk(R,P(x=d,s=s),d);A=G_of(R,q);hip,_,_,hn,hf=skeleton(R,q)
            st=int(d/(2*R.L*SA*R.K*s)+.5);even=st%2==0;h,ang=(hn,q['ln']) if even else (hf,q['lf'])
            foot=M(h[0],h[1],0,0,ang)@(0,R.L,1);w=A@foot
            if prev and prev[0]==st:worst=max(worst,abs(w[0]-prev[1]),abs(w[1]-prev[2]))
            prev=(st,w[0],w[1])
    assert worst<.01,worst
    for at in (PRESS_T,GREEN_T):
        ang=[hero_press(float(t),at)['af'] for t in np.linspace(at-.2,at,61)]
        assert all(b<=a+1e-9 for a,b in zip(ang,ang[1:])),'strike arm is not monotonic'
        for t in np.linspace(at,at+.28,12):
            p=hand(hero_press(float(t),at));assert abs(p[0]-TGT[0])<5 and abs(p[1]-TGT[1])<5,(t,p,TGT)
        print('strike',at,'angle',round(ang[0]),'->',round(ang[-1],1),'| hand',np.round(hand(hero_press(at+.1,at))),'cap top',round(CAP_TOP),'hand end target',np.round(TGT))
    print('planted foot drift px',round(worst,4),'| XP',round(XP),'lean',LEAN,'| standing leg/shoe right edge',round(XP+(KH.tw*.2+KH.legF.shape[1]/2)*KH.K),'button left',round(PX-PED['ax']*KP))
if __name__=='__main__':
    m=sys.argv[1]
    if m=='check':check()
    elif m=='stills':
        ims=[cv2.resize(frame(float(a)),(360,640),interpolation=cv2.INTER_AREA) for a in sys.argv[3:]]
        for a,im in zip(sys.argv[3:],ims):cv2.putText(im,a,(6,632),0,.6,(0,255,255),2)
        while len(ims)%6:ims.append(np.zeros_like(ims[0]))
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(ims[i:i+6]) for i in range(0,len(ims),6)]))
    else:
        for i in range(int(sys.argv[3]),int(sys.argv[4])):cv2.imwrite(f'{sys.argv[2]}/{i:05d}.jpg',frame(i/FPS),[cv2.IMWRITE_JPEG_QUALITY,95])
