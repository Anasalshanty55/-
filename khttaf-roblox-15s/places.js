import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';


// Shared procedural materials and small geometry helpers. Textures are made in memory.
function canvasTexture(T, paint, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
 c.width = c.height = 256;

  const x = c.getContext('2d');
 paint(x, 256);

  const t = new T.CanvasTexture(c);
 t.wrapS = t.wrapT = T.RepeatWrapping;

  t.repeat.set(repeatX, repeatY);
 t.colorSpace = T.SRGBColorSpace;
 return t;

}
function texture(T, type, a, b, rx = 2, ry = 2) {
  return canvasTexture(T, (x, n) => {
    x.fillStyle = a;
 x.fillRect(0, 0, n, n);

    if (type === 'plaster') { for (let i=0;
i<900;
i++) {const q=(i*73)%n,r=(i*137)%n;
x.globalAlpha=.08;
x.fillStyle=i%2?b:'#fff';
x.fillRect(q,r,1+(i%5),1+(i%3));
} }
    if (type === 'pavers') { x.fillStyle=a; x.fillRect(0,0,n,n); x.strokeStyle=b; x.lineWidth=5; for(let y=0;y<=n;y+=64){x.beginPath();x.moveTo(0,y);x.lineTo(n,y);x.stroke();} for(let row=0;row<4;row++){const y=row*64,shift=row%2?32:0; for(let xx=shift;xx<=n;xx+=96){x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+64);x.stroke();}} }
    if (type === 'brick') { x.strokeStyle=b;
x.lineWidth=3;
 for(let y=0;
y<n;
y+=32) {x.beginPath();
x.moveTo(0,y);
x.lineTo(n,y);
x.stroke();
for(let xx=(y/32%2)*32;
xx<n;
xx+=64) {x.beginPath();
x.moveTo(xx,y);
x.lineTo(xx,y+32);
x.stroke();
}} }
    if (type === 'wood') { for(let i=0;
i<90;
i++) {const y=(i*43)%n;
x.globalAlpha=.16;
x.strokeStyle=i%3?'#3b2417':'#f4ce92';
x.beginPath();
x.moveTo(0,y);
x.bezierCurveTo(80,y-6,170,y+8,n,y);
x.stroke();
} }
    if (type === 'stone') { for(let i=0;
i<30;
i++) {const xx=(i*83)%n,yy=(i*149)%n;
x.globalAlpha=.12;
x.fillStyle=i%2?b:'#fff';
x.beginPath();
x.ellipse(xx,yy,20+(i%19),9+(i%11),i*.8,0,Math.PI*2);
x.fill();
} }
    if (type === 'weave') { for(let i=0;
i<n;
i+=8) {x.globalAlpha=.3;
x.strokeStyle=i%16?'#fff':'#553c3a';
x.lineWidth=2;
x.beginPath();
x.moveTo(i,0);
x.lineTo(i,n);
x.moveTo(0,i);
x.lineTo(n,i);
x.stroke();
} }
    if (type === 'tile') { for(let y=0;
y<n;
y+=42)for(let xx=(y/42%2)*32;
xx<n;
xx+=64) {x.fillStyle=b;
x.globalAlpha=.38;
x.fillRect(xx+2,y+2,60,37);
x.globalAlpha=1;
x.strokeStyle='#623b31';
x.lineWidth=2;
x.strokeRect(xx+2,y+2,60,37);
} }
    x.globalAlpha=1;

  },rx,ry);

}
function mat(T, color, opts={}) { const m=new T.MeshStandardMaterial({color,roughness:.78,...opts});
 if(opts.map) {m.bumpMap=opts.map;
m.bumpScale=opts.bumpScale??.12;
} return m;
 }
