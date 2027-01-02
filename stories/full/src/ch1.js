// level 3 (the group), 4 (breaking the rule), 5 (the creeping wave)
import * as R from './common.js';
const {THREE,V,clamp,lerp,span,kick,EZ,kf,mix,K,G,SA,HI,BA,BK,P,F_,use,A,cam,shake,view,cat,add,phone,handPos,waist,rope,cane,scissors,pot,bread,smell,
  stand,move,sit,kneel,turn,glance,em,talk,blink,F,txt,grp,rect,slam,pop,speed,bubble,stamp,nameTag,chalk,flash,AR,L,T,seg,rn}=R;
const S={};
const col_=o=>({...o,collar:true});
const guy=(ch,x,z,yaw,o={},mod)=>A(ch,u=>{const p=col_(stand(ch,x,z,yaw,o,u));if(mod)mod(p,u);return p});
const saleh=(x,z,yaw,o={},mod)=>{guy(SA,x,z,yaw,o,(p,u)=>{p.lean+=.16;p.head[1]-=.14;p.hR=[SA.o.bodyR[0]+.14,-.26,.18];p.curl=[.4,1];p.face=blink(em('stern'),u,2);if(mod)mod(p,u)});cane(SA)};
const hind=(x,z,yaw,o={},mod)=>guy(HI,x,z,yaw,o,(p,u)=>{p.hL=[-.12,-.16,.2];p.face=blink(em('stern'),u,1);if(mod)mod(p,u)});
const badr=(x,z,yaw,o={},mod)=>guy(BA,x,z,yaw,o,(p,u)=>{p.face=blink(em('worried'),u,.4);if(mod)mod(p,u)});
const hugPot=p=>{p.hL=[-.26,-.26,.5];p.hR=[.26,-.26,.5];p.eL=[-1,-.4,.2];p.eR=[1,-.4,.2];p.curl=[.5,.5]};
const potAt=()=>{const a=handPos(BA,0),b=handPos(BA,1),q=a.lerp(b,.5);pot(q.x,q.y-.1,q.z,0,1.2)};
const khC=(x,z,yaw,o={},mod)=>A(K,u=>{const p=stand(K,x,z,yaw,o,u);if(mod)mod(p,u);return p});
const camp=()=>use('camp');
// ---------------- level 3
S[30]=[
 [0,c=>{camp();A(K,u=>col_0(move(K,[-4.4,2.2],[-1.7,.4],u*1.35,{S:.4,em:'surprised'},u)));saleh(.2,-.4,-.4);hind(1.35,-.3,-.5);badr(2.7,-1.1,-.6,{},hugPot);potAt();
   cam([-.5+c.k*1.2,3.2-c.k*.8,6.2-c.k*.5],[0,.8,-1],46);return pop(c.u-.3,'نار، وقدور...',1500,190,84,'#ffd23f')}],
 [.58,c=>{camp();const eye=(p,u)=>{p.face=blink(em('worried',[u<.7?-1:u<1.4?1:-1,0]),u)};saleh(-1.5,.2,0,{},eye);hind(0,.4,0,{},eye);badr(1.7,.1,0,{},(p,u)=>{hugPot(p);eye(p,u+.25)});potAt();
   cam([0,1.25,5.0-c.k*.5],[0,1.05,0],36);return pop(c.u-.5,'رقابهم بكرتون!',960,960,80,'#fff')}]];
const col_0=p=>p;
const tallyWall=()=>{};
S[31]=[
 [0,c=>{camp();saleh(0,0,.15);const z=lerp(1.25,.75,c.k);cam([.5,lerp(.35,1.65,EZ.io(c.k)),3.4],[0,lerp(.4,1.35,EZ.io(c.k)),0],34);return nameTag(c.u-.35,'العم صالح','لحية لين ركبه',1500,860)}],
 [.55,c=>{camp();saleh(1.1,-4.4,2.6,{},(p,u)=>{p.head=[1.0,0,0]});cam([-.4+c.k*.8,2.0,-1.2],[.4,1.6,-6.5],46);return pop(c.u-.15,'أربعين سنة',600,230,130,'#fff','#3a2418',-4)+pop(c.u-.8,AR(40)+' سنة ع الحيط',1350,930,66,'#ffd23f')}]];
const snip=(c,x=0,z=0)=>{hind(x,z,0,{},(p,u)=>{p.hR=[.1,-.06,.34];p.hL=[-.1,-.06,.34];p.curl=[.9,.9];p.face=u<1.5?em('stern',[0,-.7]):em('stern',[0,0]);p.head=[0,u<1.5?.22:-.02,0]});
  const h=handPos(HI,1),cut=Math.max(0,1-Math.abs(c.u-1.3)*8);scissors(h.clone().add(V(-.02,.05,.06)),.45-.43*(c.u>1.3?1:0)+.0,1.15)};
S[32]=[
 [0,c=>{camp();snip(c);const h=handPos(HI,0);add(paper(0)).position.copy(h.clone().add(V(-.03,.02,.06)));
   if(c.u>1.3){const q=add(paper(1));const t=c.u-1.3;q.position.set(h.x+.16+t*.25,Math.max(.03,h.y-t*t*2),h.z+.08);q.rotation.z=t*5}else add(paper(1)).position.set(h.x+.1,h.y+.02,h.z+.06);
   cam([-.6+c.k*.35,1.15,2.5-c.k*.4],[0,.9,0],32);return (c.u>1.3&&c.u<2?slam(c.u-1.3,'قص!',1450,300,170,'#fff','#c2263a',8,.5):'')+nameTag(c.u-.25,'هند','قصيرة... وحادة',1500,860,'#e0689a')}]];
