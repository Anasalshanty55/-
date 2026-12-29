// S[n]=(t,d)=>({w:svg, l:light, c:camera})   t = seconds inside the shot, d its length. Shot n starts at ST[n-1] in tl.js
const Z=(t,d,a,b)=>mv(span(t,0,d,x=>x),a,b);
const WD=(n,i)=>WO[n-1][i];
const old=o=>({eyes:'tired',old:1,...o});
const age=(v,k=1)=>counter(1735,135,'العمر',v,k);
const cane=()=>{const h=khttaf.N;return L(`M${h[0]} ${h[1]-6} L${h[0]+34} 965`,INK,22)+L(`M${h[0]} ${h[1]-6} L${h[0]+34} 965`,'#a06d46',13)+L(`M${h[0]-26} ${h[1]-10} q14 -20 34 4`,INK,22)+L(`M${h[0]-26} ${h[1]-10} q14 -20 34 4`,'#a06d46',13)};
// ---- 1: the old man, already turned round
const doorLeaf=k=>{const w=lerp(760,90,k);return lit(P(`M0 -40 L${w} ${-40+k*90} L${w} ${1140-k*90} L0 1140Z`,'#2f6fd0',10)+P(`M${w*.14} 110 L${w*.84} ${120+k*50} V${470} L${w*.14} 460Z M${w*.14} 560 L${w*.84} 560 V${940-k*50} L${w*.14} 960Z`,'#2458ab',6)+C(w*.88,540,22*(1-k*.4),'#ffd76a',7))};
S[1]=(t,d)=>{const cut=WD(1,2)-.04;if(t<cut){const k=ease(cl(t/.42));const c=push(t,930,590,1.08,11);
  return{w:setB('room',{k:'tenth'})+khttaf(old({x:960,y:1010-215*1.32,s:1.32,lean:13,tilt:-6,dir:-1,eyes:t<.55?'tired':'wide',mouth:t<.55?'none':'small',aN:[-34,-20],hN:'fist'}))+cane(),
   c:{...c,...shk(t,.8,30,.4)},o:doorLeaf(k)+L(`M-60 1000 L${lerp(760,90,k)*.92+10} 610`,INK,108)+L(`M-60 1000 L${lerp(760,90,k)*.92+10} 610`,'#f3f4fb',92)+G(lerp(760,90,k)*.92+40,600,1.5,kHand(0,0,8,'open'))+impact(t,.8,960,540)}}
 const q=t-cut;return{w:setB('room',{k:'tenth'})+kb(960,545,3.5,old({lean:5,eyes:q<.45?'tired':'wide',mouth:q<.45?'none':'small'})),c:push(q,960,540,1.02,12),o:impact(t,.8,960,540)}};
// ---- 2: the mirror, then the age counter flies
const mirror=(x,y,inner)=>{const id='m'+gid++;return lit(E(x,y,268,378,'#c99a4b',10)+E(x,y,236,346,'#bfe6f7',8))+`<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="232" ry="342"/></clipPath><g clip-path="url(#${id})">${inner}${P(`M${x-190} ${y-60} L${x-60} ${y-300} h56 L${x-170} ${y+20}Z`,'#fff',0,'opacity=".45"')}</g>`};
S[2]=(t,d)=>{const cut=WD(2,4)-.05;if(t<cut)return{w:bedroomF()+mirror(1190,520,kf({x:1190,fy:850,s:.92,eyes:t<.5?'open':'wide',mouth:'smile',dir:-1,aN:[-130,-30],hN:'open'}))+khttaf(old({x:520,y:790,s:1.35,lean:14,eyes:'sad',mouth:'small',aF:[72,14],hF:'open'})),c:push(t,930,540,1.04,8)};
 const q=t-cut,v=Math.round(lerp(12,72,ease(cl((q-.12)/(d-cut-.3)))));
 return{w:col('#20184a','#6a3a86')+Array.from({length:14},(_,i)=>{const y=((rnd(i)*1300-q*(900+rnd(i+2)*500))%1300+1300)%1300-110;return lit(G(180+rnd(i+5)*1560,y,.8+rnd(i+1)*.5,R(-55,-60,110,120,'#fdf6e4',8,5)+R(-55,-60,110,30,'#e2574c',6,4),(rnd(i+3)-.5)*80+q*120))}).join('')+G(960,500,2.3+.12*Math.sin(q*30),counter(0,0,'العمر',v,1)),
  c:{...push(q,960,540,1,10),...shk(q,1.0,14,.3)},o:speedLines(960,500,.5*cl(q))}};
