// node render.js  -> ../cover-1-sleep.png, ../cover-2-shadow.png (1280x720)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch(),scale=+process.argv[2]||1,dir=process.argv[3]||__dirname+'/..';
for(const[n,f]of[[1,'cover-1-sleep'],[2,'cover-2-shadow']]){const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:scale});const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto(`file://${__dirname}/cover-${n}.html`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);if(err.length)console.log(n,err);await p.screenshot({path:`${dir}/${f}.png`});await p.close()}
await b.close()})();
