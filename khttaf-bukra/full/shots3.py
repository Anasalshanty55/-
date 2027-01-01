# levels 7, 8: the meteor, then the price he pays alone
from stage import *
from shots2 import confetti, hug_art, warm_wrap

def news_clock(f, C, t, value, x=330, y=170):
    clock_panel(f, t, value, x, y, .8, True)

# ---------------- level 7: the meteor ----------------
@shot(150)
def a(t, d): return level_card(t, d, 'المستوى ٧', 'النيزك', 'roof', (60, 120, 255))

@shot(151)
def a(t, d):
    f, C = S('bg_city_top', t, d, (760, 600, 1.35), (960, 540, 1.1))
    darken(f, .15)
    for i, (x, y, w) in enumerate(((330, 640, 260), (860, 700, 220), (1330, 610, 290), (1700, 760, 200))):
        if t >= .3 + i * .45:
            k = EASE['back'](clamp((t - .3 - i * .45) / .35))
            glow(f, C, x, y, w, (250, 180, 90), .45)
            screen(f, C, t, x, y, w * k, i, i)
    tag(f, t - 2.1, 'خبر عاجل!', 960, 180, (80, 90, 255), 110)
    return f

@shot(152)
def a(t, d):
    f, C = S('bg_city_top', t, d, (1100, 340, 1.5), (960, 440, 1.2), shake=5 * E(t, 2.5, d))
    u = E(t, 0, d, 'in_')
    grade(f, .55 * E(t, .3, 2), (.55, .6, 1.25))
    rock(f, C, t, lerp(1600, 1150, u), lerp(60, 250, u), lerp(70, 300, u), 14)
    screen(f, C, t, 330, 760, 360, 0, 1)
    write(f, t - 1.0, 'الأربعاء', 420, 220, 120)
    tag(f, t - 2.1, 'الساعة ٤:١٠ العصر', 420, 400, (60, 220, 255), 80)
    return f

def runners(f, C, t, n=5, g=1030, s=.5, seed=2, speed=420, worry='shock'):
    r = np.random.default_rng(seed); names = ('scarfmom', 'hatman', 'boy', 'granny', 'girl', 'worker', 'salem')
    for i in range(n):
        dr = 1 if i % 2 else -1
        x = ((r.uniform(0, 2300) + dr * speed * (1 + .2 * (i % 3)) * t) % 2300) - 190
        who(f, C, t, names[(i + seed) % len(names)], x, g - 22 * (i % 3), s, worry, face=dr, pre=lambda q: walk(q, t + i * .17, 2.6, 1.4))

@shot(153)
def a(t, d):
    f, C = S('bg_square', t, d, (960, 620, 1.2), (960, 580, 1.08), shake=6)
    grade(f, .45, (.6, .65, 1.2))
    runners(f, C, t, 4, 900, .36, 5, 300)
    runners(f, C, t, 5, 1060, .55, 2)
    shout(f, t - .3, 'ما في وقت!', 960, 170, 130, (255, 255, 255), (60, 40, 200))
    tag(f, t - 2.0, '٢٠,٠٠٠ نسمة', 960, 360, (60, 220, 255), 90)
    return f

def praying_family(f, C, t, x, g, s, ph):
    who(f, C, t, 'scarfmom', x, g, s, 'worried', head=10, pre=lambda q: arms(q, 35, 100), seed=ph)
    who(f, C, t, 'boy', x + 130, g, s * .95, 'worried', head=12, pre=lambda q: arms(q, 45, 60), seed=ph + 1)
    who(f, C, t, 'hatman', x - 140, g, s * .95, 'worried', head=8, pre=lambda q: arms(q, 30, 95), seed=ph + 2)

@shot(154)
def a(t, d):
    f, C = S('bg_square', t, d, (700, 700, 1.45), (1150, 700, 1.45))
    grade(f, .45, (.6, .65, 1.2))
    for i, x in enumerate((420, 1000, 1580)):
        praying_family(f, C, t, x, 990, .5, i * 2.0)
    whisper(f, t - .4, 'يا رب...', 960, 260, 100)
    return f

@shot(155)
def a(t, d):
    f, C = S('bg_square', t, d, (900, 700, 1.4), (980, 700, 1.55))
    grade(f, .35, (.65, .7, 1.15))
    crayon(f, C, [(250, 520), (960, 590), (1700, 520)], (60, 70, 90), 1, 7)
    for i, x in enumerate((430, 640, 1330, 1550)):
        sw = 10 * math.sin(t * 5 + i)
        poly(f, C, [(x - 60, 545 + i % 2 * 20), (x + 60, 545 + i % 2 * 20), (x + 70 + sw, 720), (x - 70 + sw, 720)], [(240, 220, 150), (150, 150, 240), (170, 230, 170), (240, 240, 245)][i])
    scrub = math.sin(t * 10)
    q = who(f, C, t, 'granny', 960, 1060, .66, ((0, 'calm'), (2.6, 'worried')), lean=8, pre=lambda q: (reach_to(q, 'granny', 0, 930 + 30 * scrub, 870, 1), reach_to(q, 'granny', 1, 1010 + 30 * scrub, 870, 1)))
    rect(f, C, 820, 890, 1100, 990, (200, 150, 90))
    for i in range(12):
        u = (t * .8 + i / 12) % 1
        disc(f, C, 850 + i * 21 + 14 * math.sin(u * 9), 880 - 260 * u, 12 + i % 3 * 5, (250, 245, 240), .7 * (1 - u), ew=3)
    tag(f, t - .6, 'غسيل... الحين؟!', 960, 240, (100, 220, 255), 90)
    return f

def shutter(f, C, u):
    y = lerp(230, 900, u)
    rect(f, C, 560, 220, 1360, y, (150, 150, 160))
    for yy in range(270, int(y), 50): crayon(f, C, [(565, yy), (1355, yy)], (90, 90, 100), 1, 7)

