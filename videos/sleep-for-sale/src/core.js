// toon materials, lofted (skinned-like) tubes, two-bone IK and keyframes. Reusable by every model.
import * as THREE from 'three';
export {THREE};
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const col=c=>new THREE.Color(c);
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
export const EZ={lin:k=>k,io:k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,in:k=>k*k*k,out:k=>1-Math.pow(1-k,3),back:k=>1+2.4*Math.pow(k-1,3)+1.4*Math.pow(k-1,2),
  snap:k=>1-Math.pow(1-k,4),el:k=>k>=1?1:1-Math.exp(-6*k)*Math.cos(10*k)};
// blend numbers, arrays and nested objects
export function mix(a,b,k){if(typeof a=='number')return a+(b-a)*k;if(Array.isArray(a))return a.map((v,i)=>mix(v,b[i],k));const o={};for(const n in a)o[n]=mix(a[n],b[n]??a[n],k);return o}
// keys: [time, value, ease-into-this-key]
export function kf(t,keys){let i=0;while(i<keys.length-1&&t>=keys[i+1][0])i++;const a=keys[i],b=keys[i+1];if(!b||t<=a[0])return a[1];
  return mix(a[1],b[1],EZ[b[2]||'io'](clamp((t-a[0])/(b[0]-a[0]))))}
export const span=(t,a,b,e='io')=>EZ[e](clamp((t-a)/(b-a)));
export const kick=(t,at,amp,f=3,d=6)=>t<at?0:amp*Math.exp(-d*(t-at))*Math.sin(6.283*f*(t-at));

// one switch for the render: flat drawn 2D (default) or the glossy 3D toon (?look=3d)
export const FLAT=!location.search.includes('look=3d');
export const LIGHT={px:{value:10},dir:{value:V(-.55,.75,.65).normalize()},rim:{value:col('#ffe3b8')},tint:{value:col('#a493cf')},cool:{value:0},zoom:{value:1},key:{value:col('#ffffff')}};
const VERT=`varying vec3 vN,vW,vP;varying vec2 vUv;void main(){vUv=uv;vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const TOON_LIB=`uniform vec3 dir,rim,tint,key;uniform float cool;varying vec3 vN,vW,vP;varying vec2 vUv;
${FLAT?`vec3 toon(vec3 base,float gloss){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float d=dot(n,dir);
 float s=smoothstep(-.1-fwidth(d),-.1+fwidth(d),d);vec3 c=base*mix(mix(vec3(.66,.62,.80),tint,.22),vec3(1.),s);
 float f=1.-max(dot(n,v),0.);float l=smoothstep(.52-fwidth(f),.52+fwidth(f),f)*smoothstep(.25,.35,dot(n,normalize(vec3(dir.x<0.?-.6:.6,.7,.25))));
 return mix(c,vec3(1.,.94,.86),l*.34);}
vec3 grade(vec3 c){c*=mix(vec3(1.),key,.45);float l=dot(c,vec3(.3,.55,.15));return mix(c,vec3(l)*vec3(.88,.94,1.08),cool);}`:`vec3 toon(vec3 base,float gloss){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float d=dot(n,dir);
 float band=smoothstep(-.2,.14,d)*.78+smoothstep(.5,.8,d)*.22;vec3 c=base*mix(tint*.74,vec3(1.04),band);
 float f=1.-max(dot(n,v),0.);c+=rim*smoothstep(.62,.74,f)*smoothstep(-.35,.25,dot(n,normalize(vec3(-.8,.5,.1))))*.5;
 c+=vec3(.5,.55,.9)*smoothstep(.72,.86,f)*smoothstep(.1,.5,n.x)*.22;
 if(gloss>0.){vec3 h=normalize(vec3(-.72,.58,.38));c+=vec3(1.)*(smoothstep(.975,.996,dot(n,h))*.32)*gloss;}
 return c;}
vec3 grade(vec3 c){c*=key;float l=dot(c,vec3(.3,.55,.15));return mix(c,vec3(l)*vec3(.88,.94,1.08),cool);}`}`;
const FLAG=`uniform vec3 color,color2;uniform float gloss,front,vee;void main(){vec3 b=color;
 if(front>0.){float a=abs(vUv.x);float w=front*(vee>0.?clamp((vUv.y-.25)*1.6,0.,1.):1.);if(a<w)b=color2;else if(a<w+.018)b=color*.45;}
 gl_FragColor=vec4(grade(toon(b,gloss)),1.);}`;
export function toonMat(c,o={}){return new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:TOON_LIB+FLAG,
  uniforms:{...LIGHT,color:{value:col(c)},color2:{value:col(o.color2||c)},gloss:{value:o.gloss||0},front:{value:o.front||0},vee:{value:o.vee||0}}})}
export const faceMat=(frag,uniforms)=>new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:TOON_LIB+frag,uniforms:{...LIGHT,...uniforms}});
const outMat=new Map();
export function outlineMat(w=.0085,c='#1b1420'){const k=w+c;
  // flat: a constant width in screen pixels (of a 1920x1080 frame), so wides and close-ups match
  if(FLAT&&!outMat.has(k))outMat.set(k,new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{s:{value:clamp(w/.0085,.55,1.05)},px:LIGHT.px,c:{value:col('#130f26')}},
    vertexShader:`uniform float s,px;void main(){vec3 n=normalize(mat3(viewMatrix*modelMatrix)*normal);vec4 p=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);
      vec2 d=vec2(projectionMatrix[0][0]*n.x*1920.,projectionMatrix[1][1]*n.y*1080.);p.xy+=d/max(length(d),1e-4)*s*px*2./vec2(1920.,1080.)*p.w;
      // sit the hull 2 cm back so it cannot poke through a touching surface
      vec4 q=projectionMatrix*(viewMatrix*modelMatrix*vec4(position,1.)-vec4(0.,0.,.02,0.));p.z=q.z/q.w*p.w;gl_Position=p;}`,
    fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`}));
  if(!outMat.has(k))outMat.set(k,new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:{value:w},c:{value:col(c)},zoom:LIGHT.zoom},
  vertexShader:`uniform float w,zoom;void main(){vec3 n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);p.xyz+=n*w/sqrt(zoom);gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`}));return outMat.get(k)}
