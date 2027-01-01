# levels 9, 10 and the outro: the chain of hands, then the hug that arrives late
from stage import *
from shots2 import hug_art, confetti, warm_wrap

def high(t, d, a_, b_, **kw):  # the far roof behind the tower, at night
    f, C = S('bg_rooftop_dawn', t, d, a_, b_, tint=(.62, .44, .42), **kw)
    glow(f, C, 1500, 180, 420, (255, 210, 170), .18)
    return f, C

def watch(f, C, t, value, x=960, y=170, k=.9):
    clock_panel(f, t, value, x, y, k, True)

def rows(f, C, t, level=1.0, y=880, wave=None):  # the townspeople behind: three depths, each drifting at its own speed
    if level <= 0: return
    for depth, (dy, h, sh, which, sp) in enumerate(((-190, 190, .5, 'crowd_row_b', 9), (-100, 260, .66, 'crowd_row_a', -17), (0, 340, .82, 'crowd_row_b', 27))):
        if level < depth / 3: break
        rise = E(clamp(level * 3 - depth), 0, 1)
        crowd(f, C, t, y + dy + 260 * (1 - rise), h, 960 + sp * t, which, depth * 2.1, sh, 0 if wave is None else t - wave - (2 - depth) * .25, depth == 1)

def chainx(f, C, t, names, kx=960, g=1030, khw=None, wave=None, faces=None):
    size = dict(khttaf=.66, nora=.8, salem=.66, buhamad=.6, mom=.64, granny=.54, hatman=.56, worker=.55, scarfmom=.56, boy=.55, girl=.55, teacher=.55)
    mem = []
    for i, n in enumerate(names):
        fc = (faces or {}).get(n, ((0, 'calm'),))
        if n == 'khttaf': fc = dict(dict(mouth='flat'), **(khw or {}))
        mem.append((n, kx + (i - names.index('khttaf')) * 270, size[n], fc))
    return chain(f, C, t, mem, g, wave, names.index('khttaf'))

def over(f, C, name, q):  # screen spot just above a head
    n = world(skeleton(name, q), 'neck')
    return (C @ (n[0], n[1] - (400 if name.startswith('kh') else 330) * q['s'], 1))[:2]

def shares(f, C, t, names, qs, value, t0=.3):
    for i, (n, q) in enumerate(zip(names, qs)):
        if t >= t0 + i * .18:
            x, y = over(f, C, n, q)
            tag(f, t - t0 - i * .18, value, x, max(110, y), (60, 220, 255), 70)

# ---------------- level 9 ----------------
@shot(200)
def a(t, d): return level_card(t, d, 'المستوى ٩', 'هدّي يدي', 'bg_rooftop_dawn', (60, 210, 255))

@shot(201)
def a(t, d):
    f, C = S('bg_city_top', t, d, (960, 540, 1.05), (1420, 420, 2.1), tint=(.75, .6, .6))
    x, y = 1420, 470
    glow(f, C, x, y, 90, (255, 230, 120), .7 + .2 * math.sin(t * 6))
    kh(f, C, t, x, y + 55, .11, 'kh_side', band=True, shadow=False, face=1, lift=0)
    tag(f, t - .8, 'السطح اللي ورا البرج', 520, 250, (60, 220, 255), 84)
    return f

@shot(202)
def a(t, d):
    f, C = high(t, d, (960, 780, 1.6), (940, 760, 1.85))
    lying(f, C, 2, 960, 1010, .7, t, 'open' if (t % 2.4) > .15 else 'shut', 'flat')
    watch(f, C, t, hms(540 - t), 960, 190, 1.2)
    return f

@shot(203)
def a(t, d):
    f, C = high(t, d, (1100, 620, 1.2), (1200, 600, 1.35))
    o = E(t, .5, 1.4)
    glow(f, C, 1600, 620, 620 * o + 1, (150, 210, 255), .6 * o)
    door(f, C, 1600, 1000, 330, 760, o, inside=(150, 200, 235))
    if o > .5:
        shadow(f, C, 1330, 1005, 200 * o, .5)
        q = K(1610, 1000, .8, face=-1, tint=(.25, .2, .2)); q['tint'] = (.22, .18, .2)
        put(f, C, 'nora', t, q, 1.0)
    lying(f, C, 2, 560, 1010, .62, t, 'open', 'o')
    watch(f, C, t, '00:06:57', 420, 220, .8)
    return f

@shot(204)
def a(t, d):
    half = d * .5
    if t < half:
        f, C = high(t, half, (900, 640, 1.25), (880, 680, 1.45))
        q = K(760, 1030, .68, band=True, mouth='o', wide=18, lx=20)
        put(f, C, 'khttaf', t, q, .2)
        small_band(f, C, q, t)
        u = E(t, .6, half - .2, 'in_')
        n = K(lerp(1900, 1060, u), 1030, .84, face=-1, lean=9 * bump(t, .6, half)); n.update(face(t, (0, 'worried')))
        walk(n, t, 2.8, 1.3 * (1 - E(t, half - .4, half - .1)))
        h = wrist_pos(q)
        reach_to(n, 'nora', 0, h[0], h[1], E(t, half - .9, half - .2)); reach_to(n, 'nora', 1, h[0] + 10, h[1] + 14, E(t, half - .8, half - .15))
        put(f, C, 'nora', t, n, 1.0)
    else:
        u = t - half
        f, C = high(u, d - half, (960, 600, 1.6), (960, 620, 1.9), blur=12)
        A = cam(960, 540, 1 + .06 * u)
        k = E(u, 0, .35, 'back')
        glow(f, A, 960, 620, 520, (150, 220, 255), .3)
        hands_big(f, A, t, 640, k)
        jolt(f, A, u, .3, 960, 620, False)
    return f

def hands_big(f, C, t, y, k=1.0, x=960):
    img = sheetimg('hands_clasp', 1)
    prop(f, C, img, x, y + 7 * math.sin(t * 2.4), 520 * k + 1, 2 * math.sin(t * 1.7))

def pull(f, C, t, mouth='o', nf=((0, 'worried'),)):
    tug = math.sin(t * 5.5)
    qs = chain(f, C, t, [('nora', 760, .84, nf), ('khttaf', 1130, .7, dict(mouth=mouth, mo=3, lean=13 + 5 * tug, slant=25, wide=10))], 1030, None, 0)
    return qs, tug

@shot(205)
def a(t, d):
    f, C = high(t, d, (940, 660, 1.4), (1000, 660, 1.6))
    qs, tug = pull(f, C, t, 'o' if int(t * 8) % 2 else 'laugh')
    dust(f, C, (t * 1.6) % .6, 0, 1130, 1030, 10, 160, 3)
    shout(f, t - .2, 'هدّي يدي!', 960, 230, 140, (255, 150, 120), (140, 30, 30))
    return f

@shot(206)
def a(t, d):
    f, C = high(t, d, (780, 520, 2.3), (780, 510, 2.5), blur=5)
    A = cam(960, 540, 1)
    img = other_head('nora', 0, False)
    prop(f, A, img, 700, 600, 700 * (1 + .03 * E(t, 0, d)), 1.2 * math.sin(t * 2))
    slam(f, t - .15, 'لا.', 1420, 480, 280, fill=(255, 255, 255), stroke=(40, 20, 120), sw=18)
    return f

