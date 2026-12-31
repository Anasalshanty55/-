// last-floor v2: the hook (script lines 1-13 + 2 s hold). Times are seconds inside each shot.
const feet=o=>{const s=o.s??1,h=o.sit?140:215;return khttaf({...o,s,y:o.fy-h*s})},head_=(x,hy,s,o={})=>khttaf({...o,x,s,y:hy+246*s});
const pull=(t,a,b,p,q)=>mv(ease(clamp((t-a)/(b-a))),p,q);
const card=(t,x,y,w,h,bg='#fffaf0',edge='#e0a84a')=>t<0?'':G(x,y,.7+.3*spring(t),R(-w/2,-h/2,w,h,bg,34,0,'opacity=".94"')+R(-w/2+14,-h/2+14,w-28,h-28,'none',24,0,`stroke="${edge}" stroke-width="8"`));
const teacup=(x,y)=>G(x,y,1,P('M-24 -34 L-18 26 H18 L24 -34Z','#e8f4fb',5,'opacity=".85"')+P('M-20 -16 L-16 22 H16 L20 -16Z','#c4762f',0));
const absent={eyes:'tired',mouth:'none'},grey=g=>`<g style="filter:grayscale(.8) brightness(.92)">${g}</g>`;
const grandpa=o=>guy({top:'#6b7a4a',coat:'#8a5a3c',sleeve:'#8a5a3c',pants:'#4a4038',shoe:'#3a2c24',...o,acc:{glasses:'#c99a4b',gray:'#eceef4',beard:'#eceef4',browC:'#cfd2da',ph:1.1}});
const hop=(t,at,h=120,d=.5)=>{const k=(t-at)/d;return k>0&&k<1?-Math.sin(k*Math.PI)*h:0};
const page=(x,y,r,s=1,n='؟')=>G(x,y,s,R(-55,-68,110,136,'#fffaf0',12,6)+R(-55,-68,110,36,'#d8443c',12,6)+X(0,44,n,70,'#2a1a14'),r);
const bottle=(x,y,s=1)=>G(x,y,s,R(-22,-92,44,26,'#f4f5fb',6,6)+R(-42,-68,84,118,'#c4762f',18,7)+R(-34,-42,68,58,'#fffaf0',8,4)+X(0,-2,'دوا',34,'#d8343c'),-12);
const steam=(x,y,k=1)=>[0,1,2].map(i=>{const q=(T*.5+i/3)%1;return L(`M${x+(i-1)*14} ${y-q*90} q16 -22 0 -40 q-16 -20 0 -40`,'#fff',6,`opacity="${.55*(1-q)*k}"`)}).join('');
// 1 the old man, then "it is you"
S[1]=(t,d)=>{
 if(t<1.02){const turn=t>.45;return{w:plate('clocks',{bl:0})+feet({...at('old',1.45),...at('old',1.45),eyes:turn?'wide':'tired',old:1,dir:turn?-1:1,mouth:turn?'small':'none',lean:turn?0:8}),c:push(t,1080,690,1.3,9),o:motes(24,'#ffd98a',24,.5)}}
 const q=t-1.02;return{w:plate('clocks',{bl:6,ex:.8})+head_(700,560,2.5,{eyes:q<.45?'wide':'sad',old:1,mouth:'small',dir:1}),
  c:{...push(q,900,560,1.04,7),...shk(q,.14,18,.3)},o:slam(q,1500,480,'هو أنت!',{size:170})+impact(q,.02,760,560)}};
// 2 five minutes ago he was twelve
S[2]=(t,d)=>{plate('bedroom');const j=hop(t,.95,150,.55),q={...at('k',1.35,{dx:-60,dy:60})};
 if(t<.9)return{w:plate('bedroom')+feet({...q,eyes:'happy',mouth:'grin',aF:[150,20],aN:[-150,-20],hF:'open',hN:'open',dy:-Math.abs(Math.sin(t*7))*40}),c:push(t,1000,640,1.12,8)};
 return{w:plate('bedroom')+feet({...q,fy:q.fy,eyes:t>1.5?'happy':'open',mouth:t>1.5?'grin':'small',dy:j,aF:j?[130,40]:[30,40],hF:j?'open':'fist'}),c:punch(push(t,980,640,1.1,6),t,.9,930,690,1.32),o:ptag(t-1.05,260,250,'العمر','١٢')}};
