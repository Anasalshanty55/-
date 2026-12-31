import sys,glob,json
from PIL import Image,ImageDraw,ImageFont
K=json.load(open('tl2.json'))['keys'];F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
items=sys.argv[2].split(',');s=Image.new('RGB',(4*480,((len(items)+3)//4)*270));d=ImageDraw.Draw(s)
for j,it in enumerate(items):
    k,ab=it.split(':');i=K.index(k);xy=((j%4)*480,(j//4)*270);s.paste(Image.open(f'stl/{i:03d}_{ab}.jpg').resize((480,270)),xy);d.rectangle([xy,(xy[0]+52,xy[1]+26)],fill='black');d.text((xy[0]+4,xy[1]+2),k,font=F,fill='yellow')
s.save(sys.argv[1],quality=85)
