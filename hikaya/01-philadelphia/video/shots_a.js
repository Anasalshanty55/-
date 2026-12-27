// shots 1-27 (numbering = script-v2 lines). SHOTS[n]=fn(scene,HK); timing comes from timeline.js (DURS[n]).
const SHOTS={},DURS=window.TL?Object.fromEntries(TL.shots.map(x=>[x.n,x.dur])):{};const dur=n=>DURS[n]||4;
const LKS={day:{rim:'#ffe2a6',ro:.7,sh:'#26306e',so:.34,sd:1,out:'#6a4a36',oo:.5},dusk:{rim:'#ffc47a',ro:.65,sh:'#232a5a',so:.45,sd:1,out:'#8a5236',oo:.55},
 night:{rim:'#7f9ae8',ro:.55,sh:'#060a2a',so:.62,sd:-1,out:'#2c3c78',oo:.75},fire:{rim:'#ff8a30',ro:.75,sh:'#170a2e',so:.55,sd:1,out:'#8a3418',oo:.65},
 grey:{rim:'#e8e4d8',ro:.4,sh:'#2a3048',so:.4,sd:1,out:'#4a4a58',oo:.5},warm:{rim:'#ffc472',ro:.65,sh:'#3a1420',so:.45,sd:1,out:'#8a4c28',oo:.55}};
const vg=(c='rgba(20,8,30,.42)',a=62)=>`radial-gradient(ellipse at center,transparent ${a}%,${c} 118%)`;
const NG=vg('rgba(2,4,18,.68)',55),FG=vg('rgba(14,4,20,.68)',50);
// the burning frigate: layered flames, smoke column, embers, gun-port glow, light on the water
function burning(s,H,S,sh,o={}){const g=sh.g,k=o.k??1,p=g.position;
 const L=[];for(let i=0;i<34;i++){const x=-7+i*.42+(rnd(i)-.5)*.5,z=(i%3-1)*.85;L.push([x,H.deckY(x/H.L2)-.5,z,(1+rnd(i+2)*1.1)*k,(1.3+rnd(i+4)*2.5+(Math.abs(x)<3?1:0))*k])}
 for(const[x,y,w,h]of[[4.1,3.6,1.6,2.6],[4.1,5.9,1.2,2],[-.2,3.8,2,3.2],[-.2,6.4,1.5,2.4],[-4.7,3,1.4,2.2],[-4.7,5,1,1.7]])if(o.mast==null||Math.abs(x-o.mast)>2)L.push([x,y,.35,w*k,h*k]);
 const fl=H.flames(g,L),sm=H.smoke(s,p.x+.5,4.5,p.z-1.5,{n:150,rise:13,drift:7,s:1.25,a:.72,wide:2}),sm2=H.smoke(s,p.x-4,3,p.z,{n:60,rise:7,drift:4,s:.8,a:.45,hot:'#c8581c'}),em=H.embers(s,p.x,3,p.z+1,{n:260});
 const ports=H.glows(g,Array.from({length:13},(_,i)=>{const x=(-.74+i*.118)*H.L2;return[x,.97,H.hw(x/H.L2)+.12,.95,.75,'#ff8a20']}),{layer:2}),cores=H.glows(g,Array.from({length:13},(_,i)=>{const x=(-.74+i*.118)*H.L2;return[x,.97,H.hw(x/H.L2)+.16,.36,1,'#ffd870']}),{layer:2});
 const halo=H.glows(s,[[p.x,3.4,p.z,17,.34,'#ff6a10'],[p.x-3,5,p.z-2,12,.26,'#ff8a20']],{order:3});
 const l1=H.lamp(s,p.x-2,3.4,p.z+1,120,'#ff7a22',34),l2=H.lamp(s,p.x+4,3,p.z+1,90,'#ff9a2a',30);
 return t=>{const f=1+Math.sin(t*13)*.07+Math.sin(t*7.3)*.05;l1.intensity=120*f*k;l2.intensity=90*(2-f)*k;fl(t);sm(t);sm2(t);em(t);ports(t);cores(t);halo(t);
  if(S){S.light(0,p.x-4,3,p.z+1,'#ff6a1a',2.6*f*k);S.light(1,p.x,4.5,p.z,'#ff9a2a',3.2*f*k);S.light(2,p.x+4.5,3,p.z+1,'#ff7a20',2.4*(2-f)*k)}}}
// Tripoli behind (lit windows at night)
const NIGHTCITY={lit:1,cols:['#8d93b8','#7a80aa','#9aa0c4','#6f76a0','#888fb4'],wall:'#7d7aa0',castle:'#7a6f8a',ground:'#1a2240'};
const farCity=(s,H,o={},z=-30,x=0)=>{const g=tripoli(s,H,{...o,z:0});g.position.set(x,0,z);return g};
const dayShip=(s,H,S,o)=>ship(s,H,S,{flagY:4.5,...o});

