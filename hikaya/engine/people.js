// «حكاية» period cast (2D, stylised, not likenesses). Needs lib.js + sets2.js (CHR/RIMF).
// man({x,y(feet),s,dir,rot,pose,aL,aR,lL,lR,face,...preset}) ; aL/aR = [shoulder,elbow] degrees, 0 = hanging, + toward the face side
const SKIN={light:'#f0c29a',tan:'#d59a6a',olive:'#c98f62',brown:'#a86f48',dark:'#7d4e33'};
const CAST={
 bainbridge:{kind:'officer',skin:SKIN.light,hair:'#7a4a2a',style:'part',hat:'bicorne',epaul:2,burns:1},
 decatur:{kind:'officer',skin:'#eab690',hair:'#2a1a12',style:'curly',hat:null,epaul:1,burns:1},
 preble:{kind:'officer',skin:'#efc3a0',hair:'#b9b3ac',style:'part',hat:'bicorne',epaul:2},
 catalano:{kind:'pilot',skin:SKIN.tan,hair:'#1d1512',style:'short',hat:'redcap',stache:1},
 yusuf:{kind:'pasha',skin:SKIN.olive,hair:'#1a1210',beard:'full',hat:'bigturban'},
 quba:{kind:'sailor',skin:'#f2b894',hair:'#c4662c',style:'curly',hat:'bighat',freckles:1},
};
const sailor=(i,o={})=>({kind:'sailor',skin:[SKIN.light,SKIN.tan,'#eab08a',SKIN.brown][i%4],hair:['#3a2416','#8a5a2a','#1d1512','#b98344','#5a3018'][i%5],style:['short','curly','part','tail'][i%4],hat:['tar',null,'bandana',null,'tar'][i%5],stache:i%7==3,stubble:i%3==1,shirt:['#31558a','#e8e2d0','#31558a','#8a3a34'][i%4],striped:i%4==1,...o});
const guard=(i,o={})=>({kind:'guard',skin:[SKIN.olive,SKIN.tan,SKIN.brown,'#bd8154'][i%4],hair:'#1d1512',stache:1,beard:i%3==0?'short':i%3==1?'full':null,hat:['chechia','turban','turban','chechia'][i%4],vest:['#a8262f','#23664f','#7a2440','#2b4f7a'][i%4],...o});
const townman=(i,o={})=>({kind:'townman',skin:[SKIN.tan,SKIN.olive,SKIN.brown][i%3],hair:'#22160f',beard:i%3==0?'full':i%3==1?'short':null,stache:i%3==2,hat:i%4==2?'turban':'chechia',wrap:['#f4eee0','#e9dcc0','#f7f3ea','#d9c7a4'][i%4],...o});
const townwoman=(i,o={})=>({kind:'woman',skin:[SKIN.tan,SKIN.olive,'#e0ab80'][i%3],wrap:['#f6f2e8','#ece2cc','#f4efe6','#dfe3e8'][i%4],trim:['#8a3a4a','#2f6b78','#7a5a2a'][i%3],...o});
const childP=(i,o={})=>({kind:'child',skin:[SKIN.tan,SKIN.olive,SKIN.brown][i%3],hair:'#22160f',hat:i%2?'chechia':null,style:'curly',shirt:['#d9a03a','#3f8f86','#b84a3a'][i%3],...o});

