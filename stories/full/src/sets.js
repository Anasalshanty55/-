// every place. A set = {scene, cam, light, bg (css), reset(), ...props that a shot switches on}
import {THREE,V,col,clamp,lerp,toonMat,inked,ball,Loft,bez,LIGHT} from './core.js';
import {projected,blobs,dust} from './set.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const rn=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
export const load=new THREE.LoadingManager();const TL=new THREE.TextureLoader(load);
const T={};export const tex=(f,rep)=>{if(!T[f]){const t=T[f]=TL.load(f);if(rep){t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8}}return T[f]};
['wall.jpg','floor.jpg'].forEach(f=>tex(f,1));['room.jpg','1-gate.jpg','3-fountain.jpg','lawn.jpg','lawn2.jpg','square.jpg','roof.jpg','high.jpg','high2.jpg'].forEach(f=>tex(f));
export const box=(w,h,d,c,r=.03,o={})=>inked(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.2,h/2.2,d/2.2)),toonMat(c,o),.009);
export const cyl=(r1,r2,h,c,o={},s=24)=>inked(new THREE.CylinderGeometry(r1,r2,h,s),toonMat(c,o),.008);
export const put=(p,m,x,y,z,ry=0)=>{m.position.set(x,y,z);m.rotation.y=ry;p.add(m);return m};
const basic=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
export const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
export const decal=(w,h,map,o={})=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,...o}));
export const textTex=(s,{w=1024,h=256,size=150,fill='#fff',stroke='#000',sw=14}={})=>canvasTex(w,h,g=>{g.font=`900 ${size}px Alexandria`;g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  if(sw){g.lineWidth=sw;g.strokeStyle=stroke;g.strokeText(s,w/2,h/2)}g.fillStyle=fill;g.fillText(s,w/2,h/2)});

// ---------- shared leaf shape
const leafGeo=(()=>{const s=new THREE.Shape();s.moveTo(0,.12);s.bezierCurveTo(.13,.13,.12,-.02,0,-.13);s.bezierCurveTo(-.12,-.02,-.13,.13,0,.12);const g=new THREE.ShapeGeometry(s,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.abs(x)*.55-y*y*2.2)}return g})();
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
export const mat4=(x,y,z,rx,ry,rz,s)=>M4.compose(V(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),V(s,s,s));
const FOG=`uniform vec3 fogC,glowC,tintW;uniform float goal,fogN,fogF;vec3 fog(vec3 c,vec3 w){float d=length(w-cameraPosition);
 c*=tintW;c=mix(c,fogC,smoothstep(fogN,fogF,d));c+=glowC*smoothstep(16.,2.,abs(goal-w.z))*.55;return c;}`;
const uniforms=o=>({fogC:{value:col(o.fog)},glowC:{value:col(o.glow||'#000000')},tintW:{value:col(o.tint||'#ffffff')},goal:{value:999},fogN:{value:o.fogN??7},fogF:{value:o.fogF??34},time:{value:0}});
export const stoneMat=(U,map,k=1,side=THREE.FrontSide)=>new THREE.ShaderMaterial({side,uniforms:{...U,map:{value:map},k:{value:k}},
  vertexShader:`varying vec3 w;varying vec3 n;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:FOG+`uniform sampler2D map;uniform float k;varying vec3 w,n;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 q=abs(n.y)>.5?vec2(w.x,w.z)/3.4:abs(n.x)>.5?vec2(w.z/5.7,w.y/3.3):vec2(w.x/5.7,w.y/3.3);
   q.x+=nz(vec2(w.z*.11,w.y*.07))*.35;vec3 c=texture2D(map,q).rgb*k;
   float big=nz(vec2((w.z+w.x)*.23,w.y*.31));c*=.72+.56*big;c=mix(c,c*vec3(.75,1.18,.72),smoothstep(.55,.8,nz(vec2(w.z*.47+9.,w.y*.6))));
   if(abs(n.y)<.5)c*=mix(.55,1.12,smoothstep(0.,2.2,w.y))*mix(1.,.55,smoothstep(3.5,9.,w.y));
   gl_FragColor=vec4(fog(c,w),1.);}`});
export const leafMat=(U,c1='#17472b',c2='#4d8a38')=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,c1:{value:col(c1)},c2:{value:col(c2)}},
  vertexShader:`uniform float time;varying vec3 w;varying vec3 n;varying float h;varying vec2 l;void main(){vec3 q=position;l=position.xy;vec4 p=modelMatrix*instanceMatrix*vec4(q,1.);
   float ph=instanceMatrix[3].z*1.7+instanceMatrix[3].y*2.3;p.x+=sin(time*3.1+ph)*.025*(.5-q.y*3.);p.y+=sin(time*2.3+ph*1.3)*.012;w=p.xyz;h=fract(ph*.37);
   n=normalize(mat3(modelMatrix*instanceMatrix)*vec3(0.,0.,1.));gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:FOG+`uniform vec3 c1,c2;varying vec3 w,n;varying float h;varying vec2 l;void main(){vec3 c=mix(c1,c2,h);
   float d=abs(dot(n,normalize(vec3(.2,.7,.6))));c*=.64+.55*step(.45,d);c*=l.x>0.?1.13:.84;c=mix(c,c*1.45+.03,smoothstep(.008,.002,abs(l.x))*step(l.y,.1));c*=1.-.3*smoothstep(.07,.13,abs(l.x)+abs(l.y)*.45);
   c*=mix(.65,1.,smoothstep(0.,1.5,w.y));gl_FragColor=vec4(fog(c,w),1.);}`});