const papers=[0,1].map(()=>new THREE.Mesh(new THREE.PlaneGeometry(.17,.2),new THREE.MeshBasicMaterial({color:'#fdf6e2',side:THREE.DoubleSide})));
const paper=i=>papers[i];
S[33]=[
 [0,c=>{camp();badr(0,0,.15,{},(p,u)=>{hugPot(p);p.face=u<.8?em('soft',[0,-1]):em('calm',[0,-1]);p.head=[0,.26,0]});potAt();cam([1.0-c.k*.5,.6,3.6-c.k*.3],[0,1.25,0],38);return nameTag(c.u-.3,'بدر','قد الباب',1500,860,'#ff8a3a')}],
 [.45,c=>{camp();badr(-.4,.2,.7,{},(p,u)=>{const j=seg(.8,1.05,u,'back');p.hL=mix(p.hL,[-.5,.16,.2],j);p.hR=mix(p.hR,[.5,.16,.2],j);p.y=Math.sin(Math.PI*clamp((u-.8)/.45))*.25;p.wL[1]+=p.y;p.wR[1]+=p.y;p.head=u<.8?[.5,.4,0]:[-.4,-.25,0];p.face=u<.8?em('worried',[1,-.8]):em('terror');p.spread=1;p.curl=[0,0]});
   pot(.35,.17,.7,c.u>1?.25:0,1.2);const sh=shadowBlob();add(sh);sh.position.set(.75,.012,.1);sh.scale.set(.9,.5,1);
   cam([.4,2.3,4.4-c.k*.3],[.2,.7,0],42);return slam(c.u-.85,'ظلي!!',1500,300,170,'#fff','#3a2140',-7,1.1)+pop(c.u-1.5,'وما يفكر إلا بالأكل',600,960,60,'#ffd23f')}]];
let _sb;const shadowBlob=()=>_sb||(_sb=(()=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:'#2a1420',transparent:true,opacity:.6,depthWrite:false}));m.rotation.x=-Math.PI/2;return m})());
S[34]=[
 [0,c=>{camp();const on=c.u>1.2;saleh(-.62,0,1.2,{},(p,u)=>{const a=seg(.2,1.1,u);p.hL=mix(p.hL,[-.05,.06,.46],a);p.hR=mix(p.hR,[.12,.06,.46],a);p.head=[0,-.05,0]});
   A(K,u=>{const p=stand(K,.22,.1,-.5,{},u);const chok=u>1.2?kick(u,1.2,.08,4,6):0;p.squash=chok;p.face=u<1.2?em('worried',[-1,.3]):F('tiny','frown',[.3,1,.3,1],[0,-1]);p.collar=on;p.head=[0,u>1.2?-.22:0,0];return p});
   if(on){const n=K.f.neck;const q=add(kCollar);q.position.copy(n).add(V(0,.04,0))}else{const a=handPos(SA,0).lerp(handPos(SA,1),.5);const q=add(kCollar);q.position.copy(a)}
   cam([.2-c.k*.2,1.3,3.1-c.k*.4],[-.15,1.05,0],36);return slam(c.u-1.2,'طق!',1500,300,150,'#fff','#7a4a10',8,.7)}],
 [.6,c=>{camp();saleh(0,0,.05,{},(p,u)=>{p.hL=[-.1,.06,.34];p.point=[1,0];p.curl=[.1,1];p.face=talk(em('stern'),u,.2)});cam([-.35,1.5,2.1],[0,1.45,0],30-c.k*4);return pop(c.u-.25,'قانون واحد',1540,330,100,'#ffd23f')}]];
const kCollar=(()=>{const g=new THREE.Group(),m=R.toonMat('#c89a62');m.side=THREE.DoubleSide;g.add(new THREE.Mesh(new THREE.CylinderGeometry(.16,.175,.13,28,1,true),m));for(const y of[-.065,.065]){const q=R.inked(new THREE.TorusGeometry(y<0?.175:.16,.012,8,36),R.toonMat('#a87c48'),.004);q.rotation.x=Math.PI/2;q.position.y=y;g.add(q)}return g})();
const column=(c,z,o={})=>{saleh(0,z+2.1,o.yaw??0);hind(0,z+1.05,0);A(K,u=>{const p=stand(K,0,z,0,{},u);if(o.k)o.k(p,u);return p});badr(0,z-1.15,0,{},hugPot);potAt();rope([waist(SA),waist(HI),waist(K),waist(BA)],o.sag??.16)};
S[35]=[
 [0,c=>{camp();column(c,-.4,{sag:.28-.22*seg(.3,1,c.u,'out')});cam([4.4-c.k*.8,1.7,1.8],[0,.9,.3],38);return pop(c.u-.2,'صف واحد... بحبل',960,960,76,'#fff')}],
 [.4,c=>{camp();hind(0,0,.25,{},(p,u)=>{const a=seg(0,.35,u,'back');p.hR=mix(p.hR,[.26,-.04,.3],a);p.face=em('stern');p.head=[-.1,0,.05]});const h=handPos(HI,1);scissors(h.add(V(0,.07,.05)),.1+.3*Math.abs(Math.sin(c.u*5)),1.5);rope([V(-1.4,.9,.2),waist(HI),V(1.4,.9,.2)],.1);
   cam([.6,1.05,1.9-c.k*.3],[.1,.95,0],30);return pop(c.u-.3,'اللي يطيح... نقصّ حبله',960,970,70,'#ff6a5a')+flash(c.u-.9,'#fff',.2)}],
 [.75,c=>{camp();column(c,-.4);cam([.9,3.6,4.6],[0,.7,0],40);return stamp(c.u-.1,'وما نلتفت',960,300)}]];
S[36]=[
 [0,c=>{camp();saleh(.75,-.5,-.3,{},(p,u)=>{p.head=[0,-.05,0]});A(K,u=>{const p=col_(stand(K,-.6,.1,1.0,{},u));const w=Math.sin(u*10);p.hL=[-.4,.02+w*.16,.2];p.hR=[.4,.02-w*.16,.2];p.curl=[0,0];p.spread=1;p.face=talk(em('plead'),u,.1,1.8);p.squash=kick(u,.1,.05,3,5);return p});
   cam([-.4,1.25,3.3-c.k*.3],[.05,1.0,-.2],36);return bubble(c.u-.15,460,260,'أختي هنا!',90,-5)}],
 [.5,c=>{camp();saleh(.3,0,.25,{},(p,u)=>{const a=seg(0,.5,u,'back');p.hR=mix(p.hR,[.34,.0,.46],a);cane;p.face=talk(em('stern'),u,.2,1.8)});cam([1.1,1.0,2.4],[.2,1.15,0],36,-.05);return bubble(c.u-.2,470,300,'امش قدام.',96,-3)+pop(c.u-1.2,'(بدون ما يلف)',1500,930,54,'#ffd23f')}]];
