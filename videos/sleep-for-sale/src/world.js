// the places: real 3D toon sets built in code, each with its own shape, light and props
import {FLAT,THREE,V,col,inked,outlineMat,toonMat} from './core.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};

// ---------- painted textures (canvas), Arabic is joined by the browser
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const noise=(g,w,h,n,a,seed=1)=>{if(FLAT)return;for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd(i+seed)>.5?'255,255,255':'0,0,0'},${a*rnd(i*3+seed)})`;const r=1+rnd(i*5)*5;g.fillRect(rnd(i*7+seed)*w,rnd(i*11)*h,r,r)}};
const fill=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
// flat look: a gradient becomes hard-edged bands
const bands=(g,h,stops)=>{const s=g.createLinearGradient(0,0,0,h),at=k=>{let i=0;while(i<stops.length-2&&k>stops[i+1][0])i++;const[a,c]=stops[i],[b,d]=stops[i+1];return'#'+col(c).lerp(col(d),(k-a)/(b-a)).getHexString(THREE.LinearSRGBColorSpace)};
  if(!FLAT){stops.forEach(q=>s.addColorStop(...q));return s}for(let i=0;i<5;i++){const c=at(i/4);s.addColorStop(i/5,c);s.addColorStop((i+1)/5,c)}return s};
export const T={
  plaster:c=>cv(512,512,(g,w,h)=>{fill(g,w,h,c);noise(g,w,h,2600,.07);for(let i=0;i<(FLAT?0:14);i++){const r=g.createRadialGradient(rnd(i)*w,rnd(i+1)*h,2,rnd(i)*w,rnd(i+1)*h,30+rnd(i+2)*90);r.addColorStop(0,'rgba(0,0,0,.08)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,w,h)}}),
  planks:(c,l='rgba(30,12,8,.55)')=>cv(512,512,(g,w,h)=>{fill(g,w,h,c);for(let i=0;i<8;i++){const x=i*64;g.fillStyle=`rgba(${rnd(i)>.5?'255,220,180':'40,10,0'},${.06+rnd(i+9)*.1})`;g.fillRect(x,0,64,h);g.fillStyle=l;g.fillRect(x,0,3,h);g.fillRect(x,rnd(i+3)*h,64,3);
    g.strokeStyle='rgba(60,25,10,.25)';for(let j=0;j<(FLAT?0:4);j++){g.beginPath();g.moveTo(x+10+j*13,0);g.bezierCurveTo(x+4+j*15,h*.3,x+30+j*8,h*.6,x+12+j*13,h);g.stroke()}}noise(g,w,h,900,.06)}),
  brick:(c,m='#2a2230')=>cv(512,512,(g,w,h)=>{fill(g,w,h,m);for(let r=0;r<12;r++)for(let i=-1;i<6;i++){const x=i*96+(r%2)*48,y=r*43;g.fillStyle=c;g.fillRect(x+3,y+3,90,37);g.fillStyle=`rgba(${rnd(r*9+i)>.5?'255,255,255':'0,0,0'},${rnd(r+i*7)*(FLAT?.07:.16)})`;g.fillRect(x+3,y+3,90,37);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+3,y+3,90,5)}noise(g,w,h,1500,.09)}),
  tiles:(a,b,m='rgba(0,0,0,.35)')=>cv(512,512,(g,w,h)=>{for(let r=0;r<4;r++)for(let i=0;i<4;i++){g.fillStyle=(r+i)%2?a:b;g.fillRect(i*128,r*128,128,128);g.strokeStyle=m;g.lineWidth=4;g.strokeRect(i*128,r*128,128,128);g.strokeStyle=`rgba(255,255,255,${FLAT?0:.18})`;g.lineWidth=2;g.beginPath();g.moveTo(i*128+12,r*128+100);g.lineTo(i*128+100,r*128+12);g.stroke()}noise(g,w,h,700,.05)}),
  stripes:(a,b,n=8)=>cv(256,256,(g,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?a:b;g.fillRect(i*w/n,0,w/n+1,h)}noise(g,w,h,300,.06)}),
  rug:(a,b,c)=>cv(512,384,(g,w,h)=>{fill(g,w,h,a);g.strokeStyle=b;g.lineWidth=22;g.strokeRect(24,24,w-48,h-48);g.strokeStyle=c;g.lineWidth=8;g.strokeRect(54,54,w-108,h-108);for(let i=0;i<5;i++){g.save();g.translate(96+i*80,h/2);g.rotate(Math.PI/4);g.fillStyle=i%2?b:c;g.fillRect(-34,-34,68,68);g.fillStyle=a;g.fillRect(-16,-16,32,32);g.restore()}noise(g,w,h,2000,.1)}),
  sign:(txt,bg,fg,w=512,h=192,fs=92,sub)=>cv(w,h,g=>{fill(g,w,h,bg);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(14,14,w-28,h-28);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.font=`900 ${fs}px Alexandria`;g.fillText(txt,w/2,sub?h*.38:h*.52);if(sub){g.font=`900 ${fs*.55}px Alexandria`;g.fillText(sub,w/2,h*.74)}}),
  nightWin:()=>cv(512,512,(g,w,h)=>{const s=bands(g,h,[[0,'#101a4a'],[1,'#5a3f7a']]);g.fillStyle=s;g.fillRect(0,0,w,h);g.fillStyle='#fff6d0';g.beginPath();g.arc(380,110,46,0,7);g.fill();for(let i=0;i<60;i++){g.fillRect(rnd(i)*w,rnd(i+50)*h*.6,3,3)}
    for(let i=0;i<9;i++){const x=i*60-10,ht=130+rnd(i+4)*170;g.fillStyle='#161233';g.fillRect(x,h-ht,56,ht);g.fillStyle='#ffd27a';for(let a=0;a<9;a++)for(let b=0;b<3;b++)if(rnd(i*31+a*7+b)>.55)g.fillRect(x+8+b*16,h-ht+12+a*30,9,14)}}),
  facade:(wall,seed,lit='#ffd27a')=>cv(512,768,(g,w,h)=>{fill(g,w,h,wall);noise(g,w,h,2000,.08,seed);for(let r=0;r<5;r++)for(let i=0;i<4;i++){const x=34+i*122,y=36+r*140;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x-8,y-8,92,108);const on=rnd(seed+r*13+i)>.5;g.fillStyle=on?lit:'#232a52';g.fillRect(x,y,76,92);g.strokeStyle='#1b1420';g.lineWidth=6;g.strokeRect(x,y,76,92);g.beginPath();g.moveTo(x+38,y);g.lineTo(x+38,y+92);g.stroke();if(on&&rnd(seed+r+i*5)>.6){g.fillStyle='#3a2030';g.beginPath();g.arc(x+26,y+56,14,0,7);g.fill();g.fillRect(x+8,y+66,36,26)}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-12,y+98,100,10)}}),
  sky:(a,b,c,stars=0,sun)=>cv(1024,512,(g,w,h)=>{const s=bands(g,h,[[0,a],[.62,b],[1,c]]);g.fillStyle=s;g.fillRect(0,0,w,h);for(let i=0;i<stars;i++){g.fillStyle=`rgba(255,250,230,${.3+rnd(i)*.7})`;const r=1+rnd(i+1)*2.4;g.beginPath();g.arc(rnd(i+2)*w,rnd(i+3)*h*.7,r,0,7);g.fill()}
    if(sun&&FLAT){g.fillStyle='#fff3cf';g.beginPath();g.arc(w*sun[0],h*sun[1],sun[2]*.35,0,7);g.fill()}else if(sun){const q=g.createRadialGradient(w*sun[0],h*sun[1],4,w*sun[0],h*sun[1],sun[2]);q.addColorStop(0,'#fffbe6');q.addColorStop(.25,sun[3]);q.addColorStop(1,'rgba(255,200,150,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}}),
  glow:cv(128,128,g=>{if(FLAT){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(64,64,60,0,7);g.fill();return}const r=g.createRadialGradient(64,64,2,64,64,63);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}),
};

// ---------- a place: its own light uniforms and materials
const VERT=`varying vec3 vN,vW;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG=`uniform vec3 color,amb,sunC,sunD,fogC;uniform vec3 pp[4],pc[4];uniform float emit,useMap,alpha,fogD,dim,gloss;uniform vec2 rep;uniform sampler2D map;varying vec3 vN,vW;varying vec2 vUv;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 base=color;if(useMap>0.){vec4 t=texture2D(map,vUv*rep);base*=t.rgb;}
 float d=dot(n,sunD);vec3 l=amb+sunC*(smoothstep(-.15,.15,d)*.7+smoothstep(.55,.8,d)*.3);
 for(int i=0;i<4;i++){vec3 v=pp[i]-vW;float r=length(v);float k=max(dot(n,v/r),0.)*.75+.25;l+=pc[i]*k/(1.+r*r*1.6);}
 vec3 c=mix(base*l,base,emit)*dim;if(gloss>0.){vec3 h=normalize(sunD+normalize(cameraPosition-vW));c+=gloss*.35*smoothstep(.96,.99,dot(n,h));}
 float f=clamp(1.-exp(-max(0.,length(vW-cameraPosition)-3.)*fogD),0.,1.);gl_FragColor=vec4(mix(c,fogC,f*(1.-emit*.6)),alpha);}`;