// ── scene 1: hook ──
SHOTS[1]=(s,H)=>{const S=ocean(s,H,'autumn',{sea:{amp:.4}});const sh=dayShip(s,H,S,{pos:[0,.55,0],rot:[.24,-.12,.14]});H.rocks(s,[[7.6,-.35,2.2,1.5],[9.4,-.5,.6,1.1],[6.2,-.6,3.2,1.2],[11.5,-.7,-1,1.4]]);
 const sp=[[8.4,1.8,1.3,3],[6.2,3.4,.8,7],[-7.6,2.2,.7,11]].map(([x,z,k,sd],i)=>H.splash(s,{x,z,s:k,seed:sd,loop:1.9,t0:i*.6}));
 return{cam:move([[7,6,25],[.5,3.8,0],40],[[4,5,19],[1,3.6,0],40],dur(1)),update(t){sh.step(t,1.4,t>dur(1)*.6?ease((t-dur(1)*.6)/1.2)*.6:0);sp.forEach(f=>f(t))},lk:LKS.grey,draw:()=>['','','']}};
SHOTS[2]=(s,H)=>{const S=ocean(s,H,'night');const sh=ship(s,H,S,{pos:[1,0,-2],rot:[0,-.14,0],furled:1,flag:null,lit:1});const fl=H.flames(sh.g,[[-4,2,.6,1.4,3],[0,2,.2,1.8,3.6],[3.5,2,.7,1.3,2.6],[-.2,4.6,.4,1.4,2.4]]),sm=H.smoke(s,1,5,-3,{n:60,rise:9,s:.8,a:.45});
 H.lamp(s,-5,3,3,10,'#ffb14a',9);const boat=craft(s,H,{len:2.6,col:'#2a1c18',sail:null,pos:[-7.4,.1,3.2],ry:.2,layer:2});
 return{cam:move([[-6,2.2,17],[0,5,-2],42],[[-4,3.4,15],[1,3.6,-2],42],dur(2)),update(t){sh.step(t,.5);boat.step(t,t*.25);const k=ease(clamp((t-1.4)/1.6));fl(t,k);sm(t)},lk:LKS.night,grade:NG,
  draw(pr,t){let m='';for(let i=0;i<4;i++){const u=fr(t*.22+i*.27);m+=at(pr,-4.6+i*2.2,.3+u*1.4,1.95,{...sailor(i),shirt:'#141a30',trou:'#1a2038',noLegs:0,dir:1,aL:[150+Math.sin(t*6+i)*14,20],aR:[130-Math.sin(t*6+i)*14,30],lL:[-20,30],lR:[20,-40],face:'stern'},sh.g)}
   return['',m,at(pr,-.9,.0,0,{...CAST.decatur,noLegs:1,dir:1,face:'stern',aR:[70,50]},boat.g)+at(pr,.8,0,0,{...sailor(1),noLegs:1,dir:1,...rowP(t,1),hold:oar(-55,60)},boat.g)]}}};
SHOTS[3]=(s,H)=>{majlisSet(s,H);return{cam:move([[0,3.4,13],[0,2.3,0],40],[[0,3.2,10],[0,2.4,0],36],dur(3)),lk:LKS.warm,grade:vg('rgba(30,8,10,.55)',55),
  draw(pr,t){const open=ease(clamp((t-.5)/1)),dive=ease(clamp((t-dur(3)+1.3)/1.2));const p=pr(0,.1,.6);let g=bn({x:p.x,fy:p.y+40,s:p.u/125,view:'q',dir:1,mood:'happy',talk:mouth(3,t),blink:blink(t,2),holdN:open>.5?'bookopen':'book',haN:open*8,look:[2,1],armsFront:1,shadow:1});
   if(dive>0){const r=40+dive*1500;g+=`<defs><clipPath id="dv"><circle cx="${p.x+40}" cy="${p.y-200}" r="${r}"/></clipPath></defs><g clip-path="url(#dv)">${R(0,0,1920,1080,'#1f7a86',0,0)}${[0,1,2,3,4,5,6].map(i=>L(`M-60 ${190+i*140+Math.sin(t*3+i)*18} q120 -60 240 0 t240 0 t240 0 t240 0 t240 0 t240 0 t240 0 t240 0 t240 0`,'#cfeff0',14,'opacity=".55"')).join('')}</g>`+C(p.x+40,p.y-200,r,'none',0,`stroke="#f0d9a8" stroke-width="18"`)}return['','',g]}}};
SHOTS[4]=(s,H)=>{const S=ocean(s,H,'dawn');farCity(s,H,{},-34);
 return{cam:move([[-4,8.5,34],[0,3,-30],42],[[0,3,9],[0,3.2,-34],42],dur(4)),update(){},lk:LKS.dusk,draw(pr,t){let g='';for(let i=0;i<7;i++)g+=gull(300+i*230+t*(40+i*9),180+rnd(i)*240+Math.sin(t*3+i)*18,.7+rnd(i+1)*.7);return['','',g]}}};
