// «لا تلتفت وراك» sample: 3D maze chase (0-15.4), black, rewind, bedroom. Everything is a pure function of t.
import {THREE,V,col,clamp,lerp,kf,span,kick,EZ,mix,toonMat,inked,ball,Loft,bez,LIGHT} from './core.js';
import {khttaf,reem} from './models.js';
import {face,MOUTHS} from './char.js';
import {projected,blobs,dust} from './set.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const scale=+(new URLSearchParams(location.search).get('scale')||1);
THREE.ColorManagement.enabled=false;
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setPixelRatio(scale);R.setSize(1920,1080);
const $=id=>document.getElementById(id);$('gl').appendChild(R.domElement);$('stage').style.transform=`scale(${scale})`;
const F=(e,m,b=[0,0,0,0],l=[0,0])=>face(e,m,b,l);
const rn=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const load=new THREE.LoadingManager(),TL=new THREE.TextureLoader(load);
load.onLoad=()=>document.fonts.load('900 40px Alexandria','أ').then(()=>window.ready=true);
const tex=(f,rep)=>{const t=TL.load(f);if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}return t};

// ============================================================ characters
const K=khttaf(),G=reem();

// ============================================================ maze
const W=2.1,chase=new THREE.Scene(),ccam=new THREE.PerspectiveCamera(40,16/9,.1,300);
const FOG=`uniform vec3 fogC;uniform float goal;vec3 fog(vec3 c,vec3 w){float d=length(w-cameraPosition);
 c=mix(c,fogC,smoothstep(7.,34.,d));c+=vec3(.75,.85,1.)*smoothstep(16.,2.,goal-w.z)*.55;return c;}`;
const U={fogC:{value:col('#131c38')},goal:{value:40},time:{value:0}};
const stoneMat=(t,rx,ry,k=1,side=THREE.FrontSide)=>new THREE.ShaderMaterial({side,uniforms:{...U,map:{value:t},rep:{value:new THREE.Vector2(rx,ry)},k:{value:k}},
  vertexShader:`varying vec2 u;varying vec3 w;varying vec3 n;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:FOG+`uniform sampler2D map;uniform vec2 rep;uniform float k;varying vec2 u;varying vec3 w,n;void main(){
   vec2 q=abs(n.y)>.5?vec2(w.x,w.z)/3.2:abs(n.x)>.5?vec2(w.z/5.2,w.y/3.):vec2(w.x/5.2,w.y/3.);vec3 c=texture2D(map,q).rgb*k;
   if(abs(n.y)<.5)c*=mix(.55,1.12,smoothstep(0.,2.2,w.y))*mix(1.,.5,smoothstep(3.5,9.,w.y));
   else c*=mix(.6,1.1,smoothstep(2.1,1.,abs(w.x)));
   gl_FragColor=vec4(fog(c,w),1.);}`});
const wallT=tex('wall.jpg',1),floorT=tex('floor.jpg',1);
const plane=(w,h,m,x,y,z,rx=0,ry=0,p=chase)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.frustumCulled=false;p.add(o);return o};
plane(2*W+.2,160,stoneMat(floorT,1,1,1.05),0,0,50,-Math.PI/2);
const walls=[-1,1].map(s=>plane(160,10,stoneMat(wallT,1,1,1.05),s*W,5,50,0,-s*Math.PI/2));
// ivy leaves in true 3D: one leaf shape, instanced, swaying
const leafGeo=(()=>{const s=new THREE.Shape();s.moveTo(0,.12);s.bezierCurveTo(.13,.13,.12,-.02,0,-.13);s.bezierCurveTo(-.12,-.02,-.13,.13,0,.12);return new THREE.ShapeGeometry(s,6)})();
const leafMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,
  vertexShader:`uniform float time;varying vec3 w;varying vec3 n;varying float h;varying vec2 l;void main(){vec3 q=position;l=position.xy;vec4 p=modelMatrix*instanceMatrix*vec4(q,1.);
   float ph=instanceMatrix[3].z*1.7+instanceMatrix[3].y*2.3;p.x+=sin(time*3.1+ph)*.025*(.5-q.y*3.);p.y+=sin(time*2.3+ph*1.3)*.012;w=p.xyz;h=fract(ph*.37);
   n=normalize(mat3(modelMatrix*instanceMatrix)*vec3(0.,0.,1.));gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:FOG+`varying vec3 w,n;varying float h;varying vec2 l;void main(){vec3 c=mix(vec3(.09,.28,.17),vec3(.30,.54,.22),h);
   float d=abs(dot(n,normalize(vec3(.2,.7,.6))));c*=.62+.55*step(.45,d);c*=1.-.35*smoothstep(.012,.0,abs(l.x));
   c*=mix(.65,1.,smoothstep(0.,1.5,w.y));gl_FragColor=vec4(fog(c,w),1.);}`});
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
const inst=(n,f,p=chase)=>{const m=new THREE.InstancedMesh(leafGeo,leafMat,n);m.frustumCulled=false;for(let i=0;i<n;i++)m.setMatrixAt(i,f(i));p.add(m);return m};
const put=(x,y,z,rx,ry,rz,s)=>M4.compose(V(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),V(s,s,s)).clone();
const ivy=[-1,1].map(s=>inst(2600,i=>{const c=Math.floor(i/13),j=i%13,z=-12+rn(c+s*7)*62,top=1+rn(c*3+s)*6.5,y=top-j*.15-rn(i)*.1;
  return put(s*(W-.05-rn(i*5)*.16),y,z+Math.sin(j*.9+c)*.16+(rn(i*3)-.5)*.2,(rn(i*7)-.5)*.5,-s*Math.PI/2+(rn(i*9)-.5)*.9,(rn(i*11)-.5)*1.1,.75+rn(i*13)*.7)}));
const vineMat=toonMat('#4d3d24');
const vines=[-1,1].map(s=>{const g=new THREE.Group();chase.add(g);for(let i=0;i<16;i++){const z=-8+i*3.6+rn(i+s)*2,pts=[...Array(7)].map((_,j)=>V(s*(W-.07),j*1.2,z+Math.sin(j*1.9+i)*.35));
  g.add(inked(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.05+rn(i)*.04,7),vineMat,.008))}return g});
