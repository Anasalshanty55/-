#!/usr/bin/env python3
"""Shot data of the video: python3 make.py -> ../final.json (full), ../board.json (still frames), beats.md."""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE)
W = json.load(open(P + '/words.json'))['words']
T = lambda i: round(W[i]['t'] * 30)
END = 2706
# ---- helpers: inside a shot, word indexes become local frames
def cam(az=0, d=26, tx=0, tz=0, ty=None, eye=None, push=.94, fov=36, to=None):
    ty = d * .225 if ty is None else ty; eye = ty + d * .12 if eye is None else eye
    def key(f, dist, x, z):
        a = math.radians(az); return {"f": f, "pos": [round(x + math.sin(a) * dist, 2), round(eye, 2), round(z + math.cos(a) * dist, 2)], "target": [x, round(ty, 2), z]}
    return {"fov": fov, "push": push, "key": key, "a": (d, tx, tz), "to": to or (tx, tz)}
def A(ch, x=0, z=0, yaw=0, face='normal', prop=None, acts=(), says=None, path=None, y=None, faces=(), go=False):
    return dict(go=go, ch=ch, x=x, z=z, yaw=yaw, face=face, prop=prop, acts=list(acts), says=says, path=path, y=y, faces=list(faces))
def prop(name, pos, **kw): return dict(type='prop', name=name, pos=pos, **kw)
def burst(pos, at=0, **kw): return dict(type='burst', pos=pos, f0=at, **kw)
def smoke(pos, size=5, color='#5a5058', opacity=.5, **kw): return dict(type='steam', pos=pos, size=size, color=color, opacity=opacity, count=16, rise=9, spread=3, period=70, **kw)
SHOTS = []
SIDES = {51: 'kitchen', 55: 'gate', 58: 'gate', 62: 'colonnade', 64: 'awning', 67: 'colonnade', 69: 'kitchen', 72: 'palms', 75: 'open', 78: 'colonnade', 84: 'awning', 92: 'kitchen', 95: 'awning', 96: 'palms', 101: 'gate', 105: 'open', 113: 'awning', 116: 'palms', 117: 'awning', 119: 'open', 124: 'kitchen', 130: 'colonnade'}   # courtyard backdrop per shot (by first word): the gate only in a few
def S(first, set_, actors, camera, fx=(), params=None, look=None, travel=False, note=''):
    if set_ == 'egCourtyard': params = dict(params or {}, side=SIDES.get(first, 'colonnade'))
    SHOTS.append(dict(first=first, set=set_, actors=actors, cam=camera, fx=list(fx), params=params or {}, travel=travel, note=note,
        look=look or {'egKitchen': 'EG_KITCHEN', 'egCourtyard': 'EG_NOON', 'egPyramid': 'DESERT_SUNSET', 'egNile': 'NILE_NIGHT'}[set_]))

K, KQ, CY, PY, NI = 'egKitchen', 'egKitchen', 'egCourtyard', 'egPyramid', 'egNile'
POT = prop('pot', [2.6, .35, -1.4], scale=1.7)
def army(spots, face='angry', act='ready', yaw=0):
    return [A('guard:%d' % (i % 4), x, z, yaw if not isinstance(yaw, list) else yaw[i], face, 'spearShield' if i % 2 else 'spear', acts=[(-7 * i, act)]) for i, (x, z) in enumerate(spots)]
def windowPair(scrub=True):   # the old cook brushing the crocodile on the bank outside the window
    return [A('oldcook', -2.3, -10.5, 75, 'laugh', 'scrubber' if scrub else None, acts=[(0, 'scrub')]), A('croc', 2.1, -10.2, -70, 'happy')]
KIT = lambda **kw: A('khttaf', **kw)
OPEN_CAM = cam(-14, 25, .8, -.5, push=1)
opening = lambda face, extra=(): [KIT(x=-.3, z=.2, yaw=40, face=face, prop='packet', acts=extra)]
OPEN_CAM = cam(-14, 25, .8, -.5, push=1)