function box(T,g,m,x,y,z,w,h,d,r=.06) {const q=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/3,h/3,d/3)),m);
q.position.set(x,y,z);
q.castShadow=q.receiveShadow=true;
g.add(q);
return q;
}
function ball(T,g,m,x,y,z,sx,sy,sz) {const q=new T.Mesh(new T.SphereGeometry(1,20,14),m);
q.position.set(x,y,z);
q.scale.set(sx,sy,sz);
q.castShadow=true;
g.add(q);
return q;
}
function cyl(T,g,m,x,y,z,rt,rb,h,n=16) {const q=new T.Mesh(new T.CylinderGeometry(rt,rb,h,n),m);
q.position.set(x,y,z);
q.castShadow=q.receiveShadow=true;
g.add(q);
return q;
}
function tube(T,g,m,pts,r,closed=false) {const q=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),Math.max(8,pts.length*5),r,6,closed),m);
q.castShadow=true;
g.add(q);
return q;
}
function extruded(T,g,m,points,depth,bevel=.08) {const s=new T.Shape();
s.moveTo(...points[0]);
for(const p of points.slice(1))s.lineTo(...p);
s.closePath();
const q=new T.Mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3}),m);
q.castShadow=true;
g.add(q);
return q;
}
function instanced(T,g,geo,m,items) {const q=new T.InstancedMesh(geo,m,items.length),o=new T.Object3D();
items.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);
if(p[3])o.rotation.set(...p[3]);
if(p[4])o.scale.set(...p[4]);
o.updateMatrix();
q.setMatrixAt(i,o.matrix)});
q.castShadow=q.receiveShadow=true;
g.add(q);
return q;
}
function setup(T,kind) {const g=new T.Group(),sea=kind==='sea',market=kind==='market';
const cfg=sea?{sky:['#318ddd','#71bdec','#f5dfbb'],fog:{color:'#b7deeb',near:55,far:135},exposure:1.16,hemi:0xc5edff,sun:0xfff0d3,rim:0x65dfff}:market?{sky:['#5fa8e0','#a9d3ee','#ffe9c4'],fog:{color:'#f1d3a8',near:45,far:120},exposure:1.15,hemi:0xffe6c4,sun:0xffd394,rim:0xffd39a}:{sky:['#544c84','#de7c74','#ffb263'],fog:{color:'#ad8294',near:45,far:125},exposure:1.17,hemi:0xa99bd2,sun:0xffb570,rim:0xb8a2ff};

 g.userData={...cfg,update(t) {for(const [i,o] of (this._waves||[]).entries())o.position.y=.08+Math.sin(t*1.4+i*.7)*.055;
for(const [o,a] of(this._flags||[]))o.rotation.z=Math.sin(t*1.7+a)*.07;
for(const [o,a] of(this._cloth||[]))o.rotation.x=Math.sin(t*1.2+a)*.035;
}};

 const h=new T.HemisphereLight(cfg.hemi,market?0x78604a:0x65534a,market?1.4:kind==='roof'?1.2:.8);
g.add(h);
const d=new T.DirectionalLight(cfg.sun,sea?2.7:market?2.8:2.15);
d.position.set(market?8:-7,17,market?0:8);
d.castShadow=true;
d.shadow.mapSize.set(2048,2048);
Object.assign(d.shadow.camera,{left:-12,right:12,top:14,bottom:-12,near:.5,far:60});
d.shadow.bias=-.0003;
g.add(d);
const rim=new T.DirectionalLight(cfg.rim,1.15);
rim.position.set(market?-8:4,9,-14);
g.add(rim);
return g;
}
function railing(T,g,z) {const stone=mat(T,0xf1e7d2),shadow=mat(T,0x647b80,{metalness:.22,roughness:.38});
box(T,g,stone,0,.98,z,21,.2,.3,.08);
box(T,g,stone,0,1.75,z,21,.18,.3,.08);
for(let x=-10;
x<=10;
x+=.7) {cyl(T,g,stone,x,1.35,z,.085,.065,.55,10);
ball(T,g,stone,x,1.67,z,.1,.1,.1);
}for(let x=-10;
x<=10;
x+=3)cyl(T,g,shadow,x,1.4,z,.1,.1,1.2,12);
}
function makePalm(T,g,x,z,wood,leaf) {const pts=[];
for(let i=0;
i<=12;
i++) {const u=i/12;
pts.push(new T.Vector3(x+.55*Math.sin(u*1.4),u*7,z));
}tube(T,g,wood,pts,.27);
for(let j=0;
j<12;
j++) {const a=j*Math.PI/6,ex=x+Math.cos(a)*2.8,ez=z+Math.sin(a)*2.8,ey=6.4-.8*Math.abs(Math.cos(a*1.5));
const sh=new T.Shape(); sh.moveTo(0,0); sh.quadraticCurveTo(.6,.34,1.3,.22); sh.quadraticCurveTo(2.2,-.04,2.8,-.7); sh.quadraticCurveTo(2.1,-.4,1.7,-.52); sh.quadraticCurveTo(1.1,-.28,.7,-.4); sh.quadraticCurveTo(.35,-.12,0,0); const q=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:false}),leaf); q.position.set(x,6.15,z); q.rotation.y=a; q.scale.set(1,1,1); g.add(q);
}}
export function seaside(T) {const g=setup(T,'sea');
const stone=mat(T,0xcdb99a,{map:texture(T,'pavers','#ddc9a6','#ad9877',5,6),bumpScale:.13}),edge=mat(T,0x9c8667),water=mat(T,0x16a8bc,{roughness:.3,metalness:.08}),foam=mat(T,0xb5eee7,{roughness:.34}),wood=mat(T,0x75503a,{map:texture(T,'wood','#8b6241','#3f2a22',1,2),bumpScale:.08}),white=mat(T,0xf8f3e6),red=mat(T,0xe65a47),blue=mat(T,0x1881c5),gold=mat(T,0xf5bd53),green=mat(T,0x287e55);

 box(T,g,stone,0,-.14,4,24,.28,30,.02);
 box(T,g,water,0,-.5,-18,110,.45,22,.02);
railing(T,g,-7);
const waves=[];
for(let i=0;
i<22;
i++) {const q=ball(T,g,foam,-10+(i%6)*4,-.08,-9-Math.floor(i/6)*2.2,1.15,.035,.09);
waves.push(q);
}g.userData._waves=waves;

 // Lighthouse rock, painted tower, gallery, lantern and cap sit behind the railing.
 const rock=mat(T,0x746b64,{map:texture(T,'stone','#746b64','#c0ad96',1,1),bumpScale:.2});
const island=new T.Mesh(new T.IcosahedronGeometry(2.3,1),rock);
island.position.set(-4,-.15,-30);
island.scale.set(1.6,.7,1.2);
g.add(island);
for(let i=0;i<8;i++){const f=ball(T,g,foam,-7+i*.85,.04,-30+Math.sin(i)*1.4,.75,.11,.32);f.rotation.y=i*.4;}
cyl(T,g,white,-4,2.4,-30,.58,.8,5.2,20);
for(let i=0;
i<4;
i++)box(T,g,red,-4,1.25+i*.72,-29.48,1.05,.34,.08,.04);
cyl(T,g,red,-4,4.95,-30,.76,.7,.38,20);
box(T,g,mat(T,0xffde91,{emissive:0x8a4610}),-4,5.45,-30,.82,.8,.82,.12);
const dome=new T.Mesh(new T.SphereGeometry(.55,20,12,0,Math.PI*2,0,Math.PI/2),red);
dome.position.set(-4,5.8,-30);
g.add(dome);

 // Boats use hulls, masts and shaped sails, with visible lateen rigging.
 const boatWood=mat(T,0x6c402c),sail=mat(T,0xfff4de,{side:T.DoubleSide});
for(const [x,z,k] of [[-7,-14,.8],[2,-19,1],[7,-27,.75]]) {const hull=extruded(T,g,boatWood,[[x-1.2,.05],[x+1.15,.05],[x+.7,-.45],[x-.8,-.45]],.65,.07);
hull.position.z=z;
const mast=cyl(T,g,wood,x,.85,z,.045,.055,2,8);
const sg=new T.Shape();
sg.moveTo(x+.08,1.7);
sg.lineTo(x+.85,.42);
sg.lineTo(x+.08,.42);
sg.closePath();
const sm=new T.Mesh(new T.ShapeGeometry(sg),sail);
sm.position.z=z+.06;
g.add(sm);
tube(T,g,white,[new T.Vector3(x-.15,1.5,z),new T.Vector3(x+.85,.42,z)],.018);
}
 for(const [x,z] of [[-5.5,-5.5],[9,0]])makePalm(T,g,x,z,wood,green);

 // Benches, lamps and airy clouds at the margins.
 for(const x of [-9,9]) {cyl(T,g,edge,x,2.1,2,.1,.13,4,12);
box(T,g,white,x,4.1,2,.6,.14,.6,.06);
ball(T,g,gold,x,4.4,2,.28,.28,.28);
}for(const z of [2,7]) {box(T,g,wood,-7,.65,z,2.6,.18,.7,.06);
for(const x of [-8,-6])box(T,g,wood,x,.32,z,.16,.64,.2,.04);
box(T,g,wood,-7,1.2,z-.3,2.6,.8,.15,.05);
}
 const cloud=mat(T,0xffffff,{roughness:1});
for(const [x,y,z,s] of [[-10,10,-25,1.1],[4,9,-37,1.4],[12,11,-22,.9]])for(let i=0;
i<5;
i++)ball(T,g,cloud,x+(i-2)*.6,y+Math.sin(i)*.22,z,s*.55,s*.35,s*.45);

 // Cart at the documented mark: striped scallop canopy, sign, tubs, scoop display and spoked wheels.
 const cx=4.6,cz=-2.4;
box(T,g,red,cx,1.25,cz,3.25,1.65,1.55,.18);
box(T,g,wood,cx,1.15,cz+.81,3.2,.12,.12,.03);
box(T,g,white,cx,2.18,cz,3.55,.22,1.82,.07);
for(const x of [cx-1.22,cx+1.22]) {cyl(T,g,wood,x,.62,cz+.12,.12,.12,.8,12);
const wheel=new T.Mesh(new T.TorusGeometry(.42,.075,8,24),wood);
wheel.position.set(x, .47,cz+.88);
g.add(wheel);
cyl(T,g,edge,x,.47,cz+.88,.09,.09,.16,12);
for(let j=0;
j<10;
j++) {const a=j*Math.PI/5;
tube(T,g,white,[new T.Vector3(x,.47,cz+.88),new T.Vector3(x+Math.cos(a)*.36,.47+Math.sin(a)*.36,cz+.88)],.025);
}}
 for(const x of [cx-1.45,cx+1.45])box(T,g,blue,x,4.5,cz,.13,4.5,.13,.04);
const canopy=mat(T,0xffffff,{side:T.DoubleSide});
for(let i=0;i<9;i++){const x=cx-1.6+i*.4, m=i%2?white:red; const sh=new T.Shape();sh.moveTo(-.2,0);sh.lineTo(.2,0);sh.lineTo(.2,-.42);sh.absarc(0,-.42,.2,0,-Math.PI,true);sh.closePath();const panel=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:1.9,bevelEnabled:false}),m);panel.position.set(x,6.85,cz-.95);g.add(panel);}
 box(T,g,white,cx,5.25,cz-.12,1.75,1.05,.2,.12);
