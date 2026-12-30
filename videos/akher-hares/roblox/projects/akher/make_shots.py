# words.json -> shots.json (Final props), sounds.json. Run from the studio root.
import json, re
P = "projects/akher/"
W = json.load(open(P + "words.json", encoding="utf-8")); CAST = json.load(open(P + "cast.json", encoding="utf-8"))
lines = [l for l in open(P + "script.txt", encoding="utf-8").read().split("\n") if l.strip()]
L, i = [], 0
for l in lines:
    k = len([w for w in l.split() if re.sub(r"\W", "", w)]); L.append(W["words"][i:i + k]); i += k
END = round(W["speech_end"] + 2.0, 2); FPS = 30
ls = lambda n: max(0.0, L[n - 1][0]["t"] - 0.12) if n > 1 else 0.0       # start of script line n
def wt(n, sub=None, j=0):                                                # time of a word in line n
    if sub is None: return L[n - 1][j]["t"]
    return next(w["t"] for w in L[n - 1] if sub in w["w"])

shots, sounds = [], []
def snd(t, type, gain=0, dur=None):
    s = {"t": round(t, 3), "type": type, "gain": gain}
    if dur: s["dur"] = dur
    sounds.append(s)

def K(*a): return [{"clip": c, "at": int(f)} for f, c in a]
def F(*a): return [{"f": int(f), "v": v} for f, v in a]
def hero(x=0, z=0, yaw=0, clips=None, faces="angryTalk", **kw):
    return {"character": "khttaf", "pos": [x, z], "yaw": yaw, "clips": clips or K((0, "breathe")), "faces": F((0, faces)) if isinstance(faces, str) else faces, **{k: v for k, v in kw.items() if v is not None}}
def boy(x=0, z=0, yaw=0, clips=None, faces="nervous", **kw):
    return {"character": "boy", "pos": [x, z], "yaw": yaw, "clips": clips or K((0, "breathe")), "faces": F((0, faces)) if isinstance(faces, str) else faces, **kw}
def talk(n, t0, j0=0, j1=99): return [[round((w["t"] - t0) * 30), round((w["end"] - t0) * 30)] for w in L[n - 1][j0:j1]]

def cam(pos, tgt, push=0.9, to=None, ttg=None, fov=55, shake=None, frames=0):
    to = to or [tgt[k] + (pos[k] - tgt[k]) * push for k in range(3)]
    c = {"fov": fov, "keys": [{"f": 0, "pos": pos, "target": tgt}, {"f": frames - 1, "pos": to, "target": ttg or tgt, "ease": "sine"}]}
    if shake: c["shake"] = [{"f0": int(a), "f1": int(a) + 12, "ampDeg": [b, b], "mode": "random", "decay": 0.85} for a, b in shake]
    return c

def shot(t0, t1, set, look, actors, vfx=(), c=None, sp=None, focus=(0, 2, 0), extent=18):
    f0, f1 = round(t0 * FPS), round(t1 * FPS); n = f1 - f0
    pos, tgt = c[0], c[1]
    s = {"id": f"s{len(shots) + 1:02d}", "frames": n, "set": set, "look": look, "actors": actors, "vfx": list(vfx),
         "camera": cam(pos, tgt, frames=n, **(c[2] if len(c) > 2 else {})), "motionBlur": "off", "shadow": {"focus": list(focus), "extent": extent}}
    if sp: s["setParams"] = sp
    assert abs(t0 * FPS - sum(x["frames"] for x in shots)) <= 1, ("gap", s["id"], t0)
    shots.append(s)

WALL = ([0, 12.5, 25], [0, 2.6, -6])
army = lambda **kw: {"type": "army", "cols": 11, "rows": 13, "at": [0, -14, -50], **kw}
real = lambda **kw: army(**{"rows": 9, "coat": "#8a2830", "trim": "#e0a83a", **kw})
def T(t, t0): return round((t - t0) * FPS)
def PK(*k): return [{"f": int(f), "pos": [x, z]} for f, x, z in k]          # actor path keys
def walk(cl, gait, path, x=0, z=0, faces="angryTalk", **kw):               # a travelling hero: heading comes from the path
    a = hero(x, z, 0, cl, faces, gait=gait, path=path, **kw); del a["yaw"]; return a
def rowz(z, y=0, n=2): return [[sx * (2.8 * (i + 1)), y, z - 0.4 * (i % 2)] for i in range(n) for sx in (-1, 1)]
def N(a, b): return round(b * FPS) - round(a * FPS)

# 1 the fireball throws him off his feet
a, b = ls(1), ls(2); hit = 34
shot(a, b, "ak_wall", "AK_DARKDAY", [hero(-2.8, 0.5, -70, K((0, "breathe"), (hit, "thrown")), F((0, "angryTalk"), (hit - 16, "scream"), (hit + 26, "hollowShock")),
      path=PK((hit, -2.8, 0.5), (hit + 20, -0.2, 1.2)), lifts=[[hit, 0], [hit + 9, 4.6], [hit + 15, 3.4], [hit + 20, 0]], blink=False)],
     [{"type": "fireball", "from": [-9, 11, -22], "to": [-5.6, 1.6, -3.0], "hit": hit, "r": 2.7}, army(march=0.04)],
     ([0, 10.5, 24], [0, 2.6, -3], {"shake": [(hit, 2.4)]}))