// split normals at box / cylinder edges would tear the outline: give the hull averaged ones
const smooth=g=>{if(!/Box|Cylinder|Cone/.test(g.type))return g;const q=new THREE.BufferGeometry();q.setAttribute('position',g.attributes.position.clone());q.setIndex(g.index?.clone()||null);const m=mergeVertices(q,1e-4);m.computeVertexNormals();return m};
// mesh with its dark outline (inverted hull)
export function inked(geo,mat,w){const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;if(w!==0){const o=new THREE.Mesh(FLAT?smooth(geo):geo,outlineMat(w));o.frustumCulled=false;m.add(o)}return m}
export const ball=(r,mat,sx=1,sy=1,sz=1,w,seg=28)=>{const g=new THREE.SphereGeometry(r,seg,Math.round(seg*.75));g.scale(sx,sy,sz);return inked(g,mat,w)};

// a tube rebuilt every frame along a curve: sleeves, trouser legs, torsos, hair tufts. uv.x = angle from `front` (-1..1), uv.y = along
export class Loft{
  constructor(mat,rings=26,seg=22,w){this.n=rings;this.m=seg;const g=this.g=new THREE.BufferGeometry(),R=rings+8,N=R*(seg+1);
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(N*2),2));
    const idx=[];for(let i=0;i<R-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,a+1,b,b,a+1,b+1)}g.setIndex(idx);this.mesh=inked(g,mat,w)}
  // at(k) -> point, rad(k) -> [side, depth] radius; front = preferred forward direction
  set(at,rad,front,cap=1){const {n,m,g}=this,pos=g.attributes.position.array,nor=g.attributes.normal.array,uv=g.attributes.uv.array,P=[],T=[],Rr=[],K=[];
    for(let i=0;i<n;i++){const k=i/(n-1);P.push(at(k));Rr.push(rad(k));K.push(k)}
    for(let i=0;i<n;i++)T.push(P[Math.min(n-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize());
    // rounded end caps
    const A=P[0],B=P[n-1],Ta=T[0],Tb=T[n-1],ra=Rr[0],rb=Rr[n-1];
    for(let c=1;c<=4;c++){const a=c/4*Math.PI/2,s=Math.max(.02,Math.cos(a)),h=Math.sin(a)*cap;
      P.unshift(A.clone().addScaledVector(Ta,-h*Math.min(...ra)));T.unshift(Ta);Rr.unshift([ra[0]*s,ra[1]*s]);K.unshift(0);
      P.push(B.clone().addScaledVector(Tb,h*Math.min(...rb)));T.push(Tb);Rr.push([rb[0]*s,rb[1]*s]);K.push(1)}
    // parallel-transport frames: a sleeve pointing along `front` can no longer twist or turn inside out
    let v=0;const F=V(),S=V(),p=V();F.copy(front).addScaledVector(T[0],-front.dot(T[0]));
    if(F.lengthSq()<.12)F.set(0,front.z>0?-1:1,.15).addScaledVector(T[0],-F.dot(T[0]));F.normalize();
    for(let i=0;i<P.length;i++){F.addScaledVector(T[i],-F.dot(T[i])).normalize();S.crossVectors(T[i],F).normalize();
      for(let j=0;j<=m;j++){const a=(j/m)*Math.PI*2-Math.PI,cs=Math.cos(a),sn=Math.sin(a);
        p.copy(P[i]).addScaledVector(F,cs*Rr[i][1]).addScaledVector(S,sn*Rr[i][0]);pos[v*3]=p.x;pos[v*3+1]=p.y;pos[v*3+2]=p.z;uv[v*2]=a/Math.PI;uv[v*2+1]=K[i];v++}}
    g.computeVertexNormals();
    // winding is outward by construction (no run-time test: a sharply bent elbow fooled it)
    const R=P.length;
    for(let i=0;i<R;i++){const a=i*(m+1),b=a+m;for(let c=0;c<3;c++){const s=(nor[a*3+c]+nor[b*3+c])/2;nor[a*3+c]=nor[b*3+c]=s}}
    g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.uv.needsUpdate=true}}

// knee / elbow position: bends toward `pole`, never beyond full length
export function ik(a,t,l1,l2,pole){const d=t.clone().sub(a),len=clamp(d.length(),Math.abs(l1-l2)+.001,(l1+l2)*.999);d.normalize();
  const x=(l1*l1-l2*l2+len*len)/(2*len),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
  return[a.clone().addScaledVector(d,x).addScaledVector(p,h),a.clone().addScaledVector(d,len)]}
// smooth limb path shoulder -> elbow -> wrist with a rounded joint
export function joint(a,b,c,r=.42){const p=a.clone().lerp(b,1-r),q=b.clone().lerp(c,r);
  return k=>{if(k<.35)return a.clone().lerp(p,k/.35);if(k>.65)return q.clone().lerp(c,(k-.65)/.35);const u=(k-.35)/.3;
    return p.clone().multiplyScalar((1-u)*(1-u)).addScaledVector(b,2*u*(1-u)).addScaledVector(q,u*u)}}
export const bez=(a,b,c)=>k=>a.clone().multiplyScalar((1-k)*(1-k)).addScaledVector(b,2*k*(1-k)).addScaledVector(c,k*k);
