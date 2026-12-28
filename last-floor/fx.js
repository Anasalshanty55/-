// fx.js: camera moves, transitions and impact effects. All pure in t (safe for parallel rendering).
// A shot returns {w,c,l,o}: o = screen overlay drawn above the camera (1920x1080). POST = whole-frame filter, reset each frame.
let POST={};
// ---- camera (c is what you put in {c:...})
const push=(t,x,y,z,rate=4)=>({x,y,z:z*(1+rate/100*t)});                      // constant push-in, rate = % of zoom per second
const punch=(c,t,at,x,y,z)=>t<at?c:{x,y,z:z*(1+.05*Math.exp(-(t-at)*9)+.03*(t-at))}; // hard jump closer at `at`, then keeps creeping
const whip=(c,t,d,o={})=>{const D=o.dur??.22,s=o.sgn??1,ax=o.y?'y':'x',base=o.y?540:960;let p=0,k=0;   // o.in / o.out: at shot start / end
 if(o.out){const q=clamp((t-(d-D))/D);p=q;k=s*q*q*q}if(o.in){const q=1-clamp(t/D);if(q>p){p=q;k=-s*q*q*q}}
 if(p>0)POST.blur=[o.y?0:70*p*p,o.y?70*p*p:0];return{...c,[ax]:(c[ax]??base)+k*520/(c.z||1)}};
// ---- overlays (put in {o:...}, concatenate with +)
const full=(f,op=1)=>`<rect x="-10" y="-10" width="1940" height="1100" fill="${f}" opacity="${op}"/>`;
const speedLines=(cx=960,cy=540,k=1,col='#fff',n=64)=>{if(k<=0)return'';const s=Math.floor(T*15);let g='';
 for(let i=0;i<n;i++){const a=(i+rnd(i+s*7)*.8)/n*6.283,r0=480+rnd(i*3+s)*420,w=.006+rnd(i*5+s)*.012,R1=1700;
  g+=`M${cx+Math.cos(a)*r0} ${cy+Math.sin(a)*r0} L${cx+Math.cos(a-w)*R1} ${cy+Math.sin(a-w)*R1} L${cx+Math.cos(a+w)*R1} ${cy+Math.sin(a+w)*R1}Z `}
 return P(g,col,0,`opacity="${.8*k}"`)};
const ring=(t,at,x=960,y=540,col='#fff',dur=.45)=>{const k=(t-at)/dur;if(k<0||k>=1)return'';const e=1-Math.pow(1-k,3);
 return `<ellipse cx="${x}" cy="${y}" rx="${90+e*900}" ry="${(90+e*900)*.62}" fill="none" stroke="${col}" stroke-width="${34*(1-k)+2}" opacity="${1-k}"/>`};
// impact frame: 1 frame negative ink, 1 frame ink, then a white wash. Put shk(t,at,22,.35) on the camera and a sound on `at`.
const impact=(t,at,x=960,y=540)=>{const f=Math.floor((t-at)*30+1e-4);if(f<0||f>14)return'';
 if(f<2){POST.f=`grayscale(1) contrast(14)${f?'':' invert(1)'}`;return speedLines(x,y,1,'#000',90)}
 return (f<6?full('#fff',.6*(1-(f-2)/4)):'')+speedLines(x,y,1-(f-2)/12)+ring(t,at+2/30,x,y)};
const dim=k=>k>0?full('#05030f',clamp(k)):'';                                  // darken before a hit (anticipation) or fade out
const motes=(n=40,col='#fff',rise=34,op=.45)=>Array.from({length:n},(_,i)=>{const r=2+rnd(i+3)*5,y=1080-((rnd(i+9)*1080+T*rise*(.4+rnd(i)))%1100);
 return C(rnd(i)*1920+wob(T,.12+rnd(i+1)*.2,26,rnd(i+2)),y,r,col,0,`opacity="${op*(.35+.65*rnd(i+4))}"`)}).join('');
const rays=(x=960,y=-160,k=.16,col='#dff6ff')=>Array.from({length:9},(_,i)=>{const a=(i-4)*.2+wob(T,.07,.05,i*.37),w=.035+rnd(i)*.04;
 return P(`M${x} ${y} L${x+Math.sin(a-w)*1700} ${y+Math.cos(a-w)*1700} L${x+Math.sin(a+w)*1700} ${y+Math.cos(a+w)*1700}Z`,col,0,`opacity="${k*(.5+.5*rnd(i+8))}" style="mix-blend-mode:screen"`)}).join('');
// ---- transitions (the cut itself sits at the shot boundary; call with {out} on one shot and {in} on the next)
const wipe=(t,d,o={},col='#f4f8ff')=>{const D=o.dur??.33;let p=0;if(o.in&&t<D)p=.5+t/D*.5;if(o.out&&t>d-D)p=(t-(d-D))/D*.5;if(p<=0||p>=1)return'';
 const k=1-Math.abs(p-.5)*2;return Array.from({length:40},(_,i)=>{const q=clamp(k*1.5-rnd(i)*.5),x=(i%8)*260+40+rnd(i+1)*80,y=(i/8|0)*250+20+(.5-p)*260;
  return q>0?C(x,y,q*235,col,7,`opacity="${clamp(q*3)}"`):''}).join('')+(k>.9?full(col,(k-.9)*10):'')};
const sink=(t,d,D=.3,col='#05030f')=>{const k=ease(clamp((t-(d-D))/D));return k>0?grad('#05030f00',col,g=>R(-10,1080-k*1500,1940,420,g,0,0))+R(-10,1499-k*1500,1940,1500,col,0,0):''}; // tilt down into the dark
const iris=(t,a,b,x=960,y=540,col='#05030f')=>{const k=span(t,a,b);if(k>=1)return'';const r=k*1500;
 return `<path fill="${col}" fill-rule="evenodd" d="M-10 -10H1930V1090H-10Z M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z"/>`};
const dot=(x=960,y=540,col='#6dffc0',k=1)=>C(x,y,46,col,0,`opacity="${.14*k}"`)+C(x,y,20,col,0,`opacity="${.3*k}"`)+C(x,y,7+wob(T,1.3,1.5),'#eafff4',0,`opacity="${k}"`);
// ---- story progress counter (level / year / depth): a number the viewer watches grow
const arNum=n=>String(n).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);
const counter=(x,y,label,value,k=1)=>G(x,y,back(k),R(-170,-78,340,156,'#1d1830',34,8)+R(-152,-62,304,124,'none',24,3,'stroke="#ffd76a"')+X(0,-22,label,40,'#fff')+X(0,48,arNum(value),66,'#ffd76a'));