// ── scene 2: why war ──
function harbour(s,H,o={}){const S=ocean(s,H,o.sky||'noon',{sea:{amp:.13}});tripoli(s,H,{});jetty(s,H,-11.5,6.2);
 const B=[[.2,4.5,2.7,.18,{layer:1,sail:null}],[5,-3,3,-.35,{col:'#5a3a5a'}],[12,-6,2.2,2.9,{}],[-7,-5,2,.25,{sailC:'#e9c9a0'}],[17,2,1.6,-.6,{}]].map(([x,z,len,ry,p],i)=>craft(s,H,{len,ry,pos:[x,.1,z],i,...p}));
 const f=ship(s,H,null,{furled:1,flag:null,cols:{body:'#5a3a2a',stripe:'#c9573a',top:'#3a2a22'},pos:[17.5,0,-3],rot:[0,2.5,0],scale:.55,foam:0});
 B.forEach((b,i)=>S.foam(i,b.g.position.x,b.g.position.z,[3.1,3.4,2.5,2.3,1.9][i],.9,.7));
 return{S,B,update(t){B.forEach((b,i)=>b.step(t,i?Math.sin(t*.2+i)*.3+t*.05*(i%2?1:-1):t*.08));f.step(t,.4)},
  crowd(pr,t){const A=[],P=(x,z,o,y=1)=>A.push([z,()=>at(pr,x,y,z,{shadow:1,blink:blink(t,x*3),...o})]);
   const u=fr(t*.11);P(-10.6+u*3,6.6,{...townman(1),dir:1,...walkP(t*1.1),aL:[150,35],aR:[140,40],hold:G(0,-30,1,E(0,0,54,34,'#c9a05a',7)+L('M-40 -6 Q0 10 40 -6','#8a6a34',5))});
   P(-6.9,7.6,{...townwoman(0),dir:1});P(-5.9,8.1,{...childP(1),dir:1,aL:[-30,20],aR:[130+sway(t,1,14),20],face:'happy'});P(-12.2,7.4,{...guard(1),dir:1});P(-7.9,3.6,{...townman(2),dir:-1,aR:[60+sway(t,2,14),40],talk:talkw(t,2)});P(-10.6,2.9,{...townwoman(3),dir:1});
   const pull=Math.sin(t*2.4);A.push([7.9,()=>at(pr,-4.5,1,7.9,{...townman(3),dir:1,lean:10-pull*7,aL:[62+pull*14,8],aR:[74+pull*14,6],lL:[-24,6],lR:[30,-10],face:'stern',shadow:1})]);
   A.push([8,()=>{const a=pr(-4,2.1,7.9),b=pr(-4.6,1.3,9.2);return rope(a.x,a.y,b.x,b.y,26,4)}]);
   const q=B[0].g;let boat=at(pr,-.9,.25,0,{...townman(5),dir:1,...rowP(t),hold:oar(-38,80)},q)+at(pr,1.1,.25,0,{...townman(0),dir:-1,aR:[120+sway(t,4,16),30]},q);
   let g='';[[560,230,1],[640,190,.7],[1010,150,.85],[1530,120,.6]].forEach(([x,y,k],i)=>g+=gull(x+t*(18+i*6),y+Math.sin(t*2+i)*12,k));return g+boat+depth(A)}}}
SHOTS[5]=(s,H)=>{const h=harbour(s,H);return{cam:move([[0,6.8,21],[-.4,3,-6],39],[[7,6.4,15],[11,4.2,-12],36],dur(5)),update:h.update,lk:LKS.day,draw(pr,t){let y='';if(t>dur(5)*.55){y=at(pr,11.2,5.9,-10.4,{...CAST.yusuf,view:'front',blink:blink(t,9),aL:[-12,8],aR:[12,-8]})}return[h.crowd(pr,t)+y,'','']}}};
SHOTS[6]=(s,H)=>{const h=harbour(s,H);return{cam:move([[-12,4,17],[-9,2.4,4],40],[[-5,4,17],[-3,2.4,2],40],dur(6)),update:h.update,lk:LKS.day,draw(pr,t){let r='';for(let i=0;i<2;i++){const u=fr(t*.2+i*.45);r+=at(pr,-12+u*7,1,8.6,{...childP(i),dir:1,...walkP(t*2.4+i,34),face:'happy',shadow:1})}return[h.crowd(pr,t)+r,'','']}}};
SHOTS[7]=(s,H)=>{const h=harbour(s,H);return{cam:move([[-12,5,18],[-8,2.2,4],40],[[-8,4.4,15],[-5,2.4,3],40],dur(7)),update:h.update,lk:LKS.day,draw(pr,t){let g='';for(let i=0;i<3;i++){const x=-7.5-i*1.7+t*.55;g+=at(pr,x,1,5.2,{...CAST.lear,hair:['#8a7460','#3a2416','#c8b090'][i],skin:['#ecb995','#d9a071','#eab690'][i],dir:1,...walkP(t*1.2+i*.3,16),aL:[52,45],aR:[46,50],shadow:1,hold:R(-52,-34,104,60,'#7a4a2a',8,7)+L('M-52 -6 h104','#d9a53f',7)+C(0,-6,8,'#d9a53f',4)})}
   return[at(pr,-1,1,4.6,{...guard(0),dir:-1})+g,'','']}}};
