// extra cuts for long shots (script-v2 execution notes: nothing holds on one framing).
// each entry is one later segment: [fov factor, x, y] with the point to centre on in a 320x180 view of the wide frame
const CUTS={2:[[.62,135,112],[.8,95,110]],5:[[.6,193,62]],6:[[.66,170,110]],10:[[.72,160,112]],12:[[.66,195,112]],14:[[.66,130,90]],15:[[.66,150,112],[.8,210,105]],
 16:[[.6,165,95]],17:[[.75,100,88],[.75,220,88]],18:[[.66,125,92]],19:[[.62,135,100]],22:[[.66,195,110],[.75,110,85]],24:[[.7,160,100]],25:[[.7,100,118]],26:[[.66,160,80],[.75,95,115]],
 27:[[.66,150,85]],28:[[.6,175,100],[.7,95,112]],29:[[.75,140,105]],32:[[.66,118,108],[.66,200,108]],33:[[.66,140,100]],35:[[.66,110,105]],38:[[.64,100,100]],54:[[.84,165,100]],
 56:[[.66,170,115]],62:[[.68,165,105]],64:[[.68,140,108]],71:[[.78,165,108]]};
const cutCam=(n,t,d,C)=>{const L=CUTS[n];if(!L||d<6)return C;const segs=d>=8.5?Math.min(3,L.length+1):2,k=Math.min(segs-1,Math.floor(t/d*segs));if(!k)return C;
 const[z,px,py]=L[k-1],m=1-z,dx=Math.max(-m,Math.min(m,(px-160)/160)),dy=Math.max(-m,Math.min(m,(90-py)/90)),
 f=C.l.map((v,i)=>v-C.p[i]),D=Math.hypot(...f),u=f.map(v=>v/D),r0=[-u[2],0,u[0]],rl=Math.hypot(...r0)||1,r=r0.map(v=>v/rl),up=[r[1]*u[2]-r[2]*u[1],r[2]*u[0]-r[0]*u[2],r[0]*u[1]-r[1]*u[0]],
 h=Math.tan(C.fov*Math.PI/360)*D;return{...C,fov:2*Math.atan(Math.tan(C.fov*Math.PI/360)*z)*180/Math.PI,l:C.l.map((v,i)=>v+r[i]*dx*h*16/9+up[i]*dy*h)}};
// narrator mouth: driven by the loudness of the recorded line (0..9 per frame, written by pipeline/align.py)
const mouth=(n,t)=>{const m=window.TL.mouth&&window.TL.mouth[n];return m?(m[Math.floor(t*30)]||0)/9:talkw(t)};
