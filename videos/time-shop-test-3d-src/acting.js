// timing and performance of the 15 s: every value is a pure function of time
import {V,clamp,lerp,mix,kf,span,kick,EZ} from './core.js';
import {face,MOUTHS} from './char.js';
export const FREEZE=11.9;
const P=(base,o={})=>({...base,...o});
// foot plan: [startTime,endTime,x,z,yaw,lift]; the foot rests between steps, so it never slides
function footAt(t,home,steps){let cur=home;for(const s of steps){if(t>=s[1]){cur=[s[2],0,s[3],s[4]];continue}if(t<=s[0])break;const k=(t-s[0])/(s[1]-s[0]),e=EZ.io(k);
  return{p:[lerp(cur[0],s[2],e),Math.sin(k*Math.PI)*s[5],lerp(cur[2],s[3],e),lerp(cur[3],s[4],e)],tip:Math.sin(k*6.283)*.35}}return{p:cur,tip:0}}
// where a standing foot goes for a given root position and yaw
export const stance=(x,z,yaw,side,w=.105,fw=0)=>[x+Math.cos(yaw)*w*side+Math.sin(yaw)*fw,z-Math.sin(yaw)*w*side+Math.cos(yaw)*fw,yaw+side*.14];
const step=(t0,t1,x,z,yaw,side,lift=.07,w,fw)=>{const s=stance(x,z,yaw,side,w,fw);return[t0,t1,s[0],s[1],s[2],lift]};
// alternate steps along a straight path
function walk(t0,t1,from,to,n,yaw,lift,w,first=-1){const F={'-1':[],'1':[]};for(let i=0;i<=n;i++){const side=i%2?-first:first,k=Math.min(1,(i+1)/n),d=(t1-t0)/(n+.6);
  F[side].push(step(t0+i*d,t0+(i+1.5)*d,lerp(from[0],to[0],k),lerp(from[1],to[1],k),yaw,side,lift,w,i<n-1?.04:0))}return F}
const toWorld=(p,rel)=>{const c=Math.cos(p.yaw),s=Math.sin(p.yaw);return[p.x+c*rel[0]+s*rel[2],(p.y||0)+rel[1],p.z-s*rel[0]+c*rel[2],p.yaw+rel[3]]};
function feet(p,t,plan){for(const[i,k]of[[0,'L'],[1,'R']]){const f=footAt(t,plan.home[i],plan[k]),w=toWorld(p,p['f'+k]),a=p.plant;
  const q=[lerp(w[0],f.p[0],a),lerp(w[1],f.p[1],a),lerp(w[2],f.p[2],a),lerp(w[3],f.p[3],a)];p['w'+k]=q;(p.tip||(p.tip=[0,0]))[i]=f.tip*a+(p.tipR?p.tipR[i]:0)}}
const F=(e,m,b=[0,0,0,0],l=[0,0])=>face(e,m,b,l);
// blink: squash the eyes for a moment
const blink=(f,t,at)=>{for(const a of at){const k=(t-a)/.15;if(k>0&&k<1){const s=Math.sin(k*Math.PI);f.eyes[1]=lerp(f.eyes[1],.01,s);f.eyes[2]=lerp(f.eyes[2],0,s)}}return f};
const talk=(f,t,from,to)=>{if(t>from&&t<to){const seq=['talkA','talkE','talkO','talkE','talkA','closed'],n=(t-from)*11,i=Math.floor(n);const m=mix(MOUTHS[seq[i%6]],MOUTHS[seq[(i+1)%6]],clamp((n-i)*2-.5));f.mouth=m}return f};

// ---------------------------------------------------------------- KHTTAF
const A=[.2,1.75],B=[.03,1.9],C=[.54,1.97];
const K0={x:.35,y:0,z:1.46,yaw:-.5,hip:.565,sway:0,push:-.07,lean:.04,side:0,twist:0,head:[0,0,0],squash:0,plant:0,knees:.2,
  fL:[-.11,.13,.25,-.08],fR:[.11,.13,.25,.08],hL:[-.23,-.37,.04],hR:[.23,-.37,.04],curl:[.5,.5],eL:[-.8,-.2,-.6],eR:[.8,-.2,-.6],tipR:[.15,.15],point:[0,0],spread:.6};
