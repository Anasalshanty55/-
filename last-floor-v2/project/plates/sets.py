# The places of the film. python sets.py <name>...  Each has its own architecture, props, palette, light and lens.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
P={}
def place(f):P[f.__name__.strip('_')]=f;return f
def bld(x,y,z0,w,d,h,i,night,roof=True):
    box(x,y+d/2+.03,z0,w,d,h,M(['#d8a878','#c9795c','#e0d0b0','#b88f8c','#a8b498'][i%5] if not night else ['#232757','#2c2550','#20234a','#30264e','#1d274f'][i%5],'plaster',lo=.85),0)
    img(x,y,z0+h/2,w,h,('fn' if night else 'fd')+str(i%5),rep=(max(1,round(w/5)),max(1,round(h/9))),emit=.9 if night else 0,alpha=0,r=.8)
    img(x-w/2-.02,y+d/2,z0+h/2,d,h,('fn' if night else 'fd')+str((i+1)%5),rz=-90,rep=(max(1,round(d/5)),max(1,round(h/9))),emit=.6 if night else 0,alpha=0,r=.8);img(x+w/2+.02,y+d/2,z0+h/2,d,h,('fn' if night else 'fd')+str((i+1)%5),rz=90,rep=(max(1,round(d/5)),max(1,round(h/9))),emit=.6 if night else 0,alpha=0,r=.8)
    if roof:
        box(x,y+.1,z0+h,w+.2,.3,.5,M('#c9a888' if not night else '#2a2a55','plaster'),0)
        for k in range(2):
            a=x+R.uniform(-.35,.35)*w
            if R.random()<.6:cyl(a,y+1.4,z0+h,.6,1.3,M('#e6e9ee' if not night else '#4a5080','paint'))
            else:dish(a,y+1,z0+h,.6,night)
def dish(x,y,z,r,night=False,rz=0):
    m=M('#dfe3e8' if not night else '#4a5080','paint');cyl(x,y,z,.03,r*1.6,m);lathe(x,y,z+r*1.7,[(0.02,0),(r*.6,.12*r),(r,.34*r),(r*.97,.36*r),(r*.55,.16*r),(.02,.05*r)],m,rot=(58,0,rz));tube([(x,y,z+r*1.7),(x,y-r*.8,z+r*2.2)],.012,m)
def minaret(x,y,z0,h,night=False):
    m=M('#f0dfbd' if not night else '#4a4a86','plaster',lo=.85);t=M('#2f8a86' if not night else '#2f5a8a','paint')
    lathe(x,y,z0,[(1.1,0),(1,h*.6),(1.5,h*.62),(1.5,h*.65),(.8,h*.66),(.75,h*.84),(1.1,h*.85),(1.1,h*.87),(.6,h*.88),(.62,h*.9)],m);lathe(x,y,z0+h*.9,[(.6,0),(.75,.5),(.5,1.2),(.08,1.9),(.05,2.6)],t);sph(x,y,z0+h*.9+2.9,.14,BR())
    for i in range(8):bulb(x+1.45*math.cos(i*.785),y+1.45*math.sin(i*.785),z0+h*.67,.09,'#8dffb0' if night else '#fff2c0',8 if night else 1)
def dome(x,y,z0,r,night=False):
    cyl(x,y,z0,r,r*.7,M('#f0dfbd' if not night else '#4a4a86','plaster',lo=.85));lathe(x,y,z0+r*.7,[(r*1.05,0),(r*1.08,r*.3),(r*.8,r*.8),(r*.3,r*1.15),(.03,r*1.35)],M('#2f8a86' if not night else '#2f5a8a','paint',r=.3))
def city(y,night,z0=-20,x0=-60,x1=60,rows=3,hh=(8,17),step=26,seed=3):
    R.seed(seed)
    for r in range(rows):
        x=x0*(1+r*.6)
        while x<x1*(1+r*.6):w=R.uniform(7,12);bld(x+w/2,y+r*step,z0,w,9,R.uniform(*hh)+r*4,R.randrange(5),night);x+=w+R.uniform(.2,4)
def rail(x0,x1,y,z,h,mat,step=.13,curl=True):
    box((x0+x1)/2,y,z+h,x1-x0,.07,.05,mat);box((x0+x1)/2,y,z+.08,x1-x0,.03,.03,mat,.004);n=int((x1-x0)/step)
    for i in range(n+1):
        x=x0+(x1-x0)*i/n;cyl(x,y,z+.08,.009,h-.08,mat,n=8)
        if curl and i%2 and i<n:tube([(x+step*.0+math.cos(a)*.05*(1-a/9),y,z+h*.55+math.sin(a)*.05*(1-a/9)) for a in [k*.6 for k in range(13)]],.006,mat)
def strings(p,q,n,sag,c='#ffd38a',e=14,r=.045):
    p,q=V(p),V(q);pts=[p.lerp(q,i/n)-V((0,0,sag*math.sin(i/n*math.pi))) for i in range(n+1)];tube([tuple(a) for a in pts],.008,M('#22202a'))
    for a in pts[1:-1]:
        cyl(a.x,a.y,a.z-.06,.018,.05,M('#22202a'),n=8);bulb(a.x,a.y,a.z-.1,r,c if isinstance(c,str) else R.choice(c),e)
def bunting(p,q,n,sag,cs):
    p,q=V(p),V(q);pts=[p.lerp(q,i/n)-V((0,0,sag*math.sin(i/n*math.pi))) for i in range(n+1)];tube([tuple(a) for a in pts],.008,M('#f2ead8'))
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        put(bpy.data.objects.new('fl',mesh('fl',[tuple(a),tuple(b),tuple((a+b)/2+V((0,.05*R.uniform(-1,1),-(b-a).length*.95)))],[(0,1,2)])),M(cs[i%len(cs)],'cloth'))

@place
def clocks():  # tenth floor, outside time: round tower room, one huge clock window, walls of clocks without hands
    world('#241a4a','#5a3a7a',.35);wd='#4a3f86'
    N=28;r=4.2;cy=1.6
    for i in range(N):
        a=math.pi*(-.18+1.36*i/(N-1));x,y=r*math.cos(a),cy+r*math.sin(a)
        if abs(x)<1.75 and y>cy:   # opening for the clock window
            box(x,y,0,.56,.2,1.25,M(wd,'plaster'),0,rz=math.degrees(a)+90);box(x,y,4.7,.56,.2,2,M(wd,'plaster'),0,rz=math.degrees(a)+90)
        else:box(x,y,0,.56,.2,6.5,M(wd,'plaster'),0,rz=math.degrees(a)+90)
        box(x*.985,cy+(y-cy)*.985,0,.56,.1,.9,M('#5a3524','wood'),.01,rz=math.degrees(a)+90);box(x*.975,cy+(y-cy)*.975,.88,.57,.14,.06,M('#8a5a34','wood'),.01,rz=math.degrees(a)+90)
    img(0,cy+r-.32,2.95,3.3,3.3,'bigclock',emit=3.2,alpha=1);lathe(0,cy+r-.3,2.95,[(1.62,0),(1.82,.02),(1.85,.16),(1.7,.24),(1.62,.2)],BR(),rot=(90,0,0),n=64,cap=False)
    R.seed(4)
    for i in range(120):
        a=math.pi*R.uniform(-.12,1.12);x,y=(r-.14)*math.cos(a),cy+(r-.14)*math.sin(a);z=R.uniform(1.15,5);s=R.uniform(.24,.62)
        if abs(x)<2.0+s/2 and y>cy:continue
        if any((x-u)**2+(y-v)**2+(z-t)**2<((s+q)*.53)**2 for u,v,t,q in S.setdefault('cl',[])):continue
        S['cl'].append((x,y,z,s));rz=math.degrees(a)-90;img(x*.985,cy+(y-cy)*.985,z,s,s,'clk%d'%R.randrange(4),rz=rz,emit=.12);lathe(x,y,z,[(s*.5,0),(s*.54,0),(s*.54,.09),(s*.49,.11),(s*.48,.07)],BR() if R.random()<.5 else M('#6a3a22','wood'),rot=(90,0,rz),cap=False)
    box(0,1.5,-.1,10,9,.1,M('#8a5a3c','planks',h=.22,w=2.4),0);img(0,1.2,.012,4.4,3,'rug',rx=0,alpha=0,r=.95)
    armch(.75,2.3,0,'#7a2f4a',rz=-14,s=1.28)
    for x,y,n in((-2.6,3.4,16),(2.9,3.1,22),(-3.1,2.2,9),(2.3,4.2,30),(3.3,1.6,12)):   # leaning towers of calendars and books
        for k in range(n):box(x+.02*math.sin(k),y,k*.06,.42,.34,.055,M(R.choice(['#fdf4df','#f2e6c4','#d8443c','#2f7f8c','#fdf4df','#5a4a9a']),'paint'),.004,rz=R.uniform(-14,14))
    for i in range(16):
        x,y=R.uniform(-3,3),R.uniform(.2,3.6);img(x,y,.02+i*.001,.3,.36,'cal%d'%(i%5),rx=0,rz=R.uniform(0,360),alpha=0)
    for i in range(22):
        x,y,z=R.uniform(-3.2,3.2),R.uniform(1.2,4.6),R.uniform(3.2,5.2)
        if abs(x)<1.5 and z<4.4:continue
        tube([(x,y,z+.2),(x,y,7)],.004,M('#e8d9b8'));img(x,y,z,.3,.36,'cal%d'%(i%5),rz=R.uniform(-30,30),rx=90+R.uniform(-8,8),alpha=0)
    lathe(-1.75,2.9,0,[(.3,0),(.32,.05),(.05,.08),(.04,.6),(.4,.66),(.4,.7)],M('#6a3a22','wood'));cup(-1.8,2.85,.7,1.6);bulb(-1.55,3,1.02,.09,'#ffcf7a',22);lathe(-1.55,3,.7,[(.08,0),(.02,.03),(.02,.2),(.09,.24)],BR())
    area((0,cy+r-.7,2.9),(0,-1,.6),2.8,2.8,'#ffc56a',330);area((-3,-2.5,4.5),(0,2,1),2,2,'#8a7aff',260);area((3,-2,3),(1,2.5,1),1.5,1.5,'#ff9ec0',50);point((-1.55,2.8,1.15),'#ffb45a',26)
    fg();box(-1.72,-1.35,0,.07,.62,2.6,M('#2a62c4','paint',r=.35,coat=.4),.02,rz=-8);fg(False)
    camera((0,-3.6,1.15),(0,2.3,1.75),25);stand('old',.62,1.85,.0);stand('k',-1.0,.6);plate('clocks',expo=.35)

