// the casts. KHTTAF = the reusable channel model.
import {FLAT,THREE,V,clamp,toonMat,inked,ball,Loft,bez} from './core.js';
import {Humanoid,whiteHair} from './char.js';

export function khttaf(){
  return new Humanoid({headR:.29,torso:.37,neck:.045,shoulderW:.165,shoulderY:-.045,upper:.20,fore:.20,armR:[.075,.056],hipW:.092,thigh:.245,shin:.245,legR:[.098,.08],flare:.012,ankle:.08,handS:FLAT?1.3:1.12,shoeS:1.08,
    profile:[[.165,.125],[.158,.118],[.165,.124],[.18,.132],[.165,.12],[.09,.08]],bodyR:[.2,.17],
    top:'#eeeaf4',inner:'#25212e',front:.17,cuff:'#d9d4e6',pants:'#312c3d',handC:'#1e1a26',shoe:'#2f7dff',shoe2:'#1f5fd0',sole:'#ffffff',toe:'#ffffff',pockets:true,
    head:{skin:'#0e0b14',gloss:1,line:'#f4f0fa',brow:'#f4f1fb',browW:.076,browInk:.003,browEl:.39,ink:.009,hair:whiteHair,eyeScale:1.09},
    build(c,add){
      const hoodie=toonMat('#eeeaf4'),hem=toonMat('#d9d4e6'),blue=toonMat('#2463e6',{gloss:.4});
      c.hem=add(new Loft(hem,40,20,.007));c.hood=add(new Loft(hoodie,40,26,.008));c.hoodIn=add(new Loft(toonMat('#c9c2da'),20,12,0));
      c.neckM=add(new Loft(toonMat('#15111c'),5,14,0));
      c.str=[-1,1].map(()=>add(new Loft(blue,12,8,.0045)));c.tip=[-1,1].map(()=>add(ball(.021,blue,1,1.25,1,.0045,14)))},
    update(c,p){const {Qc,Qs,hip,chest,neck,head,spine}=c.f,L=(x,y,z,o=chest,q=Qc)=>o.clone().add(V(x,y,z).applyQuaternion(q)),fc=V(0,0,1).applyQuaternion(Qc),up=V(0,1,0).applyQuaternion(Qc);
      // hem band
      c.hem.set(k=>{const a=(.16+k*1.68)*Math.PI;return L(Math.sin(a)*.158,.035,Math.cos(a)*.118,hip,Qs)},()=>[.026,.026],V(0,1,0),.8);
      // hood resting on the back: a thick collar ring, fuller behind
      const sw=p.sway3||V(),drop=p.hood||0;
      const ring=k=>{const a=(.2+k*1.6)*Math.PI,back=(1-Math.cos(a))/2;return L(Math.sin(a)*.17,-.015+back*.035+drop*back*.1,Math.cos(a)*.125-back*back*.07-.005).addScaledVector(sw,-.5*back)};
      c.hood.set(ring,k=>{const b=Math.sin(k*Math.PI);return[.028+b*.055,.028+b*.045]},up,.9);
      c.hoodIn.set(k=>ring(.06+k*.88).lerp(neck,.22).add(V(0,.028,0)),k=>{const b=Math.sin(k*Math.PI);return[.012+b*.024,.012+b*.02]},up,.9);
      c.neckM.set(k=>chest.clone().lerp(head,.06+k*.5),()=>[.055,.055],fc);
      [-1,1].forEach((s,i)=>{const a=L(s*.075,-.035,.122),b=L(s*.088,-.125,.152),e=L(s*.08,-.23,.15).add(V(0,0,0)).addScaledVector(sw,.9+i*.3);
        c.str[i].set(bez(a,b,e),()=>[.0125,.0125],fc,.6);c.tip[i].position.copy(e)})}})}

export function passerBy(top,pants,skin,hairC,s=1,style=0){
  return new Humanoid({headR:.2,torso:.42*s,neck:.02,shoulderW:.19,shoulderY:-.06,upper:.23*s,fore:.22*s,armR:[.07,.052],hipW:.1,thigh:.32*s,shin:.32*s,legR:[.09,.068],ankle:.07,handS:.9,shoeS:.95,
    profile:[[.19,.14],[.19,.14],[.2,.15],[.2,.14],[.17,.11],[.09,.08]],bodyR:[.22,.18],
    top,inner:'#f2e8d0',front:style?0:.14,vee:1,pants,handC:skin,shoe:'#3b2a24',sole:'#e8dcc4',
    head:{skin,line:'#3a1c1c',pupil:.09,eyeLine:1,brow:hairC,browW:.07,eyeScale:.75,az:.38,ink:.008,
      hair(g,r){const m=toonMat(hairC);if(style==1){const cap=ball(r*1.04,m,1,.55,1,.007,20);cap.position.set(0,r*.55,-r*.05);g.add(cap);const peak=ball(r*.5,m,1.2,.18,.9,.006,14);peak.position.set(0,r*.62,r*.8);g.add(peak)}
        else{const cap=ball(r*1.03,m,1,.8,1,.007,20);cap.position.set(0,r*.34,-r*.18);g.add(cap);if(style==2){const bun=ball(r*.45,m,1,1,1,.007,16);bun.position.set(0,r*.7,-r*.75);g.add(bun)}}
        const n=ball(r*.13,toonMat(skin),1,1,1.1,.005,12);n.position.set(0,-r*.16,r);g.add(n)}}})}