SHOTS[8]=(s,H)=>{const S=ocean(s,H,'noon',{sea:{amp:.34}});const sh=ship(s,H,S,{pos:[1,0,-3],rot:[0,.2,0],nogun:1,scale:.8,furlUp:1,cols:{body:'#4a3020',stripe:'#8a6a44'},flag:null});
 const a=craft(s,H,{len:3.6,col:'#2f6b6a',pos:[-7,.12,3.6],ry:.35,layer:2,sailC:'#ecd9ac'}),b=craft(s,H,{len:3,col:'#7a3a2a',pos:[9.6,.12,2],ry:2.8,layer:2,i:2});S.foam(8,-7,3.6,4,1.1,.8);S.foam(9,9.6,2,3.4,1,.8);
 return{cam:move([[0,6.5,24],[.5,3,0],40],[[-2,5,20],[0,2.6,0],40],dur(8)),update(t){sh.step(t,1.2);a.step(t,t*.3);b.step(t,-t*.2)},lk:LKS.day,
  draw(pr,t){let c='';for(let i=0;i<4;i++)c+=at(pr,-3.6+i*2.3,H.deckY(0),0,{...sailor(i),dir:i%2?-1:1,aL:[-155,-10],aR:[155+sway(t,i,6),10],face:'worry',blink:blink(t,i)},sh.g);
   const R1=(x,i,o,bt)=>at(pr,x,.1,0,{...guard(i),noLegs:1,...o},bt.g);let m=R1(-2,0,{dir:1,...rowP(t),hold:oar(-40,56)},a)+R1(-.6,1,{dir:1,...rowP(t,1),hold:oar(-40,56)},a)+R1(1.6,2,{dir:1,aR:[118+sway(t,3,10),10],face:'shout',talk:talkw(t)},a)+R1(-1.4,3,{dir:-1,aR:[80,20],face:'stern'},b)+R1(.4,5,{dir:-1,aR:[140,10],hold:scimitar(20)},b);
   const p=pr(.3,1.4,0,a.g),q=pr(-6.4,2,0,sh.g);return[c,'',m+rope(p.x,p.y,q.x,q.y,60,6)]}}};
function gateShot(s,H,o={}){H.setSky(s,{...SKY[o.sky||'grey']});const{box,M}=H;box(s,60,.4,60,M('#b59a76'),0,-.2,0);for(let i=0;i<520;i++){const x=-12+(i%26)*.95+(Math.floor(i/26)%2)*.45,z=-9+Math.floor(i/26)*.85;box(s,.82,.04,.72,M(['#a98e6c','#bfa580','#b49973','#c6ad87'][i%4]),x,.01,z,false)}
 H.gate(s);H.city(s,{x0:-9,x1:9,z:-12,rows:4,y:0,step:1.25,minarets:[[1.1,-17,9]],palms:[[-2.6,-9,1],[3,-10,.85]]});
 for(const[x,c]of[[-6.3,'#a8413a'],[6.3,'#2f6b78']]){const q=box(s,2.6,.1,1.3,M(c),x,3.1,.6);q.rotation.x=.28;for(const d of[-1.2,1.2])H.cyl(s,.05,.05,3,M('#5a3a26'),x+d,1.5,1.15)}
 for(const[x,z]of[[-7.6,1],[-7,1.5],[7.4,1.2]]){H.sph(s,.42,M('#b8774a'),x,.4,z).scale.set(1,1.2,1);H.cyl(s,.14,.2,.3,M('#b8774a'),x,.92,z)}}
const chest=()=>R(-56,-36,112,66,'#7a4a2a',9,7)+L('M-56 -8 h112 M-30 -36 v66 M30 -36 v66','#d9a53f',7)+C(0,-8,9,'#d9a53f',4);
SHOTS[9]=(s,H)=>{gateShot(s,H,{sky:'noon'});return{cam:move([[0,3.6,15],[0,2.6,0],40],[[-.6,3,10.5],[-.6,2.2,0],38],dur(9)),lk:LKS.day,wl:-9,draw(pr,t){const k=ease(clamp(t/2));let g=at(pr,1.4,0,3.4,{...guard(0),dir:-1,blink:blink(t,1),aR:[60+sway(t,5,8),50],aL:[20,60],shadow:1})+at(pr,2.9,0,2.2,{...guard(2),dir:-1,shadow:1});
   g+=at(pr,-1.5,0,4,{...CONSUL,dir:1,face:t%3>2?'closed':'tired',sweat:t*.6,aL:t>2.4?[40,130]:[52,45],aR:[58,36],shadow:1,...(t>2.4?{}:{hold:chest()})})+(t>2.4?G(pr(.1,.35,4).x,pr(.1,.35,4).y,pr(0,0,4).u*1.9/340,chest()):'');
   for(let i=0;i<5;i++){g+=C(820+Math.sin(t*9+i*2)*60+i*22,380+Math.cos(t*11+i)*34,4,'#22180f',0)}return[g,'','']}}};
