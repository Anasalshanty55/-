// آخر حارس في القلعة
const Z=(t,d,a,b)=>mv(span(t,0,d,x=>x),a,b);
const w=(n,i)=>WO[n-1][i];
const ppm=st=>pt(st)[3];                                   // pixels per metre at a stand
const H=(st,o={},h=1.35)=>kf({...at(st,h,{dx:o.dx,dy:o.dy}),...o});
const fy=(st,dy=0)=>pt(st)[1]+dy, sx=(st,dx=0)=>pt(st)[0]+dx;
// ---- identical enemy machine-soldier: no eyes, only a dark slit (the clue). origin feet, 400 tall at s=1
const helm=(x,y,s,o={})=>G(x,y,s,P('M-62 30 Q-70 -62 0 -74 Q70 -62 62 30 Q30 46 0 46 Q-30 46 -62 30Z',o.col||'#8d95a8',8)+P('M-10 -72 Q-4 -112 12 -110 Q10 -92 10 -72Z',o.plume||'#c8303c',6)+R(-42+(o.turn||0),-10,84,15,'#08060c',7,0)+L('M-62 14 Q0 30 62 14','#5a6276',7),o.r||0);
const foe=(x,y,s,o={})=>{const k=o.step!=null?Math.sin(o.step*6.283):0,up=Math.max(0,k)*34,up2=Math.max(0,-k)*34,c=o.c||'#9a2a36';
 return G(x,y,[s*(o.dir||1),s],E(0,0,88,13,'#000',0,'opacity=".3"')+R(-48,-132-up,34,132,'#2a2630',8,7)+R(14,-132-up2,34,132,'#2a2630',8,7)+L('M104 -20 L104 -395','#6a4426',13)+P('M104 -430 l-13 40 h26z','#aeb6c8',5)+
  P('M-68 -268 Q0 -290 68 -268 L60 -124 Q0 -106 -60 -124Z',c,8)+R(-62,-160,124,20,'#c9a23a',4,5)+P('M58 -262 Q104 -232 106 -180 L82 -176 Q78 -214 52 -224Z','#6a7286',7)+
  (o.noHelm?'':helm(0,-322,1,{turn:o.turn||0,plume:o.plume,col:o.col}))+C(-62,-196,58,'#6a7286',8)+C(-62,-196,38,c,5)+C(-62,-196,13,'#c9a23a',5),o.r||0,o.op??1)};
const squad=(n,x0,x1,y,s,o={})=>Array.from({length:n},(_,i)=>foe(x0+i*(x1-x0)/Math.max(1,n-1),y,s,o)).join('');
// ---- scarecrow in armour
const straw=(x,y,r0=0)=>G(x,y,1,Array.from({length:9},(_,i)=>L(`M0 0 L${Math.cos((i-4)*.24)*(46+rnd(i)*26)} ${Math.sin((i-4)*.24)*40}`,'#e8c254',7)).join(''),r0);
const scare=(x,y,s,o={})=>G(x,y,s,E(0,0,70,11,'#000',0,'opacity=".3"')+L('M0 0 V-300 M-130 -238 H130','#6a4426',20)+straw(-128,-238,180)+straw(128,-238)+P('M-60 -260 Q0 -280 60 -260 L52 -130 Q0 -112 -52 -130Z','#7a8296',8)+R(-54,-170,108,20,'#6a4426',4,5)+straw(-20,-126,90)+straw(22,-126,90)+
 C(0,-312,44,'#d9b45a',7)+L('M-24 -322 l16 16 m0 -16 l-16 16 M8 -322 l16 16 m0 -16 l-16 16 M-18 -288 q18 10 36 0',INK,6)+(o.noHelm?straw(0,-352,-90):helm(0,-336,.92,{col:'#9aa2b4',plume:'#2a5ad8'})),o.r||0);
const rope=(x1,y1,x2,y2,sag=30)=>L(`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2+sag} ${x2} ${y2}`,'#d9c08a',7);
const flame=(x,y,r,t)=>Array.from({length:14},(_,i)=>C(x+rnd(i)*r*.9-r*.45+i*r*.33,y-rnd(i+3)*r*.8+r*.4-i*r*.17+wob(t,3+rnd(i),9,i),r*(1-i/17),['#ff5a1a','#ff8a1a','#ffc22e'][i%3],0,`opacity="${.9-i/18}"`)).reverse().join('')+C(x,y,r*.62,'#ffe98a',0)+C(x,y,r*.34,'#fff',0);
const boomFx=(t,x,y,s=1)=>t<0||t>.8?'':Array.from({length:26},(_,i)=>{const a=rnd(i)*6.283,q=t*(420+rnd(i+1)*900)*s;return C(x+Math.cos(a)*q,y+Math.sin(a)*q*.7+t*t*500,(14+rnd(i+2)*34)*s*(1-t/.8),['#ffc22e','#ff6a1a','#6a5048'][i%3],0)}).join('')+C(x,y,(80+t*700)*s,'#ffd76a',0,`opacity="${Math.max(0,.7-t*2)}"`);
const debris=(n,t,x0,x1,y0,y1,col='#8a7a6a',v=700,sz=26)=>Array.from({length:n},(_,i)=>{const y=y0+((rnd(i+5)*(y1-y0)+t*v*(.6+rnd(i)))%(y1-y0)),r=8+rnd(i+2)*sz;return P(`M${x0+rnd(i)*(x1-x0)} ${y} l${r} ${-r*.5} l${r*.6} ${r*.7} l${-r} ${r*.6}z`,col,4)}).join('');
const dust=(x,y,k,n=14,s=1)=>Array.from({length:n},(_,i)=>C(x+(rnd(i)-.5)*520*s*(.5+k),y-rnd(i+4)*120*s*k,(30+rnd(i+8)*60)*s,'#c8b498',0,`opacity="${clamp((1-k)*.8)}"`)).join('');
const stick=(p,a)=>G(p[0],p[1],1,L('M0 0 L0 -92',INK,17)+L('M0 0 L0 -92','#c89458',10)+C(0,-98,19,'#f2e0bc',6),a);
// ---- horse, origin on the ground under its belly
const horse=(x,y,s,t,o={})=>{const g=o.still?0:t*3.2,leg=(px,ph,c)=>{const a=Math.sin((g+ph)*6.283)*34;return G(px,-190,1,L(`M0 0 L${a*1.2} 90 L${a*1.5+(a>0?-10:30)} 186`,INK,42)+L(`M0 0 L${a*1.2} 90 L${a*1.5+(a>0?-10:30)} 186`,c,30)+R(a*1.5+(a>0?-30:10),174,42,22,'#2a1c14',6,5))};
 return G(x,y+(o.still?0:-Math.abs(Math.sin(g*6.283))*26),s,leg(-120,.1,'#6a3a1e')+leg(110,.55,'#6a3a1e')+P('M-190 -250 Q-290 -250 -300 -120 Q-260 -190 -185 -190Z','#2a1810',8)+P('M-200 -240 Q-190 -310 -80 -300 L80 -296 Q140 -300 170 -360 L220 -430 Q250 -450 262 -410 L330 -352 Q340 -316 300 -316 L240 -340 L204 -236 Q180 -150 80 -150 L-120 -150 Q-200 -160 -200 -240Z','#8a4e28',9)+P('M222 -428 l4 -50 l30 44z','#8a4e28',8)+P('M175 -362 Q190 -440 236 -438 L196 -380 Q190 -330 150 -300Z','#2a1810',6)+C(268,-384,9,'#111',0)+P('M-60 -302 H80 L90 -200 H-70Z','#2a5ad8',8)+R(-60,-214,140,16,'#ffd76a',4,4)+leg(-90,.6,'#8a4e28')+leg(130,.05,'#8a4e28'))};
