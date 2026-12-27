// «حكاية» period cast (2D, stylised, not likenesses). Needs lib.js + sets2.js (CHR/RIMF).
// man({x,y(feet),s,dir,rot,pose,aL,aR,lL,lR,face,...preset}) ; aL/aR = [shoulder,elbow] degrees, 0 = hanging, + toward the face side
const SKIN={light:'#f0c29a',tan:'#d59a6a',olive:'#c98f62',brown:'#a86f48',dark:'#7d4e33'};
const CAST={
 bainbridge:{kind:'officer',shape:'long',nose:'straight',lines:1,skin:SKIN.light,hair:'#7a4a2a',style:'part',hat:'bicorne',epaul:2,burns:1},
 decatur:{kind:'officer',shape:'square',nose:'soft',cleft:1,bw:10,skin:'#eab690',hair:'#2a1a12',style:'curly',hat:null,epaul:1,burns:1},
 preble:{kind:'officer',shape:'long',nose:'hook',lines:1,skin:'#efc3a0',hair:'#b9b3ac',style:'part',hat:'bicorne',epaul:2},
 catalano:{kind:'pilot',shape:'broad',nose:'hook',stubble:1,bw:10,skin:SKIN.tan,hair:'#1d1512',style:'short',hat:'redcap',stache:2},
 yusuf:{kind:'pasha',shape:'broad',nose:'big',lid:1,lines:1,bw:11,eye:.9,skin:SKIN.olive,hair:'#1a1210',beard:'full',hat:'bigturban'},
 quba:{kind:'sailor',shape:'round',nose:'button',eye:1.2,cheeks:1,skin:'#f2b894',hair:'#c4662c',style:'curly',hat:'bighat',freckles:1},
 lear:{kind:'civil',shape:'square',nose:'straight',skin:'#ecb995',hair:'#8a7460',style:'part',hat:null,lines:1},
};
const sailor=(i,o={})=>({kind:'sailor',shape:['soft','long','square','round','broad'][i%5],nose:['soft','straight','button','hook'][(i+1)%4],skin:[SKIN.light,SKIN.tan,'#eab08a',SKIN.brown][i%4],hair:['#3a2416','#8a5a2a','#1d1512','#b98344','#5a3018'][i%5],style:['short','curly','part','tail'][i%4],hat:['tar',null,'bandana',null,'tar'][i%5],stache:i%7==3,stubble:i%3==1,shirt:['#31558a','#e8e2d0','#31558a','#8a3a34'][i%4],striped:i%4==1,...o});
const guard=(i,o={})=>({kind:'guard',shape:['broad','square','long','soft'][i%4],nose:['hook','big','straight','soft'][i%4],skin:[SKIN.olive,SKIN.tan,SKIN.brown,'#bd8154'][i%4],hair:'#1d1512',stache:1,beard:i%3==0?'short':i%3==1?'full':null,hat:['chechia','turban','turban','chechia'][i%4],vest:['#a8262f','#23664f','#7a2440','#2b4f7a'][i%4],...o});
const townman=(i,o={})=>({kind:'townman',shape:['long','broad','soft','square','round'][i%5],nose:['straight','hook','big','soft'][(i+2)%4],lines:i%3==0,skin:[SKIN.tan,SKIN.olive,SKIN.brown][i%3],hair:'#22160f',beard:i%3==0?'full':i%3==1?'short':null,stache:i%3==2,hat:i%4==2?'turban':'chechia',wrap:['#f4eee0','#e9dcc0','#f7f3ea','#d9c7a4'][i%4],...o});
const amGent=(i,o={})=>({kind:'gent',shape:['long','broad','soft','square','round'][i%5],nose:['straight','soft','hook','button'][(i+1)%4],skin:['#ecb995','#f2c4a2','#e0ab80'][i%3],hair:['#5a3a24','#2a1c16','#8a5a2a','#9a948a'][i%4],style:'short',burns:1,hat:i%3==0?'tophat':i%3==1?'tricorn':null,coat:['#3f5a3a','#5a3a2a','#2f3a5a','#6a2e2e','#4a4a52'][i%5],seed:i,...o});
const amWoman=(i,o={})=>({kind:'amwoman',shape:['soft','round','long'][i%3],nose:['button','soft','straight'][i%3],skin:['#f2c4a2','#ecb995','#e6b088'][i%3],hair:['#6a4426','#2a1c16','#b0763a'][i%3],style:'part',dress:['#b9c9d8','#e4c9a8','#c8a0a8','#a9bf9a','#d8cfe0'][i%5],shawl:['#8a3a4a','#2f6b78','#a8763a','#4a5a86'][i%4],bonnet:['#d9b465','#c98a72','#8fa6c4','#b98a52'][i%4],seed:i+9,...o});
const amChild=(i,o={})=>i%2?amWoman(i,{kid:1}):amGent(i,{kid:1,hat:null,style:'curly',burns:0});
const townwoman=(i,o={})=>({kind:'woman',skin:[SKIN.tan,SKIN.olive,'#e0ab80'][i%3],wrap:['#f6f2e8','#ece2cc','#f4efe6','#dfe3e8'][i%4],trim:['#8a3a4a','#2f6b78','#7a5a2a'][i%3],...o});
const childP=(i,o={})=>({kind:'child',skin:[SKIN.tan,SKIN.olive,SKIN.brown][i%3],hair:'#22160f',hat:i%2?'chechia':null,style:'curly',shirt:['#d9a03a','#3f8f86','#b84a3a'][i%3],...o});

