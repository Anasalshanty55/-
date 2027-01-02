// the 34 s sample: poses, shots, cameras, words on screen. Every value is a pure function of time.
import {FLAT,THREE,V,clamp,lerp,mix,kf,span,kick,EZ,LIGHT,col,toonMat,inked,ball,outlineMat,bez} from './core.js';
import {face,MOUTHS} from './char.js';
import {khttaf,passerBy} from './models.js';
import * as W from './world.js';
const Q=new URLSearchParams(location.search),scale=+(Q.get('scale')||1),$=id=>document.getElementById(id);
THREE.ColorManagement.enabled=false;
const renderer=(el,alpha)=>{const r=new THREE.WebGLRenderer({antialias:true,alpha,preserveDrawingBuffer:true});r.outputColorSpace=THREE.LinearSRGBColorSpace;r.setPixelRatio(scale);r.setSize(1920,1080);$(el).appendChild(r.domElement);return r};
const RB=renderer('back',false),RF=renderer('front',true);if(FLAT)$('v').style.display='none';$('stage').style.transform=`scale(${scale})`;
const cam=new THREE.PerspectiveCamera(30,16/9,.2,140);
const rnd=i=>{const s=Math.sin(i*91.7+4.1)*43758.5453;return s-Math.floor(s)};

await Promise.all(['900 40px Alexandria'].map(f=>document.fonts.load(f,'أبجد خطاف ١٢٣')));
// ---------------------------------------------------------------- cast
const K=khttaf(),K2=khttaf();
const hood=passerBy('#1e1730','#151020','#1b1526','#120c1c',1.02,0);
const EX=[passerBy('#2f8f8a','#3b3550','#c98762','#2a1c18',1,1),passerBy('#e08a3c','#2f3a5c','#e5b08a','#5a2f1a',.94,2),passerBy('#c0455a','#33333f','#9c6446','#1c1418',1,0),passerBy('#6a4aa0','#2a2a3a','#e0a079','#3a241c',1.04,0),passerBy('#d9a23a','#4a3a5a','#8a5638','#17101a',.88,2)];
// Lahaf: silk pyjamas, a long night cap with a bobble
const lahaf=passerBy('#b0207a','#b0207a','#e0a079','#4a2a1c',1.08,0);{const h=lahaf.head.group,c=inked(new THREE.ConeGeometry(.19,.42,20),toonMat('#f0b430',{gloss:.6}),.008);c.position.set(.04,.33,-.04);c.rotation.z=-.45;h.add(c);const b=ball(.055,toonMat('#ffffff'));b.position.set(.16,.5,-.04);h.add(b);const mu=ball(.07,toonMat('#4a2a1c'),1.5,.45,.6);mu.position.set(0,-.07,.19);h.add(mu)}
// the hooded buyer: deep hood, long cloak, white glove
{const m=toonMat('#251a3a'),h=hood.head.group;const m2=toonMat('#251a3a');m2.side=THREE.DoubleSide;const hd=new THREE.Mesh(new THREE.SphereGeometry(.27,32,24,Math.PI/2+.85,Math.PI*2-1.7),m2);hd.position.y=.02;h.add(hd);const dk=ball(.2,new THREE.MeshBasicMaterial({color:'#0a0612'}));h.add(dk);const pk=inked(new THREE.ConeGeometry(.14,.3,16),m,.008);pk.position.set(0,.22,-.14);pk.rotation.x=-.9;h.add(pk);
  const cl=inked(new THREE.CylinderGeometry(.2,.36,.9,24),m,.009);hood.group.add(cl);hood.cloak=cl;
  const gl=toonMat('#f4f0fa');hood.hand.forEach(q=>q.g.traverse(o=>{if(o.isMesh&&o.material.uniforms?.color)o.material=gl}))}

// ---------------------------------------------------------------- ghost look (transparent hand / fading body)
const ghostU={op:{value:.3},c:{value:col('#7fe4ff')}};
const ghostMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:ghostU,vertexShader:`varying vec3 n,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform float op;uniform vec3 c;varying vec3 n,w;void main(){float f=1.-abs(dot(normalize(n),normalize(cameraPosition-w)));gl_FragColor=vec4(mix(c,vec3(1.),f),op*(.5+1.3*f*f));}`});
function ghost(obj,on){obj.traverse(o=>{if(!o.isMesh)return;const back=o.material.side===THREE.BackSide;
  if(back){o.material.userData.isOut=true;if(!o.userData.o)o.userData.o=o.material;o.visible=!on;return}
  if(!o.userData.m)o.userData.m=o.material;o.material=on?ghostMat:o.userData.m})}

// ---------------------------------------------------------------- posing
const F=(e,mo,b=[0,0,0,0],l=[0,0])=>face(e,mo,b,l);
const P0={x:0,y:0,z:0,yaw:0,hip:.565,sway:0,push:0,lean:0,side:0,twist:0,head:[0,0,0],squash:0,knees:.18,fL:[-.11,0,0,-.14],fR:[.11,0,0,.14],hL:[-.27,-.37,.04],hR:[.27,-.37,.04],curl:[.35,.35],spread:.6,point:[0,0],face:F('open','smile')};
const P=(o={})=>({...P0,...o});
// keys [[t, changes, ease]] accumulate: each key only states what moves
const keys=(base,list)=>{let cur=P(base);return list.map(([t,o,e])=>[t,cur=({...cur,...o}),e])};
const blink=(f,t,off)=>{const k=((t+off)%2.7)/.14;if(k<1){const s=Math.sin(k*Math.PI);f.eyes[1]=lerp(f.eyes[1],.01,s)}return f};
const talk=(f,t,a,b)=>{if(t>a&&t<b){const seq=['talkA','talkE','talkO','talkE','closed','talkA'],n=(t-a)*11,i=Math.floor(n);f.mouth=mix(MOUTHS[seq[i%6]],MOUTHS[seq[(i+1)%6]],clamp((n-i)*2-.5))}return f};
// body leads, head and hands follow a little later; breathing and blinking are automatic
function act(c,k,t,extra){const p={...kf(t,k)},h=kf(t-.05,k),a=kf(t-.07,k);p.head=[...h.head];p.hL=[...a.hL];p.hR=[...a.hR];
  p.face=blink({eyes:[...p.face.eyes],mouth:[...p.face.mouth],brow:[...p.face.brow],look:[...p.face.look]},t,.6);
  p.hip+=Math.sin(t*3.2)*.004;p.squash+=Math.sin(t*3.2+.5)*.006;if(extra)extra(p);
  const u=kf(t-.1,k),d=V((u.head[0]-p.head[0])*.08+(u.lean-p.lean)*.05,(u.hip-p.hip)*.5,(u.lean-p.lean)*.08);if(d.length()>.06)d.setLength(.06);p.sway3=d;c.set(p);return p}
// walk along a straight line with planted feet
function walk(x0,z0,x1,z1,t0,t1,t,o={}){const d=Math.hypot(x1-x0,z1-z0),yaw=Math.atan2(x1-x0,z1-z0),L=o.stride??.28,s=clamp((t-t0)/(t1-t0))*d,u=s/L;
  const at=q=>[x0+(x1-x0)*q/d,z0+(z1-z0)*q/d];
  const foot=j=>{const c=u/2+j*.5,n=Math.floor(c),k=c-n;let q=(2*n-j+1)*L,lift=0;if(k>.5){const r=(k-.5)*2;q+=2*L*EZ.io(r);lift=Math.sin(r*Math.PI)*.09}q=clamp(q,0,d);const[x,z]=at(q),side=(j?1:-1)*.1;return[x+Math.cos(yaw)*side,lift,z-Math.sin(yaw)*side,yaw]};
  const[x,z]=at(s),sw=Math.sin(u*Math.PI);
  return P({x,z,yaw,hip:.555-.02*Math.abs(Math.cos(u*Math.PI)),lean:.07,twist:sw*.1,wL:foot(0),wR:foot(1),hL:[-.25,-.37,sw*.17],hR:[.25,-.37,-sw*.17],...o.p})}
const stroller=(c,x0,z,x1,speed,t,o={})=>{const d=Math.abs(x1-x0),T0=o.t0??0,p=walk(x0,z,x1,z,T0,T0+d/speed,t,{stride:.3,p:{hip:.69,face:F('open','smile'),...o.p}});if(p.hip)p.hip+=.125;c.set(p)};

