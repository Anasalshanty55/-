// film0.js: helpers for the whole film. One shot per script line: F[line]=(t,d,w)=>({w,c,o}); w(i)= seconds of word i in the line.
const F={};
// floor spot [x,floorY,pixelsPerMetre] per place
const SP={bedroom:[936,885,275],classroom:[856,1052,413],lift:[900,1035,420],kitchen:[720,981,359],bathroom:[1005,1022,451],pitch:[760,960,282],balcony:[1352,1056,399],
 balconynight:[1289,900,330],ruin:[1100,900,272],lobby:[1180,1010,345],wedding:[900,1040,294],rooftop:[852,930,260],deco:[960,1000,290],years:[960,1040,430],clocks:[960,1000,260],panel:[960,1040,400]};
let PL='';const FLAT={balcony:1,balconynight:1};// deep skylines: the depth mesh smears on pans, so draw these flat
const V=(n,o)=>(PL=n,plate(n,FLAT[n]?{fix:(PLATES[n].stand.k||Object.values(PLATES[n].stand)[0])[2],...o}:o));
const spot=(dx=0,dy=0)=>({x:SP[PL][0]+dx,fy:SP[PL][1]+dy});
const ks=(h=1.35)=>h*SP[PL][2]/565, as=(h=1.65)=>h*SP[PL][2]/442;
const K=(o={})=>feet({...spot(o.dx,o.dy),s:ks(o.h),...o});
const ADL=(fn,o)=>{const s=o.s??as(o.h),fy=o.fy??SP[PL][1]+(o.dy||0);return fn({...o,x:o.x??SP[PL][0]+(o.dx||0),s,y:fy-(o.sit?77:136)*s})};
const nader=o=>sal({hs:1.14,...o}), teacher=o=>guy({top:'#f4f5fb',coat:'#3c4a6b',sleeve:'#3c4a6b',pants:'#2b2f3d',shoe:'#1c1a20',...o,acc:{glasses:'#222',tuft:'#2b2b2b',mustache:'#2b2b2b',ph:.9,...o.acc}});
const umm=o=>mum({top:'#b0567a',skirt:'#93405f',...o,acc:{hijab:'#8fc3b0',...o.acc}});
const gsit=(o={})=>grandpa({x:o.x??508,y:(o.fy??954)-77*(o.s??1.45),s:o.s??1.45,...sit,tilt:o.tilt??4,aN:o.aN??[22,48],...o.more,face:{eyes:'open',mouth:'flat',look:[.7,.1],...o.face}});
const ksit=(o={})=>feet({x:1400,fy:1050,s:.95,dir:-1,...sit,sit:1,aF:[55,62],aN:[40,70],armsFront:1,...o});
const absentK=(o={})=>grey(ksit({...absent,...o}));
// camera that never leaves the plate
const cz=(t,x,y,z,r=2.5)=>{z=Math.max(z,1.03);const mx=960*(1-1/z)+30,my=540*(1-1/z)+14;return push(t,clamp(x,960-mx,960+mx),clamp(y,540-my,540+my),z,r)};
const wide=(t,r=2.5)=>cz(t,960,540,1.04,r);
const flash=(t,at=0,k=.9)=>t<at?'':full('#fff',k*Math.max(0,1-(t-at)/.3));
const cupH=(p,steaming=1)=>teacup(p[0],p[1]-20)+(steaming?steam(p[0],p[1]-70,.8):'');
const paper=(x,y,w,h,inner='',r=0,f='#fffaf0')=>G(x,y,1,R(-w/2+10,-h/2+14,w,h,'#000',14,0,'opacity=".25"')+R(-w/2,-h/2,w,h,f,14,7)+inner,r);
const rows=(n,w,y0,gap=40,c='#9ab0d0')=>Array.from({length:n},(_,i)=>L(`M${-w/2} ${y0+i*gap} h${w-(i%3)*50}`,c,7)).join('');
const bub=(t,x,y,w,h,inner)=>{if(t<0)return'';const k=spring(t),id='bb'+gid++;return G(x,y,.2+.8*k,[0,1,2].map(i=>C(-w*.34-i*34,h*.5+20+i*30,22-i*6,'#fff',5)).join('')+E(0,0,w/2+16,h/2+16,'#fff',7)+`<clipPath id="${id}"><ellipse rx="${w/2}" ry="${h/2}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`)};
const memo=(t,x,y,w,h,bg,inner,r=-3)=>{if(t<0)return'';const id='me'+gid++;return G(x,y,.7+.3*spring(t),R(-w/2-18,-h/2-18,w+36,h+56,'#fbf5e8',8,6)+`<clipPath id="${id}"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${R(-w,-h,2*w,2*h,bg,0,0)}${inner}</g>`,r)};
const mini=(x,y,s,o={})=>khttaf({x,y:y-215*s,s,...o});
const mg=(fn,x,y,s,o={})=>fn({x,y:y-136*s,s,...o});
// the plant: pot plus stem of height h, more leaves the taller it gets
const bigplant=(x,y,h,k=1,pot=1)=>{let g='';if(pot)g+=P(`M${x-46*k} ${y-60*k} H${x+46*k} L${x+32*k} ${y} H${x-32*k}Z`,'#2f6fd0',7);const b=y-55*k*pot,top=b-h;g+=L(`M${x} ${b} Q${x+30} ${b-h*.55} ${x} ${top}`,'#3f8a4a',8+h*.035);const n=Math.max(2,Math.round(h/45));
 for(let i=0;i<n;i++){const yy=top+(b-top-20)*i/n,s=(i%2?1:-1),sz=(26+Math.min(60,h*.07))*(1-.2*rnd(i));g+=G(x+Math.sin(i)*8,yy,[s,1],P(`M0 0 Q${sz*.6} ${-sz*.8} ${sz*1.7} ${-sz*.3} Q${sz*.9} ${sz*.5} 0 0Z`,i%3?'#57c46a':'#3fa856',5),Math.sin(T*1.3+i)*4)}return g};
