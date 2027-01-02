// The rest of the places, built in code like places.js: maze corridors, camp, bridge, bedroom, gate after the maze, gardens, square, town from above.
import {THREE,V,col,lerp,clamp,LIGHT,toonMat,inked} from './core.js';
import {F_} from './rt.js';
import {bedroom,maze,leafMat,rn,canvasTex,decal,glowSprite,basic,put,cyl,common,camP,stonesPool,uniforms} from './sets.js';
import {Build,shadows,setEnv,arch,ashlar,voussoirs,pot,windowArch,awning,stall,house,door,lantern,bunting,tree,cypress,paving,drift,stage,shaft,corridorPlace} from './places.js';
import TL from './tl.json';
const PI=Math.PI;
const pick=(B,a)=>a[B.r()*a.length|0];
const leafU=(fog='#b9d3af',tintW='#ffffff',n=9,f=60)=>({time:{value:0},fogC:{value:col(fog)},glowC:{value:col('#000000')},tintW:{value:col(tintW)},goal:{value:999},fogN:{value:n},fogF:{value:f}});
const lmats=(U,c)=>c.map(x=>leafMat(U,...x));
const GREENS=[['#356e28','#97c43e'],['#1f5230','#5c9440'],['#6a8a2a','#c2cc50']];
const WARM=['#c3bd9e','#b2ae94','#d0c7a4','#a8a790','#c7b594'];

// a wall that stands on its own (rising walls, doors, sliding slabs): the corridor's own stone, both faces, coping and ivy. Centred.
export function stoneWall(w,h,d,o={}){const cols=o.cols||WARM,g=new THREE.Group(),B=new Build();B.seed=o.seed||11;const U=o.U||leafU(),lm=lmats(U,o.leaves||GREENS);
  B.box(w-.06,h-.06,d-.16,'#4a4450',0,0,0,{sharp:1});
  for(const ry of[0,PI]){B.m=new THREE.Matrix4().makeRotationY(ry);ashlar(B,-w/2,w/2,-h/2,h/2,d/2,cols,{rh:.5,bw:1.0,d:.2,jit:.05});
    for(let k=0;k<w*1.5;k++){const x=-w/2+.2+B.r()*(w-.4),len=.5+B.r()*Math.min(1.8,h*.5);for(let i=0;i<len/.22;i++)B.clump(x+Math.sin(i+k)*.1,h/2-i*.22,d/2+.06,.24*(1-i*.22/len*.6),.15,.07,16,1,k&1)}}
  B.m=null;B.box(w+.08,.2,d+.14,'#c9c2a6',0,h/2+.06,0,{mat:'stone'});B.done(g,U,lm);return g}

// ============================================================ maze variants: one corridor kit, each with its own stone, width, light and hour
const V_={
  green:{},
  night:{seed:5,W:2.1,stone:['#8289b4','#757ba8','#9298c0','#6a709c'],floor:['#7b82ac','#6c739c','#868db8','#626890'],grass:'#1e2c44',leaves:[['#123a44','#3a7a72'],['#0e2c3a','#2a5c66'],['#2a5a6a','#6aa0a8']],
    env:{sun:'#b9c8ff',shade:'#565a98',fog:'#1c2656',fogN:9,fogF:38},light:{tint:'#6a74c0',rim:'#d6e6ff',dir:[-.38,.72,.55]},lamps:1,style:'lanterns',
    bg:'radial-gradient(circle at 74% 12%,#fff8e0 0 44px,rgba(190,210,255,.55) 52px,rgba(90,110,200,0) 260px),linear-gradient(#0c1038,#222c66 40%,#1c2656)'},
  zahf:{seed:57,W:2.3,stone:['#8a72b0','#7c66a4','#9a82bc','#6e5a94'],floor:['#7a6a9a','#6c5c8c','#8676a6'],grass:'#231642',leaves:[['#10322e','#2f7a5a'],['#0c2626','#23584a'],['#2f6a50','#68a878']],
    env:{sun:'#d6c4ff',shade:'#5c4288',fog:'#2c1750',fogN:10,fogF:40},light:{tint:'#8a6ac0',rim:'#e0d8ff',dir:[.5,.7,.5]},style:'roots',
    bg:'radial-gradient(circle at 24% 14%,#ffe8f0 0 30px,rgba(255,190,230,.45) 40px,rgba(200,110,200,0) 220px),linear-gradient(#170a34,#4a2470 42%,#2c1750)'},
  narrow:{seed:83,W:.98,stone:['#8fa698','#7d948a','#9fb6a4','#6f867c'],floor:['#7c8e80','#6e8074','#8a9c8c'],grass:'#16261c',leaves:[['#123a22','#3a7a34'],['#0c2a1a','#24582c'],['#2a5a30','#74a848']],
    env:{sun:'#e6ffe8',shade:'#48685e',fog:'#10221a',fogN:6,fogF:27},light:{tint:'#6f8a88',rim:'#ffffff',dir:[-.12,.9,.42]},style:'tall',bg:'linear-gradient(#cfe8e0 0,#5a8a74 12%,#10221a 38%)'},
  heart:{seed:101,W:2.6,stone:['#d2b0a4','#c29c98','#dfc0ac','#b0929a','#caa6a0'],floor:['#c4a8a0','#b09498','#d4bcac'],grass:'#6a5a5c',leaves:[['#4a5a3a','#98a868'],['#6a4a3a','#c08a5a'],['#8a7a3a','#d8c070']],
    env:{sun:'#ffdcb4',shade:'#8c76a8',fog:'#b89ab0',fogN:9,fogF:42},light:{tint:'#b09ab8',rim:'#ffd9a8',dir:[-.5,.6,.55]},style:'columns',
    bg:'linear-gradient(#8d90c8,#f3c4a4 40%,#b89ab0 60%)'}};