const St=P(K0,{x:A[0],z:A[1],yaw:-.95,hip:.552,push:0,plant:1,tipR:[0,0],fL:[-.105,0,0,-.14],fR:[.105,0,0,.14],hL:[-.27,-.36,.04],hR:[.27,-.36,.04],curl:[.3,.3]});
const AtB=P(St,{x:B[0],z:B[1],yaw:-1.35});
const Fr=P(AtB,{yaw:0}),AtC=P(St,{x:C[0],z:C[1],yaw:1.38});
const startle=P(K0,{hip:.65,lean:-.2,head:[-.55,-.1,.08],hL:[-.36,.02,.2],hR:[.36,.06,.2],curl:[0,0],spread:1,fL:[-.16,.34,.34,-.3],fR:[.16,.24,.36,.3],squash:.08});
const K_KEYS=[[0,K0],[.24,K0],[.36,startle,'snap'],[.5,P(startle,{hip:.6,lean:-.3})],
 [1.2,P(startle,{hip:.54,push:-.14,lean:-.46,head:[-.5,.15,.1],fL:[-.17,.4,.38,-.3],fR:[.17,.3,.36,.3],squash:0})],
 [1.42,P(K0,{hip:.56,lean:.38,head:[-.75,-.2,0],hL:[-.25,-.2,.34],hR:[.25,-.2,.34],curl:[.1,.1],fL:[-.12,.1,.24,-.1],fR:[.12,.1,.24,.1]}),'back'],
 [1.65,P(K0,{yaw:-.9,head:[-.2,0,-.06]})],
 [1.86,P(K0,{yaw:-.9,lean:.42,hip:.55,head:[-.1,.15,0],hL:[-.22,-.4,-.08],hR:[.22,-.4,-.08]})],
 [2.0,P(K0,{x:.27,z:1.62,yaw:-.95,hip:.75,lean:-.05,push:0,hL:[-.36,-.08,.12],hR:[.36,-.08,.12],curl:[0,0],fL:[-.12,.22,.08,-.1],fR:[.12,.17,-.03,.1],tipR:[.5,.5],squash:.07}),'out'],
 [2.14,P(St,{hip:.44,lean:.36,head:[-.1,.2,0],hL:[-.36,-.2,.22],hR:[.36,-.2,.22],curl:[.05,.05],plant:1,squash:-.1}),'in'],
 [2.42,P(St,{hip:.558,lean:-.04,squash:.03}),'back'],[2.66,P(St,{lean:-.17,push:-.04,head:[-.05,-.12,-.16],hL:[-.34,-.12,.2],hR:[.34,-.12,.2],curl:[0,0],spread:1}),'back'],[2.95,P(St,{lean:.16,hip:.53,head:[.05,.22,.14],hL:[-.26,-.33,.1],hR:[.26,-.33,.1]})],
 [4.5,P(St,{yaw:-.85,head:[-.2,0,0]})],[4.72,P(St,{yaw:-.85,head:[-.1,-.1,0],hip:.53})],
 [4.86,P(St,{yaw:-.8,hip:.4,lean:.5,head:[0,.3,-.1],hL:[-.22,.27,.1],hR:[.22,.27,.1],curl:[.1,.1],squash:-.08}),'snap'],
 [5.08,P(St,{yaw:-.8,hip:.53,lean:.08,head:[.5,-.15,0],hL:[-.3,-.15,.2],hR:[.3,-.15,.2]}),'back'],
 [5.34,P(St,{yaw:-.75,hip:.5,side:.5,sway:.07,head:[.25,0,.25],hL:[-.4,-.02,.1],hR:[.3,-.28,.15],curl:[0,0]}),'snap'],
 [5.62,P(St,{yaw:-.8,head:[.5,-.05,0]})],
 [5.78,P(St,{yaw:-.85,hip:.5,lean:-.38,head:[-.15,-.25,0],hL:[-.34,.12,.26],hR:[.34,.12,.26],curl:[0,0],spread:1}),'snap'],
 [6.05,P(St,{yaw:-1.25,head:[0,.05,0]})],[6.5,P(AtB,{lean:.1,head:[0,0,0]}),'lin'],
 [6.75,P(AtB,{hip:.37,lean:.5,head:[.1,.05,.28],hL:[-.16,-.37,.25],hR:[.16,-.37,.25],curl:[.15,.15]}),'back'],
 [7.08,P(AtB,{hip:.37,lean:.52,head:[-.15,0,.22],hL:[-.16,-.37,.25],hR:[.16,-.37,.25],curl:[.15,.15]})],
 [7.2,P(AtB,{hip:.34,lean:.55,head:[.25,.1,.1],hL:[-.18,-.36,.23],hR:[.18,-.36,.23]})],
 [7.5,P(Fr,{yaw:-.25,hip:.56,lean:-.05,twist:.12,head:[.15,-.05,-.1]})],[7.72,P(Fr,{head:[0,0,-.14],hip:.55,lean:0,side:-.05,sway:.04}),'back'],
 [8.25,P(Fr,{head:[0,.02,-.12],side:-.05,sway:.04})],
 [8.44,P(Fr,{hip:.5,lean:.22,head:[0,.2,0],squash:-.08})],
 [8.6,P(Fr,{hip:.566,lean:-.18,head:[0,-.16,0],hL:[-.37,.0,.22],hR:[.37,.0,.22],curl:[0,0],spread:1,squash:.09}),'snap'],
 [8.85,P(Fr,{hip:.55,lean:-.08,head:[0,-.05,0],hL:[-.33,-.08,.22],hR:[.33,-.08,.22],curl:[0,0]})],
 [9.02,P(Fr,{yaw:-.15,twist:.1,head:[.15,0,0],hL:[-.3,-.12,.22],hR:[.3,-.12,.22],curl:[.1,.1]})],
 [9.22,P(Fr,{yaw:-.15,twist:-.22,head:[-.72,-.1,.08],hL:[-.34,-.05,.15],hR:[.22,-.15,.3],curl:[.1,.1]}),'back'],
 [9.52,P(Fr,{yaw:-.15,twist:-.22,head:[-.78,-.15,.08],hL:[-.34,-.05,.15],hR:[.22,-.15,.3]})],
 [9.74,P(Fr,{yaw:.15,twist:.22,head:[.75,-.1,-.08],hL:[-.22,-.12,.3],hR:[.36,.0,.15]}),'back'],
 [9.96,P(Fr,{hip:.53,lean:.05,head:[0,.08,0],hL:[-.35,.24,.04],hR:[.35,.24,.04],curl:[.1,.1],eL:[-1,0,0],eR:[1,0,0]}),'back'],
 [10.4,P(Fr,{hip:.43,lean:.3,head:[0,.22,0],hL:[-.34,.25,.03],hR:[.34,.25,.03],curl:[.25,.25],eL:[-1,0,.1],eR:[1,0,.1],squash:-.04})],
 [10.72,P(Fr,{hip:.565,lean:-.03,head:[0,0,0],hL:[-.25,-.34,.07],hR:[.25,-.34,.07],curl:[1,1]}),'back'],
 [10.95,P(Fr,{head:[.7,.05,0],yaw:.2,curl:[1,1]})],
 [11.12,P(AtC,{x:B[0]+.18,z:B[1]+.03,lean:.14,head:[0,0,0]}),'lin'],[11.46,P(AtC,{lean:.08}),'lin'],
 [11.62,P(AtC,{lean:.2,head:[0,.15,0],hL:[-.14,-.14,.34],curl:[.3,.4],point:[1,0]})],
 [11.72,P(AtC,{lean:.06,head:[-1.2,0,.14],hL:[-.22,-.02,.28],curl:[.5,.4],point:[1,0]}),'back'],
 [11.79,P(AtC,{lean:-.08,hip:.566,head:[-.6,-.1,0],hL:[-.3,.2,.2],hR:[.3,-.25,-.12],curl:[0,.5]})],
 [11.9,P(AtC,{lean:.5,hip:.49,head:[-.25,.15,0],hL:[-.1,-.17,.4],hR:[.33,-.15,-.2],curl:[0,.4],squash:-.05}),'in']];
