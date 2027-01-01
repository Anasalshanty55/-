# frames for any line of tl.json.  usage: render.py stills [lv..]  -> full/check/lv{n}.jpg (2 per shot)
#                                          render.py clip A B out.mp4  (seconds, full quality, with audio)
import sys, os, json, subprocess, cv2, numpy as np
from multiprocessing import Pool
from shots import *
import glob, importlib
for m in sorted(glob.glob(os.path.join(D, 'shots[0-9].py'))):
    importlib.import_module(os.path.basename(m)[:-3])
from engine import W, H, FPS
import layout

TL = json.load(open(f'{D}/tl.json'))
LINES = TL['lines']

def frame_at(i, t):  # line i, t seconds into it
    d = LINES[i]['d']
    layout.SHOT[0] = i; layout.HEADS.clear(); layout.TEXTS.clear()
    if i < 4:
        f = opening(LINES[i]['t'] + t)
    else:
        f = SHOTS[i](t, d)
        # every cut: a short whip between places, otherwise a straight cut
        if t < .12 and i in SHOTS: f = whip(f, 1 - t / .12, 1)
        if d - t < .10: f = whip(f, 1 - (d - t) / .10, -1)
    return np.clip(f, 0, 255).astype(np.uint8)

def frame(n):
    T = n / FPS
    i = max(k for k, l in enumerate(LINES) if l['t'] <= T + 1e-6)
    return frame_at(i, T - LINES[i]['t'])

def still(args):
    i, frac = args
    t = LINES[i]['d'] * frac
    im = cv2.resize(frame_at(i, t), (640, 360), interpolation=cv2.INTER_AREA)
    cv2.putText(im, f'{i} @{LINES[i]["t"] + t:.1f}', (8, 352), 0, .7, (0, 255, 0), 2)
    return im

def sample(i):  # every 0.25 s of a shot: heads and text boxes
    d = LINES[i]['d']; out = []
    for t in np.arange(.15, d, .25):
        frame_at(i, float(t))
        out.append((list(layout.HEADS), dict(layout.TEXTS)))
    return i, out

def layout_pass(lines):
    for k in [k for k in layout.OFF if int(k.split('|')[0]) in lines]:
        del layout.OFF[k]  # solve from the authored positions, not from an earlier answer
    with Pool(4) as p:
        got = p.map(sample, lines, chunksize=1)
    off = dict(layout.OFF)
    for i, s in got:
        off.update(layout.solve(s))
    layout.OFF.clear(); layout.OFF.update(off)
    json.dump(off, open(f'{D}/layout.json', 'w'), ensure_ascii=False, indent=0)
    with Pool(4) as p:
        got = p.map(sample, lines, chunksize=1)
    n = sum(len(s) for _, s in got)
    bad = {}
    for i, s in got:
        for heads, tx in s:
            for k in layout.faults(heads, tx.items()):
                bad[k] = bad.get(k, 0) + 1
    print(f'{n} sampled frames, {sum(bad.values())} frames with text over a face')
    for k, v in sorted(bad.items(), key=lambda kv: -kv[1]):
        print('  ', v, k)

if __name__ == '__main__':
    if sys.argv[1] == 'layout':
        layout_pass([i for i in range(len(LINES)) if not sys.argv[2:] or LINES[i]['lv'] in map(int, sys.argv[2:])])
    if sys.argv[1] == 'stills':
        os.makedirs(f'{D}/check', exist_ok=True)
        for lv in map(int, sys.argv[2:] or ['0', '1', '2']):
            todo = [(i, fr) for i, l in enumerate(LINES) if l['lv'] == lv for fr in (.3, .78)]
            with Pool(4) as p:
                tiles = p.map(still, todo, chunksize=2)
            while len(tiles) % 4: tiles.append(np.zeros_like(tiles[0]))
            cv2.imwrite(f'{D}/check/lv{lv}.jpg', np.vstack([np.hstack(tiles[k:k + 4]) for k in range(0, len(tiles), 4)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
            print('level', lv, len(todo), 'stills')