const SHAPE={ // [three-quarter, front]
 soft:['M-50 -14 C-52 -62 -22 -68 6 -68 C42 -68 60 -44 58 -10 C57 26 40 56 8 58 C-24 58 -49 30 -50 -14Z','M-49 -12 C-50 -58 -28 -68 0 -68 C28 -68 50 -58 49 -12 C48 28 28 58 0 58 C-28 58 -48 28 -49 -12Z'],
 long:['M-46 -16 C-48 -62 -20 -70 6 -70 C40 -70 55 -46 53 -12 C52 30 38 70 12 72 C-18 72 -45 36 -46 -16Z','M-44 -16 C-46 -60 -26 -70 0 -70 C26 -70 46 -60 44 -16 C43 30 24 70 0 72 C-24 70 -43 30 -44 -16Z'],
 square:['M-51 -14 C-52 -60 -24 -68 6 -68 C42 -68 60 -44 58 -8 L55 32 Q46 62 22 62 L-8 60 Q-44 46 -48 20Z','M-49 -12 C-50 -58 -28 -68 0 -68 C28 -68 50 -58 49 -12 L45 34 Q34 62 14 62 L-14 62 Q-34 62 -45 34Z'],
 broad:['M-56 -10 C-58 -60 -24 -66 6 -66 C46 -66 67 -40 64 -2 C62 36 40 58 6 58 C-30 58 -56 32 -56 -10Z','M-55 -8 C-58 -58 -30 -66 0 -66 C30 -66 58 -58 55 -8 C58 34 30 58 0 58 C-30 58 -58 34 -55 -8Z'],
 round:['M-52 -8 C-54 -60 -22 -68 6 -68 C44 -68 64 -40 62 -4 C62 34 40 56 6 56 C-28 56 -52 30 -52 -8Z','M-53 -6 C-54 -58 -30 -68 0 -68 C30 -68 54 -58 53 -6 C54 36 30 56 0 56 C-30 56 -54 36 -53 -6Z']};
