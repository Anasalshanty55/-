# frames for any line of tl.json.  usage: render.py stills [lv..]  -> full/check/lv{n}.jpg (2 per shot)
#                                          render.py clip A B out.mp4  (seconds, full quality, with audio)
import sys, os, json, subprocess, cv2, numpy as np
from multiprocessing import Pool
from shots import *
from engine import W, H, FPS

TL = json.load(open(f'{D}/tl.json'))
LINES = TL['lines']

def frame_at(i, t):  # line i, t seconds into it
    d = LINES[i]['d']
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

if __name__ == '__main__':
    if sys.argv[1] == 'stills':
        os.makedirs(f'{D}/check', exist_ok=True)
        for lv in map(int, sys.argv[2:] or ['0', '1', '2']):
            todo = [(i, fr) for i, l in enumerate(LINES) if l['lv'] == lv for fr in (.3, .78)]
            with Pool(4) as p:
                tiles = p.map(still, todo, chunksize=2)
            while len(tiles) % 4: tiles.append(np.zeros_like(tiles[0]))
            cv2.imwrite(f'{D}/check/lv{lv}.jpg', np.vstack([np.hstack(tiles[k:k + 4]) for k in range(0, len(tiles), 4)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
            print('level', lv, len(todo), 'stills')
