// Stills and motion test of the code-built places, using the film's own shots. The film itself is untouched.
import './film.js';
import {canvasTex,rn} from './sets.js';
import {P,R,F_} from './rt.js';
import {gatePlace,fountPlace,roofPlace,corridorPlace} from './places.js';
P.gate=gatePlace();P.fount=fountPlace();P.roof=roofPlace();P.green=corridorPlace();
// second angle: the same frozen moment through another camera
window.angle=(pos,look,fov=36,rel)=>{const S=F_.S,c=S.cam,o=rel?c.position.clone():{x:0,y:0,z:0};c.clearViewOffset();c.fov=fov;c.position.set(o.x+pos[0],o.y+pos[1],o.z+pos[2]);c.lookAt(o.x+look[0],o.y+look[1],o.z+look[2]);c.updateProjectionMatrix();S.frame?.();R.render(S.scene,c)};
// Reem's ledge prop still wears a piece of the old painting: give it code-drawn stone here
const stoneC=canvasTex(256,256,g=>{g.fillStyle='#b7bee0';g.fillRect(0,0,256,256);for(let i=0;i<700;i++){g.fillStyle=`rgba(${rn(i)<.5?'40,40,80':'235,240,255'},${rn(i+1)*.25})`;g.fillRect(rn(i+2)*256,rn(i+3)*256,3,3)}});
const old=window.render;window.render=t=>{old(t);if(F_.S===P.fount){let hit=0;F_.S.scene.traverse(o=>{const m=o.material;if(m?.map?.image?.src?.includes('3-fountain')){m.map=stoneC;hit++}});if(hit){F_.S.frame();R.render(F_.S.scene,F_.S.cam)}}};
window.ready2=true;
