// node diff.js part parts : shots whose DOM differs between film_old.html (what seg/ was rendered from) and film.html
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const[,,p0,n]=process.argv;const br=await chromium.launch({args:['--allow-file-access-from-files']});
const open=async f=>{const p=await br.newPage({viewport:{width:1920,height:1080}});await p.goto('file://'+process.cwd()+'/'+f);await p.waitForTimeout(1500);return p};
const A=await open('film_old.html'),B=await open('film.html'),N=await A.evaluate(()=>ST.length),out=[];
const snap=async t=>{await render(t);return [...document.querySelectorAll('body>*:not(script)')].map(e=>e.outerHTML).join('').replace(/(id="|url\(#|href="#)[^")]*/g,'$1')};
for(let i=+p0;i<N;i+=+n){const [s,e]=await A.evaluate(i=>[ST[i],ST[i+1]??DUR],i);for(let t=s+.02;t<e;t+=.1){if(await A.evaluate(snap,t)!==await B.evaluate(snap,t)){out.push(i);break}}}
fs.writeFileSync(`diff_${p0}.json`,JSON.stringify(out));await br.close()})();