// ---------------------------------------------------------------- props that live in the scene
const front=new THREE.Group(),back=new THREE.Group();
const rbox=(w,h,d,c,o={})=>inked(new THREE.BoxGeometry(w,h,d,2,2,2),toonMat(c,o),.009);
const cyl=(a,b,h,c,o={})=>inked(new THREE.CylinderGeometry(a,b,h,28),toonMat(c,o),.008);
const add=(g,m,x=0,y=0,z=0)=>{m.position.set(x,y,z);g.add(m);return m};
const grp=(parent,...kids)=>{const g=new THREE.Group();kids.forEach(k=>g.add(k));parent.add(g);return g};
// bed (can buck)
const bed=grp(front);{add(bed,rbox(1.25,.16,1.05,'#7a4526'),0,.16,0);for(const x of[-.57,.57])for(const z of[-.46,.46])add(bed,cyl(.04,.05,.16,'#4a2a1a'),x,.06,z);
  add(bed,ball(1,toonMat('#eee8f6'),.6,.1,.5),0,.3,0);add(bed,ball(1,toonMat('#2f8f8a'),.44,.09,.52),.22,.35,.01);add(bed,ball(1,toonMat('#ffffff'),.17,.09,.3),-.46,.42,-.08);add(bed,rbox(.09,.75,1.08,'#8a5536'),-.67,.4,0)}
const coil=grp(front);for(let i=0;i<9;i++){const r=inked(new THREE.TorusGeometry(.17,.022,8,24),toonMat('#c8d0e0',{gloss:1}),.006);r.rotation.x=Math.PI/2+(i%2?.12:-.12);r.position.y=i/9;coil.add(r)}
// basin on a stand + drops
const basin=grp(front);{add(basin,cyl(.23,.15,.12,'#e8eef8',{gloss:1}),0,.66,0);add(basin,cyl(.2,.2,.01,'#5ab8ff',{gloss:1}),0,.725,0);add(basin,cyl(.025,.035,.6,'#8a5536'),0,.3,0);add(basin,cyl(.16,.18,.04,'#8a5536'),0,.02,0)}
const drops=[...Array(46)].map(()=>{const m=ball(.018,toonMat('#a8e0ff',{gloss:1}),1,1.5,1,.004,10);front.add(m);return m});
// wrist meter
const screen=document.createElement('canvas');screen.width=256;screen.height=160;const sg=screen.getContext('2d'),stex=new THREE.CanvasTexture(screen);
const meter=grp(front,inked(new THREE.BoxGeometry(.15,.11,.06),toonMat('#2b2f45',{gloss:1}),.007));{const s=new THREE.Mesh(new THREE.PlaneGeometry(.125,.085),new THREE.MeshBasicMaterial({map:stex}));s.position.z=.032;meter.add(s)}
const meterGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:W.T.glow,color:'#ff3050',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));meter.add(meterGlow);if(FLAT)meterGlow.material.visible=false;meterGlow.position.z=.05;
const setMeter=(txt,bg,on)=>{sg.fillStyle=bg;sg.fillRect(0,0,256,160);sg.fillStyle='#fff';sg.font='900 64px Alexandria';sg.textAlign='center';sg.textBaseline='middle';sg.direction='rtl';sg.fillText(txt,128,86);stex.needsUpdate=true;meterGlow.scale.setScalar(on?.45:.0001);meterGlow.material.color.set(bg)};
function wearMeter(c,s=1){const w=c.wrist[0],d=V(0,0,1).applyQuaternion(cam.quaternion);const e=c.f.chest;meter.position.copy(w).lerp(e,FLAT?.42:.28).addScaledVector(d,FLAT?.24:.13);meter.quaternion.copy(cam.quaternion);meter.scale.setScalar(s);meter.visible=true}
// chair, side table and tea
const chair=grp(front);{add(chair,rbox(.46,.06,.44,'#8a5536'),0,.4,0);for(const x of[-.19,.19])for(const z of[-.18,.18])add(chair,cyl(.025,.03,.4,'#5a3320'),x,.2,z);for(const x of[-.19,.19])add(chair,cyl(.025,.025,.6,'#5a3320'),x,.72,-.2);add(chair,rbox(.44,.16,.04,'#b03a58'),0,.9,-.2)}
const table=grp(front);{add(table,cyl(.24,.24,.04,'#a5643a'),0,.56,0);add(table,cyl(.03,.05,.54,'#5a3320'),0,.28,0);add(table,cyl(.15,.17,.03,'#5a3320'),0,.02,0)}
const cup=grp(front);{add(cup,cyl(.075,.055,.11,'#f2ead8',{gloss:1}),0,.055,0);add(cup,cyl(.066,.066,.005,'#8a3a1a'),0,.111,0);const h=inked(new THREE.TorusGeometry(.035,.01,8,16),toonMat('#f2ead8'),.005);add(cup,h,.09,.06,0);add(cup,cyl(.12,.12,.014,'#d9364c'),0,.005,0)}
const steam=[...Array(14)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:W.T.glow,color:'#dfe8ff',transparent:true,depthWrite:false}));front.add(s);return s});
// moth, dream thread, coin pouch, jar in hand
const moth=grp(front);const wings=[-1,1].map(s=>{const g=new THREE.Group(),w=ball(1,toonMat('#c9a8e8'),.07,.008,.05,.005,12);w.position.x=s*.07;g.add(w);moth.add(g);return g});add(moth,ball(1,toonMat('#5a4070'),.018,.018,.055,.004,10));
const threadMat=new THREE.MeshBasicMaterial({color:'#8ae8ff'}),thread=new THREE.Mesh(new THREE.BufferGeometry(),threadMat);front.add(thread);thread.frustumCulled=false;
const tGlow=[...Array(9)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:W.T.glow,color:'#6ad8ff',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));if(FLAT)s.material.visible=false;front.add(s);return s});
function setThread(a,b,k,t){thread.visible=k>0;tGlow.forEach(s=>s.visible=k>0);if(k<=0)return;const pts=[...Array(20)].map((_,i)=>{const u=i/19*k,p=a.clone().lerp(b,u);p.y+=Math.sin(u*Math.PI)*.22+Math.sin(u*17+t*9)*.035*Math.sin(u*Math.PI);p.x+=Math.cos(u*13+t*7)*.03*Math.sin(u*Math.PI);return p});
  thread.geometry.dispose();thread.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.012,7);tGlow.forEach((s,i)=>{s.position.copy(pts[Math.round(i/8*19)]);s.scale.setScalar(.14+.05*Math.sin(t*20+i))})}
const jarIn=new THREE.Group();front.add(jarIn);const fakeP={m:null,put:null};
const pouch=grp(front);{add(pouch,ball(1,toonMat('#a0552a'),.11,.09,.1),0,.08,0);add(pouch,cyl(.07,.035,.07,'#a0552a'),0,.18,0);add(pouch,cyl(.044,.044,.02,'#f0b430',{gloss:1}),0,.15,0)}
const coins=[0,1,2,3].map(i=>{const c=cyl(.04,.04,.012,'#ffd23f',{gloss:1});front.add(c);return c});

// ---------------------------------------------------------------- places
const PL={bed:W.bedroom(),street:W.street(),dream:W.dream(),market:W.market(),sewing:W.sewing(),city:W.city(),hotel:W.hotel(),hall:W.hall()};
// a jar made with the sewing room's materials, carried by hand
{const j=W.jar(PL.market,[0,-.1,0],'#6ad8ff',jarIn,1.15)}
const LOOK={bed:{dir:[.75,.45,.5],rim:'#ffc080',tint:'#8a80d8',key:'#fff0e8',sh:'#140c30'},street:{dir:[-.6,.65,.45],rim:'#ffd890',tint:'#6a80d0',key:'#e6e8ff',sh:'#060820'},dream:{dir:[-.4,.75,.55],rim:'#ffe0a0',tint:'#d090d8',key:'#fff2f8',sh:'#401850'},
  market:{dir:[-.65,.55,.5],rim:'#ffb860',tint:'#8a6ad0',key:'#f6e8ff',sh:'#100424'},sewing:{dir:[.7,.55,.45],rim:'#ffd070',tint:'#c89080',key:'#fff0d8',sh:'#2a1004'},city:{dir:[-.5,.6,.6],rim:'#c0d0ff',tint:'#6a70c8',key:'#dce0ff',sh:'#04061c'},
  hotel:{dir:[.7,.5,.5],rim:'#ffd0a0',tint:'#d890b0',key:'#fff0ea',sh:'#501030'},hall:{dir:[-.4,.85,.4],rim:'#fff4d0',tint:'#a8b0d8',key:'#ffffff',sh:'#304060'}};
const shadowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:true,depthFunc:THREE.LessDepth,uniforms:{ld:{value:V(0,1,0)},c:{value:col('#000000')},h:{value:0}},
  vertexShader:`uniform vec3 ld;uniform float h;void main(){vec4 w=modelMatrix*vec4(position,1.);float k=max(0.,w.y-h)/ld.y;w.xz-=ld.xz*k;w.y=h+.012;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,.4);}`});
const sceneB=new THREE.Scene(),sceneF=new THREE.Scene();sceneB.add(back);sceneF.add(front);

// ---------------------------------------------------------------- words on screen, each by its meaning
const slam=(t,x,y,s,size=190,f='#ff3b4e')=>{if(t<0)return'';const k=EZ.in(clamp(t/.14)),q=kick(t,.14,.22,4,9),sc=t<.14?2.2-1.2*k:1;return G(x,y-(1-k)*260,[sc*(1+q),sc*(1-q)],[14,9,4].map(d=>X(d,d,s,size,'#3a0612',{st:20,sc:'#3a0612'})).join('')+X(0,0,s,size,f,{st:18,sc:'#fff'})+X(0,0,s,size,f),-6)};
const counter=(t,x,y,label,val,c='#ffd23f')=>{if(t<0)return'';const k=EZ.back(clamp(t/.25)),fl=clamp((t-.18)/.16);return G(x,y,k,R(-170,-150,340,250,'#1c1436',34,8)+R(-170,-150,340,84,'#d9364c',34,0)+R(-170,-100,340,34,'#d9364c',0,0)+X(0,-88,label,50,'#fff')+G(0,8,[1,Math.max(.05,fl)],X(0,45,val,130,c)),-4+kick(t,.2,6,2,3))};
const neon=(t,x,y,s,size=110,c='#3affe0')=>{if(t<0)return'';const on=t<.3?(Math.sin(t*90)>0?1:.25):1;if(FLAT)return G(x,y,1,X(0,0,s,size,c,{st:22,sc:'#130f26'}),0,on);return G(x,y,1,X(0,0,s,size,'none',{st:34,sc:c,x:'opacity=".18"'})+X(0,0,s,size,'none',{st:18,sc:c,x:'opacity=".45"'})+X(0,0,s,size,'#fff',{st:8,sc:c}),0,on)};
const whisper=(t,x,y,s,size=96,c='#dff4ff')=>{if(t<0)return'';const k=clamp(t/.3);return G(x+Math.sin(t*2.1)*10,y-t*26,1+t*.05,X(0,0,s,size,'none',{st:34,sc:'#0a1030',x:'opacity=".55"'})+X(0,0,s,size,c,{w:900,st:14,sc:'#0a1030'}),0,k*(.9+.1*Math.sin(t*9)))};
const glitch=(t,x,y,s,size=150)=>{if(t<0)return'';const j=i=>(rnd(Math.floor(t*18)+i)-.5)*(t<.35?46:14);return G(x,y,EZ.back(clamp(t/.18)),X(j(1),0,s,size,'#ff2a6a',{x:'opacity=".8"'})+X(j(2),j(5)*.3,s,size,'#2ae8ff',{x:'opacity=".8"'})+X(0,0,s,size,'#fff')+R(-260,-size*.4+j(7),520,9,'#fff',0,0,'opacity=".5"'))};
const pen=(t,x,y,s,size=104)=>{if(t<0)return'';const k=span(t,0,.75,'lin'),w=size*s.length*.62;return`<clipPath id="pen"><rect x="${x+w/2-w*k}" y="${y-size*1.2}" width="${w*k+30}" height="${size*1.9}"/></clipPath>`+R(x-w/2-40,y-size,w+80,size*1.5,'#fff6dc',18,7,'opacity=".96"')+`<g clip-path="url(#pen)">${X(x,y+8,s,size,'#2a1a5a')}</g>`+(k<1?G(x+w/2-w*k,y+10,1,P2('M0 0 l14 -18 40 -74 22 12 -40 74z','#ffb02a'),0):'')};
const P2=(d,f)=>`<path d="${d}" fill="${f}" stroke="#17131c" stroke-width="6" stroke-linejoin="round"/>`;
const ruler=document.createElement('canvas').getContext('2d');
const stamp=(t,x,y,s,c='#ffd23f',r=-8)=>{if(t<0)return'';const k=clamp(t/.12);ruler.font='900 84px Alexandria';const w=Math.max(240,ruler.measureText(s).width+110);return G(x,y,lerp(1.9,1,EZ.out(k)),R(-w/2,-82,w,132,'rgba(20,10,40,.72)',66,9).replace(/#17131c/,c)+X(0,18,s,84,c),r,k)};
const bubble=(t,x,y,s,tailX,tailY)=>{if(t<0)return'';const k=EZ.back(clamp(t/.2));return G(x,y,k,P2(`M${tailX-x} ${tailY-y} L-40 60 L40 62 Z`,'#fff')+E(0,0,270,92,'#fff',7)+X(0,24,s,66,'#241440'))};
const flash=(t,at,c,d=.16,op=.8)=>t>=at&&t<at+d?R(0,0,1920,1080,c,0,0,`opacity="${(1-(t-at)/d)*op}"`):'';
const zzz=(t,x,y)=>[0,1,2].map(i=>{const k=(t*.8+i*.33)%1;return G(x+k*90+i*8,y-k*170,.5+k*.7,X(0,0,'z',96,'#fff',{ltr:1,st:9,sc:'#6a3aa0'}),Math.sin(k*7)*14,Math.sin(k*Math.PI))}).join('');
const lines=(t,n=30,op=.7)=>{let s='';for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i+Math.floor(t*30)),r=620+rnd(i*3+Math.floor(t*30))*260;s+=L(`M${960+Math.cos(a)*r} ${540+Math.sin(a)*r*.7} L${960+Math.cos(a)*1400} ${540+Math.sin(a)*1000}`,'#fff',5+rnd(i)*9,`opacity="${op}"`)}return s};
const motes=(t,c='#ffe6a8',n=26)=>{let s='';if(FLAT)return s;for(let i=0;i<n;i++){const x=(rnd(i)*2000+t*(14+rnd(i+1)*30))%2000-40,y=(rnd(i+2)*1100-t*(10+rnd(i+4)*26)+2200)%1100;s+=`<circle cx="${x}" cy="${y+Math.sin(t*2+i)*8}" r="${2+rnd(i+5)*4}" fill="${c}" opacity="${.2+.3*rnd(i+7)}"/>`}return s};

// ---------------------------------------------------------------- the shots. cam key: [t, [px,py,pz, tx,ty,tz, fov]]
const SHOTS=[];const shot=(t0,place,cast,o)=>SHOTS.push({t0,place,cast,...o});
const C=(px,py,pz,tx,ty,tz,fov=30)=>[px,py,pz,tx,ty,tz,fov];
const tilt=(c,rx,rz,y,dy=0,dx=0)=>{const g=c.group,pv=V(0,y,0);g.rotation.set(rx,0,rz);g.position.copy(pv).sub(pv.clone().applyEuler(g.rotation));g.position.y+=dy;g.position.x+=dx};
const sitBed={hip:.5,y:0,fL:[-.13,.34,.42,-.2],fR:[.13,.34,.42,.2],knees:.1};

// 1 asleep on a cloud
{const k=keys({x:0,hip:.52,fL:[-.13,.08,.3,-.3],fR:[.13,.2,.22,.3],hL:[-.34,.22,-.06],hR:[.34,.22,-.06],head:[.1,-.05,.16],curl:[.2,.2],face:F('happy','smile',[.3,0,.3,0])},[[0,{}],[1.15,{head:[-.14,-.12,-.12],fR:[.13,.26,.28,.3],face:F('happy','grin',[.6,0,.6,0])}]]);
shot(0,'dream',[K],{cam:[[0,C(.5,1.25,5.0,0,1.0,0)],[1.2,C(-.25,1.15,3.7,0,.98,0),'out']],run(t){act(K,k,t);tilt(K,-.42,.14+Math.sin(t*2.6)*.04,.52,.16+Math.sin(t*2.2)*.05)},over:t=>zzz(t,1200,360)+motes(t,'#fff6d0',40)})}
// 2 the meter: time is up
{const k=keys({...sitBed,yaw:.1,x:.05,hL:[-.22,-.3,.2],face:F('shut','smile',[.2,0,.2,0]),head:[0,.1,.18]},[[1.2,{}],[1.36,{lean:-.14,head:[-.2,-.1,-.05],hL:[-.31,.04,.34],curl:[.1,.5],face:F('wide','o',[1,.6,1,.6],[-.7,0])},'back'],[1.75,{head:[-.46,.06,.08],face:F('wide','shout',[1.2,.7,1.2,.7],[-1,0]),squash:.05},'back'],[2.25,{head:[-.2,0,0],lean:.05,face:F('wide','grit',[.9,.9,.9,.9]),hL:[-.3,.02,.36]}]]);
shot(1.2,'bed',[K],{cam:[[1.2,C(.5,1.15,2.5,-.18,1.08,0)],[1.34,C(.3,1.14,2.25,-.16,1.09,0),'out'],[2.25,C(.16,1.12,2.15,-.14,1.1,0),'lin']],blur:5,run(t){bed.visible=true;bed.position.set(.05,0,-.12);act(K,k,t);setMeter('انتهى!',(Math.sin(t*28)>0?'#ff2a44':'#8a0a1e'),true);wearMeter(K,1.15)},
  over:t=>slam(t-1.42,470,330,'انتهى!')+(FLAT?(t<1.42?R(12,12,1896,1056,'none',0,0,`style="stroke:#ff3050;stroke-width:${40*(1-(t-1.2)/.22)}"`):''):flash(t,1.2,'#ff3050',.22,.75)),shake:[[1.24,.05],[1.56,.03]]})}
// 3 the bed throws him out
{const k=keys({...sitBed,yaw:.15,face:F('wide','shout',[1,.7,1,.7]),hL:[-.3,.02,.3],hR:[.3,-.3,.15]},[[2.25,{}],[2.4,{hip:.4,lean:.35,head:[0,.25,0],hL:[-.3,-.2,.25],hR:[.3,-.2,.25],squash:-.1}],[2.55,{hip:.62,lean:-.3,head:[-.3,-.3,.1],hL:[-.42,.3,.1],hR:[.42,.28,.1],curl:[0,0],spread:1,fL:[-.2,.1,.35,-.3],fR:[.22,.3,.1,.4],squash:.14},'out'],[2.95,{hip:.56,lean:.2,head:[.4,.2,-.2],hL:[-.38,.1,.3],hR:[.4,.3,-.1],fL:[-.18,.3,.05,-.3],fR:[.2,.05,.4,.3],squash:0}],[3.3,{lean:-.2,head:[-.2,-.1,.15],hL:[-.46,.2,0],hR:[.46,.1,0],fL:[-.15,.05,.2,-.2],fR:[.15,.05,.2,.2]}],[3.42,{hip:.38,lean:.4,head:[0,.3,0],hL:[-.4,-.25,.2],hR:[.4,-.25,.2],squash:-.16,face:F('shut','grit',[-.4,.5,-.4,.5])},'in'],[3.62,{hip:.5,lean:.1,head:[.15,.05,.22],squash:0,face:F('half','frown',[.2,.6,.9,0])},'back']]);
shot(2.25,'bed',[K],{cam:[[2.25,C(1.3,.55,4.9,0,1.0,0,34)],[2.62,C(1.15,.45,4.7,0,1.35,0,36),'out'],[3.62,C(.7,.75,4.3,0,.9,0,33)]],run(t){bed.visible=true;bed.position.set(.05,0,-.12);bed.rotation.z=kick(t,2.45,.22,3,4);bed.position.y=Math.max(0,kick(t,2.45,.16,2,3));
    const u=clamp((t-2.47)/.93),air=Math.sin(u*Math.PI)*.95;act(K,k,t);tilt(K,0,Math.sin(u*6.283)*.35*Math.sin(u*Math.PI),.8,air);
    coil.visible=t>2.45&&t<3.3;coil.position.set(.05,.32,-.1);coil.scale.set(1,Math.max(.05,air*.9+.05+kick(t,2.5,.2,6,5)),1);setMeter('ادفع','#ff2a44',true);wearMeter(K,1)},
  over:t=>(t>2.48&&t<3.0?lines(t,34,.55):'')+neon(t-2.75,1500,300,'ادفع!',150,'#ff3a6a'),shake:[[2.45,.09],[3.4,.08]]})}
// 4 night one: the giant yawn
{const k=keys({x:.12,yaw:-.3,face:F('half','closed',[-.3,0,-.3,0]),head:[0,.1,0]},[[3.62,{}],[3.9,{hip:.53,lean:.08,head:[0,.15,.1]}],[4.35,{hip:.57,lean:-.22,head:[.05,-.38,-.14],hL:[-.46,.34,.02],hR:[.4,.4,.06],curl:[.9,.9],face:F('shut','shout',[.4,.5,.4,.5]),squash:.07},'back'],[4.62,{lean:-.24,head:[-.05,-.4,-.2],hL:[-.5,.28,0]}],[4.85,{hip:.54,lean:.16,head:[.12,.2,.14],hL:[-.28,-.38,.05],hR:[.28,-.38,.05],face:F('half','frown',[-.2,.3,-.2,.3]),squash:-.04}]]);
shot(3.62,'bed',[K],{cam:[[3.62,C(-2.1,1.25,3.5,.15,1.03,0)],[4.85,C(-1.5,1.2,3.1,.2,1.08,0),'lin']],run(t){act(K,k,t);setMeter('صاحي','#e07a10',false);wearMeter(K,.9)},over:t=>counter(t-3.85,1500,380,'السهر',"1")+motes(t)})}
// 5 splashes his face
{const k=keys({x:0,yaw:.05,hip:.5,lean:.5,head:[0,.2,0],hL:[-.16,-.22,.42],hR:[.16,-.22,.42],curl:[.15,.15],face:F('shut','grit',[-.3,.2,-.3,.2])},[[4.85,{}],[5.05,{hip:.54,lean:.24,hL:[-.17,.12,.34],hR:[.17,.14,.34],head:[0,.1,0]},'back'],[5.22,{hip:.48,lean:.52,hL:[-.16,-.24,.42],hR:[.16,-.24,.42],head:[0,.25,0]},'in'],[5.4,{hip:.55,lean:.15,hL:[-.17,.14,.34],hR:[.17,.14,.34],head:[0,-.05,0],face:F('shut','open',[.5,.3,.5,.3])},'back'],[5.62,{hip:.565,lean:-.08,hL:[-.34,-.18,.25],hR:[.34,-.18,.25],head:[0,-.15,0],face:F('wide','o',[1.1,.3,1.1,.3]),squash:.08},'snap'],[5.95,{head:[0,0,.12],face:F('half','frown',[-.2,.7,.5,0]),squash:0}]]);
shot(4.85,'bed',[K],{nosign:1,cam:[[4.85,C(1.0,1.5,2.9,0,1.03,.2)],[5.6,C(.75,1.4,2.75,0,1.06,.2),'lin'],[5.95,C(.5,1.3,2.5,0,1.16,.15),'out']],blur:4,run(t){basin.visible=true;basin.position.set(0,0,.52);act(K,k,t,p=>{const s=span(t,5.55,5.62)*(1-span(t,5.8,5.92));p.head=[p.head[0]+Math.sin(t*46)*.55*s,p.head[1],p.head[2]]});
    drops.forEach((d,i)=>{const t0=[5.03,5.38,5.62][i%3],u=t-t0-rnd(i)*.08;d.visible=u>0&&u<.5;const a=rnd(i+1)*6.283,v=.4+rnd(i+2)*.9,from=i%3==2?K.headPos:V(0,.76,.52);d.position.set(from.x+Math.cos(a)*v*u,from.y+(1.2+rnd(i+3))*u-4.2*u*u,from.z+Math.sin(a)*v*u*.6+.12)})},over:t=>flash(t,5.6,'#bfe8ff',.18,.35)})}
// 6 third night: walking wobbly to the lamp post
{shot(5.95,'street',[K,EX[0],EX[1],EX[2]],{cam:[[5.95,C(-.1,1.35,6.4,-.2,1.0,0)],[7.2,C(-.9,1.25,5.6,-.55,1.0,0),'lin']],run(t){const p=walk(1.3,.25,-.75,0,5.9,7.2,t,{stride:.24});const s=Math.sin((t-5.95)*5.5);p.side=s*.22;p.head=[s*.3+.35,.1,s*.25];p.hL=[-.36,-.28,p.hL[2]];p.hR=[.36,-.28,p.hR[2]];p.face=F('half','open',[.1,.5,-.4,0]);p.face.mouth=[.1,.05,0,0,1,0];p.sway3=V(s*.04,0,0);K.set(p);setMeter('3','#e07a10',false);wearMeter(K,.9);
    stroller(EX[0],-3.6,-1.05,2,.75,t,{t0:5.0});stroller(EX[1],2.6,-.85,-3,.6,t,{t0:5.4});stroller(EX[2],-.4,2.0-3.1,3,.55,t,{t0:5.6})},over:t=>neon(t-6.0,930,180,'ليلة 3',130)+motes(t,'#cfe0ff',18),whip:1})}
// 7 greets the post like an uncle
{const k=keys({x:-.98,z:-.12,yaw:-1.22,head:[.25,0,0],face:F('happy','grin',[.6,0,.6,0])},[[7.2,{hL:[-.1,-.2,.4],hR:[.06,-.08,.45],curl:[.5,.5]}],[7.45,{hip:.52,lean:.34,head:[.2,.1,.1],hL:[-.08,-.16,.48],hR:[.02,-.12,.5],curl:[.85,.85]},'back'],[7.72,{lean:.18,head:[.45,-.1,-.16]}],[7.95,{lean:.34,head:[.2,.12,.14]},'back'],[8.4,{lean:.2,head:[.55,-.05,-.1]}]]);
shot(7.2,'street',[K,EX[0],EX[1]],{nosign:1,cam:[[7.2,C(.9,1.15,3.7,-1.2,1.05,-.15,32)],[8.4,C(.35,1.2,3.4,-1.2,1.08,-.15,32),'lin']],run(t){act(K,k,t,p=>{const s=Math.sin(t*19)*.055*span(t,7.45,7.55)*(1-span(t,8.2,8.35));p.hL=[p.hL[0],p.hL[1]+s,p.hL[2]];p.hR=[p.hR[0],p.hR[1]+s,p.hR[2]]});setMeter('3','#e07a10',false);wearMeter(K,.9);
    stroller(EX[0],-2.9,-1.05,-1.75,.7,t,{t0:6.6});if(t>8.24){EX[0].set(P({x:-1.75,z:-1.05,yaw:.6,hip:.69,head:[-.3,0,.18],hL:[-.28,-.4,.05],face:F('wide','o',[1,.4,1,.4])}))}stroller(EX[1],1.9,-1.25,-2,.5,t,{t0:7.0})},over:t=>motes(t,'#cfe0ff',18)})}
// 8 asks about the kids
{const k=keys({x:-1.0,z:-.12,yaw:-.62,lean:.12,head:[-.2,0,.12],hL:[-.12,-.2,.4],hR:[.3,-.3,.12],curl:[.2,.4],face:F('happy','smile',[.5,0,.5,0])},[[8.4,{}],[8.6,{lean:.18,head:[-.35,.05,.18],hL:[-.22,-.04,.42]},'back'],[8.9,{head:[.1,-.05,-.08],hL:[-.16,-.16,.42]}],[9.22,{head:[.25,0,-.14]}]]);
shot(8.4,'street',[K],{nosign:1,cam:[[8.4,C(-.35,1.3,2.9,-1.22,1.14,-.15)],[9.22,C(-.55,1.3,2.65,-1.24,1.16,-.15),'lin']],blur:5,run(t){act(K,k,t,p=>{p.face=talk(p.face,t,8.45,9.15);const s=Math.max(0,Math.sin(t*15))*.07;p.hL=[p.hL[0],p.hL[1]+s,p.hL[2]]})},over:t=>bubble(t-8.48,1420,300,'كيف العيال؟',1170,470)+motes(t,'#cfe0ff',14)})}
// 9 tenth night: looks at his hand
{const k=keys({x:.75,z:.1,yaw:.45,face:F('half','frown',[-.2,.5,-.2,.5]),head:[0,.05,0]},[[9.22,{}],[9.7,{hip:.54,lean:.1,head:[0,.16,.1]}],[10.1,{lean:-.02,hip:.565,head:[.32,.06,-.05],hR:[.23,.06,.43],curl:[.35,0],spread:1,face:F('open','o',[.3,.5,.3,.5],[.8,-.3])},'back'],[10.55,{head:[.4,.08,-.08]}]]);
shot(9.22,'street',[K,EX[2],EX[3]],{nosign:1,cam:[[9.22,C(2.9,.7,3.3,.55,1.05,0,34)],[10.55,C(2.1,.75,3.0,.7,1.12,0,32),'lin']],run(t){act(K,k,t);setMeter('10','#c81e3a',true);wearMeter(K,.9);stroller(EX[2],-2.5,-1.0,2,.55,t,{t0:8.6});stroller(EX[3],3.5,-1.2,-1,.5,t,{t0:8.8})},over:t=>counter(t-9.3,380,400,'ليلة',"10",'#ff6a7a')+motes(t,'#cfe0ff',18)})}
// 10 the hand turns see-through
{const k=keys({x:.4,z:.1,yaw:.12,head:[.3,.06,-.05],hR:[.36,-.02,.42],curl:[.15,0],spread:1,face:F('open','closed',[.2,.4,.2,.4],[.9,-.3])},[[10.55,{}],[10.95,{hR:[.34,.02,.46],head:[.5,.1,-.08]}],[11.45,{face:F('wide','o',[1,.8,1,.8],[.9,-.3]),head:[.26,.02,-.04],lean:-.08},'back'],[11.75,{face:F('wide','grit',[1.2,1,1.2,1],[.9,-.2]),hR:[.4,0,.48],lean:-.14,head:[.1,-.05,0]},'back'],[12.05,{head:[-.1,0,.06],face:F('wide','open',[1.2,1,1.2,1])}]]);
shot(10.55,'street',[K],{nosign:1,cam:[[10.55,C(1.0,1.18,2.55,.52,1.12,.15)],[11.5,C(.82,1.17,2.3,.52,1.13,.18),'lin'],[12.05,C(.55,1.2,2.05,.45,1.18,.1),'out']],blur:7,run(t){ghost(K.hand[1].g,t>10.85);ghost(K.cuff[1].mesh,t>11.05);ghost(K.arm[1].mesh,t>11.25);ghostU.op.value=t<11.2?.9-.25*span(t,10.85,11.2):.65;
    act(K,k,t,p=>{p.hR=[p.hR[0]+Math.sin(t*7)*.02,p.hR[1],p.hR[2]]})},over:t=>whisper(t-11.15,1450,330,'شفافة...',130)+motes(t,'#cfe0ff',14)+flash(t,10.85,'#cfe8ff',.2,.5)})}
// 11 forgets his name
{const k=keys({x:.1,z:.15,yaw:0,face:F('half','frown',[.3,.8,.8,0],[0,.6]),head:[0,0,.1]},[[12.05,{}],[12.3,{head:[.15,-.2,.24],hR:[.38,.24,.12],curl:[.35,.7],lean:-.04},'back'],[12.75,{head:[-.4,-.15,.1],face:F('half','o',[.9,0,.2,.6],[-.8,.6])}],[13.1,{head:[.35,-.12,.28],face:F('open','closed',[1,0,.2,.6],[.7,.6])},'back'],[13.45,{hR:[.34,.2,.14],hL:[-.34,-.2,.22],face:F('wide','o',[.7,.7,.7,.7]),head:[0,0,.05]}]]);
shot(12.05,'street',[K,EX[4]],{nosign:1,cam:[[12.05,C(-1.25,1.25,3.3,.12,1.12,0)],[13.45,C(-.75,1.22,3.0,.12,1.14,0),'lin']],blur:3,run(t){act(K,k,t,p=>{const s=Math.sin(t*26)*.035*span(t,12.3,12.4)*(1-span(t,13,13.1));p.hR=[p.hR[0]+s,p.hR[1],p.hR[2]]});stroller(EX[4],-2.2,-1.1,2.2,.6,t,{t0:11.2})},
  over:t=>{const u=t-12.25;if(u<0)return'';const fall=EZ.in(clamp((t-12.95)/.5)),dis=clamp((t-12.75)/.6);return G(1440,300+fall*520,EZ.back(clamp(u/.22)),R(-230,-120,460,230,'#ffffff',30,8)+R(-230,-120,460,74,'#2463e6',30,0)+X(0,-66,'الاسم',50,'#fff')+G(0,0,1,X(0,70,'خطّاف',104,'#241440'),0,1-dis)+G(0,0,1,X(0,70,'؟؟؟',104,'#d9364c'),0,dis),-5+fall*38)+whisper(t-12.5,480,340,'وتنسى اسمك',80)}})}
// 12 thirty nights: fading on the chair
{const k=keys({x:0,z:.05,yaw:.35,hip:.46,fL:[-.13,0,.3,-.15],fR:[.13,0,.3,.15],hL:[-.16,-.3,.28],hR:[.16,-.3,.28],head:[-.1,.28,.1],face:F('half','closed',[0,.8,0,.8])},[[13.45,{}],[14.4,{lean:.14,head:[0,.36,.14]}],[14.9,{head:[-.4,.1,0],face:F('open','o',[.4,1,.4,1])}],[15.6,{head:[-.3,.25,0]}]]);
shot(13.45,'bed',[K],{cam:[[13.45,C(-1.6,1.25,3.6,.22,.82,0)],[15.6,C(-1.0,1.2,3.1,.25,.86,0),'lin']],dim:.5,blur:3,key:'#8a9ae0',run(t){chair.visible=table.visible=cup.visible=true;chair.position.set(0,0,0);chair.rotation.y=.35;table.position.set(.62,0,.18);cup.position.set(.62,.58,.18);act(K,k,t);
    ghost(K.group,t>13.95);ghostU.op.value=.85*(1-span(t,14.6,15.5,'in'));K.group.visible=t<15.5},over:t=>glitch(t-13.5,480,330,'30 ليلة')+motes(t,'#9fd8ff',34)})}
// 13 only the tea is left
{shot(15.6,'bed',[],{cam:[[15.6,C(.9,1.05,1.75,.5,.68,.12)],[17.55,C(-.2,1.5,3.9,.25,.72,0),'io']],dim:.5,blur:6,key:'#8a9ae0',run(t){chair.visible=table.visible=cup.visible=true;chair.position.set(0,0,0);chair.rotation.y=.35+kick(t,15.9,.05,1,2);table.position.set(.62,0,.18);cup.position.set(.62,.58,.18)},over:t=>whisper(t-16.05,1380,300,'ما أحد يقدر يرجعك',88)+motes(t,'#9fd8ff',30)})}
// 14 not a single coin
const vendors=t=>{EX[0].set(P({x:-1.75,z:-1.75,yaw:.55,hip:.69,lean:.1+Math.sin(t*2)*.04,head:[Math.sin(t*1.3)*.3,0,0],hL:[-.2,-.2,.3],hR:[.3,-.15+Math.sin(t*5)*.05,.3],face:F('half','open',[0,.4,0,.4])}));EX[1].set(P({x:1.8,z:-1.85,yaw:-.6,hip:.66,head:[Math.sin(t*1.7+2)*.35,.05,0],hL:[-.3,.05+Math.sin(t*6)*.06,.3],face:F('half','smile')}));stroller(EX[4],-4,-.75,4,.55,t,{t0:14.5})};
{const k=keys({x:.1,z:.1,yaw:-.25,face:F('half','frown',[.1,.9,.1,.9]),head:[-.15,.2,0],hL:[-.22,-.36,.14],hR:[.22,-.36,.14],curl:[.8,.8]},[[17.55,{}],[17.95,{hip:.53,lean:.1,head:[.2,.25,.1]}],[18.35,{hip:.565,lean:-.06,hL:[-.46,-.2,.16],hR:[.46,-.2,.16],head:[-.25,.2,-.1],curl:[.4,.4],face:F('open','o',[.3,1,.3,1],[-.6,-.6])},'back'],[18.9,{head:[.35,-.15,.12],face:F('open','closed',[.4,1,.4,1],[.6,.8])}],[19.4,{head:[-.05,.1,0],hL:[-.34,-.24,.28],hR:[.34,-.24,.28],curl:[0,0],lean:.1,face:F('sad','frown',[.2,1,.2,1])},'back'],[19.85,{}]]);
shot(17.55,'market',[K,EX[0],EX[1],EX[4]],{cam:[[17.55,C(-1.2,1.05,4.6,0,1.12,-.3,33)],[19.85,C(.5,1.15,3.9,.05,1.08,0,32)]],whip:-1,run(t){act(K,k,t);vendors(t);moth.visible=t>18.4;const u=t-18.4;moth.position.set(.45+u*.5+Math.sin(u*9)*.12,.72+u*.75+Math.sin(u*14)*.06,.35);moth.rotation.set(.9,Math.sin(u*5)*.5,0);wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(t*50)*.9)},over:t=>pen(t-18.75,1440,290,'ولا ريال')+motes(t,'#ffd890',24)})}
// 15 the only thing he has
{const k=keys({x:.1,z:.15,yaw:.1,head:[0,.2,0],face:F('sad','frown',[.2,1,.2,1]),hL:[-.27,-.37,.05],hR:[.27,-.37,.05]},[[19.85,{}],[20.35,{head:[-.25,-.1,-.15],face:F('open','closed',[.7,.3,.7,.3],[-.5,1])},'back'],[20.65,{hR:[.4,.27,.14],point:[0,1],curl:[.35,.9],head:[.1,0,.14],face:F('half','frown',[-.3,.4,-.3,.4],[.8,.5])},'back'],[21.1,{hR:[.46,.3,.2],face:F('shut','grit',[-.5,.5,-.5,.5])}],[21.5,{hR:[.52,.2,.34],head:[.22,.05,.1],face:F('open','o',[.4,.5,.4,.5],[.9,.2])},'back']]);
shot(19.85,'market',[K,EX[1]],{cam:[[19.85,C(-.15,1.25,2.9,.08,1.15,0)],[21.5,C(.6,1.3,2.35,.16,1.22,0),'io']],blur:7,nosign:1,run(t){act(K,k,t);vendors(t);const h=K.headPos.clone().add(V(.26,.06,.14)),w=K.wrist[1].clone().add(V(.06,.07,.05));setThread(h,w,span(t,20.85,21.35),t)},over:t=>motes(t,'#8ae8ff',30)+flash(t,20.9,'#8ae8ff',.2,FLAT?.18:.35)})}
// 16 the jars fill up one after another
{const k=keys({x:-.5,z:-.65,yaw:-2.3,head:[-.15,-.1,.05],hR:[.44,.24,.12],curl:[.3,.8],face:F('half','closed',[.1,.4,.1,.4])},[[21.5,{}],[22.2,{head:[.5,-.05,.1],hR:[.34,.05,.4],curl:[0,0]}],[22.9,{head:[-.3,-.15,-.05],hR:[.5,.3,.1],lean:.08}],[23.65,{head:[.75,0,.12],hR:[.32,-.2,.2],lean:-.04}]]);
shot(21.5,'sewing',[K],{cam:[[21.5,C(-1.2,.75,1.25,-1.55,.72,-1.35,32)],[22.7,C(-.75,1.25,1.5,-1.0,1.12,-1.35,32),'io'],[23.65,C(-.55,1.35,3.3,-.85,1.15,-1.2,32),'io']],run(t){act(K,k,t);const a=K.headPos.clone().add(V(-.2,.16,0)),b=V(-1.05+Math.floor((t-21.5)*3)%3*.25,1.25,-1.25);setThread(a,b,clamp(((t-21.5)*3)%1*1.6),t);PL.sewing.jars.forEach((j,i)=>{const at=21.4+i*.068,k=clamp((t-at)/.2),p=EZ.back(k);j.userData.core.scale.setScalar(Math.max(.001,p));j.userData.h.material.opacity=.75*k+ (t>at?kick(t,at,.5,3,6):0);j.scale.setScalar(.95*(1+kick(t,at,.16,4,8)))})},
  over:t=>stamp(t-22.84,1560,300,'حلم','#ffd23f',-9)+motes(t,'#ffe8a0',34)+flash(t,21.5,'#fff0c0',.2,.6)})}