@shot(156)
def a(t, d):
    f, C = S('bg_grocer', t, d, (960, 560, 1.15), (960, 640, 1.35))
    grade(f, .35, (.65, .7, 1.15))
    q = K(960, 1040, .72); q.update(face(t, (0, 'worried'), (2.4, 'calm')))
    pull = E(t, .3, 1.4)
    if t < 1.5: reach_to(q, 'buhamad', 0, 900, lerp(330, 880, pull), 1); reach_to(q, 'buhamad', 1, 1020, lerp(330, 880, pull), 1)
    else:
        tear = E(t, 2.0, 2.6)
        reach_to(q, 'buhamad', 0, 900 - 130 * tear, 700 - 30 * tear, E(t, 1.5, 1.9)); reach_to(q, 'buhamad', 1, 1020 + 130 * tear, 700 + 30 * tear, E(t, 1.5, 1.9))
    if t < 1.5: shutter(f, C, pull)
    put(f, C, 'buhamad', t, q, 1.0)
    if t > 1.6:
        tear = E(t, 2.0, 2.6)
        for sx in (-1, 1):
            paper(f, C, 960 + sx * (60 + 110 * tear), 700 + sx * 30 * tear, 130, 180, tilt=sx * 24 * tear)
        if tear >= 1:
            for i in range(14):
                u = t - 2.6
                paper(f, C, 960 + math.sin(i * 7) * 500 * u, 700 - 260 * u + 420 * u * u + i * 6, 40, 30, tilt=i * 40 + t * 200)
    tag(f, t - 2.4, 'أول مرة بحياته', 420, 260, (255, 200, 120), 90)
    return f

def tall_plan(f, C, t, x, y, kind, k):
    if k <= 0: return
    disc(f, C, x, y, 140 * k, (245, 248, 250))
    if kind == 0:
        prop(f, C, hands()['open'], x, y - 40 * math.sin(t * 5), 190 * k, 0)
    else:
        for i in range(3): prop(f, C, 'wball', x - 70 + i * 70, y - 30 * abs(math.sin(t * 6 + i)), 90 * k)

@shot(157)
def a(t, d):
    f, C = hall(t, d, (900, 600, 1.15), (880, 620, 1.35))
    q = K(760, 1030, .74, 'kh_q', mouth='flat' if t < 3.4 else 'smile', head=lerp(8, -6, E(t, 3.4, 4)), slant=int(-20 * E(t, 3.4, 4)))
    think = 1 - E(t, 3.4, 3.9)
    reach_to(q, 'khttaf', 0, 850, 640 + 6 * math.sin(t * 8), E(t, .2, .8) * think); q['h0'] = 'point'
    arms(q, 20, 10, lerp(20, 95, 1 - think), lerp(10, 120, 1 - think))
    if think < .5: q['h1'] = 'fist'
    put(f, C, 'khttaf', t, q, .2)
    write(f, t - .6, 'ضعفي ضعف النيزك؟', 1330, 250, 74, dur=1.2)
    tall_plan(f, C, t, 1330, 520, 0, E(t, 2.0, 2.4) * (1 - E(t, 4.4, 4.8)))
    tag(f, t - 4.7, 'قررت.', 1400, 330, (150, 240, 180), 110)
    return f

def hall(t, d, a_, b_):
    return S('bg_hall_stairs', t, d, a_, b_, tint=(.8, .72, .85))

@shot(158)
def a(t, d):
    f, C = S('roof', t, d, (960, 640, 1.15), (960, 520, 1.35), tint=(.75, .72, 1.0))
    rock(f, C, t, 1450, 190, 260 + 20 * t, 10)
    door(f, C, 260, 1000, 300, 700, 1 - E(t, 1.0, 1.6))
    x = lerp(330, 960, E(t, .1, 2.2, 'lin'))
    q = K(x, 1010, .7, 'kh_q', band=True, mouth='flat', slant=30)
    if t < 2.2: walk(q, t, 1.4, .8)
    else: q.update(ly=-26, head=-9)
    put(f, C, 'khttaf', t, q, .2)
    tag(f, t - 2.2, 'نفس السطح', 420, 250, (60, 220, 255), 90)
    return f

@shot(159)
def a(t, d):
    f, C = S('roof', t, d, (960, 520, 1.25), (960, 500, 1.05), tint=(.7, .7, 1.05), shake=7 * E(t, 0, d))
    u = E(t, 0, d)
    rock(f, C, t, lerp(1350, 1150, u), lerp(-60, 150, u), lerp(560, 820, u), 7)
    kh(f, C, t, 520, 1040, .42, 'kh_q', band=True, ly=-28, lx=18, head=-10, mouth='o', mo=3, wide=20)
    darken(f, .25 * u)
    whisper(f, t - .8, 'كبير... كبير جدا', 480, 250, 90)
    return f

@shot(160)
def a(t, d):
    f, C = S('bg_square', t, d, (900, 640, 1.3), (900, 600, 1.45), shake=5)
    grade(f, .45, (.6, .65, 1.2))
    rock(f, C, t, 1500, 160, 330, 12)
    open_ = E(t, .2, .6)
    q = who(f, C, t, 'salem', 760, 1040, .72, ((0, 'shock'),), head=-14, lean=-5,
            pre=lambda q: (reach_to(q, 'salem', 0, 690, 560, open_), reach_to(q, 'salem', 1, 840, 560, open_)))
    for i in range(3): ring(f, *(C @ (760, 520, 1))[:2], (t * 1.4 + i / 3) % 1, 420, (255, 255, 255))
    shout(f, t - .3, 'هذا ألف بيانو!', 820, 180, 130, (255, 226, 60), (54, 20, 30))
    return f

@shot(161)
def a(t, d):
    half = d * .52
    if t < half:
        f, C = S('roof', t, half, (960, 820, 2.3), (960, 790, 2.5), tint=(.72, .7, 1.05), blur=3)
        tremble = 7 * math.sin(t * 38)
        q = K(960, 1020, .7, 'kh_q', band=True, mouth='flat')
        q['x'] += tremble * .4; q['l0'] = tremble; q['l1'] = -tremble
        put(f, C, 'khttaf', t, q, .2)
        tag(f, t - .4, 'رجولي ترجف', 420, 300, (100, 220, 255), 90)
    else:
        u = t - half
        f, C = S('roof', u, d - half, (960, 520, 1.5), (960, 480, 1.75), tint=(.72, .7, 1.05), blur=2)
        q = K(960, 1060, .74, 'kh_q', band=True, ly=-20, head=-8, mouth='smile' if u > 1.2 else 'flat', eye='shut' if .5 < u < 1.1 else 'open', slant=int(30 * E(u, 1.2, 1.6)))
        put(f, C, 'khttaf', t, q, .2)
        small_band(f, C, q, t)
        clock_panel(f, t, '04:09:00', 1500, 250, .9, True)
    darken(f, .25)
    return f