export const leaves=(mat,n,f,p)=>{const m=new THREE.InstancedMesh(leafGeo,mat,n);m.frustumCulled=false;for(let i=0;i<n;i++)m.setMatrixAt(i,f(i));p.add(m);return m};
// a creeping vine: thin, wandering, forked, leafed all along (never a bare pipe)
export function vine(p,U,lm,x,z,y0,y1,seed,face){const g=new THREE.Group();p.add(g);const vm=toonMat('#55422a');
  const path=(zz,a,b,amp)=>{const pts=[...Array(9)].map((_,j)=>{const k=j/8;return V(x+face*(rn(seed+j*3)*.04),lerp(a,b,k),zz+Math.sin(j*1.3+seed)*amp*(rn(seed+j)+.4)+(rn(seed*3+j)-.5)*amp)});return new THREE.CatmullRomCurve3(pts)};
  const strands=[path(z,y0,y1,.3),path(z+(rn(seed)-.5)*.9,y0+(y1-y0)*.35,y1,.4)];
  strands.forEach((c,si)=>{const r=.012+rn(seed+si*7)*.016,geo=new THREE.TubeGeometry(c,36,r,5);const P=geo.attributes.position;
    for(let s=0;s<=36;s++){const q=c.getPointAt(s/36),f=.35+.65*(1-s/36);for(let i=0;i<6;i++){const v=s*6+i;P.setXYZ(v,q.x+(P.getX(v)-q.x)*f,q.y+(P.getY(v)-q.y)*f,q.z+(P.getZ(v)-q.z)*f)}}
    g.add(inked(geo,vm,.004));
    leaves(lm,34,i=>{const q=c.getPointAt(i/34);return mat4(q.x+face*(.03+rn(i+seed)*.07),q.y+(rn(i*3+seed)-.5)*.12,q.z+(rn(i*5+seed)-.5)*.24,(rn(i*7)-.5)*.9,face*Math.PI/2+(rn(i*9+seed)-.5),(rn(i*11)-.5)*2.4,.35+rn(i*13+si)*.7)},g)});
  return g}