function hallShot(s,H,o){hallSet(s,H,o);const{box,cyl,sph,rod,M,B}=H;
 for(const lx of[-3.6,3.6]){rod(s,[lx,9,-1.6],[lx,5.35,-1.6],.02,M('#4a3418'));cyl(s,.34,.12,.3,M('#d9a53f',{metalness:.6,roughness:.35}),lx,5.2,-1.6);cyl(s,.12,.3,.3,M('#d9a53f',{metalness:.6,roughness:.35}),lx,4.6,-1.6);sph(s,.2,B('#ffdf9a'),lx,4.92,-1.6);H.lamp(s,lx,4.9,-1.4,7,'#ffc070',9,false)}
 for(const lx of[-9,9]){cyl(s,.07,.24,2.2,M('#c9973a',{metalness:.55,roughness:.4}),lx,1.1,-2.6);cyl(s,.2,.1,.18,M('#d9a53f',{metalness:.6,roughness:.35}),lx,2.28,-2.6);sph(s,.12,B('#ffd88a'),lx,2.46,-2.6)}
 if(o?.divan){const dx=o.dx||0;box(s,3.6,.5,1.6,M('#7a1f28'),dx,.3,-2.9);box(s,3.7,.14,1.7,M('#d9a53f'),dx,.6,-2.9);box(s,3.4,1.9,.3,M('#8a2430'),dx,1.6,-3.6);box(s,3.6,.16,.4,M('#d9a53f'),dx,2.6,-3.6);for(const [k,c]of[[-1.1,'#1f6b52'],[0,'#d9a53f'],[1.1,'#1f6b52']])box(s,.95,.9,.35,M(c),dx+k,1.15,-3.35);for(const k of[-1.85,1.85]){cyl(s,.09,.09,2.7,M('#d9a53f',{metalness:.55,roughness:.4}),dx+k,1.35,-3.55);sph(s,.17,M('#d9a53f',{metalness:.6,roughness:.3}),dx+k,2.78,-3.55)}}
 return{wl:-9,lk:LKS.warm,grade:vg('rgba(34,12,10,.55)',55),shafts:1}}
// attendants standing back along the wall, and the daylight falling in through the arches
const hallFolk=(pr,t)=>[[-4.9,-3.3,0,1,'townman'],[-3.5,-3.7,5,1,'guard'],[-1.3,-3.9,2,1,'townman'],[.6,-3.9,7,-1,'townman'],[4.9,-3.3,1,-1,'guard'],[6,-3.9,4,-1,'townman']].map(([x,z,i,d,k])=>at(pr,x,0,z,{...(k=='guard'?guard(i):townman(i)),dir:d,shadow:1,seed:i,...(k=='guard'?{aR:[24,60],hold:L('M0 60 V-200',INK,14)+L('M0 60 V-200','#7a5030',8)+P('M-9 -200 L0 -244 L9 -200Z','#aab4c4',5)}:{tilt:d*4})})).join('');
const shafts=pr=>[-7.2,0,7.2].map(x=>{const a=pr(x-1.6,5.6,-5.2),b=pr(x+1.6,5.6,-5.2),c=pr(x+4.4,0,1.6),d=pr(x+.6,0,1.6),id='sf'+gid++;return `<defs><linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff2c8" stop-opacity=".26"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></linearGradient></defs><path d="M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} L${d.x} ${d.y}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`}).join('');
const court=(pr,t,skip)=>[[-8.2,-1.4,0,1],[-6.9,-1.8,1,1],[7.2,-1.6,2,-1],[8.6,-1.2,3,-1]].slice(0,skip||4).map(([x,z,i,d])=>at(pr,x,0,z,{...(i%2?townman(i):guard(i)),dir:d,blink:blink(t,i),shadow:1})).join('');
// 1801 consul: unnamed, deliberately a different face from Lear (who negotiated in 1805)
const CONSUL={...CAST.lear,hair:'#5a3a24',shape:'round',nose:'button'};
const envoy=(pr,t,o,x=-1.9,z=.6)=>at(pr,x,0,z,{...CONSUL,dir:1,blink:blink(t,3),shadow:1,...o});
const pasha=(pr,t,o,x=1.9,z=.4)=>at(pr,x,0,z,{...CAST.yusuf,dir:-1,blink:blink(t,4),shadow:1,...o});
const letter=r=>G(0,0,1,R(-34,-46,68,92,'#f4ead0',6,5)+L('M-22 -28 h44 M-22 -12 h44 M-22 4 h44 M-22 20 h28','#7a6a4a',4)+C(16,32,11,'#a8262f',4),r||0);
SHOTS[10]=(s,H)=>({...hallShot(s,H,{divan:1,dx:4.6}),cam:move([[-.5,3.8,15],[0,2.6,0],40],[[0,2.7,7.4],[0,1.8,0],38],dur(10)),draw(pr,t){const k=ease(clamp((t-.6)/.8)),read=t>2;
  return[hallFolk(pr,t)+court(pr,t)+pasha(pr,t,{aL:[20,10],aR:read?[24,30]:[30+k*54,30-k*18],face:'stern',talk:t<2.4?talkw(t):0,...(read?{}:{hold:letter(8)})},1.9)+envoy(pr,t,{aR:read?[66,52]:[20,10],aL:read?[52,70]:[-8,8],face:read?(t>2.8?'shock':'worry'):'calm',tilt:read?8:0,...(read?{hold:letter(-6)}:{})}),'','']}});
