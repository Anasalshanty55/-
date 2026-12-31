// type.js : on-screen words. Whole words only (never split an Arabic word into letters: the joins break).
// Each returns SVG for w: (inside the set) or o: (above the camera). t = seconds since the word is spoken, life = seconds on screen.
// Pick by meaning, and vary: slam = shock or punchline, sign/neon = part of the place, write = thought or note, whisper = secret or loss, glitch = time or reality breaks, ptag = fact or number.
const spring=(t,f=3.2,z=7)=>t<=0?0:1-Math.exp(-z*t)*Math.cos(f*6.283*t);            // 0 -> overshoot -> 1
const outK=(t,life,d=.22)=>life?clamp((life-t)/d):1;
const tw=(s,size,fill,font='Alexandria',e='')=>`<text text-anchor="middle" direction="rtl" font-family="${font}" font-weight="${font=='Alexandria'?900:font=='Lalezar'||font=='Rakkas'?400:700}" font-size="${size}" fill="${fill}" ${e}>${s}</text>`;
const g0=(x,y,sx,sy,r,op,s)=>op<=0?'':`<g transform="translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})" opacity="${op}">${s}</g>`;
// heavy extruded word that drops, squashes, settles; dust kicks out. Add ...shk(t,at+.14,14,.25) to the camera.
const slam=(t,x,y,s,{size=230,col='#ffc22e',side='#a3341c',ink='#1a0d2a',rot=-4,life}={})=>{if(t<0)return'';const f=clamp(t/.14),h=(1-f*f)*-620,q=t>.14?.26*Math.exp(-11*(t-.14))*Math.cos((t-.14)*26):-.18,o=outK(t,life),dep=Math.round(size/13);let e='';
 for(let i=dep;i>0;i-=2)e+=`<g transform="translate(${-i*.55} ${i})">${tw(s,size,side,'Alexandria',`stroke="${side}" stroke-width="10" stroke-linejoin="round"`)}</g>`;
 const dust=t>.14&&t<.75?[...Array(12)].map((_,i)=>{const k=(t-.14)/.6,d=i<6?-1:1;return`<circle cx="${d*(size*.7+rnd(i)*size*.9+k*170)}" cy="${size*.18-k*50*rnd(i+4)}" r="${(10+rnd(i+8)*18)*(1-k)}" fill="#fff" opacity="${.7*(1-k)}"/>`}).join(''):'';
 return g0(x,y+h,(1+q)*(.8+.2*o),(1-q)*(.8+.2*o),rot,o,dust+tw(s,size,ink,'Alexandria',`stroke="${ink}" stroke-width="${size/7}" stroke-linejoin="round" transform="translate(${-dep*.3} ${dep*.5})"`)+e+tw(s,size,col))};
// wooden or enamel sign that swings in on two ropes: a thing of the place, use in w:
const sign=(t,x,y,s,{size=90,bg='#7a4a26',edge='#4a2812',col='#ffe9b8',wd,rope=260,life}={})=>{if(t<0)return'';const W=wd??s.length*size*.52+110,H=size*1.7,a=26*Math.exp(-2.6*t)*Math.cos(t*7.5),d=(1-spring(t,1.4,6))*-(rope+H);
 return`<g opacity="${outK(t,life)}" transform="translate(${x} ${y-rope+d}) rotate(${a})"><path d="M${-W*.36} 0V${rope-H/2} M${W*.36} 0V${rope-H/2}" stroke="#c9a56a" stroke-width="7"/><rect x="${-W/2+6}" y="${rope-H/2+10}" width="${W}" height="${H}" rx="16" fill="#120818" opacity=".35"/><rect x="${-W/2}" y="${rope-H/2}" width="${W}" height="${H}" rx="16" fill="${bg}" stroke="${edge}" stroke-width="9"/><path d="M${-W/2+24} ${rope-H/4} h${W-48} M${-W/2+24} ${rope+H/5} h${W-48}" stroke="${edge}" stroke-width="3" opacity=".45"/><g transform="translate(0 ${rope+size*.34})">${tw(s,size,col,'Lalezar')}</g></g>`};
// neon tube that stutters on, then hums
const neon=(t,x,y,s,{size=170,col='#ff4f8b',life}={})=>{if(t<0)return'';const on=t<.55?([.1,1,.15,.9,.2,1][Math.floor(t/.55*6)]):.94+.06*Math.sin(t*31);const T_=(w,c,op,b='')=>`<g opacity="${op}" ${b}>${tw(s,size,'none','Aref Ruqaa',`stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`)}</g>`;
 return g0(x,y,1,1,0,outK(t,life),`<filter id="ng" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="22"/></filter>`+T_(12,'#3a2436',1)+T_(26,col,on*.9,'filter="url(#ng)"')+T_(10,col,on)+T_(4,'#fff4fa',on))};
