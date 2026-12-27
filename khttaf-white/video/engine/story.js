// cast, props and sets of the wish-rain story
const SKIN='#f8efe4';
const rsh=(o={})=>{const s=o.s??1.35,q=guy({top:'#2f8fa8',pants:'#4a4038',shoe:'#b0482f',moon:0,...o,s,y:(o.fy??960)-136*s,acc:{tuft:'#6a4424',ph:1.3,...o.acc},face:{look:[.4,0],...o.face}});return q};
const jas=(o={})=>{const s=o.s??1.35,q=gf(mum,{top:'#e58aa0',skirt:'#c96a86',fy:960,...o,s,acc:{hijab:'#fff1d6',...o.acc}});const x=o.x??960,y=(o.fy??960)-136*s;return q+(o.noap?'':G(x,y,s,P('M-30 -86 H34 L44 70 Q4 82 -40 70Z','#fbfbff',5)+L('M-30 -86 L-18 -124 M34 -86 L22 -124','#fbfbff',7)+R(-16,-20,36,28,'#e9e9f5',6,4)))};
const rmom=(o={})=>gf(mom,{fy:960,s:1.35,...o});
const moh=(o={})=>gf(sal,{top:'#7d8a5a',fy:960,s:1.35,...o,acc:{gray:'#c9ccd4',mustache:'#b9bcc4',tuft:'#b9bcc4',...o.acc}});
const drv=(o={})=>gf(mgr,{top:'#3f6fb0',fy:960,s:1.35,...o,acc:{cap:'#2b4f88',...o.acc}});
const kido=(o={})=>gf(boy,{fy:960,s:1,...o});
const rkid=(o={})=>gf(boy,{fy:960,s:1,top:'#2f8fa8',...o,acc:{tuft:'#6a4424',...o.acc}});
const kk=(o={})=>kf({s:.64,fy:960,...o});              // little Khttaf
// Zaatar the rain frog: base centre (x,y)
function frog(x,y,s=1,o={}){const g='#63bf4e',gd='#4a9a3a',e=o.e||'open',blink=((T+1.3)%3.4)<.12&&e!=='wide';let m=o.m||'flat';if(o.talk)m=Math.sin(T*21)+Math.sin(T*12)>0?'open':'flat';
 const br=wob(T,.8,2.5);let q='';
 q+=E(0,4,96,14,'#000',0,'opacity=".18"');
 q+=E(-62,-18,40,24,gd,6)+E(62,-18,40,24,gd,6)+L('M-92 -6 l-22 6 M-80 -2 l-14 12 M92 -6 l22 6 M80 -2 l14 12',INK,6);
 q+=P(`M-70 -20 Q-92 ${-118-br} 0 ${-122-br} Q92 ${-118-br} 70 -20 Q40 8 0 4 Q-40 8 -70 -20Z`,g,7)+E(0,-36,44,30,'#d8f0a8',0);
 q+=C(-40,-122-br,34,g,7)+C(40,-122-br,34,g,7);
 for(const d of[-1,1]){const cx=d*40,cy=-124-br;if(e==='closed'||blink)q+=L(`M${cx-18} ${cy} q18 14 36 0`,INK,6);else if(e==='happy')q+=L(`M${cx-18} ${cy+6} q18 -24 36 0`,INK,6);else{q+=C(cx,cy,e==='wide'?26:22,'#fff',4)+C(cx+(o.look?.[0]??.4)*9,cy+(o.look?.[1]??0)*9,e==='wide'?7:10,INK,0);if(e==='angry'||e==='flat')q+=P(`M${cx-25} ${cy-4} Q${cx} ${cy-30} ${cx+25} ${cy-4} L${cx+23} ${cy+(e==='angry'?d*-10-2:-4)} L${cx-23} ${cy+(e==='angry'?d*10-2:-4)}Z`,g,4)}}
 q+={flat:L('M-30 -74 q30 6 60 0',INK,6),smile:L('M-32 -80 q32 26 64 0',INK,6),frown:L('M-28 -68 q28 -20 56 0',INK,6),open:E(0,-70,22,16,'#7a2230',5),O:E(0,-68,12,15,'#7a2230',5)}[m];
 if(o.cap!==false)q+=P(`M-34 ${-150-br} Q0 ${-196-br} 34 ${-150-br} Q0 ${-138-br} -34 ${-150-br}Z`,'#e2574c',5)+L(`M-20 ${-168-br} Q0 ${-176-br} 20 ${-168-br}`,'#fff',5)+C(0,-181-br,6,'#fff',4);
 if(o.towel!==false){const tx=o.wipe?-20:-60,ty=o.wipe?-140+wob(T,2,8):-78;q+=P(`M${tx-18} ${ty-14} L${tx+16} ${ty-18} L${tx+22} ${ty+40} L${tx-14} ${ty+44}Z`,'#fdfdff',5)+L(`M${tx-15} ${ty+26} L${tx+20} ${ty+22}`,'#3f7fe0',6)}
 if(o.arm)q+=L(`M50 -60 Q${90} -60 ${o.arm[0]} ${o.arm[1]}`,INK,20)+L(`M50 -60 Q90 -60 ${o.arm[0]} ${o.arm[1]}`,g,11);
 if(o.duck)q+=P('M-130 -20 Q-140 30 -60 34 H70 Q140 30 120 -34 Q70 -4 20 -14 Q-60 -26 -130 -20Z','#ffd23f',7)+C(128,-64,38,'#ffd23f',7)+P('M158 -66 L196 -56 L160 -44Z','#f08a2c',5)+C(136,-74,6,INK,0);
 return G(x,y+wob(T,.6,2),[s*(o.dir||1),s],q,o.r||0)}
