# shared drawing helpers, taken from ../film.py (the approved sample)
import os, math, functools, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
from parts import D
cv2.setNumThreads(0)  # forked render workers hang if OpenCV already has a thread pool
W, H, FPS = 1920, 1080, 60
TAU = 2 * math.pi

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


def prem(a):
    a = a.astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255
    return a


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


# ---------- text ----------
FONT = f'{D}/../img/Lalezar.ttf'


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


def whip(f, u, sign):  # directional blur + slide, u 0..1 = strength
    if u <= 0:
        return f
    k = int(220 * u) | 1
    f = cv2.blur(f, (k, 1))
    return cv2.warpAffine(f, np.float32([[1, 0, sign * 700 * u * u], [0, 1, 0]]), (W, H), borderMode=cv2.BORDER_REFLECT)


