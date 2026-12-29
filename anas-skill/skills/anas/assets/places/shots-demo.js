// Working example: one hero in four of the example places, each with its own word treatment. Copy over shots.js to try it with tl-demo.js.
const Z=(t,d,a,b)=>mv(span(t,0,d,x=>x),a,b);
S[1]=(t,d)=>({w:plate('kitchen')+kf({...at('k'),dir:1,eyes:'happy',mouth:'grin',talk:1,aN:{pos:[150,-120],b:1},hN:'point'})+sign(t-.3,1330,360,'مطبخ البيت'),c:push(t,960,590,1.0,3)});
S[2]=(t,d)=>({w:plate('balcony')+kf({...at('k'),eyes:'sad',aN:{to:'chin'}}),o:whisper(t-.2,960,250,'اشربها قبل ما تبرد',{life:3}),c:push(t,960,590,1.0,3)});
S[3]=(t,d)=>({w:plate('clocks')+kf({...at('k'),eyes:'wide',mouth:'open',aF:[130,20],aN:[-130,-20],hF:'open',hN:'open'}),o:slam(t-.4,1380,300,'بعدين!'),c:{...push(t,960,590,1.0,4),...shk(t,.54,14,.25)}});
S[4]=(t,d)=>({w:plate('ruin')+kf({...at('k'),eyes:'wide'}),o:ptag(t-.3,250,330,'العمر','٧٢')+glitch(t-.6,1420,300,'ستين سنة',{size:150}),c:push(t,960,590,1.0,3)});
