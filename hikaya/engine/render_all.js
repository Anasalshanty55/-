// Full render, resumable. node render_all.js <outDir> [workers] [--only 3,4] [--max N(bench)]
// One long-lived page per worker. Each finished shot is encoded to outDir/shots/NN.mp4 and its frames are deleted.
// To re-render a shot delete its NN.mp4; partly rendered shots continue from the frames on disk.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),cp=require('child_process');
const args=process.argv.slice(2),out=path.resolve(args[0]),W=+(args[1]||3),opt=k=>{const i=args.indexOf(k);return i<0?null:args[i+1]};
const only=opt('--only')&&opt('--only').split(',').map(Number);
fs.mkdirSync(out+'/shots',{recursive:true});fs.mkdirSync(out+'/fr',{recursive:true});
const TL=JSON.parse(fs.readFileSync(path.join(__dirname,'../01-philadelphia/video/timeline.js'),'utf8').split('window.TL=')[1].replace(/;\s*$/,''));
const two=n=>String(n).padStart(2,'0');
const queue=TL.shots.filter(s=>(!only||only.includes(s.n))&&!fs.existsSync(`${out}/shots/${two(s.n)}.mp4`));
const run=(cmd,a)=>new Promise((res,rej)=>{const p=cp.spawn(cmd,a,{stdio:['ignore','ignore','inherit']});p.on('close',c=>c?rej(new Error(cmd+' '+c)):res())});
let done=0,frames=0;const T0=Date.now();
async function worker(){const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
 const p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.log('PAGE ERROR',e.message);process.exitCode=1});
 await p.goto('file://'+path.join(__dirname,'stage.html'));await p.waitForTimeout(400);await p.evaluate(()=>document.fonts.load('900 40px Alexandria','ب'));const c=await p.context().newCDPSession(p);
 for(let s;(s=queue.shift());){const n=two(s.n),d=`${out}/fr/${n}`,N=Math.round(s.dur*30);fs.mkdirSync(d,{recursive:true});
  for(let i=0;i<N;i++){const f=`${d}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;await p.evaluate(([n,t])=>draw(n,t),[s.n,i/30]);
   const r=await c.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true});fs.writeFileSync(f+'.tmp',Buffer.from(r.data,'base64'));fs.renameSync(f+'.tmp',f);frames++}
  await run('ffmpeg',['-y','-v','error','-framerate','30','-i',`${d}/%05d.jpg`,'-frames:v',String(N),'-c:v','libx264','-threads','2','-preset','medium','-crf','18','-pix_fmt','yuv420p','-f','mp4',`${out}/shots/${n}.tmp`]);
  fs.renameSync(`${out}/shots/${n}.tmp`,`${out}/shots/${n}.mp4`);fs.rmSync(d,{recursive:true});done++;
  console.log(`shot ${n} ok ${N}f | ${done} done, ${queue.length} queued | ${frames} frames in ${((Date.now()-T0)/1000).toFixed(0)}s = ${((Date.now()-T0)/1000/Math.max(1,frames)).toFixed(3)} s/frame`)}
 await br.close()}
(async()=>{await Promise.all(Array.from({length:W},worker));console.log('finished',frames,'frames in',(Date.now()-T0)/1000,'s')})();