// ---- 3: the missing button
const panel=(x,y,s,glow=0)=>{let g=R(-230,-520,460,1040,'#c3c9dd',40,10)+R(-205,-495,410,990,'#9aa2bd',30,5);
 [8,9,6,7,4,5,2,3,0,1].forEach((n,i)=>{const bx=i%2?95:-95,by=-190+(i>>1)*150;g+=C(bx,by,62,'#eef1fb',8)+C(bx,by,48,n==9?'#ffd76a':'#d8dcec',4)+X(bx,by+24,n==0?'أ':arNum(n),62,INK,{ltr:1})});
 g+=C(0,-370,66,'#14101c',9)+C(0,-370,46,'#05030a',0)+L('M-106 -428 l50 30 M-112 -356 l48 -6 M70 -444 l-24 34 M112 -372 l-48 10 M88 -310 l-38 -28 M-80 -296 l34 -34 M-30 -462 l10 30 M34 -280 l-10 -32','#545b7a',8)+(glow?C(0,-370,30+wob(T,2,6),'#ffd76a',0,`opacity="${.55*glow}"`)+C(0,-370,10,'#fff3c4',0,`opacity="${glow}"`):'');
 return lit(G(x,y,s,g))};
S[3]=(t,d)=>{const cut=WD(3,2)-.05;const w=setB('room',{k:'lift'})+panel(960,590,.95,t>cut?cl((t-cut)*1.5):0);
 let c=push(t,960,545,.98,6);c=punch(c,t,cut,960,240,2.35);return{w:w+(t<cut?kf({x:470,fy:1010,s:.95,eyes:'think',mouth:'small',aF:[100,8],hF:'point',tilt:-12}):''),c}};
// ---- 4: one little jump
const cal=(x,y,s,r,n)=>lit(G(x,y,s,R(-150,-170,300,340,'#fdf6e4',22,9)+R(-150,-170,300,90,'#e2574c',18,7)+X(0,-105,'يوم',54,'#fff')+X(0,105,arNum(n),170,INK),r));
S[4]=(t,d)=>{const a=WD(4,4)-.55,b=WD(4,8)-.05;
 if(t<a){const q=ease(cl((t-.55)/(a-.6)));return{w:bedroomF()+kf({x:620,fy:990,s:1.0,eyes:t<.55?'wide':'cool',mouth:'smile',aN:t<.55?[-14,12]:[-120,-25],hN:'open'})+cal(lerp(1180,1760,q),lerp(520,-120,q),1,q*200,q>.02?2:1),c:whip(push(t,960,560,1.03,5),t,d,{in:1}),o:age(12,cl(t*3))}}
 if(t<b){const q=t-a,k=Math.floor(q*3.2)%2;return{w:bedroomF()+conf(q,26)+kf({x:960,fy:980-Math.abs(Math.sin(q*10))*70,s:1.08,eyes:'happy',mouth:'grin',lean:k?9:-9,aF:k?[150,30]:[60,70],aN:k?[-60,-70]:[-150,-30],hF:'open',hN:'open',lF:k?[34,-30]:[9,-2],lN:k?[-9,2]:[-34,30]}),c:push(q,960,600,1.12,6),o:age(12)}}
 const q=t-b;return{w:bedroomF()+conf(t,40)+kb(960,520,2.3,{eyes:'happy',mouth:'grin',aF:[112,28],aN:[-112,-28],hF:'thumb',hN:'thumb'}),c:punch(push(q,960,540,1,8),q,0,960,540,1.04),o:age(12)}};
