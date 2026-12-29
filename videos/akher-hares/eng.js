// Film page engine v2: Blender plates with depth parallax (WebGL) + sprites (canvas 2D) + characters (SVG) + foreground plate + overlay.
// A shot S[n](t,d) returns {w,c,l,o,a,b}: w characters/props (SVG, world), c camera {x,y,z,r,sx,sy,D}, o screen SVG overlay,
// a sprites behind the characters, b sprites in front.  plate(name,{alt,mix,ex,sat,tint,vb}) picks the set. at(stand,{h}) places people in it.
let BGP=null;
const plate=(name,o={})=>{BGP={name,...o};BG={k:'pl',o:{k:name},name};return''};
const at=(st,h=1.35,o={})=>{const q=PLATES[BGP.name].stand[st];return{x:q[0]+(o.dx||0),fy:q[1]+(o.dy||0),s:h*q[3]/565,...o}};         // hero, 1.35 m tall
const atg=(st,h=1.6,o={})=>{const q=PLATES[BGP.name].stand[st];return{x:q[0]+(o.dx||0),fy:q[1]+(o.dy||0),s:h*q[3]/442,...o}};        // everyone else
const pt=st=>PLATES[BGP.name].stand[st];
// light of each set on the characters: rim, shade colour/amount, side of the light (1 right,-1 left), overall tint, bounce from the floor, outline
const LT={wall:{rim:'#ffb860',sh:'#3a1a5a',so:.46,sd:1,am:[1,.9,.84],bo:'#ff9a50',bk:.28,out:'#ffe0b0',cs:.5},
 yard:{rim:'#9ab4ff',sh:'#0a1040',so:.55,sd:-1,am:[.82,.86,1],bo:'#ffa050',bk:.22,out:'#cfe0ff',cs:.55},
 armory:{rim:'#ffc070',sh:'#3a1420',so:.48,sd:-1,am:[1,.9,.8],bo:'#ff8a3a',bk:.3,out:'#ffdcae',cs:.55},
 towers:{rim:'#c8d4ff',sh:'#1a1058',so:.5,sd:-1,am:[.9,.86,1],bo:'#ff9a60',bk:.22,out:'#e4e8ff',cs:.55},
 siege:{rim:'#fff4d8',sh:'#2a3a5a',so:.4,sd:-1,am:[.98,.98,.98],bo:'#d8b070',bk:.24,out:'#fffaf0',cs:.45},
 tunnel:{rim:'#ffa84a',sh:'#140804',so:.62,sd:1,am:[.95,.8,.66],bo:'#c06020',bk:.3,out:'#ffc888',cs:.65},
 camp:{rim:'#9affe0',sh:'#04222c',so:.56,sd:1,am:[.78,.95,.96],bo:'#3a8a7a',bk:.2,out:'#d0fff0',cs:.6},
 gate:{rim:'#ffc87a',sh:'#2a1440',so:.5,sd:1,am:[1,.88,.82],bo:'#ff8a4a',bk:.28,out:'#ffe2b8',cs:.55},
 field:{rim:'#ffb060',sh:'#3a0c24',so:.5,sd:-1,am:[1,.86,.78],bo:'#ff6a30',bk:.3,out:'#ffd8a8',cs:.55},
 command:{rim:'#ffc880',sh:'#3a0814',so:.48,sd:1,am:[1,.88,.8],bo:'#e05a30',bk:.28,out:'#ffe0bc',cs:.55},
 horizon:{rim:'#fff0b8',sh:'#3a4a8a',so:.36,sd:-1,am:[1,.97,.9],bo:'#f0c070',bk:.26,out:'#fffdf0',cs:.45},
 roof:{rim:'#ffd08a',sh:'#1a1050',so:.48,sd:1,am:[.95,.9,.98],bo:'#ff8a5a',bk:.26,out:'#ffeac8',cs:.55},
 _:{rim:'#ffe2a6',sh:'#26306e',so:.42,sd:1,am:[1,1,1],bo:'#ffb070',bk:.18,out:'#fff4dc',cs:.42},
 clocks:{rim:'#ffc766',sh:'#2a1668',so:.62,sd:1,am:[.86,.78,.98],bo:'#c0304a',bk:.25,out:'#ffd98a',cs:.6},
 lift:{rim:'#ffdca0',sh:'#4a1a12',so:.42,sd:1,am:[1,.93,.84],bo:'#ff9a4a',bk:.2,out:'#ffe9c4',cs:.6},
 bedroom:{rim:'#fff0c4',sh:'#3a4a8a',so:.36,sd:1,am:[1,.98,.95],bo:'#e0a060',bk:.24,out:'#fff8e8',cs:.4},
 classroom:{rim:'#fff2cc',sh:'#4a5a7a',so:.32,sd:1,am:[1,.985,.95],bo:'#ffe0a8',bk:.18,out:'#fff',cs:.36},
 bathroom:{rim:'#fffbe8',sh:'#2f6a78',so:.32,sd:1,am:[.97,1,.98],bo:'#8ad8cc',bk:.22,out:'#fff',cs:.36},
 pitch:{rim:'#ffd28a',sh:'#5a2a5a',so:.46,sd:-1,am:[1,.92,.82],bo:'#f0a05a',bk:.32,out:'#ffe9c0',cs:.5,skx:1.25,sky:.13},
 stairwell:{rim:'#fff2cc',sh:'#3a3a5a',so:.4,sd:-1,am:[.98,.96,.9],bo:'#c9a070',bk:.2,out:'#fff4dc',cs:.4},
 ruin:{rim:'#e8ffb0',sh:'#123a34',so:.55,sd:-1,am:[.84,.95,.86],bo:'#7ab86a',bk:.26,out:'#e4ffd0',cs:.5,skx:.5,sky:.3},
 balcony:{rim:'#ffb45a',sh:'#4a1a5a',so:.5,sd:-1,am:[1,.88,.8],bo:'#e0503a',bk:.3,out:'#ffd9a0',cs:.5,skx:.6,sky:.26},
 balconynight:{rim:'#ffc06a',sh:'#141a5a',so:.58,sd:-1,am:[.92,.84,.92],bo:'#ff8a4a',bk:.25,out:'#ffdca8',cs:.55},
 kitchen:{rim:'#fff0c4',sh:'#5a4a5a',so:.34,sd:1,am:[1,.98,.93],bo:'#f0c070',bk:.22,out:'#fffaf0',cs:.38},
 rooftop:{rim:'#ffffff',sh:'#2a4a9a',so:.38,sd:1,am:[1,1,1],bo:'#ffe0b0',bk:.26,out:'#ffffff',cs:.55,skx:.5,sky:.17},
 wedding:{rim:'#ffe0b0',sh:'#5a1a5a',so:.4,sd:1,am:[1,.9,.92],bo:'#ff5a8a',bk:.28,out:'#fff0e4',cs:.5},
 deco:{rim:'#ffb040',sh:'#04060e',so:.86,sd:1,am:[.5,.5,.6],bo:'#ff9a30',bk:.25,out:'#ffb84a',cs:.7},
 years:{rim:'#ffd38a',sh:'#04030c',so:.9,sd:1,am:[.42,.4,.52],bo:'#ffb060',bk:.35,out:'#ffcf8a',cs:.7}};
