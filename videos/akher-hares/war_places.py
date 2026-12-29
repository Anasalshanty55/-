# Places of "آخر حارس في القلعة". python war.py <name>...
import sys,os,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
P={}
def place(f):P[f.__name__.strip('_')]=f;return f
ST=lambda c='#8c8276',w=.5,h=.22,**o:M(c,'brick',w=w,h=h,**o)
WD=lambda c='#8a5a34':M(c,'wood')
IRON=lambda:M('#6a7080','metal',r=.35)
def coll(fn):
    before=set(bpy.context.scene.collection.objects);fn();c=bpy.data.collections.new('c')
    for o in set(bpy.context.scene.collection.objects)-before:bpy.context.scene.collection.objects.unlink(o);c.objects.link(o)
    return c
def inst(c,x,y,z=0,rz=0,s=1,rx=0):
    o=bpy.data.objects.new('i',None);o.instance_type='COLLECTION';o.instance_collection=c;o.location=(x,y,z);o.rotation_euler=(math.radians(rx),0,math.radians(rz));o.scale=(s,)*3;return put(o)
def soldier(cloth='#8a2430'):
    def b():
        a=M('#8d95a8','metal',r=.38);d=M('#2a2630','paint');t=M(cloth,'paint',r=.55);au=M('#c9a23a','metal',r=.35)
        for s in(-.13,.13):box(s,0,0,.22,.24,.66,d,.02)
        box(0,0,.66,.54,.3,.62,t,.03);box(0,-.155,.92,.54,.02,.09,au,0)
        for s in(-.38,.38):box(s,0,.66,.2,.24,.62,a,.02)
        box(0,0,1.3,.42,.38,.38,M('#14121a','paint'),.05);box(0,0,1.56,.5,.46,.2,a,.05);box(0,0,1.76,.12,.34,.1,M(cloth,'paint'),.02);box(0,-.2,1.46,.3,.02,.05,M('#05050a','paint'),0)
        box(.47,-.05,.3,.04,.04,1.75,WD(),0);box(.47,-.05,2.05,.1,.04,.2,a,.01)
        box(-.36,-.19,.7,.42,.06,.52,M(cloth,'metal',r=.45),.03);box(-.36,-.23,.9,.12,.04,.12,au,.01)
    return coll(b)
def army(c,x0,x1,y0,y1,dx=.85,dy=1.0,z=0,j=.04,skip=None):
    y=y0;row=0
    while y<y1:
        x=x0+(row%2)*dx/2
        while x<x1:
            if not(skip and skip(x,y)):inst(c,x+R.uniform(-j,j),y+R.uniform(-j,j),z)
            x+=dx
        y+=dy;row+=1
def merlons(x0,x1,y,z,mat,w=.55,gap=.5,h=.6,d=.45):
    x=x0
    while x<x1:box(x+w/2,y,z,w,d,h,mat,.04);box(x+w/2,y,z+h,w+.08,d+.08,.09,mat,.02);x+=w+gap
def banner(x,y,z,c,h=1.4,w=.6):cyl(x,y,z,.035,h+.9,WD(),n=8);sheet((x+.03,y,z+.85+h*.6),(x+.03+w*1.5,y,z+.8+h*.55),(x+.03,y,z+.85),.07,M(c,'cloth',tr=.3),nx=24,ny=12,waves=2);sph(x,y,z+h+.95,.07,BR())
def torch(x,y,z,e=60,flame='#ff9a2a'):
    cyl(x,y,z,.035,.5,WD(),n=8);lathe(x,y,z+.45,[(.05,0),(.1,.14),(.09,.16)],IRON(),n=10);sph(x,y,z+.7,.09,M(flame,'emit',e=14),(1,1,1.6));sph(x,y,z+.82,.05,M('#ffd86a','emit',e=18),(1,1,1.8));point((x,y-.2,z+.75),'#ff9a3a',e,.1)
def mountains(y,cs,n=14,z=-8,seed=2):
    R.seed(seed)
    for i in range(n):x=-90+i*180/n+R.uniform(-5,5);h=R.uniform(12,28);lathe(x,y+R.uniform(-8,8),z,[(h*R.uniform(.9,1.3),0),(h*.45,h*.6),(.3,h)],M(cs[i%len(cs)],'stone'),n=7)
def stars(n=130,y=120):
    for i in range(n):sph(R.uniform(-80,80),y,R.uniform(3,48),R.uniform(.06,.16),M('#ffffff','emit',e=3))
def moon(x,y,z,r=5,c='#fff4d6'):sph(x,y,z,r,M(c,'emit',e=2.2))
def catapult(x,y,z=0,rz=0,s=1):
    def b():
        w=WD('#7a4a28');i=IRON()
        for a in(-.7,.7):
            box(a,0,.35,.16,2.4,.18,w);box(a,.1,.5,.14,.16,1.3,w)
            for yy in(-.9,.9):cyl(a+(-.14 if a<0 else .14),yy,.32,.32,.1,WD('#5a3418'),rot=(0,90 if a<0 else -90,0),n=16)
        box(0,.1,1.65,1.6,.18,.18,w);box(0,-.9,.35,1.5,.16,.16,w);box(0,.9,.35,1.5,.16,.16,w)
        tube([(0,-.95,.5),(0,.1,1.6),(0,.95,2.6)],.075,w);lathe(0,1.02,2.6,[(.1,0),(.3,.12),(.32,.2)],i,n=12);sph(0,1.02,2.86,.2,M('#4a4038','stone'));box(0,-1.0,.3,.5,.4,.4,i,.05)
    c=coll(b);inst(c,x,y,z,rz,s);return c
