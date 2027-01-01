window.DUR=DUR;window.ST=ST;
const $=i=>document.getElementById(i), FREEZE=11.9;
const rg=(id,stops,x=.4,y=.3,r=.75)=>`<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const lg=(id,stops,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const MYDEFS='<defs>'+rg('gloss',[[0,'#55556e'],[.45,'#181822'],[1,'#000',0]],.34,.28,.72)+rg('skin',[[0,'#ffd9c2'],[.65,'#efaa8c'],[1,'#c4745f']])+rg('coat',[[0,'#8d4fc4'],[.6,'#5b2a86'],[1,'#36164f']],.35,.28,.85)
 +rg('hat',[[0,'#4a4258'],[1,'#0f0c15']],.3,.3,.9)+lg('gold',[[0,'#fff0b0'],[.45,'#e8b23f'],[1,'#8a5a12']],1,1)+`<linearGradient id="goldf" gradientUnits="userSpaceOnUse" x1="0" y1="-10" x2="0" y2="12"><stop offset="0" stop-color="#fff0b0"/><stop offset="1" stop-color="#b87d1d"/></linearGradient>`
 +rg('dial',[[0,'#fffaf0'],[.7,'#f3e2bd'],[1,'#c9a873']],.45,.4,.65)+lg('wood',[[0,'#8a4f28'],[1,'#3b1d10']],.4,1)+lg('ctop',[[0,'#7a3f1f'],[1,'#c07a42']])+rg('bird',[[0,'#ffe680'],[1,'#f0a21c']])+lg('must',[[0,'#fdfbff'],[1,'#a79db8']])+lg('plane',[[0,'#fff'],[1,'#a9bbd8']])+rg('glow',[[0,'#ffd58a',.55],[1,'#ffd58a',0]],.5,.5,.5)+rg('shad',[[0,'#0d0508',.65],[.7,'#0d0508',.3],[1,'#0d0508',0]],.5,.5,.5)+'</defs>';
const shadow=(x,y,rx,ry,op=1)=>E(x,y,rx,ry,'url(#shad)',0,`opacity="${op}"`);
// counter drawn in code so characters can stand behind it
function counter(x,y,w,top,bot){let s=shadow(x+w/2,bot,w*.62,34)+P(`M${x+24} ${y} H${x+w-24} L${x+w} ${y+top} H${x}Z`,'url(#ctop)',5)+R(x,y+top,w,24,'#d2924f',6,5)+R(x+18,y+top+24,w-36,bot-y-top-24,'url(#wood)',4,6);
 const n=Math.max(2,Math.round(w/230)),pw=(w-36)/n;for(let i=0;i<n;i++){const px=x+18+i*pw+18;s+=R(px,y+top+48,pw-36,Math.max(30,bot-y-top-72),'#4a2514',10,4)+R(px+12,y+top+60,pw-60,Math.max(8,bot-y-top-96),'none',6,0,'stroke="#a8683a" stroke-width="3"')}
 return s+R(x+4,y+top+6,w-8,6,'url(#gold)',3,0)+L(`M${x+30} ${y+8} L${x+w*.45} ${y+8}`,'#fff',6,'opacity=".25"')}
const button=(x,y,s,press)=>G(x,y,s,shadow(0,16,100,22)+E(0,6,78,24,'url(#gold)',5)+E(0,-6,60,18,'#5a1018',4)+P(`M-52 ${-8+press*14} C-52 ${-60+press*44} 52 ${-60+press*44} 52 ${-8+press*14} Q0 ${12+press*14} -52 ${-8+press*14}Z`,'#e0304a',5)+E(-18,-34+press*36,16,8,'#fff',0,'opacity=".6"'));
// flying item with gravity then damped bounces: from -> to over [t0,t1]
function toss(t,t0,t1,from,to,arc,b){if(t<t1){const k=clamp((t-t0)/(t1-t0));return{x:lerp(from[0],to[0],k),y:lerp(from[1],to[1],k)-Math.sin(k*Math.PI)*arc,h:1,k,sq:0,air:true}}
 let u=t-t1,h=b,d=.24;while(u>d&&h>6){u-=d;h*=.32;d*=.62}const y=h>6?Math.sin(u/d*Math.PI)*h:0;return{x:to[0]+26*(1-Math.exp(-(t-t1)*5)),y:to[1]-y,k:1,sq:kick(t,t1,.35,4,9),air:false,hh:y}}
const item=(q,sh,svg,s,rot,floor)=>q.k<=0?'':shadow(q.x,floor+14,sh*(q.air?.6+q.k*.4:1),sh*.22,q.air?q.k*.8:1)+G(q.x,q.y,[s*(1+q.sq*.6),s*(1-q.sq)],svg,rot);
const dust=(t,at,x,y,n=8,sp=170)=>{const a=t-at;if(a<0||a>.75)return'';let s='';for(let i=0;i<n;i++){const d=(i/(n-1)-.5)*2;s+=C(x+d*sp*(1-Math.exp(-a*6)),y-rnd(i)*60*(1-Math.exp(-a*4)),10+26*a+rnd(i+3)*12,'#f2d9b8',0,`opacity="${.65*(1-a/.75)}"`)}return s};
const motes=(t,n=26)=>{let s='';for(let i=0;i<n;i++){const x=(rnd(i)*2000+t*(14+rnd(i+1)*30))%2000-40,y=(rnd(i+2)*1100-t*(10+rnd(i+4)*26)+2200)%1100;s+=C(x,y+Math.sin(t*2+i)*8,2+rnd(i+5)*4,'#ffe6a8',0,`opacity="${.25+.35*rnd(i+7)}"`)}return s};
const shake=(t,list)=>{let x=0,y=0;for(const[at,a]of list){x+=kick(t,at,a,11,10);y+=kick(t,at,a*1.4,8,10)}return[x,y]};
// title word: drops, squashes, trembles; whole words only so Arabic stays joined
function word(t,x,y,w,size,rot){if(t<0)return'';const k=EZ.back(clamp(t/.2)),s=.3+.7*k,tr=t>.35?Math.sin(t*55)*3:0;
 const tx=(d,f,o)=>X(d,d,w,size,f,o);
 return G(x+tr,y,s,[12,8,4].map(d=>tx(d,'#6b1020',{st:22,sc:'#6b1020'})).join('')+tx(0,'#ffd23f',{st:16,sc:'#3a0a12'})+tx(0,'#ffd23f'),rot)}
function tag(t,x,y){if(t<0)return'';const drop=kf(t,[[0,-380],[.34,0,'back']]),a=kick(t,.28,11,1.4,1.6)+Math.sin(t*2.4)*1.5;
 return G(x,drop,1,G(0,0,1,L(`M-110 -20 L-130 ${y} M110 -20 L130 ${y}`,'#c9a25a',6)+R(-190,y-6,380,140,'url(#dial)',22,8)+R(-174,y+10,348,108,'none',14,0,'stroke="#a3152f" stroke-width="5" stroke-dasharray="16 10"')+C(-130,y+14,9,'#3a2418',0)+C(130,y+14,9,'#3a2418',0)+X(0,y+92,'فتحنا أمس',62,'#7a1226'),a))}

// ---- K: KHTTAF
const blink=(t,at)=>t>at&&t<at+.17?Math.sin((t-at)/.17*Math.PI):0;
function K(o){const bl=Math.max(0,...(o.blinks||[]).map(b=>blink(T,b)));return khttaf({rim:'#ffd9a0',aF:[20,16],aN:[-18,14],eyes:'open',...o,ey:(o.ey??36)*(1-bl)})}
// ---- rich man motion
const runX=t=>kf(t,[[.24,190],[1.25,760,'lin'],[1.72,884,'out']]), vel=t=>(runX(t+.02)-runX(t-.02))/.04;
function runner(t){const S=118,x=runX(t),u=(x-190)/S,s=kf(t,[[.24,.6],[1.1,1,'out']]),y=kf(t,[[.24,846],[1.15,978,'out']]);
 const foot=j=>{const cyc=u/2+j*.5,n=Math.floor(cyc),c=cyc-n,mid=2*n-j+.5;let wx,lift=0;if(c<.5)wx=190+S*mid;else{const k=(c-.5)*2;wx=190+S*(mid+2*EZ.io(k));lift=Math.sin(k*Math.PI)*72}return[(wx-x)/s+(j?-30:30),-lift]};
 const skid=span(t,1.12,1.3)*(1-span(t,1.72,1.88)),set=span(t,1.72,1.88),mix=(a,b)=>[lerp(a[0],b[0],skid),lerp(a[1],b[1],skid)];
 let fF=mix(foot(0),[128,0]),fN=mix(foot(1),[34,0]);fF=[lerp(fF[0],52,set),fF[1]*(1-set)];fN=[lerp(fN[0],-52,set),fN[1]*(1-set)];
 const run=1-span(t,1.05,1.3),sw=Math.sin(u*Math.PI),bob=Math.abs(Math.sin(u*Math.PI))*-34*run, v=vel(t-.09), tl=clamp(v*.075,0,62)+kick(t,1.5,34,1.8,3.2);
 return{x,y,s,yaw:kf(t,[[.3,.65],[1.2,.5],[1.55,.8],[1.9,.6]]),drop:bob+skid*36,lean:14*run-19*skid+kick(t,1.72,12,2,4),sq:-bob*.0012*0+kick(t,1.25,.1,3,6),fF,fN,
  hF:[lerp(130-sw*80,210,skid),lerp(-330+Math.cos(u*Math.PI)*30,-390,skid)+set*120],hN:[lerp(-120+sw*110,-230,skid),lerp(-290-sw*40,-430,skid)+set*150],oF:true,oN:true,bF:1,bN:-1,
  tail:tl,tail2:tl*.75+kick(t,1.62,26,1.8,3),hat:[-clamp(vel(t-.12)*.03,0,30)+kick(t,1.35,50,1.6,4),-Math.max(0,kick(t,1.3,88,1.1,3.2))+bob*.25,-clamp(vel(t-.1)*.02,0,18)+kick(t,1.4,24,1.7,3.5)],
  f:{brow:1,eye:1.15,pup:.75,mo:.35+.2*Math.sin(t*19),sweat:1,look:[1,0]}}}

// ---- shots. each returns {bg,cam,blur,par,back,world,over}
const flash=(t,at,c='#fff',d=.2,op=.75)=>t>=at&&t<at+d?R(0,0,1920,1080,c,0,0,`opacity="${(1-(t-at)/d)*op}"`):'';
function door(t){const a=t<.22?Math.sin(t*95)*3*(t/.22):kf(t,[[.22,0],[.40,112,'out']])+kick(t,.40,14,2.4,3.5),c=Math.cos(rad(Math.min(a,120))),w=c>0?c:c*.5;
 const leaf=P('M0 806 V264 C0 60 300 60 300 264 V806Z','url(#wood)',8)+P('M30 400 V270 C34 130 140 110 136 150 V400Z M270 400 V270 C266 130 160 110 164 150 V400Z','#4a2514',5)+R(30,440,106,320,'#4a2514',14,5)+R(164,440,106,320,'#4a2514',14,5)+C(262,480,18,'url(#gold)',5)+L('M12 300 V780','#c88a55',6,'opacity=".5"');
 return G(83,0,[Math.abs(w)<.04?.04:w,1],leaf+(c<0?P('M0 806 V264 C0 60 300 60 300 264 V806Z','#000',0,'opacity=".35"'):''))}
const wideClocks=t=>dclock(870,232,112,t*150+20)+dclock(1135,300,66,-t*220)+dclock(1600,222,132,t*90+200,{})+pendulum(1600,350,90,Math.sin(t*5.5)*16)+dclock(760,120,48,t*310)+dclock(1790,120,52,t*270+90)+E(233,880,190,70,'url(#glow)',0);

// hands as world points: rest on the counter edge, k=1 thrown up beside the head
const handsAt=(x,rest,k,dx,up,upY)=>({aF:{to:[x+lerp(dx,up,k),lerp(rest,upY,k)],b:1},aN:{to:[x-lerp(dx,up,k),lerp(rest,upY,k)],b:-1},armsFront:true,hF:k>.4?'open':'fist',hN:k>.4?'open':'fist'});
function S1(t){const m=runner(t),[sx,sy]=shake(t,[[.24,26],[1.28,12]]);
 const look=kf(t,[[0,-.5],[.3,-.9,'back'],[1.6,-.65]]),scare=kf(t,[[.18,0],[.3,1,'back'],[1.0,.35]]);
 return{bg:'wide',par:.8,cam:{x:kf(t,[[0,880],[.22,860],[1.7,1000]])+sx,y:kf(t,[[0,560],[1.7,590]])+sy,z:kf(t,[[0,1.08],[.24,1.0,'out'],[1.9,1.14]])},
  back:door(t)+wideClocks(t),
  world:K({x:1500+scare*22,y:712-scare*34,s:1.18,noLegs:true,yaw:look,ex:31+scare*3,ey:36+scare*12,mo:scare*.7,lean:scare*4,tilt:scare*6,...handsAt(1500+scare*22,632-scare*10,kf(t,[[.2,0],[.34,1,'back'],[1.15,1],[1.5,0]]),135,180,452),blinks:[1.62]})
   +counter(1225,690,620,48,985)+(t>.27?shadow(m.x,m.y+4,150*m.s,26)+rich(m):'')+dust(t,1.22,m.x+90,975,9,150)+dust(t,.5,m.x-40,m.y,5,90)+dust(t,.23,233,810,12,260)
   +(t>.22&&t<1.4?[0,1,2,3,4,5].map(i=>{const a=t-.22;return G(260+a*(300+rnd(i)*500),560-rnd(i+2)*300-a*200+a*a*420,1,R(-24,-16,48,32,'#f7ecd0',3,3),a*500*(rnd(i+4)-.5)*2)}).join(''):''),
  over:flash(t,.23,'#ffe9bf',.12,.35)}}

function S2(t){const fall=kf(t,[[1.9,0],[2.14,-34,'out'],[2.36,118,'in']]),kn=kf(t,[[2.16,0],[2.36,1,'in']]),clasp=kf(t,[[1.9,0],[2.14,.35],[2.44,1,'back']]),[sx,sy]=shake(t,[[2.36,22]]);
 const drop=fall*.52+kick(t,2.36,16,3,7),sq=kf(t,[[1.9,0],[2.14,-.07],[2.36,.02]])+kick(t,2.36,.17,2.6,5.5);
 const B=beg(0,Math.sin(t*38)*3*clasp,0),mx=(a,b)=>[lerp(a[0],b[0],clasp),lerp(a[1],b[1],clasp)];
 const m={x:884,y:978,s:1,yaw:.62+Math.sin(t*9)*.05,drop,kn,sq,lean:kf(t,[[1.9,0],[2.14,-9],[2.45,12,'back']]),fF:[lerp(52,-40,kn),0],fN:[lerp(-52,-140,kn),0],hF:mx([150,-190],B.hF),hN:mx([-150,-190],B.hN),eF:mx([190,-240],B.eF),eN:mx([-190,-240],B.eN),front:true,clasp:clasp>.85,oF:clasp<.6,oN:clasp<.6,tail:kick(t,2.36,40,2,4)-kn*16,tail2:kick(t,2.42,30,2,4)+kn*10,
  hat:[kick(t,2.4,26,1.5,3),-Math.max(0,kick(t,2.27,175,.95,3)),kick(t,2.34,32,1.4,2.6)],f:{brow:1.2,eye:kf(t,[[1.9,1],[2.3,.2],[2.5,1.2]]),pup:1.25,mo:kf(t,[[1.9,.2],[2.3,.8],[2.6,.15]]),smile:-.5,tear:t>2.5?.5:0,sweat:1,look:[1,-.3]}};
 return{bg:'wide',par:.75,cam:{x:kf(t,[[1.9,900],[2.9,930]])+sx,y:kf(t,[[1.9,600],[2.18,560],[2.48,690,'back']])+sy,z:kf(t,[[1.9,1.38],[2.95,1.62]])},blur:4,
  back:door(3)+wideClocks(t),
  world:K({x:1480,y:712,s:1.18,noLegs:true,yaw:-.75,pit:kf(t,[[2.15,0],[2.5,.55,'back']]),lean:-8*span(t,2.3,2.7),tilt:-7*span(t,2.3,2.7),mo:.3,ey:40,blinks:[2.72],...handsAt(1480,632-kick(t,2.36,26,2,5),0,135,180,452)})+counter(1225,690,620,48,985)+shadow(m.x,982,190,30)+rich(m)+dust(t,2.36,884,990,8,240),
  over:''}}

// clasped (k=0) to thrown-open panic (k=1); elbows are interpolated so nothing flips
function beg(k,jx=0,jy=0){const m=(a,b)=>[lerp(a[0],b[0],k)+jx,lerp(a[1],b[1],k)+jy];
 return{hF:m([20,-188],[158,-308]),hN:m([-8,-188],[-158,-308]),eF:m([140,-152],[205,-198]),eN:m([-140,-152],[-205,-198])}}
function S3(t){const open=span(t,4.08,4.3,EZ.back),talk=t>3.68&&t<4.36?Math.max(0,Math.sin((t-3.68)/.68*Math.PI*3.0))*.75+.1:0,panic=span(t,4.06,4.2,EZ.back),hope=span(t,3.0,3.4),[sx,sy]=shake(t,[[3.88,9],[4.2,18]]);
 const m={x:935+Math.sin(t*3)*14,y:1359+open*45-hope*20+kick(t,4.16,30,2.5,6),s:2.0,drop:62+Math.sin(t*7)*5,kn:1,sh:false,fF:[-20,0],fN:[-118,0],sq:-.04*hope+.09*panic+kick(t,4.16,.1,3,6),lean:kf(t,[[2.95,6],[3.55,11],[4.05,2],[4.25,-8,'back']]),
  yaw:kf(t,[[2.95,.34],[3.5,.04,'back'],[3.9,.1],[4.15,-.34,'back'],[4.55,.2]]),tilt:kf(t,[[2.95,3],[3.45,-9,'back'],[4.1,-4],[4.3,9,'back']]),
  front:true,clasp:open<.25,...beg(open,Math.sin(t*38)*4,Math.cos(t*43)*3),oF:open>.5,oN:open>.5,
  hat:[0,-Math.max(0,kick(t,4.12,10,1.3,3.5)),kick(t,4.16,18,2,3)+Math.sin(t*3)*2],
  f:{brow:lerp(.5+hope*.6,1.5,panic),eye:lerp(1+hope*.18,1.34,panic)*(1-blink(t,3.25)),pup:lerp(1+hope*.55,.45,panic),smile:lerp(-.6+hope*1.5,-1,panic),mo:panic>0?Math.max(talk,panic*.95+Math.sin(t*40)*.06):talk,tear:t>3.5?(panic>.3?1:.5):0,sweat:1,glint:Math.max(blink(t-.02,3.4)*1,blink(t,3.52)),look:[Math.sin(t*23)*.1*panic,-.35*hope*(1-panic)]}};
 return{bg:'back',par:.4,blur:16,cam:{x:960+sx,y:540+sy,z:kf(t,[[2.95,1.0],[3.68,1.06],[3.86,1.13,'back'],[4.55,1.2]])},
  back:dclock(560,330,170,t*200,{sh:panic*3})+dclock(1420,240,120,-t*260),world:rich(m),
  over:word(t-3.68,1580,260,'دقيقة',118,-5)+word(t-3.98,1600,520,'بس!',140,4)+motes(t,14)}}

const TOP=790;
function S4(t){const key=toss(t,4.62,4.86,[520,470],[905,TOP+6],150,105),pl=toss(t,5.22,5.54,[470,400],[1160,TOP-22],190,90),mon=toss(t,5.52,5.82,[450,460],[700,TOP+44],160,50);
 const[sx,sy]=shake(t,[[4.86,16],[5.54,13],[5.82,16]]);
 const hand=kf(t,[[4.55,[150,-420]],[4.64,[300,-330],'out'],[4.95,[40,-330]],[5.1,[-10,-470]],[5.24,[300,-370],'out'],[5.42,[10,-450]],[5.54,[300,-300],'out'],[5.9,[170,-200]],[6.4,[150,-210]]]);
 const m={x:290,y:1060+kick(t,5.24,16,2,5),s:1.42,yaw:.6+Math.sin(t*5)*.06,drop:75+Math.sin(t*6)*5,kn:1,sh:false,lean:kf(t,[[4.55,-6],[4.66,13,'out'],[5.1,-8],[5.26,15,'out'],[5.42,-6],[5.56,14,'out'],[6,6],[6.4,10]]),fF:[-20,0],fN:[-118,0],hF:hand,hN:[kf(t,[[5.9,-170],[6.2,90,'back']]),kf(t,[[5.9,-200],[6.2,-250,'back']])],oF:true,bF:1,bN:-1,
  tail:Math.sin(t*5)*8,hat:[kick(t,5.26,18,2,4),kick(t,4.88,14,2,5),Math.sin(t*4)*4],f:{brow:1.2,eye:1.15,pup:1.1,smile:-.6,mo:t>4.55&&t<5.95?.35+.3*Math.abs(Math.sin(t*13)):.1,tear:.75,sweat:1,mono:1-span(t,4.55,4.8),look:[1,.4]}};
 const tgt=t<5.22?key.x:t<5.52?pl.x:t<6.05?mon.x:330;
 const yawK=kf(t,[[4.55,-.75],[4.9,-.6],[5.2,-.7],[5.55,-.35],[5.75,-.4],[5.95,-.75],[6.4,-.82]]);
 const coins=t<5.82?'':[...Array(9)].map((_,i)=>{const q=toss(t,5.82,6.02+rnd(i)*.16,[700,TOP+10],[520+i*52+rnd(i+1)*40,TOP+30+rnd(i+2)*55],90+rnd(i+3)*110,30);return shadow(q.x,TOP+50+rnd(i+2)*55,22,6,.7)+G(q.x,q.y,1,coin(q.air?Math.abs(Math.cos(t*22+i))*.8+.2:.5))}).join('');
 return{bg:'back',par:.45,blur:7,cam:{x:kf(t,[[4.55,860],[5.5,1000,'io'],[6.4,960]])+sx,y:kf(t,[[4.55,560],[4.9,590,'back']])+sy,z:kf(t,[[4.55,1.1],[5.0,1.03],[6.4,1.12]])},
  back:dclock(960,310,200,t*170)+pendulum(960,520,110,Math.sin(t*6)*14)+dclock(540,250,80,-t*300)+dclock(1400,250,90,t*240),
  world:rich(m)+K({x:1585,y:860+kick(t,4.86,14,3,7)+kick(t,5.82,14,3,7),s:1.62,noLegs:true,yaw:yawK,pit:kf(t,[[4.6,.1],[4.9,.65],[5.25,.1],[5.55,.6],[5.85,.75],[6.15,.25]]),ey:38+6*Math.max(0,kick(t,4.86,3,1,4)),mo:.25,blinks:[5.05,6.2],tilt:-4,...handsAt(1585,690,Math.max(0,kick(t,4.86,.5,1.2,3)),180,220,600)})
   +counter(-90,TOP-50,2100,130,1300)+item(mon,90,notes(),1.25,kf(t,[[5.52,-140],[5.82,-6,'out']]),TOP+44)+coins+item(key,130,keyP(),1.25,kf(t,[[4.62,-130],[4.86,8,'in']])+kick(t,4.86,14,4,8),TOP+6)+item(pl,130,planeP(),1.15,kf(t,[[5.22,-38],[5.54,6,'out']])+kick(t,5.54,-12,3,6),TOP+20)
   +dust(t,4.86,905,TOP+26,6,110)+dust(t,5.82,700,TOP+60,6,110),
  over:motes(t,16)}}

const stuff=()=>item({x:660,y:960,k:1,sq:0},100,notes(),1.15,-6,955)+G(430,975,1,coin(.5))+G(700,990,1,coin(.5))+item({x:370,y:915,k:1,sq:0},110,planeP(),.9,8,935)+item({x:1500,y:965,k:1,sq:0},140,keyP(),1.1,10,965);
// spinning rate ramps up then is capped so the hands never strobe
const spin=t=>{const u=Math.max(0,t-8.2),r=u<2?260*u*u*u:260*8+3100*(u-2)-0;return 120*t+Math.min(r,260*8+3100*1.7)};
const roomClocks=(t,fast,cu=0,ca=0)=>{const a=spin(t),o={blur:fast,step:14+fast*14,sh:fast*5},w=2.6+fast*3;
 return E(1000,420,560,480,'url(#glow)',0)+dclock(990,390,300,a,o)+pendulum(990,700,90,Math.sin(t*w*2)*14)+dclock(550,230,112,-a*1.3,o)+dclock(520,520,74,a*1.7+80,o)+dclock(1450,560,96,-a*1.5+30,o)+dclock(760,120,56,a*2.1,o)+cuckoo(1440,225,.82,cu,ca)};
function peek(t){const d=kf(t,[[8.2,0],[8.34,-40,'out'],[8.62,600,'in']]);if(t>8.65)return'';const j=Math.sin(t*36)*4;
 return rich({x:285+Math.sin(t*4)*8,y:1215+d+Math.sin(t*5)*9,s:1.1,yaw:.5+Math.sin(t*3)*.12,drop:62,kn:1,sh:false,lean:8+Math.sin(t*3)*4,tilt:Math.sin(t*2.5)*5,front:true,clasp:true,...beg(0,j,Math.cos(t*41)*3),hat:[0,-Math.max(0,kick(t,8.24,60,2,5)),Math.sin(t*5)*4],f:{brow:1.4,eye:1.2,pup:.8,mo:.15+.2*Math.max(0,Math.sin(t*9)),smile:-1,tear:1,sweat:1,look:[1,-.4]}})}
function S5(t){const yaw=kf(t,[[6.4,-.74],[6.62,-.72],[6.8,-.86],[7.45,.07],[7.65,0]]),turn=span(t,6.8,7.45);
 return{bg:'back',par:.55,blur:5,cam:{x:kf(t,[[6.4,930],[8.2,985]]),y:kf(t,[[6.4,560],[8.2,575]]),z:kf(t,[[6.4,1.03],[8.2,1.13]])},
  back:roomClocks(t,0),
  world:K({x:990,y:1040,s:2.0,noLegs:true,yaw,pit:kf(t,[[6.4,.3],[6.8,.4],[7.4,0]]),ex:31,ey:36,cut:kf(t,[[6.4,.12],[7.3,.1],[7.6,.36]]),sl:0,mo:kf(t,[[6.4,.18],[7,0]]),tilt:kf(t,[[6.4,-5],[6.8,-9],[7.45,4,'back'],[8.2,1]]),lean:-4+turn*4,blinks:[7.52,7.88],aN:[-22,20],aF:[24,22]})+counter(-90,905,2100,75,1350)+stuff()+peek(t),
  over:motes(t,16)+G(-166,-30,1.12,tag(t-7.34,1600,300))}}

function S6(t){const sh=span(t,8.55,8.85,EZ.back),more=span(t,9.9,10.2,EZ.back),fast=clamp((t-8.4)/2),[sx,sy]=shake(t,[[8.62,8],[9.95,14]]),v=Math.max(0,t-9)*4;
 const papers=[...Array(14)].map((_,i)=>{const u=t-8.6-rnd(i)*.9;if(u<0)return'';const a=rnd(i+2)*6.28+u*(1.5+u),r=620+rnd(i+3)*360;return G(990+Math.cos(a)*r,520+Math.sin(a)*r*.48,.6+rnd(i+5),R(-26,-18,52,36,i%3?'#f7ecd0':'#e9b949',3,3),a*120)}).join('');
 return{bg:'back',par:.6,blur:5+fast*5,cam:{x:kf(t,[[8.2,985],[11,992]])+sx+Math.sin(t*47)*v*.5,y:kf(t,[[8.2,575],[11,600]])+sy+Math.cos(t*41)*v*.5,z:kf(t,[[8.2,1.13],[8.9,1.25,'back'],[9.9,1.34,'lin'],[10.15,1.46,'back'],[11,1.54,'lin']])},
  back:roomClocks(t,fast),
  world:K({x:990+Math.sin(t*33)*more*4,y:1040+sh*8-more*20,s:2.0,noLegs:true,yaw:kf(t,[[8.2,0],[9.4,0],[9.75,.42,'back'],[10.15,-.42],[10.45,.15,'back'],[11,0]]),pit:kf(t,[[9.4,0],[9.75,-.3],[10.45,0]]),ex:31+sh*3-more*6,ey:36+sh*10+more*5,cut:.36*(1-sh),mo:sh*.35+more*.6,mw:13-more*2,tilt:kf(t,[[8.2,1],[8.55,6],[8.85,-7,'back'],[9.9,-3],[10.2,8,'back'],[11,3]]),lean:-sh*3+more*2,blinks:[9.35],
     aN:[-22-more*26,20+more*80],aF:[24+more*26,22-more*90],hF:more>.4?'open':'fist',hN:more>.4?'open':'fist',armsFront:false})+counter(-90,905,2100,75,1350)+stuff()+peek(t)
   +(t>9.1?(()=>{const H=khttaf.H,k=clamp((t-9.1)/1.6);return P(`M${H[0]+150} ${H[1]-150+k*170} q30 44 0 62 q-32 -16 0 -62z`,'#bfe6ff',5)})():''),
  over:papers+motes(t*1.0+Math.max(0,t-8.4)**2*6,30)}}

function S7(t){const F=t>=FREEZE,tm=Math.min(t,FREEZE); // the room's time stops at the press
 const press=kf(t,[[11.84,0],[11.9,1,'in']]);
 const reach=kf(t,[[11.0,0],[11.34,.72,'out'],[11.52,.4],[11.66,.38],[11.8,.74,'out'],[11.9,1,'in'],[12.72,1],[13.0,0]]);
 const bx=1290,by=862;
 // after the freeze only KHTTAF thaws: eyes, then the bird
 const land=13.68,cu=span(t,13.1,13.2,EZ.back);
 const yaw=t<FREEZE?kf(t,[[11,0],[11.3,.55,'back'],[11.62,.2],[11.8,.5]]):kf(t,[[12.72,.5],[12.88,-.55,'back'],[13.06,-.5],[13.22,.55,'back'],[13.6,.15],[13.8,0],[14.45,0],[14.62,-.12],[14.9,0]]);
 const pit=t<FREEZE?kf(t,[[11,0],[11.3,.7,'back'],[11.62,.35],[11.8,.6]]):kf(t,[[12.72,.6],[12.9,0],[13.25,-.55],[13.6,-.2],[13.9,-.85,'back'],[14.4,-.8],[14.62,0]]);
 const save=T;T=t<12.72?tm:t;
 const sq=kick(t,land,34,2.4,4.5);
 const o={x:990,y:1040+sq-(F?0:Math.sin(t*30)*3),s:2.0,noLegs:true,yaw,pit,ex:31,ey:t<FREEZE?46-reach*8:kf(t,[[12.72,38],[13.3,46],[land+.1,34],[14.4,36]]),cut:t<14.5?0:.42*span(t,14.5,14.65),mo:kf(t,[[11,.4],[11.4,.2],[13.15,.1],[13.35,.6,'back'],[land+.2,.2],[14.4,0]]),tilt:kf(t,[[11,3],[11.4,-6],[11.9,2]])+kick(t,land,9,1.8,3.5),
   blinks:[14.12],aF:reach>0?{to:[lerp(1150,bx-20,reach),lerp(940,by-68,reach)+press*22+(t<FREEZE?Math.sin(t*46)*6*(1-press):0)],b:1}:[24,22],hF:reach>0?'open':'fist',armsFront:reach>0.05,aN:[-22,20]};
 const saveT=T;T=tm;const back=roomClocks(tm,F?0:1,cu,F&&t>13.1?0:tm),tp=motes(tm*1+Math.max(0,tm-8.4)**2*6,30);T=saveT;
 const cnt=counter(-90,905,2100,75,1350)+stuff()+R(bx-70,by,140,62,'url(#wood)',12,5)+button(bx,by,1.15,press);
 const ch=K(o),H=khttaf.H,head=[H[0]+6,H[1]-200];
 let b='';const door=[1440,198],brk=13.38;
 if(t>13.12){let bxp,byp,rot=0,s=1.6,e=1;
  if(t<brk){const k=span(t,13.12,brk,EZ.back);bxp=lerp(door[0],1240,k);byp=lerp(door[1],215,k);let z=`M${door[0]} ${door[1]}`;for(let i=1;i<12;i++){const q=i/12;z+=` L${lerp(door[0],bxp,q)} ${lerp(door[1],byp,q)+(i%2?-22:22)}`}b+=L(z+` L${bxp} ${byp}`,'url(#gold)',7)}
  else if(t<land){const k=(t-brk)/(land-brk);bxp=lerp(1240,head[0],k);byp=lerp(215,head[1],k*k)-Math.sin(k*Math.PI)*70;rot=-k*360}
  else{bxp=head[0];byp=head[1]-Math.max(0,kick(t,land,40,2,5));e=t<14.5?1:.25;rot=kick(t,land,16,2.5,4)}
  if(t>=brk){let z=`M${bxp} ${byp+44}`;for(let i=1;i<5;i++)z+=` L${bxp+(i%2?-18:18)} ${byp+44+i*(t<land?20:4)}`;b+=L(z,'url(#gold)',6)}
  b+=G(bxp,byp,1,bird(s,e,t>14.25&&t<14.55?Math.abs(Math.sin(t*40)):t<land?Math.abs(Math.sin(t*30)):0),rot)}
 T=save;
 const ring=F&&t<12.5?C(bx,by-40,(t-FREEZE)*3200,'none',0,`stroke="#cfe8ff" stroke-width="${40*(1-(t-FREEZE)/.6)}" opacity="${1-(t-FREEZE)/.6}"`):'';
 const cold=F?span(t,FREEZE,FREEZE+.08)*(1-.55*span(t,13.1,13.5)):0;
 const[sx,sy]=shake(t,[[FREEZE,16],[land,14]]);
 return{bg:'back',par:.6,blur:5,cool:cold,cam:{x:(t<FREEZE?kf(t,[[11,992],[11.9,1070]]):kf(t,[[12.72,1070],[13.3,1090],[14.3,1030]]))+sx,y:(t<FREEZE?kf(t,[[11,600],[11.9,600]]):kf(t,[[13.1,600],[13.5,545],[15,560]]))+sy,z:t<FREEZE?kf(t,[[11,1.3],[11.5,1.08,'out'],[11.9,1.14]]):kf(t,[[12.72,1.14],[13.4,1.1],[land,1.13],[15,1.26]])},
  back,world:ch+cnt+b+dust(t,land,head[0],head[1]+30,6,130),
  over:tp+ring+flash(t,FREEZE,'#dff0ff',.14,.6)}}

const SHOTS=[[0,S1],[1.9,S2],[2.95,S3],[4.55,S4],[6.4,S5],[8.2,S6],[11,S7]];
const imgs={wide:$('wide'),back:$('back')};
function render(t){let i=SHOTS.length-1;while(t<SHOTS[i][0]-1e-6)i--;T=t;gid=0;CH=[];LK={rim:'#ffd59a',sh:'#1a1650',so:.5,sd:1,out:'#ffe9c9'};
 const r=SHOTS[i][1](t),c=r.cam,par=r.par??.7,zb=(1+(c.z-1)*par)*1.035,cl=(v,h)=>clamp(v,h/zb,2*h-h/zb),bx=cl(960+(c.x-960)*par,960),by=cl(540+(c.y-540)*par,540);
 const tf=`translate(${960-bx*zb}px,${540-by*zb}px) scale(${zb})`,flt=`blur(${(r.blur||0)/zb}px)`+(r.cool?` saturate(${1-.75*r.cool}) hue-rotate(${18*r.cool}deg) brightness(${1-.12*r.cool})`:' saturate(1.06)');
 for(const k in imgs){const e=imgs[k];e.style.visibility=k==r.bg?'':'hidden';if(k==r.bg){e.style.transform=tf;e.style.filter=flt}}
 const f=(r.blur>9?'blur(7px)':r.blur>4?'blur(1.6px)':'none');
 $('s').innerHTML=MYDEFS+RIMF()+`<g transform="translate(${960-bx*zb} ${540-by*zb}) scale(${zb})" style="filter:${f}${r.cool?` saturate(${1-.6*r.cool}) brightness(${1-.1*r.cool})`:''}">${r.back||''}</g>`+cam({x:c.x,y:c.y,z:c.z},r.world)+(r.over||'')}
Promise.all(Object.values(imgs).map(e=>e.decode())).then(()=>{window.ready=1;render(0)})