@shot(162)
def a(t, d):
    f, C = S('street', t, d, (960, 640, 1.5), (960, 660, 1.85), tint=(.72, .72, 1.05))
    A = cam(960, 540, 1 + .12 * E(t, 0, d))
    who(f, A, t, 'mom', 760, 950, .52, 'worried', head=-14, pre=lambda q: (reach_to(q, 'mom', 0, 690, 560, E(t, .5, 1.3)), reach_to(q, 'mom', 1, 930, 690, E(t, .8, 1.5))))
    who(f, A, t, 'nora', 1050, 950, .6, 'worried', head=-16, pre=lambda q: reach_to(q, 'nora', 1, 1150, 420, E(t, 1.4, 2.0)))
    tag(f, t - .4, 'أمي', 560, 300, (255, 200, 120), 90)
    tag(f, t - .9, 'نورة', 1360, 300, (60, 210, 255), 90)
    return f

@shot(163)
def a(t, d):
    sil = 2.0  # silence before the hit
    hit = d - 1.75
    if t < hit:
        f, C = S('roof', t, d, (960, 600, 1.15), (960, 520, 1.4), tint=(.68, .68, 1.05), shake=10 * E(t, 1, hit))
        up = E(t, .2, 1.1, 'back')
        u = E(t, 0, hit, 'in_')
        q = K(960, 1030, .72, band=True, slant=35, mouth='flat', ly=-24, head=-8, lean=0)
        arms(q, lerp(15, 155, up), lerp(6, 18, up)); q['h0'] = q['h1'] = 'open'
        put(f, C, 'khttaf', t, q, .2)
        top = world(skeleton('khttaf', q), 'H0')[1]
        rock(f, C, t, 960, lerp(-420, top - 260, u), 620 + 60 * u, 5)
        if hit - sil < t: darken(f, .3 * E(t, hit - sil, hit - .1))
        speed_lines(f, 960, 260, t, .5 * E(t, hit - .8, hit), (220, 235, 255)) if False else None
    else:
        u = t - hit
        f, C = S('roof', u, 1.75, (960, 560, 1.4), (960, 560, 1.2), tint=(.75, .72, 1.05), shake=48 * math.exp(-u * 3.5))
        sq = 1 + spring(t, hit, -.22, 3, 4)
        q = K(960, 1030, .72, band=True, slant=35, mouth='flat', eye='shut' if u < .5 else 'open', sq=sq)
        bend = math.exp(-u * 3)
        arms(q, lerp(155, 120, bend), lerp(18, 80, bend)); q['h0'] = q['h1'] = 'open'
        put(f, C, 'khttaf', t, q, .2)
        top = world(skeleton('khttaf', q), 'H0')[1]
        if u < .5:
            rock(f, C, t, 960, top - 270, 640, 0)
            for n in range(3): ring(f, *(C @ (960, top, 1))[:2], u * 2.4 - n * .25, 1100, (240, 245, 255))
        else:
            pebbles(f, C, u - .5, 140, 6)
            for i in range(9): glow(f, C, 960 + 320 * math.sin(i * 2.2) * (u - .4), top - 180 + 90 * math.cos(i * 3) * (u - .4), 190, (160, 180, 200), .5 * (1 - E(u, .6, 1.6)))
        if u < .09:
            ink = 255 - np.clip((f @ np.float32((.11, .59, .3)) - 60) * 2.2, 0, 255)
            f[:] = ink[..., None]
        else:
            grade(f, 0, (1, 1, 1)); f += np.float32((200, 220, 255)) * max(0, 1 - (u - .09) / .25) * .8
        shout(f, u - .15, 'دووووم!', 960, 180, 200, (255, 255, 255))
    return f

def roof_calm(t, d, a_, b_, **kw):
    return S('bg_rooftop_dawn', t, d, a_, b_, tint=(.85, .82, 1.0), **kw)

@shot(164)
def a(t, d):
    f, C = S('roof', t, d, (960, 600, 1.25), (960, 640, 1.4), tint=(.95, .85, .9))
    clock_panel(f, t, '04:10:00', 960, 150, 1.1, False)
    pebbles(f, C, t, 110, 12)
    kh(f, C, t, 960, 1030, .7, band=True, mouth='smile' if t > 1.6 else 'o', mo=3, eye='shut' if t < 1.0 else 'open', a0=(lerp(150, 25, E(t, .4, 1.8)), 20), a1=(lerp(150, 60, E(t, .4, 1.8)), lerp(20, 90, E(t, 1.8, 2.4))), h0='open', h1='open' if t < 2 else 'relax', ly=int(20 * E(t, 1.8, 2.4)))
    return f

@shot(165)
def a(t, d):
    part = d / 3
    n = min(2, int(t / part)); u = t - n * part
    if n == 0:
        f, C = S('bg_square', u, part, (700, 560, 1.4), (1200, 560, 1.4))
        tag(f, u - .2, 'ولا شباك', 960, 200, (150, 240, 180), 110)
        praying_family(f, C, t, 960, 1000, .45, 1.0)
    elif n == 1:
        f, C = S('bg_city_top', u, part, (1200, 600, 1.4), (760, 520, 1.25))
        tag(f, u - .2, 'ولا سطح', 960, 200, (150, 240, 180), 110)
        for i in range(30):
            disc(f, C, (i * 137) % 1920, 300 + ((u * 500 + i * 83) % 700), 7, (180, 190, 200), .8, ew=0)
    else:
        f, C = S('bg_square', u, part, (960, 680, 1.5), (960, 660, 1.35))
        for i, (name, x) in enumerate((('girl', 640), ('hatman', 960), ('scarfmom', 1300))):
            up = E(u, .2 + i * .12, .6 + i * .12, 'back')
            who(f, C, t, name, x, 990, .6, ((0, 'worried'), (part * 2 + .8, 'happy')), lift=40 * abs(math.sin(u * 6 + i)) * up, pre=lambda q: both_up(q, up, t, 12))
        shout(f, u - .3, 'سليمين!', 960, 190, 140, (150, 255, 180), (40, 130, 60))
    return f

