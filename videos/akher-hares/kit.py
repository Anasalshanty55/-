# Modelling, materials, light and render kit for the set plates (Blender 5.3, Cycles on CPU).
# x right, y away from the camera, z up, metres. plate(name): colour + depth + optional foreground layer + stand points.
import bpy,math,random,json,os,sys
from mathutils import Vector as V,Matrix
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));TEX=HERE+'/tex/';OUT=HERE+'/out/'
S={};R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);S.clear();S.update(m={},mesh={},fg=[],stand={},layer=None);R.seed(7)
    sc=bpy.context.scene;sc.render.engine='CYCLES';w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True
    return sc
def col(h,a=1):
    h=h.lstrip('#');h=''.join(x*2 for x in h) if len(h)==3 else h;c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(a,)
def world(top,bot=None,k=1.):
    w=bpy.context.scene.world;n=w.node_tree.nodes;l=w.node_tree.links;bg=n.get('Background') or n.new('ShaderNodeBackground');out=n.get('World Output') or n.new('ShaderNodeOutputWorld');l.new(bg.outputs[0],out.inputs[0]);bg.inputs[1].default_value=k
    if not bot:bg.inputs[0].default_value=col(top);return
    tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');rp=n.new('ShaderNodeValToRGB');l.new(tc.outputs['Generated'],sp.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.05;mr.inputs[2].default_value=.55;l.new(sp.outputs[2],mr.inputs[0]);l.new(mr.outputs[0],rp.inputs[0])
    e=rp.color_ramp.elements;e[0].color=col(bot);e[1].color=col(top);l.new(rp.outputs[0],bg.inputs[0])