# 1 shock in the first second: guards burst in on both sides
S(0, K, [KIT(x=-.3, z=.2, yaw=40, face='happy', prop='packet', faces=[(12, 'shocked')], acts=[(12, 'panic')]),
    A('guard:0', -8, 2, None, 'angry', 'spear', path=[(0, -7.5, 2.5), (20, -2.6, 1.0)], acts=[(20, 'ready')]), A('guard:2', 8, 2, None, 'angry', 'spear', path=[(0, 7.8, 2.5), (20, 3.3, .6)], acts=[(20, 'ready')])],
    OPEN_CAM, [POT], travel=True, note='صدمة من أول ثانية: حارسين يقتحموا')
S(3, K, [KIT(x=0, z=1, face='shocked', acts=[(0, 'panic')]), *army([(-3.5, -1.6), (3.6, -1.4)], 'angry', yaw=[50, -50])],
    cam(16, 28, 0, -.5), [POT], note='كشف المطبخ')
S(9, K, [KIT(x=-1.7, z=2.4, yaw=150, face='shocked'), *windowPair()], cam(14, 27, -.3, -3), [], params={'fireX': 5}, note='من الشباك: الطباخ والتمساح')
S(13, K, windowPair() , cam(0, 24, -.2, -9.5, ty=4.6, eye=6), [], params={'fire': False}, note='نفس المشهد أقرب من الشباك')
S(18, K, [A('guard:0', 6, 1, None, 'normal', 'spear', says=(21, 25), path=[(0, 6.5, 1.5), (30, 1.7, .4)]), KIT(x=-2, z=.6, yaw=55, face='shocked')], cam(-12, 26), [POT, prop('hat', [3.4, 3.3, 1.2], until=30, show=999)], travel=True, note='الحارس يقرب')
S(21, K, [A('guard:0', 2.2, .4, -82, 'normal', 'spear', says=(21, 25), acts=[(0, 'point')]), KIT(x=-2.4, z=1.2, yaw=130, face='shocked'), *windowPair()], cam(22, 28, 0, -2), [], params={'fireX': 5}, note='يشاور على الشباك')
S(25, K, [A('guard:0', 2.2, .4, -60, 'normal', says=(25, 28), acts=[(0, 'offer')]), KIT(x=-1.6, z=.8, yaw=60, face='sad')], cam(0, 24), [prop('hat', [-1.6, 6.9, .8], from_=[1.2, 3.6, .8], f0=12, f1=30, arc=2.5), POT], note='الطاقية تطير على راسه')
S(28, K, [KIT(x=-.6, z=1, yaw=10, face='happy', prop='hat', says=(30, 36), acts=[(8, 'cheer')]), A('guard:0', 3.3, -1, -30, 'smug', 'spear')], cam(-24, 25, .4), [POT], note='أشطر طباخ')
S(36, K, [KIT(x=0, z=1.4, yaw=-12, face='sad', prop='hat', acts=[(4, 'shrug')])], cam(18, 23), [POT], note='يعترف للكاميرا')
S(41, K, [KIT(x=-.4, z=1, yaw=25, face='happy', prop='hat', acts=[(0, 'offer')])], cam(-6, 22), [prop('packet', [.5, 3.9, 2.9], scale=1.5, rot=[0, .4, 0]), POT], note='الكيس بفخر')
S(43, K, [KIT(x=-.4, z=-.2, yaw=70, face='normal', prop='hat', faces=[(30, 'angry')], acts=[(0, 'crouch')])], cam(8, 23, .8, -.8), [POT], params={'fireSize': .6}, note='المية ما تغليش')
S(47, K, [KIT(x=5, z=1, yaw=None, face='angry', prop='logs', go=True, path=[(0, 3.6, 1.7), (30, -.6, -.6)])], cam(-18, 25, 1.4), [POT, smoke([2.6, 2, -1.4], 2)], params={'fireSize': 1.3}, travel=True, note='يمشي بالحطب')
S(49, K, [KIT(x=-1.2, z=1.2, yaw=60, face='shocked', prop='hat', acts=[(0, 'stir'), (20, 'panic')])], cam(10, 26, .6, -.6), [POT, smoke([2.6, 3, -1.4], 4)], params={'fireSize': 2.2}, note='وزوّدت وزوّدت')
S(51, CY, [A('guard:1', -3.5, 2, 160, 'shocked', 'spearShield', acts=[(0, 'panic')]), A('guard:2', 3.5, 0, -40, 'shocked', 'spear', acts=[(-8, 'point')])], cam(-10, 44, 0, -8, ty=9, eye=13), [smoke([x, 6, -15], 9, '#3c343c', .7) for x in (-7, 0, 6)], note='الدخان يغطي القصر')
S(55, CY, [A('guard:%d' % (i % 4), 0, 0, None, 'angry', 'spearShield' if i % 2 else 'spear', go=True, path=[(0, 11 - i * .6, -7 + i * 2.1), (48, -3 - i * .5 + (i % 3), -6 + i * 2)]) for i in range(7)],
    cam(-28, 36, 0, -1), [smoke([0, 6, -15], 9, '#3c343c', .6)], travel=True, note='الجيش يفتكرها حرب')