function head(o){const sk=o.skin,f=o.face||'calm';let s='';
 const hr=o.hair;
 if(o.style==='tail'&&hr)s+=P('M-44 -6 Q-84 10 -70 52 Q-52 40 -40 24Z',hr,6);
 s+=P('M-50 -14 C-52 -62 -22 -68 6 -68 C42 -68 60 -44 58 -10 C57 26 40 56 8 58 C-24 58 -49 30 -50 -14Z',sk,7);
 s+=C(-42,4,12,sk,5.5)+L('M-45 0 q7 3 3 10','#8a5a3a',3);
 if(o.burns&&hr)s+=P('M-34 -24 L-22 -20 L-24 14 Q-32 18 -38 8Z',hr,4);
 // eyes + brows
 const wide=f==='shock'||f==='shout',ey=-10;
 for(const[cx,k]of[[8,1],[38,.86]]){
  if(f==='closed'||f==='sadclosed')s+=L(`M${cx-10*k} ${ey} q${10*k} 8 ${20*k} 0`,INK,5.5);
  else if(f==='happy')s+=L(`M${cx-10*k} ${ey+4} q${10*k} -15 ${20*k} 0`,INK,6);
  else{const rx=(wide?13:11)*k,ry=wide?16:12.5;s+=E(cx,ey,rx,ry,'#fff',4.5)+C(cx+(o.lx??3)*k,ey+(o.ly??(f==='sad'?4:1)),wide?4.5*k:6*k,'#22140c',0)+C(cx+(o.lx??3)*k+2,ey-2,2*k,'#fff',0);if(f==='sad'||f==='stern')s+=P(`M${cx-rx} ${ey-4} Q${cx} ${ey-ry-6} ${cx+rx} ${ey-4} Z`,sk,4)}
  const sl=f==='sad'?-6*(cx<20?-1:1):f==='stern'||f==='shout'?6*(cx<20?-1:1):0,by=ey-(wide?26:20);
  s+=L(`M${cx-11*k} ${by-sl} L${cx+11*k} ${by+sl}`,o.brow||(hr&&hr!=='#b9b3ac'?hr:'#6a625c'),7.5)}
 s+=P('M28 -2 C32 10 44 14 40 21 Q34 27 24 22','none',0,'stroke="#8a5434" stroke-width="4.5" stroke-linecap="round"');
 if(o.freckles)s+=[[-2,12],[7,16],[46,12],[53,17]].map(([a,b])=>C(a,b,2.2,'#b8663c',0)).join('');
 if(o.stubble)s+=P('M-30 20 Q-20 54 10 56 Q38 54 50 24 Q34 36 24 34 Q2 30 -30 20Z','#6a5048',0,'opacity=".3"');
 if(o.beard==='full')s+=P('M-40 -2 C-44 50 -14 78 16 78 C48 74 60 40 54 6 C48 28 40 30 32 30 Q22 28 14 32 C-12 34 -30 24 -40 -2Z',hr,6);
 if(o.beard==='short')s+=P('M-36 8 C-34 46 -10 64 12 64 C38 62 52 40 52 16 C44 36 36 34 28 32 Q18 34 10 34 C-10 36 -26 26 -36 8Z',hr,5);
 const my=38;s+={calm:L(`M14 ${my} q10 4 20 -1`,INK,5),happy:P(`M8 ${my-6} q17 4 32 -1 q-5 22 -17 21 q-12 -1 -15 -20z`,'#6e2029',4.5),sad:L(`M14 ${my+4} q10 -10 20 0`,INK,5),sadclosed:L(`M14 ${my+3} q10 -7 20 0`,INK,5),stern:L(`M14 ${my+1} h19`,INK,5.5),closed:L(`M15 ${my} h16`,INK,5),shock:E(24,my+4,9,12,'#6e2029',4.5),shout:P(`M8 ${my-6} q17 -6 32 0 q-2 28 -17 29 q-14 -1 -15 -29z`,'#6e2029',5)}[f]||'';
 if(o.stache||o.beard==='full')s+=P(`M24 ${my-13} Q8 ${my-18} -2 ${my+2} Q12 ${my-4} 24 ${my-5} Q36 ${my-4} 48 ${my} Q40 ${my-18} 24 ${my-13}Z`,hr,4);
 // hair on top
 if(hr&&o.style==='part')s+=P('M-52 -8 C-62 -64 -20 -84 16 -80 C46 -78 64 -58 60 -32 C40 -52 20 -48 8 -58 C-4 -40 -24 -40 -30 -22 L-34 8 Q-50 10 -52 -8Z',hr,6);
 if(hr&&(o.style==='short'||o.style==='tail'))s+=P('M-52 -6 C-60 -66 -20 -80 12 -78 C44 -78 62 -56 58 -34 C36 -52 -6 -54 -26 -38 C-34 -28 -32 -6 -36 8 Q-50 8 -52 -6Z',hr,6);
 if(hr&&o.style==='curly')s+=P('M-50 14 q-18 -6 -10 -24 q-14 -16 2 -28 q-4 -24 22 -24 q6 -20 28 -10 q16 -16 32 0 q26 -4 24 20 q18 14 2 30 q-12 -18 -28 -14 q-10 -16 -28 -8 q-20 -6 -26 14 q-18 4 -10 24 q-8 6 -8 20z',hr,6);
 // hats
 const h=o.hat;
 if(h==='bicorne')s+=P('M-86 -44 Q-64 -60 -44 -88 Q4 -130 56 -88 Q72 -60 94 -46 Q40 -66 6 -60 Q-38 -64 -86 -44Z','#171a2c',7)+L('M-78 -48 Q-36 -68 6 -66 Q44 -70 86 -50','#e2b84a',5)+C(34,-86,11,'#22346b',4)+C(34,-86,5,'#e2b84a',0);
 if(h==='tar')s+=P('M-44 -52 Q-42 -96 6 -96 Q52 -96 54 -52Z','#1c1a20',6)+E(5,-52,66,11,'#1c1a20',6)+L('M-40 -62 Q6 -54 50 -62','#8a3a34',7);
 if(h==='bighat')s+=P('M-50 -54 Q-56 -122 6 -124 Q66 -122 60 -54Z','#c9a05a',7)+E(6,-54,88,16,'#d9b36a',7)+L('M-48 -68 Q6 -58 58 -68','#7a3a2a',11);
 if(h==='bandana')s+=P('M-52 -34 Q-48 -82 6 -82 Q58 -80 60 -38 Q6 -60 -52 -34Z','#b8313a',6)+P('M-50 -40 q-30 4 -28 30 q16 -10 30 -16z','#b8313a',5);
 if(h==='redcap')s+=P('M-52 -30 Q-52 -92 4 -92 Q54 -90 60 -38 Q6 -60 -52 -30Z','#b8313a',6)+P('M-34 -82 Q-92 -84 -86 -14 Q-70 -36 -50 -36Z','#b8313a',6)+L('M-52 -32 Q4 -62 60 -40','#8a2028',9);
 if(h==='chechia')s+=P('M-46 -40 Q-44 -92 6 -92 Q54 -92 54 -40 Q6 -58 -46 -40Z','#a8262f',6)+L('M-8 -90 Q-44 -92 -52 -60',INK,6)+P('M-58 -62 l-6 24 l16 -4z','#1c1418',4);
 if(h==='turban')s+=P('M-60 -34 Q-72 -98 4 -102 Q76 -100 66 -38 Q6 -66 -60 -34Z','#f4eee0',7)+L('M-56 -54 Q0 -84 62 -68 M-48 -76 Q6 -96 52 -86 M-58 -38 Q4 -72 66 -48','#c3b79a',5);
 if(h==='bigturban')s+=P('M-72 -32 C-104 -92 -52 -138 6 -138 C66 -138 108 -94 78 -36 Q6 -70 -72 -32Z','#f7f2e6',7)+P('M-24 -132 Q6 -164 38 -132Z','#a8262f',6)+L('M-72 -60 Q-2 -112 80 -68 M-76 -84 Q-4 -132 74 -96 M-60 -40 Q4 -78 76 -46','#c7b896',6)+L('M40 -100 Q52 -150 80 -156',INK,9)+L('M40 -100 Q52 -150 80 -156','#f7f2e6',4)+E(38,-96,12,16,'#e2b84a',5)+E(38,-96,5,8,'#2f8f6f',0);
 return s}

