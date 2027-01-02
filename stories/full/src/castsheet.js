// cast sheet: every main character in an acted pose, and faces with two expressions
import {THREE,V,LIGHT} from './core.js';
import {R,K,G,SA,SU,HI,BA,MU,BK,BO,CAT,KIT} from './rt.js';
import {stand,em,F} from './poses.js';
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(22,16/9,.1,80);
const $=id=>document.getElementById(id);
const pose=(ch,x,yaw,o)=>{const p=stand(ch,x,0,yaw,{},1.2),U=ch.o.upper+ch.o.fore;const q={...p,...o(p,ch,U)};q.sway3=V();scene.add(ch.group);ch.group.visible=true;ch.set(q)};
const W=ch=>ch.o.bodyR[0];
const ACT={
  K:(p,c,U)=>({hip:p.hip-.012,lean:.04,side:.08,twist:.12,head:[-.22,.02,.15],hL:[-W(c)-.09,-U*.58,.02],eL:[-1,-.1,-.4],hR:[W(c)+.05,-.02,.27],curl:[.9,.3],point:[0,1],spread:.6,face:F('half','smirk',[.6,-.25,-.25,0],[.5,0])}),
  G:(p,c,U)=>({lean:.1,side:-.12,head:[.25,-.08,-.16],hL:[-W(c)-.16,.02,.14],hR:[W(c)+.14,.08,.1],curl:[0,0],spread:1,face:F('happy','grin',[.6,.2,.6,.2])}),
  SA:(p,c,U)=>({lean:.16,head:[.12,.12,-.08],hL:[-.1,-.16,.34],hR:[W(c)+.04,-U*.6,.22],curl:[.2,.8],face:F('open','smile',[.4,.6,.4,.6],[-.4,.1])}),
  SU:(p,c,U)=>({lean:.08,side:.05,head:[-.2,.1,.1],hL:[-.07,-.12,.3],hR:[.07,-.14,.3],curl:[.5,.5],face:F('sad','frown',[.2,1,.2,1])}),
  HI:(p,c,U)=>({lean:-.05,side:.09,twist:-.15,head:[.3,-.06,.06],hL:[-W(c)-.02,-U*.72,.06],hR:[W(c)+.1,.06,.2],curl:[.9,.7],face:F('open','smirk',[.5,0,-.2,0],[-.5,0])}),
  BA:(p,c,U)=>({lean:-.04,head:[-.15,-.06,-.1],hL:[-W(c)-.12,-.02,.24],hR:[W(c)+.12,-.02,.24],curl:[0,0],spread:1,squash:.05,face:F('wide','shout',[1.2,.7,1.2,.7])}),
  MU:(p,c,U)=>({side:-.07,head:[.15,.02,-.1],hL:[-W(c)-.01,-U*.74,.07],hR:[.26,.08,.28],curl:[.9,.1],point:[0,1],face:F('open','smile',[.3,.4,.3,.4])}),
  BK:(p,c,U)=>({side:.06,head:[-.2,.06,.08],hL:[-W(c)-.15,-.08,.22],hR:[W(c)+.06,-U*.7,.1],curl:[.1,.8],face:F('happy','grin',[.5,0,.5,0])}),
  BO:(p,c,U)=>({lean:.14,head:[.1,-.25,.12],hL:[-.1,-.08,.32],hR:[.1,-.06,.33],curl:[.85,.85],face:F('wide','open',[.6,1.2,.6,1.2],[0,.7])})};
const ALL={K,G,SA,SU,HI,BA,MU,BK,BO};
window.sheet=v=>{for(const c of Object.values(ALL))c.group.visible=false;
  if(!v.startsWith('body')){CAT.visible=KIT.visible=false}
  LIGHT.tint.value.set('#b093b8');LIGHT.rim.value.set('#ffdca8');LIGHT.dir.value.set(-.5,.65,.6).normalize();$('s').innerHTML='';
  const txt=(s,x,y,sz=34)=>`<text x="${x}" y="${y}" font-family="Alexandria" font-weight="900" font-size="${sz}" fill="#3a2430" text-anchor="middle" direction="rtl">${s}</text>`;
  $('bg').style.background='linear-gradient(#f2dcc0,#e8c4a8 70%,#c99c88 70.2%,#b98a7a)';let svg='';
  if(v.startsWith('body')){const rows={body1:[['K','خطّاف',-1.9],['G','ريم',-.98],['SA','العم صالح',-.08],['HI','هند',.72],['BA','بدر',1.66]],body2:[['SU','سعود',-1.85],['MU','الأم',-.95],['BK','الخباز',.05],['BO','ولد الخباز',.98]]}[v];
    CAT.visible=KIT.visible=false;if(v=='body2'){for(const[c,x,o]of[[CAT,1.72,{sit:1,look:-.4,tailUp:1}],[KIT,2.18,{walk:.1,moving:true,tailUp:1,look:.5}]]){scene.add(c);c.setCat({x,z:.2,yaw:x<2?.5:-.6,t:1,...o})}svg+=txt('القطة وولدها',1735,1040)}
    for(const[n,label,x]of rows){pose(ALL[n],x,(x<0?.16:-.16),ACT[n])}
    const d=8.6;cam.fov=2*Math.atan(1.38/d)*180/Math.PI;cam.position.set(0,.9,d);cam.lookAt(0,.74,0);cam.updateProjectionMatrix();LIGHT.zoom.value=1;
    for(const[n,label,x]of rows){const s=V(x,0,.2).project(cam);svg+=txt(label,(s.x+1)*960,1040)}}
  else{const[,n,es]=v.split(':'),e=+es,c=ALL[n];
    const E={K:['happy','surprised'],G:['happy','scared'],SA:['happy','worried'],SU:['sad','surprised'],HI:['soft','stern'],BA:['terror','happy'],MU:['soft','worried'],BK:['happy','surprised'],BO:['plead','wow']}[n];
    pose(c,0,e?-.42:.22,p=>({head:[e?-.1:.06,e?.06:-.02,e?.09:-.07],face:em(E[e])}));
    const h=c.headPos,r=c.o.headR;cam.fov=2*Math.atan(r*2.25/5)*180/Math.PI;cam.position.set(h.x,h.y+r*.08,h.z+5);cam.lookAt(h.x,h.y,h.z);cam.updateProjectionMatrix();LIGHT.zoom.value=2.4;
    $('bg').style.background=e?'radial-gradient(circle,#b9c8d8,#7f8fa8)':'radial-gradient(circle,#f2d8b8,#c99880)'}
  $('s').innerHTML=svg;R.render(scene,cam)};
document.fonts.load('900 40px Alexandria','أ').then(()=>window.ready2=true);
