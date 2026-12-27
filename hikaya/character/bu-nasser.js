/* bunasser.js : rig of «بو ناصر الحكواتي», the host of the channel «حكاية». Needs lib.js + sets2.js of the engine.
   Call inside a shot (w:), back to front:  bn({x,fy,s,...})  feet on fy  |  bnAt({x,y,s,...}) y = hip
   view 'q' (3/4, default) | 'front' | 'side'        dir  1 faces +x, -1 mirrored
   mood neutral|happy|shocked|whisper|sad|proud|panic (sets eyes,brow,mouth,tilt,extras; any key below overrides it)
   eyes open|wide|happy|closed|half      look [-1..1,-1..1]     blink 0|1 (automatic when omitted)
   brow [raise px, slant: + worried / - stern]
   mouth rest|smile|grin|frown|flat|wavy|A|E|O|M|shout    talk 1 = mouth shapes cycle (bnSpeak(t) picks one)
   aF (far arm) aN (near arm): [shoulder,elbow] degrees, or {pos:[bodyx,bodyy],b:1|-1}, or {to:[worldx,worldy]}
   hF/hN rest|open|fist|point|thumb|hold    hrF/hrN extra wrist rotation    haF/haN absolute hand angle
   holdF/holdN 'book'|'bookopen'|'dallah'|'finjan'   lid 0..1 lifts the dallah lid off (1 = gone from the pot)
   tilt head degrees, lean body degrees, wind 0..1 (cloth flies back), swing extra cloth offset, sweat 1, blush 1
   walking: {...bnWalk(t)}. After drawing: bn.F bn.N (hands) bn.H (head) are world points.
   Pose changes made as steps in the shot code get wind-up/overshoot from the engine (ACT); cloth lags the head.
   Props alone: dallah(x,y,s,{lid}), bookC(x,y,s), bookO(x,y,s), finjan(x,y,s) ; lidShape(x,y,s,r). */
const BSK='#d9a574',BSKD='#bd8656',BBR='#4a2e22',BBRH='#6a4533',BGD='#e8b64a',BGDD='#a97a22',BTH='#f7f5ef',BBE='#c4c4ca',BBED='#8e8d97';
const bnDefs=id=>`<defs><pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="#fbf6f0"/><path d="M0 5.5H22 M5.5 0V22" stroke="#c22b30" stroke-width="3.4" fill="none"/><path d="M2 2h7v7h-7z M13 13h7v7h-7z" fill="#c22b30"/></pattern></defs>`;
const BMOOD={neutral:{eyes:'open',mouth:'smile',brow:[0,0]},happy:{eyes:'happy',mouth:'grin',brow:[9,0],blush:1},
 shocked:{eyes:'wide',mouth:'shout',brow:[22,3]},whisper:{eyes:'half',mouth:'O',brow:[11,3],look:[.9,0],tilt:8},
 sad:{eyes:'half',mouth:'frown',brow:[2,15],look:[-.1,.7],tilt:10},proud:{eyes:'closed',mouth:'smile',brow:[10,-3],tilt:-8},
 panic:{eyes:'wide',mouth:'wavy',brow:[14,13],sweat:1}};
const bnSpeak=t=>['A','E','M','O','E','A','M','rest','A','O'][Math.floor(rnd(Math.floor(t*9)+3)*10)];
const bnWalk=(t,sp=1.4)=>{const k=Math.sin(t*sp*6.283);return{lF:[26*k,Math.max(0,k)*14],lN:[-26*k,Math.max(0,-k)*14],dy:-Math.abs(Math.cos(t*sp*6.283))*6,swing:k*7,aF:[-22*k+10,20],aN:[22*k-6,20]}};

