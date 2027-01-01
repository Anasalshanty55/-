// opening + level 1 (the door) + level 2 (first wall)
import * as R from './common.js';
const {THREE,V,clamp,lerp,span,kick,EZ,kf,mix,K,G,MU,BK,BO,B2,TN,CAT,KIT,P,F_,use,A,cam,shake,view,cat,add,kite,phone,handPos,houseWindow,smell,inked,toonMat,ball,
  stand,move,sit,kneel,turn,glance,em,talk,blink,F,txt,grp,rect,slam,pop,stepCounter,speed,clock,zzz,bubble,tally,stamp,nameTag,chalk,flash,AR,L,T,seg,kRun,rRun,rn}=R;
const S={};
// ---- the step counter runs through the whole cold open
const steps=t=>{if(t<.7)return'';const n=Math.round(kf(t,[[.7,27],[T(1,.9),20,'lin'],[T(3,.9),5,'lin'],[T(4,1),3,'lin']]));
  const ph=(t*3.1/.62)%1;return stepCounter(n,ph*.32,lerp(-220,200,EZ.back(clamp((t-.7)/.3))),175)};
const night=(z,o={})=>{const s=use('night');s.litter(F_.t,z,o.c||{x:0,y:1,z});if(o.glow!==false)s.exitGlow(z+(o.far||22),o.gap??1.7);if(o.wave!==false)s.waveAt(z-(o.wd||6),F_.t);return s};
const Z=t=>3.1*t; // metres run in the cold open
const chase=(o={})=>{const z=Z(F_.t),z0=Z(F_.t-F_.u);A(K,u=>{const p=kRun(z0,{em:o.em})(u);if(o.mod)o.mod(p,u);return p},{wind:.03});return z};
S[0]=[
 [0,c=>{const z=Z(c.t);night(z,{wd:5});chase({em:'scared'});cam([.5-c.k*.4,.45+c.k*.2,z+3.7-c.k*.6],[0,.95,z],40,.04-c.k*.04);shake(.45,.05);
   return steps(c.t)+slam(c.t-.45,'اركض!',1540,240,190)+speed(c.t,.5*(1-c.k))}],
 [.38,c=>{const z=Z(c.t);night(z,{wd:4.6});chase();cam([-4.4+c.k*.5,1.0+c.k*.2,z+1.1-c.k*.9],[0,.95,z+.35],38);P.night.side[0].userData.off=true;return steps(c.t)+slam(c.t-.45,'اركض!',1540,240,190)}],
 [.7,c=>{const z=Z(c.t);night(z,{wave:false});chase();cam([.8-c.k*.3,2.3-c.k*.4,z-3.6+c.k*.7],[0,.75,z+3],46);shake(.2,.09);return steps(c.t)}]];
S[1]=[
 [0,c=>{const z=Z(c.t);night(z,{gap:lerp(1.9,.9,c.k),far:19,wave:false});chase();cam([.6,1.75,z-2.6+c.k*.5],[0,.95,z+6],38);return steps(c.t)}],
 [.55,c=>{const z=Z(c.t);night(z,{gap:lerp(1.0,.4,c.k),far:15,wave:false});chase();cam([-.5,1.5,z-1.9],[0,1.2,z+10],30-c.k*4);return steps(c.t)+pop(c.u-.2,'الفتحة تضيق!',960,900,90,'#ffd23f')}]];
S[2]=[
 [0,c=>{const z=Z(c.t);night(z,{wave:true,wd:7});chase({mod:p=>{p.face=em('listen',[-.9,0])}});A(G,rRun(Z(c.t-c.u)-3.4,{call:true,x:-.4}),{wind:.02});
   cam([1.5-c.k*.35,1.6,z+2.4],[-.35,.75,z-2.2],36-c.k*5);return steps(c.t)}],
 [.5,c=>{const z=Z(c.t);night(z,{wd:6});chase();const gz=z-3.4;A(G,u=>{const p=rRun(Z(c.t-c.u)-3.4,{call:true,x:-.35})(u);p.hR=[.06,.04,.42];p.curl=[.8,.1];p.head[1]-=.1;return p},{wind:.02});
   cam([.35-c.k*.35,.8,gz+2.3-c.k*.5],[-.35,.72,gz],36,.04);return steps(c.t)+bubble(c.u-.1,1520,250,'انتظرني!',86,4)}]];