const board=(u,walk)=>{let s=`<rect x="160" y="110" width="1600" height="860" rx="40" fill="#5a4438" stroke="#3a2418" stroke-width="18"/>`;
  const house=(x,y)=>`<path d="M${x-55} ${y} v-70 l55 -45 l55 45 v70 z m35 0 v-40 h30 v40" fill="none" stroke="#f4efdc" stroke-width="7" stroke-linejoin="round"/>`;
  s+=house(1480,760)+house(960,780)+house(430,760);
  const x=1480-walk*1050,y=520+Math.sin(walk*22)*10;let m='<path d="M-140 -110 H140 V110 H-140 Z M-140 -50 H40 M80 -50 V50 H-80 M-80 0 H20 M-40 110 V60" fill="none" stroke="#fdfbf0" stroke-width="10" stroke-linecap="round"/>';
  for(const d of[-1,1])m+=`<path d="M${d*60} 112 l${Math.sin(walk*40+d)*40} 70 h${-36}" fill="none" stroke="#fdfbf0" stroke-width="10" stroke-linecap="round"/>`;
  s+=grp(x,y,EZ.back(clamp(u/.4))*1.75,m+`<circle cx="-40" cy="-130" r="0"/>`);return s};
S[37]=[
 [0,c=>{camp();saleh(0,0,0,{},(p,u)=>{p.face=talk(em('stern'),u,.1,1.2)});cam([-.5,1.35,2.6],[0,1.15,0],34);return bubble(c.u-.15,1480,320,'بس اسمعني.',80,4)}],
 [.24,c=>board(c.u,seg(.5,c.d,c.u,'lin'))+pop(c.u-.5,'تقعد في كل بلد... يوم وليلة',960,240,62,'#ffd23f')+pop(c.u-1.6,'وتاخذ شكله',960,930,62,'#fff')]];
const sunDisc=k=>{const y=380+k*330;return `<clipPath id="sk"><rect width="1920" height="470"/></clipPath><g clip-path="url(#sk)"><circle cx="1420" cy="${y}" r="90" fill="#ffd45a"/><circle cx="1420" cy="${y}" r="140" fill="#ffb84a" opacity=".35"/></g>`};
S[38]=[
 [0,c=>c.u<1?board(9,1+c.u*.25)+rect('#5a4438',seg(.2,1,c.u))+pop(c.u,'ومع أول ضوء...',960,540,90,'#ffd23f'):(()=>{camp();saleh(-1.0,0,.55,{},(p,u)=>{const a=seg(0,.5,u,'back');p.hL=mix(p.hL,[-.2,.3,.34],a);p.point=[1,0];p.curl=[.1,1];p.head=[.4,-.28,0]});A(K,u=>col_(stand(K,.5,.1,-.4,{head:[-.5,-.2,0],face:em('worried',[-1,.5])},u)));
   cam([.1,1.1,3.8],[0,1.4,0],42);return rect('#7a2a1a',.12*c.k)+pop(c.u-1.5,'تمشي... باللي فيها',960,950,90,'#ff6a5a')})()]];
S[39]=[
 [0,c=>{camp();khC(0,0,0,{},(p,u)=>{p.head=[0,-.34,0];p.lean=-.06;p.face=em('worried',[0,1]);p.hR=[.2,-.1,.24];p.curl=[.9,.9]});cam([.5,2.4,3.0-c.k*.5],[0,.95,0],36);return pop(c.u-.4,'لو ما لقيت ريم الليلة...',960,190,72,'#fff')}],
 [.55,c=>{camp();khC(-.4,.3,.5,{},(p,u)=>{p.face=em('sad',[1,.4]);p.head=[.3,-.1,0]});const g=1-seg(.3,1.8,c.u);smell([2.2,2.3,-1.4],[-.15,1.15,.45],.18,.026*g+.002,g);cam([0,1.3,3.4],[.3,1.2,0],34);return rect('#0a0a20',.3*c.k)+pop(c.u-.5,'أمك... ما تشوفها أبداً',960,960,70,'#ff8a7a')}]];
S[40]=[
 [0,c=>{camp();saleh(1.9,-1.2,-.5);A(K,u=>{const p=col_(stand(K,-.4,.2,.0,{},u));const a=seg(.3,.9,u,'back'),b=seg(1.3,2.0,u);p.hR=mix(p.hR,[.16,.06,.44],a);p.curl=[.4,.9];p.face=u<.3?em('think'):em('smug',[b,0]);p.head=[0,0,-.1*b];return p});
   const h=handPos(K,1);phone(h.clone().add(V(0,.09,0)),Math.PI*.1*seg(.9,1.8,c.u),.0,1.15);cam([.1,1.2,2.8-c.k*.35],[-.15,1.05,.2],34);return pop(c.u-.9,'كاميرا خلفية!',1450,230,80,'#8ae4ff','#10304a',6)+pop(c.u-1.8,'عبقرية...',560,900,70,'#ffd23f')}]];
S[41]=[
 [0,c=>{const s=camp();s.rise(-.35,1.25,span(c.u,.05,.35,'back')*.95,.06);s.stones.burst(c.u-.05,-.35,1.25,1.2);s.puffs.puff(c.u,[[.05,-1.2,1.25,10,.6],[.08,.5,1.25,10,.6]]);
   const f=clamp((c.u-.1)/.8),px=lerp(-.25,1.7,f),py=lerp(1.2,.42,f)+Math.sin(f*Math.PI)*1.1,pz=lerp(.6,-1.5,f);if(f<1)phone(V(px,py,pz),c.u*11,c.u*14);
   A(K,u=>{const p=col_(stand(K,-.5,.2,.2,{},u));const j=seg(0,.2,u,'back');p.hL=mix(p.hL,[-.4,.06,.2],j);p.hR=mix(p.hR,[.4,.1,.2],j);p.face=em('terror');p.lean=-.16*j;p.spread=1;p.curl=[0,0];return p});
   cam([3.4,1.6,3.6],[0,.9,.1],40,-.06);shake(.05,.14);return slam(c.u-.05,'جدار!',1450,260,180,'#fff','#c2263a',8,1)+(f>=1?slam(c.u-.9,'بلوپ',620,760,110,'#ffd23f','#7a4a10',-9,.8):'')}]];
