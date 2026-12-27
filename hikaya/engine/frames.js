// six event style frames. set(scene,HK) builds the 3D world; draw(pr) returns [behind near-hull, above it, on top] SVG.
const ms=u=>u*1.9/340;
const at=(pr,x,y,z,o,obj)=>{const p=pr(x,y,z,obj);return man({x:p.x,y:p.y,s:ms(p.u),...o})};
const depthSort=a=>a.sort((p,q)=>p[0]-q[0]).map(p=>p[1]()).join('');
const FRAMES=[];
const noon={sky:[[0,'#3f97dd'],[.34,'#8fcdf0'],[.52,'#fbe6b8'],[1,'#fbe6b8']],hemi:['#d8ecff','#c49a70',1.35],key:['#ffe2b0',2.9,[-20,28,22]],fog:['#e9dfc4',45,130]};

// ───────── 1 Tripoli harbour by day ─────────
FRAMES.push({set(s,H){H.setSky(s,{...noon,sun:[120,90,26,'#fff2c0'],clouds:[[300,150,60,'#fff',.85],[640,90,42,'#fff',.7],[860,200,36,'#fff',.55]]});
  H.sea(s,{color:'#1f8ea6',amp:.14});const{box,M,group}=H;
  box(s,70,1.2,30,M('#d3b88e'),0,.0,-27);H.crenWall(s,-26,5,-12.4,2.1,1,'#dfc095');H.bastion(s,-13,-12,1.7,3.1,'#d6b286');H.bastion(s,5,-12,1.9,3.3,'#d6b286');H.bastion(s,-25,-12,1.8,3,'#d6b286');
  H.city(s,{x0:-27,x1:5,z:-15,rows:5,y:1.2,step:.85,minarets:[[-18,-19,9],[-5.5,-21,10.5],[2,-17,7]],palms:[[-21,-13.8,1.1],[-9,-13.8,.9],[-1.5,-13.8,1.2],[-14,-18,1.3]]});
  H.castle(s,13.2,-13,{y:.4});H.city(s,{x0:19,x1:30,z:-18,rows:3,y:.6,palms:[[18.6,-12.5,1.2]]});
  // stone jetty in the foreground
  box(s,15,1.5,7,M('#c3a57c'),-11.5,.1,6.2);box(s,15.2,.2,7.2,M('#d9bd90'),-11.5,.9,6.2);for(let i=0;i<14;i++)box(s,.95,.45,.1,M(i%2?'#ae9069':'#cdae84'),-18.4+i*1.03,.35,9.75);
  for(const x of[-13,-8,-4.6])H.cyl(s,.17,.2,.55,M('#5a3a26'),x,1.25,9.2);
  for(const[x,z]of[[-12.6,4.3],[-11.9,4.6],[-12.3,5.2]]){const g=group(s,x,1,z);H.sph(g,.38,M('#b8874a'),0,.3,0).scale.set(1,1.15,1);H.cyl(g,.14,.19,.3,M('#b8874a'),0,.76,0)}box(s,.9,.7,.9,H.planks('#a87444','#6e4a2c',1,1),-10.7,1.35,4.2);
  // shipping
  const b=(x,z,len,ry,o)=>{const q=H.boat(s,{len,...o});q.position.set(x,.1,z);q.rotation.y=ry;return q};
  this.boats=[b(.2,4.5,2.7,.18,{layer:1,sail:null}),b(5,-3,3,-.35,{col:'#5a3a5a'}),b(12,-6,2.2,2.9,{}),b(-7,-5,2,.25,{sailC:'#e9c9a0'}),b(17,2,1.6,-.6,{})];
  const f=H.frigate(s,{furled:1,flag:null,cols:{body:'#5a3a2a',stripe:'#c9573a',top:'#3a2a22'}});f.position.set(17.5,0,-3);f.rotation.y=2.5;f.scale.setScalar(.55);
  return{cam:{p:[0,6.8,21],l:[-.4,3,-6],fov:39},wl:0}},
 lk:{rim:'#ffe2a6',so:.34},
 draw(pr){const L1=[];const add=(z,fn)=>L1.push([z,fn]);
  const P=(x,z,o,y=1)=>add(z,()=>at(pr,x,y,z,{shadow:1,...o}));
  // porters, fishermen, family on the jetty
  P(-9.3,6.6,{...townman(1),dir:1,lL:[-22,4],lR:[24,0],aL:[150,35],aR:[140,40],face:'calm',hold:G(0,-30,1,E(0,0,54,34,'#c9a05a',7)+L('M-40 -6 Q0 10 40 -6 M-30 14 Q0 24 30 14','#8a6a34',5))});
  P(-6.9,7.6,{...townwoman(0),dir:1});P(-5.9,8.1,{...childP(1),dir:1,aL:[-30,20],aR:[130,20],face:'happy'});
  P(-12.2,7.4,{...guard(1),dir:1,face:'calm'});P(-7.9,3.6,{...townman(2),dir:-1,aR:[60,40]});P(-10.6,2.9,{...townwoman(3),dir:1});
  // fisherman hauling a net at the jetty end
  add(7.9,()=>at(pr,-4.5,1,7.9,{...townman(3),dir:1,lean:14,aL:[62,8],aR:[74,6],lL:[-24,6],lR:[30,-10],face:'stern',shadow:1}));
  add(8,()=>{const a=pr(-4.0,2.1,7.9),b=pr(-4.6,1.3,9.2);return rope(a.x,a.y,b.x,b.y,26,4)});
  let boats='';const q=this.boats[0];boats+=at(pr,-.9,.25,0,{...townman(5),dir:1,aL:[70,20],aR:[55,30],hold:oar(-38,120)},q)+at(pr,1.1,.25,0,{...townman(0),dir:-1,aR:[120,30]},q);
  let g='';for(const[x,y,s]of[[560,230,1],[640,190,.7],[1010,150,.85],[1530,120,.6]])g+=gull(x,y,s);
  // foam on the water around hulls and wall
  let fm='';for(const b of this.boats){fm+=foam([-2,-1,0,1,2].map(x=>{const p=pr(x,.0,.8,b);return[p.x,p.y,p.u*.6]}),1,'#dff4f4',3)}
  return[g+fm+boats+depthSort(L1),'','']}});

