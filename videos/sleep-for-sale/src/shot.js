// node shot.js s <page> <dir> t1,t2..  |  node shot.js p <page> <dir> (place stills)  |  node shot.js f <page> <dir> fps from to scale
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,m,page,out,a,b,c,sc]=process.argv;fs.mkdirSync(out,{recursive:true});
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>{if(e.type()=='error')console.log(e.text().slice(0,600))});
const scale=m=='f'?+sc||1:1;if(scale!=1)await p.setViewportSize({width:Math.round(1920*scale),height:Math.round(1080*scale)});
await p.goto('file://'+process.cwd()+'/'+page+('?scale='+scale+(process.env.LOOK?'&look='+process.env.LOOK:'')));await p.waitForFunction('window.ready',null,{timeout:90000});await p.waitForTimeout(300);
const sh=async(t,f,fn='render')=>{await p.evaluate(([t,fn])=>window[fn](t),[t,fn]);await p.screenshot({path:f,type:'jpeg',quality:93})};
if(m=='s'){let i=0;for(const t of a.split(',').map(Number))await sh(t,`${out}/${String(i++).padStart(3,'0')}.jpg`)}
else if(m=='p'){for(let i=0;i<4;i++)await sh(i,`${out}/p${i}.jpg`,'sheet')}
else{const t0=Date.now();for(let i=+b;i<+c;i++){const f=`${out}/${String(i).padStart(5,'0')}.jpg`;if(!fs.existsSync(f))await sh(i/+a,f)}console.log(b,c,(Date.now()-t0)/1000)}await br.close()})();
