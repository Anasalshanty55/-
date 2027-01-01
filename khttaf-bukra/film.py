# «ضربة اليوم توصل بكرة» 20 s sample: ChatGPT draws characters and places, this code moves them.
# usage: film.py stills out.jpg T.. | film.py render out.mp4 [mix.wav]
import sys, os, math, subprocess, functools, numpy as np, cv2
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
cv2.setNumThreads(0)  # forked render workers hang if OpenCV already has a thread pool
W, H, FPS, DUR = 1920, 1080, 60, 20.0
TAU = 2 * math.pi
T_HIT1, T_B, T_C, T_HIT2, T_D = 1.08, 3.2, 7.75, 13.3, 15.1

clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
span = lambda t, a, b: clamp((t - a) / (b - a))
io = lambda u: u * u * (3 - 2 * u)
lerp = lambda a, b, u: a + (b - a) * u
EASE = dict(io=io, in_=lambda u: u * u * u, out=lambda u: 1 - (1 - u) ** 3,
            back=lambda u: 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, lin=lambda u: u)


def kf(t, *keys):  # (time, value[, ease into it])
    if t <= keys[0][0]:
        return keys[0][1]
    for a, b in zip(keys, keys[1:]):
        if t < b[0]:
            return lerp(a[1], b[1], EASE[b[2] if len(b) > 2 else 'io']((t - a[0]) / (b[0] - a[0])))
    return keys[-1][1]


def spring(t, t0, amp, f=5.0, damp=6.0):  # settle after an event
    u = t - t0
    return amp * math.exp(-damp * u) * math.sin(TAU * f * u) if u > 0 else 0.0


# ---------- images ----------
def prem(a):
    a = a.astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255
    return a


def key(path):  # flat green -> alpha, with spill removed
    c = cv2.imread(path).astype(np.float32)
    b, g, r = c[..., 0], c[..., 1], c[..., 2]
    ex = g - np.maximum(r, b)
    al = np.clip((120 - ex) / 90, 0, 1)
    al = cv2.erode(al, np.ones((2, 2), np.uint8))
    c[..., 1] = np.where(ex > 0, np.maximum(r, b), g)
    return np.dstack([c, al * 255]).astype(np.uint8)


def components(img, minarea=4000):
    n, lab, st, ce = cv2.connectedComponentsWithStats((img[..., 3] > 60).astype(np.uint8), 8)
    out = []
    for i in range(1, n):
        if st[i, 4] < minarea:
            continue
        x, y, w, h = st[i, :4]
        m = cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8))
        s = img.copy()
        s[..., 3] *= m
        out.append((ce[i], s[y - 3:y + h + 3, x - 3:x + w + 3].copy(), np.array((x - 3, y - 3.0))))
    return out


def plate(name):
    im = cv2.imread(f'{D}/gen/{name}.png')
    return cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)


PL = {n: plate(n) for n in ('street', 'class', 'roof')}
PL['street_blur'] = cv2.GaussianBlur(PL['street'], (0, 0), 9)
PL['class_blur'] = cv2.GaussianBlur(PL['class'], (0, 0), 2.2)

parts = components(key(f'{D}/gen/parts.png'))
assert len(parts) == 6, len(parts)
top = sorted([p for p in parts if p[0][1] < 500], key=lambda p: p[0][0])
bot = sorted([p for p in parts if p[0][1] >= 500], key=lambda p: p[0][0])
HEAD, TORSO = top
ARM_L, ARM_R, LEG_L, LEG_R = bot
piv = lambda part, xy: np.array(xy, float) - part[2]
P_HEAD = piv(HEAD, (445, 355))
P_TORSO = piv(TORSO, (1068, 410))
P_ARM_L, P_ARM_R = piv(ARM_L, (200, 565)), piv(ARM_R, (542, 565))
P_LEG_L, P_LEG_R = piv(LEG_L, (920, 548)), piv(LEG_R, (1266, 548))
HC = piv(HEAD, (445, 237))  # head centre


def band(arm, p):  # the glowing wristband, drawn once on the right arm at the cuff
    o = arm.copy()
    cols = np.nonzero(o[int(848 - p[2][1]), :, 3] > 100)[0]
    x0, x1 = cols.min() + 3, cols.max() - 3
    y = int(846 - p[2][1])
    mask = o[..., 3].copy()
    cv2.rectangle(o, (x0, y - 16), (x1, y + 16), (48, 36, 30, 255), -1)
    cv2.line(o, (x0, y - 8), (x1, y - 8), (255, 240, 90, 255), 5, cv2.LINE_AA)
    cv2.line(o, (x0, y + 9), (x1, y + 9), (255, 240, 90, 255), 4, cv2.LINE_AA)
    o[..., 3] = mask
    return o


S_ARM_L, S_ARM_R = prem(ARM_L[1]), prem(band(ARM_R[1], ARM_R))
S_TORSO, S_LEG_L, S_LEG_R = prem(TORSO[1]), prem(LEG_L[1]), prem(LEG_R[1])


@functools.lru_cache(maxsize=512)
def head_img(eye, rx, ry, slant, lx, ly, mouth, mo):
    o = HEAD[1].copy()
    cx, cy = HC[0] + lx, HC[1] + ly
    white, red, A = (255, 255, 255, 255), (86, 78, 240, 255), cv2.LINE_AA
    sh = 16
    def pt(x, y):
        return (int(x * 16), int(y * 16))
    for s in (-1, 1):
        x = cx + s * 50
        if eye == 'open':
            e = cv2.ellipse2Poly((int(x), int(cy)), (rx, ry), 0, 0, 360, 6).astype(float)
            if slant:  # +worried (inner corner up), -determined
                lim = cy - ry * .35 + (e[:, 0] - x) * s * slant / 100
                e[:, 1] = np.maximum(e[:, 1], lim)
            cv2.fillPoly(o, [np.int32(e * 16)], white, A, 4)
        elif eye == 'happy':
            cv2.ellipse(o, pt(x, cy + 8), pt(30, 26), 0, 195, 345, white, 13, A, 4)
        else:  # blink
            cv2.ellipse(o, pt(x, cy + 2), pt(26, 8), 0, 10, 170, white, 8, A, 4)
    my = HC[1] + 66 + ly * .6
    mx = cx
    if mouth == 'smile':
        cv2.ellipse(o, pt(mx, my - 8), pt(20, 13), 0, 20, 160, red, 7, A, 4)
    elif mouth == 'laugh':
        cv2.ellipse(o, pt(mx, my - 6), pt(34, 8 + 30 * mo / 10), 0, 0, 180, red, -1, A, 4)
    elif mouth == 'o':
        cv2.ellipse(o, pt(mx, my + 6), pt(11 + mo, 12 + 1.8 * mo), 0, 0, 360, red, -1, A, 4)
    elif mouth == 'flat':
        cv2.line(o, (int(mx - 14), int(my)), (int(mx + 14), int(my)), red, 7, A)
    o[..., 3] = HEAD[1][..., 3]
    return prem(o)


# ---------- compositing ----------
def M(wx, wy, px, py, deg=0.0, sx=1.0, sy=None):  # image pivot (px,py) -> (wx,wy); +deg swings a hanging limb right
    sy = sx if sy is None else sy
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    A = np.array([[c * sx, s * sy, 0], [-s * sx, c * sy, 0], [0, 0, 1.]])
    A[:2, 2] = (wx, wy) - A[:2, :2] @ (px, py)
    return A