// rain cloud with face-less grumpy body; drop to ground gy
function cloud(x,y,s=1,o={}){const c=o.c||'#8d99b8',k=o.k??1;let q='';
 if(o.rain!==0){const h=(o.len??360)/s;for(let i=0;i<14;i++){const p=(T*1.7+rnd(i+31))%1,xx=-105+i*16+rnd(i)*8;q+=L(`M${xx} ${30+p*h} l-3 26`,'#7fc4ff',7,`opacity="${.9-p*.35}"`)}}
 q+=P('M-130 30 Q-176 20 -156 -20 Q-150 -58 -100 -50 Q-80 -104 -16 -88 Q30 -124 76 -78 Q140 -86 140 -32 Q184 -6 140 30 Z',c,8)+P('M-130 30 Q-60 4 0 18 Q70 34 140 30 Z','#6f7b9c',0,'opacity=".6"');
 return G(x+wob(T,.3,7),y+wob(T,.45,5),s*k,q)}
// yellow patched umbrella: (x,y)=hand, canopy above
function umb(x,y,s=1,r=0,o={}){let q=L('M0 40 V-250 M0 40 q0 26 -22 20',INK,13)+L('M0 40 V-250 M0 40 q0 26 -22 20','#8a5a38',6);
 if(o.broken)q+=P('M-150 -176 Q-120 -268 0 -270 Q60 -270 90 -240 L44 -220 L76 -196 Q40 -214 0 -196 Q-40 -214 -72 -190 Q-110 -206 -150 -176Z','#f4c22f',7)+L('M90 -240 L150 -150 M44 -220 L120 -100 M0 -262 L60 -90',INK,6);
 else if(o.flip)q+=P('M-170 -300 Q-130 -190 0 -194 Q130 -190 170 -300 Q120 -276 86 -298 Q44 -272 0 -298 Q-44 -272 -86 -298 Q-120 -276 -170 -300Z','#f4c22f',7)+(o.fill||'');
 else q+=P('M-176 -186 Q-150 -318 0 -322 Q150 -318 176 -186 Q132 -212 88 -188 Q44 -214 0 -190 Q-44 -214 -88 -188 Q-132 -212 -176 -186Z','#f4c22f',8)+L('M0 -322 v-20',INK,9);
 const p=[[-96,-240,'#e8892c'],[52,-272,'#fbe08a'],[96,-226,'#d9a11f'],[-34,-288,'#e8892c'],[10,-228,'#fbe08a'],[-128,-212,'#d9a11f'],[132,-208,'#e8892c']];
 if(!o.flip&&!o.broken)q+=p.map(([a,b,c],i)=>G(a,b,1,R(-18,-14,36,28,c,4,3)+L('M-22 -6 h8 M14 6 h8 M-6 -18 v8',INK,2.5),i*17)).join('');
 return G(x,y,s,q,r)}