S(58, CY, [A('pharaoh', 0, 0, None, 'sad', acts=[(30, 'cough')], path=[(0, 0, -11), (30, 0, 1)]), A('guard:1', -3.6, -4, 0, 'shocked', 'spearShield', acts=[(0, 'cough')]), A('guard:3', 3.7, -5, 0, 'sad', 'spearShield', acts=[(-9, 'cough')])],
    cam(-8, 28, 0, -1), [smoke([0, 2, -9], 6, '#6a6066', .55)], travel=True, note='الفرعون يكح')
S(62, CY, [A('pharaoh', 1.2, 0, -28, 'angry', says=(62, 64), acts=[(0, 'point')]), KIT(x=-2.6, z=2, yaw=65, face='shocked', prop='hat')], cam(22, 25, -.3, .6, eye=2.4), [smoke([4, 1, -8], 4)], note='فين غدايا')
S(64, CY, [KIT(x=-1.6, z=1, yaw=55, face='cool', prop='hat', says=(66, 67), acts=[(10, 'point')]), A('pharaoh', 2.4, 0, -50, 'shocked')], cam(-20, 25, .2), [], note='اقعد')
S(67, CY, [KIT(x=-.8, z=1.6, yaw=25, face='cool', prop='hat', says=(67, 69), acts=[(0, 'offer')]), A('pharaoh', 2.4, -2.4, -20, 'normal')], cam(8, 25), [prop('packet', [.1, 3.9, 3.4], scale=1.4)], note='تلات دقايق')
S(69, CY, [KIT(x=-2.2, z=1, yaw=70, face='angry', prop='hat', says=(69, 72), acts=[(0, 'point')]), A('pharaoh', 2, 1, -70, 'sad', acts=[(14, 'shrug')])], cam(0, 26), [prop('pot', [0, .05, -.6], scale=1.6), smoke([0, 1.3, -.6], .5, '#ffffff', .4)], note='ما تلمسش')
S(72, CY, [A('pharaoh', -1.8, .5, 70, 'shocked'), A('vizier', 2.2, 0, -60, 'smug'), KIT(x=-1, z=-5, face='normal', prop='hat')], cam(14, 29, .2, -1), [], note='يبص للوزير')
S(75, CY, [A('pharaoh', -.6, 1, 20, 'sad', acts=[(8, 'sit')]), A('vizier', 3.2, -2, -30, 'shocked'), KIT(x=-3.6, z=-1.6, yaw=40, face='cool', prop='hat')], cam(-16, 27), [burst([-.6, .3, 1], 20, color='#d8c090')], note='يقعد على الأرض')
S(78, CY, [A('pharaoh', -1.4, .6, 15, 'shocked', acts=[(-60, 'sit')]), A('vizier', 1.6, .2, -55, 'shocked', says=(80, 84), acts=[(0, 'whisper', -1)])], cam(12, 25, 0, 0, ty=4.4), [], note='الوزير يوشوش')
S(84, CY, [KIT(x=-.8, z=3, yaw=15, face='normal', prop='hat', faces=[(40, 'sad')], acts=[(0, 'read')]), A('pharaoh', 2.4, -3, -15, 'normal', acts=[(-60, 'sit')]), A('vizier', -3.8, -4, 25, 'smug'), *army([(-1, -8), (4.6, -7)], 'normal')],
    cam(-12, 27, 0, 0), [prop('packet', [-.4, 3.5, 4.8], scale=1.1, rot=[-.5, .2, 0])], note='يقرا ورا الكيس')