@shot(207)
def a(t, d):
    f, C = high(t, d, (940, 640, 1.3), (940, 640, 1.4))
    qs, tug = pull(f, C, t, 'flat')
    shares(f, C, t, ('nora', 'khttaf'), qs, '٥٠٠')
    write(f, t - .9, '١٠٠٠ ÷ ٢', 420, 900, 80)
    return f

@shot(208)
def a(t, d):
    f, C = high(t, d, (900, 660, 1.45), (880, 650, 1.55))
    up = E(t, 1.0, 1.6) * (1 - E(t, d - .9, d - .3))
    n = K(760, 1030, .84); n.update(face(t, (0, 'happy')))
    q = K(1150, 1030, .7, band=True, mouth='flat', lx=-22)
    alive(n, t, 1.0); alive(q, t, .2)
    clasp('nora', n, 'khttaf', q)
    rest = n['r0']
    if up > 0: reach_to(n, 'nora', 0, 560, 560, up)
    actor(f, C, 'nora', n); actor(f, C, 'khttaf', q)
    actor(f, C, 'nora', n, only_hand=1)
    if up > .05:
        h = world(skeleton('nora', n), 'H0')
        prop(f, C, 'notebook', h[0], h[1] - 40, 190 * up + 1, -8 + 4 * math.sin(t * 6))
    tag(f, t - .5, 'خمسمية أحسن من ألف', 480, 220, (255, 200, 120), 80)
    write(f, t - 2.2, 'وأنا راسمته', 1450, 260, 80)
    return f

@shot(209)
def a(t, d):
    f, C = high(t, d, (960, 600, 1.6), (960, 620, 1.8), blur=12)
    A = cam(960, 540, 1 + .05 * t / d)
    glow(f, A, 960, 620, 480, (150, 220, 255), .25)
    hands_big(f, A, t, 650, 1.05)
    # one finger lifts, then snaps back: three tries
    for i in range(3):
        u = t - .4 - i * 1.15
        if 0 <= u < 1.0:
            lift = math.sin(math.pi * clamp(u / .8)) ** 2
            x = 880 + i * 80
            crayon(f, A, [(x, 600), (x - 20 * lift, 540 - 110 * lift)], (20, 14, 40), 1, 46)
            crayon(f, A, [(x, 600), (x - 20 * lift, 540 - 110 * lift)], (45, 35, 40), 1, 34)
            if u > .8: ring(f, x, 590, (u - .8) * 4, 120, (255, 255, 255))
    for i, s in enumerate(('واحد...', 'اثنين...', 'رجع!')):
        tag(f, t - .5 - i * 1.15, s, 420 + i * 540, 220, (150, 240, 180), 84)
    return f

@shot(210)
def a(t, d):
    f, C = S('bg_city_top', t, d, (960, 640, 1.35), (960, 480, 1.05), tint=(.72, .55, .55))
    u = E(t, .3, 2.6)
    glow(f, C, 960, 330, 300 + 320 * u, (255, 230, 100), .45 * u)
    kh_ = None
    clock_panel(f, t, hms(300 - max(0, t - 2.6)), 960, lerp(760, 300, u), lerp(.5, 2.4, u), False)
    for i in range(40):
        x, y = (i * 211) % 1920, 720 + (i * 97) % 300
        k = E(t, 1.5 + (i % 7) * .25, 1.9 + (i % 7) * .25)
        glow(f, C, x, y, 30, (130, 220, 255), .8 * k)
    tag(f, t - 3.0, 'مثل القمر', 420, 760, (60, 220, 255), 90)
    return f

@shot(211)
def a(t, d):
    f, C = high(t, d, (1000, 620, 1.25), (1200, 640, 1.4))
    pull(f, C, t, 'flat', ((0, 'calm'),))
    for i in range(26):
        u = t * .9 - (i % 9) * .16
        if u > 0:
            paper(f, C, 1900 - u * (260 + i * 17), 120 + (i * 71) % 520 + 120 * u * u, 90, 44, [(90, 220, 255), (200, 235, 250), (150, 240, 160)][i % 3], i * 40 + t * 190)
    shout(f, t - .25, 'تشققق!', 1450, 240, 140, (255, 255, 255))
    watch(f, C, t, '00:03:58', 420, 220, .8)
    return f

@shot(212)
def a(t, d):
    f, C = high(t, d, (1300, 640, 1.35), (1380, 600, 1.65))
    door(f, C, 1620, 1000, 330, 760, 1, inside=(150, 200, 235))
    glow(f, C, 1620, 620, 520, (150, 210, 255), .5)
    x = lerp(1640, 1360, E(t, .1, 1.0))
    pant = math.sin(t * 9) * (1 - .6 * E(t, 2.5, d))
    q = K(x, 1040, .7, face=-1, sq=1 + .04 * pant, lean=12 + 3 * pant, head=8); q.update(face(t, (0, 'worried'), (3.0, 'calm')))
    if t < 1.0: walk(q, t, 3.0, 1.2)
    arms(q, 28, 30)
    put(f, C, 'salem', t, q, 1.0)
    for i in range(3):
        a_ = (t * 1.6 + i / 3) % 1
        glow(f, C, x - 130 - 90 * a_, 640 + i * 20, 30, (245, 245, 250), .5 * (1 - a_))
    tag(f, t - .9, 'سالم؟!', 560, 260, (100, 220, 255), 100)
    return f

@shot(213)
def a(t, d):
    f, C = high(t, d, (900, 660, 1.35), (860, 660, 1.5))
    join = E(t, 1.6, 2.6)
    if join < 1:
        qs = chain(f, C, t, [('nora', 960, .8, ((0, 'calm'),)), ('khttaf', 1300, .66, dict(mouth='o' if 2 > t > 1 else 'flat', lx=-20))], 1030, None, 1)
        x = lerp(100, 690, E(t, .1, 1.8))
        q = K(x, 1030, .66); q.update(face(t, (0, 'calm'), (1.0, 'happy')))
        if t < 1.8: walk(q, t, 2.0)
        h = world(skeleton('nora', qs[0]), 'H0')
        reach_to(q, 'salem', 1, h[0], h[1], E(t, 1.4, 2.4))
        put(f, C, 'salem', t, q, 2.0)
    else:
        chainx(f, C, t, ['salem', 'nora', 'khttaf'], 1300, faces=dict(salem=((0, 'happy'),)))
        ring(f, *(C @ (780, 760, 1))[:2], (t - 2.6) / .5, 200)
    tag(f, t - 1.7, 'اليوم ببلاش.', 480, 250, (150, 240, 180), 100)
    return f

@shot(214)
def a(t, d):
    f, C = high(t, d, (960, 640, 1.2), (960, 640, 1.3))
    names = ['salem', 'nora', 'khttaf']
    qs = chainx(f, C, t, names, 1230, khw=dict(mouth='smile'))
    shares(f, C, t, names, qs, '٣٣٣', .15)
    return f

