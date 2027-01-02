// level 6 (fountain), 7 (the narrow gap), 8 (Saud), ending and outro
import * as R from './common.js';
import {textTex,decal,canvasTex} from './sets.js';
const {THREE,V,clamp,lerp,span,kick,EZ,kf,mix,K,G,SA,SU,HI,BA,MU,BK,BO,B2,TN,CAT,KIT,P,F_,use,A,cam,shake,view,cat,add,kite,phone,handPos,waist,rope,cane,scissors,pot,kidShoe,bread,smell,ledge,rock,
  stand,move,sit,kneel,turn,glance,em,talk,blink,F,txt,grp,rect,slam,pop,speed,bubble,stamp,nameTag,chalk,flash,zzz,AR,L,T,seg,rn,toonMat,inked,ball,clock}=R;
const S={};
const raise=(p,h)=>{p.y=(p.y||0)+h;p.wL=[p.wL[0],p.wL[1]+h,p.wL[2],p.wL[3]];p.wR=[p.wR[0],p.wR[1]+h,p.wR[2],p.wR[3]];return p};
const who=(ch,x,z,yaw,o={},mod,opt)=>A(ch,u=>{const p=stand(ch,x,z,yaw,{},u);Object.assign(p,o);if(mod)mod(p,u);return p},opt);
const fount=(cx=960,cy=620,s=1.25)=>{use('fount');view(cx,cy,s)};
// Reem asleep on the fountain ledge
const LX=.35,LZ=-.2;
const reemAsleep=(withKite=true)=>{ledge(LX,LZ);const br=Math.sin(F_.t*2.2);A(G,u=>{const p=stand(G,0,0,0,{},u);p.hip=.38;p.knees=.5;p.wL=[-.1,.08,.14,-.2];p.wR=[.08,.02,-.02,.2];p.tip=[.5,.3];p.hL=[-.16,-.12,.22];p.hR=[.06,-.1,.24+br*.006];p.curl=[.4,.6];p.head=[.1,.1,-.15];p.face=em('sleep');p.squash=br*.015;return p},{shadow:false});
  const g=G.group;g.position.set(LX+.58,.6,LZ);g.rotation.z=1.45;F_.S.sh.add(LX,LZ+.02,1.8,.7,.5,.006);if(withKite){const h=V(LX-.25,.74,LZ+.25);kite(LX+.35+Math.sin(F_.t*1.3)*.08,1.65+Math.sin(F_.t*1.9)*.06,LZ-.1,{s:.7,hand:h})}};
const group4=(x0,z,o={})=>{who(SA,x0,z,-.5,{},(p)=>{p.lean=.2});cane(SA);who(HI,x0+.9,z-.2,-.6);who(BA,x0+1.9,z-.6,-.6,{},o.badr)};
// ---- level 6
S[62]=[
 [0,c=>{fount(lerp(700,1100,c.k),600,1.12);const a=seg(0,c.d*.7,c.u,'lin');A(K,u=>move(K,[3.4,.6],[1.5,-.2],Math.min(u,c.d*.7)*.75,{S:.36,em:'surprised'},u));A(SA,u=>move(SA,[4.4,0],[2.5,-.8],Math.min(u,c.d*.7)*.7,{S:.3},u));cane(SA);
   return pop(c.u-.3,'وقف الزحف...',1500,230,80,'#cfe4ff')}],
 [.55,c=>{fount(440,560,1.9+c.k*.25);A(K,u=>{const p=stand(K,-2.1,-.6,.3,{},u);p.head=[0,-.25,0];p.face=em('surprised',[0,1]);return p});return pop(c.u-.3,'نفس نافورة حارتكم!',1330,860,70,'#ffd23f')}]];
S[63]=[
 [0,c=>{fount(960,700,1.5+c.k*.35);reemAsleep();return zzz(c.t,600,560)+pop(c.u-.3,'ريم...',1450,300,100,'#ffd23f')}],
 [.6,c=>{fount(960,560,1.75);reemAsleep();const h=V(LX-.25,.74,LZ+.25);cam;view(1000+c.k*40,690,3.0);return pop(c.u-.2,'الخيط على إصبعها',960,960,64,'#fff')}]];
const hug=(c,o={})=>{A(K,u=>{const p=kneel(K,-.22,.05,Math.PI/2,{},u);const a=seg(.1,.6,u);p.hL=mix(p.hL,[-.14,-.12,.42],a);p.hR=mix(p.hR,[.14,-.16,.42],a);p.curl=[.5,.5];p.lean=.2;if(o.k)o.k(p,u);return p});
  A(G,u=>{const p=stand(G,.33,.05,-Math.PI/2,{},u);p.hL=[-.16,.02,.24];p.hR=[.16,.02,.24];p.lean=.12;p.curl=[.6,.6];if(o.g)o.g(p,u);return p})};
S[64]=[
 [0,c=>{fount(960,660,1.9);hug(c,{k:p=>{p.face=em('soft');p.head=[0,.2,.1]},g:p=>{p.face=F('shut','smile',[.4,.8,.4,.8]);p.head=[.4,.05,.25]}});return bubble(0-1,0,0,'')}],
 [.45,c=>{fount(960,640,2.2);hug(c,{k:(p,u)=>{const a=seg(1.0,1.3,u);p.face=a<.5?em('soft'):F('wide','closed',[.4,1.3,.4,1.3]);p.squash=kick(u,1.15,.05,3,6);p.head=[-.35*a,.1,0]},g:(p,u)=>{p.head=[-.35,-.22,0];p.face=talk(F('sad','open',[.3,1.2,.3,1.2]),u,.1,2.2);p.lean=-.08}});
   cam;const drop=(c.u%1.4)/1.4;return bubble(c.u-.15,1420,240,'ناديتك واجد...',72,4)+bubble(c.u-1.1,470,240,'وما لفيت.',84,-4)+rect('#06103a',.15)}]];
S[65]=[
 [0,c=>{fount(960,660,1.8);A(K,u=>{const d=seg(.1,.9,u);const p=d>=1?kneel(K,-.3,.05,Math.PI/2,{},u):stand(K,-.3,.05,Math.PI/2,{},u);if(d<1){const q=kneel(K,-.3,.05,Math.PI/2,{},u);p.hip=lerp(p.hip,q.hip,d);p.wL=mix(p.wL,q.wL,d);p.wR=mix(p.wR,q.wR,d)}p.hL=mix(p.hL,[-.12,-.06,.44],seg(.9,1.4,u));p.hR=mix(p.hR,[.12,-.06,.44],seg(.9,1.4,u));p.face=em('worried');p.head=[0,.1,.08];return p});
   who(G,.33,.05,-Math.PI/2,{face:em('sad')});return pop(c.u-.4,'آسف.',480,300,130,'#ffd23f')}],
 [.55,c=>{fount(960,640,2.5+c.k*.2);hug(c,{k:p=>{p.face=F('open','smile',[.2,1,.2,1]);p.head=[0,.05,0];p.hL=[-.15,-.05,.4];p.hR=[.15,-.05,.4]},g:(p,u)=>{p.face=u>1.0?F('happy','smile',[.5,.5,.5,.5]):F('sad','closed',[.2,1.2,.2,1.2]);p.hL=[-.24,-.34,.06];p.hR=[.24,-.34,.06];p.lean=0}});return pop(c.u-.2,'(ما قلتش: بعدين)',960,950,58,'#fff')}]];
const saSit=(c,mod)=>{ledge(1.75,-.9,.9);who(SA,1.75,-.72,-.35,{},undefined,{shadow:false});A(SA,u=>{const p=sit(SA,1.75,-.74,-.35,.42,{},u);p.lean=.14;p.hR=[.2,-.28,.34];p.curl=[.5,1];p.face=blink(em('sad'),u);if(mod)mod(p,u);return p});cane(SA)};
S[66]=[
 [0,c=>{fount(1230,640,1.7+c.k*.3);A(K,u=>sit(K,.2,-.5,.75,.32,{face:em('listen',[1,0])},u));ledge(.2,-.6,.6);saSit(c,(p,u)=>{p.head=[0,.34,0];p.face=talk(em('sad',[0,-1]),u,1.2,4)});return pop(c.u-c.d*.45,'أخو... اسمه سعود',600,250,80,'#cfe4ff')}],
 [.6,c=>{fount(1300,600,3.0);saSit(c,(p,u)=>{p.head=[-.2,.14,0];p.face=talk(em('sad',[-.5,-.3]),u,0,1.5)});const gl=Math.max(0,1-Math.abs(c.u-.8)*4);return gl>0?`<path d="M1000 470 l14 40 l40 14 l-40 14 l-14 40 l-14 -40 l-40 -14 l40 -14z" fill="#fff" opacity="${gl}"/>`:''}]];