export function mazeKit(name){const v=V_[name],S=corridorPlace(v);const U=S.U;
  // risers, doors and slabs in this maze's own stone
  const opt={cols:v.stone,leaves:v.leaves,U:leafU(v.env?.fog||'#b9d3af','#ffffff',v.env?.fogN||9,v.env?.fogF||40)};
  S.risers.forEach((g,i)=>{const w=stoneWall(2*S.W,3.4,.7,{...opt,seed:20+i});w.position.y=-1.7;g.add(w)});
  S.doors.forEach((d,i)=>d.halves.forEach((h,j)=>{const w=stoneWall(S.W,6,.6,{...opt,seed:60+i*2+j});w.position.set((j?1:-1)*S.W/2,3,0);h.add(w)}));
  S.slabs.forEach((g,i)=>{const w=stoneWall(S.W*1.25,4,.6,{...opt,seed:90+i});w.position.y=2;g.add(w)});
  S.towers.forEach((g,i)=>g.add(stoneWall(S.W,14,1.4,{...opt,seed:130+i})));
  return S}

// ============================================================ the camp: a round yard, a broken fountain, a fire; late gold afternoon
export function campPlace(){
  const scene=new THREE.Scene(),U=leafU('#e8b57a','#fff0d8',14,45),lm=lmats(U,[['#4a6a28','#a0a844'],['#3a5a2a','#78903a'],['#a8641f','#e8b050']]);
  const B=new Build(),S_=['#d8a878','#c8966c','#e4bc8a','#b8866a','#d0a070'];
  paving(B,-7,7,-7,7,0,.7,['#c89a70','#b8885f','#d4aa7c','#a87c5c']);B.box(30,.1,30,'#8a6248',0,-.1,0,{line:false});
  const R=7;for(let i=0;i<18;i++){const a=i/18*PI*2,h=3.9+rn(i)*2.1;B.m=new THREE.Matrix4().makeTranslation(Math.sin(a)*R,0,Math.cos(a)*R).multiply(new THREE.Matrix4().makeRotationY(a+PI));
    ashlar(B,-1.28,1.28,0,h,0,S_,{rh:.48,bw:.9,d:.5,jit:.08});B.box(2.62,.2,.72,'#ecd0a4',0,h+.06,-.18,{mat:'stone'});
    if(i%3===1){B.ext(arch(1.1,2.2),.04,'#4a2c28',0,0,.02);voussoirs(B,0,0,1.1,2.2,.1,['#ecd0a4','#d8b48a'],.22,.24)}
    for(let k=0;k<3;k++){const x=-1+B.r()*2,len=.6+B.r()*2.2;for(let j=0;j<len/.24;j++)B.clump(x+Math.sin(j+i)*.14,h-j*.24,.2,.3*(1-j*.24/len*.6),.17,.1,22,1.05,(i+k)%7===0?2:k&1)}
    // big towers behind the ring
    if(i%2){ashlar(B,-1.6,1.6,0,8+rn(i+30)*5,-6,['#b88878','#a87870'],{rh:.9,bw:1.6,d:1})}}
  B.m=null;
  // two tent cloths on poles, bedrolls, jars, crates, washing line
  for(const[x,z,ry,c]of[[-4.6,1.2,1.2,'#b8503c'],[4.2,-3.2,-.8,'#3f7f7a']]){B.m=new THREE.Matrix4().makeTranslation(x,0,z).multiply(new THREE.Matrix4().makeRotationY(ry));awning(B,0,2.1,-.7,2.2,c,'#f0dcb4',1.6);for(const s of[-1,1])B.cyl(.04,.05,1.5,'#6a4630',s*1.05,.75,.75);
    B.cyl(.17,.17,.9,'#c9b48a',-.4,.17,.1,{rz:PI/2});B.cyl(.18,.18,.06,'#8a5a3a',-.4,.17,.1,{rz:PI/2});B.box(.6,.45,.5,'#a46a3e',.6,.23,-.1,{mat:'wood',sc:2,ry:.3});pot(B,.6,.46,-.1,.6)}
  B.m=null;bunting(B,[-5.2,2.9,-3.4],[-1,3.5,-6.5],.5,14,['#e8d8b8','#b8503c','#3f7f7a','#d9a23a']);
  for(const[x,z,s]of[[3.4,-4.6,1.3],[-4.9,-2.2,1.1],[5.4,.6,1]]){B.ball(.3*s,'#b8704a',x,.32*s,z,{sy:1.15}).cyl(.12*s,.14*s,.18*s,'#c9805a',x,.72*s,z)}
  // broken fountain
  B.cyl(1.15,1.25,.4,'#c4a088',-2.4,.2,-2.6,{s:12,mat:'stone'}).cyl(.98,.98,.04,'#4a8f94',-2.4,.41,-2.6,{s:16}).cyl(.16,.24,.9,'#d0ac90',-2.4,.8,-2.6,{mat:'stone'}).cyl(.5,.16,.22,'#d0ac90',-2.34,1.28,-2.6,{rz:.18,mat:'stone'}).box(.4,.16,.3,'#b89478',-1.05,.08,-2.0,{ry:.7,mat:'stone'});
  for(let i=0;i<40;i++){const a=rn(i)*6.28,r=2.6+rn(i+1)*4;B.ball(.03+rn(i+2)*.06,'#a88068',Math.sin(a)*r,.02,Math.cos(a)*r,{sy:.6,mat:'stone'})}
  for(let i=0;i<8;i++){const a=i*.8;B.ball(.11,'#8a7468',.9+Math.sin(a)*.42,.05,-1.2+Math.cos(a)*.42,{sy:.7,mat:'stone'})}
  B.done(scene,U,lm);
  const chalk=canvasTex(1024,512,g=>{g.strokeStyle='rgba(255,250,235,.95)';g.lineWidth=13;g.lineCap='round';for(let r=0;r<4;r++)for(let c=0;c<6;c++){if(rn(r*9+c)>.82)continue;const x=40+c*165+rn(r*7+c)*45,y=30+r*122+rn(r+c*5)*26;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x+k*25+rn(c+k+r)*9,y+rn(k+c)*12);g.lineTo(x+k*25-8,y+70+rn(k*3+r)*16);g.stroke()}g.beginPath();g.moveTo(x-14,y+56);g.lineTo(x+98,y+14);g.stroke()}});
  for(const i of[7,9,11,3,15]){const a=i/18*PI*2,d=decal(2.3,1.55,chalk);d.position.set(Math.sin(a)*(R-.1),1.9,Math.cos(a)*(R-.1));d.rotation.y=a+PI;scene.add(d)}
  // fire
  const fire=new THREE.Group();fire.position.set(.9,0,-1.2);scene.add(fire);for(let i=0;i<5;i++){const a=i*1.26,l=put(fire,cyl(.07,.07,.7,'#5a3520'),Math.sin(a)*.2,.08,Math.cos(a)*.2,a);l.rotation.z=1.45}
  const flames=[...Array(6)].map((_,i)=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.14-i*.012,.55,10),basic(['#ff5a1f','#ff8a1f','#ffc63a','#ff6a1f','#ffe27a','#ffa02a'][i]));f.position.set((rn(i)-.5)*.22,.34,(rn(i+1)-.5)*.22);fire.add(f);return f});
  const fg=glowSprite(fire,'255,140,60');fg.position.y=.5;fg.scale.setScalar(2.4);
  const cook=(x,z,s)=>{const g=new THREE.Group();put(g,inked(new THREE.SphereGeometry(.27,24,18,0,6.283,.75,2.4),toonMat('#3d3f4a',{gloss:.7}),.009),0,.24,0);const rim=put(g,inked(new THREE.TorusGeometry(.19,.035,10,28),toonMat('#55586a',{gloss:1}),.005),0,.44,0);rim.rotation.x=PI/2;
    put(g,cyl(.18,.18,.02,'#d9a23a'),0,.42,0);g.scale.setScalar(s);g.position.set(x,0,z);scene.add(g)};
  cook(1.7,-1.5,1);cook(2.15,-.7,.75);cook(-1.0,-2.0,.9);
  const {sh,puffs}=common(scene),stones=stonesPool(scene);
  const riser=stoneWall(2.6,3,.5,{cols:S_,U,seed:7});scene.add(riser);
  const e={sun:'#ffdca0',shade:'#9a7488',fog:'#e8b57a',fogN:14,fogF:45,lamps:[[.9,.6,-1.2,3.2,'#ff7a28',1]]};
  const S={scene,U,cam:camP(),sh,puffs,stones,riser,light:{tint:'#c98a86',rim:'#ffc27a',dir:[-.6,.62,.45]},bg:'linear-gradient(#7fb4d9 0%,#f2c68a 45%,#e8a868 100%)',
    reset(){sh.begin();stones.hide();riser.visible=false;puffs.puff(-9,[])},
    rise(x,z,up,ry){riser.visible=up>0;riser.position.set(x,lerp(-1.6,1.5,up),z);riser.rotation.y=ry},
    tick(t){flames.forEach((f,i)=>{const k=.8+.35*Math.sin(t*(9+i*1.7)+i*2)+.15*Math.sin(t*23+i);f.scale.set(1,k,1);f.position.y=.08+.27*k});fg.material.opacity=.55+.15*Math.sin(t*11)},
    frame(){setEnv(e,F_.t);shadows(scene,[0,0,0],8)}};
  return S}