@place
def lift():  # brass and mirror cabin
    world('#1a1210',k=.3);b=BR();w,d,h=2.3,2.0,2.75
    box(0,d/2,-.05,w,d+3,.05,M('#f1e6d2','check',c2='#2b1a1c',s=4,r=.12),0)
    dk=M('#5a2418','wood',r=.25,coat=.6)
    box(0,d+.05,0,w,.1,h,dk,0);[box(s*(w/2+.05),d/2-1,0,.1,d+3,h,dk,0) for s in(-1,1)]
    mr=M('#ffe9c4','mirror',r=.03)
    box(0,d-.02,1.0,w*.8,.02,1.42,mr,0);frame(0,d-.03,1.71,w*.8,1.42,b,.05,.06)
    for s in(-1,1):
        for k in range(3):
            y=d-.42-k*.72;box(s*(w/2-.012),y,1.0,.02,.52,1.42,M('#ffe2b0','mirror',r=.08),0)
            for a in(-.29,.29):box(s*(w/2-.03),y+a,.95,.05,.035,1.52,b)
            for z in(.95,2.45):box(s*(w/2-.03),y,z,.05,.6,.035,b)
            box(s*(w/2-.02),y,.16,.03,.5,.62,M('#7a3320','wood',r=.25,coat=.6),.02)
        tube([(s*(w/2-.1),d-.1,.9),(s*(w/2-.1),-1.5,.9)],.026,b)
    tube([(-w/2+.1,d-.1,.9),(w/2-.1,d-.1,.9)],.026,b)
    for k in range(4):box(-w*.3+k*w*.2,d-.02,.16,w*.17,.03,.62,M('#7a3320','wood',r=.25,coat=.6),.02)
    box(0,d/2-1,h,w,d+3,.1,M('#c08a3c','metal',r=.35),0)
    for i in range(3):
        for j in range(3):box(-.72+i*.72,d-.4-j*.75,h-.07,.62,.62,.05,M('#e0b05a','metal',r=.3),.03)
    lathe(0,d-1.05,h-.18,[(.02,-.05),(.3,0),(.42,.1),(.44,.16)],M('#ffe9c8','emit',e=7));lathe(0,d-1.05,h-.1,[(.46,0),(.52,.03),(.5,.1)],b)
    box(0,d-.06,2.47,.62,.08,.26,M('#17100e','paint',r=.3),.02);frame(0,d-.11,2.6,.6,.24,b,.035,.03)
    box(w/2-.04,.72,1.0,.04,.34,.78,b,.02)
    for i in range(10):cyl(w/2-.07,.8-(i%2)*.16,1.12+(i//2)*.12,.04,.025,M('#ffe9b0','emit',e=1.2),rot=(0,-90,0))
    box(0,-1.6,0,w,.1,h,M('#d9a441','metal',r=.2),0);box(0,-1.55,0,.02,.12,h,M('#2a1810','paint'),0)
    area((0,d-1.05,h-.25),(0,d-1.0,0),.9,.9,'#ffe2bc',52);area((0,-1.2,2.3),(0,1,1.2),1.4,.8,'#ffe8c8',18);area((-.9,-.9,.5),(0,1.3,1.1),.6,.6,'#ff9a5a',5)
    camera((.0,-1.28,1.42),(0,d,1.38),24);stand('k',-.33,1.12);stand('m',.42,1.92,.0);stand('dial',0,d-.12,2.6);plate('lift',expo=.3)

@place
def panel():  # macro of the button plate: nine floors and a torn hole
    world('#2a1810',k=.35);rx=90
    box(0,.06,-1,6,.1,5,M('#5a2418','wood',r=.3,coat=.5),0);img(0,-.0,0,1.0,2.0,'panel',metal=.85,r=.3,alpha=0,b=.01);box(0,.03,-1.0,1.0,.05,2.0,M('#b07a30','metal',r=.3),.02)
    def btn(x,z,i,on):
        lathe(x,-.0,z,[(.115,0),(.13,.012),(.13,.03),(.112,.042),(.105,.03)],BR(),rot=(90,0,0),n=48);lathe(x,-.0,z,[(.103,.0),(.103,.036),(.09,.046)],M('#fff2cc','paint',r=.25),rot=(90,0,0),n=40);img(x,-.0475,z,.178,.178,'btn%d'%i,emit=on,r=.25)
    for i in range(10):btn(-.2 if i%2==0 else .2,-.78+(i//2)*.29,i,1.5 if i==9 else .12)
    z=.66;lathe(0,-.0,z,[(.135,0),(.15,.01),(.146,.028),(.118,.034),(.112,.0)],M('#8a5c24','metal',r=.45),rot=(90,0,0),n=48);cyl(0,.0,z,.114,.004,M('#050304','paint',r=1),rot=(90,0,0))
    R.seed(8)
    for i in range(16):
        a=R.uniform(0,6.28);u=.15+R.uniform(0,.03);L=R.uniform(.05,.2);tube([(u*math.cos(a),-.003,z+u*math.sin(a)),((u+L)*math.cos(a+.2),-.003,z+(u+L)*math.sin(a+.2))],.0035,M('#ffe6ae' if i%2 else '#3a2008','paint'))
    for k in range(3):tube([(.02+k*.02,.0,z-.03),(.03+k*.05,-.04-k*.01,z-.09),(.01+k*.07,-.05,z-.14+k*.03)],.0045,M(['#c93a34','#2f6fd0','#e8b23a'][k],'paint'))
    area((-1.2,-1.6,1.8),(0,0,.5),.7,.7,'#ffd9a0',26);area((1.4,-1,.1),(0,0,.3),.3,1.6,'#ff8a4a',9);area((0,-1.2,-1.4),(0,0,.1),1,.3,'#8ab4ff',5)
    camera((.52,-1.25,.12),(.0,0,.36),38,fstop=.32,focus=1.38,roll=-7);stand('hole',0,-.01,z);stand('nine',.2,-.04,.38);plate('panel',expo=.15)

@place
def bedroom():  # his room at seven in the morning, seen from the top corner
    world('#8fc7f0','#ffe9c8',1.1);W_='#5b8fc9'
    box(0,2,-.1,6.4,6,.1,M('#c98f58','planks',h=.16,w=1.6),0)
    wall(-3.2,3.2,4,0,3,M('#6f9fd8','plaster',lo=.9));img(0,3.99,2.05,6.4,1.9,'stars',rep=(5,1.5),alpha=0,r=.9);box(0,3.97,1.08,6.4,.05,.07,M('#f6efe0'),.01)
    wall(-1,4,3.2,0,3,M('#f0c98a','plaster',lo=.9),[(.7,2.9,.85,2.45)],axis='y');frame_y=[box(3.2,y,.8,.16,.09,1.72,M('#f6efe0')) for y in(.68,1.8,2.92)];box(3.2,1.8,.78,.3,2.4,.08,M('#f6efe0'));box(3.2,1.8,2.45,.16,2.4,.09,M('#f6efe0'));box(3.2,1.8,1.62,.12,2.2,.05,M('#f6efe0'))
    sheet((3.02,.35,.45),(3.02,.95,.45),(3.02,.35,2.62),.05,M('#e2574c','cloth',tr=.3),waves=4);sheet((3.02,2.7,.45),(3.02,3.3,.45),(3.02,2.7,2.62),.05,M('#e2574c','cloth',tr=.3),waves=4);tube([(3,.2,2.64),(3,3.45,2.64)],.025,BR())
    # loft bed with a den below
    w=M('#f0e2c6','wood',r=.5)
    for x in(-3.05,-.95):
        for y in(2.55,3.85):box(x,y,0,.1,.1,2.1,w)
    box(0,2,3.0,6.6,6,.1,M('#f6efe0','plaster'),0)
    box(-2,3.2,1.42,2.2,1.4,.12,w);box(-2,3.2,1.54,2.0,1.25,.16,M('#f6f3ee','cloth'),.06);box(-2,2.55,1.7,2.1,.05,.09,w);box(-2,2.55,1.9,2.1,.05,.07,w)
    sheet((-2.6,2.5,1.0),(-1.15,2.5,.9),(-2.7,3.3,1.86),.07,M('#2f6fd0','cloth'),waves=3,ny=20);box(-2.8,3.4,1.72,.5,.7,.16,M('#fff','cloth'),.07,rx=8)
    for k in range(5):box(-.86,2.62,.3+k*.3,.05,.4,.05,w)
    for z in(0,):box(-.86,2.42,0,.05,.05,1.9,w);box(-.86,2.82,0,.05,.05,1.9,w)
    box(-2.1,3.6,.0,1.7,.55,.72,M('#e8a83a','paint'),.03);books(-2.9,-1.4,3.6,.72,3);strings((-3,2.6,1.38),(-1,2.6,1.38),9,.12,['#ff7a6a','#ffd76a','#7ad0ff','#9cff9a'],9,.035)
    img(.05,3.96,2.05,.75,1.05,'poster1',alpha=0);img(.95,3.955,1.95,.75,1.05,'poster2',rz=0,ry=4,alpha=0)
    box(2.3,3.7,0,1.3,.5,1.25,M('#c4553a','paint'),.03);[box(2.3,3.44,.06+i*.4,1.2,.03,.34,M('#e07a55','paint'),.02) for i in range(3)];[sph(2.3,3.4,.23+i*.4,.03,BR()) for i in range(3)]
    books(1.75,2.2,3.7,1.25,9);sph(2.62,3.65,1.52,.18,M('#2f8fc0','plaster',lo=.7));lathe(2.62,3.65,1.25,[(.12,0),(.02,.04),(.02,.1)],BR());
    img(.1,1.6,.012,2.6,1.7,'kilim',rx=0,alpha=0,rz=8,r=.95)
    cs=['#e2574c','#f2b632','#4fa3a5','#7a62b0','#5b86d6','#fff'];R.seed(5)
    for i in range(16):x,y=R.uniform(-2.8,2.7),R.uniform(.3,3);box(x,y,0,.13,.13,.13,M(R.choice(cs)),.015,rz=R.uniform(0,90)) if abs(x)>1.2 or y>2.5 else None
    for i in range(5):sheet((1.6+i*.2,2.7+i*.06,.02+i*.03),(2.3+i*.16,2.4+i*.08,.05+i*.04),(1.7+i*.18,3.2,.1+i*.04),.06,M(cs[i],'cloth'),nx=26,ny=16,waves=2)
    for a in range(5):tube([(-2.4+a*.9,3.3-a*.3,3),(-2.4+a*.9,3.3-a*.3,2.62-.1*a)],.004,M('#fff'))
    for i,(x,y,z,r,c) in enumerate([(-.3,2.3,2.5,.17,'#f2b632'),(.45,2.5,2.62,.11,'#e2574c'),(1.1,2.2,2.45,.14,'#5bb4e8')]):sph(x,y,z,r,M(c,'plaster',lo=.75));tube([(x,y,z),(x,y,3.4)],.004,M('#fff'))
    bld(9,1,-14,8,7,15,1,False);bld(12,8,-14,8,7,17,2,False)
    sun((8,-1.2,6.4),(0,2.1,.4),'#ffd9a0',7,1.2);area((2.9,1.8,1.7),(0,2,.8),2,1.5,'#ffe6c0',60);area((-1.5,-1.5,3.2),(0,2.5,.6),3,2,'#bcd6ff',60)
    fg();sph(-1.95,-.55,1.32,.26,M('#f4f4f4','paint'));[sph(-1.95+.2*math.cos(a),-.72-.02*math.sin(a),1.32+.2*math.sin(a),.07,M('#1a1a22')) for a in(0,1.26,2.5,3.77,5.03)];box(-1.9,-.5,.7,1.0,.4,.36,M('#8a5a38','wood'));fg(False)
    camera((-.9,-2.7,2.75),(.35,2.4,.85),27,roll=2);stand('k',.35,1.7);stand('win',3.1,1.8,1.7);stand('pg',1.4,2.2,1.5);plate('bedroom',expo=.1)

@place
def classroom():  # noon, seen from the teacher's side
    world('#8fd0ff','#fff2d8',1.2)
    box(0,4,-.1,9,11,.1,M('#d9c7a0','check',c2='#b8a078',s=2.2,r=.35),0);wall(-4.2,4.2,8.2,0,3.4,M('#f2e2b8','plaster',lo=.9));box(0,8.17,0,8.4,.06,1.15,M('#4f9a8a','paint'));box(0,8.14,1.13,8.4,.08,.06,M('#fff'))
    wall(-2,8.2,4.2,0,3.4,M('#f2e2b8','plaster',lo=.9),[(-.6,1.6,1.0,2.9),(2.2,4.4,1.0,2.9),(5,7.2,1.0,2.9)],axis='y')
    for y in(.5,3.3,6.1):
        for a in(-1.1,0,1.1):box(4.2,y+a,1.0,.12,.08,1.9,M('#4f9a8a'))
        for z in(1.0,1.95,2.86):box(4.2,y,z,.12,2.2,.07,M('#4f9a8a'))
        box(4.08,y,.94,.4,2.4,.06,M('#fff'));[pot(4.05,y+a,1.0,.75,R.choice(['#c4633d','#3f7f9a','#e0a84a'])) for a in(-.8,.7)]
    wall(-2,8.2,-4.4,0,3.4,M('#e8cf94','plaster',lo=.9),axis='y')
    box(0,3,3.4,9.2,12,.1,M('#f4ecd8','plaster',lo=.92),0);[box(0,-1+i*1.9,3.2,9,.18,.2,M('#4f9a8a','paint')) for i in range(6)]
    img(-1.7,8.12,2.3,1.9,1.05,'photo1',alpha=0);frame(-1.7,8.1,2.3,1.9,1.05,M('#8a5a38','wood'));img(.55,8.12,2.3,1.0,1.4,'poster1',alpha=0);img(1.85,8.12,2.25,1.0,1.4,'poster2',alpha=0);img(3.3,8.1,2.75,.7,.7,'clkk')
    for i in range(9):img(-3.7+i*.32,8.1,1.42+.1*(i%2),.26,.34,['exam','cal1','photo2','cal3'][i%4],ry=R.uniform(-7,7),alpha=0)
    for i in range(8):cyl(-3.8+i*.42,8.05,1.0,.02,.1,BR(),rot=(90,0,0),n=10)
    cs=['#e2574c','#5b86d6','#f2b632','#7a62b0','#4fa3a5','#e87fb0'];wd=M('#e0a860','wood',r=.4);mt=M('#3f6f9a','paint',r=.35);R.seed(3)
    for r in range(3):
        for c in range(4):
            x=-3.1+c*1.75+(.0);y=2.6+r*1.75
            if r==0 and c==3:continue
            box(x,y,.66,1.15,.6,.05,wd,.02);box(x,y+.02,.5,1.0,.5,.14,mt,.02)
            for a in(-.5,.5):
                for b in(-.24,.24):cyl(x+a,y+b,0,.022,.66,mt,n=10)
            i=(r*4+c)%6;img(x,y+.42,1.30,1.0,1.52,'stu%d'%i,rx=88)
            box(x-.25,y-.05,.712,.3,.38,.02,M('#fffaf0'),.003,rz=R.uniform(-9,9));cyl(x+.2,y-.1,.712,.05,.11,M(cs[i]),n=16);[tube([(x+.2,y-.1,.75),(x+.17+k*.03,y-.1,.93)],.006,M(cs[(i+k)%6])) for k in range(3)]
            if i%2:box(x+.62,y-.1,.1,.18,.34,.42,M(cs[(i+2)%6],'cloth'),.07)
    for i in range(6):box(-3.6+(i%3)*2.3,3.5+(i//3)*2.4,3.36,1.3,.24,.06,M('#fff8e6','emit',e=3))
    bunting((-4.3,6.6,3.15),(4.1,6.6,3.15),22,.3,cs);bld(13,0,-6,10,9,14,0,False);bld(14,12,-6,10,9,17,2,False);tree((7.6,4.5,-3),3.4,.25,M('#7a5236','wood'),depth=3,size=.5,ln=6)
    sun((9,-.5,6.5),(0,4.2,.4),'#ffe0a8',6.5,1.5);area((-2,-1.5,3.2),(0,3.5,1),3,1.5,'#ffeccc',110);area((4,3.3,2),(0,4,1),4,1.8,'#d6ecff',90)
    fg();box(-1.5,-.62,.0,2.2,.6,.96,M('#8a4a2a','wood'),.02);[book(-1.9,-.7,.96+i*.05,.3,.4,.05,cs[i],rz=i*7,flat=False) if 0 else box(-1.95,-.7,.96+i*.055,.42,.3,.05,M(cs[i]),.006,rz=i*6-8) for i in range(4)];sph(-1.95,-.7,1.27,.085,M('#d8302c','paint',r=.2));tube([(-1.95,-.7,1.33),(-1.93,-.7,1.41)],.008,M('#5a3a22'));fg(False)
    camera((-.4,-2.3,1.62),(.65,4.2,1.2),29);stand('k',1.75,1.05);stand('win',4.1,.9,1.9);stand('out',12,2,6);plate('classroom',expo=.0)

@place
def bathroom():  # morning steam, patterned tiles, medicine cabinet
    world('#d8f2ee',k=.7);t=M('zellige','img',rep=(6,3.5),alpha=0,r=.18,b=.004)
    wall(-2,2,2.4,0,2.9,M('#f4ead2','plaster',lo=.92));img(0,2.385,.8,4,1.6,t);box(0,2.36,1.6,4,.05,.08,M('#1f6f7c','paint',r=.2))
    wall(-1,2.4,2,0,2.9,M('#f4ead2','plaster',lo=.92),axis='y');img(1.985,.7,.8,3.4,1.6,t,rz=-90);wall(-1,2.4,-2.2,0,2.9,M('#f4ead2','plaster',lo=.92),axis='y')
    box(0,.7,-.1,4.4,3.6,.1,M('cement','img',rep=(7,6),alpha=0,r=.25),0)
    box(0,.7,2.9,4.6,3.8,.1,M('#f4ead2','plaster'),0);lathe(-.6,1.2,2.55,[(.05,.3),(.24,.1),(.27,0),(.25,0)],M('#e07a55','paint',r=.3));bulb(-.6,1.2,2.6,.08,'#ffe0b0',12)
    # round frosted window
    cyl(1.12,2.4,2.2,.4,.02,M('#fff6d8','emit',e=5),rot=(90,0,0),n=48);lathe(1.12,2.4,2.2,[(.38,0),(.46,0),(.46,.07),(.39,.09)],M('#1f6f7c','paint'),rot=(90,0,0),n=48,cap=False);box(1.12,2.34,1.8,.03,.04,.8,M('#1f6f7c'));box(1.12,2.34,2.185,.8,.04,.03,M('#1f6f7c'))
    # cabinet with open doors
    c=M('#f7f7f2','paint',r=.3);box(-.62,2.28,1.5,1.15,.2,.95,c);box(-.62,2.17,1.54,1.07,.02,.87,M('#dfeeea','paint'));[box(-.62,2.1,1.53+i*.28,1.07,.17,.02,c) for i in range(4)]
    for s in(-1,1):box(-.62+s*.72,1.98,1.5,.03,.42,.95,c,.01,rz=s*-24);box(-.62+s*.74-(.02*s),1.98,1.54,.012,.36,.87,M('#e8f6ff','mirror'),0,rz=s*-24)
    R.seed(6)
    for i in range(3):
        x=-1.1
        while x<-.18:
            r=R.uniform(.03,.055);h=R.uniform(.12,.21);q=R.choice(['#a8542a','#3f8a6a','#5a78c9','#e8a83a','#d8443c','#8a5aa8']);lathe(x+r,2.08,1.55+i*.28,[(r,0),(r,h*.62),(r*.45,h*.76),(r*.45,h*.86)],M(q,'glass',a=.75,r=.1));cyl(x+r,2.08,1.55+i*.28+h*.86,r*.55,h*.14,M('#f4f4f4'),n=16);img(x+r,2.08-r-.003,1.55+i*.28+h*.3,r*1.7,h*.38,'med',alpha=0);x+=2*r+R.uniform(.012,.05)
    box(-.62,2.05,.78,1.3,.6,.12,M('#f7f3ea','stone',r=.15),.03);lathe(-.62,2.0,.72,[(.1,0),(.24,.06),(.3,.18),(.28,.185),(.22,.08),(.03,.05)],M('#fff','paint',r=.1));tube([(-.62,2.25,.9),(-.62,2.25,1.16),(-.62,2.05,1.2),(-.62,1.98,1.1)],.022,BR());[lathe(-.62+s*.16,2.22,.9,[(.03,0),(.02,.05),(.045,.06),(.045,.08)],BR()) for s in(-1,1)]
    box(-.62,2.08,0,1.2,.5,.76,M('#e07a55','paint'),.03);[box(-.62+s*.29,1.82,.08,.52,.03,.6,M('#ee9068','paint'),.02) for s in(-1,1)]
    cyl(-.12,1.95,.9,.05,.12,M('#5bb4e8','glass',a=.6));[tube([(-.12,1.95,.95),(-.15+k*.035,1.95,1.12)],.008,M(q)) for k,q in enumerate(['#e2574c','#f2b632','#3f8a5a'])]
    sheet((1.05,1.5,.2),(1.98,1.5,.2),(1.05,1.5,2.35),.06,M('stripe','img',rep=(3,1),alpha=0,r=.8),waves=6);tube([(.95,1.5,2.4),(2,1.5,2.4)],.02,BR());box(1.5,2,0,1,.8,.55,M('#fff','paint',r=.12),.12)
    tube([(.05,2.33,1.36),(.7,2.33,1.36)],.014,BR());sheet((.12,2.29,.78),(.5,2.29,.78),(.12,2.29,1.37),.02,M('#f2b632','cloth'),waves=2)
    img(0,1.0,.012,1.5,.9,'kilim',rx=0,alpha=0,r=.95);pot(-1.75,2.05,0,1.5,'#3f7f9a');vine((1.7,2.3,2.75),1.0,size=.09);vine((-1.9,2.3,2.8),1.3,size=.09)
    area((1.1,2.1,2.3),(-.3,.5,.4),.8,.8,'#fff0cc',45);area((-1,-1.4,2.6),(-.2,2,1),1.8,1.4,'#e8fbff',55);area((1.6,-.5,2.4),(0,1.6,1),.8,.8,'#ffc9a0',18)
    fg();lathe(-1.02,-.98,1.0,[(.09,0),(.09,.2),(.04,.26),(.04,.3)],M('#a8542a','glass',a=.85,r=.1));cyl(-1.02,-.98,1.3,.05,.06,M('#f4f4f4'));img(-1.02,-1.075,1.1,.16,.12,'med',alpha=0);box(-1.0,-.95,.9,.9,.3,.1,M('#f7f3ea','stone'));fg(False)
    camera((-.15,-2.1,1.45),(.0,2.2,1.3),28);stand('k',.33,1.15);plate('bathroom',expo=.05)

@place
def pitch():  # neighbourhood football pitch, golden hour
    world('#5fa6dc','#ffcf8a',.9)
    box(0,18,-.1,60,60,.1,M('#d2a066','plaster',lo=.72,s=.5),0)
    R.seed(2)
    for i in range(170):x,y=R.uniform(-9,9),R.uniform(0,15);sph(x,y,0,R.uniform(.015,.05),M(R.choice(['#a87a4a','#e0b880','#8a6238']),'plaster'))
    ln=M('#f4ead8','plaster',lo=.8)
    box(0,5.2,.002,14,.09,.006,ln,0);[box(s*3.1,9.2,.002,.09,8,.006,ln,0) for s in(-1,1)]
    # goal with net
    pm=M('#f6f6f6','paint');gx,gy=-2.1,10.4
    for s in(-1,1):cyl(gx+s*1.9,gy,0,.06,2.2,pm)
    tube([(gx-1.95,gy,2.2),(gx+1.95,gy,2.2)],.06,pm)
    for i in range(17):x=gx-1.9+i*.2375;tube([(x,gy,2.2),(x,gy+.95,1.2),(x,gy+1.1,0)],.007,pm)
    for j in range(8):t=j/7;tube([(gx-1.9,gy+1.1*t**.6,2.2*(1-t)),(gx+1.9,gy+1.1*t**.6,2.2*(1-t))],.007,pm)
    # painted wall
    wall(-9,9,13.5,0,2.3,M('#e6c49a','plaster',lo=.7));box(0,13.45,2.3,18,.4,.1,M('#b98a62','plaster'));img(2.6,16.3,4.3,6.4,1.65,'signpitch',alpha=0,r=.9);[tube([(2.6+s*3.2,16.3,5.1),(2.6+s*3.6,16.45,5.9)],.02,M('#fff')) for s in(-1,1)];img(2.7,13.48,1.2,4.6,1.5,M('kilim','img',rep=(2,.5),alpha=0,r=.95));img(-7.0,13.48,1.2,3.0,1.5,'graf',r=.9)
    for i in range(5):bld(-15+i*7.6,16.5+(i%2)*2,0,7,7,[10,13,9,14,11][i],[1,0,3,2,4][i],False)
    minaret(8.2,26,0,21);dome(12,27,8,2.6)
    fl=['#e2574c','#f2b632','#3f8a5a','#f4f4f4','#2f7fc0'];bunting((-8,12.9,5.2),(1.5,12.9,4.6),20,.8,fl);bunting((1.5,12.9,4.6),(9,12.9,5.6),16,.7,fl)
    # laundry line, car, tyres, crates, palms
    c=M('#3f8fa8','paint',r=.2,coat=1);box(6.6,9.2,.32,2.1,4,.6,c,.16);box(6.6,9.4,.9,1.8,2.2,.62,M('#bfe3ee','paint',r=.1,coat=1),.2);box(6.6,9.4,1.5,1.7,2.0,.06,c,.03);[cyl(5.58,y,.34,.34,.2,M('#22202a'),rot=(0,90,0)) for y in(8,10.6)];[sph(5.95+s*1.3,7.18,.66,.12,M('#fff4d0','emit',e=1.5)) for s in(0,1)]
    for i in range(3):lathe(-6.6,8.2,i*.2,[(.24,0),(.4,.02),(.44,.1),(.4,.18),(.24,.2),(.22,.1)],M('#2a2730','plaster'))
    def palm(x,y,h):
        tube([(x,y,0),(x+.15,y,h*.5),(x+.5,y,h)],.2,M('#9a7048','wood'),r2=.13)
        for a in range(11):
            a=a*.571;q=[(x+.5+math.cos(a)*u,y+math.sin(a)*u,h+.75*math.sin(u*1.6)-.16*u*u) for u in(0,.6,1.2,1.8,2.4)];tube(q,.03,M('#5a8a3a','leaf'));L=[]
            for k in range(26):u=.3+k*.085;L.append((x+.5+math.cos(a)*u,y+math.sin(a)*u,h+.75*math.sin(u*1.6)-.16*u*u))
            leaves(L,.42,[M('#5a9a42','leaf'),M('#7ab04a','leaf')],2,.03,.12)
    palm(-8.2,11.5,6.2);palm(9,12.6,7)
    for i in range(7):img(.9+i*.72+R.uniform(-.1,.1),12.6-(i%2)*.4,.85,.94,1.7,'kid%d'%(i%6),rx=88)
    sun((-9,1.5,6.6),(0,8,0),'#ffc27a',6.5,1.5);area((3,-3,4),(0,5,1),4,3,'#ffd9b0',140)
    fg();[leaves([(3.55+R.uniform(-.5,.5),-.2+R.uniform(-.2,.2),.25+R.uniform(-.3,.45))],.34,GR(),1,.02) for i in range(70)];fg(False)
    camera((.4,-2.6,1.02),(-.1,9,1.95),30);stand('k',-1.35,3.1);stand('f',.95,3.3);stand('ball',-.35,2.7);stand('goal',gx,gy+.4,1);plate('pitch',expo=-.1)

@place
def stairwell(tr=False):  # looking down nine floors; the plant is its own layer so it can grow towards us
    world('#c9e6d0','#4f6a6a',.45);W_=M('#e9dcc0','plaster',lo=.8);st=M('#c9b69a','stone',r=.35);r_=M('#1f5a52','paint',r=.3);hw=M('#a8562a','wood',r=.3);a=1.35;b=2.75;H=2.6
    for f in range(9):
        z=-f*H
        for s,(x0,y0,ang) in enumerate([(-1,-1,0),(1,-1,90),(1,1,180),(-1,1,270)]):
            c,q=math.cos(math.radians(ang)),math.sin(math.radians(ang));L=lambda u,v:(u*c-v*q,u*q+v*c)
            zz=z-s*H/4;x,y=L(-(a+b)/2,-(a+b)/2);box(x,y,zz-.12,b-a,b-a,.12,st,.02)
            n=8
            for k in range(n):x,y=L(-a+2*a*(k+.5)/n,-(a+b)/2);box(x,y,zz-(k+1)*H/4/(n+1)-.1,2*a/n+.03,b-a,.12,st,.015,rz=ang)
            p0,p1=L(-a,-a),L(a,-a);tube([(*p0,zz+.95),(*p1,zz-H/4+.95)],.035,hw)
            for k in range(13):u=-a+2*a*k/12;x,y=L(u,-a);cyl(x,y,zz-H/4*k/12,.012,.95,r_,n=6)
            x,y=L(-(a),-a);box(x,y,zz-.05,.09,.09,1.1,r_)
            x,y=L(0,-b-.1);box(x,y,z-H,2*b+.4,.2,H,W_,0,rz=ang);x,y=L(0,-b+.01);box(x,y,z-H+.0,2*b,.03,.9,M(['#5fa08a','#d98a5a','#6a8fc0','#c9705a','#8a7ab8','#5fa08a','#c9a24a','#6a8fc0','#c9705a'][f],'paint'),0,rz=ang)
            if f<6:x,y=L(.6,-b+.12);cyl(x,y,zz-.9,.05,.02,BR());bulb(x,y,zz-.8,.1,'#ffd28a',7);x,y=L(-1.9,-b+.02);box(x,y,z-H*.98+.3,.8,.06,1.9,M(['#8a4a2a','#2f6fd0','#3f7f5a','#8a4a2a'][s],'wood'),.02,rz=ang)
    box(0,0,-9*H,8,8,.1,M('#f1e6d2','check',c2='#8a3f3a',s=2),0);pot(0,0,-9*H+.1,3.2,'#c4633d')
    R.seed(9)
    for f in(1,3):    # neighbours' washing
        z=-f*H+.3;tube([(-a,.5-f*.3,z),(a,.5-f*.3,z)],.01,M('#fff'))
        for i in range(4):sheet((-1.0+i*.55,.5-f*.3,z-.62),(-.62+i*.55,.5-f*.3,z-.62),(-1.0+i*.55,.5-f*.3,z),.03,M(R.choice(['#e2574c','#f2b632','#f4f4f4','#5b86d6']),'cloth'),nx=16,ny=10,waves=1.5)
    area((0,0,5),(0,0,-10),3,3,'#fff2cc',420);[point((0,0,-f*H*2-1.5),'#ffe0a8',60,.4) for f in range(4)]
    [box(*((s*(b+.12),0,-.2,.24,2*b+.5,4.4) if k else (0,s*(b+.12),-.2,2*b+.5,.24,4.4)),W_,0) for s in(-1,1) for k in(0,1)]
    for x,y,s in((2.3,2.3,1.3),(-2.3,2.25,1.6),(-2.35,-1.9,1.2)):pot(x,y,0,s,'#3f7f9a',n=70)
    for f in range(5):[pot(R.choice([-1,1])*1.95,R.choice([-1,1])*2.4,-f*H-R.uniform(0,1.9),.9,R.choice(['#c4633d','#e0a84a']),n=30) for _ in range(2)];img(1.9,1.9,-f*H-H/2+.02,1.0,.7,'kilim',rx=0,alpha=0)
    bs=M('#d8302c','paint',r=.3);box(-2.2,.2,.0,.12,1.5,.1,M('#22202a'));[lathe(-2.2,.2+q*.55,.36,[(.33,-.02),(.36,-.02),(.36,.02),(.33,.02)],M('#22202a'),rot=(0,90,0),cap=False) for q in(-1,1)];tube([(-2.2,-.35,.36),(-2.2,.1,.8),(-2.2,.6,.75),(-2.2,.75,.36)],.03,bs);tube([(-2.2,-.35,.36),(-2.2,.15,.36),(-2.2,.6,.75)],.03,bs)
    camera((.12,-.85,2.75),(0,.35,-9),19,roll=9)
    stand('rail',1.3,0,.95);stand('c',0,0,-8);plate('stairwell',expo=.25)
@place
def stairtree():  # the plant, seen from above, leaves in rings; scaled up live as it grows
    world('#c9e6d0','#6a8a7a',.8);R.seed(5);G=GR()
    tube([(0,0,-9),(.1,.05,-6),(-.08,.1,-3),(.05,0,-.4)],.2,M('#8a6238','wood'),r2=.09)
    for k in range(9):
        z=-7.5+k*.85;n=7
        for i in range(n):
            t=i*6.283/n+k*.6;L=1.5-.1*k;p=[(0,0,z),(math.cos(t)*L*.5,math.sin(t)*L*.5,z+.35),(math.cos(t)*L,math.sin(t)*L,z+.2)];tube(p,.035,M('#7a8a3a','leaf'),r2=.015)
            for q in((.55,.3),(.8,.28),(1.,.2)):
                m=leafmesh(R.choice(G),1,.42);o=bpy.data.objects.new('l',m);o.location=(math.cos(t)*L*q[0],math.sin(t)*L*q[0],z+q[1]);o.rotation_euler=(R.uniform(-.1,.25),R.uniform(-.25,.25),t-1.57+R.uniform(-.5,.5));o.scale=(R.uniform(.55,.8),)*3;put(o)
    area((1.5,-1,5),(0,0,-3),2,2,'#fff2cc',420);area((-3,2,2),(0,0,-3),2,2,'#9ad0ff',90)
    S['fg']=[o for o in bpy.context.scene.objects if o.type in('MESH','CURVE')];camera((0,0,4.6),(0,0.01,-3),30);plate('stairtree',w=1920,expo=.2)

@place
def ruin():  # sixty years later: nature moved in
    world('#a8d8c0','#dff0c0',.6)
    fl=M('#8a7a5a','planks',h=.18,w=1.9);box(0,3,-.1,9,9,.1,fl,0);pl=M('#8fb09a','plaster',lo=.5,s=.8);br=M('#b06a4a','brick')
    wall(-3.8,3.8,6.4,0,3.8,pl,[(-1.4,1.3,.9,3.3)]);wall(-1,6.4,-3.8,0,3.8,M('#a8b890','plaster',lo=.5,s=.8),axis='y',holes=[(3.6,4.8,0,2.3)]);wall(-1,6.4,3.6,0,3.8,pl,axis='y')
    R.seed(12)
    for x,z,w,h in((2.6,2.3,1.5,1.3),(-2.7,3.1,1.2,.9),(2.2,.7,.9,.8)):box(x,6.42,z,w,.06,h,br,.0,ry=R.uniform(-4,4))   # bare brick where plaster fell
    for x,z,w,h in((2.6,2.3,1.5,1.3),(-2.7,3.1,1.2,.9),(2.2,.7,.9,.8)):
        o=box(x,6.385,z,w,.04,h,br,0);
    box(-1.4,3,3.8,5,8,.12,pl,0);box(2.6,1.2,3.8,3,4.4,.12,pl,0);[box(1.0+i*.62,4.7,3.72,.08,3.6,.14,M('#6a4a30','wood'),.01,rz=R.uniform(-6,6)) for i in range(5)]
    frame(-.05,6.4,2.1,2.7,2.4,M('#d8d0b8','wood'),.09,.2,bars=(2,2))
    for i in range(16):P0=(R.uniform(-1.8,1.7),6.3,R.uniform(3,3.7));vine(P0,R.uniform(.7,2.2),size=.17,dens=12)
    for i in range(8):vine((R.uniform(-3.6,3.4),R.uniform(3,6),3.8),R.uniform(.6,1.7),size=.15,dens=10)
    tree((2.55,5.2,-.1),2.3,.3,M('#6a4a30','wood'),depth=4,size=.24,ln=5,lean=(-.18,0,1))
    for i in range(9):a=R.uniform(0,6.28);tube([(2.55,5.2,.5),(2.55+math.cos(a)*.6,5.2+math.sin(a)*.6,.12),(2.55+math.cos(a)*1.7,5.2-abs(math.sin(a))*1.6,.02)],.1,M('#6a4a30','wood'),r2=.02)
    for i in range(420):x,y=R.uniform(-3.6,3.5),R.uniform(1,6.3);leaves([(x,y,0)],R.uniform(.12,.4),GR(),1,.02,.12,up=1.3) if (abs(x)>1.1 or y>4.4 or R.random()<.18) else None
    for i in range(26):x,y=R.uniform(-3,3),R.uniform(1.2,6);sph(x,y,R.uniform(.2,.4),.035,M(R.choice(['#ffe36a','#ff9ec4','#fff']),'paint')) if abs(x)>1.2 else None
    # the covered chair, the dry tea, the pencil marks that stop at twelve
    armch(-.95,4.0,0,'#d9d6cc',rz=18,s=1.12);[sheet(a,b,c,.035,M('#e4e0d4','cloth'),nx=60,ny=14,waves=7) for a,b,c in(((-1.36,3.36,.01),(-.24,3.72,.01),(-1.32,3.42,.62)),((-.22,3.7,.01),(-.52,4.6,.01),(-.3,3.74,.8)),((-1.68,4.24,.01),(-1.36,3.34,.01),(-1.6,4.2,.8)))]
    lathe(.35,3.75,0,[(.2,0),(.03,.04),(.03,.5),(.3,.53),(.3,.57)],M('#7a5236','wood'));cup(.35,3.75,.57,1.5,'#6a4a2a')
    img(-3.78,3.35,.95,.36,1.5,'marks',rz=90);box(-3.76,3.55,0,.1,.1,2.4,M('#d8d0b8','wood'));box(-3.76,4.85,0,.1,.1,2.4,M('#d8d0b8','wood'))
    img(-2.6,6.36,2.0,.9,.7,'photo2',ry=13,alpha=0);frame(-2.6,6.34,2.0,.9,.7,M('#8a6a3a','wood'))
    for i in range(22):box(R.uniform(-3,3),R.uniform(1.4,6),0,R.uniform(.08,.3),R.uniform(.08,.2),R.uniform(.03,.1),R.choice([pl,br]),.01,rz=R.uniform(0,90))
    for i in range(14):img(R.uniform(-2.4,2),R.uniform(1.4,4.5),.02+i*.001,.24,.29,'cal%d'%(i%5),rx=0,rz=R.uniform(0,360),alpha=0)
    for i in range(5):bush(-6+i*3,11+i%2,0,2.2,240,.5)
    sun((-1.6,13,8),(.1,3.4,0),'#fff0b0',9,1.0);area((0,6,2.4),(0,2,.4),2.6,2.2,'#d8ffd0',120);area((-2,-2,3),(0,4,1),3,2,'#9ac8d8',70)
    fg();[vine((-2.1+i*.13,-.9,2.95),R.uniform(.5,1.3),size=.13,dens=12) for i in range(7)];[vine((1.75+i*.12,-.9,2.95),R.uniform(.3,.9),size=.13,dens=12) for i in range(6)];fg(False)
    camera((.15,-2.6,.95),(-.1,4,1.35),25);stand('k',1.0,2.4);stand('chair',-.95,3.8);stand('marks',-3.7,3.3,1.65);plate('ruin',expo=.15)

def _balc(night):
    m=M('#23302c','metal',r=.45)
    box(0,.6,-.12,6.6,3,.12,M('cement','img',rep=(11,5),alpha=0,r=.4),0);box(0,.6,-.34,6.8,3.2,.22,M('#d8c09a' if not night else '#8a7a8a','plaster'))
@place
def balcony():  # grandfather's balcony, sunset over the city
    world('#6a5aa8','#ffb066',1.0);_balc(False);m=M('#1f4a48','paint',r=.35)
    wall(-1.2,2.2,-3.1,0,3.4,M('#f0cf9a','plaster',lo=.8),[(-.2,1.1,0,2.4)],axis='y');box(-3.05,-.75,.25,.06,.62,2.1,M('#2f8a86','wood'),.02,rz=14)
    for k in range(14):box(-3.0,-.75,.35+k*.14,.05,.5,.05,M('#48a8a0','wood'),.008,rz=14,rx=20)
    rail(-3.1,3.3,2.05,0,1.0,m)
    lathe(-3.0,2.05,0,[(.11,0),(.11,3.4)],M('#f0cf9a','plaster'));sheet((-3.1,2.35,2.85),(3.4,2.35,2.85),(-3.1,.6,3.35),.05,M('gingham','img',rep=(16,4),alpha=0,r=.9),nx=130,waves=11)
    # city
    city(24,False,z0=-19,hh=(9,17),x0=-34,x1=40,rows=3,step=20,seed=11);minaret(8.6,20,-14,25);dome(12.6,23,-1.6,3.0);minaret(-13,46,-14,30)
    sph(-4.6,120,5.6,5.2,M('#fff0b0','emit',e=16));sun((-6,60,9),(0,0,0),'#ff9a4a',4.6,2)
    # his chair, the stool with nothing on it, tray and kettle
    armch(-1.35,.75,0,'#a8432f',rz=22,s=1.12);img(-1.33,.62,.58,.5,.36,'kilim',rx=12,rz=22,alpha=0)
    T=M('#c98a3a','metal',r=.25);lathe(.05,.75,0,[(.2,0),(.24,.02),(.05,.08),(.05,.46),(.34,.5),(.36,.53),(.34,.535),(.33,.51)],T,s=1);kettle(-.08,.86,.52,.95,rz=170);cup(.2,.68,.52,1.15)
    st=M('#b56a34','wood')
    box(1.25,.8,.44,.46,.42,.06,st,.02);[box(1.25+a,.8+b,0,.05,.05,.44,st,.01) for a in(-.18,.18) for b in(-.16,.16)];box(1.25,.8,.5,.42,.38,.07,M('#2f7f8c','cloth'),.03)
    img(-.1,.6,.012,3.4,1.5,'rug',rx=0,alpha=0,r=.95)
    for x,s,c in((-2.55,1.5,'#c4633d'),(-2.05,1.0,'#3f7f9a'),(2.3,1.3,'#e0a84a'),(2.85,1.8,'#c4633d'),(1.75,.8,'#8a4a6a')):pot(x,1.75,0,s,c,n=60)
    for i in range(5):pot(-1.6+i*.95,2.2,.98,.8,['#c4633d','#e0a84a','#3f7f9a'][i%3],[M('#e2574c','leaf'),*GR()] if i%2 else [M('#ff9ec4','leaf'),*GR()],46)
    for i in range(5):vine((2.6+i*.12,2.1,3.0),R.uniform(.6,1.7),size=.13,dens=12)
    # birdcage and bulbs
    cg=BR();x,y,z=1.75,1.6,2.05;cyl(x,y,z,.2,.03,cg);[tube([(x+.19*math.cos(a),y+.19*math.sin(a),z),(x+.19*math.cos(a),y+.19*math.sin(a),z+.28),(x,y,z+.46)],.006,cg) for a in [k*.449 for k in range(14)]];tube([(x,y,z+.45),(x,y,3)],.008,cg);sph(x,y,z+.12,.06,M('#ffe14a','paint'));sph(x+.05,y-.02,z+.2,.04,M('#ffe14a','paint'));tube([(x-.12,y,z+.07),(x+.12,y,z+.07)],.008,st)
    strings((-3,1.9,2.75),(3.3,1.9,2.75),13,.28,e=10)
    area((-2,8,3),(0,.6,.8),5,3,'#ffa85a',330);area((1.5,-3,2.6),(0,.8,.8),3,1.6,'#c8a8ff',80)
    fg();[leaves([(2.05+R.uniform(-.45,.4),-1.5+R.uniform(-.1,.1),.5+R.uniform(-.35,.4))],.26,GR(),1,.02) for i in range(80)];fg(False)
    camera((.35,-3.3,1.42),(-.1,1.6,1.28),27);stand('g',-1.3,.42);stand('k',1.1,.35);stand('st',1.25,.5);stand('cup',.2,.68,.6);plate('balcony',expo=.1)
@place
def balconynight():  # the same balcony from the street side, at night: another picture of home
    world('#0c1238','#2a2a66',.6)
    wl=M('#8f7f9a','plaster',lo=.7)
    wall(-9,9,2.2,-6,7,wl,[(-.75,.75,0,2.35),(-6.6,-5.2,.8,2.5),(4.9,6.3,.8,2.5),(-6.6,-5.2,-3,-1.2),(4.9,6.3,-3,-1.2)])
    # warm room behind the open door
    box(0,4,0,4,3.4,.02,M('#a8683a','planks'),0);box(0,5.6,0,4,.1,3,M('#e8a85a','plaster'),0);img(-.1,5.5,1.7,.9,.7,'photo1',alpha=0);frame(-.1,5.48,1.7,.9,.7,BR());bulb(0,3.6,2.3,.14,'#ffd38a',30);point((0,3.4,2.1),'#ffb45a',260);box(.55,5.3,0,.7,.4,.8,M('#7a3a22','wood'));books(.25,.85,5.3,.8,2)
    for i,(x,z) in enumerate(((-5.9,1.65),(5.6,1.65),(-5.9,-2.1),(5.6,-2.1))):img(x,2.45,z,1.4,1.75,M(['#ffcf7a','#6fb0ff','#ff9a6a','#ffe0a0'][i],'emit',e=[2.2,1.4,1.8,2][i]));frame(x,2.2,z,1.4,1.7,M('#f0dcc0'),.09,.16,bars=(1,1));box(x,2.02,z-1.0,1.8,.36,.07,M('#e8d0b0'));[pot(x-.5+k*.5,2.0,z-.93,.7,'#c4633d') for k in range(3)]
    for s in(-1,1):box(s*1.15,2.13,.05,.72,.06,2.25,M('#2f8a86','wood'),.02);[box(s*1.15,2.09,.18+k*.15,.6,.03,.06,M('#48a8a0','wood'),.008,rx=20) for k in range(14)]
    frame(0,2.18,1.17,1.5,2.35,M('#f0dcc0'),.1,.2)
    box(0,1.0,-.16,6.2,2.4,.16,M('#d8c0a0','plaster'));img(0,1.0,.012,2.9,1.4,'rug',rx=0,alpha=0,r=.95);rail(-3.05,3.05,-.18,0,.52,M('#1f4a48','paint',r=.35))
    armch(-1.15,1.2,0,'#a8432f',rz=30,s=1.12);st=M('#b56a34','wood')
    lathe(.0,1.0,0,[(.2,0),(.24,.02),(.05,.08),(.05,.46),(.34,.5),(.36,.53),(.34,.535),(.33,.51)],M('#c98a3a','metal',r=.25));kettle(-.1,1.15,.52,.95,rz=170);cup(.15,.92,.52,1.15);cup(-.12,.84,.52,1.15)
    box(1.15,1.05,.44,.46,.42,.06,st,.02);[box(1.15+a,1.05+b,0,.05,.05,.44,st,.01) for a in(-.18,.18) for b in(-.16,.16)];box(1.15,1.05,.5,.42,.38,.07,M('#2f7f8c','cloth'),.03)
    for x,s,c in((-2.7,1.7,'#c4633d'),(-2.2,1.0,'#3f7f9a'),(2.2,1.2,'#e0a84a'),(2.75,1.9,'#c4633d')):pot(x,1.6,0,s,c,n=70)
    for i in range(12):vine((R.choice([-1,1])*R.uniform(2.4,3.2),1.95,R.uniform(2.6,3.4)),R.uniform(.8,2.4),size=.14,dens=12)
    strings((-3,.2,2.9),(3,.2,2.9),15,.35,e=26,r=.05);strings((-3,1.9,3.1),(3,.0,3.0),13,.25,['#ffd38a','#ff9a6a','#ffe9b0'],20,.04)
    dish(-3.6,2.0,2.7,.5,True);tube([(3.4,2.12,-6),(3.4,2.12,7)],.06,M('#8a7a70'));tube([(-4,2.12,-6),(-4,2.12,2.6)],.015,M('#2a2230'))
    box(-3.95,1.95,-1.6,.9,.4,.6,M('#d8dce4','paint'));cyl(-3.95,1.74,-1.3,.2,.02,M('#2a2a34'),rot=(90,0,0))
    [point((x,.4,2.3),'#ffbf70',34,.2) for x in(-2,0,2)];area((-5,-6,6),(0,1,1),4,4,'#4a6aff',420);area((2.5,-5,2),(0,1,1),3,2,'#7a80ff',50)
    fg();strings((-2.6,-3,1.95),(2.6,-3,2.1),8,.18,e=20,r=.05);fg(False)
    camera((.0,-5.6,1.75),(0,1.5,1.16),35);stand('g',-1.1,.92);stand('st',1.15,.8);stand('cup',.0,.9,.75);plate('balconynight',expo=.45)

@place
def kitchen():  # lived-in kitchen, late morning
    world('#9fd4ff','#fff',1.0)
    box(0,2,-.1,7,6,.1,M('cement','img',rep=(11,9),alpha=0,r=.3),0);wl=M('#f2d48a','plaster',lo=.88);wall(-3.3,3.3,4,0,3.1,wl,[(-.75,1.15,1.35,2.6)]);img(0,3.985,1.18,6.6,.68,M('zellige','img',rep=(13,1.36),alpha=0,r=.2));wall(-1,4,3.3,0,3.1,M('#e8a868','plaster',lo=.88),axis='y');wall(-1,4,-3.5,0,3.1,wl,axis='y')
    g=M('#2f7f78','paint',r=.35);wd=M('#c98a50','wood',r=.35)
    for i in range(5):
        x=-1.75+i*.92
        if i==1:continue
        box(x,3.66,.08,.9,.6,.8,g,.01);box(x,3.35,.14,.82,.03,.68,M('#3f958c','paint',r=.35),.02);sph(x+.32,3.31,.62,.025,BR())
    box(.55,3.63,.88,5.4,.7,.07,wd,.015);box(-.83,3.6,.0,.9,.7,.93,M('#f4f0e6','paint',r=.2),.03);box(-.83,3.23,.18,.72,.03,.46,M('#22202a','paint',r=.1),.03);tube([(-1.12,3.2,.72),(-.54,3.2,.72)],.015,BR());[cyl(-1.12+k*.19,3.24,.8,.03,.03,M('#22202a'),rot=(90,0,0),n=12) for k in range(4)]
    lathe(-1.0,3.65,.95,[(.17,0),(.18,.24),(.19,.25)],M('#d8443c','paint',r=.2));lathe(-1.0,3.65,1.2,[(.19,0),(.1,.06),(.02,.08),(.03,.12)],M('#d8443c','paint',r=.2));kettle(-.62,3.55,.95,1.0,rz=20)
    box(0,2,3.1,7,6,.1,M('#fff1d6','plaster',lo=.9),0);[box(-2.7+i*1.35,2,2.96,.16,6,.16,M('#a8683a','wood'),.01) for i in range(5)]
    # window with sky, plants, curtain; hood; shelves with jars
    frame(.2,3.98,1.98,1.9,1.25,M('#fff8ea','wood'),.08,.16,bars=(1,1));box(.2,3.85,1.28,2.1,.32,.05,M('#fff8ea'));[pot(-.4+i*.42,3.82,1.33,.72,['#c4633d','#3f7f9a','#e0a84a','#c4633d'][i]) for i in range(4)]
    sheet((-.75,3.82,2.25),(1.15,3.82,2.25),(-.75,3.82,2.68),.035,M('gingham','img',rep=(7,1.2),alpha=0,r=.9),waves=9,ny=10)
    for z in(1.62,2.12):
        box(2.3,3.82,z,1.7,.3,.04,wd,.01)
        for i in range(7):x=1.58+i*.235;h=R.uniform(.16,.25);q=['#d8443c','#e8b23a','#7a4a2a','#3f8a5a','#e07a34','#f0e4c8','#8a3f5a'][i];cyl(x,3.82,z+.04,.075,h,M(q,'glass',a=.8,r=.1));cyl(x,3.82,z+.04+h,.06,.04,wd);(img(x,3.74,z+.04+h*.45,.12,.08,['labels','labelz'][i%2],alpha=0) if i%2==0 else 0)
    tube([(-3.2,3.78,2.35),(-1.0,3.78,2.35)],.015,BR())
    for i in range(6):x=-3.0+i*.36;r=.1+.02*(i%3);tube([(x,3.78,2.34),(x,3.76,2.1)],.008,M('#2a2420'));lathe(x,3.8,2.1-r,[(r*.8,0),(r,.02),(r,.05)],M(['#c97a3a','#3a3a44','#d9a441'][i%3],'metal',r=.25),rot=(90,0,0))
    # fridge with notes, table with the breakfast mess
    fr=M('#6fc0b8','paint',r=.15,coat=1);o=box(-2.75,3.45,.06,.95,.8,1.95,fr,.09);box(-2.75,3.05,1.35,.93,.03,.02,M('#2a5a58'));tube([(-2.4,3.0,1.5),(-2.4,2.98,1.85)],.02,BR());tube([(-2.4,3.0,.7),(-2.4,2.98,1.2)],.02,BR())
    for i,(n,x,z,w,h) in enumerate([('sheet',-2.95,1.0,.26,.3),('cal2',-2.6,.98,.2,.24),('photo2',-2.92,1.66,.3,.23),('exam',-2.62,1.68,.2,.26)]):img(x,3.035,z,w,h,n,ry=[4,-6,-5,7][i],alpha=0);sph(x,3.03,z+h*.44,.02,M(['#d8443c','#f2b632','#2f6fd0','#3f8a5a'][i]))
    t=M('#b5703a','wood',r=.35);box(.25,1.55,.72,2.7,1.15,.06,t,.03);[box(.25+a,1.55+b,0,.09,.09,.72,t) for a in(-1.2,1.2) for b in(-.45,.45)];img(.25,1.55,.786,1.7,1.16,M('gingham','img',rep=(5,3.4),alpha=0,r=.9),rx=0)
    chair(1.95,2.1,0,M('#d8443c','paint',r=.35),rz=200);chair(-1.35,2.25,0,M('#2f6fd0','paint',r=.35),rz=160);chair(.7,2.55,0,M('#f2b632','paint',r=.35),rz=10)
    def plate_(x,y,z=.79,c='#fff'):lathe(x,y,z,[(.06,0),(.11,.012),(.13,.025),(.125,.028),(.05,.01)],M(c,'paint',r=.15))
    plate_(-.55,1.3);plate_(1.05,1.3);[plate_(-.72,1.86,.79+k*.018,['#fff','#cfe6f2'][k%2]) for k in range(9)];cup(1.25,1.65,.79,1.1);kettle(.95,1.95,.79,.8,rz=200)
    for i in range(3):sph(1.0+i*.05,1.3+.03*(i%2),.83,.035,M('#3a4a22','paint',r=.2))
    lathe(-.1,1.9,.79,[(.1,0),(.18,.08),(.2,.12),(.19,.12),(.1,.02)],M('#3f7f9a','paint',r=.2));[sph(-.1+.09*math.cos(a),1.9+.08*math.sin(a),.93,.065,M(R.choice(['#f28a2a','#d8302c','#e8c23a']),'paint',r=.3)) for a in(0,1.3,2.5,3.8,5)]
    lathe(.25,2.2,1.95,[(.02,.4),(.05,.36),(.3,.0),(.29,.0),(.04,.33)],M('#d8443c','paint',r=.3));tube([(.25,2.2,2.3),(.25,2.2,3.4)],.01,M('#22202a'));bulb(.25,2.2,1.98,.07)
    for i in range(4):tube([(2.9-i*.16,3.7,3.1),(2.9-i*.16,3.7,2.75)],.008,M('#c9b070'));bush(2.9-i*.16,3.7,2.62,.09,20,.1)
    img(-2.1,3.97,2.72,.52,.52,'clkk');bld(3,17,-14,9,8,17,0,False);bld(-7,19,-14,9,8,20,3,False)
    sun((3.2,12,8.4),(.1,1.6,.6),'#ffe2a8',6.5,1.2);area((.2,3.7,2),(0,1.4,.8),1.8,1.2,'#fff0cc',75);area((-1.6,-1.6,2.9),(0,2.4,1),2.6,1.6,'#ffe8c8',85)
    fg();lathe(-1.35,-.55,.62,[(.09,0),(.13,.1),(.09,.26),(.11,.3)],M('#c4633d','plaster'));bush(-1.35,-.55,1.08,.24,60,.14,[M('#ff9ec4','leaf'),M('#ffe36a','leaf'),*GR()]);fg(False)
    camera((.2,-2.75,1.72),(.05,2.6,1.25),28);stand('k',-1.55,1.35);stand('tab',.35,1.35,.79);stand('mum',2.0,2.0);plate('kitchen',expo=-.05)

@place
def rooftop():  # white noon on the roof
    world('#2f86d8','#bfe6ff',1.15)
    box(0,5,-.1,22,14,.1,M('#d9c4a4','plaster',lo=.72,s=.6),0);wl=M('#efe2c8','plaster',lo=.8);box(0,11.6,0,22,.3,1.0,wl);box(-8.6,5,0,.3,14,1.0,wl);box(8.8,5,0,.3,14,1.0,wl);box(0,11.6,1.0,22.2,.42,.08,M('#c98a62','plaster'))
    for i in range(9):box(-8+i*2.2,5,.001,.03,13,.004,M('#a88f6a'),0)
    tk=M('#e9eef4','paint',r=.35)
    def tank(x,y,s,name=None):
        for a in(-.5,.5):
            for b in(-.4,.4):box(x+a*s,y+b*s,0,.09,.09,1.0*s,M('#6a5a4a','metal',r=.6))
        box(x,y,1.0*s,1.5*s,1.3*s,.08,M('#8a7a62','wood'));lathe(x,y,1.08*s,[(.62,0),(.66,.05),(.66,.5),(.69,.53),(.66,.56),(.66,1.1),(.5,1.28),(.2,1.34),(.2,1.42),(.02,1.42)],tk,s=s,n=40)
        if name:img(x,y-.70*s,1.62*s,1.0*s,.44*s,name,r=.6)
        tube([(x+.6*s,y-.3*s,1.2*s),(x+.95*s,y-.4*s,1.2*s),(x+.95*s,y-.4*s,.1),(x+3,y-.2,.06)],.035,M('#3f6f9a','metal',r=.5))
    tank(-4.3,8.4,1.5,'tank');tank(-1.6,10,1.15);tank(6.9,10,1.3);tank(-7,6.2,1.2)
    dish(3.4,10.4,0,.9);dish(4.9,10.8,0,.65,rz=20);dish(-6.3,10.6,0,.7,rz=-25);[tube([(x,11,0),(x,11,h),(x+.5,11,h)],.02,M('#8a8f9a','metal')) or [tube([(x-.35,11,h-.1-k*.2),(x+.35,11,h-.1-k*.2)],.012,M('#8a8f9a','metal')) for k in range(4)] for x,h in((1.6,3.0),(5.9,3.6))]
    # stair hut with the only door
    box(6.2,6.6,0,2.8,2.8,2.7,M('#e8b888','plaster',lo=.8),.02);box(6.2,6.6,2.7,3.1,3.1,.14,M('#c98a62','plaster'));box(5.8,5.17,0,.95,.08,2.05,M('#c4452f','paint'),.02);tube([(6.15,5.1,1.0),(6.15,5.05,1.15)],.02,BR());img(6.75,5.19,1.7,.44,.3,'brokenlift',alpha=0,ry=-6)
    # washing lines (father's trousers are drawn live)
    for x in(-2.9,3.6):cyl(x,5.4,0,.045,2.35,M('#6a5a4a','metal',r=.5));box(x,5.4,2.25,.06,1.0,.06,M('#6a5a4a','wood'))
    tube([(-2.9,5.8,2.28),(.3,5.8,2.12),(3.6,5.8,2.28)],.01,M('#fff'));tube([(-2.9,5.0,2.28),(.3,5.0,2.14),(3.6,5.0,2.28)],.01,M('#fff'))
    for i,(x,w,h,n) in enumerate([(-2.6,1.2,1.35,'stripe'),(-1.2,.7,.8,None),(-.3,.75,1.0,'gingham'),(1.0,1.5,1.45,'flower'),(2.7,.7,.75,None)]):sheet((x,5.8,2.18-h),(x+w,5.95,2.18-h),(x,5.8,2.18),.07,M(n,'img',rep=(2,2),alpha=0,r=.9) if n else M(['#e2574c','#f2b632','#5b86d6'][i%3],'cloth'),waves=2,ny=18,nx=36)
    # pigeon loft, crates, chair, plants in tins
    wd=M('#a8683a','wood');box(-6.6,3.2,.35,1.7,1.0,1.2,wd,.02);[frame(-7.1+k*.5,2.68,.95,.36,.7,M('#e8d2a8','wood'),.03,.04,bars=(5,0)) for k in range(3)];box(-6.6,3.2,1.55,2,1.3,.07,M('#8a4a3a','wood'),rx=6);[(sph(x,3,1.75,.1,M(c),(1,1.5,.9)),sph(x,2.86,1.86,.055,M(c))) for x,c in((-7.1,'#f4f4f8'),(-6.7,'#8a94a8'),(-6.1,'#f4f4f8'))]
    [pot(2.0+i*.5,10.9,0,1.3,['#c9ced8','#d8443c','#e0b23a','#3f7f9a'][i%4]) for i in range(5)];[pot(-3+i*.55,11.0,0,1.2,'#c4633d') for i in range(3)]
    city(24,False,z0=-26,hh=(12,22),x0=-46,x1=46,rows=3,step=22,seed=21);minaret(-9.5,28,-18,30);dome(-15,30,-3,4)
    [sph(x+u*1.4,150,z+abs(u)*-.8,3.2+R.uniform(-1,1.4),M('#ffffff','emit',e=1.05),(1.7,1,.72)) for x,z in((-52,36),(6,50),(44,40),(78,28)) for u in(-3.4,-1.5,.4,2.2,3.6)]
    sun((5,-5,11),(0,4,0),'#fff0d0',6.0,.8)
    fg();tube([(-3,-.4,2.5),(3,-.4,2.42)],.012,M('#fff'));sheet((1.25,-.4,1.25),(2.6,-.4,1.2),(1.25,-.4,2.43),.06,M('#fbf7ee','cloth',tr=.4),waves=2,ny=16,nx=30);fg(False)
    camera((-.3,-3.2,1.55),(.1,6,1.75),27);stand('k',-.5,3.2);stand('tr',.45,4.98,2.14);plate('rooftop',expo=-.25)

@place
def wedding():  # uncle's wedding hall
    world('#3a1a4a','#7a3a6a',.35)
    box(0,8,-.1,16,18,.1,M('#7a3a4a','check',c2='#5a2438',s=1.2,r=.12),0);wl=M('#e8c0c8','plaster',lo=.85);wall(-7,7,14,0,6,wl);[wall(-1,14,s*7,0,6,wl,axis='y') for s in(-1,1)]
    for i in range(12):   # ceiling drapes to the centre
        a=i*.5236;sheet((0+math.cos(a)*1,8+math.sin(a)*1,5.7),(0+math.cos(a+.52)*1,8+math.sin(a+.52)*1,5.7),(math.cos(a)*10,8+math.sin(a)*10,4.9),.16,M(['#fff2f4','#ffb8d0'][i%2],'cloth'),nx=20,ny=24,waves=2,sag=.0)
    for s in(-1,1):
        for k in range(5):
            y=2.2+k*2.7;lathe(s*6.6,y,0,[(.3,0),(.34,.2),(.22,.3),(.2,4),(.3,4.2),(.36,4.4)],M('#fbeee0','stone',r=.25));bush(s*6.4,y,4.4,.45,60,.24,[M('#ff9ec4','leaf'),M('#fff0f4','leaf'),M('#6aa85a','leaf')]);bulb(s*6.3,y-.2,3.2,.13,'#ffd9a0',16)
    # stage, arch of flowers, neon
    box(0,12.6,0,8,2.4,.45,M('#fff4ea','stone',r=.2),.04);[box(0,11.25-.3*k,0,3.4,.32,.3-.15*k,M('#fff4ea','stone',r=.2),.02) for k in range(2)]
    sheet((-4,13.7,.45),(4,13.7,.45),(-4,13.7,4.6),.12,M('#c24a7a','cloth'),nx=140,waves=16)
    F=[M('#ff8ab4','leaf'),M('#fff0f4','leaf'),M('#ffd0a0','leaf'),M('#7ab86a','leaf'),M('#e8487a','leaf')]
    for i in range(34):a=math.pi*i/33;bush(3.1*math.cos(a),13.2,.7+3.5*math.sin(a),.36,26,.24,F,(1,.6,1))
    img(0,13.3,2.75,3.6,1.56,'neon',emit=9,tint='#ffb0d8');box(-0,12.9,.45,2.1,.7,.45,M('#fff6ee','cloth'),.12);box(0,13.15,.8,2.2,.25,.8,M('#fff6ee','cloth'),.12)
    def chand(x,y,z,s):
        tube([(x,y,z+.5*s),(x,y,6)],.02,BR());lathe(x,y,z,[(.05,-.2),(.2,0),(.1,.2),(.05,.5)],BR(),s=s)
        for r,h,n in((.9,.0,14),(.55,.32,9)):
            tube([(x+r*s*math.cos(a),y+r*s*math.sin(a),z+h*s) for a in [k*6.283/16 for k in range(16)]],.02*s,BR(),cyclic=True)
            for k in range(n):a=k*6.283/n;bulb(x+r*s*math.cos(a),y+r*s*math.sin(a),z+(h+.12)*s,.05*s,'#ffe2a8',24);sph(x+r*s*math.cos(a),y+r*s*math.sin(a),z+(h-.14)*s,.045*s,M('#fff','mirror',r=.05))
    chand(0,8.2,4.1,1.3);chand(-4,6,4.3,.9);chand(4,6,4.3,.9);chand(-4,11,4.4,.9);chand(4,11,4.4,.9)
    def tabl(x,y):
        cyl(x,y,0,.95,.76,M('#fff4ee','cloth'),r2=.8);lathe(x,y,.77,[(.05,0),(.03,.4),(.1,.55)],BR());bush(x,y,1.42,.26,50,.17,F);[lathe(x+.55*math.cos(a),y+.55*math.sin(a),.765,[(.05,0),(.11,.012),(.12,.02)],M('#fff','paint',r=.1)) for a in(0,1.57,3.14,4.71)];[bulb(x+.28*math.cos(a),y+.28*math.sin(a),.86,.03,'#ffb45a',14) for a in(.7,2.8,4.9)]
    for x,y in((-4.6,4.6),(4.7,4.4),(-4.9,8),(5,8.2),(4.8,11),(-4.8,11)):tabl(x,y)
    for i,(x,y) in enumerate([(-3.1,6.4),(-2.0,8.2),(2.4,8.0),(3.2,6.0),(-1.0,9.8),(1.1,9.9),(-3.4,9.3),(3.5,9.4)]):img(x,y,1.12,1.2,2.19,'guest%d'%(i%6),rx=89)
    for i in range(60):x,y=R.uniform(-5,5),R.uniform(2,10);leaves([(x,y,.02)],.1,F[:3],1,.01,.5,0)
    [area((x,y,4.2),(x,y,0),1.2,1.2,'#ffd2a0',150) for x,y in((0,8.2),(-4,6),(4,6),(0,4))];area((0,12,3.4),(0,9,1),3,1.4,'#ff9ad0',110);area((-3,-1,4),(0,6,1),2,2,'#ffe0d0',130)
    camera((.3,-.6,1.72),(.0,9,1.75),27,roll=-3);stand('k',-.15,4.3);stand('g',1.5,4.6);plate('wedding',expo=.0)

@place
def years():  # inside the dark lift, doors wide open: what is outside is drawn live
    world('#0a0814',k=.2);b=BR();dk=M('#3a1a1c','wood',r=.25,coat=.6)
    box(0,0,-.08,4.4,3,.08,M('#f1e6d2','check',c2='#2b1a1c',s=4,r=.12),0);[box(s*1.75,1.0,0,1.1,.12,3,dk,0) for s in(-1,1)];box(0,1.0,2.35,4.6,.12,1,dk,0)
    for s in(-1,1):box(s*1.2,.9,0,.06,.24,2.38,b);box(s*1.62,.9,.25,.5,.05,1.0,M('#7a3320','wood',r=.25,coat=.6),.03);box(s*1.62,.91,1.45,.5,.04,.8,M('#ffe2b0','mirror',r=.08),.02);[wall(-1.6,1,s*2.2-(.1 if s>0 else .1),0,3,dk,axis='y')];tube([(s*2.05,-1.4,.95),(s*2.05,.95,.95)],.03,b)
    box(0,.88,2.34,2.5,.2,.07,b);box(0,.9,2.45,1.0,.1,.34,M('#120c10','paint',r=.3),.03);frame(0,.84,2.62,.96,.3,b,.04,.03);box(0,.8,-.01,2.4,.3,.02,b)
    area((0,2.4,1.3),(0,-1,.6),2.2,2.2,'#ffc47a',120);area((0,-1.6,2.6),(0,.9,1.2),1.4,.4,'#6a7aff',22)
    camera((0,-2.75,1.35),(0,1,1.36),30);S['fg']=[o for o in bpy.context.scene.objects if o.type in('MESH','CURVE')];stand('k',.0,-.15);stand('dial',0,.8,2.62);stand('mid',0,1,1.2);stand('tl',-1.17,1,2.34);stand('br',1.17,1,0);plate('years',expo=.35)

def _deco(on):  # corridor at night: the lift door with the word engraved in it
    world('#0a1424',k=.25);gm=M('#14463e','stone',r=.12,lo=.4,s=1.5);b=BR()
    box(0,3,-.1,8,12,.1,M('#1a1418','stone',r=.06,lo=.4),0);img(0,1.0,.012,1.5,8,M('rug','img',rep=(1,4),alpha=0,r=.95),rx=0)
    wall(-3.4,3.4,6,0,4.6,gm,[(-1.25,1.25,0,3.0)])
    for s in(-1,1):
        wall(-3,6,s*3.4-(0 if s>0 else .2),0,4.6,M('#1d5a50','stone',r=.15,lo=.45,s=1.2),axis='y')
        for k in range(4):
            y=-.6+k*1.9;box(s*3.3,y,0,.16,.36,4.6,b,.02);bulb(s*3.1,y,2.6,.11,'#ffc070',20 if not on else 3);lathe(s*3.12,y,2.35,[(.03,0),(.16,.14),(.17,.3)],M('#ffdca8','glass',a=.5));point((s*2.85,y-.1,2.6),'#ffb060',26 if not on else 3,.12)
        for k in range(3):box(s*(1.35+k*.2),5.96-.05*k*0,0,.14,.12-.02*k,3.2+.32*k,b,.02)
        pot(s*2.6,5.2,0,2.0,'#d9a441',n=80)
    for k in range(3):box(0,5.95,3.05+k*.24,2.9+.4*k,.12-.02*k,.16,b,.02)
    for i in range(9):a=math.pi*(.1+.8*i/8);box(1.0*math.cos(a)*.75,5.92,3.95+.55*math.sin(a)*.8-.2,.05,.06,.5,b,.01,ry=90-math.degrees(a))
    box(0,5.9,3.62,.9,.1,.36,M('#0c0a0e','paint',r=.3),.03);frame(0,5.85,3.8,.86,.3,b,.04,.03)
    d=M('#a8762e','metal',r=.3)
    for s in(-1,1):
        box(s*.62,6.05,0,1.22,.08,3.0,d,.01)
        for k in range(5):box(s*(.14+k*.24),5.99,0,.03,.05,3.0,b,.006)
        for z in(.12,2.8):box(s*.62,5.99,z,1.2,.05,.06,b,.01)
    img(0,5.955,1.8,2.95,1.72,'engr',**(dict(emit=11,tint='#ffb84a') if on else dict(tint='#3a2410')))
    if on:area((0,5.6,1.75),(0,2,.6),2.2,1.0,'#ffae48',90)
    area((0,-2.5,4.2),(0,3,0),2,1,'#6a8aff',60)
    camera((0,-2.2,1.05),(0,6,1.9),33);stand('k',.0,2.6);stand('word',0,5.95,1.75);stand('dial',0,5.84,3.8);plate('deco' if on else 'decooff',expo=.35)
@place
def deco():_deco(1)
@place
def decooff():_deco(0)

@place
def tower():  # his building at night from the street: nine lit floors and a tenth that should not be there
    world('#0a0f33','#3a2f6e',.7);R.seed(12)
    box(0,1,-.2,60,14,.2,M('#20243f','stone',r=.35),0)
    wl=M('#3a3560','plaster',lo=.8);box(0,4,0,6.4,3,13.6,wl,0)
    for f in range(9):
        z=.35+f*1.45;box(0,2.45,z-.16,6.7,.25,.12,M('#8f7fb0','plaster'),.02)
        for i,x in enumerate((-2.2,-.75,.75,2.2)):
            if f==0 and i in(1,2):continue
            lit=R.random()<.62;img(x,2.46,z+.55,.9,.95,M(R.choice(['#ffcf7a','#ffb45a','#ffe6b0','#8fd0ff']) if lit else '#141a40','emit',e=2.4 if lit else .4));frame(x,2.43,z+.55,.9,.95,M('#e8d8c0'),.06,.1,bars=(1,1));box(x,2.34,z,1.1,.2,.07,M('#c9b090'))
            if R.random()<.35:pot(x+.25,2.3,z+.07,.45,'#c4633d',n=26)
    frame(0,2.42,.95,1.5,1.9,BR(),.1,.14);img(0,2.47,.95,1.45,1.85,M('#ffd9a0','emit',e=1.6))
    # the tenth floor: not attached, only light
    z=14.2;box(0,4,z,4.2,2.2,1.9,M('#5a3f8a','plaster'),.05);img(0,2.86,z+.95,1.2,1.45,M('#ffdf8a','emit',e=9));frame(0,2.84,z+.95,1.2,1.45,BR(),.1,.14)
    for x in(-1.45,1.45):img(x,2.86,z+1.0,.7,.7,'clk%d'%(x>0),emit=.8)
    box(0,4,z+1.9,4.6,2.6,.16,BR(),.03)
    for x,w,h,yy,i in((-7.6,4,9,7,1),(7.8,4.4,11,8,3),(-12.5,4.5,13,11,4),(13,5,8,10,2),(-5.5,3,6,11,0)):bld(x,yy,0,w,2.5,h,i,True)
    R.seed(3)
    for k in range(150):sph(R.uniform(-30,30),40,R.uniform(4,34),R.uniform(.03,.08),M('#fff6dc','emit',e=14))
    sph(-9.5,30,19,1.3,M('#fff0c8','emit',e=5))
    for x in(-4.6,4.6):cyl(x,.8,0,.06,3.2,M('#2a2a3a','metal'));bulb(x,.8,3.3,.18,'#ffc766',30);point((x,.6,3.1),'#ffb45a',120,.2)
    for x,c in((-2.2,'#3f7f9a'),(2.2,'#c4633d')):pot(x,1.6,0,1.3,c,n=90)
    area((-8,-10,14),(0,3,7),6,6,'#6a7aff',900);area((9,-6,3),(0,3,4),3,4,'#ff9a6a',260);area((0,-2,16),(0,3,14),3,1,'#ffd38a',160)
    fg();[leaves([(-9.6+R.uniform(-.7,.9),-6+R.uniform(-.2,.2),R.uniform(10.5,12.6))],.9,GR(),1,.05) for i in range(60)];fg(False)
    camera((0,-24,5.2),(0,3,8.3),36);stand('k',-2.0,0,0);stand('top',0,2.8,14.3);plate('tower',expo=.35)

def _nader(open_):  # the landing outside Nader's door: warm plaster, a green door, shoes, stair rail
    world('#d8c8b0','#fff0d8',.7);R.seed(21)
    fl=M('#c9a882','stone',r=.3);box(0,.3,-.1,8,5,.1,fl,0)
    for i in range(-6,7):
        for j in range(-4,6):
            if (i+j)%2==0:box(i*.6,j*.6,0,.6,.6,.004,M('#8a5a48','stone',r=.3),0)
    wm=M('#e8b890','plaster',lo=.8);wall(-4,4,2.2,0,4,wm,[(-.6,.6,0,2.4),(1.9,2.9,1.2,2.5)])
    box(-2.3,2.09,0,3.4,.05,1.0,M('#3f6f78','paint',r=.4),.01);box(2.3,2.09,0,3.4,.05,1.0,M('#3f6f78','paint',r=.4),.01)
    frame(0,2.14,1.2,1.2,2.4,M('#f4ead0','paint'),.12,.14)
    wd=M('#2f7a5a','paint',r=.3);br=BR()
    if open_:
        box(0,3.4,0,2.4,.1,2.8,M('#7a4a38','plaster'),0);box(0,2.8,0,1.2,1.2,.01,M('#a06040','wood'),0)
        img(.15,3.3,1.55,.6,.5,'poster2',alpha=0);bulb(.0,2.9,2.45,.09,'#ffd38a',16);point((0,2.7,2.2),'#ffb860',60)
        box(-.56,2.55,0,.07,.95,2.38,wd,.01)
    else:
        box(0,2.2,0,1.18,.07,2.38,wd,.012)
        for z,h in((.2,.75),(1.15,.95)):
            for x in(-.27,.27):box(x,2.15,z,.4,.02,h,M('#276a4e','paint',r=.3),.02)
        sph(.45,2.11,1.1,.045,br);box(0,2.15,2.14,.24,.02,.14,br,.008)
    img(0,1.6,.015,1.3,.55,'rug',rx=0,alpha=0,r=.95)
    box(1.0,2.0,1.25,.1,.05,.16,br,.01);sph(1.0,1.95,1.33,.028,M('#fff2c0','emit',e=3))
    for x,c in((-1.25,'#d8343c'),(-1.05,'#d8343c'),(-.82,'#2f6fd0')):box(x,1.75,0,.13,.28,.09,M(c,'cloth'),.04,R.uniform(-.3,.3))
    pot(-1.75,1.8,0,1.0,'#c4633d',n=70);pot(1.6,1.85,0,.75,'#e0a84a',n=50)
    img(2.4,2.45,1.85,1.0,1.3,M('#fff4d0','emit',e=2.6));frame(2.4,2.12,1.85,1.0,1.3,M('#7a4a26','wood'),.07,.09,bars=(1,1))
    rail(2.0,4.0,.7,0,1.0,M('#2a1c14','metal',r=.4),.15)
    bulb(-1.0,2.05,2.6,.09,'#ffd38a',12);point((-1.0,1.8,2.5),'#ffc070',30)
    sun((5,-2,5),(0,1,0),'#ffdcae',2.2,4);area((-3,-2,2.5),(0,2,1),2,2,'#ffe9c8',70)
    fg();rail(-3.6,-1.9,-1.0,-.25,.8,M('#2a1c14','metal',r=.4),.18);fg(False)
    camera((0,-3.6,1.45),(0,2,1.2),32);stand('k',.8,1.15);stand('out',-.1,1.45);stand('in',0,2.35);stand('l',-1.45,1.3);plate('naderopen' if open_ else 'naderdoor',expo=0)
@place
def naderdoor():_nader(0)
@place
def naderopen():_nader(1)

@place
def street():  # the lane outside the building on a bright morning: shop awning, tree, painted fronts
    world('#9fd0f0','#fff4dc',1.0);R.seed(31)
    box(0,4,-.12,30,14,.1,M('#cbb08a','stone',r=.6),0);box(0,3.2,-.02,14,2.0,.04,M('#d8c4a0','stone',r=.4),0)
    cols=['#e8b890','#8ac0b0','#f0d890','#d89090','#a8b8e0']
    for i,x in enumerate((-6,-3,0,3,6)):
        bld(x,6.2+(i%2)*.4,0,2.95,1.5,R.uniform(5,7),i,False)
    awn=M('#d8343c','cloth');cr=M('#f8ecd0','cloth')
    for i in range(10):box(-3.1+i*.22,4.9,2.15,.22,.9,.05,awn if i%2 else cr,.01,0,.35)
    box(-2.1,5.4,0,1.9,.12,1.9,M('#5a3420','wood'),.02);img(-2.1,5.3,1.1,1.6,1.2,M('#ffe4a8','emit',e=1.6))
    for i in range(14):sph(-2.8+i*.11,5.2,.95+(i%2)*.05,.07,M(['#e8842a','#d8343c','#9ac040'][i%3],'paint',r=.3))
    tree((3.1,4.2,0),1.7,.14,M('#7a5030','wood'),GR(),3,.3,9)
    lm=M('#2f3a44','metal',r=.4);box(1.6,3.9,0,.09,.09,3.0,lm,.02);box(1.82,3.9,2.95,.45,.06,.06,lm,.01);sph(2.05,3.9,2.85,.11,M('#fff2c0','emit',e=2))
    st=M('#8a5a34','wood');box(2.2,3.3,.4,1.2,.4,.07,st,.02);[box(2.2+a,3.3,0,.07,.36,.4,st,.01) for a in(-.5,.5)]
    for x in(-4.2,-.6,4.4):pot(x,4.6,0,.9,'#c4633d',n=50)
    bunting((-4,3.6,3.1),(4,3.6,3.1),24,.35,['#d8343c','#e0a84a','#2f8a7a','#2f6fd0'])
    sun((-4,-4,7),(1,2,0),'#ffe4b8',3.2,2);area((3,-2,3),(0,3,1),3,2,'#cfe4ff',60)
    fg();[leaves([(3.4+R.uniform(-.4,.4),0+R.uniform(-.2,.2),2.6+R.uniform(-.35,.35))],.28,GR(),1,.02) for i in range(70)];fg(False)
    camera((0,-4.2,1.6),(0,3,1.35),32);stand('k',-.5,2.3);stand('u',.9,2.5);stand('door',-2.1,4.6);plate('street',expo=0)

@place
def glass():  # behind the glass: a cold little room where the one who stayed watches his own life through a pane
    world('#0a1030','#182458',.35);R.seed(41)
    box(0,1,-.1,9,7,.1,M('#1a2248','stone',r=.15),0);wall(-5,5,3.6,0,5,M('#202a58','plaster'),[(-1.7,1.7,.5,2.9)])
    img(0,3.95,1.7,3.6,2.6,M('#ffc878','emit',e=1.5))
    br=M('#8a94c0','metal',r=.25);frame(0,3.55,1.7,3.4,2.4,br,.12,.18,bars=(2,0))
    ch=M('#3a4478','cloth');chair(-1.5,2.4,0,ch,.5)
    for i in range(16):
        x=R.choice((-1,1))*R.uniform(2.2,3.8);z=R.uniform(.6,3.2);lathe(x,3.45,z,[(R.uniform(.14,.3),0),(.01,.04)],M('#d8d0f0','paint'),24,(1.5708,0,0))
    for i in range(30):
        x=R.uniform(-2.6,2.6);box(x,R.uniform(.8,3.0),.005,.22,.3,.004,M('#c8c0e0','paint'),0,R.uniform(-1.5,1.5))
    area((0,3.2,2.0),(0,0,.5),3,2,'#ffc070',90);area((-3,-1,3),(0,2,1),2,2,'#6080ff',40);point((2.2,1.5,2.4),'#7090ff',30)
    fg();box(-2.6,-.6,-.2,.14,.14,3.6,br,.03);box(2.6,-.6,-.2,.14,.14,3.6,br,.03);fg(False)
    camera((0,-3.8,1.5),(0,2,1.35),32);stand('k',-.7,1.6);stand('u',.9,1.8);stand('win',0,3.4,1.7);plate('glass',expo=.1)

@place
def lobby():  # the entrance by the lift: Umm Saad's plant, mailboxes, noon light through the door
    world('#bfe8e0','#fff0d0',.8);R.seed(6)
    tile=M('zellige','img',rep=(8,2),alpha=0,r=.25)
    box(0,.5,-.1,8,6,.1,M('#d9c3a0','stone',r=.18),0)
    for i in range(-6,7):
        for j in range(-4,7):
            if (i+j)%2==0:box(i*.6,j*.6,.0,.6,.6,.004,M('#2f7f78','stone',r=.2),0)
    wm=M('#f2d9ae','plaster',lo=.8);g=M('#2f8a7a','paint',r=.4)
    wall(-4,4,2.4,0,4,wm,[(-.65,.65,0,2.45),(2.0,3.3,0,2.7)]);box(-2.5,2.29,0,3.6,.06,1.05,g,.01);box(1.3,2.29,0,1.3,.06,1.05,g,.01);box(3.7,2.29,0,.7,.06,1.05,g,.01)
    wall(-2,2.4,-3.6,0,4,wm,axis='y');wall(-2,2.4,3.6,0,4,wm,axis='y')
    # lift
    br=BR();frame(0,2.33,1.23,1.3,2.45,br,.14,.16)
    for s in(-1,1):box(s*.325,2.42,0,.64,.05,2.44,M('#d8b070','metal',r=.22),.008);box(s*.325,2.39,.25,.44,.02,1.9,br,.004)
    box(0,2.26,2.66,.9,.1,.34,M('#2a1a10','paint'));img(0,2.2,2.83,.24,.24,'btn9',emit=2.2);box(1.0,2.33,1.05,.2,.05,.42,br,.01)
    for k in range(3):sph(1.0,2.29,1.16+k*.11,.032,M('#fff2c0','emit',e=3))
    # glass street door with sun
    img(2.65,2.62,1.35,1.3,2.7,M('#e8f6ff','emit',e=3.2));frame(2.65,2.34,1.35,1.3,2.7,M('#1f4a48','paint'),.09,.1,bars=(1,2))
    sun((5,6,6),(1,0,0),'#ffd9a0',3.4,3)
    # mailboxes, bench, notice, lamps
    for i in range(4):
        for j in range(3):x=-2.9+i*.34;z=1.3+j*.3;box(x,2.34,z,.3,.08,.26,M(['#c4633d','#e0a84a','#3f7f9a'][(i+j)%3],'paint',r=.35),.012);box(x,2.29,z+.17,.14,.01,.025,br)
    img(-1.3,2.28,1.75,.55,.75,'poster2',alpha=0);frame(-1.3,2.27,1.75,.55,.75,M('#7a4a26','wood'),.04,.04)
    st=M('#8a5a34','wood');box(-2.6,1.7,.4,1.4,.42,.07,st,.02);[box(-2.6+a,1.7,0,.07,.36,.4,st,.01) for a in(-.6,.6)];box(-2.9,1.7,.47,.4,.36,.1,M('#c0473f','cloth'),.04)
    for x in(-1.0,1.0):bulb(x,2.22,2.95,.08,'#ffd38a',14);point((x,2.0,2.9),'#ffc070',26)
    # THE plant, in a blue pot on a stool by the lift
    lathe(-1.02,1.55,0,[(.16,0),(.2,.03),(.06,.1),(.06,.36),(.24,.4),(.24,.44)],st)
    pot(-1.02,1.55,.44,.62,'#2f6fd0',[M('#57c46a','leaf'),*GR()],26)
    for x,s,c in((-3.3,1.4,'#c4633d'),(1.75,1.0,'#e0a84a'),(3.35,1.2,'#3f7f9a')):pot(x,1.9,0,s,c,n=80)
    for i in range(6):vine((3.45,1.9-i*.3,3.3),R.uniform(.6,1.5),size=.13,dens=11)
    img(.1,1.1,.014,1.9,1.1,'rug',rx=0,alpha=0,r=.95)
    area((-3,-2,3),(0,2,1),2,2,'#ffe9c8',90);area((3,-1,2),(0,2,1),1,2,'#bfe0ff',40)
    fg();[leaves([(-2.35+R.uniform(-.3,.3),-1.2+R.uniform(-.1,.1),.35+R.uniform(-.3,.35))],.3,GR(),1,.02) for i in range(60)];fg(False)
    camera((.25,-3.7,1.55),(0,2,1.28),30);stand('k',.95,.9);stand('u',-1.75,1.25);stand('plant',-1.02,1.55,.75);stand('lift',0,2.3,0);plate('lobby',expo=.05)

@place
def sea():  # the sailor's tale as a paper theatre: layered cut-out waves, a ship, a door standing in the sea
    world('#123a6a','#e8955a',.55);R.seed(9)
    def paper(pts,y,c,t=.05,em=0):
        v=[(x,y,z) for x,z in pts]+[(x,y+t,z) for x,z in pts];n=len(pts)
        f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
        m=M(c,'emit',e=em) if em else M(c,'paint',r=.95);put(bpy.data.objects.new('paper',mesh('paper',v,f)),m)
    def wave(y,z,amp,per,ph,c):
        xs=[-7+i*.1 for i in range(141)];paper([(x,z+amp*abs(math.sin((x+ph)*math.pi/per))) for x in xs]+[(7,-2),(-7,-2)],y,c)
    box(0,5.2,-1,16,.1,9,M('#2a5a8a','paint',r=1),0)
    def disc(x,y,z,r,c,em=0):paper([(x+r*math.cos(a*math.pi/32),z+r*math.sin(a*math.pi/32)) for a in range(64)],y,c,.03,em)
    disc(1.9,4.6,2.55,.75,'#ffb45a',2.0);disc(1.9,4.7,2.55,1.05,'#e8855a',.7)
    for x,z,s in((-2.6,2.9,1),(-.4,3.3,.7),(3.6,3.1,.8)):
        for j,(dx,dz,r) in enumerate(((0,0,.32),(.34,.06,.26),(-.34,.02,.22),(.1,.18,.24))):disc(x+dx*s,4.2+j*.06,z+dz*s,r*s,'#f4e6d0')
    wave(3.4,.75,.22,1.1,0,'#3f86b0');wave(2.5,.52,.22,1.3,.5,'#2f6f9f')
    # island with a palm
    paper([(1.6,.3),(1.9,.95),(2.6,1.18),(3.3,.95),(3.7,.3)],2.9,'#e8c27a')
    paper([(2.55,1.1),(2.72,2.0),(2.66,2.45),(2.84,2.02),(2.72,1.1)],2.85,'#8a5a34')
    for a in(15,60,115,165,200,-20):
        r=math.radians(a);paper([(2.68,2.42),(2.68+.45*math.cos(r+.25),2.42+.45*math.sin(r+.25)),(2.68+.85*math.cos(r),2.42+.8*math.sin(r)-.12),(2.68+.45*math.cos(r-.25),2.42+.45*math.sin(r-.25))],2.83,'#3f9a5a')
    # ship
    paper([(-2.9,.95),(-.9,.95),(-1.2,.45),(-2.55,.45)],1.9,'#a8502e');paper([(-1.92,.95),(-1.86,.95),(-1.86,2.75),(-1.92,2.75)],1.92,'#5a3524')
    paper([(-1.82,1.15),(-.95,1.15),(-1.82,2.65)],1.93,'#fff1d6');paper([(-1.96,1.2),(-2.75,1.2),(-1.96,2.4)],1.93,'#f2b632');paper([(-1.9,2.75),(-1.45,2.62),(-1.9,2.5)],1.9,'#e2574c')
    # the door in the sea
    paper([(.15,.3),(1.15,.3),(1.15,1.75),(1.0,1.98),(.65,2.1),(.3,1.98),(.15,1.75)],1.75,'#ffd76a',.04,1.4)
    paper([(.24,.3),(1.06,.3),(1.06,1.73),(.93,1.9),(.65,1.99),(.37,1.9),(.24,1.73)],1.68,'#7a4a26',.05);disc(.92,1.6,1.05,.05,'#ffd76a',2)
    wave(1.45,.3,.2,.9,.2,'#245a8a');wave(.7,.05,.22,1.2,.8,'#1c4a78');wave(-.1,-.2,.2,1.0,.1,'#143a62')
    fg();wave(-1.3,-.12,.16,.8,.4,'#0e2c4c');fg(False)
    area((-3,-3,4),(0,2,1),3,3,'#ffd9a0',180);area((4,-1,1),(1,2,1),1,2,'#8ab4ff',40);point((.65,1.4,1.2),'#ffcf6a',25,.3)
    camera((0,-4.4,1.45),(0,2,1.35),35);stand('k',-.2,.6,.3);stand('sail',-1.3,1.85,.95);stand('door',.65,1.68,.3);plate('sea',expo=.1)
for n in sys.argv[1:]:reset();P[n]()
