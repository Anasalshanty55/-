// rigs and props. Everything is a pure function of time.
// keyframes: kf(t,[[t0,v0],[t1,v1,ease],...]) ; v is a number or array
const EZ={lin:k=>k,io:k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,in:k=>k*k*k,out:k=>1-Math.pow(1-k,3),back:k=>1+2.9*Math.pow(k-1,3)+1.9*Math.pow(k-1,2),
 el:k=>k>=1?1:1-Math.exp(-6.5*k)*Math.cos(11*k)};
function kf(t,keys){let i=0;while(i<keys.length-1&&t>=keys[i+1][0])i++;const a=keys[i],b=keys[i+1];if(!b||t<=a[0])return a[1];
 const k=EZ[b[2]||'io']((t-a[0])/(b[0]-a[0]));return Array.isArray(a[1])?a[1].map((v,j)=>lerp(v,b[1][j],k)):lerp(a[1],b[1],k)}
// damped kick after an event
const kick=(t,at,amp,f=3,d=6)=>t<at?0:amp*Math.exp(-d*(t-at))*Math.sin(6.283*f*(t-at));

// ---- KHTTAF head: features sit on a sphere and slide round it when the head turns (yaw), no mirroring
function kHead(o){
 const R0=104,yaw=o.yaw??0,pit=o.pit??0,rx=o.ex??31,ry=o.ey??36,cut=o.cut??0,sl=o.sl??0;
 let s=C(0,0,R0,'#08080d',0)+C(0,0,R0,'url(#gloss)',0)+E(-38,-56,30,17,'#fff',0,'opacity=".16" transform="rotate(-35 -38 -56)"')+E(-46,-62,10,6,'#fff',0,'opacity=".55" transform="rotate(-35 -46 -62)"');
 for(const sd of[-1,1]){const th=sd*.4+yaw,c=Math.cos(th);if(c<.05)continue;const cx=R0*.98*Math.sin(th),cy=4+pit*46,w=rx*Math.max(.2,c),h=ry*(o.asym&&sd>0?o.asym:1);
  if(o.happy){s+=L(`M${cx-w*.9} ${cy+12} Q${cx} ${cy-34} ${cx+w*.9} ${cy+12}`,'#fff',10);continue}
  if(h<5){s+=L(`M${cx-w*.9} ${cy} Q${cx} ${cy+10} ${cx+w*.9} ${cy}`,'#fff',8);continue}
  s+=kEye(cx,cy,w,h,{cut,sl:-sl*sd})}
 const mo=o.mo??0,c=Math.cos(yaw);if(mo>.04&&c>.2){const mx=R0*.93*Math.sin(yaw),my=58+pit*40;s+=E(mx,my,(o.mw??13)*c*(.6+.4*mo),3+mo*15,'#f0475a',0)}
 return s}

// ---- two-bone knee/elbow
function bend(a,b,l1,l2,dir){return ik(a[0],a[1],b[0],b[1],l1,l2,dir)}
const limb=(pts,w,col,hi)=>{const d='M'+pts.map(p=>p.join(' ')).join(' L');return L(d,INK,w+9)+L(d,col,w)+(hi?L(d,hi,w*.22,`opacity=".5" transform="translate(-${w*.18} -${w*.12})"`):'')};
const glove=(p,rot,open)=>G(p[0],p[1],1,(open?L('M6 -12 L34 -28 M12 -2 L44 -6 M12 10 L40 14 M-4 16 L12 36',INK,21)+L('M6 -12 L34 -28 M12 -2 L44 -6 M12 10 L40 14 M-4 16 L12 36','#f6f1e8',13):'')+E(4,0,26,23,'#f6f1e8',5)+E(-4,-8,11,7,'#fff',0)+(open?'':L('M8 -6 h16 M8 4 h18 M6 13 h14','#c9bfb2',3.5))+R(-30,-19,13,38,'#fff',5,4)+R(6,-14,8,13,'url(#gold)',3,2.5)+R(8,2,8,13,'url(#gold)',3,2.5),rot);