// 17 dream after dream, and the face goes flat
{const k=keys({x:0,z:.2,yaw:-.08,hL:[-.17,-.18,.34],hR:[.4,.26,.16],curl:[.7,.8],head:[.1,.04,.1],face:F('open','closed',[.3,.4,.3,.4])},[[23.65,{}],[24.15,{hR:[.48,.1,.38],head:[.25,0,.15],face:F('half','frown',[0,.3,0,.3])},'back'],[24.4,{hR:[.4,.27,.16],head:[0,.05,0]}],[24.9,{hR:[.48,.1,.38],head:[.15,.1,.05],face:F('half','closed',[-.2,0,-.2,0])},'back'],[25.15,{hR:[.4,.27,.16],head:[0,.1,0]}],[25.65,{hR:[.3,-.3,.1],head:[0,.14,0],hip:.545,face:F('half','closed',[-.3,0,-.3,0],[0,-.5])}]]);
shot(23.65,'market',[K,EX[0],EX[1]],{cam:[[23.65,C(.9,1.25,3.2,0,1.08,0)],[25.65,C(-.6,1.2,2.8,0,1.1,0),'lin']],blur:5,nosign:1,run(t){act(K,k,t);vendors(t);jarIn.visible=true;jarIn.position.copy(K.wrist[0]).add(V(.05,.06,.12));jarIn.scale.setScalar(1+kick(t,24.3,.2,4,7)+kick(t,25.05,.2,4,7));
    const h=K.headPos.clone().add(V(.24,.08,.16)),e=jarIn.position.clone().add(V(0,.17,0));const a=t<24.5?span(t,23.75,24.15):span(t,24.5,24.9);setThread(h,e,a*(1-(t<24.5?span(t,24.35,24.45):span(t,25.4,25.55))),t)},over:t=>stamp(t-23.75,1580,210,'حلم','#8ae8ff',8)+stamp(t-24.34,1500,400,'ورا حلم','#ffd23f',-6)+stamp(t-25.3,1600,590,'ورا حلم','#ff9ac8',7)+motes(t,'#8ae8ff',24)})}