@shot(215)
def a(t, d):
    f, C = high(t, d, (900, 660, 1.2), (780, 660, 1.35))
    door(f, C, 250, 1000, 300, 720, 1, inside=(150, 200, 235))
    chainx(f, C, t, ['salem', 'nora', 'khttaf'], 1420, faces=dict(salem=((0, 'happy'),)))
    x = lerp(240, 560, E(t, .3, 2.8))
    q = who(f, C, t, 'buhamad', x, 1045, .62, ((0, 'worried'), (2.8, 'calm')), lift=30 * abs(math.sin(t * 4)) * (1 - E(t, 2.6, 3)), pre=lambda q: (walk(q, t, 1.6, .9 * (1 - E(t, 2.6, 3))), q.update(a0=(28, 70))))
    n = world(skeleton('buhamad', q), 'neck')
    prop(f, C, 'ledger', n[0] - 95, n[1] + 190, 100, -20)
    tag(f, t - 1.2, 'بالبجامة', 420, 230, (100, 220, 255), 90)
    return f

@shot(216)
def a(t, d):
    f, C = high(t, d, (820, 640, 1.45), (900, 660, 1.35))
    if t < 2.6:
        chainx(f, C, t, ['salem', 'nora', 'khttaf'], 1420)
        tear = E(t, 1.0, 1.6)
        q = K(520, 1040, .68); q.update(face(t, (0, 'calm'), (1.8, 'happy')))
        reach_to(q, 'buhamad', 0, 470 - 120 * tear, 690 - 40 * tear, E(t, .2, .7) * (1 - E(t, 2.0, 2.6)))
        reach_to(q, 'buhamad', 1, 590 + 40 * tear, 700 + 20 * tear, E(t, .2, .7))
        put(f, C, 'buhamad', t, q, 2.0)
        for sx in (-1, 1):
            paper(f, C, 530 + sx * (55 + 150 * tear), 690 + sx * 20 + 400 * E(t, 1.7, 2.6) ** 2, 110, 160, tilt=sx * 30 * tear)
        write(f, t - .3, 'على باجر', 520, 420, 70) if t < 1.6 else None
    else:
        chainx(f, C, t, ['buhamad', 'salem', 'nora', 'khttaf'], 1420, faces=dict(buhamad=((0, 'happy'),)))
    tag(f, t - 2.0, 'الحساب علينا', 960, 200, (150, 240, 180), 100)
    return f

@shot(217)
def a(t, d):
    f, C = high(t, d, (960, 650, 1.18), (960, 650, 1.24))
    names = ['buhamad', 'salem', 'nora', 'khttaf']
    qs = chainx(f, C, t, names, 1410, khw=dict(mouth='smile'))
    shares(f, C, t, names, qs, '٢٥٠', .05)
    return f

def mom_in(f, C, t, x0, x1, t0, t1, fc=((0, 'worried'), (2.2, 'calm'))):
    x = lerp(x0, x1, E(t, t0, t1))
    q = K(x, 1040, .64, face=-1); q.update(face(t, *fc))
    if t0 < t < t1: walk(q, t, 1.8, .8)
    return q

@shot(218)
def a(t, d):
    f, C = high(t, d, (1260, 640, 1.3), (1330, 620, 1.55))
    door(f, C, 1720, 1000, 300, 740, 1, inside=(150, 200, 235))
    glow(f, C, 1720, 640, 460, (140, 200, 255), .45)
    chainx(f, C, t, ['buhamad', 'salem', 'nora', 'khttaf'], 1180, khw=dict(mouth='o' if t > 1.4 else 'flat', lx=24, wide=int(18 * E(t, 1.2, 1.8))))
    q = mom_in(f, C, t, 1800, 1580, .3, 2.4)
    put(f, C, 'mom', t, q, 5.0)
    whisper(f, t - 1.4, 'ولا سؤال', 1250, 220, 100)
    return f

@shot(219)
def a(t, d):
    f, C = high(t, d, (1200, 700, 1.7), (1180, 690, 1.9), blur=1)
    take = E(t, 1.6, 2.4)
    if take < 1:
        q = K(1100, 1030, .66, mouth='flat', lx=24, ly=10); n = K(830, 1030, .8); n.update(face(t, (0, 'calm')))
        alive(q, t, .2); alive(n, t, 1.0)
        P_, ha, hb = clasp('nora', n, 'khttaf', q)
        m = K(1450, 1040, .64, face=-1); m.update(face(t, (0, 'calm')))
        reach_to(m, 'mom', 0, 1270, 800, E(t, .2, .9))
        put(f, C, 'mom', t, m, 5.0)
        # his free hand hesitates: half way, back, then all the way
        k = kf(t, (0, 0), (.7, .55), (1.1, .15), (2.4, 1.0))
        h = world(skeleton('mom', m), 'H0')
        reach_to(q, 'khttaf', 1 - hb, h[0], h[1], k)
        actor(f, C, 'nora', n); actor(f, C, 'khttaf', q); actor(f, C, 'nora', n, only_hand=ha)
    else:
        chainx(f, C, t, ['nora', 'khttaf', 'mom'], 1100, khw=dict(mouth='smile', eye='shut' if t < 3.0 else 'happy'))
        ring(f, *(C @ (1240, 780, 1))[:2], (t - 2.4) / .5, 200)
    glow(f, C, 1270, 790, 200, (120, 200, 255), .45 * take)
    return f

BIG = ['buhamad', 'salem', 'nora', 'khttaf', 'mom']

@shot(220)
def a(t, d):
    f, C = high(t, d, (960, 660, 1.15), (960, 660, 1.2))
    qs = chainx(f, C, t, BIG, 1180, khw=dict(mouth='smile'))
    shares(f, C, t, BIG, qs, '٢٠٠', .05)
    return f

@shot(221)
def a(t, d):
    f, C = high(t, d, (1180, 640, 1.9), (1180, 620, 2.15), blur=3)
    look = math.sin(t * 2.4)
    qs = chain(f, C, t, [('nora', 870, .8, ((0, 'happy'),)), ('khttaf', 1200, .66, dict(mouth='o', mo=2, lx=int(34 * look), head=8 * look, wide=14)), ('mom', 1530, .64, ((0, 'calm'),))], 1030, None, 1)
    whisper(f, t - .4, 'ما ناديت أحد', 1180, 300, 90)
    return f

@shot(222)
def a(t, d):
    f, C = high(t, d, (900, 680, 1.15), (1060, 680, 1.2))
    names = ['scarfmom', 'boy', 'hatman']
    rows(f, C, t, E(t, 2.5, d) * .35, 870)
    qs = []
    for i, n in enumerate(names):  # the faces of level 3, one after the other
        k = E(t, .2 + i * 1.4, 1.2 + i * 1.4)
        x = lerp(-250, 760 - i * 250, k)
        q = K(x, 1045, .6); q.update(face(t, (0, 'happy')))
        if k < 1: walk(q, t, 2.2)
        arms(q, 55 * k + 10, 10)
        put(f, C, n, t, q, i * 2.0)
    chainx(f, C, t, ['salem', 'nora', 'khttaf', 'mom'], 1480)
    for i, s in enumerate(('أم الولد', 'بياع البالونات', 'عيال الباص')):
        tag(f, t - .6 - i * 1.4, s, 360 + i * 420, 200, (100, 220, 255), 72)
    if t > 1.6:
        for i, col in enumerate(((60, 60, 230), (230, 170, 40), (60, 210, 250))):
            x = 420 + i * 60 + 12 * math.sin(t * 3 + i)
            crayon(f, C, [(510, 760), (x, 430)], (60, 60, 60), E(t, 1.6, 2), 3); disc(f, C, x, 400, 34, col, ew=4)
    return f