// Rashid with umbrella in his hand and his cloud above
function rashid(o={}){const s=o.s??1.35,x=o.x??960,fy=o.fy??1010,d=o.dir??1;o={...o,fy};const hold=o.umb!==false&&o.umb!=='broken';
 const q=rsh({...o,...(hold?{aN:o.aN||[35,125]}:{})});const H=guy.H,N=guy.N;let e='';
 if(o.umb!==false&&o.umb!=='broken'){const us=s*.92;e+=umb(N[0],N[1],us,(H[0]-N[0])/(230*us)*30,o.umbo||{})}
 if(o.umb==='broken')e+=umb(x+d*150*s,fy-20,s*.8,d*62,{broken:1});
 let w=o.wet===false?'':[0,1,2].map(i=>{const p=(T*1.3+i*.33)%1;return P(`M${H[0]+(i-1)*48*s} ${H[1]+10+p*90*s} q-9 15 0 19 q9 -4 0 -19z`,'#8fd3f7',3,`opacity="${1-p}"`)}).join('');
 const cl2=o.cloud===false?'':cloud(H[0]+(o.cx??0),o.cy??(H[1]-(hold?250:185)*s),s*(o.cs??.72),{len:o.len??(hold?70:120)*1,c:o.cc});
 rashid.H=H;rashid.N=N;return cl2+q+e+w}
// red two-seat bike "Lightning"; (x,y)=ground centre
function bk(x,y,s=1,o={}){const sp=o.spin??0,red='#e23b3b';const wheel=a=>C(a,-72,72,'none',13)+C(a,-72,60,'none',3)+[0,1,2].map(i=>L(`M${a-58} -72 h116`,'#8a8f9c',3,`transform="rotate(${sp*260+i*60} ${a} -72)"`)).join('')+C(a,-72,10,'#ccc',4);
 const fr='M-175 -72 L-95 -170 L-5 -76 L-175 -72 M-95 -170 L60 -170 L-5 -76 L60 -170 L150 -76 M60 -170 L130 -184 L175 -72';
 let q=wheel(-175)+wheel(175)+L(fr,INK,22)+L(fr,red,12)+L('M-95 -170 l-6 -28 M55 -170 l-6 -28 M130 -182 l10 -52 l34 -6',INK,12)+R(-132,-212,60,17,'#3a2a22',8,5)+R(18,-212,60,17,'#3a2a22',8,5)+C(156,-236,15,'#ffd76a',5)+C(-5,-76,20,'#8a8f9c',5)+L(`M-5 -76 l${Math.cos(sp*8)*30} ${Math.sin(sp*8)*30}`,INK,9)+P('M-20 -150 l22 4 l-14 18 l20 2 l-36 34 l10 -26 l-16 -2z','#ffd76a',4);
 if(o.glow)q=E(0,-110,290,170,'#ffd76a',0,'opacity=".22"')+q;
 return G(x,y,[s*(o.dir||1),s],q,o.r||0,o.op??1)}