// the light ahead and the two towers closing on it
const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,8,128,128,128);
  r.addColorStop(0,'rgba(255,255,250,1)');r.addColorStop(.35,'rgba(200,230,255,.7)');r.addColorStop(1,'rgba(160,200,255,0)');g.fillStyle=r;g.fillRect(0,0,256,256);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false,transparent:true}));chase.add(s);return s})();
const towers=[-1,1].map(s=>{const b=new THREE.Mesh(new THREE.BoxGeometry(W,14,1.4),stoneMat(wallT,1,1,.72));chase.add(b);return b});
// the wall that rises between them
const rise=new THREE.Group();chase.add(rise);
{const b=new THREE.Mesh(new THREE.BoxGeometry(2*W,3.4,.7),stoneMat(floorT,1,1,1.5));b.position.y=-1.7;rise.add(b);
 const cap=inked(new RoundedBoxGeometry(2*W,.22,.86,2,.05),toonMat('#56647a'),.012);rise.add(cap);cap.position.y=.08;
 rise.add(inst(90,i=>put((rn(i)-.5)*2*W,.1-Math.pow(rn(i+1),1.6)*2.2,(i%2?1:-1)*(.37+rn(i+2)*.08),(rn(i+3)-.5)*.6,(rn(i+4)-.5)*.8,(rn(i+5)-.5)*1.4,.8+rn(i+6)*.6),rise))}
const redGlow=(()=>{const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),r=g.createLinearGradient(0,128,0,0);
  r.addColorStop(0,'rgba(255,110,60,1)');r.addColorStop(.25,'rgba(255,50,40,.55)');r.addColorStop(1,'rgba(255,30,40,0)');g.fillStyle=r;g.fillRect(0,0,4,128);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2*W,1.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));chase.add(m);return m})();
const crack=new THREE.Group();chase.add(crack);
{const m=new THREE.MeshBasicMaterial({color:'#ff6a3d'});for(let i=0;i<22;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.32+rn(i)*.25,.035),m);q.rotation.set(-Math.PI/2,0,(rn(i+1)-.5)*1.5);q.position.set(-W+i*(2*W/21),.006,(rn(i+2)-.5)*.3);crack.add(q);
  const br=new THREE.Mesh(new THREE.PlaneGeometry(.3,.018),m);br.rotation.set(-Math.PI/2,0,1.57+(rn(i+3)-.5)*1.4);br.position.set(q.position.x,.007,q.position.z+(i%2?.2:-.2));crack.add(br)}}
const stones=[...Array(34)].map((_,i)=>{const o=inked(new THREE.DodecahedronGeometry(.05+rn(i)*.09),toonMat(i%3?'#5b6a82':'#3d4a60'),.008);chase.add(o);return o});
// the wave of branches rolling behind
const wave=new THREE.Group();chase.add(wave);
const waveLeaf=inst(1500,i=>{const a=rn(i)*6.283,y=Math.pow(rn(i+1),1.4)*2.6;return put((rn(i+2)-.5)*2*W,y,Math.sin(a)*.35+(rn(i+3)-.5)*.5-y*.25,rn(i+4)*3,rn(i+5)*3,rn(i+6)*3,1.1+rn(i+7)*1.2)},wave);
const tendrils=[...Array(13)].map((_,i)=>{const x=(i/12-.5)*2*W*.92,h=.7+rn(i)*1.7,s=rn(i+1)<.5?-1:1,pts=[...Array(9)].map((_,j)=>{const k=j/8,a=k*k*5.5*s;return V(x+Math.sin(a)*k*.42,h*Math.sin(k*2.2)+.05,-.4+k*1.35+Math.cos(a)*k*.12)});
  const cu=new THREE.CatmullRomCurve3(pts),geo=new THREE.TubeGeometry(cu,48,.045,7);
  // taper the tube to a point
  const P=geo.attributes.position;for(let r=0;r<=48;r++){const c=cu.getPointAt(r/48),f=1-.88*r/48;for(let q=0;q<8;q++){const v=r*8+q;P.setXYZ(v,c.x+(P.getX(v)-c.x)*f,c.y+(P.getY(v)-c.y)*f,c.z+(P.getZ(v)-c.z)*f)}}
  const m=inked(geo,toonMat('#3f5a2a'),.008);wave.add(m);const lv=inst(16,j=>{const q=cu.getPointAt(.15+j/20);return put(q.x+(rn(i*j+3)-.5)*.14,q.y+.05,q.z,rn(j)*3,rn(j+1)*3,rn(j+2)*3,.9+rn(j+i)*.5)},m);return m});
const motes=inst(260,i=>put(0,-9,0,0,0,0,1));
const csh=blobs(20),puffs=dust(60);chase.add(csh.group,puffs.group);

// ============================================================ bedroom (projected picture + 3D actors)
const room=new THREE.Scene(),rcam=new THREE.PerspectiveCamera(2*Math.atan(540/1890)*180/Math.PI,16/9,.5,60);rcam.position.set(0,1.074,7);
const view=(cx,cy,s)=>{cx=clamp(cx,960/s,1920-960/s);cy=clamp(cy,540/s,1080-540/s);rcam.setViewOffset(1920,1080,cx-960/s,cy+20-540/s,1920/s,1080/s);LIGHT.zoom.value=s};
const bedT=tex('bedv.jpg');
plane(14,9,projected(bedT),0,3,-4,0,0,room);plane(14,9,projected(bedT),0,0,.5,-Math.PI/2,0,room);
const wood=toonMat('#9a5a2e'),wz=-3.93,wx0=1.45,wx1=3.68,wy0=1.11,wy1=3.37,half=(wx1-wx0)/2,wh=wy1-wy0;
const glass=new THREE.MeshBasicMaterial({color:'#e8f0ee',transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false});
const sash=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s<0?wx0:wx1,wy0,wz);room.add(g);const c=-s*half/2;
  const bar=(w,h,x,y)=>{const b=inked(new THREE.BoxGeometry(w,h,.06),wood,.006);b.position.set(x,y,0);g.add(b)};
  bar(half,.09,c,.045);bar(half,.09,c,wh-.045);bar(.08,wh,c-half/2+.04,wh/2);bar(.08,wh,c+half/2-.04,wh/2);bar(half,.045,c,wh*.62);bar(.045,wh,c,wh/2);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(half-.1,wh-.1),glass);p.position.set(c,wh/2,-.01);g.add(p);
  const k=ball(.045,toonMat('#ffc83d',{gloss:1}));k.position.set(-s*(half-.1),wh*.42,.06);g.add(k);return g});