@shot(166)
def a(t, d):
    f, C = roof_calm(t, d, (960, 700, 2.0), (960, 690, 2.2), blur=2)
    u = E(t, .2, .8)
    q = K(960, 1040, .72, 'kh_q', band=True, mouth='flat', ly=int(26 * u), lx=10, head=8 * u)
    arms(q, lerp(20, 30, u), 10, lerp(20, 62, u), lerp(10, 112, u))
    put(f, C, 'khttaf', t, q, .2)
    small_band(f, C, q, t)
    return f

@shot(167)
def a(t, d):
    f, C = S('bg_city_top', t, d, (960, 500, 1.6), (960, 500, 1.9), blur=12, tint=(.55, .45, .5))
    A = cam(960, 540, 1 + .08 * t / d)
    q = K(960, 1500, 1.35, band=True, shadow=False, mouth='flat', wide=int(22 * E(t, 1.5, 2.5)))
    put(f, A, 'khttaf', t, q, .2)
    c = (960, 900)
    beat = max(0, math.sin(t * 4.2)) ** 6
    glow(f, A, *c, 260 + 80 * beat, (60, 60, 255), .35 + .4 * beat)
    img = meteor_bits()[0]
    prop(f, A, img, c[0], c[1], 150 * (1 + .18 * beat) * E(t, 1.2, 2.2, 'back') + 1, 10 * math.sin(t))
    write(f, t - .3, 'النيزك؟', 360, 300, 90)
    if t > 1.0: crayon(f, np.eye(3), [(220, 380), (500, 220)], (60, 60, 230), (t - 1.0) * 2, 20)
    tag(f, t - 2.4, 'الضربة... جوا جسمي', 1440, 300, (80, 90, 255), 80)
    return f

def balloons(f, C, t, n=14):
    r = np.random.default_rng(5)
    for i in range(n):
        x = r.uniform(80, 1840) + 25 * math.sin(t * 2 + i); y = 1150 - (t * r.uniform(150, 300) + r.uniform(0, 600))
        crayon(f, C, [(x, y + 45), (x + 10, y + 120)], (70, 70, 70), 1, 3)
        disc(f, C, x, y, r.uniform(32, 48), [(60, 60, 230), (230, 170, 40), (60, 200, 90), (60, 210, 250), (200, 110, 230)][i % 5], ew=4)

@shot(168)
def a(t, d):
    f, C = S('bg_square', t, d, (960, 600, 1.35), (960, 560, 1.1))
    grade(f, .25, (.9, 1.05, 1.15))
    for i, x in enumerate((300, 960, 1620)):
        o = E(t, .1 + i * .2, .6 + i * .2, 'back')
        rect(f, C, x - 80, 170, x + 80, 380, (80, 60, 50))
        prop(f, C, other_head(('teacher', 'mom', 'buhamad')[i], 0, False), x, 300, 130 * o + 1, 6 * math.sin(t * 6 + i))
        for sx in (-1, 1):
            rect(f, C, x + sx * 80 - (0 if sx > 0 else 70 * o), 170, x + sx * 80 + (70 * o if sx > 0 else 0), 380, (70, 130, 60), 5)
    balloons(f, C, t)
    for i, x in enumerate((520, 760, 1180, 1420)):
        who(f, C, t, ('salem', 'girl', 'boy', 'hatman')[i], x, 1030, .52, 'happy', lift=50 * abs(math.sin(t * 5 + i)), pre=lambda q: both_up(q, .8, t, 16))
    confetti(f, t)
    shout(f, t - .5, 'خطّاف! خطّاف!', 960, 520, 130, (255, 226, 60), (54, 20, 30))
    return f

@shot(169)
def a(t, d):
    f, C = roof_calm(t, d, (960, 640, 1.5), (940, 620, 1.7), blur=1)
    q = K(760, 1040, .74, 'kh_q', band=True, mouth='flat' if t < 2.6 else 'sad', head=6, ly=22, lx=12, slant=int(45 * E(t, 2.6, 3.4)))
    arms(q, 30, 20, 62, 112)
    put(f, C, 'khttaf', t, q, .2)
    small_band(f, C, q, t)
    clock_panel(f, t, hms(23 * 3600 + 3480 - t), 1330, 420, 1.5, True)
    write(f, t - 2.0, 'باجر ٤:١٠', 1330, 680, 90)
    return f

def piano(f, C, x, y, h, deg=0.0): prop(f, C, 'piano', x, y, h, deg)

@shot(170)
def a(t, d):
    f, C = S('bg_rooftop_dawn', t, d, (960, 600, 1.5), (960, 500, 1.0), tint=(.6 + .1 * E(t, 3, 5), .55, .8))
    n = int(1 + 70 * E(t, .2, 3.0, 'in_'))
    r = np.random.default_rng(11)
    for i in range(n):
        x, y = r.uniform(0, 1920), r.uniform(-60, 520) + 10 * math.sin(t * 2 + i)
        piano(f, C, x, y, r.uniform(80, 180), 14 * math.sin(t + i))
    q = K(960, 1040, .55, 'kh_q', band=True, ly=-26, head=-9, mouth='o' if t < 3.2 else 'sad', wide=16)
    put(f, C, 'khttaf', t, q, .2)
    darken(f, .45 * E(t, 3.2, 5))
    slam(f, t - .5, 'ألف بيانو', 960, 700, 170, fill=(255, 255, 255), stroke=(40, 20, 90), sw=14)
    whisper(f, t - 2.9, 'على ولد واحد', 960, 900, 100)
    return f

@shot(171)
def a(t, d):
    f, C = S('bg_hall_stairs', t, d, (900, 560, 1.15), (1150, 700, 1.4), tint=(.5, .42, .5))
    x = lerp(1650, 820, E(t, 0, d, 'lin'))
    q = K(x, lerp(780, 1040, E(t, 0, 2.6, 'lin')), .68, 'kh_side', face=-1, mouth='flat', slant=30, head=7, band=True)
    walk(q, t, 1.3, .7)
    put(f, C, 'khttaf', t, q, .2)
    clock_panel(f, t, hms(23 * 3600 + 3400 - t), 1500, 220, .7, True)
    whisper(f, t - 1.0, 'قبل لا يوصلني أحد', 560, 250, 84)
    darken(f, .25 + .3 * E(t, 2, d))
    return f