S(92, CY, [KIT(x=0, z=2, yaw=10, face='happy', prop='hat', acts=[(0, 'offer')]), A('pharaoh', 3, -2.6, -30, 'happy', acts=[(-60, 'sit')])], cam(16, 24, .5, .5), [prop('sachet', [.3, 3.8, 3.9], scale=2), burst([.3, 4.3, 3.9], 14, size=.35)], note='يفتح البهارات')
S(95, CY, [KIT(x=-.4, z=2, yaw=60, face='shocked', prop='hat', faces=[(16, 'happy')], acts=[(-8, 'sneeze')]), A('pharaoh', 3.4, .5, -70, 'shocked', acts=[(-60, 'sit')])], cam(-4, 27, .8, 1), [burst([1.6, 5, 2.4], 10, size=.6), burst([3, 4, 1], 14, size=.45)], note='العطسة')
S(96, CY, [KIT(x=-2.4, z=2, yaw=62, face='shocked', prop='hat', acts=[(0, 'point')])], cam(-6, 36, 0, -5, ty=8, eye=9), [prop('sachet', [2.6, 3.5, -15], from_=[-1.2, 4.5, 1], f0=2, f1=40, arc=3.6, spin=12.566, scale=4)], travel=True, note='الكيس يطير من فوق السور')
S(101, CY, [A('pharaohOrange', 0, .5, 10, 'shocked', acts=[]), KIT(x=-3.4, z=-2, yaw=40, face='shocked', prop='hat'), A('vizier', 3.4, -2, -30, 'shocked')], cam(12, 27), [burst([0, 3, -1.5], 0, size=.6), smoke([0, .2, .5], 1.6, '#ff9a20', .35)], note='كله برتقالي')
S(105, CY, [A('pharaohOrange', 0, .8, -8, 'angry', faces=[(0, 'shocked'), (24, 'angry')], acts=[(10, 'shrug')])], cam(-18, 23, 0, .8), [burst([0, 6.5, -1], 0, size=.35)], note='من تاجه لرجليه')
S(109, CY, [KIT(x=0, z=0, face='shocked', prop='hat'), *[A('guard:%d' % (k % 4), round(x, 1), round(z, 1), round(math.degrees(math.atan2(-x, -z))), 'angry', 'spear', acts=[(-5 * k, 'ready')]) for k, (x, z) in
    enumerate([(6.4 * math.sin(math.radians(g)), 6.4 * math.cos(math.radians(g))) for g in (62, 100, 138, 180, 222, 260, 298)])]],
    cam(0, 29, 0, 0, ty=4.6, eye=15), [dict(type='spearRing', pos=[0, 3.5, 0], count=26)], params={'side': 'colonnade'}, note='مية رمح')
S(113, CY, [A('pharaohOrange', .8, .6, -82, 'normal', acts=[(0, 'lick', 1)]), KIT(x=-3.2, z=-2.4, yaw=55, face='shocked', prop='hat'), A('vizier', 3.6, -3, -20, 'shocked')], cam(0, 24, -.2, 0, push=1), [], travel=True, note='اللحسة الأولى من الجنب')
S(116, CY, [A('pharaohOrange', .2, .8, -35, 'smug', faces=[(0, 'normal'), (14, 'happy')]), KIT(x=-3, z=-1, yaw=45, face='shocked', prop='hat'), *army([(3.6, -3)], 'shocked')], cam(18, 25), [], note='سكتة')
S(117, CY, [A('pharaohOrange', -.8, .6, 82, 'normal', acts=[(0, 'lick', -1)]), KIT(x=3.2, z=-2.4, yaw=-55, face='shocked', prop='hat'), *army([(-3.8, -3)], 'shocked')], cam(0, 24, .2, 0, push=1), [], travel=True, note='التانية')
S(119, CY, [A('pharaohOrange', .8, .6, -20, 'happy', says=(119, 124), acts=[(0, 'cheer')]), KIT(x=-2.8, z=1.4, yaw=55, face='shocked', prop='hat'), A('vizier', 3.8, -3, -25, 'happy')], cam(-22, 28, 0, 0, eye=3), [], note='مية طبق')
S(124, CY, [KIT(x=0, z=2, yaw=8, face='sad', prop='hat', acts=[(0, 'shrug')]), A('pharaohOrange', -2.6, -3, 25, 'angry'), *army([(3, -4)])], cam(10, 25, 0, .5), [prop('sachet', [1.8, .25, 3.2], rot=[-1.5, 0, .5], scale=1.6), prop('pot', [-1.8, .05, 3.2], scale=1.3)], note='ولا ذرة')
def chase(n=5, frames=60):
    out = [A('khttaf', 0, 0, None, 'shocked', 'hat', go=True, path=[(0, 2.4, 1.6), (frames, -10.6, 3)])]
    for k in range(n):
        x, z = 6.0 + k * 1.3, [-1.8, 2.4, -.2, -3.2, 1.0][k]
        out.append(A('guard:%d' % (k % 4), 0, 0, None, 'angry', 'spearShield' if k % 2 else 'spear', go=True, path=[(0, x, z), (frames, x - 13, z + 1.2)]))
    return out