const rsh=blobs(16);room.add(rsh.group);
// phone
const phone=new THREE.Group();{const b=inked(new RoundedBoxGeometry(.14,.25,.025,2,.012),toonMat('#2a2f45',{gloss:.5}),.006),s=new THREE.Mesh(new THREE.PlaneGeometry(.11,.21),new THREE.MeshBasicMaterial({color:'#9fd8ff'}));s.position.z=-.014;s.rotation.y=Math.PI;phone.add(b,s)}
// kite
const kite=new THREE.Group();
{const sh=new THREE.Shape();sh.moveTo(0,.34);sh.lineTo(.23,.08);sh.lineTo(0,-.3);sh.lineTo(-.23,.08);sh.lineTo(0,.34);
 kite.add(inked(new THREE.ExtrudeGeometry(sh,{depth:.018,bevelEnabled:false}),toonMat('#ffd21f'),.009));
 for(const[w,h,y]of[[.012,.62,.02],[.45,.012,.08]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.008),toonMat('#a3601a'));b.position.set(0,y,.022);kite.add(b)}}
const tail=new Loft(toonMat('#c98a1a'),18,8,.003),bows=[0,1,2].map(i=>inked(new THREE.OctahedronGeometry(.045),toonMat(['#e2485f','#2f9dff','#e2485f'][i]),.005));
const kiteG=new THREE.Group();kiteG.add(kite,tail.mesh,...bows);
const flyKite=(t,x,y,z,rz,ry=0)=>{kite.position.set(x,y,z);kite.rotation.set(0,ry,rz);const b=V(0,-.3,0).applyEuler(kite.rotation).add(V(x,y,z));
  const pt=k=>V(b.x-Math.sin(rz)*-k*.1+Math.sin(t*7-k*5)*.09*k,b.y-k*.5,b.z);tail.set(pt,()=>[.007,.007],V(0,0,1));bows.forEach((o,i)=>{o.position.copy(pt((i+1)/3));o.scale.set(1.4,.7,.6)})};

// ============================================================ performance
const blink=(f,t,at)=>{for(const a of at){const k=(t-a)/.16;if(k>0&&k<1){const s=Math.sin(k*Math.PI);f.eyes=[...f.eyes];f.eyes[1]=lerp(f.eyes[1],.012,s);f.eyes[2]=lerp(f.eyes[2],0,s)}}return f};
const talk=(f,t,list)=>{for(const[a,b]of list)if(t>a&&t<b){const seq=['talkA','talkE','talkO','talkE','talkA','closed'],n=(t-a)*10,i=Math.floor(n);f.mouth=mix(MOUTHS[seq[i%6]],MOUTHS[seq[(i+1)%6]],clamp((n-i)*2-.5))}return f};
const base={x:0,y:0,z:0,yaw:0,hip:.565,sway:0,push:0,lean:0,side:0,twist:0,head:[0,0,0],squash:0,knees:.18,wL:[-.1,0,0,-.12],wR:[.1,0,0,.12],hL:[-.23,-.37,.03],hR:[.23,-.37,.03],curl:[.4,.4],tip:[0,0],spread:.6,face:F('open','closed')};
// running: the planted foot is fixed in the world while the body passes over it, so it cannot slide.
// d = distance travelled along +z, S = length of one step, st = share of the cycle a foot is down
const runFeet=(d,S,x,lift,st=.36)=>{const C=2*S,lead=st*C/2,tip=[0,0];const w=[0,1].map(i=>{const ph=d/C+i*.5,u=ph-Math.floor(ph),d0=d-u*C,sd=i?1:-1;
    if(u<st)return[x+sd*.09,0,d0+lead,sd*.08];const k=(u-st)/(1-st),e=.5-.5*Math.cos(Math.PI*k);tip[i]=Math.sin(k*Math.PI)*.9-.25*span(k,.75,1);
    return[x+sd*.09,Math.sin(Math.PI*Math.pow(k,.8))*lift,d0+lead+e*C,sd*.08]});return{wL:w[0],wR:w[1],tip,ph:d/C}};
const runner=(d,o)=>{const S=o.S,f=runFeet(d,S,o.x||0,o.lift,.36),a=f.ph*6.283,bob=Math.abs(Math.sin((f.ph*2)*Math.PI+.9));
  const sw=Math.sin(a-.6);
  return{...base,x:o.x||0,z:d,hip:o.hip+bob*.055,lean:o.lean,twist:sw*.16,side:Math.sin(a)*.04,head:[-sw*.12,-o.lean*.55+bob*.03,0],wL:f.wL,wR:f.wR,tip:f.tip,knees:.1,
    hL:[-o.sw,-.22+Math.max(0,sw)*.14,.05+sw*.27],hR:[o.sw,-.22+Math.max(0,-sw)*.14,.05-sw*.27],eL:[-.5,-.3,-1],eR:[.5,-.3,-1],curl:[.85,.85],squash:(bob-.6)*.035}};
