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
 // back leg (kicked up), back arm with fist
 s+=limb([[680,850,36],[590,842,30],[524,810,20]],'url(#pantD)');
 s+=shoe(498,796,-160,.9).replace('scale(0.9)','scale(0.9 -0.9)');
 s+=limb([[744,790,40],[668,752,31],[606,688,21]],'url(#sleeveD)');
 s+=L('M672 728 q6 20 -12 40 M652 718 q4 16 -8 28','#8b91b8',5);
 s+=`<g transform="translate(586 668) rotate(-132)">`+P('M-16 -26 Q16 -40 36 -20 Q48 2 34 26 Q10 40 -16 24Z','url(#glove)',9)+L('M14 -20 q18 4 24 2 M16 -2 q18 4 27 0 M12 14 q14 6 24 2','#565276',4.5)+P(seg([-22,-2,24],[-4,-2,26]),'#e8ecfb',7)+`</g>`;
 // front leg
 s+=limb([[692,868,40],[608,902,32],[532,888,21]],'url(#pant)');
 s+=L('M626 876 q-4 24 10 46 M576 880 q0 14 10 26','#565276',5);
 s+=shoe(508,886,176,.86).replace('scale(0.86)','scale(0.86 -0.86)');
 // jacket tail streaming back
 s+=P('M700 790 Q640 772 566 806 Q612 814 590 838 Q640 830 634 862 Q664 848 690 878 Z','url(#sleeveD)',9);
 // torso: tee then open white hoodie
 s+=P('M742 750 Q826 752 846 800 Q804 872 722 898 Q668 896 650 860 Q676 790 742 750Z','url(#white)',10);
 s+=P('M790 770 Q816 776 826 790 Q790 858 716 894 L690 878 Q746 840 790 770Z','#17151f',7);
 s+=P('M662 858 Q684 882 718 890 L722 898 Q674 900 652 866Z','#b7bfdd')+L('M690 812 Q720 826 722 850 M672 838 q22 2 32 18 M806 836 q-20 -2 -34 8','#9aa2c6',6);
 // hood behind the neck
 s+=P('M688 786 Q640 724 704 706 Q760 728 800 776 Q848 772 856 794 Q830 822 784 806 Q724 808 688 786Z','url(#white)',10)+P('M690 778 Q660 734 702 722 Q734 746 762 782 Q722 792 690 778Z','#aab2d4');
 // head
 const hx=808,hy=658,r=122;
 s+=`<circle cx="${hx}" cy="${hy}" r="${r}" fill="${O}" style="filter:drop-shadow(0 0 3px #bfe4ff) drop-shadow(0 0 16px #6fc4ff) drop-shadow(0 0 50px #3a9bff)"/>`+
  `<circle cx="${hx}" cy="${hy}" r="${r}" fill="url(#head)" stroke="#a9dcff" stroke-width="5"/>`+
  P(`M${hx+112} ${hy-20} A116 116 0 0 1 ${hx-20} ${hy+114} A150 150 0 0 0 ${hx+112} ${hy-20}Z`,'#5db4ff',0,O,'opacity=".9"')+
  P(`M${hx-92} ${hy-30} Q${hx-72} ${hy-92} ${hx-4} ${hy-104} Q${hx-52} ${hy-80} ${hx-68} ${hy-30} Q${hx-84} ${hy-6} ${hx-92} ${hy-30}Z`,'url(#gl)')+
  `<ellipse cx="${hx-94}" cy="${hy+6}" rx="7" ry="11" fill="#fff" opacity=".5"/>`+
  P(`M${hx+96} ${hy+56} A111 111 0 0 1 ${hx+56} ${hy+96}`,'none',7,'#ffb36b');
 // smug half-lidded eyes and smirk
 s+=P(`M${hx-48} ${hy-20} L${hx+22} ${hy+4} Q${hx+16} ${hy+44} ${hx-16} ${hy+42} Q${hx-48} ${hy+36} ${hx-48} ${hy-20}Z`,'#fff')+
    P(`M${hx+46} ${hy+4} L${hx+101} ${hy-28} Q${hx+110} ${hy+26} ${hx+80} ${hy+36} Q${hx+52} ${hy+38} ${hx+46} ${hy+4}Z`,'#fff')+
    P(`M${hx+2} ${hy+68} Q${hx+38} ${hy+86} ${hx+78} ${hy+52} Q${hx+62} ${hy+106} ${hx+24} ${hy+90}Z`,'#f0475a',7,'#fff');
 // drawstrings flying back
 const str='M786 788 Q752 836 690 838 M806 794 Q790 850 738 872';s+=L(str,O,17)+L(str,'#2f7bff',9)+L('M690 838 l-20 -2 M738 872 l-18 8','#fff',11);
 // pointing arm: shoulder, elbow, wrist, then hand
 s+=limb([[826,806,42],[930,828,32],[1022,768,23]],'url(#sleeve)',18);
 s+=L('M806 796 Q846 786 874 802','#c3cae6',6)+L('M912 806 q22 14 20 42 M932 798 q18 12 22 34','#8b91b8',5.5)+L('M850 840 q40 12 74 8','#c3cae6',8);
 s+=`<g transform="translate(1052 746) rotate(-25)">`+P(seg([-32,0,29],[-8,0,30]),'#f6f8ff',9)+L('M-22 -24 q8 24 0 48','#aab2d4',5)+
   P('M-4 -30 Q28 -40 44 -20 L94 -18 Q110 -16 109 -5 Q108 6 92 6 L52 7 Q62 22 46 28 Q52 40 34 44 Q10 50 -6 30Z','url(#glove)',10)+
   P('M2 -22 Q22 -50 48 -40 Q60 -30 46 -24 Q30 -26 24 -8Z','url(#glove)',8)+
   L('M24 8 Q40 4 52 7 M22 26 Q34 22 46 28','#6b6790',5)+L('M46 -12 L88 -11','#8d89b4',5)+`</g>`;
 return s}

