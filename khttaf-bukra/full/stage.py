# shared staging for levels 3-10: actors in one line, doors, glows, chains of clasped hands, crowds, the meteor
from shots import *
from props import art, stand, hole, booth, warp

def S(name, t, d, a, b, **kw):
    return scene(name, *push(t, d, a, b), t=t, **kw)

def kh(f, C, t, x, g=1000, s=.68, view=None, seed=.4, **kw):
    q = K(x, g, s, view, **kw)
    put(f, C, 'khttaf', t, q, seed)
    return q

def who(f, C, t, name, x, g=1000, s=.66, fc='calm', seed=None, pre=None, **kw):
    q = K(x, g, s, **kw)
    if isinstance(fc, str): q['expr'] = fc
    else: q.update(face(t, *fc))
    if pre: pre(q)
    put(f, C, name, t, q, (len(name) * 1.3 + x * .01) if seed is None else seed)
    return q

def arms(q, a, e, b=None, c=None):  # shoulder and elbow angles, mirrored unless given
    q['a0'] = (a, e); q['a1'] = (a if b is None else b, e if c is None else c)
    return q

def both_up(q, u, t=0.0, w=0.0):
    return arms(q, lerp(18, 150, u) + w * math.sin(t * 9), lerp(8, 24, u), lerp(18, 150, u) + w * math.sin(t * 9 + 2))

def reach_to(q, name, i, x, y, u):  # hand travels from where it rests to a target: no pose swaps
    if u <= 0: return q
    q[f'r{i}'] = None
    rest = world(skeleton(name, q), f'H{i}')
    q[f'r{i}'] = rest + (np.array((x, y), float) - rest) * u
    return q

def darken(f, k, tint=(1, 1, 1)):
    f *= (1 - film.vignette() * k)[..., None] * np.float32(tint)

def grade(f, k, tint):  # wash the whole picture toward a light colour
    f *= np.float32([1 - k * (1 - c) for c in tint])

@functools.lru_cache(maxsize=8)
def _disc(soft):
    yy, xx = np.mgrid[-1:1:128j, -1:1:128j].astype(np.float32)
    return np.clip((1 - np.sqrt(xx * xx + yy * yy)) / soft, 0, 1) ** 1.5

def glow(f, C, x, y, r, col, a=.6):  # soft coloured light (BGR)
    if a <= .01 or r <= 2: return
    p = C @ (x, y, 1); r *= C[0, 0]
    x0, y0, x1, y1 = int(max(0, p[0] - r)), int(max(0, p[1] - r)), int(min(W, p[0] + r)), int(min(H, p[1] + r))
    if x1 <= x0 or y1 <= y0: return
    g = cv2.warpAffine(_disc(1.0), np.float32([[r / 64, 0, p[0] - r - x0], [0, r / 64, p[1] - r - y0]]), (x1 - x0, y1 - y0))
    roi = f[y0:y1, x0:x1]
    roi += (np.float32(col) - roi) * (g * min(a, 1))[..., None]

def rect(f, C, x0, y0, x1, y1, col, ew=7, edge=(20, 14, 40)):
    poly(f, C, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], col, edge, ew)

def door(f, C, x, g, w=330, h=760, open_=0.0, col=None, inside=(40, 30, 35), mid=None):
    fr, lf = art('frame'), art('leaf'); a, b, c, _ = hole('frame')
    FW, FH = w * 1.4, h * 1.1
    L, R, T = x + (a - .5) * FW, x + (c - .5) * FW, g - FH * (1 - b)
    shadow(f, C, x, g - 3, FW * .5, .35)
    rect(f, C, L - 6, T, R + 6, g, inside, 0)
    if mid: mid()
    L, R, T = L - 8, R + 8, T - 12
    e = L + (R - L) * (1 - .82 * open_); sk = 55 * open_  # the leaf swings on its left hinge
    dst = [(C @ (px, py, 1))[:2] for px, py in ((L, T), (e, T + sk), (e, g - sk), (L, g))]
    H_, W_ = lf.shape[:2]
    warp(f, lf, [(3, 3), (W_ - 3, 3), (W_ - 3, H_ - 3), (3, H_ - 3)], dst)
    blit(f, C @ M(x, g, fr.shape[1] / 2, fr.shape[0] - 3, 0, FW / fr.shape[1], FH / fr.shape[0]), fr)

def sheet_sprite(name, n=0, keyf=None):
    return sheetimg(name, n)

