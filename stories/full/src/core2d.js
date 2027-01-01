// designed on-screen words (SVG strings)
import {clamp,lerp,EZ,kick} from './core.js';
const rn=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
export const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
export const txt=(x,y,s,sz,f,st=16,sc='#150d1e',ex='')=>`<text x="${x}" y="${y}" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="${sz}" fill="${f}" stroke="${sc}" stroke-width="${st}" paint-order="stroke" stroke-linejoin="round" ${ex}>${s}</text>`;
export const grp=(x,y,s,inner,r=0,op=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${Array.isArray(s)?s.join(' '):s})" opacity="${op}">${inner}</g>`;
export const rect=(f,op)=>`<rect width="1920" height="1080" fill="${f}" opacity="${op}"/>`;
// slam-in word
export const slam=(u,s,x,y,sz=170,fill='#ffe14a',dark='#7a0f22',r=-6,hold=1.3)=>{if(u<0||u>hold+.3)return'';const k=clamp(u/.16),sc=u<.16?lerp(2.4,1,EZ.in(k)):1+kick(u,.16,.14,4,7),out=clamp((u-hold)/.3),j=u>.16?Math.sin(u*70)*5*Math.max(0,1-(u-.16)*1.6):0;
  return grp(x+j,y-out*70,sc,txt(8,12,s,sz,dark,26,dark)+txt(0,0,s,sz,fill,20,'#2a0710'),r,(1-out)*k)};
export const pop=(u,s,x,y,sz=90,fill='#fff',st='#150d1e',r=0)=>u<0?'':grp(x,y+Math.sin(u*2.5)*4,EZ.back(clamp(u/.3)),txt(0,0,s,sz,fill,16,st),r,clamp(u/.1));
export const stepCounter=(n,u,x=200,y=170)=>{const p=1+.25*Math.max(0,1-u/.35);return grp(x,y,p,`<path d="M-120 -95 h240 l26 40 v130 l-26 40 h-240 l-26 -40 v-130z" fill="#1b2338" stroke="#d9e6ff" stroke-width="7" opacity=".92"/>`+txt(0,38,AR(n),140,n<=5?'#ff5a4d':'#ffffff',12)+txt(0,92,'خطوة',44,'#ffd23f',8),-4)};
export const speed=(t,op,cx=960,cy=540,col='#dfeaff')=>{let s='';for(let i=0;i<36;i++){const a=rn(i+Math.floor(t*20))*6.283,r=640+rn(i*3+Math.floor(t*20))*400,l=120+rn(i*7)*300;s+=`<path d="M${cx+Math.cos(a)*r*1.4} ${cy+Math.sin(a)*r*.85} l${Math.cos(a)*l*1.4} ${Math.sin(a)*l*.85}" stroke="${col}" stroke-width="${2+rn(i*5)*5}" opacity="${op*(.3+rn(i*9)*.6)}"/>`}return s};
export const clock=(u,x=960,y=540,sc=1)=>{const k=EZ.back(clamp(u/.3))*sc,a=-u*u*600-u*300;let s=`<circle r="260" fill="#f4ead2" fill-opacity=".92" stroke="#2a1a12" stroke-width="22"/>`;
  for(let i=0;i<12;i++)s+=`<path d="M0 -225 v40" stroke="#2a1a12" stroke-width="12" transform="rotate(${i*30})"/>`;
  s+=`<path d="M0 20 V-130" stroke="#2a1a12" stroke-width="26" stroke-linecap="round" transform="rotate(${a/12})"/><path d="M0 24 V-205" stroke="#c2263a" stroke-width="14" stroke-linecap="round" transform="rotate(${a})"/><circle r="22" fill="#2a1a12"/>`;return grp(x,y,k,s)};
export const zzz=(t,x,y)=>{let s='';for(let i=0;i<3;i++){const u=(t*.6+i/3)%1;s+=txt(x+u*110+Math.sin(u*6)*18,y-u*170,'z',40+u*55,'#fff3c4',10,'#6a4a1a',`opacity="${Math.sin(u*Math.PI)}"`)}return s};
export const bubble=(u,x,y,s,sz=100,r=0)=>{if(u<0)return'';const k=EZ.back(clamp(u/.22)),w=Math.max(215,s.length*sz*.36);return grp(x,y+Math.sin(u*3)*5,.3+.7*k,`<path d="M${-w} -105 q${w} -45 ${2*w} 0 q45 85 0 160 q${-w} 45 ${-2*w} 0 q-45 -80 0 -160z" fill="#fffaf0" stroke="#2a1a24" stroke-width="9"/>`+txt(0,sz*.32,s,sz,'#3a2140',0),r,clamp(u/.08))};
export const tally=(u,x=1440,y=330)=>{if(u<0)return'';const n=Math.max(1,Math.round(1000*EZ.out(clamp(u/1.9)))),done=u>1.9,p=done?1+kick(u,1.9,.22,3,6):1,k=EZ.back(clamp(u/.3));
  return grp(x,y,k*p,`<rect x="-290" y="-170" width="580" height="350" rx="44" fill="#fff4d6" stroke="#3a2140" stroke-width="12"/>`+txt(0,-66,'«بعدين»',92,'#c2263a',10,'#fff')+txt(0,100,AR(n),done?170:150,'#3a2140',10,'#ffd23f')+txt(0,158,'مرة',48,'#6a4a70',0),3)};
export const stamp=(u,s,x,y)=>{if(u<0)return'';const k=u<.18?lerp(2.6,1,EZ.in(u/.18)):1+kick(u,.18,.1,4,8);return grp(x,y,k,`<rect x="-330" y="-95" width="660" height="190" rx="22" fill="#fff6e0" fill-opacity=".93" stroke="#c2263a" stroke-width="16"/><rect x="-305" y="-72" width="610" height="144" rx="12" fill="none" stroke="#c2263a" stroke-width="6"/>`+txt(0,30,s,88,'#c2263a',0),-9,clamp(u/.06))};
export const nameTag=(u,name,sub,x=1500,y=860,col='#ffd23f')=>u<0?'':grp(x+(1-EZ.out(clamp(u/.3)))*500,y,1,`<rect x="-270" y="-85" width="540" height="170" rx="26" fill="#1b1430" fill-opacity=".88" stroke="${col}" stroke-width="8"/>`+txt(0,-4,name,78,col,0)+txt(0,58,sub,42,'#fff',0),-2);
export const chalk=(u,s,x,y,sz=70)=>u<0?'':`<g opacity="${clamp(u*3)}">`+txt(x,y,s,sz,'#fdfbf0',5,'rgba(60,40,30,.8)',`style="stroke-dasharray:none" transform="rotate(-2 ${x} ${y})"`)+'</g>';
export const flash=(u,col='#fff',dur=.35)=>u>=0&&u<dur?rect(col,1-u/dur):'';