const dist=t=>t<12.75?3.1*t:3.1*12.75+1.5*(t-12.75)+.35*(1-Math.exp(-(t-12.75)*4));
const ZW=dist(12.35)-1.7;
const kRun=t=>{const p=runner(dist(t),{S:.62,lift:.3,hip:.5,lean:.34,sw:.25});
  p.face=kf(t,[[0,F('wide','grit',[-.3,.7,-.3,.7])],[3.9,F('wide','grit',[-.3,.7,-.3,.7])],[4.15,F('open','open',[.2,.8,.2,.8])],[5.6,F('open','grit',[-.5,-.6,-.5,-.6])],[8.9,F('open','grit',[-.5,-.6,-.5,-.6])],
    [9.15,F('wide','o',[.8,.7,.8,.7])],[10.8,F('open','frown',[.2,.8,.2,.8])],[12.25,F('open','frown',[.2,.8,.2,.8])],[12.45,F('wide','shout',[1.2,.4,1.2,.4]),'snap'],[13.2,F('wide','open',[1,.6,1,.6])],[13.7,F('open','frown',[.2,.7,.5,.2])],[15.5,F('open','frown',[.2,.7,.8,0])]]);
  // the glance: eyes first, then neck and shoulders, almost all the way
  const g=kf(t,[[9.0,0],[9.3,.22,'out'],[9.8,.12],[10.9,0],[11.35,.4],[11.9,.75],[12.25,.9],[12.55,.15,'snap'],[13.6,0],[13.95,.3],[14.5,.36],[14.75,0,'back'],[15.5,0]]);
  p.head=[lerp(p.head[0],-1.5,g),p.head[1]+.05*g,p.head[2]-.12*g];p.twist=lerp(p.twist,-.5,g);
  p.face.look=[kf(t,[[10.85,0],[11.1,-1],[12.5,-1],[13.6,0],[13.85,-1],[14.55,-1],[14.75,0],[15.05,.0],[15.4,-.9]]),0];
  blink(p.face,t,[1.5,6.4,14.9]);return p};
const reemZ=t=>Math.min(dist(t)-3.6,ZW-.9);
const rRun=t=>{const z=reemZ(t),p=runner(z,{S:.42,lift:.12,hip:.35,lean:.2,sw:.17,x:-.35});
  const k=span(t,8.75,9.1)*(1-span(t,10.9,11.3));p.hR=[lerp(p.hR[0],.1,k),lerp(p.hR[1],.04,k),lerp(p.hR[2],.4,k)];p.curl=[.8,.8*(1-k)];p.spread=1;p.head[1]-=.12*k;
  p.face=talk(F('wide','open',[.5,.9,.5,.9]),t,[[8.9,10.15]]);if(t<8.9||t>10.15)p.face.mouth=[...MOUTHS.open];blink(p.face,t,[7.9]);return p};

const stand=(x,z,yaw,o={})=>{const c=Math.cos(yaw),s=Math.sin(yaw),ft=(sd,fw=0)=>[x+c*.1*sd+s*fw,0,z-s*.1*sd+c*fw,yaw+sd*.14];return{...base,x,z,yaw,wL:ft(-1),wR:ft(1),...o}};
// --- Khttaf in the room
const lying=t=>{ // dozed off on the floor, back against the bed, legs out
  const br=Math.sin(t*2.6),w=span(t,21.05,21.3,'back'),x=-1.85,z=-.62,yaw=.75,c=Math.cos(yaw),sn=Math.sin(yaw);
  const ft=(sd,fw,o)=>[x+c*.13*sd+sn*fw,0,z-sn*.13*sd+c*fw,yaw+o];
  const p={...base,x,z,yaw,hip:.15+br*.006,lean:lerp(-.34,-.12,w),knees:.5,wL:ft(-1,.46,-.25),wR:ft(1,.42,.3),tip:[-.7,-.7],
    hL:[-.27,-.33,.06],hR:[.27,-.33,.06],curl:[.2,.2],head:[lerp(.1,-.1,w),lerp(.22+br*.04,-.12,w),lerp(.42+br*.02,0,w)],squash:br*.018+kick(t,21.05,.1,2.6,5),
    face:t<21.05?F('shut','o',[.1,.2,.1,.2]):t<21.6?F('wide','o',[1,.4,1,.4],[1,0]):F('half','frown',[-.4,.2,.6,0],[1,0])};
  p.hL=mix(p.hL,[-.36,-.12,.14],w*(1-span(t,21.8,22.3)));p.hR=mix(p.hR,[.36,-.05,.18],w*(1-span(t,21.8,22.3)));return p};
const sitting=t=>{const x=-1.62,z=-.72,br=Math.sin(t*2.2)*.006;
  // sleeve pulled by Reem: the arm and shoulders give, the head does not move
  const pull=span(t,27.6,27.9,'out')*(1-span(t,29.0,29.4))*(1+.35*Math.sin((t-27.8)*14));
  const sway=span(t,23.5,23.9);
  const p={...base,x,z,yaw:.62,hip:.4+br,lean:.14,twist:0,side:pull*.05,knees:.1,wL:[x+.12,0,z+.4,.45],wR:[x+.34,0,z+.22,.75],
    hL:[-.07-pull*.12,-.15-br,.3],hR:[.09,-.16,.3],curl:[.55,.55],head:[0,.3,.04],eL:[-.9,-.5,-.2],eR:[.9,-.5,-.2]};
  p.face=talk(F('half','smirk',[-.3,0,-.3,0],[0,-.7]),t,[[26.45,27.05]]);
  if(t>26.45&&t<27.05)p.face.eyes=F('half').eyes;
  // scrolling thumb
  p.hR[1]+=Math.max(0,Math.sin(t*5.5))*.012;
  // 29.2: flips the phone without looking away
  const up=span(t,32.35,32.6,'back');if(up>0){p.head=[lerp(0,.22,up),lerp(.3,-.14,up),0];p.lean=lerp(.12,-.06,up);p.twist=.08*up;
    p.face=mix(F('half','smirk',[-.3,0,-.3,0],[0,-.7]),F('wide','o',[1,.5,1,.5],[.6,.2]),up);p.hR=[.3,-.3,.15];p.squash=kick(t,32.45,.09,2.5,5)}
  blink(p.face,t,[24.4,28.4,30.7]);return p};
