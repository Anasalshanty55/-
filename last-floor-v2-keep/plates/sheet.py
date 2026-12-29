import sys;from PIL import Image
o,c,w,*f=sys.argv[1:];c=int(c);w=int(w);h=w*9//16;I=Image.new('RGB',(w*c,h*-(-len(f)//c)),'gray')
for i,p in enumerate(f):
    a=Image.open(p).convert('RGBA');a.thumbnail((w,h));b=Image.new('RGBA',(w,h),(90,90,90,255));b.alpha_composite(a,((w-a.width)//2,(h-a.height)//2));I.paste(b.convert('RGB'),(i%c*w,i//c*h))
I.save(o,quality=88)
