# scene kit: backgrounds, props, designed text, actor shortcuts, motion helpers
import os, sys, math, functools, cv2, numpy as np
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(D))
import film  # the approved sample: seated classmates, desk, wrist close-up
from rig import *
import layout
from layout import centred, offset
import engine

def load_bg(name):
    p = f'{D}/gen/{name}.png' if name.startswith('bg_') else f'{D}/../gen/{name}.png'
    im = cv2.resize(cv2.imread(p), (W, H), interpolation=cv2.INTER_LANCZOS4)
    if name == 'bg_square':  # its wooden board is never shown empty
        x0, y0, x1, y1 = 1165, 248, 1752, 470
        art_ = cv2.imread(f'{D}/gen/bg_city_top.png'); h, w = art_.shape[:2]
        ch = int(w * (y1 - y0) / (x1 - x0)); top = int((h - ch) * .4)
        im[y0:y1, x0:x1] = cv2.resize(art_[top:top + ch], (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
        cv2.rectangle(im, (x0, y0), (x1, y1), (20, 40, 70), 7, cv2.LINE_AA)
    return im

@functools.lru_cache(maxsize=24)
def plate(name, blur=0):
    im = load_bg(name)
    return cv2.GaussianBlur(im, (0, 0), blur) if blur else im

def scene(name, cx=960, cy=540, z=1.0, blur=0, tint=None, shake=0.0, t=0.0):
    C = cam(cx, cy, z, shake * math.sin(t * 91), shake * math.cos(t * 77))
    f = cv2.warpAffine(plate(name, blur), C[:2], (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    if tint: f *= np.float32(tint)
    return f, C

def push(t, d, a, b):  # camera (cx, cy, z) eased across the shot
    u = io(clamp(t / d))
    return tuple(lerp(x, y, u) for x, y in zip(a, b))

def E(t, a, b, ease='io'):  # 0..1 between times a and b
    return EASE[ease](span(t, a, b))

def bump(t, a, b):
    return math.sin(math.pi * span(t, a, b))

def impulse(t, t0, k=6.0):
    return math.exp(-k * (t - t0)) if t >= t0 else 0.0

# ---------- actors ----------
def K(x=960, g=980, s=.68, view=None, **kw):
    return pose(x=x, g=g, s=s, view=view, **kw)

def put(f, C, name, t, q, seed=0.0, amp=1.0):
    alive(q, t, seed, amp)
    return actor(f, C, name, q)

def face(t, *keys):  # cast expressions with a soft cross-fade: face(t,(0,'calm'),(1.2,'shock'))
    cur, prev, t0 = keys[0][1], None, 0
    for at, e in keys[1:]:
        if t >= at: prev, cur, t0 = cur, e, at
    return dict(expr=cur, expr0=prev, mix=clamp((t - t0) / .18) if prev else 1.0)

def walk(q, t, f=1.8, amp=1.0, side=False):
    p = math.sin(TAU * f * t)
    q['l0'] += 22 * p * amp; q['l1'] -= 22 * p * amp
    q['lift'] += 12 * abs(math.cos(TAU * f * t)) * amp
    a, b = q['a0']; q['a0'] = (a + 20 * p * amp, b + 10 * amp)
    a, b = q['a1']; q['a1'] = (a - 20 * p * amp, b + 10 * amp)
    return q

def launch(q, u, h=330, spin=360, dx=0.0):  # a delayed hit arrives at u = 0
    if u < 0: return q
    q['lift'] += kf(u, (0, 0), (.42, h, 'out'), (.95, 0, 'in_'))
    q['rot'] = (q['rot'] + kf(u, (0, 0), (.95, spin, 'out'))) % 360
    q['x'] += dx * E(u, 0, .9, 'out')
    flail = 1 - span(u, .85, 1.1)
    q['a0'] = (lerp(q['a0'][0], 120 + 40 * math.sin(u * 23), flail), lerp(q['a0'][1], 30, flail))
    q['a1'] = (lerp(q['a1'][0], 130 + 40 * math.sin(u * 23 + 2), flail), lerp(q['a1'][1], 30, flail))
    q['l0'] += 30 * math.sin(u * 19) * flail; q['l1'] += 30 * math.sin(u * 19 + 2) * flail
    q['sq'] *= 1 + spring(u, .95, -.22, 2.6, 6)
    q['r0'] = q['r1'] = None
    if u < 1.1: q.update(eye='open', wide=30, mouth='o', mo=8)
    return q

def clap(name, q, t, ph=0.0):  # both hands meet in front of the chest
    J = skeleton(name, q); c = (world(J, 'S0') + world(J, 'S1')) / 2
    gap = 6 + 36 * abs(math.sin(t * 9 + ph)); y = c[1] + 60 * q['s']
    x = c[0] + 40 * q['s'] * q['face']
    q['r0'] = np.array((x - gap, y)); q['r1'] = np.array((x + gap, y))
    return q

def jolt(f, C, t, t0, x, y, flash=True):  # the arrival of a hit: rings, speed lines, white wash
    u = t - t0
    if not 0 <= u < .8: return
    p = C @ (x, y, 1)
    ring(f, p[0], p[1], u / .45, 1000); ring(f, p[0], p[1], (u - .08) / .45, 700, (255, 230, 120))
    speed_lines(f, p[0], p[1], .7 * clamp(1 - u / .35), int(u * 30))
    if flash and u < .18: f[:] = lerp(f, 255, 1 - u / .18)

# ---------- props ----------
PROPS = dict(prop_daily=[['helmet', 'cushion', 'bigcushion', 'pillow', 'tickets', 'ticket1', 'ticket2'], ['ledger', 'ice', 'spoon', 'notebook', 'sack', 'moon', 'wing']])

@functools.lru_cache(maxsize=None)
def sprites(sheet_name):
    return [[p[0] for p in row] for row in pieces(key(f'{D}/gen/{sheet_name}.png'))]

@functools.lru_cache(maxsize=None)
def spr(name):
    rows = sprites('prop_daily')
    for names, row in zip(PROPS['prop_daily'], rows):
        if name in names: return prem(row[names.index(name)])
    if name == 'piano': return prem(cv2.resize(sprites('prop_piano')[0][0], None, fx=.68, fy=.68, interpolation=cv2.INTER_AREA))
    flat = [p for row in sprites('prop_falling') for p in row]
    idx = FALLING[name]
    return prem(flat[idx])

def piano_bits():
    rows = sprites('prop_piano')
    return [prem(cv2.resize(p, None, fx=.68, fy=.68, interpolation=cv2.INTER_AREA)) for row in rows[1:] for p in row]

FALLING = dict(tank=0, wball=3, billboard=1, palm=2, cart=4, bell=7, melon1=5, melon2=6, slice=8)

def prop(f, C, name, x, y, h, deg=0.0, alpha=1.0, flip=False, ay=.5):
    img = name if isinstance(name, np.ndarray) else spr(name)
    k = h / img.shape[0]
    blit(f, C @ M(x, y, img.shape[1] / 2, img.shape[0] * ay, deg, -k if flip else k, k), img, alpha)

def disc(f, C, x, y, r, col, a=1.0, edge=(20, 14, 40), ew=6):
    p = C @ (x, y, 1); r = max(1, r * C[0, 0])
    o = f.copy()
    cv2.circle(o, (int(p[0]), int(p[1])), int(r), col, -1, cv2.LINE_AA)
    if ew: cv2.circle(o, (int(p[0]), int(p[1])), int(r), edge, ew, cv2.LINE_AA)
    f[:] = lerp(f, o, a)

def poly(f, C, pts, col, edge=(20, 14, 40), ew=6):
    q = np.int32([(C @ (x, y, 1))[:2] for x, y in pts])
    cv2.fillPoly(f, [q], col, cv2.LINE_AA)
    if ew: cv2.polylines(f, [q], True, edge, ew, cv2.LINE_AA)

def ball(f, C, x, y, r, t):
    disc(f, C, x, y, r, (240, 240, 245))
    for i in range(3):
        a = t * 9 + i * TAU / 3
        disc(f, C, x + r * .5 * math.cos(a), y + r * .5 * math.sin(a), r * .22, (40, 30, 40), ew=0)

def cat(f, C, x, y, s, t):  # small ginger cat, drawn
    col, dk = (60, 150, 235), (30, 90, 170)
    tail = [(x - 60 * s, y - 10 * s), (x - 105 * s, y - (40 + 18 * math.sin(t * 9)) * s), (x - 92 * s, y - (62 + 18 * math.sin(t * 9)) * s)]
    cv2.polylines(f, [np.int32([(C @ (a, b, 1))[:2] for a, b in tail])], False, dk, int(18 * s * C[0, 0]), cv2.LINE_AA)
    for dx in (-40, -5, 30): poly(f, C, [(x + dx * s, y), (x + (dx + 16) * s, y), (x + (dx + 16) * s, y + 34 * s), (x + dx * s, y + 34 * s)], col, ew=3)
    disc(f, C, x - 20 * s, y, 44 * s, col, ew=4); disc(f, C, x + 16 * s, y - 2 * s, 40 * s, col, ew=0)
    for sx in (-1, 1): poly(f, C, [(x + (52 + sx * 30) * s, y - 44 * s), (x + (52 + sx * 26) * s, y - 88 * s), (x + (52 + sx * 6) * s, y - 60 * s)], col, ew=3)
    disc(f, C, x + 52 * s, y - 34 * s, 36 * s, col, ew=4)
    for sx in (-1, 1): disc(f, C, x + (52 + sx * 13) * s, y - 40 * s, 5 * s, (30, 20, 30), ew=0)

# ---------- designed text ----------
def ink(x, y, img):  # screen box of the letters themselves (glow excluded)
    ys, xs = np.nonzero(img[..., 3] > 150)
    h, w = img.shape[:2]
    return (x - w / 2 + xs.min(), y - h / 2 + ys.min(), x - w / 2 + xs.max(), y - h / 2 + ys.max())

def slam(f, t, s, x, y, size, **kw):
    if t < 0: return
    dx, dy = offset(f'slam:{s}', ink(x, y, text(s, size, **kw)))
    engine.slam(f, t, s, x + dx, y + dy, size, **kw)

def clock_panel(f, t, value, x, y, k=1.0, red=False, alpha=1.0):
    if alpha > .2:
        dx, dy = offset(f'clock:{round(x / 200)}:{round(y / 200)}', centred(x, y, 500 * k, 180 * k))
        x, y = x + dx, y + dy
    engine.clock_panel(f, t, value, x, y, k, red, alpha)

@functools.lru_cache(maxsize=128)
def board(label, size=120, wood=(46, 100, 166), ink=(255, 240, 206), ropes=True, edge=(40, 20, 12)):
    tx = text(label, size, fill=ink, stroke=edge, sw=7)
    bw, bh = tx.shape[1] + 90, tx.shape[0] + 30
    top = 200 if ropes else 10
    a = np.zeros((bh + top + 10, bw + 20, 4), np.uint8)
    if ropes:
        for x in (bw * .2, bw * .8):
            cv2.line(a, (int(bw / 2 + 10), 0), (int(x), top + 8), (30, 50, 80, 255), 9, cv2.LINE_AA)
    cv2.rectangle(a, (10, top), (bw + 10, top + bh), (20, 28, 52, 255), -1)
    cv2.rectangle(a, (20, top + 10), (bw, top + bh - 10), (*wood, 255), -1)
    for yy in range(top + 40, top + bh - 12, 40):
        cv2.line(a, (22, yy), (bw - 2, yy), (*[int(c * .8) for c in wood], 255), 4)
    for x in (42, bw - 22):
        for yy in (top + 30, top + bh - 30):
            cv2.circle(a, (x, yy), 8, (190, 220, 240, 255), -1, cv2.LINE_AA)
    out = prem(a)
    x0, y0 = (a.shape[1] - tx.shape[1]) // 2, top + (bh - tx.shape[0]) // 2
    d = out[y0:y0 + tx.shape[0], x0:x0 + tx.shape[1]]
    d[:] = tx + d * (1 - tx[..., 3:] / 255)
    return out

def sign(f, t, label, x, y, size=120, **kw):  # wooden sign swinging in on ropes
    if t < 0: return
    img = board(label, size, **kw)
    top = 200 if kw.get('ropes', True) else 10
    if t > .55:
        dx, dy = offset(f'sign:{label}', (x - img.shape[1] / 2, y + top, x + img.shape[1] / 2, y + img.shape[0]))
    else:
        dx, dy = layout.OFF.get(f'{layout.SHOT[0]}|sign:{label}', (0, 0))
    x, y = x + dx, y + dy
    yy = lerp(-img.shape[0], y, EASE['back'](span(t, 0, .55)))
    blit(f, M(x, yy, img.shape[1] / 2, 0, spring(t, .45, 8, 1.4, 1.7)), img)

def tag(f, t, label, x, y, col=(60, 200, 255), size=84, deg=-3):  # rounded label that pops
    if t < 0: return
    tx = text(label, size, fill=(30, 20, 40), stroke=(30, 20, 40), sw=0)
    w, h = tx.shape[1] + 50, tx.shape[0] + 6
    a = np.zeros((h + 16, w + 16, 4), np.uint8)
    r = h // 2
    for c, g in (((30, 20, 40), 8), (col, 0)):
        cv2.rectangle(a, (8 + r, 8 - g), (w + 8 - r, h + 8 + g), (*c, 255), -1)
        for cx in (8 + r, w + 8 - r): cv2.circle(a, (cx, 8 + r), r + g, (*c, 255), -1, cv2.LINE_AA)
    img = prem(a)
    x0, y0 = (img.shape[1] - tx.shape[1]) // 2, (img.shape[0] - tx.shape[0]) // 2
    d = img[y0:y0 + tx.shape[0], x0:x0 + tx.shape[1]]
    d[:] = tx + d * (1 - tx[..., 3:] / 255)
    k = kf(t, (0, .2), (.22, 1.12, 'out'), (.36, 1.0))
    dx, dy = offset(f'tag:{label}', centred(x, y, img.shape[1], img.shape[0]))
    x, y = x + dx, y + dy
    place(f, img, x, y + 5 * math.sin(t * 3), k, deg + spring(t, .2, 7, 3.5, 5), min(1, t / .08))

def write(f, t, label, x, y, size=100, fill=(60, 40, 30), dur=.9, deg=-2, paper=True):  # handwriting revealed right to left
    if t < 0: return
    tx = text(label, size, fill=fill, stroke=(250, 245, 230), sw=3)
    w, h = tx.shape[1], tx.shape[0]
    dx, dy = offset(f'write:{label}', centred(x, y, w + 90 if paper else w, h + 40 if paper else h))
    x, y = x + dx, y + dy
    if paper:
        a = np.zeros((h + 40, w + 90, 4), np.uint8)
        cv2.rectangle(a, (0, 0), (w + 89, h + 39), (210, 238, 250, 255), -1)
        for yy in range(30, h + 30, 34): cv2.line(a, (14, yy), (w + 76, yy), (215, 200, 170, 255), 3)
        cv2.rectangle(a, (3, 3), (w + 86, h + 36), (60, 50, 70, 255), 5)
        place(f, prem(a), x, y, kf(t, (0, .6), (.25, 1.0, 'back')), deg, min(1, t / .1))
    u = .22 + .78 * io(span(t, 0, dur))
    m = np.clip((np.arange(w) - (1 - u) * (w + 40) + 40) / 40, 0, 1)[None, :, None].astype(np.float32)
    place(f, tx * m, x, y, 1.0, deg)
    if 0 < u < 1:
        px = x + w / 2 - u * w
        cv2.line(f, (int(px), int(y)), (int(px + 60), int(y - 90)), (40, 170, 240), 16, cv2.LINE_AA)

def neon(f, t, label, x, y, col=(60, 235, 255), size=130, deg=-4):
    if t < 0: return
    flick = 1.0 if t > .35 else (1.0 if int(t * 24) % 2 else .35)
    dx, dy = offset(f'neon:{label}', ink(x, y, text(label, size, fill=(255, 255, 255), stroke=(40, 20, 70), sw=7, glow=col)))
    x, y = x + dx, y + dy
    place(f, text(label, size, fill=(255, 255, 255), stroke=col[::-1] if False else (40, 20, 70), sw=7, glow=col), x, y + 4 * math.sin(t * 3), 1 + .012 * math.sin(t * 8), deg, flick)

def whisper(f, t, label, x, y, size=90, col=(235, 225, 255)):
    if t < 0: return
    u = io(span(t, 0, .9))
    dx, dy = offset(f'whisper:{label}', ink(x, y - 40, text(label, size, fill=col, stroke=(40, 30, 70), sw=5)))
    x, y = x + dx, y + dy
    place(f, text(label, size, fill=col, stroke=(40, 30, 70), sw=5), x, y - 40 * u - 8 * t, .95 + .05 * u, 0, u * .95)

def shout(f, t, label, x, y, size=170, fill=(255, 226, 60), ecol=(190, 60, 30)):
    slam(f, t, label, x, y, size, fill=fill, stroke=(54, 20, 30), sw=13, extrude=14, ecol=ecol)

def counter(f, C, t, value, x, y, k=1.0, red=False, t0=0.0):
    if t >= t0:
        clock_panel(f, t, value, x, y + 6 * math.sin(t * 2.3), k * EASE['back'](span(t, t0, t0 + .35)), red)

def hms(sec):
    sec = max(0, int(math.ceil(sec)))
    return f'{sec // 3600:02d}:{sec // 60 % 60:02d}:{sec % 60:02d}'

def level_card(t, d, num, name, bgname, col=(60, 200, 255)):
    f, C = scene(bgname, *push(t, d, (900, 540, 1.16), (1020, 540, 1.06)), blur=14, tint=(.62, .5, .55))
    motes(f, C, t, 40, col, 5, -140, 21, 1.4, .8)
    y = 420
    ring(f, 960, 500, t / .8, 900, col)
    slam(f, t - .05, num, 960, y - 60, 150, fill=(255, 255, 255), stroke=(30, 20, 60), sw=12, extrude=12, ecol=(120, 60, 40))
    slam(f, t - .3, name, 960, y + 190, 200, fill=col[:3], stroke=(40, 14, 30), sw=14, extrude=18, ecol=(60, 40, 150))
    w = int(700 * E(t, .35, .9, 'out'))
    cv2.line(f, (960 - w // 2, 500), (960 + w // 2, 500), (255, 255, 255), 8, cv2.LINE_AA)
    return f

# ---------- classroom pieces from the sample ----------
@functools.lru_cache(maxsize=None)
def mate(i, shocked):
    return prem(sprites('classmates')[int(shocked)][i])

def kid(f, C, i, x, g, k, t, shocked=False, t_hit=0.0, look=0.0):  # a seated classmate, upper body sways
    img = mate(i, shocked)
    h, w = img.shape[:2]
    hop = 40 * bump(t, t_hit + .05 + i * .04, t_hit + .45 + i * .04) if shocked else 0.0
    pad = 30
    im = cv2.copyMakeBorder(img, 0, 0, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    yy, xx = np.mgrid[0:h, 0:w + 2 * pad].astype(np.float32)
    up = np.clip((h * .62 - yy) / (h * .62), 0, 1) ** 1.6
    amp = 7 * math.sin(t * 2.1 + i * 1.7) + 3 * math.sin(t * 4.7 + i) + look * 26
    im = cv2.remap(im, (xx - amp * up).astype(np.float32), (yy + 3 * math.sin(t * 3 + i) * up).astype(np.float32), cv2.INTER_LINEAR)
    k *= .95
    shadow(f, C, x, g - 2, w * k * .5, .35)
    A = C @ M(x, g - hop, w / 2 + pad, h - 4, 0, k, k * (1 + .012 * math.sin(t * 5 + i)))
    layout.head(bbox(img, A @ np.array([[1., 0, pad], [0, .5, 0], [0, 0, 1]]), 0))
    blit(f, A, im)

def desk(f, C, x, g, k=1.12, deg=0.0):
    blit(f, C @ M(x, g, film.DESK.shape[1] / 2, film.DESK.shape[0] - 4, deg, k), film.DESK)

def chair(f, C, x, y, deg=0.0, k=.9):
    blit(f, C @ M(x, y, 150, 300, deg, k), film.CHAIR)

def seated(t, x=960, g=1000, s=.70, **kw):
    q = K(x, g + 55 + 130 * s, s, legs=False, shadow=False, **kw)
    return q

# ---------- KHTTAF's poses drawn whole (lying, curled, sitting) ----------
@functools.lru_cache(maxsize=None)
def lie_sprite(i, eye, mouth):
    img = sprites('khttaf_lying')[0][i].copy(); h, w = img.shape[:2]
    cx, cy, R = LIE[i]
    cx, cy = int(cx), int(cy)
    for s in (-1, 1):
        x, y = cx + s * int(R * .4), cy
        if eye == 'open': cv2.ellipse(img, (x, y), (int(R * .2), int(R * .28)), 0, 0, 360, (255, 255, 255, 255), -1, cv2.LINE_AA)
        elif eye == 'shut': cv2.ellipse(img, (x, y), (int(R * .22), int(R * .1)), 0, 10, 170, (255, 255, 255, 255), 7, cv2.LINE_AA)
        else: cv2.ellipse(img, (x, y + 8), (int(R * .22), int(R * .18)), 0, 195, 345, (255, 255, 255, 255), 9, cv2.LINE_AA)
    red = (86, 78, 240, 255)
    if mouth == 'o': cv2.circle(img, (cx, cy + int(R * .52)), int(R * .11), red, -1, cv2.LINE_AA)
    elif mouth == 'flat': cv2.line(img, (cx - 11, cy + int(R * .52)), (cx + 11, cy + int(R * .52)), red, 6, cv2.LINE_AA)
    else: cv2.ellipse(img, (cx, cy + int(R * .45)), (int(R * .17), int(R * .11)), 0, 20, 160, red, 6, cv2.LINE_AA)
    return prem(img)

LIE = [(137, 92, 82), (168, 85, 76), (157, 87, 78)]  # head centre and radius inside each cropped pose

def lying(f, C, i, x, g, k, t, eye='shut', mouth='flat', deg=0.0):
    img = lie_sprite(i, eye, mouth)
    A = C @ M(x, g, img.shape[1] / 2, img.shape[0] - 4, deg, k)
    hx, hy, R = LIE[i]
    p = A @ (hx, hy, 1); R *= np.linalg.norm(A[:2, 0])
    layout.head((p[0] - R, p[1] - R, p[0] + R, p[1] + R))
    shadow(f, C, x, g + 2, img.shape[1] * k * .42, .35)
    under = cv2.GaussianBlur(img, (0, 0), 9)  # the body's own shape, just below it: it rests on something
    under[..., :3] = 0
    blit(f, C @ M(x, g + 20 * k, img.shape[1] / 2, img.shape[0] - 4, deg, k), under, .42)
    blit(f, C @ M(x, g, img.shape[1] / 2, img.shape[0] - 4, deg, k, k * (1 + .016 * math.sin(t * 2.6))), img)
