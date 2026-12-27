// «حكاية» 3D event sets: sea, sky, frigate, lateen boats, Tripoli city/castle/walls/gate, rocks.
// build: npm exec esbuild -- hk3d.src.js --bundle --minify --format=iife --outfile=hk3d.js
import * as THREE from 'three';
const V=THREE.Vector3, rn=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const mc={}, M=(c,o)=>{const k=c+JSON.stringify(o||0);return mc[k]??=new THREE.MeshStandardMaterial({color:c,roughness:.9,...o})};
const B=(c,o)=>new THREE.MeshBasicMaterial({color:c,...o});
const add=(p,g,m,x=0,y=0,z=0,c=true)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=c;q.receiveShadow=true;p.add(q);return q};
const box=(p,w,h,d,m,x,y,z,c)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z,c);
const cyl=(p,a,b,h,m,x,y,z,s=14)=>add(p,new THREE.CylinderGeometry(a,b,h,s),m,x,y,z);
const sph=(p,r,m,x,y,z)=>add(p,new THREE.SphereGeometry(r,20,14),m,x,y,z);
const group=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const rod=(p,a,b,r,m,c=true)=>{const A=new V(...a),Bv=new V(...b),d=Bv.clone().sub(A),q=add(p,new THREE.CylinderGeometry(r,r,d.length(),6),m,0,0,0,c);q.position.copy(A).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return q};
const ctex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const planks=(base,line,rx,ry)=>{const t=ctex(256,256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);g.fillStyle=line;for(let i=0;i<8;i++){g.fillRect(0,i*32,256,3);g.fillRect(rn(i)*220,i*32,3,32)}for(let i=0;i<60;i++){g.globalAlpha=.25;g.fillRect(rn(i+9)*230,rn(i+3)*256,20+rn(i)*30,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:t,roughness:.85,side:2})};

// ---------- sky + lights ----------
const hsh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hsh(i,j)*(1-u)+hsh(i+1,j)*u)*(1-v)+(hsh(i,j+1)*(1-u)+hsh(i+1,j+1)*u)*v};
const fbm=(x,y)=>{let a=.5,r=0;for(let i=0;i<5;i++){r+=a*vn(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return r};
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const sm=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
// painted sky: gradient, sun / crescent / stars, layered noise clouds with lit tops and shaded bellies
function skyTex(o){return ctex(1920,1080,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);o.sky.forEach(([p,c])=>q.addColorStop(p,c));g.fillStyle=q;g.fillRect(0,0,w,h);
 if(o.stars)for(let i=0;i<520;i++){g.globalAlpha=.2+rn(i)*.75;g.fillStyle='#fff';g.beginPath();g.arc(rn(i+1)*w,rn(i+2)*h*.52,.5+rn(i+3)*1.6,0,7);g.fill()}g.globalAlpha=1;
 if(o.sun){const[x,y,r,c]=o.sun,R=g.createRadialGradient(x,y,r*.5,x,y,r*9);R.addColorStop(0,c+'ff');R.addColorStop(.14,c+'77');R.addColorStop(1,c+'00');g.fillStyle=R;g.fillRect(0,0,w,h);g.fillStyle='#fffbe8';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 if(o.crescent){const[x,y,r]=o.crescent,R=g.createRadialGradient(x,y,r,x,y,r*6);R.addColorStop(0,'rgba(200,215,255,.32)');R.addColorStop(1,'rgba(200,215,255,0)');g.fillStyle=R;g.fillRect(0,0,w,h);const k=document.createElement('canvas');k.width=k.height=r*4;const q2=k.getContext('2d');q2.fillStyle='#fff3cf';q2.beginPath();q2.arc(r*2,r*2,r,0,7);q2.fill();q2.globalCompositeOperation='destination-out';q2.beginPath();q2.arc(r*2-r*.55,r*2-r*.25,r*.95,0,7);q2.fill();g.drawImage(k,x-r*2,y-r*2)}
 const cl=o.cloud;if(cl){const W2=640,H2=360,k=document.createElement('canvas');k.width=W2;k.height=H2;const c2=k.getContext('2d'),im=c2.createImageData(W2,H2),L=hex(cl.lit),D=hex(cl.dark),sd=cl.seed||1;
  for(let y=0;y<H2;y++){const v=y/H2,band=sm(0,.06,v)*(1-sm(.42,.56,v));if(band<=0)continue;const persp=1+v*2.2;
   for(let x=0;x<W2;x++){const X=x/W2*5.2*persp+sd*7,Y=v*11*persp*.8,d=fbm(X,Y),a=sm(cl.cover,cl.cover+.2,d)*band*(cl.a??.95);if(a<=.004)continue;const up=fbm(X-.06,Y-.42),lit=sm(-.07,.11,d-up),i=(y*W2+x)*4;for(let j=0;j<3;j++)im.data[i+j]=D[j]+(L[j]-D[j])*lit;im.data[i+3]=a*255}}
  c2.putImageData(im,0,0);g.drawImage(k,0,0,w,h)}})}
function setSky(s,o){s.background=skyTex(o);s.userData.env=o;
 s.add(new THREE.HemisphereLight(o.hemi[0],o.hemi[1],o.hemi[2]));
 const d=new THREE.DirectionalLight(o.key[0],o.key[1]);d.position.set(...o.key[2]);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:150});d.shadow.bias=-.0004;d.shadow.normalBias=.06;s.add(d,d.target);
 if(o.fog)s.fog=new THREE.Fog(o.fog[0],o.fog[1],o.fog[2])}
const lamp=(p,x,y,z,i=14,c='#ffb14a',d=9,bulb=true)=>{const l=new THREE.PointLight(c,i,d,1.4);l.position.set(x,y,z);p.add(l);if(bulb)sph(p,.09,B('#ffe6a8',{fog:false}),x,y,z).castShadow=false;return l};