const walkW=t=>{ // gets up and hurries to the window
  const a=V(-.35,0,-1.0),b=V(2.25,0,-3.25),k=span(t,33.15,34.25,'io'),p=a.clone().lerp(b,k),dir=b.clone().sub(a),yaw=Math.atan2(dir.x,dir.z),D=dir.length()*k;
  const S=.42,f=runFeet(D,S,0,.14,.55),c=Math.cos(yaw),s=Math.sin(yaw),w=q=>[a.x+c*q[0]+s*q[2],q[1],a.z-s*q[0]+c*q[2],yaw+q[3]];
  const ph=f.ph*6.283,go=Math.sin(Math.PI*clamp(k*1.08));
  const turn=span(t,34.15,34.5),o=span(t,34.35,34.75,'back'),yy=lerp(yaw,Math.PI-.12,turn);
  const r={...base,x:p.x,z:p.z,yaw:yy,hip:.565-go*.04+Math.abs(Math.sin(ph))*.025,lean:.16*go,wL:w(f.wL),wR:w(f.wR),tip:f.tip,
    hL:[-.25,-.33,Math.sin(ph)*.2*go],hR:[.25,-.33,-Math.sin(ph)*.2*go],head:[0,0,0],face:F('wide','o',[1,.5,1,.5])};
  if(t>34.25){const st=stand(b.x,b.z,yy);r.wL=mix(r.wL,st.wL,turn);r.wR=mix(r.wR,st.wR,turn);r.tip=[0,0]}
  // push the two sashes open, then the arms stay wide and the head takes it in
  r.hL=mix(r.hL,[-.42,.12,.2],o);r.hR=mix(r.hR,[.42,.12,.2],o);r.curl=[.1,.1];
  // wheels round to the viewer, hands to his cheeks, jaw drops
  const back=span(t,35.05,35.6,'io');r.yaw=lerp(yy,Math.PI*2-.3,back);
  if(back>0){const st=stand(b.x,b.z,r.yaw);r.wL=st.wL;r.wR=st.wR;r.wL[1]=r.wR[1]=Math.sin(back*Math.PI)*.07;r.hip+=Math.sin(back*Math.PI)*.05;r.tip=[0,0]}
  r.head=[kf(t,[[35.0,0],[35.25,-.7],[35.6,.15,'back'],[36.5,0]]),-.12*o*(1-back),.08*back];
  const amaze=span(t,35.5,35.9,'back');r.hL=mix(r.hL,[-.3,.16,.22],amaze);r.hR=mix(r.hR,[.3,.16,.22],amaze);
  r.lean+=kf(t,[[34.5,0],[34.8,.1],[35.2,-.1,'back']]);
  r.face=kf(t,[[34.5,F('open','closed')],[34.9,F('wide','o',[1,.6,1,.6]),'back'],[35.6,F('wide','shout',[1.2,.6,1.2,.6])],[36.5,F('wide','shout',[1.2,.6,1.2,.6])]]);return r};
// --- Reem in the room
const reemRoom=t=>{
  if(t<23.4){ // runs in, hops twice waving the kite
    const inK=span(t,19.9,20.6,'out'),x=lerp(1.7,-.55,inK),z=-.45;
    const hop=t>20.6&&t<23?Math.abs(Math.sin((t-20.6)*6.2))*.16:0,run=t<20.6?Math.abs(Math.sin(t*18))*.07:0;
    const p=stand(x,z,-1.05,{y:0,hip:.4-(hop<.04&&t>20.6?.04:0),lean:.1,head:[.35,-.12,.1*Math.sin(t*6.2)]});
    p.y=hop+run;p.wL[1]+=hop+run*1.5;p.wR[1]+=hop+Math.abs(Math.cos(t*18))*.08*(t<20.6);p.squash=hop<.03?-.05:.03;
    p.hR=[.3,.14+Math.sin(t*9)*.07,.16];p.hL=[-.24,-.05+Math.sin(t*9+2)*.08,.2];p.curl=[0,.9];p.spread=1;
    p.face=talk(F('happy','grin',[.6,0,.6,0]),t,[[20.6,21.6],[22.0,22.9]]);return p}
  const point=span(t,23.75,24.05,'back')*(1-span(t,25.3,25.6)),pull=span(t,27.55,27.85)*(1-span(t,29.0,29.4)),yank=pull*Math.sin((t-27.8)*14)*.5,droop=span(t,29.1,29.7);
  const p=stand(-.9,-.55,-1.25,{hip:.4-pull*.04,lean:.14-pull*.3-yank*.06+droop*.12,head:[.15+point*.5,-.12+droop*.42,.05]});
  p.hR=mix([.18,-.22,.06],[.3,.1,-.28],point);p.hL=mix([-.16,-.2,.1],[-.02,-.08,.33],Math.max(pull,span(t,23.4,23.7)*(1-point)*.7));p.curl=[.9,point>.5?.1:.9];
  p.hL[2]-=yank*.07;p.point=[0,point>.5?1:0];
  p.face=t<25.6?talk(F('wide','open',[.7,.5,.7,.5]),t,[[23.5,25.35]]):t<29.1?F('open','frown',[.3,.9,.3,.9]):F('sad','frown',[.2,1,.2,1]);
  if(t>=23.4&&(t<23.5||t>25.35)&&t<25.6)p.face.mouth=[...MOUTHS.open];
  blink(p.face,t,[26.2,28.6,30.2]);return p};

// hair, hood, braid and skirt trail behind: where the body was a moment ago minus where it is
const approx=p=>V(p.x+Math.sin(p.yaw)*p.lean*.35+Math.cos(p.yaw)*(p.side*.3+p.head[0]*.08),p.hip+(p.y||0),p.z+Math.cos(p.yaw)*p.lean*.35-Math.sin(p.yaw)*p.head[0]*.08);
const trail=(fn,t,wind=0)=>{const p=fn(t),d=approx(fn(Math.max(0,t-.09))).sub(approx(p)).multiplyScalar(.3);d.y*=1.5;if(d.length()>.05)d.setLength(.05);
  // sway is in head/world space
  d.z-=wind*(.6+.4*Math.sin(t*23));d.y+=wind*.4*Math.sin(t*19);p.sway3=d;p.hood=wind?.5+.4*Math.sin(t*17):0;return p};
const actor=(ch,scene,fn,t,wind)=>{if(ch.group.parent!==scene)scene.add(ch.group);ch.group.visible=true;ch.group.position.set(0,0,0);ch.group.rotation.set(0,0,0);ch.set(trail(fn,t,wind))};
const shade=(sh,c,w)=>{const h=c.f.hip;sh.add(h.x+.04,h.z,w*1.6,w*1.4,.5);for(const f of c.foot)sh.add(f.x,f.z+.03,.3*w/.5,.38*w/.5,.75*(1-clamp(f.y/.35)),.006)};

