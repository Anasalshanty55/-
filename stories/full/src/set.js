// the shop: projected ChatGPT background (so 3D characters share its perspective) plus 3D props
import {THREE,V,col,toonMat,inked,ball,Loft,LIGHT,bez} from './core.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const CAM={D:7,h:1.074,f:1890};
export function projected(tex,hole){return new THREE.ShaderMaterial({uniforms:{map:{value:tex},op:{value:1},cool:LIGHT.cool},
  vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform sampler2D map;uniform float cool,op;varying vec3 w;void main(){float d=7.-w.z;vec2 q=vec2(960.+1890.*w.x/d,520.+1890.*(1.074-w.y)/d);
  ${hole?'if((q.x>83.&&q.x<383.&&q.y>264.&&q.y<808.)||distance(q,vec2(233.,264.))<150.&&q.y<=264.)discard;':''}
  vec3 c=texture2D(map,vec2(q.x/1920.,1.-q.y/1080.)).rgb;float l=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(l)*vec3(.88,.96,1.14),cool);gl_FragColor=vec4(c,op);}`})}
const rbox=(w,h,d,c,r=.025,o={})=>inked(new RoundedBoxGeometry(w,h,d,3,r),toonMat(c,o),.009);
const cyl=(r1,r2,h,c,o={},seg=28)=>inked(new THREE.CylinderGeometry(r1,r2,h,seg),toonMat(c,o),.008);
const at=(m,x,y,z,p)=>{m.position.set(x,y,z);p.add(m);return m};

export function shop(wide){
  const S=new THREE.Group();
  const quad=(w,h,mat)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  at(quad(10,4,projected(wide,true)),0,1.9,0,S);
  const floor=quad(12,5.2,projected(wide));floor.rotation.x=-Math.PI/2;at(floor,0,0,2.6,S);
  const street=quad(14,7,projected(wide));at(street,0,2,-3.2,S);
  const sf=quad(5,3.2,projected(wide));sf.rotation.x=-Math.PI/2;at(sf,-3.4,-.005,-1.6,S);
  // door, hinged on the left of the arch
  const door=new THREE.Group();door.position.set(-3.248,0,.03);S.add(door);
  const w=1.111,h=2.02,sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(w,0);sh.lineTo(w,h);sh.absarc(w/2,h,w/2,0,Math.PI,false);sh.lineTo(0,0);
  const win=new THREE.Path();win.moveTo(.2,1.25);win.lineTo(w-.2,1.25);win.lineTo(w-.2,h);win.absarc(w/2,h,w/2-.2,0,Math.PI,false);win.lineTo(.2,1.25);sh.holes.push(win);
  door.add(inked(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false,curveSegments:24}),toonMat('#7a4526'),.006));
  for(const y of[.18,.72])at(rbox(w-.3,.4,.03,'#8d5430'),w/2,y+.2,.065,door);
  at(ball(.045,toonMat('#ffc83d',{gloss:1})),w-.12,1.05,.1,door);
  for(const x of[w/2])at(cyl(.014,.014,.9,'#5c331c'),x,1.68,.03,door);
  // counter
  const C=new THREE.Group();S.add(C);
  at(rbox(1.85,.78,.5,'#8a4f2a'),1.84,.39,.95,C);for(let i=0;i<3;i++)at(rbox(.46,.52,.03,'#a5643a'),1.24+i*.6,.4,1.2,C);
  at(rbox(2.0,.08,.62,'#c07a45',.03,{gloss:.3}),1.84,.82,.95,C);at(rbox(2.0,.022,.02,'#ffc83d',.008,{gloss:1}),1.84,.79,1.262,C);
  // hourglass on the counter
  const hg=new THREE.Group();at(hg,2.45,.86,.85,C);for(const y of[.015,.29])at(cyl(.09,.09,.03,'#c9922e',{gloss:1}),0,y,0,hg);
  at(cyl(.012,.07,.12,'#f1d9a0',{gloss:1}),0,.09,0,hg);at(cyl(.07,.012,.12,'#cfe6ee',{gloss:1}),0,.215,0,hg);
  // stool
  const stool=new THREE.Group();stool.position.set(.35,0,1.36);S.add(stool);
  at(cyl(.18,.17,.06,'#b9302f',{gloss:.3}),0,.44,0,stool);
  for(let i=0;i<3;i++){const a=i*2.094+.5,l=at(cyl(.022,.028,.44,'#6a3a20'),Math.sin(a)*.12,.2,Math.cos(a)*.12,stool);l.rotation.set(-Math.cos(a)*.14,0,Math.sin(a)*.14)}
  // big red button on a brass pillar
  const btn=new THREE.Group();btn.position.set(.99,0,2.0);S.add(btn);
  at(cyl(.15,.17,.05,'#a87422',{gloss:.6}),0,.025,0,btn);at(cyl(.05,.065,.56,'#d9a23a',{gloss:1}),0,.32,0,btn);at(cyl(.14,.11,.08,'#d9a23a',{gloss:1}),0,.62,0,btn);
  const cap=at(ball(.105,toonMat('#e22f3f',{gloss:1}),1,.55,1),0,.665,0,btn);
  // cuckoo clock
  const ck=new THREE.Group();ck.position.set(.95,2.12,.1);S.add(ck);
  at(rbox(.46,.46,.16,'#7a4526'),0,0,0,ck);for(const s of[-1,1]){const r=at(rbox(.38,.07,.22,'#b9302f'),s*.15,.29,0,ck);r.rotation.z=-s*.62}
  const dial=at(cyl(.13,.13,.03,'#d5b077'),0,-.07,.095,ck);dial.rotation.x=Math.PI/2;
  const hm=toonMat('#2a1a12');const hand=(l,wd)=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(wd,l,.01),hm);m.position.y=l/2;g.add(m);at(g,0,-.07,.118,ck);return g};
  const hh=hand(.07,.022),mh=hand(.105,.013);
  const hole=at(rbox(.15,.13,.02,'#2a140c'),0,.14,.08,ck),flap=new THREE.Group();at(flap,-.075,.14,.1,ck);at(rbox(.15,.13,.02,'#c98a4a'),.075,0,0,flap);
  at(cyl(.008,.008,.3,'#c9a25a'),0,-.36,.02,ck);const pend=at(ball(.055,toonMat('#ffc83d',{gloss:1}),1,1,.35),0,-.52,.02,ck);
  return{group:S,door,stool,cap,ck,hh,mh,flap,pend}}

// big shop clocks behind the close-ups; faces are darker than KHTTAF's white hair
export function wallClocks(){
  const G=new THREE.Group(),list=[[-1.5,1.62,.34],[1.08,1.72,.3],[-1.62,.72,.22],[1.2,.8,.25]].map(([x,y,r],i)=>{const g=new THREE.Group();at(g,x,y,.08,G);
    const rim=at(cyl(r,r,.08,'#a8702a',{gloss:.8},40),0,0,0,g),f=at(cyl(r*.83,r*.83,.03,'#b98d58',{},40),0,0,.045,g);rim.rotation.x=f.rotation.x=Math.PI/2;
    for(let k=0;k<12;k++){const a=k*.5236,m=new THREE.Mesh(new THREE.BoxGeometry(r*.05,r*.13,.01),toonMat('#3a2416'));m.position.set(Math.sin(a)*r*.68,Math.cos(a)*r*.68,.065);m.rotation.z=-a;g.add(m)}
    return[.4,.65].map((l,j)=>{const h=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(r*(.1-j*.04),r*l,.012),toonMat('#2a1a12'));m.position.y=r*l/2;h.add(m);at(h,0,0,.075+j*.01,g);return h})});
  return{group:G,set(a){list.forEach(([h,m],i)=>{m.rotation.z=-a*(1+i*.23)-i*2;h.rotation.z=-a/12*(1+i*.1)-i})}}}

export function bird(){const G=new THREE.Group(),y=toonMat('#ffcf2e'),o=toonMat('#ff7a1a');
  at(ball(.09,y,1,.9,1),0,.08,0,G);at(ball(.07,y),0,.19,.03,G);
  const beak=at(inked(new THREE.ConeGeometry(.032,.085,10),o,.006),0,.18,.12,G);beak.rotation.x=Math.PI/2;
  for(const s of[-1,1]){at(ball(.022,toonMat('#ffffff'),1,1,.6,.004),s*.032,.215,.088,G);at(ball(.01,toonMat('#1a1016'),1,1,1,0),s*.032,.215,.104,G)}
  const w=[-1,1].map(s=>{const g=new THREE.Group();at(g,s*.07,.1,0,G);at(ball(.06,toonMat('#f2a51c'),1.1,.35,.75),s*.045,0,0,g);return g});
  const crest=at(inked(new THREE.ConeGeometry(.018,.07,8),o,.005),0,.275,0,G);crest.rotation.z=.4;
  return{group:G,flap(a){w[0].rotation.z=a;w[1].rotation.z=-a}}}

export function items(){const gold=toonMat('#ffc83d',{gloss:1}),key=new THREE.Group(),plane=new THREE.Group(),money=new THREE.Group();
  at(inked(new THREE.TorusGeometry(.055,.018,10,20),gold,.006),-.07,0,0,key);at(rbox(.15,.028,.028,'#ffc83d',.008,{gloss:1}),.04,0,0,key);at(rbox(.025,.055,.025,'#ffc83d',.006),.09,-.035,0,key);
  const fus=at(inked(new THREE.CapsuleGeometry(.045,.26,6,14),toonMat('#eef2fa',{gloss:1}),.007),0,0,0,plane);fus.rotation.z=Math.PI/2;
  at(rbox(.09,.018,.44,'#d9364c'),-.01,0,0,plane);at(rbox(.06,.016,.18,'#d9364c'),-.16,.01,0,plane);at(rbox(.07,.09,.016,'#d9364c'),-.17,.06,0,plane);
  for(let i=0;i<3;i++){const b=at(rbox(.22,.04,.12,'#3fae6a',.008),(i-1)*.03,i*.042,(i%2)*.02,money);b.rotation.y=(i-1)*.25;at(rbox(.05,.043,.123,'#f2ead2',.006),(i-1)*.03,i*.042,(i%2)*.02,money).rotation.y=(i-1)*.25}
  const coins=[0,1,2,3,4,5].map(()=>{const c=cyl(.035,.035,.012,'#ffc83d',{gloss:1},16);return c});
  return{key,plane,money,coins}}

// soft contact shadows
export function blobs(n){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,6,64,64,62);
  r.addColorStop(0,'rgba(40,14,10,1)');r.addColorStop(.55,'rgba(40,14,10,.6)');r.addColorStop(1,'rgba(40,14,10,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c),G=new THREE.Group();
  const L=Array.from({length:n},()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;G.add(m);return m});
  let i=0;return{group:G,begin(){i=0;L.forEach(m=>m.visible=false)},add(x,z,w,d,op,y=.004){const m=L[i++];if(!m||op<=0)return;m.visible=true;m.position.set(x,y+i*1e-5,z);m.scale.set(w,d,1);m.material.opacity=Math.min(1,op)}}}
export function dust(n){const G=new THREE.Group(),L=Array.from({length:n},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:'#e9d6b8',transparent:true,depthWrite:false}));G.add(m);return m});
  return{group:G,puff(t,ev){L.forEach(m=>m.visible=false);let i=0;for(const[at_,x,z,cnt,spread]of ev){const k=(t-at_)/.55;for(let j=0;j<cnt;j++,i++){const m=L[i];if(!m||k<0||k>1)continue;const a=j/cnt*6.283+j;m.visible=true;
    m.position.set(x+Math.cos(a)*spread*(1-(1-k)**2),.04+k*.12+(j%3)*.02,z+Math.sin(a)*spread*.5*k);m.scale.setScalar(.03+.06*k+(j%2)*.015);m.material.opacity=.7*(1-k)}}}}}
