# strip.sh t0 t1 ... : 6 consecutive frames (60fps) from each t, one row per t
rm -rf fs; T=$(for a in "$@"; do python3 -c "print(','.join(f'{$a+i/60:.4f}' for i in range(6)))"; done | paste -sd,); node r.js s fs $T
python3 - <<'P'
import glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob('fs/*.jpg'));w,h=384,216
S=Image.new('RGB',(w*6,h*((len(fs)+5)//6)))
for i,f in enumerate(fs):S.paste(Image.open(f).resize((w,h)),(i%6*w,i//6*h))
S.save('strip.jpg',quality=90)
P