// ============================================================ the hanging stone bridge at sunset
export function bridgePlace(){
  const scene=new THREE.Scene(),U=leafU('#8a2f48','#ffc0ae',10,60),lm=lmats(U,[['#123a2a','#3d7038'],['#1a4a30','#5a8a3a'],['#3a2a3a','#8a4a4a']]);
  const B=new Build(),S_=['#b8848c','#a8747e','#c89498','#946874'];
  paving(B,-.75,.75,-6,29,0,.55,['#d4a494','#c09084','#e0b4a0','#ac8078']);B.box(1.5,.4,35,'#6a4450',0,-.3,11.5,{mat:'stone',sc:.6});
  for(let i=0;i<9;i++){const z=-4+i*4;B.box(1.0,7,1.0,'#7a5460',0,-4,z,{mat:'stone',sc:.5});for(const s of[-1,1])B.box(.3,1.2,.9,'#946874',s*.62,-.9,z,{rz:s*.6,mat:'stone'})}
  for(let i=0;i<25;i++){const z=-4+i*1.4;for(const s of[-1,1]){B.cyl(.055,.07,.75,'#7a4430',s*.72,.36,z,{mat:'wood'});B.ball(.08,'#c98a5a',s*.72,.76,z);
      for(let k=0;k<6;k++){const u=(k+.5)/6;B.box(.035,.035,.25,'#d89a58',s*.72,.68-.24*4*u*(1-u),z+u*1.4,{rx:-Math.atan(.68*(1-2*u)*-1),sharp:1})}}}
  for(let i=0;i<46;i++){const s=i%2?1:-1,h=5+rn(i)*9,w=2+rn(i+1)*3,x=s*(9+rn(i+3)*14),z=rn(i+4)*60-8,top=-7+h;
    B.box(w,h,2,pick(B,S_),x,-7+h/2,z,{mat:'stone',sc:.3,r:.15});B.box(w+.3,.3,2.3,'#d8aaa0',x,top,z,{mat:'stone'});
    for(let k=0;k<3;k++){B.clump(x-s*(w/2),top-1-k*1.6,z+(rn(i+k)-.5),.4,1.1,.9,40,3,k===2?2:k);B.clump(x+(rn(i*k+2)-.5)*w,top-.6-k,z+1.1,.8,.9,.3,40,3,k&1)}}
  for(let i=0;i<150;i++)B.clump((rn(i)-.5)*44,-6.5-rn(i+1)*1.5,rn(i+2)*62-12,2.2,1,2.2,26,5,i%2);
  // the far gate with the arched blue door, like the baker's
  ashlar(B,-4,4,-3,6,29.6,S_,{rh:.55,bw:1.1,d:.8,hole:(x,y)=>Math.abs(x)<.6&&y>0&&y<1.9});
  B.box(1.5,2.4,.2,'#5a3040',0,1.1,29.9);B.m=new THREE.Matrix4().makeRotationY(PI);door(B,0,-29.45,1.1,1.9,'#2f7fd0');B.m=null;
  B.box(8.3,.35,1.1,'#e0b8a4',0,6.1,29.3,{mat:'stone'});for(const s of[-1,1])for(let i=0;i<5;i++)B.clump(s*(1.5+i*.5),6-i*.5*rn(i),29,.5,.8,.25,60,2,i%2);
  B.done(scene,U,lm);
  const sun=glowSprite(scene,'255,190,110');sun.position.set(-12,6,46);sun.scale.setScalar(16);
  const {sh,puffs}=common(scene),stones=stonesPool(scene);
  const crackLight=new THREE.Group();scene.add(crackLight);{const m=basic('#ffdf9a');for(let i=0;i<7;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.06,.42),m);q.position.set(Math.sin(i*2.2)*.09,.4+i*.36,0);q.rotation.z=Math.sin(i*3.7)*.5;crackLight.add(q)}}
  const cg=glowSprite(crackLight,'255,200,120');cg.position.y=1.4;
  drift(live_,scene,lm[2],30,-6,6,4,2,22,.5,.3,.22);
  const e={sun:'#ffc49a',shade:'#74457a',fog:'#a83a54',fogN:12,fogF:62};
  const S={scene,U,cam:camP(45),sh,puffs,stones,light:{tint:'#a8668a',rim:'#ffb080',dir:[-.6,.62,.4]},bg:'linear-gradient(#2a0f38 0%,#b8324a 40%,#ff8a5a 56%,#a83a54 72%,#2a1630 100%)',
    reset(){sh.begin();stones.hide();crackLight.visible=false;puffs.puff(-9,[])},
    light_(z,o){crackLight.visible=o>0;crackLight.position.set(.3,0,z);crackLight.scale.set(o,o,o);cg.scale.setScalar(2.6*o)},
    tick(t){live_.forEach(f=>f(t))},
    frame(){setEnv(e,F_.t);shadows(scene,[0,0,11],9)}};
  return S}
