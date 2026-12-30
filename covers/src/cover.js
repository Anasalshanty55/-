// stubs for the engine's animation hooks (static covers only)
let IDX=0;const ACT=(ty,v)=>({v,q:0});
const CHR=(g,{x,Y,s,dir,rot})=>`<g transform="translate(${x} ${Y}) scale(${dir*s} ${s}) rotate(${rot})">${g}</g>`;
const LG=(id,stops,v=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="${v?1:0}">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const RG=(id,c,a=1,cx=.5,cy=.5)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".5"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const O='#14101c';
const rim=(s,c='#cfe0ff')=>`<g style="filter:drop-shadow(0 0 2px ${c}) drop-shadow(0 0 3px ${c}) drop-shadow(0 0 14px ${c}88)">${s}</g>`;
// glossy reflection for a kHead placed at x,y with scale s
const gloss=(x,y,s,r=0)=>G(x,y,s,`<path d="M-80 -30 Q-66 -82 -8 -92 Q-48 -68 -62 -30 Q-70 -10 -80 -30Z" fill="#fff" opacity=".55"/><circle cx="-84" cy="2" r="7" fill="#fff" opacity=".4"/><path d="M40 92 Q84 70 96 24 Q92 80 40 92Z" fill="#8fb4ff" opacity=".8"/>`,r);
const marks=(x,y,r,s=1,c='#ffd814')=>G(x,y,s,[-38,0,38].map(a=>`<g transform="rotate(${a})"><path d="M-9 -42 Q0 -92 14 -90 Q22 -86 9 -40Z" fill="${c}" ${st(6,O)}/></g>`).join(''),r);
const label=(t,x,y,sz,fill,rot)=>{const a=`x="0" y="0" text-anchor="middle" direction="rtl" font-family="LZ" font-size="${sz}"`;return `<g transform="translate(${x} ${y}) rotate(${rot})"><text ${a} transform="translate(5 10)" fill="${O}" stroke="${O}" stroke-width="${sz*.2}" stroke-linejoin="round">${t}</text><text ${a} fill="${O}" stroke="${O}" stroke-width="${sz*.2}" stroke-linejoin="round">${t}</text><text ${a} fill="${fill}">${t}</text></g>`};
const arrow=d=>x=>`<g style="filter:drop-shadow(5px 8px 0 #0008)"><path d="${d}" fill="url(#yel)" ${st(8,O)}/>${x||''}</g>`;
const sweat=(x,y,s,r=0)=>G(x,y,s,P('M0 -26 Q20 4 16 14 Q12 28 0 28 Q-14 28 -16 14 Q-18 2 0 -26Z','#8fe4ff',5)+E(-6,12,4,8,'#fff',0),r);

// ---------- cover 1 ----------
const star=(x,y,r)=>P(`M${x} ${y-r} Q${x} ${y} ${x+r} ${y} Q${x} ${y} ${x} ${y+r} Q${x} ${y} ${x-r} ${y} Q${x} ${y} ${x} ${y-r}Z`,'#fff6b8',0);
function bedroom(){let s=R(520,0,760,720,'url(#wall)',0,0);
 for(let x=540;x<1280;x+=62)s+=R(x,0,26,560,'#fff',0,0,'opacity=".05"');
 // window + moon
 s+=R(644,196,226,230,'#3a1c14',18,7)+R(660,212,194,198,'url(#night)',8,5)+C(742,276,82,'url(#moonglow)',0)+C(742,276,46,'#fff3b0',5)+C(728,262,10,'#f1d678',0)+C(756,292,14,'#f1d678',0)+[[680,232,11],[826,246,9],[820,370,13],[690,372,8],[800,322,6]].map(a=>star(...a)).join('')+R(752,212,11,198,'#6b341f',0,4)+R(660,330,194,10,'#6b341f',0,4)+R(632,420,250,24,'#8a4526',8,6);
 // curtains
 s+=P('M628 188 H694 Q660 300 690 432 H628Z','#e0456b',6)+P('M886 188 H820 Q854 300 824 432 H886Z','#e0456b',6)+L('M648 196 Q640 310 650 424 M866 196 Q874 310 864 424','#a92a50',8)+R(618,174,278,20,'#8a4526',10,5);
 // poster + shelf
 s+=G(1222,232,.56,R(-56,-72,112,140,'#ffd23f',6,7)+R(-42,-58,84,112,'#2b64d8',4,4)+C(0,-8,26,'#ff7a3d',4)+E(0,-8,46,11,'none',5)+star(-24,-40,9)+star(24,28,8),6);
 s+=R(1096,330,184,18,'#8a4526',5,5)+R(1110,282,22,48,'#ff5d5d',3,4)+R(1134,272,24,58,'#3fd0a0',3,4)+R(1160,290,20,40,'#ffd23f',3,4)+C(1220,306,24,'#c98a5a',4)+C(1204,284,10,'#c98a5a',4)+C(1236,284,10,'#c98a5a',4)+C(1212,303,3,O,0)+C(1228,303,3,O,0);
 // lamp
 s+=C(1190,430,210,'url(#lampglow)',0)+R(1120,540,150,180,'#9a4a24',8,7)+L('M1140 600 H1250','#5c2a14',6)+C(1196,626,9,'#ffd23f',4)+R(1186,470,16,72,'#ffd23f',5,5)+E(1194,540,38,11,'#e8a81c',5)+P('M1140 476 L1160 396 H1228 L1248 476Z','url(#shade)',7)+L('M1168 408 L1154 462','#fff',8,'opacity=".7"');
 s+=[[566,120,8],[1240,330,9],[780,470,7],[1060,210,6]].map(a=>star(...a)).join('');
 return s}
function bed(x,y){ // head of bed centred at x; same bed on both sides
 return G(x,y,1,
  P('M-250 150 V-70 Q-250 -130 -180 -128 Q0 -190 180 -128 Q250 -130 250 -70 V150Z','url(#wood)',9)+L('M-214 120 V-66 Q-212 -96 -170 -96 Q0 -150 170 -96 Q212 -96 214 -66 V120','#6e3015',8)+
  L('M-236 -66 Q-236 -112 -184 -114','#ffc58a',8)+[-258,226].map(a=>R(a,-110,32,320,'url(#wood)',14,8)+C(a+16,-118,24,'#c96a32',7)+C(a+9,-126,6,'#ffd7a8',0)).join(''))}
const pillow=(x,y)=>G(x,y,1,P('M-220 -52 Q-236 -96 -180 -88 Q0 -112 180 -88 Q236 -96 220 -50 Q204 0 222 52 Q232 94 176 86 Q0 106 -176 86 Q-232 94 -220 50 Q-204 0 -220 -52Z','url(#pil)',8)+L('M-190 -52 Q-160 -40 -158 -18 M190 -52 Q160 -40 158 -18 M-188 56 Q-166 44 -140 56','#9fb3e8',7));
function blanket(x,y,top){const d=top||`M${x-320} ${y+30} Q${x-200} ${y-44} ${x-60} ${y-6} Q${x+40} ${y+22} ${x+150} ${y-18} Q${x+260} ${y-44} ${x+330} ${y+20} L${x+350} 740 L${x-340} 740Z`;
 const id='bk'+gid++;let st2='';for(let i=-400;i<420;i+=92)st2+=`<path d="M${x+i} ${y-80} l60 400" stroke="#ff9a3d" stroke-width="28" opacity=".75"/><path d="M${x+i+40} ${y-80} l60 400" stroke="#ffd23f" stroke-width="7"/>`;
 for(let j=50;j<400;j+=88)st2+=`<path d="M${x-380} ${y+j} q380 -30 760 0" fill="none" stroke="#b5163a" stroke-width="20" opacity=".6"/>`;
 return `<clipPath id="${id}"><path d="${d}"/></clipPath>`+P(d,'#ee3348',0)+`<g clip-path="url(#${id})">${st2}<rect x="${x-400}" y="${y+100}" width="800" height="400" fill="url(#dk)"/></g>`+P(d,'none',10)+
  L(`M${x-308} ${y+42} Q${x-196} ${y-24} ${x-60} ${y+12} Q${x+40} ${y+40} ${x+150} ${y} Q${x+256} ${y-26} ${x+318} ${y+32}`,'#fff',22)}
function sleeper(){const x=985,y=448;
 let s=bedroom(),b=bed(x,y)+pillow(x,y+22);
 b+=rim(G(x,y,1.42,kHead({eyes:'happy',mouth:'small',fx:2}),9),'#ffd9a0')+gloss(x,y,1.42,9);
 b+=blanket(x,y+138);
 b+=P(`M${x-112} ${y+118} Q${x-40} ${y+184} ${x+6} ${y+150} Q${x+60} ${y+188} ${x+132} ${y+126} Q${x+150} ${y+182} ${x+96} ${y+196} Q${x+8} ${y+214} ${x-78} ${y+194} Q${x-134} ${y+174} ${x-112} ${y+118}Z`,HW,8)+L(`M${x-40} ${y+182} q-8 24 2 46 M${x+52} ${y+184} q8 24 -2 46`,O,13)+L(`M${x-40} ${y+182} q-8 24 2 46 M${x+52} ${y+184} q8 24 -2 46`,BL,7);
 b+=[-1,1].map(d=>G(x+d*138,y+182,1,P('M-34 -6 Q-30 -32 0 -30 Q34 -32 36 -4 Q34 24 0 24 Q-32 24 -34 -6Z','#0b0a12',7)+L('M-14 8 v14 M2 10 v13 M18 7 v13','#6a6785',4)+L('M-20 -16 Q-6 -24 8 -22','#fff',5,'opacity=".6"'),d*8)).join('');
 s+=`<g transform="translate(${x} 720) scale(.86) translate(${-x} -720)">${b}</g>`;
 s+=[[1092,340,58],[1134,284,42],[1164,240,30]].map(([a,b,c])=>`<text x="${a}" y="${b}" font-family="LZ" font-size="${c}" fill="#fff" stroke="${O}" stroke-width="10" paint-order="stroke" transform="rotate(12 ${a} ${b})">Z</text>`).join('');
 return s}
const leaf=(x,y,s,r,c,c2)=>G(x,y,s,P('M0 0 Q40 -110 190 -130 Q150 -110 168 -86 Q120 -96 140 -62 Q96 -74 104 -38 Q60 -50 60 -12 Q30 -22 0 0Z',c,6)+L('M4 -4 Q80 -76 182 -126',c2,7),r);
const palm=(x,y,s,d=1)=>G(x,y,[s*d,s],P('M-18 300 Q-30 120 8 0 L34 4 Q8 130 22 300Z','#a4622f',7)+L('M-18 250 q20 10 38 0 M-20 200 q20 10 38 -2 M-18 150 q20 8 36 -2 M-12 100 q16 8 32 0 M-4 54 q14 8 28 2','#6d3a18',6)+[[-160,.9],[-105,1],[-55,.95],[0,1],[40,.8]].map(([r,k])=>leaf(20,4,k,r,'#1fae4a','#a8f06a')).join('')+C(8,18,18,'#c9731f',6)+C(40,22,17,'#c9731f',6));
function jungle(){let s=R(0,0,760,720,'url(#sky)',0,0)+C(500,150,190,'url(#sunglow)',0);
 for(let a=0;a<360;a+=24)s+=`<path d="M500 150 L${500+700*Math.cos(rad(a))} ${150+700*Math.sin(rad(a))} L${500+700*Math.cos(rad(a+9))} ${150+700*Math.sin(rad(a+9))}Z" fill="#fff" opacity=".1"/>`;
 // volcano with smoke
 s+=[[478,232,26],[500,206,32],[530,190,26]].map(a=>C(a[0],a[1],a[2],'#f3e1f5',6)).join('')+P('M300 540 L432 244 Q470 232 508 244 L660 540Z','url(#volc)',8)+P('M432 244 Q470 232 508 244 L522 274 Q500 268 496 312 Q478 280 468 282 Q470 350 448 330 Q444 280 420 274Z','url(#lava)',6)+L('M392 340 L352 440 M548 350 L586 430','#c06a86',7);
 s+=P('M0 470 Q90 380 200 440 Q300 370 420 470 Q540 410 760 460 V720 H0Z','#2bb673',7)+P('M0 540 Q160 470 320 530 Q480 480 760 530 V720 H0Z','#14935a',7);
 s+=palm(70,250,.8)+G(250,96,1,P('M0 0 Q26 -34 60 -6 Q84 -40 128 -20 Q94 -16 80 14 L96 30 L66 22 Q40 4 0 0Z','#7a4fb0',6));
 return s}
function ferns(){return leaf(-10,730,1.05,-30,'#0f8f46','#8be85a')+leaf(70,740,.8,-62,'#23c25a','#c6ff7a')+leaf(690,730,1.3,-138,'#0f8f46','#8be85a')+leaf(670,716,1,-100,'#23c25a','#c6ff7a')}
function dino(){ // T-rex leaning in from the left
 let s=P('M-60 330 Q10 190 110 200 L190 300 Q110 350 90 500 Q70 640 -60 700Z','url(#dino)',10)+L('M20 360 q28 6 44 26 M0 430 q28 6 46 28 M-12 500 q28 6 46 26','#2f7d2c',12);
 s+=P('M36 452 Q90 440 108 470 L132 468 L118 482 L140 494 L114 496 Q90 512 44 500Z','url(#dino)',8);
 // lower jaw
 s+=P('M120 366 Q210 404 330 398 Q372 398 366 420 Q332 476 220 466 Q132 452 100 392Z','url(#dino2)',10)+P('M128 374 Q220 404 336 402 Q322 440 232 438 Q156 428 128 374Z','#8c1c3a',7)+E(262,424,56,15,'#ff6b81',5);
 for(let i=0;i<6;i++){const x=170+i*28;s+=P(`M${x} ${392+Math.min(i,3)*4} l11 -26 l12 28Z`,'#fffbe8',4)}
 // upper head
 s+=P('M60 250 Q66 168 160 166 Q196 150 226 178 Q262 204 322 216 Q392 232 394 290 Q396 342 366 356 Q290 372 200 348 Q140 346 100 372 Q50 330 60 250Z','url(#dino)',10);
 for(let i=0;i<7;i++){const x=166+i*30;s+=P(`M${x} ${344+Math.min(i,3)*5} l13 ${30+(i%2)*8} l14 -${27+(i%2)*8}Z`,'#fffbe8',4)}
 s+=C(166,230,42,'url(#dino)',9)+C(170,234,30,'#ffe23f',6)+E(184,238,9,21,O,0)+C(188,226,7,'#fff',0)+L('M118 196 Q160 172 214 208',O,15)+E(336,262,13,9,'#1f5a22',0)+L('M338 236 q18 4 26 18','#d8ff8a',8,'opacity=".8"')+L('M86 246 Q96 190 150 182','#d8ff8a',11,'opacity=".75"')+[[250,230,12],[276,262,8],[110,292,14],[138,322,9],[226,306,7]].map(a=>C(a[0],a[1],a[2],'#3f9a2e',0)).join('')+P('M74 214 L44 178 L92 186Z M108 178 L102 134 L140 164Z','#ff9a2e',8);
 return G(-14,-4,1.02,s)}
function waker(){const x=452,y=448,K=1.18;
 let s=jungle()+bed(x+30,y+36)+pillow(x+30,y+60)+dino();
 const body=khttaf({x,y:y+232,s:K,noLegs:1,eyes:'wide',mouth:'gasp',tilt:4,aF:[140,22],aN:[-118,-32],hF:'open',hN:'open',hrF:-20,hrN:20,dy:-wob(T,.35,2,x*.01)});
 s+=rim(body,'#fff7d0')+gloss(x+6*K,y+232-246*K,K,4);
 s+=blanket(x+20,y+168);
 s+=ferns()+marks(x+150,y-150,42,.85)+sweat(x-128,y-72,1.15,30)+sweat(x-152,y-18,.8,50);
 return s}
function cover1(){
 const L1='M0 0 H704 L576 720 H0Z',R1='M704 0 H1280 V720 H576Z';
 return `<clipPath id="cl"><path d="${L1}"/></clipPath><clipPath id="cr"><path d="${R1}"/></clipPath><g clip-path="url(#cr)">${sleeper()}</g><g clip-path="url(#cl)">${waker()}</g>`+
  `<path d="M704 -10 L576 730" stroke="${O}" stroke-width="30"/><path d="M704 -10 L576 730" stroke="#fff" stroke-width="16"/>`+
  arrow('M744 618 Q672 540 590 590 L580 556 L508 642 L622 672 L608 638 Q668 602 720 648 Z')()+
  label('نمت هنا',990,140,128,'#fff',4)+label('صحيت هنا!',318,132,124,'url(#yel)',-4)}

// ---------- cover 2 ----------
const desk=(x,y,w)=>G(x,y,1,R(-w/2+24,20,34,230,'#7a3f1c',4,8)+R(w/2-58,20,34,230,'#7a3f1c',4,8)+P(`M${-w/2} 0 L${-w/2+34} -44 H${w/2-34} L${w/2} 0Z`,'url(#wood)',9)+R(-w/2,0,w,34,'#a8582a',8,9)+L(`M${-w/2+40} -30 H${w/2-90}`,'#ffd09a',7,'opacity=".8"'));
function classroom(){let s=R(0,0,1280,560,'url(#cwall)',0,0)+R(0,470,1280,90,'#f08a4b',0,0)+L('M0 470 H1280',O,8)+R(0,556,1280,170,'url(#floor)',0,8);
 for(let x=-100;x<1400;x+=150)s+=L(`M${x+90} 560 L${x} 720`,'#a85a2a',5);
 // board
 s+=R(330,38,560,330,'#b8722f',14,9)+R(350,58,520,290,'url(#board)',6,6)+L('M380 318 q30 -14 60 0','#fff',5,'opacity=".5"');
 const ch=(t,x,y,z,r=0)=>`<text x="${x}" y="${y}" font-family="LZ" font-size="${z}" fill="#eafff4" opacity=".85" text-anchor="middle" direction="rtl" transform="rotate(${r} ${x} ${y})">${t}</text>`;
 s+=ch('امتحان',735,112,54)+L('M672 130 H798','#ffe27a',6)+ch('٥ + ٧ = ؟',480,300,36,-3)+L('M780 190 l40 70 h-80Z M740 300 h90','#eafff4',5,'opacity=".7"')+R(360,348,500,16,'#8a4f22',5,5)+R(420,338,44,12,'#fff',4,3)+R(480,338,34,12,'#ffd23f',4,3);
 // window with sky
 s+=R(30,150,230,250,'#fff',12,9)+R(46,166,198,218,'url(#sky)',4,5)+C(196,208,26,'#ffe23f',4)+C(96,296,30,'#fff',0)+C(128,284,40,'#fff',0)+C(162,298,28,'#fff',0)+R(46,340,198,44,'#3fc56a',0,4)+R(138,166,12,218,'#fff',0,4)+R(46,262,198,12,'#fff',0,4);
 // clock + map
 s+=C(1000,92,56,'#ff5d5d',8)+C(1000,92,42,'#fff',5)+L('M1000 92 V62 M1000 92 L1022 104',O,8)+R(1100,150,160,120,'#fff3d6',8,8)+P('M1124 180 q30 -18 46 6 q34 -10 30 22 q-20 6 -26 30 q-22 -4 -18 -26 q-34 0 -32 -32Z','#3fc56a',4)+C(1220,230,14,'#2b9be8',4);
 s+=`<path d="M46 166 L250 160 L720 720 L300 720Z" fill="#fff6c8" opacity=".13"/>`;
 return s}
function teacher(){const d=guy({x:668,y:490,s:1.08,top:'#2f8f6a',pants:'#444',face:{eyes:'open',lid:.3,look:[.95,.2],mouth:'frown'},acc:{ph:1,mustache:'#3b2418',gray:'#4a2e1f',glasses:'#2a2030',browC:'#3b2418'},tie:0,aF:[20,30],aN:[-20,-30],noLegs:1,moon:0});
 return d+''}
function shadowGuy(){const x=300,y=402;
 const SH='url(#shad)',OL='#6fc0ff';
 // smoky tail running along the floor to the hero's feet
 let s=`<path d="M230 560 Q200 690 420 680 Q640 660 800 640 Q900 626 990 690 Q820 672 700 704 Q420 740 240 708 Q120 680 170 540Z" fill="${SH}" stroke="${OL}" stroke-width="6"/>`;
 const body=`M${x-120} ${y+250} Q${x-170} ${y+100} ${x-70} ${y+70} H${x+80} Q${x+160} ${y+110} ${x+128} ${y+250}Z`;
 const hd=`M${x-148} ${y+6} Q${x-156} ${y-112} ${x-44} ${y-138} Q${x-18} ${y-190} ${x+26} ${y-166} Q${x+10} ${y-152} ${x+24} ${y-140} Q${x+140} ${y-118} ${x+148} ${y-4} Q${x+154} ${y+92} ${x+52} ${y+112} Q${x-40} ${y+130} ${x-108} ${y+90} Q${x-144} ${y+64} ${x-148} ${y+6}Z`;
 s+=`<g style="filter:drop-shadow(0 0 16px #3aa8ffcc)"><path d="${body}" fill="${SH}" ${st(9,O)}/><path d="${hd}" fill="${SH}" ${st(10,O)}/></g>`;
 s+=L(`M${x-124} ${y-34} Q${x-110} ${y-100} ${x-48} ${y-116}`,'#8fd0ff',13,'opacity=".8"')+L(`M${x+128} ${y+40} Q${x+108} ${y+90} ${x+56} ${y+100}`,OL,9,'opacity=".8"');
 // worried eyes looking down at the paper
 s+=[[-22,35,44,1],[76,30,40,-1]].map(([a,w,h,d])=>`<g style="filter:drop-shadow(0 0 8px #bfe6ff)">`+E(x+a,y-6,w,h,'#fff',0)+`</g>`+C(x+a+8,y+12,11,O,0)+C(x+a+12,y+8,4,'#fff',0)+L(`M${x+a-d*36} ${y-52} L${x+a+d*30} ${y-78}`,'#fff',12)).join('');
 s+=L(`M${x+2} ${y+72} q12 -16 26 0 t26 0 t24 2`,'#fff',9);
 s+=desk(350,598,500);
 // exam paper
 s+=G(362,566,1,P('M-130 -18 L116 -28 L142 40 L-138 50Z','#fffdf0',7)+L('M-96 0 H60 M-104 18 H84 M-60 36 H40','#8a93b8',5)+L('M84 -2 q14 -10 22 6 q-4 14 -14 4 M86 28 l22 0','#e2283a',6));
 // arms: one braces the paper, one writes
 const arm=(d)=>L(d,O,58)+L(d,'#1a2a7a',46)+L(d,OL,10,'opacity=".55" transform="translate(-6 -12)"');
 s+=arm(`M${x-98} ${y+108} Q${x-200} ${y+150} ${x-86} ${y+170}`)+C(x-78,y+170,30,'#17246a',8);
 s+=arm(`M${x+106} ${y+106} Q${x+212} ${y+128} ${x+134} ${y+168}`);
 s+=G(x+112,y+152,1,R(-11,-96,22,104,'#ffd23f',3,6)+P('M-11 8 L0 40 L11 8Z','#f4c99a',5)+P('M-4 28 L0 40 L4 28Z',O,0)+R(-11,-114,22,20,'#ff6f91',6,6),28)+C(x+120,y+166,31,'#17246a',8)+L(`M${x+106} ${y+152} q14 -8 28 0`,OL,6);
 s+=L(`M${x+174} ${y+196} q14 -6 16 -20 M${x+164} ${y+214} q26 -2 34 -20`,O,7);
 s+=sweat(x-176,y-62,1.5,28)+sweat(x-184,y+14,1,52)+sweat(x+172,y-72,1.4,-30)+sweat(x+194,y+4,.9,-55)+marks(x+112,y-132,44,.7);
 return s}
function smug(){const x=975,y=580,K=1.5;
 // chair back, then the hero leaning back with a finger on his mouth
 let s=R(x-210,664,420,70,'#8a4520',14,9)+R(x-190,330,44,400,'#8a4520',16,9)+R(x+128,330,44,400,'#8a4520',16,9)+R(x-204,318,390,64,'url(#wood)',26,9)+L(`M${x-180} 334 H${x+140}`,'#ffd09a',8);
 const o={x,y,s:K,lean:-7,tilt:-8,eyes:'cool',mouth:'none',aF:[48,70],hF:'fist',noN:1,lF:[80,-78],lN:[58,-52],dy:-wob(T,.35,2,x*.01),look:null};
 const b=khttaf(o);s+=rim(b,'#fff2c4');
 // head centre in world space
 const c=Math.cos(rad(-7)),n=Math.sin(rad(-7)),hx=x+K*(6*c+246*n),hy=y+K*(6*n-246*c);
 s+=gloss(hx,hy,K,-15);
 // smirk and the shushing finger, drawn on top so they read at small size
 const fx=hx+44,fy=hy+88;
 s+=L(`M${fx-52} ${fy-6} Q${fx-6} ${fy+28} ${fx+46} ${fy-20}`,'#fff',11);
 const arm=`M${x-64} ${y-188} Q${x-150} ${y-70} ${fx+4} ${fy+86}`;s+=L(arm,O,88)+L(arm,HW,70)+L(arm,HS,16,'transform="translate(-10 12)"');
 const fg=`M${fx+10} ${fy+62} Q${fx+2} ${fy+20} ${fx+6} ${fy-30}`;s+=L(fg,HW,0)+L(fg,O,42)+L(fg,'#0b0a12',30)+L(`M${fx+1} ${fy+6} Q${fx-1} ${fy-10} ${fx+1} ${fy-26}`,'#8d89ab',7);
 s+=G(fx+14,fy+82,1,P('M-42 -10 Q-40 -38 -8 -34 Q30 -42 42 -10 Q46 30 8 36 Q-34 38 -42 -10Z','#0b0a12',8)+L('M-18 -2 H24 M-20 14 H20','#6a6785',5));
  return s}
function cover2(){
 return classroom()+Array.from({length:14},(_,i)=>i*360/14).map(a=>`<path d="M960 300 L${960+900*Math.cos(rad(a))} ${300+900*Math.sin(rad(a))} L${960+900*Math.cos(rad(a+11))} ${300+900*Math.sin(rad(a+11))}Z" fill="#fff" opacity=".1"/>`).join('')+teacher()+desk(668,488,230)+shadowGuy()+C(985,330,330,'url(#halo)',0)+smug()+
  label('ظلي يمتحن!',300,150,120,'url(#yel)',-5)}

const DEF=`<defs><radialGradient id="hd" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#ffe6cf"/><stop offset="1" stop-color="#e2a67e"/></radialGradient>${LG('wall',['#5b2fa0','#a04aa8','#e0738a'])}${LG('night',['#0c1760','#2f55c8'])}${RG('moonglow','#fff3b0',.8)}${RG('lampglow','#ffcf4a',.85)}${LG('shade',['#fff3a0','#ff9d1c'])}${LG('wood',['#e88a42','#9c4a1e'])}${LG('pil',['#ffffff','#c3d2ff'])}
<linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b0030" stop-opacity="0"/><stop offset="1" stop-color="#3b0030" stop-opacity=".65"/></linearGradient>
${LG('sky',['#0aa4ff','#7fe0ff','#fff2a8'])}${RG('sunglow','#fff27a',1)}${LG('volc',['#a5506e','#5a2a52'])}${LG('lava',['#fff04a','#ff4a1c'])}${LG('dino',['#9be83c','#2f9e3a'])}${LG('dino2',['#6cc436','#22782f'])}${LG('yel',['#fff75a','#ffc400'])}
${LG('cwall',['#19b7c9','#8ee6d4'])}${LG('floor',['#e39a55','#a85a2a'])}${LG('board',['#1f7a58','#0f4a38'])}${LG('shad',['#2c46b8','#0d144a'])}${RG('halo','#fff6b0',.75)}</defs>`;