S[3]=[
 [0,c=>{const z=Z(c.t);night(z);chase({mod:p=>{glance(p,span(c.u,.4,1.3,'io')*.75,-1);p.face=em('scared',[-span(c.u,.15,.4),0])}});
   cam([-1.35-.15*c.k,1.25,z+2.3-c.k*.45],[0,1.07,z],34,-.03*c.k);return steps(c.t)}],
 [.55,c=>{const z=Z(c.t),zw=Z(T(3,.55))+1.5-3.2;const s=night(z,{wave:false});s.crack(0,zw,span(c.u,0,.35,'out'));s.rise(0,zw-.1,span(c.u,.3,1,'back')*.55);s.stones.burst(c.u-.3,0,zw,2);s.puffs.puff(c.u,[[.3,-1,zw+.4,10,.6],[.32,1,zw+.4,10,.6]]);
   chase({mod:p=>{glance(p,.5,-1)}});cam([1.4,1.9,z+4],[0,.5,z-2.6],40,.05);shake(.35,.1);return steps(c.t)}]];
S[4]=[
 [0,c=>{const z=Z(c.t);night(z,{wd:5.4});chase({mod:p=>{glance(p,.34*span(c.u,0,.5),-1);p.face=em('worried',[-1+2*span(c.u,.8,1),0])}});
   cam([-.75+c.k*.15,1.22,z+1.95-c.k*.35],[0,1.18,z],30);return steps(c.t)+pop(c.u-.1,'تلتفت؟',1500,420,120,'#fff','#150d1e',-5)+pop(c.u-1,'ولا تكمل؟',430,620,110,'#ffd23f','#150d1e',4)}],
 [.72,c=>{return rect('#000',1)+`<circle cx="960" cy="540" r="${14*(1-c.k)+3}" fill="#fff"/>`+txt(960,700,'...',90,'#fff',0)}]];
// ---------------- rewind, then the morning
const sleeping=(b=1,wake=0)=>{const s=use('room');s.setBed(b,0,F_.t);return s};
const lie=(u,wake=0)=>{const br=Math.sin(F_.t*2.4);const p=stand(K,0,0,0,{},u);return{...p,hip:.56,lean:.04,side:0,sway:0,knees:.4,wL:[-.14,.06,.16,-.2],wR:[.1,0,-.02,.2],tip:[.4,.2],
  hL:[-.26,-.24,.2+br*.008],hR:[.16,-.12,.3+br*.012],curl:[.2,.2],head:[.15,.05,-.18],squash:br*.018,face:wake?em('surprised',[1,0]):em('sleep')}};
const LIE=()=>{A(K,u=>lie(u),{shadow:false});const g=K.group;g.position.set(-1.78,.7,-1.5);g.rotation.z=1.44;F_.S.sh.add(-1.8,-1.45,2.2,.5,.25,.545)};
S[5]=[
 [0,c=>{const s=use('night');s.litter(-c.u*6+40,40,{x:0,y:1,z:40});A(K,u=>kRun(40-c.u*0)(Math.max(0,1.4-u*1.4)),{});F_.S.cam.fov=40;cam([.6,1.5,45],[0,.9,43],40);
   F_.filter='sepia(.8) saturate(.7) contrast(1.15) brightness(.92)';return clock(c.u,1440,360,.85)+pop(c.u-.2,'صبح اليوم',960,960,90,'#ffe9b0')+speed(c.t,.4)}],
 [.5,c=>{sleeping();LIE();view(600-c.k*30,640,1.75+c.k*.2);return zzz(c.t,560,470)+flash(c.u)}]];
// ---- level 1: Reem and her kite
const hopReem=(x,z,yaw,u,o={})=>{const h=Math.abs(Math.sin(u*6.2))*(o.hop??.16);const p=stand(G,x,z,yaw,{},u);p.y=h;p.wL[1]+=h;p.wR[1]+=h;p.hip-=h<.04?.04:0;p.squash=h<.03?-.05:.03;
  p.hR=[.3,.15+Math.sin(u*9)*.07,.18];p.hL=[-.24,-.05+Math.sin(u*9+2)*.08,.2];p.curl=[0,.9];p.spread=1;p.lean=.1;p.face=talk(em('happy'),u,.3,99);return p};
const reemKite=(o={})=>{const h=handPos(G,1);kite(h.x+(o.dx??-.12),h.y+(o.dy??.42),h.z+.1,{hand:h,s:o.s??.75,rz:-.2})};
const wakeSit=(u,o={})=>{const p=sit(K,-1.5,-1.08,.5,.5,{},u);p.face=blink(em(o.em||'bored',[0,-.8]),u);p.hR=[.08,-.16,.3];p.hL=[-.1,-.18,.28];p.head=[0,.3,.03];p.curl=[.55,.55];p.hR[1]+=Math.max(0,Math.sin(u*5.5))*.012;return p};
const withPhone=()=>{const a=handPos(K,0),b=handPos(K,1);phone(a.lerp(b,.5).add(V(.01,.06,.02)),K.f.yaw,0,.9)};
S[6]=[
 [0,c=>{sleeping();const inK=seg(0,.8,c.u,'out');A(G,u=>hopReem(lerp(1.8,-.35,seg(0,.8,u,'out')),-.9,-1.35,u,{hop:.12}));reemKite({});LIE();view(880,650,1.35);return nameTag(c.u-.4,'ريم','سبع سنين',1500,880)}],
 [.5,c=>{sleeping(1);A(G,u=>hopReem(-1.05,-.55,-2.2,u));const h=handPos(G,1);kite(-2.45+Math.sin(c.u*7)*.18,1.25+Math.abs(Math.sin(c.u*6.2))*.12,-1.0,{hand:h,s:.9,rz:Math.sin(c.u*7)*.35});
   if(c.k<.55)LIE();else{A(K,u=>lie(u,1),{shadow:false});const g=K.group;g.position.set(-1.78,.7,-1.5);g.rotation.z=1.44}view(560,600,1.9+c.k*.15);shake(c.d*.55,.06);return nameTag(c.u-.2,'وطيارة ورق','صفرا',1500,880)}]];