// ============================================================ 2D words
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const txt=(x,y,s,sz,f,st=16,sc='#150d1e',ex='')=>`<text x="${x}" y="${y}" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="${sz}" fill="${f}" stroke="${sc}" stroke-width="${st}" paint-order="stroke" stroke-linejoin="round" ${ex}>${s}</text>`;
const grp=(x,y,s,inner,r=0,op=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${Array.isArray(s)?s.join(' '):s})" opacity="${op}">${inner}</g>`;
const rect=(f,op)=>`<rect width="1920" height="1080" fill="${f}" opacity="${op}"/>`;
const counter=t=>{// appears at 20 as the narrator says «عشرين خطوة», then falls
  const u=Math.max(0,t-6.5)*1.9,n=Math.max(3,20-Math.floor(u)),pop=1+.28*Math.max(0,1-(u%1)/.35)*(u>0&&n>3),inx=EZ.back(clamp((t-5.9)/.35));
  if(t<5.9)return'';return grp(210,lerp(-220,165,inx),pop,`<path d="M-120 -95 h240 l26 40 v130 l-26 40 h-240 l-26 -40 v-130z" fill="#1b2338" stroke="#d9e6ff" stroke-width="7" opacity=".92"/>`+txt(0,38,AR(n),140,n<=5?'#ff5a4d':'#ffffff',12)+txt(0,92,'خطوة',44,'#ffd23f',8),-4)};
const shout=(t)=>{if(t<0||t>1.7)return'';const k=clamp(t/.16),s=t<.16?lerp(3,1,EZ.in(k)):1+kick(t,.16,.16,4,7),out=clamp((t-1.4)/.3),j=t>.16?Math.sin(t*70)*6*Math.max(0,1-(t-.16)*1.6):0;
  return grp(1480+j,300-out*90,s,txt(9,13,'اركض!',230,'#7a0f22',30,'#7a0f22')+txt(0,0,'اركض!',230,'#ffe14a',24,'#2a0710'),-8,(1-out)*k)};
const lines=(t,op,cx=960,cy=540)=>{let s='';for(let i=0;i<36;i++){const a=rn(i+Math.floor(t*20))*6.283,r=640+rn(i*3+Math.floor(t*20))*400,l=120+rn(i*7)*300;s+=`<path d="M${cx+Math.cos(a)*r*1.4} ${cy+Math.sin(a)*r*.85} l${Math.cos(a)*l*1.4} ${Math.sin(a)*l*.85}" stroke="#dfeaff" stroke-width="${2+rn(i*5)*5}" opacity="${op*(.3+rn(i*9)*.6)}"/>`}return s};
const clock=t=>{const k=EZ.back(clamp(t/.3)),a=-t*t*900-t*300;let s=`<circle r="260" fill="#f4ead2" fill-opacity=".9" stroke="#2a1a12" stroke-width="22"/>`;
  for(let i=0;i<12;i++)s+=`<path d="M0 -225 v40" stroke="#2a1a12" stroke-width="12" transform="rotate(${i*30})"/>`;
  s+=`<path d="M0 20 V-130" stroke="#2a1a12" stroke-width="26" stroke-linecap="round" transform="rotate(${a/12})"/><path d="M0 24 V-205" stroke="#c2263a" stroke-width="14" stroke-linecap="round" transform="rotate(${a})"/><circle r="22" fill="#2a1a12"/>`;
  return grp(960,540,k,s)};
const zzz=(t,x,y)=>{let s='';for(let i=0;i<3;i++){const u=(t*.7+i/3)%1;s+=txt(x+u*110+Math.sin(u*6)*18,y-u*170,'z',40+u*55,'#fff3c4',10,'#6a4a1a',`opacity="${Math.sin(u*Math.PI)}"`)}return s};
const word=(t,x,y,s,sz,rot)=>{if(t<0)return'';const k=EZ.back(clamp(t/.22));return grp(x,y+Math.sin(t*3)*5,.3+.7*k,`<path d="M-215 -105 q215 -45 430 0 q45 85 0 160 q-215 45 -430 0 q-45 -80 0 -160z" fill="#fffaf0" stroke="#2a1a24" stroke-width="9"/>`+txt(0,38,s,sz,'#3a2140',0),rot,clamp(t/.08))};
// how many times «بعدين» has been said
const tally=t=>{if(t<0)return'';const n=Math.max(1,Math.round(1000*EZ.out(clamp(t/1.7)))),done=t>1.7,pop=done?1+kick(t,1.7,.22,3,6):1,k=EZ.back(clamp(t/.3));
  let s=`<rect x="-290" y="-170" width="580" height="350" rx="44" fill="#fff4d6" stroke="#3a2140" stroke-width="12"/>`+txt(0,-66,'«بعدين»',92,'#c2263a',10,'#fff')+txt(0,100,AR(n),done?170:150,'#3a2140',10,'#ffd23f')+txt(0,158,'مرة',48,'#6a4a70',0);
  return grp(1440,330,k*pop,s,3)};