# ---- materials. kind: paint plaster wood brick metal glass emit cloth stone leaf img
def M(c,kind='paint',**o):
    if c[0]=='#' and len(c)==4:c='#'+''.join(x*2 for x in c[1:])
    key=(c,kind,json.dumps(o,sort_keys=True))
    if key in S['m']:return S['m'][key]
    m=bpy.data.materials.new(kind);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];I=b.inputs
    rough=o.get('r',{'paint':.55,'plaster':.9,'wood':.45,'brick':.9,'metal':.28,'cloth':.95,'stone':.4,'leaf':.5}.get(kind,.6));I['Roughness'].default_value=rough
    def N(t,**k):
        x=n.new('ShaderNode'+t)
        for a,v in k.items():x.inputs[a].default_value=v
        return x
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');sc=o.get('s',1);mp.inputs['Scale'].default_value=(sc,)*3 if not isinstance(sc,(list,tuple)) else sc;l.new(tc.outputs['Object'],mp.inputs[0])
    def bump(src,k=.2,d=.02):
        bp=N('Bump',Strength=k,Distance=d);l.new(src,bp.inputs['Height']);l.new(bp.outputs[0],I['Normal'])
    def mix(f,a,bb):
        x=n.new('ShaderNodeMix');x.data_type='RGBA';l.new(f,x.inputs[0]);x.inputs[6].default_value=col(a);x.inputs[7].default_value=col(bb);return x.outputs[2]
    def shade(h,k):
        h=h.lstrip('#');return '#'+''.join('%02x'%max(0,min(255,int(int(h[i:i+2],16)*k))) for i in(0,2,4))
    if kind=='img':
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(TEX+c+'.png',check_existing=True);uv=n.new('ShaderNodeMapping');uv.inputs['Scale'].default_value=(*o.get('rep',(1,1)),1);l.new(tc.outputs['UV'],uv.inputs[0]);l.new(uv.outputs[0],t.inputs[0])
        if o.get('emit'):
            if o.get('tint'):I['Emission Color'].default_value=col(o['tint'])
            else:l.new(t.outputs[0],I['Emission Color'])
            I['Emission Strength'].default_value=o['emit']
        if o.get('tint'):I['Base Color'].default_value=col(o['tint'])
        else:l.new(t.outputs[0],I['Base Color'])
        if o.get('alpha',1):l.new(t.outputs[1],I['Alpha'])
        if o.get('metal'):I['Metallic'].default_value=o['metal']
        if o.get('relief'):bump(t.outputs[1],1,o['relief'])
        elif o.get('b'):bump(t.outputs[0],.3,o['b'])
        I['Roughness'].default_value=o.get('r',.6)
    elif kind=='emit':
        I['Base Color'].default_value=(0,0,0,1);I['Emission Color'].default_value=col(c);I['Emission Strength'].default_value=o.get('e',5)
    elif kind=='glass':
        I['Base Color'].default_value=col(c);I['Transmission Weight'].default_value=1;I['Roughness'].default_value=o.get('r',.05);I['IOR'].default_value=1.2;I['Alpha'].default_value=o.get('a',.35)
    elif kind=='mirror':
        I['Base Color'].default_value=col(c);I['Metallic'].default_value=1;I['Roughness'].default_value=o.get('r',.04)
    elif kind=='wood':
        mp.inputs['Scale'].default_value=tuple(sc*x for x in o.get('dir',(1.2,1.2,9))) if not isinstance(sc,(list,tuple)) else sc
        t=N('TexNoise',Scale=2.2,Detail=6,Distortion=1.2);l.new(mp.outputs[0],t.inputs[0]);rp=n.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.36;rp.color_ramp.elements[1].position=.66;l.new(t.outputs[0],rp.inputs[0]);l.new(mix(rp.outputs[0],shade(c,.62),c),I['Base Color']);bump(t.outputs[0],.25,.008)
    elif kind=='planks':
        t=N('TexBrick',Scale=1.,**{'Mortar Size':.008,'Brick Width':o.get('w',1.6),'Row Height':o.get('h',.14),'Bias':0});t.inputs['Color1'].default_value=col(c);t.inputs['Color2'].default_value=col(shade(c,.72));t.inputs['Mortar'].default_value=col(shade(c,.25));l.new(mp.outputs[0],t.inputs[0])
        q=N('TexNoise',Scale=3,Detail=6,Distortion=1);m2=n.new('ShaderNodeMapping');m2.inputs['Scale'].default_value=(1.5,12,12);l.new(tc.outputs['Object'],m2.inputs[0]);l.new(m2.outputs[0],q.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=.55;l.new(t.outputs[0],x.inputs[6]);l.new(q.outputs[0],x.inputs[7]);g=N('Gamma',Gamma=.8);l.new(x.outputs[2],g.inputs[0]);l.new(g.outputs[0],I['Base Color']);bump(t.outputs['Fac'],-.4,.01)
    elif kind=='brick':
        t=N('TexBrick',Scale=1.,**{'Mortar Size':.012,'Brick Width':o.get('w',.36),'Row Height':o.get('h',.13)});t.inputs['Color1'].default_value=col(c);t.inputs['Color2'].default_value=col(shade(c,.74));t.inputs['Mortar'].default_value=col(o.get('mc',shade(c,1.35)));l.new(mp.outputs[0],t.inputs[0]);mp.inputs['Rotation'].default_value=(math.pi/2,0,0) if o.get('v',1) else (0,0,0);l.new(t.outputs[0],I['Base Color']);bump(t.outputs['Fac'],-.6,.02)
    elif kind=='check':
        t=N('TexChecker',Scale=1);t.inputs['Color1'].default_value=col(c);t.inputs['Color2'].default_value=col(o['c2']);l.new(mp.outputs[0],t.inputs[0]);l.new(t.outputs[0],I['Base Color'])
    else:
        t=N('TexNoise',Scale={'plaster':1.3,'cloth':3,'stone':2,'leaf':4}.get(kind,2),Detail=5);l.new(mp.outputs[0],t.inputs[0]);l.new(mix(t.outputs[0],shade(c,o.get('lo',{'plaster':.72,'stone':.6,'leaf':.6}.get(kind,.86))),shade(c,1.1)),I['Base Color'])
        f=N('TexNoise',Scale={'plaster':28,'cloth':90,'paint':30}.get(kind,30),Detail=3);l.new(mp.outputs[0],f.inputs[0]);bump(f.outputs[0],{'plaster':.35,'cloth':.35,'paint':.05,'metal':.02,'leaf':.1}.get(kind,.1),.01)
        if kind=='metal':I['Metallic'].default_value=1;I['Base Color'].default_value=col(c)
        if kind in('leaf','cloth') and o.get('tr'):I['Transmission Weight'].default_value=0;I['Subsurface Weight'].default_value=o['tr'];I['Subsurface Radius'].default_value=(.3,.3,.1)
        if o.get('coat'):I['Coat Weight'].default_value=o['coat']
    S['m'][key]=m;return m
BR=lambda:M('#d9a441','metal',r=.24)
# ---- geometry
def put(o,mat=None,fg=False):
    bpy.context.scene.collection.objects.link(o)
    if mat:
        if o.data.users>1 and o.data.materials:pass
        else:o.data.materials.append(mat)
    if fg or S['layer']=='fg':S['fg'].append(o)
    return o
def mesh(name,v,f,smooth=False,uv=None):
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update()
    if smooth:m.shade_smooth()
    if uv:
        u=m.uv_layers.new()
        for p in m.polygons:
            for li in p.loop_indices:u.data[li].uv=uv[m.loops[li].vertex_index]
    return m
def bev(o,w,seg=2):
    if w:
        b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';b.harden_normals=False
    return o
def box(x,y,z,w,d,h,mat,b=.015,rz=0,rx=0,ry=0):  # centre x,y ; z = bottom
    v=[(sx*w/2,sy*d/2,sz*h/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)];f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=bpy.data.objects.new('box',mesh('box',v,f));o.location=(x,y,z+h/2);o.rotation_euler=(math.radians(rx),math.radians(ry),math.radians(rz));put(o,mat);return bev(o,min(b,.3*min(w,d,h)))
def lathe(x,y,z,prof,mat,n=28,rot=(0,0,0),s=1,cap=True):  # prof [(r,z)...]
    v=[];f=[]
    for r,h in prof:v+=[(r*math.cos(i/n*6.2832)*s,r*math.sin(i/n*6.2832)*s,h*s) for i in range(n)]
    for j in range(len(prof)-1):f+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    if cap:f+=[tuple(range(n))[::-1],tuple((len(prof)-1)*n+i for i in range(n))]
    m=mesh('lathe',v,f,True);m.set_sharp_from_angle(angle=.7);o=bpy.data.objects.new('lathe',m);o.location=(x,y,z);o.rotation_euler=[math.radians(a) for a in rot];return put(o,mat)
cyl=lambda x,y,z,r,h,mat,r2=None,rot=(0,0,0),n=28:lathe(x,y,z,[(r*.97,0),(r,h*.02),(r2 if r2 is not None else r,h*.98),((r2 if r2 is not None else r)*.97,h)],mat,n,rot)
def sph(x,y,z,r,mat,sq=(1,1,1)):
    k='s';me=S['mesh'].get((k,mat.name))
    if not me:
        n,p=28,14;v=[];f=[]
        for j in range(p+1):v+=[(math.sin(j/p*math.pi)*math.cos(i/n*6.2832),math.sin(j/p*math.pi)*math.sin(i/n*6.2832),math.cos(j/p*math.pi)) for i in range(n)]
        for j in range(p):f+=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for i in range(n)]
        me=mesh('sph',v,f,True);me.materials.append(mat);S['mesh'][(k,mat.name)]=me
    o=bpy.data.objects.new('sph',me);o.location=(x,y,z);o.scale=[r*q for q in sq];return put(o)
