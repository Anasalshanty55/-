# levels 3-6
from stage import *

NIGHT2 = (.6, .5, .48)
DUSK = (.85, .82, .95)

# ---------------- level 3: hero of the town ----------------
@shot(63)
def a(t, d): return level_card(t, d, 'المستوى ٣', 'بطل المدينة', 'bg_square', (60, 210, 255))

@shot(64)
def a(t, d):
    f, C = S('bg_square', t, d, (1200, 420, 1.35), (900, 620, 1.12))
    sign(f, t - .2, 'أهلا بكم: 20,000 نسمة', 1300, 20, 90)
    who(f, C, t, 'granny', 420, 960, .55, 'happy')
    q = kh(f, C, t, lerp(1900, 1250, E(t, 0, d, 'lin')), 1000, .64, 'kh_side', face=-1)
    who(f, C, t, 'hatman', 700, 980, .56, ((0, 'calm'), (1.6, 'happy')), pre=lambda q: arms(q, 20 + 90 * bump(t, 1.2, 2.6), 10 + 50 * bump(t, 1.2, 2.6), 18, 10))
    return f

@shot(65)
def a(t, d):
    f, C = S('bg_square', t, d, (960, 520, 1.12), (960, 620, 1.3), shake=10 * E(t, 1.5, d))
    u = E(t, .8, d, 'in_')
    shadow(f, C, 960, 1000, 120 + 260 * u, .25 + .35 * u)
    look = E(t, 1.4, 1.8)
    who(f, C, t, 'scarfmom', 860, 1000, .6, ((0, 'calm'), (1.5, 'shock')), pre=lambda q: arms(q, 20 + 100 * look, 10 + 40 * look, 40, 60))
    who(f, C, t, 'boy', 1070, 1000, .55, ((0, 'happy'), (1.7, 'shock')), pre=lambda q: both_up(q, look * .5))
    prop(f, C, 'tank', 960 + 30 * math.sin(t * 5), lerp(-260, 230, u), 430, 14 * math.sin(t * 2.3) + 10 * u)
    for i in range(10):
        a_ = (t * 2 + i / 10) % 1
        disc(f, C, 880 + i * 18, lerp(-200, 300, u) + 500 * a_, 7, (255, 210, 120), 1 - a_, ew=0)
    tag(f, t - .3, 'الجمعة ٨ الصبح', 360, 200, (60, 220, 255), 80)
    return f

@shot(66)
def a(t, d):
    f, C = S('bg_square', t, d, (960, 640, 1.35), (960, 590, 1.55))
    for n, (name, x0, dr) in enumerate((('scarfmom', 900, -1), ('hatman', 1050, 1), ('boy', 820, -1))):
        who(f, C, t, name, x0 + dr * 900 * E(t, 0, d, 'lin'), 985, .5, 'shock', face=dr, pre=lambda q: walk(q, t + n * .3, 2.6, 1.4))
    u = E(t, .5, 1.2, 'back')
    q = K(960, 1010, .72, 'kh_q', slant=30, mouth='flat'); both_up(q, u)
    q['sq'] = 1 - .06 * bump(t, .3, .8)
    prop(f, C, 'tank', 960, lerp(-100, 250, E(t, 0, d, 'in_')), 400, 6 * math.sin(t * 6))
    put(f, C, 'khttaf', t, q, .2)
    return f

@shot(67)
def a(t, d):
    f, C = S('bg_square', t, d, (960, 600, 1.4), (960, 640, 1.6), shake=30 * impulse(t, .15, 5))
    r = np.random.default_rng(8)
    for i, bit in enumerate(piano_bits()[:9]):
        vx, vy = r.uniform(-700, 700), r.uniform(-800, -100)
        prop(f, C, 'tank', 960 + vx * t, 340 + vy * t + 900 * t * t, r.uniform(90, 170), r.uniform(-400, 400) * t) if False else None
        poly(f, C, [(960 + vx * t + 60 * math.cos(a + t * 6 + i), 330 + vy * t + 900 * t * t + 45 * math.sin(a + t * 6 + i)) for a in (0, 1.9, 3.9)], (150, 160, 170))
    for i in range(70):
        vx, vy = r.uniform(-900, 900), r.uniform(-900, 100)
        disc(f, C, 960 + vx * t, 380 + vy * t + 1200 * t * t, r.uniform(7, 18), (245, 200, 120), ew=0)
    wink = 1.4 < t < 2.0
    q = kh(f, C, t, 960, 1010, .74, eye='happy' if wink else 'open', mouth='laugh' if t > 1.4 else 'smile', mo=3,
           sq=1 + spring(t, .15, -.16, 3, 6), a0=(lerp(150, 24, E(t, .4, 1.0)), 20), a1=(lerp(150, 70, E(t, .4, 1.0)), lerp(20, 110, E(t, 1.0, 1.4))))
    jolt(f, C, t, .15, 960, 420)
    shout(f, t - .3, 'ولا شعرة!', 1500, 260, 150)
    return f

@shot(68)
def a(t, d):
    hit = 1.7
    f, C = S('bg_market_hill', t, d, (900, 600, 1.2), (960, 620, 1.35), shake=26 * impulse(t, hit, 5))
    b = who(f, C, t, 'hatman', 760, 1000, .6, ((0, 'happy'), (.8, 'shock'), (2.6, 'happy')), pre=lambda q: arms(q, 30, 20, 100, 60))
    for i, col in enumerate(((60, 60, 230), (230, 170, 40), (60, 200, 90), (60, 210, 250))):
        x = 620 + i * 60 + 14 * math.sin(t * 3 + i); y = 380 - i % 2 * 60 + 12 * math.sin(t * 2 + i * 2)
        crayon(f, C, [(760, 720), (x, y + 40)], (60, 60, 60), 1, 3); disc(f, C, x, y, 40, col, ew=4)
    u = E(t, .8, 1.4, 'back')
    q = K(lerp(1600, 980, E(t, .5, 1.4)), 1010, .68, 'kh_q', face=-1, mouth='flat')
    if t < 1.4: walk(q, t, 3.2, 1.2)
    both_up(q, u)
    put(f, C, 'khttaf', t, q, .3)
    y = lerp(-250, 380, E(t, .6, hit, 'in_'))
    prop(f, C, 'billboard', lerp(760, 975, E(t, 1.2, hit)), y, 300, lerp(-24, 0, E(t, .8, hit)) + spring(t, hit, 5, 3, 5))
    jolt(f, C, t, hit, 980, 480, False)
    shout(f, t - hit - .1, 'مسكتها!', 1500, 280, 140, (150, 255, 180), (40, 130, 60))
    tag(f, t - .2, 'الظهر', 340, 180, (60, 220, 255), 90)
    return f

@shot(69)
def a(t, d):
    f, C = S('bg_market_hill', t, d, (1150, 500, 1.4), (900, 640, 1.18))
    u = t / d
    x, y = lerp(1500, 760, u * u), lerp(430, 900, u * u)
    for i, (name, x0) in enumerate((('girl', 360), ('granny', 1600))):
        who(f, C, t, name, x0, 1000, .55, ((0, 'calm'), (1.2, 'shock')), pre=lambda q: both_up(q, .6 * E(t, 1.4, 1.9), t, 10))
    prop(f, C, 'cart', x, y - 40 * abs(math.sin(t * 13)), 200 + 260 * u * u, 6 * math.sin(t * 17))
    for i in range(4):
        a_ = (t * 1.7 + i / 4) % 1
        prop(f, C, 'melon1', x + 140 + 420 * a_, y - 200 * math.sin(a_ * 3) - 20, 90, 500 * a_)
    dust(f, C, t % .5, 0, x + 120, y + 90, 14, 220, i + 2)
    tag(f, t - .25, 'وين صاحبها؟!', 420, 240, (100, 210, 255), 90)
    return f

@shot(70)
def a(t, d):
    hit = .65
    f, C = S('bg_market_hill', t, d, (960, 650, 1.35), (960, 650, 1.6), shake=34 * impulse(t, hit, 5))
    q = kh(f, C, t, 960, 1010, .72, slant=25 if t < hit else 0, mouth='flat' if t < hit + .4 else 'laugh', mo=4, eye='shut' if hit < t < hit + .35 else 'open', sq=1 + spring(t, hit, -.2, 3, 6))
    r = np.random.default_rng(2)
    if t < hit:
        prop(f, C, 'cart', lerp(1700, 1120, t / hit), 880, 330, 5 * math.sin(t * 30))
    else:
        u = t - hit
        for i in range(11):
            vx, vy = r.uniform(-900, 900), r.uniform(-1100, -200)
            prop(f, C, ('melon1', 'melon2', 'slice')[i % 3], 1000 + vx * u, 820 + vy * u + 1100 * u * u, r.uniform(80, 170), r.uniform(-500, 500) * u)
        for i in range(34):
            vx, vy = r.uniform(-1200, 1200), r.uniform(-1300, -100)
            disc(f, C, 960 + vx * u, 760 + vy * u + 1300 * u * u, r.uniform(8, 24), (60, 60, 225), ew=0)
        n = world(skeleton('khttaf', q), 'neck')
        for i, (dx, dy) in enumerate(((-90, -150), (70, -190), (40, -60), (-40, -40))):
            disc(f, C, n[0] + dx, n[1] + dy + u * 30, 18 + i * 3, (70, 60, 220), E(t, hit, hit + .15), ew=0)
    jolt(f, C, t, hit, 1040, 780)
    shout(f, t - hit - .25, 'عصير!', 400, 260, 170, (90, 90, 255), (40, 20, 120))
    return f

@shot(71)
def a(t, d):
    hit = 1.9
    f, C = S('bg_square', t, d, (1000, 560, 1.18), (900, 620, 1.34), shake=20 * impulse(t, hit, 5))
    rect(f, C, 180, 560, 820, 930, (50, 190, 250))
    for i, (name, x) in enumerate((('girl', 300), ('boy', 470), ('nora', 640))):
        rect(f, C, x - 70, 610, x + 70, 760, (220, 190, 140), 5)
        img = other_head(name, 3 if name == 'nora' and t < hit else (1 if t < hit else 0), (t + i) % 2.4 < .12)
        k = 150 / img.shape[0]
        blit(f, C @ M(x + 5 * math.sin(t * 8 + i) * (t < hit), 765, img.shape[1] / 2, img.shape[0], 0, k), img)
    for x in (300, 700): disc(f, C, x, 935, 55, (40, 35, 40))
    q = K(lerp(1500, 1060, E(t, .4, 1.4)), 1010, .7, 'kh_q', face=-1, lean=lerp(0, -9, E(t, 1.5, hit)), mouth='flat', slant=20)
    if t < 1.4: walk(q, t, 3.0)
    arms(q, 40, 20, 100, 30)
    prop(f, C, 'palm', 1280, 960, 780, -lerp(2, 48, E(t, .1, hit, 'in_')) * (1 - .15 * E(t, hit, hit + .5)) + spring(t, hit, 3, 4, 5), ay=1.0)
    put(f, C, 'khttaf', t, q, .2)
    jolt(f, C, t, hit, 1060, 700, False)
    tag(f, t - .3, 'باص الرحلة', 380, 300, (60, 220, 255), 80)
    return f

@shot(72)
def a(t, d):
    f, C = S('bg_construction', t, d, (900, 480, 1.2), (1000, 600, 1.3), tint=NIGHT2)
    ang = 44 * math.cos(t * 2.4 + .3)
    px = 960 + 640 * math.sin(math.radians(ang)); py = -100 + 640 * math.cos(math.radians(ang))
    glow(f, C, px, py, 300, (90, 180, 255), .25)
    for i, (x, dr) in enumerate(((330, 1), (1620, -1))):
        who(f, C, t, 'worker', x, 1000, .58, ((0, 'calm'), (1.0, 'shock')), face=dr, pre=lambda q: both_up(q, E(t, 1.2, 1.7), t, 14))
    crayon(f, C, [(960, -100), (px, py - 130)], (90, 100, 110), 1, 14)
    prop(f, C, 'wball', px, py, 330, -ang * .7)
    tag(f, t - .25, 'الساعة ٩ بالليل', 400, 220, (60, 220, 255), 84)
    return f