def ladder(x0,y0,z0,x1,y1,z1,w=.55):
    for s in(-w/2,w/2):tube([(x0+s,y0,z0),(x1+s,y1,z1)],.05,WD())
    n=int(math.dist((x0,y0,z0),(x1,y1,z1))/.36)
    for k in range(1,n):
        t=k/n;x=x0+(x1-x0)*t;y=y0+(y1-y0)*t;z=z0+(z1-z0)*t;tube([(x-w/2,y,z),(x+w/2,y,z)],.03,WD('#a8743e'))
def tent(x,y,c1,c2,r=1.6,h=2.2,z=0):
    lathe(x,y,z,[(r,0),(r*.92,h*.45),(.05,h)],M(c1,'cloth'),n=10);lathe(x,y,z+h*.45,[(r*.935,0),(r*.86,h*.07)],M(c2,'cloth'),n=10,cap=False)
    box(x,y-r*.97,z,.6,.06,h*.4,M('#08060c','paint'),0);cyl(x,y,z+h,.025,.6,WD(),n=6);box(x+.22,y,z+h+.35,.4,.03,.22,M(c2,'cloth'),0)
def tower(x,y,z0,r,h,mat,roof=None,flag=None,win='#ffcf6a'):
    lathe(x,y,z0,[(r*1.1,0),(r,h*.1),(r,h),(r*1.18,h+.3),(r*1.18,h+.7),(r*1.05,h+.7)],mat,n=16)
    for i in range(10):a=i*.628;box(x+r*1.1*math.cos(a),y+r*1.1*math.sin(a),z0+h+.7,.45,.3,.45,mat,.03,math.degrees(a)+90)
    for k in range(3):box(x,y-r-.03,z0+h*(.35+.22*k),.22,.1,.55,M(win,'emit',e=2.5),0)
    if roof:lathe(x,y,z0+h+1.2,[(r*.9,0),(.04,r*1.9)],M(roof,'paint',r=.4),n=16)
    if flag:banner(x,y,z0+h+(1.2+r*1.8 if roof else .9),flag,1.2,.8)
def rocks(x0,x1,y0,y1,n,r=.15,z=0,c='#7a7066'):
    for i in range(n):sph(R.uniform(x0,x1),R.uniform(y0,y1),z,R.uniform(r*.3,r),M(c,'stone'),(1,R.uniform(.7,1.3),R.uniform(.4,.8)))
def ground(c,c2=None,z=-.1,s=1):box(0,40,z-.5,240,160,.5+.1,M(c,'stone',lo=.75),0)
def smoke(x,y,z,n=10,r=.8,c='#3a343c'):
    for i in range(n):sph(x+R.uniform(-r,r)*.6+i*.12,y+R.uniform(-.3,.3),z+i*r*.55,r*(.45+i*.08),M(c,'glass',a=.09,r=1))

@place
def wall_():  # sunset, on the rampart looking out over the enemy
    world('#3a3478','#ff9a52',1.0);st=ST('#b08868');fl=M('#a8886c','stone',lo=.75)
    box(0,.6,-6,16,4.8,5.9,st,0);box(0,.6,-.1,16,4.8,.1,fl,0);merlons(-7.6,7.6,2.75,.38,st,.75,.75,.55);box(0,2.75,0,16,.45,.38,st,.02)
    box(0,30,-8.6,200,90,.5,M('#c08a5a','stone',lo=.75),0)
    c=soldier();army(c,-22,22,8,48,1.15,1.6,-8.1)
    for x,y in((-13,15),(11,22),(-4,34)):catapult(x,y,-8.1,0,1.6)
    for x in(-18,-8,3,13):banner(x,30,-8.1,'#8a2430',3,1.4)
    mountains(95,['#7a4a6a','#94586a','#62406a']);sph(14,110,12,6,M('#ffd07a','emit',e=3))
    tower(-7.2,2.2,-6,1.2,8.2,st,'#7a3448','#2a5ad8');torch(3.6,2.4,.9,30);banner(5.4,2.5,0,'#2a5ad8',1.8,.7)
    rocks(-4,4,-1,2.2,40,.09);[cyl(4.1+i*.25,1.7,0,.02,1.5,WD(),rot=(0,18,0),n=6) for i in range(4)]
    sun((12,30,9),(0,0,0),'#ffb060',4.5,2);area((-3,-4,3),(0,1,.8),3,2,'#9ab0ff',90)
    fg();box(-3.3,-.9,0,1.0,.5,.75,st,.05,14);rocks(-3.6,-2.8,-1.1,-.6,12,.14,.75);fg(False)
    camera((0,-4.8,4.3),(0,4.5,-.4),27);stand('k',-.6,.7);stand('l',-2.6,.9);stand('r',1.7,.9);stand('far',0,30,-8);plate('wall',expo=.1)