const held=K_KEYS.at(-1)[1];
const up=P(AtC,{yaw:1.05,lean:0,head:[-.75,0,0]});
const K_AFTER=[[12.72,held],[13.06,held],[13.28,P(up,{head:[-.4,-.4,0],hL:[-.28,-.3,.14]}),'back'],[13.5,P(up,{head:[-.9,-.42,-.05]})],
 [13.62,P(up,{head:[-1,-.1,0],hip:.56})],[13.74,P(up,{head:[-1,.2,0],hip:.47,lean:.12,squash:-.1,hL:[-.34,-.2,.14],hR:[.34,-.2,.14],curl:[0,0]}),'in'],
 [14.0,P(up,{head:[-1.05,0,0],hip:.555}),'back'],[14.25,P(up,{head:[-1.05,-.16,.08]})],[14.5,P(up,{yaw:1.0,head:[-1,.04,0],hL:[-.27,-.36,.04],hR:[.27,-.36,.04]})],[15,P(up,{yaw:1.0,head:[-1,.04,0]})]];
const kPlan=(()=>{const h=[stance(A[0],A[1],-.95,-1),stance(A[0],A[1],-.95,1)].map(s=>[s[0],0,s[1],s[2]]);
  const w1=walk(6.05,6.55,A,B,2,-1.35,.08);
  const turn={'-1':[step(7.2,7.44,B[0],B[1],-.1,-1,.1)],'1':[step(7.4,7.66,B[0],B[1],0,1,.09),step(8.5,8.66,B[0],B[1],0,1,.05,.14),step(9.12,9.34,B[0],B[1],-.15,1,.05,.13),step(9.62,9.84,B[0],B[1],.15,1,.05,.13)]};
  turn['-1'].push(step(8.5,8.68,B[0],B[1],0,-1,.05,.14),step(9.7,9.92,B[0],B[1],.25,-1,.06,.13));
  const w2=walk(10.98,11.52,B,C,3,1.38,.09,.105,1);
  return{home:h,L:[...w1[-1],...turn[-1],...w2[-1]],R:[...w1[1],...turn[1],...w2[1]]}})();