@shot(73)
def a(t, d):
    f, C = S('bg_construction', t, d, (960, 640, 1.5), (960, 620, 1.75), tint=NIGHT2)
    u = E(t, .2, .6, 'back')
    ball_x = lerp(1900, 1420, E(t, 0, d))
    prop(f, C, 'wball', ball_x, 520, 300 + 60 * t, 0)
    q = K(880, 1010, .74, 'kh_q', slant=35, mouth='smile', lx=20, ly=-14)
    q['a1'] = (lerp(20, 100, u), lerp(10, -14 + 40 * max(0, math.sin(t * 9)), u)); q['h1'] = 'point'
    put(f, C, 'khttaf', t, q, .5)
    shout(f, t - .7, 'تعالي.', 380, 300, 180)
    return f

@shot(74)
def a(t, d):
    hit = .35
    f, C = S('bg_construction', t, d, (960, 600, 1.2), (960, 620, 1.28), tint=NIGHT2, shake=36 * impulse(t, hit, 4))
    for i, (x, dr) in enumerate(((330, 1), (1620, -1))):
        look = E(t, 1.5, 1.9)
        who(f, C, t, 'worker', x, 1000, .62, ((0, 'calm'), (hit, 'shock')), face=dr if t < 1.9 else dr, lean=8 * look, head=12 * look * dr)
    q = kh(f, C, t, 960, 1010, .68, sq=1 + spring(t, hit, -.18, 3, 6), eye='happy' if t > 1.2 else 'open', mouth='smile', a0=(70, 110), a1=(70, 110))
    if t < hit: bx, by = lerp(1600, 1060, t / hit), 560
    else:
        u = t - hit; bx, by = 1060 + 1000 * u, 560 - 700 * u + 420 * u * u
    prop(f, C, 'wball', bx, by, 340, 300 * t)
    jolt(f, C, t, hit, 1050, 620)
    tag(f, t - 1.7, '؟!', 640, 240, (60, 220, 255), 110)
    tag(f, t - 1.9, '!؟', 1280, 240, (150, 240, 180), 110)
    return f

@shot(75)
def a(t, d):
    f, C = S('street', t, d, (820, 560, 1.25), (960, 560, 1.42))
    rect(f, C, 640, 130, 1300, 760, (215, 232, 240), 12)
    u = E(t, .1, 1.5)
    crayon(f, C, circle_pts(970, 330, 130), (30, 20, 30), u, 22)
    for x in (925, 1015): disc(f, C, x, 320, 30 * E(t, 1.3, 1.6, 'back'), (255, 255, 255), ew=5)
    crayon(f, C, [(880, 480), (800, 720), (1140, 720), (1060, 480), (880, 480)], (150, 90, 40), E(t, .9, 2.0), 22)
    p = lerp(-60, 60, math.sin(t * 5) * .5 + .5)
    q = K(470, 1000, .6, 'kh_q', mouth='o', mo=3, lx=22, ly=-16)
    put(f, C, 'khttaf', t, q, .3)
    who(f, C, t, 'boy', 1500, 1000, .6, ((0, 'happy'),), face=-1, pre=lambda q: reach_to(q, 'boy', 0, 1300, 640 + p * 2, E(t, .1, .5)))
    prop(f, C, 'spoon', 1270, 640 + p * 2, 110, 60)
    slam(f, t - 1.4, 'اللي ما ينهز', 970, 850, 130, fill=(255, 226, 60), stroke=(54, 20, 30), sw=13)
    return f

@shot(76)
def a(t, d):
    f, C = S('street', t, d, (700, 420, 1.3), (900, 620, 1.15))
    rect(f, C, 180, 520, 760, 570, (60, 125, 190))
    m = who(f, C, t, 'scarfmom', 420, 600, .42, 'happy', shadow=False, legs=False, pre=lambda q: arms(q, 40, 20, 125 + 20 * math.sin(t * 7), 40))
    for x in range(200, 760, 70): rect(f, C, x, 565, x + 18, 700, (45, 95, 150), 4)
    rect(f, C, 1000, 790, 1760, 900, (120, 160, 190))
    x = lerp(1150, 1600, E(t, .3, d, 'lin'))
    who(f, C, t, 'boy', x, 795, .52, 'happy', pre=lambda q: arms(q, 95 + 12 * math.sin(t * 5), 5, 95 - 12 * math.sin(t * 5), 5))
    q = kh(f, C, t, 900, 1040, .6, 'kh_q', face=-1, eye='happy', mouth='smile', a1=(140, 20 + 30 * math.sin(t * 8)))
    tag(f, t - .4, 'العبوا، خطّاف موجود!', 500, 180, (150, 240, 180), 80)
    return f

@shot(77)
def a(t, d):
    f, C = S('bg_square', t, d, (820, 700, 1.35), (900, 700, 1.5))
    for i, x in enumerate((520, 900, 1290)):
        sip = max(0, math.sin(t * 2.6 + i * 2))
        chair(f, C, x, 960)
        def pose_(q, x=x, sip=sip):
            reach_to(q, 'worker', 0, x + 10, lerp(780, 620, sip), 1); q['a1'] = (30, 40)
        q = who(f, C, t, 'worker', x, 1070, .6, 'happy', legs=False, shadow=False, pre=pose_, head=6 * sip)
        h = world(skeleton('worker', q), 'H0')
        poly(f, C, [(h[0] - 24, h[1] - 34), (h[0] + 24, h[1] - 34), (h[0] + 16, h[1] + 30), (h[0] - 16, h[1] + 30)], (60, 140, 235), ew=4)
        for k in range(3):
            u = (t * .8 + k / 3 + i * .2) % 1
            glow(f, C, h[0] + 10 * math.sin(u * 9), h[1] - 40 - 90 * u, 22, (250, 250, 250), .5 * (1 - u))
    kh(f, C, t, 1650, 1010, .6, 'kh_q', face=-1, mouth='flat', a0=(30, 100), a1=(30, 100), head=8 * math.sin(t * 2))
    tag(f, t - .4, 'استراحة', 420, 240, (60, 220, 255), 90)
    return f

def shirt(f, C, x, y, s, t, ph):
    sw = 8 * math.sin(t * 2.4 + ph)
    pts = [(-110, -110), (-45, -120), (0, -90), (45, -120), (110, -110), (150, -40), (95, -10), (80, -45), (80, 130), (-80, 130), (-80, -45), (-95, -10), (-150, -40)]
    poly(f, C, [(x + px * s + sw * (py + 120) / 250, y + py * s) for px, py in pts], (250, 246, 240))
    cx = x + sw * .6
    disc(f, C, cx, y + 20 * s, 55 * s, (25, 18, 25), ew=0)
    for dx in (-20, 20): disc(f, C, cx + dx * s, y + 14 * s, 11 * s, (255, 255, 255), ew=0)

@shot(78)
def a(t, d):
    f, C = S('bg_schoolyard', t, d, (1100, 520, 1.3), (900, 560, 1.18))
    crayon(f, C, [(100, 300), (960, 360), (1820, 300)], (60, 70, 90), 1, 7)
    n = int(clamp(t / d) * 4.5)
    for i in range(4):
        if i < n + 1: shirt(f, C, 380 + i * 300, 480 + 25 * math.sin(i), .9, t, i)
    x = lerp(300, 1500, E(t, 0, d, 'lin'))
    q = who(f, C, t, 'salem', x, 1040, .68, 'happy', pre=lambda q: (walk(q, t, 2.2, .8), reach_to(q, 'salem', 1, x + 60, 620 + 20 * math.sin(t * 6), 1)))
    tag(f, t - .3, 'طازة! قبل لا تنشف', 500, 190, (60, 220, 255), 80)
    return f

@shot(79)
def a(t, d):
    f, C = S('bg_grocer', t, d, (900, 520, 1.25), (960, 500, 1.55), blur=1)
    u = E(t, .2, 1.0, 'back')
    rect(f, C, 820, 200, 1160, 590, (40, 110, 180), 10)
    rect(f, C, 850, 230, 1130, 470, (220, 200, 160), 4)
    disc(f, C, 990, 340, 90 * u, (25, 18, 25), ew=0)
    for dx in (-32, 32): disc(f, C, 990 + dx, 328, 20 * u, (255, 255, 255), ew=0)
    write(f, t - 1.3, 'زبون على باجر', 990, 530, 54, paper=False, fill=(250, 250, 255))
    b = who(f, C, t, 'buhamad', 560, 1060, .74, ((0, 'calm'), (1.6, 'happy')), pre=lambda q: reach_to(q, 'buhamad', 1, 830, 560 + 14 * math.sin(t * 10) * bump(t, .3, 2), E(t, .2, .9)))
    poly(f, C, [(1190, 620), (1330, 620), (1290, 690), (1230, 690)], (60, 200, 230))
    crayon(f, C, [(1260, 620), (1260, 540 + 10 * math.sin(t * 3))], (60, 60, 70), 1, 10)
    kh(f, C, t, 1520, 1040, .64, 'kh_q', face=-1, mouth='smile', eye='happy' if t > 2 else 'open', lx=20, ly=-16)
    return f

@shot(80)
def a(t, d):
    f, C = S('bg_grocer', t, d, (960, 680, 1.4), (1000, 680, 1.55))
    n = 3 + int(clamp(t / d) * 8)
    for i in range(n):
        row = 0 if i < 5 else (1 if i < 9 else 2)
        x = 260 + (i - [0, 5, 9][row]) * 105 + row * 52
        rect(f, C, x - 42, 900 - row * 125, x + 42, 1015 - row * 125, ((60, 180, 250), (80, 200, 100), (90, 90, 235))[i % 3], 5)
        crayon(f, C, [(x + 12, 900 - row * 125), (x + 30, 860 - row * 125)], (240, 240, 240), 1, 8)
    u = E(t, .2, .7, 'back')
    q = K(1240, 1030, .72, 'kh_q', face=-1, eye='happy', mouth='o' if int(t * 5) % 2 else 'smile', mo=2, head=7 * u)
    reach_to(q, 'khttaf', 0, 1190, 720, u)
    put(f, C, 'khttaf', t, q, .2)
    w = world(skeleton('khttaf', q), 'H0'); rect(f, C, w[0] - 34, w[1] - 30, w[0] + 34, w[1] + 60, (60, 180, 250), 5)
    who(f, C, t, 'buhamad', 1500, 1040, .64, ((0, 'calm'), (1.2, 'worried')), face=-1, pre=lambda q: arms(q, 20, 10, 45, 90))
    shout(f, t - 1.4, 'باجر!', 1550, 250, 150, (80, 230, 255))
    return f

@shot(81)
def a(t, d):
    f, C = S('street', t, d, (700, 640, 1.35), (1100, 640, 1.35), tint=(.52, .42, .4))
    x = lerp(450, 1300, t / d)
    q = K(x, 1000, .68, 'kh_side', mouth='smile', lean=6, wide=10)
    walk(q, t, 1.4, .8)
    reach_to(q, 'khttaf', 0, x + 200, 700 + 18 * math.sin(t * 4), E(t, 0, .5))
    put(f, C, 'khttaf', t, q, .4)
    h = world(skeleton('khttaf', q), 'H0')
    glow(f, C, h[0] + 60, h[1], 130, (180, 240, 255), .5)
    disc(f, C, h[0] + 55, h[1] - 5, 62, (230, 220, 190), .45, edge=(40, 60, 90), ew=12)
    tag(f, t - .4, 'وين المصيبة؟', 1450, 240, (60, 220, 255), 90)
    return f

