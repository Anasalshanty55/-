# cut the ChatGPT sheets into transparent PNGs (same keying as khttaf-roblox-30s/video.py parts())
import os,sys,cv2,numpy as np
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D+'/../khttaf-test-roblox');from sprites import key
def cut(sheet,names):                              # names in reading order (top row, then bottom); None = drop
    img=cv2.imread(f'{D}/parts/{sheet}.png');i=img.astype(int)
    m=((i[...,1]-np.maximum(i[...,0],i[...,2]))<60).astype(np.uint8)
    k,lab,st,ce=cv2.connectedComponentsWithStats(m,8)
    ids=[j for j in range(1,k) if st[j,4]>1500];assert len(ids)==len(names),(sheet,len(ids))
    order=sorted(ids,key=lambda j:ce[j][1])
    n_top=4 if sheet=='sheet_inventor' else 1
    # the assembled reference figure spans both rows: it is the tallest blob
    if sheet=='sheet_inventor':
        big=max(ids,key=lambda j:st[j,3]);order=[big]+sorted([j for j in ids if j!=big and ce[j][1]<480],key=lambda j:ce[j][0])+sorted([j for j in ids if j!=big and ce[j][1]>=480],key=lambda j:ce[j][0])
    else: order=order[:1]+sorted(order[1:],key=lambda j:ce[j][0])
    s=key(img)
    for j,n in zip(order,names):
        x,y,w,h=st[j,:4];near=cv2.dilate((lab==j).astype(np.uint8),np.ones((5,5),np.uint8))
        c=(s*np.dstack([np.ones_like(near)]*3+[near]))[y-3:y+h+3,x-3:x+w+3]
        cv2.imwrite(f'{D}/parts/{n}.png',c)
INV=['inv_ref','inv_head_neutral','inv_head_worried','inv_head_happy','inv_torso','inv_arm_near','inv_arm_far','inv_leg_near','inv_leg_far','inv_bottle']
CROWD=['table','crowd_oldman','crowd_woman','crowd_baker','crowd_boy','crowd_girl','crowd_glasses']
cut('sheet_inventor',INV);cut('sheet_crowd',CROWD)
