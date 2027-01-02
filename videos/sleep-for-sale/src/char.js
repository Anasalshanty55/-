// one humanoid rig; KHTTAF, the rich man and the passers-by are settings of it
import {FLAT,THREE,V,col,clamp,lerp,toonMat,faceMat,inked,ball,Loft,ik,joint,bez} from './core.js';

// ---------------- face painted on the sphere, so it wraps at every angle including profile
const FACE=`uniform vec3 color,eyeC,mouthC,lineC,beardC;uniform float gloss,pupil,eyeLine,beard,gold;
uniform vec4 eL,eR,lids,mo;uniform vec3 mo2;uniform vec2 look;
float aa(float d){float w=fwidth(d)+1e-4;return 1.-smoothstep(-w,w,d);}
void main(){vec3 p=normalize(vP);float az=atan(p.x,p.z),el=asin(clamp(p.y,-1.,1.));vec3 c=color;
 if(beard>0.){float u=az*cos(el);float top=-.50-.24*exp(-u*u*14.)+u*u*.22;float d=max(el-top,abs(u)-1.05);c=mix(c,beardC,aa(d));}
 vec3 base=grade(toon(c,gloss));
 ${FLAT?`// a thin pale rim all round keeps the black head readable on dark places
 if(gloss>.5){float f=1.-max(dot(normalize(vN),normalize(cameraPosition-vW)),0.);base=mix(base,vec3(.80,.76,.90),smoothstep(.80,.82,f)*.62);}`:''}
 for(int i=0;i<2;i++){vec4 e=i==0?eL:eR;float sd=i==0?-1.:1.;float u=(az-e.x),v=el-e.y;u=atan(sin(u),cos(u))*cos(el);
  float q=length(vec2(u/e.z,v/max(e.w,.004)));float d=(q-1.)*min(e.z,max(e.w,.02));
  float cut=lids.x,slope=lids.y*sd,happy=lids.z;
  float lidY=e.w*(1.-2.*cut)+u*slope; d=max(d,v-lidY);
  float low=(length(vec2(u/(e.z*1.25),(v+e.w*.9)/e.w))-1.)*e.w; d=mix(d,max(d,-low),happy);
  if(cos(az-e.x)>0.){ if(eyeLine>0.)base=mix(base,lineC,aa(d-.022)); vec3 ec=${FLAT?'eyeC':'eyeC*(.95+.05*smoothstep(-.2,.6,dot(normalize(vN),dir)))'};
   if(pupil>0.){float pd=length(vec2(u-look.x*e.z*.5,v-look.y*e.w*.5))-pupil;ec=mix(ec,vec3(.1,.05,.1),aa(pd));ec=mix(ec,vec3(1.),aa(length(vec2(u-look.x*e.z*.5+pupil*.35,v-look.y*e.w*.5-pupil*.35))-pupil*.28));}
   base=mix(base,grade(ec),aa(d));}}
 // mouth: mo = half width, open, curve(+smile), centre elevation; mo2 = teeth, round, smirk
 float u=atan(sin(az),cos(az))*cos(el),w=mo.x,x=u/max(w,.01),v=el-mo.w-mo.z*(x*x-.45)-mo2.z*x;
 if(cos(az)>0.&&abs(x)<1.25){float s=sqrt(max(0.,1.-x*x));s=mix(pow(s,.6),s,mo2.y);
  float top=mo.y*.35*s+.012,bot=-mo.y*s-.012;float d=max(max(v-top,bot-v),(abs(x)-1.)*w);
  if(mo.y<.025){d=length(vec2(max(abs(u)-w*.94,0.),v))-${FLAT?'.03':'.019'};base=mix(base,grade(lineC),aa(d));}
  else{base=mix(base,grade(lineC),aa(d-${FLAT?'.026':'.014'}));vec3 in_=mouthC*.34;
   if(length(vec2(u/(w*.75),(v-bot)/max(mo.y*.5,.01)))<1.)in_=mouthC;
   if(mo2.x>0.){ if(v>top-.05)in_=vec3(.97);
     if(mo2.x>.5){in_=vec3(.97);if(abs(v-(top+bot)*.5)<.008||abs(fract(u*10.)-.5)<.05)in_=vec3(.25,.15,.2);}
     if(gold>0.&&abs(u-.055)<.028&&v>top-.06)in_=vec3(1.,.82,.25);}
   base=mix(base,grade(in_),aa(d));}}
 gl_FragColor=vec4(base,1.);}`;