// ---- the memory, drawn in ink: two boys
const memory=()=>{const s=use('green');F_.filter='sepia(.8) saturate(.75) contrast(1.35) brightness(.82)';return s};
const young=(u,o={})=>{};
const ink=c=>`<rect x="26" y="26" width="1868" height="1028" rx="60" fill="none" stroke="#f4e4c0" stroke-width="44"/>`+rect('#7a5a30',.08)+flash(c.u,'#f4e4c0',.4);
const big=(fn,opt)=>A(B2,fn,opt),small=(fn,opt)=>A(BO,fn,opt);
S[67]=[
 [0,c=>{memory();const z=4+1.5*c.u;big(u=>move(B2,[-.5,0],[-.5,100],4.6+1.5*u,{run:true,em:'happy',S:.36},u));small(u=>{if(u<1.3)return move(BO,[.4,0],[.4,100],4+1.5*u,{run:true,em:'strain',S:.3},u);const p=sit(BO,.4,4+1.5*1.3,0,.08,{},u);p.face=talk(em('plead'),u,1.5);p.hR=mix(p.hR,[.1,.14,.38],seg(1.6,2.0,u,'back'));p.curl=[.5,0];return p});
   cam([2.6-c.k,1.1,Math.min(z,6)+4.2],[0,.6,Math.min(z,6.2)+.4],42);return ink(c)+bubble(c.u-1.8,470,260,'صالح، انتظرني!',68,-5)+pop(c.u-.2,'زمان...',1650,180,80,'#f4e4c0','#3a2418')}]];
S[68]=[
 [0,c=>{const s=memory();const wz=5.7;s.rise(0,WZ_(),0);big(u=>{const p=move(B2,[0,0],[0,100],7+1.4*u,{run:false,em:'calm',S:.34},u);glance(p,seg(.4,.9,u)*.95,-1);if(u>.9)p.face=em('surprised',[-1,0]);return p});small(u=>{const p=sit(BO,.2,5.2,0,.08,{},u);p.hR=[.1,.14,.38];p.face=em('plead');return p});
   const q=add(memWall);q.position.set(0,lerp(-.8,.75,span(c.u,1.2,1.55,'back')),6.3);s.puffs.puff(c.u,[[1.2,-.8,6.4,10,.5],[1.23,.8,6.4,10,.5]]);
   cam([1.9,1.5,11.3],[0,.7,7],40);shake(1.35,.14);return ink(c)+slam(c.u-1.3,'بووم',1500,260,160,'#f4e4c0','#5a3a1a',8,.9)}]];
const WZ_=()=>50;
const memWall=new THREE.Mesh(new THREE.BoxGeometry(5,1.6,.4),R.stoneMat(P.green.U,R.tex('floor.jpg',1),1.5));
S[69]=[
 [0,c=>{fount(1300,620,2.4);saSit(c,(p,u)=>{const a=seg(.2,.7,u)*(1-seg(1.7,2.2,u));p.hL=mix(p.hL,[-.05,.08,.3],a);p.curl=[.6,1];p.head=[0,.1,a*Math.sin(u*5)*.05];p.face=talk(em('sad'),u,.1,3)});return pop(c.u-.6,'أمشي قدام...',600,300,80,'#fff')}],
 [.55,c=>{fount(960,620,1.3);A(SA,u=>{const p=move(SA,[1.75,-.7],[.3,.4],u*.42,{S:.26},u);p.face=em('stern');p.lean=.22;p.hR=[SA.o.bodyR[0]+.14,-.28,.16];return p});cane(SA,1,Math.max(0,Math.sin(c.u*5))*.08);let o='';for(let i=0;i<3;i++)o+=pop((c.u%1.9)-i*.35,'تك',1350+i*110,800-i*40,54,'#ffd23f');return o+pop(c.u-.8,'عشان ما أفكر وش ورا',960,190,64,'#cfe4ff')}]];
S[70]=[
 [0,c=>{fount(1550,600,1.5+c.k*.2);const a=seg(.1,.45,c.u,'back');who(HI,.9,-.4,1.9,{},(p,u)=>{p.hR=mix(p.hR,[.16,.1,.46],a);p.point=[0,1];p.curl=[.5,.1];p.face=talk(em('surprised',[1,0]),u,.1,1.6);p.y=0});const s=F_.S;const q=add(exitL);q.position.set(2.18,1.36,-3.8);q.material.opacity=a*(.85+.15*Math.sin(c.u*5));
   return bubble(c.u-.3,470,300,'المخرج!',120,-5)}],
 [.52,c=>{fount(960,560,1.08);group4(-2.4,-.6);A(K,u=>stand(K,.9,.3,1.6,{head:[.2,-.3,0],face:em('determined',[0,1])},u));who(G,.35,.4,1.4,{face:em('surprised')});const q=add(exitL);q.position.set(2.18,1.36,-3.8);
   return rect('#4a78d8',.18*c.k)+pop(c.u-.3,'باقي ساعة على الفجر',960,190,80,'#ffd23f')+clock(c.u-.2,250,250,.45)}]];
const exitL=(()=>{const c=document.createElement('canvas');c.width=192;c.height=320;const g=c.getContext('2d');
  const arch=(w,top,a)=>{g.fillStyle=`rgba(235,246,255,${a})`;g.beginPath();g.moveTo(96-w,288);g.lineTo(96-w,top+w);g.arc(96,top+w,w,Math.PI,0);g.lineTo(96+w,288);g.closePath();g.fill()};
  g.filter='blur(16px)';arch(66,36,.55);arch(46,62,.6);g.filter='blur(7px)';arch(26,96,.75);
  return new THREE.Mesh(new THREE.PlaneGeometry(1.4,2.35),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}))})();
// ---------------- level 7: the narrow gap
const gap=(z,o={})=>{const s=use('narrow');s.litter(F_.t,z,o.c||{x:0,y:1,z},1);if(o.exit!==false)s.exitGlow(z+(o.far||17),o.g||1.2,o.gs||7);if(o.wave!=null)s.waveAt(z-o.wave,F_.t);return s};
const walkF=(ch,x,z0,sp,ex={})=>u=>{const p=move(ch,[x,0],[x,1000],z0+sp*u,{run:ex.run??false,em:ex.em||'determined',S:ch===K?.36:ch===G?.26:undefined},u+x);if(ex.f)ex.f(p,u);return p};
const ahead=(z,sp,c,o={})=>{const z0=z-sp*c.u;A(HI,walkF(HI,-.3,z0+2.6,sp,{em:'determined'}));A(SA,walkF(SA,.3,z0+3.6,sp,{em:'stern'}));A(BA,walkF(BA,0,z0+4.8,sp,{em:'worried'}))};
// the two of them: Reem holds the corner of his hoodie
const pair=(c,z0,sp,o={})=>{A(K,u=>{const p=walkF(K,0,z0,sp,{run:o.run,em:'determined'})(u);if(o.k)o.k(p,u);return p},{wind:.02});
  A(G,u=>{const p=walkF(G,-.1,z0-.52,sp,{run:o.run,em:'scared'})(u);p.hR=[.1,-.02,.4];p.curl=[.5,1];p.face=em('scared',[0,.6]);p.head=[0,-.25,0];if(o.g)o.g(p,u);return p},{wind:.015})};
S[71]=[
 [0,c=>{const z=10+.9*c.u;gap(z);pair(c,10,.9);ahead(z,.9,c);cam([.5,3.6-c.k*1.0,z-3.6],[0,1.0,z+5],46);return pop(c.u-.3,'أضيق ممر',450,240,100,'#dff0e8')}]];