# ---------------- level 8: alone ----------------
COLD = (.72, .52, .45)

def cellar(t, d, a_, b_, **kw):
    f, C = S('bg_hall_stairs', t, d, a_, b_, tint=COLD, **kw)
    glow(f, C, 960, 330, 520, (255, 190, 120), .12)
    return f, C

def hunched(f, C, t, x=760, g=1010, k=.62, eye='open', mouth='flat'):
    lying(f, C, 2, x, g, k, t, eye, mouth)

def closed_door(f, C, x=1400, g=1000, shake=0.0):
    door(f, C, x + shake, g, 380, 780, 0, (70, 105, 140))

@shot(172)
def a(t, d): return level_card(t, d, 'المستوى ٨', 'لحالك', 'bg_hall_stairs', (255, 190, 110))

@shot(173)
def a(t, d):
    f, C = cellar(t, d, (860, 720, 1.5), (840, 720, 1.65))
    closed_door(f, C)
    hunched(f, C, t, 720, 1010, .6, 'open')
    whisper(f, t - .3, 'ولا أحد عرف', 760, 320, 96)
    return f

@shot(174)
def a(t, d):
    f, C = cellar(t, d, (720, 760, 1.9), (760, 750, 2.1), blur=2)
    hunched(f, C, t, 700, 1010, .62, 'shut' if 1.5 < t < 3.2 else 'open', 'sad')
    # what he sees: his mother taking half
    u = E(t, .6, 1.3)
    A = cam(960, 540, 1)
    if u > 0:
        disc(f, A, 1420, 420, 330 * EASE['back'](u), (90, 70, 70), .92, edge=(220, 220, 240))
        hug_art(f, A, t, 1420, 700, 500, .3, u)
        clock_panel(f, t, 'النص', 1420, 190, .55, True) if False else None
        tag(f, t - 2.4, 'تاخذ النص', 1420, 800, (80, 90, 255), 90)
    return f

def mum_at_door(f, C, t, a_open=0.0, fc=((0, 'worried'),), x=1420, s=.74, pre=None, knock=0.0):
    door(f, C, x, 1000, 380, 780, a_open, (70, 105, 140))

@shot(175)
def a(t, d):
    f, C = cellar(t, d, (1200, 640, 1.25), (1300, 620, 1.4))
    knock = max(0, math.sin(t * 11)) if t < 1.6 else 0
    closed_door(f, C, 1450, 1000, 5 * knock)
    q = K(lerp(2000, 1740, E(t, 0, .7)), 1030, .76, face=-1); q.update(face(t, (0, 'worried')))
    reach_to(q, 'mom', 0, 1620 - 45 * knock, 600, E(t, .3, .7)); q['lean'] = 5
    put(f, C, 'mom', t, q, 1.0)
    for i in range(3):
        ring(f, *(C @ (1590, 600, 1))[:2], (t - i * .4) * 2 if t < 1.6 else 1, 150, (220, 230, 255))
    hunched(f, C, t, 640, 1010, .6)
    tag(f, t - 1.6, 'خطّاف، المدينة كلها تدورك', 1000, 190, (255, 200, 120), 74)
    return f

@shot(176)
def a(t, d):
    f, C = cellar(t, d, (740, 760, 2.0), (760, 750, 2.15), blur=2)
    sh = 5 * math.sin(t * 24) * bump(t, .4, 1.4)
    hunched(f, C, t, 760 + sh, 1010, .64, 'shut', 'o' if int(t * 6) % 2 and t < 1.8 else 'flat')
    shout(f, t - .3, 'روحي.', 1380, 420, 150, (200, 220, 255), (60, 40, 40))
    return f

def crack(f, C, t, open_, x=1420):
    door(f, C, x, 1000, 420, 800, open_, (70, 105, 140), (70, 120, 160))

@shot(177)
def a(t, d):
    f, C = cellar(t, d, (1100, 640, 1.35), (1200, 610, 1.55))
    o = E(t, 3.4, 4.6) * .55
    crack(f, C, t, o)
    glow(f, C, 1550, 560, 500 * o + 1, (150, 200, 255), .45 * o)
    if o > .05:
        who(f, C, t, 'mom', 1545, 1010, .66, 'worried', face=-1, lean=5, pre=lambda q: reach_to(q, 'mom', 0, 1500, 640, E(t, 4, 4.8)))
    kh_x = lerp(700, 960, E(t, 2.2, 3.2))
    q = K(kh_x, 1020, .66, 'kh_q', mouth='flat', slant=30)
    if 2.2 < t < 3.2: walk(q, t, 1.6, .7)
    reach_to(q, 'khttaf', 1, 1120, 640, E(t, 3.0, 3.5)); 
    put(f, C, 'khttaf', t, q, .2)
    tag(f, t - .2, 'بس خلني أشوفك', 620, 250, (255, 200, 120), 84)
    return f

@shot(178)
def a(t, d):
    f, C = cellar(t, d, (1000, 660, 1.5), (960, 660, 1.4))
    crack(f, C, t, .55)
    glow(f, C, 1520, 560, 300, (150, 200, 255), .3)
    who(f, C, t, 'mom', 1545, 1010, .66, ((0, 'worried'),), face=-1, pre=lambda q: reach_to(q, 'mom', 0, 1330, 660, E(t, .1, .6)))
    x = lerp(1150, 900, E(t, .6, 1.4))
    q = K(x, 1020, .66, 'kh_q', mouth='flat', wide=18)
    if .6 < t < 1.4: walk(q, -t, 1.3, .9)
    arms(q, 30, 60)
    put(f, C, 'khttaf', t, q, .2)
    whisper(f, t - 1.4, 'خطوة وحدة', 620, 260, 100)
    return f

@shot(179)
def a(t, d):
    f, C = cellar(t, d, (1500, 470, 2.3), (1510, 450, 2.75), blur=8)
    A = cam(960, 540, 1 + .14 * E(t, 0, d))
    img = other_head('mom', 2, 1.6 < t < 1.75 or 3.9 < t < 4.05)
    droop = E(t, .3, 1.5)
    glow(f, A, 960, 520, 620, (150, 200, 255), .22 * (1 - E(t, 3, d)))
    prop(f, A, img, 960, 560 + 40 * droop, 780, -5 * droop + 1.2 * math.sin(t * 1.5))
    for i, x in enumerate((880, 1080)):
        u = E(t, 2.2 + i * .8, 4.2 + i * .8, 'in_')
        if u > 0: disc(f, A, x, 520 + 300 * u, 13, (255, 220, 160), 1 - .5 * u, ew=3)
    darken(f, .25 + .4 * E(t, 3.5, d))
    return f