@shot(82)
def a(t, d):
    hit = 1.45
    f, C = S('bg_city_top', t, d, (1330, 400, 1.6), (1250, 560, 1.4), shake=30 * impulse(t, hit, 4))
    q = K(lerp(420, 960, E(t, 0, 1.1, 'lin')), 1010, .68, 'kh_side', mouth='o' if t < 1.1 else 'smile', mo=4, sq=1 + spring(t, hit, -.24, 3, 5))
    if t < 1.1: walk(q, t, 3.0, 1.3)
    else: q.update(ly=-20, wide=20)
    if t > hit: q.update(eye='happy', mouth='flat')
    put(f, C, 'khttaf', t, q, .2)
    top = world(skeleton('khttaf', q), 'neck')
    y = lerp(-250, top[1] - 250, E(t, .2, hit, 'in_'))
    prop(f, C, 'bell', top[0] + 10, y + spring(t, hit, 20, 4, 5), 300, 16 * math.sin(t * 7) * (1 - E(t, hit, d)) + spring(t, hit, 20, 5, 3))
    jolt(f, C, t, hit, top[0], top[1] - 300)
    shout(f, t - hit - .05, 'دووم!', 1450, 300, 180, (255, 255, 255))
    return f

@shot(83)
def a(t, d):
    f, C = S('street', t, d, (960, 660, 1.3), (1050, 640, 1.3), tint=NIGHT2)
    rect(f, C, 420, 850, 760, 990, (60, 120, 190))
    up = E(t, 2.1, 2.5, 'back')
    if t < 2.4:
        q = K(590, lerp(1090, 1010, up), .68, 'kh_q', mouth='flat' if t < 1.9 else 'o', mo=5, head=8 * (1 - up), eye='shut' if 1.0 < t < 1.6 else 'open', shadow=False)
        arms(q, 40, 70)
    else:
        q = K(lerp(590, 1900, E(t, 2.4, d, 'in_')), 1010, .68, 'kh_side', mouth='laugh', mo=4, lean=12)
        walk(q, t, 3.4, 1.5)
        dust(f, C, t - 2.4, 0, 640, 990)
    put(f, C, 'khttaf', t, q, .3)
    whisper(f, t - .3, 'بس هذي الأخيرة', 560, 250, 100)
    shout(f, t - 1.9, 'آآآ! النجدة!', 1400, 280, 120, (140, 200, 255), (40, 60, 160))
    return f

@shot(84)
def a(t, d):
    f, C = S('bg_construction', t, d, (960, 500, 1.35), (960, 620, 1.15), tint=(.75, .7, .9))
    r = np.random.default_rng(9)
    for i in range(26):
        x = 960 + r.uniform(-420, 420); y = 1000 - r.uniform(0, 260) * (1 - abs(x - 960) / 500)
        ((prop(f, C, 'wball', x, y, r.uniform(80, 170), r.uniform(-40, 40))) if i % 7 == 0 else
         poly(f, C, [(x - r.uniform(30, 110), y + 30), (x + r.uniform(-20, 50), y - r.uniform(30, 90)), (x + r.uniform(40, 110), y + 30)], [(110, 120, 135), (60, 110, 190), (140, 150, 160)][i % 3]))
    prop(f, C, 'bell', 1230, 830, 160, 30)
    u = E(t, .2, .8, 'back')
    q = kh(f, C, t, 960, 800, .6, eye='happy' if t > 1.9 else 'open', slant=30 if t < 1.9 else 0, mouth='smile', a0=(lerp(20, 45, u), lerp(8, 100, u)), a1=(lerp(20, 45, u), lerp(8, 100, u)), head=-7)
    rock(f, C, t, 1650, 140, 120 + 30 * t, 20)
    write(f, t - .6, 'أكبر!', 360, 260, 130)
    return f

@shot(85)
def a(t, d):
    f, C = S('bg_bedroom', t, d, (700, 640, 1.5), (720, 660, 1.75), tint=NIGHT2)
    glow(f, C, 900, 800, 420, (120, 200, 255), .22)
    prop(f, C, 'ledger', 960, 860, 260, -3)
    for i in range(3):
        u = (t * 1.1 + i / 3) % 1
        w = 170 * math.cos(u * math.pi)
        poly(f, C, [(960, 760), (960 + w, 760 - 70 * math.sin(u * math.pi)), (960 + w, 960 - 70 * math.sin(u * math.pi)), (960, 960)], (222, 240, 248), ew=5)
    lying(f, C, 0, 380, 760, .5, t, 'shut', 'flat')
    for i in range(3):
        write(f, t - .4 - i * .8, ['على باجر', 'على باجر', 'كم صار؟'][i], 1300 + 60 * i, 250 + 150 * i, 84, dur=.6, paper=True, fill=(40, 40, 160))
    return f

# ---------------- level 4: the bill ----------------
@shot(86)
def a(t, d): return level_card(t, d, 'المستوى ٤', 'الفاتورة', 'bg_bedroom', (90, 120, 255))

@shot(87)
def a(t, d):
    hit = 1.1
    f, C = S('bg_bedroom', t, d, (560, 640, 1.45), (760, 520, 1.15), tint=(.9, .78, .74), shake=34 * impulse(t, hit, 4))
    if t < hit:
        lying(f, C, 0, 360, 700, .62, t, 'shut', 'flat')
    else:
        u = t - hit
        lying(f, C, 0, 360 + 420 * E(u, 0, .9), 700 - kf(u, (0, 0), (.45, 430, 'out'), (1.3, 300)), .62, t, 'open' if u > .5 else 'shut', 'o', deg=kf(u, (0, 0), (.9, -340, 'out'), (1.3, -350)))
        dust(f, C, t, hit, 360, 690)
    jolt(f, C, t, hit, 420, 620)
    clock_panel(f, t, '08:00', 1450, 260, 1.1, t > hit)
    tag(f, t - .2, 'السبت', 420, 200, (60, 220, 255), 100)
    return f

@shot(88)
def a(t, d):
    f, C = S('bg_bedroom', t, d, (960, 360, 1.7), (960, 340, 1.9), tint=(.9, .82, .8), blur=3)
    rect(f, C, -100, -200, 2020, 120, (190, 200, 215))
    rect(f, C, -100, 120, 2020, 150, (120, 135, 160))
    disc(f, C, 760, 135, 70, (170, 235, 255), 1, ew=8)
    for i in range(12):
        u = (t * .8 + i / 12) % 1
        disc(f, C, 500 + i * 85, 130 + 340 * u * u, 9, (180, 190, 205), 1 - u, ew=0)
    open_ = E(t, 1.4, 1.6, 'back')
    q = K(960, 820 + 20 * math.sin(t * 1.8), .74, 'kh_q', eye='shut' if t < 1.4 else 'open', wide=int(40 * open_), mouth='flat' if t < 1.4 else 'o', mo=8, shadow=False, rot=-9 * (1 - open_))
    arms(q, 100 + 10 * math.sin(t * 2), 20); q['l0'] = 20 * math.sin(t * 1.4); q['l1'] = -14
    put(f, C, 'khttaf', t, q, .3)
    whisper(f, t - .2, 'خخخ...', 1350, 500, 100) if t < 1.4 else shout(f, t - 1.4, 'وين أنا؟!', 1450, 560, 140, (160, 230, 255), (40, 90, 160))
    return f

def wall_day(f, C, t, x, y, hr):
    wall_clock(f, C, t, x, y, 100, hr, (t * 34) % 60, (t * 200) % 60)

@shot(89)
def a(t, d):
    half = d * .48
    if t < half:
        hit = .6; u = t
        f, C = S('bg_kitchen_day', t, half, (960, 640, 1.25), (960, 620, 1.35), shake=34 * impulse(t, hit, 5))
        who_ = None
        wall_day(f, C, t, 1500, 240, 12)
        q = K(900, 1010, .68, mouth='smile'); launch(q, u - hit, 190, 360, -160)
    else:
        u = t - half; hit = .6
        f, C = S('bg_hall_stairs', u, d - half, (960, 640, 1.25), (1000, 620, 1.35), shake=34 * impulse(u, hit, 5))
        wall_day(f, C, t, 420, 240, 3)
        q = K(1000, 1010, .68, mouth='smile'); launch(q, u - hit, 200, -360 % 720, 200)
    put(f, C, 'khttaf', t, q, .2)
    jolt(f, C, u, hit, q['x'], 660)
    tag(f, u - .1, 'اللوحة ١٢:٠٠' if t < half else 'عربانة الرقي ٣:٠٠', 960, 180, (60, 220, 255), 90)
    return f

def mom_run(f, C, t, x0, x1, t1, fc=((0, 'worried'),), s=.74, g=1030, ice=True):
    x = lerp(x0, x1, E(t, 0, t1))
    def p(q):
        if t < t1: walk(q, t, 2.8, 1.1)
        reach_to(q, 'mom', 0, x - 110 if x0 > x1 else x + 110, 720, 1); q['a1'] = (30, 20)
    q = who(f, C, t, 'mom', x, g, s, fc, pre=p, face=-1 if x0 > x1 else 1)
    if ice:
        h = world(skeleton('mom', q), 'H0'); prop(f, C, 'ice', h[0], h[1] + 10, 130, 6 * math.sin(t * 5))
    return q

@shot(90)
def a(t, d):
    f, C = S('bg_hall_stairs', t, d, (1100, 640, 1.3), (860, 660, 1.45))
    lying(f, C, 1, 560, 1000, .6, t, 'shut', 'o')
    mom_run(f, C, t, 2000, 980, 1.5)
    tag(f, t - .2, 'الكمادة!', 1450, 220, (100, 220, 255), 100)
    return f

@shot(91)
def a(t, d):
    f, C = S('bg_kitchen_day', t, d, (960, 680, 1.5), (960, 660, 1.7), blur=1)
    m = who(f, C, t, 'mom', 620, 1060, .78, ((0, 'worried'), (1.7, 'calm'), (2.4, 'worried')), head=8 * E(t, 1.6, 2.0), lean=5, pre=lambda q: arms(q, 30, 40, 70, 60))
    q = K(1240, 1040, .72, 'kh_q', face=-1, mouth='o' if int(t * 7) % 2 and t > 1.4 else 'flat', mo=2)
    sh = E(t, 1.5, 1.9) * (1 - E(t, 2.8, 3.2))
    arms(q, 20 + 40 * sh, 10 + 90 * sh); q['head'] = 8 * sh
    put(f, C, 'khttaf', t, q, .2)
    prop(f, C, 'ice', 1230, 335 + 5 * math.sin(t * 2), 130, -10)
    tag(f, t - .2, 'منو ضربك؟', 420, 240, (255, 200, 120), 90)
    tag(f, t - 1.6, 'هذي من أول أمس!', 1500, 240, (150, 240, 180), 80)
    return f

@shot(92)
def a(t, d):
    f, C = S('bg_bedroom', t, d, (760, 660, 1.5), (800, 640, 1.68), tint=(.5, .42, .42))
    glow(f, C, 1150, 500, 520, (90, 170, 255), .25)
    lying(f, C, 0, 420, 830, .62, t, 'open' if t < 3.4 else 'shut', 'o' if int(t * 5) % 2 and t < 2.6 else 'flat')
    sleep = E(t, 2.4, 3.8)
    chair(f, C, 1150, 960)
    q = who(f, C, t, 'mom', 1150, 1100, .7, ((0, 'worried'), (2.6, 'calm')), legs=False, face=-1, head=20 * sleep + 3 * math.sin(t * 1.6) * sleep, lean=7 * sleep,
            pre=lambda q: (reach_to(q, 'mom', 0, 1000, 800, 1), q.update(a1=(20, 30))))
    h = world(skeleton('mom', q), 'H0'); prop(f, C, 'ice', h[0], h[1] + 20 + 20 * sleep, 120, -20 * sleep)
    whisper(f, t - .5, 'روحي نامي...', 420, 260, 90)
    for i in range(3):
        whisper(f, t - 2.8 - i * .45, 'ز', 1300 + i * 80, 420 - i * 80, 60 + i * 20)
    return f