S(130, CY, chase(), cam(8, 41, 5.0, .6, ty=6.2, eye=12, to=(-3.2, 1.4), push=1.0), [burst([2, .3, 1], 8, color='#d8c090', size=.35), burst([-3, .3, 2], 30, color='#d8c090', size=.35)], travel=True, note='المطاردة من الجنب')
S(135, PY, [A('khttaf', 0, 0, None, 'shocked', 'hat', go=True, path=[(0, 15, -7.5, 3.1), (48, 4.2, -7.5, 9.2)])], cam(14, 42, 9, -7.5, ty=11.5, eye=15, to=(5, -7.5)), [], travel=True, note='يطلع الهرم')
S(141, PY, [A('khttaf', 1.4, -7.5, 30, 'shocked', 'hat', y=9.6, acts=[(0, 'crouch')]), A('pharaohOrange', -1.5, 5, 108, 'angry', says=(143, 144), acts=[(0, 'point', -1)]), *army([(-5, 2), (-4, -1), (-7, 3)], yaw=[125, 130, 115])],
    cam(40, 46, -2, -1, ty=8, eye=10), [], note='شوفوه')
S(145, PY, [A('khttaf', 1, -7.2, 138, 'sad', 'hat', y=9.6, acts=[(0, 'panic')]), *[A('guard:%d' % (i % 4), x, z, None, 'angry', 'spear', go=True, path=[(0, x * 1.6, z + 7), (80, x, z)]) for i, (x, z) in enumerate([(-6, 3), (-2, 5), (3, 4), (7, 6), (0, 9)])], A('pharaohOrange', -4, 8, 175, 'angry', acts=[(0, 'point')])],
    cam(172, 38, 1, -1, ty=10.5, eye=25, push=.96), [], travel=True, note='من فوق: الجيش تحت')