// ---------- sea: displaced surface, mirror reflection, fresnel, glints, soft foam ----------
const W3=[[.55,.31,.50,1.3],[.21,-.62,.35,.9],[1.3,.9,.15,2.1],[-.9,1.7,.07,2.6]];
const wave=(x,z,a,t=0)=>a*W3.reduce((r,[kx,kz,m,w])=>r+Math.sin(x*kx+z*kz+t*w)*m,0);
const seaVS=`uniform float uT,uAmp;varying vec3 vP;varying vec4 vS;
void main(){vec3 p=position;float h=0.;h+=sin(p.x*.55+p.z*.31+uT*1.3)*.5;h+=sin(p.x*.21-p.z*.62+uT*.9)*.35;h+=sin(p.x*1.3+p.z*.9+uT*2.1)*.15;h+=sin(-p.x*.9+p.z*1.7+uT*2.6)*.07;p.y=h*uAmp;vP=p;vec4 c=projectionMatrix*viewMatrix*vec4(p,1.);vS=c;gl_Position=c;}`;
const seaFS=`uniform float uT,uAmp,uChop,uReflK,uFogN,uFogF;uniform vec3 uDeep,uShal,uSkyH,uSkyZ,uSunD,uSunC,uFogC,uFoamC;uniform sampler2D uRefl;uniform vec3 uLP[6],uLC[6];uniform vec4 uFoam[16];uniform float uFoamA[16];varying vec3 vP;varying vec4 vS;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float det(vec2 p){return vn(p*.9+vec2(uT*.55,uT*.2))*.55+vn(p*2.1-vec2(uT*.3,uT*.7))*.3+vn(p*4.6+vec2(uT*.9,-uT*.4))*.15;}
void main(){vec2 p=vP.xz;float dist=length(cameraPosition-vP);float fade=1./(1.+dist*.025);
 vec2 g=vec2(0.);g+=vec2(.55,.31)*cos(p.x*.55+p.y*.31+uT*1.3)*.5;g+=vec2(.21,-.62)*cos(p.x*.21-p.y*.62+uT*.9)*.35;g+=vec2(1.3,.9)*cos(p.x*1.3+p.y*.9+uT*2.1)*.15;g+=vec2(-.9,1.7)*cos(-p.x*.9+p.y*1.7+uT*2.6)*.07;g*=uAmp*1.3;
 float e=.12,d0=det(p);g+=vec2(det(p+vec2(e,0))-d0,det(p+vec2(0,e))-d0)/e*uChop*fade;
 vec3 n=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-vP);float fr=.08+.92*pow(1.-max(dot(n,V),0.),4.);
 vec3 R=reflect(-V,n);vec3 sky=mix(uSkyH,uSkyZ,clamp(R.y*3.,0.,1.));
 vec2 uv=vS.xy/vS.w*.5+.5;uv.y=1.-uv.y;uv+=n.xz*vec2(.05,.11)*(.35+fade);vec4 rf=texture2D(uRefl,clamp(uv,.001,.999));
 vec3 refl=mix(sky,rf.rgb,clamp(rf.a*uReflK,0.,1.));
 vec3 water=mix(uDeep,uShal,clamp(vP.y/(uAmp*1.6+.01)*.5+.5+(d0-.5)*.35,0.,1.));
 vec3 col=mix(water,refl,clamp(fr*.85+.12,0.,1.));
 col+=uSunC*pow(max(dot(R,uSunD),0.),180.)*1.6+uSunC*pow(max(dot(R,uSunD),0.),18.)*.12;
 for(int i=0;i<6;i++){vec3 L=uLP[i]-vP;float d=length(L);L/=d;float s=max(dot(R,L),0.);col+=uLC[i]*(pow(s,60.)*1.2+pow(s,8.)*.12)/(1.+d*d*.006);}
 float crest=smoothstep(.72,1.05,vP.y/(uAmp*1.02+.01))*smoothstep(.56,.82,det(p*1.6))*step(.3,uAmp);float foam=crest*.45*fade*1.6;
 for(int i=0;i<16;i++){vec4 f=uFoam[i];if(f.z<=0.)continue;vec2 q=(p-f.xy)/f.zw;float r=length(q);float nz=vn(p*3.+uT*vec2(.6,.4))*.6+vn(p*8.-uT)*.4;foam=max(foam,uFoamA[i]*smoothstep(1.35,.55,r+(nz-.5)*1.1)*smoothstep(.28,.62,nz+(1.-r)*.3));}
 col=mix(col,uFoamC*(.82+.18*det(p*3.)),clamp(foam,0.,.95));
 float band=vn(p*vec2(.035,.22)+vec2(uT*.09,uT*.04))*.65+vn(p*vec2(.11,.6)-uT*.13)*.35;col*=1.+(band-.5)*.55*(1.-fade);
 vec3 haze=mix(uFogC,uShal*.9+uSkyH*.12,.55);col=mix(col,haze,smoothstep(uFogN,uFogF*1.25,dist)*.82);gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const col3=c=>new THREE.Color(c);
function sea(p,o){const g=new THREE.PlaneGeometry(300,260,...(api.seaSeg||[240,220]));g.rotateX(-Math.PI/2);g.translate(0,0,-(o.back??90));
 const env=p.userData.env||{},fog=env.fog||['#cccccc',60,200];
 const u={uT:{value:0},uAmp:{value:o.amp??.25},uChop:{value:o.chop??.22},uReflK:{value:o.reflK??.9},uDeep:{value:col3(o.color)},uShal:{value:col3(o.light||o.color)},uSkyH:{value:col3(o.skyH||fog[0])},uSkyZ:{value:col3(o.skyZ||env.sky?.[0]?.[1]||'#3366aa')},
  uSunD:{value:new V(...(o.glintDir||env.key?.[2]||[0,1,0])).normalize()},uSunC:{value:col3(o.glint||env.key?.[0]||'#fff')},uFogC:{value:col3(fog[0])},uFogN:{value:fog[1]},uFogF:{value:fog[2]},uFoamC:{value:col3(o.foamC||'#e8f4f4')},uRefl:{value:null},
  uLP:{value:[0,1,2,3,4,5].map(()=>new V(0,1,0))},uLC:{value:[0,1,2,3,4,5].map(()=>new THREE.Color(0,0,0))},uFoam:{value:Array.from({length:16},()=>new THREE.Vector4())},uFoamA:{value:new Array(16).fill(0)}};
 const m=add(p,g,new THREE.ShaderMaterial({uniforms:u,vertexShader:seaVS,fragmentShader:seaFS,fog:false}),0,0,0,false);m.frustumCulled=false;m.name='sea';
 return{mesh:m,u,light(i,x,y,z,c,k=1){u.uLP.value[i].set(x,y,z);u.uLC.value[i].set(c).multiplyScalar(k)},foam(i,x,z,rx,rz,a=1){u.uFoam.value[i].set(x,z,rx,rz);u.uFoamA.value[i]=a},h:(x,z,t)=>wave(x,z,o.amp??.25,t)}}

// ---------- particles: soft points (spray, mist, smoke, embers, glows) ----------
const ptVS=`attribute float aS,aA;attribute vec3 aC;varying vec3 vC;varying float vA;uniform float uK;
void main(){vC=aC;vA=aA;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(900.,aS*uK/max(1.,-m.z));gl_Position=projectionMatrix*m;}`;
const ptFS=`varying vec3 vC;varying float vA;uniform float uHard,uNz,uAdd;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(uNz>0.)r+=(vn(q*2.6+vA*37.)-.5)*uNz;float a=smoothstep(1.,uHard,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vC*(1.+(-q.y)*.12*uNz),a);}`;
function points(p,n,o={}){const g=new THREE.BufferGeometry(),P=new Float32Array(n*3),S=new Float32Array(n),A=new Float32Array(n),C=new Float32Array(n*3);
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aS',new THREE.BufferAttribute(S,1));g.setAttribute('aA',new THREE.BufferAttribute(A,1));g.setAttribute('aC',new THREE.BufferAttribute(C,3));
 const m=new THREE.ShaderMaterial({uniforms:{uK:{value:1000},uHard:{value:o.hard??0},uNz:{value:o.nz??0},uAdd:{value:0}},vertexShader:ptVS,fragmentShader:ptFS,transparent:true,depthWrite:false,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending});
 const q=new THREE.Points(g,m);q.frustumCulled=false;q.renderOrder=o.order??5;if(o.layer)q.layers.set(o.layer);p.add(q);const c=new THREE.Color();
 return{obj:q,n,set(i,x,y,z,s,a,col){P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;S[i]=s;A[i]=a;c.set(col);C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b},done(){for(const k of['position','aS','aA','aC'])g.attributes[k].needsUpdate=true}}}
const fr=x=>x-Math.floor(x);
const waterFS=`uniform float uT,uS,uA;varying vec2 vU;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=vU;float n=vn(vec2(u.x*5.+uS,u.y*4.-uT*2.6))*.6+vn(vec2(u.x*13.-uS,u.y*9.-uT*5.))*.4;float st=vn(vec2(u.x*17.+uS*2.,u.y*2.2-uT*3.));
 float x=(u.x-.5)*2.+(n-.5)*.7*(.3+u.y);float w=mix(.95,.2,smoothstep(0.,.75,u.y))+.16*sin(u.y*9.+uS);float d=w-abs(x)+(n-.5)*.9;
 float a=smoothstep(0.,.35,d)*(1.-smoothstep(.55,1.,u.y+(st-.5)*.7))*smoothstep(0.,.06,u.y);a*=.55+.6*st;if(a*uA<.01)discard;
 vec3 c=mix(vec3(.34,.55,.64),vec3(.83,.92,.95),clamp(u.y*.9+st*.55-.15,0.,1.));c=mix(c,vec3(1.),smoothstep(.62,.9,n)*.7);c*=.86+.28*u.x;gl_FragColor=vec4(c,clamp(a*uA,0.,.94));}`;
// water burst: mist column + droplets on ballistic arcs. t0 = start; loop = repeat period (0 = once)
function splash(p,o){const{x,y=0,z,s=1,seed=1,layer=2,col='#eef9fc',loop=0,t0=0,life=1.5}=o;
 const mist=points(p,190,{nz:1.1,layer,order:6,hard:.1}),drop=points(p,230,{hard:.2,layer,order:7}),ring=points(p,30,{nz:1.0,layer,order:4,hard:.2});
 const jets=[0,1,2,3,4,5].map(i=>{const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uS:{value:seed*3.1+i*5.7},uA:{value:0}},vertexShader:flVS,fragmentShader:waterFS,transparent:true,depthWrite:false});const q=new THREE.Mesh(g,m);q.renderOrder=6;q.frustumCulled=false;if(layer)q.layers.set(layer);p.add(q);return q});
 return t=>{let k=(t-t0)/life;if(loop)k=fr((t-t0)/loop)*loop/life;const on=k>0&&k<1.25;
  jets.forEach((q,i)=>{const d=rn(seed+i*31),kk=Math.min(1,Math.max(0,k*(1+d*.3)-i*.025)),up=Math.max(0,4*kk*(1-kk*.78)),hh=(i?1.2+d*1.5:3.1)*s*up,ww=(i?.55+d*.5:1.25)*s*(.6+kk*.9),a=i*1.26;
   q.position.set(x+(i?Math.cos(a)*(.25+kk*.8)*s:0),y-.08,z+(i?Math.sin(a)*(.2+kk*.3)*s:0));q.scale.set(ww,Math.max(.001,hh),1);q.rotation.z=i?-Math.cos(a)*(.18+kk*.4):0;q.visible=on&&hh>.04;q.material.uniforms.uT.value=t;q.material.uniforms.uA.value=.95*(1-Math.max(0,kk-.55)/.45)});
  for(let i=0;i<190;i++){const r=rn(seed+i),a=rn(seed+i*3)*6.28,h=rn(seed+i*7),kk=Math.min(1,Math.max(0,k*(1+h*.25))),up=4*kk*(1-kk*.72),rad=(.15+r*.85)*(.35+kk*1.1)*(1.15-h*.75);
   mist.set(i,x+Math.cos(a)*rad*s*.8,y+(h*3.1*up*.85+.08)*s,z+Math.sin(a)*rad*s*.45,(.32+rn(seed+i*11)*.62)*s*(1.1-h*.45)*(.6+kk*.7),on?Math.max(0,.34*(1-kk*kk*kk))*(1-h*.55):0,h<.28?'#93bccb':h<.6?'#cfe6ee':'#ffffff')}
  for(let i=0;i<230;i++){const a=rn(seed+i*5)*6.28,sp=.3+rn(seed+i*13)*1.7,vy=2.2+rn(seed+i*17)*3.6,tt=Math.max(0,k*life*(.8+rn(i+seed)*.4)),yy=vy*tt-4.2*tt*tt;
   drop.set(i,x+Math.cos(a)*sp*tt*1.4*s,y+yy*s,z+Math.sin(a)*sp*tt*.8*s,(.03+rn(seed+i*19)*.075)*s,on&&yy>-.05?.6*(1-Math.max(0,k-.6)):0,col)}
  for(let i=0;i<30;i++){const a=i/30*6.28,rr=(.4+Math.min(1,Math.max(0,k))*1.3)*s;ring.set(i,x+Math.cos(a)*rr,y+.08,z+Math.sin(a)*rr*.55,(.6+rn(i+seed)*.5)*s,on?.6*(1-k*.7):0,col)}
  mist.done();drop.done();ring.done()}}
// soft foam puffs hugging a waterline: list of [x,y,z] (world)
function wash(p,list,o={}){const n=list.length*5,q=points(p,n,{nz:1.3,layer:o.layer??2,order:3,hard:.15});
 return t=>{let i=0;list.forEach(([x,y,z],j)=>{for(let k=0;k<5;k++){const ph=fr(t*.55+rn(j*9+k));q.set(i++,x+(rn(j*7+k)-.5)*.8+ph*(o.drift??-.3),y+rn(j+k*3)*.16*(o.s??1)+Math.sin(ph*3.14)*.1,z+(rn(k*5+j)-.5)*.3,(.28+rn(j*3+k)*.45)*(o.s??1),(o.a??.55)*Math.sin(ph*3.14),o.col||'#eef8fa')}});q.done()}}

// ---------- fire, smoke, embers ----------
const flVS=`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const flFS=`uniform float uT,uS,uK;varying vec2 vU;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=vU;float n=vn(vec2(u.x*4.+uS,u.y*3.-uT*3.4))*.62+vn(vec2(u.x*9.-uS,u.y*7.-uT*6.))*.38;
 float x=(u.x-.5)*2.+(n-.5)*.95*u.y+sin(uT*3.+uS+u.y*4.)*.12*u.y;float w=(1.-u.y)*.82*smoothstep(0.,.22,u.y+.04);float d=w-abs(x)+(n-.52)*.75;
 float a=smoothstep(0.,.22,d)*smoothstep(0.,.08,u.y);if(a<.01)discard;float core=clamp(d*1.7-u.y*.55,0.,1.);
 vec3 c=mix(vec3(.75,.09,.01),vec3(1.,.42,.02),smoothstep(.0,.3,core));c=mix(c,vec3(1.,.78,.16),smoothstep(.3,.62,core));c=mix(c,vec3(1.,.96,.68),smoothstep(.66,.95,core));
 gl_FragColor=vec4(c*uK,a*.93);}`;