// ============================================================ shots
const cpos=(p,l,fov=40,roll=0)=>{ccam.fov=fov;ccam.updateProjectionMatrix();ccam.position.set(...p);ccam.lookAt(...l);ccam.rotateZ(roll);LIGHT.zoom.value=1};
const rel=(k,a)=>[a[0],a[1],a[2]+k];
function mazeFrame(t,forced){
  const kz=dist(t),rz=reemZ(t);U.time.value=t;U.goal.value=kz+24;
  LIGHT.tint.value.set('#7f86c9');LIGHT.rim.value.set('#d6e6ff');LIGHT.dir.value.set(-.4,.7,.6).normalize();
  const n=forced??[2,4,5.6,7.2,8.9,10.8,12.2,13.8,99].findIndex(v=>t<v),u=(a,b)=>span(t,a,b,'lin');
  let hideL=false,hideR=false,hideWave=false;const sh=[1,2,3].reduce((a,i)=>a,0);
  if(n==0){const k=u(0,2);cpos(rel(kz,[.5-k*.3,.5+k*.15,3.9-k*.7]),rel(kz,[0,.92,0]),40,.03-k*.03)}
  if(n==1){const k=u(2,4);hideL=true;cpos(rel(kz,[-4.3+k*.4,1.0+k*.2,1.1-k*.9]),rel(kz,[0,.95,.35]),38)}
  if(n==2){const k=u(4,5.6);cpos(rel(kz,[.75-k*.3,2.2-k*.35,-3.4+k*.6]),rel(kz,[0,.75,3]),46)}
  if(n==3){const k=u(5.6,7.2);cpos(rel(kz,[-1.35+k*.3,.22+k*.1,1.9-k*.1]),rel(kz,[0,.62,-.1]),44,-.09+k*.05)}
  if(n==4){const k=u(7.2,8.9);cpos(rel(kz,[1.25-k*.25,1.65,2.5+k*.2]),rel(kz,[-.4,.72,-2.6]),38-k*5)}
  if(n==5){const k=u(8.9,10.8);cpos([.35-k*.35,.9,rz+2.45-k*.6],[-.35,.76,rz],36,.04)}
  if(n==6){const k=u(10.8,12.2);cpos(rel(kz,[-1.35+k*.2,1.25,2.45-k*.45]),rel(kz,[0,1.07,0]),34,-.03*k)}
  if(n==7){const k=u(12.2,13.8);cpos([1.55-k*.25,1.75-k*.25,ZW+6.6-k*.2],[-.35,1.05,ZW],38,.04-k*.04)}
  if(n==8){const k=u(13.8,15.4);cpos(rel(kz,[.28-k*.28,1.18,2.75-k*.55]),rel(kz,[0,1.19,0]),30)}
  // shake on the big hits
  for(const[at,A]of[[.45,.05],[12.4,.16],[13.05,.12]]){ccam.position.x+=kick(t,at,A,13,8);ccam.position.y+=kick(t,at+.02,A,11,8)}
  ccam.position.y+=Math.abs(Math.sin(dist(t)/.62*Math.PI))*.014;
  walls[0].visible=ivy[0].visible=vines[0].visible=!hideL;walls[1].visible=ivy[1].visible=vines[1].visible=!hideR;
  csh.begin();
  actor(K,chase,kRun,t,.035);shade(csh,K,.5);
  G.group.visible=false;if(t>6.5){actor(G,chase,rRun,t,.028);shade(csh,G,.36)}
  glow.position.set(0,2.6,kz+23);glow.scale.setScalar(9+Math.sin(t*5)*.4);
  const gap=lerp(1.9,.55,span(t,3.5,9.5));towers.forEach((b,i)=>b.position.set((i?1:-1)*(W/2+gap/2),7,kz+19));
  const up=t<12.35?0:span(t,12.35,13.05,'back');rise.position.set(0,lerp(-.35,3.0,up),ZW);rise.visible=t>12.3;
  rise.position.x=(t<13.05?Math.sin(t*90)*.02:0)+kick(t,13.05,.06,14,9);
  redGlow.position.set(0,.95,ZW+.47);redGlow.visible=t>12.3;redGlow.material.opacity=span(t,12.3,12.5)*(1-.6*span(t,13.3,14.6));
  crack.visible=t>12.0;crack.position.set(0,0,ZW);crack.scale.set(span(t,12.0,12.35,'out'),1,1+up*1.6);
  stones.forEach((s,i)=>{const a=12.37+rn(i)*.25,q=t-a;s.visible=q>0;if(q<0)return;const x=(rn(i+2)-.5)*2*W,vy=2.4+rn(i+3)*3.6,vz=(rn(i+4)-.45)*3.4,y=vy*q-6*q*q;
    const land=vy/6,qq=Math.min(q,land);s.position.set(x+(rn(i+5)-.5)*qq,Math.max(.05,y),ZW+(i%2?.4:-.4)+vz*qq);s.rotation.set(qq*9+i,qq*7,i)});
  puffs.puff(t,[[12.37,-1.4,ZW+.45,12,.7],[12.4,0,ZW+.5,14,.8],[12.45,1.4,ZW+.45,12,.7],[12.8,-.8,ZW+.4,8,.5],[12.82,.9,ZW-.4,8,.5]]);
  // wave: rolls closer, stops at the new wall
  const wz2=Math.min(kz-lerp(7.2,5.6,span(t,0,10)),ZW-1.4);wave.position.set(0,0,wz2);wave.visible=!hideWave;
  wave.scale.set(1,1+Math.sin(t*9)*.07,1);waveLeaf.rotation.z=Math.sin(t*4)*.04;waveLeaf.position.z=Math.sin(t*6.5)*.18;
  tendrils.forEach((m,i)=>{m.rotation.x=Math.sin(t*5+i*1.7)*.28;m.position.z=Math.max(0,Math.sin(t*3.3+i*2.1))*.55;m.position.y=Math.sin(t*7+i)*.06});
  // loose leaves streaming past
  for(let i=0;i<260;i++){const sp=.6+rn(i)*2.2,z=kz-7+((rn(i+1)*22+t*sp-kz)%22+22)%22,y=.05+Math.abs(Math.sin(t*(1+rn(i+2)*2)+i))*rn(i+3)*2.4;
    const x=(rn(i+4)-.5)*2*W*.95,near=Math.hypot(x-ccam.position.x,y-ccam.position.y,z-ccam.position.z)<1.9;motes.setMatrixAt(i,put(x,y,z,t*3*rn(i+5)+i,t*2+i,i,near?0:.22+rn(i+6)*.26))}motes.instanceMatrix.needsUpdate=true;
  $('bg').style.display='block';$('bg').style.background='linear-gradient(#070b1d 0%,#131c38 45%,#33466b 100%)';
  R.render(chase,ccam);return n}

