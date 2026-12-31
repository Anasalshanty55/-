# KHTTAF test v2: ChatGPT plates + ChatGPT animation frames. usage: film.py stills T.. | film.py frames A B | film.py clip A B out
import cv2,numpy as np,sys,math,os
from sprites import *
os.chdir(os.path.dirname(os.path.abspath(__file__)))
W,H,FPS,DUR=1080,1920,30,12.6
clamp=lambda x,a=0,b=1:max(a,min(b,x))
span=lambda t,a,b:clamp((t-a)/(b-a))
eo=lambda k:1-(1-k)**4
io=lambda k:k*k*(3-2*k)
def back(k):
    k=clamp(k);c=1.9;return 1+(c+1)*(k-1)**3+c*(k-1)**2
def lerp(a,b,k):return a+(b-a)*k
rng=np.random.default_rng(3);P=rng.random((160,5))
def cover(path):
    i=cv2.imread(path);k=max(W/i.shape[1],H/i.shape[0])
    i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4)
    x=(i.shape[1]-W)//2;y=(i.shape[0]-H)//2
    return i[y:y+H,x:x+W]
tx={f[:-4]:cv2.imread('txt/'+f,-1) for f in os.listdir('txt')}
def blend(dst,spr,M,a=1.0,grade=None):
    o=cv2.warpAffine(spr,M,(dst.shape[1],dst.shape[0]),flags=cv2.INTER_CUBIC)
    al=o[...,3:].astype(np.float32)/255*a;c=o[...,:3].astype(np.float32)
    if grade is not None:c=np.clip(c*np.float32(grade),0,255)
    dst[:]=(dst*(1-al)+c*al).astype(np.uint8)
def place(dst,spr,x,y,k,ax,ay,sx=1,sy=1,rot=0,grade=None,a=1):
    """put the sprite's anchor (ax,ay) at world (x,y), scaled k, squash sx/sy about the anchor"""
    M=np.array([[k*sx,0,x-k*sx*ax],[0,k*sy,y-k*sy*ay],[0,0,1]])
    if rot:R=np.vstack([cv2.getRotationMatrix2D((x,y),rot,1),[0,0,1]]);M=R@M
    blend(dst,spr,M[:2],a,grade)
def over(f,spr,x,y,sc=1,rot=0,a=1):
    if a<=0 or sc<=.01:return
    h,w=spr.shape[:2];place(f,spr,x,y,sc,w/2,h/2,rot=rot,a=a)