S[42]=[
 [0,c=>{camp();const a=seg(.5,1.1,c.u,'back');badr(0,0,.1,{},(p,u)=>{p.lean=.28*(1-a)+.04;p.hL=mix([-.16,-.3,.4],[-.3,.0,.4],a);p.hR=mix([.14,-.36,.4],[.2,.08,.46],a);p.curl=[.3,.8];p.face=u<1.3?em('worried',[0,-1]):talk(em('cry',[0,-.6]),u,1.6);p.head=[0,.18,u>1.3?Math.sin(u*5)*.08:0]});
   pot(0,.17,.72,0,1.5);const h=handPos(BA,1);phone(V(h.x,h.y+.04*a,h.z+.02),0,.3,1.2);for(let i=0;i<5;i++){const d=add(drips[i]);const q=(c.u*2+i*.21)%1;d.position.set(h.x+(rn(i)-.5)*.1,h.y-q*.5,h.z+.03);d.visible=c.u>.9}
   cam([.3,1.35,3.5-c.k*.5],[0,1.05,.2],36);return bubble(c.u-1.7,1480,300,'مرقتي!!',100,5)}]];
const drips=[...Array(5)].map(()=>R.ball(.018,R.toonMat('#d9a23a'),1,1.5,1,.003,8));
// ---------------- level 4: the bridge at sunset
const br=()=>use('bridge');
const line4=(c,z0,o={})=>{const sp=o.sp??.62,mv=(ch,x,dz,ex={})=>u=>{const p=col_(move(ch,[x,0],[x,1000],z0+dz+sp*u,{S:ch===K?.36:undefined,em:ex.em||'worried'},u+dz));if(ex.f)ex.f(p,u);return p};
  A(SA,mv(SA,0,2.5,{em:'stern',f:p=>{p.hR=[SA.o.bodyR[0]+.14,-.26,.18];p.lean=.2}}));cane(SA);A(HI,mv(HI,0,1.3,{em:'stern',f:o.hind}));if(o.k!==false)A(K,mv(K,0,.0,{f:o.k}));if(o.badr!==false){A(BA,mv(BA,0,-1.4,{f:p=>hugPot(p)}));potAt()}
  rope([waist(SA),waist(HI),...(o.k!==false?[waist(K)]:[]),...(o.badr!==false?[waist(BA)]:[])],.08)};
S[43]=[
 [0,c=>{br();line4(c,6);cam([6.2-c.k*1.2,-.4+c.k*.5,4.5+c.k*3],[0,.9,8.5],44);return pop(c.u-.3,'(هشششش...)',1500,220,60,'#fff')}],
 [.6,c=>{br();line4(c,8);const z=8+.62*c.u;cam([.35,3.6-c.k*.4,z-4.6],[0,.3,z+3],46);return''}]];
S[44]=[
 [0,c=>{br();const stop=Math.min(c.u,.8);A(K,u=>{const p=col_(move(K,[0,0],[0,1000],25.4+.6*Math.min(u,.8),{S:.36,em:'surprised'},u));if(u>.8){Object.assign(p,{wL:p.wL,wR:p.wR})}p.head=[0,-.12*seg(.8,1.2,u),0];return p});
   cam([.9,1.35,23.6],[0,1.15,28],34-c.k*8);return pop(c.u-1,'باب أزرق...',470,300,90,'#8ac8ff','#0a2a5a',-4)+pop(c.u-c.d*.55,'زي باب الخباز!',480,440,60,'#fff')}],
 [.6,c=>{br();const push=seg(.15,.45,c.u,'out');A(K,u=>{const p=col_(stand(K,0,14+.22*push,0,{},u));p.lean=.25*push*(1-seg(.6,1.2,u));p.face=em('surprised');return p});hind(0,13.35,0,{},(p)=>{p.hR=[.08,.0,.5*push+.2];p.hL=[-.08,.0,.5*push+.2];p.curl=[0,0]});badr(0,12.2,0,{},hugPot);potAt();
   cam([2.5,1.3,14.2],[0,.95,13.7],38);return slam(c.u-.15,'امش!',1500,270,140,'#fff','#7a1a4a',7,.7)}]];
const dangle=(u,rise=0)=>{const k=clamp(u/.35),p=col_(stand(BA,-1.28,10,Math.PI/2,{},u)),y=lerp(0,-1.68,EZ.in(k))+rise*1.68;p.y=y;p.x=lerp(-.25,-1.28,k)+rise*.9;const sw=Math.sin(u*5)*.1*(1-rise);
  p.wL=[p.x-.1-sw,y+.06,10-.16,Math.PI/2];p.wR=[p.x-.1+sw,y+.14,10+.18,Math.PI/2];p.hL=[-.22,.42,.36];p.hR=[.22,.42,.36];p.curl=[.9,.9];p.head=[sw,-.5,0];p.face=talk(em('terror'),u,.5);p.tip=[.8,.6];return p};
const slipScene=(c,o={})=>{br();A(BA,u=>dangle(u+(o.off||0)),{shadow:false});A(K,u=>{const p=col_(stand(K,0,10.95,0,{},u));const t=seg(.2,.5,u+(o.off||0));p.lean=-.22*t;p.hip-=.08*t;p.twist=0;p.hL=[-.1,-.16,.34];p.hR=[.1,-.16,.34];p.curl=[1,1];p.face=o.kf||em('strain');if(o.k)o.k(p,u);return p});
  hind(0,12.2,0,{},o.h);saleh(0,13.4,0,{},o.s);rope([waist(SA),waist(HI),waist(K),BA.f.chest.clone()],.02)};