export const glowSprite=(p,c='255,255,250')=>{const t=canvasTex(256,256,g=>{const r=g.createRadialGradient(128,128,6,128,128,128);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(.35,`rgba(${c},.6)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,256,256)});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending}));p.add(s);return s};
const camP=(fov=40,far=300)=>new THREE.PerspectiveCamera(fov,16/9,.1,far);
const common=(scene)=>{const sh=blobs(40),puffs=dust(60);scene.add(sh.group,puffs.group);return{sh,puffs}};
const stonesPool=(scene,n=40)=>{const L=[...Array(n)].map((_,i)=>{const o=inked(new THREE.DodecahedronGeometry(.05+rn(i)*.09),toonMat(i%3?'#5b6a82':'#3d4a60'),.008);scene.add(o);return o});
  return{hide(){L.forEach(o=>o.visible=false)},burst(q,x0,z0,w=2){L.forEach((s,i)=>{const t=q-rn(i)*.25;if(t<0)return;s.visible=true;const vy=2.4+rn(i+3)*3.6,tt=Math.min(t,vy/6);
    s.position.set(x0+(rn(i+2)-.5)*w*2+(rn(i+5)-.5)*tt,Math.max(.05,vy*t-6*t*t),z0+(i%2?.4:-.4)+(rn(i+4)-.45)*3.4*tt);s.rotation.set(tt*9+i,tt*7,i)})}}};

// a wall that reads as built: dark core, courses of rounded stones standing proud of both faces
export function masonry(w,h,d,mats){const g=new THREE.Group(),rows=Math.round(h/.42),rh=h/rows;g.add(new THREE.Mesh(new THREE.BoxGeometry(w-.06,h-.04,d-.1),basic('#231f2a')));
  for(let r=0;r<rows;r++){let x=-w/2,i=0;while(x<w/2-.02){const full=r%2&&!i?.4:.8,bw=w/2-x<full+.3?w/2-x:full;const b=inked(new RoundedBoxGeometry(bw-.05,rh-.05,d+.04*((r+i)%3),2,.05),mats[(r*3+i)%mats.length],.008);b.position.set(x+bw/2,-h/2+rh*(r+.5),0);g.add(b);x+=bw;i++}}
  return g}

// ============================================================ a maze corridor (look set by options)
export function maze(o){
  const scene=new THREE.Scene(),U=uniforms(o),W=o.W||2.1,L=70,H=o.H||10,seed=o.seed||0;
  const lm=leafMat(U,o.leaf1,o.leaf2),wm=stoneMat(U,tex('wall.jpg',1),o.k||1.05),fm=stoneMat(U,tex('floor.jpg',1),o.kf||1.05);
  const plane=(w,h,m,x,y,z,rx,ry)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.set(rx,ry,0);p.frustumCulled=false;scene.add(p);return p};
  plane(2*W+12,300,fm,0,0,130,-Math.PI/2,0);
  const side=[-1,1].map(s=>{const g=new THREE.Group();scene.add(g);const w=new THREE.Mesh(new THREE.PlaneGeometry(300,H),wm);w.position.set(s*W,H/2,130);w.rotation.y=-s*Math.PI/2;g.add(w);
    const n=o.ivy??1900;leaves(lm,n,i=>{const c=Math.floor(i/14),j=i%14,z=-12+rn(c+s*7+seed)*62,top=.8+rn(c*3+s+seed)*6.8,y=top-j*.15*(.6+rn(c))-rn(i)*.1;
      return mat4(s*(W-.05-rn(i*5)*.16-(c%5==0?.12:0)),Math.max(.05,y),z+Math.sin(j*.9+c)*.2+(rn(i*3)-.5)*.3,(rn(i*7)-.5)*.6,-s*Math.PI/2+(rn(i*9)-.5),(rn(i*11)-.5)*1.4,(.55+rn(i*13)*.9)*(c%3==0?1.25:.85))},g);
    for(let i=0;i<14;i++){const z=-6+i*4.1+rn(i+s+seed)*3;vine(g,U,lm,s*(W-.09-rn(i)*.04),z,rn(i*5+s)<.5?0:1.2+rn(i)*2,2+rn(i*3+seed)*5,i*17+s*5+seed,-s)}
    return g});
  // the same 62 m tile again down the corridor, so a long chase never runs out of maze
  const tiles=side.map(g=>[g,...[1,2,3].map(k=>{const c=g.clone();c.position.z=62*k;c.children.forEach(o=>{if(o.isMesh&&o.geometry.parameters?.width===300)o.visible=false});g.parent.add(c);return c})]);
  const {sh,puffs}=common(scene),stones=stonesPool(scene);
  // risers: walls that shoot up out of the floor
  const red=canvasTex(4,128,g=>{const r=g.createLinearGradient(0,128,0,0);r.addColorStop(0,'rgba(255,110,60,1)');r.addColorStop(.25,'rgba(255,50,40,.55)');r.addColorStop(1,'rgba(255,30,40,0)');g.fillStyle=r;g.fillRect(0,0,4,128)});
  const risers=[...Array(5)].map(()=>{const g=new THREE.Group();scene.add(g);const b=masonry(2*W,3.4,.7,[stoneMat(U,tex('floor.jpg',1),1.45),stoneMat(U,tex('wall.jpg',1),1.1)]);b.position.y=-1.7;g.add(b);
    put(g,box(2*W,.22,.86,'#5d6b82',.05),0,.08,0);leaves(lm,90,i=>mat4((rn(i)-.5)*2*W,.1-Math.pow(rn(i+1),1.6)*2.2,(i%2?1:-1)*(.37+rn(i+2)*.08),(rn(i+3)-.5)*.6,(rn(i+4)-.5)*.8,(rn(i+5)-.5)*1.4,.45+rn(i+6)*.4),g);
    const gl=decal(2*W,1.9,red,{blending:THREE.AdditiveBlending});gl.position.set(0,-2.4,.47);g.add(gl);const gl2=gl.clone();gl2.position.z=-.47;g.add(gl2);g.gl=[gl,gl2];return g});
  const crackM=basic('#ff6a3d'),cracks=[...Array(5)].map(()=>{const g=new THREE.Group();scene.add(g);for(let i=0;i<22;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.32+rn(i)*.25,.035),crackM);q.rotation.set(-Math.PI/2,0,(rn(i+1)-.5)*1.5);q.position.set(-W+i*(2*W/21),.006,(rn(i+2)-.5)*.3);g.add(q);
      const br=new THREE.Mesh(new THREE.PlaneGeometry(.3,.018),crackM);br.rotation.set(-Math.PI/2,0,1.57+(rn(i+3)-.5)*1.4);br.position.set(q.position.x,.007,q.position.z+(i%2?.2:-.2));g.add(br)}return g});
  // curtain walls that split apart, with warm light behind
  const doors=[...Array(3)].map(()=>{const g=new THREE.Group();scene.add(g);const halves=[-1,1].map(s=>{const h=new THREE.Group();g.add(h);const b=new THREE.Mesh(new THREE.BoxGeometry(W,6,.6),wm);b.position.set(s*W/2,3,0);h.add(b);
      const edge=new THREE.Mesh(new THREE.PlaneGeometry(.07,6),basic('#ffd27a'));edge.position.set(s*.03,3,.31);h.add(edge);h.edge=edge;leaves(lm,130,i=>mat4(s*(.05+rn(i)*W),rn(i+1)*5,(i%2?1:-1)*.34,(rn(i+3)-.5)*.6,0,(rn(i+5)-.5)*1.4,.7+rn(i+6)*.7),h);return h});
    const gl=glowSprite(g,'255,205,120');gl.position.set(0,1.4,-.4);return{g,halves,gl}});
  // sliding slabs (shifting corridors)
  const slabs=[...Array(6)].map(()=>{const g=new THREE.Group();scene.add(g);const b=new THREE.Mesh(new THREE.BoxGeometry(W*1.25,4,.6),wm);b.position.y=2;g.add(b);
    leaves(lm,160,i=>mat4((rn(i)-.5)*W*1.25,rn(i+1)*4,(i%2?1:-1)*.34,(rn(i+3)-.5)*.6,0,(rn(i+5)-.5)*1.4,.7+rn(i+6)*.7),g);return g});
  // the rolling wave of branches
  const wave=new THREE.Group();scene.add(wave);
  const wl=leaves(lm,1500,i=>{const a=rn(i)*6.283,y=Math.pow(rn(i+1),1.4)*2.6;return mat4((rn(i+2)-.5)*2*W,y,Math.sin(a)*.35+(rn(i+3)-.5)*.5-y*.25,rn(i+4)*3,rn(i+5)*3,rn(i+6)*3,1.1+rn(i+7)*1.2)},wave);
  const tend=[...Array(13)].map((_,i)=>{const x=(i/12-.5)*2*W*.92,h=.7+rn(i)*1.7,s=rn(i+1)<.5?-1:1,pts=[...Array(9)].map((_,j)=>{const k=j/8,a=k*k*5.5*s;return V(x+Math.sin(a)*k*.42,h*Math.sin(k*2.2)+.05,-.4+k*1.35+Math.cos(a)*k*.12)});
    const cu=new THREE.CatmullRomCurve3(pts),geo=new THREE.TubeGeometry(cu,40,.035,6);const P=geo.attributes.position;
    for(let r=0;r<=40;r++){const c=cu.getPointAt(r/40),f=1-.88*r/40;for(let q=0;q<7;q++){const v=r*7+q;P.setXYZ(v,c.x+(P.getX(v)-c.x)*f,c.y+(P.getY(v)-c.y)*f,c.z+(P.getZ(v)-c.z)*f)}}
    const m=inked(geo,toonMat('#3f5a2a'),.006);wave.add(m);leaves(lm,22,j=>{const q=cu.getPointAt(.1+j/26);return mat4(q.x+(rn(i*j+3)-.5)*.16,q.y+.05,q.z,rn(j)*3,rn(j+1)*3,rn(j+2)*3,.7+rn(j+i)*.6)},m);return m});
  const motes=leaves(lm,220,()=>mat4(0,-9,0,0,0,0,1),scene);
  const glow=glowSprite(scene),towers=[-1,1].map(()=>{const b=new THREE.Mesh(new THREE.BoxGeometry(W,14,1.4),stoneMat(U,tex('wall.jpg',1),.72));scene.add(b);return b});
  const S={scene,U,W,cam:camP(),sh,puffs,stones,side,risers,cracks,doors,slabs,wave,glow,towers,light:o.light,bg:o.bg,
    reset(){S.motesOn=false;side.forEach(g=>{g.visible=true;g.userData.off=false});[...risers,...cracks,...slabs,wave,glow,...towers,motes].forEach(x=>x.visible=false);slabs.forEach(x=>x.scale.y=1);doors.forEach(d=>d.g.visible=false);stones.hide();sh.begin();U.goal.value=999;puffs.puff(-9,[])},
    // up 0..1.1 ; k = which riser
    rise(k,z,up,x=0,ry=0){const g=risers[k];g.visible=up>0;g.position.set(x,lerp(-.35,3,up),z);g.rotation.y=ry;g.gl.forEach(m=>m.material.opacity=clamp(1.3-up*.5))},
    crack(k,z,g){const c=cracks[k];c.visible=g>0;c.position.set(0,0,z);c.scale.set(clamp(g),1,1+g)},
    door(k,z,open){const d=doors[k];d.gl.visible=true;d.g.visible=true;d.g.position.z=z;d.halves.forEach((h,i)=>{h.position.x=(i?1:-1)*open*W*.75;h.edge.visible=open>.01});d.gl.scale.setScalar(.1+open*2.4);d.gl.material.opacity=clamp(open)*.55},
    slab(k,x,z,ry=0){const s=slabs[k];s.visible=true;s.position.set(x,0,z);s.rotation.y=ry},
    waveAt(z,t){wave.visible=true;wave.position.set(0,0,z);wave.scale.set(1,1+Math.sin(t*9)*.07,1);wl.rotation.z=Math.sin(t*4)*.04;wl.position.z=Math.sin(t*6.5)*.18;
      tend.forEach((m,i)=>{m.rotation.x=Math.sin(t*5+i*1.7)*.28;m.position.z=Math.max(0,Math.sin(t*3.3+i*2.1))*.55;m.position.y=Math.sin(t*7+i)*.06})},
    // loose leaves around depth z0
    litter(t,z0,cam,fall=0){motes.visible=true;for(let i=0;i<220;i++){const sp=.6+rn(i)*2.2,z=z0-7+((rn(i+1)*22+t*sp-z0)%22+22)%22,y=fall?(rn(i+3)*4-t*(.15+rn(i)*.2)+400)%4:.05+Math.abs(Math.sin(t*(1+rn(i+2)*2)+i))*rn(i+3)*2.4,x=(rn(i+4)-.5)*2*W*.95;
      motes.setMatrixAt(i,mat4(x,y,z,t*3*rn(i+5)+i,t*2+i,i,.2+rn(i+6)*.25));M4.decompose(S.mp[i],Q,S.ms)}motes.instanceMatrix.needsUpdate=true;S.motesOn=true},
    mp:[...Array(220)].map(()=>V()),ms:V(),
    // called once the camera is placed: tile visibility, and no leaf right in the lens
    frame(){const c=S.cam.position;risers.forEach(g=>{if(Math.abs(c.z-g.position.z)<.6&&Math.abs(c.x-g.position.x)<W&&c.y<g.position.y+.2)g.visible=false});side.forEach((g,i)=>{const near=(i?1:-1)*c.x>W-.5;tiles[i].forEach(t=>t.children.forEach(o=>{if(!o.isMesh||o.isInstancedMesh)o.visible=!near}))});tiles.forEach((list,i)=>list.forEach((g,k)=>g.visible=side[i].userData.off?false:Math.abs(62*k+20-c.z)<78));
      if(S.motesOn)for(let i=0;i<220;i++){if(S.mp[i].distanceTo(c)<2.2){motes.getMatrixAt(i,M4);M4.scale(V(0,0,0));motes.setMatrixAt(i,M4);motes.instanceMatrix.needsUpdate=true}}},
    exitGlow(z,gap,s=9){glow.visible=true;glow.position.set(0,2.4,z+1);glow.scale.setScalar(s);U.goal.value=z;towers.forEach((b,i)=>{b.visible=true;b.position.set((i?1:-1)*(W/2+gap/2),7,z-2)})}};
  return S}

// ============================================================ projected pictures with 3D pieces on top
export function plate(file,o={}){
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(540/1890)*180/Math.PI,16/9,.5,60);cam.position.set(0,1.074,7);
  const t=tex(file),z=o.wall??-4;
  const p=(w,h,x,y,zz,rx=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),projected(t));m.position.set(x,y,zz);m.rotation.x=rx;scene.add(m)};
  p(20,12,0,4,z);p(20,14,0,0,z+7,-Math.PI/2);
  // covers: [px0,py0,px1,py1,z] = that rectangle of the picture again, at depth z, so people can stand behind it
  for(const[a,b,c,e,cz]of o.covers||[]){const d=7-cz,X=q=>(q-960)/1890*d,Y=q=>1.074-(q-520)/1890*d;p(X(c)-X(a),Y(b)-Y(e),(X(a)+X(c))/2,(Y(b)+Y(e))/2,cz)}
  // alt: a second picture from the same viewpoint, faded in with S.mix
  const alt=o.alt&&new THREE.Mesh(new THREE.PlaneGeometry(20,12),projected(tex(o.alt)));if(alt){alt.position.set(0,4,z+.01);alt.material.transparent=true;scene.add(alt)}
  const {sh,puffs}=common(scene);
  const S={scene,cam,sh,puffs,light:o.light,bg:'#000',plate:true,mix(k){alt.material.uniforms.op.value=clamp(k);alt.visible=k>0},reset(){sh.begin();puffs.puff(-9,[]);if(alt)alt.visible=false},
    view(cx,cy,s){cx=clamp(cx,960/s,1920-960/s);cy=clamp(cy,540/s,1080-540/s);cam.setViewOffset(1920,1080,cx-960/s,cy+20-540/s,1920/s,1080/s);LIGHT.zoom.value=s}};
  return S}

export function bedroom(){
  const S=plate('room.jpg',{light:{tint:'#c99a90',rim:'#ffe2a8',dir:[.6,.6,.55]}}),sc=S.scene;
  // the window: closed shutters-in-sunlight hide the view completely until he opens it
  const wx0=1.455,wx1=3.69,wy0=1.105,wy1=3.4,half=(wx1-wx0)/2,wh=wy1-wy0,wz=-3.93,wood=toonMat('#a8663a');
  const pane=canvasTex(256,512,g=>{const r=g.createLinearGradient(0,0,256,512);r.addColorStop(0,'#fff6da');r.addColorStop(.5,'#f8ddA0');r.addColorStop(1,'#eabf76');g.fillStyle=r;g.fillRect(0,0,256,512);
    g.strokeStyle='rgba(150,90,40,.28)';g.lineWidth=6;for(let y=14;y<512;y+=30){g.beginPath();g.moveTo(8,y);g.lineTo(248,y);g.stroke()}
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(20,0);g.lineTo(90,0);g.lineTo(0,240);g.lineTo(0,150);g.fill()});
  const outside=(()=>{const t=new THREE.TextureLoader(load).load('1-gate.jpg');t.repeat.set(.36,.66);t.offset.set(.62,.34);return t})();
  const view=new THREE.Mesh(new THREE.PlaneGeometry(wx1-wx0,wh),basic('#ffffff',{map:outside}));view.position.set((wx0+wx1)/2,(wy0+wy1)/2,-3.97);sc.add(view);
  const sash=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s<0?wx0:wx1,wy0,wz);sc.add(g);const c=-s*half/2;
    const bar=(w,h,x,y)=>put(g,box(w,h,.07,'#a8663a',.015),x,y,0);
    bar(half,.1,c,.05);bar(half,.1,c,wh-.05);bar(.09,wh,c-half/2+.045,wh/2);bar(.09,wh,c+half/2-.045,wh/2);bar(half,.06,c,wh*.5);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(half-.12,wh-.12),basic('#ffffff',{map:pane,side:THREE.DoubleSide}));m.position.set(c,wh/2,-.01);g.add(m);
    put(g,ball(.045,toonMat('#ffc83d',{gloss:1})),-s*(half-.12),wh*.42,.07);return g});
  // a real 3D bed: posts, boards, mattress, pillow and a draped quilt
  const bed=new THREE.Group();sc.add(bed);bed.position.set(-2.15,0,-1.55);
  const W='#8f5228';
  for(const x of[-1.12,1.12])for(const z of[-.52,.52]){const h=x<0?1.16:.66;put(bed,box(.12,h,.12,W,.02),x,h/2,z);put(bed,ball(.075,toonMat('#a4612f',{gloss:.3})),x,h+.04,z)}
  put(bed,box(.09,.55,1.04,'#9c5c2e'),-1.12,.72,0);put(bed,box(.08,.26,1.04,'#9c5c2e'),1.12,.4,0);
  put(bed,box(2.22,.16,1.06,'#7e4622'),0,.26,0);put(bed,box(2.16,.2,1.02,'#f6ead2',.09),0,.43,0);
  put(bed,ball(.24,toonMat('#fffaf0'),1.25,.5,1.5,.008),-.78,.58,-.05);
  // foreground plant and rug give depth
  const rug=new THREE.Mesh(new THREE.CircleGeometry(1,48),basic('#c9a35e'));rug.rotation.x=-Math.PI/2;rug.scale.set(1.5,.8,1);rug.position.set(-.1,.003,-.15);sc.add(rug);
  const rug2=rug.clone();rug2.material=basic('#e8d3a0');rug2.scale.set(1.25,.64,1);rug2.position.y=.004;sc.add(rug2);
  const quilt=new THREE.Group();bed.add(quilt);
  const top=new Loft(toonMat('#8f9a45'),30,30,.008),fold=new Loft(toonMat('#f3e6c4'),6,30,.006),fr=new Loft(toonMat('#d8c27a'),24,8,.004);quilt.add(top.mesh,fold.mesh,fr.mesh);
  // bumps = [amount] lifts the quilt where a body lies under it
  S.setBed=(b,open,t)=>{const at=k=>V(-.42+k*1.56,.5,0),R=k=>[.055+b*.27*Math.exp(-((k-.3)**2)*10)+.012*Math.sin(k*17),.55+.015*Math.sin(k*9)];
    top.set(at,R,V(0,0,1),.25);fold.set(k=>at(k*.08),k=>R(k*.08).map(v=>v+.014),V(0,0,1),.2);fr.set(k=>V(-.4+k*1.52,.43+.012*Math.sin(k*60),.565),()=>[.025,.012],V(0,0,1));
    sash[0].rotation.y=-open*1.95;sash[1].rotation.y=open*1.95};
  // cast shadows lean away from the window
  S.cast=(c,w)=>{const h=c.f.hip;for(let i=1;i<4;i++)S.sh.add(h.x-.22*i,h.z+.06*i,w*(1.2+i*.25),w*.8,.2/i*1.6,.005+i*.0003);S.sh.add(h.x,h.z,w*1.4,w*1.2,.4);for(const f of c.foot)S.sh.add(f.x,f.z+.03,.3*w/.5,.34*w/.5,.8*(1-clamp(f.y/.35)),.008)};
  return S}

// ============================================================ the camp: a round yard with a broken fountain and a fire
export function camp(){
  const scene=new THREE.Scene(),U=uniforms({fog:'#e8b57a',tint:'#ffe0bd',fogN:12,fogF:40}),lm=leafMat(U,'#3d5a24','#8a9a38');
  const wm=stoneMat(U,tex('wall.jpg',1),1.35),fm=stoneMat(U,tex('floor.jpg',1),1.35);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(12,48),fm);fl.rotation.x=-Math.PI/2;scene.add(fl);
  const sand=new THREE.Mesh(new THREE.CircleGeometry(3.4,48),basic('#b9845a',{transparent:true,opacity:.6,depthWrite:false}));sand.rotation.x=-Math.PI/2;sand.position.y=.003;scene.add(sand);
  const R=7;for(let i=0;i<18;i++){const a=i/18*6.283,g=new THREE.Group();scene.add(g);g.position.set(Math.sin(a)*R,0,Math.cos(a)*R);g.rotation.y=a+Math.PI;
    const h=4.2+rn(i)*2;const w=new THREE.Mesh(new THREE.BoxGeometry(2.55,h,.5),wm);w.position.y=h/2;g.add(w);put(g,box(2.6,.2,.65,'#8a7060'),0,h,0);
    leaves(lm,120,j=>{const c=Math.floor(j/10);return mat4((rn(c+i*9)-.5)*2.4+(rn(j)-.5)*.2,h-(j%10)*.16*(.5+rn(c+i)),.3+rn(j)*.08,(rn(j+1)-.5)*.6,0,(rn(j+2)-.5)*1.5,.6+rn(j+3)*.8)},g)}
  // chalk tally marks of forty years
  const chalk=canvasTex(1024,512,g=>{g.strokeStyle='rgba(250,245,230,.85)';g.lineWidth=13;g.lineCap='round';for(let r=0;r<4;r++)for(let c=0;c<6;c++){if(rn(r*9+c)>.82)continue;const x=40+c*165+rn(r*7+c)*45,y=30+r*122+rn(r+c*5)*26;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x+k*25+rn(c+k+r)*9,y+rn(k+c)*12);g.lineTo(x+k*25-8,y+70+rn(k*3+r)*16);g.stroke()}g.beginPath();g.moveTo(x-14,y+56);g.lineTo(x+98,y+14);g.stroke()}});
  for(const a of[2.6,3.14,3.7,.9,5.2]){const d=decal(2.4,1.6,chalk);d.position.set(Math.sin(a)*(R-.28),1.9,Math.cos(a)*(R-.28));d.rotation.y=a+Math.PI;scene.add(d)}
  // broken fountain
  const ft=new THREE.Group();ft.position.set(-2.4,0,-2.6);scene.add(ft);put(ft,cyl(1.15,1.25,.4,'#9a8878',{},32),0,.2,0);put(ft,cyl(.98,.98,.04,'#4a8f94',{gloss:1},32),0,.4,0);put(ft,cyl(.16,.24,.9,'#a89686'),0,.8,0);
  const cup=put(ft,cyl(.5,.16,.22,'#a89686'),.06,1.28,0);cup.rotation.z=.16;put(ft,box(.4,.16,.3,'#8d7c6e'),1.35,.08,.6,.7);
  // fire, pots, logs
  const fire=new THREE.Group();fire.position.set(.9,0,-1.2);scene.add(fire);for(let i=0;i<5;i++){const a=i*1.26,l=put(fire,cyl(.07,.07,.7,'#5a3520'),Math.sin(a)*.2,.08,Math.cos(a)*.2,a);l.rotation.z=1.45}
  const flames=[...Array(6)].map((_,i)=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.14-i*.012,.55,10),basic(['#ff5a1f','#ff8a1f','#ffc63a','#ff6a1f','#ffe27a','#ffa02a'][i]));f.position.set((rn(i)-.5)*.22,.34,(rn(i+1)-.5)*.22);fire.add(f);return f});
  const fg=glowSprite(fire,'255,140,60');fg.position.y=.5;fg.scale.setScalar(2.4);
  const pot=(x,z,s)=>{const g=new THREE.Group();put(g,inked(new THREE.SphereGeometry(.27,24,18,0,6.283,.75,2.4),toonMat('#3d3f4a',{gloss:.7}),.009),0,.24,0);const rim=put(g,inked(new THREE.TorusGeometry(.19,.035,10,28),toonMat('#55586a',{gloss:1}),.005),0,.44,0);rim.rotation.x=Math.PI/2;
    put(g,cyl(.18,.18,.02,'#d9a23a'),0,.42,0);g.scale.setScalar(s);g.position.set(x,0,z);scene.add(g);return g};
  const pots=[pot(1.7,-1.5,1),pot(2.15,-.7,.75),pot(-1.0,-2.0,.9)];
  const {sh,puffs}=common(scene),stones=stonesPool(scene);
  const riser=masonry(2.6,3,.5,[stoneMat(U,tex('floor.jpg',1),1.6),stoneMat(U,tex('wall.jpg',1),1.2)]);put(riser,box(2.75,.18,.68,'#8a8f9e',.05),0,1.55,0);scene.add(riser);
  const S={scene,U,cam:camP(),sh,puffs,stones,pots,riser,light:{tint:'#c98a86',rim:'#ffc27a',dir:[-.7,.55,.45]},bg:'linear-gradient(#7fb4d9 0%,#f2c68a 55%,#e8a868 100%)',
    reset(){sh.begin();stones.hide();riser.visible=false;puffs.puff(-9,[])},
    rise(x,z,up,ry){riser.visible=up>0;riser.position.set(x,lerp(-1.6,1.5,up),z);riser.rotation.y=ry},
    tick(t){flames.forEach((f,i)=>{const k=.8+.35*Math.sin(t*(9+i*1.7)+i*2)+.15*Math.sin(t*23+i);f.scale.set(1,k,1);f.position.y=.08+.27*k});fg.material.opacity=.55+.15*Math.sin(t*11)}};
  return S}

// ============================================================ the hanging stone bridge at sunset
export function bridge(){
  const scene=new THREE.Scene(),U=uniforms({fog:'#8a2f48',tint:'#ffb8a8',fogN:9,fogF:55}),lm=leafMat(U,'#123a2a','#3d7038');
  const wm=stoneMat(U,tex('wall.jpg',1),1.1),fm=stoneMat(U,tex('floor.jpg',1),1.7);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(1.5,.4,34),fm);deck.position.set(0,-.2,12);scene.add(deck);
  for(let i=0;i<24;i++){const z=-4+i*1.4;for(const s of[-1,1]){put(scene,cyl(.055,.07,.75,'#6a3a24'),s*.72,.36,z);const r=new Loft(toonMat('#c98a4a'),10,8,.004);r.set(bez(V(s*.72,.68,z),V(s*.72,.42,z+.7),V(s*.72,.68,z+1.4)),()=>[.022,.022],V(1,0,0),.3);scene.add(r.mesh)}}
  // the green abyss and the maze walls far below and around
  leaves(lm,2600,i=>mat4((rn(i)-.5)*40,-4.5-rn(i+1)*3,rn(i+2)*50-8,rn(i+3)*3,rn(i+4)*3,rn(i+5)*3,3+rn(i+6)*5),scene);
  for(let i=0;i<44;i++){const s=i%2?1:-1,h=4+rn(i)*8,w=new THREE.Mesh(new THREE.BoxGeometry(2+rn(i+1)*3,h,1+rn(i+2)*3),wm);w.position.set(s*(7+rn(i+3)*14),-7+h/2,rn(i+4)*55-6);scene.add(w)}
  // the far gate with the blue door, like the baker's
  const back=new THREE.Mesh(new THREE.BoxGeometry(8,9,1),wm);back.position.set(0,2,29.8);scene.add(back);
  put(scene,box(1.5,2.3,.2,'#e8d6b8'),0,1.1,29.25);put(scene,box(1.1,1.9,.2,'#2f7fd0',.05),0,.95,29.15);put(scene,ball(.07,toonMat('#ffc83d',{gloss:1})),-.35,1,29.0);
  const sun=glowSprite(scene,'255,190,110');sun.position.set(-9,5,42);sun.scale.setScalar(13);
  const {sh,puffs}=common(scene),stones=stonesPool(scene);
  const crackLight=new THREE.Group();scene.add(crackLight);{const m=basic('#ffdf9a');for(let i=0;i<7;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.06,.42),m);q.position.set(Math.sin(i*2.2)*.09,.4+i*.36,0);q.rotation.z=Math.sin(i*3.7)*.5;crackLight.add(q)}}
  const cg=glowSprite(crackLight,'255,200,120');cg.position.y=1.4;
  const S={scene,U,cam:camP(45),sh,puffs,stones,light:{tint:'#a8668a',rim:'#ffb080',dir:[-.6,.6,.35]},bg:'linear-gradient(#2a0f38 0%,#b8324a 48%,#ff8a5a 62%,#4a1f3a 80%,#0f241c 100%)',
    reset(){sh.begin();stones.hide();crackLight.visible=false;puffs.puff(-9,[])},
    light_(z,o){crackLight.visible=o>0;crackLight.position.set(.3,0,z);crackLight.scale.set(o,o,o);cg.scale.setScalar(2.6*o)}};
  return S}

