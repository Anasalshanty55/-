import glob,json,sys
from PIL import Image,ImageDraw
src=sys.argv[1];out=sys.argv[2]
f=sorted(glob.glob(src+'/*.jpg'),key=lambda x:float(x.rsplit('_',1)[1][:-4]))
for p in range((len(f)+5)//6):
    s=Image.new('RGB',(1280,1080));d=ImageDraw.Draw(s)
    for j,x in enumerate(f[p*6:p*6+6]):
        xy=((j%2)*640,(j//2)*360);s.paste(Image.open(x).resize((640,360)),xy);l=x.split('/')[-1][:-4];d.rectangle([xy,(xy[0]+70,xy[1]+13)],fill='black');d.text((xy[0]+2,xy[1]+1),l,fill='yellow')
    s.save(f'{out}{p:02d}.jpg',quality=85)
print(len(f),(len(f)+5)//6)
