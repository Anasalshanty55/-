// node cover.js  -> ../01-philadelphia/cover/cover-A.jpg, cover-B.jpg (event frame + bust + up to three words)
const {chromium}=require('playwright'),path=require('path');
const O=[{f:'cover-A',n:52,t:2.5,words:['احرقوها','بيدهم!'],who:'decatur',face:'stern',c:'#ffd23a',x:310,dir:1},
 {f:'cover-B',n:18,t:1.75,words:['علقت','بالصخر!'],who:'bainbridge',face:'shock',c:'#ffe04a',x:1580,dir:-1}];
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'stage.html'));await p.waitForTimeout(400);await p.evaluate(()=>document.fonts.load('900 40px Alexandria','ب'));
for(const o of O){await p.evaluate(o=>{draw(o.n,o.t);const tx=o.x<960?1360:560,line=(w,y,c,s)=>`<text x="${tx}" y="${y}" text-anchor="middle" direction="rtl" font-family="Alexandria" font-weight="900" font-size="${s}" fill="${c}" stroke="#160a10" stroke-width="34" stroke-linejoin="round" paint-order="stroke">${w}</text>`;
 LK={...LKS.warm,oo:.9,out:'#fff4d8'};
 $('s2').innerHTML=DEFS+RIMF()+man({...CAST[o.who],x:o.x,y:1960,s:4.6,dir:o.dir,noLegs:1,face:o.face,still:1,lx:o.dir*4,aL:[-4,6],aR:[4,6]})+line(o.words[0],230,'#ffffff',190)+line(o.words[1],465,o.c,210)},o);
 await p.screenshot({path:path.join(__dirname,'../01-philadelphia/cover',o.f+'.jpg'),type:'jpeg',quality:93,timeout:120000})}await br.close()})();