def img(x,y,z,w,h,name,rx=90,ry=0,rz=0,**o):  # picture card, centre at x,y,z, faces -y
    mt=M(name,'img',**o) if isinstance(name,str) else name
    ob=bpy.data.objects.new('img',mesh('img',[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],uv=[(0,0),(1,0),(1,1),(0,1)]));ob.location=(x,y,z);ob.rotation_euler=(math.radians(rx),math.radians(ry),math.radians(rz));return put(ob,mt)
def sheet(p00,p10,p01,amp,mat,nx=60,ny=30,waves=5,sag=0,uv=1,gather=0):  # cloth between three corners with folds along x
    a,b,c=map(V,(p00,p10,p01));U=b-a;W=c-a;N=U.cross(W).normalized();v=[];uvs=[];f=[]
    for j in range(ny+1):
        for i in range(nx+1):
            s,t=i/nx,j/ny;q=a+U*s+W*t+N*(amp*math.sin(s*waves*6.2832+1.3*math.sin(t*2))*(.35+.65*t)+amp*.4*math.sin(s*waves*2.3*6.28+t*3));q.z-=sag*math.sin(s*math.pi)*(.4+.6*(1-t) if sag else 1);v.append(q);uvs.append((s*uv,1-t))
    for j in range(ny):f+=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for i in range(nx)]
    return put(bpy.data.objects.new('sheet',mesh('sheet',v,f,True,uvs)),mat)
