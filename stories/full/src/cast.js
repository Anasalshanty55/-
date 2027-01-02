// the rest of the cast: every one is a setting of the same Humanoid rig, each with its own silhouette
import {THREE,V,toonMat,inked,ball,Loft,bez} from './core.js';
import {Humanoid} from './char.js';
import {skirtBuild,robeUpdate} from './models.js';

const cyl=(r1,r2,h,c,o={},s=24)=>inked(new THREE.CylinderGeometry(r1,r2,h,s),toonMat(c,o),.007);
const add_=(g,m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m};
// head dressing shared by everyone
function headGear(o){return(g,r)=>{const hm=toonMat(o.hair||'#2a1c18'),sk=toonMat(o.skin);
  add_(g,ball(r*.13,sk,1,1,1.15,.004,12),0,-r*.16,r*.99);
  if(o.scarf){const m=toonMat(o.scarf);const P=[],I=[],NA=60,NE=14;
    for(let i=0;i<=NA;i++){const az=i/NA*6.28318-3.14159,a=Math.abs(az),line=a<.75?.62:a<1.1?.62-(a-.75)*4.4:-1.15;
      for(let j=0;j<=NE;j++){const e=line+(1.5708-line)*j/NE;P.push(Math.sin(az)*Math.cos(e)*r*1.09,Math.sin(e)*r*1.09,Math.cos(az)*Math.cos(e)*r*1.09)}}
    for(let i=0;i<NA;i++)for(let j=0;j<NE;j++){const a=i*(NE+1)+j,b=a+NE+1;I.push(a,b,a+1,a+1,b,b+1)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();
    const s=inked(geo,m,.007);s.material.side=THREE.DoubleSide;g.add(s);add_(g,ball(r*.55,m,1.25,.8,.8,.007,16),0,-r*1.0,-r*.25)}
  else if(o.style!='bald'){add_(g,ball(r*1.04,hm,1,o.style=='short'?.62:.8,1,.007,22),0,r*(o.style=='short'?.5:.34),-r*.17)}
  if(o.style=='bun')add_(g,ball(r*.42,hm),0,r*.72,-r*.75);
  if(o.style=='fluff')for(const s of[-1,1]){add_(g,ball(r*.42,hm,.7,1,1.1),s*r*.9,r*.05,-r*.2)}
  if(o.style=='bald')for(const s of[-1,1])add_(g,ball(r*.38,hm,.6,1,1.1),s*r*.86,0,-r*.25);
  if(o.cap){add_(g,cyl(r*.6,r*.66,r*.32,o.cap),0,r*.98,0);add_(g,ball(r*.62,toonMat(o.cap),1,.45,1),0,r*1.18,0)}
  if(o.glasses){const m=toonMat('#c9a25a',{gloss:1});for(const s of[-1,1]){const t=inked(new THREE.TorusGeometry(r*.2,r*.028,8,28),m,.003);add_(g,t,s*r*.38,.0,r*1.02);t.rotation.y=s*.32}
    add_(g,cyl(r*.018,r*.018,r*.34,'#c9a25a'),0,r*.05,r*1.04).rotation.z=Math.PI/2}
  if(o.moustache)for(const s of[-1,1]){const m=add_(g,ball(r*.17,hm,1.7,.6,.7),s*r*.22,-r*.34,r*.93);m.rotation.z=-s*.35}
  if(o.flower)add_(g,ball(r*.16,toonMat(o.flower),1,1,.5),r*.75,r*.55,r*.45)}}

export function person(o){
  const s=o.size||1,w=o.girth||1,skin=o.skin||'#d99a72';o.skin=skin;
  const prof=[[.17,.13],[.17,.13],[.18,.14],[.18,.13],[.155,.11],[.085,.075]].map(([a,b],i)=>[a*w*(i<4?1:1),b*w]);
  if(o.belly){prof[1]=[.17*w+.06,.13*w+.08];prof[2]=[.18*w+.04,.14*w+.06]}
  return new Humanoid({headR:o.headR||.205,torso:.4*s,neck:.02,shoulderW:.185*w,shoulderY:-.07,upper:.23*s,fore:.21*s,armR:[.07*w,.052*w],hipW:.095*w,thigh:.3*s,shin:.3*s,legR:[.09*w,.067*w],ankle:.07,handS:.95*Math.sqrt(w),shoeS:.98*Math.sqrt(w),
    profile:prof,bodyR:[.21*w,.17*w],top:o.top,inner:o.inner||'#f2e8d0',front:o.front||0,vee:1,sleeve:o.sleeve||o.top,cuff:o.cuff||o.top,pants:o.robe||o.pants||'#3b3550',handC:skin,shoe:o.shoe||'#4a2f24',sole:'#d9cbb0',
    head:{skin,line:'#3a1c1c',pupil:.1,eyeLine:1,brow:o.brow||o.hair||'#2a1c18',browW:o.browW||.07,eyeScale:.78,az:.38,ink:.008,mouthScale:o.beard?.8:1,mouthEl:o.beard?-.36:-.48,hair:headGear(o)},
    build(c,add){
      if(o.robe)skirtBuild(c,add,o.robe,o.hem);
      if(o.beard){c.beard=add(new Loft(toonMat(o.beard),22,18,.007));c.stache=[-1,1].map(()=>add(new Loft(toonMat(o.beard),8,10,.005)))}
      if(o.apron)c.apron=add(new Loft(toonMat(o.apron),12,18,.006));
      // cardboard collar of the group: a fat ring that stops the neck turning
      c.collar=new THREE.Group();{const m=toonMat('#c89a62'),geo=new THREE.CylinderGeometry(1,1.08,1,28,1,true);const t=new THREE.Mesh(geo,m);m.side=THREE.DoubleSide;c.collar.add(t);
        for(const y of[-.5,.5]){const q=inked(new THREE.TorusGeometry(y<0?1.08:1,.07,8,36),toonMat('#a87c48'),.004);q.rotation.x=Math.PI/2;q.position.y=y;c.collar.add(q)}
        const tape=new THREE.Mesh(new THREE.BoxGeometry(.35,1.02,.08),toonMat('#e8d9a8'));tape.position.z=1.04;c.collar.add(tape)}c.collar.visible=false;add(c.collar)},
    update(c,p){const {Qc,Qh,neck,head,chest,fc}=c.f,r=c.o.headR;
      if(o.robe)robeUpdate(c,p,[.178*w,.138*w],[.08*w,.07*w],o.down||.82);
      if(o.beard){const h=v=>v.applyQuaternion(Qh).add(head),L=o.beardLen||.2;
        const a=h(V(0,-r*.62,r*.72)),b=h(V(0,-r*1.25,r*.98)),sw=p.sway3||V(),e=h(V(0,-r*1.2,r*.85)).add(V(0,-L,0)).addScaledVector(sw,2);e.y=Math.max(e.y,.06);
        c.beard.set(bez(a,b,e),k=>{const q=r*(.62*(1-k*.75))*(1+.06*Math.sin(k*26))+.006;return[q,q*.5]},fc,.5);
        c.stache.forEach((m,i)=>{const s=i?1:-1;m.set(bez(h(V(0,-r*.34,r*1.01)),h(V(s*r*.3,-r*.34,r*1.02)),h(V(s*r*.55,-r*.62,r*.86))),k=>{const q=r*.11*(1-k*.8);return[q,q]},fc,.5)})}
      if(o.apron){const f=V(0,0,1).applyQuaternion(c.f.Qs),top=c.f.spine(.55).addScaledVector(f,.14*w+(o.belly?.06:0)),bot=c.f.hip.clone().add(V(0,-.22*s,0)).addScaledVector(f,.15*w);
        c.apron.set(k=>top.clone().lerp(bot,k),k=>[.1*w+.03*k,.014],f,.15)}
      const on=!!p.collar;c.collar.visible=on;if(on){c.collar.position.copy(neck).add(V(0,.035,0).applyQuaternion(Qc));c.collar.quaternion.copy(Qc);c.collar.scale.set(r*.9*(1+(w-1)*.3),.13,r*.9)}}})}

export const saleh=()=>person({size:1.02,girth:.92,headR:.21,skin:'#cf9068',hair:'#eeeae0',brow:'#eeeae0',browW:.1,style:'bald',beard:'#eeeae0',beardLen:.52,glasses:true,top:'#8a6a48',robe:'#8a6a48',hem:'#5d4630',down:.72,shoe:'#5a3a24'});
export const saud=()=>person({size:.96,girth:.9,headR:.21,skin:'#c98c64',hair:'#f2efe6',brow:'#f2efe6',browW:.1,style:'fluff',beard:'#f2efe6',beardLen:.22,top:'#7d8494',robe:'#6a7184',hem:'#4d5366',down:.78});
export const hind=()=>person({size:.8,girth:.9,headR:.2,skin:'#d79a74',hair:'#2a1a14',scarf:'#7c3a57',top:'#6f7f3a',robe:'#6f7f3a',hem:'#c9b458',shoe:'#3a2a22',browW:.085});
export const badr=()=>person({size:1.3,girth:1.75,belly:true,headR:.23,skin:'#b87750',hair:'#1c1414',style:'short',top:'#e07b35',front:.1,inner:'#f7e7c4',pants:'#3f5a74'});
export const mum=()=>person({size:1.04,girth:1,skin:'#dca27c',scarf:'#3f7f8c',top:'#a34f63',robe:'#a34f63',hem:'#e8c66a',down:.86});
export const baker=()=>person({size:1.12,girth:1.3,belly:true,skin:'#c98762',hair:'#3a2418',moustache:true,cap:'#f4efe4',top:'#c7573f',apron:'#f4efe4',pants:'#54473c'});
export const boy=()=>person({size:.66,girth:.78,headR:.2,skin:'#d59a70',hair:'#4a2a18',top:'#3a78c9',pants:'#6a5a44',shoe:'#b9412f'});
export const townsfolk=()=>[
  person({size:.98,skin:'#c98762',hair:'#2a1c18',style:'short',top:'#2f8f8a',pants:'#3b3550'}),
  person({size:1.0,skin:'#e5b08a',scarf:'#d9a23a',top:'#5a4a86',robe:'#5a4a86',down:.84}),
  person({size:1.15,girth:1.1,skin:'#9c6446',hair:'#1c1418',moustache:true,top:'#c0455a',pants:'#33333f'}),
  person({size:.9,girth:1.15,skin:'#d79a74',hair:'#b9bcc4',scarf:'#a9b4c4',top:'#4f7a5a',robe:'#4f7a5a',down:.84}),
  person({size:.7,girth:.8,headR:.2,skin:'#e8b08a',hair:'#5a2f1a',style:'bun',top:'#e0689a',robe:'#e0689a',down:.7,flower:'#ffd23f'}),
  person({size:1.06,skin:'#b9815c',hair:'#2a1c18',style:'fluff',top:'#e0b04a',pants:'#5a4636'})];

// ---------------- the cat and her kitten: a small rig of its own
export function cat(o={}){const s=o.size||1,fur=toonMat(o.fur||'#f09a3e'),light=toonMat(o.light||'#fbe2b8');const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);
  const body=add_(inner,ball(.15,fur,.9,.85,1.55,.007),0,.22,0);add_(inner,ball(.1,light,.9,.8,1.2,0),0,.19,.08);
  const head=new THREE.Group();inner.add(head);head.position.set(0,.37,.22);add_(head,ball(.125,fur,1.1,.95,1,.007),0,0,0);
  for(const x of[-1,1]){const e=inked(new THREE.ConeGeometry(.05,.1,10),fur,.006);add_(head,e,x*.085,.11,0);e.rotation.z=-x*.35;
    add_(head,ball(.035,toonMat('#fff7d8'),1,1.15,.5,.003,12),x*.048,.02,.11);add_(head,ball(.017,toonMat('#1a1016'),.6,1.3,.5,0,8),x*.048,.02,.128);
    const lid=add_(head,ball(.039,fur,1.05,.55,.55,0,10),x*.048,.062,.11);head.userData['lid'+x]=lid}
  add_(head,ball(.05,light,1.25,.8,.8,0),0,-.04,.1);add_(head,ball(.016,toonMat('#d9586a'),1.2,.8,1,0),0,-.022,.147);
  const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,z])=>{const l=new THREE.Group();l.position.set(x*.085,.19,z*.15);inner.add(l);const a=cyl(.04,.034,.17,o.fur||'#f09a3e');add_(l,a,0,-.085,0);add_(l,ball(.045,light,1,.7,1.25,.005),0,-.17,.015);return l});
  const tail=new Loft(fur,16,10,.006);inner.add(tail.mesh);
  const mouthKit=new THREE.Group();head.add(mouthKit);mouthKit.position.set(0,-.1,.12);
  {const b=ball(.06,toonMat('#f7b465'),.9,.9,1.2,.006),h=ball(.05,toonMat('#f7b465'),1,1,1,.006);h.position.set(0,.045,.05);mouthKit.add(b,h)}
  g.scale.setScalar(s);
  // p: x,z,yaw,walk(distance),sit,tailUp,bored,carry,look
  g.setCat=(p)=>{g.visible=true;g.position.set(p.x,p.y||0,p.z);g.rotation.y=p.yaw||0;const d=(p.walk||0)/(.34*s),sit=p.sit||0;
    legs.forEach((l,i)=>{const ph=d*6.283/2+(i==0||i==3?0:Math.PI);l.rotation.x=p.walk!=null&&p.moving!==false?Math.sin(ph)*.6:0;if(i>1){l.rotation.x+=-1.2*sit;l.position.y=.19-.08*sit}else l.position.y=.19});
    inner.rotation.x=-.35*sit;inner.position.y=sit*.0+(p.moving?Math.abs(Math.sin(d*6.283))*.012:0);
    head.rotation.set(.35*sit+(p.nod||0),p.look||0,p.tilt||0);for(const x of[-1,1]){const lid=head.userData['lid'+x];lid.position.y=.062-(p.bored?.035:0)-(p.blink?.045:0)}
    const up=p.tailUp||0,w=Math.sin((p.t||0)*3)*.06;tail.set(bez(V(0,.25,-.2),V(w,.28+.3*up,-.46+.1*up),V(w*2,.18+.52*up,-.5+.22*up)),k=>{const q=.035*(1-k*.55);return[q,q]},V(0,0,1),.8);
    mouthKit.visible=!!p.carry};
  return g}