S(150, NI, [A('khttaf', 0, 0, None, 'normal', 'hat', go=True, path=[(0, -7, -2), (58, -.4, 2.0)])], cam(10, 28, -1.6, 0, to=(-.8, .4)), [], travel=True, note='يتسحب على النيل')
S(154, NI, [KIT(x=-2.4, z=1, yaw=70, face='happy', says=(157, 159), acts=[(0, 'offer')]), A('oldcook', 2.3, 1, -70, 'shocked', 'scrubber')], cam(-8, 26), [prop('hat', [-.2, 3.0, 1.4], scale=1)], note='خد الطاقية')
S(159, NI, [KIT(x=-2.4, z=1, yaw=60, face='happy', says=(159, 161), acts=[(0, 'offer')]), A('oldcook', 2.3, 1, -60, 'happy', acts=[(0, 'offer')])], cam(12, 25), [prop('toothbrush', [-.5, 1.3, 2.8], from_=[1.2, 1.3, 2.8], f0=4, f1=20, arc=1, rot=[0, 0, -1.2]), prop('hat', [1.2, 2.8, 2], scale=.9)], note='وهات الفرشة')
S(161, NI, [A('oldcook', 0, 0, None, 'laugh', 'hat', says=(164, 165), go=True, path=[(0, 2, 1), (14, 2, 1), (54, 6.5, 3)]), KIT(x=-1, z=-2.5, yaw=20, face='happy', prop='scrubber')], cam(0, 28, -.5, .5), [], travel=True, note='لبسها ويا فكيك')
NILEPAIR = lambda kface, cface, ks=(0, 'scrub'), cacts=(): [KIT(x=-2.7, z=.6, yaw=82, face=kface, prop='scrubber', acts=[ks]), A('croc', 2.4, .4, -68, cface, acts=list(cacts))]
S(165, NI, NILEPAIR('happy', 'happy'), cam(-6, 25, -.1, .5), [burst([0, 3, 1.6], 0, color='#e8f6ff', size=.25), burst([.2, 2.8, 1.8], 30, color='#e8f6ff', size=.25)], note='يغسّل ورايق')
S(170, NI, NILEPAIR('shocked', 'shocked', (0, 'crouch')), cam(14, 24, 0, .5), [], note='بين سنان التمساح')
S(176, NI, [KIT(x=-2.7, z=.6, yaw=60, face='shocked', acts=[(0, 'point')]), A('croc', 2.4, .4, -55, 'shocked', 'sachet')], cam(-6, 21, -.5, .5), [], note='كيس البهارات')
S(178, NI, [A('croc', 1, .6, -62, 'normal', acts=[(0, 'lick', 1)]), KIT(x=-2.5, z=-1.6, yaw=55, face='shocked')], cam(0, 20.5, -.5, 0, push=1), [], travel=True, note='التمساح يلحس بنفس زاوية الفرعون')
S(181, NI, [A('croc', -1, .6, 62, 'normal', acts=[(0, 'lick', -1)]), KIT(x=2.5, z=-1.6, yaw=-55, face='shocked')], cam(0, 20.5, .5, 0, push=1), [], travel=True, note='ولحس التانية')
S(183, NI, [A('croc', 1.8, .4, -60, 'smug', acts=[(0, 'none')], path=[(0, 3.2, .2), (30, 1.4, .8)]), KIT(x=-2.6, z=1.6, yaw=70, face='shocked')], cam(8, 26), [prop('pot', [-1.2, .05, 2.4], from_=[1, .05, 2], f0=0, f1=30, scale=1.6)], travel=True, note='يزق الحلة الفاضية')
S(187, K, [KIT(x=0, z=1.6, yaw=0, face='normal', says=(187, 192), acts=[(20, 'shrug')])], cam(12, 24), [POT], note='يكلم المشاهد')
S(192, K, opening('happy'), OPEN_CAM, [POT], note='نفس تكوين البداية للتكرار')

# ---- phrases on screen: words as spoken, grouped, one style per kind of moment
CUTS = [3, 9, 13, 18, 21, 25, 28, 30, 36, 41, 43, 47, 49, 51, 55, 58, 62, 64, 66, 67, 69, 72, 75, 78, 80, 84, 88, 92, 95, 96, 101, 105, 109, 113, 116, 117, 119, 122, 124, 130, 132, 135, 141, 143, 145, 150, 154, 157, 159, 161, 163, 165, 170, 176, 178, 181, 183, 187, 192, 194]
def style(i):
    if 62 <= i < 64 or 143 <= i < 145 or i in (119, 120, 121): return 'shout'
    if 80 <= i < 84: return 'whisper'
    if 92 <= i < 109: return 'spice'
    if 150 <= i < 187: return 'night'
    if 51 <= i < 58 or 130 <= i < 135 or 109 <= i < 113: return 'ribbon'
    if 18 <= i < 28 or 58 <= i < 92: return 'papyrus'
    return 'pop'
starts = [0] + CUTS + [len(W)]
PHRASES = [{"from": max(0, T(a) - 2), "to": T(b) - 2 if b < len(W) else END, "style": style(a), "words": [{"w": W[i]['w'], "f": T(i)} for i in range(a, b)]} for a, b in zip(starts, starts[1:])]

