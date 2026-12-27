// «حكاية» reusable sets and acting helpers. A shot is fn(scene,HK) => {cam,update(t),draw(pr,t)->[behind near hull, over it, front], lk, grade, wl}
const fr=x=>x-Math.floor(x), ms=u=>u*1.9/340;
const at=(pr,x,y,z,o,obj)=>{const p=pr(x,y,z,obj);return man({x:p.x,y:p.y,s:ms(p.u),...o})};
const depth=a=>a.sort((p,q)=>p[0]-q[0]).map(p=>p[1]()).join('');
const blink=(t,i=0)=>fr((t+rnd(i+3)*3)/(2.6+rnd(i)*1.8))<.055?1:0;
const talkw=(t,i=0)=>Math.max(0,Math.sin(t*11+i)*.6+Math.sin(t*6.3+i*2)*.4);
const walkP=(ph,a=20)=>{const s=Math.sin(ph*6.283),c=Math.cos(ph*6.283);return{lL:[s*a,Math.max(0,c)*-22],lR:[-s*a,Math.max(0,-c)*-22],aL:[-s*a*.8-4,8],aR:[s*a*.8+4,8]}};
const sway=(t,i=0,a=2)=>Math.sin(t*1.7+i*2.1)*a;
const rowP=(t,i=0)=>{const s=Math.sin(t*3.6+i*.15);return{lean:12+s*9,aL:[66+s*22,24-s*14],aR:[56+s*22,38-s*14]}};
// camera: from [p,l,fov] to [p,l,fov] over d seconds with easing and a little handheld drift
const move=(a,b,d=5,o={})=>t=>{const k=ease(clamp(t/d)),m=(u,v)=>u.map((x,i)=>x+(v[i]-x)*k),p=m(a[0],b[0]),sh=o.shake?o.shake(t):0;return{p:[p[0]+Math.sin(t*.9)*.04+Math.sin(t*61)*sh,p[1]+Math.cos(t*.7)*.04+Math.cos(t*47)*sh,p[2]],l:m(a[1],b[1]),fov:a[2]+(b[2]-a[2])*k,roll:(o.roll||0)+Math.sin(t*(o.rw||.8))*(o.ra||0)}};

// ───────── skies ─────────
const SKY={
 noon:{sky:[[0,'#2f86d2'],[.34,'#86c6ee'],[.52,'#fbe6b8'],[1,'#fbe6b8']],sun:[330,120,30,'#fff2c0'],cloud:{cover:.52,lit:'#ffffff',dark:'#b4c8dc',seed:3},hemi:['#d8ecff','#c49a70',1.3],key:['#ffe2b0',2.8,[-20,28,22]],fog:['#e6dcc2',55,190]},
 dawn:{sky:[[0,'#4a5c9a'],[.3,'#b9809a'],[.5,'#ffcf94'],[1,'#ffcf94']],sun:[960,470,30,'#ffd99a'],cloud:{cover:.5,lit:'#ffd2ac',dark:'#6c5a86',seed:8},hemi:['#d8d0ff','#8a6a58',1.3],key:['#ffc08a',2.6,[-8,12,20]],fog:['#e8b494',45,170]},
 autumn:{sky:[[0,'#2f4a68'],[.3,'#6f8fa8'],[.54,'#d5d6cc'],[1,'#d5d6cc']],cloud:{cover:.4,lit:'#eef1f2',dark:'#56687c',seed:5},hemi:['#cfe0f0','#3f5a60',1.45],key:['#fff0d0',2.4,[-14,22,20]],fog:['#b2bfc0',45,170]},
 dusk:{sky:[[0,'#2c3a66'],[.28,'#80789e'],[.52,'#ffc68c'],[1,'#ffc68c']],sun:[300,490,30,'#ffcf8a'],cloud:{cover:.47,lit:'#ffc9a0',dark:'#4c4a74',seed:2},hemi:['#dbe2ff','#4a5a68',1.3],key:['#ffbe7a',2.9,[-26,12,14]],fog:['#d0a78e',45,170]},
 grey:{sky:[[0,'#67768a'],[.35,'#98a2ac'],[.55,'#cfcabd'],[1,'#cfcabd']],cloud:{cover:.3,lit:'#d9dadb',dark:'#6e7886',seed:9},hemi:['#dfe6f0','#8a7460',1.5],key:['#f2e8da',1.7,[-10,20,16]],fog:['#bdbcb4',34,100]},
 night:{sky:[[0,'#040920'],[.34,'#0f1a48'],[.55,'#2c3d76'],[1,'#2c3d76']],stars:1,crescent:[250,130,34],cloud:{cover:.56,lit:'#3d4f88',dark:'#131c42',seed:4,a:.8},hemi:['#6f86d8','#101830',1.15],key:['#a9bcff',1.5,[-14,20,12]],fog:['#1a2752',38,130]},
 fire:{sky:[[0,'#0b0920'],[.28,'#25123a'],[.55,'#8a3624'],[1,'#8a3624']],stars:1,crescent:[1700,110,30],cloud:{cover:.55,lit:'#a0452c',dark:'#2a1430',seed:6,a:.75},hemi:['#7a6ab0','#4a2018',.85],key:['#ff8a3a',2.3,[2,9,-8]],fog:['#4a222e',45,150]},
};
const SEA={noon:['#0b4f6e','#2aa3a8'],dawn:['#1b3a5c','#4f8494'],autumn:['#0c3c4c','#2c7c80'],dusk:['#15304e','#346a7c'],grey:['#2a4650','#5d8288'],night:['#030a1c','#112a52'],fire:['#0c0a20','#2a1c3a']};