const clasped=(x,y)=>G(x,y,1,E(-13,4,25,27,'#f6f1e8',5)+E(13,4,25,27,'#f6f1e8',5)+[-14,-2,10].map((v,i)=>L(`M-20 ${v} Q0 ${v-9} 16 ${v+3}`,INK,13)+L(`M-20 ${v} Q0 ${v-9} 16 ${v+3}`,'#f6f1e8',7)).join('')+R(-22,-9,8,13,'url(#gold)',3,2.5)+R(15,2,8,13,'url(#gold)',3,2.5)+R(-40,18,32,14,'#fff',5,4)+R(8,18,32,14,'#fff',5,4));
// ---- the rich man. origin = floor between his feet. p: pose (see scene.js)
function rich(p){
 const {yaw=.5,drop=0,lean=0,sq=0,kn=0,tail=0,tail2=0,hat=[0,0,0],f={}}=p;
 const hipY=-150+drop, fF=p.fF||[46,0], fN=p.fN||[-46,0];
 const leg=(hip,foot,kneel)=>{const k=bend(hip,[foot[0],foot[1]-22],80,80,-1),kk=[lerp(k[0],hip[0]+(hip[0]<0?100:75),kneel),lerp(k[1],-22,kneel)],ft=[foot[0],foot[1]-22];
  return limb([hip,kk,ft],46,'#2b2033','#8b6aa0')+G(foot[0],foot[1],1,P('M-30 -34 Q-38 -4 -32 0 H52 Q66 -16 36 -28 Q18 -34 6 -40Z','#17121c',5)+E(28,-22,16,6,'#fff',0,'opacity=".45"')+R(-30,-36,40,16,'#eee7da',6,3),kneel*(foot[0]<0?40:0))};
 const c=Math.cos(rad(lean)),n=Math.sin(rad(lean)),up=(x,y)=>[x*c-(y-hipY)*n,hipY+x*n+(y-hipY)*c];   // lean about the hips
 const shF=up(112,hipY-170),shN=up(-112,hipY-170);
 const arm=(sh,h,b,open,hr,el)=>{const e=el?[el[0],el[1],h[0],h[1]]:bend(sh,h,102,102,b),a=Math.atan2(h[1]-e[1],h[0]-e[0])*180/Math.PI;return limb([sh,[e[0],e[1]],[e[2],e[3]]],52,'#5b2a86','#c79af0')+(p.clasp?'':glove([e[2],e[3]],a+(hr||0),open))};
 const hF=p.hF||[170,hipY-40],hN=p.hN||[-170,hipY-40];
 const coatTail=(sx,a,col)=>{const y=hipY-20;return G(sx,y,1,P(`M-34 -20 Q-46 60 ${-44+a*.4} 112 Q${-6+a*.3} 96 ${10+a*.25} 118 Q30 60 34 -20Z`,col,6),a)};
 let g=leg([55,hipY],fF,kn)+(p.front?'':arm(shF,hF,p.bF??1,p.oF,p.rF,p.eF))+coatTail(-92,tail,'#47206b')+coatTail(88,tail2,'#47206b')+leg([-55,hipY],fN,kn);
 // body
 let b=P(`M-96 ${hipY-232} C-190 ${hipY-200} -196 ${hipY+24} -100 ${hipY+34} C-40 ${hipY+58} 70 ${hipY+58} 122 ${hipY+26} C196 ${hipY-12} 178 ${hipY-204} 96 ${hipY-232}Z`,'url(#coat)',7)
  +P(`M-26 ${hipY-232} Q-8 ${hipY-80} 22 ${hipY-62} Q52 ${hipY-100} 76 ${hipY-232}Z`,'#f7f0e2',5)
  +P(`M-26 ${hipY-232} L-62 ${hipY-176} L-36 ${hipY-164} L22 ${hipY-62} Q-6 ${hipY-140} -2 ${hipY-232}Z M76 ${hipY-232} L112 ${hipY-170} L84 ${hipY-162} L22 ${hipY-62} Q56 ${hipY-140} 52 ${hipY-232}Z`,'#3f1a62',5)
  +[-30,18].map(y=>C(44,hipY+y,11,'url(#gold)',4)).join('')
  +L(`M30 ${hipY-40} q48 44 96 -2`,'url(#gold)',6)+C(126,hipY-42,14,'url(#gold)',4)
  +P(`M26 ${hipY-216} l-30 -17 v36z M26 ${hipY-216} l30 -17 v36z`,'#c8203f',4)+C(26,hipY-216,9,'#a3152f',4)
  +L(`M-150 ${hipY-70} q14 60 52 84`,'#c79af0',9,'opacity=".45"');
 g+=`<g transform="rotate(${lean} 0 ${hipY})">${b}</g>`;
  if(p.front)g+=arm(shF,hF,p.bF??1,p.oF,p.rF,p.eF);
 const hp=up(14,hipY-300+(p.neck||0));
 g+=G(hp[0],hp[1],1,richHead(yaw,f,hat),lean*.5+(p.tilt||0));
 g+=arm(shN,hN,p.bN??-1,p.oN,p.rN,p.eN);if(p.clasp)g+=clasped((hF[0]+hN[0])/2,(hF[1]+hN[1])/2);
 return CHR(`<g transform="translate(0 0)">${g}</g>`,{x:p.x,Y:p.y,s:p.s,dir:1,rot:0,ft:0,q:sq,k:1,sh:false})}