// 3 a missing button
S[3]=(t,d)=>({w:plate('panel',{ex:1+.15*Math.sin(t*3)}),c:push(t,t<1.2?960:1000,t<1.2?520:460,t<1.2?1.06:1.22,t<1.2?5:9),o:glitch(t-.67,500,300,'زر ناقص',{size:170})+motes(16,'#ffd98a',20,.4)});
// 4 one small jump; one day; best game ever
S[4]=(t,d)=>{plate('lift');const lf={x:900,fy:1035,s:1.0};
 if(t<3.55){const crouch=t>.55&&t<.83,j=hop(t,.83,90,.75);return{w:plate('lift')+feet({...lf,x:900,dy:j,rot:0,eyes:j?'happy':'open',mouth:j?'grin':'smile',lean:crouch?14:0,lF:crouch?[40,-75]:j?[35,-60]:[9,-2],lN:crouch?[-20,-75]:j?[-30,-40]:[-9,2],aF:j?[150,20]:crouch?[50,40]:[16,14],aN:j?[-150,-20]:[-14,12],hF:j?'open':'fist',hN:j?'open':'fist'})+popIn(t-2.26,1340,470,G(0,0,1.7,R(-70,-68,140,136,'#fffaf0',12,6)+R(-70,-68,140,38,'#d8443c',12,6)+X(0,28,'يوم واحد',26,'#2a1a14')),'spin'),
   c:t<2.2?push(t,960,558,1.035,1.2):punch(push(t,960,556,1.04,1),t,2.2,1040,580,1.14),o:ring(t,1.5,900,900,'#ffd76a')}}
 const q=t-3.55;return{w:plate('kitchen')+feet({...at('k',1.35,{dx:330,dy:-30}),eyes:'happy',mouth:'grin',dy:-Math.abs(Math.sin(q*8))*70,rot:Math.sin(q*8)*7,aF:[120+40*Math.sin(q*8),40],aN:[-120+40*Math.sin(q*8),-40],hF:'open',hN:'open'}),c:push(q,880,660,1.14,9),o:card(q-.05,1430,230,620,200)+write(q-.05,1430,250,'أحلى لعبة!',{size:100,col:'#c4332c',dur:.3})+conf(q,30)}};
// 5 a whole week flew, and the maths exam with it
S[5]=(t,d)=>{plate('classroom');const fly=clamp((t-1.45)/2.2),px=lerp(1120,1760,ease(fly)),py=lerp(560,230,fly)+Math.sin(t*9)*30,paper=t>1.35?G(px,py,1,`<g transform="rotate(${Math.sin(t*7)*14})">`+[-1,1].map(s=>P(`M${s*52} -20 q${s*90} ${-70+Math.sin(t*22)*55} ${s*130} ${-8+Math.sin(t*22)*40} q${s*-40} 6 ${s*-70} 34 q${s*-30} -4 ${s*-60} 8z`,'#fff',5)).join('')+R(-55,-70,110,140,'#fffaf0',8,6)+X(0,-30,'اختبار',30,'#d8343c')+L('M-34 0 H34 M-34 22 H34 M-34 44 H18','#9ab0d0',5)+'</g>'):'';
 const h={...at('k',1.35,{dx:-760,dy:-60})};
 return{w:plate('classroom',{fg:0})+feet({...h,eyes:'happy',mouth:'grin',aF:[140,25+Math.sin(t*11)*30],hF:'open'})+paper+sign(t-.35,1180,330,'أسبوع كامل',{size:84,rope:330}),c:t<1.7?push(t,960,620,1.05,5):punch(push(t,960,600,1.1,5),t,1.7,1180,580,1.28),o:motes(14,'#fff',18,.3)}};
// 6 a month without the bitter medicine
S[6]=(t,d)=>{plate('bathroom');const q={...at('k',1.35,{dx:-120,dy:-120})},win=t>1.05;const k=feet({...q,eyes:win?'happy':'angry',mouth:win?'grin':'frown',aF:win?[155,15]:[70,30],aN:win?[-155,-15]:[-14,12],hF:win?'open':'fist',hN:win?'open':'fist',dy:win?hop(t,1.05,70,.4):0});
 return{w:plate('bathroom')+k+popIn(t-.12,1360,640,bottle(0,0,1.7),'drop'),c:push(t,1050,600,1.1,8),o:card(t-.08,400,300,400,230)+write(t-.08,400,330,'شهر!',{size:130,col:'#14605a',dur:.3})}};
// 7 a year: your friend is two heads taller
S[7]=(t,d)=>{plate('pitch');const h={...at('k',1.3,{dx:80})},g=atg('f',2.25,{dx:-70}),up=t>.9;
 return{w:plate('pitch')+gf(sal,{x:g.x,fy:g.fy,s:g.s*(.62+.38*spring(t-.15,1.5,6)),dir:-1,face:{eyes:'happy',mouth:up?'grin':'smile',look:[.4,.7]},aN:[up?110:14,40]})+feet({...h,eyes:up?'wide':'open',mouth:up?'gasp':'small',tilt:up?-20:0,look:[.3,-.8]}),
  c:t<1.1?pull(t,0,1.1,[760,655,1.3],[900,585,1.08]):push(t,900,585,1.1,5),o:slam(t-.28,1640,190,'سنة',{size:170,col:'#5bb4e8',side:'#1d4a7a'})}};
