const W=1920,H=1080,INK='#17131c';let T=0;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,rad=d=>d*Math.PI/180;
const ease=k=>(k=clamp(k),k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2),back=k=>{k=clamp(k);const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const span=(t,a,b,f=ease)=>f(clamp((t-a)/(b-a))),wob=(t,f=1,a=1,ph=0)=>Math.sin((t*f+ph)*Math.PI*2)*a;
const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const st=(w,c=INK)=>w?`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:'';
const R=(x,y,w,h,f,rx=0,sw=6,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${st(sw)} ${x2}/>`;
const C=(x,y,r,f,sw=6,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${st(sw)} ${x2}/>`;
const E=(x,y,a,b,f,sw=6,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${st(sw)} ${x2}/>`;
const P=(d,f,sw=6,x2='')=>`<path d="${d}" fill="${f}" ${st(sw)} ${x2}/>`;
const L=(d,c=INK,w=6,x2='')=>`<path d="${d}" fill="none" ${st(w,c)} ${x2}/>`;
const X=(x,y,s,sz,f='#fff',o={})=>`<text x="${x}" y="${y}" text-anchor="middle" direction="${o.ltr?'ltr':'rtl'}" font-family="Alexandria" font-weight="${o.w||900}" font-size="${sz}" fill="${f}" ${o.st?`stroke="${o.sc||INK}" stroke-width="${o.st}" paint-order="stroke" stroke-linejoin="round"`:''} ${o.x||''}>${s}</text>`;
const G=(x,y,s,inner,r=0,op=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${Array.isArray(s)?s.join(' '):s})" opacity="${op}">${inner}</g>`;
let gid=0;
const grad=(c1,c2,cb)=>{const id='g'+gid++;return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`+cb(`url(#${id})`)};
const DEFS=`<defs><radialGradient id="hd" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#fffdf8"/><stop offset=".62" stop-color="#f6ecdf"/><stop offset="1" stop-color="#d9c5b4"/></radialGradient></defs>`;
function light0(x,y,r,col,dark=.65,glow=.45){const i='l'+gid++;return `<defs><radialGradient id="${i}a" cx="${x}" cy="${y}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#07061c" stop-opacity="0"/><stop offset=".4" stop-color="#07061c" stop-opacity="${dark*.3}"/><stop offset="1" stop-color="#07061c" stop-opacity="${dark}"/></radialGradient><radialGradient id="${i}b" cx="${x}" cy="${y}" r="${r*.75}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col}" stop-opacity="${glow}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><rect x="-900" y="-900" width="3800" height="2900" fill="url(#${i}a)"/><rect x="-900" y="-900" width="3800" height="2900" fill="url(#${i}b)" style="mix-blend-mode:screen"/>`}
const cam=(c,inner)=>`<g transform="translate(960 540) rotate(${c.r||0}) scale(${c.z||1}) translate(${-(c.x??960)+(c.sx||0)} ${-(c.y??540)+(c.sy||0)})">${inner}</g>`;
const mv=(k,a,b)=>({x:lerp(a[0],b[0],k),y:lerp(a[1],b[1],k),z:lerp(a[2],b[2],k)});
const shk=(t,t0,a=14,d=.4)=>{const k=clamp((t-t0)/d);if(k<=0||k>=1)return{};return{sx:Math.sin(t*97)*a*(1-k),sy:Math.cos(t*83)*a*(1-k)}};
// ---- head: origin = centre, faces +x. f: eyes,mouth,look,brow,bags,lid,talk ; a: acc
const HR=96;
function head(f={},a={}){
 const fx=f.fx??20,e=f.eyes||'open',my=48,mx=fx*1.15;let s='';
 if(a.hijab)s+=P('M-118 40 Q-132 -128 0 -122 Q132 -128 118 40 Q128 118 60 138 L-60 138 Q-128 118 -118 40Z',a.hijab,7);
 if(a.hairLong)s+=P('M-104 20 Q-130 -120 0 -118 Q130 -120 104 20 L116 96 L-116 96Z',a.hairLong,7);
 s+=a.hijab?E(fx*.5,4,84,88,'url(#hd)',6):C(0,0,HR,'url(#hd)',8);
 if(a.gray)s+=[-1,1].map(d=>P(`M${d*84} -50 q${d*34} -4 ${d*30} 22 q${d*16} 6 ${d*2} 26 q${d*-14} 4 ${d*-20} -6z`,a.gray,5)).join('');
 if(a.tuft)s+=P('M-52 -78 Q-60 -122 -26 -112 Q-30 -146 6 -130 Q20 -158 40 -124 Q70 -132 58 -76 Q20 -104 -52 -78Z',a.tuft,6);
 if(a.beard&&a.gray)s+=P('M-72 68 Q-34 34 22 34 Q70 34 90 56 Q86 130 14 134 Q-60 128 -72 68Z',a.beard,6)+L('M-36 92 q8 18 22 26 M12 98 v26 M58 90 q-6 18 -18 28','#c9ccd8',4);else if(a.beard)s+=P('M-82 34 Q-70 112 16 116 Q92 108 92 26 Q56 62 20 58 Q-30 62 -82 34Z',a.beard,6);
 const bl=((T+(a.ph||0))%3.1)<.11&&['open','tired','sad'].includes(e);
 const lk=f.look||[.35,0];
 [-1,1].forEach(d=>{const cx=fx+d*33,cy=-8;
  if(f.bags)s+=E(cx,cy+25,24,12*f.bags,'#8b6aa3',0,'opacity=".55"')+L(`M${cx-21} ${cy+28} q21 ${14*f.bags} 42 0`,'#6d4f86',3.5);
  if(e==='closed'||bl)s+=L(`M${cx-20} ${cy+2} q20 16 40 0`,INK,7);
  else if(e==='happy')s+=L(`M${cx-20} ${cy+8} q20 -28 40 0`,INK,7);
  else if(e==='swirl')s+=L(`M${cx} ${cy} q8 -8 10 3 q-2 14 -16 9 q-12 -10 0 -22 q18 -10 26 10`,INK,4.5);
  else{const wide=e==='wide',ry=wide?31:25,rx=wide?26:21,pr=wide?8:11.5;
   s+=E(cx,cy,rx,ry,'#fff',5);
   if(f.red)s+=L(`M${cx-rx+4} ${cy-6} l9 4 l5 -4 M${cx+rx-4} ${cy+8} l-9 -3 l-4 5 M${cx-rx+7} ${cy+12} l8 -4`,'#d8343c',2.5);
   const px=cx+lk[0]*(rx-pr-1),py=cy+lk[1]*(ry-pr-2);s+=C(px,py,pr,INK,0)+C(px+3.5,py-4,pr*.32,'#fff',0);
   const lid=f.lid??(e==='tired'?.48:e==='sad'?.22:0);
   if(lid>0){const h=ry*2*lid;const yy=cy-ry+h,hw=rx*Math.sqrt(Math.max(.02,1-Math.pow((yy-cy)/ry,2)));s+=P(`M${cx-hw} ${yy} A${rx} ${ry} 0 0 1 ${cx+hw} ${yy}Z`.replace(' 0 0 1 ',lid>.5?' 0 1 1 ':' 0 0 1 '),'#ecdccf',5);}
  }
  const b=f.brow??(e==='sad'?-1:e==='wide'?0:0),up=e==='wide'?20:f.up||0,by=cy-40-up;
  if(!f.nobrow)s+=L(`M${cx-19} ${by-d*b*-9} L${cx+19} ${by+d*b*-9}`,a.browC||INK,8);
 });
 if(a.glasses)s+=`<g fill="#dff1ff" fill-opacity=".22" ${st(6,a.glasses)}><circle cx="${fx-34}" cy="-8" r="32"/><circle cx="${fx+34}" cy="-8" r="32"/><path d="M${fx-66} -10 L-80 -18"/></g>`;
 if(f.blush)s+=E(fx-58,24,15,9,'#f58c8c',0,'opacity=".55"')+E(fx+60,24,15,9,'#f58c8c',0,'opacity=".55"');
 let m=f.mouth||'flat';if(f.talk){m=Math.sin(T*22)+Math.sin(T*13.7)>.1?'open':'small'}
 const red='#74202b';
 s+={smile:L(`M${mx-22} ${my-6} q22 24 44 0`,INK,7),grin:P(`M${mx-32} ${my-12} Q${mx} ${my-4} ${mx+32} ${my-12} Q${mx+24} ${my+30} ${mx} ${my+30} Q${mx-24} ${my+30} ${mx-32} ${my-12}Z`,red,6)+P(`M${mx-26} ${my-8} q26 6 52 0 l-4 10 q-22 5 -44 0z`,'#fff',0),
 flat:L(`M${mx-16} ${my} h32`,INK,7),frown:L(`M${mx-20} ${my+8} q20 -20 40 0`,INK,7),wavy:L(`M${mx-24} ${my} q6 -9 12 0 t12 0 t12 0 t12 0`,INK,6),small:L(`M${mx-9} ${my} h18`,INK,7),
 open:E(mx,my+2,17,14,red,6)+E(mx,my+9,9,5,'#e07b7b',0),O:E(mx,my+6,13,18,red,6),cry:P(`M${mx-26} ${my+14} Q${mx} ${my-22} ${mx+26} ${my+14} Q${mx} ${my+4} ${mx-26} ${my+14}Z`,red,6),
 smirk:L(`M${mx-18} ${my+2} q20 8 36 -12`,INK,7)}[m]||'';
 if(a.gray&&a.beard)s+=P(`M${mx} ${my-24} q-18 -8 -36 8 q-10 12 -18 22 q28 0 54 -18 q26 18 54 18 q-8 -10 -18 -22 q-18 -16 -36 -8z`,a.beard,4);
 if(a.mustache)s+=P(`M${mx} ${my-22} q-16 -10 -38 6 q-6 10 -16 8 q24 18 54 -2 q30 20 54 2 q-10 2 -16 -8 q-22 -16 -38 -6z`,a.mustache,5);
 if(f.tear!=null){for(const d of[-1,1]){const k=(f.tear+(d>0?.5:0))%1;s+=P(`M${fx+d*38} ${22+k*62} q-10 16 0 20 q10 -4 0 -20z`,'#8fd3f7',4,`opacity="${1-k*.5}"`)}}
 if(f.sweat)s+=P(`M-70 ${-40+((T*.8)%1)*40} q-12 20 0 25 q12 -5 0 -25z`,'#8fd3f7',4);
 if(a.cap)s+=P('M-100 -26 Q-96 -122 0 -122 Q96 -122 100 -26Z',a.cap,7)+P('M40 -34 Q130 -46 152 -14 Q110 -6 36 -18Z',a.cap,7)+C(0,-122,9,a.cap,5);
 return s}
// ---- body: origin hip. o:{x,y,s,dir,rot,lean,tilt,aF,aN,lF,lN,face,acc,top,pants,shoe,skirt,coat,noLegs,armsFront,hs}
function ik(ox,oy,tx,ty,a,b,bend){let dx=tx-ox,dy=ty-oy,d=Math.hypot(dx,dy),m=a+b-.5;if(d>m){dx*=m/d;dy*=m/d;d=m}const q=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d||1),-1,1)),g=Math.atan2(dy,dx)+bend*q;return[ox+Math.cos(g)*a,oy+Math.sin(g)*a,ox+dx,oy+dy]}
const fk=(ox,oy,a1,a2,l1,l2)=>{const e=[ox+Math.sin(rad(a1))*l1,oy+Math.cos(rad(a1))*l1];return[...e,e[0]+Math.sin(rad(a1+a2))*l2,e[1]+Math.cos(rad(a1+a2))*l2]};
function guy(o){
 const {x=960,y=720,s=1,dir=1,rot=0,lean=0,tilt:tl0=0,aF=[14,14],aN=[-12,10],lF=[7,0],lN=[-7,0],face={},acc={},top='#2f9e83',pants='#2a3350',shoe='#f3f0ea',hs=1,dy=0}=o;
 const Y=y+dy+wob(T,.35,1.5,x*.01);
 const c=Math.cos(rad(lean)),n=Math.sin(rad(lean)),cr=Math.cos(rad(rot)),sr=Math.sin(rad(rot));
 const up=(px,py)=>[px*c-py*n,px*n+py*c]; // upper->local
 const toW=(px,py)=>[x+dir*s*(px*cr-py*sr),Y+s*(px*sr+py*cr)];
 const inv=(wx,wy)=>{const a=(wx-x)/s*dir,b=(wy-Y)/s,p=a*cr+b*sr,q=-a*sr+b*cr;return[p*c+q*n,-p*n+q*c]};
 const hc=[4,-128-HR*hs+14],nm={face:[44,hc[1]+24],chin:[34,hc[1]+HR*hs-4],head:[-56,hc[1]-52],top:[40,hc[1]-70],mouth:[34,hc[1]+52],hip:[36,-30],cheek:[74,hc[1]+40]};
 const arm=(a,ox)=>a.to?(()=>{const t=typeof a.to==='string'?nm[a.to]:inv(...a.to);return ik(ox,-106,t[0],t[1],64,62,a.b??-1)})():fk(ox,-106,a[0],a[1],64,62);
 const limb=(q,ox,oy,w,col)=>{const d=`M${ox} ${oy} L${q[0]} ${q[1]} L${q[2]} ${q[3]}`;return L(d,INK,w+11)+L(d,col,w)};
 const F=arm(aF,26),N=arm(aN,-26),sl=o.sleeve||top,J=ACT('g',[...F,...N,tl0],face.eyes||'open',{fy:o.noLegs?0:y+(o.sit=='floor'?22:o.sit?77:136)*s,s});if(!J){guy.F=toW(...up(F[2],F[3]));guy.N=toW(...up(N[2],N[3]));guy.H=toW(...up(...hc));return''}for(let i=0;i<4;i++){F[i]=J.v[i];N[i]=J.v[i+4]}const tilt=J.v[8];
 const aS=(q,ox)=>limb(q,ox,-106,27,sl)+C(q[2],q[3],17,'#f8efe4',5.5);
 const leg=(a,ox)=>{const q=a.to?ik(ox,-6,...(()=>{const t=a.to;const A=(t[0]-x)/s*dir,B=(t[1]-Y)/s;return[A,B]})(),62,60,1):fk(ox,-6,a[0],a[1],62,60);return limb(q,ox,-6,30,pants)+P(`M${q[2]-20} ${q[3]+16} q-4 -30 18 -28 q10 0 18 10 q28 2 28 18z`,shoe,5.5)};
 let g='';
 if(!o.noLegs)g+=o.skirt?P('M-34 -20 L-62 112 Q0 128 66 112 L36 -20Z',o.skirt,7)+E(-22,120,24,11,shoe,5)+E(30,120,24,11,shoe,5):leg(lF,16)+leg(lN,-16);
 let u='';if(!o.armsFront)u+=aS(F,26);
 u+=P('M-40 6 Q-52 -60 -44 -112 Q-34 -132 0 -132 Q36 -132 46 -112 Q54 -60 42 6 Q0 16 -40 6Z',top,7);
 if(o.coat)u+=P('M-46 26 Q-56 -60 -46 -114 Q-30 -132 -14 -130 L6 -60 L6 28Z',o.coat,6)+P('M48 26 Q56 -60 48 -114 Q36 -132 22 -130 L10 -60 L10 28Z',o.coat,6);
 if(o.moon!==0&&(o.moon||top==='#2f9e83'))u+=P('M18 -78 a20 20 0 1 0 14 30 a16 16 0 1 1 -14 -30z','#ffd76a',4)+L('M-36 -14 Q0 -4 40 -14','#227560',5)+P('M-46 -112 Q0 -88 48 -112 Q40 -136 0 -134 Q-40 -136 -46 -112Z','#278a72',6);
 if(acc.tie)u+=P('M8 -122 l-12 14 l10 58 l12 12 l10 -14 l-8 -56z',acc.tie,4);
 u+=G(hc[0],hc[1],hs,head(face,acc),tilt);
 if(o.armsFront)u+=aS(F,26);u+=aS(N,-26);
 g+=`<g transform="rotate(${lean})">${u}</g>`;
 guy.F=toW(...up(F[2],F[3]));guy.N=toW(...up(N[2],N[3]));guy.H=toW(...up(...hc));
 return CHR(g,{x,Y,s,dir,rot,ft:o.sit=='floor'?22:o.sit?77:136,q:J.q,sh:!o.noLegs&&!rot&&!o.lean&&s<1.9&&!(o.lF&&o.lF[0]>50)})}
const walk=(t,sp=1.7)=>{const k=Math.sin(t*sp*6.283);return{lean:4,aF:[-30*k,28],aN:[30*k,28],lF:[28*k,-Math.max(4,-42*k)],lN:[-28*k,-Math.max(4,42*k)],dy:-Math.abs(Math.cos(t*sp*6.283))*7}};
const run=(t,sp=2.6)=>{const k=Math.sin(t*sp*6.283);return{lean:15,aF:[-58*k,85],aN:[58*k,85],lF:[48*k,-Math.max(15,-85*k)],lN:[-48*k,-Math.max(15,85*k)],dy:-Math.abs(Math.cos(t*sp*6.283))*20}};
const sit={lF:[84,-84],lN:[92,-90],sit:1},fsit={lF:[95,-5],lN:[101,-12],sit:'floor'};
// cast
const HERO={acc:{tuft:'#3b2a22'}},hero=o=>guy({...HERO,...o,acc:{...HERO.acc,...o.acc}}),kid=o=>hero({s:.74,hs:1.16,...o});
const mom=o=>guy({top:'#8a4fa3',skirt:'#74408c',shoe:'#4a2a55',...o,acc:{hijab:'#d9a3c7',browC:'#5a3a2a',ph:1,...o.acc}});
const doc=o=>guy({top:'#8fc3e6',coat:'#f7f9fb',sleeve:'#f7f9fb',pants:'#56657a',shoe:'#3a3036',...o,acc:{glasses:'#33404f',gray:'#b9bcc4',mustache:'#b9bcc4',browC:'#8c8f99',ph:.7,...o.acc}});
const pal=o=>guy({top:'#e8653a',pants:'#4b4a63',shoe:'#fff',...o,acc:{cap:'#f2b632',ph:2,...o.acc}});
const boss=(o,i=0)=>guy({top:['#3c4a6b','#5a3b4d','#3f5a4c','#6b5a3c'][i%4],pants:'#2b2f3d',shoe:'#2a2024',...o,acc:{tie:['#e0434b','#f2b632','#5bb4e8','#e87fb0'][i%4],...(i%3==1?{glasses:'#222'}:i%3==2?{beard:'#4a352a'}:{mustache:'#3a2a22'}),ph:i*.6,...o.acc}});
// props
const sheep=(x,y,s=1,o={})=>G(x,y,[s*(o.dir||1),s],L('M-34 30 v34 M-10 34 v32 M20 34 v32 M40 28 v34',INK,10)+P('M-62 10 q-26 -24 0 -40 q0 -34 34 -28 q18 -24 42 -6 q34 -10 38 20 q26 14 6 38 q0 28 -34 24 q-18 18 -40 4 q-34 8 -46 -12z','#fbf7ee',7)+E(76,-20,27,24,'#4a3f4a',6)+E(56,-38,13,7,'#4a3f4a',5)+(o.z?L('M70 -22 q6 6 12 0 M88 -22 q5 6 10 0','#fff',4):C(74,-24,6,'#fff',0)+C(90,-24,6,'#fff',0)+C(76,-24,3,INK,0)+C(92,-24,3,INK,0)),o.r||0);
const zz=(x,y,t=T,s=1,col='#cfe4ff')=>[0,1,2].map(i=>{const k=(t*.45+i/3)%1;return X(x+k*70*s+Math.sin(k*7)*8,y-k*130*s,'z',(26+k*44)*s,col,{ltr:1,st:6,x:`opacity="${Math.sin(k*Math.PI)}"`})}).join('');
const moon=(x,y,r=56)=>C(x,y,r*1.7,'#fff3c4',0,'opacity=".14"')+C(x,y,r,'#fff0bd',5)+C(x-r*.3,y-r*.2,r*.16,'#e8d596',0)+C(x+r*.3,y+r*.3,r*.22,'#e8d596',0);
const stars=(x,y,w,h,n=30)=>Array.from({length:n},(_,i)=>C(x+rnd(i)*w,y+rnd(i+77)*h,1.5+rnd(i+5)*2.5,'#fff',0,`opacity="${.45+.45*Math.sin(T*2+i)}"`)).join('');
const cat=(x,y,s=1,z=0,dir=1)=>G(x,y,[s*dir,s],z?P('M-80 0 Q-90 -62 -10 -62 Q70 -62 76 0Z','#f0a04b',6)+L('M-76 -8 Q-10 14 60 -8','#f0a04b',20)+C(52,-34,34,'#f0a04b',6)+P('M28 -56 l2 -30 l22 18z M58 -68 l22 -18 l2 30z','#f0a04b',6)+L('M38 -34 q7 6 14 0 M60 -34 q7 6 14 0',INK,5)+L('M-40 -58 l6 22 M-14 -61 l4 22','#c9742a',7):P('M-40 0 Q-46 -92 0 -92 Q46 -92 40 0Z','#f0a04b',6)+L(`M-40 -10 Q-92 -10 ${-80+wob(T,.6,10)} -70`,INK,22)+L(`M-40 -10 Q-92 -10 ${-80+wob(T,.6,10)} -70`,'#f0a04b',13)+C(4,-116,42,'#f0a04b',6)+P('M-32 -142 l0 -36 l28 18z M14 -158 l28 -18 l0 36z','#f0a04b',6)+E(-8,-120,8,11,'#fff',4)+E(24,-120,8,11,'#fff',4)+C(-6,-119,4,INK,0)+C(26,-119,4,INK,0)+L('M2 -102 q6 6 12 0',INK,4));
const clock=(x,y,r,h,m)=>C(x,y,r,'#fdf6e4',9)+Array.from({length:12},(_,i)=>L(`M${x+Math.sin(i*.5236)*r*.78} ${y-Math.cos(i*.5236)*r*.78} L${x+Math.sin(i*.5236)*r*.88} ${y-Math.cos(i*.5236)*r*.88}`,INK,r*.05)).join('')+L(`M${x} ${y} L${x+Math.sin((h+m/60)*.5236)*r*.45} ${y-Math.cos((h+m/60)*.5236)*r*.45}`,INK,r*.09)+L(`M${x} ${y} L${x+Math.sin(m*.10472)*r*.7} ${y-Math.cos(m*.10472)*r*.7}`,'#c93a44',r*.06)+C(x,y,r*.07,INK,0);
const digi=(x,y,s,txt,col='#ff5a4d')=>G(x,y,s,R(-130,-62,260,116,'#2a2530',22,7)+R(-108,-44,216,80,'#0d0a10',10,4)+X(0,18,txt,62,col,{ltr:1})+R(-100,54,30,14,'#17131c',4,0)+R(70,54,30,14,'#17131c',4,0));
let bubble=(x,y,w,h,inner,tail=1,k=1)=>G(x,y,back(k),P(`M${tail*w*.2} ${h/2-6} l${tail*30} 56 l${-tail*78} -56z`,'#fff',7)+R(-w/2,-h/2,w,h,'#fff',h*.32,7)+P(`M${tail*w*.2+tail*4} ${h/2-9} l${tail*16} 30 l${-tail*62} -30z`,'#fff',0)+inner);
const photo=(x,y,s,inner,r=0,op=1)=>{const i='c'+gid++;return G(x,y,s,R(-150,-130,300,290,'#fbf5e8',6,6)+`<clipPath id="${i}"><rect x="-130" y="-110" width="260" height="210"/></clipPath><g clip-path="url(#${i})">${inner}</g>`+R(-130,-110,260,210,'none',0,4),r,op)};
// ---- sets (floor line y=800)
function room0(o={}){const {w1='#3a4a7a',w2='#2c3863',f1='#7a5236',f2='#5d3c28',dots}=o;
 return grad(w1,w2,g=>R(-500,-500,2920,1300,g,0,0))+(o.stripe?Array.from({length:20},(_,i)=>R(-500+i*150,-500,70,1300,o.stripe,0,0,'opacity=".25"')).join(''):Array.from({length:44},(_,i)=>P(`M${-400+(i%11)*270+(i/11|0)%2*135} ${-60+(i/11|0)*200} l10 14 l-10 14 l-10 -14z`,'#fff',0,'opacity=".07"')).join(''))
 +grad(f1,f2,g=>R(-500,800,2920,700,g,0,0))+R(-500,776,2920,28,o.base||'#e9ddc9',0,6)+Array.from({length:14},(_,i)=>L(`M${-300+i*190} 806 L${-900+i*280} 1400`,INK,3,'opacity=".35"')).join('')+L('M-500 900 H2400 M-500 1040 H2400',INK,2.5,'opacity=".18"')}
function win(x,y,w,h,sky,inner='',cur='#c4514f'){const i='c'+gid++;return R(x-12,y-12,w+24,h+24,'#e9ddc9',6,7)+`<clipPath id="${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${i})">${grad(sky[0],sky[1],g=>R(x,y,w,h,g,0,0))}${inner}</g>`+R(x,y,w,h,'none',0,6)+L(`M${x+w/2} ${y} v${h} M${x} ${y+h/2} h${w}`,'#e9ddc9',12)+P(`M${x-46} ${y-34} h96 q-10 ${h*.6} -60 ${h+50} h-36z`,cur,6)+P(`M${x+w+46} ${y-34} h-96 q10 ${h*.6} 60 ${h+50} h36z`,cur,6)+L(`M${x-20} ${y-20} q0 ${h*.5} -8 ${h} M${x+w+20} ${y-20} q0 ${h*.5} 8 ${h}`,INK,3,'opacity=".4"')+R(x-70,y-48,w+140,18,'#8a5a38',9,6)}
const NIGHT=['#16204a','#3b3f7d'],DAY=['#7fd0f5','#d6f2fb'],DAWN=['#ff9a62','#ffe0a0'];
function lamp(x,y,on=1,s=1){return G(x,y,s,L('M0 0 v-70',INK,16)+L('M0 0 v-70','#c99a4b',8)+E(0,2,34,10,'#c99a4b',6)+P('M-46 -66 L-28 -130 H28 L46 -66Z',on?'#ffe29a':'#a98f63',6))}
function shelf(x,y,w,n=8,sd=0){return R(x,y,w,16,'#8a5a38',3,6)+Array.from({length:n},(_,i)=>{const h=60+rnd(i+sd)*46;return R(x+14+i*(w-28)/n,y-h,(w-28)/n-3,h,['#d9574f','#f2b632','#4fa3a5','#7a62b0','#5b86d6','#e58a4c'][Math.floor(rnd(i+sd+3)*6)],3,5)}).join('')}
// front-view bed; head at (960,560)
function bedF(hd,o={}){const by=o.breath?wob(T,.25,8):0;const c=o.col||'#4b74c9';const gd=o.gold;return lit(R(560,330,800,420,gd?'#f0b23a':'#8a5a38',50,8)+R(610,380,700,320,gd?'#c93a5a':'#a06d46',36,5)+(gd?[0,1,2,3,4,5,6,7,8,9,10].map(i=>C(660+(i%6)*120+(i>5?60:0),i>5?520:430,9,'#ffd76a',4)).join(''):''))+lit(P('M700 640 Q680 470 780 480 Q960 450 1140 480 Q1240 470 1220 640Z','#f6f1e6',7))+hd+lit(P(`M520 1300 L548 760 Q640 ${690+by} 800 ${700+by} Q960 ${664+by} 1120 ${700+by} Q1280 ${690+by} 1372 760 L1400 1300Z`,c,8)+P(`M548 760 Q640 ${690+by} 800 ${700+by} Q960 ${664+by} 1120 ${700+by} Q1280 ${690+by} 1372 760 L1376 820 Q1200 ${756+by} 960 ${744+by} Q720 ${756+by} 544 820Z`,'#f6f1e6',7)+L(`M700 850 Q720 960 690 1100 M1210 850 Q1190 960 1230 1100 M960 800 Q950 900 970 1000`,INK,4,'opacity=".3"')+(o.stars!==0?[[640,930],[800,880],[1090,900],[1260,960],[900,1010],[1040,1040]].map(([a,b])=>P(`M${a} ${b-20} l6 13 l14 2 l-10 10 l3 14 l-13 -7 l-13 7 l3 -14 l-10 -10 l14 -2z`,'#ffd76a',4)).join(''):'')+(o.hands?C(800,735+by,24,'#f8efe4',7)+C(1120,735+by,24,'#f8efe4',7):''))}
function bedroomF0(o={}){const n=o.night!==0;return room(n?{}:{w1:'#8fb6e0',w2:'#6f99cf'})+win(150,170,270,330,o.sky||(n?NIGHT:DAY),n&&!o.sky?stars(150,170,270,330,18)+moon(300,280,44):C(290,470-(o.sun||0)*180,60,'#ffd451',5))+shelf(1500,330,320,9)+shelf(1500,520,320,8,20)+R(1450,680,200,300,'#8a5a38',8,7)+R(1470,740,160,70,'#a06d46',4,5)+C(1550,775,8,'#ffd76a',4)+(o.lamp===null?'':lamp(1500,680,o.lamp??1))}
function kitchen0(){return room({w1:'#f0c987',w2:'#dfa866',f1:'#d8d2c4',f2:'#a9a294',stripe:'#fff'})+R(1000,560,900,250,'#5c8f7b',6,7)+R(985,535,930,34,'#f3ead8',6,7)+[0,1,2,3].map(i=>R(1030+i*215,600,185,180,'#6ba38d',6,5)+C(1195+i*215-(i%2)*145,690,8,'#ffd76a',4)).join('')+R(1050,170,330,190,'#5c8f7b',6,7)+R(1500,170,330,190,'#5c8f7b',6,7)+L('M1215 170 v190 M1665 170 v190',INK,5)}
function fridge(x,y,open=0){return R(x,y,300,560,'#dfe9ee',26,8)+(open?R(x+18,y+20,264,520,'#fff7cf',12,6)+[0,1,2,3].map(i=>L(`M${x+22} ${y+145+i*122} h256`,'#8fb3c4',8)+[0,1,2,3].map(j=>i==1&&j==2?P(`M${x+160} ${y+260} l60 -40 v40z`,'#f7c948',5):j%2?R(x+40+j*60,y+145+i*122-62,38,60,['#e2574c','#4fa3a5','#f2b632','#7a62b0'][(i+j)%4],8,5):C(x+56+j*60,y+145+i*122-24,22,['#5fae5b','#f2853a','#e2574c'][(i*2+j)%3],5)).join('')).join('')+P(`M${x+300} ${y} l130 40 v500 l-130 20z`,'#c9d8df',8):L(`M${x} ${y+190} h300`,INK,6)+L(`M${x+262} ${y+70} v80 M${x+262} ${y+230} v110`,INK,14))}
function clinic0(){return room({w1:'#bfe6e3',w2:'#93cbc9',f1:'#e4e9ec',f2:'#b4c2c8',base:'#fff'})+R(260,150,230,330,'#fff',8,7)+['E','F P','T O Z','L P E D'].map((s,i)=>X(375,230+i*68,s,70-i*15,INK,{ltr:1})).join('')+R(1430,140,330,250,'#fff',10,7)+C(1540,235,58,'#e8f4ff',5)+P('M1505 235 q35 -44 70 0 q-35 44 -70 0z','#f7b6b6',4)+L('M1630 200 h100 M1630 235 h100 M1630 270 h70 M1470 330 h250','#8fb3c4',9)+C(660,250,34,'#fff',6)+L('M640 250 h40 M660 230 v40','#e2574c',12)}
function city0(o={}){const n=o.night!==0;let s=grad(n?'#0e1538':'#6cc3f0',n?'#43407f':'#dff4fb',g=>R(-500,-500,2920,1700,g,0,0));if(n)s+=stars(-200,-100,2300,600,60)+moon(o.mx||1560,190,70);else s+=C(300,180,80,'#ffd451',6)+[0,1,2].map(i=>P(`M${500+i*520+T*8} ${170+i%2*90} q10 -50 60 -40 q30 -50 80 -10 q60 -10 50 50z`,'#fff',5)).join('');
 for(let b=0;b<2;b++)for(let i=0;i<13;i++){const w=150+rnd(i+b*30)*70,x=-300+i*190+b*60,h=(b?260:430)+rnd(i+b*50)*240,y=(o.g||860)-h;s+=R(x,y,w,h+400,n?(b?'#232a55':'#1a2047'):(b?['#e8a06a','#d98873','#8fb0c9','#e6c07a'][i%4]:'#a9cfe0'),4,b?7:4);for(let a=0;a<Math.floor(h/62);a++)for(let k=0;k<3;k++)s+=R(x+18+k*(w-28)/3,y+24+a*62,(w-28)/3-14,32,n?(o.lit&&rnd(i*9+a*5+k+b*99)>.7?'#ffd98a':'#141938'):'#d5effa',3,b?3:0)}
 return s}
function road0(y=860){return R(-500,y,2920,60,'#b9b2a8',0,7)+R(-500,y+60,2920,700,'#4a4854',0,7)+Array.from({length:14},(_,i)=>R(-450+i*220,y+130,120,14,'#f3e6b0',4,0)).join('')}
function house(x,y,s=1){return G(x,y,s,P('M-420 0 V-330 H420 V0Z','#f6e6c8',8)+P('M-470 -330 L-300 -470 H300 L470 -330Z','#c9574a',8)+R(-150,-560,300,240,'#f6e6c8',0,8)+P('M-190 -560 L0 -680 L190 -560Z','#c9574a',8)+R(-60,-500,120,110,'#8fd3f7',50,7)+R(-70,-190,140,190,'#7a4a2d',60,8)+C(40,-90,9,'#ffd76a',4)+[-340,-220,150,270].map(a=>R(a,-250,80,110,'#8fd3f7',8,7)+L(`M${a+40} -250 v110 M${a} -195 h80`,'#fff',6)).join('')+[-120,96].map(a=>R(a,-300,26,300,'#fff',4,6)).join('')+[-400,400].map(a=>R(a-8,-70,16,70,'#7a4a2d',2,5)+C(a,-110,52,'#5fae5b',7)).join(''))}
function living(o={}){return room({w1:o.w1||'#c98a6a',w2:o.w2||'#a8664f',f1:'#8a5a3c',f2:'#5d3a28'})+win(170,180,280,320,o.sky||NIGHT,o.sky?'':stars(170,180,280,320,16)+moon(320,290,42),'#5a7a52')+R(1360,190,330,230,'#8a5a38',6,8)+R(1385,215,280,180,'#f3e6c8',2,5)+P('M1385 395 l80 -100 l60 60 l50 -80 l90 120z','#5fae8b',5)+C(1610,260,22,'#f2b632',4)}
let sofa=(x,y,s=1,c='#b0443f')=>G(x,y,s,R(-330,-250,660,240,c,50,8)+R(-300,-110,600,110,'#c75a52',26,7)+L('M0 -110 v105',INK,5)+R(-390,-160,90,180,c,40,8)+R(300,-160,90,180,c,40,8));
const rug=(x,y,a=520)=>E(x,y,a,70,'#b0443f',7)+E(x,y,a*.8,52,'none',5)+E(x,y,a*.55,34,'#f2b632',5);
