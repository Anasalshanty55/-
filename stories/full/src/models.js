// the casts. KHTTAF = the reusable channel model.
import {THREE,V,clamp,toonMat,inked,ball,Loft,bez} from './core.js';
import {Humanoid,whiteHair} from './char.js';

export function khttaf(){
  return new Humanoid({headR:.29,torso:.37,neck:.045,shoulderW:.165,shoulderY:-.045,upper:.20,fore:.20,armR:[.075,.056],hipW:.092,thigh:.245,shin:.245,legR:[.098,.08],flare:.012,ankle:.08,handS:1.12,shoeS:1.08,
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

export function richMan(){
  const skin='#d99a72',hairC='#241b26';
  return new Humanoid({headR:.225,torso:.52,neck:.02,shoulderW:.235,shoulderY:-.105,upper:.27,fore:.26,armR:[.088,.066],hipW:.13,thigh:.35,shin:.35,legR:[.115,.085],ankle:.085,handS:1.25,shoeS:1.15,
    profile:[[.27,.24],[.34,.31],[.35,.33],[.3,.27],[.22,.18],[.11,.1]],bodyR:[.34,.3],glove:true,
    top:'#6a35a0',inner:'#f6ecd4',front:.2,vee:1,sleeve:'#6a35a0',cuff:'#f6ecd4',pants:'#2c2440',handC:'#f4f0fa',shoe:'#1c1822',shoe2:'#14101a',sole:'#3a3044',
    head:{skin,line:'#3a1c1c',brow:hairC,browW:.085,browEl:.37,ink:.008,pupil:.085,eyeLine:1,beard:1,gold:1,az:.38,el:.03,eyeScale:.82,mouthEl:-.40,
      hair(g,r){const hm=toonMat(hairC),sk=toonMat(skin),gold=toonMat('#ffc83d',{gloss:1});
        for(const s of[-1,1]){const t=ball(r*.36,hm,.6,1.05,1.1,.007,18);t.position.set(s*r*.86,.02,-r*.28);g.add(t);const e=ball(r*.2,sk,.6,1,.8,.007,14);e.position.set(s*r*1.0,-.015,.01);g.add(e)}
        const back=ball(r*.8,hm,1.05,.7,.6,.007,20);back.position.set(0,-r*.05,-r*.55);g.add(back);
        const nose=ball(r*.17,sk,1,.95,1.15,.006,18);nose.position.set(0,-r*.17,r*1.0);g.add(nose);
        // goatee
        const b=new Loft(hm,10,12,.007);g.add(b.mesh);b.set(bez(V(0,-r*.72,r*.68),V(0,-r*1.1,r*.8),V(0,-r*1.5,r*.72)),k=>{const q=r*.27*(1-k)+.004;return[q,q*.7]},V(0,0,1),.4);
        const crown=new THREE.Group(),cyl=inked(new THREE.CylinderGeometry(r*.46,r*.4,r*.24,24,1),gold,.007);crown.add(cyl);
        for(let i=0;i<6;i++){const a=i/6*6.283,sp=inked(new THREE.ConeGeometry(r*.12,r*.34,8),gold,.006);sp.position.set(Math.sin(a)*r*.38,r*.26,Math.cos(a)*r*.38);crown.add(sp);
          const gem=ball(r*.055,toonMat(i%2?'#2f8bff':'#ff3b5c',{gloss:1}),1,1,.6,.003,10);gem.position.set(Math.sin(a)*r*.44,0,Math.cos(a)*r*.44);gem.rotation.y=a;crown.add(gem)}
        crown.position.set(r*.08,r*1.05,0);crown.rotation.set(-.08,0,-.17);g.add(crown);g.userData.crown=crown;
        return sway=>{crown.position.set(r*.08+sway.x*.8,r*1.05+Math.abs(sway.y)*.9,sway.z*.8);crown.rotation.z=-.17-sway.x*5}}},
    build(c,add){const coat=toonMat('#5b2a86'),gold=toonMat('#ffc83d',{gloss:1}),red=toonMat('#d9364c');
      c.tails=[-1,1].map(()=>add(new Loft(coat,28,24,.008)));c.lapel=[-1,1].map(()=>add(new Loft(toonMat('#3d1a5e'),14,8,.005)));
      c.bow=new THREE.Group();for(const s of[-1,1]){const w=inked(new THREE.ConeGeometry(.055,.1,10),red,.006);w.rotation.z=s*Math.PI/2;w.position.x=s*.052;w.scale.z=.5;c.bow.add(w)}c.bow.add(ball(.026,red,1,1,.8,.005,10));add(c.bow);
      c.btn=[0,1,2].map(()=>add(ball(.026,gold,1,1,.6,.005,12)));c.chain=add(new Loft(gold,18,8,.004))},
    update(c,p){const {Qc,Qs,hip,chest,spine}=c.f,fc=V(0,0,1).applyQuaternion(Qc),fs=V(0,0,1).applyQuaternion(Qs),sw=p.sway3||V();
      const onBody=(k,a,off=.012)=>{const pr=c.o.profile,i=k*(pr.length-1),j=Math.floor(i),n=Math.min(pr.length-1,j+1),f=i-j,rx=pr[j][0]+(pr[n][0]-pr[j][0])*f+off,rz=pr[j][1]+(pr[n][1]-pr[j][1])*f+off;
        return spine(k).add(V(Math.sin(a)*rx,0,Math.cos(a)*rz).applyQuaternion(k<.5?Qs:Qc))};
      [-1,1].forEach((s,i)=>{const a=hip.clone().add(V(s*.15,.06,-.15).applyQuaternion(Qs)),e=hip.clone().add(V(s*.17,-.24,-.17).applyQuaternion(Qs)).addScaledVector(sw,2.2+i*.4);
        e.y=Math.max(.05,e.y+Math.abs(sw.x+sw.z)*1.2);a.y=Math.max(a.y,.1);c.tails[i].set(bez(a,a.clone().lerp(e,.5).add(V(0,0,-.015).applyQuaternion(Qs)),e),k=>[.13+.035*k,.04],fs,.5);
        c.lapel[i].set(k=>onBody(.97-k*.6,s*(.72-.56*k),.008),k=>{const q=.012+Math.sin(k*Math.PI)*.03;return[q,q*.35]},fc,.5)});
      c.bow.position.copy(onBody(.93,0,.03));c.bow.quaternion.copy(Qc);
      c.btn.forEach((b,i)=>{b.position.copy(onBody(.36-i*.13,0,.008));b.quaternion.copy(Qs)});
      c.chain.set(k=>{const q=onBody(.34-Math.sin(k*Math.PI)*.1,-.85+k*.9,.02);return q.addScaledVector(sw,.3*Math.sin(k*Math.PI))},()=>[.009,.009],fc)}})}

export function passerBy(top,pants,skin,hairC,s=1,style=0){
  return new Humanoid({headR:.2,torso:.42*s,neck:.02,shoulderW:.19,shoulderY:-.06,upper:.23*s,fore:.22*s,armR:[.07,.052],hipW:.1,thigh:.32*s,shin:.32*s,legR:[.09,.068],ankle:.07,handS:.9,shoeS:.95,
    profile:[[.19,.14],[.19,.14],[.2,.15],[.2,.14],[.17,.11],[.09,.08]],bodyR:[.22,.18],
    top,inner:'#f2e8d0',front:style?0:.14,vee:1,pants,handC:skin,shoe:'#3b2a24',sole:'#e8dcc4',
    head:{skin,line:'#3a1c1c',pupil:.09,eyeLine:1,brow:hairC,browW:.07,eyeScale:.75,az:.38,ink:.008,
      hair(g,r){const m=toonMat(hairC);if(style==1){const cap=ball(r*1.04,m,1,.55,1,.007,20);cap.position.set(0,r*.55,-r*.05);g.add(cap);const peak=ball(r*.5,m,1.2,.18,.9,.006,14);peak.position.set(0,r*.62,r*.8);g.add(peak)}
        else{const cap=ball(r*1.03,m,1,.8,1,.007,20);cap.position.set(0,r*.34,-r*.18);g.add(cap);if(style==2){const bun=ball(r*.45,m,1,1,1,.007,16);bun.position.set(0,r*.7,-r*.75);g.add(bun)}}
        const n=ball(r*.13,toonMat(skin),1,1,1.1,.005,12);n.position.set(0,-r*.16,r);g.add(n)}}})}

// Reem: 7 years old, braid, modest long-sleeved dress over leggings
export function reem(){
  const skin='#e8b08a',hairC='#3a2018';
  return new Humanoid({headR:.235,torso:.25,neck:.025,shoulderW:.12,shoulderY:-.05,upper:.15,fore:.14,armR:[.047,.036],hipW:.065,thigh:.2,shin:.2,legR:[.056,.043],ankle:.06,handS:.8,shoeS:.74,
    profile:[[.13,.1],[.12,.095],[.125,.1],[.13,.1],[.115,.088],[.06,.055]],bodyR:[.17,.14],
    top:'#1f9e96',inner:'#1f9e96',front:0,cuff:'#ffd23f',pants:'#1f9e96',handC:skin,shoe:'#d9485f',sole:'#fbf0dc',
    head:{skin,line:'#3a1c1c',pupil:.105,eyeLine:1,brow:hairC,browW:.05,eyeScale:.86,az:.37,el:-.02,ink:.008,mouthScale:.8,
      hair(g,r){const m=toonMat(hairC),sk=toonMat(skin);
        // cap: hairline high in front, down to the neck behind
        const P=[],I=[],NA=60,NE=14;for(let i=0;i<=NA;i++){const az=i/NA*6.28318-3.14159,a=Math.abs(az),line=a<.9?.62-.1*Math.sin(az*3):a<1.8?.62-(a-.9)*1.1:-.38-(a-1.8)*.2;
          for(let j=0;j<=NE;j++){const e=line+(1.5708-line)*j/NE;P.push(Math.sin(az)*Math.cos(e)*r*1.07,Math.sin(e)*r*1.07,Math.cos(az)*Math.cos(e)*r*1.07)}}
        for(let i=0;i<NA;i++)for(let j=0;j<NE;j++){const a=i*(NE+1)+j,b=a+NE+1;I.push(a,b,a+1,a+1,b,b+1)}
        const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();g.add(inked(geo,m,.007));
        const nose=ball(r*.08,toonMat('#d9987a'),1,1,1,.003,10);nose.position.set(0,-r*.2,r*.99);g.add(nose);
        const braid=[...Array(8)].map((_,i)=>{const b=ball(r*(.23-i*.012),m,1,1.15,1,.006,14);g.add(b);return b});
        const tie=ball(r*.12,toonMat('#ffd23f'),1.2,.8,1.2,.005,12);g.add(tie);const tip=ball(r*.13,m,.9,1.4,.9,.005,12);g.add(tip);
        return sway=>{const at=i=>V(r*(.55+i*.055),-r*(.35+i*.24),-r*(.82-i*.05)).addScaledVector(sway,i*.55);
          braid.forEach((b,i)=>{b.position.copy(at(i));b.position.x+=(i%2?.012:-.012)});tie.position.copy(at(8));tip.position.copy(at(8.9))}}},
    build(c,add){skirtBuild(c,add,'#1f9e96','#ffd23f')},
    update(c,p){skirtUpdate(c,p,[.135,.09],[.105,.085],.8)}})}

// a long skirt or robe: wide enough for the stride, follows both feet
export function skirtBuild(c,add,col,hem){c.skirt=add(new Loft(toonMat(col),18,34,.008));c.hemB=add(new Loft(toonMat(hem||col),6,34,.005))}
export function skirtUpdate(c,p,r0,grow,down){const {Qs,hip}=c.f,sw=p.sway3||V(),f=V(0,0,1).applyQuaternion(Qs),rt=V(1,0,0).applyQuaternion(Qs);
  const a=c.foot[0].clone().sub(hip),b=c.foot[1].clone().sub(hip),
    mk=c.foot[0].clone().add(c.foot[1]).multiplyScalar(.5),sz=Math.max(Math.abs(a.dot(f)),Math.abs(b.dot(f))),sx=Math.max(Math.abs(a.dot(rt)),Math.abs(b.dot(rt)));
  const top=hip.clone().add(V(0,.1,0).applyQuaternion(Qs)),bot=hip.clone().lerp(mk,down).addScaledVector(sw,1.2);
  const R=k=>[Math.max(r0[0]+grow[0]*k,sx*k*1.05+.04),Math.max(r0[1]+grow[1]*k,sz*k*1.05+.05)],at=k=>top.clone().lerp(bot,k);
  c.skirt.set(at,R,f,.15);c.hemB.set(k=>at(.9+k*.1),k=>R(.9+k*.1).map(v=>v+.006),f,.1)}
// adult robes follow the whole leg (hip, knee, ankle)
export function robeUpdate(c,p,r0,grow,down){const {Qs,hip}=c.f,sw=p.sway3||V(),f=V(0,0,1).applyQuaternion(Qs),rt=V(1,0,0).applyQuaternion(Qs),legR=c.o.legR[0];
  // a point of leg i at fraction s (hip 0, knee .5, ankle 1)
  const L=(i,s)=>{const[a,b,e]=c.legs[i];return s<.5?a.clone().lerp(b,s*2):b.clone().lerp(e,s*2-1)},mid=s=>L(0,s).add(L(1,s)).multiplyScalar(.5);
  const top=hip.clone().add(V(0,.16,0).applyQuaternion(Qs));
  const at=k=>(k<.18?top.clone().lerp(mid(.18*down),k/.18):mid(k*down)).addScaledVector(sw,1.2*k);
  const R=k=>{const q=at(k);let x=r0[0]+grow[0]*k,z=r0[1]+grow[1]*k;for(const i of[0,1]){const d=L(i,Math.max(k,.08)*down).sub(q);const w=Math.min(1,k/.45);x+=Math.max(0,Math.abs(d.dot(rt))+legR*1.15+.012-x)*w;z+=Math.max(0,Math.hypot(d.dot(f),d.y*.5)+legR*1.1+.015-z)*w}return[x,z]};
  c.skirt.set(at,R,f,.15);c.hemB.set(k=>at(.9+k*.1),k=>R(.9+k*.1).map(v=>v+.006),f,.1)}