const K_FACE=[[0,F('half','smirk')],[.24,F('half','smirk')],[.32,F('wide','o',[1,.5,1,.5]),'out'],[.55,F('wide','open',[1,.6,1,.6])],[.8,F('wide','shout',[1,.9,1,.9])],[1.25,F('wide','shout',[1,.9,1,.9])],
 [1.45,F('open','frown',[-.3,.6,-.3,.6])],[1.75,F('half','frown',[0,-.2,.6,0])],[2.0,F('open','open',[.6,.2,.6,.2])],[2.16,F('shut','grit',[-.5,-.4,-.5,-.4])],[2.5,F('open','frown',[.2,.4,.9,0])],
 [4.5,F('half','frown',[-.4,0,.6,0])],[4.74,F('wide','o',[1,0,1,0])],[4.86,F('shut','grit',[-.5,.6,-.5,.6])],[5.08,F('wide','open',[.8,.5,.8,.5])],[5.34,F('wide','grit',[.5,.8,1,0])],[5.62,F('open','o',[.4,0,.8,0])],[5.8,F('shut','shout',[-.2,.8,-.2,.8])],
 [6.1,F('half','frown',[-.5,-.5,.7,0])],[6.6,F('half','closed',[-.5,-.3,.9,0])],[6.8,F('open','o',[-.4,0,1.1,0],[0,-.6])],[7.15,F('half','frown',[0,.8,.3,.6])],
 [7.5,F('half','closed',[-.2,0,.2,0])],[7.72,F('half','smirk',[-.4,-.3,1.1,0])],[8.25,F('half','smirk',[-.4,-.3,1,0])],[8.44,F('shut','closed',[-.4,0,-.4,0])],
 [8.6,F('wide','shout',[1.2,.4,1.2,.4]),'snap'],[8.9,F('wide','open',[1,.6,1,.6])],[9.22,F('wide','o',[.9,.7,.9,.7],[-.5,0])],[9.74,F('wide','o',[.9,.7,.9,.7],[.5,0])],
 [9.96,F('wide','grit',[.5,.8,.5,.8])],[10.4,F('shut','grit',[.1,.8,.1,.8])],[10.72,F('angry','frown',[-.2,-1,-.2,-1])],[10.95,F('angry','smirk',[-.3,-.9,.3,-.7])],[11.5,F('open','closed',[-.2,-.5,.4,0])],
 [11.72,F('half','smirk',[-.4,-.4,1.1,0],[-.4,0])],[11.9,F('shut','grin',[-.6,-.8,-.6,-.8])],
 [12.72,F('shut','grin',[-.6,-.8,-.6,-.8])],[12.8,F('wide','closed',[.5,0,.5,0],[-1,0]),'snap'],[12.92,F('wide','closed',[.5,0,.5,0],[-1,0])],[13.0,F('wide','closed',[.7,0,.7,0],[1,0]),'snap'],
 [13.22,F('wide','o',[1,.3,1,.3],[0,.8])],[13.62,F('wide','open',[1.1,.5,1.1,.5],[0,1])],[13.76,F('shut','grit',[-.5,.5,-.5,.5])],[14.02,F('open','frown',[.1,.7,.9,0],[0,1.2])],
 [14.36,F('open','frown',[.1,.7,.9,0],[0,1.2])],[14.55,F('half','closed',[-.6,0,.7,0]),'snap'],[15,F('half','closed',[-.6,0,.7,0])]];