S[7]=[
 [0,c=>{sleeping(0);A(K,u=>wakeSit(u));withPhone();A(G,u=>{const p=stand(G,-.72,-.72,-1.6,{},u);p.hR=[.3,.1,-.28];p.curl=[.8,.1];p.point=[0,1];p.face=talk(em('surprised'),u,0,1.6);p.lean=.14;p.head=[.55,-.12,0];return p});
   view(700,610,2.0);return bubble(c.u-.15,1420,330,'شوف وش برا!',80,3)}],
 [.52,c=>{sleeping(0);const pull=seg(0,.25,c.u,'out')*(1+.35*Math.sin(c.u*14));A(K,u=>{const p=wakeSit(u);p.side=pull*.07;p.hL[0]-=pull*.12;return p});withPhone();
   A(G,u=>{const p=stand(G,-.93,-.8,-1.45,{},u),y=Math.sin(u*14)*.5;p.hL=[-.02,-.08,.36-y*.07];p.hR=[.2,-.1,.3-y*.07];p.curl=[.9,.9];p.lean=-.16-y*.06;p.face=em('plead');p.head=[.2,-.12,.05];return p});
   view(640,600,2.5-c.k*.2);return bubble(c.u-.4,1480,420,'بعدين',120,5)+pop(c.u-1.2,'رقبتك ما تتحرك',960,980,60,'#ffd23f')}]];
S[8]=[
 [0,c=>{sleeping(0);A(K,u=>wakeSit(u,{em:'smug'}));withPhone();view(590,560,2.9+c.k*.4);return tally(c.u-.2,1440,340)}],
 [.6,c=>{sleeping(0);A(K,u=>wakeSit(u,{em:'bored'}));withPhone();A(G,u=>{const p=stand(G,-.6,-.6,-.4,{},u);p.head=[0,.28,.08];p.lean=.12;p.hL=[-.15,-.34,.05];p.hR=[.15,-.34,.05];p.face=blink(em('sad'),u);return p});view(760,610,2.05);return tally(c.u+2.2,1440,340)}]];
const toWindow=u=>{const a=[-.9,-1.0],b=[2.35,-3.15],k=clamp(u/1.1),D=Math.hypot(b[0]-a[0],b[1]-a[1]);return{a,b,k,D}};
S[9]=[
 [0,c=>{const s=sleeping(0);A(K,u=>{const p=wakeSit(u,{em:'surprised'});p.head=[-.9,-.1,0];p.face=em('surprised',[-1,0]);p.squash=kick(u,.1,.09,2.5,5);return p});withPhone();view(700,560,2.2);shake(.1,.08);
   return bubble(c.u-.1,1300,260,'آااه!',110,-8)+bubble(c.u-.3,1660,430,'يا ساتر!',80,6)+speed(c.t,.35,1400,320,'#7a3020')}],
 [.35,c=>{const s=sleeping(0);A(K,u=>{const {a,b,k,D}=toWindow(u);if(k<1){const p=move(K,a,b,D*k,{run:true,S:.45,em:'surprised'},u);return p}const p=stand(K,b[0],b[1],Math.PI-.1,{},u);const o=seg(1.1,1.5,u,'back');p.hL=[-.4,.08,.24];p.hR=[.4,.08,.24];p.curl=[.1,.1];p.face=em('surprised');return p});
   const open=seg(1.35,1.75,c.u,'back');F_.S.setBed(0,open,c.t);view(1250,470,1.5+c.k*.15);return flash(c.u-1.4,'#fff6da',.4)}],
 [.72,c=>{const s=sleeping(0);F_.S.setBed(0,1,c.t);A(K,u=>{const p=turn(K,2.35,-3.15,Math.PI,Math.PI*2-.25,seg(0,.7,u),{},u);const a=seg(.6,.95,u,'back');p.hL=mix(p.hL,[-.3,.16,.24],a);p.hR=mix(p.hR,[.3,.16,.24],a);p.face=u<.3?em('surprised'):em('wow');return p});
   view(1420-c.k*30,430,2.5+c.k*.3);shake(.75,.05);return ''}]];