@functools.lru_cache(maxsize=None)
def sheetimg(name, n):
    flat = [p for r in pieces(key(f'{D}/gen/{name}.png')) for p in r]
    flat.sort(key=lambda p: -p[0].shape[0] * p[0].shape[1])
    return prem(flat[n][0])

def still_alive(f, C, img, x, g, h, t, sway=1.0, alpha=1.0):  # a drawn group that breathes and sways from its feet
    k = h / img.shape[0]
    blit(f, C @ M(x, g, img.shape[1] / 2, img.shape[0], 1.1 * sway * math.sin(t * 2.1), k, k * (1 + .014 * math.sin(t * 3.1))), img, alpha)

def crowd(f, C, t, g, h, x=960, which='crowd_row_a', phase=0.0, shade=1.0, wave=0.0, flip=False):
    img = sheetimg(which, 0)
    if shade < 1: img = img * np.float32((shade, shade, shade, 1))
    k = h / img.shape[0]; w = int(img.shape[1] * k); hh = int(h)
    small = cv2.copyMakeBorder(cv2.resize(img, (w, hh), interpolation=cv2.INTER_AREA), 24, 24, 0, 0, cv2.BORDER_CONSTANT)
    xx, yy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(hh + 48, dtype=np.float32))
    for i in range(-2, 3):
        cx = x + i * w * .98
        if cx + w / 2 < -100 or cx - w / 2 > W + 100: continue
        r = np.random.default_rng(int(phase * 10) * 31 + i + 7)  # ten people: own speed, phase and height
        amp, sp, ph = r.uniform(.015, .04, 10) * h, r.uniform(1.8, 4.2, 10), r.uniform(0, TAU, 10)
        dy = np.interp(np.arange(w), (np.arange(10) + .5) * w / 10, amp * np.sin(t * sp + ph)).astype(np.float32)
        row = cv2.remap(small, xx, yy - np.clip(dy, -22, 22)[None, :], cv2.INTER_LINEAR)
        hop = -30 * max(0, math.sin(math.pi * clamp((wave - (cx / W) * .5) * 2)))
        blit(f, C @ M(cx, g + hop, w / 2, hh + 24, 0, -1 if (flip ^ (i % 2 == 0)) else 1, 1), row)

def chain(f, C, t, members, g=1010, wave=None, band_on=0):
    """members = [(name, x, s, facekeys)] left to right; neighbours really hold hands."""
    qs = []
    for i, m in enumerate(members):
        name, x, s, fc = m
        q = K(x, g, s)
        if fc is not None:
            if name == 'khttaf': q.update(fc)
            else: q.update(face(t, *fc))
        if name == 'khttaf': q['band'] = True
        if wave is not None: q['lean'] += 13 * max(0, math.sin(math.pi * clamp((t - wave - i * .04) * 1.6)))
        alive(q, t, i * 1.7)
        qs.append(q)
    held = []
    for i in range(len(qs) - 1):
        P_, ha, hb = clasp(members[i][0], qs[i], members[i + 1][0], qs[i + 1])
        held.append((i, ha))
    shift = members[band_on][1] - qs[band_on]['x']  # keep the anchor where it was placed
    for q in qs:
        q['x'] += shift
        for j in (0, 1):
            if q[f'r{j}'] is not None: q[f'r{j}'] = q[f'r{j}'] + (shift, 0)
    for m, q in zip(members, qs): actor(f, C, m[0], q)
    for i, ha in held: actor(f, C, members[i][0], qs[i], only_hand=ha)
    return qs

@functools.lru_cache(maxsize=None)
def meteor_bits():
    flat = [p for r in pieces(key_dist(f'{D}/gen/prop_meteor.png')) for p in r]
    flat.sort(key=lambda p: -p[0].shape[0])
    return [prem(p[0]) for p in flat]

def rock(f, C, t, x, y, h, spin=8):
    img = meteor_bits()[0]
    glow(f, C, x, y, h * .95, (30, 120, 255), .65 + .1 * math.sin(t * 13))
    for i in range(16):  # flame tail
        u = (t * 1.6 + i / 16) % 1
        glow(f, C, x + h * (.25 + .9 * u), y - h * (.18 + .55 * u) + 10 * math.sin(i + t * 8), h * .22 * (1 - u) + 12, (60, 140 + 90 * (1 - u), 255), (1 - u) * .7)
    k = h / img.shape[0]
    blit(f, C @ M(x, y, img.shape[1] / 2, img.shape[0] / 2, spin * t, k), img)