// ---------- props ----------
const goldG=()=>{const i='bg'+gid++;return[`<defs><linearGradient id="${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b57d1d"/><stop offset=".28" stop-color="#ffe79a"/><stop offset=".5" stop-color="#efb63c"/><stop offset=".8" stop-color="#c78b22"/><stop offset="1" stop-color="#8f5f12"/></linearGradient></defs>`,`url(#${i})`]};
function lidShape(x,y,s=1,r=0){const[d,g]=goldG();return G(x,y,s,d+P('M-31 0 Q-30 -22 -8 -31 L-5 -38 H5 L8 -31 Q30 -22 31 0 Q0 9 -31 0Z',g,5)+L('M-22 -9 Q0 -3 22 -9',BGDD,3)+C(0,-44,7,g,4.5)+P('M-4 -50 L0 -64 L4 -50Z',g,4),r)}
// origin = middle of the handle (where the hand grips); body extends to +x, floor of the pot is y=+62
function dallah(x,y,s=1,o={}){const[d,g]=goldG(),lid=o.lid||0;let q=d;
 q+=L('M26 -46 C-4 -54 -8 -20 0 4 C6 30 14 36 30 38',INK,19)+L('M26 -46 C-4 -54 -8 -20 0 4 C6 30 14 36 30 38','#d9a032',9);       // handle
 q+=P('M70 -14 C100 -12 100 -46 124 -70 L150 -86 L134 -62 C116 -40 118 8 76 20Z',g,6);                                            // beak spout
 q+=P('M20 -52 H82 C78 -36 66 -26 66 -12 C66 0 92 10 90 30 C88 46 72 50 64 52 L72 62 H30 L38 52 C30 50 14 46 12 30 C10 10 36 0 36 -12 C36 -26 24 -36 20 -52Z',g,6);
 q+=L('M25 -40 Q51 -33 77 -40 M37 -10 Q51 -6 65 -10 M17 22 Q51 34 85 22 M36 52 H66',BGDD,4)+L('M20 30 q8 -6 16 0 t16 0 t16 0 t16 0',BGDD,2.5)+L('M27 -46 Q42 -14 40 -2 M22 16 Q18 30 28 40','#fff3c4',5);
 q+=E(51,-52,32,7,'#8f5f12',5);if(lid<.02)q+=lidShape(51,-53,1);else if(lid<1)q+=lidShape(51-lid*26,-53-lid*66,1,-lid*40);
 return G(x,y,s,q,o.r||0)}
function bookC(x,y,s=1,r=0){const[d,g]=goldG();return G(x,y,s,d
 +P('M-60 -70 L64 -76 Q74 -76 74 -66 L78 66 Q78 76 68 76 L-54 82 Z','#f1e3bd',6)+L('M68 -68 L72 68 M62 -68 L65 70 M-50 75 L68 69','#c4ad7c',3)
 +P('M-72 -68 Q-72 -78 -60 -79 L54 -84 Q64 -84 64 -74 L68 62 Q68 72 58 73 L-58 79 Q-70 80 -70 68Z','#7d3a24',7)
 +L('M-52 -77 L-48 76','#4d2013',6)+P('M-34 -62 L44 -66 L48 52 L-30 58Z','none',0,`stroke="${g}" stroke-width="4"`)
 +P('M8 -36 L32 -8 L10 22 L-14 -6Z',g,4.5)+C(9,-7,7,'#7d3a24',3.5)
 +[['M-72 -52 V-68 Q-72 -78 -60 -79 L-44 -80Z'],['M38 -83 L54 -84 Q64 -84 64 -74 L65 -58Z'],['M67 46 L68 62 Q68 72 58 73 L42 74Z'],['M-44 78 L-58 79 Q-70 80 -70 68 V52Z']].map(a=>P(a[0],g,4)).join('')
 +P('M46 -15 H76 Q82 -15 82 -8 V6 Q82 12 76 12 H47Z',g,5)+C(62,-2,5,'#5a3a10',0),r)}
function bookO(x,y,s=1,o={}){const gl=o.glow??1;let q='';if(gl)q+=E(0,-16,170,84,'#ffe9a0',0,`opacity="${.16*gl}"`)+E(0,-10,120,54,'#fff3c0',0,`opacity="${.24*gl}"`);
 q+=P('M-132 -22 Q-66 -44 0 -20 Q66 -44 132 -22 L146 46 Q70 26 0 52 Q-70 26 -146 46Z','#7d3a24',7)
 +P('M-122 -34 Q-62 -60 0 -30 L0 34 Q-64 10 -130 30Z','#fbf0cf',5.5)+P('M122 -34 Q62 -60 0 -30 L0 34 Q64 10 130 30Z','#f6e7bd',5.5)
 +[0,1,2,3].map(i=>L(`M-108 ${-24+i*12} Q-66 ${-40+i*12} -18 ${-20+i*12} M18 ${-20+i*12} Q66 ${-40+i*12} 108 ${-24+i*12}`,'#b09a66',3)).join('');
 return G(x,y,s,q,o.r||0)}
function finjan(x,y,s=1){return G(x,y,s,P('M-22 -20 H22 Q20 14 9 18 L12 24 H-12 L-9 18 Q-20 14 -22 -20Z','#fbf8f0',5)+E(0,-20,22,6,'#6b4322',4.5)+L('M-18 -10 Q0 -3 18 -10',BGD,4))}