export function khttafPose(t){const keys=t<12.72?K_KEYS:K_AFTER,u=t<12.72?Math.min(t,FREEZE):t;
  const p={...kf(u,keys)},lagH=kf(u-.05,keys),lag=kf(u-.075,keys);
  // head and hands trail the hips a little
  const hold=span(u,11.8,11.9),now=kf(u,keys);p.head=[...lagH.head];p.hL=hold?now.hL.map((v,i)=>lerp(lag.hL[i],v,hold)):[...lag.hL];p.hR=hold?now.hR.map((v,i)=>lerp(lag.hR[i],v,hold)):[...lag.hR];
  // life: breathing, swinging feet on the stool, windmilling arms, begging-free idle
  p.hip+=Math.sin(u*3.1)*.004;p.squash+=Math.sin(u*3.1+.5)*.006;
  const swing=1-span(u,.2,.3);if(swing>0){const s=Math.sin(u*8)*swing;p.fL=[p.fL[0],p.fL[1]+s*.05,p.fL[2]+s*.09,p.fL[3]];p.fR=[p.fR[0],p.fR[1]-s*.05,p.fR[2]-s*.09,p.fR[3]];p.head=[p.head[0]+Math.sin(u*4)*.12,p.head[1],p.head[2]+Math.sin(u*8)*.05]}
  const tee=span(u,.45,.6)*(1-span(u,1.15,1.35));if(tee>0){const a=(u-.45)*15;p.hL=[p.hL[0],p.hL[1]+tee*Math.sin(a)*.2,p.hL[2]+tee*(Math.cos(a)*.2-.05)];p.hR=[p.hR[0],p.hR[1]+tee*Math.sin(a+2.4)*.2,p.hR[2]+tee*(Math.cos(a+2.4)*.2-.05)];
    p.side+=Math.sin((u-.45)*11)*.2*tee;p.fL=[p.fL[0],p.fL[1]+Math.sin(a*.8)*.08*tee,p.fL[2],p.fL[3]];p.fR=[p.fR[0],p.fR[1]-Math.sin(a*.8)*.08*tee,p.fR[2],p.fR[3]]}
  const shake=span(u,10.05,10.2)*(1-span(u,10.4,10.55));p.sway+=Math.sin(u*45)*.008*shake;
  // walking bob
  for(const[a,b,n]of[[6.05,6.55,2],[10.98,11.52,3]])if(u>a&&u<b){const k=(u-a)/(b-a)*n*Math.PI;p.hip-=.018*Math.abs(Math.cos(k));p.sway+=Math.sin(k)*.025;p.hL=[p.hL[0],p.hL[1]+.02,p.hL[2]+Math.sin(k)*.16];p.hR=[p.hR[0],p.hR[1]+.02,p.hR[2]-Math.sin(k)*.16]}
  p.squash+=kick(t,13.68,.12,2.6,6);
  // the press: the left hand goes to the button itself, wherever the body is
  const press=span(t,11.79,11.9,'in')*(1-span(t,12.9,13.22));if(press>0){p.reach=[.935,.815,2.035,press];p.reachDir=[.45,-.89,-.02]}
  feet(p,u,kPlan);
  p.face=blink(kf(t,K_FACE),t,[.12,1.62,3.1,7.52,7.9,11.35,14.12,14.86]);
  return p}

// ---------------------------------------------------------------- the rich man
const M0={x:-2.75,y:0,z:-.55,yaw:.65,hip:.74,sway:0,push:0,lean:.35,side:0,twist:0,head:[0,-.2,0],squash:0,plant:1,knees:.16,
  fL:[-.16,0,0,-.15],fR:[.16,0,0,.15],hL:[-.4,-.3,.25],hR:[.4,-.3,.25],curl:[.6,.6],eL:[-.9,-.4,-.4],eR:[.9,-.4,-.4],tipR:[0,0],point:[0,0],spread:.6};