const spark=(x,y,r,c='#ffd814',w=9)=>P(`M${x} ${y-r} Q${x+r*.12} ${y-r*.12} ${x+r} ${y} Q${x+r*.12} ${y+r*.12} ${x} ${y+r} Q${x-r*.12} ${y+r*.12} ${x-r} ${y} Q${x-r*.12} ${y-r*.12} ${x} ${y-r}Z`,c,w);
const dash=(x,y,a,len=54,w=20)=>`<g transform="translate(${x} ${y}) rotate(${a})">`+P(`M0 ${-w*.25} L${len} ${-w/2} Q${len+w*.7} 0 ${len} ${w/2} L0 ${w*.25}Z`,'#ffd814',8)+`</g>`;
function bg(){let s=`<rect width="2560" height="1440" fill="url(#bg)"/><ellipse cx="1600" cy="720" rx="820" ry="520" fill="url(#warm)"/><ellipse cx="800" cy="690" rx="520" ry="430" fill="url(#cool)"/>`;
 // diagonal streaks
 [[-200,90,.07],[120,34,.10],[420,150,.05],[820,30,.09],[1100,110,.05],[1480,46,.10],[1760,170,.06],[2140,40,.12],[2320,120,.07],[2700,70,.09]].forEach(([x,w,a])=>s+=P(`M${x+820} 0 h${w} L${x+w-20} 1440 h${-w}Z`,'#fff',0,O,`opacity="${a}"`));
 for(let i=0;i<70;i++){const r=n=>{const v=Math.sin((i+1)*n)*43758.5;return v-Math.floor(v)};s+=`<circle cx="${r(12.9)*2560}" cy="${r(78.2)*1440}" r="${1.5+r(3.7)*4}" fill="#fff" opacity="${.15+r(5.1)*.4}"/>`}
 return s}
// speed trail behind the hero
const trail=()=>[[808,56,'#ff8a1f',900,.9],[838,30,'#ffd23f',700,.95],[888,46,'#2f8bff',840,.95],[750,26,'#7fd0ff',620,.9],[918,18,'#ff8a1f',560,.9],[716,14,'#fff',430,.8]]
 .map(([y,h,c,len,a],i)=>`<linearGradient id="tr${i}" gradientUnits="userSpaceOnUse" x1="660" x2="${700-len}" y1="0" y2="0"><stop offset=".25" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`+P(`M660 ${y-h/2} Q${700-len*.4} ${y+4} ${700-len} ${y+110} Q${700-len*.4} ${y+34} 660 ${y+h/2}Z`,`url(#tr${i})`)).join('');