const commander=(x,y,s,o={})=>G(x,y,s,P('M-110 -300 Q-170 -150 -150 0 L150 0 Q170 -150 110 -300Z','#5a1220',9))+foe(x,y,s*1.04,{c:'#3a1030',col:'#d8a82e',plume:'#ff3a4a',noHelm:o.noHelm});
const gear=(x,y,r,a,c='#d8a82e')=>G(x,y,1,Array.from({length:10},(_,i)=>G(0,0,1,R(-r*.16,-r*1.28,r*.32,r*.4,c,4,4),i*36)).join('')+C(0,0,r,c,6)+C(0,0,r*.3,'#3a2a20',5),a);
const guts=(x,y,s,t)=>G(x,y,s,L('M-40 20 q-30 -90 10 -120 M30 20 q50 -60 20 -130 M0 10 l-6 -90','#c8ccd8',9)+gear(-26,-20,38,t*160)+gear(34,-52,26,-t*230,'#aab2c4')+C(-34,-112,9,'#ff4a4a',4)+C(48,-112,9,'#4ab0ff',4)+Array.from({length:6},(_,i)=>C(wob(t,5+i,30,i*.2),-90-rnd(i)*90,4+rnd(i)*5,'#ffe98a',0)).join(''));
const kid=(x,y,s,o={})=>boy({x,y:y-136*s,s,...o});

S[1]=(t,d)=>{const hit=.55,fx=lerp(2050,sx('k',260),clamp(t/hit)),Y=fy('k');
 const k=clamp((t-hit)/2.2),hx=sx('k')-k*430,hy=Y-Math.sin(Math.min(1,k*1.15)*3.14)*430-ppm('k')*.7;
 let c=push(t,960,560,1.05,3);if(t>2.1)c=push(t-2.1,800,520,1.45,5);
 return{w:plate('wall')+(t<hit?flame(fx,lerp(40,Y-200,clamp(t/hit)),90,t)+H('k',{dir:1,eyes:'wide',mouth:'gasp',aF:[120,20],aN:[-120,-20],hF:'open',hN:'open'}):
   boomFx(t-hit,sx('k',230),Y-190,1.3)+khttaf({x:hx,y:hy,s:at('k').s,rot:-k*620,eyes:'wide',mouth:'gasp',wind:1,aF:[140,30],aN:[-140,-30],hF:'open',hN:'open',lF:[50,-30],lN:[-40,-20]})+debris(14,t,sx('k',0),sx('k',560),Y-500,Y,'#9a7a60',520,30)),
  o:slam(t-hit,1330,330,'بوم!',{size:300,life:2.2})+impact(t,hit,sx('k',230),Y-190),c:{...c,...shk(t,hit,34,.5)}}};
S[2]=(t,d)=>{const up=span(t,.1,.9);
 if(t<w(2,3)-.2)return{w:plate('wall')+H('k',{dy:(1-up)*ppm('k')*.45,eyes:t<.7?'closed':'open',mouth:'none',aF:{pos:[60,-60],b:1},aN:[-20,20],lean:(1-up)*24}),c:push(t,sx('k'),640,1.6,5)};
 if(t<w(2,6))return{w:plate('wall')+H('k',{dir:1,eyes:'wide',mouth:'open',aN:{to:'chin'}}),o:ptag(t-w(2,4),1640,330,'العدو','١٠٠٠'),c:Z(t,d,[960,470,1.0],[960,560,1.18])};
 return{w:plate('wall',{sat:1.1})+squad(9,120,1800,1130,1.05,{step:t*.9}),o:ptag(9,1640,330,'العدو','١٠٠٠'),c:push(t,960,620,1.12,6)}};
S[3]=(t,d)=>{const turn=t<.8?1:-1;
 if(t<w(3,3)-.1)return{w:plate('yard')+H('k',{dir:turn,eyes:t<.8?'cool':'wide',mouth:t<.8?'none':'gasp',aF:[20,20]}),c:whip(push(t,sx('k'),640,1.3,7),t,d,{in:1})};
 if(t<w(3,5))return{w:plate('yard'),o:slam(t-w(3,3),960,420,'ولا أحد!',{size:230,col:'#8ab8ff',side:'#1a2a6a'}),c:{...push(t,960,560,1.1,6),...shk(t,w(3,3)+.14,14,.3)}};
 return{w:plate('yard')+H('k',{eyes:'sad',mouth:'frown',lean:6,aF:[6,8],aN:[-6,8]})+dust(1560,fy('gate',60),clamp((t-w(3,5))/3),10,.6),o:whisper(t-w(3,6),960,230,'هربوا بالليل')+ptag(t-w(3,9),300,340,'جيشك','١'),c:pull(t,w(3,5),d,[sx('k'),600,1.45],[960,540,1.02])}};