// ───────── 2 Philadelphia on the reef ─────────
const autumn={sky:[[0,'#46607e'],[.3,'#7f9bb2'],[.55,'#d7d4c4'],[1,'#d7d4c4']],hemi:['#cfe0f0','#3f5a60',1.5],key:['#fff0d0',2.4,[-14,22,20]],fog:['#b9c3c2',40,120],clouds:[[180,120,90,'#e9edf0',.75],[640,70,70,'#5f7488',.6],[1010,150,100,'#eef0ee',.7],[380,230,60,'#aab9c4',.6],[860,260,55,'#f4f2ea',.5]]};
FRAMES.push({set(s,H){H.setSky(s,autumn);H.sea(s,{color:'#1d6272',amp:.42});
  const f=this.f=H.frigate(s,{flagY:4.5});f.position.set(-.6,.55,0);f.rotation.set(.25,-.12,.15);
  H.rocks(s,[[7.6,-.35,2.2,1.5],[9.4,-.5,.6,1.1],[6.2,-.6,3.2,1.2],[10.6,-.55,3,0.8],[5,-.75,3.9,1],[11.5,-.7,-1,1.4],[8.4,-.75,4.6,.8],[-1,-.9,4.4,1]]);
  return{cam:{p:[5.5,8.4,23.5],l:[.4,4.3,0],fov:40,roll:-.025},wl:.02}},
 lk:{rim:'#dfeeff',sh:'#1d2a4c',so:.45},grade:'radial-gradient(ellipse at center,transparent 58%,rgba(8,18,34,.55) 118%)',
 draw(pr){const f=this.f,H=HK,dy=x=>H.deckY(x/H.L2);
  const roll=(()=>{const a=pr(-4,1.8,0,f),b=pr(4,1.8,0,f);return Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})();
  const D=(x,z,o)=>at(pr,x,dy(x),z,{rot:roll,...o},f);
  let back=D(-6.6,-.3,{...CAST.bainbridge,dir:1,aR:[105,12],aL:[-70,-30],face:'shout'})+D(-5.2,.4,{...sailor(1),dir:1,rot:roll+16,aL:[150,20],aR:[120,30],face:'shock'})
   +D(-3.1,-.2,{...sailor(2),dir:1,rot:roll+34,aL:[-120,-30],aR:[140,20],lL:[-45,30],lR:[20,-10],face:'shout'})
   +D(-.8,.6,{...sailor(3),dir:-1,rot:roll-20,aL:[120,40],aR:[160,20],face:'shock'})+D(1.6,.1,{...sailor(4),dir:1,rot:roll+52,aL:[160,10],aR:[130,30],lL:[-60,50],lR:[-20,20],face:'shout'})
   +D(3.7,.5,{...sailor(0),dir:1,rot:roll+8,aL:[50,30],aR:[95,10],face:'shock'})+D(5.6,0,{...CAST.quba,hat:null,dir:-1,rot:roll-28,aL:[150,20],aR:[165,10],face:'shock'});
  // two sailors thrown over the side
  let mid='';const a=pr(2.2,3.4,2.5,f);
  mid+=man({x:a.x,y:a.y,s:ms(a.u),...sailor(7),rot:118,aL:[140,30],aR:[95,30],lL:[-40,40],lR:[30,10],face:'shout',dir:1});
  const h=pr(6.3,5.6,1.2,f);mid+=flyingHat(h.x,h.y,h.u/130,-28)+L(`M${h.x-90} ${h.y+50} q30 -26 60 -30 M${h.x-60} ${h.y+74} q30 -26 56 -28`,'#fff',6,'opacity=".8"');
  // spray where hull meets reef, foam along the waterline
  const wl=[];for(let i=0;i<=30;i++){const x=-8+i*.55,p=pr(x,0,H.hw(x/H.L2)*.96+.1);wl.push([p.x-18,p.y+4,p.u])}
  let top=foam(wl,1,'#edf8f8',5);
  const sp=(x,y,z,k,sd)=>{const p=pr(x,y,z);return splash(p.x,p.y,p.u/62*k,sd)};
  top+=sp(8.6,0,1.6,1.25,1)+sp(7,0,2.9,.85,7)+sp(10,0,-.2,.7,3)+sp(5,0,3.4,.45,11)+sp(1.2,0,3,.5,9)+sp(-4.6,0,3.1,.55,13)+sp(-7.8,0,2,.4,2);
  for(let i=0;i<70;i++){const p=pr(5+rnd(i)*6,.2+rnd(i+3)*2.6,rnd(i+9)*3);top+=C(p.x,p.y,2+rnd(i+5)*5,'#f2fbfc',0,`opacity="${.5+rnd(i)*.5}"`)}
  for(const r of[[6.8,3.6],[9.8,2.6],[11,.5]]){const p=pr(r[0],0,r[1]);top+=foam([[p.x,p.y,p.u],[p.x+40,p.y+8,p.u]],1,'#fff',r[0])}
  return[back,mid+top,'']}});

