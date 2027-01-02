// acting layer on top of any shot's pose function; a pure function of time, feet are never touched.
// (pose - past) carries a move past its target (overshoot, follow-through); -(future - pose) pulls back first (anticipation).
const H=.11;
const diff=(a,b,max)=>{const d=a-b;return Math.abs(d)>max?0:d}; // a bigger jump is a cut inside the shot, not a move
export function act(ch,fn,u,t){const p=fn(u),q=fn(u-H),n=fn(u+H),out={...p};
  const mix_=(k,a,b,max)=>{const f=(v,i)=>v+diff(v,q[k]?.[i]??v,max)*a-diff(n[k]?.[i]??v,v,max)*b;if(Array.isArray(p[k]))out[k]=p[k].map(f)};
  mix_('hL',.35,.26,.5);mix_('hR',.35,.26,.5);mix_('head',.34,.26,.9);
  for(const[k,a,b]of[['lean',.45,.35],['side',.4,.3],['twist',.4,.35]])if(typeof p[k]=='number')out[k]=p[k]+diff(p[k],q[k]??p[k],.35)*a-diff(n[k]??p[k],p[k],.35)*b;
  const vy=diff(p.hip,q.hip??p.hip,.2);out.squash=(p.squash||0)+Math.max(-.07,Math.min(.07,vy*.7));
  const seed=ch.o.headR*97+ch.o.torso*53,s=t+seed;
  if(out.hL&&out.hR){out.hL=[out.hL[0],out.hL[1]+Math.sin(s*1.7)*.009,out.hL[2]];out.hR=[out.hR[0],out.hR[1]+Math.sin(s*1.9+2)*.009,out.hR[2]]}
  if(p.face){const f={eyes:[...p.face.eyes],mouth:[...p.face.mouth],brow:[...p.face.brow],look:[...p.face.look]};
    // eyes dart and hold; now and then the brows react, so a held face is never frozen
    if(Math.abs(f.look[0])<.05&&Math.abs(f.look[1])<.05){const i=Math.floor(s/.8),e=Math.min(1,(s/.8-i)/.09),at=j=>[[0,0],[.35,0],[0,0],[-.3,.1],[0,0],[.15,-.2]][((j%6)+6)%6];
      f.look=at(i-1).map((v,k)=>v+(at(i)[k]-v)*e)}
    const j=(s%2.6)/.45;if(j<1){const w=Math.sin(j*Math.PI)**2;f.brow=f.brow.map((v,i)=>v+(i%2?.08:.28)*w);f.eyes[1]*=1+.1*w}
    out.face=f}
  return out}