const tapk=(q,at=[0,.35])=>at.some(a=>q>a&&q<a+.14)?1:0;
const taps=(x,y,on,col='#ffd76a')=>on?L(`M${x-30} ${y-20} l-22 -12 M${x-34} ${y+8} l-26 2 M${x-12} ${y-40} l-10 -24`,col,7):'';
const ant=(x,y,s=1)=>G(x+Math.sin(T*2)*14,y,s,[-20,0,22].map((a,i)=>E(a,0,13-(i==1)*3,10,'#1a1216',0)).join('')+L('M-10 6 l-10 14 M4 6 l0 16 M14 6 l12 14 M26 -8 l14 -14 M22 -10 l2 -18','#1a1216',4));
const arrowDown=(x,y,k,col='#5a3420',w=14)=>k<=0?'':L(`M${x} ${y} v${120*Math.min(1,k/.6)}`,col,w)+(k>.6?L(`M${x-36} ${y+84} L${x} ${y+124} L${x+36} ${y+84}`,col,w):'');
const windowBoy=(x,y,s,k=1)=>G(x,y,s,L('M-60 -60 h120 v120 h-120z M0 -60 v120 M-60 0 h120','#3a4a78',7,`stroke-dasharray="720" stroke-dashoffset="${720*(1-k)}"`)+(k>.6?C(-28,10,18,'none',0,'stroke="#3a4a78" stroke-width="6"')+L('M-28 28 v26 M-28 34 l-18 -16 M-28 34 l20 -10','#3a4a78',6):''));
const star=(x,y,r,f='#ffd23a')=>P('M'+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,q=i%2?r*.45:r;return`${x+Math.sin(a)*q} ${y-Math.cos(a)*q}`}).join(' L')+'Z',f,6);
const counterBox=(x,y,n,k=1,lb='العدّاد')=>G(x,y,k,R(-150,-110,300,220,'#150c08',30,9)+X(0,80,arNum(n),120,'#ffb04a')+X(0,-50,lb,40,'#e8c9a0'));
const ageN=(t,n,x=250,y=250)=>ptag(t,x,y,'العمر',arNum(n));
const phone=(x,y,s,screen,r=0)=>{const id='ph'+gid++;return G(x,y,s,R(-420,-250,840,500,'#17131c',44,0)+`<clipPath id="${id}"><rect x="-396" y="-226" width="792" height="452" rx="18"/></clipPath><g clip-path="url(#${id})">${screen}</g>`,r)};
const fdoor=(k,x,y,w,h,col='#2f6fd0')=>{const ww=w*(1-.85*k);return R(x,y,ww,h,col,6,9)+R(x+ww*.14,y+h*.08,ww*.7,h*.36,'#2458ab',6,5)+R(x+ww*.14,y+h*.54,ww*.7,h*.36,'#2458ab',6,5)+C(x+ww*.86,y+h*.5,16*(1-k*.5),'#ffd76a',6)};
const fridge2=(x,y)=>fridge(x-150,y-280);
const sailor=o=>noah({top:'#2f6f9f',sleeve:'#2f6f9f',...o,acc:{glasses:null,gray:'#3a2416',beard:'#4a2e1c',browC:'#3a2416',...o.acc}});
const SHEET='M-170 0 L-165 -130 Q-150 -165 -112 -148 L-98 -250 Q0 -300 98 -250 L112 -148 Q150 -165 165 -130 L170 0 Z';