// 8 the lift never stops, and the plant breaks through the roof
S[8]=(t,d)=>{plate('lift');if(t<2.45){const n=Math.min(99,9+Math.floor(t*t*9));return{w:plate('lift',{ex:.85+.3*(Math.sin(t*19)>0)})+feet({x:760,fy:1035,s:1.0,eyes:'wide',mouth:'gasp',aF:[120,40],aN:[-120,-40],hF:'open',hN:'open',dy:Math.sin(t*31)*9})+G(1360,330,1,R(-150,-110,300,200,'#150c08',30,9)+X(0,30,arNum(n),130,'#ffb04a')+P('M-16 -122 L0 -140 L16 -122Z','#ffb04a',0)),c:{...push(t,960,556,1.04,2),...shk(t,.1,6,2.3)},o:speedLines(960,520,.5)}}
 const q=t-2.45,g=.55+1.25*ease(clamp(q/1.9));return{w:plate('stairwell'),b:[{n:'plates/web/stairtree_fg.png',x:965,y:560,s:g,r:q*7,d:3}],c:push(q,960,560,1.06,10),o:ring(q,.05,960,560,'#8ef08a')}};
// 9 you open your door and nobody is waiting
S[9]=(t,d)=>{plate('ruin');const walk_=clamp(t/1.3),h=at('k',1.35);return{w:plate('ruin',{ex:.9})+feet({...h,x:lerp(1500,1230,walk_),eyes:t<1.4?'open':'sad',mouth:t<1.4?'small':'none',...(t<1.3?{lF:[24*Math.sin(t*9),-20],lN:[-24*Math.sin(t*9),-20]}:{}),dir:-1}),c:pull(t,0,2.6,[1150,660,1.28],[960,560,1.02]),o:whisper(t-1.55,560,300,'ما أحد ينتظرك',{size:104,life:1.15})+motes(30,'#e8ffb0',14,.5)}};
// 10 silence
S[10]=(t,d)=>{const dk=clamp((t-.9)/1.2);return{w:plate('ruin',{ex:.75-.4*dk,sat:1-.7*dk}),c:push(t,800,640,1.2,7),o:dim(.55*dk)+(t>1.9?full('#05030f',clamp((t-1.9)/.3))+dot(960,540,'#ffd76a',clamp((t-1.9)/.3)):'')}};
// 11 why does the last floor have no button
S[11]=(t,d)=>({w:plate('tower'),c:pull(t,0,1.3,[960,230,1.3],[960,540,1.0]),o:iris(t,0,.55,960,200)+card(t-.89,390,370,660,330,'#14102e','#ff5a9a')+neon(t-.89,390,300,'ليش آخر دور',{size:112,col:'#ff5a9a'})+neon(t-1.3,390,470,'ما له زر؟',{size:132,col:'#ffd76a'})});
// 12 something waits for everyone in a hurry
S[12]=(t,d)=>{plate('deco');const h=at('k',1.35),k=clamp(t/2.3);return{w:plate('deco',{ex:t<.66?.45:1})+feet({...h,x:960,fy:lerp(1040,985,k),s:h.s*lerp(1.2,.92,k),eyes:'happy',mouth:'smile',lF:[22*Math.sin(t*10),-18],lN:[-22*Math.sin(t*10),-18]}),c:push(t,960,560,1.03,12),o:motes(20,'#ffc766',26,.5)}};
// 13 it takes the dearest thing while you laugh
S[13]=(t,d)=>{plate('balcony');
 if(t<2.18){plate('lift');const pages=[0,1,2,3,4,5,6,7].map(i=>{const k=(t*.75+i/8)%1,a=i*2.4;return page(lerp(760,1560,k)+Math.sin(a+t*3)*60,lerp(560+Math.sin(a)*260,500,k),k*300+i*40,1.1-k*.8,arNum(i+1))}).join('');
  return{w:plate('lift',{ex:.95})+pages+feet({x:620,fy:1035,s:1.0,eyes:'happy',mouth:'grin',aF:[96,30+Math.sin(t*9)*20],hF:'open',dy:-Math.abs(Math.sin(t*7))*24}),c:punch(push(t,960,556,1.04,1),t,1.1,860,590,1.14)}}
 plate('balcony');const q=t-2.18,g=atg('g',1.75),h=at('k',1.3,{dx:-40,dy:-10}),tap=q>1.7&&q<2.6?Math.max(0,Math.sin((q-1.7)*14))*14:0,glint=q>2.45&&q<2.8;
 return{w:plate('balcony',{fix:4})+guy({x:g.x+30,y:g.fy-70-77*g.s,s:g.s,...sit,top:'#6b7a4a',coat:'#8a5a3c',sleeve:'#8a5a3c',pants:'#4a4038',shoe:'#3a2c24',acc:{glasses:'#c99a4b',gray:'#eceef4',beard:'#eceef4',browC:'#cfd2da',ph:1.1},face:{eyes:'sad',mouth:q<1.2?'flat':'frown',brow:-1,look:[.7,.1]},tilt:4,aN:[22,48]})+steam(1037,760)+grey(feet({x:1400,fy:1050,s:.95,dir:-1,...absent,eyes:glint?'wide':'tired',sit:1,...sit,aF:[55,62],aN:[40,70-tap*1.6],hN:'point',armsFront:1})+teacup(1335,860-0))+(tap>6?L('M1292 826 l-22 -12 M1296 852 l-26 2 M1310 806 l-10 -24','#ffd76a',7):''),
  c:pull(q,0,2.9,[900,730,1.3],[960,610,1.12])}};
