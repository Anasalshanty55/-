// node preview-shot.js s <outdir> <views.json>   views: [[name, t, [pos,look,fov]|null]]; prints seconds per frame
// node preview-shot.js f <outdir> <ranges.json>  ranges: [[t0, seconds]]; 960x540 frames at 30 fps
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,mode,out,vf]=process.argv,views=JSON.parse(fs.readFileSync(vf));fs.mkdirSync(out,{recursive:true});
const sc=mode==='f'?.5:1,br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:1920*sc,height:1080*sc}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>{if(e.type()=='error')console.log(e.text().slice(0,900))});
await p.goto('file://'+__dirname+'/preview.html'+(sc!=1?'?scale='+sc:''));await p.waitForFunction('window.ready&&window.ready2',null,{timeout:120000});await p.waitForTimeout(500);
const go=(t,a)=>p.evaluate(([t,a])=>{render(t);if(a){angle(...a);document.getElementById('s').innerHTML=''}},[t,a]);
const snap=f=>p.screenshot({path:f,type:'jpeg',quality:93});
if(mode==='s')for(const[name,t,a]of views){await go(t,a);await snap(`${out}/${name}.jpg`);const t0=Date.now();for(let i=1;i<=3;i++){await go(t+i/60,a);await snap(`${out}/_t.jpg`)}console.log(name,((Date.now()-t0)/3000).toFixed(2),'s/frame');fs.unlinkSync(`${out}/_t.jpg`)}
else{let n=0;for(const[t0,d]of views){const s=Date.now(),N=Math.round(d*30);for(let i=0;i<N;i++){await go(t0+i/30);await snap(`${out}/${String(n++).padStart(5,'0')}.jpg`)}console.log(t0,((Date.now()-s)/1000/N).toFixed(2),'s/frame at 540p')}}
await br.close()})();
