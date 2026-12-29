// ---- shared kit for the full film: registration, characters, props, sets
let N=11,LV=0;const KEYS={},LEV={},AGE={};let AG=12;
const TINT=['#ffb347','#ffd27a','#c77dff','#8ee6c0','#ff9ec4','#ffa14a','#6fa8ff','#b08cff','#7fc8c0','#ffd45e','#ff7b7b','#9bb4d0','#c9a27a','#8a7fd6','#d4a5ff','#ffcf8a','#ffd76a'];
// A('first words', sub1, sub2, ...): sub-shots share the line equally (or set f.w for weights). sub(q,len,t,d) -> frame
const A=(key,...subs)=>{const n=++N,lv=LV,a=AG;KEYS[n]=key;LEV[n]=lv;S[n]=(t,d)=>{
 let use=subs;if(lv>0&&!KEEP.some(k=>key.startsWith(k))){const m=Math.max(1,Math.min(subs.length,Math.floor(d/MINSUB)));
  if(m<subs.length)use=Array.from({length:m},(_,j)=>subs[m==1?(LAST.some(k=>key.startsWith(k))?subs.length-1:0):Math.round(j*(subs.length-1)/(m-1))])}
 const ws=use.map(f=>f.w||1),tot=ws.reduce((x,y)=>x+y);let st=0,i=0;for(;i<use.length-1;i++){const l=d*ws[i]/tot;if(t<st+l)break;st+=l}
 const len=d*ws[i]/tot,q=t-st,r=use[i](q,len,t,d);
 if(!r.c)r.c=push(q,960,560,1.03,4);
 if(len>(lv?4.3:3.3)&&!r.hold&&q>len*.52)r.c={...r.c,z:(r.c.z||1)*1.16,x:lerp(r.c.x??960,r.fx??r.c.x??960,.8)};
 const tint=r.w?`<g style="mix-blend-mode:soft-light">${full(TINT[lv],.32)}</g>`:'';
 r.o=tint+(r.o||'')+(a?age(r.age??a,1):'');return r}};
// body pacing: an inner cut is kept only if each picture gets MINSUB seconds (the hook is left as approved)
const MINSUB=2.5;
// these lines need every beat (a counter flip, an impact, the reveal, a list the voice reads out)
const KEEP=['سرير مو','الممر، والباب','هالمرة الباب انفتح','الكيكة طارت','أنت تطفي','قلت: كل هذا','ركبت الزر','قرارك سهل','الدوا المر','سكرت باب','ومد يده','نادر فتح الباب، وشافها'];
// short lines where the last beat says it
const LAST=['المدرس يمد','ما طالعت','والمصعد طلع','تقول: حبيبي','ونادر طلع','ودق نادر'];
const AGEIS=a=>{AG=a};
// frame builders
const F=(w,o={})=>({w,...o});
const P2=(q,x,y,z,r=5,x2)=>push(q,x,y,z,r);
// ---- characters
const K=(x,o={})=>kf({x,fy:o.fy??995,s:o.s??1,...o});
const KB_=(o={},x=960,y=520,s=2.3)=>kb(x,y,s,o);
const gd=(x,o={})=>gf(guy,{x,fy:o.fy??995,s:o.s??1.7,top:'#6b7a4a',coat:'#8a5a3c',sleeve:'#8a5a3c',pants:'#4a4038',shoe:'#3a2c24',...o,acc:{glasses:'#c99a4b',gray:'#eceef4',beard:'#eceef4',browC:'#cfd2da',ph:1.1,...o.acc}});
const gdSit=(x,o={})=>gd(x,{...sit,seat:'arm',...o,fy:o.fy??995});
// the seat is sized to whoever sits on it: hips on the cushion, soles on the floor, one contact shadow
function seatFor(o,fy,H,s){const x=o.x??960,d=o.dir??1,sh=(cx,w)=>E(cx,fy+5,w*s,15*s,'#000',0,'opacity=".24"');
 if(o.sit=='floor')return sh(x+70*d*s,135);
 const k=o.seat||'stool',cx=x+18*d*s;
 return sh(x+45*d*s,140)+(k=='stool'?stool(cx,fy,H/130):k=='arm'?armchair(cx,fy,H/110,o.seatC):k=='step'?lit(R(cx-105*s,fy-H,210*s,H,'#8a7fb0',12,8)):'')}