function flames(p,list,o={}){const fs=list.map(([x,y,z,w,h],i)=>{const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uS:{value:i*7.3+1},uK:{value:o.k??1.15}},vertexShader:flVS,fragmentShader:flFS,transparent:true,depthWrite:false});const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.scale.set(w,h,1);q.renderOrder=6;if(o.layer)q.layers.set(o.layer);p.add(q);return q});
 return(t,grow=1)=>fs.forEach((q,i)=>{const[, , ,w,h]=list[i];q.material.uniforms.uT.value=t;const b=1+Math.sin(t*7+i*2)*.08;q.scale.set(w*grow,h*grow*b,1)})}
function smoke(p,x,y,z,o={}){const n=o.n??110,q=points(p,n,{nz:1.15,order:o.order??4,hard:-.1,layer:o.layer}),sp=o.speed??.07;
 return t=>{for(let i=0;i<n;i++){const k=fr(t*sp+i/n+rn(i)*.02),low=1-sm(0,.28,k);
   q.set(i,x+(rn(i+3)-.5)*(1.2+k*3.4)*(o.wide??1)+k*k*(o.drift??9)+Math.sin(t*.7+i)*.2,y+k*(o.rise??12)+(rn(i+7)-.5)*1.4,z+(rn(i+11)-.5)*2.4,(1.1+k*3.6)*(o.s??1),(o.a??.6)*sm(0,.06,k)*(1-k*k),low>.02?new THREE.Color(o.c??'#241820').lerp(new THREE.Color(o.hot??'#a8481c'),low):(i%3?o.c??'#241820':o.c2??'#3a2830'))}q.done()}}