snd(a, "whoosh_air", -10); snd(a + hit / 30, "hit", 2); snd(a + hit / 30, "fire", -6, 2.0); snd(a + (hit + 20) / 30, "hit", -2)
# 2 he gets up and sees the army
a, b = ls(2), ls(3)
shot(a, b, "ak_wall", "AK_DARKDAY", [hero(1.6, 1.2, -90, K((0, "getUp")), F((0, "hollowShock")), yaws=[[0, -90], [40, -90], [56, -165]])], [army(march=0.14)],
     ([3, 9, 23], [1, 2.5, -4], {"to": [2, 17, 23], "ttg": [0, -5, -34]}))
snd(a, "riser_fear", -4)
# 3 the army fled: the gate stands open over dropped gear
a, b = ls(3), ls(4); g = T(wt(3, "ولا"), a)
shot(a, b, "ak_gate", "AK_DARKDAY", [walk(K((0, "breathe"), (64, "lookBack")), "walk", PK((0, 4.5, 7), (64, 0.5, 1)), 4.5, 7, F((0, "worried"), (g, "hollowShock"), (g + 60, "deadpan")))],
     [{"type": "litter", "area": [15, -8, 8], "n": 36}, {"type": "puffs", "at": [0, 0.5, -19], "size": [6, 3], "n": 16, "from": -40, "opacity": 0.45, "r": 1.0, "drift": -0.03}],
     ([0, 12, 27], [0, 2.5, -3]), sp={"breakAt": -200})
snd(wt(3, "ولا"), "pop_b"); snd(a, "whoosh_air", -6)
# 4 build an army
a, b = ls(4), ls(5)
shot(a, b, "ak_armory", "AK_IN", [hero(0, 0, 0, K((0, "breathe"), (T(wt(4, "سو"), a), "pointUp"), (T(wt(4, "سو"), a) + 1, "hop")), F((0, "deadpan"), (T(wt(4, "سو"), a), "smug")))],
     [], ([0, 8, 22], [0, 3.6, -4]))
snd(wt(4, "سو"), "bell_pop")
# 5 armour goes on, then the ropes are tied
a, b = ls(5), ls(6); ar, ro = T(wt(5, "تلبس"), a) + 4, T(wt(5, "وتربط"), a)
shot(a, b, "ak_armory", "AK_IN", [hero(0, 2.2, 180, K((0, "work"), (ro, "hold"), (T(wt(5, "وتسحب"), a), "pull")), "smug")],
     [{"type": "scarecrows", "list": [[-4.2, 0, -3.5], [0, 0, -6], [4.2, 0, -3.5]], "armorAt": ar, "ropeAt": ro, "hand": [0, 3.3, 0.6], "pulls": [T(wt(5, "وتسحب"), a) + 6, T(wt(5, "محرك"), a), T(wt(5, "العرايس"), a)]}],
     ([9, 11, 20], [-0.3, 3, -2.5]))
snd(a + .2, "pop", -2); snd(a + .4, "pop_b", -2); snd(a + .6, "pop_c", -2); snd(wt(5, "وتربط"), "whoosh_quick")
# 6 run between the two towers, then drum
a, b = ls(6), ls(7); m = wt(6, "وتدق") - 0.12
shot(a, m, "ak_wall", "AK_DAY", [walk(K((0, "breathe")), "run", PK((0, -6.5, 2), (N(a, m), 5.5, 2)), -6.5, 2)],
     [army(), {"type": "towers", "list": [[-9.5, -3], [9.5, -3]]}], ([-3, 10, 24], [-2.5, 3, -1], {"to": [2.5, 10, 24], "ttg": [2, 3, -1]}))
snd(a, "whoosh_quick"); snd(a + 0.4, "whoosh_short", -4)
shot(m, b, "ak_tower", "AK_DAY", [hero(0, -0.5, 0, K((0, "drum")), "grittedAngry")], [{"type": "drums", "list": [[-2.9, 0, 1], [2.9, 0, 1]]}], ([0, 9, 23], [0, 2.8, -2]))
for k in range(6): snd(m + k * 0.33, "hit", -4)
# 7 the enemy halts and counts; then what they see on the wall
a, b = ls(7), ls(8); m = wt(7, "هذا") - 0.12; st = T(wt(7, "يوقف"), a)
shot(a, m, "ak_field", "AK_DAY", [], [{"type": "army", "cols": 5, "rows": 7, "at": [0, 0, -6], "march": 0.2, "stopAt": st, "shadow": True, "turn": [[st + 14, -35], [st + 30, 5], [st + 46, 35]]}],
     ([17, 10, 17], [0, 2.5, -9], {"to": [9, 9, 21]}), sp={"castle": True})