const nbook=(x,y,s=1,r=0,o={})=>G(x,y,s,o.open?P('M-190 -120 Q-95 -150 0 -115 Q95 -150 190 -120 V110 Q95 80 0 118 Q-95 80 -190 110Z','#2f62c9',9)+P('M-170 -112 Q-90 -132 -4 -102 V100 Q-90 68 -170 94Z','#fffdf4',5)+P('M170 -112 Q90 -132 4 -102 V100 Q90 68 170 94Z','#fffdf4',5)+(o.blank?'':doodle(-88,-20,.55)+doodle(88,-10,.5,1)):R(-80,-100,160,200,'#2f62c9',14,9)+R(-80,-100,28,200,'#234a9c',8,4)+R(-30,-62,92,54,'#fffdf4',8,4)+doodle(16,-34,.22),r);
// child-like drawing: two stick boys and a bike
const doodle=(x,y,s=1,v=0,c='#2a2f55')=>G(x,y,s,v===1?C(-55,20,38,'none',0,`stroke="#e23b3b" stroke-width="9"`)+C(60,20,38,'none',0,`stroke="#e23b3b" stroke-width="9"`)+L('M-55 20 L-10 -30 L60 20 M-10 -30 h40','#e23b3b',9)+C(-6,-84,18,'none',0,`stroke="${c}" stroke-width="8"`)+L('M-6 -66 v34 M-90 -100 q90 -70 180 0 z',c,8):C(-45,-55,24,'none',0,`stroke="${c}" stroke-width="8"`)+L('M-45 -31 v54 l-18 36 M-45 23 l18 36 M-72 -8 h54',c,8)+C(48,-55,24,'none',0,`stroke="${c}" stroke-width="8"`)+L('M48 -31 v54 l-18 36 M48 23 l18 36 M20 -8 h56 M-18 -8 h38',c,8));
const paper=(x,y,s=1,inner='',r=0)=>G(x,y,s,R(-150,-105,300,210,'#fffdf4',10,7)+inner,r);
const tin=(x,y,s=1,o={})=>G(x,y,s,(o.open?P('M-120 -90 L-108 -178 L108 -178 L120 -90Z','#8fa0b4',7)+R(-110,-100,220,26,'#3a4250',4,5)+(o.boat?boat(0,-92,.55):''):R(-128,-112,256,36,'#a9b8cc',8,8))+R(-118,-80,236,80,'#8fa0b4',10,8)+R(-24,-92,48,34,'#d9b45a',5,5)+L('M-96 -40 h50 M50 -52 h44','#6f8096',7)+(o.dust?[...Array(9)].map((_,i)=>C(-100+i*25,-108+rnd(i)*12,7+rnd(i+2)*7,'#d8d0c0',0,'opacity=".7"')).join(''):''),o.r||0);
const boat=(x,y,s=1,r=0)=>G(x,y+wob(T,.55,4),s,P('M-110 -30 H110 L68 30 H-68Z','#3f8fe8',8)+P('M-58 -30 L2 -108 L12 -30Z','#77b8ff',7)+P('M12 -30 L2 -108 L62 -30Z','#2f6fcc',7)+L('M-90 -14 h56','#bfe0ff',6),r+wob(T,.4,3));
const sack=(x,y,s=1,r=0)=>G(x,y,s,P('M-100 0 Q-150 -130 -40 -170 L-55 -215 Q0 -195 55 -215 L40 -170 Q150 -130 100 0 Q0 24 -100 0Z','#c99a5b',9)+L('M-44 -170 Q0 -156 44 -170','#7a4a2d',14)+coin(0,-80,1.7)+coin(-40,-215,.8)+coin(30,-222,.9),r);
const coin=(x,y,s=1,r=0)=>G(x,y,s,C(0,0,28,'#ffd23f',5)+C(0,0,18,'none',0,'stroke="#d99a10" stroke-width="5"')+L('M-10 -12 q8 -8 18 -4','#fff5b8',5),r);
const SC=['#ff8fb0','#ffe08a','#8fe0c0','#b99cf5','#a86b45','#ffffff'];
const scoop=(x,y,s=1,i=0,r=0)=>G(x,y,s,P('M-34 6 Q-44 -46 0 -46 Q44 -46 34 6 q-8 16 -18 4 q-8 18 -20 6 q-12 12 -18 -4 q-10 8 -12 -10z',SC[i%6],5)+E(-12,-28,10,6,'#fff',0,'opacity=".7"'),r);
const cake=(x,y,s=1,r=0)=>G(x,y,s,R(-70,-60,140,80,'#f6c98a',12,7)+P('M-74 -40 Q-70 -84 0 -84 Q70 -84 74 -40 q-12 26 -26 4 q-12 22 -24 0 q-12 26 -28 0 q-12 22 -26 0 q-18 20 -30 -4z','#ff8fb0',6)+C(0,-98,17,'#e23b3b',5),r);
const donut=(x,y,s=1,r=0,i=0)=>G(x,y,s,C(0,0,70,'#e0a860',8)+C(0,0,58,SC[i%4],0)+C(0,0,22,'#8a5a38',6)+[...Array(9)].map((_,k)=>L(`M${Math.cos(k*.7)*40} ${Math.sin(k*.7)*40} l10 6`,['#fff','#2f62c9','#e23b3b'][k%3],6)).join(''),r);
const brocc=(x,y,s=1,r=0)=>G(x,y,s,R(-18,0,36,60,'#a8d878',12,6)+C(-36,-6,34,'#3f9a4a',6)+C(36,-6,34,'#3f9a4a',6)+C(0,-32,42,'#4aae55',6),r);
// things falling from the sky. kind: ice|sweets|coin
function fall(kind,n=34,sp=420,o={}){return Array.from({length:n},(_,i)=>{const y=((rnd(i+9)*1300+T*(sp+rnd(i)*160))%1300)-120,x=(o.x0??40)+rnd(i+2)*(o.w??1840)+Math.sin(T*2+i)*14,sz=(o.s??1)*(.6+rnd(i+5)*.6),r=T*(rnd(i)*160-80)+i*40;
 if(kind==='coin')return coin(x,y,sz,r);if(kind==='sweets')return i%3==0?cake(x,y,sz*.7,r*.3):i%3==1?donut(x,y,sz*.6,r,i):scoop(x,y,sz,i,r*.2);return scoop(x,y,sz,i,r*.2)}).join('')}