function embers(p,x,y,z,o={}){const n=o.n??200,q=points(p,n,{hard:.2,add:1,order:9,layer:o.layer});
 return t=>{for(let i=0;i<n;i++){const k=fr(t*(.12+rn(i)*.18)+rn(i+5));q.set(i,x+(rn(i+1)-.5)*(o.w??12)+k*k*5+Math.sin(t*2+i)*.35*k,y+k*(o.h??11)*(.5+rn(i+2)),z+(rn(i+9)-.5)*4,.05+rn(i+4)*.11,(1-k)*.95,i%3?'#ffb03a':'#ffe08a')}q.done()}}
function glows(p,list,o={}){const q=points(p,list.length,{add:1,order:o.order??8,hard:-.2,layer:o.layer});const f=t=>{list.forEach(([x,y,z,s,a,c],i)=>q.set(i,x,y,z,s,a*(1+Math.sin(t*9+i*3)*.07),c));q.done()};f(0);return f}

// ---------- bigger gun on a carriage (origin at its middle) ----------
function gun(p,s=1,layer){const G=group(p),w=M('#7a4a2a'),ir=M('#3a3f4a',{metalness:.65,roughness:.35}),dk=M('#4a2c18');
 box(G,1.25,.34,.72,w,-.05,-.18,0);box(G,.5,.24,.74,w,-.42,.08,0);for(const x of[-.5,.42])for(const z of[-.45,.45]){const c=cyl(G,.25,.25,.14,dk,x,-.36,z,18);c.rotation.x=Math.PI/2;const h=cyl(G,.07,.07,.17,ir,x,-.36,z,8);h.rotation.x=Math.PI/2}
 const b=cyl(G,.16,.27,1.9,ir,.28,.2,0,20);b.rotation.z=-Math.PI/2;for(const[x,r]of[[1.2,.2],[.45,.23],[-.3,.29]]){const q=cyl(G,r,r,.1,ir,x,.2,0,20);q.rotation.z=-Math.PI/2}sph(G,.27,ir,-.66,.2,0);sph(G,.11,ir,-.93,.2,0);const mz=cyl(G,.09,.09,.02,M('#0c0c10'),1.265,.2,0,14);mz.rotation.z=-Math.PI/2;
 G.scale.setScalar(s);if(layer!=null)G.traverse(o=>o.layers.set(layer));return G}