shot(m, b, "ak_rampart", "AK_DAY", [], [{"type": "scarecrows", "list": [[x, 9, -12] for x in (-8.4, -4.2, 0, 4.2, 8.4)], "pulls": [8]}, {"type": "army", "cols": 6, "rows": 2, "at": [0, 0, 8], "face": 180}],
     ([0, 13, 32], [0, 8, -10]))
snd(wt(7, "يوقف"), "click"); snd(wt(7, "هذا"), "riser_fear", -6)
# 8 every head turns together
a, b = ls(8), ls(9); t = T(wt(8, "كلهم"), a)
shot(a, b, "ak_field", "AK_DARKDAY", [], [{"type": "army", "cols": 4, "rows": 6, "dx": 3.9, "dz": 5, "at": [0, 0, -4], "shadow": True, "turn": [[t, 45], [t + 20, -45], [t + 42, 0]]}],
     ([-13, 12, 19], [0, 2.6, -10], {"to": [11, 11, 18]}))
for k, d in enumerate((0, 20, 42)): snd(a + (t + d) / 30, "click", 3)
# 9 wind takes a helmet
a, b = ls(9), ls(10); g = T(wt(9, "وطارت"), a)
shot(a, b, "ak_wall", "AK_BLUE", [hero(3.6, 1.5, -40, K((0, "breathe")), F((0, "smug"), (g, "hollowShock")))],
     [army(), {"type": "scarecrows", "list": [[-3.4, 0, -2.5], [0, 0, -3.5]], "blow": [0, g]}, {"type": "puffs", "streak": True, "at": [0, 2, -2], "size": [30, 9], "n": 26, "color": "#ffffff", "from": 0, "opacity": 0.55}],
     ([-6, 10, 22], [0, 3.4, -3]))
snd(a, "whoosh_air", 2); snd(wt(9, "وطارت"), "pop")
# 10 exposed
a, b = ls(10), ls(11)
shot(a, b, "ak_wall", "AK_BLUE", [hero(0, 1, 0, K((0, "shield"), (10, "shake")), "scream")], [army(), {"type": "scarecrows", "list": [[-4.2, 0, -3], [4.2, 0, -3]]}],
     ([0, 8.5, 21], [0, 3, -3], {"shake": [(0, 0.8)]}))
snd(a, "hit", 2); snd(a, "transition")
# 11 ladders rise; catapults swing round and the army advances
a, b = ls(11), ls(12); m = wt(11, "ودارت") - 0.1
shot(a, m, "ak_wall", "AK_DARKDAY", [hero(5.6, 3.5, -150, K((0, "breathe")), "worried")], [army(march=0.2), {"type": "ladders", "list": [-4.4, -0.8, 2.8], "rise": -4}], ([11, 14, 17], [-1, 2, -8]))
snd(a, "whoosh_short")
shot(m, b, "ak_field", "AK_DARKDAY", [], [{"type": "catapults", "list": [[-4.6, 0, -5], [4.8, 0, -12]], "face": 1.6, "turnBy": -1.6, "spinAt": 0, "roll": 0.035},
     {"type": "army", "cols": 6, "rows": 6, "dx": 3.8, "at": [0, 0, -20], "march": 0.17}], ([10, 12, 20], [0, 2, -12]))
snd(m, "whoosh_air", -3)
for k in range(4): snd(wt(11, "وكلهم") + k * 0.4, "hit", -6)
# 12 cut the rope, hang from the chain and slide; then kick the ladders one by one
a, b = ls(12), ls(13); m = wt(12, "وترفس") - 0.1; s0 = T(wt(12, "وتتزحلق"), a) - 2; e = N(a, m)
shot(a, m, "ak_wall", "AK_DAY", [hero(6, 0, 0, K((0, "swing"), (s0 - 6, "hang")), "grittedAngry", path=PK((s0, 6, 0), (e, -5, 0)), lifts=[[s0 - 8, 0], [s0, 4.1], [e, 1.6]], prop=None)],
     [army(), {"type": "ropes", "from": [-12, 6, 0], "to": [[12, 11.5, 0]], "color": "#dfe5f0", "r": 0.16, "amp": 0.0}], ([0, 9.5, 25], [0, 4.6, 0]))
snd(a + .2, "whoosh_quick"); snd(wt(12, "وتتزحلق"), "whoosh_air")
n = N(m, b); kk = [14, 40, 66]; xs = [-3.2, 0, 3.2]
kpath = PK((kk[0] + 6, xs[0], -2.6), (kk[1] - 9, xs[1], -2.6), (kk[1] + 6, xs[1], -2.6), (kk[2] - 9, xs[2], -2.6))
yk = [[0, 180], [kk[0] + 6, 180], [kk[0] + 8, 90], [kk[1] - 11, 90], [kk[1] - 8, 180], [kk[1] + 6, 180], [kk[1] + 8, 90], [kk[2] - 11, 90], [kk[2] - 8, 180]]
shot(m, b, "ak_wall", "AK_DAY", [hero(xs[0], -2.6, 180, K((0, "breathe"), (kk[0] - 8, "kickOnce"), (kk[1] - 8, "kickOnce"), (kk[2] - 8, "kickOnce"), (kk[2] + 22, "armsUp")), "grittedAngry", path=kpath, gait="run", yaws=yk)],
     [army(), {"type": "ladders", "list": xs, "rise": -60, "kicks": kk}], ([10, 14, 18], [-0.5, 1.5, -7]))