shots, board, beats = [], [], []
bounds = [max(0, T(s['first']) - 3) for s in SHOTS] + [END]
for n, s in enumerate(SHOTS):
    f0, f1 = bounds[n], bounds[n + 1]; L = f1 - f0
    nxt = SHOTS[n + 1]['first'] if n + 1 < len(SHOTS) else len(W)
    actors = []
    for a in s['actors']:
        o = {"character": "rig:" + a['ch'], "pos": [a['x'], a['z']], "faces": [{"f": 0, "v": a['face']}] + [{"f": f, "v": v} for f, v in a['faces']]}
        if a['yaw'] is not None and not a['path']: o['yaw'] = round(a['yaw'])
        if a['prop']: o['prop'] = a['prop']
        if a['y'] is not None: o['y'] = a['y']
        if a['acts']: o['acts'] = [dict(f=x[0], v=x[1], **({"dir": x[2]} if len(x) > 2 else {})) for x in a['acts']]
        if a['says']: o['talk'] = [[T(i) - f0, max(T(i) - f0 + 4, round(W[i]['end'] * 30) - f0)] for i in range(*a['says']) if f0 - 2 <= T(i) < f1]
        if a['path']:
            last = a['path'][-1][0]; k = min(1, (L - 1) / last) if last else 1   # stretch or squeeze the walk into the shot
            o['path'] = [dict(f=round(p[0] * (k if p[0] > L - 1 or last > L - 1 else 1)), pos=[p[1], p[2]], **({"y": p[3]} if len(p) > 3 else {})) for p in a['path']]
            if a['go']: o['path'] = [dict(q, f=round(p[0] * L * 1.3 / last)) for q, p in zip(o['path'], a['path'])]   # still moving at the cut
            o['pos'] = o['path'][0]['pos']
            o['clips'] = [{"clip": "walk" if a['ch'] == 'pharaoh' or n in (4, 11) or s['first'] == 150 else "runLeaning", "at": 0}]
        actors.append(o)
    c = s['cam']; d, tx, tz = c['a']
    keys = [c['key'](0, d, tx, tz), c['key'](max(1, L - 1), d * c['push'], *c['to'])]
    fx = []
    for v in s['fx']:
        v = dict(v)
        if 'from_' in v: v['from'] = v.pop('from_')
        fx.append(v)
    shot = {"id": "s%02d" % (n + 1), "frames": L, "set": s['set'], "setParams": s['params'], "look": s['look'], "actors": actors,
            "camera": {"fov": c['fov'], "keys": keys}, "shadow": {"focus": [tx, 0, tz], "extent": 30 if s['set'] != K else 18}, "vfx": fx, "motionBlur": "off"}
    shots.append(shot)
    marks = [('a', .15), ('b', .55), ('c', .85)] if s['travel'] else [('b', .55)]
    for tag, u in marks: board.append((n + 1, tag, f0, int(L * u), shot))
    line = ' '.join(W[i]['w'] for i in range(s['first'], nxt))
    beats.append((n + 1, f0 / 30, L / 30, s['set'][2:], line, s['note']))

json.dump({"shots": {"fps": 30, "width": 1080, "height": 1920, "shots": shots}, "captions": [], "story": PHRASES, "audio": "audio/pharaoh.wav"}, open(P + '/final.json', 'w'), ensure_ascii=False)
# still frames: one 1-frame shot per mark; its captions are the ones on screen at that moment of the film
bshots, bstory = [], []
for i, (n, tag, f0, local, shot) in enumerate(board):
    bshots.append(dict(shot, id='%s%s' % (shot['id'], tag), frames=1, startAt=local))
    g = f0 + local
    for p in PHRASES:
        if p['from'] <= g < p['to']:
            bstory.append({"from": i, "to": i + 1, "style": p['style'], "words": [{"w": w['w'], "f": i - 20} for w in p['words']]})
json.dump({"shots": {"fps": 30, "width": 1080, "height": 1920, "shots": bshots}, "captions": [], "story": bstory, "still": True}, open(P + '/board.json', 'w'), ensure_ascii=False)
json.dump([dict(n=n, tag=t) for n, t, *_ in board], open(HERE + '/board-index.json', 'w'))
open(HERE + '/beats.md', 'w').write('# beats\n\n| # | t (s) | len (s) | set | line | action |\n|---|---|---|---|---|---|\n' + ''.join('| %d | %.2f | %.2f | %s | %s | %s |\n' % b for b in beats))
json.dump(beats, open(HERE + '/beats.json', 'w'), ensure_ascii=False)
assert ' '.join(w['w'] for p in PHRASES for w in p['words']) == ' '.join(w['w'] for w in W), 'captions must be the script'
assert all(s['frames'] > 8 for s in shots) and sum(s['frames'] for s in shots) == END
print(len(shots), 'shots', len(board), 'stills', 'shortest', min(s['frames'] for s in shots))
