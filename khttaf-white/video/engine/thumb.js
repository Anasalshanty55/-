const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+process.cwd()+'/scene.html');await p.evaluate(()=>document.fonts.load('900 40px Alexandria','أ'));await p.waitForTimeout(300);
await p.evaluate(()=>{
const rg=(id,cx,cy,r,c,o=1)=>`<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;
const night=()=>grad('#0b1240','#d9568f',g=>R(-100,-100,2120,1300,g,0,0))+[...Array(60)].map((_,i)=>C(rnd(i)*1920,rnd(i+9)*560,2+rnd(i+3)*4,'#fff',0,'opacity=".8"')).join('')+rg('mo',1760,150,260,'#fff3c4',.7)+C(1760,150,92,'#fff1cc',0)+C(1725,128,18,'#e8d6a8',0)+C(1795,178,12,'#e8d6a8',0)
 +[...Array(13)].map((_,i)=>{const x=-40+i*158,h=230+rnd(i+20)*230;return R(x,1080-h,146,h+40,'#151a45',6,7)+[0,1,2,3,4,5,6,7].map(k=>rnd(i*9+k)>.45?R(x+22+(k%2)*66,1105-h+Math.floor(k/2)*70,34,40,'#ffd455',5,0):'').join('')}).join('');
const hero0=(o)=>rg('hb',420,600,640,'#2f8dff',.9)+rg('ho',660,760,520,'#ff9a2a',.8)+kb(450,560,2.4,{rim:'#8fd0ff',...o});
const word=(x,y,s,sz,fill,o1,o2,r)=>G(x,y,1,[...Array(9)].map((_,i)=>X(18-i*2,26-i*2.6,s,sz,'#0d0a1c',{st:o2?34:26,sc:'#0d0a1c'})).join('')+(o2?X(0,0,s,sz,fill,{st:44,sc:o2}):'')+X(0,0,s,sz,fill,{st:26,sc:o1})+X(0,0,s,sz,fill),r);
const brush=(x,y,w,r)=>G(x,y,1,P(`M${-w/2-40} -70 Q${-w/4} -120 ${w/2} -96 L${w/2+60} -60 L${w/2+10} -36 L${w/2+50} 20 L${w/2-10} 40 L${w/2+30} 90 Q0 130 ${-w/2} 100 L${-w/2-60} 60 L${-w/2-10} 30 L${-w/2-70} -10Z`,'#e0222f',10),r);
const marks=(x,y)=>L(`M${x} ${y} l-50 -60 M${x+55} ${y-15} l-10 -80 M${x-30} ${y+55} l-80 -20`,'#ffe14a',18);
window.TH=[
 ()=>night()+rg('rd',1560,520,470,'#ff3b4a',.95)
  +G(1640,620,1.1,P('M-190 0 L0 420 L190 0Z','#e8a94a',14)+L('M-130 40 L90 260 M-60 20 L130 130 M130 40 L-90 260 M60 20 L-130 130','#b9751f',12)+C(0,-110,215,'#e0222f',14)+C(-150,0,80,'#e0222f',0)+C(0,20,95,'#e0222f',0)+C(150,0,80,'#e0222f',0)+L('M-130 -190 q50 -80 140 -90','#ff9aa0',34)+C(30,-345,58,'#ff5a66',12),12)
  +[[1150,150,1.3],[1400,90,.9],[1830,420,1.1],[1210,900,1],[120,140,1.2],[260,70,.8]].map(([x,y,s],i)=>scoop(x,y,s*1.5,i,i*40-60)).join('')
  +hero0({eyes:'wide',mouth:'gasp',look:[.8,-.3],aF:{pos:[150,-140],b:1},aN:{pos:[-150,-110],b:-1},hF:'open',hN:'open'})
  +brush(1150,790,560,-7)+word(1150,620,'أمنية',230,'#ffffff','#0d0a1c','#ffd21f',-7)+word(1150,850,'غلط!',240,'#ffe14a','#0d0a1c',null,-7)+marks(880,420),
 ()=>night()+P('M1340 -50 H1780 L1900 1100 H1180Z','#fff3b0',0,'opacity=".28"')+rg('rd2',1560,470,480,'#ff3b4a',.95)
  +bk(1540,470,1.55,{r:-14})+[[1330,200],[1800,330],[1700,720],[1300,640]].map(([x,y])=>spark(x,y,1.7)).join('')
  +hero0({eyes:'wide',mouth:'open',look:[.9,-.6],aF:{pos:[140,-150],b:1},hF:'open',tilt:-6})
  +brush(1190,880,600,-6)+word(1190,710,'لا تطالع',190,'#ffffff','#0d0a1c','#ffd21f',-6)+word(1190,945,'فوق!',250,'#ffe14a','#0d0a1c',null,-6)+marks(880,540)];
});
for(const i of[0,1]){await p.evaluate(i=>{T=.6;gid=0;IDX=0;BG=null;CH=[];CUR=null;LK=ngt;document.getElementById('g').style.visibility='hidden';document.getElementById('s').innerHTML=DEFS+RIMF()+TH[i]()},i);await p.screenshot({path:`thumb${i+1}.jpg`,type:'jpeg',quality:92})}await b.close()})()