@place
def yard():  # night, deserted courtyard, gate hanging open
    world('#0c1238','#2a3a78',.9);st=ST('#6a7090');stars()
    box(0,4,-.1,14,14,.1,M('cement','img',rep=(8,8),alpha=0,r=.5,tint='#4a4e6a'),0)
    wall(-7,7,8,0,4.6,st,[(-1.5,1.5,0,3.2)],t=.5);merlons(-7,7,8.25,4.6,st);[tube([(-1.5+i*.17,8.2,3.2+math.sin(i/17*math.pi)*.5),(-1.33+i*.17,8.2,3.2+math.sin((i+1)/17*math.pi)*.5)],.12,st) for i in range(18)]
    for s in(-1,1):
        box(s*1.95,7.45,0,1.4,.14,3.1,WD('#6a4028'),.02,rz=s*-52)
        tower(s*7,8,0,1.3,5.4,st,'#2a3a6a');torch(s*2.3,7.8,1.6,70)
        wall(-3,8,s*7 if s>0 else -7.4,0,3.6,st,axis='y',t=.4)
    box(0,16,-.1,5,12,.05,M('#1a2030','stone'),0);mountains(70,['#141a40','#1c2450'],10);moon(16,100,34,4)
    R.seed(11)
    for i in range(14):
        x,y=R.uniform(-4.5,4.5),R.uniform(1,7)
        if abs(x)<1 and y<4:continue
        lathe(x,y,0,[(.19,0),(.19,.06),(.15,.17),(.02,.3)],IRON(),rot=(R.uniform(-60,60),R.uniform(-60,60),0),n=12)
        lathe(x+R.uniform(-.7,.7),y+.3,.03,[(.001,0),(.3,.03),(.32,.06)],M('#2a5ad8','metal',r=.4),n=18);tube([(x-.6,y,.04),(x+.7,y+R.uniform(-.5,.5),.04)],.022,WD())
    for x in(-5,4.6):box(x,6.4,0,1.2,.9,.8,WD('#7a4a2a'),.04,R.uniform(-20,20));box(x,6.4,.8,.8,.7,.6,WD('#8a5a34'),.04,14)
    area((-5,-1,7),(0,4,0),3,3,'#8fa8ff',170);area((3,-2,2),(0,3,1),2,1,'#ffb070',25)
    fg();cyl(3.1,-.5,0,.06,2.4,WD(),rot=(0,-14,0));lathe(-3.2,-.4,0,[(.35,0),(.42,.35),(.35,.75)],WD('#5a3418'),n=14);fg(False)
    camera((1.4,-4.8,2.9),(-.2,4,.9),29,roll=1.5);stand('k',-.3,1.6);stand('l',-2.4,2);stand('gate',0,7.6);plate('yard',expo=1.0)