// ---- 5: the exam flies away
const exam=(x,y,s,r,flap)=>lit(G(x,y,s,[-1,1].map(a=>G(a*95,-20,[a,1],P('M0 0 Q90 -130 210 -90 Q170 -60 190 -40 Q140 -30 150 0 Q90 0 0 40Z','#fff',7),-flap)).join('')+R(-100,-130,200,260,'#fdf6e4',10,8)+X(0,-70,'اختبار',46,'#c93a44')+X(0,-18,'رياضيات',38,INK)+[30,62,94].map(b=>L(`M-66 ${b} h132`,'#9aa2bd',7)).join(''),r));
S[5]=(t,d)=>{const cut=WD(5,5)-.1,fl=Math.sin(t*22)*34;
 if(t<cut){const q=cl(t/cut);return{w:room({})+exam(lerp(760,260,ease(q)),lerp(720,250,q)-Math.sin(q*3.14)*120,1.15-q*.35,-12+Math.sin(t*9)*10,fl)+kf({x:1150,fy:990,s:1.0,dir:-1,eyes:t<.6?'wide':'happy',mouth:t<.6?'gasp':'grin'}),c:whip(push(t,860,580,1.06,6),t,d,{in:1}),o:age(12)}}
 const q=t-cut,k=Math.floor(q*5)%2;return{w:room({})+exam(360-q*120,330-q*90,.55-q*.08,-18,fl)+kf({x:1100,fy:1180,s:1.55,dir:-1,eyes:'happy',mouth:'grin',aN:k?[-130,-50]:[-150,10],hN:'open',aF:[20,20]}),c:push(q,940,560,1.04,7),o:age(12)}};
// ---- 6: a month without medicine
const med=(x,y,s,r=0)=>lit(G(x,y,s,R(-95,-140,190,300,'#b5651d',34,10)+R(-55,-205,110,70,'#f4f5fb',14,8)+R(-72,-60,144,150,'#fdf6e4',10,6)+X(0,8,'دوا',62,'#c93a44')+X(0,66,'مر',44,INK)+L('M-70 -110 v60','#e8a35a',14),r));
S[6]=(t,d)=>{const cut=1.25;
 if(t<cut)return{w:kitchen()+desk(560,760,800,330)+med(960,645,1.15,Math.sin(t*14)*6*Math.exp(-t*3))+lit(G(1180,748,1,L('M-60 0 h90','#c9cfe4',16)+E(50,0,34,13,'#e6e9f5',6))),c:push(t,960,620,1.45,8),o:age(13,cl(t*3))};
 const q=t-cut;return{w:kitchen()+kf({x:960,fy:990,s:1.12,eyes:q<.25?'cool':'happy',mouth:'grin',aF:[112,30],aN:[-112,-30],hF:'fist',hN:'fist',dy:-Math.abs(Math.sin(q*8))*30})+med(1420,880,.5,95),c:punch(push(q,960,560,1,8),q,0,960,560,1.1),o:age(13)+speedLines(960,540,.35)}};
// ---- 7: the friend two heads taller
const tall=o=>{const g=guy({x:1180,y:1010-136*2.15,s:2.15,dir:-1,top:'#e0a02f',pants:'#4a4038',shoe:'#6b4a35',face:{eyes:'open',mouth:'flat',look:[.5,.7]},acc:{tuft:'#2b1d18'},...o});const h=guy.H;return g+L(`M${h[0]-48} ${h[1]+38} q-20 -14 -34 -2 M${h[0]-40} ${h[1]+42} v-16 M${h[0]-30} ${h[1]+38} q20 -16 36 -4`,'#2b1d18',8)};
S[7]=(t,d)=>{const w=city({night:0})+road()+kf({x:760,fy:1010,s:.78,eyes:t<.6?'open':'wide',mouth:t<1.3?'none':'gasp',tilt:t<.55?-6:-22,aN:t<1.3?[-14,12]:[-60,-60],hN:'open'})+tall({});
 const k=ease(cl((t-.75)/1.0));return{w,c:whip(mv(k,[880,800,1.55],[1030,430,1.45]),t,d,{in:1}),o:age(14,cl(t*3))}};