@shot(180)
def a(t, d):
    f, C = cellar(t, d, (1200, 680, 1.5), (1180, 680, 1.6))
    closed_door(f, C, 1420)
    glow(f, C, 1440, 990, 220, (150, 200, 255), .3)
    sad = E(t, 2.2, 3.2)
    u = lambda q: (reach_to(q, 'mom', 0, 1610, 660, E(t, .2, .8) * (1 - sad)), q.update(head=10 + 6 * sad, lean=6))
    who(f, C, t, 'mom', 1720, 1040 + 40 * sad, .7, ((0, 'worried'),), face=-1, pre=u)
    hunched(f, C, t, 900, 1010, .6, 'shut', 'sad')
    tag(f, t - .6, 'الأكل عند الباب... أنا هنا', 1150, 200, (255, 200, 120), 72)
    return f

def window_(f, C, x, y, w, h):
    rect(f, C, x - w / 2 - 14, y - h / 2 - 14, x + w / 2 + 14, y + h / 2 + 14, (60, 90, 120))

@shot(181)
def a(t, d):
    f, C = S('street', t, d, (700, 620, 1.35), (900, 640, 1.5), tint=(.85, .72, .7))
    rect(f, C, 160, 170, 560, 520, (40, 30, 35))
    kh(f, C, t, 360, 640, .42, 'kh_q', shadow=False, legs=False, mouth='flat', lx=22, ly=18, slant=20)
    rect(f, C, 140, 520, 580, 560, (60, 110, 165))
    jump = abs(math.sin(t * 5)) if t < 2.6 else 0
    q = who(f, C, t, 'salem', 1000, 1040, .68, 'happy', face=-1, lift=60 * jump, head=-10, pre=lambda q: reach_to(q, 'salem', 0, 860, 640 + 20 * math.sin(t * 9), E(t, .2, .6)))
    h = world(skeleton('salem', q), 'H0')
    for i in (-1, 0, 1):
        prop(f, C, 'ticket1', h[0] + i * 34, h[1] - 40, 90, i * 24 + 5 * math.sin(t * 8))
    tag(f, t - .3, 'عندي خطة: تذاكر للضربة!', 1250, 200, (100, 220, 255), 74)
    return f

@shot(182)
def a(t, d):
    f, C = S('street', t, d, (360, 420, 2.4), (360, 410, 2.6), blur=5, tint=(.75, .62, .62))
    A = cam(960, 540, 1)
    rect(f, A, 520, 150, 1400, 950, (40, 30, 35))
    turn = E(t, 2.2, 3.2)
    q = K(960 + 60 * turn, 1330, 1.05, 'kh_q', shadow=False, legs=False, mouth='o' if int(t * 7) % 2 and t < 2 else 'flat', mo=2, slant=int(-40 * (1 - turn)), lx=int(lerp(20, -30, turn)), head=lerp(-3, 9, turn))
    put(f, A, 'khttaf', t, q, .2)
    rect(f, A, 500, 940, 1420, 1000, (60, 110, 165))
    sx = E(t, 2.8, 3.8) * 520
    rect(f, A, 500, 150, 500 + sx, 940, (50, 90, 140))
    shout(f, t - .3, 'ما عاد أبيك صديقي', 960, 130, 100, (255, 150, 130), (100, 30, 30))
    return f

@shot(183)
def a(t, d):
    f, C = S('street', t, d, (960, 700, 1.4), (1040, 720, 1.55), tint=(.75, .65, .65))
    down = E(t, .3, 1.2); put_ = E(t, 1.6, 2.4)
    x = 880 + 500 * E(t, 2.6, d)
    def p(q):
        if down < 1 or put_ < 1:
            reach_to(q, 'salem', 0, lerp(720, x - 40, down), lerp(450, 810, down) - 20 * put_, 1)
        if t > 2.6: walk(q, t, 1.0, .6)
        q['head'] = 12 * E(t, .8, 1.6)
    q = who(f, C, t, 'salem', x, 1040, .7, ((0, 'happy'), (.4, 'worried')), pre=p)
    if put_ < 1:
        h = world(skeleton('salem', q), 'H0')
        for i in (-1, 0, 1): prop(f, C, 'ticket1', h[0] + i * 34 * (1 - put_), h[1] - 40 + 50 * put_, 90 * (1 - .6 * put_), i * 24)
    whisper(f, t - 1.8, '...', 620, 420, 130)
    return f

@shot(184)
def a(t, d):
    f, C = cellar(t, d, (1200, 680, 1.45), (1300, 660, 1.6))
    crack(f, C, t, E(t, .6, 1.8) * .8)
    glow(f, C, 1500, 600, 420, (150, 200, 255), .3)
    x = lerp(1620, 1260, E(t, 1.3, 2.6))
    q = K(x, 1020, .8, face=-1); q.update(face(t, (0, 'calm'), (2.4, 'happy')))
    if 1.3 < t < 2.6: walk(q, t, 1.6, .7)
    if t > .9: put(f, C, 'nora', t, q, 1.0)
    hunched(f, C, t, 680, 1010, .6)
    tag(f, t - .3, 'ونورة؟', 900, 260, (60, 210, 255), 100)
    return f

@shot(185)
def a(t, d):
    f, C = cellar(t, d, (960, 660, 1.45), (980, 640, 1.65))
    closed_door(f, C, 1700)
    stand = K(660, 1020, .68, 'kh_q', mouth='o' if int(t * 6) % 2 and t < 3 else 'flat', mo=2, slant=int(-40 * (1 - E(t, 3, 3.6))), lean=5 if t < 3 else 0, head=lerp(0, 10, E(t, 3, 3.8)), lx=int(lerp(20, -20, E(t, 3, 3.5))))
    reach_to(stand, 'khttaf', 1, 960, 700, E(t, .4, .8) * (1 - E(t, 2.6, 3.2))); stand['h1'] = 'point'
    put(f, C, 'khttaf', t, stand, .2)
    who(f, C, t, 'nora', 1180, 1030, .84, ((0, 'calm'), (.9, 'worried')), face=-1, head=12 * E(t, 1.6, 2.4), pre=lambda q: arms(q, 12, 30))
    tag(f, t - .4, 'إنت مزعجة', 420, 260, (255, 140, 140), 96)
    tag(f, t - 1.8, 'وما أحب مسرحياتك', 1480, 260, (255, 140, 140), 80)
    return f