@place
def armory():  # warm vaulted armoury, forge light
    world('#201008',k=.5);st=ST('#8a6a52',.6,.3)
    box(0,2,-.1,9,9,.1,M('#8a5a38','planks',h=.22,w=1.8),0);wall(-4.5,4.5,4.6,0,3.6,st,t=.3)
    wall(-2,4.6,-4.2,0,3.6,st,axis='y',t=.3);wall(-2,4.6,4.2,0,3.6,st,[(1.2,2.6,1.5,2.7)],axis='y',t=.3);box(4.5,1.9,1.5,.05,1.4,1.2,M('#8ab8ff','emit',e=1.4),0)
    for x in(-2.9,0,2.9):[tube([(x+1.45*math.cos(a/12*math.pi),4.45,2.35+1.05*math.sin(a/12*math.pi)),(x+1.45*math.cos((a+1)/12*math.pi),4.45,2.35+1.05*math.sin((a+1)/12*math.pi))],.13,st) for a in range(12)]
    for x in(-1.45,1.45):box(x,4.4,0,.4,.3,2.4,st,.05)
    for z in(.55,1.75):box(-2.9,4.35,z,2.3,.1,.09,WD())
    for i in range(11):x=-3.9+i*.2;cyl(x,4.25,0,.022,2.2,WD(),n=6);lathe(x,4.25,2.18,[(.06,0),(.001,.3)],IRON(),n=6)
    for i in range(3):
        for j in range(2):x=2.1+i*.75;z=1.2+j*.85;lathe(x,4.42,z,[(.001,0),(.33,.05),(.35,.09)],M(['#2a5ad8','#c8a02a'][(i+j)%2],'metal',r=.35),rot=(90,0,0),n=24);sph(x,4.34,z,.08,BR())
    for k,x in enumerate((-1,0,1)):
        cyl(x*.95,3.8,0,.05,1.1,WD(),n=8);lathe(x*.95,3.8,1.0,[(.3,0),(.33,.3),(.38,.62),(.15,.72)],IRON(),n=14);lathe(x*.95,3.8,1.82,[(.21,0),(.22,.07),(.16,.22),(.02,.36)],IRON(),n=14)
    R.seed(4)
    for bx,by in((-3.3,3),(3.2,3.1),(3.6,1.8)):
        box(bx,by,0,1.0,.7,.55,M('#d9ac44','cloth',lo=.6),.12,R.uniform(-20,20))
        for i in range(90):a=(bx+R.uniform(-.6,.6),by+R.uniform(-.5,.4),.5+R.uniform(-.1,.12));tube([a,(a[0]+R.uniform(-.25,.25),a[1]+R.uniform(-.2,.2),a[2]+R.uniform(-.04,.12))],.008,M('#e8c25a','paint'))
    for i in range(500):a=(R.uniform(-3.5,3.5),R.uniform(.2,4),.012);tube([a,(a[0]+R.uniform(-.18,.18),a[1]+R.uniform(-.18,.18),.015)],.006,M('#d8b04a','paint'))
    for i in range(3):[lathe(-3.6+i*.05,1.9,.05+k*.07,[(.3-k*.02,0),(.3-k*.02,.05)],M('#c8a26a','cloth'),n=20,cap=False) for k in range(4)] if i==0 else None
    box(-3.9,.9,0,.6,1.2,.9,st,.05);sph(-3.8,.9,1.0,.22,M('#ff7a1a','emit',e=9),(1,1.5,.6));point((-3.4,.8,1.4),'#ff8a3a',90,.3)
    lathe(.0,2.4,3.0,[(.45,0),(.5,.07)],IRON(),n=20,cap=False);[torch(.45*math.cos(i*1.57),2.4+.45*math.sin(i*1.57),2.8,9) for i in range(4)];tube([(0,2.4,3.0),(0,2.4,3.6)],.02,IRON())
    area((2,-2.5,3),(0,2,.8),2,1.5,'#ffd8a8',60);area((4,2,2.2),(0,2,1),1,1,'#8ab8ff',40)
    fg();box(2.7,-.55,0,1.3,.6,.8,WD('#7a4a2a'),.03);lathe(2.4,-.55,.8,[(.2,0),(.21,.06),(.16,.2),(.02,.33)],IRON(),n=16);box(2.95,-.55,.8,.3,.3,.14,IRON(),.03,30);fg(False)
    camera((-.5,-3.8,1.8),(.1,3,1.1),27);stand('k',-.2,1.3);stand('r',1.6,1.8);stand('l',-2,1.9);plate('armory',expo=.45)

@place
def towers():  # moonlit tower tops and war drums, seen from above
    world('#120a3a','#5a3a9a',.9);st=ST('#7a74a0');stars();moon(-9,80,9,5.5)
    lathe(0,1.4,-12,[(3.8,0),(3.6,11.4),(4.1,11.6),(4.1,11.9)],st,n=24);lathe(0,1.4,-.1,[(4.0,0),(4.0,.1)],M('#7a6a86','stone',lo=.7),n=32)
    for i in range(20):
        a=i*.314
        if math.sin(a)>-.35:box(3.9*math.cos(a),1.4+3.9*math.sin(a),0,.55,.4,.72,st,.05,math.degrees(a)+90)
    for x,y,s in((-2.3,2.6,1),(2.4,2.9,1.15)):
        lathe(x,y,.35,[(.5*s,0),(.66*s,.35*s),(.6*s,.72*s)],M('#b8262e','paint',r=.3),n=28);lathe(x,y,.35+.72*s,[(.6*s,0),(.62*s,.05),(.001,.06)],M('#f2e0bc','cloth'),n=28)
        for z in(.37,.3+.7*s):lathe(x,y,z,[(.64*s,0),(.66*s,.07)],BR(),n=28,cap=False)
        for a in(-.3,.3):box(x+a,y,0,.14,.7,.4,WD(),.02)
    for x,y,z,h in((-14,18,-16,17),(12,24,-18,20),(-4,40,-22,22),(24,44,-22,24)):tower(x,y,z,2.2,h,st,'#3a2a6a','#e2b23a')
    box(-9,21,-12,14,1.4,9,st,0);box(5,28,-13,18,1.4,9,st,0);merlons(-16,-2,21,-3,st,.8,.7,.8,1.4);merlons(-4,14,28,-4,st,.8,.7,.8,1.4)
    R.seed(8)
    for i in range(160):sph(R.uniform(-45,45),R.uniform(55,75),R.uniform(-22,-17),.22,M('#ffb04a','emit',e=4))
    box(0,70,-25,200,90,.5,M('#181440','stone'),0)
    torch(-3.2,.6,.0,60);torch(3.3,.9,0,60)
    area((-6,8,7),(0,1.4,0),2,2,'#b8c8ff',380);area((2,-4,3),(0,2,.5),3,2,'#ffb878',45)
    fg();cyl(-3.0,-1.3,0,.06,2.3,WD(),rot=(0,10,0));sheet((-2.95,-1.3,2.3),(-2.0,-1.3,2.15),(-2.95,-1.3,1.3),.1,M('#2a5ad8','cloth'),nx=24,ny=16,waves=2);fg(False)
    camera((.6,-5.2,3.3),(0,2.6,.2),28);stand('k',.0,1.0);stand('d1',-2.3,2.2,0);stand('d2',2.4,2.4,0);stand('r',1.5,.9);plate('towers',expo=.25)

