# Part-based KHTTAF rig proof: ChatGPT parts+faces, code moves them. usage: rig.py stills out.jpg T.. | rig.py render DIR | rig.py slide
import sys,os,math,cv2,numpy as np
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D+'/../khttaf-test-roblox/v2']
import film as v                                   # square plate, camera, button and «لا تضغط!» sign of roblox v2
key=v.key;FPS=30;DUR=3.8;K=.78;G=1570
clamp=lambda x,a=0,b=1:max(a,min(b,x))
io=lambda u:u*u*(3-2*u)
lerp=lambda a,b,u:a+(b-a)*u
def kf(t,keys):                                    # (time, value[, ease into it])
    if t<=keys[0][0]:return keys[0][1]
    for a,b in zip(keys,keys[1:]):
        if t<b[0]:
            u=(t-a[0])/(b[0]-a[0]);e=b[2] if len(b)>2 else 'io'
            u={'io':io(u),'in':u*u*u,'out':1-(1-u)**3,'back':1+2.7*(u-1)**3+1.7*(u-1)**2}[e]
            return lerp(a[1],b[1],u)
    return keys[-1][1]
# ---------- parts ----------
def prem(a):
    a=a.astype(np.float32);a[...,:3]*=a[...,3:]/255;return a
sheet=key(cv2.imread(D+'/parts/parts.png'))
n,lab,st,ce=cv2.connectedComponentsWithStats((sheet[...,3]>60).astype(np.uint8),8)
ids=sorted([i for i in range(1,n) if st[i,4]>800],key=lambda i:(ce[i][1]>512,ce[i][0]))
assert len(ids)==9 or len(ids)==8,len(ids)
def part(i):
    x,y,w,h,_=st[i];m=cv2.dilate((lab==i).astype(np.uint8),np.ones((5,5),np.uint8))
    s=sheet.copy();s[...,3]=s[...,3]*m
    return prem(s[y-3:y+h+3,x-3:x+w+3]),np.array([x-3,y-3.])
top=[i for i in ids if ce[i][1]<=512];bot=[i for i in ids if ce[i][1]>512]
HEAD,TORSO,SA,SB=[part(i) for i in top];ARMN,ARMF,LEGN,LEGF=[part(i) for i in bot]
face=key(cv2.imread(D+'/parts/faces.png'))
FACE=[prem(face[y-110:y+200,x-170:x+170]) for y in (248,745) for x in (192,576,960,1344)]   # anchor (170,110)=between eyes
# ---------- geometry, in parts-sheet pixels ----------
HIP=np.array((772,452.));NECK=np.array((812,205.))-HIP
SH_N=np.array((668,232.))-HIP;SH_F=np.array((898,228.))-HIP
STR=(np.array((792,212.))-HIP,np.array((884,212.))-HIP)
def local(p,xy):return np.array(xy,float)-p[1]
PIV={'armn':local(ARMN,(229,632)),'armf':local(ARMF,(559,632)),'legn':local(LEGN,(908,628)),'legf':local(LEGF,(1272,628))}
LS=.92;ARMS=1.08
HOFF={'n':np.array((-80,-6.))*K,'f':np.array((80,-16.))*K};GROUND={'n':G,'f':G-8}
SOLE=[np.array(p,float)*K*LS for p in ((17,342),(-74,330),(116,330))]      # sole centre, heel, toe from hip pivot
def rot(v_,deg):                                   # screen rotation: +deg swings a hanging limb forward (right)
    c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg));return np.array((v_[0]*c+v_[1]*s,-v_[0]*s+v_[1]*c))
def M(world,pivot,deg,sx,sy=None):
    sy=sx if sy is None else sy;c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    A=np.array([[c*sx,s*sy],[-s*sx,c*sy]]);return np.column_stack([A,world-A@pivot])
def blit(f,C,img,T,grade=(1,1,1),clip=None):
    A=(C@np.vstack([T,[0,0,1]]))[:2];h,w=img.shape[:2];q=A@np.array([[0,w,0,w],[0,0,h,h],[1,1,1,1]])
    x0,y0=max(0,int(q[0].min())),max(0,int(q[1].min()));x1,y1=min(1080,int(q[0].max())+2),min(1920,int(q[1].max())+2)
    if x1<=x0 or y1<=y0:return
    A=A.copy();A[:,2]-=(x0,y0);o=cv2.warpAffine(img,A,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR)
    d=f[y0:y1,x0:x1];d[:]=np.clip(d*(1-o[...,3:]/255)+o[...,:3]*np.float32(grade),0,255).astype(np.uint8)