@shot(223)
def a(t, d):
    f, C = high(t, d, (960, 640, 1.1), (900, 660, 1.2))
    rows(f, C, t, .35 + .65 * E(t, 0, 2.5), 880)
    names = ['worker', 'hatman', 'teacher', 'scarfmom', 'boy']
    enter = lerp(-520, 0, E(t, .1, 2.2))
    qs = []
    mem = [(n, 300 + i * 290 + enter, .6, ((0, 'happy'),)) for i, n in enumerate(names)]
    chain(f, C, t, mem, 1045, None, 0)
    watch(f, C, t, '00:01:30', 1600, 170, .7)
    return f

def path_pts():  # the chain's road: off the roof, down the stairs, through the street and round the market
    return [(1500, 420), (1420, 520), (1560, 600), (1330, 680), (1050, 640), (820, 730), (420, 700), (260, 800), (520, 900), (940, 860), (1300, 950), (1750, 900), (1900, 1000)]

@functools.lru_cache(maxsize=None)
def tiny(which, i):  # one person cut out of a crowd row
    img = sheetimg(which, 0); w = img.shape[1]
    n = 8; s = w // n
    return cv2.resize(img[:, i % n * s:(i % n + 1) * s], None, fx=.17, fy=.17, interpolation=cv2.INTER_AREA)

def human_line(f, C, t, u, spacing=46, h=78, dim=0.0, wave=None):
    pts = np.float32(path_pts()); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    L = cum[-1] * clamp(u)
    if L < spacing: return
    d = np.arange(0, L, spacing)
    xs = np.interp(d, cum, pts[:, 0]); ys = np.interp(d, cum, pts[:, 1])
    crayon(f, C, list(zip(xs, ys - h * .45)), (140, 225, 255), 1, 10)
    for i in np.argsort(ys):
        img = tiny(('crowd_row_a', 'crowd_row_b')[int(i) % 2], int(i * 5))
        k = h / img.shape[0] * (.75 + .25 * (ys[i] - 400) / 600)
        sway = 0 if wave is None else 16 * max(0, math.sin(math.pi * clamp((t - wave - d[i] / 3200) * 2)))
        blit(f, C @ M(xs[i] + sway, ys[i] - 5 * abs(math.sin(t * 4 + i)), img.shape[1] / 2, img.shape[0], 2 * math.sin(t * 3 + i) + sway, k), img)
    for i in range(0, len(d), 3):
        glow(f, C, xs[i], ys[i] - h * .45, 34, (150, 230, 255), .55 + .25 * math.sin(t * 7 - i * .5))

@shot(224)
def a(t, d):
    f, C = S('bg_city_top', t, d, (1420, 460, 2.0), (700, 760, 1.55), tint=(.75, .58, .56))
    human_line(f, C, t, .25 + .65 * E(t, 0, d), 44, 82)
    tag(f, t - .5, 'السطح', 380, 200, (100, 220, 255), 80) if t < 1.4 else tag(f, t - 1.4, 'الشارع', 380, 200, (100, 220, 255), 80) if t < 2.6 else tag(f, t - 2.6, 'السوق!', 380, 200, (150, 240, 180), 90)
    return f

@shot(225)
def a(t, d):
    f, C = S('bg_market_hill', t, d, (760, 680, 1.25), (1180, 660, 1.5), tint=(.62, .48, .48))
    for i, (x, y) in enumerate(((300, 260), (720, 200), (1180, 250), (1620, 210))):
        glow(f, C, x, y, 260, (90, 180, 255), .25)
    rows(f, C, t, .7, 820)
    take = E(t, 3.2, 4.4)
    mem = [(n, 300 + i * 300, .58, ((0, 'happy'),)) for i, n in enumerate(('boy', 'worker', 'scarfmom', 'hatman'))]
    qs = chain(f, C, t, mem, 1040, None, 0)
    gx = qs[-1]['x'] + 330
    g = K(gx, 1045, .58, face=-1); g.update(face(t, (0, 'calm'), (4.0, 'happy')))
    h = world(skeleton('hatman', qs[-1]), 'H1')
    reach_to(g, 'granny', 0, h[0], h[1], take); g['lean'] = 5
    put(f, C, 'granny', t, g, 9.0)
    ring(f, *(C @ (h[0], h[1], 1))[:2], (t - 4.4) / .5, 220)
    watch(f, C, t, '00:00:30', 420, 200, .8)
    tag(f, t - 3.4, 'آخر يد', 1500, 240, (150, 240, 180), 96)
    return f

@shot(226)
def a(t, d):
    f, C = S('bg_city_top', t, d, (960, 720, 1.5), (960, 560, 1.02), tint=(.62, .48, .5))
    human_line(f, C, t, .7 + .3 * E(t, 0, 2.5), 40, 76)
    seq = (('١٠٠٠', 0), ('١٠٠', 1.6), ('١٠', 2.6), ('١', 3.4), ('١/٢٠', 4.4))
    val, t0 = [s for s in seq if t >= s[1]][-1]
    slam(f, t - t0, val, 420, 300, 200, fill=(255, 226, 60), stroke=(54, 20, 30), sw=14)
    tag(f, t - .3, 'عشرين ألف، يد في يد', 1300, 180, (100, 220, 255), 80)
    return f

def key_(f, C, x, y, k):
    if k <= 0: return
    rect(f, C, x - 16 * k, y - 38 * k, x + 16 * k, y + 38 * k, (250, 250, 255), 4)
    rect(f, C, x + 2 * k, y - 38 * k, x + 20 * k, y + 6 * k, (30, 20, 30), 0)

@shot(227)
def a(t, d):
    f, C = high(t, d, (960, 660, 1.1), (960, 640, 1.25))
    rows(f, C, t, 1, 870)
    qs = chainx(f, C, t, BIG, 1180, khw=dict(mouth='smile', ly=-20), faces={n: ((0, 'happy'),) for n in BIG})
    for i, (n, q) in enumerate(zip(BIG, qs)):
        x, y = (world(skeleton(n, q), 'neck') - (0, (420 if n == 'khttaf' else 350) * q['s']))
        key_(f, C, x, y + 8 * math.sin(t * 5 + i), EASE['back'](clamp((t - .4 - i * .2) / .35)))
    for i in range(22):
        key_(f, C, 60 + i * 88, 520 + 40 * math.sin(i * 2.7) + 8 * math.sin(t * 4 + i), .5 * EASE['back'](clamp((t - 1.6 - i * .05) / .3)))
    tag(f, t - 2.4, 'شوية من بيانو', 960, 180, (60, 220, 255), 90)
    return f