@shot(93)
def a(t, d):
    f, C = S('bg_bedroom', t, d, (760, 680, 1.65), (780, 660, 1.85), tint=WARM)
    bite = math.sin(t * 2.6) * .5 + .5
    q = K(620, 1040, .72, 'kh_q', mouth='o' if bite > .6 else 'smile', mo=4, lx=20, head=6)
    arms(q, 24, 70)
    put(f, C, 'khttaf', t, q, .2)
    for i, dx in enumerate((-100, 110)):
        prop(f, C, 'ice', 620 + dx, 820 + 6 * math.sin(t * 2 + i), 120, 20 * (i * 2 - 1))
    sx, sy = lerp(900, 680, bite), lerp(720, 600, bite)
    m = who(f, C, t, 'mom', 1060, 1060, .76, 'happy', face=-1, lean=6, pre=lambda q: (reach_to(q, 'mom', 0, sx + 70, sy + 40, 1), q.update(a1=(30, 60))))
    prop(f, C, 'spoon', sx + 30, sy + 16, 120, -70)
    whisper(f, t - .8, 'مثل وأنا صغير', 1350, 250, 96)
    return f

@shot(94)
def a(t, d):
    f, C = S('bg_bedroom', t, d, (960, 640, 1.2), (960, 620, 1.35), tint=(.8, .74, .8))
    q = kh(f, C, t, 960, 1010, .68, mouth='flat', wide=16, sq=1 - .05 * E(t, 2, d))
    items = (('ice', 760, 800, 150), ('ice', 1160, 800, 150), ('pillow', 770, 680, 240), ('pillow', 1150, 680, 240), ('cushion', 960, 860, 240))
    for i, (name, x, y, h) in enumerate(items):
        t0 = .6 + i * .6
        if t >= t0:
            u = E(t, t0, t0 + .35, 'in_')
            prop(f, C, name, x, lerp(-200, y, u) + spring(t, t0 + .35, 16, 4, 7), h, 12 * (1 if x < 960 else -1))
    if t > 3.8:
        top = world(skeleton('khttaf', q), 'neck')
        prop(f, C, 'helmet', top[0], lerp(-200, top[1] - 190, E(t, 3.8, 4.2, 'in_')) + spring(t, 4.2, 18, 4, 6), 180, spring(t, 4.2, 9, 3, 5))
    shout(f, t - 4.4, 'جاهز!', 1500, 240, 140, (150, 255, 180), (40, 130, 60))
    clock_panel(f, t, hms(3600 * 2 - t * 60), 380, 240, .85, True)
    return f

@shot(95)
def a(t, d):
    f, C = S('bg_bedroom', t, d, (960, 620, 1.25), (960, 640, 1.45), tint=(.85, .8, .85))
    g = E(t, .1, 1.3, 'back')
    prop(f, C, 'pillow', 960, 760, 260 + 460 * g, 3 * math.sin(t * 2), ay=.55)
    peek = E(t, 1.0, 1.4, 'back')
    img = kh_head('khttaf', 'open' if (t % 2) > .15 else 'blink', 14, 0, int(18 * math.sin(t * 2.6)), 0, 'flat', 0)
    top = 760 - (260 + 460 * g) * .52
    blit(f, C @ M(960, top + 70 - 40 * peek, img.shape[1] / 2, img.shape[0] * .6, 4 * math.sin(t * 2), .85), img, E(t, .9, 1.1))
    for dx in (-300, 300):
        prop(f, C, hands()['grip'], 960 + dx * g, 760, 150 * peek + 1, 24 * (1 if dx < 0 else -1))
    return f

@shot(96)
def a(t, d):
    f, C = S('bg_bedroom', t, d, (900, 640, 1.45), (900, 660, 1.6), tint=(.72 - .1 * E(t, 1, d), .68 - .1 * E(t, 1, d), .7))
    sh = 6 * math.sin(t * 31)
    lying(f, C, 1, 960 + sh, 1010, .82, t, 'shut', 'o')
    for i in range(3):
        u = (t * 1.4 + i / 3) % 1
        crayon(f, C, [(1220 + 50 * u, 700 - i * 80), (1260 + 50 * u, 680 - i * 80), (1250 + 50 * u, 640 - i * 80)], (230, 210, 160), 1, 8)
    write(f, t - 1.0, 'ولا شي يشيله', 1420, 250, 90)
    return f

def fridge_drawing(f, C, t):
    paper(f, C, 960, 520, 620, 640, tilt=-2)
    for x in (700, 1220): disc(f, C, x, 225, 18, (60, 60, 220), ew=3)
    u = t / 2.0
    crayon(f, C, circle_pts(830, 430, 90), (40, 30, 40), u * 1.6, 12)
    crayon(f, C, [(830, 520), (830, 680), (780, 780), (830, 680), (880, 780), (830, 590), (740, 640), (830, 590), (960, 630)], (40, 30, 40), u - .2, 11)
    crayon(f, C, circle_pts(1100, 500, 68), (60, 130, 240), u - .5, 10)
    crayon(f, C, [(1100, 568), (1040, 700), (1160, 700), (1100, 568), (1060, 700), (1060, 780), (1140, 700), (1140, 780)], (60, 190, 250), u - .7, 11)
    crayon(f, C, [(1080, 600), (960, 630)], (60, 190, 250), u - .9, 11)
    crayon(f, C, [(960, 250), (990, 320), (1060, 320), (1005, 365), (1030, 440), (960, 395), (890, 440), (915, 365), (860, 320), (930, 320), (960, 250)], (60, 210, 250), u - .9, 8)

@shot(97)
def a(t, d):
    f, C = S('bg_kitchen_day', t, d, (1480, 420, 1.4), (1420, 450, 1.55), blur=8)
    A = cam(960, 540, 1 + .06 * t / d)
    fridge_drawing(f, A, t)
    tag(f, t - 1.0, 'نورة', 1550, 300, (60, 210, 255), 110)
    tag(f, t - 1.6, 'أنا', 380, 340, (150, 240, 180), 100)
    return f

def moon_nora(f, C, t, x, g=1000, s=.9, fc=((0, 'happy'),), pre=None, wings=True):
    q = K(x, g, s)
    q.update(face(t, *fc))
    if pre: pre(q)
    alive(q, t, 3.1)
    J = skeleton('nora', q); c = (world(J, 'S0') + world(J, 'S1')) / 2
    if wings:
        for sx in (-1, 1):
            prop(f, C, 'wing', c[0] + sx * 150 * s, c[1] + 10, 200 * s, sx * (10 + 10 * math.sin(t * 5)), flip=sx > 0)
    actor(f, C, 'nora', q)
    n = world(J, 'neck')
    prop(f, C, 'moon', n[0], n[1] - 250 * s, 110 * s, 8 * math.sin(t * 2))
    return q

@shot(98)
def a(t, d):
    f, C = S('bg_hall_stairs', t, d, (620, 640, 1.4), (650, 620, 1.55), tint=WARM)
    sw = math.sin(t * 3.4)
    moon_nora(f, C, t, 640 + 60 * sw, 1020, .95, pre=lambda q: arms(q, 95 + 25 * sw, 10, 95 - 25 * sw, 10))
    tag(f, t - .4, 'مسرحية الساعة ٥', 1400, 240, (100, 220, 255), 90)
    sign(f, t - .9, 'دورها: القمر', 1400, 420, 90, ropes=False)
    return f

@shot(99)
def a(t, d):
    f, C = S('bg_hall_stairs', t, d, (900, 680, 1.5), (880, 660, 1.7), tint=WARM, blur=2)
    q = K(1150, 1050, .74, 'kh_q', face=-1, mouth='smile', lx=20, ly=20, head=10)
    arms(q, 25, 20)
    put(f, C, 'khttaf', t, q, .2)
    sl = world(skeleton('khttaf', q), 'H0')
    wag = math.sin(t * 9)
    def p(qn):
        reach_to(qn, 'nora', 1, sl[0] + 6, sl[1] - 10 + 10 * math.sin(t * 5), E(t, .2, .7))
        qn['a0'] = (lerp(20, 110, E(t, 1.0, 1.4)), lerp(10, 90 + 18 * wag, E(t, 1.0, 1.4)))
    who(f, C, t, 'nora', 820, 1050, .9, ((0, 'calm'), (1.2, 'worried')), head=-8, pre=p)
    grade(f, .5 * impulse(t, 0, 5), (1.4, 1.4, 1.4))
    tag(f, t - .9, 'بالصف الأول!', 520, 240, (150, 240, 180), 100)
    return f

@shot(100)
def a(t, d):
    f, C = S('bg_hall_stairs', t, d, (900, 640, 1.3), (850, 600, 1.55))
    door(f, C, 1420, 1000)
    u = E(t, 1.5, 2.0)
    q = K(860, 1010, .72, 'kh_q', mouth='smile' if t < 1.5 else 'flat', band=True, lx=lerp(20, 12, u), ly=lerp(0, 22, u), head=8 * u, slant=int(40 * u))
    arms(q, lerp(20, 30, u), 10, lerp(20, 62, u), lerp(10, 112, u))
    put(f, C, 'khttaf', t, q, .2)
    small_band(f, C, q, t)
    clock_panel(f, t, hms(240 - t), 480, 260, 1.15, t > 1.5)
    tag(f, t - .2, 'جاهز!', 1420, 160, (60, 220, 255), 90)
    return f

@shot(101)
def a(t, d):
    f, C = S('bg_hall_stairs', t, d, (860, 640, 1.8), (860, 680, 2.0), blur=4, tint=(1 - .25 * E(t, 1, d), 1 - .3 * E(t, 1, d), 1 - .3 * E(t, 1, d)))
    n = int(clamp((t - .1) / 1.4) * 5)
    sad = E(t, 1.5, 2.2)
    q = K(860, 1060, .8, 'kh_q', mouth='o' if t < 1.5 else 'sad', mo=2, eye='open', slant=int(50 * sad), ly=20, lx=10, head=12 * sad, sq=1 - .05 * sad)
    reach_to(q, 'khttaf', 0, 800, 760 + 8 * math.sin(t * 10), E(t, 0, .3) * (1 - sad)); q['h0'] = 'open'
    reach_to(q, 'khttaf', 1, 860 + 20 * math.sin(n * 2.2), 750, E(t, 0, .3) * (1 - sad)); q['h1'] = 'point'
    put(f, C, 'khttaf', t, q, .2)
    write(f, t - .5, '٥ + ٢٤ ساعة', 420, 260, 90)
    shout(f, t - 1.7, 'اليوم الساعة ٥!', 1450, 300, 110, (255, 140, 100), (140, 30, 30))
    return f

@shot(102)
def a(t, d):
    hit = .9
    f, C = S('bg_hall_stairs', t, d, (1000, 640, 1.2), (1000, 720, 1.45), tint=(.86, .8, .86), shake=30 * impulse(t, hit, 4))
    door(f, C, 1620, 1000)
    wall_clock(f, C, t, 500, 230, 110, 4 if t < hit else 5, 59 + min(1, t / hit) if t < hit else 0, (t * 6) % 60)
    if t < hit:
        q = K(lerp(500, 900, t / hit), 1010, .68, 'kh_side', mouth='smile'); walk(q, t, 2.4)
        put(f, C, 'khttaf', t, q, .2)
    else:
        u = t - hit
        prop(f, C, 'palm', 980 - 200 * E(u, 0, .3), 700 + 40 * E(u, 0, .3), 700, -118 + 25 * E(u, .4, 1.4), 1 - E(u, .5, 1.4), ay=1.0)
        lying(f, C, 0, 960 + 60 * E(u, 0, .4), 1010, .72, t, 'open' if u > .8 else 'shut', 'o' if u < 2 else 'flat')
        reach = E(t, 2.2, 3.2)
        prop(f, C, hands()['open'], lerp(1180, 1380, reach), lerp(930, 860, reach) + 14 * math.sin(t * 5) * reach, 130, -75)
    jolt(f, C, t, hit, 960, 760)
    shout(f, t - hit, 'طاخ!', 960, 250, 180, (255, 255, 255))
    return f