S[4]=(t,d)=>{const i=w(4,3)-.1;return{w:plate('armory')+H('k',{dir:1,eyes:t<i?'think':'wide',mouth:t<i?'none':'grin',aN:t<i?{to:'chin'}:[-150,-30],hN:t<i?'fist':'point',talk:t>i}),
 o:t>i?popIn(t-i,sx('k',60),250,C(0,0,70,'#ffe98a',8)+R(-28,58,56,44,'#8d95a8',8,7)+Array.from({length:8},(_,j)=>L(`M${Math.cos(j*.785)*96} ${Math.sin(j*.785)*96} L${Math.cos(j*.785)*132} ${Math.sin(j*.785)*132}`,'#ffe98a',11)).join(''),'spin'):'',c:whip(push(t,sx('k'),600,1.35,6),t,d,{in:1,y:1})}};
S[5]=(t,d)=>{const xs=[1180,1430,1680],Y=fy('r',80),s=ppm('r')*1.6/400;
 const up=i=>span(t,.2+i*.3,.75+i*.3,back),pull_=t>w(5,6)-.1,j=i=>pull_?wob(t,1.6,26,i*.33):0;
 let g=plate('armory')+xs.map((x,i)=>scare(x,Y+(1-up(i))*600+j(i),s,{r:j(i)*.2})).join('');
 g+=H('l',{dir:1,eyes:pull_?'happy':'cool',mouth:pull_?'grin':'smile',aF:pull_?{pos:[150,-150+wob(t,1.6,50)],b:1}:[60,50],aN:pull_?{pos:[120,-90-wob(t,1.6,50)],b:1}:[-30,40]});
 if(pull_){const h=khttaf.F;g+=xs.map((x,i)=>rope(h[0],h[1],x,Y+j(i)-s*240,-90-i*30)).join('')}
 const cl=t<w(5,3)?push(t,1430,Y-200,1.5,5):t<w(5,9)?push(t,960,590,1.06,3):push(t,sx('l',120),600,1.5,4);
 return{w:g,o:t>w(5,9)?sign(t-w(5,9),1430,250,'محرك العرايس',{size:74}):'',c:cl}};
S[6]=(t,d)=>{const beat=Math.abs(Math.sin(t*9)),n=t<w(6,3)-.1,x=n?lerp(-200,sx('k'),clamp(t/(w(6,3)-.1))):sx('k');
 const dr={dir:1,eyes:'angry',mouth:'grin',aF:{pos:[150,-110-beat*90],b:1},aN:{pos:[-150,-110-(1-beat)*90],b:1}};
 const notes=[0,1,2,3].map(i=>{const u=(t*1.6+i*.25)%1;return G((i%2?sx('d1'):sx('d2'))+wob(u,1,40),fy('d1')-260-u*300,1-u*.3,X(0,0,'دُم',90,'#ffd76a',{st:14}),(i%2?-10:10),1-u)}).join('');
 let g=plate('towers')+[260,1660].map((x,i)=>scare(x,fy('d1',-40),ppm('d1')*1.5/400,{r:wob(t,1.5,3,i*.5)})).join('');
 g+=n?kf({...at('k'),x,...run(t),eyes:'cool',wind:1}):H('k',dr)+stick(khttaf.F,50-beat*40)+stick(khttaf.N,-50+(1-beat)*40)+notes;
 return{w:g,c:n?push(t,960,590,1.04,4):{...push(t,sx('k'),600,1.3,6),...shk(t%.35,0,6,.2)}}};
S[7]=(t,d)=>{const k=w(7,6)-.1;
 if(t<w(7,3))return{w:plate('field',{ex:.8})+squad(7,200,1720,1040,.9,{step:t<.9?t:null}),o:sign(t-.1,960,330,'معسكر العدو',{size:80}),c:push(t,960,640,1.1,5)};
 if(t<k)return{w:plate('siege')+[...Array(9)].map((_,i)=>scare(250+i*178,fy('top',-4),ppm('top')*1.7/400,{r:wob(t,1.3,4,i*.13)})).join(''),o:ptag(t-w(7,4),1660,560,'على السور',arNum(Math.min(999,Math.floor((t-w(7,3))*520)))),c:push(t,960,fy('top',-20),1.55,6)};
 return{w:plate('field',{ex:.85})+foe(520,1330,2.3)+foe(1400,1330,2.3),o:write(t-k,960,250,'هذا جيش كامل!',{size:120,col:'#fff'}),c:push(t,960,640,1.02,8)}};
S[8]=(t,d)=>{const k=w(8,8)-.15,turn=t>k?lerp(0,26,span(t,k,k+.12)):0;
 let c=t<k?push(t,960,620,1.0,3):push(t-k,960,520,1.55,5);
 return{w:plate('camp',{ex:1.15})+squad(6,230,1690,1090,1.25,{turn}),o:t<k?whisper(t-w(8,4),960,200,'ولا واحد تكلم',{life:3}):glitch(t-w(8,11),960,200,'نفس اللحظة',{size:120}),c}};
S[9]=(t,d)=>{const h=w(9,4)-.1,k=clamp((t-h)/1.3),Y=fy('top',-6),s=ppm('top')*2.3/400,x=sx('top',-60),hx=x+k*620,hy=Y-336*s-Math.sin(k*2.6)*260+k*k*200;
 const wind=Array.from({length:9},(_,i)=>{const xx=((t*1500+i*330)%2600)-400,y=130+i*105;return L(`M${xx} ${y} q120 -40 230 0 t200 -10`,'#fff',7,'opacity=".65"')}).join('');
 let c=t<h?push(t,x,Y-210,1.5,4):push(t-h,x+150+k*120,Y-230,1.65,3);
 return{w:plate('siege')+scare(x-330,Y,s*.9,{r:wob(t,2,4)})+scare(x,Y,s,{noHelm:t>h,r:t>h?wob(t,3,7):wob(t,2,3)})+scare(x+330,Y,s*.9,{r:wob(t,2,4,.3)})+(t>h?helm(hx,hy,.92*s,{plume:'#2a5ad8',r:k*540}):'')+wind,o:t>w(9,1)&&t<h?whisper(t-w(9,1),960,260,'هبّة هوا'):'',c}};
