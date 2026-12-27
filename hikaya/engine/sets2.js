let BG=null,REC=null,IDX=0,CUR=null,SN=0;
const spr=(t,f=2.4,d=7)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(f*6.283*t);
const setB=(k,o={},e={})=>{BG={k,o,objs:[],...e};return''};
var room=o=>setB('room',{k:'flat'}),palR=()=>setB('room',{k:'palace'}),shop=()=>setB('room',{k:'shop'}),works=()=>setB('room',{k:'works'}),kitchen=()=>setB('room',{k:'kitchen'}),clinic=()=>setB('room',{k:'clinic'}),bedroomF=()=>setB('room',{k:'bed'}),door=()=>'';
var city=(o={})=>setB('city',{sky:o.night===0?'day':'night',...(o.lit?{lit:1}:{}),...(o.mx?{mx:o.mx<960?-20:22}:{})});
var road=()=>{BG.o.road=1;return''};
const light=(x,y,r,c,d=.65,g=.45)=>light0(x,y,r*1.1,c,d*(BG&&BG.dk||.5),g*.5);
const tower=(x,y,s=1,o={})=>{BG.objs.push({k:'tower',x,s,d:4,...o});BG.o.pz=1;return''};
const palace=(x,y,s=1)=>{BG.objs.push({k:'palace',x,s:s*1.05,d:4.6});BG.o.park=1;delete BG.o.pz;return''};
const col=(a,b,o={})=>setB('void',{a,b,...o});
const W3w=(x,k)=>{BG.o.w=1;BG.o.win=[{x:(x+200-960)/100*1.5/2.5,y:2.75,w:2.5,h:2.7,k,c:'#c93a44'}];return''};
const C3=o=>{BG.c3=o;return''};
const NIGHTC=(t,h)=>{const p=ease(cl(t/1.45)),dr=cl((t-1.2)/3),j=t>h?Math.exp(-(t-h)*5)*.16:0;return C3({fov:lerp(46,32,p),p:[lerp(5.5,2.6,p)-dr*1.4+Math.sin(t*90)*j,lerp(1.6,9.5,p)+dr*.7+Math.cos(t*77)*j,lerp(21,16,p)-dr*.9],l:[Math.sin(t*70)*j,lerp(6,18.3,p),-6],roll:lerp(.05,-.015,p)})};
// ---- acting: steps in a pose become anticipation + spring overshoot
function ACT(ty,v,e,m){const i=IDX++;if(REC){REC.push({ty,v,e,m});return null}
 const A=CUR&&CUR.ch[i],o=v.slice();let q=wob(T,.45,.006,i*.3);CH.push(m);
 if(A){for(const E of A.st){const a=CUR.t-E.t;if(a>=0&&a<.8&&!CUR.cuts.some(c=>c>E.t+.001&&c<=CUR.t)){const r=1-spr(a);E.d.forEach((x,j)=>o[j]-=x*r)}else if(a<0&&a>-.13&&!CUR.cuts.some(c=>c<=E.t&&c>CUR.t)){const r=.11*Math.sin((a+.13)/.13*3.14);E.d.forEach((x,j)=>o[j]-=x*r)}}
  for(const c of A.ey){const a=CUR.t-c;if(a>0&&a<.5)q+=Math.exp(-8*a)*Math.sin(6.283*3*a)*.075}}
 const g=CUR?CUR.t-(CUR.cuts.filter(c=>c<=CUR.t).pop()||0):9;if(g<.5)q-=Math.exp(-8*g)*Math.cos(6.283*2.6*g)*.028;return{v:o,q}}
