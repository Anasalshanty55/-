# cut the orange-haired thief out of the existing ChatGPT cast sheet into rig parts
import os,cv2,numpy as np
D=os.path.dirname(os.path.abspath(__file__))
c=cv2.imread(D+'/../khttaf-test-roblox/cast/cast.png')[50:880,1400:1774]
c=cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
m=np.zeros(c.shape[:2],np.uint8);b=np.zeros((1,65));g=np.zeros((1,65))
cv2.grabCut(c,m,(40,30,690,1520),b,g,6,cv2.GC_INIT_WITH_RECT)
fg=((m==1)|(m==3)).astype(np.uint8)
fg|=(cv2.cvtColor(c,cv2.COLOR_BGR2HSV)[...,1]>55).astype(np.uint8)          # skin and orange that grabcut drops
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
k,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);cv2.drawContours(fg,k,-1,1,-1)
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
a=cv2.GaussianBlur(cv2.erode(fg*255,np.ones((3,3),np.uint8)),(3,3),0)
POLY=dict(head=[(150,20),(660,20),(660,350),(545,385),(538,470),(500,505),(300,505),(250,470),(245,380),(150,300)],
 torso=[(262,462),(540,462),(612,530),(588,915),(258,915)],
 arm_near=[(90,505),(200,488),(292,505),(282,640),(262,880),(266,1032),(60,1032),(55,800)],
 arm_far=[(572,515),(660,540),(720,880),(722,1032),(592,1032),(586,880),(558,640)],
 leg_near=[(272,895),(466,895),(446,1100),(420,1550),(140,1550),(176,1100),(230,1040)],
 leg_far=[(466,895),(600,895),(645,1300),(720,1550),(420,1550),(432,1100)])
for n,p in POLY.items():
    k=np.zeros_like(a);cv2.fillPoly(k,[np.int32(p)],255)
    al=np.minimum(a,k);y,x=np.nonzero(al>20)
    out=np.dstack([c,al])[y.min():y.max()+1,x.min():x.max()+1]
    if n=='head':                                   # keep the neck centred under the pivot
        w=max(400-x.min(),x.max()-400)
        out=np.dstack([c,al])[y.min():y.max()+1,400-w:400+w]
    cv2.imwrite(f'{D}/parts/th_{n}.png',out)
    print(n,out.shape)