S[10]=(t,d)=>({w:plate('siege')+scare(sx('top',-60),fy('top',-6),ppm('top')*2.3/400,{noHelm:1,r:wob(t,5,5)}),o:slam(t,1330,330,'انكشفت!',{size:200,col:'#ff5a4a',side:'#6a1220'}),c:{...punch(push(t,sx('top',-60),fy('top',-180),1.7,8),t,.14,sx('top',-60),fy('top',-190),2),...shk(t,.14,18,.3)}});
S[11]=(t,d)=>{const a=w(11,2)-.1,b=w(11,4)-.1;
 if(t<a)return{w:plate('siege')+H('k',{dir:-1,eyes:'wide',mouth:'gasp',aF:[110,40]}),o:ptag(t,1650,320,'السلالم','٣'),c:whip(push(t,960,590,1.05,7),t,d,{in:1})};
 if(t<b){const u=(t-a)*1.1;return{w:plate('siege',{sat:1.1})+[0,1,2].map(i=>{const k=(u+i*.37)%1,x=lerp(-100,1500,k),y=lerp(760,280,k)+Math.abs(k-.55)*520;return flame(x,y,44,t+i)}).join(''),c:{...push(t,960,540,1.1,6),...shk(t,a+.5,16,.35)}}}
 return{w:plate('field')+squad(8,100,1820,1010,.95,{step:(t-b)*1.4})+dust(960,1040,.3,18,1.6),o:write(t-w(11,6),960,230,'نفس الخطوة...',{size:104,col:'#fff'}),c:push(t,960,700,1.1,5)}};
S[12]=(t,d)=>{const sl=w(12,2)-.15,kk=w(12,5)-.15;
 if(t<sl)return{w:plate('siege')+rope(1100,-40,sx('top'),fy('top',-90),0)+kf({x:sx('top',-70),fy:fy('top'),s:ppm('top')*2.4/565,dir:1,eyes:'angry',mouth:'grin',aN:t<.5?[-170,-20]:[-60,30],lean:8})+(t>.5?boomFx(t-.5,sx('top',60),fy('top',-90),.35):''),c:{...push(t,sx('top'),fy('top',-90),1.8,5),...shk(t,.5,14,.25)}};
 if(t<kk){const k=span(t,sl,kk,x=>x),x=lerp(sx('top',-200),sx('k',120),k),y=lerp(fy('top',60),fy('k',-200),k);
  return{w:plate('siege')+L(`M${x-560} ${y-640} L${x+240} ${y+100}`,'#4a4e60',14,'stroke-dasharray="26 8"')+khttaf({x,y,s:at('k').s*1.15,rot:-10,eyes:'cool',mouth:'grin',wind:1,aF:{pos:[40,-260],b:1},aN:[-90,30],armsFront:1,lF:[40,-50],lN:[10,-60]})+speedLines(x,y,.5),c:Z(t,d,[960,560,1.1],[960,620,1.25])}}
 const n=[w(12,6),w(12,8),w(12,9)].filter(q=>t>q).length,lad=(i,x)=>{const a=i<n?span(t,[w(12,6),w(12,8),w(12,9)][i],[w(12,6),w(12,8),w(12,9)][i]+.6,q=>q*q)*(x<960?-78:78):0;return G(x,fy('k',30),1,L('M-44 0 V-640 M44 0 V-640','#8a5a34',20)+Array.from({length:11},(_,j)=>L(`M-44 ${-40-j*56} H44`,'#a8743e',13)).join('')+foe(0,-300,.55,{}),a)+(a&&Math.abs(a)>70?dust(x+(x<960?-500:500),fy('k',40),.35,10,.7):'')};
 return{w:plate('siege')+lad(0,520)+lad(1,960)+lad(2,1420)+kf({x:n<2?740:n<3?1190:1640,fy:fy('k',50),s:at('k').s,dir:n<2?-1:-1,eyes:'angry',mouth:'open',aF:[95,10],aN:[60,20],lF:[75,-10],lN:[-10,-12],lean:-12}),
  o:n?slam(t-[w(12,6),w(12,8),w(12,9)][n-1],1650,260,['١','٢','٣'][n-1],{size:240}):'',c:{...push(t,960,600,1.02,3),...shk(t%1,.02,10,.2)}}};
S[13]=(t,d)=>{const k=w(13,4)-.2,rg=[0,1,2].map(i=>{const u=((t*1.4+i/3)%1);return `<ellipse cx="${sx('k',200)}" cy="${fy('k',40)}" rx="${40+u*240}" ry="${12+u*60}" fill="none" stroke="#ffd76a" stroke-width="${9*(1-u)}" opacity="${t>k?1-u:0}"/>`}).join('');
 return{w:plate('yard',{ex:.9})+rg+khttaf({x:sx('k'),y:fy('k',-80),s:at('k').s,lean:62,tilt:-22,eyes:t>k?'wide':'think',aF:{to:[sx('k',190),fy('k',-10)]},aN:[-30,70],lF:[70,-120],lN:[-20,-100]}),o:t>k?write(t-k,1330,330,'خرررر... خرررر',{size:96,col:'#ffd76a',line:0}):'',c:{...push(t,sx('k',80),700,1.45,9),...(t>k?shk(t%.3,0,7,.3):{})}}};
S[14]=(t,d)=>{const go=w(14,4)-.1,ch=w(14,7)-.1;
 if(t<go)return{w:plate('tunnel',{ex:.6})+debris(10,t,500,1400,0,900,'#7a5030',400),o:sign(t-.2,960,300,'نفق!',{size:110,bg:'#5a3418'}),c:push(t,960,520,1.05,12)};
 if(t<ch)return{w:plate('tunnel')+kf({...at('k'),dir:1,...walk(t*.8),eyes:'wide',lean:12}),c:whip(push(t,sx('k'),640,1.25,7),t,d,{out:1})};
 const u=t-ch;return{w:plate('tunnel',{ex:1-.2*Math.abs(Math.sin(u*7))})+debris(34,t,100,1800,-100,fy('k'),'#8a5a34',900,44)+kf({x:sx('k')+wob(t,.7,70),fy:fy('k',20),s:at('k').s*1.05,...run(t),dir:-1,eyes:'wide',mouth:'open',wind:1})+dust(sx('k',420),fy('k',30),.3,16,1.3),o:speedLines(960,520,.35),c:{...push(u,960,600,1.08,3),sx:wob(t,7,13),sy:wob(t,11,9)}}};