// sea + sky together
function ocean(s,H,k,o={}){H.setSky(s,{...SKY[k],...o.sky});const S=H.sea(s,{color:SEA[k][0],light:SEA[k][1],amp:.24,glint:k==='night'?'#b8c8ff':k==='fire'?'#000000':SKY[k].key[0],glintDir:k==='night'?[-.5,.35,-.8]:k==='dusk'?[-.55,.16,-.8]:k==='dawn'?[0,.14,-1]:undefined,foamC:k==='night'?'#8fa6d8':k==='dusk'||k==='dawn'?'#f8e6d4':k==='fire'?'#e0906a':'#ecf7f6',...o.sea});return S}
// a frigate that rides the swell: returns {g, step(t)}; adds its waterline foam to the sea
function ship(s,H,S,o={}){const g=H.frigate(s,o),base={p:o.pos||[0,0,0],r:o.rot||[0,0,0],k:o.scale||1};g.scale.setScalar(base.k);
 const slot=o.slot??0,ry=base.r[1];if(S&&o.foam!==0){const c=Math.cos(ry),sn=Math.sin(ry);for(let i=0;i<4;i++){const x=(-5.6+i*3.75)*base.k;S.foam(slot*4+i,base.p[0]+x*c,base.p[2]-x*sn,2.6*base.k,(i==3?1.3:2.25)*base.k,o.foam??.85)}}
 const w=o.foam===0?null:H.wash(s,Array.from({length:22},(_,i)=>{const x=-7.6+i*.72,z=H.hw(x/H.L2)*.98+.15,c=Math.cos(ry),sn=Math.sin(ry);return[base.p[0]+(x*c+z*sn)*base.k,.05,base.p[2]+(-x*sn+z*c)*base.k]}),{a:.42*(o.foam??1),s:base.k,col:o.washC});
 const step=(t,rock=1,dy=0)=>{g.position.set(base.p[0],base.p[1]+dy+Math.sin(t*1.25+slot)*.11*rock,base.p[2]);g.rotation.set(base.r[0]+Math.sin(t*.95+slot*2)*.022*rock,base.r[1],base.r[2]+Math.sin(t*1.25+1.6+slot)*.016*rock);H.billow(g,t);w?.(t)};step(0);return{g,step,H}}
// rowing / sailing boat that bobs
function craft(s,H,o){const g=H.boat(s,o),p=o.pos,ry=o.ry||0;g.rotation.y=ry;g.scale.setScalar(o.scale||1);const i=o.i||0;
 const step=(t,dx=0,dz=0)=>{g.position.set(p[0]+dx,p[1]+Math.sin(t*1.9+i*2)*.07,p[2]+dz);g.rotation.z=Math.sin(t*1.5+i)*.025;g.rotation.x=Math.sin(t*1.2+i*3)*.02};step(0);return{g,step}}