// flat look: two tones, no light falloff, muted and pushed back so the cast stands out
const FLATFRAG=`uniform vec3 color,amb,sunC,sunD,fogC;uniform float emit,useMap,alpha,dim;uniform vec2 rep;uniform sampler2D map;varying vec3 vN,vW;varying vec2 vUv;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 base=color;if(useMap>0.){vec4 t=texture2D(map,vUv*rep);base*=t.rgb;}
 float d=dot(n,sunD);vec3 l=clamp(amb*.95+sunC*.55,0.,1.12);l=mix(l,vec3(1.),.32)*mix(vec3(.80,.77,.88),vec3(1.06),step(-.02,d));
 vec3 c=mix(base*l,base,emit);float g=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(g),.2);c=mix(c,fogC,.15*(1.-emit*.5))*dim;gl_FragColor=vec4(c,alpha);}`;
export function place(o){
  const U={amb:{value:col(o.amb)},sunC:{value:col(o.sun)},sunD:{value:V(...o.dir).normalize()},fogC:{value:col(o.fog||(FLAT?o.amb:'#000000'))},fogD:{value:o.fogD||0},dim:{value:1},
    pp:{value:[0,1,2,3].map(i=>V(...(o.lights[i]?.[0]||[0,-50,0])))},pc:{value:[0,1,2,3].map(i=>col(o.lights[i]?.[1]||'#000000').multiplyScalar(o.lights[i]?.[2]??1))}};
  const back=new THREE.Group(),front=new THREE.Group(),cache=new Map();
  const m=(c,q={})=>{const k=c+JSON.stringify(q,(_,v)=>v&&v.isTexture?v.uuid:v);if(!cache.has(k))cache.set(k,new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FLAT?FLATFRAG:FRAG,side:q.side??THREE.FrontSide,transparent:!!q.alpha,depthWrite:!q.alpha,
    uniforms:{...U,color:{value:col(c)},emit:{value:q.emit||0},gloss:{value:q.gloss||0},useMap:{value:q.map?1:0},map:{value:q.map||null},rep:{value:new THREE.Vector2(...(q.rep||[1,1]))},alpha:{value:q.alpha??1}}}));return cache.get(k)};
  const put=(mesh,p,g=back,r)=>{if(FLAT&&g!==front)mesh.traverse(q=>{if(q.material?.side===THREE.BackSide&&q.material!==mesh.material)q.visible=false});mesh.position.set(...p);if(r)mesh.rotation.set(...r);g.add(mesh);return mesh};
  const ink=(geo,mat,w=.01)=>w?inked(geo,mat,w):new THREE.Mesh(geo,mat);
  return{o,U,back,front,m,put,
    box:(w,h,d,mat,p,g,r,e=.02,ow)=>put(ink(new RoundedBoxGeometry(w,h,d,2,Math.min(e,w/2.2,h/2.2,d/2.2)),mat,ow),p,g,r),
    cyl:(r1,r2,h,mat,p,g,r,seg=24,ow)=>put(ink(new THREE.CylinderGeometry(r1,r2,h,seg),mat,ow),p,g,r),
    ball:(rx,ry,rz,mat,p,g,ow,seg=22)=>{const q=new THREE.SphereGeometry(1,seg,Math.round(seg*.75));q.scale(rx,ry,rz);return put(ink(q,mat,ow),p,g)},
    quad:(w,h,mat,p,g,r)=>put(new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat),p,g,r),
    geo:(q,mat,p,g,r,ow)=>put(ink(q,mat,ow),p,g,r),
    glow:(c,s,p,g=back,op=.8)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:T.glow,color:col(c),transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));if(FLAT)sp.material.visible=false;sp.scale.set(s,s,1);sp.position.set(...p);g.add(sp);return sp}};
}
const plant=(P,x,y,z,s=1,g)=>{P.cyl(.1*s,.075*s,.17*s,P.m('#b4553a'),[x,y+.085*s,z],g);for(let i=0;i<9;i++){const a=i*2.4,l=P.ball(.035*s,.16*s,.02*s,P.m(i%2?'#3f9a5a':'#2f7d4a'),[x+Math.sin(a)*.07*s,y+.25*s+rnd(i)*.08*s,z+Math.cos(a)*.07*s],g,.007,12);l.rotation.set(Math.cos(a)*.6,0,-Math.sin(a)*.6)}};
export const jar=(P,p,c,g,s=1)=>{const G=new THREE.Group();G.position.set(...p);(g||P.back).add(G);
  if(FLAT){const glass=inked(new THREE.CylinderGeometry(.085*s,.085*s,.19*s,24),P.m('#'+col(c).lerp(col('#dff2ff'),.72).getHexString(THREE.LinearSRGBColorSpace),{emit:.7}),.0048),lid=inked(new THREE.CylinderGeometry(.062*s,.062*s,.035*s,18),P.m('#b07a3a'),.004);
    glass.position.y=.095*s;lid.position.y=.21*s;G.add(glass,lid);const core=P.ball(.046*s,.058*s,.03*s,P.m(c,{emit:1}),[0,.09*s,.072*s],G,0,14),h=P.glow(c,.4*s,[0,.1*s,0],G);G.userData={core,h};return G}
  P.cyl(.085*s,.085*s,.19*s,P.m('#cfeaff',{alpha:.28,emit:.5}),[0,.095*s,0],G,null,20,0);P.cyl(.088*s,.088*s,.012*s,P.m('#ffffff',{alpha:.6,emit:.8}),[0,.006*s,0],G,null,20,0);
  const core=P.ball(.048*s,.06*s,.048*s,P.m(c,{emit:1}),[0,.09*s,0],G,0,14);P.cyl(.062*s,.062*s,.035*s,P.m('#b07a3a',{gloss:1}),[0,.21*s,0],G,null,18,.006);P.box(.018*s,.12*s,.004,P.m('#ffffff',{alpha:.55,emit:1}),[-.045*s,.1*s,.086*s],G,null,.002,0);const h=P.glow(c,.42*s,[0,.1*s,.04*s],G,.75);G.userData={core,h};return G};