// heap covering the bottom, top edge around y
function pile(y,kind='ice',o={}){const n=16;let d=`M-60 1100 L-60 ${y}`;for(let i=0;i<n;i++)d+=` q65 ${-44-rnd(i)*40} 130 ${(rnd(i+1)-rnd(i))*14}`;d+=' L2040 1100Z';
 const c=kind==='coin'?'#f2bd2c':kind==='ice'?'#ffd9e4':'#f6c98a';let q=P(d,c,8);
 for(let i=0;i<46;i++){const x=rnd(i+40)*1900+10,yy=y+rnd(i+80)*(1060-y);q+=kind==='coin'?coin(x,yy,.9+rnd(i)*.5,i*33):kind==='sweets'&&i%4==0?donut(x,yy,.55,i*20,i):scoop(x,yy,.8+rnd(i)*.7,i,rnd(i)*40-20)}
 return q}
function water(y,o={}){const wv=(yy,a,ph)=>{let d=`M-200 ${yy}`;for(let i=-1;i<13;i++)d+=` q50 ${-a} 100 0 q50 ${a} 100 0`;return d+` L2400 1200 L-200 1200Z`};
 const k=(T*40)%200;return `<g transform="translate(${-k} 0)">${P(wv(y,26,0),o.c||'#3f86c9',6,`opacity="${o.op??.88}"`)}</g><g transform="translate(${k-200} 0)">${P(wv(y+70,20,1),o.c2||'#2f6cab',0,`opacity="${o.op??.88}"`)}</g>`+[...Array(12)].map((_,i)=>L(`M${rnd(i)*1800+Math.sin(T+i)*30} ${y+110+rnd(i+3)*(980-y)} h${60+rnd(i)*70}`,'#bfe4ff',7,'opacity=".6"')).join('')}