@place
def siege():  # stormy noon, outside the wall: ladders and catapults
    world('#3a5a7a','#c8d4d0',1.0);st=ST('#c0ae8a',.7,.3)
    ground('#b0905e')
    wall(-9,9,7,0,5.6,st,t=.8);merlons(-9,9,7.3,5.6,st,.7,.6,.7,.9)
    for x in(-8.6,8.6):tower(x,7,0,1.6,7,st,'#8a2a34','#2a5ad8')
    for x in(-4.6,-1.5,4.2):ladder(x,3.6,0,x+.3,6.55,5.9)
    c=soldier()
    for x in(-4.6,-1.5,4.2):[inst(c,x+.3*t,3.6+2.9*t-.15,5.9*t,0,.9,-18) for t in(.18,.5)]
    for x,y in((-7,3),(-6,2.2),(-6.6,4),(6.4,2.4),(7.2,3.6),(5.8,4.6),(-5.4,4.4),(7.8,1.6)):inst(c,x,y,0,R.uniform(150,210))
    catapult(-5.3,.9,0,-18,.9);catapult(5.6,.8,0,22,.9)
    R.seed(9)
    for i in range(22):sph(R.uniform(-20,20),R.uniform(20,30),R.uniform(9,17),R.uniform(1.5,3.5),M(R.choice(['#5a6878','#6e7c8a','#8a96a0']),'plaster'),(1.7,1,.55))
    rocks(-6,6,-.5,6,60,.22,0,'#8a7a62');[tube([(x,y,0),(x+.3,y,1.2+R.random())],.025,WD()) for x,y in[(R.uniform(-6,6),R.uniform(1,5)) for i in range(14)] if abs(x)>2]
    smoke(3,6.4,6,8,.7);mountains(60,['#6a7a7a','#5a6a72'],12)
    sun((-6,-5,9),(0,4,1),'#fff2d0',3.6,3);area((6,0,4),(0,5,2),3,3,'#a8c8ff',80)
    fg();catapult(-3.6,-2.0,0,35,.55);rocks(2.2,3.4,-2,-1.2,16,.3);fg(False)
    camera((.3,-6.2,1.5),(0,5,2.6),27,roll=-3);stand('k',.9,1.2);stand('l',-1.9,1.6);stand('r',2.8,1.8);stand('top',0,6.8,5.6);stand('lad',-1.3,5.0,3.0);plate('siege',expo=-.05)

@place
def tunnel():  # black earth, timber frames, one lantern
    world('#050302',k=.3);ea=M('#6a4428','stone',lo=.45)
    box(0,8,-.3,5,24,.2,M('#5a3a24','stone',lo=.6),0)
    R.seed(21)
    for i in range(520):
        y=R.uniform(-2,18);a=R.uniform(-.25,math.pi+.25);r=R.uniform(.35,.8)
        sph((1.95+r*.5)*math.cos(a)+R.uniform(-.1,.1),y,.9+(1.75+r*.4)*math.sin(a),r,ea,(1,1.2,R.uniform(.7,1)))
    for y in(1.2,3.8,6.6,9.6,12.8,16):
        for s in(-1,1):box(s*1.75,y,0,.22,.22,2.25,WD('#8a5a30'),.03,ry=0);tube([(s*1.75,y,1.7),(s*1.15,y,2.3)],.07,WD('#7a4a28'))
        box(0,y,2.25,3.9,.24,.24,WD('#8a5a30'),.03,ry=R.uniform(-4,4))
    for y,x in((3.8,1.3),(9.6,-1.3),(16,.9)):
        cyl(x,y,1.55,.09,.24,M('#ffb040','emit',e=10),n=10);box(x,y,1.82,.22,.22,.06,IRON());tube([(x,y,1.86),(x,y,2.25)],.01,IRON());point((x-.2*x,y-.3,1.6),'#ff9a38',110,.15)
    rocks(-1.7,1.7,0,14,90,.14,-.08,'#5a4030');tube([(-.9,-1,-.05),(-.7,18,-.05)],.04,IRON());tube([(.1,-1,-.05),(.3,18,-.05)],.04,IRON())
    cyl(.0,18.4,1.2,1.0,.1,M('#ffb060','emit',e=2.5),rot=(90,0,0),n=20)
    area((-.5,-2.5,2),(0,3,.6),1.5,1,'#8a9aff',30);area((1,0,2),(0,2,0),.8,.8,'#ffb870',30)
    fg();sph(-2.0,-.6,.0,.7,ea);sph(2.15,-.5,2.3,.6,ea);box(-1.9,-.3,0,.24,.24,2.6,WD('#4a2c18'),.03,ry=8);fg(False)
    camera((.1,-3.4,1.25),(0,6,1.05),26,roll=2);stand('k',-.35,.9);stand('r',.7,2.4);stand('far',0,12);plate('tunnel',expo=.35)