const NOSE={straight:['M28 -4 L42 20 Q34 26 24 22','M-2 -2 L-7 19 Q0 24 8 19'],hook:['M27 -6 C40 2 50 14 40 22 Q34 27 25 24','M-3 -3 Q-13 16 -6 21 Q0 26 9 20'],button:['M32 8 q14 8 3 15 q-8 3 -12 -1','M-6 16 q6 8 13 0'],big:['M26 -6 C32 10 52 16 44 26 Q35 33 22 26','M-4 -4 Q-18 22 -8 24 Q0 30 9 24 Q18 22 7 2'],soft:['M28 -2 C32 10 44 14 40 21 Q34 27 24 22','M-1 0 Q-10 18 0 20 Q6 21 9 17']};
function head(o){const sk=o.skin,f=o.face||'calm',fr=o.view==='front',hr=o.hair,shape=o.shape||'soft',V=fr?1:0;let s='';
 if(o.style==='tail'&&hr)s+=fr?P('M-48 -10 Q-64 50 -40 66 L-34 10Z M48 -10 Q64 50 40 66 L34 10Z',hr,6):P('M-44 -6 Q-84 10 -70 52 Q-52 40 -40 24Z',hr,6);
 s+=P(SHAPE[shape][V],sk,7);
 if(fr)s+=C(-49,4,11,sk,5.5)+C(49,4,11,sk,5.5)+L('M-52 0 q7 3 3 9 M52 0 q-7 3 -3 9','#8a5a3a',3);else s+=C(-42,4,12,sk,5.5)+L('M-45 0 q7 3 3 10','#8a5a3a',3);
 if(o.burns&&hr)s+=fr?P('M-48 -26 L-38 -20 L-38 16 Q-46 18 -49 4Z M48 -26 L38 -20 L38 16 Q46 18 49 4Z',hr,3):P('M-34 -24 L-22 -20 L-24 14 Q-32 18 -38 8Z',hr,4);
 if(o.cheeks)s+=(fr?[-30,30]:[-2,46]).map(x=>E(x,14,11,7,'#e0705a',0,'opacity=".32"')).join('');
 if(o.lines)s+=L(fr?'M-20 -48 q20 -5 40 0 M-28 14 q4 14 12 20 M28 14 q-4 14 -12 20':'M0 -48 q20 -5 40 0 M2 14 q4 14 12 20','#8a5434',3,'opacity=".6"');
 // eyes + brows
 const wide=f==='shock'||f==='shout'||f==='worry',ey=-10,blink=(o.blink||0)>.5,es=o.eye||1;
 (fr?[[-19,.98],[19,.98]]:[[8,1],[38,.86]]).forEach(([cx,k],i)=>{const side=fr?(i?1:-1):(cx<20?-1:1);
  if(f==='closed'||f==='sadclosed'||blink)s+=L(`M${cx-10*k} ${ey} q${10*k} 8 ${20*k} 0`,INK,5.5);
  else if(f==='happy')s+=L(`M${cx-10*k} ${ey+4} q${10*k} -15 ${20*k} 0`,INK,6);
  else{const rx=(wide?13:11)*k*es,ry=(wide?16:12.5)*es;s+=E(cx,ey,rx,ry,'#fff',4.5)+C(cx+(o.lx??(fr?0:3))*k,ey+(o.ly??(f==='sad'?4:1)),(wide?4.5:6)*k*es,'#22140c',0)+C(cx+(o.lx??(fr?0:3))*k+2,ey-2,2*k,'#fff',0);
   if(f==='sad'||f==='stern'||f==='tired'||f==='smirk'||o.lid)s+=P(`M${cx-rx-1} ${ey-3} Q${cx} ${ey+(f==='tired'?-1:-6)} ${cx+rx+1} ${ey-3} L${cx+rx+1} ${ey-ry-2} L${cx-rx-1} ${ey-ry-2}Z`,sk,0)+L(`M${cx-rx} ${ey-3} Q${cx} ${ey+(f==='tired'?-1:-6)} ${cx+rx} ${ey-3}`,INK,4)}
  const sl=(f==='sad'||f==='worry'||f==='tired')?6*side:(f==='stern'||f==='shout')?-7*side:0,by=ey-(wide?28:21)-(f==='smirk'&&i?6:0);
  s+=L(`M${cx-11*k} ${by-sl*(1)} L${cx+11*k} ${by+sl}`,o.brow||(hr&&hr!=='#b9b3ac'?hr:'#6a625c'),o.bw||7.5)});
 s+=P(NOSE[o.nose||'soft'][V],'none',0,'stroke="#8a5434" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"');
 if(o.freckles)s+=(fr?[[-34,10],[-25,15],[34,10],[25,15]]:[[-2,12],[7,16],[46,12],[53,17]]).map(([a,b])=>C(a,b,2.2,'#b8663c',0)).join('');
 const my=shape==='long'?42:38,mx=fr?0:24;
 if(o.stubble)s+=fr?P('M-36 20 Q-24 56 0 58 Q24 56 36 20 Q18 38 0 32 Q-18 38 -36 20Z','#6a5048',0,'opacity=".3"'):P('M-30 20 Q-20 54 10 56 Q38 54 50 24 Q34 36 24 34 Q2 30 -30 20Z','#6a5048',0,'opacity=".3"');
 if(o.beard==='full')s+=fr?P('M-48 -2 C-52 50 -24 84 0 84 C24 84 52 50 48 -2 C40 28 30 28 20 28 Q0 20 -20 28 C-30 28 -40 28 -48 -2Z',hr,6):P('M-40 -2 C-44 50 -14 78 16 78 C48 74 60 40 54 6 C48 28 40 30 32 30 Q22 28 14 32 C-12 34 -30 24 -40 -2Z',hr,6);
 if(o.beard==='short')s+=fr?P('M-42 10 C-40 50 -18 66 0 66 C18 66 40 50 42 10 C32 36 22 30 12 30 Q0 26 -12 30 C-22 30 -32 36 -42 10Z',hr,5):P('M-36 8 C-34 46 -10 64 12 64 C38 62 52 40 52 16 C44 36 36 34 28 32 Q18 34 10 34 C-10 36 -26 26 -36 8Z',hr,5);
 const M=(d,c=INK,w=5)=>L(d,c,w);
 if((o.talk||0)>.06){const h=4+o.talk*13;s+=E(mx,my+2,f==='shout'?15:12,h,'#6e2029',4.5)+(h>9?E(mx,my+2+h*.5,8,h*.3,'#c8606a',0):'')}
 else s+={calm:M(`M${mx-10} ${my} q10 4 20 -1`),happy:P(`M${mx-17} ${my-6} q17 4 34 -1 q-5 22 -18 21 q-12 -1 -16 -20z`,'#6e2029',4.5),sad:M(`M${mx-10} ${my+4} q10 -10 20 0`),tired:M(`M${mx-9} ${my+3} q9 -5 18 1`),sadclosed:M(`M${mx-10} ${my+3} q10 -7 20 0`),stern:M(`M${mx-10} ${my+1} h19`,INK,5.5),closed:M(`M${mx-9} ${my} h16`),smirk:M(`M${mx-10} ${my+2} q12 4 22 -8`),worry:M(`M${mx-11} ${my+3} q6 -7 11 -2 q6 5 11 -2`),shock:E(mx,my+4,9,12,'#6e2029',4.5),shout:P(`M${mx-16} ${my-6} q17 -6 32 0 q-2 28 -17 29 q-14 -1 -15 -29z`,'#6e2029',5)}[f]||'';
 if(o.stache||o.beard==='full'){const w=o.stache>1?1.4:1;s+=G(mx,my-7,[w,w],P('M0 -6 Q-16 -11 -26 9 Q-12 3 0 2 Q12 3 24 7 Q16 -11 0 -6Z',o.stacheC||hr,4))}
 if(o.cleft)s+=M(fr?'M0 50 v8':'M16 51 v8','#8a5434',3.5);
 // hair on top
 if(hr&&o.style==='part')s+=fr?P('M-50 -4 C-66 -70 -28 -84 0 -80 C36 -90 68 -64 50 -4 C46 -34 36 -44 22 -52 C6 -38 -24 -36 -42 -30Z',hr,6):P('M-52 -8 C-62 -64 -20 -84 16 -80 C46 -78 64 -58 60 -32 C40 -52 20 -48 8 -58 C-4 -40 -24 -40 -30 -22 L-34 8 Q-50 10 -52 -8Z',hr,6);
 if(hr&&(o.style==='short'||o.style==='tail'))s+=fr?P('M-50 -4 C-64 -66 -30 -80 0 -80 C32 -80 64 -66 50 -4 C44 -38 28 -48 0 -48 C-28 -48 -44 -38 -50 -4Z',hr,6):P('M-52 -6 C-60 -66 -20 -80 12 -78 C44 -78 62 -56 58 -34 C36 -52 -6 -54 -26 -38 C-34 -28 -32 -6 -36 8 Q-50 8 -52 -6Z',hr,6);
 if(hr&&o.style==='curly')s+=fr?P('M-50 14 q-18 -10 -8 -26 q-12 -18 6 -28 q-2 -24 24 -24 q10 -20 30 -8 q20 -12 30 8 q26 0 22 24 q18 12 6 28 q10 16 -10 26 q0 -26 -10 -36 q-12 -12 -24 -4 q-14 -10 -28 0 q-14 -6 -24 6 q-12 10 -14 34z',hr,6):P('M-50 14 q-18 -6 -10 -24 q-14 -16 2 -28 q-4 -24 22 -24 q6 -20 28 -10 q16 -16 32 0 q26 -4 24 20 q18 14 2 30 q-12 -18 -28 -14 q-10 -16 -28 -8 q-20 -6 -26 14 q-18 4 -10 24 q-8 6 -8 20z',hr,6);
 if(o.sweat)s+=(fr?[[-38,-34,1],[40,-22,.8],[-44,12,.7]]:[[-28,-36,1],[54,-24,.8],[-22,20,.75]]).map(([a,b,k],i)=>G(a,b+((o.sweat*40+i*13)%18),k,P('M0 -13 Q10 3 0 9 Q-10 3 0 -13Z','#bfe4f2',3.5))).join('');
 // hats
 const h=o.hat,hx=fr?-6:0,H=x=>G(hx,0,1,x);
 if(h==='bicorne')s+=fr?P('M-88 -46 Q-50 -64 -38 -96 Q0 -132 38 -96 Q50 -64 88 -46 Q44 -60 0 -58 Q-44 -60 -88 -46Z','#171a2c',7)+L('M-80 -50 Q-40 -64 0 -64 Q40 -64 80 -50','#e2b84a',5)+C(16,-92,11,'#22346b',4)+C(16,-92,5,'#e2b84a',0):P('M-86 -44 Q-64 -60 -44 -88 Q4 -130 56 -88 Q72 -60 94 -46 Q40 -66 6 -60 Q-38 -64 -86 -44Z','#171a2c',7)+L('M-78 -48 Q-36 -68 6 -66 Q44 -70 86 -50','#e2b84a',5)+C(34,-86,11,'#22346b',4)+C(34,-86,5,'#e2b84a',0);
 if(h==='tophat')s+=H(P('M-42 -58 L-46 -134 Q4 -146 56 -134 L52 -58Z','#22202a',6)+L('M-42 -74 Q6 -66 52 -74','#6a4a2a',10)+E(5,-56,70,12,'#22202a',6));
 if(h==='tricorn')s+=H(P('M-46 -54 Q-40 -108 6 -108 Q52 -108 56 -54Z','#2c2420',6)+P('M-84 -66 Q-30 -40 6 -40 Q44 -40 94 -66 Q50 -74 6 -72 Q-40 -74 -84 -66Z','#2c2420',6));
 if(h==='tar')s+=H(P('M-44 -52 Q-42 -96 6 -96 Q52 -96 54 -52Z','#1c1a20',6)+E(5,-52,66,11,'#1c1a20',6)+L('M-40 -62 Q6 -54 50 -62','#8a3a34',7));
 if(h==='bighat')s+=H(P('M-50 -54 Q-56 -122 6 -124 Q66 -122 60 -54Z','#c9a05a',7)+E(6,-54,88,16,'#d9b36a',7)+L('M-48 -68 Q6 -58 58 -68','#7a3a2a',11));
 if(h==='bandana')s+=H(P('M-52 -34 Q-48 -82 6 -82 Q58 -80 60 -38 Q6 -60 -52 -34Z','#b8313a',6)+P('M-50 -40 q-30 4 -28 30 q16 -10 30 -16z','#b8313a',5));
 if(h==='redcap')s+=H(P('M-52 -30 Q-52 -92 4 -92 Q54 -90 60 -38 Q6 -60 -52 -30Z','#b8313a',6)+P('M-34 -82 Q-92 -84 -86 -14 Q-70 -36 -50 -36Z','#b8313a',6)+L('M-52 -32 Q4 -62 60 -40','#8a2028',9));
 if(h==='chechia')s+=H(P('M-46 -40 Q-44 -92 6 -92 Q54 -92 54 -40 Q6 -58 -46 -40Z','#a8262f',6)+L('M-8 -90 Q-44 -92 -52 -60',INK,6)+P('M-58 -62 l-6 24 l16 -4z','#1c1418',4));
 if(h==='turban')s+=H(P('M-60 -34 Q-72 -98 4 -102 Q76 -100 66 -38 Q6 -66 -60 -34Z','#f4eee0',7)+L('M-56 -54 Q0 -84 62 -68 M-48 -76 Q6 -96 52 -86 M-58 -38 Q4 -72 66 -48','#c3b79a',5));
 if(h==='bigturban')s+=H(P('M-72 -32 C-104 -92 -52 -138 6 -138 C66 -138 108 -94 78 -36 Q6 -70 -72 -32Z','#f7f2e6',7)+P('M-24 -132 Q6 -164 38 -132Z','#a8262f',6)+L('M-72 -60 Q-2 -112 80 -68 M-76 -84 Q-4 -132 74 -96 M-60 -40 Q4 -78 76 -46','#c7b896',6)+L('M40 -100 Q52 -150 80 -156',INK,9)+L('M40 -100 Q52 -150 80 -156','#f7f2e6',4)+E(38,-96,12,16,'#e2b84a',5)+E(38,-96,5,8,'#2f8f6f',0));
 return s}
