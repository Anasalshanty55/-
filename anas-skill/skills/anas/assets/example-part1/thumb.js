const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+process.cwd()+'/scene.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.evaluate(()=>{
const rays=(cx,cy,c,o)=>Array.from({length:20},(_,i)=>`<g transform="rotate(${i*18+4} ${cx} ${cy})">${P(`M${cx} ${cy} L${cx-110} ${cy-1900} H${cx+110}Z`,c,0,`opacity="${o}"`)}</g>`).join('');
const c={x:960,y:540,z:1};
window.TH=[
()=>({w:col('#3b0f6b','#c2185b')+rays(560,600,'#ffd76a',.28)+bills(1.6,46)
 +G(1500,640,2.05,P('M-70 60 L-90 500 H80 L70 60Z','#6cc05a',7)+L('M-82 150 Q0 200 76 150','#c93a44',26)+dHead({tongue:.7}),0).replace('scale(2.05)','scale(-2.05 2.05)')
 +stack(110,1100,7,1.7)+stack(900,1120,5,1.5)
 +kb(520,640,2.25,{eyes:'wide',mouth:'gasp',aF:{pos:[150,-120],b:1},aN:{pos:[-150,-120],b:-1},hF:'open',hN:'open'})
 +G(1010,190,1,X(0,60,'كذبة وصارت!',205,'#ffe14a',{st:40}),-3),c}),
()=>({w:col('#050a26','#1d3b9a')+rays(960,420,'#ffd76a',.13)+tower(960,1690,1.75,{on:1})
 +`<g opacity=".45">${gf(sal,{x:1530,fy:1400,s:2.9,dir:-1,face:{eyes:'sad',mouth:'frown',look:[.4,0]}})}</g>`
 +`<circle cx="${1530}" cy="${guy.H?guy.H[1]:560}" r="0"/>`
 +kb(400,430,2.2,{eyes:'wide',mouth:'gasp',rim:'#ffd76a',aF:{pos:[165,-60],b:1},hF:'open',armsFront:1})
 +G(960,915,1,X(0,60,'اختفى بسبب كذبة!',185,'#ffe14a',{st:40}),-2),c,l:light(960,420,2200,'#ffd76a',.25,.12)})];
});
for(const i of[0,1]){await p.evaluate(i=>{S[1]=()=>TH[i]();render(.6)},i);await p.screenshot({path:`../thumb${i+1}.jpg`,type:'jpeg',quality:92})}await b.close()})()