// ───────── 3 lightening the ship, gunboats closing in ─────────
FRAMES.push({set(s,H){H.setSky(s,{sky:[[0,'#3d4f7a'],[.28,'#8d8fae'],[.52,'#ffd29a'],[1,'#ffd29a']],hemi:['#dbe2ff','#4a5a68',1.35],key:['#ffc680',3,[-26,12,14]],fog:['#d9b79a',42,120],sun:[150,262,24,'#ffdc9a'],clouds:[[300,110,80,'#6a6f92',.7],[760,170,95,'#f6c9a0',.6],[520,230,55,'#c79aa0',.55],[940,70,60,'#565f86',.6]]});
  H.sea(s,{color:'#1f5a74',amp:.3});
  const f=this.f=H.frigate(s,{fallen:0,fallAng:-.8,flagY:4.5,furlUp:1});f.position.set(-3.4,.35,-4);f.rotation.set(.2,-.2,.085);
  H.rocks(s,[[5.4,-.5,-3,1.2],[6.8,-.6,-1.4,.9],[-10,-.6,-1,1]]);
  // guns going over the side
  const gb=(x,z,len,ry,o)=>{const q=H.boat(s,{len,layer:2,...o});q.position.set(x,.12,z);q.rotation.y=ry;return q};
  this.b1=gb(7.4,4.6,3.6,3.3,{col:'#2f6b6a',sailC:'#ecd9ac'});this.b2=gb(-7.6,8,2.9,.3,{col:'#7a3a2a',sail:null});this.b3=gb(14,-6,2.6,3.5,{layer:null});
  return{cam:{p:[1.5,6.6,24],l:[.6,3.3,0],fov:40},wl:.02}},
 lk:{rim:'#ffd08a',sh:'#232a5a',so:.45},grade:'radial-gradient(ellipse at center,transparent 58%,rgba(32,12,44,.5) 118%)',
 draw(pr){const f=this.f,H=HK,dy=x=>H.deckY(x/H.L2),D=(x,z,o)=>at(pr,x,dy(x),z,{rot:5,...o},f);
  let back=D(-6.8,-.2,{...CAST.bainbridge,dir:1,aR:[95,15],face:'shout'})+D(-4.6,.9,{...sailor(0),dir:1,lean:20,aL:[92,8],aR:[80,12],lL:[-34,8],lR:[30,-18],face:'shout'})+D(-5.6,.9,{...sailor(5),dir:1,lean:22,aL:[88,10],aR:[78,14],lL:[-36,6],lR:[28,-16],face:'stern'})
   +D(-1.4,1.1,{...sailor(2),dir:1,lean:26,aL:[100,6],aR:[86,8],lL:[-38,4],lR:[32,-20],face:'shout'})+D(.9,.8,{...CAST.quba,hat:null,dir:-1,aL:[150,25],aR:[120,30],face:'shock'})+D(3.4,.4,{...sailor(4),dir:1,aR:[140,20],aL:[110,20],face:'shout'})+D(-2.9,-.6,{...sailor(3),dir:-1,aL:[60,60],aR:[75,50]});
  const wl=[];for(let i=0;i<=30;i++){const x=-8+i*.55,p=pr(x,0,H.hw(x/H.L2)*.96+.15,f);wl.push([p.x,pr(x,0,-4+H.hw(x/H.L2)+.2).y,p.u])}
  let mid=foam(wl,1,'#f3efe6',7);
  const sp=(x,z,k,sd)=>{const p=pr(x,0,z);return splash(p.x,p.y,p.u/60*k,sd,'#f6f1ea')};
  mid+=sp(-4.6,.5,.6,4)+sp(-1,1.1,.85,8)+sp(2.2,0,.45,12);
  const gunAt=(x,y,z,r,k)=>{const p=pr(x,y,z),q=p.u/62*k;return G(p.x,p.y,q,P('M-70 14 h66 v34 h-66z','#7a4a2a',7)+C(-56,52,15,'#5a3620',6)+C(-18,52,15,'#5a3620',6)+P('M-66 -18 Q-80 4 -64 24 L86 14 L88 -10Z','#3a3f4c',7)+L('M78 -14 v30 M34 -15 v34','#191b22',9)+C(-76,4,10,'#3a3f4c',5)+L('M-56 -6 L66 -2','#9aa4ba',5),r)+L(`M${p.x-30*q} ${p.y-50*q} l${-8*q} ${-44*q} M${p.x+8*q} ${p.y-58*q} l${-4*q} ${-48*q} M${p.x+46*q} ${p.y-48*q} l0 ${-40*q}`,'#fff',6,'opacity=".8"')};
  mid+=gunAt(-4.9,.95,1.6,-58,.62)+gunAt(-1.5,.85,2.0,-128,.7)+gunAt(2.0,.6,1.4,40,.55);
  const hat=pr(2.6,.15,.8);mid+=flyingHat(hat.x,hat.y,hat.u/150,14)+foam([[hat.x,hat.y+6,hat.u]],1,'#fff',2);
  // falling foremast hits the water
  mid+=sp(9.4,-1.4,.8,6);
  // gunboat crews
  const B=(b,x,o,y=.08)=>at(pr,x,y,0,o,b),R1=[];
  let crew='';const b1=this.b1,b2=this.b2;
  crew+=B(b1,-2.5,{...guard(1),noLegs:1,dir:-1,aL:[20,20],aR:[60,40],face:'stern'})+B(b1,-1.2,{...guard(2),dir:-1,noLegs:1,lean:12,aL:[72,20],aR:[60,35],hold:oar(-40,56),face:'calm'})+B(b1,.15,{...guard(3),dir:-1,noLegs:1,lean:12,aL:[72,20],aR:[60,35],hold:oar(-40,56)})+B(b1,1.5,{...guard(0),dir:-1,noLegs:1,lean:12,aL:[72,20],aR:[60,35],hold:oar(-40,56)})+B(b1,2.85,{...guard(5),noLegs:1,dir:-1,aR:[112,8],aL:[-20,10],face:'shout'},.2);
  crew+=B(b2,-1.6,{...guard(6),dir:1,noLegs:1,lean:14,aL:[72,20],aR:[60,35],hold:oar(-40,56)})+B(b2,-.2,{...guard(7),dir:1,noLegs:1,lean:14,aL:[72,20],aR:[60,35],hold:oar(-40,56)})+B(b2,1.3,{...guard(4),noLegs:1,dir:1,aR:[140,15],hold:scimitar(20),face:'shout'});
  let fm='';for(const b of[b1,b2,this.b3])fm+=foam([-3,-2,-1,0,1,2,3].map(x=>{const p=pr(x,-.1,1,b);return[p.x,p.y,p.u*.7]}),1,'#fbf3e6',9);
  return[back,mid+crew,fm+gull(1500,170,.8)+gull(1600,215,.6)]}});