@shot(228)
def a(t, d):
    n = '٣' if t < 1.0 else '٢' if t < 1.9 else '١'
    if t < d - 2.0:
        half = (d - 2.0) / 2
        if t < half:
            f, C = high(t, half, (1150, 470, 2.4), (1150, 465, 2.6), blur=6)
            q = K(1150, 1040, .68, mouth='flat', lx=-26, slant=20, shadow=False)
            put(f, C, 'khttaf', t, q, .2)
        else:
            f, C = high(t - half, half, (850, 470, 2.4), (850, 465, 2.6), blur=6)
            A = cam(960, 540, 1)
            prop(f, A, other_head('nora', 0, (t % 1.7) < .1), 900, 620, 720, 2 * math.sin(t * 2))
        slam(f, t % 1.0, n, 1600, 380, 300, fill=(255, 255, 255), stroke=(40, 20, 120), sw=18)
    else:  # the held breath before the hit
        u = t - (d - 2.0)
        f, C = high(u, 2.0, (960, 640, 1.2), (960, 620, 1.34))
        rows(f, C, 0 + u * .15, 1, 870)
        chainx(f, C, u * .25, BIG, 1180, khw=dict(mouth='flat', eye='shut'))
        darken(f, .45)
        watch(f, C, t, '00:00:0%d' % max(0, 1 - int(u)), 960, 200, 1.3)
    return f

@shot(229)
def a(t, d):
    f, C = S('bg_rooftop_dawn', t, d, (960, 640, 1.2), (960, 640, 1.34), tint=(.8, .6, .55), shake=46 * math.exp(-t * 4))
    rows(f, C, t, 1, 870, wave=0)
    chainx(f, C, t, BIG, 1180, khw=dict(mouth='o', mo=5, eye='shut'), wave=0)
    for i in range(3): ring(f, *(C @ (200, 760, 1))[:2], t * 2.2 - i * .18, 2200, (255, 245, 220))
    f += np.float32((200, 225, 255)) * max(0, .8 - t * 5)
    shout(f, t, 'دووم.', 960, 220, 230, (255, 255, 255))
    return f

@shot(230)
def a(t, d):
    f, C = S('bg_city_top', t, d, (960, 640, 1.3), (960, 620, 1.18), tint=(.72, .55, .55)) if t < d * .45 else high(t, d, (960, 650, 1.18), (900, 650, 1.25))
    if t < d * .45:
        human_line(f, C, t, 1, 40, 80, wave=.15)
        shout(f, t - .3, 'هزززة', 960, 220, 150, (255, 255, 255))
    else:
        u = t - d * .45
        lean = 14 * math.sin(math.pi * clamp(u * .8)) - 5 * math.sin(math.pi * clamp(u * .8 - 1))
        rows(f, C, t, 1, 870, wave=d * .45 - .2)
        chainx(f, C, t, BIG, 1180, khw=dict(mouth='o', mo=3, lean=lean), wave=d * .45)
        tag(f, u - .6, 'مثل الباص لما يوقف', 960, 200, (100, 220, 255), 88)
    return f

@shot(231)
def a(t, d):
    f, C = high(t, d, (960, 680, 1.35), (960, 640, 1.1))
    rows(f, C, t, 1, 870)
    up = E(t, .1, .9)
    faces = {n: ((0, 'worried'), (1.2, 'happy')) for n in BIG}
    chainx(f, C, t, BIG, 1180, khw=dict(mouth='o' if t < 1.4 else 'laugh', mo=3, lean=10 * (1 - up), eye='shut' if t < .9 else 'happy'), faces=faces)
    slam(f, t - 1.3, 'ولا واحد طاح!', 960, 220, 150, fill=(150, 255, 190), stroke=(20, 60, 40), sw=13)
    confetti(f, t - 1.3) if t > 1.3 else None
    return f

@shot(232)
def a(t, d):
    f, C = S('bg_market_hill', t, d, (1200, 660, 1.4), (1300, 640, 1.75), tint=(.62, .48, .48))
    glow(f, C, 1300, 260, 420, (90, 180, 255), .3)
    rows(f, C, t, .5, 820)
    turn = -1 if t < .8 else 1
    angry = math.sin(t * 13) * bump(t, .9, 2.4)
    mem = K(900, 1040, .6); mem.update(face(t, (0, 'calm'), (1.8, 'happy')))
    mem['sq'] = 1 + .05 * math.sin(t * 14) * E(t, 1.8, 2.0)
    put(f, C, 'hatman', t, mem, 2.0)
    q = K(1300, 1045, .74, face=turn); q.update(face(t, (0, 'worried')))
    arms(q, 30 + 50 * bump(t, .9, 2.6), 60 + 20 * angry)
    put(f, C, 'granny', t, q, 9.0)
    tag(f, t - .25, 'منو دفني؟', 1500, 250, (255, 140, 140), 110)
    shout(f, t - 2.0, 'ههههه', 520, 300, 130)
    return f

# ---------------- level 10: what arrives late ----------------
@shot(233)
def a(t, d): return level_card(t, d, 'المستوى ١٠', 'اللي يتأخر', 'bg_rooftop_dawn', (70, 170, 255))

def gather(f, C, t, k, khw):
    rows(f, C, t, .7, 850)
    q = K(960, 1035, .66, **khw)
    people = (('buhamad', 260, .6), ('salem', 620, .66), ('mom', 1300, .68), ('nora', 760, .8), ('scarfmom', 1600, .55), ('worker', 80, .55), ('hatman', 1850, .55))
    back = [p for p in people if p[0] != 'nora']
    def run(n, x, s, i):
        start = x + (900 if x > 960 else -900)
        near = {'mom': 1120, 'salem': 780, 'nora': 870}.get(n, 960 + (x - 960) * .7)
        u = E(t, i * .08, k + i * .08)
        xx = lerp(start, near, u)
        p = K(xx, 1040 if n != 'nora' else 1050, s, face=1 if xx < 960 else -1); p.update(face(t, (0, 'happy')))
        if u < 1: walk(p, t + i, 2.8, 1.3)
        arms(p, 20 + 70 * u, 10 + 30 * u)
        put(f, C, n, t, p, i * 1.7)
    for i, (n, x, s) in enumerate(back): run(n, x, s, i)
    alive(q, t, .2); actor(f, C, 'khttaf', q)
    run('nora', 760, .8, 3)

@shot(234)
def a(t, d):
    f, C = high(t, d, (960, 640, 1.08), (960, 680, 1.35), shake=10 * impulse(t, 1.4, 5))
    gather(f, C, t, 1.5, dict(mouth='o', mo=3, wide=20, eye='open'))
    shout(f, t - .3, 'هجوم أحضان!', 960, 200, 120)
    return f

def group_art(f, C, t, h=640, y=1030, squeeze=0.0, alpha=1.0):
    img = sheetimg('hug_group', 0)
    k = h / img.shape[0]
    shadow(f, C, 960, y - 5, img.shape[1] * k * .45, .4)
    blit(f, C @ M(960, y, img.shape[1] / 2, img.shape[0], .8 * math.sin(t * 1.5), k * (1 - .02 * squeeze), k * (1 + .015 * math.sin(t * 2.6) + .01 * squeeze)), img, alpha)
    w = img.shape[1] * k
    layout.head((*(C @ (960 - w * .4, y - h, 1))[:2], *(C @ (960 + w * .4, y - h * .45, 1))[:2]))

@shot(235)
def a(t, d):
    f, C = high(t, d, (960, 760, 1.5), (960, 740, 1.15))
    rows(f, C, t, 1, 830)
    group_art(f, C, t, 700, 1040, .5 + .5 * math.sin(t * 3))
    for i, (s, x, y) in enumerate((('أمي أول وحدة', 360, 200), ('نورة من تحت', 380, 420), ('سالم على رقبتي', 1560, 200), ('العم فوق الكل', 1560, 420))):
        tag(f, t - .3 - i * .9, s, x, y, (100, 220, 255), 70)
    return f