// mouths: [halfWidth, open, curve, teeth, round, smirk]
export const MOUTHS={closed:[.15,0,.03,0,0,0],smirk:[.21,0,.10,0,0,.055],smile:[.24,0,.15,0,0,0],frown:[.17,0,-.12,0,0,0],open:[.14,.17,0,.3,1,0],shout:[.24,.34,-.03,.3,0,0],grit:[.24,.10,-.04,1,0,0],
  grin:[.24,.15,.09,.3,0,.02],talkA:[.15,.19,0,.3,1,0],talkE:[.2,.08,.02,.3,0,0],talkO:[.09,.15,0,0,1,0],o:[.07,.10,0,0,1,0]};
// eyes: [width, height, lid cut, lid slope, happy]
export const EYES={open:[.185,.27,0,0,0],wide:[.215,.33,0,0,0],half:[.2,.26,.40,0,0],sad:[.19,.25,.26,-.55,0],angry:[.2,.25,.3,.6,0],happy:[.2,.2,0,0,1],shut:[.2,.022,0,0,0],tiny:[.13,.16,0,0,0]};
// brow = [raise L, tilt L, raise R, tilt R]; tilt > 0 lifts the inner end (worried), < 0 drops it (angry)
export const face=(eyes='open',mouth='closed',brow=[0,0,0,0],look=[0,0])=>({eyes:[...EYES[eyes]],mouth:[...MOUTHS[mouth]],brow:[...brow],look:[...look]});

