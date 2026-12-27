// khttaf(o): the approved KHTTAF character. Origin = hip, faces +x. Needs lib.js. Reference: character-reference.webp
// o:{x,y,s,dir,rot,lean,tilt,aF,aN,hF,hN,lF,lN,eyes,mouth,talk,look,glasses,rim,wind,armsFront,noLegs}
// arms: [shoulder,elbow] | {to:[wx,wy]} | {pos:[bodyx,bodyy],b:1|-1}; hands: fist open thumb point; hr = extra hand rotation
// WHITE hoodie since 2026-12-27 (owner decision). HW/HS/HL/HK = hoodie base/shade/light/fold; TE/TD = black tee; BL/BH = shoes and drawstrings only
const KB='#09090d',KL='#5d5a74',BL='#1a5bea',BH='#5f97ff',HW='#eceff6',HS='#b3bcd3',HL='#fdfdff',HK='#6f7894',TE='#25232e',TD='#15131b';
function kEye(cx,cy,rx,ry,o={}){ // white shape cut by a sloping lid; o.cut 0..1 from top, o.sl slope deg
 const id='k'+gid++,cut=cy-ry+2*ry*(o.cut||0),q=o.sl||0;
 return `<clipPath id="${id}"><rect x="${cx-90}" y="${cut}" width="180" height="150" transform="rotate(${q} ${cx} ${cut})"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>${o.p?`<ellipse cx="${cx+o.p[0]*rx}" cy="${cy+o.p[1]*ry}" rx="9" ry="12" fill="${KB}"/>`:''}</g>`}
function kHead(o){
 const f=o.fx??22,y=4,a=f-42,b=f+46,e=o.eyes||'cool';let s=C(0,0,104,'#09090e',0)+P('M-88 -28 Q-70 -82 -14 -91 Q-58 -70 -76 -22Z','#2b2a38',0);
 const lk=o.look||null,bl=((T+.4)%3.3)<.1&&!['happy','closed','glasses'].includes(e);
 const arc=(cx,w,h)=>L(`M${cx-w} ${y+10} Q${cx} ${y+10-h} ${cx+w} ${y+10}`,'#fff',9);
 if(bl||e==='closed')s+=arc(a,27,-20)+arc(b,21,-20);
 else if(e==='happy')s+=arc(a,29,46)+arc(b,25,46);
 else if(e==='glasses')s+=P(`M-104 ${y-22} L${a-44} ${y-26} v8 L-102 ${y-12}Z`,'#8d8a99',2)+[[a,44],[b,34]].map(([c,w])=>P(`M${c-w} ${y-26} h${2*w} q2 54 -${w*.8} 56 h-${w*.5} q-${w*.72} -4 -${w*.7} -56z`,'#1d1b26',4.5).replace(INK,'#8d8a99')+P(`M${c-w*.25} ${y-22} h13 l-16 46 h-11z M${c+w*.25} ${y-22} h7 l-15 44 h-6z`,'#cfd3ea',0,'opacity=".85"')).join('')+L(`M${a+44} ${y-22} H${b-34}`,'#8d8a99',7);
 else{const m={cool:[[34,32,{cut:.36,sl:24}],[25,30,{cut:.36,sl:-20}]],angry:[[32,30,{cut:.46,sl:36}],[27,30,{cut:.46,sl:-34}]],wide:[[31,40],[25,38]],open:[[30,34,{cut:.06}],[24,32,{cut:.06}]],
   sad:[[33,30,{cut:.48,sl:-14}],[25,28,{cut:.48,sl:24}]],tired:[[33,30,{cut:.56,sl:2}],[26,28,{cut:.56,sl:-2}]],think:[[37,31,{cut:.42,sl:3,p:[.35,-.1]}],[23,34,{cut:.28,sl:-26,p:[.4,-.1]}]]}[e];
  s+=[a,b].map((c,i)=>kEye(c,y,m[i][0],m[i][1],{...m[i][2],...(lk?{p:lk}:{})})).join('')}
 let mo=o.mouth||'none';if(o.talk)mo=Math.sin(T*22)+Math.sin(T*13.7)>.1?'open':'small';const x=f+6,r='#f0475a';
 s+={none:'',grin:P(`M${x-26} ${y+48} Q${x+4} ${y+46} ${x+22} ${y+34} Q${x+26} ${y+72} ${x+4} ${y+74} Q${x-14} ${y+72} ${x-26} ${y+48}Z`,r,0),open:E(x,y+56,15,13,r,0),small:E(x,y+56,12,4,r,0),
  gasp:P(`M${x} ${y+38} q16 6 15 34 q-1 10 -15 10 q-16 0 -14 -10 q2 -28 14 -34z`,r,0),smile:L(`M${x-20} ${y+50} q20 18 40 -2`,'#fff',6),frown:L(`M${x-17} ${y+60} q17 -16 34 0`,'#fff',6)}[mo]||'';
 return s}
