// S[n]=(t,d)=>({w:svg, l:light, c:camera})   t = seconds inside the shot, d = its length. Shot n starts at ST[n-1] in tl.js
const Z=(t,d,a,b)=>mv(span(t,0,d,x=>x),a,b);                 // slow camera move from [x,y,zoom] to [x,y,zoom]
S[1]=(t,d)=>({w:city({night:0})+kf({x:900,fy:960,s:1.05,eyes:t<d*.5?'cool':'wide',mouth:t<d*.5?'smile':'gasp',aF:t<d*.5?[16,14]:[130,20],aN:t<d*.5?[-14,12]:[-130,-20],hF:'open',hN:'open'}),c:Z(t,d,[960,620,1.1],[930,600,1.3])});
S[2]=(t,d)=>({w:palR()+kf({x:680,fy:960,s:1.05,eyes:'cool',talk:1,aF:[90,10],hF:'point'})+gf(serv,{x:1260,fy:960,s:1.4,dir:-1,face:{eyes:'open',mouth:'flat',look:[.6,0]}}),c:Z(t,d,[960,620,1.1],[960,600,1.25])});
S[3]=(t,d)=>({w:hall()+kb(960,470,1.9,{eyes:'think',mouth:'none',aF:{pos:[40,-190],b:1},armsFront:1}),c:Z(t,d,[960,560,1],[960,540,1.12]),l:light(960,400,1400,'#ffca8a',.4,.2)});
S[4]=(t,d)=>({w:city({})+road()+khttaf({x:700+t*60,y:760,s:1,...run(t),eyes:'angry',wind:1}),c:Z(t,d,[900,640,1.1],[1050,640,1.2])});
S[5]=(t,d)=>({w:col('#1c1740','#5a3a80',{gears:1,sp:.4,gc:'#5a4590'})+X(960,560,'كل سؤال وراه حكاية!',120,'#ffd76a',{st:20}),c:Z(t,d,[960,540,1],[960,540,1.1])});
