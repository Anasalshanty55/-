# shorten.py <en|fr> <line> "<new text>"   updates the translation line (acting tag kept) and the matching SRT cue
import sys,re,os
g,i,new=sys.argv[1],int(sys.argv[2]),sys.argv[3];H=os.path.dirname(os.path.abspath(__file__))+'/../../'
p=H+f'story/script-{g}.txt';L=open(p).read().split('\n');k=[j for j,l in enumerate(L) if l.strip()][i-1]
tag=re.match(r'(\[.*?\]\s*)?',L[k]).group(0);L[k]=tag+new;open(p,'w').write('\n'.join(L))
p=H+f'final/subtitles-{g}.srt';B=open(p).read().split('\n\n');b=B[i-1].split('\n');assert b[0]==str(i);B[i-1]='\n'.join(b[:2]+[new]);open(p,'w').write('\n\n'.join(B))