@place
def camp():  # night at the enemy camp: cold, silent, no fire
    world('#04161c','#1f5a5a',.9);stars(90);moon(12,90,26,3.5,'#dffff0')
    ground('#2a4438')
    c=soldier('#3a4a52')
    for r in range(5):
        for i in range(5):
            x=1.5+i*.95+(r%2)*.3;inst(c,x,4.2+r*1.4)
            inst(c,-x-.6,6+r*1.4)
    for x,y,a in((-7,9,'#7a2834'),(-3.5,15,'#5a3a6a'),(4,16,'#7a2834'),(9,11,'#5a3a6a'),(0,22,'#7a2834'),(-11,18,'#7a2834'),(12,21,'#7a2834')):tent(x,y,a,'#d8c48a',2.0,3.0)
    tent(-5.6,3.6,'#7a2834','#d8c48a',1.5,2.5);catapult(6.6,4,0,35,1.0);catapult(-3.4,10,0,-25,1.0)
    lathe(-.9,2.3,0,[(.5,0),(.52,.08)],M('#4a4a50','stone'),n=14,cap=False);[tube([(-1.25,2.3+a,.06),(-.55,2.3-a,.12)],.045,M('#1a1614','wood')) for a in(-.2,0,.2)];rocks(-1.3,-.5,1.9,2.7,14,.1)
    box(2.9,1.7,0,.8,.6,.55,WD('#5a3a22'),.03,12);lathe(2.9,1.7,.55,[(.2,0),(.26,.05)],M('#8a8a90','metal',r=.4),n=16)
    mountains(70,['#0e2a30','#123036'],12);smoke(-12,30,0,6,1.2,'#1a3038')
    area((5,-3,6),(0,5,0),3,3,'#9affe0',170);area((-6,2,3),(0,5,1),1,2,'#6ab0ff',60);area((0,-3,1.5),(0,3,.8),2,1,'#8ac8ff',25)
    fg();tent(-4.0,-.4,'#3a1820','#8a7a5a',1.3,2.2);box(3.3,-.9,0,.9,.6,.6,WD('#3a2418'),.03,-14);fg(False)
    camera((-.2,-4.6,1.55),(.2,5,1.1),28);stand('k',-.1,.9);stand('s',1.25,1.3);stand('r',2.2,2);plate('camp',expo=1.15)

@place
def gate():  # dawn, the gate bursts inward
    world('#8a5a8a','#ffc88a',1.0);st=ST('#8a7470',.6,.28)
    box(0,3,-.1,14,12,.1,M('#8a6a5a','stone',lo=.65),0)
    wall(-7,7,5.5,0,5.6,st,[(-2.2,2.2,0,3.8)],t=.9);merlons(-7,7,5.9,5.6,st,.7,.6,.7,.9)
    for i in range(18):a=i/18*math.pi;tube([(2.3*math.cos(a),5.45,3.8+.8*math.sin(a)),(2.3*math.cos(a+math.pi/18),5.45,3.8+.8*math.sin(a+math.pi/18))],.17,st)
    d=WD('#7a4a28')
    for s,a,t in((-1,48,-7),(1,-62,16)):
        for k in range(4):box(s*(1.85-k*.28),4.7-k*.34,0,.4,.14,3.4-abs(k-1.5)*.5,d,.02,rz=s*-48,ry=t*.6)
    R.seed(13)
    for i in range(40):x,y=R.uniform(-3,3),R.uniform(.8,5);box(x,y,R.uniform(0,.1),R.uniform(.15,.9),.09,.07,d,.01,R.uniform(0,180),ry=R.uniform(-20,20))
    for i in range(14):box(R.uniform(-2.5,2.5),R.uniform(3,5),R.uniform(1,3.4),R.uniform(.1,.5),.07,.07,d,.01,R.uniform(0,180),rx=R.uniform(0,90),ry=R.uniform(-60,60))
    c=soldier();army(c,-4,4,7,16,.8,1.1)
    sph(0,40,4,5,M('#ffd890','emit',e=4));smoke(-2.4,6,0,9,.8,'#6a5058');smoke(2.6,5.2,0,8,.7,'#6a5058')
    for s in(-1,1):torch(s*3.3,5.2,2.0,40);banner(s*5,5.0,.0,'#2a5ad8',2.6,.8)
    sun((3,20,8),(0,0,0),'#ffa860',5,4);area((-4,-3,4),(0,3,1),3,2,'#b8a8ff',110)
    fg();box(-2.9,-.8,0,1.2,.5,.55,st,.08,25);box(2.8,-.9,0,1.8,.14,.16,d,.02,-20,ry=-14);rocks(1.8,3.2,-1.2,-.6,14,.25);fg(False)
    camera((-1.1,-4.8,1.35),(.3,4,1.9),27,roll=-2);stand('k',.0,1.0);stand('l',-2,1.6);stand('gate',0,5);plate('gate',expo=.05)