// ---- the gate
const onlooker=(ch,x,z,yaw,o={})=>A(ch,u=>{const p=stand(ch,x,z,yaw,{},u),L_=ch.o.upper+ch.o.fore;p.head=[Math.sin(u*.8+x)*.08,-.22,0];
  if(o.film!==false){p.hR=[.1,-.02,L_*.75];p.hL=[-.1,-.04,L_*.72];p.curl=[.6,.6]}p.face=blink(em(o.em||'surprised'),u,x);return p});
const filming=(ch)=>{const a=handPos(ch,0),b=handPos(ch,1);const q=a.lerp(b,.5);return q};
const crowd=(o={})=>{[[TN[0],-2.9,-1.3,2.6],[TN[1],-1.9,-2.0,2.8],[TN[2],-.7,-1.8,2.9],[TN[3],.5,-2.2,3.1]].forEach(([ch,x,z,y],i)=>{onlooker(ch,x,z,y,o)});
  if(o.film!==false)phone(filming(TN[2]),TN[2].f.yaw,0,1.4)};
S[10]=[
 [0,c=>{use('gate');crowd();view(960,lerp(700,380,c.k),1.05+c.k*.2);return pop(c.u-.3,'جدران لين آخر السما',960,960,80,'#fff')}],
 [.6,c=>{use('gate');view(1540-c.k*20,480+c.k*140,2.0+c.k*.8);return pop(c.u-.2,'وباب ضيق واحد',560,920,80,'#ffd23f')}]];
S[11]=[
 [0,c=>{use('gate');view(1540,440,3.3);const w=['لا','تلتفت','وراك'];let s=`<rect x="510" y="90" width="900" height="230" rx="30" fill="#d9c49a" stroke="#6a4a2a" stroke-width="14"/><rect x="535" y="115" width="850" height="180" rx="16" fill="none" stroke="#9a7a4a" stroke-width="6"/>`;
   const full='لا تلتفت وراك',n=clamp(c.u/(c.d*.65));s+=`<clipPath id="cv"><rect x="${1360-n*800}" y="90" width="${n*800+60}" height="240"/></clipPath><g clip-path="url(#cv)">`+txt(960,243,full,118,'#4a3018',3,'#fff3d0')+'</g>';
   for(let i=0;i<40;i++){const x=1330-n*740+rn(i)*90-45,y=320+((c.u*(140+rn(i+1)*200)+rn(i+2)*300)%330);s+=`<circle cx="${x}" cy="${y}" r="${3+rn(i+3)*6}" fill="#c8ac7a" opacity="${.8*(1-(y-320)/330)}"/>`}return s}]];
const apronDad=(mod)=>A(BK,u=>{const p=stand(BK,-2.4,-.5,.5,{},u);p.hR=[.1,-.05,.36];p.hL=[-.08,-.1,.34];p.curl=[.6,.6];p.head=[-.2,.22,0];p.face=blink(em('bored',[0,-.8]),u);if(mod)mod(p,u);return p});
const pullingBoy=()=>A(BO,u=>{const y=Math.sin(u*9);const p=stand(BO,-1.72,-.35,-1.2,{},u);p.hL=[-.05,-.02,.32-y*.04];p.hR=[.08,-.05,.34-y*.04];p.lean=-.14-y*.04;p.curl=[.9,.9];p.head=[.15,-.4,0];p.face=talk(em('plead'),u,.2,99);return p});
S[12]=[
 [0,c=>{use('gate');crowd();A(K,u=>stand(K,1.5,-.4,2.7,{head:[.25*Math.sin(u),-.18,0],face:blink(em('surprised'),u)},u));view(900+c.k*80,660,1.3);return pop(c.u-.2,'الكل يصور',1560,240,90,'#ffd23f')+(c.u%1.1<.12?rect('#fff',.35):'')}],
 [.5,c=>{use('gate');apronDad();phone(filming(BK),BK.f.yaw,0,1.6);pullingBoy();view(330,590,2.2+c.k*.2);return bubble(c.u-.15,760,250,'يا بابا!',96,-3)}]];