S[45]=[
 [0,c=>{br();const z=10;A(BA,u=>{const k=seg(0,.5,u,'in'),p=dangle(Math.max(0,u-.15));if(u<.15){return col_(stand(BA,-.25,z,0,{face:em('terror')},u))}return p},{shadow:false});pot(-.9-c.u*.5,Math.max(-5,1-c.u*c.u*3),10.6,c.u*4,1.2);
   A(K,u=>col_(stand(K,0,10.95,0,{face:em('surprised')},u)));hind(0,12.2,0);saleh(0,13.4,0);rope([waist(SA),waist(HI),waist(K),BA.f.chest.clone()],.05);cam([-3.2,1.1,13],[-.5,.4,10.5],44,.1);shake(.15,.14);return slam(c.u-.1,'آآآآ!',470,280,180,'#fff','#c2263a',-8,1.2)+speed(c.t,.5)}],
 [.34,c=>{slipScene(c,{off:.6});cam([-3.4,-1.0+c.k*.3,10.2],[-.4,.2,10.3],42,-.06);return pop(c.u-.2,'الحبل!',1500,300,90,'#ffd23f')}],
 [.68,c=>{slipScene(c,{off:1.6});cam([-2.1,1.0,9.0],[-.8,.12,10.05],32);return bubble(c.u-.1,1420,260,'لا تخلوني!',90,4)}]];
S[46]=[
 [0,c=>{br();saleh(0,13.4,0,{},(p,u)=>{const q=Math.sin(u*38)*.012;p.face=talk(F('open','grit',[-.2,.9,-.2,.9]),u,.6,2.4);p.face.mouth=p.face.mouth.map((v,i)=>i==1?v+q*3:v);p.head=[q*.6,0,0]});hind(0,12.2,0);A(BA,u=>dangle(u+2),{shadow:false});
   cam([.25,1.55,15.5-c.k*.3],[0,1.42,13.4],26);return pop(c.u-.9,'قصّي... يا هند.',960,200,100,'#ff6a5a')}],
 [.6,c=>{br();hind(0,12.2,0,{},(p,u)=>{const a=seg(0,.6,u,'back');p.hR=mix(p.hR,[.2,-.02,.3],a);p.face=em('worried',[0,-.5])});const h=handPos(HI,1);scissors(h.add(V(.02,.08,.04)),.45-.2*c.k,1.5);A(K,u=>col_(stand(K,0,10.95,0,{face:em('terror'),lean:-.2},u)));rope([waist(HI),waist(K),V(-1,.1,10)],.02);
   cam([1.5,1.25,13.6],[.1,.85,12.2],32);return''}]];
S[47]=[
 [0,c=>{slipScene(c,{off:3,kf:talk(em('angry'),c.u*1.2,0,1.2),k:(p,u)=>{p.head=[0,-.1,0]}});cam([1.6,1.0,12.0],[0,.9,10.95],36);return slam(c.u,'لا!',470,290,230,'#fff','#c2263a',-9,.9)}],
 [.3,c=>{br();const grip=seg(0,.3,c.u);A(K,u=>turn(K,0,10.95,0,-Math.PI/2,seg(.35,1.9,u),{face:em('brave'),hR:[.12,-.14,.38]},u));
   if(c.u>.25){const q=add(kCollar);const f=c.u-.25;q.position.set(K.f.neck.x+.2+f*.5,K.f.neck.y+.1+f*1.2-f*f*2.5,K.f.neck.z);q.rotation.z=f*6}
   A(BA,u=>dangle(u+3.5),{shadow:false});rope([handPos(K,1),BA.f.chest.clone()],.03);cam([2.6,2.2,13.6],[-.2,.75,10.8],38);return (c.u<.9?slam(c.u-.25,'طق!',1450,280,130,'#ffd23f','#7a4a10',8,.5):'')+pop(c.u-1.2,'بجسمك كله',960,970,80,'#fff')}]];
const pullBadr=(c,off,rise)=>{br();A(BA,u=>dangle(u+off,rise(u)),{shadow:false});A(K,u=>{const r=rise(u),p=stand(K,-.38+.6*seg(0,1,r,'lin'),10.95,-Math.PI/2,{},u);p.lean=-.35;p.hip-=.12;p.hL=[-.08,-.18,.4];p.hR=[.08,-.18,.4];p.curl=[1,1];p.wL=[p.x-.28,0,10.75,-1.57];p.wR=[p.x+.08,0,11.18,-1.57];p.face=r<.9?em('strain'):em('surprised');return p});
  rope([handPos(K,1),BA.f.chest.clone()],.0)};
const ember=(c,g)=>{br();};
S[48]=[
 [0,c=>{pullBadr(c,4,()=>0);const s=P.bridge;const o=seg(.3,1.6,c.u);s.light_(8.6,o);cam([.9,2.0-c.k*.3,13.2],[-.6,.5,9.4],36);return''}],
 [.52,c=>{pullBadr(c,5,()=>0);P.bridge.light_(8.6,1.1);cam([.75,1.9,12.6],[.15,.9,8.6],34-c.k*6);smell([.3,1.2,8.6],[-.4,1.2,11.2],.14,.018,seg(0,1.4,c.u));return pop(c.u-.5,'ريحة خبز...',1450,240,80,'#ffd23f')}]];