for x in kk: snd(m + x / 30, "hit", -1); snd(m + x / 30 + 0.15, "whoosh_short", -5)
snd(wt(12, "وتطيحهم"), "crowd_cheer", -10, 1.4)
# 13 digging under your feet
a, b = ls(13), ls(14)
shot(a, b, "ak_yard", "AK_DAY", [hero(0, 0, 0, K((0, "breathe"), (10, "nod"), (34, "nod")), F((0, "smug"), (18, "worried")), look=[0, 0.05])],
     [{"type": "hop", "from": 14}], ([0, 10, 19], [0, 2.2, -0.5], {"push": 0.82, "shake": [(36, 0.6)]}))
for k in range(5): snd(a + 0.5 + k * 0.3, "click", 3)
# 14 the diggers; he drops in behind them and runs while the roof falls
a, b = ls(14), ls(15); m = wt(14, "تنزل") - 0.12; out = wt(15, "آخر") - 0.15
shot(a, m, "ak_dig", "AK_IN", [], [{"type": "diggers", "list": [[-1.5, 0, 0], [2, 0, -1.6], [5.5, 0, 0.4]]}], ([0, 7, 25], [0, 5, 0], {"to": [-1.5, 7, 23]}))
for k in range(5): snd(a + 0.2 + k * 0.33, "click", 2)
n = N(m, out)
shot(m, out, "ak_dig", "AK_IN", [walk(K((0, "breathe")), "run", PK((12, 11, 0), (n, -13, 0)), 11, 0, "grittedAngry", lifts=[[0, 7], [11, 0]])],
     [{"type": "diggers", "list": [[-3, 0, -2.2], [1.5, 0, -3], [-8, 0, -2.6]], "fleeAt": 0, "speed": 0.27}] +
     [{"type": "rubble", "at": [x, 9.5, 1.5], "spread": [6, 3], "from": int(f), "over": 16, "n": 34} for x, f in ((13, n * .3), (7, n * .48), (1, n * .66), (-5, n * .84))],
     ([8, 7, 25], [8, 4.6, 0], {"to": [-7, 7, 25], "ttg": [-7, 4.6, 0], "shake": [(n * .4, 0.8), (n * .75, 0.8)]}), focus=(0, 2, 0))
for k in range(6): snd(m + 0.8 + k * 0.38, "hit", -5)
# 15 out into the open at the last second, dirt all over him
shot(out, ls(16), "ak_yard", "AK_DAY", [hero(3, -2, -30, K((0, "armsUp"), (26, "upright"), (27, "breathe"), (T(wt(15, "ونص"), out), "nod")), F((0, "scream"), (26, "deadpan")),
      path=PK((3, 3, -2), (24, -1, 2)), lifts=[[0, -6], [3, -6], [13, 4.5], [24, 0]])],
     [{"type": "hole", "pos": [3.2, 0, -2.2], "at": 2}, {"type": "puffs", "at": [3.2, 0.5, -3], "size": [7, 5], "n": 30, "from": 4, "color": "#a8825e", "r": 1.1},
      {"type": "dirt", "pos": [-1, 1.6, 2], "from": 25}], ([0, 8.5, 21], [0, 3.2, -0.5], {"shake": [(3, 1.6)]}))
snd(out + 0.1, "hit", 1); snd(out + 0.1, "whoosh_air")
# 16 creeping into their camp
a, b = ls(16), ls(17)
shot(a, b, "ak_camp", "AK_NIGHT", [walk(K((0, "breathe")), "sneak", PK((0, -6, 3), (N(a, b), 4, -4)), -6, 3)],
     [{"type": "catapults", "list": [[5.5, 0, -14], [-6, 0, -22]], "face": 0.6}], ([0, 10, 25], [-0.5, 3, -4], {"push": 0.95}))