const mumAt=(x,z,emo,say)=>{houseWindow(x,z+.04,0);A(MU,u=>{const p=stand(MU,x,z-.14,0,{},u);p.y=.24;p.wL[1]=p.wR[1]=.24;const w=Math.sin(u*8);p.hR=[.34,-.05+w*.07,.3];p.hL=[-.24,-.3,.3];p.curl=[.3,0];p.head=[0,.08,.05];p.face=say?talk(em(emo),u):blink(em(emo),u);return p},{shadow:false})};
S[13]=[
 [0,c=>{use('gate');mumAt(-2.1,-.9,'stern',true);view(330,590,2.3);return bubble(c.u-.15,1350,280,'لا تتأخرون!',96,3)+bubble(c.u-1.5,1420,560,'الخبز على النار!',66,-3)}],
 [.62,c=>{use('gate');mumAt(-2.6,-1.6,'calm');A(K,u=>{const p=stand(K,-.5,.2,-.15,{},u);const s=seg(.2,.9,u);p.head=[-.15,-.2*s,.06*s];p.lean=-.08*s;p.face=s>.5?F('happy','smile',[.6,0,.6,0]):em('calm');p.squash=.03*Math.sin(u*5)*s;return p});
   smell([-2.4,1.5,-1.3],[-.52,1.22,.48],.16,.028,seg(0,1,c.u));view(700,580,2.0);return ''}]];
S[14]=[
 [0,c=>{use('gate');const k=seg(.4,2.2,c.u,'lin'),x=lerp(2.75,1.7,k),z=lerp(-2.2,-.9,k),yaw=Math.atan2(-1.05,1.3);cat(CAT,{x,z,yaw,walk:k*1.7,moving:k<1,carry:k<.98,tailUp:1});if(k>=.98)cat(KIT,{x:x-.28,z:z+.24,yaw:2.2,sit:1,look:Math.sin(c.u*5)*.4});
   view(1420,720,2.4);return pop(c.u-1.8,'ميااو',1500,300,90,'#ffd23f')}],
 [.65,c=>{use('gate');cat(CAT,{x:1.7,z:-.9,yaw:-.6,nod:.35*Math.sin(c.u*3),tailUp:.6});cat(KIT,{x:1.42,z:-.66,yaw:2.2,sit:1,tilt:Math.sin(c.u*4)*.2});view(1340,790,3.6+c.k*.3);return''}]];
S[15]=[
 [0,c=>{use('gate');const a=seg(.2,1.6,c.u),yaw=-.6+a*Math.PI*2;cat(CAT,{x:1.7,z:-.9,yaw,walk:a*1.6,tailUp:1});cat(KIT,{x:1.42,z:-.66,yaw:2.2,sit:1,look:a*1.2-.6});view(1340,790,3.4);
   return pop(c.u-.5,'لفة كاملة...',560,300,80,'#fff')}],
 [.52,c=>{use('gate');const k=seg(0,1.7,c.u,'lin'),x=lerp(1.7,2.85,k),z=lerp(-.9,-2.3,k);cat(CAT,{x,z,yaw:Math.atan2(1.15,-1.4),walk:k*1.8,moving:k<1,tailUp:1});cat(KIT,{x:1.42,z:-.66,yaw:.6,sit:1,look:1});
   view(1500,700,2.2+c.k*.3);return pop(c.u-1,'بس من يحسب القطاوة؟',700,240,84,'#fff')}]];
S[16]=[
 [0,c=>{use('gate');crowd({em:'surprised'});const x=lerp(-3,2.9,seg(0,c.d*.9,c.u,'lin')),y=2.5+Math.sin(c.u*4)*.18;kite(x,y,-1.4,{s:1,rz:-.35,tail:[-.5,-.2,0]});view(960,560,1.15);return bubble(c.u-.2,420,250,'طيارتي دخلت!',74,-4)}],
 [.5,c=>{use('gate');A(K,u=>{const p=stand(K,.2,.3,-.25,{},u);p.hR=[.1,-.16,.34];p.hL=[-.1,-.18,.32];p.head=[0,.32,.04];p.curl=[.6,.6];p.face=blink(em('bored',[0,-.9]),u);return p});withPhone();
   const k=seg(0,c.d,c.u,'lin');A(G,u=>move(G,[-1.4,-.7],[2.75,-2.2],1+u*1.3,{run:true,S:.4,em:'happy',over:{}},u));view(880,620,2.0);return bubble(c.u-.6,1500,330,'بعدين...',100,4)}]];
S[17]=[
 [0,c=>{use('gate');A(K,u=>{const p=stand(K,.2,.3,-.25,{},u);const up=seg(.5,.85,u,'back');p.hR=[.1,-.16,.34];p.hL=[-.1,-.18,.32];p.head=[lerp(0,.9,up),lerp(.32,-.08,up),0];p.curl=[.6,.6];p.face=up<.5?em('bored',[0,-.9]):em('surprised',[1,0]);return p});withPhone();view(1000,590,3.2);return''}],
 [.42,c=>{use('gate');const k=seg(0,c.d*.9,c.u,'lin');A(G,u=>{const p=move(G,[2.2,-1.5],[2.9,-2.9],clamp(u/c.d)*1.4,{S:.36,em:'calm'},u);return p});
   view(1550,660,3.0+c.k*.5);const dk=seg(.4,c.d,c.u,'lin');return `<radialGradient id="dk"><stop offset="55%" stop-color="#05060c"/><stop offset="100%" stop-color="#05060c" stop-opacity="0"/></radialGradient><ellipse cx="${1520}" cy="640" rx="${210+dk*90}" ry="${430+dk*90}" fill="url(#dk)" opacity="${dk}"/>`+pop(c.u-.5,'ضفيرتها...',480,900,90,'#fff')}]];