export class Head{
  constructor(r,o){this.r=r;this.o=o;const g=this.group=new THREE.Group();
    const U=this.u={color:{value:col(o.skin)},eyeC:{value:col('#ffffff')},mouthC:{value:col('#e4495f')},lineC:{value:col(o.line)},beardC:{value:col('#1b1522')},gloss:{value:o.gloss||0},pupil:{value:o.pupil||0},eyeLine:{value:o.eyeLine||0},beard:{value:o.beard||0},gold:{value:o.gold||0},
      eL:{value:new THREE.Vector4()},eR:{value:new THREE.Vector4()},lids:{value:new THREE.Vector4()},mo:{value:new THREE.Vector4()},mo2:{value:new THREE.Vector3()},look:{value:new THREE.Vector2()}};
    g.add(inked(new THREE.SphereGeometry(r,48,36),faceMat(FACE,U),o.ink));
    if(o.brow){const m=toonMat(o.brow);this.brows=[-1,1].map(()=>{const l=new Loft(m,14,10,o.browInk??.004);g.add(l.mesh);return l})}
    this.hair=new THREE.Group();g.add(this.hair);this.hairUpdate=o.hair?o.hair(this.hair,r):null}
  set(f,sway){const r=this.r,U=this.u,o=this.o,az=o.az??.40,el=o.el??.02,[w,h,cut,sl,happy]=f.eyes,s=o.eyeScale??1;
    const dx=o.pupil?0:f.look[0]*.11,dy=o.pupil?0:f.look[1]*.08;U.eL.value.set(-az+dx,el+dy,w*s,h*s);U.eR.value.set(az+dx,el+dy,w*s,h*s);U.lids.value.set(cut,sl,happy,0);U.look.value.set(...f.look);
    const [mw,mopen,curve,teeth,round,smirk]=f.mouth,k=o.mouthScale??1;U.mo.value.set(mw*k,mopen*k,curve*k,o.mouthEl??-.48);U.mo2.value.set(teeth,round,smirk*k);
    if(this.brows)this.brows.forEach((b,i)=>{const sd=i?1:-1,raise=f.brow[i*2],tilt=f.brow[i*2+1],e0=el+(o.browEl??.41)+raise*.15;
      // k runs inner -> outer
      b.set(k=>{const a=sd*(az-.2+k*.44),e=e0+(.5-k)*tilt*.34+Math.sin(k*Math.PI)*.03;return V(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(r*1.062)},
        k=>{const q=r*(o.browW??.055)*(FLAT?1.18:1)*(.72+.28*Math.sin(k*Math.PI));return[q,q]},V(0,0,1),.9)});
    if(this.hairUpdate)this.hairUpdate(sway||V())}}

// KHTTAF's white spiky hair: a cap plus curved tufts; tips lag behind head motion
const dirv=(az,el)=>V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
export function whiteHair(group,r){
  const m=toonMat('#f2eefa');
  // scalp cap: from a hairline (high in front, low at the back) up to the crown
  const line=az=>{const a=Math.abs(az);return a<1.0?.80:a<1.75?lerp(.80,.22,(a-1.0)/.75):lerp(.22,-.18,(a-1.75)/1.39)};
  const NA=72,NE=16,P=[],I=[];for(let i=0;i<=NA;i++){const az=i/NA*6.28318-3.14159;for(let j=0;j<=NE;j++){const e=lerp(line(az),1.5708,j/NE),v=dirv(az,e).multiplyScalar(r*1.04);P.push(v.x,v.y,v.z)}}
  for(let i=0;i<NA;i++)for(let j=0;j<NE;j++){const a=i*(NE+1)+j,b=a+NE+1;I.push(a,b,a+1,a+1,b,b+1)}
  const cap=new THREE.BufferGeometry();cap.setAttribute('position',new THREE.Float32BufferAttribute(P,3));cap.setIndex(I);cap.computeVertexNormals();group.add(inked(cap,m,.006));
  // [root az, root el, tip az, tip el, lift of the middle, lift of the tip, width]  (az>0 = character's left = screen right)
  const T=[
    // fringe, swept from the right of the screen down to the left
    [.55,1.12, -.25,.58, .30,.12,.20],[.15,1.15, -.72,.50, .28,.10,.21],[-.25,1.05, -1.08,.34, .25,.14,.19],[.80,1.02, .42,.66, .28,.14,.17],[1.0,.95, 1.15,.52, .22,.20,.15],
    // crown spikes
    [.2,1.35, -.75,1.12, .36,.46,.22],[-.4,1.25, -1.45,.98, .34,.42,.21],[.9,1.28, 1.35,1.02, .36,.44,.21],[2.2,1.3, 2.6,1.0, .34,.40,.22],[-2.0,1.3, -2.5,1.05, .34,.38,.22],[0,1.45, .55,1.22, .40,.52,.20],
    // sides
    [-.95,.82, -1.40,.18, .18,.22,.17],[-1.35,.85, -1.95,.30, .20,.34,.18],[-1.8,.70, -2.4,.05, .16,.28,.18],[1.05,.80, 1.42,.20, .18,.22,.16],[1.4,.85, 2.0,.32, .20,.34,.18],[1.85,.70, 2.45,.05, .16,.28,.18],
    // back
    [-.6,1.38, -1.9,1.22, .40,.62,.17],[.75,1.35, 1.95,1.18, .40,.62,.17],[0,1.5, -.35,1.25, .45,.75,.17],
    [2.55,.75, 2.75,-.10, .16,.24,.21],[3.14,.80, 3.14,-.18, .18,.24,.22],[-2.55,.75, -2.75,-.10, .16,.24,.21],[2.9,1.1, 3.4,.35, .24,.34,.22],[-1.5,1.15, -2.2,.65, .28,.38,.2],[1.6,1.15, 2.3,.65, .28,.38,.2]];
  // flat look: a few big simple locks instead of many spikes
  if(FLAT)T.splice(0,T.length,
    [.45,1.15, -.55,.50, .26,.12,.36],[.95,1.0, 1.05,.50, .24,.16,.26],[-.35,1.1, -1.15,.30, .24,.14,.30],
    [.2,1.38, -1.0,1.08, .36,.46,.40],[1.1,1.25, 1.75,.95, .34,.40,.36],[0,1.45, .75,1.18, .40,.54,.36],
    [-1.3,.86, -1.9,.22, .22,.32,.32],[1.35,.86, 1.95,.24, .22,.32,.32],
    [-2.6,.85, -2.75,-.14, .18,.24,.38],[3.14,.9, 3.14,-.2, .20,.26,.40],[2.6,.85, 2.75,-.14, .18,.24,.38]);
  const L=T.map(t=>{const l=new Loft(m,18,FLAT?28:16,.0065);group.add(l.mesh);return l});
  const front=V(0,1,0);
  const update=sway=>T.forEach(([a0,e0,a1,e1,h1,h2,w],i)=>{
    const p0=dirv(a0,e0).multiplyScalar(r*.99),p2=dirv(a1,e1+(h2>.3?.08:0)).multiplyScalar(r*(1.09+h2*(FLAT?1.05:.84))),
      p1=dirv((a0+a1)/2,(e0+e1)/2+.2).multiplyScalar(r*(1.11+h1*.72));
    p2.addScaledVector(sway,.9+.25*Math.sin(i*2.3));p1.addScaledVector(sway,.3);
    const out=dirv((a0+a1)/2,(e0+e1)/2);
    L[i].set(bez(p0,p1,p2),k=>{const q=r*w*1.32*(k<.3?.74+k*.87:Math.pow(Math.max(0,1-((k-.3)/.7)**(FLAT?1.1:1.6)),FLAT?1:.78))+.004;return[q,q*(FLAT?.42:.5)]},out,.35)});
  update(V());return update}

// ---------------- hands and shoes
function makeHand(c,s,glove){const g=new THREE.Group(),m=toonMat(c,{gloss:glove?0:.45});
  const palm=ball(.052*s,m,1.05,1.15,.62,.006,20);palm.position.y=.045*s;g.add(palm);
  const cap=(r,l)=>{const geo=new THREE.CapsuleGeometry(r,l,4,10);geo.translate(0,l/2,0);return inked(geo,m,.0055)};
  const fingers=[-1.5,-.5,.5,1.5].map((i,n)=>{const a=new THREE.Group();a.position.set(i*.025*s,.083*s,0);a.add(cap(.0145*s,(n==1||n==2?.052:.044)*s));g.add(a);a.userData.i=i;return a});
  const th=new THREE.Group();th.position.set(-.045*s,.032*s,.008*s);th.add(cap(.017*s,.042*s));g.add(th);
  if(glove){const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.052*s,.056*s,.035*s,20),toonMat('#ffffff'));cuff.position.y=.002;g.add(cuff)}
  return{g,set(curl,spread,point){fingers.forEach((f,n)=>{const c=point&&n==0?0:curl;f.rotation.set(c*2.1,0,-f.userData.i*spread*.23)});th.rotation.set(curl*.8,0,.9+spread*.4-curl*.5)}}}