SHOTS[11]=(s,H)=>{const r=hallShot(s,H,{divan:0});H.box(s,2.2,.14,1.2,H.M('#7a4a2a'),0,1.15,.6);for(const x of[-.9,.9])H.box(s,.14,1.1,.9,H.M('#4a2c1a'),x,.55,.6);
 return{...r,cam:move([[-3.5,3.4,11],[-.3,2,0],40],[[3.5,3.4,11],[.3,2,0],40],dur(11)),draw(pr,t){const turn=t>dur(11)*.55,p=pr(turn?.4:-.1,1.26,.9),k=p.u*1.9/340;
  return[hallFolk(pr,t)+court(pr,t)+envoy(pr,t,{aR:turn?[40,20]:[70,18],talk:turn?0:talkw(t),face:turn?'worry':'calm'},-2.1,.1)+pasha(pr,t,turn?{dir:1,face:'closed',aL:[-10,30],aR:[14,30]}:{aR:[72,30],aL:[10,10],face:'stern'},2.2,.1)+G(p.x,p.y,[k,k*.4],letter(turn?18:0)),'','']}}};
SHOTS[12]=(s,H)=>{gateShot(s,H,{sky:'noon'});const pole=H.group(s,.6,0,3.4);H.cyl(pole,.11,.15,7,H.M('#8a5a34'),0,3.5,0);const flag=H.add(pole,new H.THREE.PlaneGeometry(2,1.2),new H.THREE.MeshStandardMaterial({color:'#b8313a',side:2}),1.05,6.3,0);
 const stars=H.add(pole,new H.THREE.PlaneGeometry(.9,.65),H.M('#22346b',{side:2}),.5,6.58,.02);
 const hit=[.6,1.3,2,2.6],fall=t=>ease(clamp((t-2.8)/1.3));
 return{cam:move([[-1,3.2,15],[.4,3.2,0],40],[[0,3,13],[1.6,2.2,0],40],dur(12),{shake:t=>hit.some(h=>t>h&&t<h+.12)?.05:0,roll:0}),wl:-9,update(t){pole.rotation.z=-fall(t)*1.45},lk:LKS.day,
  draw(pr,t){const sw=Math.max(0,Math.sin(t*4.6));const ax=r=>G(0,0,1,L('M0 8 V-110',INK,13)+L('M0 8 V-110','#8a5a34',7)+P('M-4 -116 q34 -12 46 14 q-18 4 -44 18z','#aab4c4',6),r);
   let g=envoy(pr,t,{face:t>2.8?'shock':'worry',aR:[40,80]},-4.6,.4);for(let i=0;i<3;i++)g+=at(pr,-7+i*1.1,0,1+i*.6,{...townwoman(i),dir:1,face:'calm'});
   g+=at(pr,-.6,0,3.7,{...guard(1),dir:1,lean:sw*12,aL:[60+sw*50,20],aR:[50+sw*55,20],hold:ax(30-sw*40),face:'stern',lL:[-20,4],lR:[24,-6],shadow:1})+at(pr,1.9,0,3.5,{...guard(2),dir:-1,aR:[120-sw*40,20],hold:ax(20-sw*30),shadow:1})+at(pr,3.8,0,2.8,{...guard(0),dir:-1,aR:[30,50]});
   for(const h of hit){const d=t-h;if(d>0&&d<.3){const p=pr(.6,.9,3.6);for(let i=0;i<9;i++)g+=L(`M${p.x} ${p.y} l${Math.cos(i*.7)*d*400} ${Math.sin(i*.7)*d*400}`,'#e8c890',6,`opacity="${1-d*3}"`)}}return[g,'','']}}};
SHOTS[13]=(s,H)=>{const S=ocean(s,H,'dusk');farCity(s,H,{},14,0).visible=false;const fl=[[-16,-44,.55],[0,-55,.45],[15,-48,.5]].map(([x,z,k],i)=>ship(s,H,null,{pos:[x,0,z],rot:[0,.5,0],scale:k,foam:0}));
 const big=ship(s,H,S,{pos:[34,0,-6],rot:[0,.55,0]});H.crenWall(s,-26,26,15,1.4,1.2,'#b58a6a');
 return{cam:move([[0,6,28],[0,3,-10],42],[[0,4.6,21],[0,3.4,-6],38],dur(13)),update(t){const k=ease(clamp((t-dur(13)*.4)/(dur(13)*.55)));big.g.position.x=34-k*33;big.g.position.y=Math.sin(t*1.3)*.1;H.billow(big.g,t);fl.forEach((f,i)=>f.step(t,.5))},wl:0,lk:LKS.dusk,
  draw(pr,t){let g='';for(let i=0;i<8;i++)g+=at(pr,-11+i*3.1+(i%2)*.4,1.5,16.2,{...(i%3==1?townwoman(i):i%3==2?guard(i):townman(i)),dir:i<4?1:-1,aR:i%2?[112+sway(t,i,6),12]:[10,10],face:'calm',blink:blink(t,i)});return[g,'','']}}};
