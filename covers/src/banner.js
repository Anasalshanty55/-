// KHTTAF channel banner 2560x1440; safe area x507-2053 y508-931. Render: node render-banner.js
const O='#07060f';
const lg=(id,stops,x2=0,y2=1,ex='')=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}" ${ex}>${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const P=(d,f,sw=0,sc=O,x='')=>`<path d="${d}" fill="${f}" ${sw?`stroke="${sc}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`:''} ${x}/>`;
const L=(d,c,w,x='')=>P(d,'none',w,c,x);
// tapered segment between two circles (outer tangents)
function seg([x1,y1,r1],[x2,y2,r2]){const d=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1),b=Math.acos((r1-r2)/d);
 const p=(x,y,r,t)=>`${x+r*Math.cos(t)} ${y+r*Math.sin(t)}`;
 return `M${p(x1,y1,r1,a+b)} A${r1} ${r1} 0 ${b<Math.PI/2?1:0} 1 ${p(x1,y1,r1,a-b)} L${p(x2,y2,r2,a-b)} A${r2} ${r2} 0 ${b>Math.PI/2?1:0} 1 ${p(x2,y2,r2,a+b)}Z`}
// limb: one outline round all segments, then fills
const limb=(pts,fill,sw=16)=>{const s=pts.slice(1).map((p,i)=>seg(pts[i],p));return s.map(d=>P(d,O,sw)).join('')+s.map(d=>P(d,fill)).join('')};
const shoe=(x,y,r,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">`+
 P('M-30 -26 Q0 -40 22 -18 Q52 -14 66 8 Q76 30 56 34 L-34 30 Q-48 6 -30 -26Z','url(#shoe)',9)+
 P('M-40 22 Q10 34 72 22 Q76 48 52 50 L-28 48 Q-46 44 -40 22Z','#f6f7ff',8)+P('M36 -8 Q60 2 66 20 Q48 24 34 20 Q26 6 36 -8Z','#cfe0ff',5)+
 L('M-4 -18 L12 -4 M10 -24 L26 -10','#fff',7)+L('M-24 -16 Q-32 2 -26 16','#9cc4ff',7)+`</g>`;

function hero(){let s='';
 const folds=(d,w=7,c='#8b93bd')=>L(d,c,w), shade=d=>P(d,'#8f98c6',0,O,'opacity=".5"'), hi=d=>L(d,'#fff',8);
 // back (upper) leg, fully clear of the front one
 s+=limb([[730,818,42],[668,780,32],[614,758,22]],'url(#pantD)');
 s+=folds('M680 766 q-10 18 2 36','6','#4a4660')+shoe(588,750,192,.94).replace('scale(0.94)','scale(0.94 -0.94)');
 // back arm with fist
 s+=limb([[800,794,44],[708,724,33],[656,648,23]],'url(#sleeveD)');
 s+=shade('M780 824 Q730 790 690 738 Q730 748 800 782Z')+folds('M724 702 q2 22 -22 40 M704 690 q0 16 -14 30 M760 770 q14 -10 30 -6');
 s+=`<g transform="translate(636 621) rotate(-122) scale(1.12)">`+P('M-16 -26 Q16 -40 36 -20 Q48 2 34 26 Q10 40 -16 24Z','url(#glove)',9)+L('M14 -20 q18 4 24 2 M16 -2 q18 4 27 0 M12 14 q14 6 24 2','#6a6590',4.5)+P(seg([-22,-2,24],[-4,-2,26]),'#e8ecfb',7)+`</g>`;
 // front (lower) leg
 s+=limb([[730,856,42],[668,872,33],[622,868,22]],'url(#pant)');
 s+=folds('M672 850 q-12 20 2 44','6','#6a6590');
 s+=shoe(596,866,183,.94).replace('scale(0.94)','scale(0.94 -0.94)');
 // jacket tails streaming back
 s+=P('M790 772 Q714 762 628 800 Q676 808 650 830 Q700 826 690 850 Q738 838 772 862Z','url(#sleeveD)',10)+folds('M770 800 Q722 798 678 812',6);
 // torso: hoodie, shading, tee
 s+=P('M846 774 Q952 786 964 842 Q920 896 830 904 Q762 904 706 872 Q738 786 846 774Z','url(#white)',11);
 s+=shade('M714 866 Q780 892 846 888 Q900 882 948 852 Q916 892 830 900 Q766 900 714 866Z');
 s+=P('M894 806 Q926 812 938 828 Q900 880 826 898 L794 892 Q858 858 894 806Z','#17151f',8)+L('M884 822 Q858 862 812 886','#453f5c',7);
 s+=folds('M752 824 Q788 838 792 868 M730 846 q28 4 40 24 M832 800 q-30 8 -40 30 M862 870 q-18 2 -30 18')+hi('M744 814 Q788 788 842 786');
 // hood behind the neck
 s+=P('M794 806 Q716 752 752 708 Q826 718 888 792 Q948 790 958 822 Q930 852 880 832 Q830 838 794 806Z','url(#white)',11)+P('M792 794 Q746 750 772 726 Q816 746 846 798 Q816 810 792 794Z','#8f98c6')+hi('M764 716 Q806 728 840 758');
 // head
 const hx=902,hy=690,r=150,u=(x,y)=>`${hx+x*1.23} ${hy+y*1.23}`;
 s+=`<circle cx="${hx}" cy="${hy}" r="${r}" fill="${O}" style="filter:drop-shadow(0 0 4px #bfe4ff) drop-shadow(0 0 18px #6fc4ff) drop-shadow(0 0 54px #3a9bff)"/>`+
  `<circle cx="${hx}" cy="${hy}" r="${r}" fill="url(#head)" stroke="#a9dcff" stroke-width="6"/>`+
  P(`M${u(112,-20)} A143 143 0 0 1 ${u(-20,114)} A185 185 0 0 0 ${u(112,-20)}Z`,'#5db4ff',0,O,'opacity=".9"')+
  P(`M${u(-92,-30)} Q${u(-72,-92)} ${u(-4,-104)} Q${u(-52,-80)} ${u(-68,-30)} Q${u(-84,-6)} ${u(-92,-30)}Z`,'url(#gl)')+
  `<ellipse cx="${hx-116}" cy="${hy+8}" rx="8" ry="13" fill="#fff" opacity=".5"/>`+
  L(`M${u(96,56)} A137 137 0 0 1 ${u(56,96)}`,'#ffb36b',9);
 // smug half-lidded eyes (flat relaxed lids) and a closed one-sided smirk
 s+=P(`M${u(-50,-4)} Q${u(-14,-8)} ${u(26,0)} Q${u(24,42)} ${u(-12,42)} Q${u(-48,40)} ${u(-50,-4)}Z`,'#fff')+
    P(`M${u(46,-2)} Q${u(74,-14)} ${u(101,-16)} Q${u(106,28)} ${u(76,32)} Q${u(48,32)} ${u(46,-2)}Z`,'#fff')+
    L(`M${u(6,68)} Q${u(40,82)} ${u(78,50)}`,'#fff',13);
 // drawstrings flying back
 const str='M872 832 Q822 892 730 880 M896 850 Q872 900 800 908';s+=L(str,O,18)+L(str,'#2f7bff',10)+L('M730 880 l-24 -4 M800 908 l-22 2','#fff',12);
 // pointing arm
 s+=limb([[924,842,44],[1014,858,32],[1090,798,24]],'url(#sleeve)',18);
 s+=shade('M900 872 Q960 900 1022 884 Q1056 862 1090 816 Q1050 838 1010 862 Q960 868 900 872Z');
 s+=folds('M996 838 q24 14 20 46 M1018 828 q18 12 24 34 M930 866 q34 14 64 8 M1050 812 q12 8 12 22')+hi('M912 816 Q956 806 1006 836');
 s+=`<g transform="translate(1116 778) rotate(-27) scale(1.1)">`+P(seg([-32,0,29],[-8,0,30]),'#f6f8ff',9)+L('M-22 -24 q8 24 0 48','#aab2d4',5)+
   P('M-4 -30 Q28 -40 44 -20 L94 -18 Q110 -16 109 -5 Q108 6 92 6 L52 7 Q62 22 46 28 Q52 40 34 44 Q10 50 -6 30Z','url(#glove)',10)+
   P('M2 -22 Q22 -50 48 -40 Q60 -30 46 -24 Q30 -26 24 -8Z','url(#glove)',8)+
   L('M24 8 Q40 4 52 7 M22 26 Q34 22 46 28','#7a75a0',5)+L('M46 -12 L88 -11','#a5a1c8',5)+`</g>`;
 return s}

const spark=(x,y,r,c='#ffd814',w=9)=>P(`M${x} ${y-r} Q${x+r*.12} ${y-r*.12} ${x+r} ${y} Q${x+r*.12} ${y+r*.12} ${x} ${y+r} Q${x-r*.12} ${y+r*.12} ${x-r} ${y} Q${x-r*.12} ${y-r*.12} ${x} ${y-r}Z`,c,w);
const dash=(x,y,a,len=54,w=20)=>`<g transform="translate(${x} ${y}) rotate(${a})">`+P(`M0 ${-w*.25} L${len} ${-w/2} Q${len+w*.7} 0 ${len} ${w/2} L0 ${w*.25}Z`,'#ffd814',8)+`</g>`;
function bg(){let s=`<rect width="2560" height="1440" fill="url(#bg)"/><ellipse cx="820" cy="700" rx="420" ry="420" fill="url(#cool)"/>
 <path d="M1628 0 H2560 V1440 H948Z" fill="url(#org)"/><clipPath id="oc"><path d="M1628 0 H2560 V1440 H948Z"/></clipPath><ellipse cx="1660" cy="720" rx="660" ry="480" fill="url(#warm)" clip-path="url(#oc)"/>
 <path d="M1628 0 L948 1440" stroke="#ffd23f" stroke-width="16" style="filter:drop-shadow(0 0 22px #ffb000)"/><path d="M1580 0 L900 1440" stroke="#4fb4ff" stroke-width="7" opacity=".8"/>`;
 // diagonal streaks
 [[-200,90,.07],[120,34,.10],[420,150,.05],[820,30,.09],[1100,110,.05],[1480,46,.10],[1760,170,.06],[2140,40,.12],[2320,120,.07],[2700,70,.09]].forEach(([x,w,a])=>s+=P(`M${x+820} 0 h${w} L${x+w-20} 1440 h${-w}Z`,'#fff',0,O,`opacity="${a}"`));
 for(let i=0;i<70;i++){const r=n=>{const v=Math.sin((i+1)*n)*43758.5;return v-Math.floor(v)};s+=`<circle cx="${r(12.9)*2560}" cy="${r(78.2)*1440}" r="${1.5+r(3.7)*4}" fill="#fff" opacity="${.15+r(5.1)*.4}"/>`}
 return s}
// speed trail behind the hero
const trail=()=>[[640,26,'#7fd0ff',560],[696,60,'#2f8bff',900],[760,44,'#ff8a1f',1000],[816,70,'#ffd23f',760],[868,48,'#ff7a12',920],[890,26,'#7fd0ff',700],[730,12,'#fff',640],[845,12,'#fff',560]]
 .map(([y,h,c,len],i)=>`<linearGradient id="tr${i}" gradientUnits="userSpaceOnUse" x1="690" x2="${720-len*1.15}" y1="0" y2="0"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".2" stop-color="${c}"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`+
  P(`M690 ${y-h/2} Q${720-len*.55} ${y-h*.25} ${720-len*1.15} ${y+40} Q${720-len*.55} ${y+h*.3} 690 ${y+h/2}Z`,`url(#tr${i})`,0,O,`style="filter:drop-shadow(0 0 10px ${c})"`)).join('');

function word(){const T=(x,y,fill,sw,sc,ex='')=>`<text x="${x}" y="${y}" text-anchor="middle" direction="rtl" font-family="LZ" font-size="420" fill="${fill}" ${sw?`stroke="${sc}" stroke-width="${sw}" stroke-linejoin="round"`:''} ${ex}>اشترك</text>`;
 let s=T(0,0,'#ff8a1f',84,'#ff8a1f','style="filter:blur(30px)" opacity=".95"')+T(14,20,'#2f8bff',70,'#2f8bff','style="filter:blur(20px)" opacity=".8"');
 for(let i=30;i>=0;i-=3)s+=T(i*.55,i,O,58,O);
 for(let i=30;i>2;i-=2)s+=T(i*.55,i,'url(#ext)',20,'url(#ext)');
 s+=T(0,0,O,36,O)+T(0,0,'url(#word)',0);
 return `<g id="wordG">${s}</g>`}

document.body.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1440" viewBox="0 0 2560 1440"><defs>
${lg('bg',[[0,'#050a26'],[.25,'#0a1d6b'],[.55,'#1650e0']],1,0)}${lg('org',[[0,'#ff6a00'],[1,'#ffab1f']],1,0)}
<radialGradient id="warm"><stop offset="0" stop-color="#ffc21a" stop-opacity=".9"/><stop offset="1" stop-color="#ffc21a" stop-opacity="0"/></radialGradient>
<radialGradient id="cool"><stop offset="0" stop-color="#58b6ff" stop-opacity=".75"/><stop offset="1" stop-color="#58b6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="head" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#3a3850"/><stop offset=".45" stop-color="#100f1a"/><stop offset="1" stop-color="#040309"/></radialGradient>
${lg('gl',[[0,'#fff',.85],[1,'#fff',.08]])}${lg('white',[[0,'#ffffff'],[.55,'#eef1fd'],[1,'#b4bcde']])}${lg('sleeve',[[0,'#ffffff'],[.6,'#e9edfb'],[1,'#a9b1d6']])}${lg('sleeveD',[[0,'#d9def4'],[1,'#8a93bf']])}
${lg('glove',[[0,'#34314a'],[.5,'#100f1a'],[1,'#05040a']])}${lg('pant',[[0,'#3b374d'],[1,'#121018']])}${lg('pantD',[[0,'#282536'],[1,'#0c0b12']])}${lg('shoe',[[0,'#5a9bff'],[1,'#0f43c4']])}
<linearGradient id="word" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-280" y2="90"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#bcc8f0"/></linearGradient>
<linearGradient id="ext" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-200" y2="120"><stop offset="0" stop-color="#ffa42a"/><stop offset="1" stop-color="#b8400c"/></linearGradient>
</defs>${bg()}<g id="zoom" transform="translate(1280 719.5) scale(.85) translate(-1251 -720.5)">${word()}<g id="trail">${trail()}</g><g id="hero"><g transform="translate(0 -6)">${hero()}</g></g><g id="fx"></g></g></svg>`;
document.fonts.load('420px LZ','اشترك').then(()=>{
 // fit the word into the right part of the safe area
 const w=document.getElementById('wordG');
 const c=document.createElement('canvas').getContext('2d');c.font='420px LZ';c.direction='rtl';c.textAlign='center';const m=c.measureText('اشترك');
 const x0=-m.actualBoundingBoxLeft,x1=m.actualBoundingBoxRight,y0=-m.actualBoundingBoxAscent,y1=m.actualBoundingBoxDescent;
 const box={l:1300,r:1962,t:542,b:878},k=Math.min((box.r-box.l)/(x1-x0),(box.b-box.t)/(y1-y0)/1.1);
 const cx=(box.l+box.r)/2,cy=(box.t+box.b)/2;
 w.setAttribute('transform',`translate(${cx} ${cy}) rotate(-4) scale(${k} ${k*1.1}) translate(${-(x0+x1)/2} ${-(y0+y1)/2})`);
 document.getElementById('fx').innerHTML=spark(1266,714,34)+dash(1240,672,-115,36,16)+dash(1266,760,45,30,14)+dash(1924,600,-62)+dash(1944,642,-30,40,18)+dash(1886,588,-92,32,16)+spark(1190,884,20,'#fff',6);
 // ?layer=hero|word : that layer alone on transparency, for measuring clearances
 const only=new URLSearchParams(location.search).get('layer');
 if(only){const svg=document.querySelector('svg');for(const el of [...svg.children,...document.getElementById('zoom').children])if(el.tagName!=='defs'&&el.id!=='zoom'&&el.id!==(only==='hero'?'hero':'wordG')&&!(only==='word'&&el.id==='fx'))el.remove();
  svg.querySelectorAll('[style]').forEach(e=>e.removeAttribute('style'));if(only==='word')[...w.children].slice(0,2).forEach(e=>e.remove())}
 window.done=1});