function makeShoe(s,o){const g=new THREE.Group();
  const up=ball(.1*s,toonMat(o.shoe,{gloss:.2}),.82,.66,1.35,.007,24);up.position.set(0,.06*s,.035*s);g.add(up);
  const collar=ball(.068*s,toonMat(o.shoe2||o.shoe),1,.75,1,.007,18);collar.position.set(0,.105*s,-.015*s);g.add(collar);
  const sole=ball(.1*s,toonMat(o.sole),.88,.28,1.44,.007,24);sole.position.set(0,.022*s,.04*s);g.add(sole);
  const toe=ball(.056*s,toonMat(o.toe||o.shoe),1.05,.6,.95,0,18);toe.position.set(0,.055*s,.125*s);g.add(toe);
  const lm=toonMat('#ffffff');for(let i=0;i<3;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.07*s,.008*s,.014*s),lm);l.position.set(0,(.125-i*.004)*s,(.045+i*.03)*s);l.rotation.x=.35;g.add(l)}
  return g}

// ---------------- the rig
const smoothProf=(pr,k)=>{const n=pr.length-1,i=Math.min(n-1,Math.floor(k*n)),f=k*n-i,g=j=>pr[clamp(j,0,n)];
  return[0,1].map(c=>{const a=g(i-1)[c],b=g(i)[c],d=g(i+1)[c],e=g(i+2)[c];return Math.max(.01,.5*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f))})};
