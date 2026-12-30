// node render-banner.js -> ../channel-banner.png + safe-area crop
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:2560,height:1440}});const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto(`file://${__dirname}/banner.html`);await p.waitForFunction('window.done').catch(()=>{});if(err.length)console.log(err);
await p.screenshot({path:__dirname+'/../channel-banner.png'});
await p.screenshot({path:__dirname+'/../channel-banner-phone-preview.png',clip:{x:507,y:508,width:1546,height:423}});await b.close()})();
