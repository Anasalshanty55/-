# python word.py : tumbling solid word, 12 frames with alpha -> out/w3d_00.png ...
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import glob
f=glob.glob(HERE+'/../node_modules/@fontsource/alexandria/files/alexandria-arabic-900-normal.woff2')[0]
sc=reset();world('#8fb4ff','#ffcf9a',.55)
m=M('#ffc22e','paint',r=.22,coat=1);o=word3d('بعدين',f,1.5,.42,m,None,.035)
area((-2.5,-4,4),(0,0,0),2,2,'#fff4dc',420);area((3,-2,-1.5),(0,0,0),1.5,1.5,'#ff5a3a',150);area((0,3,3),(0,0,0),3,1,'#ffffff',260);area((0,-5,0),(0,0,0),4,.4,'#ffffff',60)
camera((0,-6.4,.55),(0,0,.0),50)
sc.render.resolution_x=1200;sc.render.resolution_y=700;c=sc.cycles;c.samples=40;c.use_denoising=True;sc.render.film_transparent=True;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy';sc.view_settings.exposure=.4;sc.render.use_persistent_data=True
for i in range(12):
    t=i/11;o.rotation_euler=(math.pi/2-math.radians(78*(1-t)**1.6),math.radians(-16*(1-t)),math.radians(38*(1-t)**1.3-9*t));sc.render.filepath=OUT+'w3d_%02d.png'%i;bpy.ops.render.render(write_still=True)