const strip=(P,a,b,n,cols,sag=.25,g)=>{for(let i=0;i<=n;i++){const k=i/n,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k-Math.sin(k*Math.PI)*sag,z=a[2]+(b[2]-a[2])*k,c=cols[i%cols.length];P.ball(.05,.07,.05,P.m(c,{emit:1}),[x,y-.06,z],g,.006,10);P.glow(c,.32,[x,y-.06,z],g,.6)}
  const pts=[...Array(13)].map((_,i)=>{const k=i/12;return V(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*Math.PI)*sag,a[2]+(b[2]-a[2])*k)});P.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.008,5),P.m('#1b1420'),[0,0,0],g,null,0)};
export const ground=(P,w,d,map,rep,c='#ffffff',g)=>P.quad(w,d,P.m(c,{map,rep}),[0,0,0],g,[-Math.PI/2,0,0]);

// =============== 1. the narrow bedroom (night)
export function bedroom(){const P=place({amb:'#6a649e',sun:'#5a6ac0',dir:[.5,.6,.5],lights:[[[1.25,1.35,-.55],'#ffb25e',2.4],[[-.4,1.8,-1.4],'#5a7cff',1.4],[[-1.2,2.2,1.4],'#ff7aa0',.6]]});
  const{m,box,cyl,ball,quad,put}=P,wall=T.plaster('#5d6f9e'),wood=T.planks('#8a5536');
  ground(P,FLAT?12:4.4,FLAT?22:5.4,wood,FLAT?[5.4,8]:[2,2]);
  quad(FLAT?12:4.4,FLAT?7:3,m('#ffffff',{map:wall,rep:[FLAT?5.4:2,FLAT?3.2:1.4]}),[0,FLAT?3.5:1.5,-1.5]);for(const s of[-1,1])quad(5,3,m('#d8d4ee',{map:wall,rep:[2,1.4]}),[s*2.0,1.5,.9],P.back,[0,-s*Math.PI/2,0]);
  box(4.4,.14,.07,m('#3a2a4a'),[0,.07,-1.46]);quad(6,6,m('#4a3a68',{map:wall,rep:[2,2]}),[0,2.75,.9],P.back,[Math.PI/2,0,0]);for(const x of[-1.4,0,1.4])box(.16,.16,4.4,m('#4a2f30',{map:wood}),[x,2.62,.4]);
  // window with the night city, frame, curtains
  quad(1.15,.95,m('#ffffff',{map:T.nightWin(),emit:1}),[-.35,1.62,-1.49]);for(const[w,h,x,y]of[[1.27,.08,-.35,2.13],[1.35,.1,-.35,1.11],[.08,1,-.94,1.62],[.08,1,.24,1.62],[.04,.95,-.35,1.62],[1.15,.04,-.35,1.62]])box(w,h,.09,m('#caa06a'),[x,y,-1.45]);
  for(const s of[-1,1])for(let i=0;i<3;i++)cyl(.055,.075,1.2,m(i%2?'#b03a58':'#c9496a'),[-.35+s*(.68+i*.09),1.6,-1.37+i%2*.03]);cyl(.018,.018,1.8,m('#caa06a',{gloss:1}),[-.35,2.23,-1.36],P.back,[0,0,Math.PI/2]);
  // nightstand, lamp, clock
  box(.5,.55,.42,m('#a5643a',{map:wood}),[1.25,.28,-1.1]);for(const y of[.18,.4]){box(.4,.16,.03,m('#c07a45'),[1.25,y,-.88]);ball(.02,.02,.02,m('#ffc83d',{gloss:1}),[1.25,y,-.85])}
  cyl(.06,.09,.06,m('#caa06a',{gloss:1}),[1.25,.59,-1.1]);cyl(.015,.015,.4,m('#caa06a'),[1.25,.8,-1.1]);cyl(.12,.22,.24,m('#ffd9a0',{emit:.9}),[1.25,1.07,-1.1]);P.glow('#ffb25e',1.9,[1.25,1.05,-.95],P.back,.55);
  ball(.1,.1,.05,m('#d9364c',{gloss:1}),[1.46,.65,-1.0]);ball(.075,.075,.02,m('#f6ecd4',{emit:.4}),[1.46,.65,-.94]);
  // shelf with boxes and books, poster, hanging coat, calendar
  box(1.0,.05,.22,m('#a5643a',{map:wood}),[1.2,1.75,-1.38]);for(let i=0;i<7;i++)box(.07,.22+rnd(i)*.12,.17,m(['#d9364c','#2f8f8a','#e0a23c','#6a4aa0'][i%4]),[.82+i*.09,1.9+rnd(i)*.06,-1.38]);plant(P,1.62,1.775,-1.38,.9);
  P.poster=quad(.62,.44,m('#ffffff',{map:T.sign('نوم لحاف','#f1dcae','#7a1226',512,360,96,'الساعة بعشرة')}),[FLAT?-1.62:-1.74,1.75,-1.485],P.back,[0,0,.05]);
  box(.34,.75,.1,m('#e0a23c'),[-1.93,1.35,-.35],P.back,[0,Math.PI/2,0],.1);cyl(.02,.02,.16,m('#3a2a2a'),[-1.93,1.82,-.35],P.back,[0,0,Math.PI/2]);
  // laundry basket, shoes, boxes, basin stand
  cyl(.24,.19,.42,m('#caa06a',{map:T.stripes('#caa06a','#9a7448',14)}),[-1.6,.21,-.95]);ball(.2,.1,.2,m('#5a6ac0'),[-1.6,.45,-.95]);ball(.13,.09,.13,m('#eee6f0'),[-1.5,.5,-.9]);
  for(let i=0;i<3;i++)box(.42-i*.06,.26,.36,m('#b88a55'),[1.7,.14+i*.26,-.3+i*.02],P.back,[0,rnd(i)*.6,0]);
  quad(2.1,1.5,m('#ffffff',{map:T.rug('#7a2a4a','#e0a23c','#2f8f8a')}),[0,.006,.35],P.back,[-Math.PI/2,0,0]);
  // near the lens
  plant(P,-1.5,0,1.7,FLAT?1.3:2.1,P.front);
  return P}