S[15]=(t,d)=>{const j=span(t,.05,.7,back),x=lerp(sx('gate',-100),sx('k'),j);
 return{w:plate('yard')+E(sx('gate',-60),fy('k',0),190,46,'#08050a',6)+boomFx(t-.05,sx('gate',-60),fy('k',-20),.5)+dust(sx('gate',-60),fy('k'),clamp(t/1.6),22,1.2)+khttaf({x,y:fy('k',-215*at('k').s)-Math.sin(clamp(t/.7)*3.14)*260,s:at('k').s,eyes:t<1.6?'closed':'tired',mouth:t>w(15,3)?'frown':'none',lF:t<.7?[60,-70]:[9,-2],lN:t<.7?[-20,-60]:[-9,2],aF:t<.7?[130,30]:[20,20],aN:t<.7?[-130,-30]:[-20,20]})+(t>.8?Array.from({length:14},(_,i)=>C(x-90+rnd(i)*180,fy('k',-60)-rnd(i+3)*300,7+rnd(i+1)*12,'#8a6a4a',0)).join(''):''),c:{...push(t,sx('k'),650,1.3,6),...shk(t,.05,20,.4)}}};
S[16]=(t,d)=>{const k=w(16,3)-.1,x=lerp(250,sx('k'),clamp(t/2.4));
 if(t<k+.4)return{w:plate('camp')+kf({...at('k'),x,...walk(t*.7),dir:1,lean:24,eyes:'cool',look:[.8,0]}),o:sign(t-.3,960,260,'معسكرهم',{size:80,bg:'#1e3a34',edge:'#0a201c',col:'#c8ffe8'}),c:whip(push(t,960,600,1.05,5),t,d,{in:1})};
 return{w:plate('camp',{ex:1.1})+kf({...at('k'),dir:1,eyes:'angry',mouth:'smile',aN:[-100,-60]})+stick(khttaf.N,20)+flame(khttaf.N[0]+Math.sin(.35)*100,khttaf.N[1]-108,26,t),c:push(t,sx('k'),600,1.55,6)}};
S[17]=(t,d)=>{const a=w(17,5)-.1,b=w(17,8)-.1,c_=w(17,10)-.1,sq=w(17,12)-.2;
 const card=(at_,x,ic,lab)=>popIn(t-at_,x,300,R(-135,-135,270,270,'#10262c',34,9)+ic+L('M-92 -92 L92 92 M92 -92 L-92 92','#ff4a4a',20)+X(0,200,lab,64,'#fff',{st:14}),'drop');
 let c=t<a?push(t,960,560,1.25,5):t<sq?push(t-a,960,590,1.0,3):push(t-sq,1500,560,1.6,7);
 return{w:plate('camp',{ex:1.1})+squad(4,1120,1760,fy('r',120),ppm('r')*1.6/400,{})+H('k',{dir:1,eyes:t<a?'think':'wide',mouth:'none',aN:{to:'chin'}}),
  o:(t<sq?card(a,520,C(0,10,62,'#f2b632',9)+R(-70,30,140,30,'#8a5a34',10,7),'ما في أكل')+card(b,960,flame(0,20,46,t),'ولا نار')+card(c_,1400,X(0,30,'Zz',110,'#8ab8ff',{ltr:1}),'ولا نوم'):write(t-sq,620,330,'صرير... صرير',{size:110,col:'#9affe0'})),c}};
S[18]=(t,d)=>{const wv=w(18,4)-.2,no=w(18,7)-.1,Y=1360;
 if(t<no)return{w:plate('camp',{ex:1.2})+foe(1320,Y,2.5)+kf({x:600,fy:1090,s:1.45,dir:1,eyes:'wide',mouth:'none',aN:{to:[1020,470+(t>wv?wob(t,2.4,90):0)]},hN:'open',lean:8}),c:push(t,1000,600,1.05,4)};
 return{w:plate('camp',{ex:.8})+foe(960,1900,4.2),o:slam(t-no,1450,300,'ولا يرمش!',{size:150,col:'#9affe0',side:'#0a4a40'}),c:push(t-no,960,500,1.15,14)}};
S[19]=(t,d)=>{const b=w(19,1)-.1;return{w:plate('gate',{ex:t<b?.7:1.2})+(t>b?boomFx(t-b,sx('gate'),fy('gate',-180),1.5)+debris(30,t-b,400,1500,-200,1000,'#8a5a34',1100,48)+squad(6,640,1300,fy('gate',60),ppm('gate')*1.7/400,{step:t*1.6}):''),
 o:(t<b?sign(t,960,220,'الفجر',{size:100}):slam(t-b,960,330,'طاخ!',{size:260}))+impact(t,b,960,600),c:{...push(t,960,560,1.05,5),...shk(t,b,40,.6)}}};
S[20]=(t,d)=>{const sh=w(20,2)-.1,go=w(20,5)-.1;
 const ride=(x,y,s,mouth,sword)=>horse(x,y,s,t,{still:t<sh})+kf({x:x+6*s,fy:y-70*s-(t<sh?0:Math.abs(Math.sin(t*3.2*6.283))*26*s),s:s*1.0,noLegs:1,lean:t<go?0:14,eyes:'angry',mouth,wind:t>go?1:0,aF:sword?[140,10]:[70,60],aN:[70,40]})+(sword?G(khttaf.F[0],khttaf.F[1],s,P('M-9 0 L-9 -190 L0 -218 L9 -190 L9 0Z','#e8ecf8',6)+R(-34,-8,68,16,'#ffd76a',5,5),30+wob(t,2.4,26)):'')+P(`M${x-30*s} ${y-278*s} q${50*s} ${40*s} ${38*s} ${116*s}`,'none',46*s,'stroke="#1f1d25"');
 if(t<sh)return{w:plate('gate')+ride(sx('k'),fy('k',30),at('k').s*.95,'smile',false),c:push(t,sx('k'),600,1.3,6)};
 if(t<go)return{w:plate('gate')+ride(sx('k'),fy('k',30),at('k').s*.95,'gasp',true),o:slam(t-sh,1500,300,'يااااه!',{size:180}),c:{...push(t,sx('k'),520,1.75,6),...shk(t,sh,10,1)}};
 const scroll=(o,sp,y,s)=>[...Array(6)].map((_,i)=>{const x=((i*420+o-(t-go)*sp)%2520+2520)%2520-300;return foe(x,y,s,{dir:-1,r:x<900&&x>0?(900-x)*.07:0})}).join('');
 return{w:plate('field',{vb:0})+scroll(0,520,900,.7)+ride(820+wob(t,.6,60),1000,1.05,'open',true)+scroll(210,900,1190,1.15),o:speedLines(960,540,.3),c:{...push(t-go,960,600,1.05,3),sy:wob(t,6.4,6)}}};
