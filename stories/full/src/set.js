// soft ground shadows and dust puffs
import {THREE,V,col,toonMat,inked,ball,Loft,LIGHT,bez} from './core.js';
export function blobs(n){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,6,64,64,62);
  r.addColorStop(0,'rgba(40,14,10,1)');r.addColorStop(.55,'rgba(40,14,10,.6)');r.addColorStop(1,'rgba(40,14,10,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c),G=new THREE.Group();
  const L=Array.from({length:n},()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;G.add(m);return m});
  let i=0;return{group:G,begin(){i=0;L.forEach(m=>m.visible=false)},add(x,z,w,d,op,y=.004){const m=L[i++];if(!m||op<=0)return;m.visible=true;m.position.set(x,y+i*1e-5,z);m.scale.set(w,d,1);m.material.opacity=Math.min(1,op)}}}
export function dust(n){const G=new THREE.Group(),L=Array.from({length:n},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:'#e9d6b8',transparent:true,depthWrite:false}));G.add(m);return m});
  return{group:G,puff(t,ev){L.forEach(m=>m.visible=false);let i=0;for(const[at_,x,z,cnt,spread]of ev){const k=(t-at_)/.55;for(let j=0;j<cnt;j++,i++){const m=L[i];if(!m||k<0||k>1)continue;const a=j/cnt*6.283+j;m.visible=true;
    m.position.set(x+Math.cos(a)*spread*(1-(1-k)**2),.04+k*.12+(j%3)*.02,z+Math.sin(a)*spread*.5*k);m.scale.setScalar(.03+.06*k+(j%2)*.015);m.material.opacity=.7*(1-k)}}}}}