// 18 an unknown gloved hand pays
{shot(25.65,'market',[hood],{cam:[[25.65,C(.55,1.22,-.85,-.05,.86,-2.3,30)],[26.5,C(.3,1.14,-.9,-.06,.82,-2.25,30),'lin'],[27.45,C(-.1,1.3,-.7,0,.96,-2.4,30),'io']],blur:0,run(t){const reach=kf(t,[[25.65,0],[26.05,1,'back'],[26.4,.25],[26.85,1,'back'],[27.45,.1]]),take=span(t,26.9,27.35);
    const p=P({x:0,z:-2.93,yaw:0,y:.06,hip:.69,lean:.22+reach*.12,head:[0,.22,0],hL:[lerp(-.1,-.3,reach),lerp(-.35,-.24,reach),lerp(.15,.6,reach)],hR:[.16,-.34,.2],curl:[take,.4],face:F('half','closed',[-.3,-.6,-.3,-.6])});if(t>26.4)p.hL=[-.3+take*.55,-.24+take*.04,lerp(.18,.6,reach)];hood.set(p);hood.hand.forEach(q=>{q.g.scale.set(q.g.scale.x*1.5,1.5,1.5)});
    hood.cloak.position.set(0,.5,-2.95);hood.head.group.children[0].visible=false;
    pouch.visible=t>26.0;const land=clamp((t-25.95)/.2);pouch.position.set(-.27,.685+Math.abs(kick(t,26.15,.05,3,8)),-2.22);
    coins.forEach((c,i)=>{const u=clamp((t-26.15-i*.05)/.3);c.visible=t>26.15+i*.05;c.position.set(-.2+i*.07*u,.695+Math.sin(u*Math.PI)*.15,-2.13+u*.05*(i%2));c.rotation.set(u<1?u*11:0,0,u<1?u*6:0)});
    jarIn.visible=true;const hand=hood.wrist[0];jarIn.position.set(.2,.795,-2.22);if(t>26.9)jarIn.position.lerp(hand.clone().add(V(0,.04,.06)),take);jarIn.scale.setScalar(1.1)},over:t=>motes(t,'#ffd890',20)+flash(t,26.15,'#ffe9a0',.18,.35),shake:[[26.15,.012]]})}
