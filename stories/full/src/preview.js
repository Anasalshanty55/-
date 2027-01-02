// Stills and motion test of the code-built places, using the film's own shots. The film itself is untouched.
import './film.js';
import {R,F_} from './rt.js';
// second angle: the same frozen moment through another camera
window.angle=(pos,look,fov=36,rel)=>{const S=F_.S,c=S.cam,o=rel?c.position.clone():{x:0,y:0,z:0};c.clearViewOffset();c.fov=fov;c.position.set(o.x+pos[0],o.y+pos[1],o.z+pos[2]);c.lookAt(o.x+look[0],o.y+look[1],o.z+look[2]);c.updateProjectionMatrix();S.frame?.();R.render(S.scene,c)};
window.ready2=true;
