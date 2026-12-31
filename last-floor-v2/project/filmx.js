// plug the film shots in after the approved hook (shots 1-13 stay as they are)
Object.assign(SP,{naderdoor:[760,0,0],naderopen:[760,0,0],street:[760,0,0],glass:[760,0,0]});
for(const n of ['naderdoor','naderopen','street','glass']){const q=PLATES[n].stand.k;SP[n]=[q[0],q[1],q[3]]}
KEYS.forEach((k,i)=>{if(i<13)return;const f=F[k];if(!f)throw Error('no shot '+k);const wo=WO[i];S[i+1]=(t,d)=>f(t,d,j=>wo[Math.min(j,wo.length-1)])});