@shot(186)
def a(t, d):
    f, C = cellar(t, d, (680, 520, 2.6), (690, 510, 2.9), blur=6)
    q = K(680, 1020, .68, 'kh_q', mouth='sad', slant=45, ly=20, head=9, eye='shut' if .9 < t < 1.9 else 'open', shadow=False)
    put(f, C, 'khttaf', t, q, .2)
    whisper(f, t - .3, 'كنت أكذب', 1400, 320, 110)
    whisper(f, t - 1.4, 'بس لازم تصدقني', 1400, 760, 80)
    return f

@shot(187)
def a(t, d):
    f, C = cellar(t, d, (1150, 660, 1.35), (1250, 640, 1.5))
    o = .8 * (1 - E(t, 2.6, 3.3))
    crack(f, C, t, o)
    x = lerp(1180, 1560, E(t, .6, 2.5, 'lin'))
    if t < 2.9:
        q = K(x, 1020, .8, face=1); q.update(face(t, (0, 'calm'), (.2, 'worried'))); 
        if .6 < t < 2.5: walk(q, t, 1.3, .7)
        q['head'] = 11
        put(f, C, 'nora', t, q, 1.0)
    hunched(f, C, t, 760, 1010, .6, 'open', 'sad')
    whisper(f, t - 1.2, 'ما بكت', 720, 300, 110)
    darken(f, .35 * E(t, 2.5, d))
    return f

def night_corner(t, d, a_, b_, **kw):
    f, C = S('bg_bedroom', t, d, a_, b_, tint=(.52, .36, .32), **kw)
    glow(f, C, 1200, 360, 560, (255, 210, 150), .16)
    return f, C

@shot(188)
def a(t, d):
    f, C = night_corner(t, d, (960, 660, 1.4), (900, 680, 1.6))
    hunched(f, C, t, 720, 1010, .64, 'shut' if 1.5 < t < 2.3 else 'open')
    u = E(t, .5, 1.3)
    if u > 0:
        A = cam(960, 540, 1)
        disc(f, A, 1360, 450, 340 * EASE['back'](u), (60, 45, 60), .9, edge=(200, 200, 230))
        q = K(1360, 720, .42, 'kh_q', mouth='o', mo=5, shadow=False); launch(q, (t - 1.6) % 2.2, 60, 0)
        both_up(q, .8, t, 20)
        put(f, A, 'khttaf', t, q, .2)
        bed = E(t, 1.6, 2.0)
        prop(f, A, 'spoon', 1200, 330, 110, 40 * math.sin(t * 9))
        shout(f, t - 2.0, 'أي شي قوي!', 1360, 230, 80)
    tag(f, t - .2, 'رجفة السرير', 420, 240, (150, 200, 255), 80)
    return f

@shot(189)
def a(t, d):
    f, C = night_corner(t, d, (960, 600, 1.9), (960, 560, 2.2), blur=16)
    A = cam(960, 540, 1 + .07 * t / d)
    paper(f, A, 960, 470, 1300, 420, tilt=-1.5)
    write(f, t - .4, 'أي شي قوي يلمسني', 960, 400, 110, dur=2.4, paper=False, fill=(40, 30, 90))
    crayon(f, A, [(420, 490), (1500, 475)], (60, 60, 220), (t - 3.0), 14)
    write(f, t - 3.4, 'يوصلني باجر', 960, 580, 100, dur=1.0, paper=False, fill=(40, 40, 190))
    q = K(260, 1330, .9, 'kh_q', shadow=False, legs=False, lx=24, ly=-14, mouth='flat', wide=int(20 * E(t, 3, 3.6)))
    put(f, A, 'khttaf', t, q, .2)
    return f

@shot(190)
def a(t, d):
    f, C = night_corner(t, d, (960, 560, 2.2), (960, 560, 2.35), blur=16)
    u = E(t, .1, .6)
    slam(f, t - .05, 'أي شي', 960, 380, 230, fill=(255, 226, 60), stroke=(54, 20, 30), sw=16)
    write(f, t - 1.0, 'مو: أي ضربة', 960, 700, 100, dur=.9, paper=True, fill=(50, 40, 40))
    crayon(f, np.eye(3), [(700, 760), (1230, 640)], (60, 60, 230), (t - 1.9) * 3, 18)
    return f

def memory_frame(f, t, k=1.0):
    grade(f, .25 * k, (.75, .92, 1.25))

@shot(191)
def a(t, d):
    f, C = night_corner(t, d, (960, 620, 1.3), (960, 600, 1.55))
    u = E(t, .3, 1.6)
    glow(f, C, 960, 700, 640, (110, 180, 255), .6 * u)
    hug_art(f, C, t, 960, 1010, 720, .5 + .5 * math.sin(t * 2), .88 * u)
    tag(f, t - 1.4, 'الاثنين: حضن أمي', 420, 240, (255, 200, 120), 78)
    tag(f, t - 3.0, 'وصلني: الثلاثاء', 1500, 240, (150, 240, 180), 78)
    return f

@shot(192)
def a(t, d):
    f, C = night_corner(t, d, (960, 760, 1.8), (960, 740, 2.15))
    cry = math.sin(t * 7) * bump(t, .5, d - 1)
    warm_wrap(f, C, t, 960, 820, .4 * E(t, .5, 2))
    lying(f, C, 2, 960 + 4 * cry, 1010, .72, t, 'shut', 'sad')
    for i in range(6):
        u = (t * .7 + i / 6) % 1
        disc(f, C, 930 + (i % 2) * 60, 790 + 200 * u * u, 8, (255, 220, 170), (1 - u) * E(t, .6, 1.2), ew=2)
    whisper(f, t - 1.6, 'ضربة ما ألمتني', 420, 330, 90)
    return f

def norad(t, d, a_, b_, **kw):
    f, C = S('bg_rooftop_dawn', t, d, a_, b_, tint=(.55, .42, .42), **kw)
    return f, C

