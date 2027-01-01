import cv2, numpy as np
from parts import *
T=[]
for n in ['rig_nora','rig_mom','rig_salem','rig_buhamad']:
    heads=pieces(key(f'gen/{n}.png'))[0]
    row=[]
    for im,off in heads:
        h,w=im.shape[:2]
        hsv=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV)
        m=((hsv[...,2]>225)&(hsv[...,1]<28)&(im[...,3]>200)).astype(np.uint8)
        k,lab,st,ce=cv2.connectedComponentsWithStats(m)
        o=im[...,:3].copy(); o[im[...,3]<50]=(0,255,0)
        cand=[(st[i,4],i) for i in range(1,k) if .35<ce[i][1]/h<.68 and .35<ce[i][0]/w<.97 and 250<st[i,4]<9000]
        for _,i in sorted(cand,reverse=True)[:4]:
            x,y,ww,hh=st[i,:4]; cv2.rectangle(o,(x,y),(x+ww,y+hh),(255,0,0),2); cv2.putText(o,f'{x},{y},{ww},{hh}',(x,y-3),0,.4,(255,0,0),1)
        row.append(cv2.resize(o,(360,440)))
    T.append(np.hstack(row))
cv2.imwrite('/tmp/claude-0/s/641016883018/scratchpad/eyes.jpg',np.vstack(T))
