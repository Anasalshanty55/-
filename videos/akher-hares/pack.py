# Turns rendered plates into what the film page loads: jpg colour with light bloom, soft foreground png, depth + stand points in pack.js
import json,glob,base64,os,sys;import numpy as np;from PIL import Image,ImageFilter,ImageChops
H=os.path.dirname(os.path.abspath(__file__));O=H+'/out/';W=H+'/web/';os.makedirs(W,exist_ok=True)
FGB=dict(clocks=9,bedroom=8,classroom=5,bathroom=9,pitch=9,ruin=9,balcony=9,balconynight=12,kitchen=9,rooftop=6)   # foreground defocus, px
D={}
for j in sorted(glob.glob(O+'*.json')):
    n=os.path.basename(j)[:-5];m=json.load(open(j));src=O+n+'.png';fg=O+n+'_fg.png'
    if len(sys.argv)<2 or n in sys.argv[1:] or not os.path.exists(W+n+'.jpg'):
        a=Image.open(src).convert('RGB');k=a.width/2304;x=np.asarray(a.resize((a.width//4,a.height//4),Image.BILINEAR)).astype(np.float32)/255;l=x.max(2,keepdims=True);h=x*np.clip((l-.78)/.22,0,1)
        g=Image.fromarray((np.clip(h,0,1)*255).astype(np.uint8));b=np.asarray(g.filter(ImageFilter.GaussianBlur(7*k)).resize(a.size,Image.BICUBIC)).astype(np.float32)*.30+np.asarray(g.filter(ImageFilter.GaussianBlur(26*k)).resize(a.size,Image.BICUBIC)).astype(np.float32)*.34
        y=np.asarray(a).astype(np.float32);y=255-(255-y)*(255-np.clip(b,0,255))/255;Image.fromarray(y.astype(np.uint8)).save(W+n+'.jpg',quality=93)
        if os.path.exists(fg):
            f=Image.open(fg).convert('RGBA');r=FGB.get(n,0)*k
            if r:   # premultiplied blur
                z=np.asarray(f).astype(np.float32);al=z[...,3:]/255;p=Image.fromarray(np.dstack([z[...,:3]*al,z[...,3:]]).astype(np.uint8),'RGBA');p=Image.merge('RGBA',[c.filter(ImageFilter.GaussianBlur(r)) for c in p.split()]);z=np.asarray(p).astype(np.float32);al=np.maximum(z[...,3:]/255,1e-3);f=Image.fromarray(np.dstack([np.clip(z[...,:3]/al,0,255),z[...,3:]]).astype(np.uint8),'RGBA')
            f.save(W+n+'_fg.png')
    d=np.fromfile(O+n+'.dep',np.float32).reshape(m['gy'],m['gx']);q=d.copy()   # near edges win, so silhouettes do not tear
    for s in((0,1),(1,0),(0,-1),(-1,0)):q=np.minimum(q,np.roll(d,s,(0,1)))
    if q.min()>390:q[:]=6
    D[n]=dict(over=m['over'],gx=m['gx'],gy=m['gy'],stand=m['stand'],cam=m['cam'],sw=m['sw'],fgd=m.get('fgd'),fg=os.path.exists(fg),dep=base64.b64encode(np.clip(q,.2,400).astype(np.float32).tobytes()).decode())
open(W+'pack.js','w').write('const PLATES='+json.dumps(D)+';');print(len(D),'plates packed')