// ── scene 3: the grounding ──
SHOTS[14]=(s,H)=>{const q=quaySet(s,H,'noon',{cols:['#b8563f','#c9704a','#a8483a','#d9a070','#8a3a30'],roof:'#3a3a48'});const sh=ship(s,H,q.S,{pos:[1,1.4,3.6],rot:[0,0,0],scale:.62,furled:1,foam:0,washC:'#fff'});
 H.box(s,14,.4,3,H.M('#6b4428'),1,.6,3.6);const sp=H.splash(s,{x:6,z:4.6,s:1.3,t0:2.6,life:1.6});
 return{cam:move([[-4,5,20],[0,2.6,0],40],[[2,5.4,22],[1,2.4,0],40],dur(14)),wl:-9,update(t){const k=ease(clamp((t-1.8)/1.6));sh.g.position.set(1+k*5,1.4-k*1.1,3.6+k*1);sp(t);H.billow(sh.g,t)},lk:LKS.day,draw(pr,t){let g='';for(let i=0;i<10;i++){const x=-12+i*2.6;g+=at(pr,x,.8,.4+(i%3)*.2,{...(i%4==1?townwoman(i):sailor(i,{hat:i%2?'tar':null})),...(i%4!=1&&i%3==0?{kind:'civil'}:{}),dir:x<1?1:-1,aL:t>2.6?[-150+sway(t*4,i,14),-10]:[-10,10],aR:t>2.6?[150-sway(t*4,i,14),10]:[30+Math.max(0,Math.sin(t*6+i))*60,30],face:t>2.6?'happy':'calm',shadow:1})}return[g,'','']}}};
SHOTS[15]=(s,H)=>{const d=deckSet(s,H,'autumn',{masts:[-5.4,7],guns:[4.6]});return{cam:move([[3,5,12],[-.5,4,0],40],[[2,4.8,9.5],[-.5,4.2,0],40],dur(15)),update(t){d.D.rotation.z=Math.sin(t*1.1)*.012-.03},wl:-9,lk:LKS.grey,
  draw(pr,t){const D=d.D,spy=t>.8;let g='';for(let i=0;i<3;i++){const x=7-((t*1.6+i*2.7)%9);g+=at(pr,x,0,-1.6-i*.2,{...sailor(i),dir:-1,...walkP(t*2+i*.3,32),lean:8,face:'shout'},D)}
   g+=at(pr,-.6,0,.8,{...CAST.bainbridge,dir:1,face:'stern',blink:blink(t,1),aL:[-8,10],aR:spy?[62,86]:[30,40],hold:spy?G(0,0,1,R(-14,-13,70,26,'#8a5a38',9,6)+R(48,-17,52,34,'#d9a53f',9,6),-6):'',shadow:1},D);return[g,'','']}}};
SHOTS[16]=(s,H)=>{const S=ocean(s,H,'autumn',{sea:{amp:.24}});const sh=dayShip(s,H,S,{pos:[-5,0,-2],rot:[0,-.1,0],scale:.9});const b=craft(s,H,{len:2.6,pos:[7,.1,2],ry:-.1,col:'#7a3a2a',i:1});const rk=[[3,-1.5,4.5,1.6],[5,-1.6,1,1.3],[1,-1.5,6,1],[9,-1.7,5,1.5]];H.rocks(s,rk,'#1a3030');
 return{cam:move([[0,19,25],[0,0,0],40],[[4,16,21],[3,.4,0],40],dur(16)),update(t){sh.step(t,1);sh.g.position.x=-5+t*.55;b.step(t,t*.75);S.foam(8,b.g.position.x-1,2,4.2,.8,.8);for(let i=0;i<4;i++)S.foam(i,sh.g.position.x-5+i*3.4,-2,2.4,2,.85);rk.forEach(([x,,z,r],i)=>S.foam(9+i,x,z,r*1.6,r,.35+.2*Math.sin(t*2+i)))},lk:LKS.grey,draw(pr,t){return[at(pr,-.6,.3,0,{...guard(1),noLegs:1,dir:1,aR:[60,30]},b.g),'','']}}};