// =============== 2. the street at night
export function street(){const P=place({amb:'#4c5c92',sun:'#6f8ce0',dir:[-.5,.7,.5],fog:'#1c2a55',fogD:.07,lights:[[[-1.1,2.3,-.2],'#ffd27a',5],[[2.6,2.3,-1.4],'#ffd27a',3],[[-3,1,-1.6],'#ff4aa0',2.5],[[1.4,1.1,-2],'#3ad0c0',2]]});
  const{m,box,cyl,ball,quad,put}=P;
  ground(P,30,14,T.tiles('#4a4f72','#434766','rgba(10,8,26,.6)'),[22,10]);quad(30,3,m('#23243e',{map:T.plaster('#3a3c5c'),rep:[10,1]}),[0,.004,2.9],P.back,[-Math.PI/2,0,0]);for(let i=-6;i<7;i++)box(.55,.012,.07,m('#e8d27a',{emit:.4}),[i*1.3,.01,3.0]);box(30,.09,.16,m('#8a8fb0'),[0,.045,1.38]);
  quad(60,26,m('#ffffff',{map:T.sky('#080d2c','#27306a','#7a4a80',260),emit:1}),[0,8,-16]);ball(.9,.9,.2,m('#fff3cc',{emit:1}),[7,7,-15],P.back,0);P.glow('#ffe9a8',5,[7,7,-14.5],P.back,.5);
  const walls=['#7a4a68','#3f5a7a','#8a6a4a','#4a6a60','#6a4a80','#7a4038'];
  for(let i=0;i<7;i++){const x=-9+i*3,h=3.6+rnd(i+2)*2,z=-2.9-rnd(i)*.5;box(2.9,h,.5,m('#ffffff',{map:T.facade(walls[i%6],i*17+3),emit:.25}),[x,h/2,z-.25],P.back,null,.03);box(3.05,.16,.7,m('#2a2140'),[x,h,z-.2]);
    const aw=m('#ffffff',{map:T.stripes(['#d9364c','#2f8f8a','#e0a23c','#6a4aa0'][i%4],'#f2e8d0',10)});box(1.9,.07,.75,aw,[x,1.72,z+.33],P.back,[.35,0,0]);for(let j=0;j<10;j++)ball(.095,.08,.03,m(j%2?'#f2e8d0':['#d9364c','#2f8f8a','#e0a23c','#6a4aa0'][i%4]),[x-.86+j*.19,1.55,z+.69],P.back,.005,8);
    box(1.7,1.3,.06,m(i%2?'#ffcf80':'#7ad0e0',{emit:.75}),[x,.78,z+.02]);for(const s of[-.85,0,.85])box(.07,1.36,.09,m('#2a2140'),[x+s,.78,z+.04]);for(let j=0;j<4;j++)ball(.09,.13,.09,m('#3a2a50'),[x-.6+j*.4,.28,z+.07],P.back,0,10)}
  P.signs=[quad(1.6,.5,m('#ffffff',{map:T.sign('بنك النوم','#2a1140','#ff7ad0'),emit:1}),[-3,2.25,-2.35])];P.glow('#ff4aa0',1.8,[-3,2.25,-2.2],P.back,.4);
  P.signs.push(quad(FLAT?1.7:2.2,FLAT?.93:1.2,m('#ffffff',{map:T.sign('نوم لحاف','#f1dcae','#7a1226',512,280,100,'ادفع... ونام'),emit:.65}),[FLAT?2.15:2.5,FLAT?2.28:2.7,-2.33]));
  strip(P,[-5,2.9,-1.7],[0,2.7,-1.9],12,['#ffd27a','#ff7a9a','#7ad0e0'],.35);strip(P,[0,2.7,-1.9],[5.5,3,-1.6],12,['#ffd27a','#7ad0e0','#b48aff'],.35);
  // lamp posts, bench, bins, scooter
  const lamp=(x,z,g)=>{cyl(.1,.13,.16,m('#243056'),[x,.08,z],g);cyl(.045,.06,2.3,m('#2f3d6a',{gloss:1}),[x,1.2,z],g);box(.44,.05,.05,m('#2f3d6a'),[x+.18,2.34,z],g);cyl(.06,.17,.2,m('#243056'),[x+.4,2.4,z],g);ball(.1,.12,.1,m('#fff0b8',{emit:1}),[x+.4,2.24,z],g);P.glow('#ffd27a',1.5,[x+.4,2.24,z+.1],g,.75);quad(1.7,1.1,m('#ffd27a',{map:T.glow,alpha:.35,emit:1}),[x+.4,.012,z+.1],g,[-Math.PI/2,0,0])};
  lamp(-1.5,-.2,P.front);lamp(FLAT?3.4:2.4,-1.4,P.back);lamp(-5,-1.4,P.back);
  for(let i=0;i<3;i++)box(1.1,.05,.11,m('#8a5536'),[1.6,.38,-1.75+i*.13]);box(1.1,.24,.05,m('#8a5536'),[1.6,.66,-1.88]);for(const s of[-.45,.45])box(.07,.38,.38,m('#243056'),[1.6+s,.19,-1.72]);
  for(const[x,c]of[[3.4,'#2f7d6a'],[3.85,'#7a3a6a']]){cyl(.2,.17,.55,m(c,{gloss:.6}),[x,.28,-1.6]);cyl(.23,.23,.07,m('#243056'),[x,.58,-1.6])}
  for(const x of[-3.3,-2.8]){cyl(.22,.22,.1,m('#1b1420'),[x,.22,-1.55],P.back,[Math.PI/2,0,0]);cyl(.09,.09,.12,m('#b8c0d8',{gloss:1}),[x,.22,-1.55],P.back,[Math.PI/2,0,0])}box(.6,.22,.2,m('#2463e6',{gloss:.8}),[-3.05,.45,-1.55],P.back,null,.1);box(.3,.25,.26,m('#d9364c'),[-3.35,.66,-1.55],P.back,null,.06);cyl(.015,.015,.5,m('#b8c0d8'),[-2.75,.65,-1.55],P.back,[0,0,-.3]);
  plant(P,-.4,0,-2.2,2);plant(P,4.6,0,-2,1.8);
  for(let i=0;i<6;i++)quad(.5+rnd(i)*.5,.24,m('#5a7cff',{alpha:.35,emit:.7,map:T.glow}),[-3+i*1.3,.008,.5+rnd(i+3)*1.2],P.back,[-Math.PI/2,0,0]);
  return P}

