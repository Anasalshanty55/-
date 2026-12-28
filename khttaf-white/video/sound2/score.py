# Original storytelling score, composed here as MIDI and played with sampled instruments (FluidSynth + FluidR3_GM, MIT).
import subprocess,random,os,mido,numpy as np
SF2=os.environ.get('SF2','/usr/share/sounds/sf2/FluidR3_GM.sf2');SR=48000
# line ranges -> mood ('rest' = real silence at the emotional peaks)
CUES=[(1,3,'wonder'),(4,5,'uneasy'),(6,8,'playful'),(9,15,'curious'),(16,20,'tender'),(21,24,'uneasy'),(25,29,'sad'),(30,32,'curious'),(33,38,'wonder'),(39,49,'curious'),
 (50,68,'playful'),(69,78,'sad'),(79,87,'uneasy'),(88,96,'playful'),(97,100,'sad'),(101,109,'uneasy'),(110,118,'sad'),(119,119,'rest'),(120,129,'uneasy'),(130,146,'sad'),
 (147,153,'curious'),(154,156,'uneasy'),(157,161,'tender'),(162,166,'rest'),(167,176,'tender'),(177,181,'uneasy'),(182,187,'curious'),(188,192,'sad'),(193,196,'rest'),
 (197,211,'tender'),(212,214,'rest'),(215,217,'hopeful'),(218,222,'sad'),(223,230,'tender'),(231,235,'hopeful'),(236,239,'playful')]
PAD,STRINGS,PIANO,CELESTA,NYLON,PIZZ,HARP,CLAR,FLUTE,MARIMBA=89,49,0,8,24,45,46,71,73,12
# mood: tempo, chords (midi notes), pad program, arpeggio program, notes per bar, melody program, melody on every n-th 4-bar phrase
MOOD={'wonder':(72,[[53,57,60,64],[50,53,57,60],[46,50,53,57],[48,52,55,62]],PAD,HARP,4,CELESTA,2),
 'curious':(84,[[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,61]],None,PIZZ,4,CLAR,2),
 'playful':(96,[[53,57,60],[58,62,65],[48,55,58],[53,57,60]],None,NYLON,8,FLUTE,2),
 'uneasy':(63,[[45,52,57],[44,52,56],[43,50,55],[41,48,53]],STRINGS,PIANO,2,CLAR,3),
 'sad':(60,[[50,57,62,65],[46,53,58,62],[41,48,53,57],[45,52,57,61]],PAD,PIANO,3,CLAR,2),
 'tender':(68,[[53,57,60],[48,52,55],[50,53,57],[46,50,53]],PAD,PIANO,4,FLUTE,1),
 'hopeful':(82,[[53,57,60],[52,55,60],[50,53,57,60],[46,50,55]],STRINGS,NYLON,6,FLUTE,1)}
# friendship theme, four bars in F: (beat, length in beats, semitones above F4)
THEME=[(0,1,7),(1,1,9),(2,2,12),(4,1,7),(5,1,4),(6,2,5),(8,1,9),(9,1,7),(10,1,4),(11,1,2),(12,4,0)]
MINOR={4:3,9:8}
def midi(mood,dur,path,seed):
    bpm,ch,pad,arp,n,mel,every=MOOD[mood];rng=random.Random(seed);beat=60/bpm;bar=beat*4;ev=[]
    def note(t,l,c,p,v):
        if t<dur: ev.append((t,1,c,p,v));ev.append((min(t+l,dur),0,c,p,0))
    bars=int(dur/bar)+1
    for b in range(bars):
        t=b*bar;C=ch[b%4]
        if pad is not None:
            for p in C: note(t,bar*1.02,0,p,34)
        order=[0,1,2,1] if len(C)==3 else [0,1,2,3]
        for k in range(n):
            p=C[order[k%len(order)]%len(C)]+(12 if arp in(NYLON,PIZZ,HARP) and k>=len(order) else 0)
            if rng.random()<.12 and k: continue
            note(t+k*bar/n+rng.uniform(0,.012),bar/n*(1.6 if arp in(PIANO,HARP) else .9),1,p,rng.randint(36,46) if k else 50)
        note(t,bar*.9,3,C[0]-12,30)
    for ph in range(int(dur/(bar*4))+1):
        if ph%every!=(0 if every==1 else every-1): continue
        for s,l,d in THEME:
            if mood in('sad','uneasy'): d=MINOR.get(d,d)
            if mood=='curious' and s>=8: break
            note(ph*4*bar+s*beat+rng.uniform(0,.015),l*beat*.95,2,65+d-(12 if mood in('sad','uneasy') else 0),46)
    m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr)
    for c,prog in ((0,pad if pad is not None else PAD),(1,arp),(2,mel),(3,PIANO)):
        tr.append(mido.Message('program_change',channel=c,program=prog))
        tr.append(mido.Message('control_change',channel=c,control=91,value=55))
    last=0
    for t,on,c,p,v in sorted(ev):
        tick=int(t/beat*480);tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=p,velocity=v,time=tick-last));last=tick
    tr.insert(0,mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)));m.save(path)
def render(mood,dur,work,seed):
    mid=f'{work}/cue{seed}.mid';wav=f'{work}/cue{seed}.wav';midi(mood,dur,mid,seed)
    subprocess.run(['fluidsynth','-ni','-q','-g','0.6','-r',str(SR),'-F',wav,SF2,mid],check=True,stdout=subprocess.DEVNULL)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',wav,'-af','highpass=f=60,lowpass=f=5500','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
    os.remove(wav);os.remove(mid);return x