// 19 who is he?
{const k=keys({x:-.55,z:.9,yaw:2.75,face:F('wide','o',[1,.5,1,.5]),hL:[-.27,-.37,.05]},[[27.45,{}],[27.9,{head:[-.5,0,0],lean:.1}],[28.35,{yaw:2.4,head:[-.9,-.05,.1],hR:[.36,-.1,.3],curl:[0,0]},'back'],[28.9,{head:[-1.1,-.05,.1]}]]);
shot(27.45,'market',[K,hood,EX[1]],{cam:[[27.45,C(-1.3,1.45,4.2,.15,1.0,-.8,33)],[28.9,C(-1.0,1.5,3.7,.35,1.05,-.9,33),'lin']],run(t){act(K,k,t);vendors(t);const p=walk(.5,-1.1,2.6,-1.75,27.3,29.4,t,{stride:.3});p.hip=.68;p.hL=[-.14,-.2,.32];p.face=F('half','closed');hood.set(p);hood.hand.forEach(q=>q.g.scale.set(Math.sign(q.g.scale.x),1,1));hood.head.group.children[0].visible=false;hood.cloak.position.set(p.x,.52,p.z);
    jarIn.visible=true;jarIn.position.copy(hood.wrist[0]).add(V(0,.02,.08));jarIn.scale.setScalar(1)},over:t=>neon(t-27.55,1440,300,'مجهول؟',140,'#c070ff')+motes(t,'#c0a0ff',20)})}