// ---------- frigate: length along x (bow +x), waterline y=0, near side +z (drawn on layer 1 = in front of 2D crew) ----------
const L2=8, HB=1.75;
const hw=u=>HB*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),u>0?2.6:5)),.62)*(u<-.7?1-(-.7-u)*.5:1); // half beam at u=-1..1
const sheer=u=>1.75+.55*u*u+(u<-.45?.45:0)+(u>.72?.2:0);                                           // bulwark top
const deckY=u=>sheer(u)-.55;
function hullSide(p,side,cols){const N=60,bands=[[-1.1,.18,cols.low],[.18,.72,cols.body],[.72,1.22,cols.stripe],[1.22,9,cols.top]];
 for(const[a,b,c]of bands){const v=[],idx=[];for(let i=0;i<=N;i++){const u=-1+2*i/N,x=u*L2,top=sheer(u),f=y=>{const k=Math.min(1,Math.max(0,(y+1.1)/2.2));return side*hw(u)*(.55+.45*Math.sin(k*1.5708))};
   const y0=Math.min(a,top),y1=Math.min(b,top),ym=(y0+y1)/2;for(const y of[y0,ym,y1])v.push(x+(u>.9?(y-.6)*(u-.9)*5:0),y,f(y))}
  for(let i=0;i<N;i++)for(let r=0;r<2;r++){const q=i*3+r;idx.push(q,q+3,q+1,q+1,q+3,q+4)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const m=add(p,g,new THREE.MeshStandardMaterial({color:c,roughness:.75,side:2}));if(side>0)m.layers.set(1)}
 // rail
 let prev=null;for(let i=0;i<=30;i++){const u=-1+2*i/30,pt=[u*L2+(u>.9?(sheer(u)-.6)*(u-.9)*5:0),sheer(u)+.04,side*hw(u)*.99];if(prev){const r=rod(p,prev,pt,.075,M(cols.rail));if(side>0)r.layers.set(1)}prev=pt}
 // gun ports with muzzles
 for(let i=0;i<13;i++){const u=-.74+i*.118,x=u*L2,z=side*hw(u)*.995;const a=box(p,.42,.36,.08,M('#140d0c'),x,.97,z),b=box(p,.46,.07,.14,M('#8e2f28'),x,1.19,z+side*.02);if(side>0){a.layers.set(1);b.layers.set(1)}
  if(!cols.nogun){const c=cyl(p,.085,.11,.55,M('#23252b',{metalness:.5,roughness:.45}),x,.95,z+side*.2);c.rotation.x=Math.PI/2*side;if(side>0)c.layers.set(1)}}}
const flagUS=()=>ctex(600,400,g=>{for(let i=0;i<15;i++){g.fillStyle=i%2?'#f5efe2':'#b8313a';g.fillRect(0,i*400/15,600,400/15+1)}g.fillStyle='#22346b';g.fillRect(0,0,280,400*8/15);g.fillStyle='#fff';for(let r=0;r<5;r++)for(let c=0;c<3;c++){const x=55+c*85+(r%2)*30,y=26+r*40;g.beginPath();for(let k=0;k<10;k++){const a=-1.5708+k*.6283,R=k%2?7:17;g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}g.fill()}});
function sail(p,x,y,z,w,h,m,belly=.55){const g=new THREE.PlaneGeometry(w,h,14,10),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=P.getX(i)/w+.5,b=P.getY(i)/h+.5;P.setZ(i,Math.sin(a*3.14)*Math.sin(b*2.6+.2)*belly);P.setX(i,P.getX(i)*(1.12-.14*b));if(b<.05)P.setY(i,P.getY(i)+Math.sin(a*3.14)*h*.12)}g.computeVertexNormals();
 const s=add(p,g,m,x,y,z);s.rotation.y=1.05;s.userData.sail={z0:Float32Array.from(P.array),ph:x+y};return s}
const sailM=c=>{const t=ctex(256,256,g=>{g.fillStyle=c;g.fillRect(0,0,256,256);g.strokeStyle='rgba(110,90,60,.28)';g.lineWidth=2;for(let x=20;x<256;x+=28){g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke()}for(const y of[70,140]){g.setLineDash([6,8]);g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}});return new THREE.MeshStandardMaterial({map:t,side:2,roughness:.95,emissive:c,emissiveIntensity:.06})};
function mast(p,x,h,o){const G=group(p,x,.6,0),w=M('#8a5a34'),dk=M('#4a3020'),sm=sailM(o.sailC||'#efe3c4');
 cyl(G,.1,.19,h,w,0,h/2,0);cyl(G,.06,.09,h*.35,dk,0,h*1.12,0);
 const tiers=[[h*.4,5.0,2.25],[h*.68,3.9,1.8],[h*.92,2.7,1.25]];
 tiers.forEach(([y,sw,sh],i)=>{const k=o.scale||1,yy=y+sh*k/2;const yd=cyl(G,.07,.07,sw*k*1.12,dk,.12,yy,0,8);yd.rotation.x=Math.PI/2;yd.rotation.order='YXZ';yd.rotation.y=-.52;
  if(o.furled||(o.furlUp&&i>0)){const f=cyl(G,.15,.15,sw*k*.9,sm,.12,yy-.14,0,10);f.rotation.x=Math.PI/2;f.rotation.order='YXZ';f.rotation.y=-.52}else sail(G,.25,yy-sh*k/2,0,sw*k,sh*k,sm,o.belly)});
 box(G,.9,.1,1.3,dk,0,h*.63,0);return G}