const D=[-.95,1.76];
const Sm=P(M0,{x:D[0],z:D[1],yaw:.75,hip:.765,lean:.05,head:[0,0,0],hL:[-.42,-.4,.12],hR:[.42,-.4,.12],curl:[.35,.35]});
const clasp={hL:[-.04,-.13,.42],hR:[.04,-.13,.42],curl:[.75,.75],eL:[-1,-.5,0],eR:[1,-.5,0]};
const Kn=P(Sm,{hip:.43,plant:0,lean:.1,yaw:.8,fL:[-.17,-.02,-.33,-.1],fR:[.17,-.02,-.33,.1],tipR:[.9,.9],head:[-.1,-.25,0],...clasp});
const claspUp={...clasp,hL:[-.04,0,.42],hR:[.04,0,.42]};
const skid=P(M0,{x:-1.12,z:1.62,yaw:.75,hip:.62,plant:0,lean:-.32,head:[.2,.1,0],fL:[-.15,0,.34,-.2],fR:[.17,0,-.2,.5],tipR:[-.35,.4],hL:[-.52,.0,.2],hR:[.52,.08,.1],curl:[0,0],spread:1,squash:-.04});
const throwS=P(Sm,{yaw:.95});
const M_KEYS=[[0,M0],[.24,M0],[1.22,P(M0,{x:-1.36,z:1.4,yaw:.68}),'lin'],[1.4,skid,'out'],[1.74,P(skid,{x:D[0]-.02,z:D[1],lean:-.18,hip:.66}),'out'],
 [1.98,P(Sm,{hip:.72,lean:-.18,plant:0,head:[0,-.25,0],hL:[-.46,.2,.15],hR:[.46,.2,.15],curl:[0,0],squash:.06}),'back'],
 [2.14,P(Sm,{hip:.79,lean:-.14,plant:0,fL:[-.16,.06,-.05,-.1],fR:[.16,.06,-.05,.1],head:[0,-.2,0],hL:[-.4,.28,.15],hR:[.4,.28,.15],curl:[0,0]})],
 [2.36,P(Kn,{hip:.4,lean:.4,head:[0,.25,0],hL:[-.34,-.42,.34],hR:[.34,-.42,.34],curl:[0,0],squash:-.1}),'in'],
 [2.62,P(Kn,{lean:-.04,head:[0,-.35,0],squash:.04}),'back'],[2.95,Kn],[3.32,P(Kn,{lean:.4,twist:-.12,head:[.2,-.38,.24],...claspUp}),'back'],
 [3.56,P(Kn,{lean:-.14,twist:.1,head:[-.22,-.08,-.18]}),'back'],
 [3.72,P(Kn,{lean:.08,twist:.15,head:[-.15,-.2,.1],hL:[-.3,.14,.4],hR:[.1,-.24,.42],curl:[.9,.3],point:[1,0],eR:[1,-.5,0]}),'back'],
 [3.92,P(Kn,{lean:.02,twist:.15,head:[-.15,-.2,.1],hL:[-.3,.1,.4],hR:[.1,-.24,.42],curl:[.9,.3],point:[1,0]})],
 [4.06,P(Kn,{lean:.42,head:[0,-.5,0],...claspUp}),'snap'],
 [4.24,P(Kn,{lean:-.22,head:[0,-.15,.05],hL:[-.3,.23,.06],hR:[.3,.23,.06],curl:[.15,.15],eL:[-1,0,0],eR:[1,0,0]}),'back'],[4.34,P(Kn,{lean:-.15,head:[0,-.1,-.08],hL:[-.3,.23,.06],hR:[.3,.23,.06],curl:[.15,.15]})],[4.545,P(Kn,{lean:-.15,head:[0,-.1,-.08],hL:[-.3,.23,.06],hR:[.3,.23,.06],curl:[.15,.15]})],
 // throws: reach into the coat, wind up, release, follow through
 [4.552,P(throwS,{hip:.72,lean:.16,hL:[.02,-.14,.34],hR:[.36,-.35,.15],curl:[1,.4]}),'back'],
 [4.6,P(throwS,{hip:.72,lean:-.24,twist:-.5,head:[.4,-.1,0],hL:[-.46,.16,-.28],hR:[.26,-.1,.4],curl:[1,.2]})],
 [4.69,P(throwS,{hip:.7,lean:.38,twist:.4,head:[-.3,0,0],hL:[-.12,.12,.55],hR:[.48,-.3,-.18],curl:[0,.2],spread:1}),'in'],
 [4.86,P(throwS,{hip:.69,lean:.42,twist:.5,hL:[.18,-.34,.36],hR:[.46,-.28,-.2],curl:[0,.2]}),'out'],
 [5.04,P(throwS,{hip:.74,lean:.02,hL:[-.06,-.16,.36],hR:[.4,-.36,.1],curl:[1,.4]})],
 [5.18,P(throwS,{hip:.71,lean:-.28,twist:-.55,head:[.4,-.15,0],hL:[-.38,.32,-.3],hR:[.3,-.1,.38],curl:[1,.2]})],
 [5.28,P(throwS,{hip:.69,lean:.4,twist:.42,head:[-.25,0,0],hL:[-.08,.14,.55],hR:[.48,-.3,-.18],curl:[0,.2],spread:1}),'in'],
 [5.4,P(throwS,{hip:.7,lean:.1,twist:.05,hL:[-.16,-.2,.38],hR:[.16,-.2,.38],curl:[.8,.8]})],
 [5.5,P(throwS,{hip:.66,lean:-.34,head:[0,-.3,0],hL:[-.26,.34,-.16],hR:[.26,.34,-.16],curl:[.8,.8],eL:[-1,0,0],eR:[1,0,0]})],
 [5.6,P(throwS,{hip:.76,lean:.45,head:[0,0,0],hL:[-.22,.05,.54],hR:[.22,.05,.54],curl:[0,0],spread:1}),'in'],
 [5.9,P(throwS,{hip:.72,lean:.3,hL:[-.34,-.38,.3],hR:[.34,-.38,.3],curl:[0,0]}),'out'],
 [6.2,P(Kn,{hip:.41,lean:.3,head:[0,.15,0],squash:-.06}),'in'],[6.45,P(Kn,{lean:0,head:[-.05,-.28,0]}),'back'],
 [6.9,P(Kn,{lean:.14,head:[.05,-.3,.16]})],[7.4,P(Kn,{lean:.05,head:[-.15,-.34,-.1]})],[7.8,P(Kn,{lean:.16,head:[.15,-.3,.1],...claspUp})],
 [10.9,P(Kn,{lean:.08,head:[0,-.25,0]})],[11.4,P(Kn,{lean:-.06,head:[.2,-.3,0],...claspUp})],
 [11.72,P(Kn,{hip:.47,lean:.3,head:[.25,-.4,0],hL:[-.22,.1,.5],hR:[.22,.1,.5],curl:[0,0],spread:1}),'back'],
 [11.9,P(Kn,{hip:.5,lean:.36,head:[.28,-.42,.08],hL:[-.3,.14,.48],hR:[.3,.06,.5],curl:[0,0],spread:1})]];