S[72]=[
 [0,c=>{const z=20+1.0*c.u;const s=gap(z,{wave:lerp(5,2.8,c.k),exit:false});pair(c,20,1.0,{k:(p,u)=>{p.face=em('worried')}});cam([.28,1.05,z+2.3-c.k*.4],[-.02,.9,z-.4],38);shake(.2,.07);shake(1.4,.08);return slam(c.u-.15,'هدييير',1500,230,120,'#c8ffd0','#0a2a18',-6,1.2)}],
 [.55,c=>{const z=24+1.0*c.u;gap(z,{wave:2.8});pair(c,24,1.0,{k:(p,u)=>{p.face=F('wide','grit',[-.3,.9,-.3,.9],[0,0]);p.head=[0,0,0]}});cam([0,1.15,z+1.5-c.k*.2],[0,1.14,z],26);return pop(c.u-.3,'ممنوع تلمح... ريم وراك',960,940,70,'#ff8a7a')}]];
S[73]=[
 [0,c=>{const z=30+.9*c.u;const s=gap(z,{wave:3.4});ahead(z,2.0,c);pair(c,30,.9);const h=handPos(G,0);kite(-.55+Math.sin(c.u*4)*.08,1.7,z-2.6,{s:.7,hand:h,rz:.5,tail:[.1,-.5,-.2]});const q=add(twig);q.position.set(-.5,1.55,z-2.6);
   cam([.55,2.1,z+1.8],[-.2,.75,z-1.2],42);return pop(c.u-.5,'طيارتها علقت!',1480,240,76,'#ffd23f')}],
 [.55,c=>{const z=36+.8*c.u;const s=gap(z,{wave:3.0});pair(c,36,.8,{g:(p,u)=>{const t=Math.sin(u*11)*.05;p.hL=[-.2,.12,-.26+t];p.hR=[.1,-.02,.4];p.face=em('cry',[0,.4])}});
   [-1,1].forEach((d,i)=>s.slab(i,d*lerp(1.72,1.5,c.k),z-.3,Math.PI/2));const h=handPos(G,0);kite(-.5,1.5+Math.sin(c.u*20)*.03,z-1.9,{s:.6,hand:h,rz:.6});cam([.55,1.35,z+1.9-c.k*.2],[-.12,.75,z-.45],36);shake(.9,.05);return ''}]];
const twig=(()=>{const g=new THREE.Group(),b=R.inked(new THREE.CylinderGeometry(.02,.05,.9,7),toonMat('#4a3424'),.006);b.rotation.z=-1.2;g.add(b);return g})();
S[74]=[
 [0,c=>{const z=40+.9*c.u;gap(z,{wave:3});const slip=seg(.35,.6,c.u);A(K,walkF(K,0,40,.9));A(G,u=>{const s=seg(.35,.6,u),zz=40-.52+.9*Math.min(u,.35)+.2*Math.max(0,u-.35);const p=move(G,[-.1,0],[-.1,100],zz,{run:false,S:.26,em:'terror'},u);p.hR=mix([.1,-.02,.4],[.14,.14,.42],s);p.curl=[.4,mix([1],[0],s)[0]];p.lean=.06-.2*s*(1-seg(.9,1.4,u));p.face=talk(em('call'),u,.5);p.head=[0,-.2,0];return p});
   kite(-.4-c.u*.5,1.6+Math.sin(c.u*5)*.2,z-1.6-c.u*2.2,{s:.65,rz:c.u*4});cam([.6,1.15,z+.5],[-.2,.7,z-.9],42,-.04);return pop(c.u-.25,'انفلتت!',430,260,100,'#ff8a7a')+bubble(c.u-.7,1450,260,'خطّاف! انتظرني!',66,5)}]];
const GZ=50;
const held=(u,o={})=>{const p=move(K,[0,0],[0,100],GZ+.8*Math.min(u,o.stop??99),{S:.36,em:'determined'},u);return p};
S[75]=[
 [0,c=>{const z=GZ+.8*c.u;gap(z);A(K,u=>{const p=held(u);const g=seg(.9,1.6,u,'io');glance(p,g*.75,-1);p.face=u<.9?F('shut','grit',[-.3,.9,-.3,.9]):em('worried',[-g,0]);return p});who(G,-.1,GZ-.9,0,{face:em('cry',[0,.4]),hR:[.12,.14,.4]});
   cam([-.55,1.2,z+1.7-c.k*.4],[0,1.12,z],30,-.03*c.k);return pop(c.u-.2,'رجولك تمشي...',430,300,70,'#fff')+pop(c.u-1.5,'ولمحتها.',1480,880,90,'#ff8a7a')}]];
const NW=GZ+1.0;
const crash=(c,u0)=>{const s=gap(NW+1.5,{exit:true,far:12});s.rise(0,NW-.55,1.05*span(c.u+u0,0,.35,'back'));return s};
S[76]=[
 [0,c=>{const s=crash(c,0);s.stones.burst(c.u,0,NW-.55,.8);s.puffs.puff(c.u,[[.02,-.5,NW-.5,10,.5],[.05,.5,NW-.5,10,.5]]);who(G,-.1,NW-1.6,0,{face:em('cry')});A(K,u=>{const p=stand(K,0,NW+1.0,0,{},u);glance(p,.75,-1);p.face=em('terror',[-1,0]);return p});cam([-.5,2.3,NW+3.6],[0,.7,NW-.6],42);shake(.15,.16);return slam(c.u,'بووم',1450,280,210,'#fff','#c2263a',8,1.2)}]];
const closed=(s=0)=>{const q=gap(NW+1.5,{far:lerp(11,8.5,s),gs:7+4*s});q.rise(0,NW-.55,1.05);return q};
const knock=(u,o={})=>{const p=stand(K,0,NW+.12,0,{},u);const hit=Math.max(0,Math.sin(u*9));p.hR=[.3,lerp(.14,.02,hit),lerp(-.1,-.44,hit)];p.eR=[1,.6,.2];p.curl=[.4,1];p.lean=.12;p.hL=[-.2,-.2,.22];p.face=em('strain');p.head=[0,0,0];return p};
S[77]=[
 [0,c=>{closed(c.k);A(K,u=>knock(u));cam([.68,1.35,NW+1.9-c.k*.3],[0,1.05,NW+.1],42);for(let i=0;i<3;i++)shake(.35+i*.7,.04);return pop((c.u%.7),'طق',430,640,90,'#fff')+bubble(c.u-.6,1500,800-c.k*40,'خطّاف...',lerp(90,40,seg(.6,c.d,c.u)),0)}],
 [.55,c=>{closed(.5+c.k*.5);A(K,u=>knock(u+2.6));cam([.5,1.3,NW-.4+.1],[0,1.15,NW+6],46);cam([.6,1.5,NW-.18],[-.1,1.0,NW+5],52);return rect('#fff6d8',.22*c.k)+pop(c.u-.5,'النور يعزمك...',960,950,70,'#3a2a10','#fff6d8')}]];
const flashback=(c,beat)=>{const s=use('green');F_.filter='sepia(.6) contrast(1.3) brightness(.85)';const open=seg(beat+.2,beat+1.1,c.u);s.door(0,3.6,open);s.doors[0].gl.visible=false;cat(CAT,{x:lerp(.35,0,seg(0,beat,c.u)),z:2.0,yaw:lerp(0,Math.PI*2,seg(.1,beat+.3,c.u))+0,walk:c.u*1.1,tailUp:1});cat(KIT,{x:-.5,z:1.2,yaw:.6,sit:1});cam([.8,1.0,-.9+c.u*.1],[0,.5,2.4],40)};
S[78]=[
 [0,c=>{flashback(c,1.4);return ink(c)+pop(c.u-.3,'القطوة...',1500,220,90,'#f4e4c0','#3a2418')+pop(c.u-1.7,'ما كانت تعرف فتحة',960,960,62,'#fff','#3a2418')}]];
S[79]=[
 [0,c=>{flashback({u:c.u*.6,d:c.d},.9);return ink(c)+pop(c.u-.3,'لفّت... عشان غيرها',960,950,76,'#ffd23f','#3a2418')}],
 [.55,c=>{br_(c);return pop(c.u-.2,'والنور ورا بدر!',960,950,76,'#ffd23f')+flash(c.u,'#f4e4c0')}]];
