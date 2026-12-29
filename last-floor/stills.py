# python3 stills.py <outfile> <fraction> [lines...] : prints nothing, writes the times of those lines (default 12..200)
import re,json,sys
s=open('tl.js').read();D=float(re.search(r'DUR=([\d.]+)',s)[1]);ST=json.loads(re.search(r'ST=(\[.*?\]),WO',s)[1])+[D]
f=float(sys.argv[2]);ns=[int(x) for x in sys.argv[3:]] or range(12,201)
open(sys.argv[1],'w').write(','.join(f'{ST[n-1]+(ST[n]-ST[n-1])*f:.2f}' for n in ns))
