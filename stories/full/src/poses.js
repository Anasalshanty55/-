// body-language library for the shared rig
import {V,clamp,lerp,span,kick,mix} from './core.js';
import {face,MOUTHS} from './char.js';
export const F=(e,m,b=[0,0,0,0],l=[0,0])=>face(e,m,b,l);
export const EM={
  calm:F('open','closed'),soft:F('open','smile',[.2,.2,.2,.2]),happy:F('happy','grin',[.6,0,.6,0]),smug:F('half','smirk',[.5,-.2,-.2,0]),bored:F('half','closed',[-.3,0,-.3,0]),
  scared:F('wide','open',[.8,1.25,.8,1.25]),cry:F('wide','shout',[1,1.35,1,1.35]),call:F('wide','shout',[1.1,1.1,1.1,1.1]),plead:F('open','open',[.6,1.3,.6,1.3]),terror:F('wide','shout',[1.3,.7,1.3,.7]),
  worried:F('open','frown',[.3,1,.3,1]),sad:F('sad','frown',[.2,1,.2,1]),broken:F('shut','frown',[.2,1.3,.2,1.3]),determined:F('open','grit',[-.6,-.6,-.6,-.6]),brave:F('open','smirk',[-.4,-.4,-.4,-.4]),
  angry:F('angry','grit',[-.6,-.8,-.6,-.8]),stern:F('half','frown',[-.4,-.3,-.4,-.3]),surprised:F('wide','o',[1,.4,1,.4]),wow:F('wide','shout',[1.2,.6,1.2,.6]),think:F('half','smirk',[.9,0,-.4,0],[.6,.7]),
  strain:F('shut','grit',[-.3,.8,-.3,.8]),sleep:F('shut','o',[.1,.2,.1,.2]),listen:F('wide','closed',[.7,.6,.7,.6])};
const cl=f=>({eyes:[...f.eyes],mouth:[...f.mouth],brow:[...f.brow],look:[...f.look]});
export const em=(n,look)=>{const f=cl(EM[n]);if(look)f.look=look;return f};
export const blink=(f,u,off=0)=>{const k=((u+off)%3.3)/.15;if(k<1&&f.eyes[1]>.05){const s=Math.sin(k*Math.PI);f.eyes[1]=lerp(f.eyes[1],.012,s);f.eyes[2]=lerp(f.eyes[2],0,s)}return f};
export const talk=(f,u,a=0,b=99)=>{if(u>a&&u<b){const seq=['talkA','talkE','talkO','talkE','talkA','closed'],n=(u-a)*10,i=Math.floor(n);f.mouth=mix(MOUTHS[seq[i%6]],MOUTHS[seq[(i+1)%6]],clamp((n-i)*2-.5))}return f};
export const hipOf=ch=>ch.o.hip0??(ch.o.thigh+ch.o.shin+ch.o.ankle*.4);
// standing with weight, breathing and a little life
export function stand(ch,x,z,yaw,o={},u=0){const o_=ch.o,h=hipOf(ch),c=Math.cos(yaw),s=Math.sin(yaw),w=o_.hipW+.035,br=Math.sin(u*2.3+x);
  const ft=sd=>[x+c*w*sd,o.y||0,z-s*w*sd,yaw+sd*.14],hx=o_.bodyR[0]+.04,hy=-(o_.upper+o_.fore)*.93;
  return{x,y:0,z,yaw,hip:h+br*.006,sway:Math.sin(u*.9+z)*.012,push:0,lean:.02+br*.008,side:Math.sin(u*.9+z)*.02,twist:0,head:[Math.sin(u*.7+x)*.06,br*.015,0],squash:br*.008,knees:.15,
    wL:ft(-1),wR:ft(1),tip:[0,0],hL:[-hx,hy,.04],hR:[hx,hy,.04],curl:[.4,.4],spread:.6,face:blink(em('calm'),u,x*1.7),...o}}
// feet planted in the world while the body passes over them
const runFeet=(d,S,w,lift,st)=>{const C=2*S,lead=st*C/2,tip=[0,0];const ft=[0,1].map(i=>{const ph=d/C+i*.5,u=ph-Math.floor(ph),d0=d-u*C,sd=i?1:-1;
    if(u<st)return[sd*w,0,d0+lead,sd*.08];const k=(u-st)/(1-st),e=.5-.5*Math.cos(Math.PI*k);tip[i]=Math.sin(k*Math.PI)*.8-.25*span(k,.75,1);
    return[sd*w,Math.sin(Math.PI*Math.pow(k,.8))*lift,d0+lead+e*C,sd*.08]});return{ft,tip,ph:d/C}};