function richHead(yaw,f,hat){
 const R0=104,{brow=0,eye=1,pup=1,mo=0,smile=0,tear=0,glint=0,sweat=0,look=[0,0]}=f, at=(th,r=R0)=>[r*Math.sin(th+yaw),Math.max(.12,Math.cos(th+yaw))];
 let s=C(0,0,R0,'url(#skin)',6);
 for(const th of[-1.75,1.75]){const[x,c]=at(th,104);if(Math.cos(th+yaw)>-.5)s+=E(x,8,18,28,'url(#skin)',5)+L(`M${x-4} -4 q12 10 0 24`,'#a4573f',4)}
 // hair tufts at the sides
 for(const th of[-1.45,1.45]){const[x]=at(th,100);if(Math.cos(th+yaw)>-.3)s+=P(`M${x-16} -34 q22 -14 30 8 q8 20 -6 30 q-2 -16 -14 -14 q4 -14 -10 -24z`,'#2a2130',4)}
 for(const sd of[-1,1]){const th=sd*.36+yaw,c=Math.cos(th);if(c<.05)continue;const x=R0*.97*Math.sin(th),w=23*Math.max(.25,c),h=27*eye;
  if(h<5)s+=L(`M${x-w} -10 Q${x} 4 ${x+w} -10`,INK,6);else s+=E(x,-12,w,h,'#fff',5)+E(x+look[0]*w*.4,-12+look[1]*h*.4,11*pup*Math.max(.4,c),12*pup,'#221420',0)+C(x+look[0]*w*.4-3,-17+look[1]*h*.4,4*pup,'#fff',0);
  // brows: brow>0 raises inner ends (pleading)
  const by=-12-h-14;s+=L(`M${x-w*sd*-1} ${by-brow*16} Q${x} ${by-10} ${x+w*sd*1.25} ${by+brow*12}`,'#2a2130',13)}
 // short pointed black beard, then the mouth on top of it so it always reads
 const[mx,mc]=at(0,94);
 s+=G(mx,0,[Math.max(.5,mc),1],P(`M-78 40 Q-56 66 -34 56 Q-14 48 0 54 Q14 48 34 56 Q56 66 78 40 Q74 92 34 112 L0 ${150+mo*14} L-34 112 Q-74 92 -78 40Z`,'#1b1520',5)+L('M-40 100 L-8 130 M40 100 L16 124','#4a3d55',5));
 if(mo>.05)s+=E(mx,66+mo*8,27*mc*(.7+.3*mo),6+mo*27,'#4c0f1d',5)+E(mx,70+mo*22,16*mc,mo*10,'#e0607a',0)+R(mx+5*mc,61-mo*19,13*mc,15,'url(#gold)',3,2.5);
 else s+=L(`M${mx-22*mc} ${70} Q${mx} ${70+smile*20} ${mx+22*mc} ${70}`,'#f3b8a8',8)+(smile>.3?R(mx+6,71+smile*6,11,9,'url(#gold)',2,2):'');
 if(glint>0){const gx=mx+14*mc,gy=mo>.05?66-mo*19:76,k=22*glint;s+=P(`M${gx} ${gy-k} Q${gx+3} ${gy-3} ${gx+k} ${gy} Q${gx+3} ${gy+3} ${gx} ${gy+k} Q${gx-3} ${gy+3} ${gx-k} ${gy} Q${gx-3} ${gy-3} ${gx} ${gy-k}Z`,'#fff7c8',2)}
 const[nx,nc]=at(0,108);s+=E(nx,18,19*(.8+.2*nc),22,'#ee9c86',5)+E(nx-6,11,5,7,'#fff',0,'opacity=".5"')+E(at(-.72,90)[0],30,17*at(-.72)[1],10,'#ef7d76',0,'opacity=".55"')+E(at(.72,90)[0],30,17*at(.72)[1],10,'#ef7d76',0,'opacity=".55"');
 for(const[i,th,d]of[[0,-.75,0],[1,.75,.37],[2,-.95,.62],[3,.98,.2]])if(tear>0&&i<tear*4){const k=(((T+d)*1.7)%1),x=at(th,90)[0]+(th<0?-1:1)*k*70,y=-6+k*k*150-k*50;s+=P(`M${x} ${y-16} q14 18 0 24 q-14 -6 0 -24z`,'#9fe0ff',3)}
 if(sweat>0)for(const[i,x,y]of[[0,-66,-66],[1,70,-52],[2,-84,-30]]){const k=(T*1.3+i*.4)%1;if(i<sweat*3)s+=P(`M${x} ${y+k*50} q11 15 0 22 q-11 -7 0 -22z`,'#bfeaff',3,`opacity="${1-k*.6}"`)}
 // small gold crown, worn crooked
 s+=G(14+hat[0],-90+hat[1],1,P('M-56 0 L-70 -66 L-32 -36 L0 -82 L32 -36 L70 -66 L56 0 Q0 16 -56 0Z','url(#gold)',6)+P('M-57 -14 Q0 2 57 -14 L56 0 Q0 16 -56 0Z','#d79a2a',4)+C(-70,-68,9,'url(#gold)',4)+C(0,-84,10,'url(#gold)',4)+C(70,-68,9,'url(#gold)',4)+C(0,-22,10,'#d3203f',3)+C(-32,-14,6,'#2b8fd6',3)+C(32,-14,6,'#2b8fd6',3)+L('M-52 -44 L-44 -18','#fff',7,'opacity=".6"'),14+hat[2]);
 return s}