const hrain=(n=120,o=.55)=>Array.from({length:n},(_,i)=>{const y=((rnd(i+3)*1500+T*1900)%1500)-250,x=rnd(i)*2100-80;return L(`M${x} ${y} l-6 110`,'#a9cdf5',6,`opacity="${o}"`)}).join('');
const dim=(op=.3,c='#0d1438')=>R(-600,-600,3200,2400,c,0,0,`opacity="${op}"`);
const sun2=(x,y,r=110,o={})=>G(x,y,1,[...Array(12)].map((_,i)=>L(`M0 ${-r-24} v-44`,'#ffd23f',16,`transform="rotate(${i*30+T*8})"`)).join('')+C(0,0,r,'#ffd23f',9)+(o.face?C(-34,-10,10,INK,0)+C(34,-10,10,INK,0)+L('M-30 34 q30 18 60 0',INK,9):''));
const puff=(x,y,s=1,c='#fff')=>G(x+Math.sin(T*.2+x)*20,y,s,P('M-110 30 Q-150 -10 -90 -30 Q-70 -90 0 -66 Q60 -100 90 -30 Q150 -20 110 30Z',c,6));
// painted sky with far buildings (for flood and roofs)
function skyline(o={}){const g=o.grey?['#5d7090','#a9bdd4']:o.night?['#101848','#5a4a9c']:['#5cbcef','#ffe9c4'];let q=grad(g[0],g[1],f=>R(-400,-400,2720,1900,f,0,0));
 if(!o.grey&&!o.night)q+=sun2(1700,150,80)+puff(350,180,1)+puff(1180,120,.8);if(o.grey)q+=puff(300,230,1.6,'#76859f')+puff(900,180,2,'#6c7b96')+puff(1600,250,1.7,'#76859f');
 const C2=o.grey?['#8497b0','#778aa5']:['#f0a879','#8fc3cf','#f3cf7e','#e58a86','#b7a6db','#9fcf9f'];
 for(let i=0;i<12;i++){const x=-120+i*185,h=200+rnd(i+7)*230,hz=o.hz??760;q+=R(x,hz-h,170,h+500,C2[i%C2.length],6,6)+R(x-10,hz-h-20,190,26,'#f6efe0',6,5);for(let a=0;a<3;a++)for(let b=0;b<3;b++)q+=R(x+18+a*50,hz-h+34+b*66,32,42,o.grey?'#4f627f':'#bfe6f7',5,4)}
 return q}