# ---------- walk: the stance sole is pinned; the hip follows from the leg angle ----------
SA_=.30;A=math.degrees(math.asin(SA_));STEPS=[(0,.36,'n',-SA_),(.36,.72,'f',-SA_),(.72,1.02,'n',0)];WEND=1.02
XS=640;PX=875
def stance_x(th,leg):return HOFF[leg][0]+rot(SOLE[0],th)[0]
def plan(x0):
    F=x0+stance_x(A,'n');out=[];hip=x0
    for a,b,leg,end in STEPS:
        th1=math.degrees(math.asin(end));hip1=F-stance_x(th1,leg);out.append((a,b,leg,end,F))
        other='f' if leg=='n' else 'n';F=hip1+stance_x(A,other)
    return out,hip1
_,e=plan(0);PLAN,e=plan(XS-e);assert abs(e-XS)<1e-6
def walk(t):
    for a,b,leg,end,F in PLAN:
        if t<b or b==WEND:break
    u=clamp((t-a)/(b-a));th=math.degrees(math.asin(lerp(SA_,end,u)))
    other='f' if leg=='n' else 'n'
    th2=lerp(-A,A if end else 0,io(u));lift=26*math.sin(math.pi*u)
    hx=F-stance_x(th,leg);low=max(rot(p,th)[1] for p in SOLE[1:])
    hy=GROUND[leg]-low-HOFF[leg][1]
    return hx,hy,{leg:(th,0),other:(th2,lift)},leg,F
def stand_y():return G-max(p[1] for p in SOLE[1:])-HOFF['n'][1]
# ---------- choreography ----------
def arm_end(shoulder,target):
    d=target-shoulder;return math.degrees(math.atan2(d[0],d[1]))
TCON=2.78
_sh=np.array((XS,stand_y()))+rot(SH_N*K,180-180) if False else None
def torso_pt(hip,lean,p):return hip+rot(p*K,-lean) if False else hip+np.array((p[0]*math.cos(math.radians(lean))-p[1]*math.sin(math.radians(lean)),p[0]*math.sin(math.radians(lean))+p[1]*math.cos(math.radians(lean))))*K
PEDK=v.K['press'];PED=v.PED;PH=PED['img'].shape[0];DOME_TOP=G-PED['ay']*PEDK
HANDLEN=(ARMN[0].shape[0]-3-PIV['armn'][1])*K*ARMS
shc=torso_pt(np.array((XS,stand_y())),32,SH_N);TARGET=np.array((PX+14,DOME_TOP+92))
CON=arm_end(shc,TARGET);REACH=np.linalg.norm(TARGET-shc)/HANDLEN;assert REACH<1.25,REACH
def pose(t):
    p={}
    if t<WEND:hx,hy,legs,leg,F=walk(t)
    else:hx,hy,legs=XS,stand_y(),{'n':(0,0),'f':(0,0)}
    hop=0
    if t>=2.98:
        u=clamp((t-2.98)/.37);hx=XS-84*(1-(1-u)**2);hop=105*4*u*(1-u) if u<1 else 0
        sp=math.sin(math.pi*u);legs={'n':(24*sp,0),'f':(-20*sp,0)}
    sq=1-.035*math.exp(-(t-3.35)*16)*math.cos((t-3.35)*30) if t>=3.35 else 1
    sw=walk(max(0,t-.05))[2]['n'][0] if t<WEND+.05 else 0
    p.update(hx=hx,hy=hy-hop,legs=legs,sq=sq,hop=hop)
    p['lean']=kf(t,[(0,5),(.95,5),(1.16,-4),(1.36,0),(1.62,8),(2.0,8),(2.18,2),(2.38,0),(2.64,-13,'out'),(2.70,-13),(TCON,32,'in'),(2.95,33),(3.14,-15,'out'),(3.42,5),(3.62,-1),(3.8,0)])
    walkarm=-1.5*sw
    p['armn']=walkarm if t<1.0 else kf(t,[(1.0,walk(.95)[2]['n'][0]*-1.5),(1.18,9),(1.34,-3),(1.5,0),(2.36,0),(2.64,-142,'back'),(2.70,-148),(2.7001,212),(TCON,CON,'in'),(2.95,CON),(3.14,-148,'out'),(3.40,-38),(3.58,12),(3.8,0)])
    p['armf']=-walkarm if t<1.0 else kf(t,[(1.0,walk(.95)[2]['n'][0]*1.5),(1.22,-8),(1.40,2),(1.55,0),(2.40,0),(2.66,-32),(TCON,-24),(2.98,-20),(3.18,152,'out'),(3.46,30),(3.66,-10),(3.8,0)])
    lag=t-.06
    p['head']=kf(lag,[(0,2),(.95,2),(1.15,-3),(1.34,0),(1.56,15,'back'),(1.96,15),(2.12,-5),(2.34,7),(2.62,-11),(TCON,14),(2.95,17),(3.16,-17,'out'),(3.45,7),(3.7,0)])+(1.6*math.sin(2*math.pi*lag/.36) if lag<WEND else 0)
    p['lookx']=kf(t,[(0,46),(1.34,46),(1.52,62,'out'),(1.96,62),(2.10,-38,'out'),(2.30,-38),(2.46,54,'out'),(2.98,54),(3.14,28),(3.8,28)])
    p['looky']=kf(t,[(1.34,0),(1.52,26,'out'),(1.94,26),(2.08,0),(2.38,4),(2.5,18),(2.95,18),(3.14,-6),(3.6,8)])
    p['face']=[f for s,f in [(0,0),(.55,1),(.67,0),(1.70,1),(1.84,0),(2.24,2),(2.76,3),(3.02,4),(3.52,7),(3.66,1),(3.74,7)] if t>=s][-1]
    return p
