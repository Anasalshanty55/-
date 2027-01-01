import {THREE,V,clamp,lerp,kf,span,kick,EZ,LIGHT,col} from './core.js';
import {khttaf,richMan,passerBy} from './models.js';
import {shop,wallClocks,bird,items,blobs,dust} from './set.js';
import {khttafPose,manPose,passers,FREEZE} from './acting.js';
const scale=+(new URLSearchParams(location.search).get('scale')||1);
THREE.ColorManagement.enabled=false;
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setPixelRatio(scale);R.setSize(1920,1080);
const $=id=>document.getElementById(id);$('gl').appendChild(R.domElement);$('stage').style.transform=`scale(${scale})`;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(540/1890)*180/Math.PI,16/9,.5,40);cam.position.set(0,1.074,7);
// view(cx,cy,s): a crop of the base frame, so the projected background and the characters always agree
const view=(cx,cy,s)=>{cam.setViewOffset(1920,1080,cx-960/s,cy+20-540/s,1920/s,1080/s);LIGHT.zoom.value=s};

const wideTex=new THREE.TextureLoader().load('wide.png',()=>{document.fonts.load('900 40px Alexandria','أ').then(()=>window.ready=true)});
const set=shop(wideTex),clocks=wallClocks(),cuckoo=bird(),it=items(),shadow=blobs(40),puffs=dust(30);
const K=khttaf(),M=richMan(),PB=[passerBy('#2f8f8a','#3b3550','#c98762','#2a1c18',1,1),passerBy('#e08a3c','#2f3a5c','#e5b08a','#5a2f1a',.94,2),passerBy('#c0455a','#33333f','#9c6446','#1c1418',1,0)];
scene.add(set.group,clocks.group,cuckoo.group,it.key,it.plane,it.money,...it.coins,shadow.group,puffs.group,K.group,M.group,...PB.map(p=>p.group));
// spring for the cuckoo
const spring=[...Array(12)].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,6),new THREE.MeshBasicMaterial({color:'#e0b04a'}));scene.add(m);return m});

// hair, strings and coat tails trail behind: where the head was a moment ago minus where it is
const approx=p=>V(p.x+Math.sin(p.yaw)*(p.lean*.35+(p.push||0))+Math.cos(p.yaw)*(p.side*.3+p.head[0]*.08+(p.sway||0)),p.hip+p.head[1]*-.06,p.z+Math.cos(p.yaw)*p.lean*.35-Math.sin(p.yaw)*p.head[0]*.08);
function trail(fn,t){const p=fn(t),d=approx(fn(Math.max(0,t-.09))).sub(approx(p)).multiplyScalar(.55);const u=t-.18,d2=approx(fn(Math.max(0,u))).sub(approx(fn(Math.max(0,u+.09)))).multiplyScalar(.18);d.sub(d2);
  if(d.length()>.07)d.setLength(.07);p.sway3=d;return p}
const ground=(c,w)=>{const h=c.f.hip;shadow.add(h.x+.08,h.z-.05,w*1.5,w*.9,.42);for(const f of c.foot)shadow.add(f.x+.03,f.z+.02,.24*w/.5,.3*w/.5,.6*(1-f.y/.4),.006)};

const word=(t,x,y,s,size,rot)=>{if(t<0)return'';const k=EZ.back(clamp(t/.2)),sc=.3+.7*k,tr=t>.35?Math.sin(t*55)*3*Math.max(0,1-(t-.35)*2):0;
  const tx=(d,f,o)=>X(d,d,s,size,f,o);return G(x+tr,y,sc,[12,8,4].map(d=>tx(d,'#6b1020',{st:22,sc:'#6b1020'})).join('')+tx(0,'#ffd23f',{st:16,sc:'#3a0a12'})+tx(0,'#ffd23f'),rot)};