const live_=[];

// ============================================================ the bedroom: plank floor, plaster wall with a real window onto the town; warm early sun
export function roomPlace(){
  const wx0=1.455,wx1=3.69,wy0=1.105,wy1=3.4,zW=-4;
  const S=stage({sun:'#ffedc8',shade:'#b08c98',fog:'#f0d8c0',fogN:30,fogF:90,bg:'linear-gradient(#8fc8ea 0%,#cfe6ee 25%,#f8e4c0 45%,#e8c8a0 100%)',light:{tint:'#c99a90',rim:'#ffe2a8',dir:[.5,.65,.55]},leafTint:'#fff4dc',
    lamps:[[2.5,2.2,-3.2,3.6,'#a87038']]},(B,scene,live,U,mats)=>{
    for(let i=-14;i<15;i++){for(let z=-4;z<6.5;z+=2.1){B.box(.48,.1,2.07,pick(B,['#c08a58','#b27c4c','#cc9862','#a87448']),i*.5,-.05,z+1+((i&1)?.6:0),{mat:'wood',sc:1.1,r:.012})}}
    const P_='#f1d2a6',p=(x0,x1,y0,y1)=>B.box(x1-x0,y1-y0,.22,P_,(x0+x1)/2,(y0+y1)/2,zW-.11,{mat:'plaster',sc:.4,r:.015,line:false});
    p(-6.4,wx0,0,4.6);p(wx1,6.4,0,4.6);p(wx0,wx1,0,wy0);p(wx0,wx1,wy1,4.6);
    for(let x=-6.2;x<6.3;x+=.36)if(x<wx0-.1||x>wx1+.1)B.box(.33,.86,.05,'#a86a48',x,.43,zW+.03,{mat:'wood'});B.box(12.8,.09,.1,'#8a5034',0,.9,zW+.06,{mat:'wood'});
    for(const x of[wx0-.07,wx1+.07])B.box(.14,wy1-wy0+.28,.16,'#8a5034',x,(wy0+wy1)/2,zW+.06,{mat:'wood'});B.box(wx1-wx0+.5,.16,.2,'#8a5034',(wx0+wx1)/2,wy1+.08,zW+.08,{mat:'wood'});B.box(wx1-wx0+.44,.12,.34,'#a8663a',(wx0+wx1)/2,wy0-.04,zW+.12,{mat:'wood'});
    pot(B,wx1-.18,wy0+.02,zW+.18,.5,'#e4566a');
    // curtain, shelf with a toy boat and books, a child's drawing, wardrobe, door, little table and lamp
    B.box(.05,.05,3,'#6a3a24',(wx0+wx1)/2,3.62,zW+.22,{ry:PI/2});for(let i=0;i<5;i++)B.cyl(.07,.13,2.6,i%2?'#c85a48':'#b84a40',wx1+.16+i*.13,2.3,zW+.2,{s:8});
    B.box(1.7,.07,.3,'#8a5a36',-.4,2.25,zW+.15,{mat:'wood'});['#3f7f7a','#c9593e','#e0a83a','#5a6ab0','#7a9a4a'].forEach((c,i)=>B.box(.09,.34+rn(i)*.1,.22,c,-1.1+i*.1,2.48,zW+.16,{rz:i===4?-.2:0}));B.box(.4,.11,.16,'#a8503c',0,2.36,zW+.16);B.ext([[0,0],[.2,0],[0,.3]],.02,'#fff1d6',-.02,2.42,zW+.16);
    B.box(.9,.7,.04,'#8a5a36',-2.6,2.75,zW+.04);B.box(.78,.58,.03,'#fff6e0',-2.6,2.75,zW+.07,{line:false});B.ext([[0,.18],[.13,0],[0,-.2],[-.13,0]],.02,'#ffd21f',-2.62,2.78,zW+.09);
    B.box(1.25,2.5,.6,'#9a5c38',4.9,1.25,-3.6,{mat:'wood'});for(const s of[-1,1]){B.box(.52,2.0,.04,'#b0704a',4.9+s*.29,1.3,-3.28,{mat:'wood',sc:1.4});B.ball(.045,'#f2c24a',4.9+s*.07,1.25,-3.22)}B.box(1.4,.14,.72,'#8a5034',4.9,2.57,-3.6,{mat:'wood'});
    B.ext(arch(1.15,2.35),.07,'#8a5a36',-5,0,zW+.02,{mat:'wood'});voussoirs(B,-5,0,1.15,2.35,zW+.1,['#c9a47f','#d9b98e'],.16,.14);B.ball(.05,'#f2c24a',-4.65,1.1,zW+.14);
    B.box(.55,.06,.45,'#a46a3e',-3.75,.55,-3.5,{mat:'wood'});for(const s of[-1,1])B.box(.06,.52,.4,'#7c4a2c',-3.75+s*.22,.27,-3.5);B.cyl(.06,.09,.16,'#3f7f7a',-3.75,.67,-3.5);B.cyl(.11,.17,.2,'#ffd884',-3.75,.86,-3.5,{mat:'glow'});
    for(let i=0;i<3;i++)B.box(12.8,.18,.3,'#8a5034',0,4.15+i*.01,zW+.3+i*2.4,{mat:'wood'});
    for(const s of[-1,1])B.box(.2,4.6,10,'#e4c098',s*6.5,2.3,1,{mat:'plaster',sc:.4,line:false});
    // outside the window: the lane, neighbours' houses, and the maze's new wall with its narrow gate
    paving(B,-2,12,-16,-4.4,-.4,.8,['#e0c49c','#d0b088','#e8d0a8']);
    house(B,2.0,-8.6,1.6,2.1,{c:'#f3d29c',roof:'#d2603c',rh:.5});windowArch(B,2.1,.9,-8.57,.4,.55,{shut:'#2f8f86'});house(B,5.4,-9.4,2.0,2.5,{c:'#eab8a0',roof:'#b9503c',rh:.6});windowArch(B,5.0,1.2,-9.37,.4,.55,{shut:'#3f7f4a'});
    const cols=['#aab094','#99a188','#bcc0a2','#8d967f'];ashlar(B,0,12,-.4,6.2,-12,cols,{rh:.55,bw:1.1,d:.5,hole:(x,y)=>Math.abs(x-4.1)<.5&&y<1.9});
    B.box(1.1,2.4,.2,'#241c2c',4.1,.8,-12.6,{line:false});voussoirs(B,4.1,0,.9,2,-11.9,['#ead2a4','#d9bc8c'],.24,.3);
    for(let i=0;i<14;i++){const x=.5+rn(i)*11;for(let j=0;j<6;j++)B.clump(x,6.3-j*.4*(.5+rn(i+1)),-11.6,.45-j*.04,.3,.2,40,1.8,1)}
    cypress(B,3.4,-10.5,1.8);tree(B,7.6,-8.4,1.6,.9);
    shaft(scene,1.3,2.0,-2.6,1.7,5,.62,'#ffe6a8',.24);shaft(scene,.4,2.2,-2.2,.8,5,.62,'#ffe6a8',.18);
    drift(live,scene,mats[2],6,1.4,4,3.4,-7,-5,.4,.25,.12)},{centre:[0,0,-2.5],half:8});
  return bedroom(S)}

