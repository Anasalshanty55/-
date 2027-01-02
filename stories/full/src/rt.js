// runtime: renderer, cast, places, props, and the small API that shots are written with
import {act} from './act.js';
import {THREE,V,col,clamp,lerp,kf,span,kick,EZ,mix,toonMat,inked,ball,Loft,bez,LIGHT} from './core.js';
import {khttaf,reem} from './models.js';
import * as C from './cast.js';
import * as S_ from './sets.js';
import {hipOf} from './poses.js';
const scale=+(new URLSearchParams(location.search).get('scale')||1);
THREE.ColorManagement.enabled=false;
export const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setPixelRatio(scale);R.setSize(1920,1080);
const $=id=>document.getElementById(id);$('gl').appendChild(R.domElement);$('stage').style.transform=`scale(${scale})`;
S_.load.onLoad=()=>document.fonts.load('900 40px Alexandria','أ').then(()=>window.ready=true);
export const rn=S_.rn,stoneMat=S_.stoneMat,tex=S_.tex;
export const K=khttaf(),G=reem(),SA=C.saleh(),SU=C.saud(),HI=C.hind(),BA=C.badr(),MU=C.mum(),BK=C.baker(),BO=C.boy(),B2=C.boy(),TN=C.townsfolk(),CAT=C.cat(),KIT=C.cat({size:.48,fur:'#f7b465'});
K.o.hip0=.565;G.o.hip0=.4;

// ---------------- places
const m=o=>S_.maze(o);
export const P={
  night:m({fog:'#131c38',tint:'#8088d0',glow:'#c0d8ff',light:{tint:'#7f86c9',rim:'#d6e6ff',dir:[-.4,.7,.6]},bg:'#131c38'}),
  green:m({fog:'#9dbd9a',tint:'#eef8dc',glow:'#fff4c0',leaf1:'#2f6b2a',leaf2:'#86b83c',seed:31,ivy:2300,light:{tint:'#b0b8a8',rim:'#fff2c0',dir:[-.5,.75,.45]},bg:'linear-gradient(#bfe2ea,#dcebc0 60%,#9dbd9a)'}),
  zahf:m({fog:'#261442',tint:'#a488e0',glow:'#d8d0ff',leaf1:'#123a34',leaf2:'#3f8a66',seed:57,ivy:1500,W:2.3,light:{tint:'#8a6ac0',rim:'#d8d8ff',dir:[.5,.7,.5]},bg:'radial-gradient(circle at 72% 14%,#fff8e0 0 46px,#b9a6ff 52px,#3a2466 210px,#261442 70%)'}),
  narrow:m({fog:'#061009',tint:'#8aa898',glow:'#ffffff',leaf1:'#081f14',leaf2:'#2a5a30',seed:83,ivy:1400,W:.98,H:14,fogN:5,fogF:26,light:{tint:'#6f8a88',rim:'#ffffff',dir:[0,.6,.8]},bg:'#050d08'}),
  heart:m({fog:'#8f86a8',tint:'#d6c8e4',glow:'#ffd9a0',leaf1:'#43553f',leaf2:'#8a9a6a',seed:101,ivy:800,W:2.6,kf:1.3,light:{tint:'#b09ab8',rim:'#ffd9a8',dir:[-.6,.5,.6]},bg:'linear-gradient(#a7a0c8,#f0c8a8 55%,#8f86a8)'}),
  camp:S_.camp(),bridge:S_.bridge(),room:S_.bedroom(),
  // after the maze leaves: painted places
  lawn:S_.plate('lawn.jpg',{light:{tint:'#d0a0a0',rim:'#ffe6b0',dir:[.5,.7,.5]},covers:[[0,665,668,808,-.05],[1250,665,1920,808,-.05],[668,340,780,808,-.05],[1135,340,1250,808,-.05],[668,255,1250,425,-.05]]}),
  lawn2:S_.plate('lawn2.jpg',{light:{tint:'#d0a0a0',rim:'#ffe6b0',dir:[.5,.7,.5]}}),
  square:S_.plate('square.jpg',{light:{tint:'#d0a0a0',rim:'#fff0c0',dir:[.5,.75,.45]}}),
  roof:S_.plate('roof.jpg',{light:{tint:'#c9a0b8',rim:'#ffd0b0',dir:[-.5,.75,.45]}}),
  town:S_.plate('high.jpg',{light:{tint:'#d0a0a0',rim:'#fff0c0',dir:[.5,.75,.45]},alt:'high2.jpg'}),
  gate:S_.plate('1-gate.jpg',{covers:[[180,232,455,860,-3.8],[205,30,270,232,-3.8],[346,110,440,232,-3.8]],light:{tint:'#d0a0a0',rim:'#fff0c0',dir:[.5,.75,.45]}}),
  fount:S_.plate('3-fountain.jpg',{light:{tint:'#5a6cc0',rim:'#cfe2ff',dir:[-.55,.65,.5]}})};

