// the rest of the cast: every one is a setting of the same Humanoid rig, each with its own silhouette
import {THREE,V,toonMat,inked,ball,Loft,bez} from './core.js';
import {Humanoid} from './char.js';
import {skirtBuild,skirtUpdate,onBody} from './models.js';

const cyl=(r1,r2,h,c,o={},s=24)=>inked(new THREE.CylinderGeometry(r1,r2,h,s),toonMat(c,o),.007);
const add_=(g,m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m};
const cl=(v)=>Math.max(0,Math.min(1,v));
// skull: width, height, jaw, chin, cheeks - so no two heads share a silhouette
const skull=({wide=1,tall=1,jaw=0,chin=0,cheek=0,crown=0}={})=>p=>{const r=p.length()||1,x=p.x/r,y=p.y/r,z=p.z/r,low=cl(-y/.75);
  p.x*=wide*(1+jaw*low*low*(1-cl((-y-.8)/.2)*.6)+cheek*Math.exp(-(((y+.3)/.28)**2))-crown*cl((y-.3)/.7));p.y*=tall;p.z*=1+jaw*.35*low;if(z>0)p.y-=r*chin*cl((-y-.45)/.4)*z;return p};
const dir=(az,e)=>V(Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e));
// a shell over the skull down to a hairline
function shell(g,shape,r,mat,line,k=1.07,ripple=0,freq=16){const P=[],I=[],NA=72,NE=16;for(let i=0;i<=NA;i++){const az=i/NA*6.28318-3.14159,l=line(Math.abs(az),az);
    for(let j=0;j<=NE;j++){const e=l+(1.5708-l)*j/NE,q=shape(dir(az,e).multiplyScalar(r*(k+ripple*Math.sin(az*freq)*(1-j/NE))));P.push(q.x,q.y,q.z)}}
  for(let i=0;i<NA;i++)for(let j=0;j<NE;j++){const a=i*(NE+1)+j,b=a+NE+1;I.push(a,b,a+1,a+1,b,b+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();const m=inked(geo,mat,.007);mat.side=THREE.DoubleSide;g.add(m);return m}
const lock=(g,mat,pts,w,flat=.5)=>{const l=new Loft(mat,14,12,.0045);g.add(l.mesh);l.set(bez(...pts),k=>{const q=w*Math.pow(Math.sin(Math.PI*(.14+.83*k)),.75)+.003;return[q,q*flat]},V(0,0,1),.5);return l};
const NOSE={button:(g,m,at,r)=>{const n=ball(r*.115,m,1.15,.95,1,.0038,14);n.position.copy(at(-.2,1.0));g.add(n)},
  wide:(g,m,at,r)=>{const n=ball(r*.15,m,1.4,.95,1.05,.004,16);n.position.copy(at(-.2,.98));g.add(n);for(const s of[-1,1]){const q=ball(r*.07,m,1,1,1,.003,10);q.position.copy(at(-.23,.99));q.position.x=s*r*.17;g.add(q)}},
  point:(g,m,at,r)=>{const l=new Loft(m,10,14,.0036);g.add(l.mesh);l.set(bez(at(.02,.98),at(-.14,1.12),at(-.24,1.13)),k=>{const q=r*(.045+.04*k);return[q,q]},V(0,0,1),.8)},
  hook:(g,m,at,r)=>{const l=new Loft(m,14,16,.004);g.add(l.mesh);l.set(bez(at(.06,.97),at(-.13,1.33),at(-.34,1.08)),k=>{const q=r*(.055+.075*Math.sin(Math.PI*Math.min(1,k*.75)));return[q*1.08,q]},V(0,0,1),.8)}};
function headGear(o){return(g,r,shape)=>{const hm=toonMat(o.hair||'#2a1c18'),hm2=toonMat(o.hair2||o.hair||'#3a2a22'),sk=toonMat(o.skin),sk2=toonMat(o.inner_ear||'#c97f62');
  const at=(e,k=1,az=0)=>shape(dir(az,e).multiplyScalar(r*k));
  NOSE[o.nose||'button'](g,sk,at,r);
  if(!o.scarf)for(const s of[-1,1]){const p=at(-.05,1.0,s*1.5),e=ball(r*.19*(o.ears||1),sk,.5,1.15,.85,.0055,16);e.position.copy(p);g.add(e);const i=ball(r*.09*(o.ears||1),sk2,.4,1.1,.7,0,10);i.position.copy(p);i.position.x+=s*r*.075;g.add(i)}
  if(o.scarf){const m=toonMat(o.scarf),m2=toonMat(o.trim||o.scarf);
    shell(g,shape,r,m,a=>a<.8?.66-a*a*.12:a<1.35?.58-(a-.8)*3.4:-1.29,1.11,.012,11);
    // the drape: falls from jaw to shoulders in folds
    const P=[],I=[],NA=90,NT=12;for(let i=0;i<=NA;i++){const az=i/NA*6.28318-3.14159,a=Math.abs(az),y0=a<1.1?-.93+.1*(a/1.1):-.55,yb=a<1.57?-2.05+.4*(a/1.57):-1.65-1.75*Math.pow((a-1.57)/1.57,.8);
      for(let j=0;j<=NT;j++){const t=j/NT,fold=1+.13*t*Math.sin(az*11+t*2.5),rad=r*(.86+.52*Math.pow(t,.7))*fold,y=r*(y0+(yb+.07*Math.sin(az*11)*t-y0)*t);
        P.push(Math.sin(az)*rad*(o.sw||1),y,Math.cos(az)*rad*(a<1.57?.9:.8)-r*.06)}}
    for(let i=0;i<NA;i++)for(let j=0;j<NT;j++){const a=i*(NT+1)+j,b=a+NT+1;I.push(a,a+1,b,a+1,b+1,b)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();m.side=THREE.DoubleSide;g.add(inked(geo,m,.0065));
    // trimmed edge round the face
    const edge=new Loft(m2,40,10,.004);g.add(edge.mesh);edge.set(k=>{const az=(k*2-1)*1.4,a=Math.abs(az),e=a<.8?.66-a*a*.12:.58-(a-.8)*3.1;return at(e,1.13,az)},()=>[r*.032,r*.032],V(0,0,1),.5);
    if(o.pin){const p=ball(r*.09,toonMat(o.pin,{gloss:1}),1,1,.6,.004,12);p.position.copy(at(.2,1.16,1.05));g.add(p)}
    for(const s of[-1,1])lock(g,hm,[at(.72,1.05,0),at(.62,1.09,s*.4),at(.28,1.08,s*.72)],r*.1)}
  else if(o.style=='curly'){shell(g,shape,r,hm,a=>a<1?.66:a<1.9?.66-(a-1)*.9:-.15,1.06,.02,22);
    for(let i=0;i<70;i++){const y=1-(i+.5)/70*1.15,ra=Math.sqrt(1-y*y),th=i*2.4,az=Math.atan2(Math.sin(th)*ra,Math.cos(th)*ra),e=Math.asin(y);if(Math.abs(az)<1.1&&e<.72)continue;
      const b=ball(r*(.17+.04*(i%3)),i%4?hm:hm2,1,.9,1,.0045,12);b.position.copy(at(e,1.06,az));g.add(b)}}
  else if(o.style=='bald'){for(const s of[-1,1])for(let i=0;i<4;i++)lock(g,i%2?hm2:hm,[at(.38-i*.13,1.03,s*(1.15+i*.12)),at(.3-i*.17,1.24,s*(1.65+i*.12)),at(-.02-i*.17,1.14,s*(2.1+i*.16))],r*(.17-i*.012),.6);
    for(let i=-1;i<2;i++)lock(g,hm,[at(1.25,1.0,i*.35),at(1.55,1.16,i*.5),at(1.1,1.07,3.14+i*.5)],r*.035,.5)}
  else{const line=o.style=='short'?a=>a<1?.72:a<1.8?.72-(a-1)*.85:-.1-(a-1.8)*.15:a=>a<.9?.68:a<1.8?.68-(a-.9)*1.05:-.32-(a-1.8)*.2;
    shell(g,shape,r,hm,line,1.065,.014,19);
    const T=o.style=='messy'?[[-.1,1.35,-.5,.95,-1.0,.8],[.2,1.3,.4,.9,.75,.62],[0,1.4,.05,1.0,-.15,.75],[-.5,1.2,-1.0,.9,-1.35,.4],[.6,1.2,1.05,.9,1.3,.45],[2.6,1.1,2.9,.9,3.14,.4],[-1.4,1.0,-1.9,.6,-2.2,.2],[1.4,1.0,1.9,.6,2.2,.2]]:
      [[-.35,1.25,.15,1.05,.8,.72],[-.5,1.15,0,.95,.5,.66],[-.65,1.05,-.25,.9,.1,.68],[.5,1.3,1.0,1.0,1.3,.55],[-.8,1.0,-1.15,.85,-1.35,.35]];
    T.forEach(([a0,e0,a1,e1,a2,e2],i)=>lock(g,i%2?hm2:hm,[at(e0,1.03,a0),at(e1,o.style=='messy'?1.38:1.2,a1),at(e2,1.1,a2)],r*.2,.5));
    if(o.style=='bun'){const b=ball(r*.46,hm,1,.9,1,.007,18);b.position.copy(at(.9,1.22,3.14));g.add(b);const t=inked(new THREE.TorusGeometry(r*.28,r*.07,8,24),toonMat(o.flower||'#ffd23f'),.004);t.position.copy(at(.9,1.05,3.14));t.rotation.x=-.9;g.add(t)}}
  if(o.cap=='chef'){const m=toonMat('#f6f1e6');add_(g,cyl(r*.72,r*.74,r*.3,'#e9e1d0'),0,r*.88,-r*.06);for(const[x,y,z,s]of[[0,1.34,-.06,.56],[-.4,1.2,0,.42],[.42,1.22,-.1,.4],[.05,1.2,-.42,.4]]){const b=ball(r*s,m,1.15,.85,1,.006,18);b.position.set(x*r,y*r,z*r);g.add(b)}}
  else if(o.cap){shell(g,shape,r,toonMat(o.cap),a=>a<1.2?.74:.74-(a-1.2)*.22,1.12);const e=new Loft(toonMat('#c9a85a'),40,8,.003);g.add(e.mesh);e.set(k=>{const az=(k*2-1)*3.14159,a=Math.abs(az);return at(a<1.2?.76:.76-(a-1.2)*.22,1.125,az)},()=>[r*.022,r*.022],V(0,1,0),.3)}
  if(o.glasses){const m=toonMat('#c9a25a',{gloss:1});for(const s of[-1,1]){const t=inked(new THREE.TorusGeometry(r*.23,r*.024,8,32),m,.0028);t.position.copy(at(.01,1.08,s*.38));t.rotation.y=s*.36;g.add(t)}
    add_(g,cyl(r*.018,r*.018,r*.3,'#c9a25a'),0,r*.05,at(.02,1.09).z).rotation.z=Math.PI/2}
  if(o.moustache)for(const s of[-1,1])lock(g,hm,[at(-.3,1.06,s*.02),at(-.34,1.14,s*.32),at(-.5+o.moustache*.08,1.04,s*.6)],r*.13*o.moustache,.6);
  if(o.stubble)shell(g,shape,r,toonMat(o.stubble),()=>9,1);
  if(o.freckles){const m=toonMat('#8a5034');for(const s of[-1,1])for(const[a,e]of[[.5,-.19],[.62,-.24],[.57,-.13]]){const d=ball(r*.022,m,1,1,.5,0,6);d.position.copy(at(e,1.005,s*a));d.lookAt(d.position.clone().multiplyScalar(2));g.add(d)}}
  if(o.flower){const c=toonMat(o.flower);for(let i=0;i<5;i++){const b=ball(r*.085,c,1,1,.55,.003,10),p=at(.55,1.13,.85);b.position.set(p.x+Math.cos(i*1.256)*r*.1,p.y+Math.sin(i*1.256)*r*.1,p.z);g.add(b)}const m=ball(r*.06,toonMat('#ffd23f'),1,1,.6,0,8);m.position.copy(at(.55,1.17,.85));g.add(m)}}}

export function person(o){
  const s=o.size||1,w=o.girth||1,skin=o.skin||'#d99a72';o={...o,skin};
  const prof=[[.165,.125],[.155,.115],[.17,.132],[.188,.138],[.158,.11],[.075,.066]].map(([a,b])=>[a*w,b*w]);
  if(o.belly){prof[1]=[.17*w+.06,.13*w+.08];prof[2]=[.18*w+.035,.14*w+.05]}
  return new Humanoid({headR:o.headR||.205,torso:.4*s,neck:.032,shoulderW:.19*w*(o.sh||1),shoulderY:-.07,upper:.23*s,fore:.21*s,armR:[(o.sleeveR||.07)*w,.047*w],hipW:.095*w,thigh:.3*s,shin:.3*s,legR:[.082*w,.06*w],ankle:.07,handS:.95*Math.sqrt(w),shoeS:.98*Math.sqrt(w),robed:!!o.robe,
    profile:prof,bodyR:[.21*w,.17*w],top:o.top,inner:o.inner||'#f2e8d0',front:o.front||0,vee:1,sleeve:o.sleeve||o.top,cuff:o.cuff||o.top,pants:o.robe?o.under||'#3a2c30':o.pants||'#3b3550',pat:o.pat,pc:o.pc,handC:skin,shoe:o.shoe||'#4a2f24',sole:'#d9cbb0',
    head:{skin,shape:skull(o.skull),line:o.line||'#33161a',pupil:o.pupil||.102,iris:o.iris||'#3a2014',lash:o.lash,age:o.age,blush:o.blush,lips:o.lips,arch:o.arch,eyeLine:1,brow:o.brow||o.hair||'#2a1c18',browW:o.browW||.07,browEl:o.browEl,eyeScale:o.eyeScale||.8,az:o.az||.38,el:o.el,ink:.008,mouthScale:o.beard?.8:o.mouthScale||1,mouthEl:o.beard?-.47:o.moustache?-.56:-.49,hair:headGear(o)},
    build(c,add){
      if(o.robe)skirtBuild(c,add,o.robe,o.hem,{pat:o.pat,pc:o.pc});
      if(o.beard){c.beard=add(new Loft(toonMat(o.beard),30,40,.007));c.beard2=add(new Loft(toonMat(o.beard2||o.beard),22,28,.005));c.strand=[-1,1].map(()=>add(new Loft(toonMat(o.beard),20,24,.005)));c.stache=[-1,1].map(()=>add(new Loft(toonMat(o.beard),10,10,.0045)))}
      if(o.apron){c.apron=add(new Loft(toonMat(o.apron),18,30,.006));c.pocketA=add(new Loft(toonMat('#e6ddcb'),6,16,.004));c.strap=[-1,1].map(()=>add(new Loft(toonMat(o.apron),10,8,.004)))}
      // belt, collar, buttons
      if(o.belt){c.belt=add(new Loft(toonMat(o.belt),36,8,.004));c.buckle=add(ball(.022,toonMat('#e8c060',{gloss:1}),1.2,1,.6,.004,10));
        c.tail=o.robe?[0,1].map(()=>add(new Loft(toonMat(o.belt),10,8,.0035))):[]}
      c.coll=[-1,1].map(()=>add(new Loft(toonMat(o.collar||o.hem||o.inner||'#f2e8d0'),14,10,.004)));
      c.btn=o.buttons?[0,1,2].map(()=>add(ball(.015,toonMat(o.buttons,{gloss:.8}),1,1,.6,.003,10))):[];
      // cardboard collar of the group: a fat ring that stops the neck turning
      c.collar=new THREE.Group();{const m=toonMat('#c89a62'),geo=new THREE.CylinderGeometry(1,1.08,1,28,1,true);const t=new THREE.Mesh(geo,m);m.side=THREE.DoubleSide;c.collar.add(t);
        for(const y of[-.5,.5]){const q=inked(new THREE.TorusGeometry(y<0?1.08:1,.07,8,36),toonMat('#a87c48'),.004);q.rotation.x=Math.PI/2;q.position.y=y;c.collar.add(q)}
        const tape=new THREE.Mesh(new THREE.BoxGeometry(.35,1.02,.08),toonMat('#e8d9a8'));tape.position.z=1.04;c.collar.add(tape)}c.collar.visible=false;add(c.collar)},
    update(c,p){const {Qc,Qs,Qh,neck,head,chest,fc}=c.f,r=c.o.headR,sw=p.sway3||V();
      if(o.robe)skirtUpdate(c,p,[.168*w,.128*w],[.06*w,.05*w],o.down||.82);
      if(o.beard){const h=v=>v.applyQuaternion(Qh).add(head),L=o.beardLen||.2;
        const a=h(V(0,-r*.8,r*.66)),b=h(V(0,-r*1.32,r*.98)),e=h(V(0,-r*1.2,r*(L>.5?1.25:.85))).add(V(0,-L,0)).addScaledVector(sw,2.4);e.y=Math.max(e.y,.06);
        c.beard.set(bez(a,b,e),k=>{const q=r*(.66*(1-Math.pow(k,.8)*.92))*(1+.09*Math.sin(k*24))+.005;return[q*1.12,q*.55,.17,9,k*7]},fc,.16);
        const ax=V(1,0,0).applyQuaternion(Qh);c.strand.forEach((m,i)=>{const sd=i?1:-1;m.set(bez(a.clone().addScaledVector(ax,sd*r*.42),b.clone().addScaledVector(ax,sd*r*.58),a.clone().lerp(e,.76).addScaledVector(ax,sd*r*.2).addScaledVector(fc,.01)),k=>{const q=r*.3*(1-k*.86)+.004;return[q,q*.55,.18,6,k*8]},fc,.3)});
        c.beard2.set(bez(h(V(0,-r*.86,r*.82)),h(V(0,-r*1.32,r*1.1)),a.clone().lerp(e,.72).addScaledVector(fc,.035)),k=>{const q=r*.34*(1-k*.8)+.005;return[q,q*.5,.14,7,k*4]},fc,.5);
        c.stache.forEach((m,i)=>{const s=i?1:-1;m.set(bez(h(V(0,-r*.31,r*1.04)),h(V(s*r*.38,-r*.3,r*1.06)),h(V(s*r*.66,-r*.68,r*.84))),k=>{const q=r*.12*(1-k*.82)+.002;return[q,q*.8]},fc,.5)})}
      if(o.apron){const f=V(0,0,1).applyQuaternion(Qs),top=c.f.spine(.55).addScaledVector(f,.14*w+(o.belly?.07:0)),bot=c.f.hip.clone().add(V(0,-.22*s,0)).addScaledVector(f,.17*w).addScaledVector(sw,1.5);
        c.apron.set(k=>top.clone().lerp(bot,k),k=>[.06*w+.09*Math.min(1,k*2.2),.045*w,.12*k,7,0],f,.25);c.pocketA.set(k=>top.clone().lerp(bot,.56+k*.18).addScaledVector(f,.022),()=>[.062*w,.01],f,.3);
        c.strap.forEach((m,i)=>{const sd=i?1:-1;m.set(bez(top.clone().add(V(sd*.055*w,0,.008).applyQuaternion(Qs)),onBody(c,.82,sd*.45,.03),onBody(c,.99,sd*1.3,.012)),()=>[.012,.008],f,.3)})}
      if(o.belt){const kk=o.robe?.17:.1;c.belt.set(k=>onBody(c,kk,(k*2-1)*Math.PI,.008),()=>[.022,.016],V(0,1,0),.4);const q=onBody(c,kk,.12,.026);c.buckle.position.copy(q);c.buckle.quaternion.copy(Qs);
        c.tail.forEach((m,i)=>m.set(bez(q,q.clone().add(V(i*.03-.01,-.08,.035).applyQuaternion(Qs)),q.clone().add(V(i*.05-.03,-.18-i*.03,.02).applyQuaternion(Qs)).addScaledVector(sw,2+i)),k=>{const v=.014+.007*k;return[v,v*.35]},fc,.5))}
      c.coll.forEach((m,i)=>{const sd=i?1:-1;m.set(k=>onBody(c,.94-Math.sin(k*3.14)*.08-k*.04,sd*(.03+k*1.35),.016),k=>{const q=.012+.028*Math.sin(k*3.1416)*(o.lapel||1);return[q,q*.34]},fc,.5)});
      c.btn.forEach((b,i)=>{b.position.copy(onBody(c,.7-i*.17,0,.012));b.quaternion.copy(i>1?Qs:Qc)});
      const on=!!p.collar;c.collar.visible=on;if(on){c.collar.position.copy(neck).add(V(0,.035,0).applyQuaternion(Qc));c.collar.quaternion.copy(Qc);c.collar.scale.set(r*.9*(1+(w-1)*.3),.13,r*.9)}}})}

// Saleh: long, thin old man; Saud shares his hooked nose and brows but is broader, capped, grey-blue
export const saleh=()=>person({size:1.04,girth:.9,headR:.212,skin:'#bd7d55',skull:{wide:.9,tall:1.13,chin:.1,jaw:-.04},nose:'hook',ears:1.25,age:1,iris:'#4a3420',hair:'#eeeae0',hair2:'#d8d6d2',brow:'#eeeae0',browW:.11,style:'bald',beard:'#f0ece2',beard2:'#dcd8d0',beardLen:.7,glasses:true,eyeScale:.72,
  top:'#8c6844',robe:'#8c6844',hem:'#d2a65a',collar:'#5d4630',belt:'#d9b36a',sleeveR:.085,pat:3,pc:'#7a5836',down:.72,shoe:'#5a3a24'});
export const saud=()=>person({size:.98,girth:1.04,headR:.216,skin:'#c28660',skull:{wide:1.06,tall:1.03,jaw:.12},nose:'hook',ears:1.2,age:1,iris:'#4a3420',hair:'#d9d9de',hair2:'#b9bcc6',brow:'#e4e4ea',browW:.11,style:'bald',cap:'#f1ede2',beard:'#d8dae0',beard2:'#c2c5ce',beardLen:.2,eyeScale:.72,
  top:'#52688a',robe:'#52688a',hem:'#c9cfe0',collar:'#3a4a68',belt:'#c9a05a',sleeveR:.082,pat:2,pc:'#455a7a',down:.78});
export const hind=()=>person({size:.82,girth:.88,headR:.205,skin:'#dd9e76',skull:{wide:1.03,tall:.98,jaw:-.15,chin:.11,cheek:.03},nose:'point',lash:1,lips:'#b04458',blush:.35,iris:'#2c5040',hair:'#2a1a14',brow:'#3a2018',browW:.058,arch:.08,scarf:'#8a3a62',trim:'#e0b648',pin:'#ffd23f',
  top:'#6d7f38',robe:'#6d7f38',hem:'#d9be55',collar:'#d9be55',belt:'#5a4022',pat:3,pc:'#82964a',shoe:'#3a2a22',down:.97});
export const badr=()=>person({size:1.3,girth:1.72,belly:true,headR:.232,skin:'#a4673f',skull:{wide:1.15,tall:.95,jaw:.2,cheek:.12,crown:.06},nose:'wide',blush:.4,iris:'#241208',hair:'#1c1414',hair2:'#33231c',style:'curly',browW:.085,arch:.06,eyeScale:.74,ears:.85,mouthScale:1.1,
  top:'#e07b35',front:.1,inner:'#f7e7c4',collar:'#b8551c',lapel:1.5,buttons:'#f7e7c4',belt:'#4a2a18',pants:'#3f5a74',shoe:'#f0ead8'});
export const mum=()=>person({size:1.05,girth:.98,headR:.208,skin:'#d99e78',skull:{wide:.98,tall:1.03,jaw:-.07,chin:.04},nose:'button',lash:1,lips:'#b44a55',blush:.3,iris:'#3a2014',hair:'#2a1a14',browW:.055,arch:.06,scarf:'#2f7c8a',trim:'#f0d070',pin:'#f0d070',
  top:'#a34560',robe:'#a34560',hem:'#e8c66a',collar:'#e8c66a',belt:'#6a2438',pat:1,pc:'#c9667c',down:.97});
export const baker=()=>person({size:1.12,girth:1.3,belly:true,headR:.212,skin:'#c2835b',skull:{wide:1.08,tall:.98,jaw:.24},nose:'wide',moustache:1.25,hair:'#3a2418',hair2:'#4a2e1e',style:'short',cap:'chef',browW:.095,
  top:'#c7573f',apron:'#f4efe4',buttons:'#f4efe4',pants:'#54473c'});
export const boy=()=>person({size:.66,girth:.78,headR:.205,skin:'#cf9268',skull:{wide:1.05,tall:.96,cheek:.09,jaw:.05},nose:'wide',freckles:1,blush:.5,iris:'#3a2410',hair:'#4a2a18',hair2:'#63391f',style:'messy',eyeScale:.9,ears:1.2,
  top:'#3a78c9',pat:2,pc:'#f4e8c8',pants:'#6a5a44',shoe:'#b9412f'});
export const townsfolk=()=>[
  person({size:.98,skin:'#c68560',skull:{wide:.94,tall:1.08,chin:.08},nose:'point',hair:'#241812',hair2:'#3a281c',style:'short',top:'#2f8f8a',pat:3,pc:'#267874',pants:'#3b3550',buttons:'#f2e8d0',belt:'#2a2030'}),
  person({size:1.0,skin:'#e8b48c',skull:{jaw:-.1,chin:.08},nose:'button',lash:1,lips:'#b84a5a',blush:.35,scarf:'#d9a23a',trim:'#a8641f',top:'#5a4a86',robe:'#5a4a86',hem:'#c9b4ee',pat:1,pc:'#7868aa',down:.84}),
  person({size:1.15,girth:1.12,skin:'#8f573a',skull:{wide:1.07,jaw:.17},nose:'wide',hair:'#1c1418',hair2:'#2c2226',style:'curly',moustache:1,top:'#c0455a',front:.08,lapel:1.3,buttons:'#f2d8a0',pants:'#33333f',belt:'#20161a'}),
  person({size:.9,girth:1.18,skin:'#d2936e',skull:{wide:1.06,cheek:.1,tall:.96},nose:'wide',age:1,hair:'#b9bcc4',scarf:'#a9b4c4',trim:'#6a7890',top:'#4f7a5a',robe:'#4f7a5a',hem:'#d8e0b0',belt:'#36503c',down:.84}),
  person({size:.7,girth:.8,headR:.205,skin:'#e8b08a',skull:{cheek:.08,wide:1.03},nose:'button',lash:1,blush:.6,lips:'#c85a68',eyeScale:.9,hair:'#5a2f1a',hair2:'#7a4424',style:'bun',top:'#e0689a',robe:'#e0689a',hem:'#ffe0ec',pat:1,pc:'#f7a8c8',down:.7,flower:'#ffd23f'}),
  person({size:1.06,girth:.95,skin:'#b47a55',skull:{tall:1.06,jaw:.06},nose:'hook',hair:'#2a1c18',hair2:'#43302a',style:'messy',top:'#e0b04a',collar:'#8a6420',belt:'#4a3420',pants:'#5a4636'})];

// ---------------- the cat and her kitten: a small rig of its own
export function cat(o={}){const s=o.size||1,fur=toonMat(o.fur||'#f09a3e'),light=toonMat(o.light||'#fbe2b8');const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);
  const body=add_(inner,ball(.15,fur,.9,.85,1.55,.007),0,.22,0);add_(inner,ball(.1,light,.9,.8,1.2,0),0,.19,.08);
  const head=new THREE.Group();inner.add(head);head.position.set(0,.37,.22);add_(head,ball(.125,fur,1.1,.95,1,.007),0,0,0);
  for(const x of[-1,1]){const e=inked(new THREE.ConeGeometry(.05,.1,10),fur,.006);add_(head,e,x*.085,.11,0);e.rotation.z=-x*.35;
    add_(head,ball(.035,toonMat('#fff7d8'),1,1.15,.5,.003,12),x*.048,.02,.11);add_(head,ball(.017,toonMat('#1a1016'),.6,1.3,.5,0,8),x*.048,.02,.128);
    const lid=add_(head,ball(.039,fur,1.05,.55,.55,0,10),x*.048,.062,.11);head.userData['lid'+x]=lid}
  add_(head,ball(.05,light,1.25,.8,.8,0),0,-.04,.1);add_(head,ball(.016,toonMat('#d9586a'),1.2,.8,1,0),0,-.022,.147);
  // muzzle, whiskers, pink inner ears, tabby stripes
  for(const x of[-1,1]){add_(head,ball(.036,light,1.1,.85,.8,.0028,14),x*.026,-.043,.118);const e=inked(new THREE.ConeGeometry(.027,.06,8),toonMat('#f2938a'),0);add_(head,e,x*.083,.105,.024);e.rotation.z=-x*.35;
    const wm=new THREE.MeshBasicMaterial({color:'#fff8ea'});for(let i=-1;i<=1;i++){const w=add_(head,new THREE.Mesh(new THREE.BoxGeometry(.11,.0035,.0035),wm),x*.11,-.04+i*.016,.115);w.rotation.set(0,x*.35,x*i*.2)}}
  const stripe=toonMat('#c9701f');for(let i=0;i<3;i++){const q=inked(new THREE.TorusGeometry(.128-i*.006,.012,6,24,2.2),stripe,0);add_(inner,q,0,.222,.07-i*.08);q.rotation.z=.47;add_(head,ball(.012,stripe,.7,2.2,.7,0,8),(i-1)*.04,.105,.075).rotation.x=-.75}
  const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,z])=>{const l=new THREE.Group();l.position.set(x*.085,.19,z*.15);inner.add(l);const a=cyl(.04,.034,.17,o.fur||'#f09a3e');add_(l,a,0,-.085,0);add_(l,ball(.045,light,1,.7,1.25,.005),0,-.17,.015);for(const t of[-1,0,1])add_(l,ball(.017,light,.9,.8,1,.0028,8),t*.026,-.176,.062);return l});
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