// ---------- hands: origin = wrist, fingers toward +x ----------
function bHand(x,y,ang,t='rest',flip=1){
 const F={rest:['M24 -11 L52 -12','M28 -2 L59 -1','M28 8 L56 10','M24 16 L46 20','M8 -14 Q24 -28 36 -23'],open:['M22 -16 L50 -30','M27 -5 L62 -10','M28 7 L62 9','M24 18 L50 27','M6 -17 L20 -41'],
  point:['M26 -12 L68 -14','M22 0 L38 2','M22 10 L36 13','M18 19 L30 22','M8 -16 L30 -24'],
  thumb:['M22 -8 L36 -8','M22 3 L38 3','M20 13 L35 14','M16 20 L28 22','M12 -18 L18 -50'],
  fist:['M24 -13 L38 -11','M26 -2 L42 0','M25 9 L40 12','M20 18 L32 21','M8 -18 L28 -26'],
  hold:['M22 -14 Q42 -16 40 -4','M24 -3 Q46 -2 42 9','M22 9 Q42 12 36 21','M16 18 Q32 22 26 29','M8 -18 Q24 -34 36 -20']}[t];
 const palm='M-6 -15 Q14 -26 30 -17 Q38 -2 31 19 Q14 29 -6 17Z';
 let g=F.map(d=>L(d,INK,22)).join('')+P(palm,BSK,11)+F.map(d=>L(d,BSK,12.5)).join('')+P(palm,BSK,0);
 g+=t==='rest'?L('M28 -7 L46 -7 M31 3 L50 4 M28 12 L44 14',INK,3):t==='open'?L('M25 -9 L38 -13 M29 2 L42 1 M26 13 L38 16',INK,3)+L('M2 -8 Q14 2 12 16',BSKD,3.5):t==='hold'||t==='fist'?L('M20 -8 L34 -7 M22 3 L36 5 M19 14 L30 16',INK,3.5)+L('M6 -17 Q22 -18 27 -25',INK,3):L('M20 -4 L32 -3 M20 7 L32 9',INK,3.5);
 return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(1.08 ${1.08*flip})">${g}</g>`}

// ---------- head parts: origin = head centre ----------
function bEyes(o,cx,cy,side){ // side -1 left, 1 right
 const e=o.eyes,lk=o.look||[0,0];
 if(o.blink||e==='closed')return L(`M${cx-16} ${cy+1} q16 ${e==='closed'&&!o.blink?-13:9} 32 0`,INK,6.5);
 if(e==='happy')return L(`M${cx-17} ${cy+7} q17 -24 34 0`,INK,7);
 const wide=e==='wide',rx=wide?21:17.5,ry=wide?25:18.5,pr=wide?7.5:10.5,id='be'+gid++;
 const px=cx+lk[0]*(rx-pr),py=cy+lk[1]*(ry-pr-1);
 let s=E(cx,cy,rx,ry,'#fff',0)+`<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#${id})">`+C(px,py,pr,'#3a2416',0)+C(px,py,pr*.55,'#120a06',0)+C(px+3.4,py-3.8,pr*.32,'#fff',0);
 if(e==='half')s+=R(cx-rx-2,cy-ry-2,rx*2+4,ry*.86,BSK,0,0)+L(`M${cx-rx} ${cy-ry*.18} H${cx+rx}`,INK,5);
 return s+'</g>'+E(cx,cy,rx,ry,'none',4.5)}
function bMouth(m,mx,my){const red='#6e2029',lip='#b56a5a',ton='#d9706c';
 // a skin window in the beard holds the mouth
 let s=P(`M${mx-31} ${my} Q${mx-16} ${my-17} ${mx} ${my-12} Q${mx+16} ${my-17} ${mx+31} ${my} Q${mx+18} ${my+(m==='shout'?44:25)} ${mx} ${my+(m==='shout'?46:27)} Q${mx-18} ${my+(m==='shout'?44:25)} ${mx-31} ${my}Z`,BSK,0);
 s+={rest:L(`M${mx-15} ${my+5} Q${mx} ${my+10} ${mx+15} ${my+5}`,'#7c3a30',6),
  smile:L(`M${mx-21} ${my+1} Q${mx} ${my+23} ${mx+21} ${my+1}`,'#6b2a24',6.5),
  grin:P(`M${mx-25} ${my} Q${mx} ${my+5} ${mx+25} ${my} Q${mx+19} ${my+25} ${mx} ${my+26} Q${mx-19} ${my+25} ${mx-25} ${my}Z`,red,5)+P(`M${mx-19} ${my+3} Q${mx} ${my+7} ${mx+19} ${my+3} l-4 6 Q${mx} ${my+12} ${mx-15} ${my+9}Z`,'#fff',0)+E(mx,my+19,10,4,ton,0),
  frown:L(`M${mx-17} ${my+13} Q${mx} ${my-2} ${mx+17} ${my+13}`,'#6b2a24',6.5),
  flat:L(`M${mx-14} ${my+7} H${mx+14}`,'#6b2a24',6.5),
  wavy:P(`M${mx-24} ${my+10} q8 -13 16 -5 t16 0 t16 2 q-6 18 -16 9 t-16 0 t-16 -6z`,red,5),
  A:E(mx,my+10,16,14,red,5)+E(mx,my+17,9,5,ton,0)+L(`M${mx-10} ${my} h20`,'#fff',4),
  E:P(`M${mx-21} ${my+2} Q${mx} ${my-1} ${mx+21} ${my+2} Q${mx+12} ${my+17} ${mx} ${my+17} Q${mx-12} ${my+17} ${mx-21} ${my+2}Z`,red,5)+L(`M${mx-13} ${my+4} h26`,'#fff',4.5),
  O:E(mx,my+9,9.5,12,red,5),
  M:L(`M${mx-13} ${my+6} Q${mx} ${my+8} ${mx+13} ${my+6}`,lip,9),
  shout:E(mx,my+17,19,24,red,5.5)+E(mx,my+31,11,7,ton,0)+L(`M${mx-11} ${my-2} h22`,'#fff',5)}[m]||'';
 // moustache over the upper lip
 s+=P(`M${mx} ${my-17} C${mx-14} ${my-26} ${mx-36} ${my-18} ${mx-46} ${my+9} C${mx-32} ${my+3} ${mx-19} ${my-3} ${mx} ${my-4} C${mx+19} ${my-3} ${mx+32} ${my+3} ${mx+46} ${my+9} C${mx+36} ${my-18} ${mx+14} ${my-26} ${mx} ${my-17}Z`,BBE,4.5)+L(`M${mx-28} ${my-8} q10 -6 20 -5 M${mx+28} ${my-8} q-10 -6 -20 -5`,BBED,2.5);
 return s}
const bBrow=(cx,cy,d,raise,sl)=>{const y=cy-raise,in_=cx-d*19,out=cx+d*21;return P(`M${in_} ${y-sl-7} Q${cx} ${y-15-sl*.3} ${out} ${y-3+sl*.5} Q${out+d*3} ${y+4+sl*.5} ${out-d*3} ${y+5+sl*.5} Q${cx} ${y-3} ${in_} ${y+6-sl}Z`,'#57525a',3.5)};
// back drape of the shemagh (behind the shoulders)
function bHeadBack(o,pid,v){const w=o.drape;
 if(v==='side')return P(`M10 -122 C-70 -124 -106 -70 -104 -6 C-102 50 -124 96 ${-132+w} 164 L${-92+w*1.1} 196 L${-40+w*.7} 162 L-12 60 L30 -70Z`,`url(#${pid})`,7)+L(`M-72 -14 Q-72 70 ${-94+w*.8} 156`,'#c9b4b0',5);
 const fx=o.fx;
 return P(`M0 -122 C-78 -124 -112 -74 -110 -4 C-110 60 -134 100 ${-138+w} 158 L${-70+w} 186 L${70+w} 186 L${138+w-fx} 158 C${134-fx} 100 ${110-fx*.5} 60 ${110-fx*.5} -4 C${112-fx*.5} -74 78 -124 0 -122Z`,`url(#${pid})`,7)+P(`M-104 30 C-110 90 -124 120 ${-130+w} 154 L${-72+w} 180 L-60 60Z M${104-fx*.6} 30 C${110-fx} 90 ${124-fx} 120 ${130+w-fx} 154 L${72+w} 180 L60 60Z`,'#3a1020',0,'opacity=".13"')}
function bHead(o,pid,v){
 const sk=`url(#${pid}s)`;let s=`<defs><radialGradient id="${pid}s" cx=".45" cy=".36" r=".72"><stop offset="0" stop-color="#e9b887"/><stop offset=".65" stop-color="${BSK}"/><stop offset="1" stop-color="#c38c5c"/></radialGradient></defs>`;
 const w=o.drape;
 if(v==='side'){
  s+=P('M-40 -76 C10 -96 66 -84 74 -40 C76 -26 72 -18 75 -10 C80 2 96 16 96 27 C96 36 82 36 76 38 C76 44 80 50 76 60 C84 80 74 108 46 110 C14 112 -30 90 -42 40Z',sk,7);
  s+=P('M-2 -8 C-6 30 4 48 30 46 C46 44 56 34 74 38 C80 48 72 52 76 60 C86 82 74 108 46 110 C10 112 -24 86 -30 40 L-22 -8Z',BBE,6)+L('M0 66 q14 16 36 20 M-14 40 q4 20 18 32 M44 96 q14 0 22 -10',BBED,3);
  s+=P('M54 52 Q66 48 76 51 Q70 66 56 64Z',BSK,0);
  const m=o.mouth;s+=['A','O','shout','grin','E','wavy'].includes(m)?P(`M76 52 Q60 54 56 57 Q62 ${m==='shout'?84:70} 76 ${m==='shout'?76:66}Z`,'#6e2029',4.5):L(m==='frown'?'M75 62 Q66 54 56 62':m==='smile'?'M76 55 Q68 63 54 55':'M76 57 H58','#6b2a24',5.5);
  s+=P('M84 40 C74 32 54 36 42 56 C56 50 68 50 84 48 Q90 44 84 40Z',BBE,4.5);
  s+=L('M84 34 q-6 6 -12 1',BSKD,4);
  const e=o.eyes;s+=o.blink||e==='closed'?L('M38 -6 q12 8 24 0',INK,6):e==='happy'?L('M37 -2 q13 -20 26 0',INK,6.5):E(51,-12,e==='wide'?12:10,e==='wide'?22:16,'#fff',4.5)+E(55,-11,e==='wide'?5:6,e==='wide'?7:9,'#2a180e',0)+C(57,-15,2.5,'#fff',0)+(e==='half'?P('M39 -12 Q40 -30 51 -29 Q62 -28 62 -12Z',BSK,4):'');
  s+=L('M26 -16 L-14 -20',INK,7)+L('M26 -16 L-14 -20','#3b3040',3)+E(52,-12,24,31,'#dff1ff',0,'fill-opacity=".2"')+E(52,-12,24,31,'none',6)+L('M66 -30 q7 7 6 17','#fff',4)+L('M76 -14 q8 -2 9 4',INK,5);
  s+=bBrow(50,-48,1,o.brow[0],o.brow[1]);
  // shemagh over the crown, front edge beside the eye
  s+=P(`M84 -62 C74 -108 30 -130 -16 -126 C-78 -122 -112 -80 -108 -20 C-104 30 -96 60 ${-104+w*.6} 130 L${-66+w*.8} 172 C-40 150 -20 120 -4 84 C6 40 -10 -10 4 -44 C24 -66 56 -68 84 -62Z`,`url(#${pid})`,7);
  s+=P(`M-2 -40 C-16 0 0 46 -10 90 C-20 120 -38 148 ${-64+w*.8} 170 L${-44+w} 188 C-6 160 16 120 18 80 C22 40 4 0 18 -46Z`,`url(#${pid})`,6)+L(`M0 -38 C-14 0 2 46 -8 90 Q-16 120 ${-50+w*.8} 166`,'#a58b8b',4);
  s+=L('M-98 -52 Q-20 -100 80 -76',INK,21)+L('M-102 -35 Q-22 -80 83 -60',INK,21)+L('M-98 -52 Q-20 -100 80 -76','#17141b',12)+L('M-102 -35 Q-22 -80 83 -60','#17141b',12)+L('M-80 -60 Q-18 -92 60 -81 M-84 -43 Q-20 -72 62 -63','#5a5566',3);
  if(o.sweat)s+=sweatD(96,-60);return s}
 const fx=o.fx,f=fx*.5,wl=1+fx/90,wr=1-fx/55;
 s+=P(`M${f-84} -40 C${f-90} 30 ${f-78} 66 ${f-48} 94 Q${fx*.9} 122 ${f+48} 94 C${f+78} 66 ${f+90} 30 ${f+84} -40 C${f+66} -96 ${f-66} -96 ${f-84} -40Z`,sk,7);
 // short trimmed grey beard with sideburns
 s+=P(`M${f-85} -18 C${f-90} 34 ${f-76} 72 ${f-48} 96 Q${fx*.9} 127 ${f+48} 96 C${f+76} 72 ${f+90} 34 ${f+85} -18 L${f+73} -12 C${f+72} 16 ${f+66} 36 ${fx+38} 40 Q${fx*1.1+18} 36 ${fx*1.1} 42 Q${fx*1.1-18} 36 ${fx-38} 40 C${f-66} 36 ${f-72} 16 ${f-73} -12Z`,BBE,6);
 s+=L(`M${f-70} 40 q6 22 22 36 M${f-48} 74 q12 14 30 20 M${f+70} 40 q-6 22 -22 36 M${f+48} 74 q-12 14 -30 20 M${fx-6} 106 l2 -12 M${fx+12} 104 l0 -10`,BBED,3);
 s+=bMouth(o.mouth,fx*1.1,58);
 // nose: small and soft
 s+=P(`M${fx*1.15+3} -2 C${fx*1.15+6} 16 ${fx*1.2+18} 24 ${fx*1.2+12} 33 Q${fx*1.2} 41 ${fx*1.2-13} 33`,'none',0,`stroke="#8e5a34" stroke-width="5.5" stroke-linecap="round"`)+E(fx*1.2,28,11,7,'#eebd8c',0,'opacity=".7"');
 if(o.blush)s+=E(fx-56,22,15,9,'#e8736a',0,'opacity=".42"')+E(fx+58,22,15,9,'#e8736a',0,'opacity=".42"');
 // eyes, brows, round glasses
 const gy=-10+(o.eyes==='wide'?5:0);
 for(const d of[-1,1]){const cx=fx+d*36;s+=bEyes(o,cx,-13,d)+bBrow(cx,-52,d,o.brow[0],o.brow[1])}
 s+=[-1,1].map(d=>C(fx+d*36,gy,29,'#dff1ff',0,'fill-opacity=".14"')+C(fx+d*36,gy,29,'none',7)+C(fx+d*36,gy,29,'none',0,`stroke="#8b6a35" stroke-width="2.5"`)+L(`M${fx+d*36+4} ${gy-21} q13 4 17 18`,'#fff',3.5,'opacity=".85"')).join('')+L(`M${fx-8} ${gy-5} q8 -7 16 0`,INK,6)+L(`M${fx-65} ${gy-6} L${f-84} -20 M${fx+65} ${gy-6} L${f+84} -20`,INK,5.5);
 // shemagh: crown with centre crease, edges framing the forehead, flaps falling to the chest
 const flap=(d,k,off)=>{const X_=v=>off+d*v*k;return P(`M${X_(88)} -54 C${X_(120)} -20 ${X_(100)} 46 ${X_(118)} 96 C${X_(130)} 132 ${X_(122)+w} 150 ${X_(116)+w} 176 L${X_(70)+w} 190 C${X_(74)+w*.6} 150 ${X_(90)} 120 ${X_(88)} 76 C${X_(86)} 30 ${X_(80)} -10 ${X_(74)} -48Z`,`url(#${pid})`,7)+L(`M${X_(98)} -20 C${X_(92)} 40 ${X_(108)} 100 ${X_(94)+w} 176`,'#a58b8b',4)+L(`M${X_(116)+w} 176 L${X_(70)+w} 190`,'#c22b30',7)};
 const lo=f*.6,ro=fx*.75,kr=view_q(fx)?.9:1;
 s+=flap(-1,wl,lo)+flap(1,kr,ro);
 s+=P(`M${lo-110*wl} 6 C${-118} -82 -66 -128 ${fx*.3} -124 C${72+f} -128 ${ro+112*kr} -82 ${ro+110*kr} 6 C${ro+96*kr} 0 ${ro+86*kr} -10 ${f+82} -28 C${f+72} -62 ${fx+34} -68 ${fx} -72 C${fx-34} -68 ${f-72} -62 ${f-82} -28 C${lo-86*wl} -10 ${lo-96*wl} 0 ${lo-110*wl} 6Z`,`url(#${pid})`,7);
 s+=L(`M${fx} -72 Q${fx*.7} -96 ${fx*.5} -122`,'#a58b8b',5)+P(`M${f-78} -40 C${f-66} -62 ${fx-30} -66 ${fx} -69 C${fx+30} -66 ${f+66} -62 ${f+78} -40 C${f+56} -56 ${fx+30} -58 ${fx} -61 C${fx-30} -58 ${f-56} -56 ${f-78} -40Z`,'#7a3c20',0,'opacity=".28"');
 // agal: two black cords seated on the crown
 const ag=(dy,a)=>`M${-a} ${-66+dy} Q${fx*.5} ${-112+dy} ${a+fx*.4} ${-66+dy}`;
 s+=L(ag(0,96),INK,22)+L(ag(-19,87),INK,22)+L(ag(0,96),'#17141b',13)+L(ag(-19,87),'#17141b',13)+L(ag(-3,72)+' '+ag(-22,64),'#565062',3);
 if(o.sweat)s+=sweatD(-126,-52)+sweatD(128,-34,.5);
 return s}
const view_q=fx=>fx>0;
const sweatD=(x,y,ph=0)=>{const k=(T*.8+ph)%1;return P(`M${x} ${y+k*30} q-14 22 0 28 q14 -6 0 -28z`,'#9fdcf7',4.5)};

// ---------- whole character: origin = hip, floor = +215 ----------
function bnAt(o){
 const mood=BMOOD[o.mood||'neutral'];o={view:'q',...mood,...o};
 const {x=960,y=720,s=1,dir=1,lean=0,view=o.view,wind=0,dy=0,lF=[0,0],lN=[0,0],swing=0,lid=0}=o,side=view==='side';
 const Y=y+dy+wob(T,.3,1.6,x*.01),c=Math.cos(rad(lean)),n=Math.sin(rad(lean));
 const toW=(px,py)=>{const u=px*c-py*n,v=px*n+py*c;return[x+dir*s*u,Y+s*v]};
 const inv=(wx,wy)=>{const a=(wx-x)/s*dir,b=(wy-Y)/s;return[a*c+b*n,-a*n+b*c]};
 const shF=side?[-6,-150]:view==='front'?[-74,-146]:[62,-146], shN=side?[4,-146]:view==='front'?[74,-146]:[-70,-146];
 // default arms hang naturally (front view mirrors the far arm)
 const dF=side?[-4,8]:view==='front'?[-13,-4]:[16,10], dN=side?[6,10]:view==='front'?[13,4]:[-14,4];
 const arm=(a,sh)=>a.to||a.pos?ik(sh[0],sh[1],...(a.pos||inv(...a.to)),84,74,a.b??-1):fk(sh[0],sh[1],a[0],a[1],84,74);
 const F=arm(o.aF||dF,shF),N=arm(o.aN||dN,shN),tl0=o.tilt||0,m={fy:y+215*s,s};
 const J=ACT('bn',[...F,...N,tl0],o.eyes,m);
 if(!J){bnAt.F=toW(F[2],F[3]);bnAt.N=toW(N[2],N[3]);bnAt.H=toW(8,-262);return''}
 for(let i=0;i<4;i++){F[i]=J.v[i];N[i]=J.v[i+4]}const tilt=J.v[8];
 const pid='bn'+gid++,fl=wob(T,wind?1.3:.42,wind?11:3.5)+swing-wind*34,drape=wob(T,.45,3,.3)+swing*1.4-tilt*1.1-wind*40;
 const blink=o.blink??((T+1.1)%3.4<.11&&['open','half','wide'].includes(o.eyes)?1:0);
 const ho={...o,fx:view==='front'?0:20,drape,blink,mouth:o.talk?bnSpeak(T):o.mouth};
 // ---- arm
 const armD=(q,sh,hand,hr,hold,flip,flip2)=>{const[ex,ey,hx,hy]=q,an=Math.atan2(hy-ey,hx-ex),ux=Math.cos(an),uy=Math.sin(an),px=-uy,py=ux;
  const wx=hx-ux*16,wy=hy-uy*16,p=(bx,by,w)=>`${bx+px*w} ${by+py*w}`,q4=`M${p(ex,ey,25)} L${p(wx,wy,34)} Q${wx+ux*8} ${wy+uy*8} ${p(wx,wy,-34)} L${p(ex,ey,-25)}Z`,up=`M${sh[0]} ${sh[1]} L${ex} ${ey}`;
  let g=L(up,INK,61)+P(q4,'none',12)+L(up,BBR,49)+P(q4,BBR,0)+C(ex,ey,24.5,BBR,0);
  g+=L(`M${sh[0]+(ex-sh[0])*.25+px*9} ${sh[1]+(ey-sh[1])*.25+py*9} L${ex+px*9} ${ey+py*9} L${wx+px*14-ux*14} ${wy+py*14-uy*14}`,BBRH,7);
  g+=L(`M${p(wx-ux*3,wy-uy*3,29)} L${p(wx-ux*3,wy-uy*3,-29)}`,INK,15)+L(`M${p(wx-ux*3,wy-uy*3,28)} L${p(wx-ux*3,wy-uy*3,-28)}`,BGD,8);
  const cuff=`M${wx-ux*2} ${wy-uy*2} L${wx+ux*13} ${wy+uy*13}`;g+=L(cuff,INK,39,'style="stroke-linecap:butt"')+L(cuff,BTH,29,'style="stroke-linecap:butt"');
  const ha=flip2===1?o.haN:o.haF,deg=ha??an*180/Math.PI,hand_=(t,r)=>bHand(hx-ux*3,hy-uy*3,r,t,Math.cos(rad(r))<-.5?-flip:flip);
  if(hold==='dallah'){const gx=hx+ux*14,gy=hy+uy*14;g+=dallah(gx,gy,.94,{lid,r:o.tip||0})+bHand(gx-22,gy-2,6+(hr||0),'hold',1)}
  else if(hold==='book'){g+=bookC(hx+2,hy-42,.9,o.bookR??-7)+bHand(hx-26,hy+26,-24+(hr||0),'hold',1)}
  else if(hold==='bookopen'){g+=bookO(hx+6,hy-30,.8,{r:o.bookR||0})+bHand(hx-20,hy+6,-30+(hr||0),'hold',1)}
  else if(hold==='finjan'){g+=hand_('hold',-10+(hr||0))+finjan(hx+ux*26,hy+uy*26-12,.95)}
  else g+=hand_(hand||'rest',deg+(hr||0));
  return g};
 let g='';
 // feet: leather na'al with toes, under the hem
 const foot=(fx,off,side_)=>{const X0=fx+off[0]*1.15,Y0=203-off[1];return G(X0,Y0,[side_,1],E(8,7,34,13,'#7a4526',6)+E(8,1,26,9,BSK,4.5)+L('M20 -3 q8 3 9 8',INK,3)+L('M-12 2 Q4 -16 24 0',INK,13)+L('M-12 2 Q4 -16 24 0','#8d542c',7))};
 const feet=side?foot(2,lF,1)+foot(10,lN,1):view==='front'?foot(-42,lF,-1)+foot(42,lN,1):foot(44,lF,1)+foot(-30,lN,1);
 g+=feet;
 let u=bnDefs(pid)+G(8,-262,1,bHeadBack(ho,pid,view),tilt*.6);
 const handF=o.hF,handN=o.hN;
 if(!o.armsFront&&!(view==='front'))u+=armD(F,shF,handF,o.hrF,o.holdF,1,2);
 const h=fl;
 if(side){
  u+=P(`M-40 -172 Q-62 -150 -58 -60 L${-70+h} 196 Q0 208 ${66+h*.6} 196 L50 -40 Q56 -130 34 -172Z`,BTH,7)+L(`M20 -60 Q28 60 ${34+h*.5} 188 M-30 80 L${-40+h} 186`,'#c9c6cf',5);
  u+=P(`M-30 -176 C-78 -156 -74 -90 -78 -30 C-82 60 ${-104+h} 130 ${-110+h*1.5} 192 Q-40 208 ${18+h*.8} 194 C8 100 6 20 14 -60 C20 -110 34 -140 26 -176Z`,BBR,7)+L(`M-48 -40 Q-56 80 ${-74+h} 180`,BBRH,9)+L(`M22 -172 C32 -130 14 -100 10 -50 C4 30 6 110 ${16+h*.8} 190`,INK,19)+L(`M22 -172 C32 -130 14 -100 10 -50 C4 30 6 110 ${16+h*.8} 190`,BGD,11);
 }else{
  const t3=view==='front'?0:14;
  u+=P(`M-52 -176 Q-84 -166 -84 -130 L${-92+h} 195 Q0 212 ${92+h} 195 L84 -130 Q84 -166 52 -176Z`,BTH,7)+L(`M${t3-26} 40 L${t3-32+h} 192 M${t3+30} 60 L${t3+38+h} 190`,'#cbc8d2',5);
  u+=L(`M${t3} -150 L${t3} -46`,'#bdb9c6',5)+[-132,-102,-72].map(v=>C(t3+11,v,5.5,'#e9e6dd',3.5)).join('')+P(`M${t3-30} -182 Q${t3} -160 ${t3+30} -182 L${t3+27} -163 Q${t3} -143 ${t3-27} -163Z`,BTH,5.5);
  for(const d of[-1,1]){const k=view==='front'?1:d<0?1.07:.86,X_=v=>t3+d*v*k;
   u+=P(`M${X_(36)} -180 C${X_(86)} -174 ${X_(104)} -150 ${X_(106)} -116 C${X_(112)} 0 ${X_(120)+h} 100 ${X_(136)+h*1.4} 192 Q${X_(92)+h} 208 ${X_(46)+h*.8} 199 C${X_(48)} 80 ${X_(44)} -40 ${X_(34)} -130Z`,BBR,7);
   u+=L(`M${X_(80)} -90 Q${X_(90)} 40 ${X_(104)+h} 178 M${X_(66)} 40 L${X_(78)+h} 184`,BBRH,8);
   const edge=`M${X_(36)} -176 C${X_(32)} -120 ${X_(46)} -30 ${X_(46)+h*.8} 196`;u+=L(edge,INK,19)+L(edge,BGD,11)+L(edge,BGDD,3,'stroke-dasharray="4 9"');
   const zari=`M${X_(36)} -176 C${X_(34)} -140 ${X_(38)} -112 ${X_(40)} -82`;u+=L(zari,INK,28)+L(zari,BGD,20)+L(zari,'#fff0bd',5,'stroke-dasharray="1 11"')+L(zari,BGDD,12,'stroke-dasharray="3 14"');
   const cord=`M${X_(40)} -82 q${-d*9} 16 ${-d*3} 34`;u+=L(cord,BGD,5)+E(X_(40)-d*3,-44,8,12,BGD,4)+L(`M${X_(40)-d*3-4} -34 v10 M${X_(40)-d*3+4} -34 v10`,BGD,3.5);
  }
 }
 u+=G(8,-262,1,bHead(ho,pid,view),tilt);
 if(view==='front'&&!o.armsFront){u+=armD(F,shF,handF,o.hrF,o.holdF,-1,2)}
 if(o.armsFront&&view!=='front')u+=armD(F,shF,handF,o.hrF,o.holdF,1,2);
 if(o.armsFront&&view==='front')u+=armD(F,shF,handF,o.hrF,o.holdF,-1,2);
 u+=armD(N,shN,handN,o.hrN,o.holdN,1,1);
 g+=`<g transform="rotate(${lean})">${u}</g>`;
 bnAt.F=toW(F[2],F[3]);bnAt.N=toW(N[2],N[3]);bnAt.H=toW(8,-262);
 return CHR(g,{x,Y,s,dir,rot:0,ft:215,q:J.q,k:1,sh:o.shadow!==0&&!lean&&s<1.9})}
function bn(o){const r=bnAt({...o,y:(o.fy??980)-215*(o.s??1)});bn.F=bnAt.F;bn.N=bnAt.N;bn.H=bnAt.H;return r}