// =============== 3. the dream sky
export function dream(){const P=place({amb:'#b88ac8',sun:'#ffd0b0',dir:[-.4,.8,.4],lights:[[[2,2.6,-1],'#ffd27a',3],[[-2,0,1],'#7ac0ff',2]]});const{m,ball,box,quad}=P;
  quad(70,36,m('#ffffff',{map:T.sky('#3a2a8a','#e06aa8','#ffd0a0',200),emit:1}),[0,2,-16]);
  const cloud=(x,y,z,s,c='#ffe6f4',g)=>{for(let i=0;i<9;i++){const a=i/9*6.28;ball((.25+rnd(i+x)*.16)*s,(.2+rnd(i+y)*.12)*s,.24*s,m(c),[x+Math.cos(a)*.42*s,y+Math.sin(a)*.11*s,z+rnd(i)*.15*s],g,.008)}ball(.52*s,.25*s,.3*s,m(c),[x,y,z],g,0)};
  cloud(0,-.12,-.05,1.45,'#fff0fa');for(let i=0;i<14;i++)cloud((rnd(i+3)-.5)*11,-.8+rnd(i+7)*3.6-(i%3)*.3,-2.2-rnd(i+9)*6,.7+rnd(i)*.9,['#ffd6ec','#e8d0ff','#ffe6cc'][i%3]);
  const moon=new THREE.TorusGeometry(.55,.17,14,40,4.1);P.geo(moon,m('#ffe08a',{emit:.85}),[2.3,2.35,-3],P.back,[0,0,-.4]);P.glow('#ffd27a',3,[2.3,2.35,-3.1],P.back,.45);
  for(let i=0;i<8;i++){const x=(i%2?1:-1)*(1.15+rnd(i)*2),y=.4+rnd(i+1)*2.2,z=-.7-rnd(i+2)*2;box(.42,.25,.14,m(['#ffffff','#bfe4ff','#ffc2dd'][i%3]),[x,y,z],P.back,[rnd(i)*.5,rnd(i+4),(rnd(i+5)-.5)*1.4],.12)}
  for(let i=0;i<22;i++){const x=(rnd(i+20)-.5)*9,y=rnd(i+21)*4-.5,z=-1.5-rnd(i+22)*5;ball(.03,.03,.03,m('#fff8d0',{emit:1}),[x,y,z],P.back,0,8);P.glow('#fff0b0',.25+rnd(i)*.2,[x,y,z],P.back,.8)}
  cloud(-2.3,-.3,1.5,.8,'#f8d8ff',P.front);
  return P}

// =============== 4. the dream market under the bridge (night)
export function market(){const P=place({amb:'#55407e',sun:'#6a58b0',dir:[.4,.8,.5],fog:'#241546',fogD:.07,lights:[[[-1.5,1.7,-.6],'#ffb040',4.5],[[1.7,1.7,-.8],'#30e0d0',3.5],[[0,2.6,-2.6],'#ff5ac0',3],[[0,2.4,1.4],'#ffd08a',2]]});
  const{m,box,cyl,ball,quad}=P,br=T.brick('#6a4a72'),wood=T.planks('#7a4a34');
  ground(P,24,14,T.tiles('#4a3a60','#3f3254','rgba(10,4,20,.65)'),[16,10]);
  quad(60,24,m('#ffffff',{map:T.sky('#0a0a28','#2a2060','#5a3a80',200),emit:1}),[0,7,-14]);
  // the bridge: a wall with three arches
  const s=new THREE.Shape();s.moveTo(-9,0);s.lineTo(9,0);s.lineTo(9,3.9);s.lineTo(-9,3.9);s.lineTo(-9,0);for(const x of[-3.6,0,3.6]){const h=new THREE.Path();h.moveTo(x-1.4,0.001);h.lineTo(x-1.4,1.3);h.absarc(x,1.3,1.4,Math.PI,0,true);h.lineTo(x+1.4,.001);h.lineTo(x-1.4,.001);s.holes.push(h)}
  P.geo(new THREE.ExtrudeGeometry(s,{depth:.8,bevelEnabled:false,curveSegments:28}),m('#ffffff',{map:br,rep:[.5,.5]}),[0,0,-3.4],P.back,null,0);
  for(const x of[-3.6,0,3.6]){for(let i=0;i<=12;i++){const a=i/12*Math.PI;box(.3,.24,.16,m(i%2?'#b48ab0':'#9a7298'),[x-Math.cos(a)*1.53,1.3+Math.sin(a)*1.53,-2.56],P.back,[0,0,-a+Math.PI/2],.03)}}
  box(18,.2,1.2,m('#8a648a'),[0,3.95,-3]);for(let i=-16;i<17;i++)cyl(.07,.09,.4,m('#9a7298'),[i*.5,4.25,-2.6]);box(18,.09,.18,m('#b48ab0'),[0,4.48,-2.6]);
  for(let i=0;i<60;i++){const x=(rnd(i)-.5)*13,z=-5-rnd(i+1)*5;ball(.05,.05,.05,m(['#ffd27a','#7ad0e0','#ff7ac0'][i%3],{emit:1}),[x,.3+rnd(i+2)*2.4,z],P.back,0,6)}
  // stalls
  const stall=(x,z,c1,c2,yaw,g=P.back)=>{const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=yaw;g.add(G);
    box(1.3,.62,.55,m('#ffffff',{map:wood}),[0,.31,0],G);box(1.42,.07,.66,m('#c07a45'),[0,.65,0],G);for(const sx of[-.63,.63])cyl(.028,.028,1.85,m('#4a2a2a'),[sx,.93,-.24],G);
    box(1.6,.06,.85,m('#ffffff',{map:T.stripes(c1,c2,12)}),[0,1.86,0],G,[.22,0,0]);for(let i=0;i<12;i++)ball(.07,.08,.02,m(i%2?c1:c2),[-.73+i*.133,1.72,.43],G,.005,8);
    for(let i=0;i<5;i++)jar(P,[-.48+i*.23,.68,.02+(i%2)*.08],['#6ad8ff','#ffd27a','#ff8ad0','#9aff9a','#c0a0ff'][i],G,.75+rnd(i+x)*.25)};
  stall(-2.25,-1.25,'#d9364c','#f2d8a0',.35);stall(2.35,-1.35,'#2f8f8a','#f2e8d0',-.35);stall(0,-2.35,'#6a4aa0','#e8c0ff',0);
  strip(P,[-4.5,2.65,-1.2],[-1,2.5,-2],11,['#ffb040','#ff5a7a','#ffe070'],.35);strip(P,[-1,2.5,-2],[2,2.55,-1.9],10,['#30e0d0','#ffe070','#ff8ad0'],.35);strip(P,[2,2.55,-1.9],[4.8,2.7,-1],10,['#ffb040','#30e0d0','#c0a0ff'],.35);
  P.sign=quad(1.7,.55,m('#ffffff',{map:T.sign('سوق الأحلام','#1a0a34','#7affee',512,192,68),emit:1}),[0,2.18,-1.6]);P.glow('#30e0d0',2.4,[0,2.18,-1.7],P.back,.35);
  for(let i=0;i<5;i++){const x=[-3.2,-3.6,3.3,3.7,3.4][i],z=[-.5,-.9,-.4,-1,-.4][i],y=[.16,.16,.16,.16,.46][i];box(.34,.3,.32,m('#ffffff',{map:wood}),[x,y,z],P.back,[0,rnd(i)*.8,0])}
  for(const x of[-1.25,1.25]){cyl(.012,.012,.8,m('#caa06a'),[x,2.95,-1.4]);ball(.15,.2,.15,m(x<0?'#ff9a40':'#30e0d0',{emit:.9}),[x,2.4,-1.4]);cyl(.07,.09,.06,m('#3a2030'),[x,2.6,-1.4]);P.glow(x<0?'#ff9a40':'#30e0d0',1.2,[x,2.4,-1.3],P.back,.7)}
  quad(3,1.6,m('#ffd27a',{map:T.glow,alpha:.25,emit:1}),[0,.012,0],P.back,[-Math.PI/2,0,0]);
  box(.5,.4,.4,m('#ffffff',{map:wood}),[-1.75,.2,1.35],P.front,[0,.5,0]);jar(P,[-1.75,.4,1.35],'#ffd27a',P.front,1.1);
  return P}