const gdHead=(x,y,s,o={})=>gd(x,{fy:y+410*s/1.0,s,noLegs:1,...o});
const nd=(x,o={})=>gf(sal,{x,fy:o.fy??995,s:o.s??1.25,...o});
const ndTall=(x,o={})=>{const s=o.s??1.95;const g=gf(sal,{x,fy:o.fy??1000,...o,s});const h=guy.H;return g+L(`M${h[0]-24*s} ${h[1]+17*s} q${-9*s} ${-6*s} ${-15*s} ${-1*s} M${h[0]-19*s} ${h[1]+19*s} v${-7*s} M${h[0]-14*s} ${h[1]+17*s} q${9*s} ${-7*s} ${17*s} ${-2*s}`,'#2b1d18',3.5*s)};
const mm=(x,o={})=>gf(mum,{x,fy:o.fy??995,s:o.s??1.65,...o});
const dd=(x,o={})=>gf(dad,{x,fy:o.fy??995,s:o.s??1.75,...o});
const us=(x,o={})=>gf(guy,{x,fy:o.fy??995,s:o.s??1.55,top:'#c96a8a',skirt:'#a4506e',shoe:'#4a2a3a',...o,acc:{hijab:'#7fb8c9',glasses:'#6a4a38',browC:'#8a6a5a',ph:2.6,...o.acc}});
const teach=(x,o={})=>gf(guy,{x,fy:o.fy??995,s:o.s??1.9,top:'#3c4a6b',pants:'#2b2f3d',shoe:'#222',...o,acc:{glasses:'#222',tuft:'#222',tie:'#c93a44',...o.acc}});
const oldK=(x,o={})=>{const s=o.s??1.32;return khttaf(old({x,y:(o.fy??1010)-215*s,s,lean:13,tilt:-6,dir:-1,aN:[-34,-20],hN:'fist',...o}))+(o.nocane?'':cane())};
const F_=(eyes,mouth,x={})=>({face:{eyes,mouth,...x}});
const absent={eyes:'tired',mouth:'none'};  // the autopilot: heavy grey look
const grey=g=>`<g style="filter:grayscale(.85) brightness(.9)">${g}</g>`;
// ---- props
const mint=(x,y,s)=>G(x,y,s,P('M0 0 q-34 -10 -40 -46 q34 0 40 46z M0 0 q34 -18 34 -52 q-34 6 -34 52z','#3fae57',5)+L('M0 0 v18','#2f7a3a',6));
const glass=(x,y,s=1,o={})=>{const st=o.steam??1;return lit(G(x,y,s,E(0,6,70,16,'#e6e9f5',5)+P('M-42 -130 L-30 0 H30 L42 -130Z','#e8f4fb',7,'opacity=".8"')+P('M-37 -96 L-29 -5 H29 L37 -96Z','#c4762f',0)+(o.mint?mint(8,-92,.6):'')+L('M-28 -116 l9 92','#fff',6)))+(st?[0,1,2].map(i=>{const k=(T*.6+i/3)%1;return L(`M${x+(i-1)*18*s} ${y-(140+k*90)*s} q${18*s} ${-22*s} 0 ${-44*s} q${-18*s} ${-22*s} 0 ${-44*s}`,'#fff',7*s,`opacity="${Math.sin(k*Math.PI)*.8*st}"`)}).join(''):'')};
const kettle=(x,y,s=1,r=0,col='#c9cfe4')=>lit(G(x,y,s,P('M-70 0 Q-92 -100 0 -106 Q92 -100 70 0Z',col,7)+L('M60 -50 q60 -10 86 -64',INK,26)+L('M60 -50 q60 -10 86 -64',col,16)+L('M-40 -100 q40 -70 80 0',INK,14)+C(0,-112,12,'#6a4a38',5),r));
const can=(x,y,s=1,pour=0)=>kettle(x,y,s,pour*30,'#5bb4e8')+(pour?Array.from({length:6},(_,i)=>{const k=(T*2+i/6)%1;return C(x+150*s+k*30,y-90*s+k*170*s,6*s,'#9fd8ff',0)}).join(''):'');
const armchair=(x,y,s=1,c='#8a3f4a')=>lit(G(x,y,s,R(-150,-330,300,270,c,60,9)+R(-190,-170,70,170,c,30,9)+R(120,-170,70,170,c,30,9)+R(-140,-110,280,90,'#a6505c',24,8)+R(-160,-24,30,40,'#4a2a22',5,6)+R(130,-24,30,40,'#4a2a22',5,6)));
const stool=(x,y,s=1)=>lit(G(x,y,s,R(-90,-130,180,30,'#a06d46',8,7)+R(-70,-100,22,100,'#8a5a38',3,6)+R(48,-100,22,100,'#8a5a38',3,6)));
const sailor=(x,y,s=1,o={})=>G(x,y,s,(o.door!==0?R(40,-230,130,230,'#8a5a38',8,8)+R(58,-210,94,190,o.open?'#ffe9a8':'#a06d46',4,5)+C(66,-110,10,'#ffd76a',4):'')+C(-40,-170,38,'#f8efe4',7)+R(-84,-228,88,24,'#fff',10,6)+C(-52,-172,5,INK,0)+C(-26,-172,5,INK,0)+L(o.cry?'M-52 -150 q12 -10 24 0':'M-52 -154 q12 12 24 0',INK,5)+P('M-80 -128 H0 L12 -40 H-92Z','#fff',7)+L('M-72 -104 h64 M-78 -78 h76','#2f6fd0',11)+L('M-64 -40 v40 M-18 -40 v40',INK,13)+L(o.watch?'M-2 -112 l34 -22':o.lean?'M-4 -112 l52 -10':'M-4 -112 l30 24',INK,11)+(o.watch?C(36,-140,14,'#ffd76a',5):'')+(o.cry?C(-58,-156,6,'#6fc3ff',0)+C(-20,-156,6,'#6fc3ff',0):''));
const boat=(x,y,s=1)=>G(x,y+wob(T,.6,8),s,P('M-130 0 H130 L90 56 H-90Z','#a8693f',8)+L('M0 0 V-170',INK,10)+P('M8 -164 L110 -40 H8Z','#fff',7)+P('M-8 -140 L-90 -36 H-8Z','#ffd76a',7)+L('M-190 66 q35 -30 70 0 t70 0 t70 0 t70 0 t70 0 t70 0','#8fd3f7',11));
const cloud=(x,y,s,inner,k=1)=>G(x,y,s*back(cl(k)),[[-260,0,120],[-130,-90,150],[50,-100,170],[220,-40,140],[240,60,110],[50,90,170],[-150,70,150]].map(([a,b,r])=>C(a,b,r,'#eef6ff',7)).join('')+E(0,0,330,160,'#eef6ff',0)+inner);
const island=(x,y,s=1)=>G(x,y,s,E(0,50,190,50,'#f4d58a',7)+L('M20 40 q-24 -90 10 -170',INK,26)+L('M20 40 q-24 -90 10 -170','#a8713f',17)+[-150,-90,-20,40].map((a,i)=>P(`M30 -130 q${a*.3} -60 ${a*.9} ${-20+i*8} q${-a*.4} 6 ${-a*.9} ${20-i*8}z`,'#4aa446',6)).join(''));
const monkey=(x,y,s=1)=>G(x,y,s,C(-34,-70,16,'#a8713f',5)+C(34,-70,16,'#a8713f',5)+C(0,-66,38,'#8a5a38',6)+E(0,-56,26,22,'#e8cfa0',4)+C(-10,-70,5,INK,0)+C(10,-70,5,INK,0)+L('M-12 -50 q12 10 24 0',INK,5)+E(0,-6,30,36,'#8a5a38',6)+R(14,-24,54,40,'#fdf6e4',5,5)+L('M24 -12 h34 M24 0 h26',INK,4)+C(-46,0,20,'#6b4a2a',5));
const ant=(x,y,s=1)=>G(x+wob(T,.4,30),y,s,E(-26,0,20,15,'#241a18',4)+C(0,-2,12,'#241a18',4)+C(22,-6,14,'#241a18',4)+L('M-30 10 l-8 14 M-6 8 v18 M8 6 l10 16 M26 -18 l10 -14 M16 -18 l-2 -16',INK,5)+C(26,-9,3,'#fff',0));
const paper=(x,y,s,title,lines=[],o={})=>lit(G(x,y,s,R(-170,-220,340,440,'#fdf6e4',12,8)+X(0,-140,title,o.sz??54,o.tc??'#c93a44')+lines.map((l,i)=>X(0,-50+i*70,l,44,INK)).join('')+(o.star?G(0,130,1,P('M0 -56 L17 -18 L58 -16 L26 10 L38 50 L0 26 L-38 50 L-26 10 L-58 -16 L-17 -18Z','#ffd76a',7)):''),o.r??-4));
const phoneF=(inner,o={})=>{const id='p'+gid++,x=960,y=540,w=o.w??1180,h=o.h??700;return lit(R(x-w/2-34,y-h/2-34,w+68,h+68,'#15121f',60,10))+`<clipPath id="${id}"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="28"/></clipPath><g clip-path="url(#${id})">${R(x-w/2,y-h/2,w,h,o.bg??'#bfe6f7',0,0)}${inner}</g>`};
const thumb=(x,y,s=1)=>G(x,y,s,L('M0 0 L40 240',INK,130)+L('M0 0 L40 240','#09090d',112));
const cake=(x,y,s=1,o={})=>lit(G(x,y,s,E(0,6,180,30,'#e6e9f5',6)+R(-140,-120,280,120,'#f5b7c8',26,8)+P('M-140 -90 q35 50 70 0 q35 50 70 0 q35 50 70 0 q35 50 70 0 V-126 H-140Z','#fff4f8',6)+(o.ball?C(0,-160,44,'#fff',7)+P('M0 -178 l16 12 l-6 20 h-20 l-6 -20z',INK,0):Array.from({length:o.candles??0},(_,i)=>{const cx=-120+i*240/12;return R(cx-5,-170,10,46,'#5bb4e8',3,3)+(o.out?'':P(`M${cx} ${-198+wob(T,3,3,i)} q9 12 0 22 q-9 -10 0 -22z`,'#ffb83a',3))}).join('')),o.r??0));
const detective=(h)=>lit(G(h[0],h[1]-86,1,E(0,0,150,34,'#8a6a3a',8)+P('M-96 -6 Q-90 -104 0 -108 Q90 -104 96 -6Z','#a8854a',8)+R(-94,-30,188,26,'#5a3a26',4,6)));
const lens=(x,y,s=1)=>G(x,y,s,L('M46 46 l70 70',INK,34)+L('M46 46 l70 70','#8a5a38',22)+C(0,0,66,'#cfe9ff',14,'opacity=".55"'));
const ticket=(x,y,s=1,r=0)=>lit(G(x,y,s,R(-110,-56,220,112,'#fdf6e4',10,7)+X(0,-8,'مباراة',40,'#c93a44')+C(0,28,18,'#fff',5)+C(0,28,6,INK,0),r));
const btn=(x,y,s=1,glow=0)=>(glow?C(x,y,(74+wob(T,2,8))*s,'#ffd76a',0,`opacity="${.45*glow}"`):'')+lit(G(x,y,s,C(0,0,50,'#eef1fb',7)+C(0,0,37,glow?'#ffd76a':'#d8dcec',4)+X(0,17,'١٠',46,INK,{ltr:1})));
const palm=(x,y,s=1,inner='',old_=0)=>{const f=(d,w)=>L(d,INK,w+14)+L(d,'#23222f',w);return lit(G(x,y,s,f('M-120 40 L-430 130',150)+f('M60 -40 L250 -150',56)+f('M90 0 L300 -60',58)+f('M90 45 L300 30',56)+f('M70 85 L250 110',52)+f('M-90 -40 L-40 -180',62)+E(-20,30,160,120,'#23222f',9)+(old_?L('M-110 40 q70 40 160 10 M-80 90 q60 24 130 0','#8f8ba8',7):'')+inner))};
const bub=(x,y,w,h,inner,tail=1,k=1)=>bubble(x,y,w,h,inner,tail,cl(k));
const word=(x,y,s,txt='بعدين',k=1,col='#ffd76a')=>G(x,y,s*back(cl(k)),X(0,0,txt,120,col,{st:22}));
const drop=(x,y,s=1)=>G(x,y,s,P('M0 -26 Q22 8 0 20 Q-22 8 0 -26Z','#6fc3ff',5));
const tooth=(x,y)=>[0,1,2,3].map(i=>L(`M${x+Math.cos(i*1.57)*20} ${y+Math.sin(i*1.57)*20} l${Math.cos(i*1.57)*(30+wob(T,3,10))} ${Math.sin(i*1.57)*(30+wob(T,3,10))}`,'#fff',9)).join('');
const calRain=(q,n=14,sp=700,dir=1)=>Array.from({length:n},(_,i)=>{const y=((rnd(i)*1300+dir*q*(sp+rnd(i+2)*300))%1300+1300)%1300-110;return lit(G(80+rnd(i+5)*1760,y,.6+rnd(i+1)*.5,R(-55,-60,110,120,'#fdf6e4',8,5)+R(-55,-60,110,30,'#e2574c',6,4),(rnd(i+3)-.5)*70+q*90))}).join('');
const liftDoor=(x,open,fy=1000,glow=1)=>lit(R(x-190,fy-640,380,640,'#4c5372',14,10)+(glow?R(x-160,fy-610,320,610,'#ffd98a',0,0):R(x-160,fy-610,320,610,'#15121f',0,0))+[-1,1].map(a=>R(x+(a<0?-160:open*155),fy-610,160*(1-open)+5,610,'#aab2cc',2,6)).join('')+R(x-70,fy-700,140,52,'#15121f',8,6)+X(x,fy-662,'١٠',40,'#ffd76a',{ltr:1}));
const blueDoor=(x,fy=1000,open=0)=>lit(R(x-150,fy-570,300,570,'#d9c3a0',10,9)+R(x-126,fy-546,252,546,open?'#ffe2a0':'#2f6fd0',6,8)+(open?P(`M${x-126} ${fy-546} L${x-190} ${fy-500} V${fy+30} L${x-126} ${fy}Z`,'#2458ab',8):R(x-90,fy-500,180,190,'#2458ab',6,5)+R(x-90,fy-270,180,220,'#2458ab',6,5)+C(x+86,fy-270,16,'#ffd76a',5)+L(`M${x-108} ${fy-160} l34 -22 l-12 30`,'#9fc0ff',6)+G(x-40,fy-420,1,C(0,0,30,'#ffd76a',5)+X(0,13,'★',34,'#e2574c',{ltr:1}))));
// ---- sets
const LR=(o={})=>room({d:2.4,...o}),BD=()=>bedroomF(),KT=()=>kitchen(),LF=()=>setB('room',{k:'lift'}),TN=()=>setB('room',{k:'tenth'}),HL=()=>hall(),SH=()=>shop();
const ST_=()=>city({night:0})+road(),NT=()=>city({}),PK=()=>setB('city',{park:1,bare:1}),GD=()=>col('#20184a','#6a3a86'),SKY=()=>col('#3f7fd0','#cdeaff'),DK=()=>col('#0a0a1e','#22204a'),WARM=()=>col('#7a4a2a','#e8b46a'),STG=()=>col('#2a1840','#4a2a5a',{stage:1});
// grandpa's corner: his chair by the window, the small table and the tea
const corner=(o={})=>(o.no?armchair(560,995,1.05):gdSit(560,{aN:o.aN??[30,40],aF:o.aF,...F_(o.eyes??'happy',o.mouth??'smile'),tilt:o.tilt}))+stool(900,995,1.15)+(o.tea===0?'':glass(900,842,.85,{steam:o.steam??1,mint:o.mint}));
const steamShip=(x,y,k,o={})=>k>0?G(0,0,1,`<g opacity="${cl(k)}">`+boat(x,y,1)+sailor(x+240,y+50,.8,o)+'</g>'):'';
const floorY=995;