# drawstrings: a damped pendulum driven by the chest's acceleration and the lean
def springs():
    xs=[];ang=vel=0;out=[]
    for i in range(int(DUR*FPS)+2):
        p=pose(i/FPS);xs.append(torso_pt(np.array((p['hx'],p['hy'])),p['lean'],STR[0]))
        ax=xs[-1]-2*xs[-2]+xs[-3] if i>1 else np.zeros(2)
        for _ in range(4):
            vel+=(-(ang-p['lean']*.25)*150-vel*7)/(4*FPS)+(-ax[0]*.85-ax[1]*.35)/4*(1 if i>2 else 0);ang+=vel/(4*FPS)
        vel=clamp(vel,-260,260);ang=clamp(ang,-38,38);out.append(ang)
    return out
STRANG=springs()
def character(f,C,t,p):
    hip=np.array((p['hx'],p['hy']));sq=p['sq'];lean=p['lean']
    hip=np.array((hip[0],G-(G-hip[1])*sq))
    def tp(q):return torso_pt(hip,lean,q)
    v.shadow(f,C,p['hx']+10,G-6,190*(1-p['hop']/260),30*(1-p['hop']/260),.48*(1-p['hop']/200))
    def leg(s,pic,piv,grade):
        th,lift=p['legs'][s];blit(f,C,pic[0],M(hip+HOFF[s]+(0,-lift),piv,th,K*LS),grade)
    def arm(s,pic,piv,sh,grade):
        k=K*ARMS*(1 if s=='n' else .97);st=kf(t,[(2.66,1),(TCON,REACH,'in'),(2.95,REACH),(3.08,1)]) if s=='n' else 1     # tiny stretch so the hand lands on the dome
        blit(f,C,pic[0],M(tp(sh),piv,p['arm'+s],k,k*st),grade)
    arm('f',ARMF,PIV['armf'],SH_F,(.80,.80,.82))
    leg('f',LEGF,PIV['legf'],(.78,.78,.8));leg('n',LEGN,PIV['legn'],(1,1,1))
    tpiv=local(TORSO,HIP);blit(f,C,TORSO[0],M(hip,tpiv,-lean,K,K*sq))
    for i,s in enumerate((SA,SB)):
        piv=np.array((s[0].shape[1]*.35,8.));blit(f,C,s[0],M(tp(STR[i]),piv,STRANG[min(len(STRANG)-1,max(0,int(round(t*FPS))-i))],K*.74))
    # head + face (the face slides on the ball: that is the head turn)
    neck=tp(NECK);hp=np.array((HEAD[0].shape[1]/2,HEAD[0].shape[0]-26.))
    head=HEAD[0].copy();h,w=head.shape[:2]
    n=p['face'];u=[t-s for s in (.55,.67,1.70,1.84,2.24,2.76,3.02,3.52,3.66,3.74) if 0<=t-s<.07]
    fy=.45 if u and u[0]<.034 else (.8 if u else 1)
    lx=p['lookx'];fs=.70;sx=fs*(1-abs(lx)/420)
    ctr=np.array((w/2+lx,h*.47+p['looky']))
    T=np.float32([[sx,0,ctr[0]-sx*170],[0,fs*fy,ctr[1]-fs*fy*110]])
    o=cv2.warpAffine(FACE[n],T,(w,h),flags=cv2.INTER_LINEAR)
    o*=(head[...,3:]/255);head[...,:3]=head[...,:3]*(1-o[...,3:]/255)+o[...,:3]
    up=abs((p['armn']+180)%360-180)>82                          # a raised arm passes behind the big head, not across the face
    if up:arm('n',ARMN,PIV['armn'],SH_N,(1,1,1))
    blit(f,C,head,M(neck,hp,-(lean*.35+p['head']),K,K*sq))
    if not up:arm('n',ARMN,PIV['armn'],SH_N,(1,1,1))