// ---------------- the frame being built
export const F_={S:null,t:0,u:0,filter:''};
export function use(name){const s=P[name];F_.S=s;s.reset();const L=s.light;LIGHT.tint.value.set(L.tint);LIGHT.rim.value.set(L.rim);LIGHT.dir.value.set(...L.dir).normalize();LIGHT.zoom.value=1;
  if(s.U)s.U.time.value=F_.t;if(s.tick)s.tick(F_.t);return s}
const used=new Set();
export const add=o=>{if(o.parent!==F_.S.scene)F_.S.scene.add(o);o.visible=true;used.add(o);return o};
const actors=new Set();
export const resetCast=()=>{for(const o of used)o.visible=false;used.clear();actors.clear()};
const approx=p=>V(p.x+Math.sin(p.yaw)*p.lean*.35+Math.cos(p.yaw)*(p.side*.3+p.head[0]*.08),p.hip+(p.y||0),p.z+Math.cos(p.yaw)*p.lean*.35-Math.sin(p.yaw)*p.head[0]*.08);
// A(character, u=>pose): sets the pose, trails hair and cloth behind the motion, drops a shadow
export function A(ch,fn,o={}){const u=F_.u,p=act(ch,fn,u,F_.t),q=fn(u-.09),d=approx(q).sub(approx(p)).multiplyScalar(.3);d.y*=1.5;if(d.length()>.05)d.setLength(.05);
  const wd=o.wind||0,t=F_.t;d.z-=wd*(.6+.4*Math.sin(t*23));d.y+=wd*.4*Math.sin(t*19);p.sway3=d;p.hood=wd?.5+.4*Math.sin(t*17):0;
  add(ch.group);used.add(ch.group);actors.add(ch);ch.group.position.set(0,0,0);ch.group.rotation.set(0,0,0);ch.set(p);
  const S=F_.S;if(o.shadow!==false){if(S.cast&&S===P.room)S.cast(ch,(ch.o.bodyR?ch.o.bodyR[0]*2.8:.5));else{const h=ch.f.hip,w=ch.o.bodyR[0]*2.6,gy=o.ground||0;
    S.sh.add(h.x+.04,h.z,w*1.5,w*1.3,.45,gy+.004);for(const f of ch.foot)S.sh.add(f.x,f.z+.03,ch.o.bodyR[0]*1.5,ch.o.bodyR[0]*1.9,.7*(1-clamp((f.y-gy)/.35)),gy+.006)}}
  return ch}