const br_=c=>{const s=use('bridge');s.light_(8.6,1.1);A(K,u=>{const p=stand(K,.1,10.9,-Math.PI/2,{},u);p.lean=-.35;p.hip-=.12;p.hL=[-.08,-.18,.4];p.hR=[.08,-.18,.4];p.curl=[1,1];p.face=em('strain');return p});cam([-1.0,1.6,13.4-c.u*.35],[.3,.9,8.8],30-c.u*2)};
S[80]=[
 [0,c=>{closed(1);const s=P.narrow;s.waveAt(NW+5.5-c.u*.3,F_.t);A(K,u=>turn(K,0,NW+.35,0,Math.PI,seg(.1,c.d*.88,u,'lin'),{face:em('brave')},u),{wind:.02});cam([.55-c.k*.2,1.0+c.k*.4,NW+2.6],[0,.95,NW+.2],38);return pop(c.u-1.0,'كله.',470,320,150,'#ffd23f')}]];
const face_=(u,d=0)=>stand(K,0,NW+lerp(.7,-.16,clamp(d)),Math.PI,{},u);
S[81]=[
 [0,c=>{closed(1).rise(0,0,0);/* the camera stands where the wall is */P.narrow.waveAt(NW+4.4,F_.t);A(K,u=>{const p=move(K,[0,NW+1.4],[0,NW],Math.min(u,2.2)*.5,{S:.28,em:'brave'},u);p.face=talk(em('brave'),u,.3,2.4);return p},{wind:.02});cam([.42,1.2,NW-.5],[-.1,1.05,NW+1.4],52);return bubble(c.u-.4,1450,260,'أنا جايك يا ريم.',68,4)}],
 [.52,c=>{closed(1);A(K,u=>stand(K,0,NW-.06,Math.PI,{face:F('open','smirk',[-.2,.5,-.2,.5]),head:[0,.05,0],hL:[-.22,-.34,.06],hR:[.22,-.34,.06]},u));cam([.4,1.45,NW+1.35-c.k*.2],[-.05,1.08,NW-.45],42);return pop(c.u-.4,'وما يهمني أطلع.',960,940,76,'#fff')}]];
const opened=(o)=>{const s=gap(NW+1.5,{far:-8,exit:false});s.door(0,NW-.55,o);return s};
S[82]=[
 [0,c=>{const o=seg(.1,1.3,c.u,'io');opened(o);A(K,u=>stand(K,0,NW+.1,Math.PI,{face:em(u<.6?'surprised':'wow'),hL:[-.35,-.18,.1],hR:[.35,-.18,.1]},u));cam([.35,.6+c.k*.5,NW+2.3-c.k*.3],[0,1.6-c.k*.4,NW-.6],52);shake(.15,.12);return slam(c.u-.1,'انشقّ!',1500,250,160,'#fff0b0','#8a4a10',7,1.2)+rect('#ffd890',.35*(1-Math.abs(c.k*2-1)))}]];
const home=()=>{use('gate')};
const gateScene=(c,o={})=>{home();who(MU,.2,-1.9,.1,{},(p,u)=>{p.face=blink(em(o.mum||'worried'),u);p.hR=[.1,-.06,.3]});const a=handPos(MU,1);
  const lamp=add(lantern);lamp.position.copy(a.add(V(0,-.14,.02)))};
const lantern=(()=>{const g=new THREE.Group();g.add(R.ball(.09,toonMat('#ffd45a',{gloss:1}),1,1.2,1,.005));const t=R.inked(new THREE.CylinderGeometry(.05,.07,.05,12),toonMat('#6a4a2a'),.004);t.position.y=.13;g.add(t);return g})();
S[83]=[
 [0,c=>{gateScene(c);A(G,u=>{const p=stand(G,-.35,.3,.1,{},u);const w=seg(.4,.9,u)*(1-seg(1.8,2.2,u));p.hR=mix(p.hR,[.1,.14,.22],w);p.hR[0]+=Math.sin(u*9)*.04*w;p.face=u<2.2?em('sad'):F('happy','smile',[.5,.5,.5,.5]);return p});
   view(760+c.k*120,640,1.9);return rect('#223a7a',.22)+pop(c.u-.5,'باب البلد...',1500,230,80,'#ffd23f')}],
 [.58,c=>{gateScene(c,{mum:'surprised'});view(900,620,1.25);A(K,u=>stand(K,-1.5,1.2,2.5,{face:em('surprised')},u));who(G,-.35,.3,.1,{face:em('soft')});return rect('#223a7a',.22)+pop(c.u-.2,'عشر خطوات',960,960,90,'#fff')}]];
const turnBack=c=>{const s=gap(60,{far:9,g:1.4});return s};
S[84]=[
 [0,c=>{turnBack(c);who(K,0,58.6,0,{},(p,u)=>{const w=Math.sin(u*8);p.hR=[.32,.18+w*.08,.24];p.hL=[-.16,-.1,.3];p.face=talk(em('call'),u*1.2,.1)});who(G,-.4,58.2,0,{face:em('worried')});ahead(62.4,0,{u:0});cam([.6,1.5,56],[0,1.0,61.5],42);return bubble(c.u-.15,470,260,'يا جماعة، ورا!',74,-5)}],
 [.55,c=>{turnBack(c);who(HI,0,62,0,{},(p,u)=>{const a=seg(.4,.9,u);p.hR=mix(p.hR,[.06,.16,.16],a);p.curl=[.4,1];p.face=a<.5?em('determined'):em('worried',[-1,0]);p.head=[-.35*a,0,0];p.collar=true});cam([.5,1.0,63.8],[0,.9,62],34);return pop(c.u-.3,'انتظروني!',1500,250,80,'#ffd23f')}]];
const spin=(ch,x,z,t0,u,collarOff)=>{const p=turn(ch,x,z,0,Math.PI,seg(t0,t0+1.2,u,'lin'),{face:em(u<t0+.9?'determined':'happy')},u);p.collar=u<collarOff;return p};
S[85]=[
 [0,c=>{turnBack(c);const b=c.d/3.4;A(SA,u=>spin(SA,.15,62.4,.15,u,.75));A(HI,u=>spin(HI,-.45,61.2,b+.2,u,b+.8));A(BA,u=>spin(BA,.35,60,2*b+.25,u,2*b+.8));
   [[.75,.15,62.4],[b+.8,-.45,61.2],[2*b+.8,.35,60]].forEach(([at,x,z],i)=>{if(c.u>at){const q=add(flyC[i]),t=c.u-at;q.position.set(x+(i-1)*t*.5,Math.max(.1,1.3+t*2.6-t*t*3),z-t*.6);q.rotation.set(t*6,0,t*5)}});
   cam([-.7+c.k*1.2,1.7,56.6+c.k*.8],[0,1.1,61.4],46);return slam(c.u-.75,'صالح!',1500,230,100,'#fff','#5a3a1a',-6,.6)+slam(c.u-b-.8,'هند!',430,300,100,'#fff','#7a1a5a',6,.6)+slam(c.u-2*b-.8,'بدر!',1500,380,100,'#fff','#a8501a',-6,.8)}]];
const flyC=[0,1,2].map(()=>{const g=new THREE.Group(),m=toonMat('#c89a62');m.side=THREE.DoubleSide;g.add(new THREE.Mesh(new THREE.CylinderGeometry(.18,.2,.12,24,1,true),m));return g});
S[86]=[
 [0,c=>{const on=seg(.5,1.0,c.u,'in');const s=gap(60,{far:9,g:1.4,exit:on<1});if(on>0){s.rise(1,64,1.05*on);s.rise(2,64.5,1.05*on)}who(K,0,58,0,{face:em('surprised')});who(HI,-.4,59.2,0,{face:em('terror')});who(SA,.3,60,0,{face:em('stern')});who(BA,0,61.4,Math.PI,{face:em('terror')});
   cam([.3,1.6,55],[0,1.1,63],40);shake(1.0,.14);return slam(c.u-1.0,'أصمّ!',1450,260,140,'#fff','#3a2a5a',-8,.9)}],
 [.52,c=>{const s=opened(1);A(G,u=>move(G,[-.25,NW+4],[-.25,NW-20],u*2.0,{run:true,em:'happy',S:.4},u),{wind:.02});A(K,u=>move(K,[.25,NW+4.9],[.25,NW-20],u*2.0,{run:true,em:'determined'},u),{wind:.02});A(HI,u=>move(HI,[-.2,NW+5.9],[-.2,NW-20],u*2.0,{run:true,em:'happy'},u));A(BA,u=>move(BA,[.1,NW+7.2],[.1,NW-20],u*2.0,{run:true,em:'happy'},u));
   const q=add(exitL);q.position.set(0,1.4,NW-1.5);q.material.opacity=.9;cam([.7,2.6,NW+8.5-c.u*1.6],[0,.8,NW+1],46);return pop(c.u-.3,'المخرج كان وراكم!',960,105,72,'#ffd23f')}]];