// ============================================================ outside the maze: the low stone gate and its garden wall; morning
const grass=(B,z0,z1,n)=>{for(let i=0;i<n;i++){const x=(rn(i+50)-.5)*13,z=z0+rn(i+51)*(z1-z0);if(Math.abs(x)<1.2&&z>-2&&z<2)continue;B.clump(x,.02,z,.12,.07,.12,9,.6,0);if(i%4===0)B.ball(.028,i%8?'#fff6d0':'#f28aa8',x,.1,z,{line:false,s:6,s2:5})}};
const town=(B,list)=>{for(const[x,z,w,h,c,r]of list){house(B,x,z,w,h,{c,roof:r,d:2,dome:r?null:'#4a8ec0'});for(const dx of[-.55,.55])windowArch(B,x+dx,h*.5,z+.02,.42,.62,{shut:'#3f7f7a'})}};
export function lawnPlace(){
  let tall;
  const e={sun:'#fff0d0',shade:'#a498b0',fog:'#d8e8e4',fogN:16,fogF:58,bg:'linear-gradient(#78bce8 0%,#b8dcee 28%,#ffe8c4 48%,#d8dcc0 100%)',light:{tint:'#d0a0a0',rim:'#ffe6b0',dir:[.45,.68,.58]},leafTint:'#fff8e0'};
  const S=stage(e,(B,scene,live,U,mats)=>{
    B.box(40,.1,60,'#8aac58',0,-.08,-20,{mat:'cobble',sc:.6,line:false});paving(B,-1.1,1.1,-7,6.4,0,.48,['#e6c79c','#d8b58e','#edd3a8','#caa684']);grass(B,-8,5,240);
    const C=['#d8c8a4','#c8b898','#e4d4b0','#b8ac90'];
    // knee-high wall both sides, then pillars, lintel and the sign stone
    for(const s of[-1,1]){const x0=s<0?-6.6:1.09,x1=s<0?-1.09:6.6;ashlar(B,x0,x1,0,.44,.1,C,{rh:.22,bw:.55,d:.34});B.box(x1-x0,.09,.46,'#ead8b0',(x0+x1)/2,.48,-.06,{mat:'stone'});
      ashlar(B,s*.88-.2,s*.88+.2,0,1.43,.12,C,{rh:.29,bw:.5,d:.36});for(let i=0;i<5;i++)B.clump(s*(1.15+i*.09),1.85-i*.28,.02,.13,.18,.1,30,.8,i%2)}
    B.box(2.2,.62,.14,'#c9a97e',0,1.74,-.15,{mat:'stone',r:.08});B.box(1.5,.62,.05,'#f6e4b8',0,1.64,-.087,{mat:'stone',r:.03});B.box(2.34,.13,.34,'#ead8b0',0,2.1,-.14,{mat:'stone'});
    for(const s of[-1,1]){B.box(.5,.14,.46,'#ead8b0',s*.88,1.46,-.06,{mat:'stone'});B.ball(.12,'#f2c24a',s*.88,2.27,-.14)}
    for(let i=0;i<9;i++)B.clump(-1+i*.25,2.18+rn(i)*.08,-.14,.17,.1,.16,34,.8,1);
    pot(B,-1.5,0,.5,.9,'#e4566a');pot(B,1.5,0,.55,1,'#f2b630');
    town(B,[[-6,-9,2.6,3.2,'#f3d29c','#c9593e'],[-2.9,-11,2.6,3.6,'#eab8a0','#b9503c'],[1,-12.5,2.8,3,'#f6e2b8',null],[4.4,-10,2.6,3.5,'#eec3a0','#c25a44'],[7.6,-9,2.4,3,'#f0d4a8','#c9593e']]);
    tree(B,-3.6,-4.6,1.7,1.1);tree(B,3.9,-5.4,1.9,1.15);cypress(B,-5.4,-5,2.6);cypress(B,5.8,-4.4,2.2);tree(B,-6.4,-2,1.5,.9);
    ashlar(B,-16,16,0,2.2,-17,['#aab094','#99a188'],{rh:.6,bw:1.8,d:.6});for(let i=0;i<40;i++)B.clump(-16+i*.82,2.3,-16.7,.6,.4,.3,24,2,1);
    shaft(scene,-1.6,3,-4,1.6,7,.5,'#ffe8b0',.2);shaft(scene,2.4,3.2,-6,1.1,7,.5,'#ffe8b0',.16);
    drift(live,scene,mats[2],14,-5,5,3,-4,2,.3,.25,.16)},{centre:[0,0,-2],half:9});
  // while they are still leaving, the maze stands tall behind the gate
  {const U=leafU('#d8e8e4'),B=new Build(),lm=lmats(U,GREENS);tall=new THREE.Group();S.scene.add(tall);
    for(const s of[-1,1]){ashlar(B,s<0?-9:1.2,s<0?-1.2:9,0,4.8,-2.6,['#aab094','#99a188','#bcc0a2'],{rh:.48,bw:.9,d:.5,jit:.06});for(let i=0;i<22;i++){const x=s*(1.4+rn(i+s)*6.5),len=1+rn(i+7)*2.5;for(let j=0;j<len/.25;j++)B.clump(x+Math.sin(j+i)*.12,4.9-j*.25,-2.45,.34*(1-j*.25/len*.6),.18,.12,24,1.1,i&1)}}
    B.done(tall,U,lm)}
  const until=TL.lines[98].t,base=S.tick;S.tick=t=>{base(t);tall.visible=t<until};
  return S}