S[49]=[
 [0,c=>{pullBadr(c,6,u=>seg(.4,c.d*.9,u,'lin')*.55);P.bridge.light_(8.6,1.1);K.head.group.scale.multiplyScalar(1);cam([-2.6,1.0,12.4],[-.6,.6,10.9],30);return rect('#ff3020',.08+.05*Math.sin(c.u*9))+pop(c.u-.5,AR(150)+' كيلو!',470,260,110,'#fff','#c2263a',-6)}],
 [.55,c=>{br();const a=seg(0,.45,c.u,'in');A(K,u=>{const p=stand(K,0,10.9,-Math.PI/2,{},u);p.lean=-1.4*a;p.hip=lerp(.5,.17,a);p.wL=[.35,.1*a,10.75,-1.57];p.wR=[.35,.16*a,11.1,-1.57];p.tip=[-1*a,-1.2*a];p.hL=[-.4,-.1,.1];p.hR=[.4,-.1,.1];p.head=[0,.5*a,0];p.face=u<.5?em('terror'):em('strain');return p});
   A(BA,u=>{const b=seg(0,.5,u,'in'),p=col_(stand(BA,-.55+.35*b,10.9,Math.PI/2,{},u));p.lean=1.2*b;p.hip=lerp(1.0,.5,b);p.y=(1-b)*.5;p.wL=[-1.0,.1*b,10.7,1.57];p.wR=[-1.0,.18*b,11.15,1.57];p.tip=[1.1*b,1.2*b];p.hL=[-.4,-.2,.4];p.hR=[.4,-.2,.4];p.head=[0,-.7*b,0];p.face=u<.6?em('terror'):em('soft');return p},{shadow:false});
   cam([.4,2.6,14.0],[-.2,.35,10.9],38);shake(.46,.14);return slam(c.u-.45,'دُب!',1480,300,160,'#fff','#7a4a10',8,.8)}]];
S[50]=[
 [0,c=>{br();const a=seg(1.0,2.0,c.u);hind(0,12.2,-.25,{},(p,u)=>{p.hR=mix([.2,-.02,.32],[.14,-.36,.08],a);p.face=u<.9?em('calm',[.4,-.9]):u<2.4?em('calm',[-.6,0]):em('soft',[-.4,0]);p.head=[-.15*seg(2.0,2.6,u),u<1?.18:0,.05]});
   const h=handPos(HI,1);if(a<.95)scissors(h.add(V(0,.05*(1-a),.03)),.25*(1-a),1.5);cam([-.8+c.k*.4,1.1,14.3-c.k*.4],[0,.9,12.2],30);return pop(c.u-2.2,'...',1350,300,140,'#fff')}]];
S[51]=[
 [0,c=>{br();const s=P.bridge;s.light_(8.6,1-seg(.4,1.0,c.u));s.stones.burst(c.u-.6,0,9.5,1.4);const q=(ch,z,yaw)=>A(ch,u=>col_(stand(ch,0,z,yaw,{face:em('surprised'),sway:Math.sin(u*22)*.04},u)));q(K,11,.3);q(HI,12.2,.1);q(SA,13.4,0);cane(SA);
   cam([.6,2.0,7.4],[0,.9,11.5],46,Math.sin(c.u*13)*.02);shake(.5,.18);shake(1.2,.14);return rect('#200010',.35*seg(.5,1.2,c.u))+slam(c.u-.5,'ززززز',960,250,170,'#c8ff8a','#0a3a1a',0,1.5)}]];
// ---------------- level 5: the creeping wave at night
const zahf=(z,o={})=>{const s=use('zahf');s.litter(F_.t,z,o.c||{x:0,y:1,z});if(o.glow!==false)s.exitGlow(z+26,2);if(o.wave!=null)s.waveAt(z-o.wave,F_.t);return s};
const runC=(ch,x,z0,sp=2.6,ex={})=>u=>{const p=move(ch,[x,0],[x,1000],z0+sp*u,{run:true,em:ex.em||'terror',S:ch===K?.6:ch===HI?.45:undefined},u+x);if(ex.f)ex.f(p,u);return p};
const pack=(c,z,o={})=>{const t0=z-2.6*c.u;A(SA,runC(SA,-.85,t0+1.6,2.6,{f:p=>{p.hR=[.34,-.1,.25];p.collar=true}}),{wind:.02});cane(SA,1,.25);A(HI,runC(HI,-.15,t0+1.0,2.6,{em:'determined',f:p=>{p.collar=true;p.hL=[-.4,.0,.35]}}),{wind:.02});
  A(BA,runC(BA,1.15,t0+.1,2.6,{f:(p,u)=>{p.collar=true;if(o.pot!==false){p.hL=[-.2,-.02,-.1];p.head=[-.5,0,0];p.face=talk(em('cry',[-1,0]),u)}}}),{wind:.02});rope([waist(SA),waist(HI),waist(BA)],.18)};
S[52]=[
 [0,c=>{const z=10+c.u*1.2;const s=zahf(z+6,{wave:undefined});s.waveAt(z,F_.t);s.stones.burst(c.u-.5,0,z,2);cam([1.6-c.k*.8,.55,z+6-c.k*1.2],[0,1.4,z],46,.06-c.k*.06);shake(.4,.12);return slam(c.u-.25,'الزحف!',1500,260,180,'#d8c8ff','#2a0a5a',-7,1.6)+speed(c.t,.3)}]];
S[53]=[
 [0,c=>{const z=20+2.6*c.u;zahf(z,{wave:5.2});pack(c,z);cam([.4-c.k*.5,1.5,z+5.4-c.k],[0,1.0,z],42);return slam(c.u-.1,'اركض!',1540,240,180)+speed(c.t,.4)}],
 [.55,c=>{const z=34+2.6*c.u;zahf(z,{wave:4.4});pack(c,z,{pot:true});const r=c.u*5;pot(.9+Math.sin(r*.4)*.3,.22+Math.abs(Math.sin(r))*.18,z-1.7-c.u*.5,r*1.6,1.3);cam([-1.7,.5,z-.2],[.6,.8,z-1],46,-.08);return bubble(c.u-.2,470,260,'القدر!!',100,-6)}]];
S[54]=[
 [0,c=>{const s=zahf(60,{glow:false});const q=c.u*1.6,mv=i=>{const ph=(q+i*.5)%2;return clamp(ph<1?ph*3:1-(ph-1)*3+0,0,1)};
   [[0,-1.0,58],[1,1.0,61],[2,-1.0,64],[3,1.0,67]].forEach(([i,x,z])=>s.slab(i,x+(x<0?1:-1)*(EZ.io(mv(i))*1.6)+(x<0?-.2:.2),z,0));
   const runD=(ch,x,dz,sp)=>A(ch,u=>{const p=move(ch,[x,0],[x+Math.sin(u*3+dz)*.9,40],55+dz+sp*u-0,{run:true,em:'terror',S:.5},u);p.z=55+dz+sp*u;return move(ch,[x,0],[x,1000],55+dz+sp*u,{run:true,em:'terror',S:.5},u)});
   runD(K,-.5,2.5,1.6);runD(HI,.5,1.6,1.6);runD(SA,-.2,.4,1.6);runD(BA,.5,-.6,1.6);P.zahf.slabs.forEach(b=>b.scale.y=.3);cam([0,4.4,52.2+c.u*1.6],[0,.2,56.7+c.u*1.6],46);F_.filter='brightness(1.9) saturate(1.1)';let sdots='';return slam(c.u-.9,'تك!',330,300,120,'#d8c8ff','#2a0a5a',-9,.5)+slam(c.u-2,'تاك!',1600,700,120,'#d8c8ff','#2a0a5a',9,.5)}]];
