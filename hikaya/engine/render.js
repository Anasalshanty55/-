// node render.js <outDir> [1,2,...]   renders the event style frames to PNG 1920x1080
const {chromium}=require('playwright'),path=require('path');(async()=>{const out=process.argv[2]||'../01-philadelphia/frames',list=(process.argv[3]||'1,2,3,4,5,6').split(',').map(Number);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto('file://'+path.join(__dirname,'frame.html'));await p.waitForTimeout(300);
const names=['01-tripoli-harbour','02-reef-strike','03-lightening-and-gunboats','04-captives-gate','05-intrepid-night','06-frigate-burning'];
for(const n of list){const t=Date.now();await p.evaluate(n=>draw(n-1),n);await p.screenshot({path:path.join(out,names[n-1]+'.png'),timeout:120000});console.log(names[n-1],(Date.now()-t)/1000)}await br.close()})();