// the last garden, golden evening, with a little wooden signpost for the end card
export function lawn2Place(){return stage({sun:'#ffd8a0',shade:'#98789c',fog:'#f4c89c',fogN:16,fogF:60,bg:'linear-gradient(#6a78c0 0%,#c890b0 22%,#ffb884 38%,#ffe0a8 50%,#c8b878 100%)',light:{tint:'#d0a0a0',rim:'#ffe6b0',dir:[.5,.62,.55]},leafTint:'#fff0d0'},(B,scene,live,U,mats)=>{
    B.box(40,.1,60,'#90a04c',0,-.08,-20,{mat:'cobble',sc:.6,line:false});paving(B,-2.2,1.4,-6,6.4,0,.5,['#e0bc94','#d0a884','#ecd0a4']);grass(B,-8,5,260);
    B.cyl(.06,.07,2.1,'#7a4a2c',2.16,1.05,-1.9,{mat:'wood'});B.box(1.22,.42,.07,'#c9945a',2.16,2.08,-1.86,{mat:'wood',rz:.07});B.box(1.08,.3,.02,'#f6e4b8',2.16,2.08,-1.815,{rz:.07,line:false});
    const C=['#d8c8a4','#c8b898','#e4d4b0'];ashlar(B,-9,9,0,.5,-3.4,C,{rh:.25,bw:.6,d:.4});B.box(18,.1,.52,'#ead8b0',0,.54,-3.55,{mat:'stone'});
    town(B,[[-6.4,-10,2.6,3.2,'#f3d29c','#c9593e'],[-3,-12,2.6,3.6,'#eab8a0',null],[.6,-11,2.8,3,'#f6e2b8','#c25a44'],[4,-12,2.6,3.6,'#eec3a0','#b9503c'],[7.4,-10,2.4,3,'#f0d4a8','#c9593e']]);
    tree(B,-3.9,-4.6,1.8,1.2);tree(B,4.6,-5,2,1.25);tree(B,-6.6,-2,1.6,1);cypress(B,.6,-6,2.4);cypress(B,-1.6,-7,2);
    for(let i=0;i<12;i++)B.clump(-7+i*1.3,.35,-3,.5,.4,.3,50,1.2,i%2);for(let i=0;i<30;i++)B.ball(.04,i%2?'#f28aa8':'#f2b630',-7+i*.5,.5+rn(i)*.2,-2.75,{line:false,s:6,s2:5});
    bunting(B,[-4.5,3,-4.4],[4.5,3.1,-4.8],.7,26);pot(B,-2.5,0,.4,1.2,'#f28a8a');pot(B,2.9,0,.2,1.1,'#f2b630');
    shaft(scene,-2,3,-4.5,1.8,7,.55,'#ffd890',.22);drift(live,scene,mats[2],24,-5,5,3.4,-4,2,.35,.25,.16)},{centre:[0,0,-2],half:9})}
