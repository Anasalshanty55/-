# cut ChatGPT sprite sheets (flat green) into RGBA frames. Code only keys, aligns and times them.
import cv2,numpy as np
def key(img):
    b,g,r=[img[...,i].astype(np.float32) for i in range(3)]
    d=g-np.maximum(r,b)
    a=np.clip((110-d)/80,0,1)
    a=cv2.erode(a,np.ones((2,2),np.uint8))
    g2=np.minimum(g,np.maximum(r,b)+8)              # despill
    return np.dstack([b,g2,r,a*255]).astype(np.uint8)
def cells(path,cols=4,rows=2):
    """one RGBA canvas per cell; every connected blob goes to the cell that holds its centre"""
    s=key(cv2.imread(path));H,W=s.shape[:2];cw,ch=W//cols,H//rows
    n,lab,st,ce=cv2.connectedComponentsWithStats((s[...,3]>40).astype(np.uint8),8)
    near=cv2.dilate((s[...,3]>40).astype(np.uint8),np.ones((5,5),np.uint8))
    out=[]
    for j in range(rows):
        for i in range(cols):
            ids=[k for k in range(1,n) if st[k,4]>30 and int(ce[k][0]//cw)==i and int(ce[k][1]//ch)==j]
            m=cv2.dilate(np.isin(lab,ids).astype(np.uint8),np.ones((5,5),np.uint8))&near
            f=s.copy();f[...,3]=f[...,3]*m
            out.append((f,(i*cw,j*ch,cw,ch)))
    return out
def on_anchor(frames,anchors,size,at):
    """shift every frame so its anchor lands on `at` in a common canvas"""
    out=[]
    for f,(ax,ay) in zip(frames,anchors):
        M=np.float32([[1,0,at[0]-ax],[0,1,at[1]-ay]])
        out.append(cv2.warpAffine(f,M,size,flags=cv2.INTER_LINEAR))
    return out