function roomFrame(t){
  LIGHT.tint.value.set('#c79a9c');LIGHT.rim.value.set('#ffe6b0');LIGHT.dir.value.set(.55,.65,.6).normalize();
  const open=span(t,34.35,34.85,'out');sash[0].rotation.y=-open*1.9-kick(t,34.85,.12,3,5);sash[1].rotation.y=open*1.9+kick(t,34.85,.12,3,5);
  const u=(a,b)=>span(t,a,b,'lin');let c,n;
  if(t<19.95){n=0;c=mix([560,660,2.0],[545,650,2.3],u(18.4,19.95))}
  else if(t<21.85){n=1;c=mix([760,590,1.3],[690,610,1.5],span(t,19.95,21.85))}
  else if(t<23.4){n=2;c=mix([850,640,2.15],[830,625,2.35],u(21.85,23.4))}
  else if(t<25.65){n=3;c=mix([760,610,1.55],[800,600,1.68],u(23.4,25.65));const p=span(t,23.8,24.2);c=mix(c,[900,560,1.38],p*(1-span(t,25.2,25.6)))}
  else if(t<27.6){n=4;c=mix([565,590,2.35],[560,585,2.6],u(25.65,27.6))}
  else if(t<29.15){n=5;c=mix([640,640,1.75],[625,640,1.9],u(27.6,29.15))}
  else if(t<32.05){n=6;c=mix([885,545,1.65],[875,540,1.75],u(29.15,32.05))}
  else if(t<33.15){n=7;c=mix([640,575,2.15],[650,565,2.5],span(t,32.35,32.7,'out'))}
  else if(t<34.3){n=8;c=mix([960,540,1.02],[1130,520,1.3],span(t,33.15,34.3))}
  else{n=9;c=mix(mix([1300,470,1.55],[1370,440,1.95],span(t,34.3,35.2,'out')),[1375,515,2.35],span(t,35.2,36.3,'io'))}
  const sx=kick(t,32.4,16,11,6)+kick(t,21.05,12,11,7)+kick(t,34.85,10,12,7),sy=kick(t,32.42,12,9,6);
  view(c[0]+sx/c[2],c[1]+sy/c[2],c[2]);
  rsh.begin();
      // Khttaf
  if(t<23.4){actor(K,room,lying,t,0);for(const f of K.foot)rsh.add(f.x,f.z,.36,.32,.65,.006);rsh.add(K.f.hip.x+.05,K.f.hip.z+.05,.95,.75,.75)}
  else{const fn=t<33.15?sitting:walkW;actor(K,room,fn,t,0);if(t>=33.15)shade(rsh,K,.5);else{for(const f of K.foot)rsh.add(f.x,f.z,.34,.3,.65,.006);rsh.add(K.f.hip.x,K.f.hip.z,.75,.6,.45)}}
  if(!phone.parent)room.add(phone);phone.visible=t>=23.4&&t<32.8;
  if(phone.visible){const a=K.wrist[0],b=K.wrist[1],m=a.clone().lerp(b,.5);phone.position.copy(t<32.4?m:b).add(V(0,.07,.05));phone.rotation.set(-.6,.18,t<32.4?0:.5)}
  G.group.visible=false;if(t>=19.9&&t<33.15){actor(G,room,reemRoom,t,0);shade(rsh,G,.36)}
  if(!kiteG.parent)room.add(kiteG);kiteG.visible=t>=19.9;
  if(t<19.9){}else if(t<23.4){const w=G.wrist[1];flyKite(t,w.x+.3+Math.sin(t*9)*.07,w.y+.46+Math.cos(t*7)*.05,w.z+.05,-.3+Math.sin(t*9)*.25)}
  else flyKite(t,-1.0,.33,-.72,.75,-.3);
  $('bg').style.display='none';R.render(room,rcam);return n}

window.render=t=>{
  let o='';$('gl').style.filter='none';
  if(t<15.4){const n=mazeFrame(t);
    o+=counter(t)+shout(t-.45);
    if(n==0||n==1||n==3)o+=lines(t,.35);
    if(n==7)o+=lines(t,.6*clamp(1-(t-12.4)/.9));
    if(t>12.4&&t<12.55)o+=rect('#eaf2ff',(1-(t-12.4)/.15)*.3);
    if(t>14.85)o+=rect('#000',span(t,14.85,15.4,'in')*.35)}
  else if(t<16.75){o=rect('#000',1)+(t>15.75?`<circle cx="960" cy="540" r="${9+Math.sin(t*6)*2}" fill="#fff" opacity="${span(t,15.75,16.1)}"/>`:'');$('gl').style.filter='brightness(0)'}
  else if(t<18.4){ // rewind: the chase runs backwards under a clock turning back
    const k=(t-16.75)/1.65,tb=lerp(12,1.2,EZ.io(k));mazeFrame(tb,1);$('gl').style.filter='saturate(.35) sepia(.45)';
    o+=rect('#1a1030',.28);for(let i=0;i<14;i++){const y=(rn(i)*1080+t*1700*(i%2?1:.6))%1080;o+=`<rect x="0" y="${y}" width="1920" height="${2+rn(i+2)*8}" fill="#fff" opacity=".16"/>`}
    o+=grp(1440,340,.75,`<g transform="translate(-960 -540)">${clock(t-16.75)}</g>`);if(t<17)o+=rect('#000',1-(t-16.75)/.25);if(t>18.2)o+=rect('#fff6d8',(t-18.2)/.2)}
  else{const n=roomFrame(t);
    if(t<18.75)o+=rect('#fff6d8',1-(t-18.4)/.35);
    if(n==0)o+=zzz(t,1080,330);
    if(n==4)o+=word(t-26.5,1500,175,'بعدين',120,5);
    if(n==6)o+=tally(t-29.4);
    if(n==7&&t>32.35)o+=lines(t,.55*clamp(1-(t-32.35)/.8))+txt(1500,330,'!',300*EZ.back(clamp((t-32.35)/.2)),'#ffe14a',26,'#2a0710');
    // dust in the sunlight
    for(let i=0;i<22;i++){const x=(rn(i)*1900+t*(8+rn(i+1)*20))%1920,y=(rn(i+2)*1000-t*(6+rn(i+4)*18)+4000)%1000;o+=`<circle cx="${x}" cy="${y+Math.sin(t*2+i)*8}" r="${1.5+rn(i+5)*3}" fill="#ffe9b0" opacity="${.18+.25*rn(i+7)}"/>`}}
  if(t>36.15)o+=rect('#000',(t-36.15)/.35);
  $('s').innerHTML=o};