S[18]=[
 [0,c=>{use('gate');A(K,u=>{const a=seg(0,.5,u);const p=stand(K,.2,.3,lerp(-.25,.9,a),{},u);p.hR=mix([.1,-.16,.34],[.12,-.34,.06],seg(0,.4,u));p.face=em('determined');p.squash=kick(u,.45,.06,3,7);return p});if(c.u<.35)withPhone();view(1000,620,2.6);return pop(c.u-.2,'الجوال في الجيب',1500,260,60,'#fff')}],
 [.28,c=>{use('gate');A(K,u=>move(K,[.2,.3],[2.9,-2.6],u*2.6,{run:true,S:.55},u),{wind:.02});view(1200+c.k*300,620,1.7+c.k*.4);return speed(c.t,.4)+pop(c.u-.2,'ريم!',600,300,130,'#ffd23f')}],
 [.75,c=>{use('gate');A(K,u=>move(K,[2.4,-1.9],[3.1,-3.3],u*1.6,{run:true,S:.55},u));view(1550,600-c.k*60,3.0+c.k*.8);return `<g opacity="${1-c.k*.3}">`+txt(960,120+c.k*70,'لا تلتفت وراك',120,'#f0dcb0',16,'#3a2a18')+'</g>'+rect('#000',seg(c.d-.4,c.d,c.u))}]];
// ---------------- level 2: the first wall
const green=(z)=>{const s=use('green');s.litter(F_.t,z,{x:0,y:1,z},1);s.exitGlow(z+30,2.2);return s};
const jog=(z0,o={})=>u=>{const p=move(K,[o.x||0,0],[o.x||0,1000],z0+(o.sp??1.9)*u,{run:true,S:.5,lift:.18,em:o.em||'worried'},u);p.lean=.16;return p};
S[19]=[
 [0,c=>{const z=20+1.9*c.u;green(z);A(K,jog(20,{em:'soft'}));const kx=lerp(-.4,1.9,seg(.8,c.d,c.u));kite(kx,1.75+Math.sin(c.u*5)*.1,z+5.5,{s:.9,rz:-.3});cam([-.9,1.75,z-3],[0,1.1,z+4],42);return pop(c.u-.3,'هه هه',1450,280,80,'#ffd23f',"#150d1e",6)+pop(c.u-.9,'هه...',1620,200,56,'#ffd23f',"#150d1e",9)}]];
S[20]=[
 [0,c=>{const z=30+1.9*c.u;green(z);A(K,jog(30));cam([2.6-c.k*.5,1.2,z+1.6-c.k],[0,.95,z],40);P.green.side[1].userData.off=true;return bubble(c.u-.1,420,300,'خطّاف! ارجع!',82,-4)+speed(c.t,.2)}],
 [.5,c=>{const z=30+1.9*(c.u+T(20,.5)-T(20));green(z);A(K,u=>{const p=jog(30+1.9*(T(20,.5)-T(20)))(u);const g=seg(0,.8,u);p.head=[lerp(0,-2.0,g),0,-.1*g];p.twist=lerp(p.twist,-.6,g);p.face=talk(em('call',[-g,0]),u,.4);return p});
   cam([-2.0,1.35,z-.2+c.k*.4],[.1,1.05,z],40,-.05);P.green.side[0].userData.off=true;return bubble(c.u-.5,1480,260,'جاي يا أمي!',74,5)}]];
const WALL=40;
const fall=(u)=>{const p=stand(K,0,WALL+.9,0,{},u);const a=seg(0,.32,u,'in'),y=Math.sin(Math.PI*clamp(u/.45))*.35;p.lean=1.5*a;p.hip=lerp(.565,.16,a);p.y=y*(1-seg(.3,.45,u));p.wL=[-.15,.04,WALL+.9-.65*a,0];p.wR=[.16,.1*a,WALL+.9-.55*a,0];p.tip=[1.2*a,1.4*a];
  p.hL=[-.42,lerp(-.3,.16,a),.22];p.hR=[.44,lerp(-.3,.12,a),.2];p.head=[0,-.9*a,0];p.knees=.4;p.curl=[0,0];p.squash=kick(u,.34,.12,3,7);p.face=u<.34?em('terror'):em('strain');return p};