// =============== 5. mother's sewing room with the dream cupboard (honey light)
export function sewing(){const P=place({amb:'#9a7460',sun:'#c88a50',dir:[-.6,.6,.5],lights:[[[1.45,1.65,-.5],'#ffc060',3],[[-1.1,1.4,-1],'#ffd890',2.6],[[-2,1.6,.8],'#6a80d0',.8]]});
  const{m,box,cyl,ball,quad}=P,wall=T.plaster('#b07a48'),wood=T.planks('#6a3f28'),cab=T.planks('#7a4a2c');
  ground(P,5.4,5.4,T.planks('#a56a40'),[2.4,2.4]);quad(5.4,3,m('#ffffff',{map:wall,rep:[2.4,1.4]}),[0,1.5,-1.6]);for(const s of[-1,1])quad(5,3,m('#e8d0c0',{map:wall,rep:[2,1.4]}),[s*2.5,1.5,.8],P.back,[0,-s*Math.PI/2,0]);
  for(let i=0;i<14;i++)box(.035,.75,.04,m('#6a3f28'),[-2.4+i*.37,.38,-1.56]);box(5.4,.08,.08,m('#caa06a'),[0,.78,-1.55]);
  // the cupboard
  const cx=-1.05;box(1.9,2.25,.06,m('#4a2a1a',{map:cab}),[cx,1.15,-1.56]);for(const s of[-.97,.97])box(.09,2.3,.42,m('#ffffff',{map:cab}),[cx+s,1.16,-1.36]);box(2.15,.16,.5,m('#caa06a'),[cx,2.36,-1.34]);
  P.shelfY=[.2,.68,1.16,1.64];for(const y of P.shelfY)box(1.9,.05,.4,m('#ffffff',{map:cab}),[cx,y,-1.36]);
  P.jars=[];P.shelfY.forEach((y,r)=>{for(let i=0;i<7;i++){const j=jar(P,[cx-.75+i*.25,y+.025,-1.3],['#ffd27a','#6ad8ff','#ffb060','#ff9ac8','#ffe8a0'][(i+r*2)%5],null,.95);P.jars.push(j)}});
  for(const s of[-1,1]){const d=new THREE.Group();d.position.set(cx+s*1.0,1.15,-1.15);d.rotation.y=s*1.9;P.back.add(d);box(.95,2.2,.04,m('#ffffff',{map:cab}),[-s*.475,0,0],d);ball(.03,.03,.03,m('#ffc83d',{gloss:1}),[-s*.86,0,.04],d)}
  // sewing table, machine, spools, fabric
  box(1.05,.06,.52,m('#ffffff',{map:wood}),[1.35,.6,-.95]);for(const x of[-.47,.47])for(const z of[-.2,.2])cyl(.025,.032,.58,m('#4a2a1a'),[1.35+x,.29,-.95+z]);
  box(.46,.07,.18,m('#1f2430',{gloss:1}),[1.35,.66,-.95]);box(.1,.25,.14,m('#1f2430',{gloss:1}),[1.54,.8,-.95],P.back,null,.04);box(.42,.1,.13,m('#1f2430',{gloss:1}),[1.37,.93,-.95],P.back,null,.05);box(.07,.13,.09,m('#1f2430'),[1.2,.84,-.95]);cyl(.006,.006,.09,m('#d8dce8'),[1.2,.74,-.95]);cyl(.08,.08,.04,m('#ffc83d',{gloss:1}),[1.61,.9,-.95],P.back,[0,0,Math.PI/2]);
  box(.5,.02,.3,m('#c9496a'),[1.05,.65,-.88],P.back,[0,.4,0]);for(let i=0;i<5;i++){cyl(.035,.035,.08,m(['#d9364c','#2f8f8a','#e0a23c','#6a4aa0','#2463e6'][i]),[1.62+ (i%2)*.06,.68,-.75-i*.06]);}
  for(let i=0;i<6;i++)cyl(.09,.09,.9,m(['#c9496a','#2f8f8a','#e0a23c','#6a4aa0','#f2e8d0','#5a7cff'][i]),[2.25-(i%2)*.18,.45+(i%3)*.04,-1.35+i*.09],P.back,[0,0,.1-rnd(i)*.2]);
  // mannequin
  ball(.17,.27,.13,m('#e8d0b0'),[.45,.95,-1.25]);cyl(.03,.03,.7,m('#4a2a1a'),[.45,.38,-1.25]);cyl(.2,.24,.04,m('#4a2a1a'),[.45,.03,-1.25]);ball(.05,.05,.05,m('#4a2a1a'),[.45,1.26,-1.25]);box(.38,.12,.28,m('#2f8f8a'),[.45,.75,-1.25],P.back,null,.05);
  // hanging lamp, window, frame, clock, cushions
  cyl(.007,.007,1.1,m('#3a2a20'),[1.45,2.35,-.85]);cyl(.08,.2,.18,m('#2f8f8a'),[1.45,1.74,-.85]);ball(.07,.08,.07,m('#fff0c0',{emit:1}),[1.45,1.64,-.85]);P.glow('#ffc060',1.8,[1.45,1.62,-.8],P.back,.65);
  quad(.7,.6,m('#ffffff',{map:T.nightWin(),emit:.9}),[1.55,1.62,-1.59]);for(const[w,h,x,y]of[[.8,.06,1.55,1.94],[.86,.08,1.55,1.3],[.06,.66,1.17,1.62],[.06,.66,1.93,1.62],[.035,.6,1.55,1.62]])box(w,h,.07,m('#caa06a'),[x,y,-1.56]);
  box(.36,.44,.04,m('#ffc83d',{gloss:1}),[.55,1.75,-1.57]);quad(.28,.36,m('#f1dcae'),[.55,1.75,-1.545]);
  quad(2.3,1.5,m('#ffffff',{map:T.rug('#2f5a70','#e0a23c','#c9496a')}),[.1,.006,.25],P.back,[-Math.PI/2,0,0]);plant(P,2.15,0,-.2,2);
  ball(.22,.11,.2,m('#c9496a'),[-1.9,.11,.2]);ball(.2,.1,.18,m('#e0a23c'),[-1.8,.28,.22]);
  for(let i=0;i<3;i++)cyl(.06,.06,.13,m(['#d9364c','#6a4aa0','#2f8f8a'][i]),[1.55+i*.16,.07,1.5],P.front);
  return P}