@shot(236)
def a(t, d):
    f, C = high(t, d, (900, 560, 2.2), (905, 550, 2.35))
    group_art(f, C, t, 700, 1040, .8)
    drain(f, E(t, .1, .8) * .85)
    whisper(f, t - .4, '...ولا شي', 960, 960, 90)
    return f

def drain(f, k):
    gray = f @ np.float32((.11, .59, .3))
    f[:] = lerp(f, gray[..., None], k)

def dawn(f, k):
    grade(f, .25 * k, (.75, .92, 1.15))

@shot(237)
def a(t, d):
    f, C = high(t, d, (960, 700, 1.35), (960, 640, 1.15))
    u = E(t, 1.2, d)
    f *= np.float32((1 + .45 * u, 1 + .6 * u, 1 + .75 * u))
    glow(f, C, 300, 330, 900, (130, 200, 255), .45 * u)
    rows(f, C, t, 1 - .65 * E(t, 2.8, d), 850)
    group_art(f, C, t, 640, 1040, .4, 1 - E(t, 3.0, d - .2))
    q = K(960, 1035, .66, mouth='smile', eye='shut' if t > 1.0 else 'open')
    fade = E(t, 3.0, d - .2)
    if fade > 0: put(f, C, 'khttaf', t, q, .2)
    tag(f, t - .4, 'وقفت لين خلصوا', 960, 190, (150, 240, 180), 84)
    return f

def dawn_roof(t, d, a_, b_, warm=0.0, **kw):  # alone: nobody but him
    f, C = S('bg_rooftop_dawn', t, d, a_, b_, **kw)
    if warm: grade(f, warm, (.72, .92, 1.18))
    return f, C

@shot(238)
def a(t, d):
    f, C = dawn_roof(t, d, (960, 560, 1.15), (900, 740, 1.6))
    if t < 2.2:
        x = lerp(1700, 960, E(t, 0, 2.0, 'lin'))
        q = K(x, 1010, .66, 'kh_side', face=-1, mouth='flat', band=True); walk(q, t, 1.4, .8)
        put(f, C, 'khttaf', t, q, .2)
    else:
        lying(f, C, 1, 900, 1010, .68, t, 'shut', 'smile')
        for i in range(3): whisper(f, t - 2.4 - i * .4, 'ز', 1200 + 80 * i, 560 - 90 * i, 60 + 16 * i)
    return f

@shot(239)
def a(t, d):
    f, C = dawn_roof(t, d, (900, 760, 1.6), (900, 750, 1.85))
    wake = E(t, .8, 1.1)
    lying(f, C, 1, 900, 1010, .68, t, 'open' if t > .9 else 'shut', 'o' if t > .9 else 'smile')
    p = C @ (1010, 900, 1)
    for n in range(3): ring(f, p[0], p[1], (t * 1.3 - n * .33) % 1, 300, (255, 235, 80))
    clock_panel(f, t, '00:00:05', 1330, 300, 1.5 * EASE['back'](clamp(t / .35)), True)
    shout(f, t - .9, 'ها؟', 420, 330, 150)
    return f

def curled(f, C, t, tight, mouth='flat', x=900):
    sh = tight * 5 * math.sin(t * 33)
    lying(f, C, 2, x + sh, 1010, .68, t, 'shut', mouth)

@shot(240)
def a(t, d):
    f, C = dawn_roof(t, d, (900, 760, 1.65), (900, 750, 2.0))
    if t < 1.5: lying(f, C, 1, 900, 1010, .68, t, 'open', 'flat')
    else: curled(f, C, t, 1)
    v = '00:00:05' if t < 2.4 else '00:00:04'
    clock_panel(f, t, v, 1380, 280, 1.0, True)
    tag(f, t - .3, 'ما تذكرت شي', 420, 280, (100, 220, 255), 90)
    return f

def worry(f, t, x, y, label, t0, t1):
    k = E(t, t0, t0 + .35, 'back') * (1 - E(t, t1, t1 + .3))
    if k <= 0: return
    for i, r in ((0, 14), (1, 26)):
        disc(f, np.eye(3), x - 250 + i * 60, y + 190 - i * 50, r * k, (245, 248, 250))
    disc(f, np.eye(3), x, y, 180 * k, (245, 248, 250))
    if label == 0:  # a shoe stepping on him
        prop(f, np.eye(3), _shoe(), x, y - 20 + 40 * abs(math.sin(t * 8)), 180 * k + 1, -10)
    else:
        poke = 30 * abs(math.sin(t * 8))
        crayon(f, np.eye(3), [(x - 100, y - 60), (x - 10, y + 40), (x + 80 - poke, y - 10)], (20, 14, 40), 1, 70 * k)
        crayon(f, np.eye(3), [(x - 100, y - 60), (x - 10, y + 40), (x + 80 - poke, y - 10)], (130, 180, 240), 1, 52 * k)

@functools.lru_cache(maxsize=None)
def _shoe():
    leg = char('khttaf').leg[0].img
    return leg[int(leg.shape[0] * .72):]

@shot(241)
def a(t, d):
    f, C = dawn_roof(t, d, (900, 800, 1.85), (900, 780, 2.05))
    curled(f, C, t, 1)
    v = '00:00:04' if t < 1.6 else '00:00:03'
    clock_panel(f, t, v, 960, 160, .9, True)
    worry(f, t, 380, 420, 0, 1.6, 3.9)
    worry(f, t, 1540, 420, 1, 3.6, d)
    tag(f, t - 2.0, 'رجلي!', 380, 700, (255, 140, 140), 80)
    tag(f, t - 4.0, 'بطني!', 1540, 700, (255, 140, 140), 80)
    return f

@shot(242)
def a(t, d):
    f, C = dawn_roof(t, d, (900, 830, 2.4), (900, 820, 2.75), blur=2)
    curled(f, C, t, 1 - E(t, 2.5, d))
    n = '٢' if t < 1.3 else '١'
    slam(f, t % 1.3 if t < 2.6 else 9, n, 960, 260, 300, fill=(255, 255, 255), stroke=(40, 20, 120), sw=18) if t < d - 2.0 else None
    darken(f, .88 * E(t, d - 2.2, d - .6))
    return f