const hand=(x,y,sk)=>C(x,y,15,sk,5.5)+L(`M${x+2} ${y-8} q10 2 9 11`,INK,3);
function man(o){
 const {x=960,y=900,s=1,dir=1,rot=0,lean=0,aL=[-14,10],aR=[14,10],lL=[-5,0],lR=[5,0],kind='sailor'}=o;
 const sk=o.skin||SKIN.tan,legL=62,hip=-118,sh=-208;
 const limb=(ox,oy,a,l1,l2)=>fk(ox,oy,a[0],a[1],l1,l2);
 const seg=(ox,oy,q,w,c)=>{const d=`M${ox} ${oy} L${q[0]} ${q[1]} L${q[2]} ${q[3]}`;return L(d,INK,w+11)+L(d,c,w)};
 const C0={officer:{top:'#1f2f5e',arm:'#1f2f5e',leg:'#e9e3d2',shoe:'#17131a'},sailor:{top:o.shirt||'#31558a',arm:o.shirt||'#31558a',leg:o.trou||'#e4ddc8',shoe:'#2a1c16'},pilot:{top:'#ece5d3',arm:'#ece5d3',leg:'#6a5236',shoe:'#3a241a'},guard:{top:'#f1ead8',arm:'#f1ead8',leg:o.trou||'#35507a',shoe:'#b98a3a'},townman:{top:'#f1ead8',arm:'#f1ead8',leg:'#d8ccb0',shoe:'#a8703a'},pasha:{top:'#1f6b52',arm:'#1f6b52',leg:'#8a2430',shoe:'#d9a53f'},woman:{top:o.wrap,arm:o.wrap,leg:o.wrap,shoe:'#8a5a3a'},child:{top:o.shirt,arm:o.shirt,leg:'#e4ddc8',shoe:'#a8703a'}}[kind];
 const leg=(a,ox)=>{const q=limb(ox,hip,a,56,60);const baggy=kind==='guard'||kind==='townman'||kind==='pasha';let g;
  if(baggy)g=L(`M${ox} ${hip} L${q[0]} ${q[1]}`,INK,55)+L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]}`,INK,29)+L(`M${ox} ${hip} L${q[0]} ${q[1]}`,C0.leg,44)+L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]}`,sk,18);
  else g=seg(ox,hip,q,kind==='sailor'?32:27,C0.leg)+(kind==='officer'?L(`M${(q[0]+q[2])/2} ${(q[1]+q[3])/2} L${q[2]} ${q[3]}`,'#17131a',29):'');
  return g+P(`M${q[2]-18} ${q[3]+2} q-2 -20 18 -18 q10 0 16 7 q24 2 24 16 q0 7 -8 7 h-44 q-8 0 -6 -12z`,C0.shoe,5.5)};
 const arm=(a,ox)=>{const q=limb(ox,sh,a,52,50);return{q,g:seg(ox,sh,q,25,C0.arm)+hand(q[2]+(q[2]-q[0])*.14,q[3]+(q[3]-q[1])*.14,sk)}};
 const A=arm(aL,-30),Bm=arm(aR,30);
 let g='';
 if(kind==='woman'){g+=E(-18,-4,18,9,'#8a5a3a',5)+E(22,-4,18,9,'#8a5a3a',5);
  g+=P('M-30 -232 C-66 -200 -66 -90 -74 -10 Q0 8 76 -10 C68 -90 68 -200 34 -232Z',o.wrap,7)+L('M-44 -180 Q-30 -90 -48 -12 M40 -170 Q20 -90 34 -8 M-20 -110 Q10 -80 46 -96','#b9b2a2',5)+L('M-72 -22 Q0 -4 74 -22',o.trim,8);
  g+=A.g+G(4,-270,1,P('M-62 -20 C-70 -92 -20 -100 8 -98 C52 -98 76 -66 70 -18 C68 30 86 60 74 86 Q4 100 -66 84 C-76 50 -60 20 -62 -20Z',o.wrap,7)+P('M-36 -20 C-36 -56 -12 -64 8 -64 C34 -64 48 -46 48 -16 C46 22 30 46 6 48 C-18 46 -34 20 -36 -20Z',sk,6)+[[-8,1],[26,.85]].map(([cx,k])=>o.face==='closed'?L(`M${cx-9} -10 q9 7 18 0`,INK,5):E(cx,-10,9*k,11,'#fff',4)+C(cx+2,-9,5*k,'#22140c',0)+L(`M${cx-10} -28 q10 -5 20 0`,'#2a1a12',5)).join('')+L('M16 -2 q8 12 -4 16','#8a5434',4)+(o.face==='shock'?E(10,28,7,9,'#6e2029',4):L('M0 26 q10 5 20 -1','#7a2a2a',5))+L('M-42 -36 Q8 -92 54 -30','#b9b2a2',4))+Bm.g;
 }else{
  if(!o.noLegs)g+=leg(lL,-18)+leg(lR,18);
  g+=A.g;
  const torso='M-44 -110 C-52 -150 -52 -200 -36 -222 Q0 -238 36 -222 C52 -200 52 -150 44 -110 Q0 -100 -44 -110Z';
  g+=P(torso,C0.top,7);
  if(kind==='officer'){g+=P('M-42 -122 L-62 -48 L-30 -56 L-20 -112Z','#1f2f5e',6)+P('M-6 -226 L20 -226 L28 -114 L-4 -114Z','#e9e3d2',5)+P('M-6 -226 L-28 -214 L-4 -150Z M20 -226 L42 -214 L28 -150Z','#8e2a30',5)+[-190,-168,-146,-126].map(v=>C(-10,v,4.5,'#e2b84a',2.5)+C(34,v,4.5,'#e2b84a',2.5)).join('')+L('M-10 -228 Q6 -218 24 -228','#e2b84a',8)+L('M-42 -116 Q0 -106 42 -116','#17131a',9);
   const ep=(a)=>P(`M${a-20} -224 h40 q6 10 -2 14 l-4 14 h-6 v-10 h-6 v12 h-6 v-12 h-6 v10 h-6 l-4 -14 q-6 -6 0 -14z`,'#e2b84a',5);if(o.epaul>1)g+=ep(-36);g+=ep(36)}
  if(kind==='sailor'){if(o.striped)g+=[-205,-182,-159,-136].map(v=>L(`M-43 ${v} Q0 ${v+8} 43 ${v}`,'#31558a',9)).join('');g+=P('M-14 -230 L4 -204 L24 -230Z',sk,5)+P('M-20 -228 L4 -198 L30 -228 L18 -222 L4 -208 L-8 -222Z','#1c1a20',4)+L('M4 -200 l-10 30 M4 -200 l8 28','#1c1a20',9)+L('M-42 -114 Q0 -104 42 -114','#7a4a2a',10)}
  if(kind==='pilot'){g+=[-206,-188,-170,-152,-134].map(v=>L(`M-44 ${v} Q0 ${v+8} 44 ${v}`,'#2b4f7a',7)).join('')+P('M-44 -112 C-52 -150 -50 -200 -34 -220 L-14 -226 L-8 -112Z M44 -112 C52 -150 50 -200 34 -220 L18 -226 L14 -112Z','#7a4a2a',6)+P('M-46 -130 Q0 -118 46 -130 L46 -108 Q0 -96 -46 -108Z','#b8313a',6)+P('M20 -108 l12 46 l14 -6 l-8 -44z','#b8313a',5)}
  if(kind==='guard'){g+=P('M-44 -112 C-52 -150 -50 -202 -34 -222 L-10 -228 Q-18 -170 -4 -130 L-6 -110Z M44 -112 C52 -150 50 -202 34 -222 L14 -228 Q22 -170 8 -130 L10 -110Z',o.vest,6)+L('M-12 -222 Q-20 -168 -8 -128 M16 -222 Q24 -168 12 -128','#e2b84a',5)+P('M-46 -136 Q0 -122 46 -136 L48 -108 Q0 -94 -48 -108Z','#d9a53f',6)+L('M-46 -122 Q0 -108 46 -122','#8a2430',6)+L('M24 -112 Q70 -84 74 -28',INK,17)+L('M24 -112 Q70 -84 74 -28','#5a3a26',8)+L('M22 -116 l-8 -16 M14 -110 l22 -12',INK,9)+L('M22 -116 l-8 -16 M14 -110 l22 -12','#e2b84a',4)}
  if(kind==='townman'){g+=P('M-44 -112 C-54 -160 -50 -210 -30 -224 C0 -190 30 -150 48 -108 L60 -52 L14 -58 Q-20 -84 -44 -112Z',o.wrap,6)+P('M20 -226 C50 -214 58 -160 48 -108 C36 -160 18 -196 -2 -214Z',o.wrap,5)+L('M-34 -200 Q4 -150 40 -74 M-40 -160 Q-10 -120 24 -68','#b9ab8a',4.5)}
  if(kind==='pasha'){g+=P('M-46 -224 C-70 -170 -78 -80 -84 -10 Q0 10 86 -10 C78 -80 70 -170 46 -224 Q0 -240 -46 -224Z','#1f6b52',7)+P('M-8 -228 L24 -228 L34 -6 L-18 -6Z','#f1e3c0',5)+L('M-8 -226 L-18 -6 M24 -226 L34 -6','#e2b84a',11)+L('M-80 -22 Q0 -4 82 -22','#e2b84a',10)+P('M-40 -142 Q4 -128 48 -142 L50 -118 Q4 -104 -42 -118Z','#a8262f',6)+[-200,-176,-100,-74,-48].map(v=>C(8,v,6,'#e2b84a',3)).join('')+L('M-48 -190 q14 16 2 34 M54 -190 q-14 16 -2 34','#e2b84a',5)}
  if(kind==='child')g+=L('M-42 -114 Q0 -104 42 -114','#7a4a2a',9);
  g+=G(4,-282,1,head(o),o.tilt||0)+Bm.g;
 }
 if(o.cuffs!==0&&kind==='officer')g+=[A,Bm].map(a=>L(`M${a.q[2]-(a.q[2]-a.q[0])*.12} ${a.q[3]-(a.q[3]-a.q[1])*.12} L${a.q[2]} ${a.q[3]}`,'#8e2a30',27,'style="stroke-linecap:butt"')).join('')+hand(A.q[2]+(A.q[2]-A.q[0])*.14,A.q[3]+(A.q[3]-A.q[1])*.14,sk)+hand(Bm.q[2]+(Bm.q[2]-Bm.q[0])*.14,Bm.q[3]+(Bm.q[3]-Bm.q[1])*.14,sk);
 if(o.hold){const q=(o.holdL?A:Bm).q,hx=q[2]+(q[2]-q[0])*.14,hy=q[3]+(q[3]-q[1])*.14;g+=G(hx,hy,1,o.hold)+hand(hx,hy,sk)}
 const H=a=>[x+dir*s*(a[2]*1.14-a[0]*.14),y+s*(a[3]*1.14-a[1]*.14)];man.L=H(A.q);man.R=H(Bm.q);
 return CHR(`<g transform="rotate(${lean})">${g}</g>`,{x,Y:y,s:s*(kind==='child'?.66:1),dir,rot,ft:0,q:0,k:o.outline!==0,sh:!!o.shadow&&!rot})}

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