// ---------------- level 8: Saud
// the gate sign: same lettering as the first sign (made on first use, once the font is in)
const SIGN={},signs=(k,text,o,y,h)=>{const m=SIGN[k]||(SIGN[k]=decal(h*4,h,textTex(text,o)));add(m);m.position.set(0,y,-.04);return m};
const lawn=(v=[960,540,1],o={})=>{const s=use('lawn');view(...v);if(o.neu)signs('n','إلا إذا أحد يناديك',{fill:'#4a3018',stroke:'#fff3d0',size:122,sw:8},1.73,.31);else if(o.sign!==false)signs('a','لا تلتفت وراك',{fill:'#4a3018',stroke:'#fff3d0',size:150,sw:8},1.73,.31);if(o.chalk)signs('b','إلا إذا أحد يناديك',{fill:'#fffdf2',stroke:'#a8641a',size:112,sw:12},1.47,.26);return s};
S[87]=[
 [0,c=>{lawn([960,600,1.12+c.k*.15]);A(K,u=>{const p=sit(K,-1.35,1.0,.4,.05,{},u);p.face=em('happy');p.lean=-.35;p.hL=[-.35,-.34,-.2];p.hR=[.35,-.34,-.2];p.head=[0,-.2,0];return p});A(HI,u=>{const p=sit(HI,.4,1.4,-.3,.04,{},u);p.face=em('soft');return p});A(BA,u=>{const p=sit(BA,1.75,.6,-.6,.08,{},u);p.face=em('happy');p.lean=-.4;return p});who(G,-.6,1.2,.3,{face:em('happy')});
   return rect('#2a2a6a',.2*(1-c.k))+pop(c.u-.2,'طلعتوا!',1500,200,110,'#ffd23f')}],
 [.5,c=>{lawn([960,560,1.8+c.k*.4]);who(SA,0,.2,0,{},(p,u)=>{p.lean=.18;p.face=em('sad',[0,-.4]);p.hR=[SA.o.bodyR[0]+.14,-.28,.16];p.head=[0,.12,0]});cane(SA);return pop(c.u-.2,'...على العتبة',960,960,70,'#fff')}]];
S[88]=[
 [0,c=>{lawn([960,520,2.2+c.k*.35]);who(SA,0,.25,0,{},(p,u)=>{p.lean=.16;p.face=talk(em('sad'),u,.1,2.6);p.hR=[.24+Math.sin(u*30)*.008,-.24,.26]});cane(SA);return bubble(c.u-.4,1540,640,'من يرجع لسعود؟',72,4)}],
 [.55,c=>{lawn([960,560,1.65]);A(SA,u=>{if(u<1.5)return turn(SA,0,.25,0,Math.PI,seg(0,1.4,u,'lin'),{face:em('determined'),hR:[.3,-.24,.2]},u);return move(SA,[0,.25],[0,-5],(u-1.5)*.8,{S:.28,em:'determined'},u)});cane(SA);return pop(c.u-.9,'بجسمه كله',960,960,80,'#ffd23f')}]];
S[89]=[
 [0,c=>{lawn([900,580,1.5+c.k*.15]);who(HI,-.25,.85,1.4,{},(p,u)=>{const w=Math.sin(u*8)*.04;p.hL=[-.08+w,-.16,.3];p.hR=[.08-w,-.16,.3];p.lean=.2;p.head=[0,.3,0];p.face=em('determined',[0,-1])});who(K,.25,.85,-1.4,{},(p)=>{p.hL=[-.34,-.1,.1];p.hR=[.34,-.1,.1];p.face=em('brave');p.head=[0,.25,0]});who(BA,-1.5,.9,1.2,{},(p,u)=>{const w=Math.sin(u*5);p.hR=[.1+w*.1,-.08,.46-w*.06];p.hL=[-.1,-.2,.4];p.curl=[1,1];p.face=em('determined')});
   rope([handPos(BA,1),handPos(HI,0),waist(K)],.18);return pop(c.u-2,'ودخلت معه.',1500,960,80,'#ffd23f')}]];
const heart=(z,o={})=>{const s=use('heart');s.litter(F_.t,z,o.c||{x:0,y:1,z},1);if(o.exit)s.exitGlow(z+o.exit,2.4);return s};
S[90]=[
 [0,c=>{const z=8+1.4*c.u;const s=heart(z);const b=c.d/3.3;for(let i=0;i<3;i++){const at=.1+i*b,dz=8+1.4*at+3.6;const o=seg(at,at+.7,c.u);s.door(i,dz,o);shake(at+.1,.07)}
   A(SA,u=>move(SA,[.2,0],[.2,100],8.8+1.4*u,{S:.34,em:'determined'},u));cane(SA);A(K,u=>move(K,[-.5,0],[-.5,100],8+1.4*u,{S:.38,em:'surprised'},u));rope([waist(K),V(-.5,.6,z-4)],.2);
   cam([1.3-c.k*.8,2.2,z-3.6],[0,.9,z+4],44);return slam(c.u-.2,'جدار...',1500,240,90,'#ffe0b0','#5a3a2a',-6,.6)+slam(c.u-.1-b,'وجدار...',440,300,90,'#ffe0b0','#5a3a2a',6,.6)+slam(c.u-.1-2*b,'وجدار!',1480,380,100,'#fff','#8a4a10',-6,.8)}]];
const HZ=30;
const saudSit=(mod)=>{heart(HZ,{});rock(0,HZ+.05,1.1);A(SU,u=>{const p=sit(SU,0,HZ,0,.34,{},u);p.lean=.42;p.hL=[-.08,-.24,.34];p.hR=[.08,-.24,.34];p.head=[0,.3,0];p.curl=[.7,.7];p.face=blink(em('sad',[0,-.6]),u);const q=Math.sin(u*2.1)*.015;p.side=q;if(mod)mod(p,u);return p});
  const a=handPos(SU,0).lerp(handPos(SU,1),.5);kidShoe(a.add(V(0,-.01,.03)),.4)};
const salehBehind=(down=1,mod)=>A(SA,u=>{const st=stand(SA,0,HZ-1.15,0,{},u),kn=kneel(SA,0,HZ-1.15,0,{},u);const p={...st,hip:lerp(st.hip,kn.hip,down),wL:mix(st.wL,kn.wL,down),wR:mix(st.wR,kn.wR,down),tip:[0,1.1*down],lean:.2,face:talk(em('sad'),u,.2,3),hR:[.2,-.2,.34],hL:[-.16,-.24,.3]};if(mod)mod(p,u);return p});
S[91]=[
 [0,c=>{saudSit((p,u)=>{const a=seg(c.d*.5,c.d*.62,u)-seg(c.d*.8,c.d,u)*.5;p.squash=-.02*a;p.side=0;p.hip+=.012*Math.sin(u*2)});cam([1.6-c.k*.9,1.3,HZ-4.2+c.k*1.2],[0,.8,HZ],36);return pop(c.u-1.5,'خايف يلتفت...',1500,250,70,'#e8dcf8')}],
 [.6,c=>{saudSit();cam([.8,.9,HZ+1.5-c.k*.2],[0,.72,HZ+.1],32);return pop(c.u-.2,'فردة حذاء طفل',960,960,60,'#fff')}]];
