// every place. A set = {scene, cam, light, bg (css), reset(), ...props that a shot switches on}
import {THREE,V,col,clamp,lerp,toonMat,inked,ball,Loft,bez,LIGHT} from './core.js';
import {blobs,dust} from './set.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const rn=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
export const box=(w,h,d,c,r=.03,o={})=>inked(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.2,h/2.2,d/2.2)),toonMat(c,o),.009);
export const cyl=(r1,r2,h,c,o={},s=24)=>inked(new THREE.CylinderGeometry(r1,r2,h,s),toonMat(c,o),.008);
export const put=(p,m,x,y,z,ry=0)=>{m.position.set(x,y,z);m.rotation.y=ry;p.add(m);return m};
export const basic=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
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
export const uniforms=o=>({fogC:{value:col(o.fog)},glowC:{value:col(o.glow||'#000000')},tintW:{value:col(o.tint||'#ffffff')},goal:{value:999},fogN:{value:o.fogN??7},fogF:{value:o.fogF??34},time:{value:0}});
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
export const camP=(fov=40,far=300)=>new THREE.PerspectiveCamera(fov,16/9,.1,far);
export const common=(scene)=>{const sh=blobs(40),puffs=dust(60);scene.add(sh.group,puffs.group);return{sh,puffs}};
export const stonesPool=(scene,n=40)=>{const L=[...Array(n)].map((_,i)=>{const o=inked(new THREE.DodecahedronGeometry(.05+rn(i)*.09),toonMat(i%3?'#5b6a82':'#3d4a60'),.008);scene.add(o);return o});
  return{hide(){L.forEach(o=>o.visible=false)},burst(q,x0,z0,w=2){L.forEach((s,i)=>{const t=q-rn(i)*.25;if(t<0)return;s.visible=true;const vy=2.4+rn(i+3)*3.6,tt=Math.min(t,vy/6);
    s.position.set(x0+(rn(i+2)-.5)*w*2+(rn(i+5)-.5)*tt,Math.max(.05,vy*t-6*t*t),z0+(i%2?.4:-.4)+(rn(i+4)-.45)*3.4*tt);s.rotation.set(tt*9+i,tt*7,i)})}}};

// ============================================================ a maze corridor (look set by options)
export function maze(o){
  const scene=new THREE.Scene(),U=uniforms(o),W=o.W||2.1,L=70,H=o.H||10,seed=o.seed||0;
  const lm=leafMat(U,o.leaf1,o.leaf2),wm=basic('#6a6660'),fm=wm;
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
  const risers=[...Array(5)].map(()=>{const g=new THREE.Group();scene.add(g);const gl=decal(2*W,1.9,red,{blending:THREE.AdditiveBlending});gl.position.set(0,-2.4,.47);g.add(gl);const gl2=gl.clone();gl2.position.z=-.47;g.add(gl2);g.gl=[gl,gl2];return g});
  const crackM=basic('#ff6a3d'),cracks=[...Array(5)].map(()=>{const g=new THREE.Group();scene.add(g);for(let i=0;i<22;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.32+rn(i)*.25,.035),crackM);q.rotation.set(-Math.PI/2,0,(rn(i+1)-.5)*1.5);q.position.set(-W+i*(2*W/21),.006,(rn(i+2)-.5)*.3);g.add(q);
      const br=new THREE.Mesh(new THREE.PlaneGeometry(.3,.018),crackM);br.rotation.set(-Math.PI/2,0,1.57+(rn(i+3)-.5)*1.4);br.position.set(q.position.x,.007,q.position.z+(i%2?.2:-.2));g.add(br)}return g});
  // curtain walls that split apart, with warm light behind
  const doors=[...Array(3)].map(()=>{const g=new THREE.Group();scene.add(g);const halves=[-1,1].map(s=>{const h=new THREE.Group();g.add(h);
      const edge=new THREE.Mesh(new THREE.PlaneGeometry(.07,6),basic('#ffd27a'));edge.position.set(s*.03,3,.31);h.add(edge);h.edge=edge;return h});
    const gl=glowSprite(g,'255,205,120');gl.position.set(0,1.4,-.4);return{g,halves,gl}});
  // sliding slabs (shifting corridors)
  const slabs=[...Array(6)].map(()=>{const g=new THREE.Group();scene.add(g);return g});
  // the rolling wave of branches
  const wave=new THREE.Group();scene.add(wave);
  const wl=leaves(lm,1500,i=>{const a=rn(i)*6.283,y=Math.pow(rn(i+1),1.4)*2.6;return mat4((rn(i+2)-.5)*2*W,y,Math.sin(a)*.35+(rn(i+3)-.5)*.5-y*.25,rn(i+4)*3,rn(i+5)*3,rn(i+6)*3,1.1+rn(i+7)*1.2)},wave);
  const tend=[...Array(13)].map((_,i)=>{const x=(i/12-.5)*2*W*.92,h=.7+rn(i)*1.7,s=rn(i+1)<.5?-1:1,pts=[...Array(9)].map((_,j)=>{const k=j/8,a=k*k*5.5*s;return V(x+Math.sin(a)*k*.42,h*Math.sin(k*2.2)+.05,-.4+k*1.35+Math.cos(a)*k*.12)});
    const cu=new THREE.CatmullRomCurve3(pts),geo=new THREE.TubeGeometry(cu,40,.035,6);const P=geo.attributes.position;
    for(let r=0;r<=40;r++){const c=cu.getPointAt(r/40),f=1-.88*r/40;for(let q=0;q<7;q++){const v=r*7+q;P.setXYZ(v,c.x+(P.getX(v)-c.x)*f,c.y+(P.getY(v)-c.y)*f,c.z+(P.getZ(v)-c.z)*f)}}
    const m=inked(geo,toonMat('#3f5a2a'),.006);wave.add(m);leaves(lm,22,j=>{const q=cu.getPointAt(.1+j/26);return mat4(q.x+(rn(i*j+3)-.5)*.16,q.y+.05,q.z,rn(j)*3,rn(j+1)*3,rn(j+2)*3,.7+rn(j+i)*.6)},m);return m});
  const motes=leaves(lm,220,()=>mat4(0,-9,0,0,0,0,1),scene);
  const glow=glowSprite(scene),towers=[-1,1].map(()=>{const g=new THREE.Group();scene.add(g);return g});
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

// window shutters, bed and quilt added into a built room (places2.js)
export function bedroom(S){
  const sc=S.scene;
  // the window: closed shutters-in-sunlight hide the view completely until he opens it
  const wx0=1.455,wx1=3.69,wy0=1.105,wy1=3.4,half=(wx1-wx0)/2,wh=wy1-wy0,wz=-3.93,wood=toonMat('#a8663a');
  const pane=canvasTex(256,512,g=>{const r=g.createLinearGradient(0,0,256,512);r.addColorStop(0,'#fff6da');r.addColorStop(.5,'#f8ddA0');r.addColorStop(1,'#eabf76');g.fillStyle=r;g.fillRect(0,0,256,512);
    g.strokeStyle='rgba(150,90,40,.28)';g.lineWidth=6;for(let y=14;y<512;y+=30){g.beginPath();g.moveTo(8,y);g.lineTo(248,y);g.stroke()}
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(20,0);g.lineTo(90,0);g.lineTo(0,240);g.lineTo(0,150);g.fill()});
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