function frigate(p,o={}){const S=group(p),cols={low:'#5a2a22',body:'#201a1c',stripe:'#d9a441',top:'#2a2226',rail:'#8a5a34',nogun:o.nogun,...o.cols};
 hullSide(S,1,cols);hullSide(S,-1,cols);
 // deck
 {const N=50,v=[],uv=[],idx=[];for(let i=0;i<=N;i++){const u=-1+2*i/N;for(const s of[-1,1]){v.push(u*L2,deckY(u),s*hw(u)*.93);uv.push(u*6,s>0?1:0)}}for(let i=0;i<N;i++){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();add(S,g,planks('#b98552','#6e4a2c',1,2))}
 // stern wall + windows
 {const u=-1,w=hw(u)*2*.96,x=-L2-.02;box(S,.16,sheer(u)-.2,w,M(cols.body),x,(sheer(u)+.2)/2,0);box(S,.2,.14,w+.1,M(cols.stripe),x-.02,sheer(u),0);for(let i=-2;i<3;i++)box(S,.1,.42,.26,o.lit?B('#ffd27a'):M('#7fb3c8',{roughness:.3}),x-.1,sheer(u)-.45,i*.4)}
 // fittings
 for(const x of[-5,-1.4,2.2,5])box(S,.9,.35,.8,M('#6b4428'),x,deckY(x/L2)+.18,0);
 const M3=[[4.1,7.6,.86],[-.2,8.8,1],[-4.7,6.8,.74]],masts=M3.map(([x,h,k],i)=>mast(S,x,h,{scale:k,furled:o.furled,furlUp:o.furlUp&&i!==o.fallen,belly:o.belly,sailC:o.sailC}));
 rod(S,[L2+.2,2.1,0],[L2+3.4,3.6,0],.09,M('#6b4428'));
 // rigging
 const rm=B('#2a1d16');M3.forEach(([x,h],i)=>{if(o.fallen===i)return;for(const s of[-1,1])for(const dx of[-1.1,-.6,-.1])rod(S,[x,h*.66+.6,0],[x+dx,sheer((x+dx)/L2),s*hw((x+dx)/L2)],.014,rm,false);});
 const top=(i)=>[M3[i][0],M3[i][1]*1.1+.6,0];if(o.fallen!==0){rod(S,top(0),[L2+3.4,3.6,0],.014,rm,false);rod(S,top(1),top(0),.014,rm,false)}rod(S,top(2),top(1),.014,rm,false);rod(S,top(2),[-L2,2.6,0],.014,rm,false);
 if(o.fallen!=null){const m=masts[o.fallen];m.rotation.z=o.fallAng??-.95;m.rotation.x=.55;m.position.y=.9}
 // ensign
 if(o.flag!==null){const fy=o.flagY??4.3;rod(S,[-L2,2.2,0],[-L2-1.0,5.0,0],.05,M('#6b4428'));const g=new THREE.PlaneGeometry(2.4,1.5,16,8),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=P.getX(i)/2.4+.5;P.setZ(i,Math.sin(a*7)*.16*a);P.setY(i,P.getY(i)-a*a*.25)}g.computeVertexNormals();add(S,g,new THREE.MeshStandardMaterial({map:o.flagT||flagUS(),side:2,roughness:.8}),-L2-1.0-1.2,fy,0)}
 return S}

// ---------- small lateen boat (gunboat / ketch Intrepid): bow +x ----------
function boat(p,o={}){const S=group(p),len=o.len||3,bm=len*.3,col=o.col||'#7a4a2a';
 for(const s of[-1,1]){for(const[a,b,c]of[[-.3,.2,'#3a2118'],[.2,.52,col],[.52,.66,o.stripe||'#d9a441']]){const v=[],idx=[],N=30;for(let i=0;i<=N;i++){const u=-1+2*i/N,w=bm*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.4)),.6),rise=.4*u*u*u*u;for(const y of[a,b])v.push(u*len,y+rise,s*w*(y<.1?.62:1))}for(let i=0;i<N;i++){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const m=add(S,g,new THREE.MeshStandardMaterial({color:c,roughness:.8,side:2}));if(s>0&&o.layer!=null)m.layers.set(o.layer)}}
 {const v=[],idx=[],N=30;for(let i=0;i<=N;i++){const u=-1+2*i/N,w=bm*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.4)),.6);for(const s of[-1,1])v.push(u*len,.3+.4*u*u*u*u,s*w*.94)}for(let i=0;i<N;i++){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();add(S,g,new THREE.MeshStandardMaterial({color:'#9a6a40',side:2}))}
 if(o.sail!==null){const H=o.mh||len*1.25;cyl(S,.05,.09,H,M('#6b4428'),len*.12,H/2+.2,0);
  // lateen yard + triangular sail
  const A=[len*.95,H*.28,0],Bt=[-len*.3,H*1.28,0],C=[-len*.72,.95,0];rod(S,A,Bt,.05,M('#4a3020'));
  const n=12,v=[],idx=[],id={};let k=0;for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const a=i/n,b=j/n,c=1-a-b;id[i+'_'+j]=k++;v.push(A[0]*c+Bt[0]*a+C[0]*b,A[1]*c+Bt[1]*a+C[1]*b,(o.belly??.45)*27*a*b*c+.12)}
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){idx.push(id[i+'_'+j],id[(i+1)+'_'+j],id[i+'_'+(j+1)]);if(j<n-i-1)idx.push(id[(i+1)+'_'+j],id[(i+1)+'_'+(j+1)],id[i+'_'+(j+1)])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();add(S,g,new THREE.MeshStandardMaterial({color:o.sailC||'#f0e2bd',side:2,roughness:.95}),0,0,0,false).receiveShadow=false}
 return S}

// ---------- Tripoli ----------
function house(p,x,z,w,h,d,i,o){const G=group(p,x,o.y||0,z),c=(o.cols||['#f4ead8','#ecdcc0','#f7f0e4','#e8cfa8','#f1e2c9'])[i%5],wm=M(c);box(G,w,h,d,wm,0,h/2,0);box(G,w+.14,.16,d+.14,M(c),0,h+.04,0);
 const win=o.lit?B('#ffb459'):M('#4a3540');for(let f=0;f<Math.max(1,Math.floor(h/1.25));f++)for(let k=0;k<Math.max(1,Math.floor(w/.95));k++){if(rn(i*7+f*3+k)<.3)continue;const wx=-w/2+.55+k*.95,wy=.75+f*1.2,m=o.lit&&rn(i+f+k*5)<.45?M('#3a2a30'):win;box(G,.26,.42,.06,m,wx,wy,d/2+.02,false);const a=add(G,new THREE.CircleGeometry(.13,12,0,Math.PI),m,wx,wy+.21,d/2+.052,false)}
 if(rn(i+40)<.22){const dm=add(G,new THREE.SphereGeometry(Math.min(w,d)*.34,24,14,0,6.3,0,1.5708),M(rn(i)<.4?'#8fbfa8':'#f7f0e4'),0,h+.1,0);sph(G,.07,M('#d9a53f'),0,h+Math.min(w,d)*.34+.14,0)}
 else if(rn(i+5)<.4)box(G,w*.35,.45,d*.35,wm,w*.2,h+.3,-d*.15);return G}