// ---- clocks
function dclock(x,y,r,a,o={}){const h=a/12;let s=E(6,10,r*1.08,r*1.08,'#000',0,'opacity=".32"')+C(0,0,r*1.08,'url(#gold)',5)+C(0,0,r*.92,o.face||'url(#dial)',4);
 for(let i=0;i<12;i++){const q=i*Math.PI/6;s+=L(`M${Math.sin(q)*r*.72} ${-Math.cos(q)*r*.72} L${Math.sin(q)*r*.83} ${-Math.cos(q)*r*.83}`,'#3a2418',i%3?r*.028:r*.06)}
 if(o.blur>0)s+=`<g opacity="${o.blur*.3}">${[1,2,3,4].map(i=>L(`M0 0 L0 ${-r*.72}`,'#3a2418',r*.05,`transform="rotate(${a-i*o.step})"`)).join('')}</g>`;
 s+=L(`M0 ${r*.1} L0 ${-r*.72}`,'#2a1710',r*.05,`transform="rotate(${a})"`)+L(`M0 ${r*.08} L0 ${-r*.48}`,'#2a1710',r*.085,`transform="rotate(${h+40})"`)+C(0,0,r*.08,'url(#gold)',3)+P(`M${-r*.7} ${-r*.25} A${r*.75} ${r*.75} 0 0 1 ${r*.1} ${-r*.76} Q${-r*.35} ${-r*.5} ${-r*.7} ${-r*.25}Z`,'#fff',0,'opacity=".22"');
 return G(x+(o.sh||0)*Math.sin(T*71+x),y+(o.sh||0)*Math.cos(T*83+y),1,s)}
