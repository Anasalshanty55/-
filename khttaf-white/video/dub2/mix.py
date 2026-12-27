# mix.py <en|fr> <work_dir>   place the line wavs on the video timeline, mix with bed.wav (same chain as Arabic), encode, make a 20 s sample
import sys,os,json,subprocess,numpy as np,soundfile as sf
g,W=sys.argv[1],sys.argv[2];H=os.path.dirname(os.path.abspath(__file__));F=H+'/../../final'
tl=json.load(open(H+'/../engine/tl.json'));ST=tl['starts']+[tl['dur']];SR=48000
bed=W+'/bed.wav'
if not os.path.exists(bed): subprocess.run(['ffmpeg','-v','error','-y','-i',F+'/audio-music-effects-bed.m4a','-ar',str(SR),bed],check=True)
N=int(round(1086.8*SR));out=np.zeros(N,np.float32);cur=0;late=[];cut=[]
for i in range(1,240):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{W}/{g}/{i:03d}.wav','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    k=240;x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k)
    start=max(ST[i-1]+.08,cur);s=int(start*SR);assert s+len(x)<=N,('clipped end',i);out[s:s+len(x)]+=x;cur=start+len(x)/SR
    if start>ST[i-1]+.3: late.append((i,round(start-ST[i-1],2)))
    if cur>ST[i]+.1: cut.append((i,round(cur-ST[i],2)))
print('lines starting >0.3s late',late,'; running past next shot >0.1s',cut)
v=f'{W}/{g}_voice.wav';m=f'{W}/{g}_mix.wav';sf.write(v,out,SR)
fc=("[0:a]loudnorm=I=-16:TP=-1.5,aresample=48000,aformat=channel_layouts=stereo[v];[v][1:a]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.89,"
    "loudnorm=I=-14:TP=-1.5,aresample=192000,alimiter=limit=0.75:level=false:attack=2:release=60,aresample=48000,apad,atrim=end_sample=%d[a]"%N)
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-i',bed,'-filter_complex',fc,'-map','[a]',m],check=True)
o=f'{F}/audio-{g}-mix.m4a';subprocess.run(['ffmpeg','-v','error','-y','-i',m,'-c:a','aac','-b:a','192k',o],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ST[29]-8),'-t','20','-i',m,'-c:a','aac','-b:a','192k',f'{F}/sample-{g}-20s.m4a'],check=True)
r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',o,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[1]
print(o,subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o],capture_output=True,text=True).stdout.strip(),' '.join(l.strip() for l in r.split('\n') if l.strip().startswith(('I:','Peak:'))))