const AN={};let CH=[];
function snap(n,t,d){const g0=gid,T0=T;T=ST[n-1]+t;REC=[];IDX=0;BG=null;const r=S[n](t,d),o={ch:REC,c:r.c,b:BG&&BG.k+(BG.o.k||'')+(BG.c3?1:0)};REC=null;T=T0;gid=g0;return o}
function analyse(n,d){if(AN[n])return AN[n];const h=1/90,cuts=[],ch=[];let a=snap(n,0,d);const cutQ=(a,b)=>a.b!==b.b||Math.abs(a.c.x-b.c.x)>22||Math.abs(a.c.y-b.c.y)>26||Math.abs(a.c.z-b.c.z)>.06||a.ch.map(x=>x.ty).join()!==b.ch.map(x=>x.ty).join();
 const big=(a,b)=>a.ch.map((x,i)=>{const y=b.ch[i];return y?Math.max(...x.v.map((v,j)=>Math.abs(v-y.v[j])*(j==8?4:1))):0});
 for(let t=h;t<d;t+=h){const b=snap(n,t,d);if(cutQ(a,b))cuts.push(t);else{const m=big(a,b);m.forEach((x,i)=>{const c=ch[i]??={st:[],ey:[]};if(a.ch[i].e!==b.ch[i].e&&!(c.ey.length&&t-c.ey[c.ey.length-1]<.3))c.ey.push(t);if(x>13){let l=t-h,r=t,L=a,R=b;for(let k=0;k<5;k++){const mt=(l+r)/2,M=snap(n,mt,d);if(M.ch.length<=i)return;if(big(L,M)[i]>big(M,R)[i]){r=mt;R=M}else{l=mt;L=M}}if(big(L,R)[i]>x*.6)c.st.push({t:r,d:R.ch[i].v.map((v,j)=>v-L.ch[i].v[j])})}})}a=b}
 return AN[n]={cuts,ch:Object.assign([],ch)}}
// ---- character finish: shade + directional rim + pale outline + floor shadow
let LK={rim:'#ffe2a6',sh:'#26306e',so:.42,sd:1};
const RIMF=()=>[1,-1].map(d=>[0,1].map(k=>`<filter id="cf${k}${d}" x="-12%" y="-10%" width="124%" height="120%" color-interpolation-filters="sRGB">
<feOffset in="SourceAlpha" dx="${-20*d*LK.sd}" dy="-14"/><feGaussianBlur stdDeviation="11" result="b"/><feComposite in="SourceAlpha" in2="b" operator="out" result="s0"/><feFlood flood-color="${LK.sh}" flood-opacity="${LK.so}"/><feComposite in2="s0" operator="in" result="s1"/>
<feOffset in="SourceAlpha" dx="${3*d*LK.sd}" dy="2.5" result="c"/><feComposite in="SourceAlpha" in2="c" operator="out" result="r0"/><feFlood flood-color="${LK.rim}" flood-opacity="${LK.ro??.7}"/><feComposite in2="r0" operator="in" result="r1"/>
${k?`<feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="d"/><feFlood flood-color="${LK.out||'#8a664a'}" flood-opacity="${LK.oo??.55}"/><feComposite in2="d" operator="in" result="o"/>`:''}<feMerge>${k?'<feMergeNode in="o"/>':''}<feMergeNode in="SourceGraphic"/><feMergeNode in="s1"/><feMergeNode in="r1"/></feMerge></filter>`).join('')).join('')+`<filter id="shf" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 .07 0 0 0 0 .05 0 0 0 0 .2 0 0 0 .42 0"/><feGaussianBlur stdDeviation="5"/></filter>`;
function CHR(g,o){const {x,Y,s,dir,rot,ft,q,k,sh}=o,id='c'+gid++,f=ft,sx=1-q*.7,sy=1+q;const fl=LK.sd*dir;
 return `<g transform="translate(${x} ${Y}) scale(${s*dir} ${s}) rotate(${rot})">${sh&&LK.floor!==0?`<g transform="translate(0 ${f}) matrix(1 0 ${-.75*fl} .2 0 0) translate(0 ${-f})" filter="url(#shf)">${g.replace(/clip-path="[^"]*"/g,'')}</g><ellipse cx="0" cy="${f-2}" rx="66" ry="11" fill="#120c33" opacity=".32"/>`:''}<g transform="translate(0 ${f}) scale(${sx} ${sy}) translate(0 ${-f})"><g filter="url(#cf${k?1:0}${dir<0?-1:1})">${g}</g></g></g>`}
const lit=i=>i?`<g filter="url(#cf01)">${i}</g>`:'';