// ---- 8: the lift keeps counting, the plant goes through the roof
const plant=(x,y,k)=>{const h=lerp(70,1250,k),n=Math.round(2+k*16);let g=L(`M0 -110 C${-40*k} ${-110-h*.35} ${50*k} ${-110-h*.65} 0 ${-110-h}`,INK,20+70*k)+L(`M0 -110 C${-40*k} ${-110-h*.35} ${50*k} ${-110-h*.65} 0 ${-110-h}`,k>.45?'#8a5a38':'#4f9a45',11+60*k);
 for(let i=0;i<n;i++){const a=i%2?1:-1,f=(i+1)/n,ly=-110-h*f,sz=.55+k*1.7*(.5+rnd(i)*.5);g+=G(a*18*(1+k*2),ly,[a*sz,sz],P('M0 0 Q40 -70 130 -40 Q100 30 0 0Z',i%3?'#5cbf52':'#4aa446',6)+L('M8 -4 L100 -32','#2f7a3a',5),-10+wob(T,.6,6,i*.2))}
 return lit(G(x,y,1,g+P('M-80 -120 H80 L58 0 H-58Z','#d9734a',9)+R(-92,-138,184,36,'#e8865a',8,7)))};
S[8]=(t,d)=>{const cut=WD(8,5)-.1;
 if(t<cut){const n=1+Math.floor(t*t*7);const v=n<=9?n:Math.min(99,n);return{w:setB('room',{k:'lift'})+digi(960,250,1.6,'▲ '+arNum(v),'#ffd76a')+kf({x:960,fy:1010,s:1.0,eyes:t<1?'open':'wide',mouth:t<1?'none':'gasp',tilt:-14,aF:t<1?[16,14]:[115,30],aN:t<1?[-14,12]:[-115,-30],hF:'open',hN:'open'}),c:{...push(t,960,540,1,9),...shk(t,1.1,7,1.0)},o:age(14+Math.floor(t*t*6))+(t>1.1?speedLines(960,250,.45):'')}}
 const q=t-cut,L2=d-cut,k=q<1.1?lerp(0,.3,back(cl((q-.15)/.6))):lerp(.3,1,ease(cl((q-1.1)/.8)));
 return{w:hall()+plant(960,990,k)+kf({x:520,fy:1000,s:.9,eyes:'wide',mouth:'gasp',tilt:-10-k*14}),c:{...mv(ease(cl((q-1.1)/1.2)),[900,760,1.35],[930,460,.98]),...shk(q,1.7,22,.4)},o:age(q<1.1?41:58)+impact(q,1.7,960,180)}};
// ---- 9: an empty home
const chair=(x,y,s)=>lit(G(x,y,s,R(-120,-30,30,200,'#6a4a38',8,7)+R(90,-30,30,200,'#6a4a38',8,7)+P('M-150 -300 Q0 -370 150 -300 L165 -40 L185 110 Q130 80 100 125 Q50 85 0 130 Q-50 85 -100 125 Q-130 80 -185 110 L-165 -40Z','#dfe0ea',9)+L('M-80 -270 q-10 130 -40 340 M20 -310 q30 180 0 380 M100 -250 q0 130 40 300 M-150 -55 Q0 -20 150 -55','#a9abc0',7)));
const dryGlass=(x,y,s)=>lit(E(x,y+8,s*78,s*20,'#e6e9f5',6)+G(x,y,s,P('M-44 -140 L-32 0 H32 L44 -140Z','#d6e6f2',8,'opacity=".75"')+L('M-30 -30 q30 10 60 0 M-34 -62 q34 10 68 0','#a8713f',5)+L('M-30 -124 l10 90','#fff',8)));
S[9]=(t,d)=>{const cut=WD(9,4)-.05;const set=room({d:2.4});
 if(t<cut)return{w:set+chair(780,800,1.15)+table(1330,800)+dryGlass(1270,792,.8),c:push(t,960,600,1.02,7),o:age(72,cl(t*3))};
 const q=t-cut;return{w:set+chair(560,850,1.2)+table(1060,800)+dryGlass(1040,795,1.15)+motes(26,'#ffe9c0',12,.5),c:push(q,1030,720,2.05,9),o:age(72)}};
