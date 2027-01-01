const {chromium}=require('playwright'),cp=require('child_process'),fs=require('fs');
(async()=>{const list=process.argv[2].split(',').map(Number),out=process.argv[3],k=+(process.argv[4]||.6);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:960,height:540}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///home/user/-/stories/full/src/film.html?scale=0.5');await p.waitForFunction('window.ready',null,{timeout:90000});await p.waitForTimeout(400);
const S=await p.evaluate(()=>SHOTS),d=out+'.d';fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);let n=0;
for(const i of list){const[s,e,l]=S[i],t=s+(e-s)*k;try{await p.evaluate(([t,lb])=>{render(t);document.getElementById('s').innerHTML+=`<rect width="330" height="70" fill="#000"/><text x="10" y="52" font-size="48" fill="#0f0">${lb}</text>`},[t,`${i} L${l}`])}catch(x){console.log(i,x.message.split('\n')[0])}await p.screenshot({path:`${d}/${String(n++).padStart(3,'0')}.jpg`})}
await br.close();cp.execSync(`ffmpeg -v error -y -i ${d}/%03d.jpg -vf "scale=480:270,tile=4x${Math.ceil(n/4)}" -frames:v 1 ${out}`)})();
