export * from './rt.js';
export * from './poses.js';
export * from './core2d.js';
import {THREE,V,clamp,lerp,span,kick,EZ,kf,mix,K,G,P,F_,use,A,cam,shake,add} from './rt.js';
import {stand,move,em,talk,glance,F} from './poses.js';
import TL from './tl.json';
export const L=TL.lines,T=(i,k=0)=>L[i].t+(L[i+1]?L[i+1].t-L[i].t:L[i].d)*k;
export const seg=(a,b,u=F_.u,e='io')=>span(u,a,b,e);
export const path=(x,z,vz)=>u=>z+vz*u;
// Khttaf running up the corridor: d advances with time so the planted foot stays put
export const kRun=(z0,o={})=>u=>{const sp=o.sp??3.1,p=move(K,[o.x||0,0],[o.x||0,1000],z0+sp*u,{run:true,S:.62,lift:.3,em:o.em||'determined'},u);p.hip=.5+(p.hip-.5)*.8;p.lean=.32;return p};
export const rRun=(z0,o={})=>u=>{const sp=o.sp??3.1,p=move(G,[o.x??-.35,0],[o.x??-.35,1000],z0+sp*u,{run:true,S:.44,lift:.11,em:o.em||'scared'},u);p.hip=.37+(p.hip-.33)*.35;p.lean=.16;
  p.face=o.call?talk(em('call'),u*1.3):em(o.em||'scared');return p};