// ---- 10: silence, one dot
S[10]=(t,d)=>({w:'',c:{x:960,y:540,z:1},o:full('#030208')+motes(30,'#ffd76a',10,.25)+[0,1,2].map(i=>{const k=(t*.55+i/3)%1;return C(960,540,20+k*230,'none',0,`stroke="#ffd76a" stroke-width="4" opacity="${(1-k)*.4}"`)}).join('')+G(960,540,1+t*.8,dot(0,0,'#ffd76a',cl(t*1.6)))});
// ---- 11: the dot is the hole; pull back to the whole building
const mini=(i,x,y)=>[G(x,y,.34,cal(0,0,1,-6,1)),G(x,y,.36,exam(0,0,1,8,Math.sin(T*14)*30)),G(x,y,.34,med(0,0,1,10)),lit(C(x-18,y-18,22,'#0b0b10',5)+C(x-24,y-20,5,'#fff',0)+C(x-10,y-20,5,'#fff',0)+C(x+24,y-32,20,'#f8efe4',5)+L(`M${x+24} ${y-12} v44 M${x-18} ${y+6} v26`,'#e0a02f',17)),G(x,y+46,.16,plant(0,0,.4)),G(x,y,.26,chair(0,40,1))][i];
const tower9=(t)=>{let g=R(560,150,800,900,'#8a7fb0',14,10)+R(530,120,860,46,'#c99a5b',10,8);
 for(let f=0;f<9;f++){const y=178+f*92;for(let i=0;i<4;i++){const x=610+i*185;g+=R(x,y,140,70,(f*3+i)%4==1?'#2a2550':'#ffd98a',10,6)}g+=L(`M560 ${y+82} h800`,'#6a5f90',6)}
 g+=R(880,956,160,94,'#2f6fd0',8,8);
 const top=R(790,-30,340,150,'#3a2f66',16,10)+R(905,-10,110,130,'#2f6fd0',10,8)+C(994,58,9,'#ffd76a',3);
 const glow=C(960,45,260+wob(T,.8,18),'#ffd76a',0,'opacity=".16"')+C(960,45,170,'#ffd76a',0,'opacity=".2"');
 const lv=[[400,850],[1520,700],[400,550],[1520,400],[400,250],[1520,100]].map(([x,y],i)=>{const k=back(cl((t-1.0-i*.16)/.35));return k>0?L(`M${x} ${y} L${x<960?560:1360} ${y}`,'#ffd76a',8,`opacity="${cl(k)}"`)+G(x,y,k*1.6,R(-82,-58,164,116,'#fdf6e4',18,8))+(k>.8?G(x,y,1.6,mini(i,0,0)):''):''}).join('');
 return lit(g)+glow+lit(top)+lv};
S[11]=(t,d)=>{const cut=WD(11,2)-.05;
 if(t<cut){return{w:setB('room',{k:'lift'})+panel(960,590,.95,1),c:push(t,960,238,3.1,14),o:iris(t,0,.45,960,540)+(t<.3?dot(960,540,'#ffd76a',1-t/.3):'')}}
 const q=t-cut,k=ease(cl(q/1.6));
 return{w:city({})+tower9(q),c:mv(k,[960,60,2.6],[960,425,.78]),o:X(960,122,'ليش آخر دور ما له زر؟',76,'#ffd76a',{st:20,x:`opacity="${cl((q-.25)*3)}"`})}};