def tube(pts,r,mat,cyclic=False,r2=None,res=6):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;c.resolution_u=res;c.use_fill_caps=True;s=c.splines.new('NURBS' if len(pts)>2 else 'POLY');s.points.add(len(pts)-1)
    for i,(p,q) in enumerate(zip(s.points,pts)):p.co=(*q,1);p.radius=1 if r2 is None else 1+(r2/r-1)*i/(len(pts)-1)
    if len(pts)>2:s.use_endpoint_u=True;s.order_u=min(4,len(pts))
    s.use_cyclic_u=cyclic;return put(bpy.data.objects.new('t',c),mat)
def leafmesh(mat,k=1.,wd=.34):
    key=('leaf',mat.name,k,wd);m=S['mesh'].get(key)
    if not m:
        v=[];f=[];n=6
        for j in range(n+1):
            t=j/n;w=wd*math.sin(math.pi*min(1,t*.93+.05))**.8;v+=[(-w,t,-.25*t*t+.12),(0,t,-.25*t*t),(w,t,-.25*t*t+.12)]
        for j in range(n):f+=[(j*3,j*3+1,j*3+4,j*3+3),(j*3+1,j*3+2,j*3+5,j*3+4)]
        m=mesh('leaf',[(a*k,b*k,c*k) for a,b,c in v],f,True);m.materials.append(mat);S['mesh'][key]=m
    return m
def leaves(pts,size,mats,n=1,spread=.1,wd=.34,up=.3):
    for p in pts:
        for _ in range(n):
            m=leafmesh(R.choice(mats),1,wd);o=bpy.data.objects.new('lf',m);o.location=V(p)+V((R.gauss(0,spread),R.gauss(0,spread),R.gauss(0,spread)));o.rotation_euler=(R.uniform(-.9,.9)+up,R.uniform(-.8,.8),R.uniform(0,6.28));o.scale=(size*R.uniform(.7,1.3),)*3;put(o)
GR=lambda:[M('#3f9a48','leaf'),M('#5cb85a','leaf'),M('#2f7a44','leaf'),M('#86c95a','leaf')]
def bush(x,y,z,r,n=90,size=.16,mats=None,sq=(1,1,.8)):
    mats=mats or GR();P=[]
    for _ in range(n):
        a,b=R.uniform(0,6.283),math.acos(R.uniform(-.5,1));P.append((x+r*sq[0]*math.sin(b)*math.cos(a),y+r*sq[1]*math.sin(b)*math.sin(a),z+r*sq[2]*math.cos(b)))
    leaves(P,size,mats,1,.02)
def pot(x,y,z,s=1,c='#c4633d',plant=None,n=40):
    lathe(x,y,z,[(.1,0),(.15,.24),(.18,.25),(.18,.31),(.15,.31),(.14,.27)],M(c,'plaster',lo=.8),s=s)
    if plant!=0:bush(x,y,z+.36*s,.17*s,n,.13*s,plant)