def notebook_desk(f, C, t):
    paper(f, C, 960, 610, 1250, 760, tilt=-1)
    crayon(f, C, [(960, 250), (955, 970)], (150, 160, 180), 1, 6)

@shot(193)
def a(t, d):
    f, C = S('bg_bedroom', t, d, (1000, 600, 1.5), (1000, 620, 1.7), tint=(.62, .45, .4))
    glow(f, C, 960, 620, 520, (120, 200, 255), .3)
    wr = math.sin(t * 11) * (t % 1.4 < 1.0)
    chair(f, C, 960, 960)
    who(f, C, t, 'nora', 960, 1070, .92, ((0, 'worried'), (2.6, 'calm')), legs=False, shadow=False, head=8, pre=lambda q: (reach_to(q, 'nora', 0, 900 + 30 * wr, 840, 1), reach_to(q, 'nora', 1, 1060, 850, 1)))
    table(f, C, 960, 880, 640)
    prop(f, C, 'notebook', 945, 850, 110, 0)
    tag(f, t - .5, 'نفس الليلة: دفتر نورة', 960, 220, (180, 160, 255), 80)
    return f

def stick(f, C, x, y, s, col, u=1.0, arm=0):
    crayon(f, C, circle_pts(x, y, 40 * s), col, u * 2, 8)
    crayon(f, C, [(x, y + 40 * s), (x, y + 140 * s), (x - 40 * s, y + 210 * s), (x, y + 140 * s), (x + 40 * s, y + 210 * s)], col, u * 2 - .6, 8)
    crayon(f, C, [(x - 60 * s, y + 80 * s), (x + 60 * s, y + 80 * s)], col, u * 2 - 1, 8)

def sketch_page(t, d, title):
    f, C = S('bg_bedroom', t, d, (960, 600, 1.8), (960, 600, 1.9), blur=16, tint=(.7, .55, .5))
    A = cam(960, 540, 1 + .06 * t / d)
    paper(f, A, 960, 560, 1500, 860, tilt=-1)
    return f, A

@shot(194)
def a(t, d):
    f, A = sketch_page(t, d, '')
    stick(f, A, 700, 400, 1.6, (40, 30, 40), t / 1.2)
    stick(f, A, 1180, 400, 1.6, (60, 60, 220), t / 1.2 - .4)
    crayon(f, A, [(796, 528), (1084, 528)], (40, 30, 40), t - .8, 10)
    crayon(f, A, [(840, 330), (940, 250), (1040, 330), (940, 390), (840, 330)], (60, 190, 250), t - 1.2, 14)
    write(f, t - 2.0, 'المخدة ÷ ٢', 940, 870, 110, paper=False, fill=(40, 30, 90))
    return f

@shot(195)
def a(t, d):
    f, A = sketch_page(t, d, '')
    u = E(t, .2, .8)
    for i, x in enumerate((640, 1280)):
        stick(f, A, x, 420, 1.5, (60, 60, 220) if i else (40, 30, 40), t / 1.0 - i * .3)
        s = 60 * EASE['back'](clamp((t - .9 - i * .2) / .4))
        prop(f, A, 'pillow', x, 300 + 8 * math.sin(t * 8 + i), s * 2.4 + 1, -10 + 20 * i)
    crayon(f, A, [(730, 540), (1190, 540)], (40, 30, 40), t - .6, 10)
    write(f, t - 1.6, 'هي حست بمخدتها', 960, 870, 96, paper=False, fill=(40, 30, 90))
    return f

@shot(196)
def a(t, d):
    f, A = sketch_page(t, d, '')
    for i, x in enumerate((520, 960, 1400)):
        stick(f, A, x, 420, 1.35, ((40, 30, 40), (60, 60, 220), (40, 160, 60))[i], t / 1.2 - i * .3)
    for x in (600, 1040): crayon(f, A, [(x, 528), (x + 280, 528)], (40, 30, 40), t - 1.0, 10)
    prop(f, A, 'piano', 960, 290, 130 * E(t, .2, .7, 'back') + 1, 3 * math.sin(t * 6))
    write(f, t - 2.4, 'الدكان ÷ ٣', 960, 870, 110, paper=False, fill=(40, 30, 90))
    return f

@shot(197)
def a(t, d):
    f, A = sketch_page(t, d, '')
    stick(f, A, 620, 420, 1.5, (40, 30, 40), 1)
    stick(f, A, 1300, 420, 1.5, (60, 60, 220), 1)
    crayon(f, A, [(710, 540), (1210, 540)], (40, 30, 40), 1, 10)
    u = (t * .7) % 1
    for k in range(3):
        v = (u + k / 3) % 1
        disc(f, A, 710 + 500 * v, 540 - 14, 20, (60, 190, 250), E(t, .3, .8), ew=4)
    write(f, t - .8, 'اللي يمسك يدك ياخذ منها', 960, 870, 90, paper=False, fill=(40, 30, 90))
    return f

@shot(198)
def a(t, d):
    f, A = sketch_page(t, d, '')
    n = [2, 4, 8, 16][min(3, int(t / .55))]
    for i in range(n):
        x = 960 + (i - (n - 1) / 2) * min(440, 1300 / n)
        stick(f, A, x, 380, min(1.5, 5.5 / n), (40, 30, 40), 1)
    size = 300 / n ** .75
    prop(f, A, 'piano', 960, 250, size + 30, 0)
    write(f, t - .4, 'أيادي أكثر = ضربة أصغر', 960, 870, 90, paper=False, fill=(40, 40, 170))
    return f

@shot(199)
def a(t, d):
    f, C = night_corner(t, d, (900, 620, 1.35), (1000, 560, 1.6))
    wall_clock(f, C, t, 1300, 330, 130, 3, 30 + t / 10, (t * 6) % 60)
    up = E(t, 1.4, 2.4)
    if up <= 0:
        hunched(f, C, t, 760, 1010, .64)
    else:
        q = K(lerp(760, 880, up), 1020, .7, 'kh_q', mouth='flat', slant=int(20 * up), head=-5 * up, lx=20, ly=-16, sq=lerp(.86, 1, up), band=True)
        put(f, C, 'khttaf', t, q, .2)
    clock_panel(f, t, '03:30', 420, 250, 1.0, False)
    return f
