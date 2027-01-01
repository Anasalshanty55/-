# strips.py: consecutive frames from out/preview.mp4 -> out/s_start*.jpg (3 per shot start) and out/s_act*.jpg (rows of 6 at given "line:sec")
import json, sys, cv2, numpy as np
D = __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'
LN = json.load(open(f'{D}/tl.json'))['lines']
cap = cv2.VideoCapture(f'{D}/out/preview.mp4')
def grab(n, w, h, label=''):
    cap.set(cv2.CAP_PROP_POS_FRAMES, n); ok, f = cap.read()
    f = cv2.resize(f, (w, h)) if ok else np.zeros((h, w, 3), np.uint8)
    if label: cv2.putText(f, label, (4, h - 5), 0, .45, (0, 255, 0), 1)
    return f
def sheet(name, tiles, cols, rows):
    k = 0
    for s in range(0, len(tiles), cols * rows):
        part = tiles[s:s + cols * rows]
        while len(part) % cols: part.append(np.zeros_like(part[0]))
        cv2.imwrite(f'{D}/out/{name}{k}.jpg', np.vstack([np.hstack(part[r:r + cols]) for r in range(0, len(part), cols)]), [1, 82]); k += 1
    print(name, k, 'sheets')
if sys.argv[1] == 'start':
    sheet('s_start', [grab(int((l['t'] + min(x, l['d'] - .05)) * 30) + 1, 240, 135, f'{i} +{x}') for i, l in enumerate(LN) for x in (.14, .45, .8)], 9, 16)
else:
    tiles = []
    for a in sys.argv[2:]:
        i, t = a.split(':'); n = int((LN[int(i)]['t'] + float(t)) * 30)
        tiles += [grab(n + k, 320, 180, f'{i} {t} {k:+d}') for k in (-2, 0, 2, 5, 9, 15)]
    sheet('s_act', tiles, 6, 11)