S[21]=(t,d)=>{const f=w(21,1)-.1,st_=w(21,6)-.15,k=clamp((t-f)/1.8),tx=1380,ty=fy('k',-20);
 const tow=G(tx,ty,1,R(-130,-620,36,620,'#6a3a22',6,8)+R(94,-620,36,620,'#6a3a22',6,8)+L('M-112 -40 L112 -300 M112 -40 L-112 -300 M-112 -320 L112 -580 M112 -320 L-112 -580','#7a4a28',18)+R(-160,-330,320,30,'#8a5a34',6,8)+R(-170,-650,340,44,'#8a5a34',6,8)+P('M-190 -648 L0 -830 L190 -648Z','#8a2430',9),k*k*84);
 if(t<st_)return{w:plate('field')+tow+(k>.85?dust(tx+420,ty,clamp((k-.85)*2),30,2):'')+horse(lerp(700,330,clamp(t/st_)),fy('k',60),at('k').s*.8,t)+kf({x:lerp(700,330,clamp(t/st_))+5,fy:fy('k',60)-56*at('k').s,s:at('k').s*.8,noLegs:1,lean:16,eyes:'angry',wind:1,dir:-1}),o:t>f+1.5?slam(t-f-1.5,520,320,'انهار!',{size:170}):'',c:{...push(t,960,540,1.02,3),...shk(t,f+1.6,32,.6)}};
 return{w:plate('field')+commander(1350,fy('k',60),ppm('k')*2/400)+H('k',{dx:-40,dir:1,eyes:'angry',mouth:'smile',aF:[30,30],aN:[-30,30]}),o:sign(t-st_,1350,240,'القائد',{size:100,bg:'#5a1220',edge:'#2a0810'}),c:whip(push(t,1000,620,1.2,6),t,d,{in:1,dur:.25})}};
S[22]=(t,d)=>{const hit=w(22,2)-.05,x=lerp(sx('k'),1170,clamp((t-.1)/(hit-.1))),Y=fy('k',60);
 return{w:plate('field',{ex:t<hit?.75:1.1})+commander(1350,Y,ppm('k')*2/400)+khttaf({x,y:Y-215*at('k').s-Math.sin(clamp(t/hit)*2.2)*230,s:at('k').s*1.1,rot:t<hit?12:4,eyes:'angry',mouth:'open',wind:1,aF:{pos:[150,t<hit-.15?-330:-200],b:1},aN:[-120,-30],lF:[60,-70],lN:[-30,-60]})+boomFx(t-hit,1330,Y-ppm('k')*1.65,.8),o:dim(t<hit?.3*clamp(t/hit):0)+impact(t,hit,1330,Y-ppm('k')*1.65),c:{...push(t,1200,520,t<hit?1.35:1.7,8),...shk(t,hit,38,.5)}}};
S[23]=(t,d)=>{const e=w(23,2)-.15,f=w(23,5)-.1,k=clamp(t/1.6),s=2.6,x=960,Y=1420,hy=Y-322*s*1.04;
 if(t<e)return{w:plate('field',{ex:.8,sat:.7})+helm(lerp(900,1650,k),lerp(500,160,Math.sin(k*2.4)),2.2,{col:'#d8a82e',r:k*620}),o:speedLines(960,540,.3),c:push(t,960,520,1.05,4)};
 return{w:plate('field',{ex:.62,sat:.6})+commander(x,Y,s,{noHelm:1})+guts(x,hy+110,1.7,t),o:t>f?slam(t-f,960,930,'فاضية!',{size:200,col:'#fff',side:'#3a2a5a'}):'',c:{...push(t-e,960,560,1.0,7),...shk(t,f+.14,16,.3)}}};
S[24]=(t,d)=>{const b=w(24,3)-.1,c_=w(24,6)-.15,afraid=w(24,8)-.1;
 if(t<b)return{w:plate('field',{sat:.8})+[300,720,1140,1560].map((x,i)=>foe(x,1060,1.2,{noHelm:1})+guts(x,1060-322*1.2+40,.75,t+i)).join(''),o:glitch(t-w(24,2),960,200,'آلات!',{size:190}),c:push(t,960,640,1.1,6)};
 const kx=sx('boy'),ky=fy('boy'),s=ppm('boy')*1.2/360;
 const g=plate('command')+kid(kx,ky,s,{face:{eyes:t>afraid?'wide':'open',mouth:t>afraid?'wavy':'flat',brow:-1,sweat:t>afraid},aF:[120+wob(t,2,30),40],aN:[-120-wob(t,2,30),-40]})+[-300,-120,120,300].map((dx,i)=>rope(kx+(dx<0?-40:40)*s,ky-190*s,kx+dx*1.6,-40,wob(t,2,30,i*.2))).join('');
 return{w:g,o:t<c_?sign(t-b,500,300,'خيمة القيادة',{size:72,bg:'#5a1220',edge:'#2a0810'}):ptag(t-w(24,7),300,340,'القائد الحقيقي','٩'),c:t<c_?whip(push(t,960,590,1.02,4),t,d,{in:1}):push(t-c_,kx,ky-250*s,1.55,5)}};
S[25]=(t,d)=>{const a=w(25,3)-.1,b=w(25,6)-.1,kx=sx('boy'),ky=fy('boy'),s=ppm('boy')*1.2/360;
 const g=plate('command')+H('k',{dir:1,eyes:t>b?'wide':'open',mouth:t>b?'gasp':'none'})+kid(kx,ky,s,{dir:-1,face:{eyes:'sad',mouth:'open',brow:-1,talk:1,tear:1},aF:t>b?[130,20]:[30,30],aN:t>b?[-130,-20]:[-20,20]});
 return{w:g,o:t<b?write(t-a,960,210,'جيشي هرب...',{size:100,col:'#fff'}):slam(t-b,960,250,'حسبتكم ألف!',{size:150}),c:t<a?push(t,kx,ky-200*s,1.5,6):t<b?push(t-a,kx-60,ky-230*s,1.8,4):{...push(t-b,960,590,1.05,4),...shk(t,b+.14,12,.25)}}};
S[26]=(t,d)=>{const k=w(26,3)-.1;if(t<k)return{w:plate('command')+H('k',{eyes:'happy',mouth:'grin',talk:1,aN:[-60,-70],hN:'point'}),o:ptag(t-.1,1600,340,'العدد الحقيقي','١'),c:push(t,sx('k'),600,1.55,6)};
 const u=(t-k)*1.3;return{w:plate('towers')+[0,1,2,3,4].map(i=>{const q=Math.floor(u*1.4)%5;return kf({x:[350,1500,760,1200,960][i],fy:[900,860,800,930,880][i],s:.62,...run(t+i*.2),dir:i%2?-1:1,wind:1,eyes:'angry'})}).join(''),o:write(t-k,960,200,'في كل مكان!',{size:100,col:'#ffd76a'}),c:push(t-k,960,620,1.05,6)}};