// the town square after the walls came down: the fountain, the baker's blue door
export function squarePlace(){return stage({sun:'#ffeccc',shade:'#a890a8',fog:'#d8e4ec',fogN:18,fogF:60,bg:'linear-gradient(#72b8e8 0%,#b0dcf0 30%,#fce4bc 50%,#e4cca8 100%)',light:{tint:'#d0a0a0',rim:'#fff0c0',dir:[.45,.68,.58]},leafTint:'#fff4dc'},(B,scene,live,U,mats)=>{
    paving(B,-10,10,-10,6.4,0,.5,['#e6c79c','#d8b58e','#edd3a8','#caa684','#dcbc94']);B.box(40,.1,60,'#b29278',0,-.12,-14,{mat:'cobble',sc:.5,line:false});
    // the same fountain as the night square, in daylight
    const FX=-2.35,FZ=-4.3;for(let i=0;i<12;i++){const a=i/12*PI*2;B.box(.6,.42,.24,'#c8bcc8',FX+Math.sin(a)*1.1,.21,FZ+Math.cos(a)*1.1,{ry:a,mat:'stone'});B.box(.66,.09,.34,'#e8dcd8',FX+Math.sin(a)*1.1,.46,FZ+Math.cos(a)*1.1,{ry:a,mat:'stone'})}
    B.cyl(1.08,1.08,.04,'#58b8d8',FX,.34,FZ,{s:20,line:false});B.cyl(.24,.32,.9,'#d8ccd0',FX,.75,FZ,{mat:'stone'}).cyl(.6,.2,.24,'#e4d8d8',FX,1.3,FZ,{mat:'stone',s:16});B.ball(.17,'#c8bcc8',FX,1.62,FZ,{sy:1.5,mat:'stone'}).ball(.1,'#c8bcc8',FX-.14,1.84,FZ,{mat:'stone'});B.ext([[0,0],[.28,.14],[.18,-.02],[.3,-.14]],.06,'#c8bcc8',FX+.08,1.5,FZ-.03);
    // the baker's house with the blue door
    house(B,2.2,-4.9,2.6,3.2,{c:'#f6e2b8',roof:'#c25a44',rh:.7});door(B,2.0,-4.87,1.0,1.75,'#2f7fd0');windowArch(B,1.4,2.05,-4.86,.55,.75,{shut:'#b0503a',flowers:'#f2b630'});windowArch(B,2.9,2.05,-4.86,.55,.75,{shut:'#b0503a'});awning(B,3.1,1.65,-4.85,1.0,'#d9962e');stall(B,3.7,-4.3,1.2,['bread','bread','#e8862e']);
    town(B,[[-6.6,-6.5,2.6,3.5,'#f3d29c','#c9593e'],[-4.4,-9,2.6,3.9,'#eab8a0','#b9503c'],[-.6,-9.4,2.8,3.2,'#eec3a0',null],[5.4,-7,2.6,3.6,'#f0d4a8','#c9593e'],[8,-5,2.4,3,'#f2dcb4','#c25a44']]);
    for(const[x,z]of[[-7,-14],[-3,-15],[2,-14.5],[6,-15],[10,-13]])house(B,x,z,3.4,4.6+rn(x+9)*1.4,{c:'#f0d8b0',roof:'#c94f3c',rh:.9});
    tree(B,-5.6,-3,1.7,1);tree(B,6.2,-2.8,1.9,1.05);cypress(B,.2,-7.6,2.6);
    pot(B,.9,0,-4.4,1.1,'#e4566a');pot(B,3.1,0,-4.45,.9,'#f2b630');pot(B,-4,0,-3.4,1.2,'#e4566a');
    bunting(B,[-5,3.3,-5],[1,3.8,-5.6],.5,22);bunting(B,[1,3.8,-5.6],[6,3.2,-4.4],.4,18);
    shaft(scene,.4,3.2,-4.6,2.2,7,.5,'#ffe2ac',.18);drift(live,scene,mats[1],30,-6,6,4,-5,2,.35,.3,.2)},{centre:[0,0,-3],half:10})}