@place
def field():  # battle plain under a red sky, the siege tower
    world('#4a1a3a','#ff7a4a',1.0)
    ground('#b0784a')
    c=soldier();army(c,-16,-3.6,2.5,30,1.0,1.4,j=.2);army(c,3.6,16,2.5,30,1.0,1.4,j=.2);army(c,-3.6,3.6,16,30,1.0,1.4,j=.2)
    w=WD('#6a3a22')
    for sx in(-1,1):
        for sy in(-1,1):box(7+sx*1.3,12+sy*1.0,0,.28,.28,7.2,w,.03,ry=sx*-5)
    for z in(2.2,4.6,7.0):box(7,12,z,3.0,2.4,.22,w,.02);tube([(5.7,11,z-2.2),(8.3,11,z)],.08,w);merlons(5.6,8.4,11,z+.22,w,.3,.3,.5,.12)
    lathe(7,12,8,[(1.9,0),(.05,2)],M('#8a2430','cloth'),n=4)
    for x,y in((-6,9),(-10,20),(11,22)):banner(x,y,0,'#8a2430',3.2,1.3)
    catapult(-8,7,0,-30,1.1)
    for x in(-5,3,9):smoke(x*1.6,26,0,9,1.6,'#4a2a34')
    sph(-9,90,10,7,M('#ffb060','emit',e=3));mountains(75,['#6a2a3a','#54223a'],12)
    R.seed(31);rocks(-3,3,0,12,60,.13,0,'#8a5a3a');[tube([(x,y,0),(x+R.uniform(-.4,.4),y,.9)],.025,w) for x,y in[(R.uniform(-3,3),R.uniform(2,10)) for i in range(16)]]
    sun((-8,25,7),(0,3,0),'#ff9a50',5,3);area((4,-4,4),(0,4,1),3,2,'#b890ff',140)
    fg();cyl(-2.9,-.9,0,.05,2.2,w,rot=(0,22,0));lathe(2.9,-.8,.12,[(.001,0),(.4,.05),(.44,.1)],M('#8a2430','metal',r=.4),rot=(62,0,20),n=20);fg(False)
    camera((0,-5.2,1.9),(.4,8,1.6),26,roll=3);stand('k',-.3,1.2);stand('l',-2.3,2);stand('r',2.2,2);stand('tw',7,11,4);plate('field',expo=.05)

@place
def command():  # inside the commander's tent: levers, gears, strings
    world('#1a0810',k=.4);r=M('#9a2a34','cloth');g=M('#d8a83a','cloth')
    box(0,2,-.1,9,9,.1,M('#6a4a34','planks',h=.2,w=1.5),0);img(0,1.8,.012,3.6,2.6,'kilim',rx=0,alpha=0,r=.95)
    for k in range(12):
        x=-4.2+k*.7;sheet((x,4.6-abs(x)*.12,0),(x+.72,4.6-abs(x+.72)*.12,0),(x*.35,3.2,4.2),.08,r if k%2 else g,nx=14,ny=20,waves=2,sag=.15)
    for s in(-1,1):sheet((s*4.1,4.2,0),(s*3.6,-1,0),(s*1.6,3,4.2),.12,r,nx=30,ny=20,waves=5,sag=.3)
    cyl(0,3.9,0,.1,4.2,WD(),n=12)
    for x,z,rr in((-2.0,1.9,.6),(-1.2,2.55,.38),(1.5,2.3,.52),(2.25,1.55,.36)):
        lathe(x,3.75,z,[(rr,0),(rr,.09),(rr*.25,.1),(rr*.2,.16)],BR(),rot=(90,0,0),n=32)
        for i in range(12):a=i*.524;box(x+rr*1.08*math.cos(a),3.7,z+rr*1.08*math.sin(a)-.06,.12,.09,.12,BR(),.01,ry=-math.degrees(a))
    box(0,2.75,0,2.6,.7,.75,WD('#7a4a2a'),.04);box(0,2.75,.75,2.8,.85,.08,WD('#9a6a3a'),.02)
    for i in range(7):
        x=-1.05+i*.35;a=R.uniform(-.25,.25);tube([(x,2.7,.83),(x+a,2.55,1.35)],.028,IRON());sph(x+a,2.55,1.38,.065,M(['#e2483c','#3a8ae8','#f2b632'][i%3],'paint',r=.2))
        tube([(x,2.95,.83),(x*1.5,3.6,2.3+.3*(i%2)),(x*2.6,3.9,3.9)],.008,M('#e8dcc0','cloth'))
    for x,y in((-3,2.6),(3,2.8)):
        box(x,y,0,.8,.8,.7,WD('#5a3418'),.04);cyl(x,y,.7,.11,.3,M('#ffc860','emit',e=7),n=12);box(x,y,1.0,.3,.3,.07,IRON());point((x*.85,y-.3,1.2),'#ffa848',80,.15)
    for i,(x,y) in enumerate(((-2.3,3.4),(2.5,3.6),(2.9,1.6))):lathe(x,y,0,[(.19,0),(.2,.06),(.15,.19),(.02,.33)],IRON(),n=14);lathe(x+.3,y-.3,0,[(.19,0),(.2,.06),(.15,.19),(.02,.33)],IRON(),n=14)
    area((0,-2.5,3),(0,2.5,1),2,1.5,'#ffd0a0',65);area((0,3.2,3.4),(0,2,0),1,1,'#ffb070',30);area((-3,0,1.5),(0,2,1),.6,1,'#8a9aff',20)
    fg();sheet((-3.4,-.7,0),(-2.3,-.9,0),(-2.6,-.7,3.4),.14,M('#5a1420','cloth'),waves=3);box(2.5,-.7,0,.9,.7,.5,WD('#4a2a18'),.04,-12);fg(False)
    camera((.2,-3.7,1.65),(-.05,3,1.25),28);stand('k',-1.15,1.25);stand('boy',1.0,1.6);stand('lev',0,2.7,.83);plate('command',expo=.2)

