import os,sys,cv2,numpy as np
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D+'/../khttaf-roblox-30s')
import video as V
load=lambda n:V.prem(cv2.imread(f'{D}/parts/{n}.png',-1))
heads=[load('inv_head_'+n) for n in ('neutral','worried','happy')]
torso=cv2.resize(load('inv_torso'),None,fx=1.13,fy=1.13)      # torso was drawn ~13% smaller than on the reference figure
INV=V.Rig(.5,heads,torso,*[load('inv_'+n) for n in ('arm_near','arm_far','leg_near','leg_far')])
INV.th=torso.shape[0]*.55/.93                                  # long coat: hips sit 55% down the torso image
def height(R):                                                 # drawn height of a rig, sheet px * K
    f=np.full((1920,1080,3),0,np.uint8);V.who(f,np.eye(3),R,V.P(x=540,g=1700,shadow=False,face=0))
    return 1700-np.nonzero(f.sum(2).max(1)>30)[0][0]
for R,r in ((V.FR,.93),(INV,.92),(V.GU,.90)): R.K*=r*height(V.KH)/height(R)   # heights as in cast.png
def cover(p,w,h):
    i=cv2.imread(p);k=max(w/i.shape[1],h/i.shape[0]);i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);return i[:h,:w].copy()
def paste(f,img,x,base,h):
    img=cv2.resize(img,None,fx=h/img.shape[0],fy=h/img.shape[0],interpolation=cv2.INTER_AREA);h,w=img.shape[:2];x=int(x-w/2);y=int(base-h)
    d=f[y:y+h,x:x+w];d[:]=d*(1-img[...,3:]/255)+img[...,:3]
W=1620
f=cover(D+'/../khttaf-test-roblox/plates/sq.png',1080,1920)[-1920:]
cam=np.diag([.62,.62,1.]);cam[1,2]=1760-1570*.62
for R,x in ((V.FR,120),(INV,345),(V.KH,575),(V.GU,810)):
    V.who(f,cam,R,V.P(x=x/.62,g=1570,face=(V.NEU if R is V.KH else V.FRh['worry'] if R is V.FR else 0)))
top=cv2.resize(f[1160:1860],(1620,1050))
for i,h in enumerate(heads): paste(top,h,1490,290+i*260,210)
paste(top,load('inv_bottle'),1370,1030,130)
mid=np.hstack([cover(f'{D}/plates/{n}.png',540,810) for n in ('workshop','market','guardroom')])
low=np.full((860,W,3),(190,170,160),np.uint8);low[430:]=(44,36,34)
paste(low,load('table'),810,420,360)
for i,n in enumerate('oldman woman baker boy girl glasses'.split()): 
    img=load('crowd_'+n);paste(low,img,150+i*264,845,390*img.shape[0]/470)
cv2.imwrite(D+'/preview.jpg',np.vstack([top,mid,low]),[1,92])
