# python3 check.py video.mp4 : size, frame rate, length, black or frozen spans, loudness, and camera jitter that lasts too long
import subprocess,sys,json,re,numpy as np
from concurrent.futures import ThreadPoolExecutor as TP
v=sys.argv[1];run=lambda c:subprocess.run(c,capture_output=True)
def a():return run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,nb_frames,duration','-of','csv=p=0',v]).stdout.decode()+'frame rate: '+run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=r_frame_rate','-of','csv=p=0',v]).stdout.decode().strip()+' (expected 60/1)'
def b():return '\n'.join(re.findall(r'(black_start.*|freeze_(?:start|duration).*)',run(['ffmpeg','-hide_banner','-nostats','-i',v,'-an','-vf','scale=320:-2,blackdetect=d=0.2,freezedetect=n=-60dB:d=0.7','-f','null','-']).stderr.decode())) or 'no black or frozen span'
def c():return ' '.join(re.findall(r'(I:\s+\S+ LUFS|Peak:\s+\S+ dBFS)',run(['ffmpeg','-hide_banner','-nostats','-i',v,'-vn','-af','ebur128=peak=true','-f','null','-']).stderr.decode())[-2:]) or 'no audio'
def d():
    x=np.frombuffer(run(['ffmpeg','-v','error','-i',v,'-vf','fps=30,scale=96:54','-pix_fmt','gray','-f','rawvideo','-']).stdout,np.uint8).reshape(-1,54,96).astype(float);q=np.abs(np.diff(x,axis=0)).mean((1,2));st=json.load(open('tl.json'))['starts'] if __import__('os').path.exists('tl.json') else [0];n={}
    for i in range(1,len(x)-1):
        if min(q[i-1],q[i])>4 and np.abs(x[i+1]-x[i-1]).mean()<.35*min(q[i-1],q[i]):s=sum(t*30<=i+1 for t in st);n[s]=n.get(s,0)+1
    return 'jittery frames per shot (over 15 = shake is too long): '+str(n)
with TP() as p:
    for r in p.map(lambda f:f(),[a,b,c,d]):print(r)
