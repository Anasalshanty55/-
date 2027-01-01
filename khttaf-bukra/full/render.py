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
        # a short whip on one cut in three, the rest are straight cuts
        if i % 3 == 0 and t < .12 and i in SHOTS: f = whip(f, 1 - t / .12, 1)
        if (i + 1) % 3 == 0 and d - t < .10: f = whip(f, 1 - (d - t) / .10, -1)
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

def sample(i):  # every 0.1 s of a shot: heads and text boxes
    d = LINES[i]['d']; out = []
    for t in np.arange(.05, d, .1):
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

FN = f'{D}/out/final'  # full quality: 10 s chunks at 1920x1080 60 fps, resumable

def final_chunk(k):
    cv2.setNumThreads(1)
    out = f'{FN}/{k:03d}.mp4'
    if os.path.exists(out): return k
    total = int(TL['dur'] * 60)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', '60', '-i', '-',
                          '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', '20', '-maxrate', '2900k', '-bufsize', '4000k',
                          '-x264-params', 'aq-mode=3', '-g', '120', '-threads', '1', '-pix_fmt', 'yuv420p', out + '.part.mp4'], stdin=subprocess.PIPE)
    for n in range(k * 600, min((k + 1) * 600, total)):
        p.stdin.write(frame(n).tobytes())
    p.stdin.close()
    assert p.wait() == 0
    os.replace(out + '.part.mp4', out)
    print('chunk', k, flush=True)
    return k

def final():
    os.makedirs(FN, exist_ok=True)
    n = (int(TL['dur'] * 60) + 599) // 600
    with Pool(4) as p:
        p.map(final_chunk, range(n), chunksize=1)
    with open(f'{FN}/list.txt', 'w') as f:
        f.writelines(f"file '{FN}/{k:03d}.mp4'\n" for k in range(n))
    out = f'{D}/out/khttaf_bukra_1080p60.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{FN}/list.txt', '-i', f'{D}/audio/mix.wav',
                    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'afade=t=out:st=954.2:d=0.6', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
                    '-movflags', '+faststart', '-shortest', out], check=True)
    print('done', out)

PV, STEP = f'{D}/out/pv', 600  # preview chunks: 20 s at 30 fps; a finished chunk is never rendered again

def pv_chunk(k):
    cv2.setNumThreads(1)
    out = f'{PV}/{k:03d}.mp4'
    if os.path.exists(out): return k
    total = int(TL['dur'] * 30)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '960x540', '-r', '30', '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', out + '.part.mp4'], stdin=subprocess.PIPE)
    for n in range(k * STEP, min((k + 1) * STEP, total)):
        p.stdin.write(cv2.resize(frame(n * 2), (960, 540), interpolation=cv2.INTER_AREA).tobytes())
    p.stdin.close()
    assert p.wait() == 0
    os.replace(out + '.part.mp4', out)
    print('chunk', k, flush=True)
    return k

def preview():
    os.makedirs(PV, exist_ok=True)
    ks = range((int(TL['dur'] * 30) + STEP - 1) // STEP)
    with Pool(4) as p:
        list(p.imap_unordered(pv_chunk, ks))
    open(f'{PV}/list.txt', 'w').write(''.join(f"file '{k:03d}.mp4'\n" for k in ks))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{PV}/list.txt', '-i', f'{D}/audio/mix.wav',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '29', '-af', 'afade=t=out:st=954.2:d=0.6', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', f'{D}/out/preview.mp4'], check=True)
    print('done', f'{D}/out/preview.mp4')

if __name__ == '__main__':
    if sys.argv[1] == 'layout':
        layout_pass([i for i in range(len(LINES)) if not sys.argv[2:] or LINES[i]['lv'] in map(int, sys.argv[2:])])
    if sys.argv[1] == 'final':
        final()
    if sys.argv[1] == 'preview':
        preview()
    if sys.argv[1] == 'stills':
        os.makedirs(f'{D}/check', exist_ok=True)
        for lv in map(int, sys.argv[2:] or ['0', '1', '2']):
            todo = [(i, fr) for i, l in enumerate(LINES) if l['lv'] == lv for fr in (.6,)]
            with Pool(4) as p:
                tiles = p.map(still, todo, chunksize=2)
            while len(tiles) % 4: tiles.append(np.zeros_like(tiles[0]))
            cv2.imwrite(f'{D}/check/lv{lv}.jpg', np.vstack([np.hstack(tiles[k:k + 4]) for k in range(0, len(tiles), 4)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
            print('level', lv, len(todo), 'stills')
