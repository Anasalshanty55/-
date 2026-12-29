// Image textures for the Blender sets: signs, posters, boards, facades, patterns, crowd cards.  node plates/tex.js [name]
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:2048,height:2048}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/plates/tex.html');await p.evaluate(()=>Promise.all(['900 40px Alexandria','700 40px Alexandria','400 40px Lalezar','400 40px Rakkas','700 40px "Aref Ruqaa"','400 40px Amiri','700 40px Marhey','700 40px "Playpen Sans Arabic"'].map(f=>document.fonts.load(f,'أبجد١٢'))));
const names=await p.evaluate(()=>Object.keys(TX));for(const n of names){if(process.argv[2]&&!n.startsWith(process.argv[2]))continue;const [w,h]=await p.evaluate(n=>show(n),n);await p.screenshot({path:`plates/tex/${n}.png`,clip:{x:0,y:0,width:w,height:h},omitBackground:true})}console.log(names.length,'textures');await br.close()})()
