// «لا تلتفت وراك». Shots are written per script line and placed on the timeline (tl.json), so the real voice drops in.
import TL from './tl.json';
import {R,F_,resetCast,draw,P} from './rt.js';
import {gatePlace,fountPlace,roofPlace} from './places.js';
import {mazeKit,campPlace,bridgePlace,roomPlace,lawnPlace,lawn2Place,squarePlace,townPlace} from './places2.js';
import {rect} from './core2d.js';
import {CUTS} from './cuts.js';
import a from './ch0.js';import b from './ch1.js';import c from './ch2.js';
const SH={...a,...b,...c};
// every place is built here in code: no pictures are loaded anywhere
Object.assign(P,{gate:gatePlace(),fount:fountPlace(),roof:roofPlace(),green:mazeKit('green'),night:mazeKit('night'),zahf:mazeKit('zahf'),narrow:mazeKit('narrow'),heart:mazeKit('heart'),
  camp:campPlace(),bridge:bridgePlace(),room:roomPlace(),lawn:lawnPlace(),lawn2:lawn2Place(),square:squarePlace(),town:townPlace()});
const $=id=>document.getElementById(id),L=TL.lines;
// flat list of shots: [start, end, fn, line]
const shots=[];
L.forEach((l,i)=>{const list=SH[i];if(!list)throw new Error('no shot for line '+i+' '+l.text);
  const t0=i?l.t:0,t1=i+1<L.length?L[i+1].t:TL.dur;list.forEach((s,j)=>shots.push([t0+(t1-t0)*s[0],t0+(t1-t0)*(j+1<list.length?list[j+1][0]:1),s[1],i]))});
// where each line starts and ends, and the shot list with the extra cuts split out
const span_=i=>[i?L[i].t:0,i+1<L.length?L[i+1].t:TL.dur];
window.SHOTS=shots.flatMap(([a0,a1,,i])=>{const[t0,t1]=span_(i),b=[a0,...(CUTS[i]||[]).map(c=>t0+(t1-t0)*c[0]).filter(x=>x>a0+.05&&x<a1-.05),a1];return b.slice(0,-1).map((x,j)=>[+x.toFixed(2),+b[j+1].toFixed(2),i])});window.DUR=TL.dur;
window.render=t=>{let n=shots.findIndex(s=>t<s[1]);if(n<0)n=shots.length-1;const[a0,a1,fn,i]=shots[n];
  F_.t=t;F_.u=t-a0;F_.S=null;F_.filter='';resetCast();
  let o=fn({t,u:t-a0,d:a1-a0,k:Math.min(1,(t-a0)/(a1-a0)),i,L:L[i]})||'';
  if(F_.S&&CUTS[i]){const[t0,t1]=span_(i),list=CUTS[i].map(([f,fn],j)=>[t0+(t1-t0)*f,fn,t0+(t1-t0)*(CUTS[i][j+1]?.[0]??1)]);
    const cut=list.filter(c=>c[0]>=a0-.01&&c[0]<=t).pop();if(cut?.[1])cut[1](Math.min(1,(t-cut[0])/(Math.min(cut[2],a1)-cut[0])))}
  if(F_.S){F_.S.frame?.();R.domElement.style.opacity=1;$('bg').style.background=F_.S.bg||'#000';draw(F_.S)}else{R.domElement.style.opacity=0;$('bg').style.background='#000'}
  $('gl').style.filter=$('bg').style.filter=F_.filter;
  // a short dip between levels, fade at the very end
  if(i&&L[i].level!==L[i-1].level&&t-L[i].t<.25&&t>=L[i].t)o+=rect('#0b0714',.7*(1-(t-L[i].t)/.25));
  if(t>TL.dur-.35)o+=rect('#000',Math.min(1,(t-TL.dur+.35)/.35));
  $('s').innerHTML=o};