// ───────── 4 captives through the city gate ─────────
FRAMES.push({set(s,H){H.setSky(s,{sky:[[0,'#7d8ca0'],[.3,'#aab4bd'],[.55,'#d8d3c6'],[1,'#d8d3c6']],hemi:['#dfe6f0','#8a7460',1.55],key:['#f2e8da',1.7,[-10,20,16]],fog:['#c2c0b8',34,90],clouds:[[220,100,100,'#e6e6e4',.7],[700,60,90,'#8d98a6',.55],[900,180,80,'#d4d6d8',.6]]});
  const{box,M}=H;box(s,60,.4,60,M('#b59a76'),0,-.2,0);for(let i=0;i<520;i++){const x=-12+(i%26)*.95+(Math.floor(i/26)%2)*.45,z=-9+Math.floor(i/26)*.85;box(s,.82,.04,.72,M(['#a98e6c','#bfa580','#b49973','#c6ad87'][i%4]),x,.01,z,false)}
  H.gate(s);
  H.city(s,{x0:-9,x1:9,z:-12,rows:4,y:0,step:1.25,minarets:[[1.1,-17,9]],palms:[[-2.6,-9,1],[3,-10,.85]]});
  for(const[x,c]of[[-6.3,'#a8413a'],[6.3,'#2f6b78']]){const q=box(s,2.6,.1,1.3,M(c),x,3.1,.6);q.rotation.x=.28;for(const d of[-1.2,1.2])H.cyl(s,.05,.05,3,M('#5a3a26'),x+d,1.5,1.15)}
  for(const[x,z]of[[-7.6,1],[-7,1.5],[7.4,1.2]]){H.sph(s,.42,M('#b8774a'),x,.4,z).scale.set(1,1.2,1);H.cyl(s,.14,.2,.3,M('#b8774a'),x,.92,z)}
  return{cam:{p:[.6,4.3,15],l:[0,3.1,0],fov:43},wl:-9}},
 lk:{rim:'#eef2ff',sh:'#2a2c48',so:.44},grade:'linear-gradient(rgba(90,110,140,.10),rgba(90,110,140,.10)),radial-gradient(ellipse at center,transparent 58%,rgba(20,18,30,.52) 118%)',
 draw(pr){const A=[];const P=(x,z0,o,y=0)=>{const z=z0>0?z0*.84:z0;A.push([z,()=>at(pr,x,y,z,{shadow:1,...o})])};
  const walk=(k)=>k?{lL:[-20,6],lR:[22,-2]}:{lL:[18,-8],lR:[-16,2]};
  // the column of captives coming through the arch
  P(.55,6.6,{...CAST.bainbridge,hat:null,dir:-1,face:'stern',aL:[-6,6],aR:[8,6],...walk(1)});
  P(-.75,5.2,{...sailor(0),dir:-1,face:'sad',tilt:8,aL:[-4,4],aR:[6,4],...walk(0)});
  P(.45,3.8,{...CAST.quba,hat:null,dir:-1,face:'sad',tilt:10,aL:[10,40],aR:[22,60],...walk(1)});
  P(-.55,2.4,{...sailor(2),dir:-1,face:'sad',...walk(0)});P(.65,1.1,{...sailor(3),dir:-1,face:'calm',...walk(1)});P(-.3,-.1,{...sailor(5),dir:-1,face:'sad',tilt:8,...walk(0)});P(.5,-1.3,{...sailor(1),dir:-1,...walk(1)});P(-.45,-2.6,{...sailor(4),dir:-1,face:'sad',...walk(0)});P(.3,-3.9,{...sailor(6),dir:-1});
  // guards
  P(-2.35,4.2,{...guard(0),dir:1,face:'calm',aR:[30,50]});P(2.4,2.4,{...guard(1),dir:-1,face:'stern',aR:[30,50]});P(-2.2,.3,{...guard(2),dir:1});
  // townspeople on both sides
  P(-5.6,6.4,{...townwoman(0),dir:1,face:'calm'});P(-4.5,6.9,{...childP(0),dir:1,aR:[95,20],face:'shock',lx:5});P(-6.9,5.6,{...townman(0),dir:1,aR:[40,60]});
  P(-4.2,4.1,{...townman(1),dir:1,face:'calm'});P(-5.7,3.2,{...townwoman(1),dir:1});P(-3.6,1.9,{...townman(5),dir:1});P(-7.3,2.6,{...townman(2),dir:1});P(-4.9,1,{...townman(3),dir:1});P(-6.4,.5,{...townwoman(2),dir:1});
  P(5.3,6.2,{...townman(4),dir:-1,aR:[20,90]});P(4.3,6.9,{...childP(2),dir:-1,face:'calm'});P(6.6,5.2,{...townwoman(3),dir:-1});P(4.4,3.9,{...townwoman(0),dir:-1,face:'shock'});P(5.9,3.1,{...townman(6),dir:-1});P(3.9,1.4,{...townman(7),dir:-1});P(7.2,2.2,{...townman(0),dir:-1});P(5,.7,{...townwoman(1),dir:-1});P(6.6,.6,{...townman(9),dir:-1});
  let g=depthSort(A);
  for(let i=0;i<26;i++){const p=pr((rnd(i)-.5)*4,.05+rnd(i+2)*.3,-2+rnd(i+5)*9);g+=C(p.x,p.y,10+rnd(i+8)*26,'#d8c7a8',0,'opacity=".2" style="filter:blur(9px)"')}
  return[g,'','']}});