// =============== 6. the city from the rooftops
export function city(){const P=place({amb:'#46508a',sun:'#8aa0f0',dir:[-.5,.6,.6],fog:'#2a2a68',fogD:.035,lights:[[[-1.5,1.5,.6],'#ffb060',2.5],[[2,1,1],'#ff5ac0',1.5]]});
  const{m,box,cyl,ball,quad}=P;
  quad(120,50,m('#ffffff',{map:T.sky('#060a26','#25307a','#a05a90',320),emit:1}),[0,8,-40]);ball(1.8,1.8,.3,m('#fff3cc',{emit:1}),[-11,11,-38],P.back,0);P.glow('#ffe9a8',10,[-11,11,-37],P.back,.45);
  const facades=['#3a3a6a','#4a3560','#2f466a','#5a3a58'].map((c,i)=>T.facade(c,i*11+5));
  for(let r=0;r<6;r++)for(let i=-9;i<=9;i++){const k=r*41+i+60,x=i*(1.7+r*.25)+rnd(k)*.9,z=-3.5-r*4-rnd(k+1)*1.5,top=-1.4+rnd(k+2)*2.6+r*.35,h=top+7,w=1.1+rnd(k+3)*.8;
    box(w,h,w,m('#ffffff',{map:facades[k%4],emit:.62,rep:[1,1.6]}),[x,top-h/2,z],P.back,null,.03,r<2?.012:0);box(w*1.08,.12,w*1.08,m('#8a80b8'),[x,top,z],P.back,null,.03,0);
    if(k%4==0){cyl(.24,.24,.4,m('#6a5a80'),[x,top+.4,z]);for(const s of[-.15,.15])cyl(.02,.02,.25,m('#3a2a50'),[x+s,top+.12,z],P.back,null,6,0)}else if(k%4==1)cyl(.012,.012,.9,m('#9a90c0'),[x+.2,top+.45,z],P.back,null,6,0)}
  // our roof
  box(5.2,.5,3.2,m('#ffffff',{map:T.tiles('#5a5a88','#505078'),rep:[4,3]}),[0,-.25,.2]);box(5.3,.34,.2,m('#ffffff',{map:T.brick('#a05a58'),rep:[5,.3]}),[0,.17,-1.35]);box(5.4,.07,.28,m('#c0a0b0'),[0,.37,-1.35]);
  for(const s of[-2.3,2.3])cyl(.025,.025,1.5,m('#6a6a90'),[s,.75,-1.0]);cyl(.007,.007,4.6,m('#1b1420'),[0,1.45,-1.0],P.back,[0,0,Math.PI/2],6,0);
  for(const[x,c,w,h]of[[-1.9,'#eee6f4',.4,.38],[-1.4,'#c9496a',.3,.44],[1.55,'#2f8f8a',.36,.4],[2.0,'#e0a23c',.3,.3]])box(w,h,.03,m(c),[x,1.44-h/2,-1.0],P.back,[0,0,rnd(x)*.1-.05],.01);
  strip(P,[-2.3,1.9,-1.1],[2.3,2.1,-1.1],16,['#ffd27a','#ff7ac0','#7ad0e0'],.3);
  cyl(.32,.3,.5,m('#5a6a9a',{gloss:.5}),[-1.9,.25,-.5]);cyl(.34,.34,.06,m('#3a4a70'),[-1.9,.52,-.5]);plant(P,1.9,0,-.7,2.2);plant(P,1.5,0,-.95,1.5);
  box(.7,.12,.5,m('#c9496a'),[1.3,.06,.5],P.back,[0,.3,0],.05);
  return P}

// =============== 7. the sleep hotel (pink and gold, dawn)
export function hotel(){const P=place({amb:'#a8789a',sun:'#ffb890',dir:[.7,.5,.4],fog:'#e0a0b0',fogD:.025,lights:[[[-2.2,1.4,-1.2],'#ff80c0',2.5],[[2,2,-1.5],'#ffd070',3],[[0,2.5,1],'#ffd0d8',1.5]]});
  const{m,box,cyl,ball,quad}=P,gold=m('#f0b840',{gloss:1});
  ground(P,14,8,T.tiles('#e8a8c0','#f6d0da','rgba(160,80,90,.45)'),[9,5]);quad(16,6,m('#ffffff',{map:T.plaster('#c86a98'),rep:[6,2.4]}),[0,3,-2.6]);
  // dawn window in the middle
  const w=new THREE.Shape();w.moveTo(-1,0);w.lineTo(1,0);w.lineTo(1,1.6);w.absarc(0,1.6,1,0,Math.PI,false);w.lineTo(-1,0);const wg=new THREE.ShapeGeometry(w,32),p=wg.attributes.position,uv=wg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+1)/2,p.getY(i)/2.6);
  P.geo(wg,m('#ffffff',{map:T.sky('#7a6ad0','#ff9aa8','#ffe0a0',20,[.5,.72,220,'rgba(255,214,140,.95)']),emit:1}),[0,.5,-2.56],P.back,null,0);
  for(let i=0;i<=16;i++){const a=i/16*Math.PI;ball(.075,.075,.06,gold,[Math.cos(a)*1.07,2.1+Math.sin(a)*1.07,-2.52],P.back,.007,10)}for(const x of[-1.07,1.07])cyl(.075,.075,1.65,gold,[x,1.32,-2.5]);box(2.3,.1,.2,gold,[0,.48,-2.48]);box(.05,2.55,.06,gold,[0,1.8,-2.5]);box(2,.05,.06,gold,[0,1.75,-2.5]);
  // capsules in two tiers
  for(const s of[-1,1])for(let c=0;c<3;c++)for(let r=0;r<2;r++){const x=s*(1.75+c*1.02),y=.62+r*1.05,z=-2.35+c*.18;box(.98,1.0,.5,m('#f6e0e8'),[x,y,z],P.back,[0,-s*c*.09,0],.12);cyl(.4,.4,.05,m((r+c)%2?'#ffd890':'#ffa8d0',{emit:.85}),[x,y,z+.27],P.back,[Math.PI/2,0,0],32);
    P.geo(new THREE.TorusGeometry(.41,.045,10,36),gold,[x,y,z+.3]);box(.44,.14,.08,m('#ffffff'),[x-.06,y-.22,z+.32],P.back,null,.06);ball(.13,.11,.06,m(['#5a3a70','#3a2a50'][c%2]),[x+.08,y-.08,z+.31],P.back,.005,10);box(.34,.2,.07,m(['#7a6ad0','#2f8f8a','#c9496a'][(r+c)%3]),[x+.05,y-.27,z+.34],P.back,null,.08);
    quad(.26,.11,m('#ffffff',{map:T.sign(''+(c*2+r+1+(s>0?6:0)),'#3a1a3a','#ffd890',128,56,38),emit:1}),[x,y+.44,z+.31],P.back)}
  // reception desk, bell, sign, palms, ropes
  box(1.5,.62,.45,m('#a03a68',{gloss:.4}),[0,.31,-1.45],P.back,null,.12);box(1.62,.08,.55,gold,[0,.66,-1.45]);for(let i=0;i<7;i++)box(.05,.5,.03,gold,[-.6+i*.2,.31,-1.21]);ball(.07,.05,.07,gold,[.5,.74,-1.35]);
  quad(1.9,.48,m('#ffffff',{map:T.sign('فندق النوم','#5a1a4a','#ffd890',640,160,84),emit:1}),[0,3.3,-2.4]);
  for(const x of[-1.25,1.25]){cyl(.13,.1,.3,gold,[x,.15,-1.9]);cyl(.035,.05,.9,m('#8a5536'),[x,.72,-1.9]);for(let i=0;i<7;i++){const a=i*.9,l=ball(.05,.34,.02,m(i%2?'#2f9a6a':'#3fb07a'),[x+Math.sin(a)*.2,1.25,-1.9+Math.cos(a)*.2],P.back,.006,10);l.rotation.set(Math.cos(a)*1.0,0,-Math.sin(a)*1.0)}}
  quad(1.5,3.4,m('#ffffff',{map:T.rug('#a02a5a','#f0b840','#ff9ac0')}),[0,.008,.2],P.back,[-Math.PI/2,0,Math.PI/2*0]);
  for(const x of[-1.05,1.05])for(let i=0;i<3;i++){cyl(.025,.04,.55,gold,[x,.28,-.6+i*.7]);ball(.045,.045,.045,gold,[x,.58,-.6+i*.7]);if(i<2)cyl(.022,.022,.7,m('#8a2050'),[x,.48,-.25+i*.7],P.back,[Math.PI/2,0,0])}
  for(const x of[-2.2,2.2]){cyl(.008,.008,.6,gold,[x,3.6,-1]);ball(.14,.14,.14,m('#fff0d0',{emit:.95}),[x,3.2,-1]);P.glow('#ffc890',1.1,[x,3.2,-.9],P.back,.6)}
  return P}