def shadow(f,x,y,rx,ry,a=.5):
    m=np.zeros((H//4,W//4),np.float32);cv2.ellipse(m,(int(x/4),int(y/4)),(int(rx/4),int(ry/4)),0,0,360,a,-1,cv2.LINE_AA)
    m=cv2.resize(cv2.GaussianBlur(m,(0,0),max(1,ry/7)),(W,H))[...,None];f[:]=(f*(1-m)+np.float32((22,8,14))*m).astype(np.uint8)
def glow(f,x,y,r,col,k):
    if k<=0:return
    yy,xx=np.ogrid[0:H:4,0:W:4];g=np.exp(-((xx-x)**2+(yy-y)**2)/(r*r)).astype(np.float32)
    g=cv2.resize(g,(W,H))[...,None]*k;f[:]=np.clip(f+g*np.float32(col),0,255).astype(np.uint8)
def motes(f,t,col=(170,215,255),a=.35):
    o=f.copy()
    for p in P[:45]:cv2.circle(o,(int((p[0]*W+30*math.sin(t*(1+p[2])+p[3]*7))%W),int((p[1]*H-t*(20+60*p[2]))%H)),int(1.5+3*p[3]),col,-1,cv2.LINE_AA)
    cv2.addWeighted(o,a,f,1-a,0,f)
def camera(world,cx,cy,z,sh=(0,0),rot=0):
    hw,hh=W/2/z,H/2/z;cx=clamp(cx,hw,W-hw);cy=clamp(cy,hh,H-hh)
    M=cv2.getRotationMatrix2D((cx,cy),rot,z);M[0,2]+=W/2-cx+sh[0];M[1,2]+=H/2-cy+sh[1]
    f=cv2.warpAffine(world,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    return f,lambda x,y:(M[0,0]*x+M[0,1]*y+M[0,2],M[1,0]*x+M[1,1]*y+M[1,2])
def pop(t,at):   # 3-frame stretch/settle on a pose swap (whole drawing only)
    u=t-at
    if u<0 or u>.2:return 1,1
    q=math.exp(-u*18)*math.cos(u*34)*.05
    return 1-q*.6,1+q
def pick(t,keys):   # keys: [(start,frame)] -> (frame, start)
    fr,at=keys[0][1],keys[0][0]
    for s,n in keys:
        if t>=s:fr,at=n,s
    return fr,at

# ---------- shot 2: the press (sheet s2 = character + button drawn by ChatGPT) ----------
def load_s2():
    c=cells('sheets/s2.png')
    ref=cv2.imread('sheets/s2.png')[380:475,230:352]          # pedestal base of frame 1
    fr=[];an=[]
    for f,(x0,y0,cw,ch) in c:
        sheet=cv2.imread('sheets/s2.png')[y0:y0+ch,x0+150:x0+cw]
        _,_,_,loc=cv2.minMaxLoc(cv2.matchTemplate(sheet,ref,cv2.TM_CCOEFF_NORMED))
        fr.append(f);an.append((x0+150+loc[0]+61,y0+loc[1]+93))   # bottom centre of pedestal
    return on_anchor(fr,an,(640,640),(420,600))
S2=None;BG={};SKY=cv2.imread('plates/building.png')[20:290,700:1012]
def bg(n,blur=0):
    k=(n,blur)
    if k not in BG:
        i=cover('plates/'+n+'.png');BG[k]=cv2.GaussianBlur(i,(0,0),blur) if blur else i
    return BG[k]
S2KEYS=[(0,0),(.45,1),(.78,0),(.9,2),(1.24,3),(1.36,4),(1.66,5),(1.95,6),(2.32,7)]
PED=(742,1640);K2=2.15
def shot2(t):   # local time
    global S2
    if S2 is None:S2=load_s2()
    n,at=pick(t,S2KEYS);sx,sy=pop(t,at)
    w=bg('nopedestal',1.4).copy()
    shadow(w,PED[0]+10,PED[1]-6,230,42,.6)
    charx=PED[0]-180*K2
    hop=n==5
    shadow(w,charx+(30 if hop else 0),PED[1]-4,(120 if hop else 175),(22 if hop else 34),.3 if hop else .55)
    breathe=1+.006*math.sin(t*5.5)
    dy=-28*math.sin(math.pi*span(t,1.66,1.95))+(-10*io(span(t,.9,1.24)) if n==2 else 0)
    place(w,S2[n],PED[0],PED[1]+(dy if n in(2,5) else 0),K2,420,600,sx,sy*breathe,grade=(.90,.95,1.0))
    hit=t>=1.36;a=math.exp(-(t-1.36)*9) if hit else 0
    z=1.17+.05*io(span(t,0,1.2))+(.09*(1-io(span(t,1.8,2.4))) if hit else 0)
    f,to=camera(w,520,lerp(1060,1100,io(span(t,0,1.2)))-60*io(span(t,1.8,2.5)),z,(22*a*math.sin(t*95),28*a*math.cos(t*83)))
    bx,by=to(PED[0],PED[1]-230*K2*.82)
    glow(f,bx,by,150,(30,30,255),.16+.12*math.sin(t*9)+(.4*a if hit else 0))
    if hit and t<1.8:
        r=(t-1.36)/.44;o=f.copy();cv2.ellipse(o,(int(bx),int(by)),(int(90+900*eo(r)),int(45+420*eo(r))),0,0,360,(235,245,255),int(28*(1-r))+2,cv2.LINE_AA);cv2.addWeighted(o,1-r,f,r,0,f)
    h=span(t,1.36,1.4)*(1-span(t,1.4,1.55))
    if h>0:f=cv2.addWeighted(f,1-.5*h,np.full_like(f,255),.5*h,0)
    motes(f,t)
    g=t+2.28
    if 3.64<=g<3.98:over(f,tx['pressed'],540,260,back(span(g,3.64,3.86)),-6,1-span(g,3.9,3.98))
    if g>=3.98:q=span(g,3.98,4.3);over(f,tx['nothing'],540,lerp(100,250,back(q)),1,2*math.sin(t*4),min(1,q*3))
    return f
def feet_anchor(f,cell,mode):
    x0,y0,cw,ch=cell;a=f[y0:y0+ch,x0:x0+cw]
    al=a[...,3]>128;ys,xs=np.nonzero(al);bot=ys.max()
    if mode=='waist':
        row=np.nonzero(al[bot-8:bot-2].any(0))[0];return (x0+(row.min()+row.max())/2,y0+bot)
    if mode=='head':
        band=al[ys.min()+40:ys.min()+110];dark=band&(a[ys.min()+40:ys.min()+110,:,:3].max(2)<70)
        return (x0+np.nonzero(dark)[1].mean(),y0+bot)
    low=a[bot-70:bot+1];b,g,r=[low[...,i].astype(int) for i in range(3)]
    blue=(low[...,3]>128)&(b>120)&(b>r+60)
    return (x0+np.nonzero(blue)[1].mean(),y0+bot)
def load(n,modes):
    c=cells(f'sheets/{n}.png');rows={}
    an=[feet_anchor(f,cell,m) for (f,cell),m in zip(c,modes)]
    for j in (0,1):                                   # one ground line per row (airborne frames keep their height)
        base=max(a[1] for a in an[4*j:4*j+4])
        an[4*j:4*j+4]=[(a[0],base) for a in an[4*j:4*j+4]]
    out=on_anchor([f for f,_ in c],an,(640,640),(320,600))
    for f in out:                                     # mild sharpen: sprites are upscaled about 2x
        bl=cv2.GaussianBlur(f[...,:3],(0,0),1.1);f[...,:3]=cv2.addWeighted(f[...,:3],1.45,bl,-.45,0)
    return out
SPR={}
def spr(n):
    if n not in SPR:
        SPR[n]=load(n,{'s1':['head']*4+['feet']*4,'s3':['feet','head','head','feet','feet','feet','feet','feet'],'s4':['waist']*8}[n])
    return SPR[n]
def actor(w,s,x,fy,k,t,at,grade,sh=.55,lift=0,breathe=True,rot=0):
    sx,sy=pop(t,at)
    shadow(w,x+12,fy-4,95*k*(1 if not lift else .7),15*k,sh*(1 if not lift else .5))
    if breathe:sy*=1+.007*math.sin(t*5.5)
    place(w,s,x,fy-lift,k,320,600,sx,sy,rot,grade=grade)

# ---------- shot 1: walks in, notices, checks nobody is looking, blinks, tempted ----------
S1KEYS=[(0,0),(.17,1),(.34,2),(.51,4),(1.05,5),(1.42,6),(1.54,4),(1.8,7)]
def shot1(t):
    s=spr('s1');n,at=pick(t,S1KEYS)
    w=bg('room').copy()
    x=lerp(165,265,io(span(t,0,.51))*.3+span(t,0,.51)*.7);fy=1590
    lift=10*math.sin(math.pi*span(t%.17,0,.17)) if t<.51 else 0
    if n==7:x+=5*math.sin(t*46);lift=max(0,6*math.sin(t*23))
    actor(w,s[n],x,fy,2.1,t,at,(.92,.96,1.0),lift=lift,breathe=t>=.51)
    pun=eo(span(t,1.34,1.6))
    f,to=camera(w,lerp(500,520,io(span(t,0,2.28))),lerp(1100,1140,io(span(t,0,2.28))),1.04+.05*io(span(t,0,2.28))+.08*pun)
    px,py=to(682,1440)
    over(f,tx['plaque'],px,py,(.85+.15*back(span(t,0,.35)))*1.5*(1+.18*math.sin(math.pi*span(t,1.34,1.7))),-2+(5*math.sin((t-1.34)*30)*math.exp(-(t-1.34)*6) if t>1.34 else 0))
    ex,ey=to(682,1080);glow(f,ex,ey,200,(30,30,255),.14+.12*math.sin(t*7)+.1*pun)
    motes(f,t);return f

# ---------- shot 3: laughs it off, runs, pushes the shutters, is blown back ----------
S3KEYS=[(0,0),(.45,1),(.57,2),(.69,1),(.8,3),(1.0,4),(1.27,5),(1.58,6),(1.82,7)]
OPEN=1.0
def shot3(t):
    s=spr('s3');n,at=pick(t,S3KEYS)
    base=bg('window',.7);w=base.copy()
    op=span(t,OPEN,OPEN+.32)
    if t>=OPEN:                                       # shutter halves (cropped from the plate) swing on their hinges
        x0,y0,x1,y1=62,566,632,1062;sky=cv2.resize(SKY,(x1-x0+60,y1-y0+60))
        w[y0:y1,x0:x1]=sky[int(30-20*op):int(30-20*op)+y1-y0,30:30+x1-x0]
        for i in range(60):cv2.circle(w,(int(x0+P[i,0]*(x1-x0)),int(y0+(P[i,1]*(y1-y0)+t*260*(.3+P[i,2]))%(y1-y0))),int(1+2.4*P[i,3]),(255,240,230),-1,cv2.LINE_AA)
        th=min(2.6*back(span(t,OPEN,OPEN+.45))*.97,2.7);c=math.cos(th);mid=347
        for a,b,h in ((x0,mid,44),(mid,x1,648)):
            pan=base[y0:y1,a:b];pan=np.dstack([np.clip(pan*(1-.45*math.sin(min(th,math.pi))),0,255).astype(np.uint8),np.full(pan.shape[:2],255,np.uint8)])
            hinge=x0 if a==x0 else x1;cc=c if abs(c)>.03 else .03
            M=np.float32([[cc,0,hinge+(a-hinge)*cc],[0,1,y0]])
            blend(w,pan,M)
    flash=op*math.exp(-max(0,t-OPEN-.25)*2)
    if op>0:
        w[:]=cv2.addWeighted(w,1-.2*op,np.full_like(w,(90,40,25)),.2*op,0)
        glow(w,347,815,520,(255,170,120),.1*op+.6*flash)
    if t<.45:x,fy,k=760,1650,2.05;x+=14*math.sin(t*19)
    elif t<.8:q=span(t,.45,.8);x,fy,k=lerp(720,370,q),lerp(1620,1430,q),lerp(2.0,1.8,q)
    elif t<1.27:x,fy,k=352,1430,1.8
    else:q=eo(span(t,1.27,1.75));x,fy,k=lerp(380,640,q),lerp(1450,1680,q),lerp(1.85,2.05,q)
    lift=0
    if .45<=t<.8:lift=18*abs(math.sin((t-.45)*math.pi/.12))
    if 1.27<=t<1.58:lift=80*math.sin(math.pi*span(t,1.27,1.58))
    if .8<=t<1.0:fy+=0
    grade=(1.0,.95,.95) if op>.3 else (.9,.94,.97)
    actor(w,s[n],x,fy,k,t,at,grade,sh=.45,lift=lift,breathe=t<.45 or t>1.8)
    r=span(t,1.72,2.14)**3;kk=io(span(t,0,1.2))
    sh=math.exp(-(t-OPEN)*3)*11 if t>OPEN else 0
    f,to=camera(w,lerp(lerp(600,520,kk),347,r),lerp(lerp(1150,1080,kk),815,r),1.03+.05*kk+.5*r,(sh*math.sin(t*41),sh*math.cos(t*33)))
    motes(f,t+5,(255,224,207),.35)
    g=t+5.0
    if 5.45<=g<6.05:over(f,tx['prank'],540,260,back(span(g,5.45,5.75)),8*math.cos((g-5.45)*14)*math.exp(-(g-5.45)*3),1-span(g,5.9,6.05))
    return f

# ---------- shot 4: pops out of the window of the flying building ----------
S4KEYS=[(0,0),(.55,1),(1.05,7),(1.17,1),(1.72,2),(2.15,3),(3.16,6),(3.55,4),(3.95,5),(4.35,6),(4.9,7)]
ROCKS=None
def shot4(t):
    global ROCKS
    s=spr('s4');n,at=pick(t,S4KEYS)
    base=bg('building')
    if ROCKS is None:                                 # rock bits cut from the plate itself
        src=cv2.imread('plates/building.png');ROCKS=[]
        for cx,cy,r in ((128,1155,22),(292,1129,18),(510,1239,20),(692,1194,16),(101,1096,14)):
            crop=src[cy-r:cy+r,cx-r:cx+r];m=np.zeros((2*r,2*r),np.uint8);cv2.circle(m,(r,r),r-5,255,-1)
            ROCKS.append(np.dstack([crop,cv2.GaussianBlur(m,(9,9),3)]))
    Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    ax,ay,bx,by=400,1185,-80,1850;vx,vy=bx-ax,by-ay;q=np.clip(((X-ax)*vx+(Y-ay)*vy)/(vx*vx+vy*vy),0,1)
    FL=np.exp(-(np.hypot(X-ax-q*vx,Y-ay-q*vy)/(70+100*q))**2)*np.clip((Y-1170)/50,0,1)
    w=cv2.remap(base,X+FL*(11*np.sin(Y*.05+t*26)+7*np.sin(Y*.11+X*.04+t*41)),Y+FL*12*np.sin(X*.06+Y*.03+t*31),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    glow(w,400,1195,220,(40,150,255),.26+.14*math.sin(t*37)+.1*math.sin(t*23))
    # character, hidden below the sill line
    rise=back(span(t,.04,.45));sh=0
    x,y=524,900+(1-rise)*240
    if n==2:y-=22*math.sin(math.pi*span(t,1.72,2.15))
    if 2.15<=t<3.16:x+=6*math.sin(t*31);y+=4*math.sin(t*38)
    if n==1:y+=8*math.sin((t-.55)*4)
    if n==6 and t<4.9:y+=6*math.sin(t*15)
    sx,sy=pop(t,at);layer=np.zeros((H,W,4),np.uint8)
    M=np.array([[.8*sx,0,x-.8*sx*320],[0,.8*sy*(1+.008*math.sin(t*5.5)),y-.8*sy*(1+.008*math.sin(t*5.5))*600],[0,0,1]])
    M=(np.vstack([cv2.getRotationMatrix2D((x,y),-9,1),[0,0,1]])@M)[:2]
    layer=cv2.warpAffine(s[n],M,(W,H),flags=cv2.INTER_CUBIC)
    clip=np.clip((868+(X-405)*.30)-Y+1,0,1)
    al=(layer[...,3]/255*clip)[...,None]
    w=(w*(1-al)+np.clip(layer[...,:3]*np.float32((.82,.9,1.0)),0,255)*al).astype(np.uint8)
    for i in range(10):                               # debris falling past = the building is flying up
        sp=900+1100*P[i,2];py=(P[i,1]*2200+t*sp)%2200-140;px=P[i,0]*330 if i%2 else 760+P[i,0]*320
        rk=ROCKS[i%5];place(w,rk,px,py,.8+.9*P[i,3],rk.shape[1]/2,rk.shape[0]/2,sy=1.25,rot=t*200*(P[i,4]-.5))
    pull=eo(span(t,.5,1.5));inn=io(span(t,3.12,3.45));out=io(span(t,5.0,5.46))
    z=lerp(2.2,1.0,pull)+1.0*inn-.15*out+.05*io(span(t,1.5,3.1))
    cx,cy=lerp(522,540,pull),lerp(800,960,pull);cx=lerp(cx,525,inn);cy=lerp(cy,790,inn)
    j=4+13*math.exp(-t*3)+(15*math.exp(-(t-2.15)*2.2) if t>2.15 else 0)
    f,to=camera(w,cx,cy,z*1.012,(j*math.sin(t*47),j*math.cos(t*39)),1.1*math.sin(t*1.7))
    g=t+7.14
    if 7.3<=g<8.8:over(f,tx['earth'],540,lerp(1620,1470,back(span(g,7.3,7.65))),1,0,span(g,7.3,7.45)*(1-span(g,8.65,8.8)))
    if 8.86<=g<10.3:
        over(f,tx['w1'],820,230,back(span(g,8.86,9.1)),-7)
        if g>=9.44:over(f,tx['w2'],420,lerp(-100,240,back(span(g,9.44,9.7))),1,3)
        if g>=9.9:over(f,tx['w3'],540,420,lerp(2.4,1.1,eo(span(g,9.9,10.08))),-4,span(g,9.9,9.98))
    if g>=10.34:over(f,tx['ask'],540,270+8*math.sin(t*4),back(span(g,10.34,10.7)),-2)
    return f
def punch(f,t,c):
    if 0<=t-c<.2:
        z=1+.07*(1-eo((t-c)/.2));f=cv2.warpAffine(f,cv2.getRotationMatrix2D((W/2,H/2),0,z),(W,H))
    return f
def frame(t):
    if t<2.28:return shot1(t)
    if t<5.0:return punch(shot2(t-2.28),t,2.28)
    if t<7.14:return punch(shot3(t-5.0),t,5.0)
    return punch(shot4(t-7.14),t,7.14)
if __name__=='__main__':
    if sys.argv[1]=='stills':
        ims=[cv2.resize(frame(float(a)),(360,640)) for a in sys.argv[3:]]
        for i,(a,im) in enumerate(zip(sys.argv[3:],ims)):cv2.putText(im,a,(6,632),0,.6,(0,255,255),2)
        while len(ims)%6:ims.append(np.zeros_like(ims[0]))
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(ims[i:i+6]) for i in range(0,len(ims),6)]))
    else:
        for i in range(int(sys.argv[3]),int(sys.argv[4])):cv2.imwrite(f'{sys.argv[2]}/{i:05d}.jpg',frame(i/FPS),[cv2.IMWRITE_JPEG_QUALITY,95])
