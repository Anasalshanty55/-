import sys,glob
from PIL import Image,ImageDraw
fs=sys.argv[2:];c=int(3);w,h=640,360
S=Image.new('RGB',(w*c,h*((len(fs)+c-1)//c)))
for i,f in enumerate(fs):
    im=Image.open(f).resize((w,h));ImageDraw.Draw(im).text((8,8),f.split('/')[-1],fill='white');S.paste(im,(i%c*w,i//c*h))
S.save(sys.argv[1],quality=90)