// =============== 8. Lahaf's pillow hall (bright noon)
export function hall(){const P=place({amb:'#8884a6',sun:'#c8b486',dir:[-.4,.85,.45],fog:'#dce8ff',fogD:.018,lights:[[[-3,2.6,-1],'#fff4d0',2],[[3,2.6,-1],'#cfe4ff',2]]});
  const{m,box,cyl,ball,quad}=P,gold=m('#f0b430',{gloss:1});
  ground(P,18,14,T.tiles('#e4dcd4','#b8a890','rgba(120,90,40,.6)'),[10,8]);
  quad(70,34,m('#ffffff',{map:T.sky('#1a66c8','#5aaef0','#bfe4ff',0,[.72,.3,140,'rgba(255,240,170,.85)']),emit:1}),[0,8,-18]);
  for(let i=0;i<14;i++)ball(.9+rnd(i),.5,.3,m('#ffffff',{emit:.95}),[(rnd(i+1)-.5)*20,3+rnd(i+2)*4,-16-rnd(i)],P.back,0);
  // ring of columns with arches and a balustrade: a round open hall
  for(let i=0;i<9;i++){const a=(i-4)*.34,x=Math.sin(a)*6,z=2-Math.cos(a)*6;cyl(.19,.22,3.2,m('#fbf6ee'),[x,1.6,z]);cyl(.3,.24,.16,gold,[x,3.25,z]);cyl(.24,.3,.18,gold,[x,.09,z]);
    if(i<8){const b=a+.17,ax=Math.sin(b)*6,az=2-Math.cos(b)*6;P.geo(new THREE.TorusGeometry(.9,.09,10,30,Math.PI),m('#fbf6ee'),[ax,3.25,az],P.back,[0,-b,0]);box(1.75,.1,.14,gold,[ax,.62,az],P.back,[0,-b,0]);for(let j=0;j<6;j++){const c=a+.34*(j+.5)/6;cyl(.04,.055,.54,m('#fbf6ee'),[Math.sin(c)*6,.33,2-Math.cos(c)*6])}}}
  box(13,.3,.5,m('#fbf6ee'),[0,4.35,-3.9]);box(13,.08,.55,gold,[0,4.18,-3.9]);
  for(const s of[-1,1]){box(.6,1.9,.05,m('#c81f3a'),[s*1.9,2.9,-3.75]);ball(.16,.16,.04,gold,[s*1.9,3.2,-3.69]);box(.66,.07,.08,gold,[s*1.9,3.88,-3.75])}
  // the giant round bed, piles of pillows, chandelier
  cyl(1.55,1.65,.32,gold,[0,.16,-2.1],P.back,null,48);cyl(1.48,1.48,.22,m('#ffffff'),[0,.42,-2.1],P.back,null,48);cyl(1.5,1.5,.06,m('#d8283f'),[0,.55,-1.98],P.back,null,48);
  box(2.1,1.1,.22,gold,[0,.95,-3.5],P.back,null,.1);for(let i=0;i<5;i++)box(.5,.34,.18,m(i%2?'#ffffff':'#ffd8a0'),[-.9+i*.45,.75,-3.25],P.back,[-.2,0,(rnd(i)-.5)*.4],.14);
  const cols=['#ffffff','#d8283f','#f0b430','#7ab8ff','#ffb8cc'];for(const[px,pz,n]of[[-3,-1.6,16],[3,-1.7,16],[-2.4,.3,6],[2.6,.1,6]])for(let i=0;i<n;i++){const k=i+px*7;box(.52,.25,.38,m(cols[Math.floor(rnd(k)*5)]),[px+(rnd(k+1)-.5)*1.3*(1-i/n),.13+Math.floor(i/5)*.22+rnd(k+4)*.05,pz+(rnd(k+2)-.5)*.8],P.back,[(rnd(k+3)-.5)*.4,rnd(k+5)*3,(rnd(k+6)-.5)*.4],.12)}
  cyl(.012,.012,1.2,gold,[0,4,-2]);for(const[y,r,n]of[[3.4,.55,10],[3.12,.32,6]]){P.geo(new THREE.TorusGeometry(r,.035,8,36),gold,[0,y,-2],P.back,[Math.PI/2,0,0]);for(let i=0;i<n;i++){const a=i/n*6.28;ball(.045,.08,.045,m('#fff8e0',{emit:1}),[Math.cos(a)*r,y-.08,-2+Math.sin(a)*r],P.back,.005,8)}}P.glow('#fff0c0',2,[0,3.25,-2],P.back,.35);
  quad(2.6,2.6,m('#c81f3a',{map:T.rug('#c81f3a','#f0b430','#ffffff')}),[0,.006,.3],P.back,[-Math.PI/2,0,0]);
  for(const s of[-1,1]){cyl(.14,.11,.3,gold,[s*4,.15,-.8]);for(let i=0;i<8;i++){const a=i*.8;ball(.08,.38,.04,m('#2f9a6a'),[s*4+Math.sin(a)*.2,.55,-.8+Math.cos(a)*.2],P.back,.007,10)}}
  box(.6,.3,.4,m('#d8283f'),[-1.7,.15,1.4],P.front,[0,.4,0],.14);box(.5,.26,.36,m('#ffffff'),[-1.62,.4,1.4],P.front,[0,-.3,.1],.12);
  return P}