// ============================================================ the town from above: the walls were its own streets
export function townPlace(){
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(540/1890)*180/PI,16/9,1,300);cam.position.set(0,33,25);cam.lookAt(0,0,.6);cam.updateMatrixWorld();
  const U=leafU('#f0cbb4','#fff4e4',50,120),lm=lmats(U,[['#356e28','#97c43e'],['#2a5a30','#6a9c44']]);
  const B=new Build(),W=new Build(),walls=new THREE.Group();scene.add(walls);
  B.box(120,.4,90,'#f0dcb4',0,-.22,0,{mat:'cobble',sc:.4,line:false});
  const roofs=['#d0503a','#c4452f','#dc6240','#3f9a92'],cs=['#ffe9c4','#fbdcb0','#fff2d8','#f6cdb0'];
  for(let j=-8;j<=8;j++)for(let i=-11;i<=11;i++){const x=i*2.5,z=j*2.5,k=i*31+j*7+900;if(Math.abs(i)<2&&Math.abs(j)<2)continue;
    if(rn(k)<.3){const h=1.1+rn(k+1)*1.1,c=cs[rn(k+2)*4|0],rc=roofs[rn(k+3)*rn(k+4)*4|0];B.box(1.7,h,1.7,c,x,h/2,z,{mat:'plaster',sc:.3,r:.1});for(const q of[-1,1])B.box(1.25,.16,1.9,rc,x+q*.48,h+.38,z,{rz:-q*.66,mat:'roof',sc:.9});B.ext([[-.85,0],[.85,0],[0,.72]],1.6,c,x,h,z-.8,{line:false})}
    else{if(rn(k+5)<.72){W.box(2.5,1.9,.5,'#b9b49a',x,.95,z+1.25,{mat:'stone',sc:.4,r:.08});W.clump(x,1.95,z+1.25,1.25,.25,.35,34,3,k&1)}
      if(rn(k+6)<.6){W.box(.5,1.9,2.5,'#a9a48e',x+1.25,.95,z,{mat:'stone',sc:.4,r:.08});W.clump(x+1.25,1.95,z,.35,.25,1.25,34,3,(k+1)&1)}
      if(rn(k+7)>.82){B.cyl(.1,.14,.7,'#7a5238',x,.35,z);B.clump(x,1,z,.6,.6,.6,50,2.4,1)}}}
  // the square: the fountain and the house with the blue door
  B.cyl(2,2.15,.5,'#d8c8c8',-1,.25,0,{s:12,mat:'stone'}).cyl(1.75,1.75,.08,'#4ab0d8',-1,.52,0,{s:16}).cyl(.22,.4,1.3,'#e4d8d8',-1,1,0,{mat:'stone'}).cyl(.75,.25,.25,'#e4d8d8',-1,1.65,0,{s:12});
  B.box(2.2,2,1.8,'#fff2d8',2.6,1,-1,{mat:'plaster',sc:.3});for(const q of[-1,1])B.box(1.5,.18,2,'#c4452f',2.6+q*.6,2.45,-1,{rz:-q*.66,mat:'roof',sc:.9});B.box(.7,1.15,.08,'#2f7fd0',2.6,.58,-.06);
  B.done(scene,U,lm);W.done(walls,U,lm);
  const {sh,puffs}=common(scene);sh.group.visible=false;
  const e={sun:'#ffe0b8',shade:'#9884b0',fog:'#f0cbb4',fogN:55,fogF:120};
  const S={scene,cam,U,sh,puffs,light:{tint:'#d0a0a0',rim:'#fff0c0',dir:[.5,.72,.45]},bg:'#f0cbb4',plate:true,mix(k){walls.scale.y=lerp(1,.14,clamp(k))},
    reset(){walls.scale.y=1;sh.begin()},
    view(cx,cy,s){cx=clamp(cx,960/s,1920-960/s);cy=clamp(cy,540/s,1080-540/s);cam.setViewOffset(1920,1080,cx-960/s,cy-540/s,1920/s,1080/s);LIGHT.zoom.value=s},
    tick(t){U.time.value=t},frame(){setEnv(e,F_.t);shadows(scene,[0,0,0],32)}};
  return S}