// ───────── 5 night: Intrepid slides toward the frigate ─────────
const night={sky:[[0,'#050a22'],[.34,'#121e4e'],[.55,'#33447e'],[1,'#33447e']],hemi:['#6f86d8','#101830',1.15],key:['#a9bcff',1.5,[16,22,10]],fog:['#1c2956',34,110],stars:1};
FRAMES.push({set(s,H){H.setSky(s,{...night,crescent:[190,105,30],clouds:[[330,150,60,'#2a3a72',.55],[800,70,70,'#1a2656',.7]]});
  H.sea(s,{color:'#0c1c3e',amp:.13,rough:.22,metal:.45});
  const f=this.f=H.frigate(s,{furled:1,lit:1,flag:null});f.position.set(4.4,0,-3.5);f.rotation.y=-.16;
  H.lamp(f,-8.6,3.3,.6,30,'#ffb14a',11);H.lamp(f,-1.6,2.55,1.5,18,'#ffb14a',8);H.lamp(f,5.6,2.6,1.2,14,'#ffb14a',8);
  H.box(s,44,1,8,H.M('#1a2240'),-30,0,-41);H.city(s,{x0:-50,x1:-9,z:-40,rows:4,y:.5,step:1,lit:1,cols:['#8d93b8','#7a80aa','#9aa0c4','#6f76a0','#888fb4'],minarets:[[-30,-44,10],[-17,-43,8]]});H.castle(s,-6,-42,{lit:1,c:'#7a6f8a',y:0});
  const b=this.b=H.boat(s,{len:4,layer:2,col:'#4a3226',stripe:'#6a5236',sailC:'#8d93ad',mh:4.6,belly:.6});b.position.set(-5.6,.1,6.2);b.rotation.y=.12;
  H.lamp(s,-1,3,9,3,'#8aa0ff',14);
  return{cam:{p:[-.6,4.6,21.5],l:[-.2,3.4,0],fov:41},wl:.02,exposure:1.15}},
 lk:{rim:'#9ab8ff',sh:'#060a2a',so:.62,sd:-1,out:'#7f98d8'},grade:'radial-gradient(ellipse at center,transparent 55%,rgba(2,4,18,.7) 118%)',
 draw(pr){const f=this.f,b=this.b,H=HK,dy=x=>H.deckY(x/H.L2);
  const lampAt=(x,y,z,r,o=.75)=>{const p=pr(x,y,z,f);return glowR(p.x,p.y,r,'#ffb14a',o)+C(p.x,p.y,6,'#fff0c0',0)};
  let back=at(pr,-6.4,dy(-6.4),1,{...guard(1),dir:-1,face:'stern',lean:12,aR:[105,20],hold:L('M0 0 v18',INK,6)+R(-15,18,30,36,'#ffd27a',6,5)},f)+at(pr,-4.9,dy(-4.9),.7,{...guard(2),dir:-1,face:'calm'},f)+at(pr,2.4,dy(2.4),.8,{...guard(0),dir:-1,aR:[20,60]},f);
  let mid=lampAt(-8.6,3.3,.6,170)+lampAt(-1.6,2.55,1.5,120,.6)+lampAt(5.6,2.6,1.2,100,.5)+lampAt(-6.9,3.0,1.4,120,.6);
  // reflections
  const refl=(x,z,len,w,c,n=14,sd=1)=>{const p=pr(x,0,z);let g='';for(let i=0;i<n;i++){const k=i/n;g+=E(p.x+(rnd(i+sd)-.5)*w*(1+k),p.y+8+k*len,w*(.5+rnd(i*3+sd)*.7)*(1-k*.5),2.5+rnd(i)*3,c,0,`opacity="${.6*(1-k)}" style="mix-blend-mode:screen"`)}return g};
  mid+=refl(2.6,-1.6,200,18,'#ffb14a',15,5)+refl(9.8,-2,150,14,'#ffb14a',12,8)+refl(1,2,260,30,'#cfdcff',20,6);
  const wl=[];for(let i=0;i<=26;i++){const x=-8+i*.64,p=pr(x,0,H.hw(x/H.L2)*.96+.12,f);wl.push([p.x,p.y+3,p.u])}mid+=`<g opacity=".6">${foam(wl,1,'#6f86c0',4)}</g>`;
  // Intrepid: most men lying low, Catalano at the helm, Decatur crouched beside him
  const B=(x,y,z,o)=>at(pr,x,y,z,o,b);
  let crew=B(-1.9,0,.2,{...CAST.catalano,noLegs:1,dir:1,face:'calm',lx:5,aR:[55,45],aL:[30,30],hold:L('M-40 -10 L60 34',INK,15)+L('M-40 -10 L60 34','#8a5a32',8),holdL:1})
   +B(-.75,-.45,.35,{...CAST.decatur,noLegs:1,dir:1,face:'stern',lean:14,aR:[60,60],aL:[20,40]});
  for(const[x,i,fc]of[[.15,1,'stern'],[.9,2,'calm'],[1.6,0,'stern'],[2.25,3,'calm']])crew+=B(x,-.6-(i%2)*.1,.15,{...sailor(i),noLegs:1,dir:1,face:fc,lean:24,lx:5,aR:[70,70],aL:[40,60]});
  let fm=foam([-4,-3,-2,-1,0,1,2,3,4].map(x=>{const p=pr(x,-.1,1.1,b);return[p.x,p.y,p.u*.8]}),1,'#8ea6dc',11);
  for(let i=0;i<9;i++){const p=pr(-4.4-i*.7,0,.4+(i%3-1)*.5,b);fm+=E(p.x,p.y,70-i*5,5,'#8ea6dc',0,`opacity="${.5-i*.05}"`)}
  return[back,mid+crew,fm]}});