function minaret(p,x,z,h=8,o={}){const G=group(p,x,o.y||0,z),w=M('#f2e6d0');cyl(G,.38,.46,h,w,0,h/2,0,8);cyl(G,.64,.5,.28,M('#d8c4a0'),0,h*.8,0,8);for(let i=0;i<8;i++){const a=i*.785;box(G,.05,.36,.05,M('#d8c4a0'),Math.cos(a)*.58,h*.8+.3,Math.sin(a)*.58)}cyl(G,.27,.3,h*.22,w,0,h*1.1,0,8);add(G,new THREE.ConeGeometry(.36,1.1,8),M('#4f8f7b'),0,h*1.21+.55,0);sph(G,.09,M('#d9a53f'),0,h*1.21+1.18,0)}
function palm(p,x,z,s=1,k=0,y=0){const G=group(p,x,y,z),t=M('#8a6238');let px=0;for(let i=0;i<9;i++){const q=cyl(G,.11*s*(1-i*.04),.14*s*(1-i*.04),.5*s,t,px,(.25+i*.46)*s,0,7);px+=.012*i*s*(k%2?1:-1);q.rotation.z=-.012*i*(k%2?1:-1)}
 const top=4.35*s;for(let i=0;i<9;i++){const a=i*.7+k;let prev=[px,top,0];for(let j=1;j<=6;j++){const r=j*.34*s,pt=[px+Math.cos(a)*r,top+(Math.sin(j/6*2.4)*.55-j*j*.028)*s,Math.sin(a)*r];const d=new V(...pt).sub(new V(...prev));const m=add(G,new THREE.BoxGeometry(d.length()*1.1,.02,(.5-j*.06)*s),M(i%2?'#4f8a3c':'#62a04a'),(prev[0]+pt[0])/2,(prev[1]+pt[1])/2,(prev[2]+pt[2])/2);m.quaternion.setFromUnitVectors(new V(1,0,0),d.normalize());prev=pt}}sph(G,.18*s,M('#b9772e'),px,top-.1,0)}
function crenWall(p,x0,x1,z,h,d,c,y=0){const m=M(c),w=x1-x0;box(p,w,h,d,m,x0+w/2,y+h/2,z);box(p,w,.18,d+.18,M('#c9a878'),x0+w/2,y+h-.05,z);for(let x=x0+.3;x<x1-.2;x+=.85)box(p,.48,.5,.28,m,x,y+h+.28,z+d/2-.14);
 for(let i=0;i<w*2;i++){const bx=x0+rn(i+x0)*w,by=y+.2+rn(i*3+z)*(h-.6);box(p,.5,.22,.03,M(i%2?'#cfae7e':'#e2c79c'),bx,by,z+d/2+.01,false)}}
function bastion(p,x,z,r,h,c,y=0){cyl(p,r,r*1.12,h,M(c),x,y+h/2,z,24);cyl(p,r*1.08,r*1.08,.22,M('#c9a878'),x,y+h,z,24);for(let i=0;i<14;i++){const a=i*.449;const q=box(p,.42,.45,.26,M(c),x+Math.sin(a)*r,y+h+.33,z+Math.cos(a)*r);q.rotation.y=a}}
function cannon(p,x,y,z,ry=0,s=1){const G=group(p,x,y,z);G.rotation.y=ry;G.scale.setScalar(s);const w=M('#6b4428'),ir=M('#2a2c33',{metalness:.5,roughness:.4});box(G,.8,.22,.5,w,0,.22,0);for(const a of[-.28,.28])for(const b of[-.28,.28]){const q=cyl(G,.14,.14,.08,w,a,.14,b,10);q.rotation.x=Math.PI/2}const c=cyl(G,.11,.17,1.15,ir,.2,.45,0,12);c.rotation.z=-Math.PI/2;sph(G,.17,ir,-.38,.45,0);return G}
function castle(p,x,z,o={}){const c=o.c||'#d9a870',y=o.y||0,G=group(p,x,y,z),m=M(c);
 box(G,9,4.4,5,m,0,2.2,0);box(G,4.2,6.6,4,M('#e2b47c'),-2,3.3,-.6);box(G,3,5.6,4.4,M('#cf9c66'),3.2,2.8,.2);
 for(const[a,b,w,d]of[[0,4.4,9,5],[-2,6.6,4.2,4],[3.2,5.6,3,4.4]]){box(G,w+.25,.2,d+.25,M('#b98a58'),a,b,a==0?0:a<0?-.6:.2);for(let i=-w/2+.3;i<w/2;i+=.8)box(G,.45,.5,.3,m,a+i,b+.34,(a==0?0:a<0?-.6:.2)+d/2-.1)}
 for(let r=0;r<2;r++)for(let i=0;i<7;i++){const wx=-3.8+i*1.25,wy=1.7+r*1.45;const wm=o.lit?B('#ffb459'):M('#4a2e28');box(G,.3,.55,.08,wm,wx,wy,2.52,false);add(G,new THREE.CircleGeometry(.15,12,0,Math.PI),wm,wx,wy+.27,2.57,false)}
 for(let i=0;i<3;i++)box(G,.3,.6,.08,o.lit?B('#ffb459'):M('#4a2e28'),-3+i*1.05,5.4,1.42,false);
 bastion(G,-4.6,1.8,1.25,4.0,c);bastion(G,4.8,1.9,1.35,3.6,'#cf9c66');
 rod(G,[-2,6.6,0],[-2,9.2,0],.05,M('#4a3020'));box(G,1.3,.8,.04,M('#b8313a'),-1.3,8.7,0);return G}
function city(p,o={}){const y=o.y??0;let i=0;for(let row=0;row<o.rows;row++){let x=o.x0+rn(row)*.8;while(x<o.x1){const w=1.1+rn(i)*1.5,h=1+rn(i+9)*1.5+(rn(i+3)<.12?1.2:0),gy=y+row*(o.step??.75);if(row>0)box(p,w+.3,gy-y+.05,1.9,M('#d9c39c'),x+w/2,y+(gy-y)/2,o.z-row*1.9,false);
    house(p,x+w/2,o.z-row*1.9+rn(i+2)*.3,w,h,1.6,i,{...o,y:gy});x+=w+.08;i++}}
 (o.minarets||[]).forEach(([x,z,h])=>minaret(p,x,z,h,{y}));(o.palms||[]).forEach(([x,z,s],k)=>palm(p,x,z,s,k,y))}