LT.decooff=LT.deco;
const RIMF2=()=>{const q=LK;return[1,-1].map(d=>[0,1].map(k=>`<filter id="cf${k}${d}" x="-12%" y="-10%" width="124%" height="120%" color-interpolation-filters="sRGB">
<feColorMatrix in="SourceGraphic" values="${q.am[0]} 0 0 0 0 0 ${q.am[1]} 0 0 0 0 0 ${q.am[2]} 0 0 0 0 0 1 0" result="g"/>
<feOffset in="SourceAlpha" dx="${-30*d*q.sd}" dy="-20"/><feGaussianBlur stdDeviation="15" result="b"/><feComposite in="SourceAlpha" in2="b" operator="out" result="s0"/><feFlood flood-color="${q.sh}" flood-opacity="${q.so}"/><feComposite in2="s0" operator="in" result="s1"/>
<feOffset in="SourceAlpha" dx="0" dy="-34"/><feGaussianBlur stdDeviation="20" result="b2"/><feComposite in="SourceAlpha" in2="b2" operator="out" result="t0"/><feFlood flood-color="${q.bo}" flood-opacity="${q.bk}"/><feComposite in2="t0" operator="in" result="t1"/>
<feOffset in="SourceAlpha" dx="${6*d*q.sd}" dy="5" result="c"/><feGaussianBlur in="c" stdDeviation="1.2" result="c2"/><feComposite in="SourceAlpha" in2="c2" operator="out" result="r0"/><feFlood flood-color="${q.rim}"/><feComposite in2="r0" operator="in" result="r1"/>
${k?`<feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="dd"/><feFlood flood-color="${q.out}"/><feComposite in2="dd" operator="in" result="o"/>`:''}<feMerge>${k?'<feMergeNode in="o"/>':''}<feMergeNode in="g"/><feMergeNode in="s1"/><feMergeNode in="t1"/><feMergeNode in="r1"/></feMerge></filter>`).join('')).join('')+`<filter id="shf" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 .06 0 0 0 0 .03 0 0 0 0 .14 0 0 0 ${q.cs} 0"/><feGaussianBlur stdDeviation="6"/></filter><filter id="b4" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="7 4"/></filter><filter id="ink" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="${1+Math.floor(T*10)%5}" result="n"/><feColorMatrix in="SourceGraphic" values=".55 .8 -.25 0 -.18 .55 .8 -.25 0 -.18 .5 .75 -.1 0 -.16 0 0 0 1 0" result="m"/><feDisplacementMap in="m" in2="n" scale="15" xChannelSelector="R" yChannelSelector="G"/></filter>`};
// contact: dark core under each sole + a soft cast shadow that follows the set's light
CHR=function(g,o){const {x,Y,s,dir,rot,ft,q,k,sh}=o,f=ft,sx=1-q*.7,sy=1+q,fl=LK.sd*dir;
 return `<g transform="translate(${x} ${Y}) scale(${s*dir} ${s}) rotate(${rot})">${sh&&LK.floor!==0?`<g transform="translate(0 ${f}) matrix(1 0 ${-(LK.skx??.75)*fl} ${LK.sky??.2} 0 0) translate(0 ${-f})" filter="url(#shf)">${g.replace(/clip-path="[^"]*"/g,'')}</g><g filter="url(#b4)"><ellipse cx="4" cy="${f-2}" rx="86" ry="13" fill="#0a0618" opacity="${LK.cs}"/><ellipse cx="4" cy="${f-3}" rx="52" ry="7" fill="#05030c" opacity="${LK.cs+.2}"/></g>`:''}<g transform="translate(0 ${f}) scale(${sx} ${sy}) translate(0 ${-f})"><g filter="url(#cf${k?1:0}${dir<0?-1:1})">${g}</g></g></g>`};
// ---- textures and sprites
const IM={},want=n=>IM[n]??=new Promise((r,j)=>{const i=new Image();i.onload=()=>i.decode().then(()=>r(IMG[n]=i));i.onerror=()=>j('missing '+n);i.src=n.includes('/')?n:SPR(n)}),IMG={};
const SPR=n=>/^w3d/.test(n)?`plates/out/${n}.png`:n.startsWith('@')?`plates/web/${n.slice(1)}.jpg`:n.startsWith('#')?`plates/web/${n.slice(1)}.png`:`plates/tex/${n}.png`;
const GLC=[];
function glInit(cv){const g=cv.getContext('webgl2',{preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:true,antialias:false}),pr=g.createProgram();
 const V=`#version 300 es
in vec3 a;uniform vec4 cam;uniform vec4 c2;uniform vec4 mo;uniform float fix;out vec2 uv;
void main(){uv=a.xy;float d=fix>0.?fix:a.z;vec2 u=vec2(960.,540.)+(a.xy-.5)*vec2(1920.,1080.)*c2.x;float D=c2.y,z3=c2.z,m=D*(1.-1./z3);float dd=max(d-m,.12*d);
vec2 p=((u-vec2(960.,540.))*d-(cam.xy-vec2(960.,540.))*D)/dd*c2.w;float s=sin(cam.z),c=cos(cam.z);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);gl_Position=vec4(p.x/960.,-p.y/540.,0.,1.);gl_Position.z=clamp(log(d+1.)/6.5,0.,1.)*2.-1.;}`;
 const F=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D A,B;uniform float mixk,ex,sat,vb;uniform vec3 tint;out vec4 o;
void main(){vec4 c;if(vb>0.){c=vec4(0.);for(int i=0;i<14;i++)c+=texture(A,uv+vec2(0.,(float(i)/13.-.5)*vb));c/=14.;}else c=texture(A,uv);if(mixk>0.)c=mix(c,texture(B,uv),mixk);
vec3 r=c.rgb*ex*tint;float l=dot(r,vec3(.3,.59,.11));r=mix(vec3(l),r,sat);o=vec4(r*c.a,c.a);}`;
 for(const[t,s]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,F]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(pr,h)}
 g.linkProgram(pr);g.useProgram(pr);const U={};['cam','c2','fix','A','B','mixk','ex','sat','vb','tint'].forEach(n=>U[n]=g.getUniformLocation(pr,n));g.uniform1i(U.A,0);g.uniform1i(U.B,1);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
 const tex={},mesh={};const TXR=n=>{if(tex[n])return tex[n];const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,IMG[n]);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);return tex[n]=t};
 const MSH=n=>{if(mesh[n])return mesh[n];let v,ix;if(n=='quad'){v=new Float32Array([0,0,1,1,0,1,0,1,1,1,1,1]);ix=new Uint32Array([0,1,2,1,3,2])}else{const P=PLATES[n],b=atob(P.dep),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const d=new Float32Array(u.buffer),X=P.gx,Y=P.gy;v=new Float32Array(X*Y*3);ix=new Uint32Array((X-1)*(Y-1)*6);for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v.set([i/(X-1),j/(Y-1),d[j*X+i]],(j*X+i)*3);let k=0;for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const a=j*X+i;ix.set([a,a+1,a+X,a+1,a+X+1,a+X],k);k+=6}}
  const a=g.createVertexArray();g.bindVertexArray(a);const vb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);const l=g.getAttribLocation(pr,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,0,0);const e=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e);g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);return mesh[n]={a,n:ix.length}};
 return{clear(){g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)},draw(m,img,c,o={}){const M=MSH(m),z=c.z||1,z3=Math.min(z,o.max3??1.32);g.uniform4f(U.cam,(c.x??960)-(c.sx||0),(c.y??540)-(c.sy||0),(c.r||0)*Math.PI/180,0);g.uniform4f(U.c2,o.over??1.12,c.D||4,z3,z/z3);g.uniform1f(U.fix,o.fix||0);g.uniform1f(U.mixk,o.mix||0);g.uniform1f(U.ex,o.ex??1);g.uniform1f(U.sat,o.sat??1);g.uniform1f(U.vb,o.vb||0);g.uniform3f(U.tint,...(o.tint||[1,1,1]));g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,o.mix?TXR(o.alt):TXR(img));g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,TXR(img));g.bindVertexArray(M.a);g.drawElements(g.TRIANGLES,M.n,g.UNSIGNED_INT,0)}}}
// sprite {n,x,y,s|[sx,sy],r,sk,op,ax,ay,d(depth),scr,f(css filter),comp,clip:[x,y,w,h]}: x,y world px of the anchor
function spDraw(ctx,L,c){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,1920,1080);const z=c.z||1,D=c.D||4,z3=Math.min(z,1.32),z2=z/z3,m=D*(1-1/z3);
 for(const p of(L||[])){if(!p||(p.op??1)<=0)continue;ctx.save();ctx.globalAlpha=clamp(p.op??1);if(p.f)ctx.filter=p.f;if(p.comp)ctx.globalCompositeOperation=p.comp;if(p.clip){ctx.beginPath();ctx.roundRect(...p.clip,p.rad||0);ctx.clip()}
  let k=1;if(!p.scr){const d=p.d||D,dd=Math.max(d-m,.12*d);k=d/dd*z2;ctx.translate(960,540);ctx.rotate((c.r||0)*Math.PI/180);ctx.translate(((p.x-960)*d-((c.x??960)-(c.sx||0)-960)*D)/dd*z2,((p.y-540)*d-((c.y??540)-(c.sy||0)-540)*D)/dd*z2)}else ctx.translate(p.x,p.y);
  ctx.rotate((p.r||0)*Math.PI/180);if(p.sk)ctx.transform(1,0,p.sk,1,0,0);const s=Array.isArray(p.s)?p.s:[p.s??1,p.s??1];ctx.scale(s[0]*k,s[1]*k);const i=IMG[p.n];if(!i)throw Error('sprite not loaded: '+p.n);
  if(p.fn)p.fn(ctx,i);else ctx.drawImage(i,-i.width*(p.ax??.5),-i.height*(p.ay??.5));ctx.restore()}}