def vine(p,L=1.5,mats=None,size=.12,dens=9,dr=(0,0,-1),wob=.12):
    q=V(p);P=[tuple(q)]
    for i in range(int(L/.18)):q=q+V(dr)*.18+V((R.gauss(0,wob*.5),R.gauss(0,wob*.2),R.gauss(0,wob*.2)));P.append(tuple(q))
    if len(P)>1:tube(P,.012,M('#5a6a34','leaf'));leaves(P,size,mats or GR(),max(1,dens//4),.05)
    return P
def tree(p,h,r,mat,lmats=None,depth=4,size=.24,ln=5,lean=(0,0,1),spread=.75):
    tips=[]
    def br(q,d,L,rr,k):
        P=[tuple(q)];
        for i in range(4):d=(d+V((R.gauss(0,.13),R.gauss(0,.13),R.gauss(.03,.08)))).normalized();q=q+d*L/4;P.append(tuple(q))
        tube(P,rr,mat,r2=rr*.62)
        if k<=1:tips.extend(P[1:])
        if k:
            for _ in range(3 if k<depth else 4):br(q,(d+V((R.gauss(0,spread),R.gauss(0,spread),R.uniform(-.1,.5)))).normalized(),L*R.uniform(.55,.78),rr*.6,k-1)
    br(V(p),V(lean).normalized(),h,r,depth)
    if lmats!=0:leaves(tips,size,lmats or GR(),ln,.14)
    return tips
def wall(x0,x1,y,z0,z1,mat,holes=(),t=.2,axis='x',pos=0):  # wall facing -y with rectangular openings (x0,x1,z0,z1)
    xs=sorted({x0,x1,*[h[0] for h in holes],*[h[1] for h in holes]})
    for a,b in zip(xs,xs[1:]):
        hs=sorted([h for h in holes if h[0]<=a+1e-6 and h[1]>=b-1e-6],key=lambda h:h[2]);z=z0
        for h in hs+[(0,0,z1,z1)]:
            if h[2]-z>1e-4:
                if axis=='x':box((a+b)/2,y+t/2,z,b-a,t,h[2]-z,mat,0)
                else:box(y+t/2,(a+b)/2,z,t,b-a,h[2]-z,mat,0)
            z=h[3]
def frame(x,y,z,w,h,mat,t=.07,d=.08,bars=(0,0)):  # window/picture frame, x,z centre
    for s in(-1,1):box(x+s*(w/2+t/2),y,z-h/2-t,t,d,h+2*t,mat);box(x,y,z-t/2+s*(h/2+t/2),w,d,t,mat)
    for i in range(bars[0]):box(x-w/2+w*(i+1)/(bars[0]+1),y,z-h/2,t*.5,d*.6,h,mat,.004)
    for i in range(bars[1]):box(x,y,z-h/2+h*(i+1)/(bars[1]+1)-t*.25,w,d*.6,t*.5,mat,.004)
def book(x,y,z,w,d,h,c,rz=0,flat=False):box(x,y,z,*((d,w,h) if not flat else (h,d,w)),M(c,'paint'),.006,rz)
def books(x0,x1,y,z,seed=0,h=.26):
    rr=random.Random(seed);x=x0
    while x<x1:
        w=rr.uniform(.025,.06);hh=h*rr.uniform(.72,1.05);box(x+w/2,y,z,w*.94,.18,hh,M(rr.choice(['#d8443c','#2f7f8c','#e8a83a','#5a4a9a','#3f8a5a','#e8dcc0','#1f3f7a','#c96a8a'])),.005,0,0,rr.choice([0,0,0,0,7]));x+=w
def bulb(x,y,z,r=.05,c='#ffd38a',e=18):sph(x,y,z,r,M(c,'emit',e=e))
def cup(x,y,z,s=1,tea='#b5561f'):
    lathe(x,y,z,[(.0,.004),(.075,.004),(.09,.016),(.085,.018),(.03,.01)],M('#f2f2f7','paint',r=.2),s=s)
    lathe(x,y,z+.014*s,[(.028,0),(.03,.004),(.026,.05),(.036,.11),(.0345,.11),(.0245,.05),(.027,.008)],M('#eef8ff','glass',a=.3),s=s)
    if tea:lathe(x,y,z+.02*s,[(.0262,0),(.0238,.045),(.031,.083)],M(tea,'paint',r=.1),s=s)
def kettle(x,y,z,s=1,mat=None,rz=0):
    mat=mat or M('#cfd6e2','metal',r=.18);lathe(x,y,z,[(.1,0),(.15,.03),(.17,.1),(.13,.19),(.06,.22),(.062,.235),(.02,.25),(.024,.275),(.0,.285)],mat,s=s)
    c,q=math.cos(math.radians(rz)),math.sin(math.radians(rz));T=lambda a,b:(x+a*c*s,y+a*q*s,z+b*s)
    tube([T(.14,.08),T(.23,.1),T(.25,.2),T(.31,.24)],.024*s,mat,r2=.013*s);tube([T(-.13,.17),T(-.2,.3),T(0,.36),T(.12,.2)],.012*s,M('#4a2c1c','wood'))
def chair(x,y,z,mat,rz=0,s=1):
    c,q=math.cos(math.radians(rz)),math.sin(math.radians(rz))
    def b(a,d,h,w,dd,hh):box(x+(a*c-d*q)*s,y+(a*q+d*c)*s,z+h*s,w*s,dd*s,hh*s,mat,.012,rz)
    for a in(-.19,.19):
        b(a,-.18,0,.04,.04,.44);b(a,.18,0,.04,.04,.92)
    b(0,0,.43,.44,.42,.04);b(0,.18,.62,.4,.025,.07);b(0,.18,.78,.4,.025,.1)
def armch(x,y,z,c,rz=0,s=1,k='cloth'):
    m=M(c,k) if isinstance(c,str) else c;a=math.radians(rz)
    def b(u,v,h,w,d,hh,bv=.07):
        o=box(x+(u*math.cos(a)-v*math.sin(a))*s,y+(u*math.sin(a)+v*math.cos(a))*s,z+h*s,w*s,d*s,hh*s,m,.0,rz);bev(o,bv*s,4);o.data.shade_smooth();return o
    b(0,0,.12,.86,.8,.26);b(0,-.04,.36,.62,.66,.14,.06);b(0,.34,.2,.84,.2,.95,.1);b(-.4,-.02,.2,.18,.78,.46,.08);b(.4,-.02,.2,.18,.78,.46,.08)
    for u in(-.34,.34):
        for v in(-.3,.3):cyl(x+(u*math.cos(a)-v*math.sin(a))*s,y+(u*math.sin(a)+v*math.cos(a))*s,z,.03*s,.13*s,M('#4a2c1c','wood'))
# ---- lights
def area(p,to,w,h,c,e):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.color=col(c)[:3];l.energy=e;o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(V(to)-V(p)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;bpy.context.scene.collection.objects.link(o);return o
def sun(p,to,c,e,ang=1.5):
    l=bpy.data.lights.new('s','SUN');l.color=col(c)[:3];l.energy=e;l.angle=math.radians(ang);o=bpy.data.objects.new('s',l);o.rotation_euler=(V(to)-V(p)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o)
def point(p,c,e,r=.08):
    l=bpy.data.lights.new('p','POINT');l.color=col(c)[:3];l.energy=e;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);o.location=p;bpy.context.scene.collection.objects.link(o)
def fg(on=True):S['layer']='fg' if on else None
# ---- camera, stand points, output
OVER=1.12  # overscan so moves never show an edge
def camera(p,to,mm=35,fstop=0,focus=None,roll=0):
    c=bpy.data.cameras.new('c');c.lens=mm/OVER;c.sensor_width=36;o=bpy.data.objects.new('c',c);o.location=p;o.rotation_euler=((V(to)-V(p)).to_track_quat('-Z','Y').to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_euler();c.clip_end=2000
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=focus or (V(to)-V(p)).length
    bpy.context.scene.collection.objects.link(o);bpy.context.scene.camera=o;S['cam']=(o,mm);S['camm']=[list(p),list(to),mm,roll];return o
def stand(name,x,y,z=0):S['stand'][name]=(x,y,z)
def proj(p):  # -> screen x,y in 1920x1080 before overscan, depth, pixels per metre
    o,mm=S['cam'];bpy.context.view_layer.update();q=o.matrix_world.inverted()@V(p);d=-q.z;k=mm/36*1920/d;return[960+q.x*k,540-q.y*k,d,k]
def plate(name,w=2304,spp=72,expo=0,look='AgX - Medium High Contrast',view='AgX',sat=1.0):
    sc=bpy.context.scene;q=float(os.environ.get('Q','1'));w=int(w*q)//2*2;sc.render.resolution_x=w;sc.render.resolution_y=w*9//16;sc.render.resolution_percentage=100
    c=sc.cycles;c.samples=max(12,int(spp*min(1,q*1.2)));c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.adaptive_threshold=.03;c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=4;c.transmission_bounces=4;c.transparent_max_bounces=12;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6;sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('TH','4'));sc.render.use_persistent_data=True
    sc.view_settings.view_transform=view;sc.view_settings.look=look if view=='AgX' else 'None';sc.view_settings.exposure=expo;sc.render.image_settings.file_format='PNG'
    fgs=set(S['fg']);vis=[o for o in sc.objects if o.type in('MESH','CURVE')]
    for o in fgs:o.visible_camera=False
    sc.view_layers[0].use_pass_z=True;sc.render.film_transparent=False;tmp=OUT+name+'_raw.exr'
    sc.render.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(sc.render.image_settings,'media_type') else None
    # colour as PNG (view transform applied), depth from a 1-sample pass
    sc.render.image_settings.media_type='IMAGE';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB';sc.render.filepath=OUT+name+'.png';bpy.ops.render.render(write_still=True)
    if fgs:
        for o in vis:o.visible_camera=o in fgs
        sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';sc.render.filepath=OUT+name+'_fg.png';bpy.ops.render.render(write_still=True);sc.render.film_transparent=False
        for o in vis:o.visible_camera=o not in fgs
    # depth: ray-cast grid (exact and cheap); foreground gets its median distance
    cam,mm=S['cam'];bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();GX,GY=256,144;mw=cam.matrix_world;org=mw.translation;D=np.zeros((GY,GX),np.float32)
    hidden=[o for o in fgs]
    for o in hidden:o.hide_viewport=True
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    k=mm/OVER/36
    for j in range(GY):
        for i in range(GX):
            d=V(((i+.5)/GX-.5,-((j+.5)/GY-.5)*9/16,-k));wd=(mw.to_3x3()@d).normalized();hit=sc.ray_cast(dg,org+wd*.05,wd)
            D[j,i]=((hit[1]-org).length*(-(d.normalized().z))) if hit[0] else 400
    for o in hidden:o.hide_viewport=False
    bpy.context.view_layer.update();meta=dict(over=OVER,gx=GX,gy=GY,stand={n:proj(p) for n,p in S['stand'].items()},cam=S['camm'],sw={n:list(p) for n,p in S['stand'].items()})
    if fgs:meta['fgd']=float(np.median([proj(o.matrix_world.translation)[2] for o in fgs]))
    D.tofile(OUT+name+'.dep');json.dump(meta,open(OUT+name+'.json','w'));print('PLATE',name,flush=True)
# ---- solid Arabic words: shaped with HarfBuzz as whole words, outlines merged so joins stay joined
def word3d(txt,font,size,depth,mat,side,bevel=.02):
    import uharfbuzz as hb;from fontTools.ttLib import TTFont;from fontTools.pens.recordingPen import DecomposingRecordingPen;from shapely.geometry import Polygon;from shapely.ops import unary_union;import io
    f=TTFont(font);f.flavor=None;b=io.BytesIO();f.save(b);face=hb.Face(b.getvalue());hf=hb.Font(face);buf=hb.Buffer();buf.add_str(txt);buf.guess_segment_properties();hb.shape(hf,buf);gs=f.getGlyphSet();up=f['head'].unitsPerEm;x=0;polys=[]
    for g,p in zip(buf.glyph_infos,buf.glyph_positions):
        pen=DecomposingRecordingPen(gs);gs[f.getGlyphName(g.codepoint)].draw(pen);cur=None;cs=[];ox,oy=x+p.x_offset,p.y_offset
        for op,a in pen.value:
            if op=='moveTo':cs.append([a[0]]);cur=a[0]
            elif op=='lineTo':cs[-1].append(a[0]);cur=a[0]
            elif op=='curveTo':
                for i in range(1,9):t=i/8;cs[-1].append(tuple((1-t)**3*cur[k]+3*(1-t)**2*t*a[0][k]+3*(1-t)*t*t*a[1][k]+t**3*a[2][k] for k in(0,1)))
                cur=a[2]
            elif op=='qCurveTo':
                pts=list(a)
                for j in range(len(pts)-1):
                    c=pts[j];e=pts[j+1] if j==len(pts)-2 else tuple((pts[j][k]+pts[j+1][k])/2 for k in(0,1))
                    for i in range(1,7):t=i/6;cs[-1].append(tuple((1-t)**2*cur[k]+2*(1-t)*t*c[k]+t*t*e[k] for k in(0,1)))
                    cur=e
        G=None
        for c in cs:
            if len(c)<3:continue
            q=Polygon([(u+ox,v+oy) for u,v in c]).buffer(0);G=q if G is None else G.symmetric_difference(q)
        if G is not None:polys.append(G)
        x+=p.x_advance
    U=unary_union([p.buffer(1) for p in polys]);k=size/up;cx=(U.bounds[0]+U.bounds[2])/2;cy=(U.bounds[1]+U.bounds[3])/2
    cu=bpy.data.curves.new('w','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=depth/2;cu.bevel_depth=bevel;cu.bevel_resolution=3
    for P_ in(U.geoms if hasattr(U,'geoms') else [U]):
        for ring in [P_.exterior,*P_.interiors]:
            co=list(ring.simplify(2).coords)[:-1];s=cu.splines.new('POLY');s.points.add(len(co)-1);s.use_cyclic_u=True
            for pt,(u,v) in zip(s.points,co):pt.co=((u-cx)*k,(v-cy)*k,0,1)
    o=bpy.data.objects.new('w',cu);o.rotation_euler=(math.pi/2,0,0);put(o,mat);return o