// ───────── Tripoli seen from the water ─────────
function tripoli(s,H,o={}){const{box,M,group}=H,lit=o.lit,c=o.cols;const G=group(s,0,0,o.z||0);
 box(G,80,1.2,32,M(o.ground||'#d3b88e'),0,0,-28);H.crenWall(G,-30,5,-12.4,2.1,1,o.wall||'#dfc095');for(const[x,r,h]of[[-13,1.7,3.1],[5,1.9,3.3],[-25,1.8,3]])H.bastion(G,x,-12,r,h,o.wall||'#d6b286');
 H.city(G,{x0:-31,x1:5,z:-15,rows:5,y:1.2,step:.85,lit,cols:c,minarets:[[-18,-19,9],[-5.5,-21,10.5],[2,-17,7]],palms:[[-21,-13.8,1.1],[-9,-13.8,.9],[-1.5,-13.8,1.2],[-14,-18,1.3]]});
 H.castle(G,13.2,-13,{y:.4,lit,c:o.castle});H.city(G,{x0:19,x1:34,z:-18,rows:3,y:.6,lit,cols:c,palms:[[18.6,-12.5,1.2]]});
 for(const x of[-22,-16,-9,-2,8.5,17]){H.cannon(G,x,2.35,-12.2,-1.5708,.75)}return G}
function jetty(s,H,x,z,w=15){const{box,cyl,sph,M,group}=H;box(s,w,1.5,7,M('#c3a57c'),x,.1,z);box(s,w+.2,.2,7.2,M('#d9bd90'),x,.9,z);for(let i=0;i<w-1;i++)box(s,.95,.45,.1,M(i%2?'#ae9069':'#cdae84'),x-w/2+.6+i*1.03,.35,z+3.55);
 for(const d of[-.1,.2,.43])cyl(s,.17,.2,.55,M('#5a3a26'),x+w*d,1.25,z+3);for(const[a,b]of[[-.2,-1.9],[-.14,-1.6],[-.17,-1]]){const g=group(s,x+w*a,1,z+b);sph(g,.38,M('#b8874a'),0,.3,0).scale.set(1,1.15,1);cyl(g,.14,.19,.3,M('#b8874a'),0,.76,0)}box(s,.9,.7,.9,H.planks('#a87444','#6e4a2c',1,1),x-w*.05,1.35,z-2)}

// ───────── close deck (camera on the ship, looking across the far bulwark to the sea) ─────────
function deckSet(s,H,k,o={}){const S=ocean(s,H,k,{sea:{amp:.34,...o.sea},sky:o.sky});const{box,cyl,sph,rod,M,group}=H,D=group(s,0,2.2,0);D.rotation.z=o.tilt||0;
 box(D,26,.3,9,H.planks('#b98552','#6e4a2c',5,3),0,-.15,.8);
 const wm=H.planks('#4a2c22','#241410',6,1);box(D,26,.95,.35,wm,0,.45,-3.4);box(D,26,.16,.6,M('#9a6a40'),0,1.0,-3.4);for(let x=-11;x<=11;x+=3.2){box(D,1.0,.6,.4,M('#160e0c'),x,.42,-3.36,false);box(D,.22,1.1,.45,M('#6b4428'),x+1.6,.5,-3.38)}
 for(const x of o.guns??[-6.6,6.4]){const g=H.gun(D,1.15);g.position.set(x,.62,-2.5);g.rotation.y=Math.PI/2}
 for(const x of o.masts??[-4.2]){cyl(D,.3,.38,14,M('#8a5a34'),x,7,-2.2);cyl(D,.45,.45,.18,M('#33333a'),x,.3,-2.2);cyl(D,.4,.4,.14,M('#33333a'),x,2.4,-2.2);const y=cyl(D,.09,.09,7,M('#4a3020'),x,5.4,-2.2,8);y.rotation.z=Math.PI/2}
 for(let i=0;i<9;i++){const x=-12+i*3;rod(D,[x,.95,-3.4],[x*.45,11,-2.6],.02,H.B('#2a1d16'),false)}
 for(const[x,z]of[[8,-1.6],[8.7,-1.2],[-9,-1.4]]){cyl(D,.36,.36,.95,H.planks('#8a5a30','#4a2a14',1,1),x,.48,z);for(const y of[.2,.75])cyl(D,.385,.385,.07,M('#33333a'),x,y,z)}
 return{S,D}}