def pebbles(f, C, u, n=70, seed=4):  # the meteor comes down as hail
    bits = meteor_bits()[1:]; r = np.random.default_rng(seed)
    for i in range(n):
        x0, vx, d0, sz = r.uniform(-100, 2020), r.uniform(-60, 60), r.uniform(0, 1.6), r.uniform(18, 55)
        a = u - d0
        if a < 0: continue
        fall = -80 + 420 * a + 700 * a * a
        g = r.uniform(880, 1060)
        if fall > g: fall = g - abs(math.sin(min(a, 3) * 9)) * 40 * max(0, 1.2 - (a - .9))
        img = bits[i % len(bits)]
        blit(f, C @ M(x0 + vx * a, fall, img.shape[1] / 2, img.shape[0] / 2, 200 * min(a, 1.4) + i * 40, sz / img.shape[0]), img)

def wrist_pos(q, i=1):
    return world(skeleton('khttaf', q), f'W{i}')

def small_band(f, C, q, t, value='24:00:00', pulse=True):
    w = wrist_pos(q)
    glow(f, C, w[0], w[1], 70 + 14 * math.sin(t * 9) * pulse, (255, 230, 60), .55)

def screen(f, C, t, x, y, w, i, face_i):  # a lit window with a television and a newsreader
    h = w * .72
    rect(f, C, x - w / 2 - 12, y - h / 2 - 12, x + w / 2 + 12, y + h / 2 + 12, (40, 50, 70))
    rect(f, C, x - w / 2, y - h / 2, x + w / 2, y + h / 2, (150 + int(40 * math.sin(t * 9 + i)), 90, 50), 3)
    img = other_head(['buhamad', 'teacher', 'mom', 'nora'][face_i % 4], [0, 1, 2, 3][face_i % 4] if face_i % 4 != 1 else 1, (t + i) % 2.1 < .12)
    k = h * .72 / img.shape[0]
    blit(f, C @ M(x, y + h / 2 - 6 + 3 * math.sin(t * 11 + i), img.shape[1] / 2, img.shape[0], 2 * math.sin(t * 5 + i), k), img)
    rect(f, C, x - w / 2, y + h * .3, x + w / 2, y + h / 2, (50, 50, 220), 0)
    for k_ in range(6):
        xx = x - w / 2 + ((t * 120 + k_ * w / 6) % (w - 20))
        rect(f, C, xx, y + h * .37, xx + 16, y + h * .43, (245, 245, 245), 0)

def paper(f, C, x, y, w, h, col=(244, 250, 252), tilt=0.0):
    _sheet(f, C, x, y, w, h, col, tilt)
    if min(w, h) < 20: return
    A = C @ M(x, y, 0, 0, tilt)
    step = max(14, h / 11)
    for k in range(1, int(h / step)):
        yy = -h / 2 + k * step
        cv2.line(f, *[tuple(int(v) for v in (A @ (xx, yy, 1))[:2]) for xx in (-w * .46, w * .46)], (225, 205, 180), max(1, int(3 * C[0, 0])), cv2.LINE_AA)
    cv2.line(f, *[tuple(int(v) for v in (A @ (w * .38, yy, 1))[:2]) for yy in (-h * .47, h * .47)], (140, 140, 235), max(1, int(3 * C[0, 0])), cv2.LINE_AA)

def _sheet(f, C, x, y, w, h, col=(244, 250, 252), tilt=0.0):
    a = math.radians(tilt); c, s = math.cos(a), math.sin(a)
    poly(f, C, [(x + dx * c - dy * s, y + dx * s + dy * c) for dx, dy in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))], col, ew=6)

def crayon(f, C, pts, col, u=1.0, w=9):  # a child's line drawn on as u goes 0..1
    pts = np.float32(pts); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); L = seg.sum() * clamp(u)
    out = [pts[0]]
    for a, b, l in zip(pts[:-1], pts[1:], seg):
        if L <= 0: break
        out.append(a + (b - a) * min(1, L / max(l, 1e-3))); L -= l
    if len(out) > 1:
        cv2.polylines(f, [np.int32([(C @ (x, y, 1))[:2] for x, y in out])], False, col, max(1, int(w * C[0, 0])), cv2.LINE_AA)

def circle_pts(x, y, r, n=28, a0=0.0):
    return [(x + r * math.cos(a0 + i * TAU / n), y + r * math.sin(a0 + i * TAU / n)) for i in range(n + 1)]

def hologram_num(f, C, t, value, x, y, k=1.0):
    counter(f, C, t, value, x, y, k, False)