export function cat(c,p){add(c);used.add(c);c.setCat({t:F_.t,blink:(F_.t%3.7)<.12,...p});F_.S.sh.add(p.x,p.z,.45*c.scale.x,.6*c.scale.x,.45,(p.y||0)+.005)}
export function cam(pos,look,fov=40,roll=0){const c=F_.S.cam;c.fov=fov;c.updateProjectionMatrix();c.position.set(...pos);c.lookAt(...look);c.rotateZ(roll)}
export const shake=(at,A_,u=F_.u)=>{const c=F_.S.cam;c.position.x+=kick(u,at,A_,13,8);c.position.y+=kick(u,at+.02,A_,11,8)};
export const view=(cx,cy,s)=>F_.S.view(cx,cy,s);

// ---------------- props
const G_=()=>{const g=new THREE.Group();return g};
const prop=(g,x,y,z,ry=0,rz=0,s=1)=>{add(g);used.add(g);g.position.set(x,y,z);g.rotation.set(0,ry,rz);g.scale.setScalar(s);return g};
const kiteG=G_(),kiteTail=new Loft(toonMat('#e0486a'),24,6,.003),kiteStr=new Loft(toonMat('#f4f0e0'),10,5,0);
{const s=new THREE.Shape();s.moveTo(0,.34);s.lineTo(.23,.06);s.lineTo(0,-.3);s.lineTo(-.23,.06);s.closePath();const m1=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:'#ffd21f',side:THREE.DoubleSide}));kiteG.add(m1);
  const line=(w,h,y)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,.012),toonMat('#c8861a'));q.position.y=y;kiteG.add(q)};line(.014,.64,.02);line(.46,.014,.06)}
const kiteW=new THREE.Group();kiteW.add(kiteG,kiteTail.mesh,kiteStr.mesh);
export function kite(x,y,z,o={}){prop(kiteW,0,0,0);const t=F_.t,s=o.s??1;kiteG.position.set(x,y,z);kiteG.rotation.set(0,o.ry??0,(o.rz??0)+Math.sin(t*5)*.08);kiteG.scale.setScalar(s);
  const a=V(x,y-.3*s,z),sw=o.tail??[-.25,-.35,0];kiteTail.set(bez(a,V(x+sw[0]*s+Math.sin(t*7)*.1,y-.3*s+sw[1]*s*.6,z+sw[2]),V(x+sw[0]*1.6*s+Math.sin(t*9+1)*.12,y-.3*s+sw[1]*1.7*s,z+sw[2]*1.5)),k=>[.014*s*(1+.9*Math.max(0,Math.sin(k*30))),.006],V(0,0,1),.7);
  const h=o.hand;kiteStr.mesh.visible=!!h;if(h)kiteStr.set(bez(h,h.clone().lerp(V(x,y,z),.5).add(V(0,-.15,0)),V(x,y-.1*s,z)),()=>[.004,.004],V(0,0,1),.5)}