S[92]=[
 [0,c=>{saudSit();salehBehind(seg(0,.8,c.u),(p)=>{p.head=[0,0,0]});cane(SA,1,0);cam([1.9,1.2,HZ-2.4-c.k*.3],[0,.85,HZ-.5],42);return bubble(c.u-1.2,430,260,'سعود... أنا رجعت.',66,-4)}]];
S[93]=[
 [0,c=>{saudSit((p,u)=>{const a=seg(1.2,2.0,u);p.head=[-.45*a,.3-.2*a,0];p.face=talk(em('sad',[-a,0]),u,1.6,3)});cam([-.55,1.05,HZ+1.25],[0,.92,HZ],30);const y=lerp(470,640,seg(.9,2.2,c.u,'in'));return (c.u>.9&&c.u<2.2?`<path d="M860 ${y} q14 26 0 34 q-14 -8 0 -34z" fill="#bfe6ff"/>`:'')+bubble(c.u-1.9,1470,260,'تأخرت يا صالح.',72,4)}]];
S[94]=[
 [0,c=>{heart(HZ,{});const s=P.heart;const q=Math.sin(c.u*30)*.06*seg(.3,.8,c.u);[0,1,2,3].forEach(i=>s.slab(i,(i%2?1:-1)*(3.1-.35*seg(.8,c.d,c.u))+q,HZ-2+i*2.2,Math.PI/2));s.stones.burst(c.u-.8,0,HZ+2,2);
   who(SU,0,HZ,0,{face:em('worried')});who(SA,-.6,HZ-.6,0,{face:em('surprised')});who(K,.9,HZ-1.4,-.3,{face:em('surprised'),sway:q*.5});cam([.5,1.8,HZ-5],[0,1.1,HZ+1],46,q*.3);shake(.8,.12);shake(1.8,.1);return rect('#ffcf90',.25*(1-c.k))+slam(c.u-.2,'أول ضوء!',1450,250,120,'#fff2c0','#8a4a10',-7,1.4)}]];
S[95]=[
 [0,c=>{heart(HZ);who(K,.0,HZ-1.4,0,{},(p,u)=>{const a=seg(.6,1.0,u);p.face=a<.5?em('worried'):em('listen',[-1,0]);p.head=[-.15*a,-.1*a,0]});smell([-2.5,2.2,HZ-4],[.15,1.15,HZ-1.2],.22,.026,seg(0,1.2,c.u));cam([.7,1.3,HZ+1.1-c.k*.3],[-.05,1.05,HZ-1.4],36);return bubble(c.u-1.1,460,270,'خطّاف! ارجع!',76,-6)}]];
S[96]=[
 [0,c=>{heart(HZ,{});const s=P.heart;s.door(0,HZ-4.5,seg(1.3,2.2,c.u));A(K,u=>turn(K,0,HZ-1.4,0,Math.PI,seg(0,1.1,u,'lin'),{face:em('determined')},u));who(SA,-.75,HZ-.5,Math.PI,{face:em('determined')});cane(SA);who(SU,.75,HZ-.3,Math.PI,{face:em('surprised')});
   cam([.4,1.6,HZ-3.6-c.k*.5],[0,1.0,HZ-.8],46);shake(1.4,.1);return slam(c.u-.1,'فوراً!',1500,250,140,'#ffe14a','#7a4a10',-8,.9)+pop(c.u-1.8,'انفتح الطريق',960,940,80,'#fff')}]];
S[97]=[
 [0,c=>{lawn([960,590,1.55]);const jump=(ch,x0,x1,z1,t0)=>A(ch,u=>{const k=clamp((u-t0)/.8),dx=x1-x0,len=Math.hypot(dx,z1+1.8),p=move(ch,[x0,-1.8],[x0+dx*3,-1.8+(z1+1.8)*3],len*k,{run:true,em:'happy'},u);return ch===K?raise(p,Math.sin(Math.PI*clamp((lerp(-1.8,z1,k)+.9)/1.8))*.2):p});
  jump(K,.2,.95,1.3,0);jump(SU,-.2,-.9,1.15,.35);jump(SA,0,0,.55,.75);const shut=seg(c.d*.5,c.d*.62,c.u,'in');if(shut>0)for(const d of[-1,1]){const q=add(slabL[d<0?0:1]);q.position.set(d*lerp(.98,.33,shut),.74,-.06)}
   const t=add(tuft);t.position.set(0,.8,.05);t.visible=shut>.9;shake(c.d*.62,.1);return slam(c.u-c.d*.62,'طق!',1580,620,150,'#fff','#6a5a8a',8,.9)}],
 [.72,c=>{lawn([960,560,2.8+c.k*.4],{sign:false});for(const d of[-1,1]){const q=add(slabL[d<0?0:1]);q.position.set(d*.33,.74,-.06)}const t=add(tuft);t.position.set(0,.8,.05);return pop(c.u+.4,'لحية صالح!',960,930,70,'#fff')}]];
const slabL=[-1,1].map(d=>{const g=new THREE.Group(),grain=c=>canvasTex(128,512,q=>{q.fillStyle=c;q.fillRect(0,0,128,512);q.strokeStyle='rgba(30,45,18,.45)';for(let i=0;i<14;i++){q.lineWidth=1+rn(i)*3;q.beginPath();const x=rn(i+3)*128;q.moveTo(x,0);q.bezierCurveTo(x+rn(i)*30-15,170,x-rn(i+1)*30+15,340,x,512);q.stroke()}}),
    wood=['#5f7d3e','#6b8a45','#557236'].map(c=>new THREE.MeshBasicMaterial({map:grain(c)}));
  for(let i=0;i<4;i++){const b=R.inked(new THREE.BoxGeometry(.16,1.48,.09+(i%2)*.015),wood[i%3],.007);b.position.x=(i-1.5)*.165;g.add(b)}
  for(const y of[-.48,.48]){const b=R.inked(new THREE.BoxGeometry(.66,.09,.03),toonMat('#4a4550'),.005);b.position.set(0,y,.065);g.add(b);for(let i=0;i<4;i++){const n=R.ball(.018,toonMat('#c9a25a'),1,1,.7,.003,8);n.position.set((i-1.5)*.165,y,.085);g.add(n)}}
  const ring=R.inked(new THREE.TorusGeometry(.05,.012,8,20),toonMat('#c9a25a'),.004);ring.position.set(-d*.22,0,.085);g.add(ring);return g});
const tuft=(()=>{const g=new THREE.Group(),m=toonMat('#f4f1e8');for(let i=0;i<9;i++){const b=R.ball(.03,m,.5,2.4+rn(i),.5,.003,8);b.position.set((i-4)*.018,-rn(i+2)*.07,0);b.rotation.z=(i-4)*.09;g.add(b)}return g})();
// ---------------- the ending, from above
const roofPair=(o={})=>{A(K,u=>{const p=stand(K,-.5,1.5,0,{},u);if(o.k)o.k(p,u);return p});A(G,u=>{const p=stand(G,.3,1.6,0,{},u);if(o.g)o.g(p,u);return p})};
// bird's-eye view; low = 1 means the walls are down to the knee
const high=(cx,cy,s,low=0)=>{const q=use('town');view(cx,cy,s);q.mix(low)};
const square=(cx=960,cy=540,s=1)=>{use('square');view(cx,cy,s)};
// one tall ivy wall in the square: k = how far it has gone into the ground
const bigW=(()=>{const g=new THREE.Group(),t=()=>{const m=tex('wall.jpg',1).clone();m.repeat.set(2.4,1.3);return m};let box,mat;
  g.fall=k=>{if(!box){const m=canvasTex(1024,512,q=>{q.fillStyle='#8a6a48';q.fillRect(0,0,1024,512);for(let r=0;r<7;r++)for(let c=-1;c<8;c++){const x=c*150+(r%2)*75,y=r*74;q.fillStyle=['#ecd7ab','#e2c794','#f2e0b8'][(r*3+c+9)%3];q.beginPath();q.roundRect(x+5,y+5,140,64,14);q.fill()}});
      mat=new THREE.MeshBasicMaterial({map:m});box=R.inked(new THREE.BoxGeometry(4.6,2.5,.3),mat,.012);box.position.y=1.25;g.add(box);const cap=R.inked(new THREE.BoxGeometry(4.9,.2,.48),toonMat('#d9bd8a'),.012);cap.position.y=2.6;g.add(cap);
      const a=toonMat('#5f9a34'),b=toonMat('#8cbc48');for(let i=0;i<110;i++){const c=Math.floor(i/10),l=R.ball(.065,i%3?a:b,1.25,.85,.4,.004,8);l.position.set((rn(c)-.5)*4.6+(rn(i)-.5)*.3,2.62-(i%10)*.075*rn(c+5),.26+rn(i+1)*.04);l.rotation.z=rn(i*3)*3;g.add(l)}}
    add(g);g.position.set(0,-2.75*k,-3.4);g.visible=k<.93;g.position.x=k>0&&k<1?Math.sin(F_.t*45)*.035:0;return g};return g})();
