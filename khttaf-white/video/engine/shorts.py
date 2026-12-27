import json,subprocess
tl=json.load(open('tl.json'));ST=tl['starts']+[tl['dur']]
F='/home/user/-/khttaf-white/final/'
for n,(a,b) in enumerate([(30,39),(87,100),(157,167)],1):
    t0=ST[a-1];t1=ST[b];d=t1-t0-0.15;E=3.5
    fc=(f"[0:v]crop=1320:1080:300:0,scale=1080:884,setsar=1,tpad=stop_mode=clone:stop_duration={E},split[v][w];[1:v][v]overlay=0:520:enable='lt(t,{d})'[m];"
        f"[2:v][w]overlay=0:520[e];[m][e]overlay=enable='gte(t,{d})',format=yuv420p[o];[0:a]afade=t=out:st={d-0.3:.3f}:d=0.3,apad=pad_dur={E}[au]")
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t0),'-t',str(d),'-i','video.mp4','-loop','1','-i',f'sbg{n}.png','-loop','1','-i',f'sbg{n}e.png','-filter_complex',fc,'-map','[o]','-map','[au]','-t',str(d+E),'-r','30','-c:v','libx264','-preset','veryfast','-crf','21','-c:a','aac','-b:a','160k','-movflags','+faststart',F+f'shorts/short-{n}.mp4'],check=True)
    print(n,round(d+E,1))