const phoneG=G_();{const b=S_.box(.11,.2,.02,'#222838',.015);phoneG.add(b);const sc=new THREE.Mesh(new THREE.PlaneGeometry(.09,.17),new THREE.MeshBasicMaterial({color:'#a8e4ff'}));sc.position.z=-.012;sc.rotation.y=Math.PI;phoneG.add(sc);const cm=ball(.012,toonMat('#0a0a10'),1,1,1,0,8);cm.position.set(.03,.07,.012);phoneG.add(cm)}
export const phone=(pos,ry=0,rz=0,s=1)=>prop(phoneG,pos.x,pos.y,pos.z,ry,rz,s);
const handPos=(ch,i,dy=0)=>ch.wrist[i].clone().add(V(0,dy,0));
export {handPos};
const caneG=G_();{const st=S_.cyl(.022,.026,1,'#6a4020');st.position.y=-.5;caneG.add(st);const k=ball(.045,toonMat('#8a5a30'));caneG.add(k)}
export const cane=(ch,i=1,lift=0)=>{const h=handPos(ch,i,-.03);prop(caneG,h.x,h.y+lift,h.z+.03);caneG.scale.set(1,Math.max(.2,h.y),1)};
const scisG=G_(),blades=[-1,1].map(s=>{const g=new THREE.Group();const b=S_.box(.022,.27,.012,'#d5dbe6',.005,{gloss:1});b.position.y=.075;const pin=ball(.014,toonMat('#6a7084'),1,1,1,.003,8);pin.position.z=.008;g.add(pin);g.add(b);const r=inked(new THREE.TorusGeometry(.035,.01,8,20),toonMat('#d9463a'),.003);r.position.set(s*.012,-.088,0);g.add(r);scisG.add(g);return g});
export const scissors=(pos,open=.3,s=1)=>{prop(scisG,pos.x,pos.y,pos.z,0,-.3,s);blades.forEach((b,i)=>b.rotation.z=(i?1:-1)*open)};
const potG=G_();{const q=inked(new THREE.SphereGeometry(.24,24,18,0,6.283,.75,2.4),toonMat('#3d3f4a',{gloss:.7}),.009);potG.add(q);const rim=inked(new THREE.TorusGeometry(.17,.032,10,28),toonMat('#55586a',{gloss:1}),.005);rim.position.y=.19;rim.rotation.x=Math.PI/2;potG.add(rim);
  const soup=S_.cyl(.16,.16,.02,'#d9a23a');soup.position.y=.17;potG.add(soup);for(const s of[-1,1]){const h=inked(new THREE.TorusGeometry(.055,.014,8,20),toonMat('#55586a'),.003);h.position.set(s*.25,.1,0);potG.add(h)}}