// ───────── 6 the frigate burning, city lit orange ─────────
FRAMES.push({set(s,H){H.setSky(s,{sky:[[0,'#0c0a24'],[.3,'#2a1640'],[.55,'#a8452a'],[1,'#a8452a']],hemi:['#7a6ab0','#4a2018',.9],key:['#ff8a3a',2.4,[2,9,-8]],fog:['#5a2a32',40,120],stars:1,crescent:[890,66,20]});
  H.sea(s,{color:'#1c1a3a',amp:.2,rough:.55,metal:.2});const{box,M}=H;
  const f=this.f=H.frigate(s,{furled:1,flag:null,nogun:1,cols:{body:'#140e10',stripe:'#3a2418',top:'#120c0e',low:'#1a0e0c'}});f.position.set(1,0,-8);f.rotation.set(.05,-.1,-.03);
  H.lamp(s,-1,5,-6,260,'#ff7a22',40);H.lamp(s,5,3,-5,160,'#ff9a2a',30);
  // the town shore: castle on the right, houses on the left
  box(s,16,1,10,M('#6a4a42'),20,0,-20);H.castle(s,19,-20,{c:'#b5774e',y:.3});
  box(s,14,1,8,M('#6a4a42'),-21,0,-17);H.city(s,{x0:-28,x1:-13,z:-15,rows:4,y:.5,step:.9,lit:1,minarets:[[-18,-19,8]]});
  // foreground rooftops
  this.roofs=[[-8.6,8.2,7.6,1.5],[8.9,8.6,7.2,1.15],[0,13.2,8,-.35]];
  this.roofs.forEach(([x,z,w,h],i)=>{box(s,w,h+2,3,M(['#a9765a','#b98562','#96684f'][i]),x,h/2-1,z);box(s,w+.2,.16,3.2,M('#c8946c'),x,h+.05,z);
   const q=box(s,w,.42,.22,M('#b9805e'),x,h+.34,z+1.45);q.layers.set(2);const t=box(s,w+.15,.1,.32,M('#d9a074'),x,h+.58,z+1.45);t.layers.set(2);
   for(let k=0;k<3;k++){const wx=x-w/2+1.4+k*2.3;const win=box(s,.4,.55,.06,H.B('#ffb459'),wx,h-.85,z+1.52,false);win.layers.set(2)}});
  H.minaret(s,13.8,-2,7.4,{y:-.5});
  const b=this.b=H.boat(s,{len:2.4,col:'#4a2a1a',sail:null,layer:1});b.position.set(-6.4,.1,.5);b.rotation.y=3.35;
  return{cam:{p:[0,7.4,23],l:[0,3.4,-4],fov:42},wl:-9,exposure:1.05}},
 lk:{rim:'#ff9a3c',sh:'#170a2e',so:.62,sd:-1,out:'#c85a34'},grade:'radial-gradient(ellipse at 50% 45%,transparent 50%,rgba(14,4,20,.68) 112%)',
 draw(pr){const f=this.f,H=HK,dy=x=>H.deckY(x/H.L2);
  const F=(x,y,z,k,sd)=>{const p=pr(x,y,z,f);return flame(p.x,p.y,p.u/250*k*1.25,sd)};
  const c=pr(0,4,0,f);
  let sm=smoke(c.x+60,c.y-120,1.15,22,3,'#1a1018',.62)+smoke(c.x-150,c.y-40,.75,14,9,'#2a1418',.55)+glowR(c.x,c.y,720,'#ff6a1a',.55);
  let fire='';
  // masts and yards ablaze
  for(const[x,y,k,sd]of[[4.2,6.2,1.0,4],[4.2,4.2,1.25,11],[-.2,7.9,.95,7],[-.2,5.6,1.35,2],[-4.7,5.3,.9,13],[-4.7,3.4,1.15,6],[5.6,2.6,.8,21]])fire+=F(x,y,0,k,sd);
  for(let i=0;i<13;i++){const x=-7.2+i*1.15;fire+=F(x,dy(x)-.15,-.2+(i%3)*.35,1.0+rnd(i+4)*.95,i*3+1)}
  let port='';for(let i=0;i<13;i+=1){const u=-.74+i*.118,p=pr(u*H.L2,.97,H.hw(u)+.04,f);port+=R(p.x-p.u*.17,p.y-p.u*.14,p.u*.34,p.u*.28,'#ffb347',3,3)+glowR(p.x,p.y,p.u*.75,'#ff8a20',.65);if(i%3==1)port+=flame(p.x,p.y+4,p.u/520,i)}
  for(let i=0;i<150;i++){const p=pr(-8+rnd(i)*17,3+rnd(i+4)*10,-6-rnd(i+2)*3);port+=C(p.x+rnd(i+6)*80,p.y,1.5+rnd(i+8)*3.5,rnd(i)<.5?'#ffd27a':'#ff8a2a',0,`opacity="${.45+rnd(i+1)*.55}"`)}
  // reflection
  let refl='';const w=pr(0,0,-6);for(let i=0;i<95;i++){const k=rnd(i+31),spread=330*(1-k*.45);refl+=E(w.x+(rnd(i*3)-.5)*spread*2,w.y+6+k*300,(14+rnd(i*7)*70)*(1-k*.4),2.5+rnd(i)*4,['#ff7a1e','#ffb03a','#d9451a'][i%3],0,`opacity="${.75*(1-k*.75)}" style="mix-blend-mode:screen"`)}
  const b=this.b;let boat=at(pr,-.9,-.3,0,{...sailor(2),noLegs:1,dir:1,lean:-14,aL:[80,20],aR:[66,30],hold:oar(-55,60)},b)+at(pr,.2,-.25,0,{...sailor(0),noLegs:1,dir:1,lean:-14,aL:[80,20],aR:[66,30],hold:oar(-55,60)},b)+at(pr,1.2,-.2,0,{...CAST.decatur,noLegs:1,dir:1,face:'stern',aR:[30,30]},b);
  // people on the rooftops
  const A=[];const P=(r,dx,dz,o)=>{const[x,z,w,h]=this.roofs[r];A.push([z+dz,()=>at(pr,x+dx,h+.1,z+dz,o)])};
  P(0,-2.3,.4,{...townwoman(1),dir:1,face:'shock'});P(0,-1.1,.8,{...childP(1),dir:1,face:'shock',aR:[115,10],lx:5});P(0,.3,.3,{...townman(0),dir:1,face:'shock',aL:[158,48],aR:[158,48]});P(0,1.9,.7,{...townman(5),dir:1,face:'sad',aR:[20,60]});P(0,3.1,.2,{...townwoman(2),dir:1});
  P(0,-3,.9,{...townman(4),dir:1,face:'sad'});P(0,1.1,.2,{...childP(2),dir:1,face:'shock'});P(1,-2,.9,{...townwoman(3),dir:-1,face:'shock'});P(1,.9,.1,{...townman(6),dir:-1,face:'shock',aR:[150,45]});P(1,-2.6,.6,{...townman(2),dir:-1,face:'shout',aR:[125,10]});P(1,-1.2,.2,{...townwoman(0),dir:-1,face:'sad'});P(1,.3,.8,{...townman(7),dir:-1,face:'sad',tilt:8});P(1,1.6,.3,{...childP(0),dir:-1,face:'shock'});P(1,2.7,.6,{...guard(1),dir:-1,face:'sad'});
  return[sm+fire+boat,port+refl,depthSort(A)]}});