S[21]=[
 [0,c=>{const s=green(WALL);s.rise(0,WALL,span(c.u,0,.45,'back'));s.crack(0,WALL,span(c.u,0,.15,'out'));s.stones.burst(c.u-.05,0,WALL);s.puffs.puff(c.u,[[.05,-1.2,WALL+.5,14,.9],[.08,1.2,WALL+.5,14,.9],[.4,0,WALL+1.3,10,.7]]);
   A(K,fall);cam([1.5,.8,WALL+3.8-c.k*.4],[0,.85,WALL+.4],46,.07);shake(.02,.2);shake(.36,.1);return slam(c.u-.05,'بووم',1380,300,230,'#fff','#c2263a',8,1.2)+flash(c.u,'#ffb080',.2)}]];
const atWall=(x,z,yaw,u,o={})=>stand(K,x,z,yaw,o,u);
const wallUp=(z=WALL)=>{const s=green(z);s.rise(0,z,1.05);return s};
S[22]=[
 [0,c=>{wallUp();A(K,u=>{const p=atWall(Math.sin(u*1.3)*.5,WALL+.75,Math.PI,u);const w=Math.sin(u*6);p.hL=[-.24+w*.06,-.05+w*.12,.42];p.hR=[.24+w*.06,-.05-w*.12,.42];p.curl=[0,0];p.spread=1;p.face=em('worried');return p});
   cam([.9-c.k*1.5,1.3,WALL+3.6],[0,1.0,WALL],40);return ''}],
 [.55,c=>{wallUp();A(K,u=>{const p=turn(K,0,WALL+.9,Math.PI,Math.PI*2.35,seg(0,1.6,u),{},u);p.face=em('scared');return p});cam([-.6,2.3,WALL+4.2+c.k*.5],[0,.8,WALL],44);return pop(c.u-.2,'وين الباب؟',1480,260,80,'#fff')}]];
S[23]=[
 [0,c=>{wallUp();const a=seg(.5,1.4,c.u);A(K,u=>{const p=atWall(0,WALL+1.0,.45,u);p.head=[-.35*seg(0,.6,u),-.12*seg(.6,1.6,u),.1];p.lean=-.08*seg(.9,1.8,u);p.face=u<1.2?em('listen',[-1,.2]):F('shut','smile',[.6,.8,.6,.8]);return p});
   smell([-1.9,1.0,WALL+.4],[.15,1.15,WALL+1.28],.24,.03,seg(0,1.6,c.u));cam([.9-c.k*.3,1.25,WALL+3.0-c.k*.5],[-.1,1.1,WALL+.9],34);return pop(c.u-1.6,'ريحة خبز أمك',1500,840,66,'#ffd23f')}]];
const earPose=u=>{const p=atWall(.02,WALL+.72,-.85,u);const a=seg(0,.6,u);p.side=.14*a;p.head=[-.1,0,.3*a];p.hR=[.12,-.08,.28];p.hL=[-.34,-.02,.18];p.curl=[.1,.1];p.face=u<1.9?em('listen',[0,.2]):em('terror');return p};
S[24]=[
 [0,c=>{wallUp();A(K,earPose);cam([.3,1.2,WALL+3.5-c.k*.5],[0,1.05,WALL+.7],32);return ''}],
 [.5,c=>{wallUp();A(K,u=>earPose(u+2));cam([.5,1.2,WALL+3.0-c.k*.35],[0,1.12,WALL+.7],27);return bubble(c.u-.15,1420,330,'بعدين...',110,6)}]];
S[25]=[
 [0,c=>{wallUp();A(K,u=>{const p=earPose(u+3);p.face=F('wide','closed',[1.2,.9,1.2,.9]);p.squash=kick(u,0,.06,3,6);return p});cam([-.6,1.15,WALL+2.7],[0,1.13,WALL+.7],23-c.k*3);
   return pop(c.u-.1,'صوتك أنت.',960,930,110,'#ff6a5a')+rect('#1a0010',.15)}]];
const BZ=WALL+1.4;
const jumpTurn=u=>{const k=seg(.25,.75,u,'lin'),p=stand(K,0,BZ,lerp(Math.PI,Math.PI*2,EZ.io(k)),{},u);const h=Math.sin(Math.PI*k)*.45;p.y=h;p.wL[1]+=h;p.wR[1]+=h;p.squash=kick(u,.75,.12,3,7)+(u<.25?-.06:0);p.hip-=(u<.25||k>=1)?.12:0;
  const g=seg(.6,.8,u,'back');p.hL=mix(p.hL,[-.2,.0,.34],g);p.hR=mix(p.hR,[.28,-.14,.3],g);p.curl=[mix([.4],[1],g)[0],mix([.4],[1],g)[0]];
  if(g>0){p.wL=[p.wL[0]-.14*g,p.wL[1],p.wL[2]+.14*g,p.wL[3]];p.wR=[p.wR[0]+.1*g,p.wR[1],p.wR[2]-.18*g,p.wR[3]];p.hip-=.07*g}p.face=u<.75?em('terror'):em('determined');return p};