const sign=mat(T,0xffda79,{emissive:0x4a2200});
const coneIcon=new T.Mesh(new T.ConeGeometry(.36,.58,12),gold);
coneIcon.position.set(cx,5.23,cz+.02);
g.add(coneIcon);
ball(T,g,red,cx,5.64,cz+.02,.4,.35,.35);
for(let i=0;
i<4;
i++) {const x=cx-1.1+i*.72;
const tub=mat(T,[0xf6b7c3,0xb0dfd0,0xf1d36c,0xc2a8df][i]);
cyl(T,g,white,x,2.45,cz,.29,.31,.27,20);
cyl(T,g,tub,x,2.65,cz,.25,.25,.2,20);
for(let j=0;
j<3;
j++)ball(T,g,tub,x+(j-1)*.13,2.81,cz,.15,.13,.14);
}
 for(const x of [cx-1.2,cx+1.2])cyl(T,g,wood,x,4.3,cz-.55,.07,.07,3.8,12);
return g;
}

function archWindow(T,g,x,y,z,side,wall,trim,glass) {const outward=-side;
box(T,g,trim,x,y,z,1.3,1.75,.22,.05);
box(T,g,glass,x,y,z+outward*.13,1.04,1.48,.08,.03);
box(T,g,wall,x,y+.63,z+outward*.2,1.35,.34,.1,.04);
const arch=new T.Mesh(new T.TorusGeometry(.55,.12,8,20,Math.PI),trim);
arch.position.set(x,y+.73,z+outward*.16);
arch.rotation.z=Math.PI;
g.add(arch);
box(T,g,trim,x-.25,y,z+outward*.22,.08,1.4,.09,.02);
box(T,g,trim,x+.25,y,z+outward*.22,.08,1.4,.09,.02);
}
function stall(T,g,x,z,cloth,fruit,wood,flags) {box(T,g,wood,x,1.15,z,2.1,2.2,1.3,.1);
box(T,g,wood,x,2.32,z,2.5,.16,1.75,.05);
for(let i=0;
i<5;
i++) {const q=box(T,g,cloth[i%cloth.length],x-1+i*.5,2.95,z, .5,1.05,2.1,.035);
q.rotation.x=-.04;
flags.push([q,i*.7]);
}for(let i=0;
i<3;
i++) {const x0=x-.55+i*.55;
for(let j=0;
j<3-i;
j++) {const q=ball(T,g,fruit[(i+j)%fruit.length],x0+(j-(2-i)/2)*.27,2.58+i*.25,z+.3,.2,.2,.2);
ball(T,g,mat(T,0x3c7948),q.position.x+.08,q.position.y+.16,q.position.z,.045,.025,.045);
}}}
export function market(T) {const g=setup(T,'market'),road=mat(T,0xa98c69,{map:texture(T,'stone','#b29b7a','#665344',2,7),bumpScale:.18}),left=mat(T,0xecd2a8,{map:texture(T,'plaster','#ecd2a8','#b9926c',2,3),bumpScale:.16}),right=mat(T,0xd2805c,{map:texture(T,'brick','#d2805c','#f0b27f',2,3),bumpScale:.1}),cream=mat(T,0xf1d9ae),brick=mat(T,0x72483e),glass=mat(T,0x15394d,{roughness:.26,metalness:.15}),teal=mat(T,0x317f79),indigo=mat(T,0x344773),wood=mat(T,0x71472f,{map:texture(T,'wood','#95633e','#3f281d',1,2),bumpScale:.09}),cloth=[mat(T,0x1c7275),mat(T,0xc64f42),mat(T,0xe1b24e),mat(T,0x34477c)],fruit=[mat(T,0xd7422a),mat(T,0xe7a826),mat(T,0x739b3d),mat(T,0x9d4e75)];
box(T,g,road,0,-.14,-24,12,.28,76,.03);

 // Facades face the alley (+X on left, -X on right); // two textured blocks and a distant arch frame the vanishing point.
 for(const s of [-1,1]) {const wall=s<0?left:right, trim=s<0?cream:brick;
box(T,g,wall,s*6.5,5,-24,1,10,76,.04);
for(let z=12;
z>=-53;
z-=8) {const x=s*5.92;
box(T,g,trim,x,1.4,z,1.35,2.6,.25,.07);
box(T,g,teal,x-s*.08,1.4,z+s*.16,.94,2.05,.12,.08);
archWindow(T,g,x,4.35,z+s*.18,s,wall,trim,glass);
box(T,g,cream,x,3.15,z+s*.38,1.5,.17,.42,.05);
for(const dx of [-.55,.55])box(T,g,indigo,x+dx,4.3,z+s*.35,.12,1.7,.14,.025);

 // planter balcony with balusters and trailing leaves
 box(T,g,wood,x,6.1,z+s*.7,2.25,.16,.65,.05);
box(T,g,cream,x,6.55,z+s*.7,2.25,.12,.12,.04);
for(let j=0;
j<9;
j++)cyl(T,g,cream,x-1+j*.25,6.32,z+s*.7,.025,.025,.42,8);
box(T,g,mat(T,0x9f5945),x,5.72,z+s*.82,.65,.35,.42,.08);
for(let j=0;
j<4;
j++)ball(T,g,mat(T,j%2?0x45794a:0x658a4a),x-.25+j*.16,6.05,z+s*.84,.18,.2,.18);

 // Hanging rug with jewel-toned geometric bands and fringe.
 const rug=box(T,g,indigo,x+s*.95,3.5,z+s*.52,.07,2.6,1.15,.03);
for(let j=0;
j<7;
j++)box(T,g,j%2?mat(T,0xd8a64f):mat(T,0xb85749),x+s*1.01,2.45+j*.34,z+s*.52,.045,.09,.82,.01);
for(let j=0;
j<9;
j++)cyl(T,g,cream,x+s*1.04,2.15,z+s*.05+j*.12,.018,.018,.34,6);

 // Wooden carved sign and awning bracket.
 box(T,g,wood,x,7.35,z+s*.52,2.2,.55,.28,.08);
box(T,g,mat(T,0xe4bd73),x,7.35,z+s*.68,1.92,.34,.035,.03);
if(Math.round((z+53)/8)%2===0){const aw=mat(T,[0xc45d48,0x4c918c,0xe0b35e][Math.abs(Math.round(z))%3],{side:T.DoubleSide}); const canopy=box(T,g,aw,x-s*1.35,8.05,z,2.7,.12,2.4,.03); canopy.rotation.z=s*.08; box(T,g,aw,x-s*2.55,7.78,z, .14,.5,2.4,.02);}

 }}
 // Stall stands at wall edges; center x -2.8..2.8 stays open.
 const flags=[];
for(const s of [-1,1])for(let z=9;
z>-52;
z-=13) {const x=s*4.25;
stall(T,g,x,z,cloth,fruit,wood,flags);
for(let i=0;
i<3;
i++) {const spice=mat(T,[0xd48436,0xb33f34,0xd1b052][i]);
const q=new T.Mesh(new T.ConeGeometry(.26,.55,12),spice);
q.position.set(x-.6+i*.55,2.55,z+.75);
g.add(q);
}for(let i=0;
i<3;
i++) {const pot=cyl(T,g,mat(T,[0x9d5941,0x3a7772,0xd1a866][i]),x-.65+i*.65,1.95,z+.85,.23,.3,.5,14);
cyl(T,g,wood,pot.position.x,2.21,z+.85,.24,.24,.08,14);
}}
 // Bunting stays above y=8; lanterns and cable bring depth to the upper corridor.
 for(let z=10;
z>-57;
z-=8) {tube(T,g,wood,[new T.Vector3(-5,9,z),new T.Vector3(0,8.45,z),new T.Vector3(5,9,z)],.025);
for(let i=0;
i<9;
i++) {const q=extruded(T,g,cloth[i%4],[[-.22,0],[.22,0],[0,-.4]],.04,.01);
q.position.set(-4+i,z*0+8.8-.34*Math.sin(i/8*Math.PI),z);
q.rotation.y=Math.PI/2;
}for(const s of [-1,1]) {const l=ball(T,g,mat(T,0xffd478,{emissive:0x53300c}),s*3.4,8.15,z,.18,.3,.18);
}}
 // far end portal and clear glimpse of sky
 const end=mat(T,0xd9c09a,{side:T.DoubleSide});
box(T,g,end,-4.1,4,-61,3.8,8,.5,.12); box(T,g,end,4.1,4,-61,3.8,8,.5,.12); box(T,g,cream,0,7.65,-61,4.6,.7,.5,.08); const crown=new T.Mesh(new T.TorusGeometry(2.3,.25,12,32,Math.PI),cream); crown.position.set(0,5.35,-60.7); crown.rotation.z=Math.PI;g.add(crown);
g.userData._flags=flags;
return g;
}