const tag=(t,x,y)=>{if(t<0)return'';const drop=kf(t,[[0,-420],[.34,0,'back']]),a=kick(t,.28,11,1.4,1.6)+Math.sin(t*2.4)*1.5;
  return G(x,drop,1,G(0,0,1,L(`M-110 -20 L-130 ${y} M110 -20 L130 ${y}`,'#c9a25a',6)+R_(-190,y-6,380,140,'#f1dcae',22,8)+R_(-174,y+10,348,108,'none',14,0,'stroke="#a3152f" stroke-width="5" stroke-dasharray="16 10"')+C(-130,y+14,9,'#3a2418',0)+C(130,y+14,9,'#3a2418',0)+X(0,y+92,'فتحنا أمس',62,'#7a1226'),a))};
const R_=(x,y,w,h,f,rx,sw,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="#17131c" stroke-width="${sw}" ${x2}/>`;
const motes=(t,n=24)=>{let s='';for(let i=0;i<n;i++){const x=(rnd(i)*2000+t*(14+rnd(i+1)*30))%2000-40,y=(rnd(i+2)*1100-t*(10+rnd(i+4)*26)+2200)%1100;s+=C(x,y+Math.sin(t*2+i)*8,2+rnd(i+5)*4,'#ffe6a8',0,`opacity="${.2+.3*rnd(i+7)}"`)}return s};
const flash=(t,at,c,d,op)=>t>=at&&t<at+d?R_(0,0,1920,1080,c,0,0,`opacity="${(1-(t-at)/d)*op}"`):'';
// lines of speed behind a throw or a run
const streaks=(t,from,to,x,y,dir)=>{if(t<from||t>to)return'';let s='';for(let i=0;i<7;i++){const yy=y+(i-3)*46+rnd(i)*20,l=90+rnd(i+3)*160,xx=x+dir*rnd(i+9)*80+Math.sin(t*40+i)*12;s+=L(`M${xx} ${yy} h${dir*l}`,'#fff6e0',7,`opacity="${.55*(1-(t-from)/(to-from))}"`)}return s};

const arc=(a,b,k,h)=>V(lerp(a[0],b[0],k),lerp(a[1],b[1],k)+Math.sin(k*Math.PI)*h,lerp(a[2],b[2],k));
const THROWS=[['key',4.66,4.92,[1.18,.895,1.08],.42],['plane',5.26,5.56,[1.62,.93,.98],.5],['money',5.58,5.88,[2.02,.9,1.06],.55]];

const SHOTS=[[0,1.9],[1.9,2.95],[2.95,4.55],[4.55,6.4],[6.4,8.2],[8.2,11.0],[11.0,15]];
function camera(t){let n=SHOTS.findIndex(s=>t<s[1]);if(n<0)n=6;let c,bg=false;
  if(n==0)c=kf(t,[[0,[930,545,1.05]],[.22,[920,545,1.05]],[1.9,[880,570,1.16],'io']]);
  if(n==1)c=kf(t,[[1.9,[770,620,1.35]],[2.95,[800,640,1.46],'lin']]);
  if(n==2){bg=true;c=kf(t,[[2.95,[700,590,1.95]],[3.66,[705,580,2.05],'lin'],[3.72,[725,575,2.2],'out'],[4.2,[700,565,2.15]],[4.55,[690,560,2.25]]])}
  if(n==3)c=kf(t,[[4.55,[990,620,1.32]],[5.6,[1060,630,1.38]],[6.4,[930,620,1.45]]]);
  if(n==4)c=kf(t,[[6.4,[760,620,1.78]],[7.15,[770,615,1.9],'lin'],[7.75,[905,575,1.95]],[8.2,[915,570,2.0],'lin']]);
  if(n==5){bg=true;c=kf(t,[[8.2,[885,560,2.1]],[8.55,[885,556,2.15],'lin'],[8.66,[885,525,2.5],'out'],[9.9,[885,515,2.6],'lin'],[10.4,[885,525,2.85]],[11.0,[885,495,2.75]]])}
  if(n==6)c=kf(t,[[11.0,[990,565,1.22]],[11.5,[1080,580,1.4],'out'],[11.9,[1100,585,1.48]],[12.72,[1100,585,1.48]],[13.15,[1140,440,1.5]],[13.4,[1150,430,1.52]],[13.75,[1160,455,1.7]],[14.45,[1165,450,1.8]],[14.62,[1225,425,2.3],'out'],[15,[1230,422,2.42],'lin']]);
  const shake=[[.23,14],[1.28,8],[2.36,18],[4.92,8],[5.56,8],[8.6,14],[11.9,16],[13.72,10]].reduce((a,[at,A])=>[a[0]+kick(t,at,A,13,11),a[1]+kick(t,at+.018,A,11,11)],[0,0]);
  const s=c[2];view(clamp(c[0],960/s,1920-960/s)+shake[0]/s,clamp(c[1],540/s,1080-540/s)+shake[1]/s,s);return{n,bg,c}}

window.render=t=>{
  const {n,bg,c}=camera(t);
  const cold=t>=FREEZE?span(t,FREEZE,FREEZE+.08)*(1-.6*span(t,13.1,13.5)):0;LIGHT.cool.value=cold*.75;
  set.group.visible=!bg;clocks.group.visible=n==5;
  $('bg').style.display=bg?'block':'none';
  if(bg){const s=1.14+(c[2]-2)*.12;$('bg').style.transform=`translate(${clamp(-960*(s-1)-(c[0]-885)*.25,-1920*(s-1),0)}px,${-540*(s-1)}px) scale(${s})`}
  const tm=Math.min(t,FREEZE);
  clocks.set(tm*2+Math.max(0,tm-8.4)**3*3.4);
  shadow.begin();
  K.group.visible=n!=2;M.group.visible=n!=5;
  K.set(trail(khttafPose,t));M.set(trail(manPose,t));
  PB.forEach((p,i)=>{p.group.visible=!bg&&n!=4;const q=passers[i](t);p.set(q);if(p.group.visible&&i==2)ground(p,.45)});
  if(!bg){if(K.group.visible)ground(K,.5);if(M.group.visible)ground(M,.72);shadow.add(1.84,1.22,2.5,.55,.4);shadow.add(set.stool.position.x,set.stool.position.z,.55,.4,.5);shadow.add(.99,2.0,.5,.35,.55)}
  // door bursts open, stool tips
  set.door.rotation.y=-(t<.22?Math.max(0,Math.sin(t*95))*.05*(t/.22):kf(t,[[.22,0],[.4,2.15,'out']])+kick(t,.4,.28,2.2,3.5));
  const tip=kf(t,[[.3,0],[.55,-.16],[1.15,-.3],[1.42,.07,'in'],[1.65,0]])+Math.sin(t*22)*.04*span(t,.5,.7)*(1-span(t,1.1,1.3));set.stool.rotation.x=tip;set.stool.position.y=Math.abs(Math.sin(tip))*.14;
  const press=span(t,11.86,11.9,'in')*(1-span(t,12.72,13.0));set.cap.position.y=.665-.035*press;
  // thrown things
  for(const[name,a,b,to,h]of THROWS){const o=it[name];o.visible=!bg&&t>=a;if(t<a){continue}
    const hand=manHand(a),k=clamp((tm-a)/(b-a));o.position.copy(arc(hand,to,k,h));const land=kick(tm,b,.06,3,7);o.position.y+=Math.abs(land);
    o.rotation.set(0,name=='plane'?lerp(0,-.5,k):k*5,k<1?(name=='plane'?Math.sin(k*3)*.3:k*11):land*3);if(name=='money')o.rotation.z=k<1?k*6.283:0}
  it.coins.forEach((m,i)=>{const a=5.86+i*.03,k=clamp((tm-a)/.34);m.visible=!bg&&t>=a&&t<11;const x=2.02+(i-2.5)*.11*k,z=1.1+((i%3)-1)*.06*k;m.position.set(x,.87+Math.sin(k*Math.PI)*(.22+(i%2)*.1)+i*.002,z);m.rotation.set(k<1?k*9+i:0,0,k<1?k*5:0)});
  // cuckoo clock and the bird
  set.pend.position.x=Math.sin(tm*5)*.09;set.mh.rotation.z=-tm*2.2;set.hh.rotation.z=-tm*.18-1;
  set.flap.rotation.y=-2.2*span(t,13.1,13.18,'out');
  const B=cuckoo.group,exit=[.95,2.24,.32],out=[.92,2.3,.85],brk=13.38,land=13.68;B.visible=!bg&&t>13.12;spring.forEach(s=>s.visible=false);
  if(B.visible){const head=K.f.head.clone().add(V(0,.29*1.2,0).applyQuaternion(K.f.Qh));let p;
    if(t<brk){const k=span(t,13.12,brk,'back');p=V(...exit).lerp(V(...out),k);let prev=V(...exit);spring.forEach((s,i)=>{const q=V(...exit).lerp(p,(i+1)/12);q.x+=(i%2?.05:-.05)*(i<11);s.visible=true;const d=q.clone().sub(prev);s.position.copy(prev).addScaledVector(d,.5);s.scale.y=d.length();s.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());prev=q});B.rotation.set(0,0,0)}
    else if(t<land){const k=(t-brk)/(land-brk);p=V(...out).lerp(head,k);p.y=lerp(out[1],head.y,k*k)+Math.sin(k*Math.PI)*.28;B.rotation.set(0,k*6.283,0)}
    else{p=head.clone();p.y+=Math.abs(kick(t,land,.07,2.5,5));B.rotation.set(0,lerp(0,-.35,span(t,14.5,14.65)),kick(t,land,.25,2.5,4))}
    B.position.copy(p);B.scale.setScalar(1.15);cuckoo.flap(t<land?Math.sin(t*40)*.9:t>14.25&&t<14.5?Math.sin(t*45)*.5:.1)}
  puffs.puff(bg?-9:tm,[[1.27,-1.16,1.66,7,.4],[1.45,-1.02,1.74,6,.35],[2.37,-1.0,1.78,10,.5],[2.15,.22,1.76,7,.35],[13.69,.54,1.97,5,.3]]);
  R.render(scene,cam);
  // 2D layer: titles, flashes, dust motes
  const sx=s=>s; let o=motes(tm+Math.max(0,tm-8.4)**2*3,n==5?34:18);
  if(n==2)o+=word(t-3.68,1560,270,'دقيقة',118,-5)+word(t-3.98,1580,480,'بس!',140,4);
  o+=streaks(t,.3,1.2,240,640,-1);
  if(n==4)o+=tag(t-7.34,1610,250);
  o+=flash(t,.23,'#ffe9bf',.14,.4)+flash(t,8.6,'#ffffff',.1,.25)+flash(t,FREEZE,'#dff0ff',.16,.65);
  if(t>=FREEZE&&t<12.5){const k=(t-FREEZE)/.6,q=V(.99,.68,2.0).project(cam);o+=C((q.x+1)*960,(1-q.y)*540,k*2000,'none',0,`stroke="#cfe8ff" stroke-width="${40*(1-k)}" opacity="${1-k}"`)}
  $('s').innerHTML=o;
  $('bg').style.filter=cold?`saturate(${1-cold*.8}) brightness(${1-cold*.06}) hue-rotate(${cold*8}deg)`:'none';
};
// the throwing hand at the moment of release, computed once
const handCache={};function manHand(a){if(!handCache[a]){const keep=manPose(a);keep.sway3=V();M.set(keep);const w=M.wrist[0];handCache[a]=[w.x,w.y,w.z];M.set(trail(manPose,window.__t))}return handCache[a]}
const _r=window.render;window.render=t=>{window.__t=t;_r(t)};