// ───────── interiors ─────────
function hallSet(s,H,o={}){const{box,cyl,sph,M,B,add,group,THREE}=H;H.setSky(s,{sky:[[0,'#9cc8e8'],[1,'#f8e2b8']],hemi:['#ffe6c4','#5a3424',1.25],key:['#ffe0b0',2.2,[-12,14,12]]});
 for(let i=0;i<22;i++)for(let j=0;j<12;j++)box(s,1,.1,1,M((i+j)%2?'#d9c3a0':'#8f5a44'),-10.5+i,-.05,-5+j,false);
 const wall=new THREE.Shape();wall.moveTo(-14,0);wall.lineTo(14,0);wall.lineTo(14,11);wall.lineTo(-14,11);
 for(const x of[-7.2,0,7.2]){const h=new THREE.Path();h.moveTo(x-1.7,1.4);h.lineTo(x+1.7,1.4);h.lineTo(x+1.7,4.6);h.absarc(x,4.9,1.73,-.17,3.31,false);h.lineTo(x-1.7,1.4);wall.holes.push(h)}
 add(s,new THREE.ExtrudeGeometry(wall,{depth:.5,bevelEnabled:false,curveSegments:32}),M('#e6cfa4'),0,0,-5.5);
 for(const x of[-7.2,0,7.2]){for(let i=0;i<15;i++){const a=-.17+i*3.48/14,q=box(s,.4,.5,.14,M(i%2?'#8f3a2e':'#f0e2c4'),x+Math.cos(a)*1.98,4.9+Math.sin(a)*1.98,-4.93);q.rotation.z=a-1.5708}box(s,3.9,.22,.8,M('#8a5a38'),x,1.35,-5)}
 // tiled dado
 for(let i=0;i<70;i++)for(let j=0;j<3;j++)box(s,.36,.36,.06,M(['#1f6f78','#d9a53f','#f0e6d0','#2b4f7a'][(i+j*2)%4]),-13.8+i*.4,.2+j*.4,-4.96,false);
 for(const x of[-10.6,-3.6,3.6,10.6]){cyl(s,.28,.34,6.4,M('#f2ead8'),x,3.2,-4.4);box(s,.85,.32,.85,M('#c9a060'),x,6.55,-4.4);box(s,.85,.25,.85,M('#c9a060'),x,.12,-4.4);for(let k=0;k<3;k++)cyl(s,.36,.36,.07,M('#d9a53f'),x,1.1+k*.09,-4.4)}
 box(s,28,.6,.8,M('#8a5a38'),0,7.8,-4.9);
 const rug=(x,z,w,d,c)=>{box(s,w,.04,d,M(c),x,.03,z,false);box(s,w-.4,.05,d-.4,M('#e2b86a'),x,.035,z,false);box(s,w-.8,.06,d-.8,M(c),x,.04,z,false);for(let i=0;i<4;i++){const q=box(s,.6,.07,.6,M('#2b4f7a'),x-w/2+1.3+i*(w-2.6)/3,.045,z,false);q.rotation.y=.785}};rug(0,.6,11,4.6,'#8e2a30');
 if(o.divan!==0){const x=o.dx??-4.6;box(s,3.6,.55,1.6,M('#7a2430'),x,.3,-2.6);box(s,3.7,.12,1.7,M('#d9a53f'),x,.6,-2.6);for(let i=-1;i<2;i++){const q=box(s,1.05,.9,.35,M(i?'#1f6b52':'#d9a53f'),x+i*1.15,1.15,-3.3);q.rotation.x=-.15}}
 for(const x of[-9,9]){const g=group(s,x,0,-2.4);cyl(g,.08,.22,2.3,M('#b98a3a',{metalness:.5}),0,1.15,0);sph(g,.22,B('#ffd27a'),0,2.45,0);H.lamp(g,0,2.6,.3,8,'#ffb14a',8)}
 for(const x of[-12.2,12.2]){cyl(s,.55,.4,.9,M('#b8774a'),x,.45,-3.4);for(let i=0;i<9;i++){const q=sph(s,.34,M('#3f7a3a'),x+Math.cos(i*2.4)*.5,1.2+i*.13,-3.4+Math.sin(i*2.4)*.3);q.scale.set(1,.55,.7)}}
}
// below deck / captain's cabin
function woodRoom(s,H,o={}){const{box,cyl,sph,M,B,rod,group}=H;H.setSky(s,{sky:[[0,'#06040a'],[1,'#120a0c']],hemi:[o.fill||'#9a88b8','#3a1c10',o.amb??.75],key:['#ffd0a0',.7,[6,10,14]]});
 box(s,24,.3,12,H.planks('#7a4c2a','#3a2010',6,4),0,-.15,0);box(s,24,8,.3,H.planks('#5a341e','#24120a',5,3),0,4,-4.5);for(const x of[-10,-6,-2,2,6,10]){box(s,.45,8,.5,M('#3a2214'),x,4,-4.2);const b=box(s,.4,.45,5,M('#2e1a0e'),x,6.2,-2)}
 if(o.windows)for(const x of[-4,0,4]){box(s,2.1,1.6,.1,M('#6b4428'),x,3.4,-4.25);box(s,1.8,1.3,.08,B('#1b2c5e',{fog:false}),x,3.4,-4.18,false);box(s,.08,1.3,.1,M('#6b4428'),x,3.4,-4.12);box(s,1.8,.08,.1,M('#6b4428'),x,3.4,-4.12)}
 for(const[x,z,h]of o.barrels??[[-8,-2.8,1],[-6.9,-3.1,1.2],[7.6,-2.9,1.1],[8.7,-2.3,.9]]){cyl(s,.55,.55,1.5*h,H.planks('#8a5a30','#4a2a14',1,1),x,.75*h,z);for(const y of[.3,1.2])cyl(s,.58,.58,.09,M('#33333a'),x,y*h,z)}
 for(const[x,y,z,i]of o.lamps??[[-3.5,4.2,-1.5,26],[5,4.4,-2,14]]){rod(s,[x,6,z],[x,y+.2,z],.02,M('#222'));cyl(s,.16,.2,.34,M('#33333a'),x,y,z);H.lamp(s,x,y,z+.25,i,'#ffa844',13)}
 if(o.table){box(s,4.4,.18,1.9,H.planks('#8a5530','#4a2a14',2,1),0,1.55,0);for(const a of[-1.9,1.9])for(const b of[-.7,.7])box(s,.2,1.5,.2,M('#3a2214'),a,.75,b);box(s,2.2,.03,1.3,M('#e8d9b4'),-.2,1.66,.05,false);cyl(s,.07,.09,.5,M('#e8e0c8'),1.6,1.9,-.2);sph(s,.09,B('#ffd27a'),1.6,2.22,-.2);H.lamp(s,1.6,2.4,0,9,'#ffb14a',9)}
}
// harbour-side street / quay for other towns (brick, pitched roofs): Sicily, America
function quaySet(s,H,k,o={}){const S=ocean(s,H,k,{sea:{amp:.1},sky:o.sky});const{box,cyl,M,group,add,THREE,rod}=H;
 box(s,60,1.4,14,M(o.stone||'#b8a58a'),0,0,-6);box(s,60,.14,14.2,M('#cdbb9c'),0,.72,-6);for(let i=0;i<60;i++)box(s,.9,.5,.08,M(i%2?'#9c8a70':'#c2ae90'),-30+i*1.02,.3,1.05,false);
 const cols=o.cols||['#c9855a','#e0b074','#b86a50','#d9c08a','#a86a4a'];let x=-24,i=0;while(x<24){const w=2.4+H.rn(i)*2,h=2.6+H.rn(i+5)*2.4;box(s,w,h,2.4,M(cols[i%5]),x+w/2,.7+h/2,-10);
  const sh=new THREE.Shape();sh.moveTo(-w/2-.15,0);sh.lineTo(w/2+.15,0);sh.lineTo(0,1.2);add(s,new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false}),M(o.roof||'#8a3a30'),x+w/2,.7+h,-11.3);
  for(let f=0;f<Math.floor(h/1.2);f++)for(let n=0;n<Math.floor(w/.9);n++){box(s,.42,.62,.05,M('#3a2c30'),x+.55+n*.9,1.55+f*1.2,-8.78,false);box(s,.52,.07,.1,M('#f0e6d0'),x+.55+n*.9,1.9+f*1.2,-8.76,false)}x+=w+.2;i++}
 for(const[a,b]of[[-7,-.3],[7.5,-.5]]){cyl(s,.18,.22,.6,M('#4a2c1c'),a,1.05,.6)}
 for(const[a,b]of[[-9,-2],[-8.1,-1.6],[9,-2.4]]){cyl(s,.42,.42,1,H.planks('#8a5a30','#4a2a14',1,1),a,1.25,b)}
 return{S}}