function roofTile(T,g,m,x,z) {const q=new T.Mesh(new T.CylinderGeometry(.16,.16,1.1,8,1,false,0,Math.PI),m);
q.rotation.z=Math.PI/2;
q.position.set(x,.035,z);
q.scale.y=.55;
q.castShadow=true;
g.add(q);
}
export function rooftop(T) {const g=setup(T,'roof'),tile=mat(T,0xb96e57,{map:texture(T,'tile','#c77c62','#8a4c3c',5,4),bumpScale:.08}),tile2=mat(T,0xd29472),par=mat(T,0xe6ba99,{map:texture(T,'plaster','#e7c4a5','#9b7160',2,1),bumpScale:.1}),wood=mat(T,0x795039,{map:texture(T,'wood','#966747','#43291e',1,2),bumpScale:.12}),metal=mat(T,0x5e6874,{metalness:.6,roughness:.34}),cream=mat(T,0xf0dfca),potmat=mat(T,0xa4533e),dark=mat(T,0x58485f),window=mat(T,0xffb969,{emissive:0x54280a,roughness:.3});
box(T,g,tile,0,-.14,2,21,.28,16,.02);


 // Parapet with coping, inset panels and baluster breaks.
 box(T,g,par,0,.64,-5.5,20,1.28,.48,.08);
box(T,g,cream,0,1.32,-5.5,20.3,.18,.65,.07);
for(let x=-9.5;
x<10;
x+=1.9) {box(T,g,mat(T,0xc18d76),x,.62,-5.22,1.45,.84,.07,.04);
box(T,g,cream,x,.96,-5.15,1.42,.08,.1,.02);
} 
 // Left stair hut: arched door, framed window, roof tiles and vent.
 box(T,g,par,-7,1.75,2,3.3,3.5,3.5,.14);
box(T,g,wood,-7,1.1,3.78,1.15,2.15,.16,.07);
const arch=new T.Mesh(new T.TorusGeometry(.62,.09,8,20,Math.PI),cream);
arch.position.set(-7,2.13,3.88);
arch.rotation.z=Math.PI;
g.add(arch);
box(T,g,metal,-7,2.8,3.9,.12,.08,.06,.02);
for(let i=0;
i<6;
i++)roofTile(T,g,tile,-8.1+i*.44,.25);

 // Crates: layered boards, corner cleats, end grain and nail heads; top exactly y=2.
 for(const y of [.5,1.5]) {box(T,g,wood,2.6,y,-.6,2.4,.94,2,.055);
for(const xx of [1.42,2.6,3.78])box(T,g,tile2,xx,y,-.6,.13,.86,2.05,.025);
for(const zz of [-1.62,.42])box(T,g,wood,2.6,y,zz,2.3,.86,.12,.03);
for(const yy of [y-.34,y+.34])for(const xx of [1.48,2.6,3.72])ball(T,g,metal,xx,yy,.44,.035,.035,.025);
}
 // Tank on legs with hoops, valve and shadowed access hatch.
 const tankX=6,tankZ=-3.2;
for(const x of [tankX-.65,tankX+.65])for(const z of [tankZ-.55,tankZ+.55])box(T,g,metal,x,1.05,z,.13,1.7,.13,.04);
cyl(T,g,mat(T,0x577b82,{metalness:.24,roughness:.4}),tankX,2.6,tankZ,.85,.85,2.1,24);
for(const y of [1.72,2.35,3.28]) {const band=new T.Mesh(new T.TorusGeometry(.86,.065,8,28),metal);
band.position.set(tankX,y,tankZ);
g.add(band);
}const dome=new T.Mesh(new T.SphereGeometry(.84,24,12,0,Math.PI*2,0,Math.PI/2),mat(T,0x648c8d));
dome.position.set(tankX,3.65,tankZ);
g.add(dome);
cyl(T,g,metal,tankX+.92,2.25,tankZ,.08,.08,.8,10);

 // Satellite dish and aerial with cross rods.
 const dish=new T.Mesh(new T.SphereGeometry(.8,24,16,0,Math.PI*2,0,Math.PI/2),cream);
dish.position.set(-2.6,1.45,-3.4);
dish.scale.set(1,.25,1);
dish.rotation.x=-.35;
g.add(dish);
cyl(T,g,metal,-2.6,.75,-3.4,.07,.1,1.3,10);
cyl(T,g,metal,-8.7,3.1,-3.4,.045,.045,4.8,8);
for(let i=0;
i<5;
i++)box(T,g,metal,-8.7,4.9-i*.55,-3.4,.8-i*.1,.045,.05,.01);
cyl(T,g,metal,-8.1,5.7,-3.4,.035,.035,1.2,8);

 // Laundry shifted to rear, visible folds and individual pegs.
 const lineMat=mat(T,0xddd6d1);
tube(T,g,lineMat,[new T.Vector3(-5,4.4,-4),new T.Vector3(-3,4.3,-4),new T.Vector3(-1,4.4,-4)],.025);
const laundry=[mat(T,0xe5dce0,{map:texture(T,'weave','#d9cdd0','#756d7a',1,2),bumpScale:.05}),mat(T,0x486c91,{map:texture(T,'weave','#54799c','#253a59',1,2),bumpScale:.05}),mat(T,0xc76561),mat(T,0xe0b965)];
for(let i=0;
i<4;
i++) {const x=-4.6+i*.9,m=laundry[i],q=box(T,g,m,x,3.58,-4,.78,1.48,.08,.05);
q.rotation.z=(i%2?-.04:.035);
for(let j=0;
j<4;
j++)tube(T,g,mat(T,0xf4e8e5),[new T.Vector3(x-.25+j*.16,4.28,-3.94),new T.Vector3(x-.23+j*.16,3,-3.95)],.012);
box(T,g,wood,x,4.4,-4,.09,.19,.12,.025);
}
 // Potted herbs and flowers, grouped at roof edges.
 for(const [x,z] of [[-9,7],[-8,-3],[8,7],[5,5]]) {const p=cyl(T,g,potmat,x,.43,z,.4,.34,.78,16);
cyl(T,g,wood,x,.84,z,.35,.35,.08,16);
for(let j=0;
j<7;
j++) {const a=j*Math.PI*2/7,leaf=ball(T,g,mat(T,j%2?0x3f8054:0x6b9b54),x+Math.cos(a)*.3,1.15+(j%3)*.15,z+Math.sin(a)*.3,.26,.37,.2);
leaf.rotation.z=Math.cos(a)*.35;
}if(x>0)for(let j=0;
j<3;
j++)ball(T,g,mat(T,0xd7849b),x+(j-1)*.18,1.45,z,.11,.11,.11);
}
 // Distant layered city, each block gets varied crowns, inset lit windows and negative space under y=8.
 const facades=[0x70566c,0x80636e,0x5e6177,0x9a706c,0x665573,0xa17a6d].map(c=>mat(T,c,{map:texture(T,'plaster','#8c6b70','#554858',1,2),bumpScale:.04}));
const roofs=[0xa95849,0x6f586e,0xc07a58,0x564d68].map(c=>mat(T,c));
for(let layer=0;
layer<4;
layer++) {const z=-13-layer*7;
for(let i=0;
i<13;
i++) {const x=-20+i*3.25,h=2.4+((i*7+layer*3)%5)*.72,wm=facades[(i+layer)%facades.length],w=2.8;
box(T,g,wm,x,h/2,z,w,h,2.4,.04);
box(T,g,roofs[(i*3+layer)%4],x,h+.12,z,w+.12,.24,2.55,.05);
if(i%3===0) {const q=new T.Mesh(new T.ConeGeometry(w*.62,.8,4),roofs[i%4]);
q.position.set(x,h+.58,z);
q.rotation.y=Math.PI/4;
g.add(q);
}for(let y=1;
y<h-.3;
y+=.95)for(const dx of [-.72,0,.72])if((i+Math.floor(y*4))%4!==1)box(T,g,window,x+dx,y,z+1.22,.24,.34,.035,.02);
}}
 // Dome and minaret have silhouettes against the glowing sky. All skyline crowns stay below y=8.
 cyl(T,g,mat(T,0x896d70),-12,2.65,-19,1.8,1.8,5.3,20);
const cityDome=new T.Mesh(new T.SphereGeometry(1.82,24,16,0,Math.PI*2,0,Math.PI/2),mat(T,0xd09274));
cityDome.position.set(-12,5.3,-19);
g.add(cityDome);
cyl(T,g,mat(T,0xc08b74),11,3.1,-22,.42,.62,6.2,12);
cyl(T,g,metal,11,6.2,-22,.55,.55,.15,12);
const spire=new T.Mesh(new T.ConeGeometry(.52,1.25,12),mat(T,0xd9a17d));
spire.position.set(11,6.9,-22);
g.add(spire);
for(const y of [2.1,3.5,4.9])box(T,g,window,11,y,-21.56,.18,.28,.03,.02);

 const sun=mat(T,0xffbd69,{emissive:0xff8e3d,emissiveIntensity:1,roughness:1});
ball(T,g,sun,0,2.8,-48,2.25,2.25,.24);
return g;
}
