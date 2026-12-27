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
function setSky(s,o){s.background=ctex(1024,576,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);o.sky.forEach(([p,c])=>q.addColorStop(p,c));g.fillStyle=q;g.fillRect(0,0,w,h);
 if(o.stars)for(let i=0;i<260;i++){g.globalAlpha=.3+rn(i)*.7;g.fillStyle='#fff';g.beginPath();g.arc(rn(i+1)*w,rn(i+2)*h*.55,.5+rn(i+3)*1.3,0,7);g.fill()}g.globalAlpha=1;
 if(o.sun){const[x,y,r,c]=o.sun,R=g.createRadialGradient(x,y,r*.5,x,y,r*7);R.addColorStop(0,c+'ff');R.addColorStop(.18,c+'66');R.addColorStop(1,c+'00');g.fillStyle=R;g.fillRect(0,0,w,h);g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 if(o.crescent){const[x,y,r]=o.crescent,R=g.createRadialGradient(x,y,r,x,y,r*5);R.addColorStop(0,'rgba(200,215,255,.3)');R.addColorStop(1,'rgba(200,215,255,0)');g.fillStyle=R;g.fillRect(0,0,w,h);const k=document.createElement('canvas');k.width=k.height=r*4;const q2=k.getContext('2d');q2.fillStyle='#fff3cf';q2.beginPath();q2.arc(r*2,r*2,r,0,7);q2.fill();q2.globalCompositeOperation='destination-out';q2.beginPath();q2.arc(r*2-r*.55,r*2-r*.25,r*.95,0,7);q2.fill();g.drawImage(k,x-r*2,y-r*2)}
 (o.clouds||[]).forEach(([x,y,sz,c,a],i)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const q=k.getContext('2d');q.fillStyle=c;q.beginPath();for(let j=0;j<13;j++){const X=x+(j-6)*sz*.42+rn(i*9+j)*sz*.3,Y=y-Math.sin((j+.5)/13*3.14)*sz*.42*rn(j+i*5+1),rx=sz*(.34+rn(i+j*3)*.3);q.moveTo(X+rx,Y);q.ellipse(X,Y,rx,rx*.62,0,0,7)}q.rect(x-sz*2.3,y-sz*.1,sz*4.6,sz*.22);q.fill();g.save();g.globalAlpha=a;g.filter='blur(2.5px)';g.drawImage(k,0,0);g.restore()})});
 s.add(new THREE.HemisphereLight(o.hemi[0],o.hemi[1],o.hemi[2]));
 const d=new THREE.DirectionalLight(o.key[0],o.key[1]);d.position.set(...o.key[2]);d.castShadow=true;d.shadow.mapSize.set(4096,4096);Object.assign(d.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:200});d.shadow.bias=-.0004;d.shadow.normalBias=.06;s.add(d,d.target);
 if(o.fog)s.fog=new THREE.Fog(o.fog[0],o.fog[1],o.fog[2])}
const lamp=(p,x,y,z,i=14,c='#ffb14a',d=9)=>{const l=new THREE.PointLight(c,i,d,1.4);l.position.set(x,y,z);p.add(l);sph(p,.09,B('#ffe6a8',{fog:false}),x,y,z).castShadow=false;return l};

// ---------- sea ----------
const wave=(x,z,a)=>a*(Math.sin(x*.55+z*.31)*.5+Math.sin(x*.21-z*.62+2)*.35+Math.sin(x*1.3+z*.9)*.15);
function sea(p,o){const g=new THREE.PlaneGeometry(260,230,300,270);g.rotateX(-Math.PI/2);g.translate(0,0,-(o.back??80));const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,wave(P.getX(i),P.getZ(i),o.amp??.25)-(o.amp??.25)*.3);g.computeVertexNormals();
 add(p,g,new THREE.MeshStandardMaterial({color:o.color,roughness:o.rough??.42,metalness:o.metal??.15,flatShading:true}),0,0,0,false)}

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
 const s=add(p,g,m,x,y,z);s.rotation.y=1.05;return s}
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

// ---------- renderer ----------
const api={THREE,group,box,cyl,sph,rod,M,B,add,setSky,lamp,sea,wave,frigate,boat,house,minaret,palm,crenWall,bastion,cannon,castle,city,gate,rocks,planks,sheer,deckY,hw,L2,rn};
let R;
api.render=(build,cv)=>{R??=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(1920,1080,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;
 const s=new THREE.Scene(),r=build(s,api),cam=new THREE.PerspectiveCamera(r.cam.fov,16/9,.1,600);cam.position.set(...r.cam.p);cam.lookAt(...r.cam.l);if(r.cam.roll)cam.rotateZ(r.cam.roll);cam.updateMatrixWorld();s.updateMatrixWorld();R.toneMappingExposure=r.exposure??1.05;
 s.traverse(o=>{if(o.isLight)o.layers.enableAll()});
 const bg=s.background,fog=s.fog;
 cv.forEach((c,i)=>{const g=c.getContext('2d');g.clearRect(0,0,1920,1080);s.background=i?null:bg;cam.layers.set(i);R.setClearColor(0,0);R.clippingPlanes=i?[new THREE.Plane(new V(0,1,0),-(r.wl??0))]:[];R.clear();R.render(s,cam);g.drawImage(R.domElement,0,0)});
 // screen position + pixels per world unit of a point (optionally local to an object)
 const pr=(x,y,z,obj)=>{const v=new V(x,y,z);if(obj)v.applyMatrix4(obj.matrixWorld);const d=v.distanceTo(cam.position),q=v.project(cam);return{x:(q.x+1)*960,y:(1-q.y)*540,u:1080/(2*Math.tan(cam.fov*Math.PI/360))/d}};
 return{...r,pr}};
window.HK=api;