snd(a, "transition", -4)
# 17 nobody sleeps
a, b = ls(17), ls(18)
still = {"type": "army", "cols": 3, "rows": 4, "dx": 4.6, "dz": 6, "at": [0, 0, -6], "shadow": True}
shot(a, b, "ak_camp", "AK_NIGHT", [walk(K((0, "breathe"), (130, "lookBack")), "sneak", PK((0, 1, 11), (100, 1, 2.5)), 1, 11, "worried")], [still], ([11, 12, 23], [0, 2.8, -3], {"push": 0.94}))
for k in range(4): snd(wt(17, "بس") + k * 0.45, "drip", -4)
# 18 a hand waved in front of his face
a, b = ls(18), ls(19); w0 = T(wt(18, "وتلوح"), a); w1 = T(wt(18, "يرمش"), a) - 8
shot(a, b, "ak_camp", "AK_NIGHT", [hero(-5.2, 1.4, 80, K((0, "upright"), (w0, "faceWave"), (w1, "upright")), F((0, "worried"), (w1 + 8, "hollowShock")), path=PK((0, -5.2, 1.4), (48, -0.6, 0.1)), gait="walk", yaws=[[0, 100], [46, 100], [52, 78]])],
     [{"type": "army", "cols": 1, "rows": 1, "at": [2.3, 0, -0.3], "face": -55, "shadow": True}], ([0, 7, 19], [-0.3, 3.4, 0], {"push": 0.88}))
snd(wt(18, "وتلوح"), "whoosh_short", -5); snd(wt(18, "يرمش"), "riser_fear", -6)
# 19 dawn: the gate breaks and soldiers pour through
a, b = ls(19), ls(20); br = wt(19, "ينكسر"); bf = T(br, a)
shot(a, b, "ak_gate", "AK_DAWN", [hero(-4, 4, 165, K((0, "breathe"), (bf, "shield")), "angryTalk")], [{"type": "army", "cols": 2, "rows": 4, "dx": 3.3, "dz": 5, "at": [0, 0, -17], "march": 0.24, "marchFrom": bf}],
     ([0, 9, 26], [0, 3.6, -7], {"shake": [(bf, 2)]}), sp={"breakAt": bf})
snd(br, "hit", 3); snd(br, "thunder", -5); snd(a, "riser", -6)
# 20 mount, then charge through the lines
a, b = ls(20), ls(21); s2 = wt(20, "وتشق") - 0.12; hdef = CAST["khttaf"]; n = N(a, s2); go = T(wt(20, "وتصرخ"), a)
shot(a, s2, "ak_gate", "AK_DAWN", [], [{"type": "horse", "def": hdef, "mountAt": 4, "yaw": 1.25, "path": [[0, -4, 0], [go, -4, 0], [n, 7, 3]]}], ([-3, 8.5, 22], [-3, 4, 0], {"to": [3, 8.5, 22], "ttg": [3, 4, 0]}), sp={"breakAt": -200})
n = N(s2, b)
shot(s2, b, "ak_field", "AK_DAWN", [], [{"type": "horse", "def": hdef, "path": [[0, -15, 0], [n, 11, 0]]},
     {"type": "army", "cols": 12, "rows": 2, "dx": 4.2, "dz": 5, "at": [0, 0, -8], "shadow": True}, {"type": "army", "cols": 5, "rows": 1, "dx": 9, "at": [0, -1.5, 8], "face": 180}],
     ([-10, 13, 24], [-10, 3.5, -1], {"to": [6, 13, 24], "ttg": [6, 3.5, -1]}))
snd(a, "whoosh_air"); snd(wt(20, "وتصرخ"), "crowd_cheer", -9, 1.6); snd(wt(20, "والسيوف"), "whoosh_quick"); snd(wt(20, "ويسارك"), "whoosh_quick")
for k in range(12): snd(a + go / 30 + k * 0.42, "hit", -9)
# 21 the tower falls behind him as he reaches the commander
a, b = ls(21), ls(22); n = N(a, b); fall = T(wt(21, "ينهار"), a); arr = T(wt(21, "للقائد"), a)
shot(a, b, "ak_field", "AK_DAWN", [], [{"type": "falltower", "at": [-10, 0, -18], "from": fall, "dir": -1},
     {"type": "puffs", "at": [-10, 0.5, -15], "size": [18, 6], "from": fall + 30, "color": "#d8b48a", "r": 1.8},
     {"type": "horse", "def": hdef, "path": [[0, -16, 1], [arr, 0, 1]]}, {"type": "commander", "at": [6.5, 0, -1], "scale": 1.45}],
     ([-8, 10, 26], [-8, 4.5, -3], {"to": [3.2, 10, 27], "ttg": [3.2, 4.5, -3], "shake": [(fall + 34, 1.5)]}), sp={"dark": True, "castle": False})
snd(wt(21, "ينهار") + 1.0, "hit", 2); snd(wt(21, "ينهار") + 1.0, "thunder", -8)
# 22 jump off the horse and strike with the sword
a, b = ls(22), ls(23); h = T(wt(22, "بكل"), a)
idle = {"type": "horse", "path": [[0, -6, -4], [1, -6, -4]], "yaw": 1.4}
shot(a, b, "ak_field", "AK_DAWN", [hero(-4.6, -2, 75, K((0, "swordUp"), (h - 11, "swing")), "grittedAngry", path=PK((0, -4.8, -2.6), (18, -1.2, 0)), lifts=[[0, 3], [5, 3.6], [15, 0]], prop="sword")],
     [idle, {"type": "commander", "at": [2.4, 0, -0.5], "scale": 1.45, "hitAt": h}], ([0, 8, 21], [-0.3, 4.3, -1], {"shake": [(h, 2.2)]}), sp={"dark": True, "castle": True})