S[26]=[
 [0,c=>{wallUp();A(K,jumpTurn);cam([1.5,.8+c.k*.2,BZ+2.7],[0,1.0,BZ],42,-.07);shake(.75,.07);return slam(c.u,'خشش!',1500,260,150,'#b8ff7a','#1a4a10',-9,1.2)+(c.u>.2&&c.u<1?speed(c.t,.5):'')}]];
S[27]=[
 [0,c=>{wallUp();A(K,u=>{const p=jumpTurn(u+1);p.face=u<.8?em('determined',[0,-.6]):em('surprised',[0,-.6]);p.head=[0,.16,0];return p});cat(CAT,{x:.15,z:BZ+1.35,yaw:Math.PI,sit:1,bored:true,tilt:.12,nod:-.2});cat(KIT,{x:-.3,z:BZ+.25,yaw:.3,sit:1});
   cam([2.5,.75,BZ+.75],[0,.65,BZ+.7],46);return pop(c.u-.6,'...',1300,300,130,'#fff')}],
 [.5,c=>{const s=wallUp();const zz=BZ+.75;s.crack(1,zz,span(c.u,0,.15,'out'));s.rise(1,zz,span(c.u,.12,.55,'back')*.62);s.stones.burst(c.u-.15,0,zz,1.5);s.puffs.puff(c.u,[[.15,-.8,zz,10,.6],[.18,.8,zz,10,.6]]);
   A(K,u=>{const p=jumpTurn(u+3);p.face=em('surprised',[0,0]);return p});cat(CAT,{x:.15,z:BZ+1.35,yaw:Math.PI,sit:1,bored:true});cam([2.7,2.4,BZ+2.6],[0,.6,BZ+.7],46);shake(.15,.14);return slam(c.u-.15,'بووم',500,260,180,'#fff','#c2263a',-8,1.1)}]];
const splitZ=BZ+1.55;
S[28]=[
 [0,c=>{const s=wallUp();s.rise(1,BZ+.75,.62);cat(KIT,{x:-.1,z:BZ+.4,yaw:.2,sit:1,nod:-.3,look:Math.sin(c.u*9)*.3});A(K,u=>{const p=stand(K,.1,BZ-.05,.0,{},u);p.head=[-.1,.42,0];p.face=em('surprised',[0,-1]);return p});
   cam([.75,.6,BZ+.72],[-.1,.35,BZ+.2],44);return pop(c.u-.2,'ميو! ميو!',1420,250,80,'#ffd23f')}],
 [.35,c=>{const s=green(BZ);s.rise(0,WALL,1.05);const a=seg(0,1.2,c.u),w=seg(1.2,2.4,c.u,'lin');cat(CAT,{x:lerp(.4,.1,a),z:BZ+2.7,yaw:lerp(0,Math.PI,a),walk:a*1.4+w*1.2,moving:c.u<2.4,tailUp:1,look:0});
   const open=seg(1.5,2.3,c.u,'io');s.door(0,BZ+1.6,open);cam([2.2,1.4,BZ+5.4],[0,.8,BZ+1.4],42);shake(1.5,.08);return slam(c.u-1.6,'انشق!',1500,250,130,'#ffe14a','#7a4a10',6,1.2)}],
 [.78,c=>{const s=green(BZ);s.rise(0,WALL,1.05);s.door(0,BZ+1.6,1);cat(CAT,{x:lerp(.1,.05,c.k),z:lerp(BZ+2.4,BZ+.9,seg(0,c.d,c.u,'lin')),yaw:Math.PI,walk:c.u*1.2,tailUp:1});cat(KIT,{x:-.15,z:BZ+.45,yaw:.1,sit:1});cam([-1.2,1.1,BZ-1.2],[0,.6,BZ+1.6],42);return''}]];
S[29]=[
 [0,c=>{const s=green(BZ);s.door(0,BZ-1.7,1);A(K,u=>{const p=stand(K,.1,BZ,.15,{},u);const a=seg(.1,.4,u,'back');p.hR=mix(p.hR,[.18,.16,.2],a);p.curl=[.5,mix([.4],[.9],a)[0]];p.point=[0,a>.5?1:0];p.head=[-.1,-.1*a,.14*a];p.lean=-.06*a;p.face=talk(em('smug'),u,.5,2.4);return p});
   cat(CAT,{x:.75,z:BZ+.5,yaw:-1.2,sit:1,bored:true});cam([.35,1.15,BZ+2.6-c.k*.4],[.15,1.0,BZ],34);return bubble(c.u-.7,1480,320,'القطوة تعرف فتحة!',56,4)+stamp(c.u-c.d*.62,'تحليل عبقري',500,420)}]];
export default S;