S[27]=(t,d)=>{const lol=w(27,3)-.1,dr=w(27,5)-.1,kx=sx('boy'),ky=fy('boy'),s=ppm('boy')*1.2/360,lf=t>lol,q=Math.abs(wob(t,3,14)),fall=span(t,dr,dr+.45,x=>x*x);
 const g=plate('command')+kf({...at('k'),dy:0,dir:1,eyes:lf?'happy':'open',mouth:lf?'grin':'none',talk:lf?1:0,lean:lf?-6+wob(t,3,5):0,aF:t>dr?[50,20]:[20,20],aN:t>dr?[-60,20]:[-20,20]})
  +kid(kx,ky-(lf?q:0),s,{dir:-1,face:{eyes:lf?'happy':'open',mouth:lf?'grin':'flat'},aF:[30,30],aN:[-20,20]})
  +G(sx('k',150),lerp(fy('k',-250),fy('k',-12),fall),1,P('M-9 0 L-9 -170 L0 -196 L9 -170 L9 0Z','#e8ecf8',6)+R(-32,-8,64,16,'#ffd76a',5,5),fall*96)+G(kx-150,lerp(ky-200,ky-10,fall),.9,L('M0 0 V-150','#8a5a34',16)+C(0,-160,22,'#ff4a4a',6),-fall*82);
 return{w:g,o:t>lol&&t<dr?slam(t-lol,960,240,'ههههه!',{size:170}):'',c:{...push(t,960,600,t<lol?1.35:1.1,4),...shk(t,dr+.45,8,.2)}}};
S[28]=(t,d)=>{const g_=w(28,3)-.1,re=w(28,6)-.15;
 if(t<g_)return{w:plate('command',{ex:.85})+H('k',{eyes:'wide',mouth:'none',aF:[60,40],aN:[-60,40]})+kid(sx('boy'),fy('boy'),ppm('boy')*1.2/360,{dir:-1,face:{eyes:'wide',mouth:'O'}})+debris(14,t,300,1600,0,900,'#8a6a4a',300,14),o:glitch(t-w(28,1),960,220,'الأرض ترتج',{size:120}),c:{...push(t,960,600,1.15,4),sx:wob(t,9,12),sy:wob(t,13,9)}};
 if(t<re)return{w:plate('horizon')+dust(960,fy('far',-40),.25,34,2.6),c:{...push(t-g_,960,480,1.05,9),sy:wob(t,11,4)}};
 return{w:plate('horizon',{ex:1.05})+dust(960,fy('far',-20),.4,30,2.2)+squad(9,200,1720,fy('far',120),.42,{c:'#3a2a5a',step:t*1.2}),o:slam(t-re,960,290,'جيش حقيقي!',{size:180,col:'#fff',side:'#3a2a7a'}),c:{...push(t-re,960,520,1.22,7),...shk(t,re+.14,20,.35)}}};
S[29]=(t,d)=>{const lk=w(29,1)-.1,know=w(29,4)-.1,kx=sx('boy'),ky=fy('boy'),s=ppm('boy')*1.2/360;
 if(t<lk)return{w:plate('horizon')+H('k',{dir:1,eyes:'wide',look:[.8,0]})+kid(kx,ky,s,{face:{eyes:'wide',mouth:'flat'}}),c:push(t,sx('k'),ky-200,1.8,5)};
 const nod=t>know+.6?Math.max(0,wob(t,2,12)):0;
 return{w:plate('horizon')+H('k',{dir:1,eyes:t>know?'cool':'open',mouth:t>know?'smile':'none',tilt:nod})+kid(kx,ky+nod*.6,s,{dir:-1,face:{eyes:t>know?'happy':'open',mouth:t>know?'smirk':'flat'}}),o:t>know?whisper(t-know,960,230,'بدون كلام'):'',c:t<know?push(t-lk,kx,ky-180,1.85,4):push(t-know,(kx+sx('k'))/2,ky-190,1.45,5)}};
S[30]=(t,d)=>{const me=w(30,3)-.1,dr=w(30,6)-.1,beat=Math.abs(Math.sin(t*9));
 if(t<me)return{w:plate('command')+kid(sx('lev',-40),fy('boy'),ppm('boy')*1.25/360,{face:{eyes:'happy',mouth:'grin'},aF:[110+wob(t,4,45),40],aN:[-110+wob(t,4,45,.5),-40]})+gear(sx('lev',-420),420,90,t*200)+gear(sx('lev',420),380,70,-t*260),o:neon(t-.3,960,220,'الآلات شغالة',{size:110,col:'#4ad8ff'}),c:push(t,960,600,1.15,6)};
 if(t<dr){const Y=fy('top',-6),s=ppm('top')*2.3/400,j=i=>wob(t,2.2,34,i*.25);return{w:plate('siege')+[0,1,2,3,4].map(i=>scare(420+i*280,Y+j(i),s,{r:j(i)*.3})+rope(420+i*280,Y-240*s+j(i),960,1100,0)).join(''),c:push(t-me,960,Y-120,1.35,6)}}
 return{w:plate('towers')+H('k',{dx:0,dir:1,eyes:'happy',mouth:'grin',aF:{pos:[150,-110-beat*90],b:1},aN:{pos:[-150,-110-(1-beat)*90],b:1}})+stick(khttaf.F,50-beat*40)+stick(khttaf.N,-50+(1-beat)*40),o:slam((t-dr)%.7,[1500,420][Math.floor((t-dr)/.7)%2],280,'دُم!',{size:190}),c:{...push(t,960,600,1.15,6),...shk((t-dr)%.7,.14,12,.2)}}};
