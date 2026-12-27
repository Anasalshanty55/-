// S1 = new white-hoodie design sheet, S2 = night street scene, S3 = day park contrast test
const card=(x,y,w,h,a,b,body,label,lc='#fff')=>{const id='cd'+gid++;const pill=R(x+w/2-92,y+h-62,184,54,INK,27,0);return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30"/></clipPath></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="url(#${id}g)"/><g clip-path="url(#${id})">${body}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="none" stroke="#fff" stroke-width="7"/>`+pill+X(x+w/2,y+h-22,label,34,lc)};
const CW=348,CH_=478,cx=i=>770+(i%3)*372,cy=i=>44+Math.floor(i/3)*514;
const bust=(i,o,dx=0)=>kb(cx(i)+CW/2+dx,cy(i)+172,.98,{noLegs:1,...o});
S[1]=(t,d)=>{const c=[
 card(cx(0),cy(0),CW,CH_,'#3a2f7d','#17123f',bust(0,{eyes:'happy',mouth:'grin',aF:{pos:[128,-150],b:1},hF:'thumb',hrF:40,armsFront:1},-24),'فرحان'),
 card(cx(1),cy(1),CW,CH_,'#2b7a8c','#123646',bust(1,{eyes:'think',aN:{pos:[44,-132],b:1},hN:'point',hrN:-35,aF:[30,20],tilt:-5,mouth:'none'}),'يفكر'),
 card(cx(2),cy(2),CW,CH_,'#fff3c4','#ffd36b',bust(2,{eyes:'wide',mouth:'gasp',aF:[112,58],hF:'open',aN:[-112,-58],hN:'open'}),'مصدوم'),
 card(cx(3),cy(3),CW,CH_,'#8c2334','#3a0a18',bust(3,{eyes:'angry',aN:{pos:[-136,-196],b:-1},hN:'fist',aF:[40,40],lean:4},22),'معصّب'),
 card(cx(4),cy(4),CW,CH_,'#f4f6fb','#c9d4ec',kf({x:cx(4)+CW/2+18,fy:cy(4)+424,s:.74,eyes:'cool',wind:1,lean:14,...run(.12)}),'يجري'),
 card(cx(5),cy(5),CW,CH_,'#4a5a8c','#232c4f',bust(5,{eyes:'glasses',aF:{pos:[112,-232],b:1},hF:'point',hrF:30,armsFront:1,aN:[-22,16]},-14),'واثق')];
 return {w:room({})+kf({x:400,fy:1000,s:1.42,eyes:'cool',aF:[22,12],aN:[-22,12],lF:[12,-2],lN:[-12,2]})+c.join('')+G(392,92,1,R(-330,-56,660,112,'#1a5bea',30,7)+X(0,22,'خطّاف: الهودي الأبيض',56,'#fff')),c:{x:960,y:540,z:1},l:''}};
S[2]=(t,d)=>({w:city({lit:1})+road()+kf({x:800,fy:1000,s:1.2,eyes:'wide',mouth:'open',look:[.5,-.5],aF:{to:[1150,500]},hF:'point',aN:[-30,24],tilt:-6,lF:[14,-4],lN:[-12,4]})
 +G(1310,330,1,C(0,0,150,'#ffd76a',0,'opacity=".18"')+C(0,0,104,'#ffd76a',0,'opacity=".35"')+X(0,62,'؟',190,'#fff4bd',{st:INK})),c:{x:970,y:560,z:1.12},l:light(1310,330,900,'#ffd76a',.35,.1)});
S[3]=(t,d)=>({w:setB('city',{park:1,bare:1})+kf({x:640,fy:1000,s:1.15,eyes:'happy',mouth:'grin',aF:[150,20],hF:'open',aN:[-18,14]})+kf({x:1280,fy:1000,s:1.15,dir:-1,...walk(.3),eyes:'cool'}),c:{x:960,y:560,z:1.1}});
