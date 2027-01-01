# jointed cut-out rig: shoulder -> elbow -> wrist with two-bone reach, legs, heads with faces and blinks.
# Local units are sheet pixels; origin = floor point between the feet, y down. Characters face screen-right (q view) and are mirrored with face=-1.
import math, functools, cv2, numpy as np
from parts import key, key_dist, pieces, D
from engine import *

def sheet(name):
    return pieces(key_dist(f'{D}/gen/{name}.png') if name == 'rig_salem' else key(f'{D}/gen/{name}.png'))

import layout

class Bone:  # a vertical limb piece drawn between two joints
    def __init__(s, piece, top=.5, bot=.5, hand=False):
        img = piece[0]; h, w = img.shape[:2]; r = (w - 6) / 2
        s.img = prem(img)
        s.p0 = np.array((w / 2, 3 + r * top * 2 if not hand else 3 + (h - 6) * .10))
        s.p1 = np.array((w / 2, h - 3 - r * bot * 2))
        s.len = float(s.p1[1] - s.p0[1])
        a = cv2.erode(s.img[..., 3], np.ones((15, 15), np.uint8))
        a = cv2.GaussianBlur(a, (0, 0), 1.5) / 255
        s.inner = (s.img * a[..., None]).astype(np.float32)

    def matrix(s, J0, J1, wk, lk=None):  # image p0->J0, p1->J1, width scale wk
        v = J1 - J0; L = math.hypot(*v) or 1e-6
        u = v / L; n = np.array((u[1], -u[0]))
        k = L / s.len if lk is None else lk
        A = np.eye(3); A[:2, 0] = n * wk; A[:2, 1] = u * k
        A[:2, 2] = J0 - A[:2, :2] @ s.p0
        return A

def ik(S, T, a, b, side):
    """elbow and wrist for a two-bone arm; side=+1/-1 picks the elbow side. Wrist == T whenever |T-S| <= a+b."""
    d = T - S; L = math.hypot(*d) or 1e-6
    Lc = min(max(L, abs(a - b) + 1e-3), a + b - 1e-3)
    u = d / L
    x = (a * a - b * b + Lc * Lc) / (2 * Lc); h = math.sqrt(max(0.0, a * a - x * x))
    E = S + u * x + np.array((-u[1], u[0])) * h * side
    W = S + u * Lc
    return E, W

# ---------- character definitions ----------
def P(*a): return np.array(a, float)

HANDS = None

class Char:
    pass

def build_other(name, height, sh=((.24, .17), (.78, .17)), neck=(.52, .09), hip=((.36, .62), (.66, .62)), head_k=1.0, leg_w=.8, eyes=None, torso_k=1.0):
    r = sheet(name); heads, rest = r[0], r[1]
    torso, uL, fL, hL, uR, fR, hR, legL, legR = rest
    c = Char(); c.kind = name.replace('rig_', '')
    c.torso = prem(torso[0]); th, tw = c.torso.shape[:2]
    c.heads = [h[0] for h in heads]
    c.arm = [(Bone(uL, .6, .5), Bone(fL, .9, .25), prem(hL[0])), (Bone(uR, .6, .5), Bone(fR, .9, .25), prem(hR[0]))]
    c.leg = [Bone(legL, .5, .1), Bone(legR, .5, .1)]
    legh = c.leg[0].len
    c.hipy = -(legh + legL[0].shape[1] * .15)
    # torso placement: its hip fraction sits on the hip line
    c.tpos = P(-tw / 2, c.hipy - th * hip[0][1])
    at = lambda fx, fy: c.tpos + (tw * fx, th * fy)
    c.sh = [at(*sh[0]), at(*sh[1])]; c.neck = at(*neck); c.hip = [at(*hip[0]), at(*hip[1])]
    c.head_k = head_k; c.leg_w = leg_w
    hh = c.heads[0].shape[0]
    top = c.neck[1] - hh * head_k * .9
    c.unit = height / -top
    c.eyes = eyes
    return c

def view_eyes(w, h, pts):  # eye ellipses measured on a 360x440 preview -> head pixels
    return [(x * w / 360, y * h / 440, rx * w / 360, ry * h / 440) for x, y, rx, ry in pts]