_ARMS = {}
def ghost_arm(f, C, pts, k, col=(150, 205, 255), w=74, hand=True):
    """an arm made of light only: soft, see-through, nobody attached to it"""
    if k <= 0: return
    P_ = np.float32([(C @ (x, y, 1))[:2] for x, y in pts]) / 4
    u = np.linspace(0, 1, 24)[:, None]
    curve = (1 - u) ** 2 * P_[0] + 2 * u * (1 - u) * P_[1] + u ** 2 * P_[2]
    m = np.zeros((H // 4, W // 4), np.float32)
    s = C[0, 0] / 4
    for i in range(23):
        cv2.line(m, tuple(map(int, curve[i])), tuple(map(int, curve[i + 1])), 1.0 - .75 * (1 - i / 23) ** 2, max(1, int(w * s * (.75 + .25 * i / 23))), cv2.LINE_AA)
    if hand:
        tip = curve[-1]; dr = curve[-1] - curve[-3]; ang = math.atan2(dr[1], dr[0])
        cv2.circle(m, tuple(map(int, tip)), max(1, int(w * s * .52)), 1.0, -1, cv2.LINE_AA)
        for j in (-.75, -.25, .25, .75):
            end = tip + np.array((math.cos(ang + j * .8), math.sin(ang + j * .8))) * w * s * .95
            cv2.line(m, tuple(map(int, tip)), tuple(map(int, end)), 1.0, max(1, int(w * s * .24)), cv2.LINE_AA)
    body = cv2.GaussianBlur(m, (0, 0), 1.4 * max(1, s * 2))
    halo = cv2.GaussianBlur(m, (0, 0), 9 * max(1, s * 2))
    edge = np.clip(body - cv2.erode(body, np.ones((5, 5))), 0, 1)
    a = np.clip(body * .2 + edge * .5 + halo * .3, 0, .6) * k
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LINEAR)
    ys, xs = np.nonzero(a[::8, ::8] > .005)
    if not len(ys): return
    y0, y1, x0, x1 = max(0, ys.min() * 8 - 8), min(H, ys.max() * 8 + 16), max(0, xs.min() * 8 - 8), min(W, xs.max() * 8 + 16)
    roi = f[y0:y1, x0:x1]
    roi += (np.float32(col) - roi) * a[y0:y1, x0:x1, None]

def embrace(f, C, t, x, y, k, squeeze=0.0, n=2, spread=1.0):
    warm_wrap(f, C, t, x, y, min(1, k))
    cols = ((150, 200, 255), (170, 180, 255), (140, 225, 255), (180, 210, 255))
    for i in range(n):
        side = -1 if i % 2 == 0 else 1
        lv = i // 2
        reach_ = EASE['io'](clamp(k * 1.4 - lv * .1))
        sx = x + side * (520 + 130 * lv) * spread
        sy = y - 230 + 150 * lv + 14 * math.sin(t * 1.8 + i)
        ex = x - side * (40 + 30 * squeeze) + side * 420 * (1 - reach_)
        ey = y + 40 + 60 * (lv % 3) + 40 * side
        ghost_arm(f, C, [(sx, sy), (x + side * (330 - 90 * squeeze), y + 190 + 40 * lv), (ex, ey)], k * (1 - .12 * lv), cols[i % 4], 84 - 7 * lv)

def alone(f, C, t, eye='shut', mouth='smile', i=2, x=960):
    lying(f, C, i, x, 1010, .7, t, eye, mouth)

@shot(243)
def a(t, d):
    f, C = dawn_roof(t, d, (960, 820, 2.1), (960, 800, 1.75), warm=.5 * E(t, .2, 2))
    darken(f, .88 * (1 - E(t, 0, .8)))
    k = E(t, .15, 1.6)
    warm_wrap(f, C, t, 960, 850, k)
    alone(f, C, t, 'shut' if t < 2.0 else 'open', 'flat' if t < 2.0 else 'o')
    for i in range(3): ring(f, *(C @ (960, 850, 1))[:2], t * .7 - i * .3, 900, (190, 220, 255))
    slam(f, t - .25, 'وصل.', 960, 190, 180, fill=(255, 240, 200), stroke=(40, 60, 140), sw=13)
    return f

@shot(244)
def a(t, d):
    f, C = dawn_roof(t, d, (960, 820, 1.85), (960, 830, 2.05), warm=.6)
    alone(f, C, t, 'happy' if t > 3.6 else 'open', 'smile')
    k = E(t, .1, 1.4)
    embrace(f, C, t, 960, 850, k, E(t, 3.6, 4.4), 4 if t > 2.4 else 2)
    tag(f, t - .4, 'ذراعين أمي', 360, 220, (255, 200, 120), 84)
    tag(f, t - 2.0, 'خشم نورة', 1560, 220, (60, 210, 255), 84)
    tag(f, t - 3.5, 'وسالم يخنقني', 960, 170, (150, 240, 180), 84)
    return f

@shot(245)
def a(t, d):
    f, C = dawn_roof(t, d, (960, 820, 1.9), (960, 720, 1.25), warm=.65)
    alone(f, C, t, 'happy', 'laugh' if t > 1.6 else 'smile')
    embrace(f, C, t, 960, 850, E(t, 0, 2.2), .6, 10, 1.15)
    write(f, t - .6, '٢٠,٠٠٠ حضن', 960, 190, 100)
    return f

def memory_bubble(f, t, t0, name, i, x, y, label):
    k = E(t, t0, t0 + .4, 'back')
    if k <= 0: return
    y = y + 10 * math.sin(t * 2 + x)
    disc(f, np.eye(3), x, y, 130 * k, (215, 235, 255), .85, edge=(140, 200, 250))
    prop(f, np.eye(3), other_head(name, i, False), x, y + 6, 215 * k + 1, 3 * math.sin(t * 2.5 + y), .82)
    tag(f, t - t0 - .15, label, x, y + 185, (100, 220, 255), 60)

@shot(246)
def a(t, d):
    f, C = dawn_roof(t, d, (960, 780, 1.6), (960, 770, 1.75), warm=.6, blur=2)
    alone(f, C, t, 'open', 'smile')
    embrace(f, C, t, 960, 850, 1, .4, 4)
    memory_bubble(f, t, .3, 'scarfmom', 0, 320, 320, 'بنت التانكي وأمها')
    memory_bubble(f, t, 2.0, 'granny', 0, 1600, 320, 'عجوز ما أعرف اسمها')
    return f

@shot(247)
def a(t, d):
    f, C = S('bg_city_top', t, d, (960, 640, 1.5), (960, 540, 1.05))
    grade(f, .6, (.72, .95, 1.25))
    human_line(f, C, t, 1, 56, 70)
    for i, side in enumerate((-1, 1)):  # a hug the size of the town
        k = E(t, .3 + i * .2, 2.4 + i * .2)
        ghost_arm(f, C, [(960 + side * 1150, 250), (960 + side * 760, 1150), (960 - side * 80 + side * 600 * (1 - k), 800 + 60 * i)], k, (150, 205, 255), 210)
    glow(f, C, 960, 680, 700, (120, 200, 255), .25)
    tag(f, t - 1.0, 'مو دين علي', 480, 220, (150, 240, 180), 100)
    tag(f, t - 3.2, 'ما ينقص مني شي', 1420, 220, (100, 220, 255), 90)
    return f

@shot(248)
def a(t, d):
    mix = E(t, 3.3, 4.2)
    f, C = S('bg_kitchen_night', t, d, (960, 640, 1.35), (1000, 600, 1.55))
    glow(f, C, 960, 560, 640, (90, 180, 255), .35)
    hug_art(f, C, t, 960, 1020, 760, .5 + .5 * math.sin(t * 2))
    if mix > 0:
        g, D = dawn_roof(t, d, (960, 820, 1.9), (960, 800, 2.05), warm=.6)
        alone(g, D, t, 'happy', 'smile')
        embrace(g, D, t, 960, 850, 1, .8, 2)
        f += (g - f) * mix
    layout.HEADS.extend([]) if False else None
    tag(f, t - .3, 'الاثنين', 360, 230, (255, 200, 120), 90) if mix < .5 else tag(f, t - 3.8, 'الثلاثاء', 360, 230, (150, 240, 180), 90)
    write(f, t - 4.4, 'ما ضاع', 1500, 260, 100)
    return f

@shot(249)
def a(t, d):
    f, C = dawn_roof(t, d, (960, 780, 1.6), (960, 760, 1.75), warm=.6)
    warm_wrap(f, C, t, 960, 850, .7)
    u = E(t, .3, 1.0, 'in_')
    q = K(900, 1020, .7, 'kh_q', band=True, mouth='smile', eye='happy', head=5 * math.sin(t * 2))
    arms(q, lerp(45, 20, u), lerp(100, 10, u))
    put(f, C, 'khttaf', t, q, .2)
    prop(f, C, 'pillow', 1000 + 140 * u, lerp(780, 965, u) + spring(t, 1.0, -30, 3, 6), 160, 70 * u)
    dust(f, C, t, 1.0, 1150, 1000, 12, 150, 4, (220, 235, 245))
    return f

@shot(250)
def a(t, d):
    f, C = dawn_roof(t, d, (900, 780, 1.85), (900, 760, 2.15), warm=.65)
    off = E(t, d - 4.2, d - 3.2)
    warm_wrap(f, C, t, 900, 830, .65 * (1 - .5 * off))
    laughing = t < d - 3
    shake = 5 * math.sin(t * 17) * laughing
    lying(f, C, 2, 900 + shake, 1010, .68, t, 'happy' if t < d - 2.4 else 'open', 'laugh' if laughing and int(t * 5) % 2 else 'smile')
    for i in range(8):
        a_ = (t * .8 + i / 8) % 1
        disc(f, C, 900 + (i % 2 * 2 - 1) * (45 + 70 * a_), 780 + 200 * a_ * a_, 7, (255, 220, 170), (1 - a_) * (1 - off), ew=2)
    if off < 1:
        glow(f, C, 985, 900, 90 * (1 - off) + 1, (255, 230, 60), .6 * (1 - off))
        clock_panel(f, t, '00:00:00', 1380, 360, .8, False, 1 - off)
    whisper(f, t - (d - 3.0), 'السوار طفى', 1420, 560, 90)
    return f

@shot(251)
def a(t, d):
    u = E(t, 0, d)
    f, C = S('bg_city_top', t, d, (960, 700, 1.45), (960, 400, 1.25))
    grade(f, .75, (.62, .92, 1.25))
    glow(f, C, 300, 160, 1100, (110, 200, 255), .45 + .1 * math.sin(t))
    for i in range(6):
        x = ((i * 390 + t * (18 + i * 5)) % 2300) - 190
        for dx, r in ((0, 110), (90, 80), (-90, 70)):
            glow(f, C, x + dx, 120 + (i * 67) % 190, r, (200, 225, 255), .35)
    motes(f, C, t, 40, (150, 220, 255), 4, -60, 5, 1.2, .8)
    write(f, t - .5, 'مو بس الوجع اللي يتأخر', 960, 440, 120, dur=3.0, paper=True, fill=(30, 40, 110))
    return f

# ---------------- outro ----------------
def city_front(t, d, a_=(960, 560, 1.15), b_=(960, 580, 1.25)):
    f, C = S('bg_city_top', t, d, a_, b_, blur=3)
    grade(f, .4, (.75, .95, 1.15))
    return f, C

def button(f, C, x, y, k, label, col):
    if k <= 0: return
    disc(f, C, x, y, 105 * k, col)
    return k

def thumb(f, C, x, y, k):
    disc(f, C, x, y, 105 * k, (235, 160, 40))
    prop(f, C, hands()['thumb'], x, y, 135 * k + 1)

@shot(252)
def a(t, d):
    f, C = city_front(t, d)
    hit = 1.4
    q = K(960, 1060, .74, 'kh_q', mouth='smile', sq=1 + spring(t, hit, -.16, 3, 6))
    reach_to(q, 'khttaf', 0, 640, 700, E(t, .1, .6)); q['h0'] = 'point'
    put(f, C, 'khttaf', t, q, .2)
    top = world(skeleton('khttaf', q), 'neck')
    y = lerp(-200, top[1] - 380, E(t, .5, hit, 'in_'))
    if t > hit + .35: y = top[1] - 380 - 120 * math.sin(math.pi * clamp((t - hit - .35) * 1.4))
    thumb(f, C, 960 + 260 * E(t, hit + .35, d), y, 1)
    jolt(f, C, t, hit, 960, top[1] - 300, False)
    shout(f, t - hit - .1, 'طق!', 1420, 300, 130, (255, 255, 255))
    tag(f, t - .3, 'اضغط لايك', 420, 300, (100, 220, 255), 100)
    return f

@shot(253)
def a(t, d):
    f, C = city_front(t, d, (960, 580, 1.25), (960, 590, 1.3))
    q = K(960, 1060, .74, 'kh_q', mouth='smile', eye='happy' if t > 1.0 else 'open')
    reach_to(q, 'khttaf', 1, 1300, 640 + 20 * math.sin(t * 10), E(t, .1, .5))
    put(f, C, 'khttaf', t, q, .2)
    prop(f, C, 'bell', 1420, 520, 220 * E(t, .2, .6, 'back') + 1, 22 * math.sin(t * 12) * (1 - E(t, 1.2, d)))
    tag(f, t - .2, 'اشترك', 420, 330, (80, 90, 255), 130)
    tag(f, t - .7, 'وفعل الجرس', 420, 560, (60, 220, 255), 80)
    return f

@shot(254)
def a(t, d):
    f, C = city_front(t, d, (960, 590, 1.3), (960, 600, 1.4))
    u = E(t, .3, 1.4, 'back')
    q = K(960, 1070, .76, mouth='smile', head=5 * math.sin(t * 2))
    arms(q, 15, 10)
    put(f, C, 'khttaf', t, q, .2)
    A = cam(960, 540, 1)
    prop(f, A, hands()['open'], lerp(1150, 1420, u), lerp(900, 760, u) + 10 * math.sin(t * 4), 120 + 260 * u, 180 - 40)
    write(f, t - .2, 'منو تبي يمسك يدك؟', 960, 170, 110, dur=1.6, paper=True, fill=(30, 40, 110))
    return f

@shot(255)
def a(t, d):
    f, C = city_front(t, d, (960, 600, 1.4), (960, 560, 1.15))
    hit = 2.4
    prop(f, C, 'piano', 1480, lerp(-300, 900, E(t, 1.2, hit, 'in_')) if t < hit else 900 + spring(t, hit, -30, 3, 6), 240, -14 * E(t, 1.2, hit) + spring(t, hit, 8, 3, 5))
    look = E(t, hit + .1, hit + .5)
    q = K(760, 1060, .72, 'kh_q', mouth='smile' if t < hit else 'flat', lx=int(28 * look), head=6 * look, slant=int(-25 * look))
    arms(q, 20 + 30 * bump(t, .2, 1.4), 20 + 70 * bump(t, .2, 1.4))
    put(f, C, 'khttaf', t, q, .2)
    dust(f, C, t, hit, 1480, 1000, 24, 280, 6)
    tag(f, t - .2, 'هذا كرتون', 420, 220, (150, 240, 180), 110)
    write(f, t - .9, 'لا توقف تحت أي بيانو', 960, 420, 80, dur=1.0)
    shout(f, t - hit, 'طق!', 1480, 400, 130, (255, 255, 255))
    return f