@shot(103)
def a(t, d):
    f, C = S('bg_theatre', t, d, (960, 520, 1.15), (760, 600, 1.4), tint=(.62, .55, .6))
    look = E(t, 2.2, 3.2)
    x = 960 + 60 * math.sin(t * .9) * (1 - look)
    glow(f, C, x, 520, 520, (160, 230, 255), .35)
    q = moon_nora(f, C, t, x, 850, .62, ((0, 'happy'), (3.0, 'worried'), (5.6, 'worried')), pre=lambda q: (arms(q, 90 + 20 * math.sin(t * 2), 10 + 10 * math.sin(t * 2), 90 - 20 * math.sin(t * 2), 10) if t < 3 else arms(q, 16, 6), q.update(head=-16 * look, rot=0)))
    chair(f, C, 620, 1040, 0, 1.25)
    glow(f, C, 620, 860, 260, (200, 230, 255), .4 * E(t, 3.4, 4.4))
    darken(f, .35 + .45 * E(t, 3.5, 6))
    whisper(f, t - 4.2, 'كرسي فاضي', 400, 330, 96)
    return f

@shot(104)
def a(t, d):
    f, C = S('bg_hall_stairs', t, d, (860, 660, 1.35), (900, 660, 1.4), tint=(.75, .7, .82))
    lying(f, C, 2, 760, 1010, .6, t, 'open', 'flat')
    moon_nora(f, C, t, lerp(1900, 120, E(t, 0, d, 'lin')), 1030, .8, ((0, 'worried'),), pre=lambda q: (walk(q, t, 1.5, .8), q.update(face=-1)), wings=True)
    return f

@shot(105)
def a(t, d):
    hit = 1.5
    f, C = S('bg_hall_stairs', t, d, (900, 660, 1.5), (940, 640, 1.65), tint=(.8, .74, .86), shake=18 * impulse(t, hit, 6))
    sw = kf(t, (0, 0), (hit - .4, -1), (hit, 1, 'in_'), (hit + .6, .2))
    q = K(840, 1040, .74, 'kh_q', mouth='smile' if t < hit else 'flat', head=-12 * impulse(t, hit, 4), sq=1 + spring(t, hit, -.08, 3, 6))
    put(f, C, 'khttaf', t, q, .2)
    px, py = lerp(1160, 1000 - 20 * 0, 0) + 110 * (-sw if sw < 0 else 0) - 170 * max(0, sw), 520 - 90 * max(0, -sw) + 60 * max(0, sw)
    n = K(1220, 1040, .86, face=-1); n.update(face(t, (0, 'worried')))
    reach_to(n, 'nora', 0, px, py + 40, 1); reach_to(n, 'nora', 1, px + 70, py + 60, 1); n['lean'] = 12 * sw
    put(f, C, 'nora', t, n, 1.0)
    prop(f, C, 'pillow', px - 20, py, 190, -40 * sw)
    if t >= hit:
        dust(f, C, t, hit, 880, 420, 26, 260, 5, (245, 245, 250))
        jolt(f, C, t, hit, 880, 440, False)
    wall_clock(f, C, t, 420, 250, 100, 7, t * 2, (t * 6) % 60)
    shout(f, t - hit, 'بف!', 1500, 250, 170, (255, 255, 255))
    return f

@shot(106)
def a(t, d):
    f, C = S('bg_hall_stairs', t, d, (1150, 660, 1.5), (1240, 640, 1.6), tint=(.72, .66, .82))
    door(f, C, 1550, 1000, 330, 760, E(t, 1.9, 2.5) * (1 - E(t, 3.4, 3.75)))
    x = lerp(1150, 1560, E(t, 2.5, 3.3))
    def p(q):
        if 2.5 < t < 3.3: walk(q, t, 2.4)
        arms(q, 20, 10)
    if t < 3.45:
        who(f, C, t, 'nora', x, 1020, .84, ((0, 'calm'), (1.2, 'worried')), face=1 if t > 2.4 else -1, head=10 * E(t, 1.4, 1.9), pre=p)
    kh(f, C, t, 760, 1030, .72, 'kh_q', mouth='flat', wide=int(18 * E(t, 2.6, 3)), lx=22, slant=int(30 * E(t, 3.4, 4)))
    tag(f, t - .1, 'عشان تحس.', 1300, 230, (255, 200, 120), 90)
    tag(f, t - 1.0, 'ما أحس.', 420, 260, (150, 190, 255), 90)
    whisper(f, t - 3.6, 'أسوأ جواب', 960, 200, 110)
    return f

# ---------------- level 5: Nora's hand ----------------
@shot(107)
def a(t, d): return level_card(t, d, 'المستوى ٥', 'يد نورة', 'bg_hall_stairs', (180, 120, 255))

@shot(108)
def a(t, d):
    hit = 2.6
    f, C = S('bg_grocer', t, d, (960, 600, 1.2), (1040, 620, 1.4), shake=28 * impulse(t, hit, 5))
    ang = kf(t, (0, .9), (1.8, .9), (hit, 0, 'in_'), (hit + .4, .2), (hit + .9, .35))
    b = who(f, C, t, 'buhamad', 430, 1010, .66, ((0, 'calm'), (hit + .1, 'shock'), (hit + 1.4, 'calm')))
    x = lerp(700, 1180, E(t, 0, 1.6, 'lin'))
    q = K(x, 1010, .68, mouth='smile', lean=-9 * impulse(t, hit, 3), sq=1 + spring(t, hit, -.1, 3, 6), eye='happy' if t > 3.8 else 'open', a1=(30, 40 + 10 * math.sin(t * 3)))
    if t < 1.6: walk(q, t, 2.0)
    put(f, C, 'khttaf', t, q, .3)
    door(f, C, 1500, 1000, 330, 760, ang, (60, 150, 200))
    jolt(f, C, t, hit, 1330, 600, False)
    shout(f, t - hit, 'طراخ!', 1300, 220, 160, (255, 255, 255))
    tag(f, t - 3.4, 'ولا رمشة', 420, 240, (150, 240, 180), 90)
    sign(f, t - .2, 'الأحد ٤ العصر', 420, 20, 90)
    return f

def hall(t, d, a_, b_, **kw):
    return S('bg_hall_stairs', t, d, a_, b_, tint=(.9, .78, .9), **kw)

@shot(109)
def a(t, d):
    f, C = hall(t, d, (900, 640, 1.25), (1150, 660, 1.5))
    door(f, C, 1450, 1000)
    x = lerp(500, 1130, E(t, 0, 1.4, 'lin'))
    q = K(x, 1010, .68, 'kh_q', mouth='flat', lx=16)
    if t < 1.4: walk(q, t, 2.0)
    knock = max(0, math.sin((t - 1.5) * 12)) if 1.5 < t < 2.5 else 0
    reach_to(q, 'khttaf', 1, 1300 + 40 * knock, 640, E(t, 1.2, 1.5)); q['h1'] = 'fist'
    reach_to(q, 'khttaf', 0, x - 60, 760, 1); q['h0'] = 'grip'
    put(f, C, 'khttaf', t, q, .2)
    h = world(skeleton('khttaf', q), 'H0')
    rect(f, C, h[0] - 45, h[1] - 60, h[0] + 45, h[1] + 60, (60, 100, 160), 5); rect(f, C, h[0] - 30, h[1] - 35, h[0] + 30, h[1] + 20, (220, 235, 245), 0)
    shout(f, t - 1.55, 'طق طق', 1450, 150, 110, (255, 255, 255))
    tag(f, t - .3, 'حليب شوكولاتة', 380, 300, (100, 200, 240), 80)
    return f

def peek_door(f, C, t, x, open_, fc, w=330):
    rect(f, C, x - w / 2 - 22, 218, x + w / 2 + 22, 1000, (45, 80, 130)); rect(f, C, x - w / 2, 240, x + w / 2, 1000, (45, 35, 45), 4)
    gap = 150 * open_
    if open_ > 0:
        q = K(x + w / 2 - gap * .5 + 30, 1010, .82, shadow=False); q.update(face(t, *fc)); arms(q, 14, 6)
        put(f, C, 'nora', t, q, 2.0)
    rect(f, C, x - w / 2, 240, x + w / 2 - gap, 1000, (70, 120, 185), 7)
    disc(f, C, x + w / 2 - gap - 40, 640, 16, (80, 210, 250), ew=4)

@shot(110)
def a(t, d):
    f, C = hall(t, d, (1100, 620, 1.35), (1300, 560, 1.75))
    peek_door(f, C, t, 1430, E(t, 2.6, 3.4) * .9, ((0, 'worried'), (4.6, 'calm')))
    sorry = E(t, .8, 1.5)
    q = K(960, 1020, .7, 'kh_q', mouth='flat' if t < 3 else 'smile', head=12 * sorry, slant=int(40 * sorry * (1 - E(t, 3, 3.6))), lx=20)
    arms(q, 20, 20 + 40 * bump(t, 3.2, 5), 30 + 20 * sorry, 60)
    put(f, C, 'khttaf', t, q, .2)
    tag(f, t - .3, 'أنا آسف', 450, 260, (150, 190, 255), 100)
    tag(f, t - 3.2, 'سويها لي هنا', 450, 420, (150, 240, 180), 90)
    return f

def little_arm(f, C, x0, y0, x1, y1):
    crayon(f, C, [(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + 30), (x1, y1)], (20, 14, 40), 1, 66)
    crayon(f, C, [(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + 30), (x1, y1)], (60, 190, 250), 1, 52)
    disc(f, C, x1, y1, 36, (130, 180, 240), ew=6)
    for a_ in (-.6, 0, .6): disc(f, C, x1 - 34 * math.cos(a_), y1 + 34 * math.sin(a_), 13, (130, 180, 240), ew=4)

@shot(111)
def a(t, d):
    f, C = hall(t, d, (1200, 640, 1.6), (1180, 660, 1.85), blur=1)
    door(f, C, 1430, 1000, 330, 760, .95)
    u = E(t, .5, 1.6, 'back')
    n = K(1270, 1010, .82, face=-1); n.update(face(t, (0, 'calm'), (2.6, 'happy')))
    reach_to(n, 'nora', 0, 1040, 740 + 8 * math.sin(t * 4), u)
    put(f, C, 'nora', t, n, 2.0)
    q = kh(f, C, t, 820, 1040, .68, 'kh_q', mouth='o', mo=1, lx=24, ly=14, wide=int(20 * u))
    return f

def hands_close(f, C, t, y=620, squeeze=0.0, k=1.0):  # the drawn clasp, close up
    img = sheetimg('hands_clasp', 1)
    prop(f, C, img, 960, y + 7 * math.sin(t * 2.4), 520 * k * (1 + .035 * squeeze), 2 * math.sin(t * 1.7))

@shot(112)
def a(t, d):
    f, C = hall(t, d, (960, 600, 1.6), (960, 620, 1.9), blur=12)
    A = cam(960, 540, 1 + .1 * t / d)
    glow(f, A, 960, 620, 520, (150, 220, 255), .3)
    hands_close(f, A, t, 660, bump(t, .1, .7), .9)
    glow(f, A, 760, 640, 140 + 30 * math.sin(t * 9), (255, 230, 60), .55)
    v = '00:00:03' if t < d - 2.4 else '00:00:02' if t < d - 1.5 else '00:00:01' if t < d - .5 else '00:00:00'
    clock_panel(f, t, v, 960, 210, 1.35, True)
    return f