SHOTS[17]=(s,H)=>{const d=deckSet(s,H,'autumn',{masts:[5],guns:[-6.6]});const{cyl,sph,box,M,group}=H,w=group(d.D,1.6,1.3,-.5);const ring=H.add(w,new H.THREE.TorusGeometry(.95,.09,10,36),M('#8a5a34'));for(let i=0;i<8;i++){const sp=box(w,2.3,.09,.09,M('#6b4428'),0,0,0);sp.rotation.z=i*.785}sph(w,.16,M('#d9a53f'),0,0,.1);cyl(d.D,.14,.18,1.3,M('#4a2c1a'),1.6,.65,-.7);
 const cut=t=>t<2?0:1;return{cam:t=>t%4<2?move([[-4,3.6,9],[-3,1.8,-1],40],[[-4,3.2,8],[-3,1.6,-1],40],4)(t%4):move([[2,4,10],[.6,2.6,0],40],[[1.6,3.4,7.6],[.6,2.4,0],40],4)(t%4-2),wl:-9,update(t){w.rotation.z=-ease(clamp((t-2)/1.4))*7;d.D.rotation.z=Math.sin(t*3)*.02},lk:LKS.grey,
  draw(pr,t){const D=d.D,sw=Math.sin(t*5);let g=at(pr,-4.4,0,-1.6,{...sailor(2),dir:-1,aL:[96+sw*20,30],aR:[132+sw*24,16],face:'shout',talk:talkw(t),sweat:t,shadow:1},D);const a=pr(-5.4,1.9,-1.8,D),b=pr(-6.4,-1,-3.6,D);g+=rope(a.x,a.y,b.x,b.y,40,5);
   g+=at(pr,.3,0,-.1,{...sailor(0),dir:1,lean:14+sw*8,aL:[86+sw*30,10],aR:[100+sw*30,8],face:'stern',sweat:t,shadow:1},D)+at(pr,4,0,.6,{...CAST.bainbridge,dir:-1,aR:[108,8],aL:[-20,20],face:'shout',talk:talkw(t,3),shadow:1},D);return[g,'','']}}};
SHOTS[18]=(s,H)=>{const S=ocean(s,H,'autumn',{sea:{amp:.4}});const sh=dayShip(s,H,S,{pos:[-.6,0,0],rot:[0,-.12,0]});
 H.rocks(s,[[7.6,.1,2.2,1.7],[9.4,0,.6,1.4],[6.2,-.1,3.2,1.4],[10.6,.05,3,1.1],[5,-.75,3.9,1],[11.5,-.7,-1,1.4],[8.4,-.75,4.6,.8]]);
 const T0=1.1,hit=t=>back(clamp((t-T0)/.55));const sp=[[8.2,2.2,1.6,1,0],[6,3.4,1.1,7,.05],[9.8,0,1,3,.1],[2,3,.8,9,.18],[-4.6,3,.8,13,.25]].map(([x,z,k,sd,dt])=>H.splash(s,{x,z,s:k,seed:sd,t0:T0+dt,life:1.7}));const again=[[8.4,2,1,5],[6.4,3.3,.7,17]].map(([x,z,k,sd],i)=>H.splash(s,{x,z,s:k,seed:sd,loop:1.6,t0:T0+1.5+i*.7}));
 return{cam:move([[4,8,26],[0,4,0],40],[[6,8.4,22],[.6,4,0],40],dur(18),{shake:t=>t>T0&&t<T0+.6?.22*(1-(t-T0)/.6):0,roll:-.02}),
  update(t){const k=hit(t),run=Math.min(t,T0);sh.step(t,1-.6*clamp(k));sh.g.position.x=-2.6+run*1.8;sh.g.position.y+=.55*k;sh.g.rotation.x+=.25*k;sh.g.rotation.z+=.15*k;sp.forEach(f=>f(t));again.forEach(f=>{if(t>T0+1.5)f(t);else f(0)});for(let i=0;i<4;i++)S.foam(i,sh.g.position.x-5+i*3.75,0,2.8,2.4,.85+.1*clamp(k))},lk:LKS.grey,grade:vg('rgba(8,18,34,.55)',58),
  draw(pr,t){const g=sh.g,dy=x=>H.deckY(x/H.L2),k=clamp((t-T0)/.7),el=Math.max(0,t-T0);const a=pr(-4,1.8,0,g),b=pr(4,1.8,0,g),roll=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
   const D=(x,z,o,fall=0,slide=0)=>at(pr,x+slide*ease(clamp(el/1.3)),dy(x),z,{blink:blink(t,x),...o,rot:roll+fall*back(k)},g);
   let back_=D(-6.6,-.3,{...CAST.bainbridge,dir:1,aR:t<T0?[95,15]:[105+sway(t,1,10),12],aL:[-70*k-8,-30*k],face:t<T0?'calm':'shout',talk:t>T0?talkw(t):0});
   [[-5.2,.4,1,16,.3],[-3.1,-.2,2,34,.9],[-.8,.6,3,-20,.4],[1.6,.1,4,52,1.4],[3.7,.5,0,8,.6]].forEach(([x,z,i,f,sl],j)=>{const arm=t<T0?{aL:[-10,10],aR:[20,10],face:'calm'}:{aL:[120+sway(t*3,j,30),30],aR:[150-sway(t*3,j,30),20],lL:[-40*k,28*k],lR:[24*k,-10],face:j%2?'shock':'shout'};back_+=D(x,z,{...sailor(i),dir:j==2?-1:1,...arm},f,sl)});
   back_+=D(5.6,0,{...CAST.quba,hat:t<T0?'bighat':null,dir:-1,face:t<T0?'calm':'shock',aL:[150*k,20],aR:[165*k+10,10]},-28,0);
   let top='';if(el>0){const v=pr(6.3,5+el*3.4-el*el*1.4,1.2,g);top+=flyingHat(v.x+el*120,v.y,v.u/130,-28+el*170)}return[back_,top,'']}}};
