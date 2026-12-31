import json,glob,subprocess
T=json.load(open('tl2.json'));ST=T['starts'];D=T['dur'];bad=[]
for i in [0]+list(range(13,len(ST))):
    want=2286 if i==0 else round((ST[i+1] if i+1<len(ST) else D)*60)-round(ST[i]*60)
    got=int(subprocess.check_output(['ffprobe','-v','error','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',f'seg/{i:03d}.mp4']).split()[0].strip(b','))
    if got!=want: bad.append((i,T['keys'][i],got,want))
print(len(bad),bad[:30])