// 20 what if sleep cost money?
{const k=keys({x:0,z:-.75,yaw:Math.PI,head:[0,.1,0],face:F('open','closed',[.4,.6,.4,.6])},[[28.9,{}],[29.9,{head:[-.5,-.05,0]}],[30.8,{yaw:1.9,head:[-1.0,0,.08]}],[31.7,{yaw:.15,head:[0,-.06,.1],hL:[-.34,-.2,.22],hR:[.34,-.2,.22],curl:[0,0],face:F('wide','o',[1,.7,1,.7])},'back'],[32.6,{head:[0,0,-.08],face:F('open','closed',[.9,.5,.9,.5])}],[34,{head:[0,0,-.1]}]]);
shot(28.9,'city',[K],{cam:[[28.9,C(.5,1.45,1.6,0,1.25,-1.0,34)],[30.2,C(0,2.1,3.0,0,1.15,-1.2,36),'io'],[34,C(0,3.6,7.0,0,1.2,-3,36),'out']],run(t){act(K,k,t);setMeter('ادفع','#c81e3a',true);wearMeter(K,.9)},
  over:t=>{let s=motes(t,'#ffe0a0',30);const title=(u,y,txt,size,fill,bg)=>{if(u<0)return'';const k=EZ.back(clamp(u/.3));return G(960,y,[k,k],(bg?P2(`M-540 -110 Q0 -140 540 -116 L520 40 Q0 20 -525 52 Z`,'#d9213f'):'')+[12,8,4].map(d=>X(d,d,txt,size,'#170a2a',{st:18,sc:'#170a2a'})).join('')+X(0,0,txt,size,fill,{st:10,sc:'#170a2a'}),-3)};
    return s+title(t-29.05,215,'ماذا لو النوم',150,'#ffffff')+title(t-30.9,415,'صار بالفلوس؟',170,'#ffd23f',1)+(t>33.45?R(0,0,1920,1080,'#000',0,0,`opacity="${span(t,33.45,33.9,'lin')}"`):'')},iris:1})}