@place
def horizon():  # golden morning, over the wall toward a new real army
    world('#4a8ad8','#ffe0a0',1.1);st=ST('#d8c09a')
    box(0,-.6,-7,16,3.2,6.9,st,0);box(0,-.6,-.1,16,3.2,.1,M('#c8a880','stone',lo=.75),0);box(0,1.0,0,16,.4,.34,st,.02);merlons(-7.6,7.6,1.0,.34,st,.7,1.1,.42,.4)
    box(0,60,-7.6,240,150,.5,M('#d8b070','stone',lo=.75),0)
    c=soldier('#3a2a5a');army(c,-26,26,22,40,1.2,1.7,-7.1,.2)
    for x in range(-24,25,8):banner(x,26,-7.1,'#3a2a5a',3.5,1.6)
    R.seed(17)
    for i in range(60):sph(R.uniform(-34,34),R.uniform(36,52),-6+R.uniform(0,3),R.uniform(1,3.2),M('#e8c890','glass',a=.12,r=1))
    mountains(100,['#8aa0c8','#a8a0b8','#c8a8a0'],14);sph(-22,115,16,6,M('#fff0b0','emit',e=3.5))
    banner(-4.6,.9,0,'#2a5ad8',2.0,.8);torch(5,.9,.4,10)
    sun((-10,12,8),(0,0,0),'#ffd088',5,2);area((4,-4,3),(0,0,1),3,2,'#b8d8ff',90)
    fg();lathe(3.4,-1.5,0,[(.4,0),(.5,.3),(.45,.8)],M('#b8262e','paint',r=.3),n=20);lathe(3.4,-1.5,.8,[(.45,0),(.001,.02)],M('#f2e0bc','cloth'),n=20);fg(False)
    camera((0,-4.9,2.25),(0,3,.55),30);stand('k',-1.0,-.2);stand('boy',.7,-.2);stand('far',0,30,-7);plate('horizon',expo=-.1)

@place
def roof():  # outro: quiet castle night with lanterns and bunting
    world('#0a0e30','#3a2a70',.9);st=ST('#6a5a80');stars();moon(7,80,20,4.5)
    box(0,3,-.1,12,9,.1,M('#6a5070','stone',lo=.7),0);wall(-6,6,5,0,.9,st,t=.5);merlons(-6,6,5.25,.9,st,.7,.8,.55,.5)
    for x in(-5.6,5.6):tower(x,6,-3,1.3,6.2,st,'#2a3a7a','#2a5ad8')
    cs=['#ff6a5a','#ffd76a','#6ac8ff','#9cff9a']
    for y,z in((4.6,3.3),(3.2,3.8)):
        for i in range(17):
            x=-5+i*.625;zz=z-.5*math.sin(i/16*math.pi);bulb(x,y,zz-.12,.07,cs[i%4],7)
            if i:tube([(x-.625,y,z-.5*math.sin((i-1)/16*math.pi)),(x,y,zz)],.007,M('#222','paint'))
    img(0,1.8,.012,4.2,3.0,'kilim',rx=0,alpha=0,r=.95)
    for x,y in((-3.4,3.6),(3.5,3.4)):lathe(x,y,0,[(.45,0),(.55,.3),(.5,.7)],M('#b8262e','paint',r=.3),n=20);lathe(x,y,.7,[(.5,0),(.001,.02)],M('#f2e0bc','cloth'),n=20);torch(x*1.35,y,0,50)
    box(2.4,4.2,0,1.0,.6,.45,WD(),.03);kettle(2.2,4.2,.45);cup(2.65,4.15,.45)
    mountains(70,['#161a48','#20205a'],11)
    R.seed(5)
    for i in range(90):sph(R.uniform(-30,30),R.uniform(30,45),R.uniform(-9,-4),.16,M('#ffb04a','emit',e=4))
    area((-3,-3,4),(0,2,.5),3,2,'#ffc890',80);area((5,6,4),(0,2,0),2,2,'#8ab0ff',150)
    camera((0,-4.2,1.7),(0,3,1.25),29);stand('k',-1.55,1.1);stand('c',0,1.0);plate('roof',expo=.25)

for n in sys.argv[1:]:reset();P[n]()