export class Humanoid{
  constructor(o){this.o=o;const g=this.group=new THREE.Group();const add=x=>{g.add(x.mesh||x);return x};
    this.torso=add(new Loft(toonMat(o.top,{color2:o.inner,front:o.front||0,vee:o.vee||0}),44,56));
    this.pelvis=add(ball(1,toonMat(o.pants),1,1,1,.009));
    this.arm=[-1,1].map(()=>add(new Loft(toonMat(o.sleeve||o.top),44,28)));
    this.cuff=[-1,1].map(()=>add(new Loft(toonMat(o.cuff||o.sleeve||o.top),8,28,.006)));
    this.leg=[-1,1].map(()=>add(new Loft(toonMat(o.pants),40,26)));
    this.hand=[-1,1].map(()=>{const h=makeHand(o.handC,o.handS,o.glove);add(h.g);return h});
    this.shoe=[-1,1].map(()=>add(makeShoe(o.shoeS,o)));
    this.head=new Head(o.headR,o.head);g.add(this.head.group);
    if(o.pockets)this.pocket=[-1,1].map(()=>{const b=inked(new THREE.BoxGeometry(.03,.11,.1),toonMat(o.pants),.007);g.add(b);return b});
    if(o.build)o.build(this,add)}
  // p: x,z,yaw,hip,lean,side,twist,head:[yaw,pitch,roll], fL/fR:[side,up,forward,yaw] relative to root (or wL/wR world), hL/hR chest space, eL/eR pole, curl:[l,r], face
  set(p){const o=this.o,yaw=p.yaw;const root=V(p.x,p.y||0,p.z),Y=V(0,1,0);
    const Q=new THREE.Quaternion().setFromAxisAngle(Y,yaw),w=v=>v.applyQuaternion(Q);
    const hip=root.clone().add(V(0,p.hip,0)).add(w(V(p.sway||0,0,p.push||0)));
    const Qs=Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.lean*.5,p.twist*.3,-p.side*.5,'YXZ')));
    const Qc=Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.lean,p.twist,-p.side,'YXZ')));
    const mid=hip.clone().add(V(0,o.torso*.5,0).applyQuaternion(Qs)),chest=mid.clone().add(V(0,o.torso*.5,0).applyQuaternion(Qc));
    const front=V(0,0,1).applyQuaternion(Qs),fc=V(0,0,1).applyQuaternion(Qc),right=V(1,0,0).applyQuaternion(Qc),up=V(0,1,0).applyQuaternion(Qc);
    const spine=bez(hip,mid,chest),prof=o.profile;
    this.torso.set(spine,k=>smoothProf(prof,k),front,o.torsoCap??.55);
    this.pelvis.position.copy(hip);this.pelvis.quaternion.copy(Qs);this.pelvis.scale.set(o.hipW+o.legR[0]*.75,o.legR[0]*1.05,prof[0][1]*.92);
    const F=[p.fL,p.fR],W_=[p.wL,p.wR],H=[p.hL,p.hR],E=[p.eL||[-.6,-.35,-.7],p.eR||[.6,-.35,-.7]];this.wrist=[];this.foot=[];
    for(let i=0;i<2;i++){const sd=i?1:-1;
      // leg
      let foot,fy;if(W_[i]){foot=V(W_[i][0],W_[i][1],W_[i][2]);fy=W_[i][3]}else{foot=root.clone().add(w(V(F[i][0],F[i][1],F[i][2])));fy=yaw+F[i][3]}
      const hp=hip.clone().add(V(sd*o.hipW,-.01,0).applyQuaternion(Qs)),ank=foot.clone().add(V(0,o.ankle,0));
      const [knee,end]=ik(hp,ank,o.thigh,o.shin,w(V(sd*(p.knees??.18),0,1)));
      const lp=joint(hp,knee,end),bend=1-clamp(hp.distanceTo(end)/(o.thigh+o.shin));
      this.leg[i].set(lp,k=>{const r=lerp(o.legR[0],o.legR[1],k)+(k>.82?(o.flare||0)*(k-.82)/.18:0),fold=1+(FLAT?0:1)*Math.max(0,Math.sin((k-.38)*38))*Math.exp(-((k-.5)**2)*90)*.2*Math.min(1,bend*6);return[r*fold,r*fold]},w(V(0,0,1)),.35);
      const sh=this.shoe[i];sh.position.copy(foot).add(end.clone().sub(ank));const tip=p.tip?p.tip[i]:0;sh.rotation.set(tip,fy,0,'YXZ');this.foot[i]=sh.position.clone();
      if(this.pocket){const pk=this.pocket[i],c=lp(.3);pk.position.copy(c).add(V(sd*o.legR[0]*.95,0,0).applyQuaternion(Q));pk.quaternion.setFromUnitVectors(Y,hp.clone().sub(knee).normalize());pk.rotateY(yaw)}
      // arm: the hand target is pushed out of body and head so limbs never pass through them
      const shp=chest.clone().add(V(sd*o.shoulderW,o.shoulderY,0).applyQuaternion(Qc));
      const h=V(...H[i]);{const rx=o.bodyR[0],rz=o.bodyR[1],q=Math.hypot(h.x/rx,h.z/rz);if(q<1&&h.y<.02&&h.y>-o.torso-.1){h.x/=q||1;h.z/=q||1}}
      let tgt=chest.clone().add(h.applyQuaternion(Qc));
      const hc0=chest.clone().add(V(0,o.neck+o.headR*.82,0).applyQuaternion(Qc));{const d=tgt.clone().sub(hc0),l=d.length(),m=o.headR+.05;if(l<m)tgt=hc0.clone().add(d.multiplyScalar(m/(l||1)))}
      const rc=i==0&&p.reach;if(rc)tgt.lerp(V(rc[0],rc[1],rc[2]),rc[3]);
      const [el,wr]=ik(shp,tgt,o.upper,o.fore,V(...E[i]).applyQuaternion(Qc));
      const ap=joint(shp,el,wr,.58),ab=1-clamp(shp.distanceTo(wr)/(o.upper+o.fore));
      this.arm[i].set(ap,k=>{const r=lerp(o.armR[0],o.armR[1],k),fold=1+(FLAT?0:1)*Math.max(0,Math.sin((k-.34)*40))*Math.exp(-((k-.48)**2)*80)*.22*Math.min(1,ab*5);return[r*fold,r*fold]},fc,.6);
      const dir=wr.clone().sub(el).normalize();
      this.cuff[i].set(k=>wr.clone().addScaledVector(dir,lerp(-.06,.005,k)),k=>{const r=o.armR[1]*(1.12-.08*k);return[r,r]},fc,.25);
      const hg=this.hand[i].g;hg.position.copy(wr);const hd=rc?dir.clone().lerp(V(...p.reachDir),rc[3]).normalize():dir;hg.quaternion.setFromUnitVectors(Y,hd);
      const tw=new THREE.Quaternion().setFromAxisAngle(Y,(p.twistH?p.twistH[i]:0)+sd*-.5);hg.quaternion.multiply(tw);hg.scale.x=sd>0?1:-1;
      this.hand[i].set(p.curl[i],p.spread??.6,p.point?.[i]);this.wrist[i]=wr}
    const neck=chest.clone().add(V(0,o.neck,0).applyQuaternion(Qc));
    const Qh=Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.head[1]+p.lean*.35,p.head[0]+p.twist,p.head[2]-p.side*.5,'YXZ')));
    const hc=neck.clone().add(V(0,o.headR*.82,0).applyQuaternion(Qh));this.headPos=hc;
    const H_=this.head.group;H_.position.copy(hc);H_.quaternion.copy(Qh);const sq=p.squash||0;H_.scale.set(1-sq*.5,1+sq,1-sq*.5);
    this.head.set(p.face,p.sway3);
    this.f={Q,Qs,Qc,Qh,hip,mid,chest,neck,head:hc,up,right,fc,yaw,spine};
    if(o.update)o.update(this,p)}}
