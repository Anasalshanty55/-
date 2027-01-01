# levels 0-2, one function per script line: shot(t, d) with t = seconds since the line starts.
# SHOTS maps line index in tl.json -> function. Lines 0-3 are the approved 18.4 s sample, redrawn with the new art.
from kit import *

SHOTS = {}
def shot(i):
    def deco(fn):
        SHOTS[i] = fn; return fn
    return deco

WARM = (1.0, .97, .93)
NIGHT = (.62, .52, .50)
EVE = (.86, .88, 1.0)

# ================= the sample opening (absolute time, same cues as the approved take) =================
T_HIT1, T_B, T_C, T_HIT2, T_D = 1.08, 3.2, 7.75, 13.3, 15.1

@functools.lru_cache(maxsize=1)
def piano_debris():
    r = np.random.default_rng(2); out = []
    for n, b in enumerate(piano_bits()):
        side = 1 if n % 2 else -1
        pos = (960 + side * r.uniform(20, 220), 420 + r.uniform(-120, 120))
        out.append((b, sim(pos, (side * r.uniform(260, 880), r.uniform(-1000, -150)), r.uniform(-30, 30), r.uniform(-260, 260), r.uniform(950, 1050), 6.0)))
    return out

def debris(f, C, u, front=None, k=.82):
    for spr_, path in piano_debris():
        x, y, a = path[min(int(u * FPS), len(path) - 1)]
        if front is None or (y >= 975) == front:
            blit(f, C @ M(x, y, spr_.shape[1] / 2, spr_.shape[0] / 2, a, k), spr_)

def open_street(T):
    hit = T - T_HIT1
    z = kf(T, (0, 1.06), (T_HIT1, 1.1), (1.25, 1.02, 'out'), (2.25, 1.09), (2.45, 1.55, 'out'), (T_B, 1.74, 'lin'))
    cy = kf(T, (0, 470), (T_HIT1, 570), (2.25, 590), (2.45, 650))
    f, C = scene('street', 960, cy, z, shake=30 * impulse(T, T_HIT1, 5), t=T)
    q = K(960, 1000, .64, tint=(.98, 1, 1.02))
    if hit < 0:  # strolling and whistling, then the shadow makes him look up
        u = span(T, .45, .75)
        walk(q, T, 1.7, 1 - u)
        q.update(mouth='o' if T > .55 else 'smile', mo=int(8 * u), ly=-30 * u, hy=-14 * u, wide=int(30 * u), head=-7 * u)
    else:
        q['sq'] = 1 - .24 * math.exp(-9 * hit) * math.cos(TAU * 3.4 * hit)
        q.update(eye='blink' if hit < .45 else 'happy', mouth='flat' if T < 1.55 else 'laugh', mo=int(5 + 5 * abs(math.sin(T * 8))) if T > 1.55 else 0)
        u = E(T, 1.6, 2.1, 'back')
        q['a1'] = (lerp(20, 130, u), lerp(10, 40 + 18 * math.sin(T * 16), u))
        q['a0'] = (lerp(20, 45, u), lerp(10, 50, u))
        q['lift'] = 22 * abs(math.sin(TAU * (T - 1.6) * 2.4)) * E(T, 1.55, 1.75)
    debris_behind = hit >= 0
    if debris_behind: debris(f, C, hit, False)
    if hit < 0:
        shadow(f, C, 960, 1004, 90 + 300 * (T / T_HIT1) ** 2, .2 + .35 * (T / T_HIT1) ** 2)
    put(f, C, 'khttaf', T, q, .4, .6 if hit < 0 else 1)
    if hit < 0:
        u = T / T_HIT1
        y = lerp(140, 400, u * u * .75 + u * .25)
        for n in (3, 2, 1):
            prop(f, C, 'piano', 960, y - n * 40 * (u + .3), 440, 3 * math.sin(T * 7) - 5 * (1 - u), .14 / n)
        prop(f, C, 'piano', 960, y, 440, 3 * math.sin(T * 7) - 5 * (1 - u))
    else:
        debris(f, C, hit, True)
        dust(f, C, T, T_HIT1, 960, 990); dust(f, C, T, T_HIT1, 960, 520, 12, 260, 5)
        jolt(f, C, T, T_HIT1, 960, 600, False)
    motes(f, C, T, 26, (150, 110, 255), 6, 70, 11, 1.4, .75)
    shout(f, T - 1.68, 'ولا خدش!', 1500, 270)
    if 0 <= hit < .09: f = lerp(f, 255, 1 - hit / .09)
    return f

def band_value(T):
    return '24:00:00' if T < 6.25 else hms(86400 - (T - 6.25) - .01)

