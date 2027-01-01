# keeps words and signs off faces: every label and every head reports its screen box; render.py solves one
# fixed offset per label per shot (layout.json), so text never jumps while it is on screen.
import json, os, functools, numpy as np
D = os.path.dirname(os.path.abspath(__file__))
HEADS, TEXTS = [], []
SHOT = [0]
try:
    OFF = json.load(open(f'{D}/layout.json'))
except FileNotFoundError:
    OFF = {}

def offset(key, box):  # box = (x0,y0,x1,y1) at the authored position
    k = f'{SHOT[0]}|{key}'
    dx, dy = OFF.get(k, (0, 0))
    TEXTS.append((k, (box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy)))
    return dx, dy

def centred(x, y, w, h):
    return (x - w / 2, y - h / 2, x + w / 2, y + h / 2)

def head(box, shrink=.08):
    x0, y0, x1, y1 = box
    a, b = (x1 - x0) * shrink, (y1 - y0) * shrink
    box = (x0 + a, y0 + b, x1 - a, y1 - b)
    if box[2] > 0 and box[0] < 1920 and box[3] > 0 and box[1] < 1080:
        HEADS.append(box)

def hit(a, b):
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]

CAND = sorted(((dx, dy) for dx in range(-1200, 1201, 60) for dy in range(-700, 701, 40)), key=lambda c: abs(c[0]) + 1.4 * abs(c[1]))

def solve(samples):  # samples: [(heads, {key: box}), ...] of one shot -> {key: (dx, dy)}
    keys = []
    for _, tx in samples:
        keys += [k for k in tx if k not in keys]
    out, placed = {}, []
    for k in keys:
        seen = [(i, tx[k]) for i, (_, tx) in enumerate(samples) if k in tx]
        best, cost = (0, 0), 1e9
        for dx, dy in CAND:
            bad = 0
            for i, b in seen:
                m = (b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy)
                if m[0] < 8 or m[1] < 8 or m[2] > 1912 or m[3] > 1072:
                    bad += 3
                if any(hit(m, h) for h in samples[i][0]):
                    bad += 10
                if any(p.get(i) and hit(m, p[i]) for p in placed):
                    bad += 1
                if bad >= cost:
                    break
            if bad < cost:
                best, cost = (dx, dy), bad
                if not bad:
                    break
        out[k] = best
        placed.append({i: (b[0] + best[0], b[1] + best[1], b[2] + best[0], b[3] + best[1]) for i, b in seen})
    return out

def faults(heads, texts):
    return [k for k, m in texts if any(hit(m, h) for h in heads)]
