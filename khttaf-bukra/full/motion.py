# motion.py [video]: frozen stretches (>1 s) and sudden jumps that are not cuts
import json, subprocess, sys, numpy as np
D = __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'
LN = json.load(open(f'{D}/tl.json'))['lines']
w, h = 240, 135
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', sys.argv[1] if len(sys.argv) > 1 else f'{D}/out/preview.mp4', '-vf', f'fps=30,scale={w}:{h}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
prev, diff, big = None, [], []
while len(b := p.stdout.read(w * h)) == w * h:
    a = np.frombuffer(b, np.uint8).astype(np.int16).reshape(h, w)
    if prev is not None:
        d = np.abs(a - prev); diff.append(d.mean()); big.append((d > 40).mean())
    prev = a
diff, big = np.array(diff), np.array(big)
line = lambda n: max(i for i, l in enumerate(LN) if l['t'] <= n / 30 + 1e-6)
frozen, run = [], 0
for n, d in enumerate(diff):
    # a held pose still breathes, so look for the share of pixels that change, not only the mean
    run = run + 1 if d < .12 else 0
    if run == 31: frozen.append((line(n), round((n - 30) / 30, 1)))
print('frames', len(diff) + 1, '| frozen >1s:', len(frozen), frozen[:30])
jumps = []
for n in range(3, len(diff) - 3):
    i = line(n); t = n / 30 - LN[i]['t']
    if t < .2 or t > LN[i]['d'] - .2: continue
    around = np.median(big[max(0, n - 6):n + 7])
    if big[n] > .12 and big[n] > 4 * around + .04: jumps.append((i, round(t, 2), round(float(big[n]), 2)))
print('jumps inside shots:', len(jumps)); print(jumps)