function word(){const T=(x,y,fill,sw,sc,ex='')=>`<text x="${x}" y="${y}" text-anchor="middle" direction="rtl" font-family="LZ" font-size="420" fill="${fill}" ${sw?`stroke="${sc}" stroke-width="${sw}" stroke-linejoin="round"`:''} ${ex}>اشترك</text>`;
 let s=T(0,0,'#ff8a1f',84,'#ff8a1f','style="filter:blur(30px)" opacity=".95"')+T(14,20,'#2f8bff',70,'#2f8bff','style="filter:blur(20px)" opacity=".8"');
 for(let i=30;i>=0;i-=3)s+=T(i*.55,i,O,58,O);
 for(let i=30;i>2;i-=2)s+=T(i*.55,i,'url(#ext)',20,'url(#ext)');
 s+=T(0,0,O,36,O)+T(0,0,'url(#word)',0);
 return `<g id="wordG">${s}</g>`}

document.body.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1440" viewBox="0 0 2560 1440"><defs>
${lg('bg',[[0,'#050a26'],[.3,'#0b1f66'],[.52,'#1b45b8'],[.74,'#d8571d'],[1,'#ff9a1f']],1,0)}
<radialGradient id="warm"><stop offset="0" stop-color="#ffb52e" stop-opacity=".8"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient>
<radialGradient id="cool"><stop offset="0" stop-color="#58b6ff" stop-opacity=".75"/><stop offset="1" stop-color="#58b6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="head" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#3a3850"/><stop offset=".45" stop-color="#100f1a"/><stop offset="1" stop-color="#040309"/></radialGradient>
${lg('gl',[[0,'#fff',.85],[1,'#fff',.08]])}${lg('white',[[0,'#ffffff'],[.55,'#eef1fd'],[1,'#b4bcde']])}${lg('sleeve',[[0,'#ffffff'],[.6,'#e9edfb'],[1,'#a9b1d6']])}${lg('sleeveD',[[0,'#d9def4'],[1,'#8a93bf']])}
${lg('glove',[[0,'#34314a'],[.5,'#100f1a'],[1,'#05040a']])}${lg('pant',[[0,'#3b374d'],[1,'#121018']])}${lg('pantD',[[0,'#282536'],[1,'#0c0b12']])}${lg('shoe',[[0,'#5a9bff'],[1,'#0f43c4']])}
<linearGradient id="word" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-280" y2="90"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#bcc8f0"/></linearGradient>
<linearGradient id="ext" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-200" y2="120"><stop offset="0" stop-color="#ffa42a"/><stop offset="1" stop-color="#b8400c"/></linearGradient>
</defs>${bg()}${word()}<g transform="translate(106 -6)">${trail()}${hero()}</g><g id="fx"></g></svg>`;
document.fonts.load('420px LZ','اشترك').then(()=>{
 // fit the word into the right part of the safe area
 const w=document.getElementById('wordG');
 const c=document.createElement('canvas').getContext('2d');c.font='420px LZ';c.direction='rtl';c.textAlign='center';const m=c.measureText('اشترك');
 const x0=-m.actualBoundingBoxLeft,x1=m.actualBoundingBoxRight,y0=-m.actualBoundingBoxAscent,y1=m.actualBoundingBoxDescent;
 const box={l:1272,r:1990,t:545,b:890},k=Math.min((box.r-box.l)/(x1-x0),(box.b-box.t)/(y1-y0));
 const cx=(box.l+box.r)/2,cy=(box.t+box.b)/2;
 w.setAttribute('transform',`translate(${cx} ${cy}) rotate(-4) scale(${k}) translate(${-(x0+x1)/2} ${-(y0+y1)/2})`);
 document.getElementById('fx').innerHTML=spark(1260,696,36)+dash(1236,656,-115,36,16)+dash(1264,744,45,30,14)+dash(1958,588,-62)+dash(1980,630,-30,42,18)+dash(1920,572,-92,34,16)+spark(1170,892,24,'#fff',6);
 window.done=1});