snd(wt(22, "بكل"), "hit", 4); snd(wt(22, "بكل") - 0.3, "whoosh_quick")
# 23 the helmet flies, lands in front of us, and it is empty
a = ls(23); b = wt(24) + 0.5
shot(a, b, "ak_field", "AK_DAWN", [hero(-4.4, -3, 35, K((0, "breathe"), (T(wt(23, "فاضية"), a), "hop")), "hollowShock", prop="sword")],
     [idle, {"type": "commander", "at": [3.4, 0, -6], "scale": 1.45, "noHead": True},
      {"type": "bighelmet", "from": [3.4, 8, -5], "to": [0.6, 1.5, 4], "arc": 5, "dur": T(wt(23, "وما"), a), "spin": 6.2832, "tilt": -0.45, "scale": 2.9}],
     ([0, 4.2, 22], [0, 4.2, -1], {"push": 0.9}), sp={"dark": True, "castle": True})
snd(a, "whoosh_air", 2); snd(wt(23, "وما"), "hit", 2); snd(wt(23, "فاضية"), "bell_pop", 2)
# 24 machines, then the boy holding every rope
a, b2 = b, ls(25); m = wt(24, "ولد") - 0.2
shot(a, m, "ak_tent", "AK_IN", [], [{"type": "machines", "list": [[-3.7, 0, 0.5], [0, 0, -1.2], [3.7, 0, 0.5]], "openAt": 3}], ([0, 7.5, 20], [0, 3.6, -0.5], {"push": 0.86}))
def strings(x=0.0, z=0.0):     # two ropes from each of the boy's hands (boy facing the camera)
    return [{"type": "ropes", "from": [x + sx * 1.08, 3.13, z + 1.42], "to": [[sx * 4.6, 7.6 if sx < 0 else 8.2, -7], [sx * 2.9, 9.2 if sx < 0 else 6.2, -7]], "r": 0.09, "amp": 0.12} for sx in (-1, 1)]
shot(m, b2, "ak_tent", "AK_IN", [boy(0, 0, 0, K((0, "hold"), (8, "tug")), "nervous")], strings(), ([0, 6.5, 16], [0, 3.8, -2], {"push": 0.82}))
snd(a, "transition"); snd(wt(24, "يحركها"), "riser_burst", -8); snd(wt(24, "ولد"), "pop")
# 25 the boy speaks
a, b = ls(25), ls(26)
shot(a, b, "ak_tent", "AK_IN", [boy(1.8, 0, -55, K((0, "shake"), (T(wt(25, "ألف"), a), "armsUp")), F((0, "worried"), (T(wt(25, "ألف"), a), "scream")), talk=talk(25, a, 2)),
     hero(-2.4, 0.5, 60, K((0, "breathe")), "blank")], [], ([0, 7, 20], [0, 3, -1]))
snd(wt(25, "ألف"), "pop_b")
# 26 he answers
a, b = ls(26), ls(27)
shot(a, b, "ak_tent", "AK_IN", [hero(-1.8, 0.5, 25, K((0, "breathe"), (6, "shrugOut")), "smug", talk=talk(26, a)), boy(2.4, -0.5, -50, faces="deadpan")], [], ([-3, 7, 20], [0, 3, -1]))
snd(a, "pop_soft")
# 27 both laugh and throw their swords down
a, b = ls(27), ls(28); lf = T(wt(27, "وتنفجرون"), a); dr = T(wt(27, "وترمون"), a) + 4
shot(a, b, "ak_yard", "AK_GOLD", [hero(-2.4, -1, 35, K((0, "swordUp"), (lf, "laughing")), F((0, "blank"), (lf, "laugh")), prop="sword", dropAt=dr),
     boy(2.9, -1, -35, K((0, "swordUp"), (lf + 2, "laughing")), F((0, "blank"), (lf + 2, "laugh")), prop="sword", dropAt=dr)],
     [{"type": "dropped", "at": dr, "list": [{"from": [-3.5, 2.6, 0], "to": [-3.8, 0.15, 2.2]}, {"from": [1.6, 1.9, -0.2], "to": [0.4, 0.15, 3]}]}], ([0, 8.5, 21], [0, 2.6, -1]))
snd(wt(27, "وتنفجرون"), "pop_c"); snd(dr / 30 + a + 0.6, "click", 4)
# 28 a real army on the horizon, seen from the wall
a, b = ls(28), ls(29); g = wt(28, "غبار")
shot(a, b, "ak_wall", "AK_GOLD", [hero(-2.6, 0.5, 180, K((0, "breathe"), (T(g, a), "pointUp")), "hollowShock"), boy(2.6, 0.5, 180)],
     [{"type": "puffs", "at": [0, -12, -96], "size": [80, 16], "n": 70, "from": 4, "r": 3.5, "drift": 0.04}, real(at=[0, -14, -66], march=0.34)],
     ([0, 13, 24], [0, 1.5, -12], {"push": 0.86, "shake": [(0, 0.8), (30, 0.6)]}))