def open_band(T):
    if T < 4.45:  # stops laughing, feels it, raises the wrist (elbow bends)
        f, C = scene('street', *push(T - T_B, 1.25, (960, 640, 1.8), (960, 600, 2.0)), blur=9)
        u = E(T, 3.45, 4.15, 'back')
        q = K(960, 1000, .68, 'kh_q', band=True, eye='happy' if T < 3.5 else 'open', mouth='laugh' if T < 3.5 else 'o', mo=3,
              lx=22 * E(T, 3.75, 4.15), ly=16 * E(T, 3.75, 4.15), head=8 * E(T, 3.75, 4.15), wide=int(26 * E(T, 4.1, 4.3)), h0='fist')
        q['a0'] = (lerp(12, 62, u), lerp(8, 112, u))
        put(f, C, 'khttaf', T, q, .4)
        if T > 4.05:
            w = world(skeleton('khttaf', q), 'W0'); p = C @ (*w, 1)
            for n in range(3): ring(f, p[0], p[1], (T - 4.05) * 2 - n * .3, 190, (255, 240, 80))
        motes(f, C, T, 18, (150, 110, 255), 7, 60, 12, 1.5, .6)
        return f
    u = T - 4.45
    f, C = scene('street', 960, 560, kf(T, (4.45, 1.18), (T_C, 1.34, 'lin')), blur=9, tint=(.62, .45, .34))
    q = K(420, 1560, 1.35, 'kh_q', shadow=False, lx=24 + 5 * math.sin(T * 2), ly=20, head=8, lean=4,
          mouth='o' if T < 6.9 else 'flat', mo=int(2 + 5 * span(T, 6.2, 6.5)), wide=int(30 * E(T, 6.2, 6.4)), slant=int(35 * E(T, 6.9, 7.2)),
          hy=-12 * bump(T, 6.2, 6.6), tint=(1.03, .95, .86), rim=(190, 150, 20))
    put(f, cam(960, 540, 1 + .1 * span(T, 4.45, T_C)), 'khttaf', T, q, 1.3)
    enter = E(T, 4.45, 4.9, 'back')
    A = cam(960, 560, 1 + .1 * span(T, 4.45, T_C)) @ M(lerp(700, 1230, enter), lerp(1500, 830, enter) + 12 * math.sin(T * 2.3) + spring(T, 6.25, 22, 5, 7), 800, 480,
                                                       -2 + 2.5 * math.sin(T * 1.7) + spring(T, 5.05, 5), .82)
    blit(f, A, film.WRIST)
    on = span(T, 4.75, 4.95)
    p = A @ (800, 478, 1)
    g = np.zeros((H // 4, W // 4), np.float32)
    cv2.circle(g, (int(p[0] / 4), int(p[1] / 4)), int(70 * np.linalg.norm(A[:2, 0])), float(on * (.38 + .08 * math.sin(T * 8))), -1)
    f += cv2.resize(cv2.GaussianBlur(g, (0, 0), 20), (W, H))[..., None] * np.float32((255, 220, 40))
    if on > 0:
        dg = text(band_value(T), 72, fill=(200, 255, 255), stroke=(90, 60, 0), sw=2, glow=(40, 220, 255), direction='ltr')
        blit(f, A @ M(800, 478, dg.shape[1] / 2, dg.shape[0] / 2, 7, .86), dg, on)
    if T > 5.05:
        clock_panel(f, T, band_value(T), 1330, 235 + 8 * math.sin(T * 2.3), 1.35 * EASE['back'](span(T, 5.05, 5.4)) + spring(T, 6.25, .12, 4, 6), T >= 6.25)
    motes(f, C, T, 30, (255, 225, 90), 4, -55, 13, 1.6, .55)
    if 6.25 <= T < 6.33: f = lerp(f, np.float32((60, 60, 255)), .35)
    return f

def kh_at_desk(f, C, T, q, gy=1000, cg=True):
    shadow(f, C, q['x'], gy + 10, 190, .4)
    if cg: chair(f, C, q['x'], gy - 95)
    put(f, C, 'khttaf', T, q, 2.0, .8)
    desk(f, C, q['x'], gy)

def class_kids(f, C, T, back=True, shocked=False, t_hit=0.0, look=0.0):
    for i, x, g, k in (((1, 520, 850, .86), (2, 1400, 850, .86)) if back else ((0, 285, 1048, 1.16), (3, 1640, 1048, 1.16))):
        kid(f, C, i, x, g, k, T, shocked, t_hit, look * (1 if x < 960 else -1))

def open_class(T):
    hit = T - T_HIT2
    if T < 9.75: z, cy = kf(T, (T_C, 1.0), (9.75, 1.09, 'lin')), 600
    elif hit < 0: z, cy = kf(T, (9.75, 1.38), (10.4, 1.5, 'out'), (11.3, 1.62), (12.4, 1.76), (T_HIT2, 1.86)), 655
    else: z, cy = kf(T, (T_HIT2, 1.12), (13.75, 1.02, 'out'), (T_D, 1.1, 'lin')), 600
    f, C = scene('class', 960, cy, z, blur=2, shake=38 * impulse(T, T_HIT2, 3.5), t=T)
    look = lambda: .5 * E(T, 11.2, 11.7) - E(T, T_HIT2, T_HIT2 + .3)
    shocked = T >= T_HIT2 + .05
    class_kids(f, C, T, True, shocked, T_HIT2, look())
    gy = 1000
    if hit < 0:
        worry, fear = E(T, 10.2, 10.7), E(T, 12.25, 12.6)
        q = seated(T, 960, gy, lean=lerp(-9, 5, worry), head=lerp(-9 + 7 * math.sin(T * 2.4), 7, worry) - 7 * fear,
                   eye='happy' if T < 9.6 else 'open', mouth='smile' if T < 10.2 else ('o' if fear > .3 else 'flat'), mo=int(8 * fear),
                   lx=24 * worry * (1 - fear), ly=18 * worry * (1 - fear) - 8 * fear, wide=int(34 * fear), slant=int(40 * worry),
                   sq=1 + .04 * fear - .05 * span(T, 12.9, T_HIT2), hx=4 * math.sin(T * 47) * fear, band=True)
        q['a0'] = (lerp(40, 20, worry) + 30 * fear, lerp(60, 30, worry))
        q['a1'] = (lerp(30, 75, worry), lerp(20, 95, worry))
        kh_at_desk(f, C, T, q)
    else:
        cu = clamp(hit / .7)
        chair(f, C, 960 - 150 * cu, gy - 150 - 420 * bump(hit, 0, .75) + 110 * cu, 200 * EASE['out'](cu))
        desk(f, C, 960 + spring(T, T_HIT2, 30, 6, 6), gy - abs(spring(T, T_HIT2, 60, 3.2, 5)), deg=spring(T, T_HIT2, 7, 3.2, 5))
    class_kids(f, C, T, False, shocked, T_HIT2, look())
    if hit >= 0:
        q = K(lerp(960, 1255, E(hit, 0, 1.05, 'out')), gy + 20, .70, shadow=False,
              lift=kf(hit, (0, 0), (.45, 380, 'out'), (1.05, -200, 'in_')) + spring(T, T_HIT2 + 1.05, 45, 2.6, 5),
              rot=(kf(hit, (0, 0), (1.05, 442, 'out')) + spring(T, T_HIT2 + 1.05, 9, 3, 5)) % 360, wide=36, mouth='o', mo=8)
        flail = 1 - span(hit, .95, 1.2)
        q['a0'] = (120 + 45 * math.sin(hit * 23) * flail, 30); q['a1'] = (130 + 45 * math.sin(hit * 23 + 2) * flail, 30)
        q['l0'] = 35 + 25 * math.sin(hit * 19) * flail; q['l1'] = -(35 + 25 * math.sin(hit * 19 + 2) * flail)
        put(f, C, 'khttaf', T, q, 2.0)
        r = np.random.default_rng(21)
        for i in range(34):
            vx, vy, ph, sp = r.uniform(-900, 900), r.uniform(-1350, -350), r.uniform(0, 6), r.uniform(6, 13)
            drag = (1 - math.exp(-2.2 * hit)) / 2.2
            blit(f, C @ M(960 + vx * drag, 820 + vy * drag + 190 * hit * hit + 20 * math.sin(hit * sp + ph), 35, 45, 35 * math.sin(hit * sp * .5 + ph),
                          r.uniform(.55, 1.0) * (abs(math.cos(hit * sp + ph)) * .8 + .2), .8), film.PAPER)
        for i in range(14):
            th = -math.pi * (i + .5) / 14; d_ = 90 + 620 * EASE['out'](clamp(hit / 1.2))
            blit(f, C @ M(960 + math.cos(th) * d_ * 1.2, 760 + math.sin(th) * d_ * .8 + 14 * math.sin(T * 9 + i), 35, 45, 18 * math.sin(T * 7 + i), 1.0), film.NOTES[i % 4], clamp((1.75 - hit) * 2))
        prop(f, C, 'piano', 960, 560 + 90 * span(hit, 0, .1), 520 + hit * 260, -4, .6 * clamp(1 - hit / .42))
        jolt(f, C, T, T_HIT2, 960, 760, False)
    if 9.75 <= T < T_HIT2:
        v = '00:00:03' if T < 11.2 else '00:00:02' if T < 12.3 else '00:00:01' if T < 13.0 else '00:00:00'
        last = max(x for x in (9.75, 10.28, 11.2, 12.3, 13.0) if x <= T)
        clock_panel(f, T, v, 1500, 200, kf(T - last, (0, 1.45), (.22, 1.15, 'out')), True)
        f *= (1 - film.vignette() * (.35 + .65 * span(T, 10.2, T_HIT2)))[..., None] * (1 - .18 * span(T, 12.7, T_HIT2))
    elif T_C <= T < 9.75:
        sign(f, T - T_C - .15, 'ثاني يوم', 1480, 40, 130)
    motes(f, C, T, 22, (190, 235, 255), 3, -18, 14, 1.25, .55)
    if 0 <= hit < 2 / 60: f = 255 - f
    elif 2 / 60 <= hit < 4 / 60: f = np.where(f.mean(2, keepdims=True) > 110, 255, 0).astype(np.float32) * np.ones((1, 1, 3), np.float32)
    elif 4 / 60 <= hit < .2: f = lerp(f, 255, 1 - (hit - 4 / 60) / .14)
    return f

MET = (1430.0, 292.0)
def meteor_fx(f, C, T, grow=1.0, n=70):
    p = C @ (*MET, 1)
    g = np.zeros((H // 4, W // 4), np.float32)
    cv2.circle(g, (int(p[0] / 4), int(p[1] / 4)), int(34 * grow * C[0, 0]), float(.5 + .14 * math.sin(T * 11) + .08 * math.sin(T * 27)), -1)
    f += cv2.resize(cv2.GaussianBlur(g, (0, 0), 16), (W, H))[..., None] * np.float32((30, 120, 255))
    r = np.random.default_rng(31)
    for i in range(n):
        life, ph = r.uniform(.6, 1.6), r.uniform(0, 1)
        a = (T / life + ph) % 1; d_ = a * r.uniform(260, 620)
        dot(f, C, MET[0] + d_ * .93 + r.uniform(-50, 50), MET[1] - d_ * .52 + r.uniform(-50, 50) + 30 * math.sin(a * 6 + i), (1 - a) * r.uniform(4, 13), (60, r.uniform(130, 230), 255), 1 - a)

ROOFLIT = dict(tint=(.8, .74, .86), rim=(40, 130, 255))

def open_title(T):
    f, C = scene('roof', *push(T - T_D, 1.3, (800, 760, 1.3), (960, 540, 1.02)))
    meteor_fx(f, C, T, 1 + .5 * span(T, T_D, 20))
    turn = E(T, 17.5, 18.1)
    q = K(520, 985, .68, 'kh_q', band=True, lx=lerp(20, 0, turn), ly=lerp(-22, 0, turn), head=lerp(-9, 0, turn), lean=lerp(-4, 0, turn),
          wide=int(20 * turn), slant=int(45 * turn), mouth='o' if T < 17.5 else 'flat', mo=int(3 + 5 * span(T, 16.4, 16.8)), **ROOFLIT)
    u = E(T, 15.25, 15.9, 'back')
    q['a0'] = (lerp(10, 80, u), lerp(5, 40, u))
    put(f, C, 'khttaf', T, q, .9)
    p2 = C @ (905, 660, 1)
    counter(f, C, T, '23:59:59', p2[0], p2[1], .74, False, 15.3)
    line1 = [('ماذا', 15.35), ('لو', 15.88), ('كل', 16.08), ('ضربة', 16.42)]
    imgs = [text(w, 128, fill=(255, 250, 236), stroke=(28, 16, 66), sw=12, extrude=10, ecol=(76, 40, 130)) for w, _ in line1]
    x = 640 + (sum(i.shape[1] for i in imgs) - 30) / 2
    for (w, at), img in zip(line1, imgs):
        x -= img.shape[1] / 2
        if T >= at:
            place(f, img, x, 105 + 4 * math.sin(T * 3 + x * .01), kf(T - at, (0, 1.28), (.18, .94, 'in_'), (.32, 1.0)), 0, min(1, (T - at) / .08))
        x -= img.shape[1] / 2 - 10
    for w, at, px in (('توجعك', 16.75, 850), ('بكرة؟', 17.42, 460)):
        if T >= at:
            img = text(w, 170, fill=(255, 196, 40), stroke=(66, 8, 20), sw=14, extrude=16, ecol=(190, 40, 30), glow=(255, 110, 20))
            place(f, img, px, 268 + 5 * math.sin(T * 3.4 + px), kf(T - at, (0, 1.34), (.2, .92, 'in_'), (.36, 1.03), (.5, 1.0)), -3 if px > 600 else 2, min(1, (T - at) / .08))
    motes(f, C, T, 34, (70, 160, 255), 3.5, -75, 15, 1.5, .8)
    return f

def opening(T):
    if T < T_B: return whip(open_street(T), span(T, T_B - .14, T_B), -1)
    if T < T_C:
        f = whip(open_band(T), 1 - span(T, T_B, T_B + .16), 1)
        return whip(f, span(T, T_C - .14, T_C), -1)
    if T < T_D:
        return whip(open_class(T), 1 - span(T, T_C, T_C + .16), 1) * (1 - .8 * span(T, T_D - .1, T_D))
    return open_title(T)

# ================= rest of the hook =================
@shot(4)
def s4(t, d):  # push up the sleeve, jump
    f, C = scene('roof', *push(t, d, (900, 640, 1.5), (960, 560, 1.25)))
    meteor_fx(f, C, t, .7, 30)
    q = K(900, 990, .72, 'kh_q', eye='happy' if t > 1.1 else 'open', mouth='smile', **ROOFLIT)
    J = skeleton('khttaf', q); w = world(J, 'W0')
    u = E(t, .1, .5)
    q['a0'] = (lerp(15, 55, u), lerp(8, 85, u))
    if t < 1.05:
        q['r1'] = np.array((lerp(1000, 975, u), lerp(800, 775, u) - 26 * math.sin(t * 13) * u)); q['h1'] = 'grip'
    else:
        q['a1'] = (lerp(40, 140, E(t, 1.05, 1.4, 'back')), 30)
        q['lift'] = kf(t, (1.05, 0), (1.25, 0), (1.65, 170, 'out'), (2.05, 0, 'in_'))
        q['sq'] = 1 - .1 * bump(t, 1.05, 1.3) + spring(t, 2.05, -.12, 3, 7)
    put(f, C, 'khttaf', t, q, 1.0)
    neon(f, t - .85, 'ما في شي يوقفك', 560, 230, (255, 120, 60), 130)
    return f

def bounce_off(f, C, t, t0, name, h, side=1, spin=380):  # a falling object hits him and flies off
    u = t - t0
    if u < 0:
        a = (t / t0) ** 2
        shadow(f, C, 960, 1004, 80 + 200 * a, .2 + .3 * a)
        prop(f, C, name, 960, lerp(-h * .2, 360, a), h, 4 * math.sin(t * 9))
    else:
        prop(f, C, name, 960 + side * 900 * u, 360 - 900 * u + 1600 * u * u, h, side * spin * u)

@shot(5)
def s5(t, d):
    half = d * .52
    if t < half:
        f, C = scene('bg_construction', 960, 600, 1.2, shake=24 * impulse(t, .75), t=t)
        name, t0, u = 'tank', .75, t
    else:
        f, C = scene('bg_construction', 960, 640, 1.45, tint=(.9, .95, 1.06), shake=24 * impulse(t - half, .75), t=t)
        name, t0, u = 'wball', .75, t - half
    q = K(960, 1000, .66, sq=1 + spring(u, t0, -.18, 3, 7), eye='happy' if u > t0 + .25 else 'open', mouth='laugh' if u > t0 + .25 else 'o', mo=4,
          ly=-30 * (1 - E(u, t0, t0 + .2)))
    q['a0'] = (lerp(20, 150, E(u, .25, .65)), 30); q['a1'] = (lerp(20, 150, E(u, .25, .65)), 30)
    put(f, C, 'khttaf', t, q, .2)
    bounce_off(f, C, u, t0, name, 360 if name == 'tank' else 430, 1 if name == 'tank' else -1)
    jolt(f, C, u, t0, 960, 520)
    tag(f, u - .1, 'تانكي؟' if name == 'tank' else 'كرة حديد؟', 360, 230, (60, 200, 255), 100)
    shout(f, u - t0 - .15, 'أوقفه!' if name == 'tank' else 'أمسكها!', 1500, 260, 150)
    return f

def applause(f, C, t, who):
    for n, (name, x, g, s, fc) in enumerate(who):
        q = K(x, g, s, face=fc, shadow=True)
        q.update(face(t, (0, 'happy')))
        clap(name, q, t, n * 1.3)
        q['lift'] = 10 * abs(math.sin(t * 5 + n))
        put(f, C, name, t, q, n * 1.7)

@shot(6)
def s6(t, d):
    f, C = scene('bg_square', *push(t, d, (960, 640, 1.22), (960, 560, 1.08)))
    applause(f, C, t, [('buhamad', 300, 900, .6, 1), ('mom', 590, 930, .6, 1), ('salem', 1400, 940, .64, -1), ('nora', 1660, 950, .64, -1)])
    b = bump(t, 1.0, 2.5)
    q = K(960, 1010, .72, eye='happy', mouth='laugh', mo=3, lean=24 * b, head=14 * b)
    q['a0'] = (lerp(20, 30, b), 40 * b); q['a1'] = (lerp(140, 30, E(t, .6, 1.1)), 40)
    put(f, C, 'khttaf', t, q, .5)
    tag(f, t - .4, 'بطل الحارة!', 960, 170, (60, 220, 255), 100)
    motes(f, C, t, 60, (60, 200, 255), 8, 220, 44, 1.5, .9); motes(f, C, t, 40, (200, 90, 255), 8, 180, 45, 1.3, .9)
    return f

@shot(7)
def s7(t, d):  # "but tomorrow, the same minute, it all comes back"
    f, C = scene('bg_bedroom', *push(t, d, (960, 540, 1.1), (900, 540, 1.3)), blur=12, tint=(.55, .42, .45))
    flip = E(t, 1.1, 1.7)
    clock_panel(f, t, hms(86400 - t * 21000) if t < 1.6 else '00:00:00', 1000, 520, 1.5 + .15 * bump(t, 1.6, 2.0), True)
    sign(f, t - .1, 'اليوم' if flip < .5 else 'باجر', 340, 30, 120, wood=(46, 100, 166) if flip < .5 else (50, 50, 190))
    tag(f, t - 1.7, 'نفس الدقيقة!', 1500, 300, (60, 220, 255), 100)
    q = K(1500, 1060, .6, 'kh_q', face=-1, mouth='o', mo=int(6 * E(t, 1.4, 1.9)), wide=int(30 * E(t, 1.4, 1.9)), slant=int(40 * E(t, 1.8, 2.3)), lx=20, ly=-25, band=True)
    q['a0'] = (45, 40 + 60 * E(t, .2, .8))
    put(f, C, 'khttaf', t, q, 2.2)
    motes(f, C, t, 30, (80, 90, 255), 5, -90, 7, 1.4, .7)
    return f

@shot(8)
def s8(t, d):  # three launches, three places
    n = min(2, int(t / (d / 3))); u = t - n * d / 3
    bg_, tint = [('bg_schoolyard', None), ('bg_grocer', WARM), ('bg_bedroom', EVE)][n]
    f, C = scene(bg_, 960, 600, 1.18 + .06 * n, tint=tint, shake=34 * impulse(u, .16, 5), t=t)
    q = K([760, 960, 1160][n], 1000, .66, mouth='o', mo=6, wide=20)
    launch(q, u - .16, 260, 360 if n != 1 else -360 % 720, [160, 0, -160][n])
    put(f, C, 'khttaf', t, q, n)
    jolt(f, C, u, .16, q['x'], 640)
    shout(f, t - .05 - n * d / 3, ['وحدة', 'وحدة', 'بكامل قوتها!'][n], [1420, 500, 960][n], 250, 150 if n == 2 else 180)
    return f

@shot(9)
def s9(t, d):  # face close-up, orange light grows
    f, C = scene('roof', *push(t, d, (1000, 500, 1.25), (1300, 380, 1.6)), blur=int(3), tint=(.9, .9, 1.0))
    meteor_fx(f, C, t, 1 + 1.6 * t / d)
    u = E(t, .4, 1.2)
    q = K(640, 1600, 1.45, 'kh_q', shadow=False, lx=28 * u, ly=-22 * u, head=-6 * u, wide=int(36 * u), mouth='o' if t > 1 else 'flat', mo=int(6 * u),
          tint=(.8, .8, 1.05), rim=(40, 130 + 60 * u, 255))
    put(f, cam(960, 540, 1 + .08 * t / d), 'khttaf', t, q, 1.1)
    write(f, t - .5, 'وبعدين...', 420, 190, 110, dur=.8) if t < 2.0 else shout(f, t - 2.0, 'شفت هذا!', 500, 200, 170, (255, 170, 40))
    f *= 1 + .12 * E(t, 1.4, d) * np.float32((0, .35, 1))
    return f

@shot(10)
def s10(t, d):  # a thousand pianos inside the meteor
    f, C = scene('roof', *push(t, d, (1300, 380, 1.5), (1200, 420, 1.22)), shake=5 * E(t, 0, d), t=t)
    meteor_fx(f, C, t, 2.6)
    r = np.random.default_rng(5)
    for i in range(46):
        a = r.uniform(0, TAU) + t * r.uniform(.3, .9); rad = r.uniform(30, 330) * E(t, .1 + i * .02, .6 + i * .02, 'back')
        prop(f, C, 'piano', MET[0] + rad * math.cos(a), MET[1] + rad * .62 * math.sin(a), r.uniform(38, 78), 20 * math.sin(a * 2), .95 * E(t, i * .02, i * .02 + .2))
    q = K(420, 1030, .74, 'kh_q', lx=28, ly=-24, head=-8, wide=30, mouth='o', mo=6, **ROOFLIT)
    C = cam(960, 540, 1 + .06 * t / d)  # he stays in frame while the sky zooms
    put(f, C, 'khttaf', t, q, .3)
    shout(f, t - .6, 'ألف بيانو!', 560, 210, 180)
    p = C @ (760, 700, 1)
    counter(f, C, t, '23:59:59', p[0], p[1], .9, True, 2.0)
    return f

@shot(11)
def s11(t, d):  # looks at his empty hand
    f, C = scene('bg_hall_stairs', *push(t, d, (960, 600, 1.7), (960, 620, 1.9)), blur=7, tint=(.8, .74, .82))
    q = K(860, 1500, 1.35, 'kh_q', shadow=False, lx=16 + 6 * E(t, 1.2, 1.6), ly=26, head=10, slant=35, mouth='flat', rim=(90, 150, 255), h0='open')
    u = E(t, 0, .9)
    q['a0'] = (lerp(20, 55, u), lerp(20, 105 + 6 * math.sin(t * 2), u))
    put(f, C, 'khttaf', t, q, .7)
    tag(f, t - .9, 'شي واحد', 1500, 330, (90, 220, 255), 110)
    motes(f, C, t, 30, (200, 190, 255), 4, -40, 9, 1.4, .6)
    return f

@shot(12)
def s12(t, d):  # Nora closes her notebook before we see
    f, C = scene('bg_hall_stairs', *push(t, d, (620, 640, 1.55), (620, 660, 1.75)), tint=EVE)
    shut = E(t, .65, .95, 'back')
    q = K(620, 1040, .92, expr='calm', lift=0)
    q.update(face(t, (0, 'calm'), (1.0, 'happy')))
    J = skeleton('nora', q); c = (world(J, 'S0') + world(J, 'S1')) / 2
    q['r0'] = np.array((c[0] - 60 * (1 - shut) - 24, c[1] + 95)); q['r1'] = np.array((c[0] + 60 * (1 - shut) + 44, c[1] + 95))
    put(f, C, 'nora', t, q, 3.0)
    mid = (q['r0'] + q['r1']) / 2
    prop(f, C, 'notebook', mid[0], mid[1] - 12, 130 * (1 - .12 * shut), 3 * math.sin(t * 2))
    if shut > 0:  # the cover swings over the pages
        w = 95 * (2 * shut - 1)
        if w > 0:
            x, y = mid[0] - 92, mid[1] - 12
            poly(f, C, [(x, y - 66), (x + w * 1.95, y - 66), (x + w * 1.95, y + 60), (x, y + 60)], (90, 70, 200))
            if w > 60:
                poly(f, C, [(x + 14, y - 66), (x + 34, y - 66), (x + 34, y + 60), (x + 14, y + 60)], (70, 50, 160), ew=0)
                poly(f, C, [(x + w + 30 * math.sin(i * TAU * .4) * w / 95, y - 30 * math.cos(i * TAU * .4)) for i in range(5)], (80, 220, 255), ew=4)
    whisper(f, t - .15, 'فهمته قبلي', 1330, 380, 110)
    return f

def mom_arms(q, x, y, t):  # her arms wrap around a point
    q['r0'] = np.array((x + 30, y + 14 * math.sin(t * 1.3))); q['r1'] = np.array((x + 105, y - 30))

@shot(13)
def s13(t, d):  # the hug he does not feel
    f, C = scene('bg_kitchen_night', *push(t, d, (960, 640, 1.35), (960, 700, 1.72)))
    u = E(t, .3, 2.0)
    m = K(lerp(620, 790, u), 1030, .78, lean=7 * u, head=9 * u, rim=(60, 130, 255), tint=(.92, .9, .98))
    m.update(face(t, (0, 'calm'), (2.6, 'worried')))
    q = K(990, 1030, .68, 'kh_q', face=-1, mouth='flat', wide=int(8 * E(t, 2.0, 2.4)), lx=-6, slant=int(20 * E(t, 2.6, 3.2)), tint=(.9, .88, .96), rim=(60, 130, 255))
    q['a0'] = (24, 10); q['a1'] = (24, 10)
    if u > .3:
        m['r0'] = np.array((lerp(760, 945, u), 775.0)); m['r1'] = np.array((lerp(790, 1050, u), 745.0))
    put(f, C, 'mom', t, m, .4, .6)
    put(f, C, 'khttaf', t, q, 1.4, .25)
    if u > .6:  # her near hand lies on top of his back
        actor(f, C, 'mom', m, only_hand=1)
    whisper(f, t - 2.2, 'ما حسيت...', 1390, 360, 120)
    f *= (1 - film.vignette() * .55 * E(t, 2.5, d))[..., None]
    return f

@shot(14)
def s14(t, d):  # laughing it off
    f, C = scene('bg_bedroom', *push(t, d, (960, 600, 1.3), (880, 590, 1.5)))
    q = K(900, 990, .72, eye='happy', mouth='laugh', mo=int(4 + 4 * abs(math.sin(t * 7))), lean=-6, head=-6 + 5 * math.sin(t * 7), band=True)
    u = E(t, .1, .7, 'back')
    q['a0'] = (lerp(20, 105, u), lerp(10, 125, u)); q['a1'] = (lerp(20, 105, u), lerp(10, 125, u))
    put(f, C, 'khttaf', t, q, .8, 1.4)
    p = C @ (900, 1000, 1)
    counter(f, C, t, hms(3600 * 7 - t), 1480, 700, .95, True, 1.2)
    neon(f, t - 1.5, 'باجر يحلها حلّال', 1300, 240, (80, 255, 160), 120)
    return f

@shot(15)
def s15(t, d):
    f, C = scene('street', *push(t, d, (760, 500, 1.35), (960, 590, 1.1)))
    u = E(t, 0, 2.6)
    q = K(lerp(300, 960, u), 1000, .64, 'kh_side', mouth='o', mo=2)
    walk(q, t, 1.8, 1 - E(t, 2.3, 2.8))
    put(f, C, 'khttaf', t, q, .1)
    sign(f, t - .5, 'الأحد', 1420, 40, 150)
    motes(f, C, t, 24, (150, 110, 255), 6, 70, 11, 1.4, .75)
    return f

# ================= level 1 =================
@shot(16)
def c1(t, d): return level_card(t, d, 'المستوى ١', 'السوار', 'street', (60, 220, 255))

def sack(f, C, q):  # the bread bag in his hand
    J = skeleton('khttaf', q); h = world(J, 'H0')
    prop(f, C, 'sack', h[0], h[1] + 34 * q['s'] / .68, 110, 10 * math.sin(q.get('t', 0) * 9), ay=.4)

@shot(17)
def s17(t, d):  # walking to buy bread
    f, C = scene('street', *push(t, d, (800, 620, 1.3), (1060, 620, 1.3)))
    q = K(lerp(520, 1160, t / d), 1000, .66, 'kh_side', mouth='o', mo=3, eye='happy' if 1.2 < t < 2.2 else 'open')
    walk(q, t, 1.9)
    q['a0'] = (35, 45)
    put(f, C, 'khttaf', t, q, .3)
    sack(f, C, q)
    for i in range(3):
        u = (t * .9 + i / 3) % 1
        p = C @ (q['x'] + 90 + 130 * u, 560 - 90 * u + 14 * math.sin(u * 9 + i), 1)
        blit(f, M(p[0], p[1], 35, 45, 12 * math.sin(t * 4 + i), .6), film.NOTES[i], 1 - u)
    sign(f, t - .2, 'الساعة ٩', 1500, 30, 100)
    return f

def hanging_piano(f, C, t, x, y, h=330, cut=False, sway=1.0):
    ang = 7 * math.sin(t * 2.1) * sway
    top = (x, -200)
    px, py = x + math.sin(math.radians(ang)) * (y + 200), top[1] + math.cos(math.radians(ang)) * (y + 200)
    if not cut:
        for off in (-h * .45, h * .45):
            cv2.line(f, tuple(np.int32((C @ (*top, 1))[:2])), tuple(np.int32((C @ (px + off, py - h * .1, 1))[:2])), (60, 110, 160), max(2, int(8 * C[0, 0])), cv2.LINE_AA)
    prop(f, C, 'piano', px, py, h, ang * .6)

def workers(f, C, t, fc='calm', wave=False):
    for n, (name, x, g, s, d_) in enumerate((('teacher', 300, 960, .5, 1), ('buhamad', 520, 975, .52, -1))):
        q = K(x, g, s, face=1, expr=fc)
        if wave:
            q['a0'] = (130 + 35 * math.sin(t * 10 + n), 35); q['a1'] = (130 + 35 * math.sin(t * 10 + n + 2), 35)
            q['lift'] = 16 * abs(math.sin(t * 7 + n))
        else:
            q['a0'] = (95, 60 + 40 * math.sin(t * 5 + n)); q['a1'] = (95, 60 - 40 * math.sin(t * 5 + n))
        put(f, C, name, t, q, n * 2.0)

@shot(18)
def s18(t, d):  # tilt up to the piano being hoisted
    f, C = scene('street', *push(t, d, (900, 760, 1.4), (940, 340, 1.4)))
    workers(f, C, t)
    q = K(1150, 1000, .6, 'kh_side', face=-1)
    walk(q, t, 1.8, .8); q['x'] = lerp(1480, 1120, t / d)
    put(f, C, 'khttaf', t, q, .3)
    hanging_piano(f, C, t, 960, 250, 300)
    tag(f, t - 1.3, 'محل الموسيقى', 420, 230, (80, 200, 255), 90)
    return f

def rope(f, C, t, snap):
    pts = lambda *a: np.int32([(C @ (x, y, 1))[:2] for x, y in a])
    r = np.random.default_rng(3)
    for k in range(3):
        off = (k - 1) * 16
        if t < snap:
            cv2.line(f, *pts((960 + off, -40), (960 + off + 6 * math.sin(t * 40) * E(t, snap - .6, snap), 760)), (90, 160, 205), int(22 * C[0, 0]), cv2.LINE_AA)
        else:
            u = t - snap
            cv2.line(f, *pts((960 + off, -40), (960 + off + r.uniform(-90, 90) * EASE['out'](clamp(u * 3)), 420 - 130 * EASE['out'](clamp(u * 4)))), (90, 160, 205), int(22 * C[0, 0]), cv2.LINE_AA)
            cv2.line(f, *pts((960 + off + r.uniform(-90, 90) * EASE['out'](clamp(u * 3)), 470 + 1500 * u * u), (960 + off, 760 + 1500 * u * u)), (90, 160, 205), int(22 * C[0, 0]), cv2.LINE_AA)
    n = 1 if t < snap else 0
    for k in range(int(14 * E(t, .1, snap))):  # fibres giving up
        y = 430 + r.uniform(-30, 30)
        cv2.line(f, *pts((960 + r.uniform(-20, 20), y), (960 + r.uniform(-75, 75), y - r.uniform(5, 45))), (150, 200, 235), 4, cv2.LINE_AA)

@shot(19)
def s19(t, d):  # the rope goes
    snap = .68
    f, C = scene('street', 960, 300, 2.1 + .12 * t, blur=8, shake=18 * impulse(t, snap), t=t)
    A = cam(960, 500, 1.0 + .12 * E(t, 0, d), 18 * impulse(t, snap) * math.sin(t * 80))
    rope(f, A, t, snap)
    jolt(f, A, t, snap, 960, 440)
    shout(f, t - snap, 'طق!', 1400, 380, 260, (255, 255, 255))
    return f

@shot(20)
def s20(t, d):
    f, C = scene('street', 960, 430, 1.5, blur=7, tint=(1 - .28 * E(t, 0, d),) * 3)
    u = E(t, .1, .45, 'back')
    q = K(940, 1780, 1.65, shadow=False, ly=-30 * u, head=-6 * u, wide=int(36 * u), mouth='o', mo=int(3 + 5 * u), hy=-10 * u)
    put(f, cam(960, 540, 1 + .1 * t / d), 'khttaf', t, q, .2)
    shout(f, t - .45, 'ها؟', 1520, 260, 220, (255, 255, 255))
    return f

@shot(21)
def s21(t, d):  # smashes; he dusts his shoulder
    hit = t - .35
    f, C = scene('street', *push(t, d, (1040, 640, 1.35), (960, 620, 1.2)), shake=34 * impulse(t, .35, 5), t=t)
    if hit >= 0: debris(f, C, hit, False)
    q = K(960, 1000, .66, sq=1 + spring(t, .35, -.25, 3.2, 7), mouth='flat' if t < 1.6 else 'smile', eye='blink' if 0 < hit < .35 else ('open' if t < 1.7 else 'happy'))
    J = skeleton('khttaf', q); sh = world(J, 'S0')
    if t > 1.0:  # right hand brushes the left shoulder, elbow folded
        q['r1'] = np.array((sh[0] + 30 + 24 * math.sin(t * 17), sh[1] + 26 - 14 * abs(math.sin(t * 17)))); q['head'] = -8; q['lx'] = -20
        q['h1'] = 'open'
    put(f, C, 'khttaf', t, q, .6)
    if hit < 0:
        prop(f, C, 'piano', 960, lerp(-150, 420, (t / .35) ** 2), 430, -6)
    else:
        debris(f, C, hit, True); dust(f, C, t, .35, 960, 990); jolt(f, C, t, .35, 960, 640)
        if t > 1.1: dust(f, C, t, 1.15, 870, 650, 14, 140, 7)
    write(f, t - 1.9, 'مية قطعة', 1450, 230, 100)
    return f

@shot(22)
def s22(t, d):
    f, C = scene('street', *push(t, d, (760, 640, 1.3), (900, 620, 1.18)), tint=WARM)
    debris(f, C, 3.0 + t, True)
    workers(f, C, t, 'shock', True)
    q = K(1180, 1000, .66, 'kh_q', face=-1, mouth='laugh' if t > 1.4 else 'o', mo=int(4 + 3 * abs(math.sin(t * 9))), eye='happy' if t > 2.4 else 'open', lx=10)
    q['a0'] = (135, 25 + 35 * math.sin(t * 11))
    put(f, C, 'khttaf', t, q, .9)
    tag(f, t - .3, 'يا ولد!!', 380, 300, (80, 190, 255), 90)
    shout(f, t - 1.6, 'ما فيني شي!', 1460, 260, 140, (140, 255, 170), (40, 130, 60))
    return f

@shot(23)
def s23(t, d):  # the new band; he tries to pull it off
    f, C = scene('street', *push(t, d, (960, 540, 1.75), (960, 520, 1.95)), blur=10)
    q = K(900, 1150, .92, 'kh_q', band=True, lx=22, ly=20, head=9, mouth='o', mo=2, slant=int(30 * E(t, 1.6, 2.0)), h0='fist')
    u = E(t, .1, .7, 'back')
    q['a0'] = (lerp(12, 66, u), lerp(8, 108, u))
    J = skeleton('khttaf', q); w = world(J, 'W0')
    tug = 34 * max(0, math.sin(t * 11)) if t > 1.5 else 0
    if t > 1.0:
        v = E(t, 1.0, 1.45)
        q['r1'] = w + np.array((-10 + tug, lerp(220, 4, v))); q['h1'] = 'grip'
        q['sq'] = 1 + tug * .0012
    put(f, C, 'khttaf', t, q, .5, .5)
    p = C @ (*w, 1)
    for n in range(3): ring(f, p[0], p[1], (t * 1.4 - n * .33) % 1, 170, (255, 240, 80))
    counter(f, C, t, hms(86400 - 40 - t), 1460, 260, 1.1, False, .6)
    tag(f, t - 1.7, 'ما يطلع!', 420, 300, (90, 180, 255), 100)
    return f

def shooting_star(f, C, t, t0, x=560, y=120):
    u = (t - t0) / .9
    if not 0 < u < 1: return
    for i in range(14):
        v = u - i * .02
        if v > 0: dot(f, C, x + 420 * v, y + 190 * v, 9 * (1 - i / 15), (200, 240, 255), (1 - i / 15))

@shot(24)
def s24(t, d):  # last night: the stubbed toe
    half = 1.6
    if t < half:  # "where from? no idea"
        f, C = scene('bg_bedroom', 960, 600, 1.45, tint=NIGHT)
        q = K(960, 1000, .7, mouth='flat', lx=18 * math.sin(t * 3), slant=30, band=True)
        q['a0'] = (45, 60 + 30 * E(t, .2, .7)); q['a1'] = (45, 60 + 30 * E(t, .2, .7)); q['lift'] = 0; q['hy'] = -8 * bump(t, .3, 1.2)
        put(f, C, 'khttaf', t, q, .4)
        shout(f, t - .35, 'من وين؟', 1420, 300, 160, (160, 230, 255), (40, 90, 160))
        return f
    u = t - half
    f, C = scene('bg_bedroom', *push(u, d - half, (760, 640, 1.35), (720, 620, 1.55)), tint=NIGHT, shake=16 * impulse(u, .8), t=t)
    shooting_star(f, C, u, 2.0, 420, 60)
    q = K(lerp(1100, 760, E(u, 0, .8, 'lin')), 1000, .68, 'kh_side', face=-1)
    if u < .8:
        walk(q, u, 2.0)
    else:
        v = u - .8
        q.update(eye='shut' if v < 1.2 else 'open', mouth='o', mo=8, l1=55, lift=95 * abs(math.sin(v * 7.5)), wide=10, slant=40)
        q['a0'] = (60, 120); q['a1'] = (90, 110)
    put(f, C, 'khttaf', t, q, 1.4)
    jolt(f, C, u, .8, 700, 940, False)
    shout(f, u - .85, 'آآي!', 1350, 330, 220, (255, 120, 90), (140, 30, 30))
    tag(f, u - .1, 'البارحة بالليل', 400, 180, (200, 140, 255), 90)
    return f

def scribble_bubble(f, t, x, y, t0):
    if t < t0: return
    k = EASE['back'](span(t, t0, t0 + .35))
    a = np.zeros((420, 720, 4), np.uint8)
    cv2.ellipse(a, (360, 180), (340, 165), 0, 0, 360, (30, 20, 40, 255), -1, cv2.LINE_AA)
    cv2.ellipse(a, (360, 180), (330, 155), 0, 0, 360, (250, 250, 250, 255), -1, cv2.LINE_AA)
    cv2.fillPoly(a, [np.int32([(150, 290), (60, 415), (270, 320)])], (250, 250, 250, 255), cv2.LINE_AA)
    r = np.random.default_rng(int(t * 10))
    for row in range(3):
        for i in range(int(5 * E(t, t0 + .2 + row * .5, t0 + .8 + row * .5) + .01)):
            cx, cy = 140 + i * 105, 100 + row * 80
            pts = np.int32([(cx + r.uniform(-45, 45), cy + r.uniform(-28, 28)) for _ in range(6)])
            cv2.polylines(a, [pts], False, [(60, 60, 220, 255), (200, 110, 40, 255), (60, 150, 60, 255)][row], 7, cv2.LINE_AA)
    place(f, prem(a), x, y, k, spring(t, t0 + .2, 4, 3, 4))

@shot(25)
def s25(t, d):
    f, C = scene('bg_bedroom', *push(t, d, (860, 640, 1.6), (880, 640, 1.75)), tint=NIGHT)
    q = K(720, 1010, .72, 'kh_q', eye='shut' if t < 2.0 else 'open', mouth='o', mo=int(6 + 6 * abs(math.sin(t * 13))), slant=40, head=8 * math.sin(t * 6), lean=4 * math.sin(t * 5))
    q['a0'] = (100 + 25 * math.sin(t * 9), 40); q['a1'] = (90 + 25 * math.sin(t * 9 + 2), 50); q['lift'] = 20 * abs(math.sin(t * 5))
    if t > 2.2: q.update(mouth='flat', eye='open', lx=20 * math.sin(t * 4))
    put(f, C, 'khttaf', t, q, .2)
    scribble_bubble(f, t, 1350, 330, .1)
    tag(f, t - 2.1, 'وش قلت؟', 1360, 700, (255, 210, 120), 90)
    return f

def sit_class(f, C, t, x=960, gy=1000, front=True, **kw):
    q = seated(t, x, gy, **kw)
    kh_at_desk(f, C, t, q, gy)
    return q

def wall_clock(f, C, t, x, y, r, hour, minute, sec):
    disc(f, C, x, y, r, (235, 245, 250), edge=(40, 60, 100), ew=10)
    for i in range(12):
        a = i * TAU / 12
        disc(f, C, x + .82 * r * math.sin(a), y - .82 * r * math.cos(a), r * .035, (50, 40, 60), ew=0)
    p = lambda a, L: tuple(np.int32((C @ (x + L * math.sin(a), y - L * math.cos(a), 1))[:2]))
    c = p(0, 0)
    cv2.line(f, c, p((hour + minute / 60) * TAU / 12, r * .5), (40, 30, 50), int(9 * C[0, 0]), cv2.LINE_AA)
    cv2.line(f, c, p(minute * TAU / 60, r * .75), (40, 30, 50), int(6 * C[0, 0]), cv2.LINE_AA)
    cv2.line(f, c, p(sec * TAU / 60, r * .82), (50, 50, 220), int(3 * C[0, 0]), cv2.LINE_AA)

@shot(26)
def s26(t, d):
    z = kf(t, (0, 1.05), (2.0, 1.1), (2.5, 2.4), (d, 2.6))
    f, C = scene('class', 960, kf(t, (0, 620), (2.0, 620), (2.5, 260), (d, 250)), z, shake=0, t=t)
    class_kids(f, C, t, True)
    q = sit_class(f, C, t, eye='open', mouth='smile', band=True, a0=(35, 60), a1=(35, 60))
    class_kids(f, C, t, False)
    sec = 50 + int(t * 2.4)
    wall_clock(f, C, t, 960, 190, 105, 8, 59, min(sec, 59) + spring(t * 2.4 % 1, 0, .4, 5, 9))
    if t < 2.1: sign(f, t - .1, 'الاثنين', 1500, 40, 140)
    else: counter(f, C, t, hms(10 - (t - 2.1)), 1500, 760, 1.0, True, 2.4)
    return f

@shot(27)
def s27(t, d):  # Salem leans in and points at the band
    f, C = scene('class', *push(t, d, (1000, 680, 1.45), (1040, 700, 1.65)), blur=2)
    class_kids(f, C, t, True)
    u = E(t, 1.4, 2.4)
    s = K(lerp(1640, 1400, u), 1060, .72, face=-1, lean=16 * u, head=10 * u)
    s.update(face(t, (0, 'calm'), (2.6, 'happy' if t < 2.6 else 'calm')))
    walk(s, t, 2.2, bump(t, 1.3, 2.4) * .7)
    q = seated(t, 960, 1000, eye='happy' if t < 2.6 else 'open', mouth='smile', head=-7 + 5 * math.sin(t * 2.2), band=True, lx=14 * E(t, 2.6, 3))
    q['a0'] = (40, 60); q['a1'] = (70, 30)
    if u > .2:
        s['r0'] = world(skeleton('khttaf', q), 'W1') + np.array((62, -6))
    kh_at_desk(f, C, t, q)
    put(f, C, 'salem', t, s, 1.9)
    tag(f, t - .4, 'مرتاح', 430, 420, (140, 240, 190), 90)
    return f

@shot(28)
def s28(t, d):  # Salem sells anything
    f, C = scene('bg_schoolyard', *push(t, d, (900, 620, 1.18), (1020, 640, 1.34)), tint=WARM)
    q = K(720, 1030, .84)
    q.update(face(t, (0, 'happy'), (2.4, 'calm'), (3.2, 'happy')))
    n = int(clamp((t - 2.2) / 1.0, 0, 2.9))
    q['a1'] = (80 + 30 * math.sin(t * 3), 60 + 30 * math.sin(t * 4)); q['a0'] = (45, 70)
    put(f, C, 'salem', t, q, .5)
    for i, (t0, name, label, x, y) in enumerate(((2.5, 'eraser', 'ممحاة', 1150, 470), (3.35, 'sandwich', 'ساندويتش', 1420, 560), (4.4, 'queue', 'دوره في الطابور!', 1210, 700))):
        if t >= t0:
            k = EASE['back'](span(t, t0, t0 + .35))
            if name == 'eraser':
                poly(f, C, [(x - 75 * k, y - 30 * k), (x + 30 * k, y - 45 * k), (x + 40 * k, y + 20 * k), (x - 65 * k, y + 35 * k)], (150, 130, 240))
                poly(f, C, [(x + 30 * k, y - 45 * k), (x + 75 * k, y - 52 * k), (x + 85 * k, y + 13 * k), (x + 40 * k, y + 20 * k)], (200, 120, 60))
            elif name == 'sandwich':
                poly(f, C, [(x - 80 * k, y + 40 * k), (x + 80 * k, y + 40 * k), (x, y - 60 * k)], (110, 190, 240))
                poly(f, C, [(x - 70 * k, y + 18 * k), (x + 70 * k, y + 18 * k), (x + 60 * k, y + 2 * k), (x - 58 * k, y + 2 * k)], (70, 170, 80), ew=3)
            else:
                prop(f, C, 'tickets', x, y, 130 * k, 8 * math.sin(t * 4))
            p = C @ (x, y - 110, 1)
            tag(f, t - t0, label, p[0], p[1], [(190, 170, 250), (130, 210, 250), (150, 240, 170)][i], 70)
    sign(f, t - .2, 'سالم', 330, 30, 130)
    return f

@shot(29)
def s29(t, d):
    f, C = scene('class', *push(t, d, (1120, 720, 1.7), (1080, 710, 1.9)), blur=6)
    q = seated(t, 900, 1000, mouth='flat', band=True, lx=24 * E(t, .5, .9), head=6)
    q['a1'] = (78, 45); q['a0'] = (30, 60)
    s = K(1290, 1060, .72, face=-1, lean=8)
    s.update(face(t, (0, 'calm'), (.8, 'shock'), (2.0, 'worried')))
    s['r0'] = world(skeleton('khttaf', q), 'W1') + np.array((66, -8))
    kh_at_desk(f, C, t, q)
    put(f, C, 'salem', t, s, 1.9)
    counter(f, C, t, hms(7 - t), 250, 300, 1.0, True, .3)
    tag(f, t - 1.0, 'تعد بالعكس؟!', 1480, 190, (255, 200, 110), 90)
    return f

def battery(f, t, x, y, level):
    a = np.zeros((200, 360, 4), np.uint8)
    cv2.rectangle(a, (10, 30), (320, 170), (30, 20, 40, 255), -1); cv2.rectangle(a, (320, 75), (345, 125), (30, 20, 40, 255), -1)
    cv2.rectangle(a, (24, 44), (306, 156), (245, 245, 245, 255), -1)
    w = int(270 * level)
    if w > 8: cv2.rectangle(a, (30, 50), (30 + w, 150), (60, 60, 230, 255) if level < .35 else (80, 210, 90, 255), -1)
    place(f, prem(a), x, y, EASE['back'](span(t, 0, .35)), 6 * math.sin(t * 5))

@shot(30)
def s30(t, d):  # shrug
    f, C = scene('class', *push(t, d, (880, 700, 1.9), (900, 690, 2.05)), blur=6)
    u = E(t, .1, .55, 'back')
    q = seated(t, 900, 1000, eye='open', mouth='smile', head=11 * u, sq=1 + .04 * bump(t, .1, .8), lx=18, ly=-6)
    q['a0'] = (lerp(20, 55, u), lerp(20, 95, u)); q['a1'] = (lerp(20, 55, u), lerp(20, 95, u))
    kh_at_desk(f, C, t, q)
    if t > .8: battery(f, t - .8, 1440, 330, max(0, 1 - E(t, 1.2, 2.4)))
    write(f, t - 1.0, 'يمكن...', 420, 300, 100, dur=.6)
    return f

@shot(31)
def s31(t, d):  # battery fine. the piano arrives.
    hit = 1.65
    f, C = scene('class', 960, 640, kf(t, (0, 1.5), (hit - .05, 1.75), (hit + .4, 1.05, 'out'), (d, 1.1)), blur=2, shake=40 * impulse(t, hit, 3.5), t=t)
    class_kids(f, C, t, True, t > hit, hit)
    if t < hit:
        fear = E(t, .9, 1.4)
        q = seated(t, 960, 1000, mouth='flat' if fear < .5 else 'o', mo=int(8 * fear), wide=int(34 * fear), lx=22 * (1 - fear), ly=18 * (1 - fear), band=True, hx=5 * math.sin(t * 47) * fear)
        q['a1'] = (75, 90); q['a0'] = (30, 60)
        kh_at_desk(f, C, t, q)
    else:
        u = t - hit
        chair(f, C, 960 - 150 * clamp(u / .7), 850 - 420 * bump(u, 0, .75), 200 * EASE['out'](clamp(u / .7)))
        desk(f, C, 960, 1000 - abs(spring(t, hit, 60, 3.2, 5)), deg=spring(t, hit, 7, 3.2, 5))
    class_kids(f, C, t, False, t > hit, hit)
    if t >= hit:
        u = t - hit
        q = K(960, 1020, .68, shadow=False, mouth='o', mo=8, wide=30)
        launch(q, u, 360, 380, 240)
        put(f, C, 'khttaf', t, q, 2.0)
        prop(f, C, 'piano', 960, 560, 500 + u * 300, -4, .65 * clamp(1 - u / .4))
        for i in range(12):
            th = -math.pi * (i + .5) / 12; r_ = 90 + 620 * EASE['out'](clamp(u / 1.1))
            blit(f, C @ M(960 + math.cos(th) * r_, 760 + math.sin(th) * r_ * .7, 35, 45, 18 * math.sin(t * 7 + i), 1.0), film.NOTES[i % 4], clamp((1.4 - u) * 2))
        jolt(f, C, t, hit, 960, 760)
    else:
        counter(f, C, t, '00:00:00' if t > 1.1 else '00:00:01', 1500, 220, 1.15, True)
    if 0 <= t - hit < 2 / 60: f = 255 - f
    write(f, t - .1, 'البطارية تمام', 430, 220, 80) if t < 1.1 else None
    shout(f, t - hit - .15, 'البيانو وصل!', 1420, 280, 150)
    return f

def orbit_keys(f, C, t, x, y, rx, n=7):
    for i in range(n):
        a = t * 4 + i * TAU / n
        px, py = x + rx * math.cos(a), y + rx * .3 * math.sin(a)
        poly(f, C, [(px - 10, py - 28), (px + 10, py - 28), (px + 10, py + 28), (px - 10, py + 28)], (250, 250, 250) if i % 2 else (40, 30, 40), ew=5)

@shot(32)
def s32(t, d):  # on the floor, piano keys circling his head
    f, C = scene('class', *push(t, d, (900, 820, 1.75), (840, 830, 2.0)), blur=3)
    lying(f, C, 0, 990, 1000, .78, t, 'shut' if t < 2.4 else 'open', 'o' if t < 3 else 'flat', deg=spring(t, .1, 5, 2, 3))
    orbit_keys(f, C, t, 800, 660, 190)
    for i in range(6):
        u = (t * .7 + i / 6) % 1
        blit(f, C @ M(820 + 300 * u * math.cos(i), 760 - 260 * u, 35, 45, 25 * math.sin(t * 3 + i), .7), film.NOTES[i % 4], 1 - u)
    labels = ((0.15, 'نفس الوجع', 420, 250), (1.35, 'نفس الصوت', 1500, 330), (2.65, 'نفس المفاتيح', 900, 160))
    for t0, s_, x, y in labels:
        tag(f, t - t0, s_, x, y, (170, 190, 255), 86)
    return f

@shot(33)
def s33(t, d):
    f, C = scene('class', *push(t, d, (760, 640, 1.3), (820, 660, 1.45)))
    class_kids(f, C, t, True, True, -9, math.sin(t * 5))
    q = K(760, 1010, .6, expr='shock')
    q.update(face(t, (0, 'calm'), (.5, 'shock')))
    walk(q, t, 2.0, .35); q['x'] += 150 * math.sin(t * 2.2); q['face'] = 1 if math.cos(t * 2.2) > 0 else -1
    q['a0'] = (95, 40 + 30 * math.sin(t * 6)); q['a1'] = (95, 40 - 30 * math.sin(t * 6))
    put(f, C, 'teacher', t, q, .4)
    class_kids(f, C, t, False, True, -9, -math.sin(t * 5))
    shout(f, t - .8, 'بيانو؟!', 1450, 260, 200, (255, 255, 255))
    return f

@shot(34)
def s34(t, d):  # under the table: the hit was waiting
    f, C = scene('class', *push(t, d, (620, 850, 2.1), (640, 860, 2.4)), blur=5, tint=(1 - .45 * E(t, 1, 4), 1 - .5 * E(t, 1, 4), 1 - .5 * E(t, 1, 4)))
    lying(f, C, 1, 640, 1060, .62, t, 'open' if t > .6 else 'shut', 'flat')
    poly(f, C, [(360, 600), (920, 600), (920, 665), (360, 665)], (60, 120, 185), ew=8)
    for x in (375, 865): poly(f, C, [(x, 665), (x + 40, 665), (x + 40, 1090), (x, 1090)], (45, 95, 150), ew=7)
    fade = 1 - E(t, 4.2, 5.2)
    if fade > 0:
        clock_panel(f, t, '00:00:00', 1480, 300, 1.0, True, fade)
    whisper(f, t - 1.6, 'الضربة ما ضاعت', 960, 190, 120)
    write(f, t - 3.6, 'كانت تنتظرني', 1360, 780, 110, dur=1.2)
    f *= (1 - film.vignette() * .7 * E(t, 1, 3))[..., None]
    return f

# ================= level 2 =================
@shot(35)
def c2(t, d): return level_card(t, d, 'المستوى ٢', 'جدول الضربات', 'bg_bedroom', (80, 240, 160))

@shot(36)
def s36(t, d):  # a notebook
    f, C = scene('bg_bedroom', *push(t, d, (860, 620, 1.35), (900, 640, 1.55)))
    u = E(t, .1, .6, 'back')
    q = K(760, 1010, .74, 'kh_q', mouth='smile', ly=22, lx=12, head=7)
    r = np.array((900.0, lerp(1000, 790, u)))
    q['r0'] = r + (40, 20); q['r1'] = r + (-90, 30); q['h0'] = 'grip'; q['h1'] = 'grip'
    put(f, C, 'khttaf', t, q, .3)
    prop(f, C, 'notebook', r[0] - 10, r[1] - 20, 190, -4 + spring(t, .6, 6, 3, 5))
    write(f, t - .7, 'مواعيد الضربات', 1420, 320, 110, dur=.8)
    return f

def arrow(f, x0, y0, x1, y1, u, col=(255, 255, 255)):
    if u <= 0: return
    x, y = lerp(x0, x1, u), lerp(y0, y1, u)
    cv2.line(f, (int(x0), int(y0)), (int(x), int(y)), (30, 20, 40), 26, cv2.LINE_AA)
    cv2.line(f, (int(x0), int(y0)), (int(x), int(y)), col, 14, cv2.LINE_AA)
    s = 1 if x1 < x0 else -1
    for dy in (-34, 34):
        cv2.line(f, (int(x), int(y)), (int(x + 40 * s), int(y + dy)), col, 14, cv2.LINE_AA)

@shot(37)
def s37(t, d):  # the rule, drawn: touch -> 24 h -> boom (right to left)
    f, C = scene('bg_bedroom', 960, 540, 1.1 + .04 * t / d, blur=16, tint=(.52, .42, .38))
    cat_y = 520
    if t > .3:
        prop(f, np.eye(3), hands()['push'], 1560 - 40 * bump(t, .9, 1.3), cat_y, 280 * EASE['back'](span(t, .3, .7)), -60)
        tag(f, t - .5, 'لمسة قوية', 1560, 760, (120, 210, 255), 80)
    arrow(f, 1380, cat_y, 1180, cat_y, E(t, 1.4, 1.9))
    if t > 1.8:
        k = EASE['back'](span(t, 1.8, 2.2))
        disc(f, np.eye(3), 960, cat_y, 165 * k, (250, 245, 235), ew=12)
        a = E(t, 2.0, 3.2) * TAU
        cv2.ellipse(f, (960, cat_y), (int(135 * k), int(135 * k)), -90, 0, int(a * 180 / math.pi), (60, 170, 255), 26, cv2.LINE_AA)
        place(f, text('٢٤', 150, fill=(40, 30, 60), stroke=(255, 255, 255), sw=2), 960, cat_y, k)
        tag(f, t - 2.1, 'بعد يوم', 960, 760, (150, 240, 180), 80)
    arrow(f, 740, cat_y, 540, cat_y, E(t, 2.9, 3.4))
    if t > 3.3:
        k = EASE['back'](span(t, 3.3, 3.7))
        pts = [(360 + (230 if i % 2 == 0 else 120) * k * math.cos(i * TAU / 20 + t), cat_y + (230 if i % 2 == 0 else 120) * k * math.sin(i * TAU / 20 + t)) for i in range(20)]
        poly(f, np.eye(3), pts, (60, 190, 255), ew=10)
        shout(f, t - 3.45, 'بوم!', 360, cat_y, 150, (255, 255, 255))
        tag(f, t - 3.6, 'نفس الدقيقة', 360, 760, (150, 190, 255), 80)
    slam(f, t - .05, 'القانون', 960, 160, 150, fill=(255, 226, 60), stroke=(54, 20, 30), sw=13, extrude=14, ecol=(190, 60, 30))
    return f

def alarm(f, t, x, y, k=1.0):
    ring_ = math.sin(t * 60) * 9 * (1 if (t % 1.1) < .7 else .15)
    a = np.zeros((420, 420, 4), np.uint8)
    for sx in (-1, 1):
        cv2.circle(a, (210 + sx * 120, 95), 70, (30, 20, 40, 255), -1, cv2.LINE_AA); cv2.circle(a, (210 + sx * 120, 95), 58, (60, 190, 250, 255), -1, cv2.LINE_AA)
        cv2.line(a, (210 + sx * 80, 360), (210 + sx * 130, 405), (30, 20, 40, 255), 26, cv2.LINE_AA)
    cv2.circle(a, (210, 230), 165, (30, 20, 40, 255), -1, cv2.LINE_AA); cv2.circle(a, (210, 230), 150, (80, 80, 230, 255), -1, cv2.LINE_AA)
    cv2.circle(a, (210, 230), 120, (245, 248, 250, 255), -1, cv2.LINE_AA)
    cv2.line(a, (210, 230), (210, 140), (40, 30, 50, 255), 14, cv2.LINE_AA); cv2.line(a, (210, 230), (280, 260), (40, 30, 50, 255), 14, cv2.LINE_AA)
    place(f, prem(a), x + ring_, y, k, ring_)

@shot(38)
def s38(t, d):  # like an alarm clock
    f, C = scene('bg_bedroom', *push(t, d, (820, 620, 1.4), (860, 620, 1.55)), tint=WARM)
    q = K(660, 1010, .72, 'kh_q', mouth='smile', lx=24, head=5, eye='happy' if t > 1.9 else 'open')
    slap = bump(t, 1.4, 1.75)
    q['a0'] = (lerp(30, 100, E(t, .8, 1.4)) - 18 * slap, lerp(40, 20, E(t, .8, 1.4)))
    put(f, C, 'khttaf', t, q, .3)
    alarm(f, t, 1330, 520 + 30 * slap, EASE['back'](span(t, .1, .5)) * (1 - .06 * slap))
    tag(f, t - 1.0, 'منبه الوجع', 1340, 180, (90, 210, 255), 100)
    return f

@shot(39)
def s39(t, d):  # Salem throws a ball at noon
    f, C = scene('bg_schoolyard', *push(t, d, (960, 640, 1.22), (900, 650, 1.34)))
    s = K(1500, 1030, .72, face=-1)
    s.update(face(t, (0, 'calm'), (.5, 'happy'), (1.9, 'shock')))
    s['a0'] = (kf(t, (0, 20), (.55, 160), (.8, 70, 'out'), (1.4, 30)), kf(t, (0, 10), (.55, 60), (.8, 10), (1.4, 10)))
    s['lean'] = kf(t, (0, 0), (.55, -10), (.8, 14, 'out'), (1.5, 0))
    hit = 1.35
    q = K(760, 1030, .72, 'kh_q', head=-14 * impulse(t, hit, 4), lean=-9 * impulse(t, hit, 4), sq=1 + spring(t, hit, -.1, 3, 6),
          eye='shut' if hit <= t < hit + .35 else ('happy' if t > 2.0 else 'open'), mouth='smile')
    if t > 2.0:  # writes it down
        q['r0'] = np.array((900 + 26 * math.sin(t * 16), 820 + 8 * math.sin(t * 23))); q['h0'] = 'pencil'; q['r1'] = np.array((850, 870)); q['h1'] = 'grip'; q['ly'] = 24; q['lx'] = 18
    put(f, C, 'salem', t, s, .6)
    if t > 2.0: prop(f, C, 'notebook', 900, 860, 150, -8)
    put(f, C, 'khttaf', t, q, 1.2)
    if .7 <= t < 2.2:
        if t < hit:
            u = span(t, .7, hit); x, y = lerp(1400, 800, u), lerp(620, 540, u) - 130 * math.sin(math.pi * u)
        else:
            u = t - hit; x, y = 800 + 420 * u, 540 - 700 * u + 1500 * u * u
        ball(f, C, x, y, 55, t)
    jolt(f, C, t, hit, 800, 560, False)
    sign(f, t - .1, 'الاثنين الظهر', 300, 30, 90)
    shout(f, t - 1.9, 'ممتاز.', 1330, 260, 130, (140, 255, 170), (40, 130, 60))
    return f

@shot(40)
def s40(t, d):  # walks into a door
    hit = 1.35
    f, C = scene('bg_schoolyard', *push(t, d, (1480, 640, 1.5), (1520, 630, 1.62)), shake=22 * impulse(t, hit), t=t)
    x = kf(t, (0, 1000), (hit, 1585, 'lin'), (hit + .35, 1450, 'out'))
    q = K(x, 1000, .68, 'kh_side', lx=-10 if t < hit else 0, ly=16 if t < hit else 0, sq=1 + spring(t, hit, -.2, 3, 7), lean=-12 * impulse(t, hit, 3),
          eye='shut' if hit <= t < hit + .5 else 'open', mouth='smile' if t < hit else 'o', mo=5)
    if t < hit: walk(q, t, 2.0)
    put(f, C, 'khttaf', t, q, .4)
    jolt(f, C, t, hit, 1650, 620, False)
    shout(f, t - hit, 'دقّ!', 960, 260, 170, (255, 255, 255))
    sign(f, t - .1, 'الثلاثاء ١٠', 420, 30, 100)
    return f

def timetable(f, t, x, y):
    a = np.zeros((520, 600, 4), np.uint8)
    cv2.rectangle(a, (0, 0), (599, 519), (40, 30, 50, 255), -1); cv2.rectangle(a, (10, 10), (589, 509), (230, 244, 250, 255), -1)
    cv2.rectangle(a, (10, 10), (589, 130), (200, 130, 60, 255), -1)
    for yy in (260, 390): cv2.line(a, (20, yy), (579, yy), (180, 160, 140, 255), 4)
    o = prem(a)
    for s_, sz, yy, col in (('امتحان الرياضيات', 66, 70, (255, 255, 255)), ('يوم الأربعاء', 70, 195, (40, 30, 60)), ('الساعة ١٠', 90, 325, (200, 40, 40)), ('لا تنسى!', 60, 450, (60, 120, 60))):
        tx = text(s_, sz, fill=col, stroke=col, sw=0)
        x0, y0 = 300 - tx.shape[1] // 2, yy - tx.shape[0] // 2
        d_ = o[y0:y0 + tx.shape[0], x0:x0 + tx.shape[1]]
        d_[:] = tx + d_ * (1 - tx[..., 3:] / 255)
    place(f, o, x, y, EASE['back'](span(t, 0, .4)), -4 + spring(t, .3, 5, 2.5, 4))

@shot(41)
def s41(t, d):  # exam Wednesday 10: face drops
    f, C = scene('bg_hall_stairs', *push(t, d, (900, 620, 1.4), (880, 660, 1.6)))
    sad = E(t, 1.5, 2.1)
    q = K(700, 1020, .76, 'kh_q', lx=lerp(26, 10, sad), ly=lerp(-10, 24, sad), head=-4 + 12 * sad, lean=5 * sad, sq=1 - .06 * sad,
          wide=int(25 * bump(t, 1.4, 2.2)), slant=int(45 * sad), mouth='smile' if t < 1.5 else 'sad', band=True)
    q['a0'] = (lerp(20, 55, E(t, 1.4, 1.9)), lerp(10, 110, E(t, 1.4, 1.9)))
    put(f, C, 'khttaf', t, q, .3)
    timetable(f, t - .1, 1370, 500)
    if t > 1.9: counter(f, C, t, '23:59:' + f'{int(59 - (t - 1.9)):02d}', 420, 250, .8, True, 1.9)
    return f

def helmet(f, C, q, dy=0.0):
    J = skeleton('khttaf', q)
    n = world(J, 'neck'); top = J['c'].heads[0].shape[0] * J['c'].head_k * J['k']
    rot = math.radians(q['rot'])
    up = np.array((math.sin(rot) * q['face'], -math.cos(rot)))
    p = n + up * top * .84
    prop(f, C, 'helmet', p[0], p[1] + top * .07 + dy, top * .74, q['rot'] * q['face'] + q['head'], flip=False, ay=.5)

def table(f, C, x, y, w):
    poly(f, C, [(x - w / 2, y), (x + w / 2, y), (x + w / 2, y + 45), (x - w / 2, y + 45)], (60, 125, 190), ew=7)
    for dx in (-w / 2 + 30, w / 2 - 70): poly(f, C, [(x + dx, y + 45), (x + dx + 40, y + 45), (x + dx + 40, y + 260), (x + dx, y + 260)], (45, 95, 150), ew=7)

def plate_food(f, C, x, y, t, rot=0.0):
    p = C @ (x, y, 1); s = C[0, 0]
    cv2.ellipse(f, (int(p[0]), int(p[1])), (int(110 * s), int(26 * s)), rot, 0, 360, (245, 245, 245), -1, cv2.LINE_AA)
    cv2.ellipse(f, (int(p[0]), int(p[1])), (int(110 * s), int(26 * s)), rot, 0, 360, (60, 40, 40), 4, cv2.LINE_AA)
    cv2.ellipse(f, (int(p[0]), int(p[1] - 14 * s)), (int(75 * s), int(28 * s)), rot, 180, 360, (215, 240, 250), -1, cv2.LINE_AA)
    drumstick(f, C, x + 14, y - 40, rot)

def drumstick(f, C, x, y, rot, k=1.0):
    p = C @ (x, y, 1); s = C[0, 0] * k
    a = math.radians(rot - 25); d_ = np.array((math.cos(a), math.sin(a)))
    q = p[:2] + d_ * 62 * s
    cv2.line(f, tuple(np.int32(p[:2])), tuple(np.int32(q)), (225, 240, 250), int(13 * s), cv2.LINE_AA)
    cv2.circle(f, tuple(np.int32(q)), int(11 * s), (225, 240, 250), -1, cv2.LINE_AA)
    cv2.ellipse(f, tuple(np.int32(p[:2])), (int(38 * s), int(27 * s)), math.degrees(a), 0, 360, (40, 110, 195), -1, cv2.LINE_AA)
    cv2.ellipse(f, tuple(np.int32(p[:2])), (int(38 * s), int(27 * s)), math.degrees(a), 0, 360, (25, 60, 110), 4, cv2.LINE_AA)

def eating(t, x=860, g=1060, **kw):
    q = K(x, g, .72, 'kh_q', shadow=False, legs=False, **kw)
    return q

@shot(42)
def s42(t, d):  # helmet at lunch
    f, C = scene('bg_schoolyard', *push(t, d, (880, 680, 1.55), (880, 660, 1.75)), blur=2)
    q = eating(t, eye='happy', mouth='o' if math.sin(t * 7) > 0 else 'smile', mo=3, head=4 * math.sin(t * 7))
    m = E(math.sin(t * 5) * .5 + .5, 0, 1)
    spoon_at = np.array((lerp(1000, 905, m), lerp(850, 690, m)))
    q['r0'] = spoon_at; q['h0'] = 'grip'; q['r1'] = np.array((760.0, 880.0))
    put(f, C, 'khttaf', t, q, .2)
    on = E(t, .2, .6, 'back')
    helmet(f, C, q, -400 * (1 - on))
    table(f, C, 920, 880, 640); plate_food(f, C, 1010, 872, t)
    prop(f, C, 'spoon', spoon_at[0] + 24, spoon_at[1] - 10, 100, 55 - 40 * m)
    actor(f, C, 'khttaf', q, only_hand=0)
    sign(f, t - .1, 'الثلاثاء الظهر', 420, 30, 100)
    tag(f, t - .9, 'احتياط!', 1450, 360, (90, 220, 255), 100)
    return f

@shot(43)
def s43(t, d):  # the hit arrives: chicken flies, helmet bonks the ceiling
    hit = 1.9
    u = t - hit
    f, C = scene('bg_schoolyard', 900, kf(t, (0, 680), (hit, 680), (hit + .35, 520, 'out'), (d, 640)), kf(t, (0, 1.4), (hit, 1.55), (hit + .35, 1.18, 'out')),
                 shake=34 * impulse(t, hit + .45, 4), t=t)
    q = eating(t, mouth='smile', eye='happy') if t < hit else K(860, 1060, .72, mouth='o', mo=8, wide=30, shadow=False)
    if t < hit:
        q['r0'] = np.array((960, 800.0)); q['r1'] = np.array((760.0, 880.0))
    else:
        q['lift'] = kf(u, (0, 0), (.45, 470, 'out'), (1.3, 60, 'in_')); q['sq'] = 1 + spring(t, hit + .45, -.22, 3, 6)
        q['a0'] = (130, 30 + 30 * math.sin(t * 20)); q['a1'] = (130, 30 - 30 * math.sin(t * 20)); q['l0'] = 30 * math.sin(t * 18); q['l1'] = -30 * math.sin(t * 18)
    m = K(lerp(380, 430, E(t, 0, .8)), 1060, .62)
    m.update(face(t, (0, 'happy'), (hit + .1, 'shock')))
    m['a0'] = (40, 30); m['a1'] = (70, 60)
    put(f, C, 'mom', t, m, 2.4)
    put(f, C, 'khttaf', t, q, .2)
    helmet(f, C, q)
    table(f, C, 920, 880, 640)
    if t < hit:
        plate_food(f, C, 1010, 872, t)
    else:
        plate_food(f, C, 1010 + 260 * u, 872 - 900 * u + 900 * u * u, t, 300 * u)
        drumstick(f, C, 1030 - 120 * u, 800 - 1100 * u + 1000 * u * u, 700 * u, 1.3)
        jolt(f, C, t, hit, 880, 700)
        jolt(f, C, t, hit + .45, 880, 190, False)
    sign(f, t - .1, 'دجاج!', 1500, 30, 110) if t < hit else shout(f, t - hit - .45, 'طاخ!', 1400, 250, 200, (255, 255, 255))
    return f

@shot(44)
def s44(t, d):  # knocks on the helmet
    f, C = scene('bg_schoolyard', *push(t, d, (900, 620, 1.65), (900, 600, 1.85)), blur=5)
    q = K(900, 1090, .84, eye='happy' if t > 1.5 else 'open', ly=-20 if t < 1.5 else 0, mouth='smile', head=4 * math.sin(t * 16) * (t < 1.4))
    J = skeleton('khttaf', q); n = world(J, 'neck'); top = J['c'].heads[0].shape[0] * J['c'].head_k * J['k']
    knock = abs(math.sin(t * 8))
    if t > .2:
        q['r1'] = n + np.array((top * .42 + 26 * knock, -top * .78)); q['h1'] = 'point' if False else 'fist'
    put(f, C, 'khttaf', t, q, .2)
    helmet(f, C, q)
    actor(f, C, 'khttaf', q, only_hand=1)
    if t > .2 and knock < .25:
        p = C @ (*(n + np.array((top * .35, -top * .85))), 1); ring(f, p[0], p[1], .3, 110)
    tag(f, t - .3, 'ما توقف الضربة', 420, 300, (110, 170, 255), 80)
    tag(f, t - 1.5, 'توقف السقف ✓' if False else 'بس توقف السقف', 1500, 420, (150, 240, 180), 80)
    return f

def coins(f, C, t, x, y, n=16):
    r = np.random.default_rng(12)
    for i in range(n):
        t0 = r.uniform(0, 1.4)
        u = (t - t0) % 1.6
        if t < t0: continue
        cx = x + r.uniform(-380, 380); cy = y - 500 + 640 * u * u + r.uniform(-60, 60)
        w = abs(math.cos(u * 11 + i))
        p = C @ (cx, cy, 1)
        cv2.ellipse(f, (int(p[0]), int(p[1])), (int(28 * w) + 3, 28), 0, 0, 360, (40, 190, 250), -1, cv2.LINE_AA)
        cv2.ellipse(f, (int(p[0]), int(p[1])), (int(28 * w) + 3, 28), 0, 0, 360, (20, 100, 170), 4, cv2.LINE_AA)

@shot(45)
def s45(t, d):  # "this is business"
    f, C = scene('bg_schoolyard', *push(t, d, (960, 640, 1.5), (960, 640, 1.75)), blur=6, tint=WARM)
    q = K(960, 1180, 1.15, lean=-4 + 8 * E(t, 1.0, 1.5), head=8 * math.sin(t * 2.4))
    q.update(face(t, (0, 'shock'), (1.2, 'calm'), (2.5, 'happy')))
    u = E(t, 1.8, 2.4, 'back')
    q['r0'] = np.array((960 - lerp(260, 40, u) - 18 * math.sin(t * 12) * u, lerp(1150, 900, E(t, .8, 1.5))))
    q['r1'] = np.array((960 + lerp(260, 40, u) + 18 * math.sin(t * 12) * u, lerp(1150, 900, E(t, .8, 1.5))))
    put(f, C, 'salem', t, q, .4)
    if t > 2.6: coins(f, C, t - 2.6, 960, 700)
    shout(f, t - 2.9, 'تجارة!', 1470, 300, 200, (80, 230, 255))
    return f

@shot(46)
def s46(t, d):  # organising his life: drawing a coloured table on the wall
    f, C = scene('bg_bedroom', *push(t, d, (1080, 520, 1.35), (1120, 520, 1.5)))
    x0, y0, cw, ch = 1000, 230, 100, 80
    n = int(clamp(t / (d * .85)) * 15)
    poly(f, C, [(x0 - 20, y0 - 20), (x0 + 5 * cw + 20, y0 - 20), (x0 + 5 * cw + 20, y0 + 3 * ch + 20), (x0 - 20, y0 + 3 * ch + 20)], (235, 245, 250))
    cols = [(120, 120, 245), (90, 200, 245), (130, 220, 140), (240, 180, 110), (220, 140, 220)]
    for i in range(15):
        cx, cy = x0 + (4 - i % 5) * cw, y0 + (i // 5) * ch
        if i < n: poly(f, C, [(cx + 6, cy + 6), (cx + cw - 6, cy + 6), (cx + cw - 6, cy + ch - 6), (cx + 6, cy + ch - 6)], cols[i % 5], ew=3)
    i = min(n, 14)
    tip = np.array((x0 + (4 - i % 5) * cw + 50 + 30 * math.sin(t * 22), y0 + (i // 5) * ch + 40 + 14 * math.sin(t * 31)))
    q = K(lerp(880, 930, E(t, 0, 1)), 760 + 250, .72, 'kh_q', lx=20, ly=-14, mouth='flat', head=-4)
    q['r0'] = np.array((clamp(tip[0] - 20, 960, 1150), clamp(tip[1] + 60, 560, 800))); q['h0'] = 'pencil'
    q['a1'] = (30, 60)
    put(f, C, 'khttaf', t, q, .5)
    sign(f, t - .2, 'جدول حياتي', 330, 30, 100)
    return f

@shot(47)
def s47(t, d):  # rule one: no touching at bedtime
    f, C = scene('bg_hall_stairs', *push(t, d, (620, 560, 1.35), (560, 560, 1.55)), tint=EVE)
    q = K(880, 1020, .74, 'kh_q', face=-1, mouth='flat', slant=-30, head=-4)
    u = E(t, .4, .9, 'back')
    q['a0'] = (lerp(20, 105, u), lerp(10, -8, u)); q['h0'] = 'point'
    v = E(t, 1.7, 2.1, 'back')
    q['a1'] = (lerp(20, 60, v), lerp(10, 100 + 14 * math.sin(t * 9), v)); q['h1'] = 'push'
    put(f, C, 'khttaf', t, q, .5)
    p = C @ (270, 330, 1)
    sign(f, t - .2, 'ممنوع اللمس', p[0] + 20, p[1] - 320, 84, wood=(50, 50, 190))
    tag(f, t - 1.5, 'القاعدة ١', 1520, 300, (90, 220, 255), 100)
    return f

def bed_night(t, cy=760, z=1.7, shake=0.0, cx=330):
    return scene('bg_bedroom', max(cx, 965 / z), cy, z, tint=(.55, .45, .44), shake=shake, t=t)

@shot(48)
def s48(t, d):  # the cat at 2 am, and the next night
    half = d * .52
    if t < half:
        jump = 1.0
        f, C = bed_night(t, 700, 1.7 + .08 * t / half, 14 * impulse(t, jump))
        lying(f, C, 0, 340, 700, .52, t, 'shut' if t < jump else 'open', 'flat' if t < jump else 'o')
        u = span(t, .35, jump)
        if t < jump: cat(f, C, lerp(720, 380, u), lerp(700, 610, u) - 230 * math.sin(math.pi * u), .9, t)
        else: cat(f, C, 380 + 120 * E(t, jump + .5, half), 610 + spring(t, jump, 14, 3, 5), .9, t)
        jolt(f, C, t, jump, 370, 640, False)
        clock_panel(f, t, '02:00', 1450, 260, 1.15)
        shout(f, t - jump, 'مياو!', 1250, 650, 130, (255, 200, 90))
    else:
        u = t - half; hit = .85
        f, C = bed_night(t, 640, 1.45, 30 * impulse(u, hit, 4))
        if u < hit:
            lying(f, C, 0, 340, 700, .52, t, 'shut', 'flat')
        else:
            v = u - hit
            lying(f, C, 0, 340 + 130 * E(v, 0, 1.0), 700 - kf(v, (0, 0), (.4, 190, 'out'), (.95, -110, 'in_')), .62, t, 'open', 'o', deg=kf(v, (0, 0), (.95, -360, 'out')))
            jolt(f, C, u, hit, 370, 640)
        clock_panel(f, t, '02:00', 1450, 260, 1.15, True)
        tag(f, u - .1, 'ثاني ليلة', 1440, 520, (200, 140, 255), 100)
    return f

@shot(49)
def s49(t, d):  # rule two: no football before an exam
    f, C = scene('bg_hall_stairs', *push(t, d, (960, 680, 1.35), (900, 700, 1.5)))
    kick = .9
    q = K(760, 1020, .74, 'kh_side', mouth='flat' if t < 1.8 else 'smile', slant=-25 if t < 1.6 else 0, lean=-6 * bump(t, .5, 1.4))
    q['l0'] = kf(t, (0, 0), (.6, -35), (kick, 55, 'out'), (1.5, 0))
    q['a0'] = (50, 30); q['a1'] = (80, 40)
    if t > 2.1:
        q['x'] = lerp(760, 900, E(t, 2.1, 2.6)); walk(q, t, 2.2, bump(t, 2.0, 2.8) * .6); q['eye'] = 'happy' if t > 2.7 else 'open'
    put(f, C, 'khttaf', t, q, .4)
    u = max(0, t - kick)
    bx = 880 + min(u, 1.2) * 520; by = 970 - abs(math.sin(min(u, 1.2) * 7)) * 160 * (1 - min(u, 1.2) / 1.2)
    ball(f, C, bx, by, 52, u * .6)
    jolt(f, C, t, kick, 880, 960, False)
    tag(f, t - .1, 'القاعدة ٢', 420, 260, (90, 220, 255), 100)
    write(f, t - 2.0, 'احتياط', 1450, 300, 120)
    return f

@shot(50)
def s50(t, d):  # the rice sack falls on him
    hit = 3.1
    f, C = scene('bg_grocer', *push(t, d, (960, 600, 1.15), (1060, 600, 1.35)), shake=30 * impulse(t, hit, 5), t=t)
    b = K(420, 1010, .66)
    b.update(face(t, (0, 'happy'), (hit + .1, 'shock'), (hit + 1.0, 'calm')))
    b['a1'] = (70, 60 + 25 * math.sin(t * 3))
    x = kf(t, (0, 1650), (2.4, 1280, 'lin'))
    q = K(x, 1010, .68, 'kh_side', face=-1, sq=1 + spring(t, hit, -.28, 3, 6), eye='shut' if hit <= t < hit + .4 else 'open', mouth='smile' if t < hit + .8 else 'flat')
    if t < 2.4: walk(q, t, 1.8)
    q['a0'] = (20, 15)
    put(f, C, 'buhamad', t, b, 1.0)
    put(f, C, 'khttaf', t, q, .4)
    fall = clamp((t - (hit - .45)) / .45)
    u = max(0, t - hit)
    sx, sy = (1560, 170) if fall <= 0 else (lerp(1560, 1280, fall), lerp(170, 560, fall * fall))
    if u: sx, sy = 1280 + 230 * min(u, 1), 560 + min(520 * u * u * 2, 400) - 240 * bump(u, 0, .4)
    prop(f, C, 'sack', sx, sy, 190, 25 * math.sin(t * 5) * (fall > 0) + 200 * min(u, .6))
    dust(f, C, t, hit, 1280, 640, 30, 300, 9, (235, 240, 245))
    jolt(f, C, t, hit, 1280, 600, False)
    sign(f, t - .2, 'دكان بو حمد', 420, 30, 100)
    write(f, t - hit - .5, 'ولا حسيت', 1450, 240, 100)
    return f

def ledger_scene(f, C, t, x, y, h=170):
    prop(f, C, 'ledger', x, y, h, -3)

@shot(51)
def s51(t, d):  # the debt ledger: everything "tomorrow"
    f, C = scene('bg_grocer', *push(t, d, (560, 620, 1.6), (560, 600, 1.85)), blur=1)
    b = K(560, 1080, .82, head=6 + 3 * math.sin(t * 2), lean=5)
    b.update(face(t, (0, 'calm'), (2.4, 'happy')))
    w = E(t, 1.0, 1.4)
    b['r0'] = np.array((480.0, 830.0)); b['r1'] = np.array((650 + 40 * math.sin(t * 14) * w, 800 + 10 * math.sin(t * 20) * w))
    put(f, C, 'buhamad', t, b, .3)
    op = E(t, .1, .6, 'back')
    ledger_scene(f, C, t, 570, 835, 200 * op + 1)
    actor(f, C, 'buhamad', b, only_hand=1)
    for i in range(3):
        write(f, t - 1.0 - i * .65, 'على باجر', 1480 - 60 * i, 260 + 190 * i, 90, dur=.5, fill=(40, 40, 160))
    return f

@shot(52)
def s52(t, d):  # ledger and band, side by side
    f, C = scene('bg_grocer', *push(t, d, (900, 660, 1.35), (900, 640, 1.5)))
    b = K(620, 1030, .68)
    b.update(face(t, (0, 'happy'), (2.0, 'calm'), (2.8, 'shock')))
    b['a1'] = (75 + 12 * math.sin(t * 4), 55 + 20 * math.sin(t * 5)) if t < 2.2 else (30, 20)
    b['a0'] = (35, 95)
    q = K(1200, 1030, .68, 'kh_q', face=-1, band=True, lx=12, mouth='smile', head=6 * E(t, 2.2, 2.6), eye='happy' if t > 3.2 else 'open')
    q['a0'] = (lerp(20, 70, E(t, 2.2, 2.7)), lerp(10, 100, E(t, 2.2, 2.7)))
    put(f, C, 'buhamad', t, b, .3); put(f, C, 'khttaf', t, q, 1.6)
    h = world(skeleton('buhamad', b), 'H0')
    ledger_scene(f, C, t, h[0] + 20, h[1] - 30, 130)
    tag(f, t - .7, 'الرز: باجر', 420, 300, (150, 210, 255), 90)
    counter(f, C, t, hms(3600 * 20 - t), 1500, 300, .85, True, 2.4)
    return f

def hold_cushion(q, t, x, y, w=120):
    q['r0'] = np.array((x + w * .5, y + 6 * math.sin(t * 7))); q['r1'] = np.array((x - w * .5, y + 6 * math.sin(t * 7)))
    q['h0'] = 'grip'; q['h1'] = 'grip'

@shot(53)
def s53(t, d):  # into the exam hugging a cushion
    f, C = scene('class', *push(t, d, (900, 680, 1.2), (960, 680, 1.4)))
    class_kids(f, C, t, True, False, 0, math.sin(t * 2) * .4)
    x = lerp(1680, 1000, E(t, 0, 2.4, 'lin'))
    q = K(x, 1030, .72, 'kh_q', face=-1, mouth='smile', head=5 * math.sin(t * 6), lx=8)
    if t < 2.4:
        q['l0'] = 22 * math.sin(TAU * 1.8 * t); q['l1'] = -22 * math.sin(TAU * 1.8 * t); q['lift'] = 14 * abs(math.cos(TAU * 1.8 * t))
    cx, cy = x - 45, 860 - q['lift']
    hold_cushion(q, t, cx, cy, 150)
    class_kids(f, C, t, False, False, 0, 0)
    put(f, C, 'khttaf', t, q, .4)
    prop(f, C, 'cushion', cx, cy, 150, 5 * math.sin(t * 7))
    actor(f, C, 'khttaf', q, only_hand=0); actor(f, C, 'khttaf', q, only_hand=1)
    sign(f, t - .2, 'الأربعاء', 400, 30, 130)
    return f

@shot(54)
def s54(t, d):
    f, C = scene('class', *push(t, d, (960, 670, 1.4), (940, 690, 1.55)), blur=2)
    tc = K(1330, 1040, .66, face=-1, lean=7 * E(t, .3, .8))
    tc.update(face(t, (0, 'calm'), (2.6, 'shock')))
    tc['a0'] = (kf(t, (0, 20), (.6, 80), (2.0, 80), (2.6, 40)), kf(t, (0, 10), (.6, 80 + 20), (2.0, 90), (2.6, 30))); tc['a1'] = (15, 100)
    q = K(760, 1030, .72, 'kh_q', head=-5, lx=18, mouth='o' if 2.0 < t < 3.6 else 'smile', mo=3, eye='happy' if t > 3.4 else 'open', slant=-25 if t > 3.0 else 0)
    hold_cushion(q, t, 815, 860, 140)
    put(f, C, 'teacher', t, tc, .9)
    put(f, C, 'khttaf', t, q, .2)
    prop(f, C, 'cushion', 815, 860, 150, 4 * math.sin(t * 3))
    actor(f, C, 'khttaf', q, only_hand=0); actor(f, C, 'khttaf', q, only_hand=1)
    tag(f, t - .4, 'تبي تنام؟', 1460, 280, (255, 200, 120), 90)
    shout(f, t - 2.4, 'أبي أنجح!', 500, 260, 140, (140, 255, 170), (40, 130, 60))
    return f

@shot(55)
def s55(t, d):  # cushion behind his back, ten seconds to ten, keeps writing
    hit = 3.0
    f, C = scene('class', *push(t, d, (960, 740, 1.75), (960, 730, 1.95)), blur=2, shake=22 * impulse(t, hit, 5), t=t)
    u = E(t, .5, 1.4)
    chair(f, C, 960, 905)
    prop(f, C, 'bigcushion', lerp(1300, 960, u), 790, 300, lerp(30, 0, u) + spring(t, hit, 8, 3, 6))
    push_ = bump(t, hit, hit + .5)
    q = seated(t, 960, 1000, lean=lerp(3, -8, E(t, 1.4, 2.4)) - 7 * push_, mouth='flat', ly=24, lx=-4 * math.sin(t * 3), head=6 - 10 * push_, eye='blink' if hit < t < hit + .3 else 'open')
    q['r0'] = np.array((990 + 40 * math.sin(t * 9), 905 + 5 * math.sin(t * 17))); q['h0'] = 'pencil'
    q['r1'] = np.array((870.0, 915.0))
    if .4 < t < 1.4:  # reaching behind to place the cushion
        q['r1'] = np.array((lerp(1180, 1040, u), 800.0))
    put(f, C, 'khttaf', t, q, 2.0, .6)
    desk(f, C, 960, 1000)
    poly(f, C, [(900, 880), (1060, 880), (1075, 915), (885, 915)], (245, 248, 250), ew=4)
    actor(f, C, 'khttaf', q, only_hand=0)
    v = '00:00:03' if t < 1.0 else '00:00:02' if t < 2.0 else '00:00:01' if t < hit else '00:00:00'
    counter(f, C, t, v, 1500, 230, 1.15, True)
    jolt(f, C, t, hit, 960, 720)
    tag(f, t - hit - .5, 'سؤال ٣ ...', 420, 320, (150, 240, 180), 80)
    return f

def exam_paper(f, t, x, y, k):
    a = np.zeros((420, 320, 4), np.uint8)
    cv2.rectangle(a, (0, 0), (319, 419), (50, 40, 60, 255), -1); cv2.rectangle(a, (8, 8), (311, 411), (244, 250, 252, 255), -1)
    for yy in range(190, 390, 38): cv2.line(a, (34, yy), (286, yy), (210, 180, 150, 255), 5)
    o = prem(a)
    tx = text('٧ / ١٠', 100, fill=(220, 30, 30), stroke=(220, 30, 30), sw=1)
    d_ = o[40:40 + tx.shape[0], 160 - tx.shape[1] // 2:160 - tx.shape[1] // 2 + tx.shape[1]]
    d_[:] = tx[:d_.shape[0], :d_.shape[1]] + d_ * (1 - tx[:d_.shape[0], :d_.shape[1], 3:] / 255)
    place(f, o, x, y, k, -6 + 4 * math.sin(t * 3))

@shot(56)
def s56(t, d):
    f, C = scene('bg_hall_stairs', *push(t, d, (900, 640, 1.35), (900, 620, 1.5)), tint=WARM)
    u = E(t, .1, .6, 'back')
    q = K(760, 1020, .76, 'kh_q', eye='happy', mouth='laugh', mo=4, head=-6, lift=40 * abs(math.sin(t * 6)) * E(t, .8, 1.2))
    px, py = 975.0, lerp(900, 660, u)
    q['r0'] = np.array((px - 20, py + 80 - q['lift'])); q['h0'] = 'grip'
    q['a1'] = (lerp(20, 130, u), 30 + 25 * math.sin(t * 9))
    put(f, C, 'khttaf', t, q, .3)
    p = C @ (px + 20, py - q['lift'], 1)
    exam_paper(f, t, p[0], p[1], .85 * u)
    actor(f, C, 'khttaf', q, only_hand=0)
    shout(f, t - 1.5, 'أحسن درجة!', 1460, 330, 140, (255, 226, 60))
    motes(f, C, t, 50, (60, 210, 255), 7, 200, 33, 1.4, .9)
    return f

def queue(f, C, t, cheer=False, look=0.0):  # three children standing in line
    for i, (name, x) in enumerate((('girl', 340), ('boy', 590), ('nora', 820))):
        q = K(x, 1040 - (22 * abs(math.sin(t * 7 + i)) if cheer else 5 * abs(math.sin(t * 2 + i))), .66 if name != 'nora' else .78)
        q.update(face(t, (0, 'happy')))
        if cheer: clap(name, q, t, i * 1.3)
        else: q['a0'] = (18 + 8 * math.sin(t * 3 + i), 14); q['a1'] = (18 + 8 * math.sin(t * 2.6 + i), 14)
        put(f, C, name, t, q, i * 1.9)

@shot(57)
def s57(t, d):  # Wednesday afternoon: Salem sells tickets
    f, C = scene('bg_market_hill', *push(t, d, (960, 620, 1.15), (1040, 640, 1.32)))
    queue(f, C, t)
    q = K(1200, 1040, .76, face=-1)
    q.update(face(t, (0, 'happy')))
    J = skeleton('salem', q); c = world(J, 'S0')
    q['r0'] = np.array((c[0] - 120 - 40 * E(t, 1.6, 2.2), c[1] + 60 + 15 * math.sin(t * 6)))
    q['a1'] = (60, 100 + 20 * math.sin(t * 5))
    put(f, C, 'salem', t, q, .6)
    h = world(skeleton('salem', q), 'H0')
    prop(f, C, 'tickets', h[0] - 10, h[1], 100, 10 * math.sin(t * 5))
    sign(f, t - .2, 'الأربعاء العصر', 1480, 30, 100)
    tag(f, t - 1.3, 'تذاكر!', 520, 360, (100, 220, 255), 100)
    return f

CARD = dict(wood=(140, 195, 232), ink=(30, 20, 60), edge=(245, 250, 255))

def cardboard(f, t, t0, label, x, y, size=84):
    sign(f, t - t0, label, x, y, size, ropes=False, **CARD)

@shot(58)
def s58(t, d):
    f, C = scene('bg_market_hill', *push(t, d, (1100, 640, 1.4), (1060, 620, 1.5)), blur=1)
    queue(f, C, t, t > 1.4)
    q = K(1170, 1060, .84, face=-1, lift=20 * bump(t, .3, .8))
    q.update(face(t, (0, 'happy')))
    u = E(t, .2, .8, 'back')
    q['a0'] = (lerp(20, 140, u), 20 + 30 * math.sin(t * 8)); q['a1'] = (lerp(20, 100, u), 50 + 30 * math.sin(t * 8 + 2))
    put(f, C, 'salem', t, q, .6)
    cardboard(f, t, .5, 'العرض الساعة ٥', 1450, 60)
    tag(f, t - 1.2, 'بريال!', 560, 280, (90, 230, 160), 110)
    return f

@shot(59)
def s59(t, d):  # he flies over the queue; applause; encore
    hit = .25
    f, C = scene('bg_market_hill', 960, kf(t, (0, 640), (.6, 520, 'out'), (1.6, 600)), 1.15, shake=30 * impulse(t, hit, 5), t=t)
    queue(f, C, t, t > 1.0)
    u = t - hit
    q = K(1500, 1040, .66, 'kh_q', face=-1, shadow=False, mouth='o', mo=8, wide=20)
    if u >= 0:
        q['x'] = kf(u, (0, 1500), (1.1, 1050, 'lin'))
        q['lift'] = kf(u, (0, 0), (.55, 520, 'out'), (1.1, 0, 'in_'))
        q['rot'] = kf(u, (0, 0), (1.1, 360)) % 360
        q['sq'] = 1 + spring(t, hit + 1.1, -.2, 3, 6)
        q['a0'] = (140, 20); q['a1'] = (140, 20)
        if u > 1.3: q.update(eye='happy', mouth='laugh', mo=4); q['a0'] = (40, 40); q['a1'] = (140, 30 + 30 * math.sin(t * 10)); q['shadow'] = True
    s = K(1640, 1050, .66, face=-1)
    s.update(face(t, (0, 'happy')))
    clap('salem', s, t)
    put(f, C, 'salem', t, s, .6)
    put(f, C, 'khttaf', t, q, .3)
    jolt(f, C, t, hit, 1500, 820, False)
    shout(f, t - 1.2, 'براڤو!' if False else 'برافو!', 520, 300, 160, (255, 226, 60))
    shout(f, t - 2.5, 'مرة ثانية!', 1350, 240, 130, (150, 255, 180), (40, 130, 60))
    motes(f, C, t, 50, (60, 210, 255), 7, 220, 33, 1.4, .9 * E(t, 1.2, 1.6))
    return f

def held_board(f, C, t, name, q, label, size=72):  # the hands grip its bottom edge
    J = skeleton(name, q); m = (world(J, 'H0') + world(J, 'H1')) / 2
    p = C @ (m[0], m[1], 1)
    img = board(label, int(size * C[0, 0]), ropes=False, **CARD)
    blit(f, M(p[0], p[1] + 30, img.shape[1] / 2, img.shape[0] - 10, 3 * math.sin(t * 2.2)), img)

def board_pose(t, x=960, g=1060, s=.86, up=1.0):
    q = K(x, g, s)
    y = lerp(g - 150, g - 300, up)
    q['r0'] = np.array((x - 175.0, y)); q['r1'] = np.array((x + 175.0, y))
    return q

@shot(60)
def s60(t, d):  # Salem measures every hit in pianos
    f, C = scene('bg_market_hill', *push(t, d, (960, 620, 1.3), (960, 600, 1.45)), blur=5)
    q = board_pose(t, up=E(t, .5, 1.0, 'back'))
    q.update(face(t, (0, 'calm'), (1.5, 'happy')))
    put(f, C, 'salem', t, q, .6)
    held_board(f, C, t, 'salem', q, 'ربع بيانو' if t > 1.2 else '...', 90)
    actor(f, C, 'salem', q, only_hand=0); actor(f, C, 'salem', q, only_hand=1)
    prop(f, C, 'piano', 1500, 500 + 14 * math.sin(t * 3), 250, 4 * math.sin(t * 2))
    tag(f, t - .3, 'وحدة القياس', 400, 300, (90, 220, 255), 90)
    return f

@shot(61)
def s61(t, d):  # two boards swap
    sw = d * .52
    f, C = scene('bg_market_hill', *push(t, d, (960, 600, 1.45), (960, 600, 1.55)), blur=6)
    dip = bump(t, sw - .25, sw + .25)
    q = board_pose(t, up=1 - dip)
    q.update(face(t, (0, 'happy'), (sw, 'shock'), (sw + .7, 'happy')))
    put(f, C, 'salem', t, q, .6)
    first = t < sw
    held_board(f, C, t, 'salem', q, 'ربع بيانو' if first else 'عشر بيانو', 90)
    actor(f, C, 'salem', q, only_hand=0); actor(f, C, 'salem', q, only_hand=1)
    if first: prop(f, C, 'sack', 420, 620, 280, 8 * math.sin(t * 4))
    else:
        poly(f, C, [(330, 420), (520, 420), (520, 800), (330, 800)], (160, 150, 40), ew=10); disc(f, C, 490, 615, 16, (60, 200, 250), ew=4)
    tag(f, t - .1 if first else t - sw, 'كيس الرز' if first else 'الباب', 420, 250, (150, 210, 255), 90)
    n = 1 if not first else 3
    for i in range(n):
        prop(f, C, 'piano', 1500 + 60 * (i - (n - 1) / 2), 430 + 150 * i, 190 if first else 110, 6 * math.sin(t * 4 + i))
    return f

@shot(62)
def s62(t, d):  # "who can stop me today?"
    dark = E(t, 1.5, 4.5)
    f, C = scene('bg_market_hill', *push(t, d, (960, 640, 1.5), (960, 600, 1.9)), blur=8, tint=(1 - .5 * dark, 1 - .62 * dark, 1 - .6 * dark))
    look = E(t, 3.6, 4.4)
    q = K(930, 1480, 1.3, 'kh_q', shadow=False, lx=lerp(14, 0, look), ly=lerp(26, 0, look), head=lerp(10, -3, look), slant=int(-45 * E(t, 2.4, 3.4)),
          mouth='smile' if t < 3 else 'laugh', mo=int(3 * E(t, 3, 3.4)), rim=(60, 90 + 60 * dark, 255), band=True)
    u = E(t, .2, 1.2)
    v = E(t, 3.8, 4.5, 'back')
    q['a0'] = (lerp(20, 55, u) - 10 * v, lerp(20, 108, u) + 8 * v)
    q['h0'] = 'open' if t < 4.2 else 'fist'
    put(f, C, 'khttaf', t, q, .4)
    whisper(f, t - .8, 'إذا الوجع كله باجر...', 1300, 240, 90)
    shout(f, t - 4.1, 'منو يوقفني؟', 500, 250, 180, (255, 90, 70), (90, 10, 20))
    f *= (1 - film.vignette() * .8 * dark)[..., None]
    motes(f, C, t, 40, (60, 90, 255), 5, -110, 17, 1.5, .8 * dark)
    return f
