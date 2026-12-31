// node words.js part parts : sample every shot, pick times where words are fully shown and near the end, screenshot them
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const[,,p0,n]=process.argv;fs.mkdirSync('wd',{recursive:true});const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:1920,height:1080}});await p.goto('file://'+process.cwd()+'/film.html');await p.waitForTimeout(1500);
const N=await p.evaluate(()=>ST.length),out=[];
for(let i=+p0;i<N;i+=+n){const a=await p.evaluate(async i=>{const s=ST[i],e=ST[i+1]??DUR,r=[];for(let t=s+.05;t<e;t+=.2){await render(t);r.push([t,[...document.querySelectorAll('text')].map(x=>x.textContent.trim()).filter(x=>x&&x!='♪')])}return{s,e,r}},i);
 const w=a.r.filter(x=>x[1].length);if(!w.length)continue;
 const len=x=>x[1].join('').length,max=Math.max(...w.map(len)),best=w.filter(x=>len(x)==max),full=best[Math.min(best.length-1,4)][0],ts=[full];
 // other word sets replaced within the shot
 for(const x of w){const later=w.filter(y=>y[1].join()==x[1].join());if(x[1].some(s=>!best[0][1].includes(s))&&later.length>2){const t=later[Math.floor(later.length*.7)][0];if(ts.every(q=>Math.abs(q-t)>1.2))ts.push(t)}}
 const end=a.e-.12;if(ts.every(q=>Math.abs(q-end)>.4))ts.push(end);
 for(const t of ts.sort((a,b)=>a-b).slice(0,4)){await p.evaluate(t=>render(t),t);const f=`wd/${String(i).padStart(3,'0')}_${t.toFixed(2)}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:82});out.push({i,t,f})}}
fs.writeFileSync(`wd_${p0}.json`,JSON.stringify(out));await br.close()})();