// gate wall with a horseshoe arch opening centred at x=0, z=0
function gate(p,o={}){const c=o.c||'#cdb08a',sh=new THREE.Shape();sh.moveTo(-14,0);sh.lineTo(-2.3,0);sh.lineTo(-2.3,2.9);sh.absarc(0,3.35,2.34,3.33,6.09-6.2832,true);sh.lineTo(2.3,2.9);sh.lineTo(2.3,0);sh.lineTo(14,0);sh.lineTo(14,7.4);sh.lineTo(-14,7.4);
 add(p,new THREE.ExtrudeGeometry(sh,{depth:1.6,bevelEnabled:false,curveSegments:32}),M(c),0,0,-1.6);
 for(let i=0;i<19;i++){const a=3.33-i*(3.33+.19)/18,r=2.62;const q=box(p,.42,.62,.24,M(i%2?'#8f5a3a':'#e8d2a8'),Math.cos(a)*r,3.35+Math.sin(a)*r,.06);q.rotation.z=a-1.5708}
 for(const s of[-1,1]){box(p,.55,2.9,.22,M('#e8d2a8'),s*2.6,1.45,.06);box(p,.75,.25,.34,M('#8f5a3a'),s*2.6,2.95,.1)}
 box(p,28,.3,1.9,M('#b9946a'),0,7.4,-.8);for(let x=-13.6;x<14;x+=1.05)box(p,.6,.65,.4,M(c),x,7.85,-.1);
 for(let i=0;i<150;i++){const bx=-12+rn(i)*24,by=.3+rn(i+7)*6.8;if(Math.abs(bx)<3.3&&by<6.4)continue;box(p,.7,.3,.03,M(i%2?'#bd9f79':'#dac09a'),bx,by,.02,false)}
 bastion(p,-8.6,-.4,2,7.6,'#c2a37c');bastion(p,8.6,-.4,2,7.6,'#c2a37c');
 for(const x of[-5,5]){box(p,.8,1.1,.1,M('#4a2e28'),x,4.6,.02,false);for(let k=-1;k<2;k++)box(p,.05,1.1,.08,M('#2a1c18'),x+k*.22,4.6,.1,false)}
 // open wooden doors
 for(const s of[-1,1]){const d=group(p,s*2.28,0,-1.6);d.rotation.y=s*1.15;box(d,2.2,5.2,.16,planks('#7a4a2c','#4a2a18',1,2),-s*1.1,2.6,0);for(const yy of[.8,2.6,4.4])box(d,2.2,.16,.2,M('#33333a',{metalness:.5}),-s*1.1,yy,0)}}
function rocks(p,list,c='#4a4238'){list.forEach(([x,y,z,r],i)=>{const q=add(p,new THREE.DodecahedronGeometry(r,0),M(c,{flatShading:true}),x,y,z);q.rotation.set(rn(i)*3,rn(i+1)*3,rn(i+2)*3);q.scale.y=.6})}

// ---------- motion helpers ----------
function billow(root,t,k=.09){root.traverse(o=>{const u=o.userData.sail;if(!u)return;const P=o.geometry.attributes.position;for(let i=0;i<P.count;i++){const z=u.z0[i*3+2],x=u.z0[i*3];P.array[i*3+2]=z*(1+Math.sin(t*2.1+u.ph)*k)+Math.sin(t*4+x*2.2+u.ph)*.035*Math.min(1,Math.abs(z)*3)}P.needsUpdate=true;o.geometry.computeVertexNormals()})}

// ---------- renderer: scene cached per key, planar mirror pass, 3 depth layers ----------
const api={THREE,group,box,cyl,sph,rod,M,B,add,setSky,lamp,sea,wave,frigate,boat,house,minaret,palm,crenWall,bastion,cannon,castle,city,gate,rocks,planks,sheer,deckY,hw,L2,rn,points,splash,wash,flames,smoke,embers,glows,gun,billow,ctex,fbm};
let R,RT,cur={};
api.render=(key,build,t,cv)=>{if(!R){R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,premultipliedAlpha:true});R.setSize(1920*(api.scale||1),1080*(api.scale||1),false);R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.localClippingEnabled=true;RT=new THREE.WebGLRenderTarget(960*(api.scale||1),540*(api.scale||1),{colorSpace:THREE.SRGBColorSpace})}
 R.shadowMap.needsUpdate=true;
 if(cur.key!==key){if(cur.s){cur.s.traverse(o=>{o.geometry?.dispose()});cur.s.background?.dispose?.()}const s=new THREE.Scene(),r=build(s,api);cur={key,s,r,cam:new THREE.PerspectiveCamera(40,16/9,.1,600),mir:new THREE.PerspectiveCamera(40,16/9,.1,600),sea:s.getObjectByName('sea')}}
 const{s,r,cam,mir,sea:S}=cur;r.update?.(t);let C=typeof r.cam==='function'?r.cam(t):r.cam;if(api.camHook)C=api.camHook(C,t);
 cam.fov=C.fov;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.position.set(...C.p);cam.lookAt(...C.l);if(C.roll)cam.rotateZ(C.roll);cam.updateMatrixWorld();s.updateMatrixWorld();R.toneMappingExposure=r.exposure??1.05;
 s.traverse(o=>{if(o.isLight)o.layers.enableAll();if(o.isPoints)o.material.uniforms.uK.value=1080*(api.scale||1)/(2*Math.tan(C.fov*Math.PI/360))});
 const used=[1,0,0];s.traverse(o=>{if(o.isMesh||o.isPoints){if(o.layers.isEnabled(1))used[1]=1;if(o.layers.isEnabled(2))used[2]=1}});
 const bg=s.background,fog=s.fog;
 if(S){const u=S.material.uniforms;u.uT.value=t;mir.fov=C.fov;mir.updateProjectionMatrix();mir.position.set(C.p[0],-C.p[1],C.p[2]);mir.up.set(0,1,0);mir.lookAt(C.l[0],-C.l[1],C.l[2]);if(C.roll)mir.rotateZ(-C.roll);mir.layers.enableAll();S.visible=false;s.background=null;R.clippingPlanes=[new THREE.Plane(new V(0,1,0),0)];
  s.traverse(o=>{if(o.isPoints)o.material.uniforms.uK.value*=.5});u.uRefl.value=null;R.setRenderTarget(RT);R.setClearColor(0,0);R.clear();R.render(s,mir);R.setRenderTarget(null);s.traverse(o=>{if(o.isPoints)o.material.uniforms.uK.value*=2});u.uRefl.value=RT.texture;S.visible=true;s.background=bg}
 cv.forEach((c,i)=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(!used[i])return;s.background=i?null:bg;cam.layers.set(i);R.setClearColor(0,0);R.clippingPlanes=i?[new THREE.Plane(new V(0,1,0),-(r.wl??0))]:[];R.clear();R.render(s,cam);g.drawImage(R.domElement,0,0,1920,1080)});s.background=bg;
 // screen position + pixels per world unit of a point (optionally local to an object)
 const pr=(x,y,z,obj)=>{const v=new V(x,y,z);if(obj){obj.updateWorldMatrix(true,false);v.applyMatrix4(obj.matrixWorld)}const d=v.distanceTo(cam.position),q=v.project(cam);return{x:(q.x+1)*960,y:(1-q.y)*540,u:1080/(2*Math.tan(cam.fov*Math.PI/360))/d}};
 return{...r,pr}};
window.HK=api;