const pendulum=(x,y,l,a)=>G(x,y,1,L(`M0 0 L0 ${l}`,'url(#gold)',7)+C(0,l,l*.16,'url(#gold)',5),a);
function cuckoo(x,y,s,open,a){return G(x,y,s,E(8,90,130,120,'#000',0,'opacity=".25"')+pendulum(-40,150,130,Math.sin(a)*20)+pendulum(45,150,90,-Math.sin(a*1.3)*18)
 +R(-100,-40,200,200,'url(#wood)',16)+P('M-142 -30 L0 -158 L142 -30 L120 -10 L0 -112 L-120 -10Z','#8a2f22',6)+P('M-92 -36 L0 -114 L92 -36Z','url(#wood)',5)
 +R(-36,-66,72,62,'#1a0c08',30)+G(-36,-35,[1-open*1.6,1],R(0,-31,72,62,'#b9743a',26,5)+C(56,0,5,'url(#gold)',3))+`<g transform="translate(0 78)">${dclock(0,0,58,a*20)}</g>`)}
const bird=(s=1,eye=1,flap=0)=>G(0,0,s,E(0,0,38,32,'url(#bird)',5)+P(`M-6 4 q-30 ${-10-flap*30} -46 ${-flap*34} q6 30 40 26z`,'#e79b17',4)+P('M32 -8 L62 0 L32 10Z','#ff6b2c',4)+C(14,-10,10,'#fff',3)+C(17,-10,5*eye,INK,0)+P('M-8 -30 q4 -22 14 -2 q10 -18 12 4z','#e79b17',4)+P('M-36 2 l-26 -14 l4 22z','#e79b17',4));

// ---- props
const keyP=()=>L('M-10 0 H120 M84 4 v30 M112 4 v24',INK,28)+L('M-10 0 H120 M84 4 v30 M112 4 v24','url(#goldf)',18)
 +P('M-92 34 V-24 L-78 -44 L-64 -24 V-34 L-46 -60 L-28 -34 V-24 L-14 -44 L0 -24 V34Z','url(#gold)',6)+R(-56,0,20,34,'#3a2010',10,4)+C(-78,-6,6,'#3a2010',3)+C(-14,-6,6,'#3a2010',3);
const planeP=()=>P('M-10 -6 L-46 -66 H-22 L34 -8Z','#c9d6ea',5)+P('M-96 -8 L-116 -52 H-96 L-68 -14Z','#e0344a',5)+P('M-100 -14 Q0 -34 82 -14 Q116 0 82 14 Q0 28 -96 8Z','url(#plane)',5)+P('M-8 6 L-54 60 H-28 L40 8Z','#eef3fb',5)+[-40,-12,16,44].map(x=>C(x,-5,8,'#2b6fd6',3)).join('')+P('M74 -15 q22 4 26 14 h-30z','#2b6fd6',3)+L('M-92 6 H70','#e0344a',7);
const notes=()=>[2,1,0].map(i=>G(i*7-6,-i*15,1,R(-70,-26,140,52,'#5fb978',8,5)+R(-58,-18,116,36,'none',5,2.5)+E(0,0,19,17,'#d5f3da',3),i*5-5)).join('')+R(-12,-58,24,86,'#f4e3b0',4,4);
const coin=sq=>E(0,0,22,22*sq,'url(#gold)',4)+E(0,0,11,11*sq,'none',3);