// head-and-shoulders close-up pieces share man(); expressions: calm happy sad tired stern worry smirk shock shout closed
const hand=(x,y,sk)=>C(x,y,15,sk,5.5)+L(`M${x+2} ${y-8} q10 2 9 11`,INK,3);
// small stable secondary motion so nobody stands frozen: phase comes from who the character is, not where
const phOf=o=>{const k=[o.kind,o.hat,o.hair,o.skin,o.shirt,o.vest,o.wrap,o.shape,o.nose,o.seed].join();let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return(h%628)/100};
function alive(o){if(o.still)return o;const p=o.ph??phOf(o),S=(f,a,d=0)=>Math.sin(T*f+p+d)*a,talk=(o.talk||0)>.05;
 const arm=(a,d)=>a?[a[0]+S(1.35,3,d),a[1]+S(1.9,4.5,d+1.3)]:[d?14+S(1.35,3,d):-14+S(1.35,3,d),10+S(1.9,4.5,d+1.3)];
 return{...o,aL:arm(o.aL,0),aR:arm(o.aR,2.1),lean:(o.lean||0)+S(.95,1.1),tilt:(o.tilt||0)+S(1.4,2.6,1)+(talk?S(6.8,2.2):0),drop:(o.drop||0)+S(2.2,1.8,.6),blink:o.blink??blink(T,p*7|0),sy:1+S(2.2,.008,.6)}}