S[31]=(t,d)=>{const see=w(31,3)-.1,back_=w(31,6)-.1,line=plate('horizon')+dust(960,fy('far',-20),.4,26,2);
 if(t<see)return{w:line+squad(9,200,1720,fy('far',120),.42,{c:'#3a2a5a',step:t*1.2}),o:ptag(9,1650,330,'السور','٢'),c:push(t,960,520,1.3,4)};
 if(t<back_){const Y=fy('top',-6),s=ppm('top')*2.1/400;return{w:plate('siege')+[...Array(11)].map((_,i)=>i%2?foe(200+i*152,Y,s,{step:t*1.5}):scare(200+i*152,Y,s,{r:wob(t,1.6,6,i*.1)})).join(''),o:ptag(t-see,1650,620,'يشوفون',arNum(Math.min(2000,Math.floor((t-see)*1500)))),c:push(t-see,960,Y-110,1.4,7)}}
 const k=span(t,back_,d,x=>x);return{w:line+squad(9,200+k*700,1720+k*1100,fy('far',120-k*30),.42*(1-.35*k),{c:'#3a2a5a',step:t*2,dir:-1}),o:slam(t-w(31,7),960,280,'رجعوا!',{size:170,col:'#8aff9a',side:'#1a6a3a'}),c:push(t-back_,960,520,1.2,3)}};
S[32]=(t,d)=>{const two=w(32,6)-.1;const s=ppm('k')*1.35/565;
 return{w:plate('horizon',{ex:.92,tint:[1.08,.94,.86]})+H('k',{dir:1,eyes:t>two?'happy':'cool',mouth:'smile',aN:t>two?[-140,-20]:[-14,12],hN:t>two?'thumb':'fist'})+kid(sx('boy'),fy('boy'),ppm('boy')*1.2/360,{dir:-1,face:{eyes:'happy',mouth:'grin'},aF:t>two?[130,30]:[16,14]}),o:t>two?slam(t-two,960,250,'اثنين بس',{size:190,life:9}):'',c:pull(t,0,d,[960,760,1.6],[960,540,1.0])}};
// ---------- outro
const thumb=f=>P('M-58 -8 h30 v66 h-30z',f,7)+P('M-18 56 V-4 Q4 -24 4 -62 Q34 -66 28 -12 H52 Q68 -8 62 10 L50 46 Q46 58 32 58 H-4z',f,7);
const bellI=(f,a)=>G(0,-4,1,P('M-52 34 Q-36 22 -36 -8 Q-36 -50 0 -52 Q36 -50 36 -8 Q36 22 52 34Z',f,7)+C(0,48,13,f,7)+C(0,-60,9,f,6),a);
const tap=(t,at,x,y)=>{const u=t-at;if(u<-.5||u>.5)return'';const k=u<0?ease(1+u/.5):1-ease(u/.5);return G(x+40+(1-k)*260,y+40+(1-k)*200,1-.14*Math.max(0,1-Math.abs(u)*9),P('M0 0 L0 108 L28 84 L46 128 L70 118 L52 76 L88 74Z','#fff',8))};
const rg=(t,at,x,y)=>{const u=(t-at)/.6;return u>0&&u<1?C(x,y,70+u*170,'none',0,`stroke="#ffd76a" stroke-width="${16*(1-u)}" opacity="${1-u}"`):''};
S[33]=(t,d)=>({w:plate('roof')+H('k',{dir:1,eyes:t<w(33,3)?'happy':'cool',mouth:'grin',talk:1,aF:{pos:[132,-150],b:1},hF:'thumb',hrF:40,armsFront:1}),o:write(t-w(33,3),1250,330,'صرت من جيشنا!',{size:110,col:'#ffd76a'}),c:whip(push(t,sx('k',200),600,1.25,4),t,d,{in:1})});
const buttons=t=>{const L_=w(34,1),Sb=w(34,2),B=w(34,5),liked=t>L_,subd=t>Sb,bl=t>B;
 const pr=(at)=>{const u=t-at;return u>0&&u<.3?1-.14*Math.sin(u/.3*3.14):1},pop=at=>back(clamp((t-at)*3)),sw=bl?Math.sin((t-B)*17)*28*Math.exp(-(t-B)*1.3):0;
 return G(720,330,pop(.05)*pr(L_),C(0,0,108,liked?'#2a7af0':'#fff',10)+thumb(liked?'#fff':'#2a2440'))+G(1150,330,pop(.2)*pr(Sb),R(-200,-72,400,144,subd?'#5a5a66':'#e8202c',72,10)+X(0,22,subd?'تم الاشتراك':'اشتراك',subd?56:68,'#fff'))+G(1580,330,pop(.35)*pr(B),C(0,0,108,bl?'#ffc22e':'#fff',10)+bellI(bl?'#fff':'#2a2440',sw))+rg(t,L_,720,330)+rg(t,Sb,1150,330)+rg(t,B,1580,330)+tap(t,L_,720,330)+tap(t,Sb,1150,330)+tap(t,B,1580,330)};
S[34]=(t,d)=>({w:plate('roof')+H('k',{dir:1,eyes:'happy',mouth:'grin',talk:1,aF:t>w(34,1)?[110,20]:[30,30],hF:'point'}),o:buttons(t)+(t>w(34,6)?write(t-w(34,6),1150,590,'عشان توصلك الحكاية الجاية',{size:64,col:'#fff',pen:0,line:0}):''),c:push(t,960,590,1.04,2)});
S[35]=(t,d)=>({w:plate('roof')+H('k',{dir:1,eyes:'think',mouth:'smile',talk:1,aN:{to:'chin'}}),
 o:popIn(t-.15,1200,390,R(-520,-200,1040,400,'#fff8e8',56,11)+P('M-380 196 l-90 110 l200 -106z','#fff8e8',10)+X(0,-86,'سؤال لك في التعليقات',48,'#c8303c')+X(0,26,'لو كنت لحالك في القلعة،',68,'#1a1030')+X(0,128,'وش كنت بتسوي؟',80,'#1a1030'),'drop'),c:push(t,960,590,1.04,2)});
S[36]=(t,d)=>({w:plate('roof')+H('c',{eyes:'happy',mouth:'grin',talk:t<2.6,aN:[-150,-20],hN:'open'})+Array.from({length:40},(_,i)=>R(rnd(i)*1920,((rnd(i+1)*1200+t*180*(.5+rnd(i+2)))%1200)-60,14,24,['#ff6a5a','#ffd76a','#6ac8ff','#9cff9a'][i%4],3,0,`transform="rotate(${t*200*rnd(i)} ${rnd(i)*1920} 0)" opacity="${t>w(36,1)?.9:0}"`)).join(''),
 o:slam(t-w(36,0),960,200,'خطّاف',{size:200,life:99})+(t>w(36,1)?write(t-w(36,1),960,370,'كل سؤال وراه حكاية!',{size:96,col:'#fff'}):''),c:push(t,960,600,1.05,3)});