def bbox(img, A, pad=2):
    h, w = img.shape[:2]
    q = A[:2] @ np.array([[0, w, 0, w], [0, 0, h, h], [1, 1, 1, 1]])
    return (max(0, int(q[0].min()) - pad), max(0, int(q[1].min()) - pad),
            min(W, int(q[0].max()) + pad), min(H, int(q[1].max()) + pad))


def blit(f, A, img, alpha=1.0, add=False):  # premultiplied BGRA float over a BGR frame
    x0, y0, x1, y1 = bbox(img, A)
    if x1 <= x0 or y1 <= y0:
        return
    m = A[:2].copy()
    m[:, 2] -= (x0, y0)
    o = cv2.warpAffine(img, m, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR) * alpha
    d = f[y0:y1, x0:x1]
    d[:] = np.clip(d * (1 - (0 if add else o[..., 3:] / 255)) + o[..., :3], 0, 255)


def cam(cx=960, cy=540, z=1.0, sx=0.0, sy=0.0, rot=0.0):
    hw, hh = 960 / z, 540 / z
    cx, cy = clamp(cx, hw, W - hw), clamp(cy, hh, H - hh)  # never show past the plate
    A = M(960 + sx, 540 + sy, cx, cy, rot, z)
    return A


def background(name, C):
    return cv2.warpAffine(PL[name], C[:2], (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).astype(np.float32)


def shadow(f, C, x, y, rx, a):
    p = C @ (x, y, 1)
    r = rx * C[0, 0]
    ry = r * .17
    x0, y0, x1, y1 = int(max(0, p[0] - r * 1.3)), int(max(0, p[1] - ry * 2)), int(min(W, p[0] + r * 1.3)), int(min(H, p[1] + ry * 2))
    if x1 <= x0 or y1 <= y0 or r < 2:
        return
    m = np.zeros((y1 - y0, x1 - x0), np.float32)
    cv2.ellipse(m, (int(p[0] - x0), int(p[1] - y0)), (int(r), max(1, int(ry))), 0, 0, 360, float(a), -1, cv2.LINE_AA)
    m = cv2.GaussianBlur(m, (0, 0), max(1.0, ry * .3))
    f[y0:y1, x0:x1] *= 1 - m[..., None]


# ---------- the hero ----------
def pose(**kw):
    d = dict(x=960.0, g=980.0, s=.68, lift=0.0, rot=0.0, lean=0.0, sq=1.0, aL=8.0, aR=8.0, lL=0.0, lR=0.0, head=0.0, hx=0.0, hy=0.0,
             eye='open', rx=27, ry=38, slant=0, lx=0.0, ly=0.0, mouth='smile', mo=0, legs=True, shadow=True,
             tint=(1, 1, 1), rim=None, front=False)
    d.update(kw)
    return d


def alive(q, t, seed=0.0, amp=1.0):  # breathing, sway, blink: never a frozen frame
    q['sq'] *= 1 + .012 * amp * math.sin(TAU * t * .9 + seed)
    q['head'] += 3.0 * amp * math.sin(TAU * t * .43 + seed)
    q['aL'] += 4 * amp * math.sin(TAU * t * .6 + seed)
    q['aR'] += 4 * amp * math.sin(TAU * t * .6 + seed + 1)
    q['lean'] += 1.3 * amp * math.sin(TAU * t * .37 + seed)
    if q['eye'] == 'open' and (t + seed) % 2.2 < .11:
        q['eye'] = 'blink'
    return q


def hero(f, C, q):
    s = q['s']
    G = M(q['x'], q['g'] - q['lift'], 0, 0, 0, s / math.sqrt(q['sq']), s * q['sq'])
    if q['rot']:
        R = M(0, -450, 0, -450, -q['rot'])
        G = G @ R
    hip = np.array((0.0, -338.0))
    c, sn = math.cos(math.radians(q['lean'])), math.sin(math.radians(q['lean']))
    on = lambda x, y: hip + (x * c - y * sn, x * sn + y * c)
    L = []
    if q['legs']:
        L.append((S_LEG_L, M(hip[0] - 48, hip[1] - 22, *P_LEG_L, -q['lL'], .82)))
        L.append((S_LEG_R, M(hip[0] + 48, hip[1] - 22, *P_LEG_R, q['lR'], .82)))
    torso = (S_TORSO, M(*on(0, 0), *P_TORSO, -q['lean'], .72))
    shl, shr, neck = on(-78, -198), on(74, -198), on(6, -246)
    head = head_img(q['eye'], int(q['rx']), int(q['ry']), int(q['slant'] / 5) * 5, int(q['lx']), int(q['ly']), q['mouth'], int(q['mo']))
    headA = (head, M(neck[0] + q['hx'], neck[1] + q['hy'], *P_HEAD, -(q['lean'] * .4 + q['head']), 1.16))
    armL = (S_ARM_L, M(*shl, *P_ARM_L, -q['aL'], .74))
    armR = (S_ARM_R, M(*shr, *P_ARM_R, q['aR'], .74))
    L += [torso, headA, armL, armR]
    if q['shadow']:
        k = clamp(1 - q['lift'] / 420)
        shadow(f, C, q['x'], q['g'] + 4, 190 * s * (.5 + .5 * k), .5 * k)
    T = [(img, C @ G @ A) for img, A in L]
    boxes = [bbox(img, A, 24) for img, A in T]
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    if x1 <= x0 or y1 <= y0:
        return
    lay = np.zeros((y1 - y0, x1 - x0, 4), np.float32)
    for img, A in T:
        a0, b0, a1, b1 = bbox(img, A)
        if a1 <= a0 or b1 <= b0:
            continue
        m = A[:2].copy()
        m[:, 2] -= (a0, b0)
        o = cv2.warpAffine(img, m, (a1 - a0, b1 - b0), flags=cv2.INTER_LINEAR)
        d = lay[b0 - y0:b1 - y0, a0 - x0:a1 - x0]
        d[:] = o + d * (1 - o[..., 3:] / 255)
    al = lay[..., 3] / 255
    d = f[y0:y1, x0:x1]
    # thin pale rim so the black head reads on any wall
    k = max(3, int(4.5 * s * C[0, 0]) | 1)
    glow = cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    ring = np.clip(glow - al, 0, 1)[..., None]
    d[:] = d * (1 - ring * .85) + np.float32((245, 238, 232)) * ring * .85
    rgb = lay[..., :3] * np.float32(q['tint'])
    if q['rim'] is not None:
        off = int(14 * s * C[0, 0]) + 2
        sh = cv2.warpAffine(al, np.float32([[1, 0, -off], [0, 1, off * .6]]), (al.shape[1], al.shape[0]))
        edge = np.clip(al - sh, 0, 1)
        edge = cv2.GaussianBlur(edge, (0, 0), 2) * al
        rgb = rgb + np.float32(q['rim']) * edge[..., None]
    d[:] = np.clip(d * (1 - al[..., None]) + rgb, 0, 255)


# ---------- text ----------
FONT = f'{D}/img/Lalezar.ttf'


@functools.lru_cache(maxsize=256)
def text(s, size, fill=(255, 255, 255), stroke=(20, 14, 40), sw=10, extrude=0, ecol=(90, 40, 10), glow=None, direction='rtl'):
    font = ImageFont.truetype(FONT, size)
    d0 = ImageDraw.Draw(Image.new('RGBA', (4, 4)))
    x0, y0, x1, y1 = d0.textbbox((0, 0), s, font=font, stroke_width=sw, direction=direction)
    pad = 30
    im = Image.new('RGBA', (x1 - x0 + pad * 2, y1 - y0 + pad * 2 + extrude), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    at = (pad - x0, pad - y0)
    for e in range(extrude, 0, -1):
        d.text((at[0], at[1] + e), s, font=font, fill=ecol, stroke_width=sw, stroke_fill=ecol, direction=direction)
    d.text(at, s, font=font, fill=fill, stroke_width=sw, stroke_fill=stroke, direction=direction)
    a = np.array(im)[..., [2, 1, 0, 3]]
    out = prem(a)
    if glow:
        g = cv2.GaussianBlur(out[..., 3], (0, 0), 14)
        g = np.clip(g * 1.6, 0, 255)
        under = np.dstack([g * (glow[i] / 255) for i in (2, 1, 0)] + [g * .8])
        out = out + under * (1 - out[..., 3:] / 255)
    return out.astype(np.float32)


def place(f, img, x, y, k=1.0, deg=0.0, alpha=1.0, sy=None):  # centred sprite in screen space
    blit(f, M(x, y, img.shape[1] / 2, img.shape[0] / 2, deg, k, sy), img, alpha)


def slam(f, t, s, x, y, size, **kw):
    if t < 0:
        return
    k = kf(t, (0, 1.4), (.16, .93, 'in_'), (.3, 1.05), (.42, 1.0))
    place(f, text(s, size, **kw), x, y + math.sin(t * 5) * 4, k, -4 + spring(t, .16, 5, 4), min(1, t / .08))


def clock_panel(f, t, value, x, y, k=1.0, red=False, alpha=1.0):  # floating hologram countdown
    col = (255, 90, 80) if red else (60, 235, 255)
    img = text(value, 130, fill=(255, 255, 255), stroke=(8, 30, 55) if not red else (60, 6, 10), sw=8, glow=col, direction='ltr')
    w, h = 520, 190
    pan = np.zeros((h, w, 4), np.uint8)
    bgr = col[::-1]
    cv2.rectangle(pan, (8, 8), (w - 9, h - 9), (60, 30, 12, 215) if not red else (18, 10, 66, 215), -1)
    for yy in range(14, h - 12, 9):
        cv2.line(pan, (12, yy + int(t * 30) % 9), (w - 12, yy + int(t * 30) % 9), (*bgr, 225), 1)
    cv2.rectangle(pan, (8, 8), (w - 9, h - 9), (*bgr, 255), 6, cv2.LINE_AA)
    pulse = 1 + .025 * math.sin(t * TAU * 2)
    place(f, prem(pan), x, y, k * pulse, 0, alpha)
    place(f, img, x, y + 4, k * pulse, 0, alpha)


# ---------- props: the piano ----------
def make_piano():
    S = 2
    im = Image.new('RGBA', (660 * S, 470 * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = lambda *p: [(x * S, y * S) for x, y in p]
    ink, wood, dark, hi, gold = (26, 10, 24, 255), (128, 36, 52, 255), (84, 20, 38, 255), (196, 88, 92, 255), (240, 186, 70, 255)

    def poly(pts, fill, w=9):
        d.polygon(P(*pts), fill=fill)
        d.line(P(*pts, pts[0], pts[1]), fill=ink, width=w * S, joint='curve')

    def curve(p0, p1, p2, n=20):
        return [tuple((1 - u) ** 2 * np.array(p0) + 2 * u * (1 - u) * np.array(p1) + u * u * np.array(p2)) for u in np.linspace(0, 1, n)]
    for x, top in ((95, 300), (355, 315), (560, 290)):  # legs
        poly([(x - 24, top), (x + 24, top), (x + 14, 445), (x - 14, 445)], dark)
        d.ellipse(P((x - 18, 436), (x + 18, 466)), fill=gold, outline=ink, width=6 * S)
    lid = [(150, 190)] + curve((170, 60), (390, -40), (520, 60)) + curve((520, 60), (660, 120), (625, 215))
    poly(lid, dark)
    poly([(190, 180)] + curve((205, 85), (380, 10), (505, 82)) + curve((505, 82), (610, 130), (590, 200)), hi, 5)
    d.line(P((430, 225), (500, 70)), fill=gold, width=9 * S)  # prop stick
    body = [(40, 200), (400, 195)] + curve((520, 185), (650, 190), (635, 260)) + curve((625, 300), (610, 345), (520, 335)) + [(380, 345), (40, 335)]
    poly(body, wood)
    d.line(P((60, 213), (390, 210)), fill=hi, width=9 * S)
    d.line(P((60, 318), (500, 322)), fill=dark, width=14 * S)
    poly([(20, 250), (330, 250), (330, 300), (20, 300)], (252, 248, 236, 255), 8)  # keys
    for i in range(1, 15):
        x = 20 + i * 310 / 15
        d.line(P((x, 252), (x, 298)), fill=(90, 80, 90, 255), width=2 * S)
        if i % 7 not in (3, 0):
            d.rectangle(P((x - 6, 252), (x + 6, 280)), fill=ink)
    d.line(P((420, 240), (580, 232)), fill=(255, 255, 255, 120), width=12 * S)
    im = im.resize((660, 470), Image.LANCZOS)
    return prem(np.array(im)[..., [2, 1, 0, 3]])


PIANO = make_piano()


def shatter(img, n, seed):  # Voronoi pieces: (sprite, centre)
    r = np.random.default_rng(seed)
    ys, xs = np.nonzero(img[..., 3] > 20)
    idx = r.choice(len(xs), n, replace=False)
    seeds = np.c_[xs[idx], ys[idx]].astype(np.float32)
    yy, xx = np.mgrid[0:img.shape[0], 0:img.shape[1]].astype(np.float32)
    lab = np.argmin((xx[None] - seeds[:, 0, None, None]) ** 2 + (yy[None] - seeds[:, 1, None, None]) ** 2, axis=0)
    out = []
    for i in range(n):
        m = (lab == i) & (img[..., 3] > 20)
        if m.sum() < 300:
            continue
        y, x = np.nonzero(m)
        s = img[y.min():y.max() + 1, x.min():x.max() + 1] * m[y.min():y.max() + 1, x.min():x.max() + 1, None]
        out.append((s.astype(np.float32), np.array(((x.min() + x.max()) / 2, (y.min() + y.max()) / 2))))
    return out


PIECES = shatter(PIANO, 17, 4)
PK, PX, PY = .82, 960.0, 290.0  # piano scale and centre at impact


def sim(pos, vel, ang, spin, floor, dur, g=2600):  # bouncing debris, sampled at FPS
    out = []
    x, y = pos
    vx, vy = vel
    dt = 1 / FPS
    for _ in range(int(dur * FPS) + 2):
        out.append((x, y, ang))
        vy += g * dt
        x += vx * dt
        y += vy * dt
        ang += spin * dt
        if y > floor and vy > 0:
            y = floor
            vy *= -.32
            vx *= .6
            spin *= .45
            if abs(vy) < 90:
                vy = 0
    return out


def debris():
    r = np.random.default_rng(2)
    out = []
    for spr, c in PIECES:
        pos = (PX + (c[0] - 330) * PK, PY + (c[1] - 235) * PK)
        side = 1 if pos[0] >= PX else -1
        vel = (side * r.uniform(280, 900), r.uniform(-1000, -150))
        out.append((spr, sim(pos, vel, 0, r.uniform(-260, 260), r.uniform(935, 1045), 3.0)))
    return out


DEBRIS = debris()


def note_sprite(col):
    a = np.zeros((90, 70, 4), np.uint8)
    for c, t, grow in (((30, 14, 30, 255), 14, 7), ((*col, 255), 7, 0)):
        cv2.ellipse(a, (24, 66), (17 + grow, 12 + grow), -20, 0, 360, c, -1, cv2.LINE_AA)
        cv2.line(a, (39, 64), (39, 12), c, t, cv2.LINE_AA)
        cv2.line(a, (39, 12), (58, 30), c, t, cv2.LINE_AA)
    return prem(a)


NOTES = [note_sprite(c) for c in ((70, 215, 255), (150, 110, 255), (255, 200, 80), (255, 255, 255))]


def paper_sprite():
    a = np.zeros((90, 70, 4), np.uint8)
    cv2.rectangle(a, (3, 3), (66, 86), (244, 248, 252, 255), -1)
    cv2.rectangle(a, (3, 3), (66, 86), (80, 60, 60, 255), 3)
    for y in range(20, 78, 12):
        cv2.line(a, (12, y), (57, y), (190, 150, 120, 255), 2)
    return prem(a)


PAPER = paper_sprite()


def dot(f, C, x, y, r, col, a):  # soft particle
    p = C @ (x, y, 1)
    r = max(1.0, r * C[0, 0])
    n = int(r * 2 + 4)
    x0, y0 = int(p[0] - n / 2), int(p[1] - n / 2)
    if x0 < 0 or y0 < 0 or x0 + n > W or y0 + n > H:
        return
    m = np.zeros((n, n), np.float32)
    cv2.circle(m, (n // 2, n // 2), int(r), float(a), -1, cv2.LINE_AA)
    m = cv2.GaussianBlur(m, (0, 0), r * .25 + .5)[..., None]
    f[y0:y0 + n, x0:x0 + n] = f[y0:y0 + n, x0:x0 + n] * (1 - m) + np.float32(col) * m


def motes(f, C, t, n, col, r0, vy, seed, par=1.35, a=.6):  # drifting foreground life with parallax
    r = np.random.default_rng(seed)
    P = C.copy()
    P[0, 2] = (C[0, 2] - 960 * (1 - C[0, 0])) * par + 960 * (1 - C[0, 0])
    for _ in range(n):
        x, y, s, ph = r.uniform(0, W), r.uniform(0, H), r.uniform(.4, 1.6), r.uniform(0, TAU)
        dot(f, P, x + math.sin(t * .9 + ph) * 40 + t * 12, (y + t * vy * s) % H, r0 * s, col, a)


def ring(f, x, y, u, rx, col=(255, 255, 255)):
    if not 0 < u < 1:
        return
    o = f.copy()
    k = EASE['out'](u)
    cv2.ellipse(o, (int(x), int(y)), (int(rx * k) + 8, int(rx * .45 * k) + 4), 0, 0, 360, col, int(30 * (1 - u)) + 2, cv2.LINE_AA)
    f[:] = lerp(f, o, 1 - u)


def speed_lines(f, x, y, a, seed):
    if a <= 0:
        return
    r = np.random.default_rng(seed)
    m = np.zeros((H // 2, W // 2), np.float32)
    for _ in range(70):
        th = r.uniform(0, TAU)
        r0 = r.uniform(280, 420)
        d = np.array((math.cos(th), math.sin(th)))
        p = np.array((x / 2, y / 2))
        w = r.uniform(3, 11)
        n = np.array((-d[1], d[0]))
        cv2.fillPoly(m, [np.int32([p + d * r0, p + d * 1400 + n * w, p + d * 1400 - n * w])], float(a), cv2.LINE_AA)
    m = cv2.resize(m, (W, H))[..., None]
    f[:] = f * (1 - m) + 255 * m


def dust(f, C, t, t0, x, y, n=26, spread=520, seed=3, col=(215, 228, 240)):
    u = t - t0
    if not 0 < u < 1.3:
        return
    r = np.random.default_rng(seed)
    for i in range(n):
        side = 1 if i % 2 else -1
        d = r.uniform(.2, 1) * spread
        k = EASE['out'](clamp(u / .8))
        dot(f, C, x + side * d * k, y - r.uniform(0, 70) * k - 20 * u, r.uniform(22, 60) * (.4 + k), col, .8 * (1 - u / 1.3))


# ---------- scene A: sunny street ----------
def scene_street(t):
    hit = t - T_HIT1
    sh = 30 * math.exp(-5 * hit) if hit > 0 else 0
    z = kf(t, (0, 1.06), (T_HIT1, 1.1), (1.25, 1.02, 'out'), (2.25, 1.09))
    cx, cy = kf(t, (0, 960), (2.25, 960)), kf(t, (0, 470), (T_HIT1, 570), (2.25, 590))
    if t >= 2.3:  # punch in on the laugh
        z = kf(t, (2.3, 1.62), (T_B, 1.8, 'lin'))
        cx, cy = 960, 640
    C = cam(cx, cy, z, sh * math.sin(t * 91), sh * math.cos(t * 77))
    f = background('street', C)
    q = pose(x=960, g=1000, s=.62, tint=(.98, 1, 1.02))
    if hit < 0:  # strolling on the spot, whistling, then the shadow makes him look up
        u = span(t, .45, .75)
        bob = abs(math.sin(TAU * t * 1.7))
        q.update(lift=14 * bob * (1 - u), lL=16 * math.sin(TAU * t * 1.7) * (1 - u), lR=16 * math.sin(TAU * t * 1.7) * (1 - u),
                 aL=10 + 30 * math.sin(TAU * t * 1.7) * (1 - u) + 30 * u, aR=10 - 30 * math.sin(TAU * t * 1.7) * (1 - u) + 30 * u,
                 mouth='o' if t > .55 else 'smile', mo=int(8 * u), ly=-34 * u, hy=-14 * u, rx=int(27 + 9 * u), ry=int(38 + 10 * u),
                 head=-7 * u, sq=1 + .03 * u)
    else:
        laugh = span(t, 1.55, 1.75)
        hop = abs(math.sin(TAU * (t - 1.6) * 2.6)) if t > 1.6 else 0
        q.update(sq=1 - .26 * math.exp(-9 * hit) * math.cos(TAU * 3.4 * hit), eye='blink' if hit < .45 else 'open', mouth='flat',
                 aL=30 * math.exp(-4 * hit) + 10, aR=30 * math.exp(-4 * hit) + 10)
        if t > 1.55:
            q.update(eye='happy', mouth='laugh', mo=int(5 + 5 * hop), lift=22 * hop * laugh, head=7 * math.sin(TAU * t * 2.6) * laugh,
                     aL=lerp(10, 34, laugh) + 8 * math.sin(TAU * t * 5.2), aR=lerp(10, 150, EASE['back'](span(t, 1.6, 2.0))) + 14 * math.sin(TAU * t * 2.6),
                     sq=1 + .035 * math.sin(TAU * t * 5.2))
    alive(q, t, .4)
    for spr, path in DEBRIS if hit >= 0 else []:
        x, y, a = path[min(int(hit * FPS), len(path) - 1)]
        if y < 975:  # pieces behind him
            blit(f, C @ M(x, y, spr.shape[1] / 2, spr.shape[0] / 2, a, PK), spr)
    if hit < 0:
        u = t / T_HIT1
        shadow(f, C, 960, 1004, 90 + 300 * u * u, .2 + .35 * u)
    hero(f, C, q)
    if hit < 0:  # falling piano: visible from the first frame, accelerating
        u = t / T_HIT1
        y = lerp(150, PY, u * u * .75 + u * .25)
        for k in range(1, 4):  # motion streaks
            blit(f, C @ M(960, y - k * 38 * (u + .3), 330, 235, 3 * math.sin(t * 7), PK), PIANO, .14 / k)
        blit(f, C @ M(960, y, 330, 235, 3 * math.sin(t * 7) - 5 * (1 - u), PK), PIANO)
    else:
        for spr, path in DEBRIS:
            x, y, a = path[min(int(hit * FPS), len(path) - 1)]
            if y >= 975:
                blit(f, C @ M(x, y, spr.shape[1] / 2, spr.shape[0] / 2, a, PK), spr)
        r = np.random.default_rng(8)
        for i in range(12):
            vx, vy = r.uniform(-520, 520), r.uniform(-900, -300)
            x = 960 + vx * hit
            y = min(580 + vy * hit + 700 * hit * hit, 1500)
            if y < 1090:
                blit(f, C @ M(x, y, 35, 45, 40 * math.sin(hit * 5 + i), .8), NOTES[i % 4], clamp(2.1 - hit))
        dust(f, C, t, T_HIT1, 960, 990)
        dust(f, C, t, T_HIT1, 960, 510, 12, 260, 5)
        p = C @ (960, 580, 1)
        ring(f, p[0], p[1], hit / .35, 800)
    motes(f, C, t, 26, (150, 110, 255), 6, 70, 11, 1.4, .75)  # bougainvillea petals near the lens
    if t > 1.68:
        slam(f, t - 1.68, 'ولا خدش!', 1500 if t < 2.3 else 1540, 300, 170, fill=(255, 226, 60), stroke=(54, 20, 30), sw=13, extrude=16, ecol=(190, 60, 30))
    if 0 <= hit < .09:
        f[:] = lerp(f, 255, 1 - hit / .09)
    return f


# ---------- scene B: the wristband ----------
WRIST = key(f'{D}/gen/wrist.png')
_hsv = cv2.cvtColor(WRIST[..., :3], cv2.COLOR_BGR2HSV)
_m = (_hsv[..., 1] > 90) & (_hsv[..., 0] > 95) & (_hsv[..., 0] < 130) & (np.arange(1536)[None, :] < 590) & (WRIST[..., 3] > 0)
_v = np.clip(_hsv[..., 2].astype(float) * .35 + 150, 0, 238)[_m]
WRIST[..., :3][_m] = np.c_[_v + 10, _v, _v - 4]  # the hoodie has no blue stripe
WRIST = prem(WRIST)


def band_value(t):
    if t < 6.25:
        return '24:00:00'
    return f'23:59:{59 - int(t - 6.25):02d}'


def scene_band(t):
    if t < 4.45:  # he stops laughing, feels it, lifts his wrist
        C = cam(960, kf(t, (T_B, 620), (4.45, 600)), kf(t, (T_B, 1.85), (4.45, 2.05, 'lin')))
        f = background('street_blur', C)
        u = EASE['back'](span(t, 3.5, 4.1))
        look = io(span(t, 3.75, 4.15))
        q = pose(x=960, g=985, aR=lerp(12, 112, u), aL=14, eye='happy' if t < 3.5 else 'open', mouth='laugh' if t < 3.5 else 'o', mo=3,
                 lx=34 * look, ly=16 * look, head=9 * look, lean=3 * look, rx=int(27 + 7 * span(t, 4.1, 4.3)), ry=int(38 + 9 * span(t, 4.1, 4.3)))
        alive(q, t, .4)
        hero(f, C, q)
        motes(f, C, t, 18, (150, 110, 255), 7, 60, 12, 1.5, .6)
        if t > 4.05:  # the band wakes
            p = C @ (960 + 235 * .68, 985 - 600 * .68, 1)
            for k in range(3):
                ring(f, p[0], p[1], ((t - 4.05) * 2 - k * .3), 190, (255, 240, 80))
        return f
    # close-up insert
    u = t - 4.45
    push = kf(t, (4.45, 1.0), (T_C, 1.13, 'lin'))
    C = cam(960, 560, 1.15 * push)
    f = background('street_blur', C) * np.float32((.62, .45, .34))
    # his face above the wrist, reading it
    q = pose(x=430, g=1520, s=1.34, shadow=False, aL=16, aR=22, lx=30 + 6 * math.sin(t * 2), ly=20, head=8 + 2 * math.sin(t * 1.4), lean=5,
             mouth='o' if t < 6.9 else 'flat', mo=int(2 + 5 * span(t, 6.2, 6.5)), rx=int(30 + 8 * span(t, 6.2, 6.4)), ry=int(40 + 10 * span(t, 6.2, 6.4)),
             slant=int(35 * span(t, 6.9, 7.2)), hy=-10 * bumpf(t, 6.2, 6.6), tint=(1.03, .95, .86), rim=(190, 150, 20))
    alive(q, t, 1.3)
    hero(f, cam(960, 540, push), q)
    enter = EASE['back'](span(u, 0, .45))
    wx, wy = lerp(700, 1230, enter), lerp(1500, 820, enter) + 12 * math.sin(t * 2.3) + spring(t, 6.25, 22, 5, 7)
    rot = -2 + 2.5 * math.sin(t * 1.7) + spring(t, 5.05, 5)
    A = cam(960, 560, 1 + (push - 1) * 1.4) @ M(wx, wy, 800, 480, rot, .82)
    blit(f, A, WRIST)
    # glow and digits on the band screen
    on = span(t, 4.75, 4.95)
    p = A @ (800, 478, 1)
    scale = np.linalg.norm(A[:2, 0])
    g = np.zeros((H // 4, W // 4), np.float32)
    cv2.circle(g, (int(p[0] / 4), int(p[1] / 4)), int(75 * scale), float(on * (.38 + .08 * math.sin(t * 8))), -1)
    g = cv2.resize(cv2.GaussianBlur(g, (0, 0), 20), (W, H))[..., None]
    f += g * np.float32((255, 220, 40))
    if on > 0:
        digits = text(band_value(t), 72, fill=(200, 255, 255), stroke=(90, 60, 0), sw=2, glow=(40, 220, 255), direction='ltr')
        blit(f, A @ M(800, 478, digits.shape[1] / 2, digits.shape[0] / 2, 7, .86), digits, on)
    if t > 5.05:
        k = EASE['back'](span(t, 5.05, 5.4))
        clock_panel(f, t, band_value(t), 1330, 235 + 8 * math.sin(t * 2.3), 1.35 * k + spring(t, 6.25, .12, 4, 6), t >= 6.25)
    motes(f, C, t, 30, (255, 225, 90), 4, -55, 13, 1.6, .55)
    if 6.25 <= t < 6.33:
        f[:] = lerp(f, np.float32((60, 60, 255)), .35)
    return f


def bumpf(t, a, b):
    return math.sin(math.pi * span(t, a, b))


# ---------- scene C: classroom ----------
kids_sheet = key(f'{D}/gen/kids.png')
KIDS = sorted(components(kids_sheet), key=lambda p: p[0][0])
assert len(KIDS) == 4, len(KIDS)
EYES = [((150, 421), (213, 421)), ((530, 426), (595, 426)), ((927, 423), (988, 423)), ((1322, 424), (1385, 424))]
MOUTH = [(181, 458), (562, 470), (958, 458), (1354, 458)]


@functools.lru_cache(maxsize=64)
def kid(i, state):  # 0 calm, 1 blink, 2 shocked
    _, img, off = KIDS[i]
    o = img.copy()
    if state:
        for ex, ey in EYES[i]:
            x, y = int(ex - off[0]), int(ey - off[1])
            skin = o[y + 24, x].tolist()
            if state == 1:
                cv2.ellipse(o, (x, y), (17, 20), 0, 0, 360, skin, -1, cv2.LINE_AA)
                cv2.ellipse(o, (x, y), (14, 5), 0, 10, 170, (24, 20, 30, 255), 4, cv2.LINE_AA)
            else:
                cv2.circle(o, (x, y), 22, (255, 255, 255, 255), -1, cv2.LINE_AA)
                cv2.circle(o, (x, y), 22, (24, 20, 30, 255), 4, cv2.LINE_AA)
                cv2.circle(o, (x, y), 7, (24, 20, 30, 255), -1, cv2.LINE_AA)
        if state == 2:
            x, y = int(MOUTH[i][0] - off[0]), int(MOUTH[i][1] - off[1])
            skin = o[y + 17, x].tolist()
            cv2.ellipse(o, (x, y), (27, 13), 0, 0, 360, skin, -1, cv2.LINE_AA)
            cv2.ellipse(o, (x, y + 5), (15, 19), 0, 0, 360, (24, 20, 30, 255), -1, cv2.LINE_AA)
            cv2.ellipse(o, (x, y + 9), (10, 12), 0, 0, 360, (80, 80, 190, 255), -1, cv2.LINE_AA)
    return prem(o)


def draw_kid(f, C, i, x, g, k, t, shocked, look=0.0):
    img = kid(i, 2 if shocked else (1 if (t * .93 + i * .7) % 2.4 < .12 else 0))
    h, w = img.shape[:2]
    hop = 0.0
    if shocked:
        hop = 40 * bumpf(t, T_HIT2 + .05 + i * .04, T_HIT2 + .45 + i * .04)
    # bend the upper body (above the desk) without any seam
    pad = 30
    im = cv2.copyMakeBorder(img, 0, 0, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    yy, xx = np.mgrid[0:h, 0:w + 2 * pad].astype(np.float32)
    desk = h * .62
    up = np.clip((desk - yy) / desk, 0, 1) ** 1.6
    amp = 7 * math.sin(t * 2.1 + i * 1.7) + 3 * math.sin(t * 4.7 + i) + look * 26
    im = cv2.remap(im, (xx - amp * up).astype(np.float32), (yy + 3 * math.sin(t * 3 + i) * up).astype(np.float32), cv2.INTER_LINEAR)
    shadow(f, C, x, g, w * k * .5, .35)
    blit(f, C @ M(x, g - hop, w / 2 + pad, h - 6, 0, k, k * (1 + .012 * math.sin(t * 5 + i))), im)


def desk_sprite():
    _, img, off = KIDS[0]
    y0 = int(596 - off[1])
    o = img[y0:].copy()
    ref = int(66 - off[0])
    for x in range(int(70 - off[0]), int(285 - off[0])):  # wipe the classmate's hands off the tabletop
        o[:int(640 - 596), x] = o[:int(640 - 596), ref]
    return prem(o)


DESK = desk_sprite()


def chair_sprite():
    a = np.zeros((300, 300, 4), np.uint8)
    for x in (40, 238):
        cv2.rectangle(a, (x, 40), (x + 22, 290), (24, 20, 34, 255), -1)
        cv2.rectangle(a, (x + 5, 45), (x + 17, 285), (40, 100, 168, 255), -1)
    cv2.rectangle(a, (25, 15), (275, 120), (24, 20, 34, 255), -1)
    cv2.rectangle(a, (33, 23), (267, 112), (62, 140, 214, 255), -1)
    cv2.line(a, (45, 40), (255, 40), (100, 176, 238, 255), 9, cv2.LINE_AA)
    return prem(a)


CHAIR = chair_sprite()


def scene_class(t):
    hit = t - T_HIT2
    sh = 38 * math.exp(-3.5 * hit) if hit > 0 else (5 * span(t, 12.7, T_HIT2) if t > 12.7 else 0)
    # camera: wide, then closer on every count
    if t < 9.75:
        z, cx, cy = kf(t, (T_C, 1.0), (9.75, 1.09, 'lin')), 960, 600
    elif hit < 0:
        z = kf(t, (9.75, 1.38), (10.25, 1.42), (10.4, 1.5, 'out'), (11.15, 1.53), (11.3, 1.62, 'out'), (12.25, 1.66), (12.4, 1.76, 'out'), (T_HIT2, 1.86))
        cx, cy = 960, kf(t, (9.75, 650), (T_HIT2, 660))
    else:
        z = kf(t, (T_HIT2, 1.12), (13.75, 1.02, 'out'), (T_D, 1.1, 'lin'))
        cx, cy = kf(t, (T_HIT2, 960), (14.4, 1150)), 600
    C = cam(cx, cy, z, sh * math.sin(t * 83), sh * math.cos(t * 71), spring(t, T_HIT2, 3, 3, 4))
    f = background('class_blur', C)
    shocked = t >= T_HIT2 + .05
    look = lambda side: side * .5 * io(span(t, 11.2, 11.7)) - side * io(span(t, T_HIT2, T_HIT2 + .3))
    for i, x, g, k in ((1, 520, 850, .86), (2, 1400, 850, .86)):
        draw_kid(f, C, i, x, g, k, t, shocked, look(1 if x < 960 else -1))
    # KHTTAF: relaxed behind his desk, then counting down, then launched
    gy = 1000
    jolt = spring(t, T_HIT2, 60, 3.2, 5)
    if hit < 0:
        worry = io(span(t, 10.2, 10.7))
        fear = io(span(t, 12.25, 12.6))
        q = pose(x=960, g=gy + 55, s=.70, legs=False, shadow=False, lean=lerp(-9, 5, worry) + 2 * math.sin(t * 2.4) * (1 - worry),
                 aL=lerp(38, 8, worry) + 30 * fear, aR=lerp(30, 105, worry), head=lerp(-9 + 7 * math.sin(t * 2.4), 7, worry) - 7 * fear,
                 eye='happy' if t < 9.6 else 'open', mouth='smile' if t < 10.2 else ('o' if fear > .3 else 'flat'), mo=int(8 * fear),
                 lx=34 * worry * (1 - fear), ly=18 * worry * (1 - fear) - 8 * fear, rx=int(27 + 12 * fear), ry=int(38 + 14 * fear),
                 slant=int(40 * worry), sq=1 + .04 * fear - .05 * span(t, 12.9, T_HIT2), hx=4 * math.sin(t * 47) * fear)
        alive(q, t, 2.0, .8)
        shadow(f, C, 960, gy + 10, 190, .4)
        blit(f, C @ M(960, gy - 95, 150, 300, 0, .9), CHAIR)
        hero(f, C, q)
        blit(f, C @ M(960, gy, DESK.shape[1] / 2, DESK.shape[0] - 4, 0, 1.12), DESK)
    else:
        shadow(f, C, 960, gy + 10, 190, .4)
        cu = clamp(hit / .7)
        blit(f, C @ M(960 - 150 * cu, gy - 150 - 420 * bumpf(hit, 0, .75) + 110 * cu, 150, 170, 200 * EASE['out'](cu), .9), CHAIR)
        blit(f, C @ M(960 + spring(t, T_HIT2, 30, 6, 6), gy - abs(jolt), DESK.shape[1] / 2, DESK.shape[0] - 4, jolt * .12, 1.12), DESK)
    for i, x, g, k in ((0, 285, 1048, 1.16), (3, 1640, 1048, 1.16)):
        draw_kid(f, C, i, x, g, k, t, shocked, look(1 if x < 960 else -1))
    if hit >= 0:
        u = clamp(hit / 1.05)
        x = lerp(960, 1255, EASE['out'](u))
        lift = kf(hit, (0, 0), (.45, 380, 'out'), (1.05, -275, 'in_')) + spring(hit, 1.05, 45, 2.6, 5)
        spin = kf(hit, (0, 0), (1.05, 442, 'out')) + spring(hit, 1.05, 9, 3, 5)
        flail = 1 - span(hit, .95, 1.2)
        q = pose(x=x, g=gy + 20, s=.70, lift=lift, rot=spin % 360 if hit < 1.05 else 82 + spring(hit, 1.05, 9, 3, 5), shadow=False,
                 aL=120 + 45 * math.sin(hit * 23) * flail, aR=130 + 45 * math.sin(hit * 23 + 2) * flail,
                 lL=35 + 25 * math.sin(hit * 19) * flail, lR=35 + 25 * math.sin(hit * 19 + 2) * flail,
                 rx=37, ry=50, mouth='o', mo=int(8 + 2 * math.sin(hit * 14)), head=10 * math.sin(hit * 12))
        alive(q, t, 2.0)
        shadow(f, C, x, gy + 20 - min(0, lift) * .2, 250, .45 * clamp(1 - lift / 500))
        hero(f, C, q)
        if hit > 1.05:  # stars circling his head
            for i in range(4):
                a = t * 7 + i * TAU / 4
                p = C @ (x + 250 + 120 * math.cos(a), gy - 130 + 35 * math.sin(a), 1)
                cv2.drawMarker(f, (int(p[0]), int(p[1])), (60, 225, 255), cv2.MARKER_STAR, int(44 * C[0, 0]), 6, cv2.LINE_AA)
        r = np.random.default_rng(21)
        for i in range(34):  # papers
            vx, vy, ph, sp = r.uniform(-900, 900), r.uniform(-1350, -350), r.uniform(0, 6), r.uniform(6, 13)
            drag = (1 - math.exp(-2.2 * hit)) / 2.2
            px = 960 + vx * drag
            py = 820 + vy * drag + 190 * hit * hit + 20 * math.sin(hit * sp + ph)
            blit(f, C @ M(px, py, 35, 45, 35 * math.sin(hit * sp * .5 + ph), r.uniform(.55, 1.0) * (abs(math.cos(hit * sp + ph)) * .8 + .2), .8), PAPER)
        for i in range(14):  # the piano he never sees, only hears
            th = -math.pi * (i + .5) / 14
            d = 90 + 620 * EASE['out'](clamp(hit / 1.2))
            blit(f, C @ M(960 + math.cos(th) * d * 1.2, 760 + math.sin(th) * d * .8 + 14 * math.sin(t * 9 + i), 35, 45, 18 * math.sin(t * 7 + i), 1.0),
                 NOTES[i % 4], clamp((1.75 - hit) * 2))
        ghost = clamp(1 - hit / .42)
        if ghost > 0:
            g = PIANO.copy()
            g[..., :3] = g[..., 3:] * np.float32((1.0, .93, .75))
            blit(f, C @ M(960, 560 + 90 * span(hit, 0, .1), 330, 235, -4, 1.15 + hit * .5), g, .62 * ghost)
        p = C @ (960, 760, 1)
        ring(f, p[0], p[1], hit / .5, 1300)
        ring(f, p[0], p[1], (hit - .1) / .5, 900, (255, 230, 120))
        speed_lines(f, p[0], p[1], .8 * clamp(1 - hit / .35), int(hit * 30))
    # the counter
    if 9.75 <= t < T_HIT2:
        v = '00:00:03' if t < 11.2 else '00:00:02' if t < 12.3 else '00:00:01' if t < 13.0 else '00:00:00'
        if t < 10.28:
            v = '00:00:03'
        last = max(x for x in (9.75, 10.28, 11.2, 12.3, 13.0) if x <= t)
        clock_panel(f, t, v, 1500, 200, kf(t - last, (0, 1.45), (.22, 1.15, 'out')), True)
    elif T_C <= t < 9.75:
        # hanging wooden sign: «ثاني يوم» swings in on ropes
        drop = EASE['back'](span(t, T_C + .15, T_C + .7))
        y = lerp(-220, 250, drop)
        ang = spring(t, T_C + .6, 9, 1.4, 1.7)
        sg = sign_sprite()
        blit(f, M(1480, y - 240, sg.shape[1] / 2, 0, ang), sg)
    motes(f, C, t, 22, (190, 235, 255), 3, -18, 14, 1.25, .55)
    if 9.75 <= t < T_HIT2:  # the room darkens and closes in
        f *= (1 - vignette() * (.35 + .65 * span(t, 10.2, T_HIT2)))[..., None] * (1 - .18 * span(t, 12.7, T_HIT2))
    if 0 <= hit < 2 / 60:
        f[:] = 255 - f  # ink frame
    elif 2 / 60 <= hit < 4 / 60:
        gray = f.mean(2, keepdims=True)
        f[:] = np.where(gray > 110, 255, 0)
    elif 4 / 60 <= hit < .2:
        f[:] = lerp(f, 255, 1 - (hit - 4 / 60) / .14)
    return f


@functools.lru_cache(maxsize=1)
def sign_sprite():
    a = np.zeros((440, 560, 4), np.uint8)
    for x in (110, 450):
        cv2.line(a, (280, 0), (x, 250), (30, 50, 80, 255), 9, cv2.LINE_AA)
    cv2.rectangle(a, (20, 240), (540, 425), (20, 28, 52, 255), -1)
    cv2.rectangle(a, (30, 250), (530, 415), (46, 100, 166, 255), -1)
    for y in (292, 334, 376):
        cv2.line(a, (32, y), (528, y), (36, 82, 140, 255), 4)
    for x in (52, 508):
        for y in (272, 392):
            cv2.circle(a, (x, y), 9, (190, 220, 240, 255), -1, cv2.LINE_AA)
    out = prem(a)
    t = text('ثاني يوم', 130, fill=(255, 240, 206), stroke=(40, 20, 12), sw=7)
    x0, y0 = 280 - t.shape[1] // 2, 332 - t.shape[0] // 2
    d = out[y0:y0 + t.shape[0], x0:x0 + t.shape[1]]
    d[:] = t[:d.shape[0], :d.shape[1]] + d * (1 - t[:d.shape[0], :d.shape[1], 3:] / 255)
    return out


@functools.lru_cache(maxsize=1)
def vignette():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - 960) / 1100) ** 2 + ((yy - 560) / 700) ** 2)
    return np.clip((r - .35) / .75, 0, 1) * .82


# ---------- scene D: roof under the meteor ----------
MET = np.array((1430.0, 292.0))


def scene_roof(t):
    u = t - T_D
    z = kf(t, (T_D, 1.3), (16.4, 1.02, 'out'), (DUR, 1.1, 'lin'))
    cx, cy = kf(t, (T_D, 800), (16.4, 960), (DUR, 1000)), kf(t, (T_D, 760), (16.4, 540), (DUR, 520))
    sh = sum(14 * math.exp(-9 * (t - a)) for a in (16.5, 17.42) if t > a)
    C = cam(cx, cy, z, sh * math.sin(t * 90), sh * math.cos(t * 70))
    f = background('roof', C)
    # the meteor burns: pulsing halo and shedding embers
    p = C @ (*MET, 1)
    g = np.zeros((H // 4, W // 4), np.float32)
    grow = 1 + .5 * span(t, T_D, DUR)
    cv2.circle(g, (int(p[0] / 4), int(p[1] / 4)), int(34 * grow * z), float(.5 + .14 * math.sin(t * 11) + .08 * math.sin(t * 27)), -1)
    g = cv2.resize(cv2.GaussianBlur(g, (0, 0), 16), (W, H))[..., None]
    f += g * np.float32((30, 120, 255))
    r = np.random.default_rng(31)
    for i in range(70):
        life, ph = r.uniform(.6, 1.6), r.uniform(0, 1)
        a = (t / life + ph) % 1
        d = a * r.uniform(260, 620)
        dot(f, C, MET[0] + d * .93 + r.uniform(-50, 50), MET[1] - d * .52 + r.uniform(-50, 50) + 30 * math.sin(a * 6 + i),
            (1 - a) * r.uniform(4, 13), (60, r.uniform(130, 230), 255), 1 - a)
    turn = io(span(t, 17.9, 18.35))  # from watching the sky to facing us
    gulp = bumpf(t, 18.7, 19.15)
    q = pose(x=520, g=978, s=.68, aL=10, aR=lerp(14, 100, EASE['back'](span(t, 15.25, 15.8))),
             lx=lerp(42, 0, turn), ly=lerp(-22, 0, turn), head=lerp(-9, 0, turn) + 3 * gulp, lean=lerp(-4, 0, turn),
             rx=int(29 + 9 * turn), ry=int(40 + 12 * turn), slant=int(45 * turn), mouth='o' if t < 17.9 else 'flat', mo=int(3 + 5 * span(t, 16.4, 16.8)),
             tint=(.8, .74, .86), rim=(40, 130, 255), hy=12 * gulp, sq=1 - .025 * gulp + spring(t, 17.42, .04, 3, 5),
             hx=2.5 * math.sin(t * 44) * span(t, 19.0, 19.5))
    alive(q, t, .9)
    hero(f, C, q)
    red = t >= 19.0
    val = '23:59:59' if t < 19.0 else '23:59:58'
    if t > 15.3:
        p2 = C @ (905, 660, 1)
        clock_panel(f, t, val, p2[0], p2[1] + 7 * math.sin(t * 2.4), .74 * EASE['back'](span(t, 15.3, 15.7)) + spring(t, 19.0, .1, 4, 6), red)
    # title: one word lands with each spoken word
    line1 = [('ماذا', 15.35), ('لو', 15.88), ('كل', 16.08), ('ضربة', 16.42)]
    imgs = [text(w, 128, fill=(255, 250, 236), stroke=(28, 16, 66), sw=12, extrude=10, ecol=(76, 40, 130)) for w, _ in line1]
    gap = -10
    x = 640 + (sum(i.shape[1] for i in imgs) + gap * 3) / 2
    for (w, at), img in zip(line1, imgs):
        x -= img.shape[1] / 2
        if t >= at:
            k = kf(t - at, (0, 1.28), (.18, .94, 'in_'), (.32, 1.0))
            place(f, img, x, 105 + 4 * math.sin(t * 3 + x * .01), k, 0, min(1, (t - at) / .08))
        x -= img.shape[1] / 2 + gap
    for w, at, px in (('توجعك', 16.75, 850), ('بكرة؟', 17.42, 460)):
        if t >= at:
            img = text(w, 170, fill=(255, 196, 40), stroke=(66, 8, 20), sw=14, extrude=16, ecol=(190, 40, 30), glow=(255, 110, 20))
            k = kf(t - at, (0, 1.34), (.2, .92, 'in_'), (.36, 1.03), (.5, 1.0))
            place(f, img, px, 268 + 5 * math.sin(t * 3.4 + px), k * (1 + .012 * math.sin(t * 7)), -3 if px > 600 else 2, min(1, (t - at) / .08))
    motes(f, C, t, 34, (70, 160, 255), 3.5, -75, 15, 1.5, .8)
    if u < .25:  # iris opens
        m = np.zeros((H, W), np.float32)
        cv2.circle(m, (620, 620), int(330 + 1800 * EASE['in_'](u / .25)), 1.0, -1, cv2.LINE_AA)
        f *= m[..., None]
    return f


def whip(f, u, sign):  # directional blur + slide, u 0..1 = strength
    if u <= 0:
        return f
    k = int(220 * u) | 1
    f = cv2.blur(f, (k, 1))
    return cv2.warpAffine(f, np.float32([[1, 0, sign * 700 * u * u], [0, 1, 0]]), (W, H), borderMode=cv2.BORDER_REFLECT)


def frame(n):
    cv2.setNumThreads(0)
    t = n / FPS
    if t < T_B:
        f = whip(scene_street(t), span(t, T_B - .14, T_B), -1)
    elif t < T_C:
        f = whip(scene_band(t), 1 - span(t, T_B, T_B + .16), 1)
        f = whip(f, span(t, T_C - .14, T_C), -1)
    elif t < T_D:
        f = whip(scene_class(t), 1 - span(t, T_C, T_C + .16), 1)
        f *= 1 - .8 * span(t, T_D - .1, T_D)
    else:
        f = scene_roof(t)
    return np.clip(f, 0, 255).astype(np.uint8)


def segment(args):
    i, a, b, path = args
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-threads', '1', path], stdin=subprocess.PIPE)
    for n in range(a, b):
        p.stdin.write(frame(n).tobytes())
    p.stdin.close()
    assert p.wait() == 0


if __name__ == '__main__':
    mode, out = sys.argv[1], sys.argv[2]
    if mode == 'stills':
        tiles = []
        for s in sys.argv[3:]:
            im = cv2.resize(frame(round(float(s) * FPS)), (640, 360), interpolation=cv2.INTER_AREA)
            cv2.putText(im, s, (8, 352), 0, .7, (0, 255, 0), 2)
            tiles.append(im)
        cols = 3
        while len(tiles) % cols:
            tiles.append(np.zeros_like(tiles[0]))
        cv2.imwrite(out, np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]))
    else:
        N = int(DUR * FPS)
        cuts = [round(N * i / 12) for i in range(13)]
        segs = [(i, cuts[i], cuts[i + 1], f'{D}/audio/seg{i:02d}.mp4') for i in range(12)]
        with Pool(4) as pool:
            pool.map(segment, segs, chunksize=1)
        lst = f'{D}/audio/segs.txt'
        open(lst, 'w').write(''.join(f"file '{s[3]}'\n" for s in segs))
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', sys.argv[3], '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                        '-t', str(DUR), '-movflags', '+faststart', out], check=True)
        for s in segs:
            os.remove(s[3])
        os.remove(lst)
