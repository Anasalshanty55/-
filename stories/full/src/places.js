// Code-built places (no pictures): merged bevelled geometry, textures drawn in code, one sun with a real shadow map.
// Same toon bands, light direction and dark outline as the characters. Draft stage: gate, corridor, fountain, roof.
import {THREE,V,col,clamp,LIGHT,inked,outlineMat} from './core.js';
import {R,F_} from './rt.js';
import {maze,leafMat,leaves,mat4,rn,glowSprite,canvasTex,decal} from './sets.js';
import {blobs,dust} from './set.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const PI=Math.PI;
// ---------- textures, drawn in code (grey to white: the colour comes from the vertex)
const rnd=(i,j=0)=>rn(i*7.13+j*3.71);
const draw=(f,s=512)=>{const t=canvasTex(s,s,f);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const speck=(g,s,n,a)=>{for(let i=0;i<n;i++){const v=rnd(i,1)<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${rnd(i,2)*a})`;g.beginPath();g.arc(rnd(i,3)*s,rnd(i,4)*s,.5+rnd(i,5)*2.4,0,7);g.fill()}};
const blot=(g,s,n,r,a)=>{for(let i=0;i<n;i++){const x=rnd(i,6)*s,y=rnd(i,7)*s,q=r*(.4+rnd(i,8)),v=rnd(i,9)<.55?110:255;for(const dx of[-s,0,s])for(const dy of[-s,0,s]){const G=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,q);G.addColorStop(0,`rgba(${v},${v},${v},${a})`);G.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=G;g.fillRect(x+dx-q,y+dy-q,2*q,2*q)}}};
let TEX;const textures=()=>TEX||(TEX={
  stone:draw((g,s)=>{g.fillStyle='#d6d6d6';g.fillRect(0,0,s,s);blot(g,s,60,60,.28);speck(g,s,1800,.26);g.lineCap='round';
    for(let i=0;i<16;i++){let x=rnd(i,11)*s,y=rnd(i,12)*s,a=rnd(i,13)*6.3;g.strokeStyle='rgba(60,50,60,.55)';g.lineWidth=2.2;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){a+=rnd(i,k+20)-.5;x+=Math.cos(a)*14;y+=Math.sin(a)*14;g.lineTo(x,y)}g.stroke()}}),
  plaster:draw((g,s)=>{g.fillStyle='#ececec';g.fillRect(0,0,s,s);blot(g,s,60,110,.28);speck(g,s,1500,.16);
    for(let c=0;c<5;c++){const x=rnd(c,30)*s,y=rnd(c,31)*s;for(let i=0;i<6;i++){g.fillStyle=`rgba(150,90,70,${.16+rnd(c,i)*.2})`;g.fillRect(x+(i%3)*34+(i>2?17:0),y+(i>2?18:0),30,14)}}}),
  roof:draw((g,s)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,s,s);const w=64,h=64;for(let r=s/h;r>=-1;r--)for(let c=-1;c<=s/w;c++){const x=c*w+(r%2)*w/2,y=r*h,v=185+rnd(r,c)*65|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(x+3,y);g.lineTo(x+w-3,y);g.lineTo(x+w-3,y+h-16);g.arc(x+w/2,y+h-16,w/2-3,0,PI);g.closePath();g.fill();g.lineWidth=5;g.strokeStyle='rgba(50,30,30,.7)';g.stroke()}}),
  wood:draw((g,s)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,s,s);for(let i=0;i<8;i++){const v=190+rnd(i,40)*55|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(i*64,0,60,s);g.strokeStyle='rgba(70,40,30,.35)';g.lineWidth=2;for(let k=0;k<5;k++){const x=i*64+8+k*11;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+9,s*.3,x-9,s*.6,x,s);g.stroke()}}}),
  cobble:draw((g,s)=>{g.fillStyle='#8d8488';g.fillRect(0,0,s,s);const n=7,c=s/n;for(let i=-1;i<=n;i++)for(let j=-1;j<=n;j++){const ii=(i+n)%n,jj=(j+n)%n,x=i*c+c/2+(jj%2)*c/2+(rnd(ii,jj)-.5)*8,y=j*c+c/2,v=185+rnd(ii,jj+50)*65|0;g.fillStyle=`rgb(${v},${v-4},${v-6})`;g.beginPath();g.roundRect(x-c*.44,y-c*.43,c*.88,c*.84,22);g.fill()}speck(g,s,1800,.22)})});

// ---------- the world material: toon bands + sun shadow + lamps + haze
const ENV={corner:{value:0},sun:{value:col('#fff')},shade:{value:col('#887')},fog:{value:col('#fff')},fogN:{value:10},fogF:{value:60},smap:{value:null},smat:{value:new THREE.Matrix4()},
  lampP:{value:[...Array(6)].map(()=>new THREE.Vector4(0,-99,0,1))},lampC:{value:[...Array(6)].map(()=>col('#000'))}};
const MATS={};
const mat=(name,scale=1)=>{const k=name+scale,t=textures()[name];return MATS[k]||(MATS[k]=new THREE.ShaderMaterial({vertexColors:true,uniforms:{...ENV,dir:LIGHT.dir,map:{value:t||null},sc:{value:scale}},
  vertexShader:`varying vec3 w,n,c;void main(){c=color;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform vec3 dir,sun,shade,fog,lampC[6];uniform vec4 lampP[6];uniform float sc,fogN,fogF,corner;uniform sampler2D map,smap;uniform mat4 smat;varying vec3 w,n,c;
  void main(){vec3 N=normalize(n),a=abs(N);${t?'vec2 q=(a.y>.6?w.xz:a.x>a.z?w.zy:w.xy)*sc;vec3 base=c*texture2D(map,q).rgb*1.12;':'vec3 base=c;'}
   float d=dot(N,dir),band=smoothstep(-.05,.18,d)*.8+smoothstep(.6,.85,d)*.2;
   vec4 s=smat*vec4(w+N*.035,1.);vec3 p=s.xyz/s.w*.5+.5;float lit=1.;
   if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.&&p.z<1.){lit=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)lit+=step(p.z-.0025,texture2D(smap,p.xy+vec2(i,j)/1400.).x);lit/=9.;}
   vec3 amb=shade*(.86+.18*N.y);vec3 o=base*mix(amb,sun,band*lit);
   o*=mix(.74,1.,smoothstep(-.05,.7,w.y+a.y));
   if(corner>0.&&a.y>.6&&w.y<.2)o*=mix(.62,1.,smoothstep(0.,.75,corner-abs(w.x)));
   for(int i=0;i<6;i++){vec3 L=lampP[i].xyz-w;float r=length(L);float f=max(1.-r/lampP[i].w,0.);o+=base*lampC[i]*f*f*(.35+.65*smoothstep(-.1,.3,dot(N,L/max(r,.01))));}
   gl_FragColor=vec4(mix(o,fog,smoothstep(fogN,fogF,length(w-cameraPosition))),1.);}`}))};
const glowMat=new THREE.MeshBasicMaterial({vertexColors:true});

// ---------- builder: everything static is collected and merged per material
export class Build{
  constructor(){this.bins=new Map();this.leaf=[];this.seed=1}
  r(){return rn(this.seed++*1.618)}
  add(geo,c,x=0,y=0,z=0,o={}){let g=geo.index?geo.toNonIndexed():geo.clone();g.deleteAttribute('uv');
    const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),V(1,1,1));if(this.m)m.premultiply(this.m);g.applyMatrix4(m);
    const C=col(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));
    const k=(o.mat||'flat')+'|'+(o.sc||1)+'|'+(o.line===false?0:1);if(!this.bins.has(k))this.bins.set(k,[]);this.bins.get(k).push(g);return this}
  box(w,h,d,c,x,y,z,o={}){const r=Math.min(o.r??.03,w/2.3,h/2.3,d/2.3);return this.add(o.sharp||Math.min(w,h,d)<.03?new THREE.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,o)}
  cyl(r1,r2,h,c,x,y,z,o={}){return this.add(new THREE.CylinderGeometry(r1,r2,h,o.s||12),c,x,y,z,o)}
  ball(r,c,x,y,z,o={}){const g=new THREE.SphereGeometry(r,o.s||10,o.s2||8);if(o.sy)g.scale(1,o.sy,1);return this.add(g,c,x,y,z,o)}
  // a flat shape pushed back by d (arches, gables)
  ext(pts,d,c,x,y,z,o={}){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));return this.add(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,x,y,z,o)}
  // leaf clumps (instanced), n leaves in an ellipsoid
  clump(x,y,z,rx,ry,rz,n,size=1,set=0){let p=V(x,y,z);if(this.m)p.applyMatrix4(this.m);(this.leaf[set]||(this.leaf[set]=[])).push({p,rx,ry,rz,n,size,m:this.m?.clone(),seed:this.seed+=7})}
  done(scene,U,mats){for(const[k,list]of this.bins){const[name,sc,line]=k.split('|');const g=mergeGeometries(list);g.computeBoundingSphere();
      const m=new THREE.Mesh(g,name==='glow'?glowMat:mat(name,+sc));scene.add(m);if(line==='1'){const o=new THREE.Mesh(g,outlineMat(.011,'#3a2534'));m.add(o)}}
    this.leaf.forEach((list,set)=>{const at=[],Q=new THREE.Quaternion();list.forEach(c=>{if(c.m)Q.setFromRotationMatrix(c.m);else Q.identity();for(let i=0;i<c.n;i++){const s=c.seed+i*1.37,a=rn(s)*6.283,b=Math.acos(2*rn(s+1)-1),q=.55+.45*rn(s+2);
        const d=V(Math.sin(b)*Math.cos(a)*c.rx*q,Math.cos(b)*c.ry*q,Math.sin(b)*Math.sin(a)*c.rz*q).applyQuaternion(Q).add(c.p);
        at.push([d.x,d.y,d.z,(rn(s+3)-.5)*1.3,(rn(s+4)-.5)*1.6+(c.m?new THREE.Euler().setFromQuaternion(Q,'YXZ').y:0),(rn(s+5)-.5)*2,(.45+rn(s+6)*.55)*c.size])}});
      leaves(mats[set],at.length,i=>mat4(...at[i]),scene)});
    return this}
}

// ---------- shadow pass (the characters are meshes in the scene, so they cast too)
const RT=new THREE.WebGLRenderTarget(2048,2048);RT.depthTexture=new THREE.DepthTexture(2048,2048);
const depthMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:`void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`,fragmentShader:`void main(){gl_FragColor=vec4(1.);}`});
const sunCam=new THREE.OrthographicCamera(-10,10,10,-10,1,120);
export function shadows(scene,centre,half){const d=LIGHT.dir.value;sunCam.left=sunCam.bottom=-half;sunCam.right=sunCam.top=half;sunCam.position.copy(V(...centre)).addScaledVector(d,50);sunCam.lookAt(...centre);sunCam.updateProjectionMatrix();sunCam.updateMatrixWorld();
  ENV.smat.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse);
  const hid=[];scene.traverse(o=>{const m=o.material;if(!o.visible||!m)return;if(m.side===THREE.BackSide){if(m.visible){m.visible=false;hid.push(m)}}else if(o.isSprite||m.transparent){o.visible=false;hid.push(o)}});
  scene.overrideMaterial=depthMat;ENV.smap.value=null;R.setRenderTarget(RT);R.clear();R.render(scene,sunCam);R.setRenderTarget(null);scene.overrideMaterial=null;ENV.smap.value=RT.depthTexture;
  hid.forEach(o=>o.visible=true)}
// per-place light, applied whenever the place is on screen
export function setEnv(e,t=0){ENV.sun.value.set(e.sun);ENV.shade.value.set(e.shade);ENV.fog.value.set(e.fog);ENV.fogN.value=e.fogN;ENV.fogF.value=e.fogF;ENV.corner.value=e.corner||0;
  for(let i=0;i<6;i++){const l=(e.lamps||[])[i];ENV.lampP.value[i].set(...(l?l.slice(0,4):[0,-99,0,1]));ENV.lampC.value[i].set(l?l[4]:'#000');if(l&&l[5])ENV.lampC.value[i].multiplyScalar(1+.07*Math.sin(t*11+i*2)+.04*Math.sin(t*23+i))}}

// ---------- parts
export const STONE=['#d9b98e','#cfae86','#e2c79c','#c9a47f','#d4b492'];
export const pick=(B,a)=>a[B.r()*a.length|0];
export const arch=(w,h,seg=10)=>{const p=[[-w/2,0],[w/2,0]];for(let i=0;i<=seg;i++){const a=i/seg*PI;p.push([Math.cos(a)*w/2,h-w/2+Math.sin(a)*w/2])}return p};
// wall of courses between x0..x1, front face at z
export function ashlar(B,x0,x1,y0,y1,z,cols,o={}){const rh=o.rh||.42,d=o.d||.3;for(let y=y0;y<y1-.05;y+=rh){let x=x0;while(x<x1-.05){let w=(o.bw||.8)*(.7+B.r()*.7);if(x1-x-w<.35)w=x1-x;const h=Math.min(rh,y1-y);
  if(!o.hole||!o.hole(x+w/2,y+h/2,w,h))B.box(w-.035,h-.035,d+B.r()*.07,pick(B,cols),x+w/2,y+h/2,z-d/2+(o.jit||0)*B.r(),{mat:'stone',sc:.55,r:.045});x+=w}}}
// voussoirs round an arch
export function voussoirs(B,cx,y0,w,h,z,cols,t=.22,d=.2){const r=w/2;for(let i=0;i<=8;i++){const a=i/8*PI;B.box(t,PI*r/8+.02,d,pick(B,cols),cx+Math.cos(a)*(r+t/2),y0+h-r+Math.sin(a)*(r+t/2),z,{rz:a,mat:'stone',sc:.8})}
  for(const s of[-1,1])for(let y=0;y<h-r-.05;y+=.3)B.box(t+.02,.28,d,pick(B,cols),cx+s*(r+t/2),y0+y+.15,z,{mat:'stone',sc:.8})}
export function pot(B,x,y,z,s=1,flower){B.cyl(.16*s,.11*s,.26*s,'#c9704a',x,y+.13*s,z).cyl(.185*s,.185*s,.06*s,'#d5825a',x,y+.27*s,z);B.clump(x,y+.47*s,z,.22*s,.2*s,.22*s,60*s|0,.8*s,0);
  if(flower)for(let i=0;i<9;i++){const a=i*2.4;B.ball(.035*s,flower,x+Math.cos(a)*.17*s,y+(.44+.14*rn(i))*s,z+Math.sin(a)*.17*s,{line:false,s:6,s2:5})}}
export function shutters(B,x,y,z,w,h,c){for(const s of[-1,1]){const cx=x+s*(w/2+w*.23);B.box(w*.44,h,.06,c,cx,y,z+.02,{mat:'wood',sc:1.4});for(let k=-2;k<=2;k++)B.box(w*.36,.025,.02,'#1d4a50',cx,y+k*h*.17,z+.06,{line:false})}}
export function windowArch(B,x,y,z,w,h,o={}){B.ext(arch(w,h),.04,o.glass||'#3b4a66',x,y,z-.005,{mat:o.lit?'glow':'flat'});voussoirs(B,x,y,w,h,z+.04,o.stone||STONE,.09,.12);
  B.box(.035,h-.05,.05,'#6a4630',x,y+h/2,z+.04);B.box(w,.035,.05,'#6a4630',x,y+h*.55,z+.04);B.box(w+.24,.08,.18,'#e4cfa8',x,y-.04,z+.07,{mat:'stone'});
  if(o.shut)shutters(B,x,y+h*.42,z,w,h*.84,o.shut);if(o.flowers){B.box(w,.13,.14,'#9a5a3a',x,y+.06,z+.14,{mat:'wood'});B.clump(x,y+.17,z+.16,w/2,.1,.12,50,.6,0);for(let i=0;i<10;i++)B.ball(.028,o.flowers,x+(rn(i+x)-.5)*w,y+.18+rn(i*3)*.08,z+.22,{line:false,s:6,s2:5})}}
export function gable(B,x,y,z,w,d,h,c){const L=Math.hypot(w/2+.25,h),a=Math.atan2(h,w/2+.25);B.ext([[-w/2,0],[w/2,0],[0,h-.04]],d,'#e6cda6',x,y,z-d,{mat:'plaster',sc:.5});
  for(const s of[-1,1])B.box(L,.1,d+.4,c,x+s*(w/2+.25)/2,y+h/2,z-d/2,{rz:-s*a,mat:'roof',sc:1.5});B.cyl(.07,.07,d+.46,'#a4503a',x,y+h+.02,z-d/2,{rx:PI/2})}
// a striped awning with a scalloped edge
export function awning(B,x,y,z,w,c1,c2='#fff1d6',deep=.75){const n=Math.round(w/.24),a=.42;for(let i=0;i<n;i++){const q=x-w/2+(i+.5)*w/n,c=i%2?c1:c2;B.box(w/n,.045,deep,c,q,y-Math.sin(a)*deep/2,z+Math.cos(a)*deep/2,{rx:a,r:.01});
  B.ext([[-w/n/2,-.08],[0,-.14],[w/n/2,-.08],[w/n/2,0],[-w/n/2,0]],.025,c,q,y-Math.sin(a)*deep,z+Math.cos(a)*deep,{line:false})}for(const s of[-1,1])B.cyl(.02,.02,deep*1.1,'#6a4630',x+s*w/2,y-.34,z+deep*.4,{rx:.9})}
export function stall(B,x,z,w,goods){B.box(w,.08,.6,'#a46a3e',x,.72,z,{mat:'wood'});for(const s of[-1,1])for(const t of[-1,1])B.box(.07,.7,.07,'#7c4a2c',x+s*(w/2-.06),.35,z+t*.22);
  B.box(w,.34,.05,'#8a5433',x,.5,z+.3,{mat:'wood',sc:1.5});
  goods.forEach((g,k)=>{const cx=x-w/2+(k+.5)*w/goods.length,W=w/goods.length-.07;B.box(W,.14,.44,'#b98350',cx,.83,z,{rx:.18,mat:'wood',sc:2});
    for(let i=0;i<14;i++){const gx=cx+(i%4-1.5)*W/4.6+(rn(i+k)-.5)*.03,gz=z+((i/4|0)-1.3)*.11,gy=.93-((i/4|0)-1.5)*.02;if(g==='bread')B.ball(.07,pick(B,['#d99a45','#c8863a','#e5ad58']),gx,gy,gz,{sy:.65,s:8,s2:6});else B.ball(.052,g,gx,gy,gz,{s:8,s2:6})}})}
export function balcony(B,x,y,z,w){B.box(w,.12,.55,'#e0c49c',x,y,z+.27,{mat:'stone'});for(let i=0;i<=w/.13;i++)B.cyl(.016,.016,.5,'#4a3a44',x-w/2+.06+i*.125,y+.31,z+.5,{s:6,line:false});
  B.box(w,.05,.06,'#4a3a44',x,y+.58,z+.5);for(const s of[-1,1]){B.box(.05,.05,.5,'#4a3a44',x+s*w/2,y+.58,z+.25);B.box(.12,.3,.3,'#c9a47f',x+s*(w/2-.15),y-.2,z+.18,{rx:.6,mat:'stone'})}}
export function house(B,x,z,w,h,o={}){const c=o.c||'#f0d8ae',d=o.d||1.6;B.box(w,h,d,c,x,h/2,z-d/2,{mat:'plaster',sc:.42,r:.08});
  ashlar(B,x-w/2-.03,x+w/2+.03,0,.62,z+.09,['#b79a80','#c4a78a','#a98c78'],{rh:.31,bw:.5,d:.14});
  for(let y=.72,i=0;y<h-.2;y+=.3,i++)for(const s of[-1,1])B.box(i%2?.34:.24,.26,.1,'#e4c9a0',x+s*(w/2-(i%2?.15:.1)),y,z+.02,{mat:'stone'});
  B.box(w+.16,.13,d+.16,'#e4c9a0',x,h,z-d/2,{mat:'stone'});
  if(o.roof)gable(B,x,h+.06,z,w+.1,d,o.rh||w*.32,o.roof);else{for(let i=0;i<w/.36-.5;i++)B.box(.2,.2,.18,c,x-w/2+.18+i*.36,h+.16,z-.08,{mat:'plaster'});
    if(o.dome)B.add(new THREE.SphereGeometry(w*.3,18,9,0,PI*2,0,PI/2),o.dome,x,h,z-d/2,{mat:'roof',sc:2}).cyl(.02,.02,.4,'#8a6a2a',x,h+w*.3+.18,z-d/2)}}
export function door(B,x,z,w,h,c){B.ext(arch(w,h),.06,c,x,0,z,{mat:'wood',sc:1.1});voussoirs(B,x,0,w,h,z+.07,STONE,.13,.16);for(const y of[h*.2,h*.55])B.box(w*.9,.05,.03,'#4a3a44',x,y,z+.08);B.ball(.035,'#f2c24a',x+w*.28,h*.42,z+.11);
  B.box(w+.4,.09,.35,'#c9ab88',x,.045,z+.2,{mat:'stone'})}
export function lantern(B,x,y,z,lit){B.box(.03,.03,.3,'#3a2c36',x,y+.22,z-.15).cyl(.01,.01,.14,'#3a2c36',x,y+.15,z);B.cyl(.03,.11,.08,'#3a2c36',x,y+.06,z,{s:6}).cyl(.085,.065,.17,lit||'#ffd27a',x,y-.07,z,{s:6,mat:'glow'}).cyl(.07,.04,.05,'#3a2c36',x,y-.18,z,{s:6})}
export function bunting(B,a,b,sag,n,cols=['#e4564a','#f2b630','#2f9a8f','#f4ead2','#5a78c8']){const p=k=>V(...a).lerp(V(...b),k).add(V(0,-sag*4*k*(1-k),0));for(let i=0;i<n;i++){const q=p(i/n),q2=p((i+1)/n),m=q.clone().lerp(q2,.5),dv=q2.clone().sub(q);
  B.box(dv.length()+.01,.012,.012,'#6a4a3a',m.x,m.y,m.z,{rz:Math.atan2(dv.y,dv.x),ry:-Math.atan2(dv.z,dv.x),line:false});B.ext([[0,-.22],[.09,0],[-.09,0]],.008,cols[i%cols.length],m.x,m.y,m.z,{line:false})}}
export function tree(B,x,z,h,s=1,set=1){B.cyl(.07*s,.13*s,h,'#7a5238',x,h/2,z,{mat:'wood'});for(const[dx,dy,dz,r]of[[0,.25,0,.75],[-.5,-.05,.1,.52],[.52,0,-.1,.55],[.1,.65,.1,.45]])B.clump(x+dx*s,h+dy*s,z+dz*s,r*s,r*.82*s,r*s,330*r|0,1.5*s,set)}
export function cypress(B,x,z,h,set=1){B.cyl(.06,.09,.5,'#6a4a38',x,.25,z);for(let i=0;i<6;i++){const k=i/6;B.clump(x,.5+k*h,z,.42*(1-k*.75),h*.13,.42*(1-k*.75),70,1.2,set)}}
// irregular paving
export function paving(B,x0,x1,z0,z1,y,cell,cols,o={}){let row=0;for(let z=z0;z<z1-.01;z+=cell,row++){for(let x=x0-(row%2)*cell*.5;x<x1;){const w=cell*(.8+B.r()*.7);B.box(w-.03,.1,cell-.035,pick(B,cols),x+w/2,y-.05+B.r()*.006,z+cell/2,{mat:'stone',sc:.7,ry:(B.r()-.5)*.04,r:.035,line:o.line??false});x+=w}}}
// a part that moves on its own: built around pivot (y,z) so it can swing
export function swinging(live,scene,U,mats,y,z,amp,speed,fn){const g=new THREE.Group();g.position.set(0,y,z);scene.add(g);const b=new Build();b.m=new THREE.Matrix4().makeTranslation(0,-y,-z);fn(b);b.done(g,U,mats);live.push(t=>g.rotation.x=amp*Math.sin(t*speed+z)+amp*.4*Math.sin(t*speed*2.7))}
// drifting leaves / petals: closed form in t, so any frame can be rendered on its own
export function drift(live,scene,mat_,n,x0,x1,y1,z0,z1,vx,vy,size=.34){const m=leaves(mat_,n,()=>mat4(0,-9,0,0,0,0,1),scene);live.push(t=>{for(let i=0;i<n;i++){const w=x1-x0,x=x0+((rn(i)*w+t*vx*(.5+rn(i+1)))%w+w)%w,y=((rn(i+2)*y1-t*vy*(.5+rn(i+3)))%y1+y1)%y1;
  m.setMatrixAt(i,mat4(x+Math.sin(t*2+i)*.15,y,z0+rn(i+4)*(z1-z0),t*2.2*rn(i+5)+i,t*1.7+i,i,size*(.6+rn(i+6)*.6)))}m.instanceMatrix.needsUpdate=true})}

// ---------- a place in front of the film's fixed camera (same framing as before, real depth)
export function stage(e,build,o={}){
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(540/1890)*180/PI,16/9,.5,900);cam.position.set(0,1.074,7);
  const U={time:{value:0},fogC:{value:col(e.fog)},glowC:{value:col('#000000')},tintW:{value:col(e.leafTint||'#ffffff')},goal:{value:999},fogN:{value:e.fogN},fogF:{value:e.fogF}};
  const mats=(e.leaves||[['#3f7a30','#8fbe3e'],['#2f6a38','#72a844'],['#c93f6a','#f47a8a']]).map(c=>leafMat(U,...c)),live=[];
  const B=new Build();build(B,scene,live,U,mats);B.done(scene,U,mats);
  const sh=blobs(40),puffs=dust(60);scene.add(sh.group,puffs.group);
  const S={scene,cam,U,sh,puffs,light:e.light,bg:e.bg,plate:true,mix(){},reset(){sh.begin();puffs.puff(-9,[]);S.vx=0},
    // the old (cx,cy,zoom) framing, plus a slow sideways drift of the real camera so the layers slide past each other
    view(cx,cy,s){cx=clamp(cx,960/s,1920-960/s);cy=clamp(cy,540/s,1080-540/s);cam.position.x=Math.sin(F_.t*.55)*.14;cam.setViewOffset(1920,1080,cx-960/s,cy+20-540/s,1920/s,1080/s);LIGHT.zoom.value=s},
    tick(t){U.time.value=t;live.forEach(f=>f(t))},
    frame(){setEnv(e,F_.t);shadows(scene,o.centre||[0,0,-2],o.half||10)}};
  return S}
// soft shaft of light: an additive gradient card
let SHAFT;const shaftTex=()=>SHAFT||(SHAFT=canvasTex(128,256,g=>{const v=g.createLinearGradient(0,0,0,256);v.addColorStop(0,'rgba(255,255,255,.9)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;for(let i=0;i<40;i++){g.globalAlpha=(1-Math.abs(i-20)/21)*.11;g.fillRect(i*3.2,0,12,256)}}));
export function shaft(scene,x,y,z,w,h,rz,c,op){const m=decal(w,h,shaftTex(),{color:c,opacity:op,blending:THREE.AdditiveBlending});m.position.set(x,y,z);m.rotation.z=rz;scene.add(m);return m}
export const carve=(s,w,h,size,ink='#5a3418')=>canvasTex(w,h,g=>{g.font=`900 ${size}px Alexandria`;g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,240,205,.95)';g.fillText(s,w/2+4,h/2+5);g.fillStyle=ink;g.fillText(s,w/2,h/2)});

// ============================================================ 1. the square and the giant maze gate
export function gatePlace(){return stage({sun:'#fff0d2',shade:'#a990a8',fog:'#cfe2ee',fogN:16,fogF:52,bg:'linear-gradient(#6db7e8 0%,#a9d8f0 30%,#fbe6c0 52%,#e9d2ae 100%)',light:{tint:'#d0a0a0',rim:'#fff0c0',dir:[.45,.68,.58]},leafTint:'#fff4dc'},(B,scene,live,U,mats)=>{
  paving(B,-9,9,-9,6.4,0,.46,['#e6c79c','#d8b58e','#edd3a8','#caa684','#dcbc94']);B.box(40,.1,60,'#b29278',0,-.11,-12,{mat:'cobble',sc:.5,line:false});
  for(let i=0;i<22;i++){const a=i/22*PI*2;B.box(.4,.02,.2,i%2?'#a8604a':'#4f8a84',-.2+Math.sin(a)*1.45,.012,-.6+Math.cos(a)*1.45,{ry:a,mat:'stone',line:false})}
  for(let i=0;i<60;i++)B.box(.07,.008,.045,i%2?'#8a9a3a':'#c98a3a',(rn(i)-.5)*10,.014,-3+rn(i+1)*8,{ry:rn(i+2)*6,line:false});
  // bakery, left: shop, awning, and the balcony where the mother stands
  house(B,-4.1,-3.95,2.7,3.5,{c:'#f3d29c',roof:'#d2603c',rh:.75});
  windowArch(B,-3.77,1.98,-3.93,.86,1.15,{glass:'#5a3a48',shut:'#2f8f86'});balcony(B,-3.77,1.82,-3.98,1.5);pot(B,-4.35,1.88,-3.62,.7,'#e4566a');
  windowArch(B,-4.95,2.1,-3.93,.5,.8,{shut:'#2f8f86',flowers:'#f28a5a'});
  B.ext(arch(1.35,1.65),.05,'#5a3428',-3.35,0,-3.93);voussoirs(B,-3.35,0,1.35,1.65,-3.86,STONE,.14,.18);
  for(const y of[.75,1.08]){B.box(1.2,.05,.22,'#8a5a36',-3.35,y,-3.82,{mat:'wood'});for(let i=0;i<6;i++)B.ball(.09,pick(B,['#d99a45','#c8863a','#e5ad58']),-3.88+i*.21,y+.09,-3.8,{sy:.7,s:8,s2:6})}
  swinging(live,scene,U,mats,1.82,-3.9,.025,1.9,b=>awning(b,-3.35,1.82,-3.9,1.9,'#e0503c'));stall(B,-3.25,-2.9,1.7,['bread','bread','#e8862e']);lantern(B,-2.35,2.05,-3.65);
  // the second house with the dome, set back
  house(B,-1.55,-5.6,2.3,2.7,{c:'#eec3a0',dome:'#3f9a92'});door(B,-1.95,-5.58,.75,1.35,'#2f6aa8');windowArch(B,-1.05,.85,-5.56,.55,.75,{shut:'#3f7f4a',flowers:'#e4566a'});windowArch(B,-1.6,1.75,-5.56,.42,.6,{});swinging(live,scene,U,mats,1.82,-5.55,.03,2.3,b=>awning(b,-1.05,1.82,-5.55,.95,'#2f9a8f'));
  // the third house, behind the crowd
  house(B,1.05,-7.1,2.5,3.1,{c:'#f6e2b8',roof:'#c25a44',rh:.8});windowArch(B,.5,1.75,-7.06,.5,.75,{shut:'#b0503a',flowers:'#f2b630'});windowArch(B,1.6,1.75,-7.06,.5,.75,{shut:'#b0503a'});door(B,.4,-7.08,.8,1.4,'#8a4a2e');awning(B,1.6,1.35,-7.05,1.1,'#d9962e');stall(B,1.6,-6.5,1,['#d93a3a','#7fae3a']);
  const GX=3.3,GZ=-3.8,DW=1.06,DH=2.4,cols=['#aab094','#99a188','#bcc0a2','#8d967f','#a4aa8e'];
  // behind: more roofs, then the great maze walls in haze
  for(const[x,z,w,h,c,r]of[[-6.4,-7,2.6,3.6,'#e9c39a','#c9593e'],[-4.2,-10,2.4,4.1,'#f2dcb4',null],[-1,-11,2.6,3.4,'#eab8a0','#b9503c'],[3.4,-12,2.8,3.8,'#f0d4a8','#c9593e'],[-8,-11,3,4.4,'#e6c7a2',null],[7.2,-9,2.6,3.5,'#f2dcb4','#c25a44']]){house(B,x,z,w,h,{c,roof:r,d:2,dome:r?null:'#4a8ec0'});for(const dx of[-.5,.5])windowArch(B,x+dx,h*.55,z+.02,.42,.62,{shut:'#3f7f7a'})}
  for(let i=0;i<3;i++){const z=-13.5-i*6,h=7.6+i*2,off=(i%2)*3;for(let k=-6;k<=6;k++){const x=k*5+off,top=h+rn(i*9+k)*1.8;ashlar(B,x-2,x+2,0,top,z,cols,{rh:.8,bw:1.7,d:.8});B.box(4.4,.4,1.2,'#d8d4b0',x,top+.1,z-.3,{mat:'stone'});B.clump(x+(rn(k+i)-.5)*2,top-.4,z+.3,1.4,1.2,.3,90,2.6,1);B.clump(x+(rn(k+i+4)-.5)*3,top-2,z+.3,.8,1.4,.25,60,2.4,1)}}
  cypress(B,-.15,-8.2,2.7);cypress(B,2.15,-8.6,2.2);tree(B,-5.75,-2.9,1.9,1);
  // ---- the gate: a wall as high as the sky with one narrow door
  
  ashlar(B,1.9,12.5,0,9,GZ,cols,{rh:.46,bw:.95,d:.55,jit:.04,hole:(x,y,w,h)=>Math.abs(x-GX)<DW/2+w/2-.06&&y-h/2<DH-(Math.abs(x-GX)>.25?.28:.05)});
  B.box(DW+.3,DH+.2,.1,'#1b1524',GX,DH/2,GZ-1.5,{line:false});for(const s of[-1,1])B.box(.12,DH,1.3,'#5a4652',GX+s*(DW/2+.06),DH/2,GZ-.9,{mat:'stone'});B.box(DW+.3,.2,1.3,'#4a3a48',GX,DH+.06,GZ-.9,{mat:'stone'});
  paving(B,GX-DW/2,GX+DW/2,GZ-1.5,GZ,.004,.3,['#7a6a78','#6a5a6a']);
  voussoirs(B,GX,0,DW,DH,GZ+.07,['#ead2a4','#d9bc8c','#e2c596'],.27,.36);B.box(.34,.4,.42,'#f0d9a8',GX,DH+.16,GZ+.08,{mat:'stone'});B.box(DW+.9,.1,.55,'#c9a97e',GX,.0,GZ+.25,{mat:'stone'});
  for(const s of[-1,1]){const x=GX+s*1.15;B.box(.62,.3,.62,'#c9a97e',x,.15,GZ+.12,{mat:'stone'});B.cyl(.22,.25,2.5,'#e6cc9e',x,1.55,GZ+.12,{mat:'stone',s:10});for(const y of[.5,2.65])B.cyl(.29,.29,.12,'#f0d9a8',x,y,GZ+.12,{s:10});B.box(.62,.22,.62,'#f0d9a8',x,2.9,GZ+.12,{mat:'stone'});B.ball(.2,'#e0bd8a',x,3.17,GZ+.12,{mat:'stone'});lantern(B,x,2.05,GZ+.55)}
  // the great outer arch: the narrow door sits inside something built for giants
  voussoirs(B,GX,0,3.5,5.7,GZ+.16,['#e4dcb6','#cfc8a4','#d9d0aa'],.46,.46);voussoirs(B,GX,0,4.5,6.25,GZ+.06,['#9aa08a','#8a917c'],.2,.3);
  B.box(.6,.75,.6,'#f4e0b0',GX,5.95,GZ+.22,{mat:'stone',r:.1});B.ball(.18,'#f2c24a',GX,5.95,GZ+.55);
  // carved sign stone over the arch
  B.box(2.6,.92,.2,'#8f7450',GX,3.16,GZ+.22,{mat:'stone',r:.08});B.box(2.34,.7,.08,'#f4e0b0',GX,3.16,GZ+.33,{mat:'stone',r:.05});for(const q of[-1,1]){B.cyl(.18,.18,.14,'#8f7450',GX+q*1.34,3.16,GZ+.22,{rx:PI/2,mat:'stone'});B.ball(.08,'#f4e0b0',GX+q*1.34,3.16,GZ+.33)}
  const sign=decal(2.3,.62,carve('لا تلتفت وراك',1024,272,158,'#4a2408'));sign.position.set(GX,3.16,GZ+.385);scene.add(sign);
  for(const q of[-1,1])swinging(live,scene,U,mats,3.9,GZ+.42,.03,1.6,b=>{const x=GX+q*1.75;b.box(.62,.05,.05,'#6a4630',x,3.9,GZ+.42);b.ext([[-.25,-1.5],[0,-1.25],[.25,-1.5],[.25,0],[-.25,0]],.03,'#7a2f4a',x,3.88,GZ+.42);b.ball(.1,'#f2c24a',x,3.4,GZ+.46,{sy:1,line:false})});
  // ivy over the gate wall, in hanging masses with bare stone between them
  for(const[x,y,n]of[[2.0,6.2,9],[4.95,5.6,11],[5.9,3.0,7],[3.0,6.6,6],[6.8,5.9,9],[3.9,7.4,6]]){for(let i=0;i<n;i++)B.clump(x+(rn(i+x)-.5)*.45,y-i*.22,GZ+.22,.36*(1-i/n*.6),.22,.14,60,1,1)}
  paving(B,9,16,-9,6.4,0,.46,['#e6c79c','#d8b58e','#caa684']);tree(B,7.6,-2.4,2.2,1.1);stall(B,6.5,-2.6,1.5,['#d93a3a','#f2b630','#7fae3a']);awning(B,6.5,1.9,-3.7,1.9,'#2f9a8f');
  pot(B,2.0,0,-2.75,1.25,'#f2b630');pot(B,4.75,0,-2.8,1.1,'#e4566a');pot(B,-1.7,0,-4.6,1,'#e4566a');
  for(const[x,z]of[[5.0,-2.3],[5.42,-2.55]]){B.cyl(.2,.2,.52,'#a46a3e',x,.26,z,{mat:'wood',sc:1.6});for(const y of[.1,.42])B.cyl(.215,.215,.04,'#4a3a44',x,y,z)}
  B.box(.46,.4,.46,'#b98350',-4.6,.2,-1.9,{mat:'wood',sc:2,ry:.4});for(let i=0;i<8;i++)B.ball(.07,'#e8862e',-4.72+(i%3)*.12,.45,-1.98+(i/3|0)*.11);
  swinging(live,scene,U,mats,3.5,-3.7,.05,2.1,b=>bunting(b,[-2.9,3.6,-3.9],[2.15,4.2,-3.5],.4,22));swinging(live,scene,U,mats,3.45,-4,.04,1.7,b=>bunting(b,[-5.2,4.5,-2.6],[-.4,4.3,-5.4],.4,18));
  pot(B,-2.45,0,3.25,1.5,'#f28a8a');B.clump(2.85,.05,3.0,.55,.28,.3,120,1.3,0);
  shaft(scene,.4,3.2,-4.6,2.4,7,.5,'#ffe2ac',.22);shaft(scene,-2.4,3.4,-4.9,1.3,7,.5,'#ffe2ac',.16);
  drift(live,scene,mats[1],26,-5,6,4,-5,2,.35,.3,.3);
  },{centre:[0,0,-3],half:10})}

// ============================================================ 3. the night square with the broken fountain
export function fountPlace(){const lamps=[[-3.05,1.75,-2.9,4.2,'#ffa548',1],[3.5,1.8,-3.4,4,'#ffa548',1],[0,.6,-2.9,3.4,'#3f9ad8',1],[.1,1.5,.9,2.6,'#5a4a78'],[-1.1,2.1,-7,3.6,'#d88a40',1]];
  return stage({sun:'#a9bcff',shade:'#474a8c',fog:'#27306a',fogN:11,fogF:36,lamps,bg:'radial-gradient(circle at 22% 13%,#fff6d8 0 44px,rgba(200,215,255,.6) 50px,rgba(80,100,190,0) 240px),linear-gradient(#101544 0%,#2a3578 45%,#4a58a0 60%,#222a58 100%)',
    light:{tint:'#5a6cc0',rim:'#cfe2ff',dir:[-.5,.68,.54]},leafTint:'#9fb0ee',leaves:[['#1d5a58','#4a9a7a'],['#17424a','#367068'],['#b8b0e8','#f4f0ff']]},(B,scene,live,U,mats)=>{
  const S=['#8b93bd','#7b83ae','#9aa2c8','#6f76a2','#858ab8'];
  paving(B,-9,9,-9,6.4,0,.52,S,{line:true});B.box(40,.1,60,'#3a3f68',0,-.11,-12,{line:false});
  // the fountain: twelve-sided basin with a broken gap, bowl and a stone fish
  const FX=.15,FZ=-3.1;for(let i=0;i<12;i++){if(i===2)continue;const a=i/12*PI*2;B.box(.86,.46,.28,pick(B,S),FX+Math.sin(a)*1.6,.23,FZ+Math.cos(a)*1.6,{ry:a,mat:'stone'});B.box(.92,.1,.4,'#b9c0e4',FX+Math.sin(a)*1.6,.5,FZ+Math.cos(a)*1.6,{ry:a,mat:'stone'})}
  B.cyl(1.58,1.58,.04,'#2c78b0',FX,.34,FZ,{s:24,line:false});
  // moving water: rings on the pool and drops falling from the bowl
  const wm=new THREE.MeshBasicMaterial({color:'#bfeaff',transparent:true,opacity:.75,depthWrite:false});
  const ripples=[...Array(12)].map((_,i)=>{const r=new THREE.Mesh(new THREE.RingGeometry(.9,1,24),wm.clone());r.rotation.x=-PI/2;scene.add(r);return r});
  const drops=[...Array(44)].map(()=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.026,6,5),wm);scene.add(d);return d});
  live.push(t=>{ripples.forEach((r,i)=>{const k=(t*.55+rn(i))%1,a=i*2.4,q=i<6?.72:.4+rn(i)*.9;r.position.set(FX+Math.sin(a)*q,.366+i*1e-4,FZ+Math.cos(a)*q);r.scale.setScalar(.04+k*.26);r.material.opacity=.6*(1-k)});
    drops.forEach((d,i)=>{const a=(i%4)*PI/2+.6,k=(t*.9+i/11)%1,q=.72+k*.22;d.position.set(FX+Math.sin(a)*q,1.72-k*k*1.36,FZ+Math.cos(a)*q);d.scale.y=1+k*1.6})});
  B.cyl(.34,.44,.5,'#8b93bd',FX,.55,FZ,{mat:'stone'}).cyl(.17,.22,.7,'#9aa2c8',FX,1.1,FZ,{mat:'stone'}).cyl(.72,.22,.3,'#a6aed4',FX,1.55,FZ,{mat:'stone',s:16}).cyl(.74,.74,.07,'#b9c0e4',FX,1.72,FZ,{s:16});
  // the fish: a curved tube body that thins to the tail, with tail fan, fins and an eye
  {const cu=new THREE.CatmullRomCurve3([V(-.34,1.98,0),V(-.16,1.86,0),V(.1,1.9,0),V(.26,2.14,0),V(.18,2.4,0),V(-.02,2.52,0)].map(p=>p.add(V(FX,0,FZ)))),geo=new THREE.TubeGeometry(cu,28,.2,12),P=geo.attributes.position;
    for(let s=0;s<=28;s++){const k=s/28,c=cu.getPointAt(k),f=(1-.72*k)*(k<.12?.72+k*2.3:1);for(let i=0;i<13;i++){const v=s*13+i;P.setXYZ(v,c.x+(P.getX(v)-c.x)*f,c.y+(P.getY(v)-c.y)*f,c.z+(P.getZ(v)-c.z)*f)}}
    B.add(geo,'#aab2d8',0,0,0,{mat:'stone'});B.ball(.14,'#aab2d8',FX-.33,1.98,FZ,{mat:'stone',s:14});B.ext([[0,0],[-.34,.2],[-.24,0],[-.38,-.16]],.07,'#b9c0e4',FX-.02,2.52,FZ-.035);B.ext([[0,0],[.3,.06],[.08,.24]],.05,'#b9c0e4',FX+.28,2.1,FZ-.025);
    for(const s of[-1,1]){B.ball(.045,'#e8ecff',FX-.38,2.03,FZ+s*.12).ball(.022,'#1b1836',FX-.4,2.03,FZ+s*.158,{line:false})}}
  B.box(.5,.2,.28,'#9aa2c8',FX+1.5,.1,FZ+1.25,{ry:.7,rz:.2,mat:'stone'}).box(.24,.16,.22,'#8b93bd',FX+1.9,.08,FZ+1.5,{ry:1.4,mat:'stone'});
  // Reem's bench, at the height the sleeping pose expects
  const BX=.35,BZ=-.2;B.box(1.55,.12,.56,'#b7bee0',BX,.39,BZ,{mat:'stone',r:.05});for(const s of[-1,1]){B.box(.22,.34,.46,'#8b93bd',BX+s*.55,.17,BZ,{mat:'stone'});B.box(.3,.07,.52,'#a6aed4',BX+s*.55,.035,BZ,{mat:'stone'})}
  B.clump(BX-.74,.07,BZ+.22,.12,.07,.08,18,.55,0);
  // back wall of the yard with arched niches and doorways
  const zW=-7.6;for(const[x0,x1,h]of[[-8,-4.6,3.4],[-4.6,-2.6,4.3],[-2.6,.9,3],[.9,3.1,3.9],[3.1,8,3.2]]){
    ashlar(B,x0,x1,0,h,zW,['#5a628e','#666e9a','#505884'],{rh:.4,bw:.8,d:.4});B.box(x1-x0+.1,.18,.6,'#8b93bd',(x0+x1)/2,h,zW-.15,{mat:'stone'})}
  for(const[x,w,h,lit]of[[-3.6,1.1,2.4,0],[-1.1,1.0,2.1,1],[2,1.15,2.5,0],[4.4,.9,1.9,0]]){B.ext(arch(w,h),.05,lit?'#d8903e':'#5a4a6e',x,0,zW+.06,{mat:lit?'glow':'wood',sc:1.2});if(!lit){for(const y of[h*.22,h*.6])B.box(w*.92,.07,.04,'#2a2444',x,y,zW+.14);B.ball(.05,'#c8a860',x+w*.26,h*.42,zW+.18)}voussoirs(B,x,0,w,h,zW+.14,['#8b93bd','#9aa2c8','#7b83ae'],.2,.24);
    if(lit){for(let i=-2;i<=2;i++)B.box(.035,h*.92,.05,'#2a2444',x+i*w*.19,h*.46,zW+.14);B.box(w,.05,.05,'#2a2444',x,h*.6,zW+.15)}}
  for(const q of[-1,1]){B.m=new THREE.Matrix4().makeTranslation(q*6.6,0,-2.8).multiply(new THREE.Matrix4().makeRotationY(-q*PI/2));ashlar(B,-4.8,7,0,2.9,0,['#5a628e','#666e9a','#505884'],{rh:.42,bw:.85,d:.4});B.box(11.9,.18,.6,'#8b93bd',1.1,2.9,-.15,{mat:'stone'});
    for(const x of[-2.5,1,4.5]){B.ext(arch(1,2),.05,'#5a4a6e',x,0,.06,{mat:'wood',sc:1.2});voussoirs(B,x,0,1,2,.14,['#8b93bd','#9aa2c8'],.18,.22)}for(let i=0;i<14;i++)B.clump(-4.4+i*.82,2.95-rn(i+q)*.7,.25,.42,.3+rn(i)*.25,.16,50,1,1)}B.m=null;
  // behind the wall: maze walls and towers under the sky
  for(let i=0;i<3;i++){const z=-12-i*6;for(let k=-5;k<=5;k++){const x=k*4.4+(i%2)*2.2,h=4+i*1.2+rn(i*7+k)*1.8;B.box(3.1,h,1,'#3a4480',x,h/2,z,{mat:'stone',sc:.3});B.box(3.4,.25,1.2,'#5862a0',x,h,z);if(rn(k*3+i)>.55){B.cyl(.5,.6,h+1.4,'#424c88',x+1.9,(h+1.4)/2,z,{mat:'stone'}).cyl(.02,.7,.9,'#2c3468',x+1.9,h+1.85,z);B.box(.16,.26,.05,'#ffb860',x+1.9,h+.9,z+.55,{mat:'glow'})}}}
  // side arcades with ivy, lamps, urns, fallen stones
  for(const s of[-1,1]){const x=s*4.3;for(const z of[-4.6,-2.9]){B.box(.5,.2,.5,'#9aa2c8',x,.1,z,{mat:'stone'});B.cyl(.15,.18,2.3,'#a6aed4',x,1.35,z,{mat:'stone'});B.box(.46,.2,.46,'#b9c0e4',x,2.6,z,{mat:'stone'})}B.box(.4,.34,2.2,'#7b83ae',x,2.88,-3.75,{mat:'stone'});
    for(let i=0;i<6;i++)B.clump(x+s*(rn(i)-.3)*.3,2.95-rn(i+3)*.4,-4.7+i*.38,.3,.22,.24,60,1,1)}
  for(const[x,z]of[[-3.05,-2.9],[3.5,-3.4]]){B.cyl(.14,.18,.14,'#4a4870',x,.07,z).cyl(.035,.05,1.75,'#3a3860',x,.9,z);lantern(B,x,1.93,z,'#ffd890')}
  for(const[x,z,s]of[[-2.35,-4.2,1.5],[2.55,-2.2,1.2],[-4,-1.4,1.3]]){B.cyl(.1*s,.08*s,.08*s,'#6a6090',x,.04*s,z).ball(.22*s,'#5a6aa8',x,.28*s,z,{sy:1.1,mat:'stone'}).cyl(.1*s,.08*s,.14*s,'#7a82b8',x,.52*s,z);B.clump(x,.68*s,z,.2*s,.14*s,.2*s,50,.9,1);for(let i=0;i<7;i++)B.ball(.03,'#f4f0ff',x+(rn(i+x)-.5)*.34*s,.66*s+rn(i)*.14,z+.16*s,{line:false,s:6,s2:5})}
  for(let i=0;i<70;i++){const x=(rn(i)-.5)*10,z=-6+rn(i+1)*8.4;if(Math.abs(x-FX)<1.9&&Math.abs(z-FZ)<1.9)continue;if(i%9===0&&Math.abs(x)>2.4)B.clump(x,.02,z,.1,.04,.08,10,.4,1);else if(i%7===0)B.ball(.04+rn(i+2)*.04,'#6f76a2',x,.02,z,{sy:.6,mat:'stone'})}
  B.clump(-2.75,.1,3.1,.5,.42,.25,140,1.5,1);B.clump(2.8,.05,3.2,.6,.34,.25,130,1.5,1);
  for(let i=0;i<90;i++)B.ball(.012+rn(i)*.012,'#dfe8ff',(rn(i+1)-.5)*70,3.5+rn(i+2)*18,-34,{mat:'glow',line:false,s:5,s2:4});
  const halo=(x,y,z,s,c,o)=>{const g=glowSprite(scene,c);g.position.set(x,y,z);g.scale.setScalar(s);g.material.opacity=o;return g};
  halo(-3.05,1.85,-2.75,1.5,'255,170,80',.6);halo(3.5,1.85,-3.25,1.5,'255,170,80',.6);halo(FX,.5,FZ+1.2,2.6,'60,160,255',.22);
  const flies=[...Array(14)].map(()=>halo(0,0,0,.09,'255,235,150',.9));live.push(t=>flies.forEach((f,i)=>{f.position.set((rn(i)-.5)*7+Math.sin(t*.7+i)*.4,.4+rn(i+1)*2+Math.sin(t*1.3+i*2)*.15,-4+rn(i+2)*4);f.material.opacity=.5+.4*Math.sin(t*3+i*1.9)}));
  shaft(scene,-1.8,3,-4.4,1.8,7,-.55,'#9ab4ff',.2);shaft(scene,.6,3.4,-6.6,1,7,-.55,'#9ab4ff',.14);
  drift(live,scene,mats[1],18,-5,5,3,-4,1.5,.2,.22,.26)},{centre:[0,0,-3],half:10})}

// ============================================================ 4. a roof at dawn; below, the town is the maze
export function roofPlace(){
  const S=stage({sun:'#ffd9b0',shade:'#8f78b0',fog:'#f0b4a8',fogN:45,fogF:230,bg:'radial-gradient(ellipse at 74% 21%,#fff4c8 0 40px,#ffd890 70px,rgba(255,190,140,0) 420px),linear-gradient(#5a62b0 0%,#a886c0 11%,#f2a898 19%,#ffd0a0 24%,#f0b4a8 40%)',
    light:{tint:'#c9a0b8',rim:'#ffd0b0',dir:[.55,.62,.35]},leafTint:'#ffe4d0'},(B,scene,live,U,mats)=>{
  // the town: a maze whose walls are rows of houses. The whole valley tips up toward us so the plan reads.
  const N=27,M=21,g=[...Array(M)].map(()=>Array(N).fill(1)),st=[[13,1]];g[1][13]=0;let s=5;
  while(st.length){const[x,y]=st[st.length-1],n=[[2,0],[-2,0],[0,2],[0,-2]].map(([a,b])=>[x+a,y+b,x+a/2,y+b/2]).filter(([a,b])=>a>0&&b>0&&a<N-1&&b<M-1&&g[b][a]);if(!n.length){st.pop();continue}const[a,b,c,d]=n[rn(s+=1.7)*n.length|0];g[d][c]=g[b][a]=0;st.push([a,b])}
  g[0][13]=0;
  const WT=3.4,PT=6.6,wid=i=>i%2?PT:WT,pos=i=>Math.ceil(i/2)*WT+Math.floor(i/2)*PT+wid(i)/2;
  const walls=['#ffe9c4','#fbdcb0','#fff2d8','#f6cdb0'],roofs=['#d0503a','#c4452f','#dc6240','#b9402f'];
  const tip=new THREE.Matrix4().makeTranslation(0,-21,-40).multiply(new THREE.Matrix4().makeRotationX(.29)),T3=(x,y,z,ry=0)=>tip.clone().multiply(new THREE.Matrix4().makeTranslation(x,y,z)).multiply(new THREE.Matrix4().makeRotationY(ry));
  B.m=tip;B.box(1600,.4,260,'#fff4d6',0,-.25,-95,{mat:'cobble',sc:.16,line:false});
  const at=(i,j)=>[pos(i)-pos(13),-pos(j)-2];
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const[x,z]=at(i,j);if(!g[j][i]){if(i%2&&j%2&&rn(i*13+j*7)>.86){B.m=tip;B.cyl(.18,.25,1.2,'#7a5238',x+1.6,.6,z,{line:false});B.clump(x+1.6,2,z,1.3,1.3,1.3,40,4.5,1)}continue}
    const w=wid(i),d=wid(j),k=i*31+j*7,post=!(i%2)&&!(j%2),home=post?rn(k+1)>.45:!(i%2&&j%2)&&rn(k+5)>.87;
    if(!home){ // a run of the maze: tall old stone, its top and face thick with ivy, so the plan reads as green lines
      B.m=T3(x,0,z);const ww=post?w*1.25:i%2?w*1.04:w*.62,dd=post?d*1.25:j%2?d*1.04:d*.62,h=post?4.1:3.2+rn(k)*.4;
      B.box(ww,h,dd,walls[rn(k+2)*2|0]==='#ffe9c4'?'#b9b49a':'#a9a48e',0,h/2,0,{mat:'stone',sc:.3,r:.1});B.box(ww+.25,.25,dd+.25,'#cfc8ac',0,h,0,{mat:'stone'});
      for(let q=0,n=Math.ceil(Math.max(ww,dd)/1.5);q<n;q++){const o=(q+.5)/n-.5,lx=ww>dd?o*ww:0,lz=ww>dd?0:o*dd;B.clump(lx,h+.25,lz,ww>dd?.95:ww*.55,.6,ww>dd?dd*.55:.95,34,3.6,(k+q)%2);
        if(rn(k+q*3)>.45){const fx=ww>dd?lx:(x<0?1:-1)*ww/2,fz=ww>dd?dd/2:lz;B.clump(fx,h*(.45+rn(k+q)*.35),fz,ww>dd?.6:.2,h*.32,ww>dd?.2:.6,26,3.2,(k+q+1)%2)}}
      continue}
    // a house wedged into the maze: where its walls meet
    const h=3.6+rn(k)*1.4+(rn(k+6)>.8?1.6:0),c=walls[rn(k+2)*walls.length|0],rc=rn(k+3)>.9?'#3f9a92':roofs[rn(k+3)*roofs.length|0],W_=Math.max(w,3.8),D_=Math.max(d,3.8);
    B.m=T3(x,0,z);B.box(W_,h,D_,c,0,h/2,0,{mat:'plaster',sc:.2,r:.15});
    B.ext([[-W_/2,0],[W_/2,0],[0,1.6]],D_-.2,c,0,h,-D_/2+.1,{line:false});for(const q of[-1,1])B.box(Math.hypot(W_/2+.3,1.65),.22,D_+.4,rc,q*(W_/4+.14),h+.86,0,{rz:-q*Math.atan2(1.65,W_/2+.3),mat:'roof',sc:.7});
    for(const q of[-.25,.25]){const lit=rn(k+q*9)>.75;B.box(.6,.9,.1,lit?'#ffd884':'#5a4a6a',q*W_,h*.62,D_/2+.04,{mat:lit?'glow':'flat',line:false});B.box(.1,.9,.6,'#5a4a6a',(x<0?1:-1)*(W_/2+.04),h*.62,q*D_,{line:false})}}
  // beyond the last wall the town goes on up into the hills: no bare ground to the horizon
  B.m=tip;for(let i=0;i<420;i++){const x=(rn(i+900)-.5)*420,z=-112-rn(i+901)**1.3*120,h=2.5+rn(i+902)*4,w=3+rn(i+903)*3;
    if(i%3){B.box(w,h,w,walls[i%4],x,h/2,z,{line:false,sharp:1});B.cyl(.05,w*.78,2.2,roofs[i%4],x,h+1.1,z,{s:4,ry:PI/4,line:false})}else B.clump(x,2.2,z,3.4,3,3,26,11,i%2)}
  // the square with the fountain at the maze's entrance
  B.cyl(2.2,2.4,.8,'#d8c0a0',0,.4,-2,{s:10,mat:'stone'}).cyl(1.9,1.9,.1,'#5ac0d8',0,.82,-2,{s:16}).cyl(.4,.6,2,'#d8c0a0',0,1,-2);
  B.m=null;
  for(const[x,y,z,r,c]of[[-150,-30,-280,90,'#a98bb8'],[-55,-50,-290,90,'#b890b8'],[20,-46,-330,110,'#c89cb4'],[105,-40,-270,80,'#b08ab0'],[185,-34,-300,95,'#a884b4']])B.ball(r,c,x,y,z,{sy:.55,s:24,s2:12,line:false});
  // ---- our roof: tiled floor, a low parapet we can see over, and its clutter
  paving(B,-6,6,-.5,6.6,0,.5,['#d98a6a','#cd7c60','#e29a76','#c4745a'],{line:true});B.box(12.4,2.4,7.2,'#e8c49c',0,-1.35,3.1,{mat:'plaster',sc:.4});
  for(let x=-5.8;x<5.9;x+=.34)B.cyl(.05,.075,.2,'#f4e0bc',x,.14,-.45,{s:8});B.box(12,.07,.24,'#f8e8c8',0,.28,-.45,{mat:'stone'});B.box(12,.09,.3,'#e4c9a0',0,.035,-.45,{mat:'stone'});
  for(const x of[-4.4,-2.2,2.2,4.4]){B.box(.24,.5,.3,'#f0d8b0',x,.25,-.45,{mat:'stone'});B.ball(.11,'#e4c9a0',x,.6,-.45)}
  pot(B,-2.2,.62,-.45,.6,'#e4566a');pot(B,-1.8,0,.2,1.2,'#f2b630');pot(B,2.0,0,.35,1.35,'#e4566a');pot(B,2.5,0,1.1,.9,'#f28a8a');pot(B,-2.35,0,1.4,.9,'#e4566a');
  house(B,-3.9,.25,2.0,2.35,{c:'#f2c9a0',roof:'#c94f3c',rh:.55,d:1.1});door(B,-3.65,.29,.7,1.4,'#2f6aa8');lantern(B,-3.05,1.55,.55);
  for(const s of[-1,1])for(const t of[-1,1])B.box(.07,.8,.07,'#5a4250',3.75+s*.36,.4,.1+t*.36);B.cyl(.55,.55,.95,'#c9d2dc',3.75,1.28,.1,{s:16}).cyl(.18,.57,.26,'#aab6c4',3.75,1.88,.1,{s:16});for(const y of[1.0,1.55])B.cyl(.565,.565,.05,'#8a96a8',3.75,y,.1,{s:16});
  for(const x of[1.75,3.15])B.cyl(.025,.03,1.5,'#6a4a3a',x,.75,-.2);
  swinging(live,scene,U,mats,1.48,-.2,.14,2.2,b=>{b.box(1.42,.012,.012,'#6a4a3a',2.45,1.48,-.2,{line:false});[[2.02,'#f4ead2',.5],[2.5,'#2f9a8f',.62],[2.93,'#e4564a',.4]].forEach(([x,c,h])=>{b.box(.36,h,.025,c,x,1.47-h/2,-.2,{r:.01,rz:.03});b.box(.36,.06,.03,'#fff1d6',x,1.47-h+.1,-.18,{line:false})})});
  B.box(.9,.05,.5,'#a46a3e',-2.75,.4,.9,{mat:'wood'});for(const s of[-1,1])B.box(.06,.4,.4,'#7c4a2c',-2.75+s*.38,.2,.9);B.cyl(.07,.06,.12,'#d9a23a',-2.9,.49,.9);B.ball(.08,'#4a78a8',-2.55,.5,.9,{sy:.85});
  swinging(live,scene,U,mats,2.1,0,.06,2,b=>bunting(b,[-2.9,2.5,.2],[1.75,1.55,-.2],.2,16));
  B.clump(-2.6,.05,3.4,.5,.3,.2,90,1.2,0);
  // birds crossing the dawn
  const bm=new THREE.MeshBasicMaterial({color:'#5a4068',side:THREE.DoubleSide}),birds=[...Array(9)].map(()=>{const g=new THREE.Group();scene.add(g);g.w=[-1,1].map(q=>{const w=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(q*1.1,.15,0),V(q*.3,-.18,0)]),bm);g.add(w);return w});return g});
  live.push(t=>birds.forEach((b,i)=>{b.position.set(((rn(i)*80+t*2.4)%90)-45,3+rn(i+1)*9+Math.sin(t+i)*.6,-70-rn(i+2)*40);b.w.forEach((w,k)=>w.rotation.z=(k?1:-1)*Math.sin(t*7+i)*.55)}));
  shaft(scene,14,2,-60,14,50,.8,'#ffd8a8',.16);shaft(scene,4,-2,-55,8,44,.8,'#ffd8a8',.12)},{centre:[0,0,1],half:9});
  // our own camera here: higher and tipped down, so the town opens below the parapet
  const c=S.cam;c.fov=2*Math.atan(540/1400)*180/PI;c.position.set(0,2.4,6);c.rotation.x=-.218;c.updateProjectionMatrix();
  const v=S.view;S.raw=v;S.view=(cx,cy,s)=>v(960+(cx-960)*.5,540+(cy-540)*.3,1+(s-1)*.3);
  return S}

// ============================================================ 2. the maze corridor: real stone, ivy in masses, a shape of its own per variant
export function corridorPlace(o={}){
  const S=maze({fog:'#a8c4a4',tint:'#eef8dc',glow:'#fff4c0',leaf1:'#2f6b2a',leaf2:'#86b83c',seed:31,light:{tint:'#b0b8a8',rim:'#fff2c0',dir:[-.38,.82,.42]},bg:'linear-gradient(#9fd0ec,#e8f0d0 45%,#a8c4a4)',ivy:1,...o});
  const W=S.W,scene=S.scene,e={corner:S.W,sun:'#fff3c8',shade:'#a4b4a2',fog:'#b9d3af',fogN:9,fogF:40,...o.env},style=o.style||'arches';
  // hide the flat planes of the old corridor
  for(const ch of scene.children)if(ch.isMesh&&(ch.geometry.parameters?.height===300))ch.visible=false;
  const U={time:S.U.time,fogC:{value:col(e.fog)},glowC:{value:col('#000000')},tintW:{value:col('#ffffff')},goal:{value:999},fogN:{value:e.fogN},fogF:{value:e.fogF}};
  const lm=(o.leaves||[['#356e28','#97c43e'],['#1f5230','#5c9440'],['#6a8a2a','#c2cc50']]).map(c=>leafMat(U,...c));
  const L=16,N=8,ST=o.stone||['#c3bd9e','#b2ae94','#d0c7a4','#a8a790','#c7b594'],FL=o.floor||['#d4c49e','#c0b190','#e0d0a8','#b4a88c'],CAP=ST[2],tall=style==='tall';
  const chunks=[],lampAt=[];for(let n=0;n<N;n++){const z0=n*L,G=new THREE.Group(),odd=n%2;scene.add(G);const B=new Build();B.seed=100+(n+2)*400+(o.seed||0);
    paving(B,-W,W,z0,z0+L,0,.62,FL,{line:true});B.box(2*W+1,.08,L,o.grass||'#4f5c38',0,-.1,z0+L/2,{line:false});
    for(const s of[-1,1]){const side=new Build();side.seed=B.seed+(s+2)*97;
      side.m=new THREE.Matrix4().makeTranslation(s*(W+.02),0,z0).multiply(new THREE.Matrix4().makeRotationY(-s*PI/2));   // the wall runs along local x and faces inward
      const a=s>0?0:-L,b=s>0?L:0;
      for(let q=a;q<b-.1;q+=4){const R_=j=>rn(q*3.1+s*7+n*13.7+j+(o.seed||0)),h=(tall?9:4.3)+R_(1)*(tall?3:2.2);ashlar(side,q,q+4,0,h,0,ST,{rh:tall?.62:.5,bw:tall?1.3:1.05,d:.5,jit:.09});
        side.box(4.1,.22,.72,CAP,q+2,h+.08,-.2,{mat:'stone'});
        if(tall){side.box(.5,h,.16,pick(side,ST),q+.3,h/2,.04,{mat:'stone',sc:.6});side.box(3.4,.18,.14,CAP,q+2.3,2.6+R_(2),.06,{mat:'stone'})}
        else if(style==='columns'){side.cyl(.17,.2,2.9,CAP,q+.3,1.45,.14,{mat:'stone',s:8});for(const y of[.1,2.95])side.box(.52,.2,.44,CAP,q+.3,y,.14,{mat:'stone'});if(R_(2)<.5)side.ball(.2,pick(side,ST),q+.3,3.25,.14,{mat:'stone'});side.ext(arch(1.2,2.4),.04,'#6a4c5a',q+2.3,0,.02,{mat:'stone'});voussoirs(side,q+2.3,0,1.2,2.4,.1,[CAP,ST[0]],.22,.24)}
        else{for(let y=0,i=0;y<3.3;y+=.55,i++)side.box(i?.56:.7,.52,i?.34:.46,pick(side,ST),q+.3,y+.26,.1,{mat:'stone',sc:.8});side.box(.8,.2,.5,CAP,q+.3,3.42,.12,{mat:'stone'});side.ball(.17,ST[1],q+.3,3.68,.15,{mat:'stone'});
          if(R_(2)<.5){side.ext(arch(1.05,2.1),.04,style==='arches'?'#8a6a46':'#3a2c50',q+2.3,0,.02,{mat:'wood',sc:1.2});for(const y of[.45,1.35])side.box(.95,.08,.04,'#3f4a44',q+2.3,y,.09);side.ball(.05,'#d8b050',q+2.56,.9,.12);voussoirs(side,q+2.3,0,1.05,2.1,.09,[CAP,ST[1]],.2,.22)}else{side.ext(arch(.6,.9),.04,'#4a4a58',q+2.3,1.3,.06,{mat:'stone'});voussoirs(side,q+2.3,1.3,.6,.9,.13,[CAP,ST[1]],.12,.18);side.box(.8,.08,.22,CAP,q+2.3,1.28,.18,{mat:'stone'});if(style!=='roots')pot(side,q+2.3,1.32,.18,.5)}}
        // ivy: a few hanging masses, bare stone between
        for(let k=0;k<4;k++){const x0=q+.4+R_(k+3)*3.4,len=.9+R_(k+6)*(tall?5:2.9),top=tall?h*(.45+.5*R_(k+50)):h+.15;for(let i=0;i<len/.24;i++){const y=top-i*.24,f=1-i*.24/len*.65;side.clump(x0+Math.sin(i*.8+k)*.16,y,tall?.08:.24,.34*f,.18,tall?.08:.12,34*f+8|0,1.05,(k+(q|0))&1)}side.clump(x0,top+.1,.05,.55,.26,tall?.14:.3,70,1.2,k?0:2)}
        for(let k=0;k<5;k++){const x0=q+R_(k+9)*4;side.clump(x0,.06,tall?.12:.24,.22,.15,tall?.08:.14,26,.75,k%2?2:1);if(k===1)side.box(.3,.2,tall?.14:.26,ST[3],x0+.4,.08,tall?.1:.22,{ry:R_(15)*2,rz:.2,mat:'stone'})}
        if(style==='roots')for(let k=0;k<3;k++){let x=q+R_(60+k)*4,y=0;for(let i=0;i<9;i++){side.box(.09-.006*i,.3,.07,'#3c2a48',x,y+.14,.1+(i<2?.08:0),{rz:Math.sin(i*1.7+k)*.6,mat:'wood'});x+=Math.sin(i*1.7+k)*.14;y+=.24}}
        if(style==='arches')for(let i=0;i<8;i++)side.ball(.028,i%2?'#f6f0c0':'#f29ab0',q+R_(20+i)*4,.12+R_(30+i)*.14,.3+R_(i+40)*.1,{line:false,s:6,s2:5})}
      const g=new THREE.Group();g.userData.s=s;G.add(g);side.done(g,U,lm)}
    // overhead: arches, broken beams or high struts, by variant
    const zm=z0+9;
    if(tall){for(let i=0;i<3;i++)B.box(2*W+.4,.22,.26,pick(B,ST),(rn(i+n)-.5)*.1,5+i*1.5+rn(i*3+n),z0+2+i*5,{mat:'stone',rz:(rn(i+n+4)-.5)*.2})}
    else if(odd&&style!=='roots'){for(let i=0;i<=14;i++){const a=i/14*PI;if(style==='columns'&&i>4&&i<9)continue;B.box(.46,PI*W/14+.05,.55,pick(B,ST),Math.cos(a)*(W-.08),3.5+Math.sin(a)*(W*.62),zm,{rz:a,mat:'stone'})}for(let i=0;i<9;i++)B.clump((rn(i+n)-.5)*W*1.5,3.7+rn(i)*.5+(W*.5)*(1-Math.abs(rn(i+n)-.5)*1.2),zm,.35,.35+rn(i)*.4,.3,56,1.1,i%2)}
    if(style==='lanterns'||(style==='arches'&&n%4===0))for(let i=0;i<2;i++){const s=i?1:-1,z=z0+3+i*8;lantern(B,s*(W-.42),2.7,z);B.box(.5,.06,.06,'#3a2c36',s*(W-.2),2.94,z-.15);if(o.lamps)lampAt.push([s*(W-.55),2.7,z+.1,n])}
    if(!tall&&(n%4===2||style==='columns'||style==='roots')){for(let i=0;i<9;i++){const s=rn(i+n)>.5?1:-1;B.box(.18+rn(i)*.3,.14+rn(i+1)*.18,.2+rn(i+2)*.25,pick(B,ST),s*(W-.35-rn(i+3)*.3),.08,z0+2+rn(i+4)*3+(i>4?8:0),{mat:'stone',ry:rn(i+5)*3,rz:rn(i+6)*.5})}
      if(style!=='columns'&&n%2===0)for(let i=0;i<3;i++)B.box(W*2.1,.13,.16,'#5a3c3a',0,4.5+i*.55,z0+4+i*4.3,{mat:'wood',rz:(rn(i+n)-.5)*.12})}
    B.done(G,U,lm);G.userData.z=z0+L/2;chunks.push(G)}
  // the way out: a pale arch and shafts
  const exit=new THREE.Group();scene.add(exit);const E=new Build();for(let i=0;i<=12;i++){const a=i/12*PI;E.box(.5,.42,.6,'#e0dab8',Math.cos(a)*.95,2.1+Math.sin(a)*.95,0,{rz:a,mat:'stone'})}for(const s of[-1,1]){ashlar(E,s<0?-W-.6:.75,s<0?-.75:W+.6,0,4.6,0,[ST[1],CAP],{rh:.5,bw:.7,d:.5});E.clump(s*1.1,3.1,.4,.6,.5,.2,90,1.1,2)}E.done(exit,U,lm);
  const core=decal(1.5,3.05,canvasTex(64,128,g=>{g.fillStyle='#fffbe0';g.beginPath();g.moveTo(2,128);g.lineTo(2,40);g.arc(32,40,30,PI,0);g.lineTo(62,128);g.fill()}));core.position.set(0,1.5,-.35);exit.add(core);
  [[-.8,2.6,-3,1.6,-.42,.3],[.9,3,-7,1.2,.4,.22],[-.2,3.4,-12,2.2,-.3,.18]].forEach(([x,y,z,w,rz,op])=>shaft(exit,x,y,z,w,7,rz,'#fff2b8',op));
  const base=S.frame,exitGlow=S.exitGlow,reset=S.reset;
  S.reset=()=>{reset();exit.visible=false};
  S.exitGlow=(z,gap,s)=>{exitGlow(z,0,s);S.towers.forEach(t=>t.visible=false);exit.visible=true;exit.position.set(0,0,z);S.glow.position.set(0,1.7,z-.5);S.glow.scale.setScalar((s||9)*.6)};
  S.frame=()=>{base();const c=S.cam.position;
    for(const g of S.side){g.visible=false;for(const q of g.parent.children)if(q.isGroup&&q.children[0]?.geometry?.parameters?.width===300)q.visible=false}
    // the chunks repeat every N*L metres, so the corridor never runs out
    for(const G of chunks){const mid=G.userData.z,k=Math.round((c.z+10-mid)/(N*L));G.position.z=k*N*L;const z=mid+G.position.z;G.visible=z>c.z-26&&z<c.z+46;for(const g of G.children)if(g.userData.s)g.visible=!S.side[(g.userData.s+1)/2].userData.off&&g.userData.s*c.x<W-.2}
    e.lamps=lampAt.map(([x,y,z,n])=>[x,y,z+chunks[n].position.z,4.5,'#d8883a',1]).sort((a,b)=>Math.abs(a[2]-c.z-4)-Math.abs(b[2]-c.z-4)).slice(0,6);
    setEnv(e,F_.t);shadows(scene,[0,0,c.z+8],14)};
  return S}