// leaves and dust thrown up where the wall meets the ground
const burst=(u,y=760)=>{let o='';for(let i=0;i<70;i++){const t=u-rn(i)*.6;if(t<0||t>1.4)continue;const x=500+rn(i+1)*920+(rn(i+2)-.5)*t*420;o+=`<ellipse cx="${x}" cy="${y+t*t*190-t*(110+rn(i+3)*230)}" rx="${14+rn(i+4)*8}" ry="9" fill="${i%2?'#6ab04a':'#a8d86a'}" transform="rotate(${t*300+i*40} ${x} ${y})" opacity="${clamp(1.4-t)}"/>`}return o};
S[98]=[
 [0,c=>{const a=seg(c.d*.5,c.d*.66,c.u);if(a<.5){use('roof');const j=c.u<2?Math.sin(c.u*26)*5:0;view(960+j,600-c.k*60,1.3-c.k*.2);roofPair({k:p=>{p.face=em('surprised')},g:p=>{p.face=em('surprised');p.hL=[-.24,-.02,.24];p.point=[1,0]}})}else high(960,600,1.7-.7*seg(c.d*.58,c.d,c.u));
   return pop(c.u-.3,'المتاهة ما مشت بعيد',960,130,72,'#fff')+rect('#fff4e0',1-Math.abs(a*2-1))}]];
S[99]=[
 [0,c=>{high(900+c.k*80,480,1.35+c.k*.15);return pop(c.u-.3,'شوارعها... شوارع بلدكم',960,960,70,'#fff')}],
 [.55,c=>{square(lerp(620,1300,seg(0,c.d,c.u)),620,1.6);return pop(c.u-.2,'نفس النافورة، نفس الباب الأزرق',960,960,62,'#ffd23f')}]];
S[100]=[
 [0,c=>{const up=seg(c.d*.15,c.d*.6,c.u);high(960,580,1.15+c.k*.25,1-up);const q=F_.S.cam;q.position.x+=Math.sin(c.u*40)*.012*up*(1-up)*4;return pop(c.u-.2,'ما جتش من برا',1500,200,70,'#fff')+pop(c.u-2.2,'كانت بلدكم.',470,900,96,'#ffd23f')}]];
S[101]=[
 [0,c=>{high(960+Math.sin(c.u*.5)*120,540,1.4-c.k*.3);let w='';[[420,330,-8],[1470,280,6],[760,620,5],[1300,700,-6],[1000,420,3],[330,760,-4]].forEach(([x,y,r],i)=>w+=R.grp(x,y,EZ.back(clamp((c.u-.5-i*.42)/.25)),txt(0,0,'بعدين',74+i*6,'#fff6da',14,'#3a2140'),r,clamp((c.u-.5-i*.42)*6)));return w+pop(c.u-1.4,'كل جدار... «بعدين»',960,960,72,'#fff')}]];
S[102]=[
 [0,c=>{use('roof');view(900,560,1.55+c.k*.15);roofPair({k:(p,u)=>{const w=Math.sin(u*8);p.hR=[.3,.1+w*.06,.3];p.point=[0,1];p.face=talk(em('call'),u*1.2,.1,2.4)},g:p=>{p.face=em('happy')}});return bubble(c.u-.2,430,120,'يا أبو محمد، ولدك يناديك!',48,-4)}],
 [.62,c=>{square(1300,650,1.9+c.k*.15);who(BK,1.7,0,-.25,{},(p,u)=>{const a=seg(.4,.8,u,'back');p.hR=[.1,-.06,.36];p.hL=[-.08,-.1,.34];p.curl=[.6,.6];p.head=[-a*.4,lerp(.25,-.05,a),0];p.face=u<.5?em('bored',[0,-1]):em('surprised',[-1,0])});phone(handPos(BK,0).lerp(handPos(BK,1),.5),-.25,0,1.5);who(BO,1.0,.15,.9,{face:em('plead')});return ''}]];
S[103]=[
 [0,c=>{square(1300,660,2.0);A(BK,u=>{if(u<1.4)return turn(BK,1.75,0,-.25,-Math.PI/2,seg(0,1.3,u,'lin'),{face:em('surprised')},u);const p=kneel(BK,1.75,0,-Math.PI/2,{},u);const a=seg(1.5,2.0,u);p.hL=mix(p.hL,[-.14,-.14,.5],a);p.hR=mix(p.hR,[.14,-.14,.5],a);p.face=F('shut','smile',[.4,1,.4,1]);return p});
   who(BO,1.1,0,Math.PI/2,{face:em('happy'),hL:[-.14,.05,.22],hR:[.14,.05,.22]});return ''}],
 [.6,c=>{square(960,560,1.12);const k=seg(.25,c.d*.95,c.u,'lin');bigW.fall(k*.62);shake(.3,.1);shake(1.0,.07);return (k>0?burst(c.u-.3,720):'')+slam(c.u-.2,'نزل جدار!',1450,200,100,'#d8ffb0','#2a5a1a',-6,1.2)}]];
const pairUp=(a,b,x,z,t0)=>{A(a,u=>turn(a,x-.34,z,0,Math.PI/2,seg(t0,t0+1,u,'lin'),{face:em(u<t0+.6?'bored':'happy')},u));who(b,x+.34,z,-Math.PI/2,{},(p,u)=>{const h=seg(t0+1,t0+1.4,u);p.hL=mix(p.hL,[-.12,-.05,.36],h);p.hR=mix(p.hR,[.12,-.05,.36],h);p.face=em(u<t0+.8?'plead':'happy')})};
S[104]=[
 [0,c=>{square(960,590,1.12+c.k*.1);bigW.fall(.62+.38*seg(.2,c.d*.85,c.u,'lin'));pairUp(TN[1],TN[4],-2.1,-.6,.3);pairUp(TN[2],TN[3],0,-.9,1.0);pairUp(TN[0],TN[5],2.1,-.6,1.7);return burst(c.u-.2,700)+pop(c.u-.5,'واحد ورا واحد...',960,190,72,'#fff')}]];
const lawnPlay=()=>{cat(CAT,{x:2.3,y:.54,z:.0,yaw:.2,sit:1,bored:true});cat(KIT,{x:2.75,y:.54,z:.02,yaw:-.4,sit:1,tilt:.2})};
S[105]=[
 [0,c=>{lawn([960+c.k*60,600,1.25+c.k*.1]);lawnPlay();const hop=(ch,x,t0)=>A(ch,u=>{const k=((u+t0)%2)/2,z=lerp(-1.3,1.3,k),p=move(ch,[x,-1.3],[x,3],z+1.3,{run:true,em:'happy'},u);return raise(p,Math.abs(z)<.7?Math.cos(z/.7*Math.PI/2)*.72:0)});hop(BO,-1.5,0);hop(TN[4],-2.15,.9);return pop(c.u-.3,'سور على قد الركبة',960,960,72,'#fff')}]];
