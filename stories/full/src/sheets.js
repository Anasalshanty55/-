// node sheets.js from to [k]  : one still per shot (mid by default), tiled 4x4 with shot numbers
const {chromium}=require('playwright'),fs=require('fs'),cp=require('child_process');
(async()=>{const [,,a,b,k='0.6']=process.argv;const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:960,height:540}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>{if(e.type()=='error')console.log(e.text().slice(0,400))});
await p.goto('file://'+process.cwd()+'/film.html?scale=0.5');await p.waitForFunction('window.ready',null,{timeout:90000});await p.waitForTimeout(400);
const S=await p.evaluate(()=>SHOTS);const dir='st_'+a;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);
let n=0;for(let i=+a;i<Math.min(+b,S.length);i++){const[s,e,l]=S[i],t=s+(e-s)*+k;try{await p.evaluate(([t,lbl])=>{render(t);document.getElementById('s').innerHTML+=`<rect x="0" y="0" width="330" height="70" fill="#000"/><text x="10" y="52" font-size="48" fill="#0f0">${lbl}</text>`},[t,`${i} L${l} ${t.toFixed(1)}`])}catch(x){console.log('shot',i,'line',l,x.message.split('\n')[0])}
 await p.screenshot({path:`${dir}/${String(n++).padStart(3,'0')}.jpg`,type:'jpeg',quality:90})}
console.log('shots total',S.length);await br.close();
for(let g=0;g*16<n;g++)cp.execSync(`ffmpeg -v error -y -start_number ${g*16} -i ${dir}/%03d.jpg -vf "scale=480:270,tile=4x4" -frames:v 1 sheet_${a}_${g}.jpg`)})();