def pair(f, C, t, kw, nw, x=760, g=1020):  # KHTTAF and Nora holding hands, full figures
    q = K(x, g, .72, band=True, **kw)
    n = K(x + 420, g, .88); n.update(face(t, *nw))
    alive(q, t, .2); alive(n, t, 2.2)
    P_, ha, hb = clasp('khttaf', q, 'nora', n)
    actor(f, C, 'khttaf', q); actor(f, C, 'nora', n); actor(f, C, 'khttaf', q, only_hand=ha)
    return q, n, ha, hb

@shot(113)
def a(t, d):
    hit = .6
    f, C = hall(t, d, (1000, 660, 1.45), (940, 620, 1.65), shake=6 * impulse(t, hit, 6))
    q, n, ha, hb = pair(f, C, t, dict(eye='open' if t < 2.2 else 'open', wide=int(30 * E(t, 1.4, 1.8)), mouth='flat' if t < 1.6 else 'o', mo=2, head=-9 * impulse(t, hit, 4), lx=18 * E(t, 2.6, 3)), ((0, 'calm'), (hit + .1, 'shock')))
    dust(f, C, t, hit, q['x'], 420, 10, 110, 3, (245, 245, 250))
    ring(f, *(C @ (q['x'], 420, 1))[:2], (t - hit) / .5, 260)
    write(f, t - 2.4, 'نص بس؟', 420, 250, 110)
    return f

@shot(114)
def a(t, d):
    f, C = hall(t, d, (1200, 650, 1.65), (1200, 620, 1.9), blur=2)
    jump = bump(t, .05, .6)
    q = K(1200, 1030, .95, lift=130 * jump, sq=1 + spring(t, .6, -.14, 3, 6)); q.update(face(t, (0, 'shock'), (1.3, 'worried')))
    n = world(skeleton('nora', q), 'neck')
    reach_to(q, 'nora', 0, n[0] - 90, n[1] - 180, E(t, .1, .5)); reach_to(q, 'nora', 1, n[0] + 90, n[1] - 180, E(t, .1, .5))
    put(f, C, 'nora', t, q, 1.0)
    shout(f, t - .35, 'آي!', 1550, 230, 170, (255, 140, 120), (140, 30, 30))
    return f

@shot(115)
def a(t, d):
    f, C = hall(t, d, (1050, 640, 1.55), (1150, 640, 1.6), blur=2)
    turn = -1 if t < 1.0 else 1
    q = K(1100, 1030, .95, face=turn); q.update(face(t, (0, 'worried')))
    n = world(skeleton('nora', q), 'neck')
    reach_to(q, 'nora', 0, n[0] - 70 + 20 * math.sin(t * 11), n[1] - 170, 1)
    q['sq'] = 1 + .05 * bump(t, .9, 1.15); q['lean'] = 7 * math.sin(t * 2.6)
    put(f, C, 'nora', t, q, 1.0)
    tag(f, t - .2, 'منو ضربني بمخدة؟', 600, 240, (255, 200, 120), 80)
    return f

@shot(116)
def a(t, d):
    f, C = hall(t, d, (960, 660, 1.4), (960, 640, 1.55))
    lol = t < 2.6
    q = K(700, 1020, .72, mouth='laugh' if lol else 'flat', eye='happy' if lol else 'open', mo=int(3 + 3 * abs(math.sin(t * 9))), head=5 * math.sin(t * 8) * lol)
    arms(q, 30, 40 + 40 * bump(t, .1, 2.4))
    put(f, C, 'khttaf', t, q, .2)
    n = K(1220, 1020, .9, face=-1); n.update(face(t, (0, 'worried')))
    top = world(skeleton('nora', n), 'neck')
    reach_to(n, 'nora', 0, top[0] + 60 * math.sin(t * 7), top[1] - 180, E(t, 1.6, 2.1)); n['head'] = -7 * E(t, 2.4, 3)
    put(f, C, 'nora', t, n, 1.0)
    tag(f, t - .2, 'لا تقلديني', 420, 240, (150, 240, 180), 90)
    tag(f, t - 2.4, 'والله حسيت', 1480, 240, (255, 200, 120), 90)
    return f

def thought(f, C, t, i, x, y, cross):
    if t < 0: return
    k = EASE['back'](clamp(t / .35))
    disc(f, C, x, y + 10 * math.sin(t * 3 + i), 150 * k, (245, 248, 250))
    if i == 0: prop(f, C, 'tickets', x, y, 130 * k, 360 * t)
    elif i == 1:
        for a_ in range(6):
            a2 = a_ * TAU / 6 + t
            crayon(f, C, [(x, y), (x + 80 * k * math.cos(a2), y + 80 * k * math.sin(a2))], (240, 190, 90), 1, 12)
    else: prop(f, C, 'moon', x, y, 160 * k, 10 * math.sin(t * 4))
    if cross > 0:
        crayon(f, C, [(x - 120, y - 110), (x + 120, y + 110)], (50, 50, 225), cross * 2, 24)
        crayon(f, C, [(x + 120, y - 110), (x - 120, y + 110)], (50, 50, 225), cross * 2 - 1, 24)

@shot(117)
def a(t, d):
    f, C = hall(t, d, (960, 600, 1.2), (960, 620, 1.3), blur=6)
    step = d / 3.2
    for i, (x, s) in enumerate(((1500, 'حظ؟'), (960, 'البيت بارد؟'), (420, 'تمثّل؟'))):
        thought(f, C, t - i * step, i, x, 360, E(t, i * step + .9, i * step + 1.4))
        tag(f, t - i * step - .2, s, x, 570, (100, 220, 255), 80)
    q = kh(f, C, t, 960, 1270, .8, mouth='flat', lx=int(30 * (1 - 2 * clamp(t / d))), ly=-20, shadow=False)
    return f

@shot(118)
def a(t, d):
    f, C = hall(t, d, (900, 660, 1.5), (900, 640, 1.6), blur=8, )
    A = cam(960, 540, 1 + .05 * t / d)
    paper(f, A, 960, 640, 1000, 660, tilt=-2)
    u = t / (d * .8)
    crayon(f, A, [(620, 620), (720, 560), (790, 600), (720, 660), (620, 620)], (130, 180, 240), u * 2.4, 12)
    crayon(f, A, [(950, 600), (850, 560), (790, 600), (850, 660), (950, 600)], (40, 30, 40), u * 2.4 - .6, 12)
    crayon(f, A, [(1030, 520), (1300, 500), (1320, 660), (1040, 690), (1030, 520)], (230, 160, 90), u * 2 - 1, 12)
    crayon(f, A, circle_pts(790, 830, 90, 18)[:10], (60, 60, 220), u * 2.5 - 1.5, 16)
    who(f, A, t, 'nora', 300, 1060, .95, ((0, 'calm'), (2.4, 'happy')), pre=lambda q: reach_to(q, 'nora', 1, 500 + 40 * math.sin(t * 5), 700 + 30 * math.sin(t * 9), 1))
    prop(f, A, hands()['pencil'], 1500 - 300 * math.sin(t * 3) ** 2, 850 + 40 * math.sin(t * 11), 220, -20) if False else None
    tag(f, t - 1.4, 'دفتر نورة', 1550, 230, (180, 160, 255), 90)
    return f

def _nora_thumb():
    return other_head('nora', 0, False)

@shot(119)
def a(t, d):
    f, C = S('bg_grocer', t, d, (820, 640, 1.18), (960, 640, 1.34), )
    who(f, C, t, 'buhamad', 260, 1000, .62, ((0, 'happy'),), pre=lambda q: arms(q, 30, 20, 60, 70))
    for i, (name, x, s) in enumerate((('khttaf', 760, .68), ('nora', 1150, .82), ('salem', 1480, .7))):
        enter = lerp(900, 0, E(t, .2 + i * .3, 2.0 + i * .3))
        q = K(x + enter, 1020, s, face=-1)
        if name != 'khttaf': q.update(face(t, (0, 'happy')))
        else: q.update(mouth='smile')
        if enter > 20: walk(q, t + i * .3, 2.2)
        lick = max(0, math.sin(t * 3 + i * 2)) * E(t, 2.6, 3.0)
        reach_to(q, name, 0, q['x'] - 70 + 25 * lick, 720 - 90 * lick, E(t, 2.2, 2.7))
        put(f, C, name, t, q, i * 1.9)
        if t > 2.4:
            h = world(skeleton(name, q), 'H0')
            poly(f, C, [(h[0] - 25, h[1]), (h[0] + 25, h[1]), (h[0], h[1] + 70)], (60, 150, 220), ew=4)
            disc(f, C, h[0], h[1] - 18, 34, [(180, 140, 250), (150, 230, 160), (90, 210, 250)][i])
    sign(f, t - .2, 'الاثنين ٤ العصر', 960, 10, 90)
    return f

def three(f, C, t, faces, khw=None, g=1020, wave=None):
    return chain(f, C, t, [('salem', 520, .72, faces[0]), ('nora', 920, .86, faces[1]), ('khttaf', 1330, .72, khw or {})], g, wave, 1)

@shot(120)
def a(t, d):
    f, C = S('bg_grocer', t, d, (1100, 660, 1.5), (1040, 660, 1.65), blur=1)
    tug = math.sin(t * 5)
    chain(f, C, t, [('nora', 920, .88, ((0, 'calm'), (1.2, 'happy'))), ('khttaf', 1300 + 22 * tug, .72, dict(lean=6 * tug, mouth='flat', lx=20, slant=20))], 1020, None, 0)
    tag(f, t - .4, 'لا تهرب!', 560, 260, (255, 200, 120), 100)
    return f

@shot(121)
def a(t, d):
    f, C = S('bg_grocer', t, d, (760, 660, 1.5), (800, 660, 1.65), blur=1)
    tug = max(0, math.sin(t * 4.5))
    qs = chain(f, C, t, [('salem', 620 - 30 * tug, .74, ((0, 'happy'), (1.5, 'worried'))), ('nora', 1000, .88, ((0, 'calm'), (.9, 'worried')))], 1020, None, 1)
    h = world(skeleton('nora', qs[1]), 'H0')
    disc(f, C, h[0], h[1] - 40, 32 + 3 * math.sin(t * 8), (40, 200, 250))
    tag(f, t - .3, 'الريال!', 1300, 260, (150, 240, 180), 100)
    return f

@shot(122)
def a(t, d):
    hit = d - .45
    f, C = S('bg_grocer', t, d, (940, 640, 1.22), (940, 620, 1.38), blur=0)
    three(f, C, t, [((0, 'happy'), (1.5, 'worried')), ((0, 'calm'), (1.0, 'worried'))], dict(mouth='smile', wide=int(20 * E(t, 2, 3))))
    door(f, C, 1760, 1000, 260, 720, kf(t, (0, .9), (hit - .5, .9), (hit, 0, 'in_')), (60, 150, 200))
    v = '00:00:03' if t < hit - 2 else '00:00:02' if t < hit - 1 else '00:00:01' if t < hit else '00:00:00'
    clock_panel(f, t, v, 960, 180, 1.2, True)
    jolt(f, C, t, hit, 1650, 620, False)
    return f

def shared_push(f, C, t, hit, faces, kw):
    u = max(0, math.sin(math.pi * clamp((t - hit) * 1.5)))
    kw = dict(kw); kw['lean'] = -9 * u
    return chain(f, C, t, [('salem', 520, .72, faces[0]), ('nora', 920, .86, faces[1]), ('khttaf', 1330, .72, kw)], 1020, hit, 1)

@shot(123)
def a(t, d):
    f, C = S('bg_grocer', t, d, (1200, 640, 1.5), (1100, 640, 1.65), blur=2)
    shared_push(f, C, t, .5, [((0, 'calm'), (.6, 'shock')), ((0, 'calm'), (.6, 'shock'))], dict(mouth='flat' if t < 1 else 'o', mo=2))
    write(f, t - 1.1, 'ثلث دفشة', 1480, 260, 100)
    return f