const mPlan=(()=>{const h=[stance(-2.75,-.55,.65,-1,.16),stance(-2.75,-.55,.65,1,.16)].map(s=>[s[0],0,s[1],s[2]]);
  const r=walk(.24,1.24,[-2.75,-.55],[-1.36,1.4],6,.66,.2,.15,1);
  const T={'-1':[step(4.42,4.62,D[0],D[1],1.05,-1,.1,.16,.18)],'1':[step(4.44,4.6,D[0],D[1],1.05,1,.08,.18,-.1)]};
  return{home:h,L:[...r[-1],...T[-1]],R:[...r[1],...T[1]]}})();
const M_FACE=[[0,F('wide','shout',[.8,1,.8,1])],[1.2,F('wide','shout',[.8,1,.8,1])],[1.45,F('wide','grit',[1,1,1,1])],[2.1,F('wide','open',[1,1,1,1])],[2.36,F('shut','grit',[0,1,0,1])],[2.65,F('sad','smile',[.8,1,.8,1])],
 [3.4,F('wide','smile',[1,1.2,1,1.2])],[3.6,F('wide','frown',[.8,1.2,.8,1.2])],[4.06,F('wide','open',[1,1,1,1])],[4.24,F('wide','shout',[1.2,1.2,1.2,1.2])],
 [4.55,F('angry','grit',[-.3,-.8,-.3,-.8])],[4.69,F('wide','shout',[.8,0,.8,0])],[5.18,F('angry','grit',[-.3,-.8,-.3,-.8])],[5.28,F('wide','shout',[.8,0,.8,0])],[5.5,F('shut','grit',[-.3,-.5,-.3,-.5])],[5.62,F('wide','shout',[1,.5,1,.5])],
 [6.25,F('sad','smile',[.8,1,.8,1])],[6.9,F('wide','smile',[1,1,1,1])],[7.8,F('sad','frown',[.8,1.3,.8,1.3])],[10.9,F('sad','frown',[.8,1.3,.8,1.3])],[11.6,F('wide','open',[1.2,1,1.2,1])],[11.9,F('wide','shout',[1.2,1.3,1.2,1.3])]];