function man(o){o=alive(o);
 const {x=960,y=900,s=1,dir=1,rot=0,lean=0,aL=[-14,10],aR=[14,10],lL=[-5,0],lR=[5,0],kind='sailor'}=o;
 const sk=o.skin||SKIN.tan,legL=62,hip=-118,sh=-208;
 const limb=(ox,oy,a,l1,l2)=>fk(ox,oy,a[0],a[1],l1,l2);
 const seg=(ox,oy,q,w,c)=>{const d=`M${ox} ${oy} L${q[0]} ${q[1]} L${q[2]} ${q[3]}`;return L(d,INK,w+11)+L(d,c,w)};
 const C0={gent:{top:o.coat,arm:o.coat,leg:'#c9b98f',shoe:'#17131a'},amwoman:{top:o.dress,arm:o.dress,leg:o.dress,shoe:'#3a241a'},civil:{top:'#5a3a2a',arm:'#5a3a2a',leg:'#c9b98f',shoe:'#17131a'},officer:{top:'#1f2f5e',arm:'#1f2f5e',leg:'#e9e3d2',shoe:'#17131a'},sailor:{top:o.shirt||'#31558a',arm:o.shirt||'#31558a',leg:o.trou||'#e4ddc8',shoe:'#2a1c16'},pilot:{top:'#ece5d3',arm:'#ece5d3',leg:'#6a5236',shoe:'#3a241a'},guard:{top:'#f1ead8',arm:'#f1ead8',leg:o.trou||'#35507a',shoe:'#b98a3a'},townman:{top:'#f1ead8',arm:'#f1ead8',leg:'#d8ccb0',shoe:'#a8703a'},pasha:{top:'#1f6b52',arm:'#1f6b52',leg:'#8a2430',shoe:'#d9a53f'},woman:{top:o.wrap,arm:o.wrap,leg:o.wrap,shoe:'#8a5a3a'},child:{top:o.shirt,arm:o.shirt,leg:'#e4ddc8',shoe:'#a8703a'}}[kind];
 const leg=(a,ox)=>{const q=limb(ox,hip,a,56,60);const baggy=kind==='guard'||kind==='townman'||kind==='pasha';let g;
  if(baggy)g=L(`M${ox} ${hip} L${q[0]} ${q[1]}`,INK,55)+L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]}`,INK,29)+L(`M${ox} ${hip} L${q[0]} ${q[1]}`,C0.leg,44)+L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]}`,sk,18);
  else g=seg(ox,hip,q,kind==='sailor'?32:27,C0.leg)+(kind==='officer'?L(`M${(q[0]+q[2])/2} ${(q[1]+q[3])/2} L${q[2]} ${q[3]}`,'#17131a',29):'');
  if(o.view==='front')return g+P(`M${q[2]-19} ${q[3]+10} q-2 -26 19 -26 q21 0 19 26 q0 6 -7 6 h-24 q-7 0 -7 -6z`,C0.shoe,5.5);
  return g+P(`M${q[2]-18} ${q[3]+2} q-2 -20 18 -18 q10 0 16 7 q24 2 24 16 q0 7 -8 7 h-44 q-8 0 -6 -12z`,C0.shoe,5.5)};
 const arm=(a,ox)=>{const q=limb(ox,sh,a,52,50);return{q,g:seg(ox,sh,q,25,C0.arm)+hand(q[2]+(q[2]-q[0])*.14,q[3]+(q[3]-q[1])*.14,sk)}};
 const A=arm(aL,-30),Bm=arm(aR,30);
 let g='';
 if(kind==='woman'){g+=E(-18,-4,18,9,'#8a5a3a',5)+E(22,-4,18,9,'#8a5a3a',5);
  g+=P('M-30 -232 C-66 -200 -66 -90 -74 -10 Q0 8 76 -10 C68 -90 68 -200 34 -232Z',o.wrap,7)+L('M-44 -180 Q-30 -90 -48 -12 M40 -170 Q20 -90 34 -8 M-20 -110 Q10 -80 46 -96','#b9b2a2',5)+L('M-72 -22 Q0 -4 74 -22',o.trim,8);
  g+=A.g+G(4,-270,1,P('M-62 -20 C-70 -92 -20 -100 8 -98 C52 -98 76 -66 70 -18 C68 30 86 60 74 86 Q4 100 -66 84 C-76 50 -60 20 -62 -20Z',o.wrap,7)+P('M-36 -20 C-36 -56 -12 -64 8 -64 C34 -64 48 -46 48 -16 C46 22 30 46 6 48 C-18 46 -34 20 -36 -20Z',sk,6)+[[-8,1],[26,.85]].map(([cx,k])=>o.face==='closed'?L(`M${cx-9} -10 q9 7 18 0`,INK,5):E(cx,-10,9*k,11,'#fff',4)+C(cx+2,-9,5*k,'#22140c',0)+L(`M${cx-10} -28 q10 -5 20 0`,'#2a1a12',5)).join('')+L('M16 -2 q8 12 -4 16','#8a5434',4)+(o.face==='shock'?E(10,28,7,9,'#6e2029',4):L('M0 26 q10 5 20 -1','#7a2a2a',5))+L('M-42 -36 Q8 -92 54 -30','#b9b2a2',4))+Bm.g;
 }else{
  if(kind==='amwoman'){g+=E(-18,-5,19,9,'#3a241a',5)+E(20,-5,19,9,'#3a241a',5)+A.g;
   g+=P('M-30 -226 C-44 -214 -40 -190 -40 -180 C-52 -130 -66 -70 -74 -14 Q0 6 76 -14 C68 -70 54 -130 42 -180 C42 -190 46 -214 32 -226 Q0 -238 -30 -226Z',o.dress,7)+L('M-40 -180 Q0 -170 42 -180',o.shawl,11)+L('M-20 -164 Q-28 -90 -40 -16 M6 -166 Q8 -90 4 -10 M28 -162 Q38 -90 46 -18','#000',3,'opacity=".22"')+L('M-70 -24 Q0 -6 72 -24','#fff',6,'opacity=".55"');
   g+=P('M-36 -224 Q0 -212 38 -224 L46 -196 Q22 -188 8 -170 L2 -150 L-4 -170 Q-20 -188 -44 -196Z',o.shawl,6);
   const hx=o.view==='front'?0:4,hy=-282+(o.drop||0);
   const fr_=o.view==='front';
   g+=G(hx,hy,1,(fr_?E(0,-58,70,58,o.bonnet,7):E(-34,-52,54,52,o.bonnet,7)+E(-50,4,24,22,o.hair,5))+head({...o,hat:null})+[-1,1].map(k=>fr_||k<0?C(k*50,-22,11,o.hair,4)+C(k*53,-4,9,o.hair,4):'').join('')+P('M-70 -44 C-60 -112 62 -122 82 -50 Q40 -82 6 -78 Q-34 -76 -70 -44Z',o.bonnet,7)+L('M-58 -68 Q4 -108 68 -70',o.shawl,11)+L(fr_?'M-52 -30 Q-40 40 4 66 M52 -30 Q42 40 6 66':'M-28 -26 Q-12 44 20 64',o.shawl,5)+P('M14 64 l-22 -10 v21z M14 64 l22 -10 v21z',o.shawl,4),o.tilt||0)+Bm.g;
  }else{
  if(!o.noLegs)g+=leg(lL,-18)+leg(lR,18);
  if(kind==='gent'&&!o.noLegs)g+=[[lL,-18],[lR,18]].map(([a,ox])=>{const q=limb(ox,hip,a,56,60);return L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]-6}`,'#ece6d6',20)+L(`M${q[0]-12} ${q[1]} h24`,'#b98a3a',6)+P(`M${q[2]-18} ${q[3]+2} q-2 -16 18 -15 q10 0 16 5 q24 2 24 15 q0 7 -8 7 h-44 q-8 0 -6 -12z`,'#17131a',5.5)}).join('');
  g+=A.g;
  const torso='M-44 -110 C-52 -150 -52 -200 -36 -222 Q0 -238 36 -222 C52 -200 52 -150 44 -110 Q0 -100 -44 -110Z';
  g+=P(torso,C0.top,7);
  if(kind==='officer'){g+=P('M-42 -122 L-62 -48 L-30 -56 L-20 -112Z','#1f2f5e',6)+P('M-6 -226 L20 -226 L28 -114 L-4 -114Z','#e9e3d2',5)+P('M-6 -226 L-28 -214 L-4 -150Z M20 -226 L42 -214 L28 -150Z','#8e2a30',5)+[-190,-168,-146,-126].map(v=>C(-10,v,4.5,'#e2b84a',2.5)+C(34,v,4.5,'#e2b84a',2.5)).join('')+L('M-10 -228 Q6 -218 24 -228','#e2b84a',8)+L('M-42 -116 Q0 -106 42 -116','#17131a',9);
   const ep=(a)=>P(`M${a-20} -224 h40 q6 10 -2 14 l-4 14 h-6 v-10 h-6 v12 h-6 v-12 h-6 v10 h-6 l-4 -14 q-6 -6 0 -14z`,'#e2b84a',5);if(o.epaul>1)g+=ep(-36);g+=ep(36)}
  if(kind==='civil'){g+=P('M-42 -122 L-60 -50 L-28 -58 L-20 -112Z','#5a3a2a',6)+P('M-12 -226 L26 -226 L18 -114 L-2 -114Z','#d8c9a0',5)+P('M-4 -226 L18 -226 L14 -196 L8 -182 L2 -196Z','#f4f0e4',4.5)+[-168,-148,-128].map(v=>C(8,v,4,'#b98a3a',2.5)).join('')+L('M-12 -226 L-24 -160 M26 -226 L38 -160','#3a241a',5)}
  if(kind==='sailor'){if(o.striped)g+=[-205,-182,-159,-136].map(v=>L(`M-43 ${v} Q0 ${v+8} 43 ${v}`,'#31558a',9)).join('');g+=P('M-14 -230 L4 -204 L24 -230Z',sk,5)+P('M-20 -228 L4 -198 L30 -228 L18 -222 L4 -208 L-8 -222Z','#1c1a20',4)+L('M4 -200 l-10 30 M4 -200 l8 28','#1c1a20',9)+L('M-42 -114 Q0 -104 42 -114','#7a4a2a',10)}
  if(kind==='pilot'){g+=[-206,-188,-170,-152,-134].map(v=>L(`M-44 ${v} Q0 ${v+8} 44 ${v}`,'#2b4f7a',7)).join('')+P('M-44 -112 C-52 -150 -50 -200 -34 -220 L-14 -226 L-8 -112Z M44 -112 C52 -150 50 -200 34 -220 L18 -226 L14 -112Z','#7a4a2a',6)+P('M-46 -130 Q0 -118 46 -130 L46 -108 Q0 -96 -46 -108Z','#b8313a',6)+P('M20 -108 l12 46 l14 -6 l-8 -44z','#b8313a',5)}
  if(kind==='guard'){g+=P('M-44 -112 C-52 -150 -50 -202 -34 -222 L-10 -228 Q-18 -170 -4 -130 L-6 -110Z M44 -112 C52 -150 50 -202 34 -222 L14 -228 Q22 -170 8 -130 L10 -110Z',o.vest,6)+L('M-12 -222 Q-20 -168 -8 -128 M16 -222 Q24 -168 12 -128','#e2b84a',5)+P('M-46 -136 Q0 -122 46 -136 L48 -108 Q0 -94 -48 -108Z','#d9a53f',6)+L('M-46 -122 Q0 -108 46 -122','#8a2430',6)+L('M24 -112 Q70 -84 74 -28',INK,17)+L('M24 -112 Q70 -84 74 -28','#5a3a26',8)+L('M22 -116 l-8 -16 M14 -110 l22 -12',INK,9)+L('M22 -116 l-8 -16 M14 -110 l22 -12','#e2b84a',4)}
  if(kind==='townman'){g+=P('M-44 -112 C-54 -160 -50 -210 -30 -224 C0 -190 30 -150 48 -108 L60 -52 L14 -58 Q-20 -84 -44 -112Z',o.wrap,6)+P('M20 -226 C50 -214 58 -160 48 -108 C36 -160 18 -196 -2 -214Z',o.wrap,5)+L('M-34 -200 Q4 -150 40 -74 M-40 -160 Q-10 -120 24 -68','#b9ab8a',4.5)}
  if(kind==='pasha'){g+=P('M-46 -224 C-70 -170 -78 -80 -84 -10 Q0 10 86 -10 C78 -80 70 -170 46 -224 Q0 -240 -46 -224Z','#1f6b52',7)+P('M-8 -228 L24 -228 L34 -6 L-18 -6Z','#f1e3c0',5)+L('M-8 -226 L-18 -6 M24 -226 L34 -6','#e2b84a',11)+L('M-80 -22 Q0 -4 82 -22','#e2b84a',10)+P('M-40 -142 Q4 -128 48 -142 L50 -118 Q4 -104 -42 -118Z','#a8262f',6)+[-200,-176,-100,-74,-48].map(v=>C(8,v,6,'#e2b84a',3)).join('')+L('M-48 -190 q14 16 2 34 M54 -190 q-14 16 -2 34','#e2b84a',5)}
  if(kind==='gent')g+=P('M-42 -122 L-62 -52 L-30 -60 L-20 -112Z',o.coat,6)+P('M-8 -226 L22 -226 L18 -114 L-4 -114Z',o.waist||'#d8c9a0',5)+P('M-4 -226 L18 -226 L14 -198 L8 -184 L2 -198Z','#f8f4ea',4.5)+[-168,-148,-128].map(v=>C(6,v,4,'#b98a3a',2.5)).join('')+L('M-12 -226 L-26 -156 M26 -226 L40 -156','#000',4,'opacity=".35"');
  if(kind==='child')g+=L('M-42 -114 Q0 -104 42 -114','#7a4a2a',9);
  g+=G(o.view==='front'?0:4,-282+(o.drop||0),1,head(o),o.tilt||0)+Bm.g;
 }}
 if(o.cuffs!==0&&kind==='officer')g+=[A,Bm].map(a=>L(`M${a.q[2]-(a.q[2]-a.q[0])*.12} ${a.q[3]-(a.q[3]-a.q[1])*.12} L${a.q[2]} ${a.q[3]}`,'#8e2a30',27,'style="stroke-linecap:butt"')).join('')+hand(A.q[2]+(A.q[2]-A.q[0])*.14,A.q[3]+(A.q[3]-A.q[1])*.14,sk)+hand(Bm.q[2]+(Bm.q[2]-Bm.q[0])*.14,Bm.q[3]+(Bm.q[3]-Bm.q[1])*.14,sk);
 if(o.hold){const q=(o.holdL?A:Bm).q,hx=q[2]+(q[2]-q[0])*.14,hy=q[3]+(q[3]-q[1])*.14;g+=G(hx,hy,1,o.hold)+hand(hx,hy,sk)}
 const H=a=>[x+dir*s*(a[2]*1.14-a[0]*.14),y+s*(a[3]*1.14-a[1]*.14)];man.L=H(A.q);man.R=H(Bm.q);
 return CHR(`<g transform="rotate(${lean}) scale(1 ${o.sy||1})">${g}</g>`,{x,Y:y,s:s*(kind==='child'||o.kid?.66:1),dir,rot,ft:0,q:0,k:o.outline!==0,sh:!!o.shadow&&!rot})}

// a man lying flat on his front on a deck or shelf: legs, back, folded arms, face towards us. (x,y)=ground under the chest, head towards +dir
function prone(o){const{x,y,s,dir=1,rot=0}=o,p=o.ph??phOf(o),sk=o.skin||SKIN.tan,top=o.shirt||(o.kind==='officer'?'#1f2f5e':'#31558a'),leg=o.trou||'#cfc7b0',br=Math.sin(T*2+p)*1.8;
 const limb=(d,w,c)=>L(d,INK,w+10)+L(d,c,w),shoe=(a,b,r)=>E(a,b,17,11,'#2a1c16',6,`transform="rotate(${r} ${a} ${b})"`);
 let g=E(-40,0,140,13,'#000',0,'opacity=".35"')+limb('M-52 -30 Q-96 -30 -140 -24',23,leg)+shoe(-160,-27,-25)+limb('M-50 -14 Q-92 -6 -138 -9',25,leg)+shoe(-160,-10,8);
 g+=P(`M-66 -4 C-70 -40 -30 ${-58-br} 14 ${-54-br} C44 -50 54 -30 46 -6 C10 4 -34 4 -66 -4Z`,top,7)+(o.striped?[-40,-18,4,24].map(v=>L(`M${v} -5 q-8 -22 4 ${-42-br}`,'#e8e2d0',7)).join(''):L('M-40 -12 Q-20 -40 14 -46',INK,3,'opacity=".5"'));
 g+=limb('M26 -34 L52 -8 L98 -9',19,top)+hand(108,-10,sk)+G(66,-44-br*.6,.66,head({...o,view:'front',blink:o.blink??blink(T,p*5|0)}),(o.tilt??6)+Math.sin(T*.8+p)*4)+limb('M10 -30 L40 -6 L76 -8',17,top)+hand(84,-9,sk);
 return CHR(g,{x,Y:y,s,dir,rot,ft:0,q:0,k:o.outline!==0,sh:false})}

// ---------- effects ----------
const scimitar=(r=0)=>G(0,0,1,L('M0 8 v-22',INK,12)+L('M-13 -14 h26',INK,10)+L('M-13 -14 h26','#e2b84a',5)+P('M-6 -16 C-6 -70 8 -104 46 -124 C24 -92 12 -60 9 -16Z','#dfe6ee',5)+L('M2 -30 Q4 -76 34 -112','#fff',3),r);
const sword=(r=0)=>G(0,0,1,L('M0 10 v-24',INK,12)+L('M-14 -14 h28',INK,11)+L('M-14 -14 h28','#e2b84a',6)+P('M-6 -16 L-5 -120 L0 -136 L5 -120 L6 -16Z','#e6ecf4',5)+L('M0 -24 V-114','#aab4c4',2.5),r);
const oar=(r=0,l=170)=>G(0,0,1,L(`M0 -40 V${l}`,INK,13)+L(`M0 -40 V${l}`,'#a8743f',7)+P(`M-12 ${l-8} q12 -14 24 0 l-4 52 q-8 10 -16 0z`,'#a8743f',5),r);
const rope=(x1,y1,x2,y2,sag=30,w=5)=>L(`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2+sag} ${x2} ${y2}`,INK,w+5)+L(`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2+sag} ${x2} ${y2}`,'#c9a870',w);
// water splash: column + droplets + foam ring
function splash(x,y,s=1,seed=0,col='#eef8fb'){let g=E(0,4,92,17,col,0,'opacity=".75"');
 g+=P('M-62 2 Q-54 -36 -70 -62 Q-38 -50 -34 -34 Q-38 -96 -16 -128 Q-6 -84 2 -74 Q10 -132 34 -150 Q28 -94 34 -62 Q46 -86 70 -90 Q52 -56 60 -30 Q68 -42 80 -40 Q64 -18 64 2Z',col,5,'fill-opacity=".95"')+P('M-36 0 Q-24 -36 -10 -42 Q-6 -20 6 -18 Q14 -60 28 -68 Q22 -30 40 0Z','#bfe3ee',0);
 for(let i=0;i<13;i++){const a=rnd(i+seed)*3.14+3.14,r=70+rnd(i*3+seed)*95;g+=C(Math.cos(a)*r*.9,Math.sin(a)*r*1.15-14,3+rnd(i*7+seed)*7,col,3)}
 return G(x,y,s,g.split(INK).join('#6fa3b8'))}
const foam=(pts,w=14,col='#eaf7fa',seed=0)=>pts.map(([x,y,u],i)=>{const k=(u||30)/42;return[0,1,2].map(j=>E(x+(rnd(i*5+j+seed)-.5)*46*k,y+(rnd(i*9+j)-.4)*9*k,(12+rnd(i+j+seed)*22)*k,(3+rnd(i*3+j)*5)*k,col,0,`opacity="${.45+rnd(j+i)*.45}"`)).join('')}).join('');
const flame=(x,y,s=1,seed=0)=>{const w=rnd(seed)*30-15;const f=(k,c)=>G(0,0,k,P(`M-70 0 C-96 -50 -52 -74 -58 -126 C-34 -110 -30 -90 -26 -84 C-44 -150 ${w-10} -172 ${w} -250 C${w+40} -186 ${w+2} -160 28 -110 C44 -128 40 -150 58 -170 C64 -124 96 -86 70 -40 C62 -10 40 4 0 6 C-32 4 -56 4 -70 0Z`,c,0));
 return G(x,y,s,f(1,'#d7351f')+f(.76,'#f6771c')+f(.52,'#ffb52a')+f(.3,'#fff0a0'))};
const glowR=(x,y,r,c,op=.5)=>{const i='gr'+gid++;return `<defs><radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${i})" style="mix-blend-mode:screen"/>`};
const smoke=(x,y,s=1,n=14,seed=0,c='#2a2228',op=.55)=>{let g='';for(let i=0;i<n;i++){const k=i/n;g+=C(x+(k*k*520+rnd(i+seed)*90-45)*s,y-(k*430+rnd(i*3+seed)*70)*s,(38+k*90+rnd(i*7)*30)*s,c,0,`opacity="${op*(1-k*.6)}"`)}return `<g style="filter:blur(9px)">${g}</g>`};
const gull=(x,y,s=1)=>G(x,y,s,L('M-22 4 Q-10 -12 0 2 Q10 -12 22 4',INK,8)+L('M-22 4 Q-10 -12 0 2 Q10 -12 22 4','#fff',3.5));
const flyingHat=(x,y,s=1,r=0)=>G(x,y,s,P('M-52 0 Q-56 -68 6 -70 Q66 -68 62 0Z','#c9a05a',7)+E(5,0,90,17,'#d9b36a',7)+L('M-48 -14 Q6 -4 60 -14','#7a3a2a',11),r);
const ball=(x,y,w,h)=>'';