const writer=(c,done)=>{who(K,.86,.35,Math.PI,{},(p,u)=>{const w=done?0:Math.sin(u*13)*.05;p.hR=done?[.24,-.3,.08]:[.1+w,.2,.34];p.curl=[.4,.8];p.head=[0,.05,0];p.face=em(done?'soft':'determined')})};
S[106]=[
 [0,c=>{lawn([960,430,2.3+c.k*.3]);writer(c,false);return ''}],
 [.22,c=>{lawn([960,400,3.2],{chalk:true});const n=seg(0,.85,c.u,'lin');return c.u<.95?`<circle cx="${1500-n*1080}" cy="${660+Math.sin(c.u*20)*14}" r="11" fill="#fff" stroke="#a8641a" stroke-width="4"/>`:''}],
 // the old words crumble and the new ones take the panel: nothing in front, held to the end of the line
 [.45,c=>{const neu=c.u>=.3;lawn([960,395,3.0+c.k*.12],{neu});let o='';for(let i=0;i<40;i++){const u=c.u-.05-rn(i)*.3;if(u<0)continue;o+=`<path d="M${560+rn(i+1)*800} ${430+u*u*620+rn(i+2)*80} l16 5 l-7 16z" fill="#e8d5ac" stroke="#6a4a2a" stroke-width="3"/>`}return o}]];
S[107]=[
 [0,c=>{lawn([960,500,1.65+c.k*.15],{neu:true});who(MU,.0,.5,0,{},(p,u)=>{p.hL=[-.16,-.25,.4];p.hR=[.16,-.25,.4];p.eL=[-.8,-.6,-.2];p.eR=[.8,-.6,-.2];p.face=talk(em('happy'),u,.2,2)});const a=handPos(MU,0).lerp(handPos(MU,1),.5);bread(a.x,a.y+.04,a.z+.06);smell([a.x,a.y+.1,a.z],[a.x-.8,a.y+.2,a.z],.1,.014);
   return bubble(c.u-.2,1500,620,'الخبز برد!',90,4)}],
 [.5,c=>{lawn([960,590,1.15+c.k*.08],{neu:true});const walk=(ch,x,dz,ex)=>A(ch,u=>{const p=move(ch,[x,.1],[x,10],dz+.3*u,{S:ch===SA||ch===SU?.28:undefined,em:'happy'},u+x);if(ex)ex(p);return p});walk(MU,.85,.5);walk(SA,-.85,.4,p=>{p.hL=[-.1,-.1,.1];p.hR=[.32,-.04,.14]});walk(SU,-1.4,.15,p=>{p.hL=[-.32,-.04,.14]});walk(HI,1.4,.3);walk(BA,2.05,.1);walk(K,-1.95,.1);
   return ''}]];
S[108]=[
 [0,c=>{lawn([900,620,1.6+c.k*.15],{neu:true});A(K,u=>{const p=move(K,[-.8,.6],[-.8,9],.7*Math.min(u,1.4),{S:.36,em:'soft'},u);const a=seg(1.5,1.9,u);p.face=a<.5?em('happy'):em('listen',[1,0]);return p});A(G,u=>{const p=stand(G,-1.75,.2,.25,{},u);p.hR=[.14,.06,.36];p.curl=[.4,0];p.face=talk(em('plead'),u,1.0,2.2);return p});
   return bubble(c.u-1.0,240,200,'خطّاف...',68,-4)}]];
S[109]=[
 [0,c=>{const a=seg(c.d*.55,c.d,c.u);lawn([960,lerp(600,540,a),lerp(1.8,1,a)],{neu:true});A(K,u=>{if(u<.9)return turn(K,-.8,1.2,0,Math.PI+.35,seg(0,.85,u,'lin'),{face:em('soft')},u);const p=move(K,[-.8,1.2],[-1.25,.3],Math.min(1.0,(u-.9)*1.2),{S:.3,em:'happy'},u);if(u>2.0){p.hR=[.14,-.2,.28];p.face=em('happy')}return p});
   A(G,u=>{const p=stand(G,-1.65,.2,.35,{},u);p.hR=[.14,.02,.34];p.curl=[.4,mix([0],[1],seg(1.9,2.2,u))[0]];p.face=u<1.2?em('sad'):F('happy','grin',[.6,.4,.6,.4]);return p});
   return ''}]];
// ---------------- outro (under 15 s)
const outroStage=(c,v,o={})=>{use('lawn2');view(...v);const q=SIGN.c||(SIGN.c=decal(1.04,.26,textTex('إلا إذا أحد يناديك',{fill:'#4a3018',stroke:'#fff3d0',size:122,sw:8})));add(q);q.position.set(2.16,2.08,-1.8);q.rotation.z=.07;
  A(K,u=>{const p=stand(K,o.x??-.9,1.2,o.yaw??.2,{},u);p.face=blink(talk(em('happy'),u,.1,o.talk??3),u);if(o.k)o.k(p,u);return p});cat(CAT,{x:1.9,z:.4,yaw:-.3,sit:1});};
const btn=(u,x,y,label,fill,icon)=>u<0?'':grp(x,y,EZ.back(clamp(u/.35)),`<rect x="-190" y="-78" width="380" height="156" rx="44" fill="${fill}" stroke="#2a1420" stroke-width="10"/>`+grp(108,0,1,icon)+txt(-55,26,label,66,'#fff',8,'#2a1420'));
const LIKE='<path d="M-38 8 h18 v40 h-18z M-16 8 L6 -44 q20 -6 16 20 l-4 18 h30 q14 4 8 18 l-10 28 h-46z" fill="#fff" stroke="#2a1420" stroke-width="6"/>';
const PLAY='<circle r="46" fill="#fff"/><path d="M-14 -24 L28 0 L-14 24z" fill="#e23b3b"/>';
const BELL='<path d="M-36 26 q12 -12 12 -36 q0 -30 24 -30 q24 0 24 30 q0 24 12 36z" fill="#fff" stroke="#2a1420" stroke-width="6"/><circle cy="40" r="11" fill="#fff" stroke="#2a1420" stroke-width="5"/>';
S[110]=[
 [0,c=>{outroStage(c,[960,580,1.25+c.k*.15],{x:-.2,yaw:0,k:(p,u)=>{const a=seg(.9,1.3,u,'back');p.hR=mix(p.hR,[.12,-.04,.5],a);p.point=[0,1];p.curl=[.4,.1];p.lean=.08*a}});return pop(c.u-.3,'وصلت لين هنا؟',960,140,90,'#fff')+pop(c.u-1.8,'أنت ما تخلي أحد وراك',960,960,72,'#ffd23f')}]];
S[111]=[
 [0,c=>{outroStage(c,[960,580,1.2],{k:(p,u)=>{const b=Math.floor(u/.7)%2;p.hR=[.34,b?.06:-.02,.24];p.curl=[.4,.2]}});const a=seg(c.d*.3,c.d*.42,c.u);if(a>0){}
   return btn(c.u-.1,1180,300,'لايك','#3a7ad9',LIKE)+btn(c.u-.8,1180,490,'اشترك','#e23b3b',PLAY)+btn(c.u-1.5,1180,680,'الجرس','#e0a020',BELL)+(c.u>c.d*.45?grp(960,920,EZ.back(clamp((c.u-c.d*.45)/.35)),`<rect x="-620" y="-85" width="1240" height="165" rx="36" fill="#fff6e0" stroke="#3a2140" stroke-width="10"/>`+txt(0,28,'لمن ترجع بدون تفكير؟',74,'#3a2140',0)):'')}]];
S[112]=[
 [0,c=>{outroStage(c,[960,560,1.1],{x:-1.1,yaw:.35,talk:2,k:(p,u)=>{const a=seg(1.4,1.8,u,'back');p.hL=mix(p.hL,[-.4,.14,.24],a);p.curl=[.1,.5]}});const k=EZ.back(clamp((c.u-.1)/.45));
   let leafs='';for(let i=0;i<26;i++){const a=i/26*6.283+c.u*.35;leafs+=`<ellipse cx="${Math.cos(a)*470}" cy="${Math.sin(a)*215}" rx="38" ry="18" fill="${i%2?'#4d8a38':'#7ab84a'}" stroke="#173a1a" stroke-width="5" transform="rotate(${a*57.3+90} ${Math.cos(a)*470} ${Math.sin(a)*215})" opacity="${clamp(c.u*1.4-i*.03)}"/>`}
   return grp(1200,500,k*.95,`<rect x="-440" y="-185" width="880" height="370" rx="60" fill="#aab4c4" stroke="#3a4152" stroke-width="14"/>`+leafs+txt(0,0,'خطّاف',170,'#fff',20,'#2a3142')+txt(0,115,'كل سؤال وراه حكاية!',60,'#ffd23f',10,'#2a3142'))}]];
export default S;