function kHand(x,y,ang,t='fist'){const ln=d=>L(d,KL,3);let g='';
 if(t==='open')g=L('M8 -10 L34 -20 M12 -2 L42 -4 M10 8 L38 12 M4 14 L24 26',INK,17)+L('M8 -10 L34 -20 M12 -2 L42 -4 M10 8 L38 12 M4 14 L24 26',KB,12);
 if(t==='point')g=L('M8 -8 L50 -10',INK,18)+L('M8 -8 L50 -10',KB,13);
 if(t==='thumb')g=L('M10 -8 L16 -46',INK,24)+L('M10 -8 L16 -46',KB,19)+ln('M3 -30 L5 -14');
 g+=P('M-16 -18 Q10 -30 28 -18 Q38 0 28 18 Q8 28 -16 18Z',KB,4);
 if(t!=='open')g+=ln('M8 -10 H27 M8 0 H31 M8 10 H28');else g+=ln('M2 -6 q8 6 6 14');
 return G(x,y,1,g,ang)}
function khttaf(o){
 const {x=960,y=720,s=1,dir=1,rot=0,lean=0,tilt:tl0=0,aF=[16,14],aN=[-14,12],lF=[9,-2],lN=[-9,2],dy=0,rim='#a9b8ff',wind=0}=o;
 const Y=y+dy+wob(T,.35,2,x*.01),c=Math.cos(rad(lean)),n=Math.sin(rad(lean)),cr=Math.cos(rad(rot)),sr=Math.sin(rad(rot));
 const inv=(wx,wy)=>{const a=(wx-x)/s*dir,b=(wy-Y)/s,p=a*cr+b*sr,q=-a*sr+b*cr;return[p*c+q*n,-p*n+q*c]};
 const toW=(px,py)=>{const u=px*c-py*n,v=px*n+py*c;return[x+dir*s*(u*cr-v*sr),Y+s*(u*sr+v*cr)]};
 const arm=(a,ox)=>a.to||a.pos?ik(ox,-122,...(a.pos||inv(...a.to)),78,70,a.b??-1):fk(ox,-126,a[0],a[1],78,70);
 const F=arm(aF,40),N=arm(aN,-42),J=ACT('k',[...F,...N,tl0],o.eyes||'cool',{fy:o.noLegs?0:y+215*s,s});if(!J){khttaf.F=toW(F[2],F[3]);khttaf.N=toW(N[2],N[3]);khttaf.H=toW(6,-246);return''}for(let i=0;i<4;i++){F[i]=J.v[i];N[i]=J.v[i+4]}const tilt=J.v[8];
 const dA=(q,ox,h,hr=0)=>{const an=Math.atan2(q[3]-q[1],q[2]-q[0]),wx=q[2]-Math.cos(an)*10,wy=q[3]-Math.sin(an)*10,d=`M${ox} -120 L${q[0]} ${q[1]} L${wx} ${wy}`;
  return kHand(q[2]+Math.cos(an)*12,q[3]+Math.sin(an)*12,an*180/Math.PI+hr,h)+L(d,INK,57)+L(d,HW,45)+L(d,HS,14,`transform="translate(${-5} 13)"`)+L(d,HL,7,`transform="translate(3 -12)" opacity=".9"`)+L(`M${wx-Math.cos(an)*13} ${wy-Math.sin(an)*13} L${wx} ${wy}`,HS,45,'style="stroke-linecap:butt"')+L(`M${wx-Math.cos(an)*14-Math.sin(an)*22} ${wy-Math.sin(an)*14+Math.cos(an)*22} L${wx-Math.cos(an)*14+Math.sin(an)*22} ${wy-Math.sin(an)*14-Math.cos(an)*22}`,INK,3.5)+L(`M${wx-Math.sin(an)*21} ${wy+Math.cos(an)*21} L${wx+Math.sin(an)*21} ${wy-Math.cos(an)*21}`,INK,5)+L(`M${q[0]-9} ${q[1]-10} q10 4 14 14`,HK,4)};
 const leg=(a,ox)=>{const q=fk(ox,0,a[0],a[1],84,78),an=Math.atan2(q[3]-q[1],q[2]-q[0]),d=`M${ox} 0 L${q[0]} ${q[1]} L${q[2]} ${q[3]}`,fr=(an*180/Math.PI-90)*.55+(o.foot||0),mx=(q[0]*.7+ox*.3),my=q[1]*.7;
  const shoe=P('M-26 -30 Q-34 8 -32 20 H60 Q64 0 42 -10 Q28 -22 14 -36Z',BL,5)+P('M30 -11 Q62 -6 60 14 H34 Q26 2 30 -11Z','#bcd3ff',4)+R(-35,14,98,15,'#f4f5fb',7,5)+L('M14 -24 l12 10 M24 -20 l10 8','#fff',5)+P('M-26 -30 Q-10 -40 12 -32 L10 -20 Q-8 -26 -28 -18Z',BH,4);
  return G(q[2]+2,q[3]+22,1.22,shoe,fr)+L(d,INK,68)+L(d,'#1f1d25',58)+L(`M${q[2]-24} ${q[3]-20} q22 14 46 0 M${q[2]-24} ${q[3]-4} q24 12 48 0 M${q[0]-20} ${q[1]-8} q14 12 32 6`,'#4a4757',3.5)+G(mx,my,1,P('M-30 -16 h30 v34 h-30z','#2a2832',3.5)+L('M-30 -4 h30','#4a4757',3),an*180/Math.PI-90)};
 const fl=wob(T,wind?1.4:.4,wind?14:3);
 let g='';const lg=o.noLegs?'':leg(lF,24)+leg(lN,-24);if(lg)g+=(o.legsFront?'':lg)+P('M-58 -20 H58 L54 26 Q0 40 -54 26Z','#1f1d25',0);
 let u='';
 if(wind)u+=P(`M-40 -160 Q-110 -170 ${-150-wind*50} ${-140+fl} L${-190-wind*60} ${-86+fl*1.6} Q-130 -96 -100 -78 Q-70 -80 -40 -110Z`,HW,6)+P(`M-60 -120 Q-110 -120 ${-170-wind*50} ${-92+fl*1.5} Q-120 -100 -96 -84 Q-70 -84 -44 -106Z`,HS,0)+L(`M-70 -136 Q-120 -134 ${-160-wind*55} ${-112+fl*1.3}`,HK,4);
 if(!o.armsFront)u+=dA(F,40,o.hF,o.hrF);
 u+=P('M-40 -150 H44 L50 14 Q6 26 -40 14Z',TE,5)+P('M18 -146 L50 -146 L54 14 Q36 22 20 16Z',TD,0);       // tee
 u+=P(`M-58 -146 Q-72 -60 -74 26 Q-36 44 ${2} 34 Q-2 -40 -8 -150Z`,HW,7)+P('M-60 -110 Q-70 -40 -70 23 Q-52 33 -36 34 Q-52 -30 -48 -110Z',HS,0)+P('M-70 14 Q-36 30 0 22 L2 32 Q-36 42 -72 25Z',HS,0)+L('M-70 13 Q-36 29 0 21',INK,3.5)+L('M-30 -14 q-14 14 -30 16 M-22 30 q-2 -20 -8 -34',HK,4); // near jacket flap
 u+=P(`M58 -146 Q72 -60 ${74+wind*10} 24 Q56 38 38 32 Q40 -50 28 -150Z`,HW,7)+P('M62 -110 Q70 -40 70 20 Q62 28 54 30 Q60 -40 52 -110Z',HS,0)+L(`M40 22 Q56 28 ${72+wind*9} 14`,INK,3.5)+L('M40 -4 q14 -6 20 -26',HK,4);
 u+=P('M-78 -128 Q-100 -168 -62 -178 Q0 -190 62 -178 Q98 -168 76 -130 Q58 -112 30 -124 L20 -150 H-4 L-10 -120 Q-50 -104 -78 -128Z',HW,7)+P('M-74 -130 Q-88 -150 -70 -158 Q-40 -140 -8 -134 L-11 -122 Q-50 -108 -74 -130Z',HS,0)+P('M22 -148 Q56 -140 78 -156 Q94 -148 76 -130 Q58 -112 30 -124Z',HS,0)+L('M-66 -166 Q-40 -140 -8 -138 M64 -166 Q48 -144 26 -140',INK,4.5);
 const sw=wob(T,.5,4);const ds=`M-12 -122 q${-2+sw*.3} 24 ${sw} 48 M32 -124 q2 22 ${2+sw} 40`;u+=L(ds,INK,12)+L(ds,BL,7)+[[-12+sw,-74],[34+sw,-84]].map(([a,b])=>R(a-5,b-2,10,15,HL,4,3.5)).join('');
 u+=P('M-20 -160 H36 L22 -136 Q8 -128 -6 -136Z',KB,0);
 const hd=G(6,-246,1,kHead(o),tilt);
 if(o.headBack)u=hd+u;else u+=hd;
 if(o.armsFront&&!o.legsFront)u+=dA(F,40,o.hF,o.hrF);
 const nr=dA(N,-42,o.hN,o.hrN);if(!o.legsFront)u+=nr;const rt=v=>`<g transform="rotate(${lean})">${v}</g>`;g+=rt(u)+(o.legsFront?lg+rt((o.armsFront?dA(F,40,o.hF,o.hrF):'')+nr):'');
 khttaf.F=toW(F[2],F[3]);khttaf.N=toW(N[2],N[3]);khttaf.H=toW(6,-246);
 return CHR(g,{x,Y,s,dir,rot,ft:215,q:J.q,rim,k:1,sh:!o.noLegs&&!rot&&!o.legsFront&&!wind&&s<1.45})}