// handwriting revealed right to left by a moving edge, with the pen
const write=(t,x,y,s,{size=110,col='#2a2440',wd,dur,pen=1,line=1,life}={})=>{if(t<0)return'';const W=wd??s.length*size*.5+60,D=dur??Math.max(.5,s.length*.06),k=clamp(t/D),id='wr'+gid++,px=W/2-W*k;
 return g0(x,y,1,1,-2,outK(t,life),`<clipPath id="${id}"><rect x="${px}" y="${-size*1.4}" width="${W*k+40}" height="${size*2.4}"/></clipPath><g clip-path="url(#${id})">${tw(s,size,col,'Playpen Sans Arabic',`stroke="${col.length<5||(col[1]>='a'&&col[3]>='a')?'#1a1028':'#fff8ea'}" stroke-width="${size*.13}" stroke-linejoin="round"`)}${tw(s,size,col,'Playpen Sans Arabic')}</g>${line?`<path d="M${W/2-10} ${size*.5} q${-W/4} 16 ${-W/2} 2 t${-W/2+20} -4" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${W*1.1}" stroke-dashoffset="${W*1.1*(1-clamp((t-D)/.3))}"/>`:''}${pen&&k<1?`<g transform="translate(${px} ${Math.sin(t*46)*size*.16}) rotate(38)"><path d="M0 0 l-10 -26 v-120 h20 v120z" fill="#ffb83a" stroke="#1a1020" stroke-width="5"/><path d="M0 0 l-6 -16 h12z" fill="#1a1020"/></g>`:''}`)};
// whisper: appears out of blur, drifts up, leaves as breath
const whisper=(t,x,y,s,{size=96,col='#e8e4ff',life=2.4}={})=>{if(t<0||t>life)return'';const a=clamp(t/.7),b=clamp((life-t)/.6),bl=(1-a)*14+(1-b)*10;return g0(x,y-t*16,1+.02*t,1+.02*t,0,.92*a*b,`<filter id="wh" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="${bl}"/></filter><g filter="url(#wh)">${tw(s,size,'#140a28','Amiri','stroke="#140a28" stroke-width="16" stroke-linejoin="round" opacity=".55"')}${tw(s,size,col,'Amiri')}</g>`)};
// time or reality breaks: colour split, slices slide, then it locks
const glitch=(t,x,y,s,{size=200,col='#fff',life}={})=>{if(t<0)return'';const n=Math.floor(t*24),k=t<.45?1-t/.45:(n%37<2?.35:0),W=s.length*size*.6+200;let q='';
 for(let i=0;i<7;i++){const id='gl'+gid++,y0=-size*1.05+i*size*.22,dx=k*(rnd(n*7+i)-.5)*260;q+=`<clipPath id="${id}"><rect x="${-W}" y="${y0}" width="${W*2}" height="${size*.222}"/></clipPath><g transform="translate(${dx} 0)"><g clip-path="url(#${id})"><g transform="translate(${k*26+5} 0)" style="mix-blend-mode:screen">${tw(s,size,'#ff2f5a')}</g><g transform="translate(${-k*26-5} 0)" style="mix-blend-mode:screen">${tw(s,size,'#24e0ff')}</g>${tw(s,size,col)}</g></g>`}
 return g0(x,y,1,1,0,outK(t,life,.1),q)};
// paper luggage tag for a fact or number: flips in, sways. Keep it in an empty corner; check it covers nobody.
const ptag=(t,x,y,a,b,{col='#f7e7bd',ink='#3a2412',acc='#d8443c',life}={})=>{if(t<0)return'';const k=spring(t,1.6,7);return g0(x,y,Math.max(.02,k),1,(1-k)*18+Math.sin(t*1.7)*2.2,outK(t,life),`<path d="M0 -150 q-30 -40 -6 -90" fill="none" stroke="#b98a4a" stroke-width="6"/><path d="M-120 -90 L-60 -150 H60 L120 -90 V120 H-120Z" fill="#120818" opacity=".3" transform="translate(8 10)"/><path d="M-120 -90 L-60 -150 H60 L120 -90 V120 H-120Z" fill="${col}" stroke="${ink}" stroke-width="6"/><circle cy="-118" r="13" fill="${ink}"/><g transform="translate(0 -40)">${tw(a,50,acc,'Lalezar')}</g><g transform="translate(0 84)">${tw(b,118,ink,'Lalezar')}</g>`)};
// pop-up objects: choose one entrance per object, not the same scale-in every time.  s = svg drawn around 0,0
const popIn=(t,x,y,s,how='drop',{life,dir=1}={})=>{if(t<0)return'';const k=spring(t),o=outK(t,life);
 if(how=='drop'){const f=clamp(t/.2),q=t>.2?.3*Math.exp(-9*(t-.2))*Math.cos((t-.2)*22):-.15;return g0(x,y-(1-f*f)*700,1+q,1-q,0,o,s)}
 if(how=='slide'){const f=1-Math.pow(1-clamp(t/.3),3),v=(1-f);return g0(x+dir*v*1500,y,1+v*.6,1-v*.25,-dir*12*Math.exp(-6*t)*Math.cos(t*18),o,s)}
 if(how=='unfold')return g0(x,y,1,Math.max(.02,k),0,o,s);
 if(how=='spin')return g0(x,y,k,k,(1-Math.min(1,t/.45))*-540*dir,o,s);
 if(how=='grow')return g0(x,y,.7*k+.3*spring(t-.05,3.2,6),k,0,o,`<g transform-origin="0 0">${s}</g>`);
 return g0(x,y,k,k,0,o,s)};