export function manPose(t){const u=Math.min(t,FREEZE),p={...kf(u,M_KEYS)},lagH=kf(u-.06,M_KEYS),lag=kf(u-.08,M_KEYS);
  p.head=[...lagH.head];p.hL=[...lag.hL];p.hR=[...lag.hR];
  p.hip+=Math.sin(u*3.6)*.005;
  if(u>.24&&u<1.24){const a=(u-.24)/(1.0/6.6)*Math.PI,s=Math.sin(a);p.hip-=.05*Math.abs(Math.cos(a))-.02;p.sway+=s*.035;p.twist+=s*.16;p.side+=s*.06;
    p.hL=[-.4,-.22-s*.06,.05+s*.42];p.hR=[.4,-.22+s*.06,.05-s*.42]}
  const beg=span(u,2.75,2.95)*(1-span(u,3.6,3.7))+span(u,6.5,6.7)*(1-span(u,11.3,11.5));
  if(beg>0){const s=Math.sin(u*14)*.025*beg;p.hL=[p.hL[0],p.hL[1]+s,p.hL[2]];p.hR=[p.hR[0],p.hR[1]+s,p.hR[2]];p.lean+=Math.sin(u*7)*.04*beg}
  p.sway+=kick(u,2.36,.03,4,7);p.squash+=kick(u,2.4,.08,3,7);
  feet(p,u,mPlan);
  p.face=talk(blink(kf(u,M_FACE),u,[2.9,6.6,7.55,8.9,10.2]),u,3.0,4.05);
  return p}

// ---------------------------------------------------------------- passers-by: two in the street, one customer peeking in
const walker=(x0,z,speed,phase,w=.1)=>t=>{const dir=Math.sign(speed),yaw=dir*Math.PI/2,L=.3,u=t*Math.abs(speed)/L+phase;
  const foot=j=>{const c=u/2+j*.5,n=Math.floor(c),k=c-n,mid=2*n-j*1;let s=mid*L*1,lift=0;if(k>.5){const q=(k-.5)*2;s=(mid+2*EZ.io(q))*L;lift=Math.sin(q*Math.PI)*.08}return[s,lift]};
  const dist=u*L,x=x0+dir*(dist-phase*L);
  const W=[0,1].map(j=>{const[s,l]=foot(j);return[x0+dir*(s-phase*L+L*.5),l,z+(j?1:-1)*w*(-dir),yaw]});
  return{x,y:0,z,yaw,hip:.69-.02*Math.abs(Math.cos(u*Math.PI)),lean:.06,side:0,twist:Math.sin(u*Math.PI)*.1,head:[0,0,0],wL:W[0],wR:W[1],tip:[0,0],
    hL:[-.24,-.4,Math.sin(u*Math.PI)*.18],hR:[.24,-.4,-Math.sin(u*Math.PI)*.18],curl:[.4,.4],face:F('open','smile',[0,0,0,0])}};
const w1=walker(-4.55,-1.7,.36,0),w2=walker(-2.35,-2.5,-.3,1.3);
export const passers=[t=>{const u=Math.min(t,FREEZE),p=w1(u);const look=span(u,1.0,1.4)*(1-span(u,3,3.5));p.head=[-1.3*look,0,0];if(look>.5)p.face=F('wide','o',[1,0,1,0]);return p},
 t=>w2(Math.min(t,FREEZE)),
 t=>{const u=Math.min(t,FREEZE);const k=kf(u,[[0,0],[1.5,0],[2.1,1,'back']]),x=-1.9-.55*k,z=-.32;
  const p={x,y:0,z,yaw:-.25,hip:.69,lean:.12,side:.34*k+Math.sin(u*2.4)*.03,twist:0,sway:0,head:[-.15,0,.2*k],wL:[x-.08,0,z,-.3],wR:[x+.14,0,z,0],tip:[0,0],hL:[-.28,-.2,.18],hR:[.2,-.42,.06],curl:[.3,.4],
   face:kf(u,[[0,F('open','closed')],[2.1,F('wide','o',[1,.4,1,.4])],[4.7,F('wide','open',[1,.3,1,.3])],[6,F('open','smile',[.4,0,.4,0])],[8.5,F('wide','o',[1,.6,1,.6])]])};
  if(u>4.6&&u<6)p.hip-=Math.abs(Math.sin((u-4.6)*8))*.03;return p}];