@shot(124)
def a(t, d):
    f, C = S('bg_grocer', t, d, (760, 650, 1.35), (760, 630, 1.5), blur=1)
    shared_push(f, C, t, .1, [((0, 'shock'), (1.6, 'worried')), ((0, 'shock'), (1.9, 'worried'))], dict(mouth='o', mo=2, lx=-24))
    tag(f, t - .3, 'آي!', 960, 220, (255, 140, 140), 110)
    tag(f, t - 1.4, 'منو دفني؟', 420, 260, (255, 200, 120), 90)
    return f

@shot(125)
def a(t, d):
    f, C = S('bg_grocer', t, d, (560, 560, 1.75), (560, 540, 2.0), blur=1)
    u = E(t, .8, 2.0)
    who(f, C, t, 'buhamad', 560, 1100, .85, ((0, 'calm'), (2.2, 'worried')), head=lerp(16, -3, u), pre=lambda q: (reach_to(q, 'buhamad', 0, 500, 800, 1), reach_to(q, 'buhamad', 1, 640, 800 + 8 * math.sin(t * 9) * (1 - u), 1)))
    prop(f, C, 'ledger', 570, 820, 190, -3)
    whisper(f, t - 2.4, '...', 1350, 400, 130)
    return f

def confetti(f, t, n=90):
    r = np.random.default_rng(3)
    for i in range(n):
        x, ph, sp = r.uniform(0, 1920), r.uniform(0, 1), r.uniform(.25, .6)
        y = ((t * sp + ph) % 1.15) * 1150 - 40
        paper(f, np.eye(3), x + 30 * math.sin(t * 3 + i), y, 14, 26 * abs(math.cos(t * 5 + i)) + 4, [(80, 220, 255), (150, 240, 120), (250, 180, 90), (200, 120, 250)][i % 4], i * 37 + t * 200)

@shot(126)
def a(t, d):
    f, C = S('bg_theatre', t, d, (960, 520, 1.3), (960, 560, 1.12))
    glow(f, C, 960, 520, 700, (90, 220, 255), .35 + .1 * math.sin(t * 6))
    u = E(t, .2, .7, 'back')
    q = K(960, 960, .78, eye='happy', mouth='laugh', mo=4, lift=50 * abs(math.sin(t * 5)))
    both_up(q, u, t, 10); q['h0'] = 'thumb'; q['h1'] = 'thumb'
    put(f, C, 'khttaf', t, q, .2)
    confetti(f, t)
    slam(f, t - .7, 'عبقري!', 960, 170, 190, fill=(255, 226, 60), stroke=(54, 20, 30), sw=14, extrude=18, ecol=(190, 60, 30))
    return f

@shot(127)
def a(t, d):
    f, C = S('bg_grocer', t, d, (960, 560, 2.0), (960, 560, 2.2), blur=14, tint=(.7, .62, .66))
    A = cam(960, 540, 1 + .06 * t / d)
    shake = E(t, 2.6, 2.9) * math.sin(t * 16) * bump(t, 2.6, 4.2)
    q = K(900 + 40 * shake, 2000, 2.0, lx=int(36 * shake), mouth='flat', shadow=False, eye='shut' if 3.2 < t < 3.8 else 'open', head=8 * shake)
    put(f, A, 'khttaf', t, q, .2)
    img = other_head('nora', 2, False)
    n = world(skeleton('khttaf', q), 'neck')
    fade = E(t, .3, 1.2) * (1 - E(t, 2.9, 3.6))
    if fade > 0:
        disc(f, A, 1500, 420, 190, (245, 248, 250), fade)
        prop(f, A, img, 1500, 420 + 8 * math.sin(t * 3), 270 * fade + 1, 5 * math.sin(t * 3), fade)
    whisper(f, t - 1.0, 'انتبه... هي حست معك', 960, 140, 90)
    return f

@shot(128)
def a(t, d):
    f, C = S('bg_grocer', t, d, (900, 600, 1.35), (940, 580, 1.2))
    u = E(t, .1, .6, 'back')
    j = abs(math.sin((t - .8) * 4.2)) if t > .8 else 0
    q = K(900, 1010, .74, eye='happy', mouth='laugh', mo=4, lift=170 * j, sq=1 - .05 * (1 - j) * (t > .8), slant=0)
    arms(q, lerp(20, 60, u), lerp(8, 110, u))
    put(f, C, 'khttaf', t, q, .2)
    who(f, C, t, 'nora', 1420, 1010, .8, ((0, 'calm'), (1.4, 'worried')), face=-1)
    who(f, C, t, 'salem', 460, 1010, .68, ((0, 'calm'), (1.8, 'shock')))
    shout(f, t - .5, 'القوة تكبر!', 960, 180, 160)
    return f

@shot(129)
def a(t, d):
    f, C = S('bg_grocer', t, d, (930, 560, 1.7), (940, 620, 2.0), blur=5, tint=(1 - .2 * E(t, 1, d), 1 - .25 * E(t, 1, d), 1 - .22 * E(t, 1, d)))
    down = E(t, 1.6, 2.4) * (1 - E(t, 4.0, 4.6))
    q, n, ha, hb = pair(f, C, t, dict(mouth='smile' if t < 3.2 else 'flat', lx=18, ly=int(22 * E(t, 2.4, 3))), ((0, 'calm'), (1.6, 'worried')), 760, 1020)
    h = world(skeleton('khttaf', q), f'H{ha}')
    glow(f, C, h[0], h[1], 90 + 14 * math.sin(t * 8), (255, 230, 60), .55 * down)
    n_ = max(0, min(4, int((t - 3.4) / .7) + 1)) if t > 3.4 else 0
    for i in range(n_):
        disc(f, C, h[0] - 100 + i * 66, h[1] - 120 - 10 * math.sin(t * 4 + i), 20 * EASE['back'](clamp((t - 3.4 - i * .7) / .3)), (180, 140, 250))
    return f

# ---------------- level 6: mum's hug ----------------
@shot(130)
def a(t, d): return level_card(t, d, 'المستوى ٦', 'حضن أمي', 'bg_kitchen_night', (60, 190, 255))

def kitchen(t, d, a_, b_, warm=.3, **kw):
    f, C = S('bg_kitchen_night', t, d, a_, b_, **kw)
    glow(f, C, 960, 430, 620, (70, 170, 255), warm)
    return f, C

def table6(f, C, t, plate=1.0, x=0):
    table(f, C, 960, 880, 700)
    for px in (800 + x, 1130):
        disc(f, C, px, 868, 20, (235, 235, 245), ew=3)
        p = C @ (px, 872, 1); s = C[0, 0]
        cv2.ellipse(f, (int(p[0]), int(p[1])), (int(105 * s), int(24 * s)), 0, 0, 360, (240, 240, 245), -1, cv2.LINE_AA)
        cv2.ellipse(f, (int(p[0]), int(p[1] - 8 * s)), (int(85 * s), int(52 * s)), 0, 180, 360, (170, 185, 200), -1, cv2.LINE_AA)

def mum_sits(f, C, t, fc, x=580, **kw):
    pre = kw.pop('pre', None)
    chair(f, C, x, 960)
    return who(f, C, t, 'mom', x, 1090, .74, fc, legs=False, shadow=False, seed=4.0, pre=pre or (lambda q: arms(q, 25, 60)), **kw)

def kh_sits(f, C, t, x=1340, **kw):
    chair(f, C, x, 960)
    pre = kw.pop('pre', None)
    q = K(x, 1090, .68, 'kh_q', face=-1, legs=False, shadow=False, **kw)
    arms(q, 25, 60)
    if pre: pre(q)
    put(f, C, 'khttaf', t, q, .3)
    return q

@shot(131)
def a(t, d):
    f, C = kitchen(t, d, (760, 640, 1.2), (960, 620, 1.35))
    wall_clock(f, C, t, 960, 190, 95, 9, t * .6, (t * 6) % 60)
    mum_sits(f, C, t, ((0, 'calm'), (1.8, 'happy')), head=lerp(12, -4, E(t, 1.5, 2.1)))
    x = lerp(2050, 1420, E(t, .8, 2.8))
    q = K(x, 1030, .68, 'kh_side', face=-1, mouth='smile'); walk(q, t, 2.0, 1 - E(t, 2.6, 3.0))
    put(f, C, 'khttaf', t, q, .2)
    table6(f, C, t)
    return f

@shot(132)
def a(t, d):
    f, C = kitchen(t, d, (860, 680, 1.55), (900, 680, 1.65))
    mum_sits(f, C, t, ((0, 'calm'), (1.2, 'worried')), x=560, pre=lambda q: (reach_to(q, 'mom', 0, 760, 850, E(t, .6, 1.4)), q.update(a1=(20, 40))))
    table6(f, C, t)
    for k in range(3):
        u = (t * .5 + k / 3) % 1
        glow(f, C, 800 + 14 * math.sin(u * 8), 800 - 90 * u, 30, (220, 200, 180), .25 * (1 - u))
    whisper(f, t - .6, 'بارد...', 1350, 520, 100)
    return f

@shot(133)
def a(t, d):
    f, C = kitchen(t, d, (1300, 620, 1.3), (1400, 600, 1.5), warm=.22)
    door(f, C, 1580, 1000, 330, 760, E(t, .2, .9), inside=(90, 60, 40))
    if t > .7:
        x = lerp(1600, 1250, E(t, .7, 2.2))
        q = K(x, 1020, .68, 'kh_q', face=-1, mouth='smile', eye='happy'); walk(q, t, 1.8, 1 - E(t, 2, 2.4))
        put(f, C, 'khttaf', t, q, .2)
    wall_clock(f, C, t, 1000, 220, 110, 9, 0, (t * 6) % 60)
    return f

@shot(134)
def a(t, d):
    f, C = kitchen(t, d, (860, 650, 1.5), (850, 640, 1.6), blur=1)
    talk = .5 < t < 1.1
    mum_sits(f, C, t, ((0, 'calm'), (.5, 'happy'), (1.2, 'worried')), head=8 * E(t, 1.2, 1.7), pre=lambda q: arms(q, 25, 60 + 30 * bump(t, .3, 1.4)))
    kh_sits(f, C, t, 1180, eye='happy', mouth='laugh', mo=int(3 + 3 * abs(math.sin(t * 11))), head=5 * math.sin(t * 9), pre=lambda q: arms(q, 80 + 20 * math.sin(t * 8), 50))
    table6(f, C, t)
    return f

@shot(135)
def a(t, d):
    f, C = kitchen(t, d, (960, 700, 1.55), (1040, 700, 1.7))
    push_ = E(t, 1.4, 2.0)
    mum_sits(f, C, t, ((0, 'calm'), (.3, 'happy'), (2.3, 'worried')))
    kh_sits(f, C, t, mouth='smile', lx=int(20 * (1 - 2 * E(t, 1.0, 1.4))), head=-6 * push_, pre=lambda q: reach_to(q, 'khttaf', 0, lerp(1180, 1290, push_), 850, E(t, 1.0, 1.4)))
    table6(f, C, t, x=0)
    tag(f, t - .2, 'تعشيت؟', 420, 300, (255, 200, 120), 90)
    tag(f, t - 1.3, 'إي', 1550, 300, (150, 240, 180), 100)
    return f

@shot(136)
def a(t, d):
    f, C = kitchen(t, d, (1100, 660, 1.5), (1150, 640, 1.65))
    u = E(t, .2, .8, 'back')
    fl = E(t, 1.5, 1.9)
    mum_sits(f, C, t, ((0, 'calm'), (.6, 'happy'), (2.6, 'calm')), x=620, head=5 * math.sin(t * 2.4))
    q = K(1290, 1050, .72, 'kh_q', face=-1, eye='happy', mouth='laugh', mo=int(3 + 3 * abs(math.sin(t * 10))), lift=20 * abs(math.sin(t * 5)))
    arms(q, lerp(20, 95, u), lerp(8, 20 + 110 * fl, u), lerp(20, 130, u), 20 + 30 * math.sin(t * 7))
    q['h0'] = 'fist'
    put(f, C, 'khttaf', t, q, .2)
    table6(f, C, t)
    shout(f, t - 2.0, 'شوفي!', 1520, 260, 120)
    return f