def button(f,C,t):
    v.shadow(f,C,PX,G-8,190,34,.55)
    u=t-TCON
    sy=1 if u<0 else (.42 if t<2.96 else 1-.58*math.exp(-(t-2.96)*14)*math.cos((t-2.96)*30))
    img=PED['img'];cut=int(PH*.315)
    base=img.copy();base[:cut-2,:,3]=0;dome=img[:cut].copy()
    def at(im,sy_,anchor_y):blit(f,C,prem(im),np.array([[PEDK,0,PX-PEDK*PED['ax']],[0,PEDK*sy_,anchor_y-PEDK*sy_*(im.shape[0])]]))
    at(base,1,G+PEDK*(img.shape[0]-PED['ay']));at(dome,sy,G-PEDK*(PED['ay']-cut))
    v.sign(f,C,PX,G,PEDK)
def frame(t,still_cam=False):
    z=1.0+.07*io(clamp(t/3.0))
    a=math.exp(-(t-TCON)*10) if t>=TCON else 0
    C=v.cam(z,600,1120,(14*a*math.sin(t*95),18*a*math.cos(t*83)))@v.SHIFT
    f=v.plate('sq',C,blur=.8,extra=v.SQ)
    button(f,C,t);character(f,C,t,pose(t))
    if TCON+.06<=t<TCON+.34:v.ring(f,C,PX,DOME_TOP+50,(t-TCON-.06)/.28)
    return np.clip(f*np.float32((.97,1.0,1.025))+np.float32((3,2,4)),0,255).astype(np.uint8)
def slide():
    worst=worstc=0
    for a,b,leg,end,F in PLAN:
        xs=[];cs=[]
        for i in range(int(math.ceil(a*FPS-1e-6)),int(math.ceil(b*FPS-1e-6))):
            hx,hy,legs,l,_=walk(i/FPS);assert l==leg
            pts=[hx+HOFF[leg][0]+rot(q,legs[leg][0])[0] for q in SOLE]
            xs.append(pts[0]);cs.append(hy+HOFF[leg][1]+max(rot(q,legs[leg][0])[1] for q in SOLE[1:])-GROUND[leg])
        worst=max(worst,max(xs)-min(xs));worstc=max(worstc,max(abs(c) for c in cs))
        print(f'step {a}-{b} {leg}: {len(xs)} frames, sole x {min(xs):.3f}..{max(xs):.3f}')
    assert worst<.01 and worstc<.01
    print('max planted sole drift px',round(worst,4),'| max ground gap px',round(worstc,4),'| arm contact angle',round(CON,1),'start x',round(PLAN[0][4],1))
if __name__=='__main__':
    m=sys.argv[1]
    if m=='slide':slide()
    elif m=='stills':
        ims=[cv2.resize(frame(float(a)),(360,640),interpolation=cv2.INTER_AREA) for a in sys.argv[3:]]
        while len(ims)%6:ims.append(np.zeros_like(ims[0]))
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(ims[i:i+6]) for i in range(0,len(ims),6)]))
    else:
        for i in range(int(sys.argv[3]),int(sys.argv[4])):cv2.imwrite(f'{sys.argv[2]}/{i:05d}.png',frame(i/FPS))