const roof=(x,y,w=900,c='#c9705a')=>R(x-w/2,y,w,42,'#f6efe0',8,8)+R(x-w/2+24,y+42,w-48,700,c,0,8)+[0,1,2].map(i=>R(x-w/2+80+i*(w-240)/2,y+140,80,100,'#7cc9ef',6,7)).join('');
const bus=(x,y,s=1,o={})=>G(x,y,[s*(o.dir||1),s],R(-430,-330,860,280,'#e2474c',54,11)+R(-430,-150,860,30,'#f6efe0',0,0)+[0,1,2,3].map(i=>R(-390+i*150,-295,122,118,'#bfe6f7',16,7)).join('')+R(230,-295,150,240,o.open?'#ffe9a8':'#9fd0e8',14,8)+(o.open?'':L('M305 -290 v230',INK,6))+[-260,240].map(a=>C(a,-46,66,'#2a2430',9)+C(a,-46,26,'#c9ccd4',5)).join('')+R(400,-140,30,30,'#ffe08a',6,5)+(o.inner||''));
const suitcase=(x,y,s=1,r=0)=>G(x,y,s,L('M-30 -130 v-26 h60 v26',INK,13)+R(-100,-130,200,130,'#8a5a38',20,9)+R(-100,-92,200,18,'#6b432b',0,4)+R(-60,-130,20,130,'#c99a4b',0,4)+R(40,-130,20,130,'#c99a4b',0,4),r);
const station=(x=300,y=960)=>G(x,y,1,R(-12,-470,24,470,'#39405e',4,7)+R(-150,-560,300,110,'#2f62c9',18,9)+X(0,-485,'المحطة',62,'#fff'));
const bench=(x,y,s=1)=>G(x,y,s,R(-170,-110,340,30,'#a5663d',8,7)+R(-170,-200,340,54,'#a5663d',10,7)+R(-150,-80,22,80,'#39405e',4,6)+R(128,-80,22,80,'#39405e',4,6));
const cal=(x,y,s,day,o={})=>G(x,y,s,R(-160,-170,320,340,'#fffdf4',22,9)+R(-160,-170,320,90,'#e23b3b',22,9)+X(0,40,day,68,INK)+(o.mark?C(0,0,120+wob(T,1,5),'none',0,'stroke="#e23b3b" stroke-width="12"'):'')+(o.cross?L('M-110 -40 L110 130 M110 -40 L-110 130','#e23b3b',16):''),o.r||0);
const panel=(x,y,w,h,inner,k=1,r=0,bg='#ffe9c4')=>k<=0?'':G(x,y,back(k),R(-w/2-18,-h/2-18,w+36,h+36,'#fff',26,9)+R(-w/2,-h/2,w,h,bg,12,5)+inner,r);
const spark=(x,y,s=1,c='#ffd76a')=>G(x,y,s*(1+wob(T,1.6,.18,x*.01)),P('M0 -40 Q6 -8 40 0 Q6 8 0 40 Q-6 8 -40 0 Q-6 -8 0 -40Z',c,4));
const heart=(x,y,s=1,c='#e23b5a')=>G(x,y,s,P('M0 34 C-70 -8 -52 -66 0 -30 C52 -66 70 -8 0 34Z',c,7));
const qm=(x,y,s=1,c='#ffd76a',t='؟')=>G(x,y,s*(1+wob(T,1,.06)),X(0,0,t,190,c,{st:22}));
const bubble2=(x,y,w,h,inner,k=1)=>k<=0?'':G(x,y,back(k),C(-w*.42,h*.68,18,'#fff',6)+C(-w*.32,h*.55,28,'#fff',6)+E(0,0,w/2,h/2,'#fff',8)+inner);
const say=(x,y,t,k=1,sz=70,c=INK)=>k<=0?'':lab(x,clamp(y,285,880),t,clamp(k),sz);
const juice=(x,y,s=1)=>G(x,y,s,L('M8 -100 l20 -52',INK,12)+L('M8 -100 l20 -52','#e23b3b',6)+P('M-40 -100 H40 L28 0 H-28Z','#ffb23a',7)+R(-44,-108,88,16,'#fff',6,5)+C(0,-50,16,'#fff2a8',4));
const sleeve=(x,y,s=1,o={})=>G(x,y,s,P('M-1100 -60 Q-500 -190 240 -170 Q330 -10 250 170 Q-500 210 -1100 330Z','#eceff6',11)+P('M-1100 200 Q-500 110 250 120 L250 170 Q-500 210 -1100 330Z','#b3bcd3',0)+R(230,-166,90,334,'#dfe3ee',30,10)+[0,1,2,3].map(i=>L(`M${244+i*18} -150 v300`,'#aab2c8',5)).join('')+P('M318 -100 Q470 -130 520 -30 Q560 60 470 110 Q400 140 318 100Z','#2b2933',10)+(o.text===0?'':`<g opacity="${o.op??1}">`+X(-160,-46,'الغيمة مني.',112,'#2150c8')+X(-160,84,'خله يروح',112,'#2150c8')+'</g>')+(o.cover?P('M-520 -20 Q-430 -180 -120 -130 Q110 -140 150 -30 Q200 80 40 130 Q-160 170 -380 130 Q-560 120 -520 -20Z','#2b2933',10):''),o.r||0);
const tear=(x,y,k)=>{const p=k%1;return P(`M${x} ${y+p*130} q-18 28 0 36 q18 -8 0 -36z`,'#8fd3f7',5,`opacity="${1-p*.6}"`)};
const vign=(c='#ffb45a',op=.16)=>R(-600,-600,3200,2400,c,0,0,`opacity="${op}"`)+R(36,36,1848,1008,'none',48,0,'stroke="#fff6e0" stroke-width="26" opacity=".9"');