export const pot=(x,y,z,rz=0,s=1)=>prop(potG,x,y,z,0,rz,s);
const shoeG=G_();{const a=S_.box(.09,.06,.18,'#b9412f',.03);shoeG.add(a);const b=S_.box(.095,.025,.19,'#f0e4c8',.012);b.position.y=-.04;shoeG.add(b)}
export const kidShoe=(pos,ry=0)=>prop(shoeG,pos.x,pos.y,pos.z,ry);
const breadG=G_();{const tr=S_.box(.5,.04,.3,'#8a5a30',.015);breadG.add(tr);for(let i=0;i<4;i++){const l=ball(.085,toonMat('#e0a04a'),1.2,.7,.95,.006);l.position.set(-.16+i*.11,.07+(i%2)*.012,(i%2)*.07-.03);breadG.add(l)}}
export const bread=(x,y,z)=>prop(breadG,x,y,z);
const ropes=[...Array(5)].map(()=>new Loft(toonMat('#c9a25a'),14,8,.004)),ropeG=G_();ropes.forEach(r=>ropeG.add(r.mesh));
// rope through a list of points, sagging by sag
export const rope=(pts,sag=.1)=>{prop(ropeG,0,0,0);ropes.forEach((r,i)=>{const a=pts[i],b=pts[i+1];r.mesh.visible=!!b;if(b)r.set(bez(a,a.clone().lerp(b,.5).add(V(0,-sag,0)),b),()=>[.018,.018],V(0,1,0),.3)})};
export const waist=(ch,dz=0)=>ch.f.hip.clone().add(V(0,.05,dz));
const ledgeG=G_();{const sh=new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({color:0x05060f,transparent:true,opacity:.45,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.scale.set(1.0,.45,1);sh.position.set(.08,.004,.05);ledgeG.add(sh);
  const cut=(x0,y0,x1,y1,col='#ffffff')=>{const t=new THREE.TextureLoader(S_.load).load('3-fountain.jpg');t.repeat.set((x1-x0)/1672,(y1-y0)/941);t.offset.set(x0/1672,1-y1/941);return new THREE.MeshBasicMaterial({map:t,color:col})};
  const part=(w,h,d,m,x,y)=>{const b=inked(new THREE.BoxGeometry(w,h,d),m,.008);b.position.set(x,y,0);ledgeG.add(b)};
  for(const x of[-.55,.55])part(.2,.34,.42,cut(1327,545,1368,585),x,.17);part(1.5,.1,.56,cut(1318,492,1515,522),0,.39)}
export const ledge=(x,z,s=1)=>prop(ledgeG,x,0,z,0,0,s);
const seatG=G_();{const a=inked(new THREE.DodecahedronGeometry(.3),toonMat('#6f6a80'),.012);a.scale.set(1.3,.75,1.1);a.position.y=.18;seatG.add(a)}
export const rock=(x,z,s=1)=>prop(seatG,x,0,z,0,0,s);
// golden thread of bread smell
const smellM=new THREE.MeshBasicMaterial({color:'#ffd45a',transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending});
const smellL=new Loft(smellM,48,8,0),smellG=G_();smellG.add(smellL.mesh);
export const smell=(a,b,amp=.18,w=.022,g=1)=>{prop(smellG,0,0,0);const A_=V(...a),B=V(...b),t=F_.t;smellL.set(k=>A_.clone().lerp(B,k*g).add(V(Math.sin(k*11-t*3)*amp*.4,Math.sin(k*9-t*4)*amp,Math.cos(k*7-t*3)*amp*.4)),k=>{const r=w*Math.sin(Math.PI*clamp(k*.96+.02));return[r,r]},V(0,0,1),.5)};
export const yellowThread=smell;
export {THREE,V,col,clamp,lerp,kf,span,kick,EZ,mix,LIGHT,toonMat,inked,ball,Loft,bez,hipOf};

// ---------------- depth blur: when a face fills the frame, what is behind it goes soft
let dofT,dofS,dofC,dofM;
export function draw(S){const c=S.cam;let near=1e9,best=0,far=0;const seen=[];
  for(const ch of actors){if(!ch.headPos)continue;const p=ch.headPos.clone().project(c),d=c.position.distanceTo(ch.headPos);if(Math.abs(p.x)>1.05||Math.abs(p.y)>1.15||p.z>1)continue;
    const px=c.projectionMatrix.elements[5]*540*ch.o.headR/d,w=px*(1.3-Math.abs(p.x));seen.push(d);if(w>best){best=w;near=d;far=px}}
  const str=clamp((far-75)/110);
  if(!str)return R.render(S.scene,c);
  far=Math.max(near,...seen.filter(d=>d<near*1.7));
  const W=Math.round(1920*scale),H=Math.round(1080*scale);
  if(!dofT){dofT=new THREE.WebGLRenderTarget(W,H,{samples:4});dofT.depthTexture=new THREE.DepthTexture(W,H);
    dofM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,blending:THREE.NoBlending,uniforms:{map:{value:dofT.texture},dep:{value:dofT.depthTexture},n:{value:0},f:{value:0},focus:{value:0},rad:{value:new THREE.Vector2()}},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`uniform sampler2D map,dep;uniform float n,f,focus;uniform vec2 rad;varying vec2 v;
      float coc(vec2 q){float z=texture2D(dep,q).x*2.-1.;z=2.*n*f/(f+n-z*(f-n));return smoothstep(focus*1.12,focus*1.12+2.6,z);}
      void main(){float c=coc(v);vec4 s=texture2D(map,v);float W=1.;
       for(int i=1;i<=32;i++){float r=sqrt(float(i)/32.),a=float(i)*2.39996;vec2 q=v+vec2(cos(a),sin(a))*r*rad;float k=min(coc(q),c+.15);if(k>=r*.85){s+=texture2D(map,q);W+=1.;}}
       gl_FragColor=s/W;}`});
    dofS=new THREE.Scene();dofS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),dofM));dofC=new THREE.Camera()}
  const u=dofM.uniforms;u.n.value=c.near;u.f.value=c.far;u.focus.value=far;u.rad.value.set(13*str/1920,13*str/1080);
  R.setRenderTarget(dofT);R.clear();R.render(S.scene,c);R.setRenderTarget(null);R.render(dofS,dofC)}
