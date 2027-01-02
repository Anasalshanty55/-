// Extra cuts inside a script line: the action, timing and sound stay as written, only the camera changes.
// CUTS[line] = [[fraction of the line, camera | null (back to the shot's own)], ...]
import {THREE,V,clamp,K,G,SA,SU,HI,BA,MU,BK,BO,B2,TN,F_,P,cam,view} from './rt.js';
// in a 3D place: camera d metres from a head, az round from where the character faces (abs: from +z), pushing in slowly
const H=(ch,az,d,fov=32,o={})=>k=>{const S=F_.S,h=ch.headPos.clone(),y=(o.abs?0:ch.f.yaw)+az,r=d*(1-.09*k);
  let x=h.x+Math.sin(y)*r;if(S.W)x=clamp(x,-S.W+.28,S.W-.28);cam([x,h.y+(o.h??.12),h.z+Math.cos(y)*r],[h.x,h.y+(o.dy??-.04),h.z],fov)};
// camera placed relative to a character's head
const rel=(ch,a,b,fov=36)=>k=>{const S=F_.S,h=ch.headPos;let x=h.x+a[0];if(S.W)x=clamp(x,-S.W+.28,S.W-.28);cam([x,h.y+a[1],h.z+a[2]*(1-.08*k)],[h.x+b[0],h.y+b[1],h.z+b[2]],fov)};
// fixed-camera places: push the frame onto a face
const Z=(ch,s,dx=0,dy=40)=>k=>{const S=F_.S,v=S.raw||S.view;v(960,540,1);S.cam.updateMatrixWorld();const p=ch.headPos.clone().project(S.cam);v((p.x+1)*960+dx,(1-p.y)*540+dy-20,s*(1+.07*k))};
const Vw=(cx,cy,s)=>k=>view(cx,cy,s*(1+.07*k));
export const CUTS={
  7:[[.27,Z(G,3.3)],[.52,null],[.78,Z(K,3.6)]],
  12:[[.25,Z(TN[2],2.7,-60)],[.5,null],[.76,Z(BK,3.1,90)]],
  13:[[.32,Z(MU,3.4)]],
  15:[[.28,Vw(1330,805,4.4)],[.52,null],[.77,Vw(1580,740,3.0)]],
  19:[[.38,H(K,.45,2.5,34,{abs:1})],[.7,rel(K,[1.7,.5,2.2],[0,-.3,.8],40)]],
  22:[[.26,H(K,.95,2.1,34,{abs:1,h:.2})],[.55,null],[.78,H(K,.35,1.9,32)]],
  23:[[.5,H(K,.55,1.7,30)]],
  26:[[.34,H(K,.25,2.1,32)],[.68,rel(K,[-1.5,-.2,2.2],[0,-.2,0],40)]],
  29:[[.27,H(K,.15,1.7,30)],[.48,k=>cam([.1,.75,41.4+1.55+1.5-.1*k],[.72,.3,41.4+.5],34)],[.72,null]],
  30:[[.3,rel(HI,[-1.6,.7,3.6],[.2,-.2,-.4],40)],[.58,null]],
  32:[[.52,H(HI,.35,1.5,30,{dy:-.2})]],
  40:[[.52,H(K,-.45,1.8,32)]],
  42:[[.5,H(BA,.25,2.0,32,{dy:-.15})]],
  51:[[.34,H(HI,.4,2.0,34,{abs:1})],[.68,H(K,-.4,1.9,34,{abs:1})]],
  52:[[.52,k=>cam([-1.2+.3*k,2.6,10+F_.u*1.2+6.5-k],[.1,.9,10+F_.u*1.2],42,.04)]],
  54:[[.38,H(K,.35,2.4,36,{h:.5})],[.7,rel(K,[1.2,2.6,-3.2],[0,-.4,1],44)]],
  57:[[.42,H(K,-.75,1.6,30)]],
  59:[[.31,H(K,.35,1.9,34,{abs:1,h:.3})],[.62,rel(K,[1.3,.5,2.6],[0,-.3,-1.2],42)]],
  60:[[.52,H(BA,.5,2.2,34,{abs:1,h:.25})]],
  61:[[.5,H(K,.3,1.8,32,{abs:1})]],
  67:[[.55,H(BO,.35,2.0,34,{abs:1,h:.35})]],
  70:[[.26,Z(HI,2.9,40)],[.52,null],[.76,Z(K,2.7)]],
  71:[[.34,H(K,.5,2.6,36,{h:.35})],[.68,rel(SA,[.35,.75,-3.4],[0,-.3,2],44)]],
  74:[[.55,H(G,.4,1.5,32,{h:.15})]],
  75:[[.4,H(G,.35,1.6,32,{abs:1})],[.64,null]],
  80:[[.56,H(K,.55,1.8,32,{abs:1})]],
  85:[[.65,H(BA,.35,2.2,34,{h:.3})]],
  86:[[.26,H(K,.4,2.0,34,{abs:1})],[.52,null]],
  88:[[.28,Z(SA,3.0)],[.55,null]],
  89:[[.38,Z(HI,3.0)],[.7,Z(K,2.9,0,95)]],
  90:[[.32,H(SA,.6,2.4,36,{abs:1,h:.4})],[.64,null]],
  94:[[.34,H(SU,.45,1.9,34,{abs:1})],[.66,H(K,.55,1.5,34,{abs:1})]],
  95:[[.52,H(K,-.35,1.6,30,{abs:1})]],
  98:[[.24,Z(G,2.1,-40,-20)],[.48,null]],
  100:[[.5,Vw(1100,520,1.8)]],
  101:[[.5,Vw(780,430,2.1)]],
  103:[[.3,Z(BO,3.1,60)]],
  104:[[.36,Z(TN[3],2.5,-40)],[.68,null]],
  105:[[.52,Vw(1520,690,2.2)]],
  108:[[.5,Z(G,3.0,40)]],
  109:[[.28,Z(K,3.2,-40)],[.52,null]]};