function desertSet(s,H){H.setSky(s,{sky:[[0,'#3f5a9a'],[.3,'#d98a78'],[.55,'#ffd89a'],[1,'#ffd89a']],sun:[1380,500,40,'#ffe0a0'],cloud:{cover:.58,lit:'#ffd0b0',dark:'#8a6088',seed:11},hemi:['#ffdcc0','#8a5a3a',1.2],key:['#ffc080',3,[18,9,8]],fog:['#eab488',30,120]});
 const{THREE,add,M}=H;const g=new THREE.PlaneGeometry(200,150,200,150);g.rotateX(-Math.PI/2);g.translate(0,0,-45);const P=g.attributes.position;
 for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),far=clamp((-z-1)/14);P.setY(i,far*(Math.abs(Math.sin(x*.09+z*.05))*3.2+Math.abs(Math.sin(x*.041-z*.11+2))*2.4-1.2)+Math.sin(x*.7+z*.3)*.06)}g.computeVertexNormals();add(s,g,M('#d9a262',{roughness:1}),0,0,0,false)}
// Bu Nasser's majlis
function majlisSet(s,H){const{box,cyl,sph,M,B,group}=H;H.setSky(s,{sky:[[0,'#241024'],[1,'#3a1a20']],hemi:['#ffe0c0','#4a2418',1.1],key:['#ffd4a0',1.5,[-8,10,12]]});
 box(s,26,.2,14,M('#5a2a24'),0,-.1,0);box(s,26,10,.3,M('#b9875a'),0,5,-4.2);for(let x=-12;x<=12;x+=1)box(s,.5,.5,.06,M(x%2?'#7a2a2a':'#e2b86a'),x,1.9,-4.02,false);
 for(const x of[-5.5,5.5]){box(s,2.6,3.4,.1,M('#5a3420'),x,4.6,-4.02);box(s,2.2,3,.08,B('#1a2a5a',{fog:false}),x,4.6,-3.95,false);for(const d of[-.55,0,.55])box(s,.07,3,.1,M('#5a3420'),x+d,4.6,-3.9);sph(s,.16,B('#fff3cf'),x+.5,5.6,-3.93)}
 for(let x=-10;x<=10;x+=2.5){box(s,2.4,.55,1.6,M('#7a2430'),x,.3,-2.9);const q=box(s,2.2,1.1,.45,M(x%5?'#8e2f36':'#1f5a4a'),x,1.1,-3.6);q.rotation.x=-.12}
 box(s,13,.05,5,M('#8e2a30'),0,.03,.8,false);box(s,12.4,.06,4.4,M('#e2b86a'),0,.035,.8,false);box(s,11.8,.07,3.8,M('#7a1f2c'),0,.04,.8,false);
 for(const x of[-6.8,6.8]){cyl(s,.07,.2,2,M('#b98a3a',{metalness:.6}),x,1,-1.6);sph(s,.26,B('#ffcf7a'),x,2.15,-1.6);H.lamp(s,x,2.4,-1.2,10,'#ffb14a',9)}
}