const dodge=(mode)=>u=>{const z=80+2.9*u;const p=move(K,[0,0],[0,1000],z,{run:true,S:.6,em:'determined'},u);return p};
S[55]=[
 [0,c=>{const k=c.u/c.d;const sp=2.9,z=80+sp*c.u;const s=zahf(z,{wave:4});const x=Math.sin(clamp(c.u/1.4)*Math.PI*2)*.75;s.slab(0,-1.2,82.5,0);s.slab(1,1.25,85.5,0);
   A(K,u=>{const xx=Math.sin(clamp(u/1.4)*Math.PI*2)*.75;const p=move(K,[xx,0],[xx,1000],80+sp*u,{run:true,S:.6,em:'determined'},u);p.side=-Math.cos(clamp(u/1.4)*Math.PI*2)*.22;return p},{wind:.03});
   cam([x*.4,1.2,z+3.6],[x*.6,.8,z],42,-x*.08);return (c.u<.7?pop(c.u,'يمين!',1500,300,120,'#fff'):c.u<1.4?pop(c.u-.7,'يسار!',430,300,120,'#fff'):'')+speed(c.t,.35)}],
 [.52,c=>{const z=90+2.4*c.u;zahf(z,{wave:4.5});const jumpAt=c.d*.55;A(K,u=>{const zz=90+2.4*u,slide=seg(0,.25,u)*(1-seg(jumpAt-.4,jumpAt-.15,u)),j=clamp((u-jumpAt)/.5);const p=move(K,[0,0],[0,1000],zz,{run:true,S:.6,em:'determined'},u);
     if(slide>0){p.hip=lerp(p.hip,.2,slide);p.lean=lerp(p.lean,-.75,slide);p.wL=mix(p.wL,[-.14,.05,zz+.62,0],slide);p.wR=mix(p.wR,[.16,.1,zz+.25,0],slide);p.hL=mix(p.hL,[-.4,-.3,-.2],slide);p.tip=[-.9*slide,0]}
     if(j>0&&j<1){const h=Math.sin(Math.PI*j)*.6;p.y=h;p.wL=[-.12,h+.18,zz+.2,0];p.wR=[.12,h+.04,zz-.25,0];p.hL=[-.42,.1,.1];p.hR=[.42,.1,.1];p.face=em('terror')}return p},{wind:.03});
   const q=add(branch);q.position.set(0,1.05,90+2.4*.55);const r=add(rockBig);r.position.set(0,.22,90+2.4*(jumpAt+.25));cam([1.15,.72,z+2.7],[0,.66,z+.2],46);return (c.u<1.2?pop(c.u-.1,'تحت!',1450,240,100,'#fff'):pop(c.u-jumpAt,'فوق!',1450,240,100,'#ffd23f'))+speed(c.t,.35)}]];
const branch=(()=>{const g=new THREE.Group(),wood=R.toonMat('#5a3c28'),Y=new THREE.Vector3(0,1,0);
  const limb=(a,b,r0,r1)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),m=R.inked(new THREE.CylinderGeometry(r1,r0,d.length(),8),wood,.008);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(Y,d.normalize());g.add(m)};
  const pts=[[-2.3,.02,0],[-1.2,-.06,.05],[-.1,.04,-.03],[1,-.03,.06],[2.3,.08,0]];for(let i=0;i<4;i++)limb(pts[i],pts[i+1],.13-i*.015,.115-i*.015);
  for(let i=0;i<11;i++){const x=-2+i*.4,up=i%3==0?-1:1,end=[x+.22,up*(.2+(i%4)*.05),(i%2-.5)*.4];limb([x,0,0],end,.035,.012);
    for(let j=0;j<6;j++){const l=R.ball(.065,R.toonMat((i+j)%2?'#2f6a48':'#4a8a58'),1.5,.3,.8,.004,8);l.position.set(end[0]+Math.cos(j*2.1)*.1,end[1]+Math.sin(j*1.7)*.07,end[2]+Math.sin(j*2.1)*.1);l.rotation.set(j*.7,j*2.1,j*.5-.9);g.add(l)}}return g})();
const rockBig=(()=>{const g=new THREE.Group();[[0,0,0,.3,1.6,.8],[.48,-.06,.08,.2,1.1,.9],[-.46,-.09,-.06,.16,1.2,.8]].forEach(([x,y,z,r,sx,sy],i)=>{const q=R.inked(new THREE.DodecahedronGeometry(r),R.toonMat(i?'#5a4c7c':'#6a5a90'),.012);q.position.set(x,y,z);q.scale.set(sx,sy,1);q.rotation.set(.3*i,1.1*i,.25);g.add(q)});return g})();
S[56]=[
 [0,c=>{const z=100+2.4*c.u;const s=zahf(z,{wave:lerp(2.6,1.25,c.k)});A(K,runC(K,0,100,2.4,{em:'terror',f:p=>{}}),{wind:.04});cam([1.15,.28,z+.5],[0,.22,z-.2],40,.08);shake(.2,.05);return pop(c.u-.5,'عند الكعب!',1450,260,80,'#ff8a7a')}],
 [.45,c=>{const z=108+2.4*c.u;zahf(z,{wave:1.8});A(K,runC(K,0,108,2.4,{f:(p,u)=>{p.face=F('wide','grit',[.9,1.1,.9,1.1],[Math.sin(u*2.2)>0?-1:0,0]);p.head=[Math.sin(u*38)*.015,-.1,0]}}),{wind:.04});cam([.1,1.05,z+2.0-c.k*.3],[0,1.12,z],30);return pop(c.u-.4,'تلتفت تشوف قد وش قرب؟',960,950,72,'#fff')}]];