export const DUR=33.9;
SHOTS.forEach((s,i)=>s.t1=SHOTS[i+1]?.t0??DUR);

// ---------------------------------------------------------------- render
const ALL=[K,hood,lahaf,...EX];let curPlace=null;
const props=[bed,coil,basin,...drops,meter,chair,table,cup,moth,jarIn,pouch,...coins];
function draw(s,t){
  const pl=PL[s.place],L=LOOK[s.place];
  if(curPlace!==pl){if(curPlace){back.remove(curPlace.back);front.remove(curPlace.front)}back.add(pl.back);front.add(pl.front);curPlace=pl}
  LIGHT.dir.value.set(...L.dir).normalize();LIGHT.rim.value.set(L.rim);LIGHT.tint.value.set(L.tint);LIGHT.key.value.set(s.key||L.key);pl.U.dim.value=s.dim??1;
  PL.market.sign.visible=!s.nosign;PL.street.signs.forEach(q=>q.visible=!(FLAT&&s.nosign));PL.bed.poster.visible=!(FLAT&&s.nosign);
  props.forEach(p=>p.visible=false);thread.visible=false;tGlow.forEach(q=>q.visible=false);steam.forEach(q=>q.visible=false);bed.rotation.z=0;bed.position.y=0;
  ALL.forEach(c=>{const on=s.cast.includes(c);if(on&&!c.group.parent)front.add(c.group);if(!on&&c.group.parent)front.remove(c.group);c.group.visible=true;c.group.position.set(0,0,0);c.group.rotation.set(0,0,0)});
  ghost(K.group,false);K.group.visible=true;
  // camera first (the wrist meter faces it), with handheld life, shakes and whip pans
  const c=kf(t,s.cam);cam.position.set(c[0]+Math.sin(t*1.7)*.012,c[1]+Math.sin(t*2.3)*.01,c[2]);
  let sx=0,sy=0;for(const[at,a]of s.shake||[]){sx+=kick(t,at,a,13,10);sy+=kick(t,at+.02,a,11,10)}
  let blurX=0;const next=SHOTS[SHOTS.indexOf(s)+1];
  if(s.whip&&t<s.t0+.18){const k=1-EZ.out((t-s.t0)/.18);sx+=s.whip*k*1.6;blurX=k}
  if(next?.whip&&t>next.t0-.13){const k=EZ.in((t-(next.t0-.13))/.13);sx-=next.whip*k*1.3;blurX=k}
  cam.fov=c[6];if(FLAT){cam.fov=c[6]*.55;const k=Math.tan(c[6]*Math.PI/360)/Math.tan(cam.fov*Math.PI/360);[0,1,2].forEach(i=>cam.position.setComponent(i,c[i+3]+(cam.position.getComponent(i)-c[i+3])*k));cam.position.y=Math.max(.35,cam.position.y)}
  cam.position.x+=sx;cam.position.y+=sy;cam.updateProjectionMatrix();cam.lookAt(c[3]+sx,c[4]+sy,c[5]);cam.updateMatrixWorld();
  const pxu=540/Math.tan(cam.fov*Math.PI/360)/cam.position.distanceTo(V(c[3],c[4],c[5]));LIGHT.zoom.value=clamp(pxu/270,.6,3);LIGHT.px.value=clamp(9.5*Math.pow(pxu/270,.45),7,12.5);
  s.run?.(t);
  if(s.place=='bed'&&cup.visible)steam.forEach((q,i)=>{const u=(t*.55+i/14)%1;q.visible=true;q.position.set(cup.position.x+Math.sin(u*7+i)*.04*u,cup.position.y+.13+u*.42,cup.position.z);q.scale.setScalar(.06+u*.14);q.material.opacity=.34*(1-u)});
  // back layer, optionally soft (depth of field)
  const blur=(FLAT?0:s.blur||0)+blurX*26,filter=blur>.3?`blur(${blur.toFixed(1)}px)`:'none';
  $('back').style.filter=filter;$('back').style.transform=filter=='none'?'none':`scale(${1+blur*.004})`;$('front').style.filter=blurX>.05?`blur(${(blurX*18).toFixed(1)}px)`:'none';
  RB.render(sceneB,cam);
  // planar shadows of the cast on the floor, then the cast
  RF.autoClear=false;RF.setClearColor(0,0);RF.clear();
  if(s.place!='dream'){shadowMat.uniforms.ld.value.set(L.dir[0]*.5,1,L.dir[2]*.5).normalize();shadowMat.uniforms.c.value.set(L.sh);
    const keep=[pl.front,thread,...tGlow,...steam,meter,...drops].filter(o=>o.visible);keep.forEach(o=>o.visible=false);sceneF.overrideMaterial=shadowMat;RF.render(sceneF,cam);sceneF.overrideMaterial=null;keep.forEach(o=>o.visible=true);RF.clearDepth()}
  RF.render(sceneF,cam);
  let o=s.over?s.over(t):'';
  if(s.iris&&t<s.t0+.4){const r=260+1040*EZ.in(clamp((t-s.t0)/.4));o+=`<path d="M0 0H1920V1080H0Z M${960-r} 540a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z" fill="#05030c" fill-rule="evenodd"/>`}
  $('s').innerHTML=o;
}
window.render=t=>{let s=SHOTS[0];for(const q of SHOTS)if(t>=q.t0)s=q;draw(s,t)};
// stills of the four draft places for the contact sheet
const still=(place,cast,c,set)=>({t0:0,place,cast,cam:[[0,c]],run:set});
window.sheet=i=>{const D=[
  still('market',[K,EX[0],EX[1],EX[4]],C(-.9,1.5,5.4,0,1.25,-.8,34),()=>{K.set(P({x:.1,z:.15,yaw:-.25,head:[.35,-.12,.1],hR:[.4,-.05,.2],curl:[.4,0],face:F('wide','o',[.8,.4,.8,.4],[.5,.6])}));vendors(3)}),
  still('hotel',[K,EX[3],EX[4]],C(.8,1.55,6.2,0,1.3,-1,34),()=>{K.set(P({x:.15,z:.35,yaw:-.3,lean:-.08,head:[.25,-.2,.14],hL:[-.46,.2,.15],hR:[.46,.22,.15],curl:[0,0],face:F('happy','grin',[.6,0,.6,0])}));EX[3].set(P({x:-1.35,z:-.85,yaw:.5,hip:.69,hR:[.3,-.1,.35],face:F('open','smile')}));EX[4].set(walk(1.9,-.5,.9,-.9,0,2,1,{p:{hip:.64}}))}),
  still('hall',[K,lahaf],C(-1.0,1.9,6.6,0,1.25,-1.3,36),()=>{K.set(P({x:-.75,z:.35,yaw:.55,head:[.2,.05,-.1],hR:[.2,-.02,.5],point:[0,1],curl:[.4,.9],face:F('angry','open',[-.3,-1,-.3,-1])}));lahaf.set(P({x:.35,y:.5,z:-1.75,yaw:-.35,hip:.4,fL:[-.16,.2,.42,-.3],fR:[.16,.2,.42,.3],hL:[-.34,-.3,.1],head:[0,-.1,.2],face:F('half','closed',[.5,0,.5,0])}))}),
  still('sewing',[K],C(.9,1.4,4.6,-.35,1.1,-.8,34),()=>{K.set(P({x:-.15,z:-.25,yaw:-2.35,head:[-.25,-.1,.08],hR:[.4,.02,.3],curl:[0,0],face:F('wide','o',[1,.6,1,.6])}));PL.sewing.jars.forEach(j=>{j.userData.core.scale.setScalar(1);j.userData.h.material.opacity=.75})})];
  const s=D[i];s.t1=1;draw(s,1.2)};
window.ready=true;