snd(a, "thunder", -5); snd(g, "riser", -6)
# 29 they look at each other
a, b = ls(29), ls(30); k = T(wt(29, "تعرفون"), a)
shot(a, b, "ak_wall", "AK_GOLD", [hero(-2.6, 0, 85, K((0, "breathe"), (k, "nod")), F((0, "blank"), (k, "smug"))), boy(2.6, 0, -85, K((0, "breathe"), (k + 5, "nod")), F((0, "worried"), (k, "happyArcs")))],
     [real(at=[0, -14, -55], march=0.14)], ([0, 9, 23], [0, 2.6, -4]))
snd(wt(29, "تعرفون"), "pop_soft", 2)
# 30 the machines, the scarecrows, the drums
a, b = ls(30), ls(31); m = wt(30, "وأنت") - 0.1; d2 = wt(30, "والطبول") - 0.1
shot(a, m, "ak_wall", "AK_GOLD", [boy(-4.2, 2, 90, K((0, "tug")), "grittedAngry")],
     [{"type": "machines", "list": [[1.4, 0, 1], [4.6, 0, -1], [2.2, 0, -3.4]], "openAt": -30}] +
     [{"type": "ropes", "from": [-2.8, 3.13, 2 + dz], "to": [[1.4, 3.6, 1 + dz * .3], [4.6 if dz < 0 else 2.2, 3.6, -1 if dz < 0 else -3.4]], "r": 0.09, "amp": 0.15} for dz in (-1.08, 1.08)],
     ([0, 9, 23], [0, 3, -1]))
shot(m, d2, "ak_wall", "AK_GOLD", [hero(0, 3.5, 180, K((0, "pull")), "grittedAngry")],
     [{"type": "scarecrows", "list": rowz(-3.2) + [[0, 0, -2.6]], "hand": [0, 3.5, 2.6], "pulls": [4, 22]}, {"type": "scarecrows", "list": [[-9, 0, -1], [9, 0, -1]], "pulls": [8]}, real(at=[0, -14, -55])], ([8, 12, 22], [0, 2, -2]))
shot(d2, b, "ak_tower", "AK_GOLD", [hero(0, -0.5, 0, K((0, "drum")), "grittedAngry")], [{"type": "drums", "list": [[-2.9, 0, 1], [2.9, 0, 1]]}, {"type": "scarecrows", "list": [[-5, 0, -4.5], [-2, 0, -5.5], [2, 0, -5.5], [5, 0, -4.5]], "pulls": [0, 14, 28]}], ([0, 10, 22], [0, 2.8, -2]))
snd(a, "whoosh_short"); snd(m, "whoosh_short")
for i in range(4): snd(d2 + i * 0.3, "hit", -5)
# 31 they count two thousand on the wall, turn and leave
a, b = ls(31), ls(32); m = wt(31, "ويلف") - 0.15
crew = [{"type": "scarecrows", "list": [[x, 9, -11.8] for x in (-10, -6, -2, 2, 6, 10)], "pulls": [6, 30, 54]},
        {"type": "machines", "list": [[x, 9, -13.6] for x in (-8, -4, 0, 4, 8)], "openAt": -30}, {"type": "scarecrows", "list": [[x, 9, -15.6] for x in (-10, -6, -2, 2, 6, 10)]}]
shot(a, m, "ak_rampart", "AK_GOLD", [], crew + [real(cols=7, rows=3, at=[0, 0, 9], face=180)], ([0, 15, 29], [0, 9, -11], {"to": [3, 14, 25]}))
shot(m, b, "ak_wall", "AK_GOLD", [], [real(cols=9, rows=8, at=[0, -14, -26], leave=4, retreat=0.5, turn=[[0, 0]]),
     {"type": "scarecrows", "list": rowz(-3.4, n=3), "pulls": [4, 26]}], ([0, 22, 22], [0, -5, -24]))
snd(m, "whoosh_air"); snd(wt(31, "من"), "pop_c")
# 32 the strongest army: two
a, b = ls(32), ls(33); k = T(wt(32, "اثنين"), a)
shot(a, b, "ak_tower", "AK_GOLD", [hero(-2, 0, 0, K((0, "breathe"), (k, "armsUp")), F((0, "smug"), (k, "bigHappy"))), boy(2, 0, -10, K((0, "breathe"), (k + 3, "cheerLoop")), F((0, "happyArcs"), (k, "laugh")))], [], ([0, 8, 22], [0, 3, -2]))
snd(wt(32, "اثنين"), "crowd_cheer", -9, 1.6); snd(wt(32, "اثنين"), "bell_pop")
# outro (33-36): the host, framed between the buttons above and the captions below
def outro(n0, t0, t1, clips, faces, setn="ak_tower"):
    words = [w for i in range(n0, 37) for w in L[i - 1] if w["t"] < t1]
    shot(t0, t1, setn, "AK_GOLD", [hero(0, 1, 0, clips, faces, talk=[[T(w["t"], t0), T(w["end"], t0)] for w in words])], [], ([0, 8.2, 18.6], [0, 3.6, 0.4], {"push": 0.95}))