S[57]=[
 [0,c=>{const z=114+2.4*c.u;zahf(z,{wave:2.6});A(K,runC(K,0,114,2.4,{f:(p,u)=>{const a=seg(.5,.9,u,'back');p.face=mix(F('open','closed',[0,0,0,0],[0,0]),F('half','smirk',[1.4,-.3,-.4,0],[-1,0]),a);p.face.brow=[0,0,1.4*a,-.3*a];p.head=[0,-.04,-.1*a]}}),{wind:.03});
   cam([-.3,1.18,z+1.55],[0,1.16,z],28-c.k*5);return pop(c.u-1,'لو اللفتة... تبني جدار؟',960,930,70,'#ffd23f')+pop(c.u-1.4,'!',1400,330,220,'#ffd23f','#3a2140',8)}]];
const wallBehind=(s,c,k,wz,at)=>{s.crack(k,wz,span(c.u,at,at+.12,'out'));s.rise(k,wz,span(c.u,at+.08,at+.38,'back'));s.stones.burst(c.u-at-.08,0,wz,1.4)};
S[58]=[
 [0,c=>{const z=124+2.4*c.u,wz=124+2.4*.6-1.7;const s=zahf(z,{wave:undefined});s.waveAt(Math.min(z-2.4,wz-.9),F_.t);wallBehind(s,c,0,wz,.75);A(K,runC(K,0,124,2.4,{f:(p,u)=>{glance(p,seg(.25,.6,u,'out')*(1-seg(1.3,1.7,u))*1.0,-1);p.face=u<.8?em('determined',[-1,0]):em('smug')}}),{wind:.03});
   cam([-1.6,1.3,z+2.4],[0,.95,z-.9],40);shake(1.1,.14);return slam(c.u-.9,'بووم!',1480,240,200,'#fff','#5a2ac2',8,1.2)+(c.u<.8?pop(c.u-.1,'عمداً!',430,300,110,'#ffd23f'):'')}],
 [.6,c=>{const wz=140;const s=zahf(wz+3,{glow:true});s.rise(0,wz,1.05);s.waveAt(wz-lerp(3,.55,seg(0,.5,c.u,'in')),F_.t);s.stones.burst(c.u-.5,0,wz+.4,2);cam([1.7,2.4,wz-6+c.k],[0,1.1,wz],46);shake(.5,.18);return slam(c.u-.5,'طراخ!',1450,300,150,'#fff','#c2263a',-8,.8)}]];
S[59]=[
 [0,c=>{const z=150+2.8*c.u;const s=zahf(z,{});const beat=c.d/3.2;let g=0,n=0;for(let i=0;i<3;i++){const a=.2+i*beat;if(c.u>a){n++;s.rise(i,150+2.8*a-1.7,span(c.u,a+.08,a+.35,'back'));s.crack(i,150+2.8*a-1.7,1)}g+=span(c.u,a-.16,a,'out')*(1-span(c.u,a+.25,a+.5))}
   A(K,runC(K,0,150,2.8,{f:p=>{glance(p,clamp(g),-1);p.face=g>.2?em('determined',[-1,0]):em('smug')}}),{wind:.03});cam([-1.5+c.k*.4,2.0,z+4.2],[0,.9,z-1.5],44);
   for(let i=0;i<3;i++)shake(.4+i*beat,.1);let o='';for(let i=0;i<3;i++){o+=slam(c.u-.2-i*beat,'لمحة!',1520,240+i*10,110,'#fff','#3a2a8a',-8,.3)+slam(c.u-.5-i*beat,'بووم!',420,340,150,'#ffe14a','#7a0f22',8,.35)}
   return o+grp(960,930,1+kick(c.u,.35+Math.max(0,n-1)*beat,.2,4,9),`<rect x="-230" y="-80" width="460" height="150" rx="24" fill="#1b1430" opacity=".9" stroke="#d8c8ff" stroke-width="7"/>`+txt(0,34,'الجدران: '+AR(n),86,'#fff',0))}]];
S[60]=[
 [0,c=>{const z=170+2.4*c.u,at=c.d*.35,wz=170+2.4*at-.75;const s=zahf(z,{wave:undefined});const potZ=wz-.8;A(BA,runC(BA,0,170,2.4,{em:'determined',f:(p,u)=>{p.collar=false;const g=seg(at-.5,at-.1,u,'out');p.head=[-1.4*g,0,0];p.twist=-.35*g;p.face=u<at?em('smug',[-g,0]):talk(em('cry',[-1,0]),u);
       if(u>at+.4){p.hR=[.5,.25+Math.sin(u*9)*.08,.1];p.curl=[.4,0]}}}),{wind:.02});wallBehind(s,c,0,wz,at);if(c.u<at+.1)pot(-.2,.5+Math.abs(Math.sin(c.u*8))*.06,170+2.4*c.u-1.0,0,1.3);
   cam([-2.1,1.9,z+2.6],[0,1.0,z-.8],44);shake(at+.1,.14);return slam(c.u-at-.08,'بووم',1500,240,160,'#fff','#c2263a',8,.8)+bubble(c.u-at-.8,470,260,'وداعاً يا قدري...',68,-5)}]];
S[61]=[
 [0,c=>{const wz=190;const s=zahf(wz+4,{glow:false});s.rise(0,wz,1.05);s.rise(1,wz-2.4,.9);s.rise(2,wz-4.8,.8);A(K,u=>stand(K,0,wz+1.0,Math.PI,{face:em('surprised'),head:[0,-.15,0]},u));
   const g=1-seg(.5,1.6,c.u);smell([.6,3.4,wz-6],[0,1.2,wz+.7],.2,.035*g+.002,.2+.8*g);cam([1.4,2.8,wz+4.6],[-.1,1.1,wz-.5],42);return pop(c.u-1.5,'أبعد عن البيت...',960,940,76,'#b8a8ff')}]];
export default S;