@shot(137)
def a(t, d):
    f, C = kitchen(t, d, (900, 680, 1.45), (760, 660, 1.75))
    laugh = 2.4 < t
    mum_sits(f, C, t, ((0, 'worried'),), head=6, lean=4)
    kh_sits(f, C, t, 1300, eye='happy' if laugh else 'open', mouth='laugh' if laugh else 'smile', mo=3, head=5 * math.sin(t * 8) * laugh)
    table6(f, C, t)
    tag(f, t - .3, 'إنت ما تخاف؟', 420, 280, (255, 200, 120), 90)
    tag(f, t - 2.5, 'من شنو؟', 1500, 280, (150, 240, 180), 90)
    darken(f, .35 * E(t, 3, d))
    return f

@shot(138)
def a(t, d):
    f, C = kitchen(t, d, (940, 690, 1.65), (960, 700, 1.75), warm=.25, blur=1)
    u = E(t, .5, 2.6)
    mum_sits(f, C, t, ((0, 'worried'),), pre=lambda q: (reach_to(q, 'mom', 0, lerp(780, 925, u), 868, E(t, 0, .5)), q.update(a1=(20, 50))), lean=7)
    kh_sits(f, C, t, 1300, mouth='flat', pre=lambda q: reach_to(q, 'khttaf', 0, 1030, 868, 1))
    table6(f, C, t)
    glow(f, C, 978, 862, 60 + 10 * math.sin(t * 6), (90, 200, 255), .45 * E(t, 2, 2.8))
    whisper(f, t - 1.6, 'أتعوّر وما أدري', 960, 560, 80)
    return f

@shot(139)
def a(t, d):
    f, C = kitchen(t, d, (1300, 680, 2.0), (1300, 690, 2.2), blur=3)
    u = E(t, .8, 1.4)
    q = kh_sits(f, C, t, 1300, mouth='smile', band=True, lx=lerp(30, 5, u), ly=lerp(0, 24, u), head=9 * u, pre=lambda q: arms(q, 25, 60, lerp(25, 62, u), lerp(60, 112, u)))
    small_band(f, C, q, t)
    tag(f, t - .2, 'يمه، لا تخافين', 960, 330, (150, 240, 180), 70)
    return f

def hug_art(f, C, t, x=960, g=1015, h=760, squeeze=0.0, alpha=1.0):
    img = sheetimg('hug_mom', 0)
    k = h / img.shape[0]
    shadow(f, C, x, g - 4, img.shape[1] * k * .4, .4 * alpha)
    blit(f, C @ M(x, g, img.shape[1] / 2, img.shape[0], .8 * math.sin(t * 1.4), k * (1 - .025 * squeeze), k * (1 + .012 * math.sin(t * 2.4) + .012 * squeeze)), img, alpha)
    layout.head((*(C @ (x - h * .24, g - h, 1))[:2], *(C @ (x + h * .26, g - h * .62, 1))[:2]))

@shot(140)
def a(t, d):
    f, C = kitchen(t, d, (960, 640, 1.25), (1000, 520, 1.75), warm=.4)
    if t < 1.5:
        up = E(t, 0, .6)
        m = K(lerp(560, 850, E(t, .4, 1.4)), 1030, .78, lean=8 * E(t, .8, 1.4)); m.update(face(t, (0, 'worried'), (.5, 'calm')))
        if .4 < t < 1.4: walk(m, t, 2.0)
        reach_to(m, 'mom', 0, 1040, 700, E(t, .9, 1.45)); reach_to(m, 'mom', 1, 1100, 780, E(t, .9, 1.45))
        q = K(1060, 1020, .68, 'kh_q', face=-1, mouth='flat'); alive(q, t, .3)
        actor(f, C, 'khttaf', q); put(f, C, 'mom', t, m, 4.0)
    fade = E(t, 1.3, 1.6)
    if fade > 0: hug_art(f, C, t, 960, 1020, 760, bump(t, 2.0, 3.4), fade)
    whisper(f, t - 2.2, 'مرة قوية', 1450, 420, 80)
    return f

def drain(f, k, C, cx, cy):  # colour leaves everything except the middle stays him
    gray = f @ np.float32((.11, .59, .3))
    f[:] = lerp(f, gray[..., None], k)

@shot(141)
def a(t, d):
    f, C = kitchen(t, d, (1000, 500, 1.9), (1030, 480, 2.15), warm=.4, blur=2)
    hug_art(f, C, t, 960, 1020, 760, .6 + .4 * math.sin(t * 2), 1)
    whisper(f, t - 1.0, 'ما حسيت بشي', 960, 140, 96)
    return f

@shot(142)
def a(t, d):
    f, C = kitchen(t, d, (1000, 600, 1.45), (1000, 620, 1.6), warm=.4 * (1 - E(t, 0, d)))
    drain(f, E(t, .1, d) * .92, C, 960, 600)
    hug_art(f, C, t, 960, 1020, 760, .5, 1)
    for i, s in enumerate(('لا دفا', 'ولا ريحتها', 'ولا يدها')):
        whisper(f, t - .1 - i * .9, s, 420 if i != 1 else 1500, 250 + 170 * i, 90)
    return f

@shot(143)
def a(t, d):
    f, C = kitchen(t, d, (900, 660, 1.55), (940, 660, 1.65), warm=.3)
    sad = E(t, 2.2, 2.8)
    m = K(lerp(830, 640, E(t, 0, 1.0)), 1030, .78); m.update(face(t, (0, 'calm'), (.6, 'happy'), (2.4, 'worried')))
    arms(m, lerp(80, 20, E(t, 0, .9)), 10); m['head'] = 9 * sad
    put(f, C, 'mom', t, m, 4.0)
    q = K(1180, 1020, .7, 'kh_q', face=-1, mouth='smile', eye='happy' if 1.6 < t < 2.6 else 'open')
    arms(q, 20, 10 + 40 * bump(t, 1.5, 2.8))
    put(f, C, 'khttaf', t, q, .3)
    tag(f, t - .3, 'ها؟', 420, 300, (255, 200, 120), 100)
    tag(f, t - 1.4, 'تصبحين على خير', 1450, 260, (150, 190, 255), 80)
    return f

@shot(144)
def a(t, d):
    f, C = hall(t, d, (760, 640, 1.3), (820, 640, 1.45))
    x = lerp(1250, 420, E(t, 0, d, 'lin'))
    q = K(x, 1020, .68, 'kh_side', face=-1, mouth='flat', band=True); walk(q, t, 1.7)
    put(f, C, 'khttaf', t, q, .2)
    u = E(t, 1.2, 1.6)
    if u > 0:
        small_band(f, C, q, t)
        w = wrist_pos(q)
        clock_panel(f, t, '24:00:00', 1300, 300, 1.25 * EASE['back'](clamp((t - 1.2) / .35)), True)
    return f

def roof_moon(t, d, a_, b_, **kw):
    f, C = S('roof', t, d, a_, b_, tint=(.95, .78, .66), **kw)
    return f, C

@shot(145)
def a(t, d):
    f, C = roof_moon(t, d, (900, 600, 1.2), (960, 620, 1.35))
    st = int(t * 2.2) % 2
    u = E(t % .9, 0, .3)
    q = K(960, 1010, .68, 'kh_q', band=True, slant=20, mouth='flat', sq=1 - .05 * bump(t, .2, .8))
    arms(q, lerp(140, 60, u) if st else lerp(60, 140, u), lerp(20, 100, u) if st else lerp(100, 20, u), lerp(60, 140, u) if st else lerp(140, 60, u), lerp(100, 20, u) if st else lerp(20, 100, u))
    q['h0'] = q['h1'] = 'fist'
    put(f, C, 'khttaf', t, q, .2)
    small_band(f, C, q, t)
    if t > 2.0:
        p = C @ (*wrist_pos(q), 1)
        for n in range(3): ring(f, p[0], p[1], (t - 2.0) * 1.8 - n * .3, 220, (255, 240, 80))
    clock_panel(f, t, '00:00:%02d' % max(0, int(10 - t * 3)), 1500, 280, 1.0, True)
    tag(f, t - .3, 'الثلاثاء ٩ بالليل', 400, 240, (60, 220, 255), 80)
    return f

@shot(146)
def a(t, d):
    f, C = roof_moon(t, d, (940, 760, 1.7), (940, 740, 2.0), shake=3 * E(t, 1.5, d))
    lying(f, C, 1, 960 + 4 * math.sin(t * 27), 1020, .78, t, 'shut', 'flat')
    clock_panel(f, t, '00:00:0%d' % max(1, 3 - int(t)), 1480, 420, .8, True)
    tag(f, t - 2.4, 'هذي شنو الحين؟', 420, 480, (255, 200, 120), 70)
    return f

def warm_wrap(f, C, t, x, y, k):
    glow(f, C, x, y, 420 * (.7 + .3 * k), (170, 130, 255), .55 * k)
    glow(f, C, x - 130 * k, y + 20, 200, (150, 190, 255), .4 * k)
    glow(f, C, x + 130 * k, y + 20, 200, (150, 190, 255), .4 * k)
    for i in range(18):
        u = (t * .35 + i / 18) % 1
        dot(f, C, x + 300 * math.sin(i * 2.4), y + 200 - 420 * u, 6 * k * (1 - u), (190, 190, 255), k * (1 - u))

@shot(147)
def a(t, d):
    f, C = roof_moon(t, d, (960, 780, 1.8), (960, 760, 2.05))
    k = E(t, .2, 1.4) * (1 - E(t, 4.0, 5.0))
    warm_wrap(f, C, t, 960, 820, k)
    relax = E(t, 1.2, 2.2)
    lying(f, C, 1, 960, 1020, .78, t, 'shut' if relax < .5 else 'happy', 'flat' if relax < .5 else 'smile')
    prop(f, C, 'pillow', 960 + 30 * E(t, 2.2, 3.4), 880 + 130 * E(t, 2.2, 3.4), 150, 30 * E(t, 2.2, 3.4), E(t, 2.2, 2.5))
    whisper(f, t - 1.0, 'دافي...', 500, 430, 90)
    return f

@shot(148)
def a(t, d):
    f, C = roof_moon(t, d, (960, 640, 1.55), (980, 620, 1.65))
    knock = max(0, math.sin(t * 10)) if t < 2.4 else 0
    q = K(900, 1030, .74, 'kh_q', band=True, mouth='flat' if t < 2.2 else 'smile', slant=-20 if t < 2.2 else 0, lx=14, ly=18, head=6)
    arms(q, 30, 20, 62, 108)
    w = world(skeleton('khttaf', q), 'W1')
    reach_to(q, 'khttaf', 0, w[0] + 10, w[1] - 20 - 45 * knock, E(t, .1, .5) * (1 - E(t, 2.4, 2.9))); q['h0'] = 'point'
    put(f, C, 'khttaf', t, q, .2)
    small_band(f, C, q, t, pulse=False)
    tag(f, t - .4, 'مصدية!', 1450, 260, (150, 200, 220), 100)
    return f

@shot(149)
def a(t, d):
    f, C = roof_moon(t, d, (960, 640, 1.35), (900, 560, 1.15))
    warm_wrap(f, C, t, 900, 720, .35 * (1 - E(t, 3, d)))
    lying(f, C, 2, 900, 930, .62, t, 'shut' if 2.5 < t < 5.6 else 'open', 'flat' if t < 2.5 else 'smile')
    whisper(f, t - .6, 'ما أبي أتحرك', 1420, 320, 90)
    darken(f, .45 * E(t, 3.5, d))
    return f