def patch_sleeve(b, upto):  # paint skin pixels in the top part of a sleeve with the cloth colour
    img = (b.img / np.maximum(b.img[..., 3:] / 255, 1e-3)).clip(0, 255).astype(np.uint8)
    hsv = cv2.cvtColor(img[..., :3], cv2.COLOR_BGR2HSV)
    skin = (hsv[..., 0] >= 5) & (hsv[..., 0] < 24) & (hsv[..., 1] > 70) & (hsv[..., 2] > 140) & (b.img[..., 3] > 30)
    skin[int(img.shape[0] * upto):] = False
    cloth = (hsv[..., 0] > 28) & (hsv[..., 0] < 60) & (b.img[..., 3] > 250)
    if skin.any() and cloth.any():
        col = np.median(b.img[cloth][:, :3], axis=0)
        m = cv2.dilate(skin.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        for x in (b.img, b.inner):
            a = x[..., 3][m][:, None] / 255
            x[..., :3][m] = col * a
    return b

EXTRA = dict(granny=('rig_citizens_a', 0, 860), hatman=('rig_citizens_a', 1, 1040), scarfmom=('rig_citizens_b', 0, 1040), worker=('rig_citizens_b', 1, 1080))

@functools.lru_cache(maxsize=None)
def char(name):
    if name in ('khttaf', 'kh_q', 'kh_side'):
        return build_khttaf(name)
    if name == 'nora':
        c = build_other('rig_nora', 640, sh=((.20, .14), (.74, .14)), neck=(.50, .06), hip=((.38, .70), (.64, .70)), head_k=1.0, leg_w=.75)
        E = [((197, 190, 27, 32), (297, 188, 17, 31)), ((197, 188, 27, 32), (297, 186, 17, 31)), ((195, 192, 27, 30), (298, 190, 17, 29)), ((200, 186, 28, 34), (298, 184, 18, 33))]
    elif name == 'mom':
        c = build_other('rig_mom', 1040, sh=((.26, .13), (.74, .13)), neck=(.52, .10), hip=((.36, .62), (.66, .62)), head_k=.86, leg_w=.7)
        c.arm = [(patch_sleeve(u, 1.0), patch_sleeve(f, 1.0), h) for u, f, h in c.arm]
        E = [((233, 172, 28, 17), (312, 170, 18, 17)), None, ((223, 175, 28, 18), (310, 172, 18, 17)), ((212, 165, 29, 27), (305, 163, 18, 26))]
    elif name == 'salem':
        c = build_other('rig_salem', 830, sh=((.17, .13), (.72, .13)), neck=(.49, .05), hip=((.37, .68), (.68, .68)), head_k=.95)
        E = [((200, 230, 25, 35), (285, 225, 16, 33)), ((200, 228, 25, 35), (285, 224, 16, 33)), ((205, 232, 24, 32), (280, 228, 15, 30)), ((192, 226, 26, 37), (282, 222, 16, 35))]
    elif name == 'buhamad':
        c = build_other('rig_buhamad', 1060, sh=((.20, .15), (.76, .15)), neck=(.50, .06), hip=((.36, .66), (.68, .66)), head_k=.95)
        E = None
        raw = [[(152, 177, 47, 49), (243, 170, 29, 48)], [(155, 163, 47, 55), (243, 157, 31, 56)], [(159, 167, 53, 52), (258, 164, 24, 53)], [(153, 149, 55, 71), (240, 147, 37, 69)]]
        c.eyes = [[(x + w / 2, y + h / 2, w / 2, h / 2) for x, y, w, h in r] for r in raw]
        return c
    elif name == 'teacher':
        return build_simple(name, 'rig_teacher_seller', 0, (0, 1, 2, 3, 4, 6, 5, 7, 8), 1080)
    elif name in EXTRA:
        sh, row, h = EXTRA[name]
        return build_simple(name, sh, row, (0, 1, 2, 4, 3, 5, 6, 7, 8), h)
    elif name in ('girl', 'boy'):
        return build_simple(name, 'rig_kids_standing', int(name == 'boy'), range(9), 830)
    else:
        raise KeyError(name)
    c.eyes = [None if e is None else view_eyes(c.heads[i].shape[1], c.heads[i].shape[0], e) for i, e in enumerate(E)]
    return c

def build_simple(kind, sheet_name, row, order, height):  # forearm pieces already carry the hands
    P_ = sheet(sheet_name)[row]
    h1, h2, torso, fL, uL, fR, uR, legL, legR = [P_[k] for k in order]
    c = Char(); c.kind = kind
    c.torso = prem(torso[0]); th, tw = c.torso.shape[:2]
    c.heads = [h1[0], h2[0]]; c.faces = dict(calm=0, happy=0, worried=1, shock=1)
    c.arm = [(Bone(uL, .6, .5), Bone(fL, .8, .25), None), (Bone(uR, .6, .5), Bone(fR, .8, .25), None)]
    c.leg = [Bone(legL, .5, .1), Bone(legR, .5, .1)]
    c.hipy = -(c.leg[0].len + legL[0].shape[1] * .15)
    c.tpos = P(-tw / 2, c.hipy - th * .85)
    at = lambda fx, fy: c.tpos + (tw * fx, th * fy)
    c.sh = [at(.2, .17), at(.8, .17)]; c.neck = at(.5, .08); c.hip = [at(.36, .85), at(.66, .85)]
    c.head_k = 1.1; c.leg_w = .8; c.eyes = [None, None]
    c.unit = height / -(c.neck[1] - h1[0].shape[0] * c.head_k * .9)
    return c

def long_leg(piece, want):  # stretch the trousers only; the shoe keeps its shape
    img = piece[0]; h = img.shape[0]; cut = int(h * .68); extra = int(want - h)
    top = cv2.resize(img[:cut], (img.shape[1], cut + extra), interpolation=cv2.INTER_CUBIC)
    return (np.vstack([top, img[cut:]]), piece[1])

def build_khttaf(name):
    front, q34 = sheet('rig_khttaf_front'), sheet('rig_khttaf_34_side')
    ball, rest = front[0][0], front[1]
    torso, uL, fL, hL, uR, fR, hR, legL, legR = rest
    c = Char(); c.kind = name.replace('rig_', '')
    if name == 'kh_q':
        torso, legL, legR = q34[0][1], q34[0][2], q34[0][3]
        tk = .77
    elif name == 'kh_side':
        torso, legL, legR, uL, fL = q34[1][1], q34[1][2], q34[1][3], q34[1][4], q34[1][5]
        uR, fR = uL, fL
        tk = .77
    else:
        tk = 1.0
    # proportions of khttaf_sheet.png: jacket about 30% of his height, trousers and shoes about 45%
    tk *= .86
    ak = .95 if name != 'khttaf' else 1.05
    t = cv2.resize(torso[0], None, fx=tk, fy=tk, interpolation=cv2.INTER_AREA)
    uL, fL, uR, fR = [(cv2.resize(p[0], None, fx=ak, fy=ak, interpolation=cv2.INTER_AREA), p[1]) for p in (uL, fL, uR, fR)]
    c.torso = prem(t); th, tw = c.torso.shape[:2]
    c.heads = [ball[0]]
    c.arm = [(Bone(uL, .55, .5), Bone(fL, .5, .3), None), (Bone(uR, .55, .5), Bone(fR, .5, .3), None)]
    legL, legR = long_leg(legL, 510), long_leg(legR, 510)
    c.leg = [Bone(legL, .5, .15), Bone(legR, .5, .15)]
    sole = legL[0].shape[0] - c.leg[0].p1[1]  # shoe below the ankle joint
    c.leg_k = 1.0
    c.hipy = -(c.leg[0].len + sole + (9 if name != 'kh_side' else 15))
    hipf = .82
    c.tpos = P(-tw / 2, c.hipy - th * hipf + 10)
    at = lambda fx, fy: c.tpos + (tw * fx, th * fy)
    sh = {'khttaf': ((.17, .30), (.83, .30)), 'kh_q': ((.27, .36), (.78, .33)), 'kh_side': ((.46, .36), (.50, .36))}[name]
    c.sh = [at(*sh[0]), at(*sh[1])]
    c.neck = at(.52 if name != 'kh_side' else .5, .14)
    hx = {'khttaf': .24, 'kh_q': .18, 'kh_side': .06}[name]
    c.hip = [at(.5 - hx, hipf), at(.5 + hx, hipf)]
    c.head_k = 1.08; c.leg_w = .95
    c.unit = 900 / -(c.neck[1] - ball[0].shape[0] * c.head_k * .93)
    c.eyes = None
    return c

def hands():  # KHTTAF hand poses: wrist (cuff) at the bottom, fingers up
    global HANDS
    if HANDS is None:
        names = ['open', 'fist', 'point', 'thumb', 'pencil', 'grip', 'gripside', 'push']
        row = sheet('khttaf_hands')[0]
        assert len(row) == 8, len(row)
        HANDS = {n: prem(p[0]) for n, p in zip(names, row)}
        # a relaxed hand hangs half closed: the curled side view, a little smaller
        HANDS['relax'] = cv2.resize(HANDS['gripside'], None, fx=.9, fy=.9, interpolation=cv2.INTER_AREA)
    return HANDS

HAND_WRIST = {'relax': (.25, .84), 'open': (.5, .95), 'fist': (.5, .93), 'point': (.27, .84), 'thumb': (.4, .92), 'pencil': (.62, .86), 'grip': (.48, .93), 'gripside': (.25, .84), 'push': (.25, .88)}
HAND_ANG = {'relax': 35, 'point': 38, 'thumb': 0, 'gripside': 35, 'push': 25, 'pencil': -30}  # finger direction on the sheet, degrees clockwise from up

# ---------- KHTTAF's face, drawn on the plain ball ----------
@functools.lru_cache(maxsize=1024)
def kh_head(view, eye, wide, slant, lx, ly, mouth, mo):
    o = char('khttaf').heads[0].copy(); h, w = o.shape[:2]
    R = (w - 6) / 2; cx, cy = w / 2 + lx * R / 100, h / 2 + ly * R / 100
    white, red, A = (255, 255, 255, 255), (86, 78, 240, 255), cv2.LINE_AA
    pt = lambda x, y: (int(round(x * 16)), int(round(y * 16)))
    rx, ry = R * .22 * (1 + wide * .01), R * .31 * (1 + wide * .012)
    ex = {'khttaf': ((-.42, 1), (.42, 1)), 'kh_q': ((-.12, 1), (.55, .72)), 'kh_side': ((.46, .8),)}[view]
    for k, (dx, sc) in enumerate(ex):
        x, y = cx + dx * R, cy - .02 * R
        s = -1 if dx < np.mean([e[0] for e in ex]) else 1
        if eye == 'open':
            e = cv2.ellipse2Poly((int(x), int(y)), (int(rx * sc), int(ry)), 0, 0, 360, 5).astype(float)
            if slant:
                e[:, 1] = np.maximum(e[:, 1], y - ry * .35 + (e[:, 0] - x) * s * slant / 100)
            cv2.fillPoly(o, [np.int32(e * 16)], white, A, 4)
        elif eye == 'happy':
            cv2.ellipse(o, pt(x, y + ry * .25), pt(rx * 1.1 * sc, ry * .65), 0, 195, 345, white, max(3, int(R * .11)), A, 4)
        elif eye == 'shut':
            cv2.line(o, (int(x - rx * sc), int(y - ry * .2 * s)), (int(x + rx * sc), int(y + ry * .2 * s)), white, max(3, int(R * .1)), A)
        else:  # blink
            cv2.ellipse(o, pt(x, y), pt(rx * sc, ry * .2), 0, 10, 170, white, max(2, int(R * .07)), A, 4)
    mx = cx + np.mean([e[0] for e in ex]) * R * (1.25 if view == 'kh_side' else 1); my = cy + R * .55
    lw = max(3, int(R * .06))
    if mouth == 'smile':
        cv2.ellipse(o, pt(mx, my - R * .07), pt(R * .17, R * .11), 0, 20, 160, red, lw, A, 4)
    elif mouth == 'sad':
        cv2.ellipse(o, pt(mx, my + R * .07), pt(R * .16, R * .1), 0, 200, 340, red, lw, A, 4)
    elif mouth == 'laugh':
        cv2.ellipse(o, pt(mx, my - R * .05), pt(R * .28, R * .07 + R * .025 * mo), 0, 0, 180, red, -1, A, 4)
    elif mouth == 'o':
        cv2.ellipse(o, pt(mx, my + R * .03), pt(R * .095 + mo * .9, R * .1 + mo * 1.8), 0, 0, 360, red, -1, A, 4)
    else:
        cv2.line(o, (int(mx - R * .12), int(my)), (int(mx + R * .12), int(my)), red, lw, A)
    o[..., 3] = char('khttaf').heads[0][..., 3]
    return prem(o)

@functools.lru_cache(maxsize=256)
def other_head(name, i, blink):
    c = char(name); o = c.heads[i].copy()
    if blink and c.eyes[i]:
        hsv = cv2.cvtColor(o[..., :3], cv2.COLOR_BGR2HSV)
        m = (hsv[..., 0] > 6) & (hsv[..., 0] < 22) & (hsv[..., 1] > 90) & (hsv[..., 2] > 200) & (o[..., 3] > 250)
        skin = np.median(o[m], axis=0).tolist()
        for x, y, rx, ry in c.eyes[i]:
            cv2.ellipse(o, (int(x), int(y)), (int(rx + 3), int(ry + 3)), 0, 0, 360, skin, -1, cv2.LINE_AA)
            cv2.ellipse(o, (int(x), int(y)), (int(rx), max(3, int(ry * .25))), 0, 10, 170, (30, 26, 40, 255), 5, cv2.LINE_AA)
    return prem(o)

FACES = dict(calm=0, happy=1, worried=2, shock=3)

# ---------- posing ----------
def pose(**kw):
    q = dict(x=960.0, g=980.0, s=.68, face=1, view=None, lift=0.0, rot=0.0, lean=0.0, sq=1.0,
             a0=(10, 6), a1=(10, 6),       # (shoulder, elbow) degrees: 0 = hanging, + = away from the body / forward
             r0=None, r1=None,             # world point the hand must reach (overrides the angles)
             e0=None, e1=None,             # elbow side for a reach (+1/-1)
             h0='relax', h1='relax', legs=True, l0=0.0, l1=0.0, sit=0.0,
             head=0.0, hx=0.0, hy=0.0, eye='open', wide=0, slant=0, lx=0.0, ly=0.0, mouth='smile', mo=0,
             expr='calm', expr0=None, mix=1.0, blink=None, shadow=True, tint=(1, 1, 1), rim=None, band=False, seed=0.0)
    q.update(kw)
    return q

def skeleton(name, q):
    """local joint positions: dict with shoulders, elbows, wrists, grips, neck; plus local->world matrix"""
    v = q['view']
    c = char(v or name)
    k = q['s'] * c.unit
    G = M(q['x'], q['g'] - q['lift'], 0, 0, 0, k / math.sqrt(q['sq']) * q['face'], k * q['sq'])
    if q['rot']:
        mid = (0, -450 / c.unit)
        G = G @ M(*mid, *mid, -q['rot'])
    hip = P(0, c.hipy)
    cs, sn = math.cos(math.radians(q['lean'])), math.sin(math.radians(q['lean']))
    R = np.array(((cs, -sn), (sn, cs)))
    sitv = P(0, q['sit'] / c.unit)
    on = lambda p: R @ (p - hip) + hip + sitv
    J = dict(c=c, G=G, R=R, on=on, k=k)
    Gi = np.linalg.inv(G)
    for i in (0, 1):
        S = on(c.sh[i]); up, fore, hand = c.arm[i]
        a, b = up.len, fore.len
        out = -1 if i == 0 else 1
        if q['view'] == 'kh_side' or (c.kind == 'kh_side'):
            out = 1
        hl = (hand.shape[0] * .45) if hand is not None else (105.0 if c.kind.startswith('kh') else 10.0)
        T = q[f'r{i}']
        if T is not None:
            T = (Gi @ (T[0], T[1], 1))[:2]
            u = T - S; u = u / (np.linalg.norm(u) or 1)
            side = q[f'e{i}'] or max((1, -1), key=lambda s_: ik(S, T, a, b, s_)[0][1])  # elbow hangs low
            for _ in range(4):  # aim the wrist so the palm, not the wrist, lands on the target
                E, W = ik(S, T - u * hl * .55, a, b, side)
                u = (W - E) / (np.linalg.norm(W - E) or 1)
        else:
            s1, s2 = q[f'a{i}']
            dirv = lambda d: P(math.sin(math.radians(d)) * out, math.cos(math.radians(d)))
            E = S + dirv(s1) * a; W = E + dirv(s1 + s2) * b
        u = (W - E) / (np.linalg.norm(W - E) or 1)
        J[f'S{i}'], J[f'E{i}'], J[f'W{i}'], J[f'H{i}'] = S, E, W, W + u * hl * .55
    J['neck'] = on(c.neck)
    return J

def world(J, name):
    return (J['G'] @ (*J[name], 1))[:2]

def hand_matrix(c, i, W, E, img, pose_name, wk=1.0, mirrored=False):
    u = (W - E) / (np.linalg.norm(W - E) or 1)
    h, w = img.shape[:2]
    if c.kind.startswith('kh'):
        fx, fy = HAND_WRIST[pose_name]
        ang = math.degrees(math.atan2(u[0], -u[1])) - HAND_ANG.get(pose_name, 0) * (-1 if mirrored else 1)
        return M(*(W - u * 6), w * fx, h * fy, -ang, .66 * wk)
    ang = math.degrees(math.atan2(u[0], u[1]))
    return M(*(W - u * 8), w / 2, h * .10, ang, 1.0 * wk)

def actor(f, C, name, q, only_hand=None):
    J = skeleton(name, q); c = J['c']; G = J['G']; on = J['on']
    is_kh = c.kind.startswith('kh')
    layers = []

    def arm(i):
        up, fore, hand = c.arm[i]
        img = hands()[q[f'h{i}']] if is_kh else hand
        # the hand sheet pieces of the cast point down; mirror the far thumb
        HM = None if img is None else hand_matrix(c, i, J[f'W{i}'], J[f'E{i}'], img, q[f'h{i}'], mirrored=is_kh and i == 0 and q['view'] != 'kh_side')
        if is_kh and (i == 0) and q['view'] != 'kh_side':
            HM = HM @ M(img.shape[1] * HAND_WRIST[q[f'h{i}']][0], 0, img.shape[1] * HAND_WRIST[q[f'h{i}']][0], 0, 0, -1, 1)
        if img is not None:
            layers.append((img, HM, f'hand{i}'))
        layers.append((fore.img, fore.matrix(J[f'E{i}'], J[f'W{i}'], 1.0), 'arm'))
        if q['band'] and i == 1:
            layers.append(('band', (J[f'E{i}'], J[f'W{i}']), 'arm'))
        layers.append((up.img, up.matrix(J[f'S{i}'], J[f'E{i}'], 1.0), 'arm'))
        layers.append(('joint', (fore.inner, fore.matrix(J[f'E{i}'], J[f'W{i}'], 1.0), J[f'E{i}'], (fore.img.shape[1] - 6) * .75), 'arm'))

    view = c.kind
    far, near = (None, None)
    front = view == 'khttaf'
    if q['legs']:
        for i in (1, 0):
            leg = c.leg[i]; H = c.hip[i] + (0, q['sit'] / c.unit)
            ang = math.radians(q[f'l{i}'])
            lk = getattr(c, 'leg_k', 1.0)
            foot = H + P(math.sin(ang), math.cos(ang)) * leg.len * lk
            layers.append((leg.img, leg.matrix(H, foot, c.leg_w, lk), 'leg'))
    if not front:
        arm(1)  # far arm behind the body
    ta = math.radians(q['lean'])
    o = on(c.tpos + (c.torso.shape[1] / 2, c.torso.shape[0] / 2))
    layers.append((c.torso, M(*o, c.torso.shape[1] / 2, c.torso.shape[0] / 2, -q['lean']), 'torso'))
    neck = J['neck'] + (q['hx'] / c.unit, q['hy'] / c.unit)
    tilt = q['lean'] * .4 + q['head']
    blinking = q['blink'] if q['blink'] is not None else (q.get('t') is not None and (q['t'] + q['seed']) % 2.6 < .11)
    if is_kh:
        eye = 'blink' if (blinking and q['eye'] == 'open') else q['eye']
        img = kh_head(view, eye, int(q['wide']), int(q['slant'] / 4) * 4, int(q['lx']), int(q['ly']), q['mouth'], int(q['mo']))
        h, w = img.shape[:2]
        heads = [(img, M(*neck, w / 2, h * .93, -tilt, c.head_k), 'head')]
    else:
        heads = []
        F = getattr(c, 'faces', FACES)
        pairs = [(F[q['expr']], 1.0)]
        if q['expr0'] and q['mix'] < 1:  # cross-fade with a small squash so faces never pop
            pairs = [(F[q['expr0']], 1.0), (F[q['expr']], q['mix'])]
        bump = math.sin(math.pi * clamp(q['mix'])) * .05 if q['expr0'] else 0
        for i, a in pairs:
            img = other_head(view, i, bool(blinking))
            h, w = img.shape[:2]
            neckx = w * .52 if view != 'nora' else w * .52
            necky = h * (.93 if view != 'nora' else .74)
            heads.append((img * a if a < 1 else img, M(*neck, neckx, necky, -tilt, c.head_k * (1 + bump), c.head_k * (1 - bump)), 'head'))
    if front:
        layers += heads; arm(0); arm(1)
    else:
        layers += heads; arm(0)

    if only_hand is not None:  # redraw one hand on top (hand-holding)
        layers = [l for l in layers if l[2] in ('arm', 'hand0', 'hand1')] if only_hand == 'arms' else [l for l in layers if l[2] == f'hand{only_hand}']
    if q['shadow'] and only_hand is None:
        k = clamp(1 - q['lift'] / 420)
        shadow(f, C, q['x'], q['g'] - 2, 200 * q['s'] * (.5 + .5 * k), .45 * k)
    T = []
    for img, A, tag in layers:
        if tag == 'head' and only_hand is None:
            layout.head(bbox(img, C @ G @ A, 0), -.04 if name.startswith('kh') else .08)
        if isinstance(img, str) and img == 'band':
            E, W = A
            P0, P1 = (C @ G @ (*(E + (W - E) * .66), 1))[:2], (C @ G @ (*(E + (W - E) * .9), 1))[:2]
            T.append(('band', (P0, P1, np.linalg.norm((C @ G)[:2, 0]) * c.arm[1][1].img.shape[1] * .42), tag))
        elif isinstance(img, str):
            sub, HM, E, rad = A
            T.append(('joint', (sub, C @ G @ HM, (C @ G @ (*E, 1))[:2], rad * np.linalg.norm((C @ G)[:2, 0])), tag))
        else:
            T.append((img, C @ G @ A, tag))
    boxes = [bbox(img, A, 24) for img, A, _ in T if not isinstance(img, str)]
    if not boxes:
        return J
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    if x1 <= x0 or y1 <= y0:
        return J
    lay = np.zeros((y1 - y0, x1 - x0, 4), np.float32)
    for img, A, tag in T:
        if isinstance(img, str) and img == 'joint':
            sub, A2, E, rad = A
            m = A2[:2].copy(); m[:, 2] -= (x0, y0)
            r = int(rad) + 2
            u0, v0 = max(0, int(E[0] - x0) - r), max(0, int(E[1] - y0) - r)
            u1, v1 = min(lay.shape[1], int(E[0] - x0) + r), min(lay.shape[0], int(E[1] - y0) + r)
            if u1 > u0 and v1 > v0:
                m[:, 2] -= (u0, v0)
                o = cv2.warpAffine(sub, m, (u1 - u0, v1 - v0), flags=cv2.INTER_LINEAR)
                yy, xx = np.mgrid[v0:v1, u0:u1].astype(np.float32)
                o *= np.clip((rad - np.hypot(xx - (E[0] - x0), yy - (E[1] - y0))) / 6, 0, 1)[..., None]
                d = lay[v0:v1, u0:u1]
                d[:] = o + d * (1 - o[..., 3:] / 255)
            continue
        if isinstance(img, str):
            P0, P1, half = A
            v = P1 - P0; v /= np.linalg.norm(v) or 1; n = np.array((-v[1], v[0]))
            o = np.array((x0, y0))
            quad = np.int32([P0 + n * half - o, P1 + n * half - o, P1 - n * half - o, P0 - n * half - o])
            cv2.fillConvexPoly(lay, quad, (48, 36, 30, 255), cv2.LINE_AA)
            cv2.line(lay, tuple(np.int32((P0 + P1) / 2 + n * half - o)), tuple(np.int32((P0 + P1) / 2 - n * half - o)), (255, 240, 90, 255), max(2, int(half * .22)), cv2.LINE_AA)
            continue
        a0, b0, a1, b1 = bbox(img, A)
        a0, b0, a1, b1 = max(a0, x0), max(b0, y0), min(a1, x1), min(b1, y1)
        if a1 <= a0 or b1 <= b0:
            continue
        m = A[:2].copy(); m[:, 2] -= (a0, b0)
        o = cv2.warpAffine(img, m, (a1 - a0, b1 - b0), flags=cv2.INTER_LINEAR)
        d = lay[b0 - y0:b1 - y0, a0 - x0:a1 - x0]
        d[:] = o + d * (1 - o[..., 3:] / 255)
    finish(f, lay, x0, y0, q, q['s'] * C[0, 0], ring=only_hand is None)
    return J

def finish(f, lay, x0, y0, q, sc, ring=True):  # pale outline, scene tint, rim light
    al = lay[..., 3] / 255
    d = f[y0:y0 + lay.shape[0], x0:x0 + lay.shape[1]]
    if ring:
        k = max(3, int(4.5 * sc) | 1)
        glow = cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
        r = np.clip(glow - al, 0, 1)[..., None]
        d[:] = d * (1 - r * .8) + np.float32((245, 238, 232)) * r * .8
    rgb = lay[..., :3] * np.float32(q['tint'])
    if q['rim'] is not None:
        off = int(14 * sc) + 2
        sh = cv2.warpAffine(al, np.float32([[1, 0, -off], [0, 1, off * .6]]), (al.shape[1], al.shape[0]))
        edge = cv2.GaussianBlur(np.clip(al - sh, 0, 1), (0, 0), 2) * al
        rgb = rgb + np.float32(q['rim']) * edge[..., None]
    d[:] = np.clip(d * (1 - al[..., None]) + rgb, 0, 255)

def alive(q, t, seed=0.0, amp=1.0):  # breathing, sway: never a frozen frame
    q['t'] = t; q['seed'] = seed
    q['sq'] *= 1 + .011 * amp * math.sin(TAU * t * .9 + seed)
    q['head'] += 2.6 * amp * math.sin(TAU * t * .43 + seed)
    for i, ph in ((0, 0.0), (1, 1.3)):
        a, b = q[f'a{i}']
        q[f'a{i}'] = (a + 3.2 * amp * math.sin(TAU * t * .6 + seed + ph), b + 4 * amp * math.sin(TAU * t * .5 + seed + ph + .7))
    q['lean'] += 1.1 * amp * math.sin(TAU * t * .37 + seed)
    return q

def reach(J, i):  # furthest the palm of hand i can get from its shoulder, world px
    c = J['c']; up, fore, hand = c.arm[i]
    palm = (hand.shape[0] * .45) if hand is not None else (105.0 if c.kind.startswith('kh') else 10.0)
    return (up.len + fore.len + palm * .55) * J['k']

def clasp(na, qa, nb, qb, drop=60):
    """make two characters hold hands with their facing arms: slides b sideways until both reach one point.
    Returns (P, ha, hb); redraw a's hand afterwards with actor(..., only_hand=ha)."""
    J, K = skeleton(na, qa), skeleton(nb, qb)
    side = 1 if qb['x'] >= qa['x'] else -1
    ha = max((0, 1), key=lambda i: side * world(J, f'S{i}')[0])
    hb = min((0, 1), key=lambda i: side * world(K, f'S{i}')[0])
    Sa, Sb = world(J, f'S{ha}'), world(K, f'S{hb}')
    Ra, Rb = reach(J, ha) * .9, reach(K, hb) * .9
    y = max(Sa[1], Sb[1]) + drop
    y = min(y, Sa[1] + Ra * .85, Sb[1] + Rb * .85)
    dxa = math.sqrt(max(0, Ra * Ra - (y - Sa[1]) ** 2)); dxb = math.sqrt(max(0, Rb * Rb - (y - Sb[1]) ** 2))
    qb['x'] += Sa[0] + side * (dxa + dxb) - Sb[0]
    P = np.array((Sa[0] + side * dxa, y))
    qa[f'r{ha}'] = P; qb[f'r{hb}'] = P
    qa[f'h{ha}'] = 'gripside' if na == 'khttaf' else 'open'
    return P, ha, hb