// move along the straight line a->b; d = metres covered so far
export function move(ch,a,b,d,o={},u=0){const o_=ch.o,h=hipOf(ch),leg=o_.thigh+o_.shin,run=o.run??false;
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1,yaw=o.yaw??Math.atan2(dx,dz),ux=dx/len,uz=dz/len;
  const S=o.S??leg*(run?.98:.62),f=runFeet(d,S,o_.hipW+.025,o.lift??leg*(run?.34:.14),run?.36:.58),q=f.ph*6.283,bob=Math.abs(Math.sin(f.ph*2*Math.PI+.9)),sw=Math.sin(q-.6);
  const W=v=>[a[0]+ux*v[2]+uz*v[0],v[1],a[1]+uz*v[2]-ux*v[0],Math.atan2(ux,uz)+v[3]];
  const hx=o_.bodyR[0]+.05,L=o_.upper+o_.fore,amp=(run?.75:.4)*L;
  return{x:a[0]+ux*d,y:0,z:a[1]+uz*d,yaw,hip:h-(run?leg*.11:leg*.04)+bob*(run?.05:.02),sway:0,push:0,lean:run?.28:.08,side:Math.sin(q)*.035,twist:sw*(run?.15:.07),
    head:[-sw*.1,run?-.16:-.03,0],squash:(bob-.6)*(run?.03:.012),knees:.1,wL:W(f.ft[0]),wR:W(f.ft[1]),tip:f.tip,
    hL:[-hx,(run?-.52:-.9)*L+Math.max(0,sw)*amp*.3,.05+sw*amp*.8],hR:[hx,(run?-.52:-.9)*L+Math.max(0,-sw)*amp*.3,.05-sw*amp*.8],eL:[-.5,-.3,-1],eR:[.5,-.3,-1],
    curl:run?[.85,.85]:[.5,.5],spread:.6,face:blink(em(o.em||(run?'determined':'calm')),u),...(o.over||{})}}
// sit on something h high / kneel
export function sit(ch,x,z,yaw,h,o={},u=0){const p=stand(ch,x,z,yaw,{},u),c=Math.cos(yaw),s=Math.sin(yaw),leg=ch.o.shin+ch.o.thigh*.6,w=ch.o.hipW+.04;
  const ft=(sd,fw)=>[x+c*w*sd+s*fw,0,z-s*w*sd+c*fw,yaw+sd*.18];
  const fw=ch.o.thigh*.95;return{...p,hip:h+.07,wL:ft(-1,fw),wR:ft(1,fw*.92),lean:.06,knees:.15,hL:[-ch.o.bodyR[0]*.7,-(ch.o.upper+ch.o.fore)*.72,ch.o.fore*.9],hR:[ch.o.bodyR[0]*.7,-(ch.o.upper+ch.o.fore)*.72,ch.o.fore*.9],...o}}
export function kneel(ch,x,z,yaw,o={},u=0){const p=stand(ch,x,z,yaw,{},u),c=Math.cos(yaw),s=Math.sin(yaw),w=ch.o.hipW+.04,t=ch.o.thigh,sh=ch.o.shin;
  const ft=(sd,fw)=>[x+c*w*sd+s*fw,0,z-s*w*sd+c*fw,yaw+sd*.14];return{...p,hip:t*.98,wL:ft(-1,t*.6),wR:ft(1,-sh*.9),tip:[0,1.1],lean:.12,knees:.1,...o}}
// one full-body turn: feet lead, then shoulders, then the head (the move the whole story is about)
export function turn(ch,x,z,y0,y1,k,o={},u=0){const a=span(k,0,.5,'io'),b=span(k,.2,.75,'io'),c=span(k,.4,1,'io'),yaw=lerp(y0,y1,b),fy=lerp(y0,y1,a);
  const p=stand(ch,x,z,fy,{},u),hop=Math.sin(a*Math.PI)*.06;p.yaw=yaw;p.wL[1]=hop;p.wR[1]=Math.sin(span(k,.2,.7,'io')*Math.PI)*.07;
  p.twist=0;p.head=[clamp((lerp(y0,y1,c)-yaw),-1.2,1.2),0,0];p.hL=[p.hL[0]-hop*1.4,p.hL[1]+hop*2,p.hL[2]];p.hR=[p.hR[0]+hop*1.4,p.hR[1]+hop*2,p.hR[2]];p.hip-=Math.sin(k*Math.PI)*.025;return{...p,...o}}
// the owl glance: eyes, then neck, shoulders stay
export const glance=(p,g,side=-1)=>{p.head=[lerp(p.head[0],side*1.15,g),p.head[1],side*.08*g];p.twist=lerp(p.twist,side*.28,g);p.face.look=[side*clamp(g*2.5),0];return p};