outro(33, ls(33), ls(34), K((0, "breathe"), (6, "wave")), "bigHappy")
outro(34, ls(34), ls(35), K((0, "breathe"), (T(wt(34, "اضغط"), ls(34)), "pointUp"), (T(wt(34, "واشترك"), ls(34)), "castUpBoth"), (T(wt(34, "وفعل"), ls(34)), "pointUp")), "bigHappy")
outro(35, ls(35), ls(36), K((0, "breathe"), (8, "shrugOut")), "smug", "ak_wall")
outro(36, ls(36), END, K((0, "breathe"), (T(wt(36, "حكاية"), ls(36)), "hop"), (T(wt(36, "حكاية"), ls(36)) + 22, "wave")), "bigHappy")
snd(wt(34, "لايك"), "pop", 4); snd(wt(34, "واشترك"), "click", 6); snd(wt(34, "واشترك") + 0.15, "pop_b", 3); snd(wt(34, "الجرس"), "bell_pop", 6); snd(wt(35, "التعليقات"), "pop_c", 3); snd(wt(36), "transition")

# ---------- captions: designed phrases ----------
caps = []
SLAM = {1: ["بوم!"], 3: ["ولا أحد!"], 7: ["جيش كامل!"], 10: ["انكشفت!"], 23: ["فاضية!"], 28: ["جيش حقيقي!"], 32: ["اثنين بس."]}
bare = lambda s: s.replace("...", "").strip()
for n, ws in enumerate(L, 1):
    skip = 0
    chunks, cur = [], []
    for w in ws:
        cur.append(w)
        if re.search(r"[!؟.,،:]$", w["w"]) or len(cur) == 3: chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    nxt = L[n][0]["t"] if n < len(L) else END
    for i, c in enumerate(chunks):
        e = chunks[i + 1][0]["t"] if i + 1 < len(chunks) else min(nxt, c[-1]["end"] + 0.5)
        text = " ".join(x["w"] for x in c)
        kind = "slam" if any(bare(s) in text for s in SLAM.get(n, [])) else "sub"
        caps.append({"f": T(c[0]["t"], 0), "e": T(e, 0), "k": kind, "w": text, "words": [[x["w"], T(x["t"], 0)] for x in c]})
extra = [{"f": 36, "e": T(ls(2), 0) + 40, "k": "title", "w": "آخر حارس في القلعة"},
         {"f": T(wt(34, "لايك"), 0), "e": T(ls(35), 0), "k": "like", "w": "لايك"},
         {"f": T(wt(34, "واشترك"), 0), "e": T(ls(35), 0), "k": "sub_btn", "w": "اشتراك", "done": "تم الاشتراك"},
         {"f": T(wt(34, "الجرس"), 0), "e": T(ls(35), 0), "k": "bell", "w": "الجرس"},
         {"f": T(wt(35, "التعليقات"), 0), "e": T(ls(36), 0), "k": "comment", "w": "لو كنت لحالك في القلعة، وش كنت بتسوي؟"},
         {"f": T(wt(36, "كل"), 0), "e": T(END, 0), "k": "slogan", "w": "كل سؤال وراه حكاية!"}]
flash = [T(x, 0) for x in (34 / 30, br, wt(22, "بكل"), wt(10))]
extra += [{"f": f, "e": f + 6, "k": "flash", "w": ""} for f in flash]

cuts = [0]
for s in shots: cuts.append(cuts[-1] + s["frames"])
for c in caps:     # a caption never outlives the shot it was spoken in
    end = next(x for x in cuts if x > c["f"])
    c["e"] = min(c["e"], max(end, c["words"][-1][1] + 8))
total = sum(s["frames"] for s in shots)
assert total == round(END * FPS), (total, END)
assert all(s["frames"] > 8 for s in shots), [(s["id"], s["frames"]) for s in shots if s["frames"] <= 8]
json.dump({"shots": {"fps": 30, "width": 1080, "height": 1920, "cast": CAST, "shots": shots}, "captions": caps + extra, "scale": 1, "audio": "audio/mix.wav"},
          open(P + "shots.json", "w", encoding="utf-8"), ensure_ascii=False)
json.dump(sounds, open(P + "sounds.json", "w"))
json.dump({"speech_end": END, "words": W["words"]}, open(P + "words_mix.json", "w", encoding="utf-8"), ensure_ascii=False)
mids, f = [], 0
for s in shots: mids.append(f + int(s["frames"] * 0.6)); f += s["frames"]
json.dump(mids, open(P + "mids.json", "w"))
print(len(shots), "shots,", total, "frames,", total / 30, "s")
