// «لا تلتفت وراك». Shots are written per script line and placed on the timeline (tl.json), so the real voice drops in.
import TL from './tl.json';
import {R,F_,resetCast,draw,P} from './rt.js';
import {canvasTex,rn} from './sets.js';
import {gatePlace,fountPlace,roofPlace,corridorPlace} from './places.js';
import {rect} from './core2d.js';
import a from './ch0.js';import b from './ch1.js';import c from './ch2.js';
const SH={...a,...b,...c};
// code-built places replace the painted ones (the rest are still to be converted)
P.gate=gatePlace();P.fount=fountPlace();P.roof=roofPlace();P.green=corridorPlace();
// Reem's ledge prop still wears a piece of the old painting: give it code-drawn stone in the new square
const stoneC=canvasTex(256,256,g=>{g.fillStyle='#b7bee0';g.fillRect(0,0,256,256);for(let i=0;i<700;i++){g.fillStyle=`rgba(${rn(i)<.5?'40,40,80':'235,240,255'},${rn(i+1)*.25})`;g.fillRect(rn(i+2)*256,rn(i+3)*256,3,3)}});
const stonify=S=>{if(S===P.fount)S.scene.traverse(o=>{if(o.material?.map?.image?.src?.includes('3-fountain'))o.material.map=stoneC})};
const $=id=>document.getElementById(id),L=TL.lines;
// flat list of shots: [start, end, fn, line]
const shots=[];
L.forEach((l,i)=>{const list=SH[i];if(!list)throw new Error('no shot for line '+i+' '+l.text);
  const t0=i?l.t:0,t1=i+1<L.length?L[i+1].t:TL.dur;list.forEach((s,j)=>shots.push([t0+(t1-t0)*s[0],t0+(t1-t0)*(j+1<list.length?list[j+1][0]:1),s[1],i]))});
window.SHOTS=shots.map(s=>[+s[0].toFixed(2),+s[1].toFixed(2),s[3]]);window.DUR=TL.dur;
window.render=t=>{let n=shots.findIndex(s=>t<s[1]);if(n<0)n=shots.length-1;const[a0,a1,fn,i]=shots[n];
  F_.t=t;F_.u=t-a0;F_.S=null;F_.filter='';resetCast();
  let o=fn({t,u:t-a0,d:a1-a0,k:Math.min(1,(t-a0)/(a1-a0)),i,L:L[i]})||'';
  if(F_.S){F_.S.frame?.();R.domElement.style.opacity=1;$('bg').style.background=F_.S.bg||'#000';stonify(F_.S);draw(F_.S)}else{R.domElement.style.opacity=0;$('bg').style.background='#000'}
  $('gl').style.filter=$('bg').style.filter=F_.filter;
  // a short dip between levels, fade at the very end
  if(i&&L[i].level!==L[i-1].level&&t-L[i].t<.25&&t>=L[i].t)o+=rect('#0b0714',.7*(1-(t-L[i].t)/.25));
  if(t>TL.dur-.35)o+=rect('#000',Math.min(1,(t-TL.dur+.35)/.35));
  $('s').innerHTML=o};
