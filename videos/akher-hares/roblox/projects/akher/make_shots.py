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
    return {"character": "khttaf", "pos": [x, z], "yaw": yaw, "clips": clips or K((0, "breathe")), "faces": F((0, faces)) if isinstance(faces, str) else faces, **kw}
def boy(x=0, z=0, yaw=0, clips=None, faces="nervous", **kw):
    return {"character": "boy", "pos": [x, z], "yaw": yaw, "clips": clips or K((0, "breathe")), "faces": F((0, faces)) if isinstance(faces, str) else faces, **kw}
def talk(n, t0, j0=0, j1=99): return [[round((w["t"] - t0) * 30), round((w["end"] - t0) * 30)] for w in L[n - 1][j0:j1]]

def cam(pos, tgt, push=0.82, to=None, ttg=None, fov=55, shake=None, frames=0):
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
    shots.append(s)

WALL = ([0, 12.5, 25], [0, 2.6, -6])
army = lambda **kw: {"type": "army", "cols": 11, "rows": 13, "at": [0, -14, -50], **kw}
def T(t, t0): return round((t - t0) * FPS)

# 1 fireball hits the wall
a, b = ls(1), ls(2); hit = 18
shot(a, b, "ak_wall", "AK_DARKDAY", [hero(0.5, 1.5, 0, K((0, "breathe"), (hit - 12, "blown"), (60, "breathe")), F((0, "angryTalk"), (hit - 6, "scream"), (62, "hollowShock")), contactShadow=0.5)],
     [{"type": "fireball", "from": [-26, 16, -60], "to": [-4.5, 1.8, -4.6], "hit": hit}, army(shadow=False)],
     (WALL[0], WALL[1], {"shake": [(hit, 1.6)]}))
snd(a, "whoosh_air"); snd(a + hit / 30, "hit", 2); snd(a + hit / 30, "fire", -4, 2.5); snd(wt(1, "وتطيرك"), "whoosh_short")
# 2 the army
a, b = ls(2), ls(3)
shot(a, b, "ak_wall", "AK_DARKDAY", [hero(-2.2, 0.5, 165, K((0, "breathe")), "hollowShock")], [army(march=0.05)], ([3, 13, 23], [0, 0, -16], {"to": [1.5, 19, 24], "ttg": [0, -6, -40]}))
snd(a, "riser_fear", -4)
# 3 nobody
a, b = ls(3), ls(4); g = T(wt(3, "ولا"), a)
shot(a, b, "ak_yard", "AK_DARKDAY", [hero(0, -2, 0, K((0, "lookBack"), (g + 40, "breathe")), F((0, "worried"), (g, "hollowShock"), (g + 45, "deadpan")))],
     [{"type": "puffs", "at": [0, 0.3, -5], "size": [20, 2], "n": 20, "opacity": 0.35, "r": 0.8, "drift": 0.03}], ([0, 9, 24], [0, 4, -6]))
snd(wt(3, "ولا"), "pop_b"); snd(a, "whoosh_air", -6)
# 4 build an army (idea)
a, b = ls(4), ls(5)
shot(a, b, "ak_armory", "AK_IN", [hero(0, 0, 0, K((0, "breathe"), (T(wt(4, "سو"), a), "pointUp"), (T(wt(4, "سو"), a) + 1, "jump")), F((0, "deadpan"), (T(wt(4, "سو"), a), "smug")))],
     [], ([0, 8, 22], [0, 4, -4]))
snd(wt(4, "سو"), "bell_pop")
# 5 dressing the straw, ropes
a, b = ls(5), ls(6); m = T(wt(5, "وتربط"), a)
scl = [[-4.2, 0, -5], [0, 0, -7.5], [4.2, 0, -5]]
shot(a, b, "ak_armory", "AK_IN", [hero(0, 1.5, 180, K((0, "work"), (m, "pull")), "smug")],
     [{"type": "scarecrows", "list": scl, "appear": 4}, ], ([8, 10, 21], [-0.5, 3.4, -4]))
snd(a + .1, "pop", -2); snd(a + .25, "pop_b", -2); snd(a + .4, "pop_c", -2); snd(wt(5, "وتربط"), "whoosh_quick")
a, b = b, ls(6) + 0
a, b = ls(5), ls(6)
# 6a puppets on the wall
def rowz(z, y=0): return [[-5.6, y, z], [-2.8, y, z - 0.4], [2.8, y, z - 0.4], [5.6, y, z]]
a = ls(6); m = wt(6, "وتدق"); b = ls(7)
shot(a, m - 0.1, "ak_wall", "AK_DAY", [hero(-3, 3, 90, K((0, "runLeaning")), "angryTalk", path=[{"f": 0, "pos": [-6.5, 4]}, {"f": T(m, a), "pos": [6, 2]}])],
     [army(), {"type": "scarecrows", "list": rowz(-3.4), "hand": [0, 3.5, 1.5], "pulls": [12, 30, 48]}], (WALL[0], WALL[1]))
snd(a, "whoosh_quick"); snd(a + 0.4, "whoosh_short", -4)
# 6b drums
shot(m - 0.1, b, "ak_tower", "AK_DAY", [hero(0, -0.5, 0, K((0, "drum")), F((0, "grittedAngry")))],
     [{"type": "drums", "list": [[-2.9, 0, 1], [2.9, 0, 1]]}], ([0, 9, 23], [0, 2.8, -2]))
for k in range(8): snd(m + k * 0.33, "hit", -2)
# 7 the enemy stops and counts
a, b = ls(7), ls(8)
shot(a, b, "ak_wall", "AK_DAY", [], [army(march=0.0, at=[0, -14, -44], turn=[[T(wt(7, "ويعد"), a), -28], [T(wt(7, "ويعد"), a) + 20, 0], [T(wt(7, "ويعد"), a) + 34, 28]]),
     {"type": "scarecrows", "list": rowz(-3.4), "pulls": []}], ([0, 17, 24], [0, -3, -24]))
snd(wt(7, "يوقف"), "click"); snd(wt(7, "هذا"), "riser_fear", -4)
# 8 lockstep heads (twist clue)
a, b = ls(8), ls(9); t = T(wt(8, "كلهم"), a)
shot(a, b, "ak_field", "AK_DARKDAY", [], [{"type": "army", "cols": 4, "rows": 6, "dx": 3.9, "dz": 5, "at": [0, 0, -6], "shadow": True, "turn": [[t, 40], [t + 22, -40], [t + 48, 0]]}],
     ([0, 13, 22], [0, 2.6, -12]))
for k, d in enumerate((0, 22, 48)): snd(a + (t + d) / 30, "click", 3)
# 9 wind blows the helmet off
a, b = ls(9), ls(10); g = T(wt(9, "وطارت"), a)
shot(a, b, "ak_wall", "AK_DAY", [hero(3.6, 1.5, -40, K((0, "breathe")), F((0, "smug"), (g, "hollowShock")))],
     [army(), {"type": "scarecrows", "list": [[-3.4, 0, -2.5], [0, 0, -3.5]], "blow": [0, g]}, {"type": "puffs", "streak": True, "at": [0, 2, -2], "size": [30, 9], "n": 26, "color": "#ffffff", "from": 0, "opacity": 0.55}],
     ([0, 9.5, 23], [0, 3.4, -4]))
snd(a, "whoosh_air", 2); snd(wt(9, "وطارت"), "pop")
# 10 exposed
a, b = ls(10), ls(11)
shot(a, b, "ak_wall", "AK_DAY", [hero(0, 1, 0, K((0, "shield"), (10, "shake")), "scream")],
     [army(turn=[[0, 0]]), {"type": "scarecrows", "list": [[-4.2, 0, -3], [4.2, 0, -3]]}], ([0, 8, 22], [0, 3.4, -3], {"shake": [(0, 0.8)]}))
snd(a, "hit", 3); snd(a, "transition")
# 11 ladders and catapults
a, b = ls(11), ls(12); m = wt(11, "ودارت"); n2 = wt(11, "وكلهم")
shot(a, m - 0.1, "ak_wall", "AK_DARKDAY", [hero(3.8, 2, -150, K((0, "breathe")), "worried")],
     [army(march=0.08), {"type": "ladders", "list": [[-4.6, 0, -6.4], [-0.8, 0, -6.4], [3.2, 0, -6.4]], "rise": 0}], ([0, 13, 25], [0, 1, -7]))
snd(a, "whoosh_short")
shot(m - 0.1, b, "ak_field", "AK_DARKDAY", [], [{"type": "catapults", "list": [[-4.5, 0, -9], [4.5, 0, -16]], "face": 1.6, "turnBy": -1.6, "spinAt": 0, "roll": 0.02},
     {"type": "army", "cols": 6, "rows": 6, "dx": 3.8, "at": [0, 0, -28], "march": 0.11, "shadow": False}], ([0, 14, 22], [0, 2, -14]))
snd(m, "whoosh_air", -3)
for k in range(4): snd(n2 + k * 0.53, "hit", -5)
# 12 cut the rope, slide, kick the ladders
a, b = ls(12), ls(13); s1, k1, k2, k3, dn = wt(12, "وتتزحلق"), wt(12, "وترفس"), wt(12, "والثاني"), wt(12, "والثالث"), wt(12, "وتطيحهم")
shot(a, k1 - 0.1, "ak_wall", "AK_DAY", [hero(0, 0, -90, K((0, "breathe"), (2, "swing"), (T(s1, a), "runLeaning")), "grittedAngry", path=[{"f": T(s1, a), "pos": [5.5, -1]}, {"f": T(k1, a), "pos": [-5.5, -1]}])],
     [army(), {"type": "ropes", "from": [-14, 9, -1], "to": [[14, 2.5, -1]], "color": "#d8dde8", "r": 0.1, "amp": 0.05}], ([0, 8, 23], [0, 3, -2]))
snd(a + .25, "whoosh_quick"); snd(s1, "whoosh_air")
kk = [T(k1, k1 - 0.1) + 6, T(k2, k1 - 0.1) + 6, T(k3, k1 - 0.1) + 6]
shot(k1 - 0.1, b, "ak_wall", "AK_DAY", [hero(0.3, -2, 180, K((0, "kick")), "grittedAngry")],
     [army(), {"type": "ladders", "list": [[-4.4, 0, -6.4], [0.2, 0, -6.4], [4.6, 0, -6.4]], "kicks": kk}], ([8, 12, 21], [-0.5, 0.5, -6]))
for x in (k1, k2, k3): snd(x + 0.2, "hit", 1); snd(x + 0.3, "whoosh_short", -4)
snd(dn, "crowd_cheer", -6, 1.6)
# 13 digging under your feet
a, b = ls(13), ls(14); g = T(wt(13, "حفر"), a)
shot(a, b, "ak_yard", "AK_DAY", [hero(0, -1, 0, K((0, "breathe"), (10, "nod")), F((0, "smug"), (g, "worried")), look=[0, 0.05])],
     [{"type": "puffs", "at": [0, 0.2, 0], "size": [6, 1], "n": 14, "from": g - 8, "color": "#b99a78", "r": 0.6}], ([0, 8, 19], [0, 3, -1], {"push": 0.75, "shake": [(g, 0.7)]}))
for k in range(5): snd(wt(13, "حفر") + k * 0.3, "click", 4)
# 14 into the tunnel
a, b = ls(14), ls(15); m = wt(14, "تنزل"); r = wt(14, "والسقف")
shot(a, m - 0.1, "ak_tunnel", "AK_IN", [hero(0, -2, 0, K((0, "jump"), (27, "breathe")), "hollowShock")], [{"type": "drums", "list": []}], ([0, 7, 21], [0, 4, -8]))
snd(a, "riser_burst", -3)
shot(m - 0.1, b, "ak_tunnel", "AK_IN", [hero(0, -10, 0, K((0, "runLeaning")), "grittedAngry", path=[{"f": 0, "pos": [0, -26]}, {"f": T(b, m - 0.1), "pos": [0, -3]}])],
     [{"type": "rubble", "at": [0, 11, -16], "spread": [9, 24], "from": T(r, m - 0.1) - 14, "over": 60, "n": 70}], ([0, 7, 21], [0, 3.6, -8], {"shake": [(T(r, m - 0.1), 1.2), (T(r, m - 0.1) + 20, 0.8)]}), focus=(0, 2, -10))
for k in range(5): snd(r + k * 0.35, "hit", -1)
# 15 out at the last second
a, b = ls(15), ls(16)
shot(a, b, "ak_tunnel", "AK_IN", [hero(0, 0, 0, K((0, "runLeaning"), (32, "breathe")), F((0, "scream"), (32, "deadpan")), path=[{"f": 0, "pos": [0, -16]}, {"f": 32, "pos": [0, 0]}])],
     [{"type": "rubble", "at": [0, 11, -14], "spread": [9, 9], "from": 20, "over": 20, "n": 70}, {"type": "puffs", "at": [0, 0.5, -5], "size": [12, 4], "n": 40, "from": 34, "color": "#a8825e", "r": 1.4}],
     ([0, 7, 20], [0, 3.5, -5], {"shake": [(32, 1.4)]}), sp={"exit": False})
snd(a + 1.1, "hit", 3); snd(a + 1.1, "whoosh_air")
# 16 sneak into camp
a, b = ls(16), ls(17)
shot(a, b, "ak_camp", "AK_NIGHT", [hero(0, 0, 90, K((0, "sneak")), "angryTalk", path=[{"f": 0, "pos": [-6.5, 2]}, {"f": T(b, a), "pos": [3.5, -2]}])],
     [{"type": "catapults", "list": [[4.5, 0, -14], [-6, 0, -22]], "face": 0.6}], ([0, 9, 24], [0, 3.4, -8]))
snd(a, "transition", -4)
# 17 nobody sleeps
a, b = ls(17), ls(18); c1 = wt(17, "ما"); sq = wt(17, "بس")
still = {"type": "army", "cols": 3, "rows": 4, "dx": 4.6, "dz": 6, "at": [0, 0, -9], "shadow": True}
shot(a, b, "ak_camp", "AK_NIGHT", [hero(1.5, 3, 180, K((0, "sneak"), (T(c1, a), "lookBack")), F((0, "worried")))], [still], ([0, 12, 24], [0, 3, -9]))
for k in range(4): snd(sq + k * 0.45, "drip", -2)
# 18 wave in front of him
a, b = ls(18), ls(19)
shot(a, b, "ak_camp", "AK_NIGHT", [hero(-2.2, -0.5, 80, K((0, "sneak"), (6, "rest"), (T(wt(18, "وتلوح"), a), "wave"), (T(wt(18, "وتلوح"), a) + 30, "wave")), F((0, "worried"), (T(wt(18, "يرمش"), a), "hollowShock")))],
     [{"type": "army", "cols": 1, "rows": 1, "at": [2.2, 0, -0.5], "shadow": True}], ([0, 6.5, 18], [0, 3.4, -0.5], {"push": 0.78}))
snd(wt(18, "وتلوح"), "whoosh_short", -3); snd(wt(18, "يرمش"), "riser_fear", -2)
# 19 dawn: the gate breaks
a, b = ls(19), ls(20); br = wt(19, "ينكسر")
shot(a, b, "ak_gate", "AK_DAWN", [hero(-3.6, 4, 165, K((0, "breathe"), (T(br, a), "shield")), "angryTalk")], [], ([0, 9, 27], [0, 4.5, -8], {"shake": [(T(br, a), 2)]}), sp={"breakAt": T(br, a)})
snd(br, "hit", 4); snd(br, "thunder", -3); snd(a, "riser", -4)
# 20 charge on horseback
a, b = ls(20), ls(21); s2 = wt(20, "وتشق")
hdef = CAST["khttaf"]
flank = lambda x: {"type": "army", "cols": 2, "rows": 9, "dx": 3.4, "dz": 5.5, "at": [x, 0, -2], "shadow": False}
shot(a, s2 - 0.1, "ak_gate", "AK_DAWN", [], [{"type": "horse", "def": hdef, "path": [[0, -7, -6], [20, -1, 0], [70, 0, 1], [200, 2, 3]], "yaw": 0.85}], ([6, 8, 24], [0, 4.5, -3]), sp={"breakAt": -60})
shot(s2 - 0.1, b, "ak_field", "AK_DAWN", [], [{"type": "horse", "def": hdef, "path": [[0, -5, -34], [T(b, s2 - 0.1), 1, 3]], "yaw": 0.55}, flank(-8), flank(8)], ([0, 13, 24], [0, 3, -10]))
snd(a, "whoosh_air"); snd(wt(20, "وتصرخ"), "crowd_cheer", -5, 2.0); snd(wt(20, "والسيوف"), "whoosh_quick"); snd(wt(20, "ويسارك"), "whoosh_quick")
for k in range(14): snd(a + 0.2 + k * 0.42, "hit", -7)
# 21 tower collapses
a, b = ls(21), ls(22)
shot(a, b, "ak_field", "AK_DAWN", [], [{"type": "falltower", "at": [-9, 0, -22], "from": T(wt(21, "ينهار"), a), "dir": -1},
     {"type": "puffs", "at": [2, 0.5, -20], "size": [22, 6], "from": T(wt(21, "ينهار"), a) + 30, "color": "#d8b48a", "r": 1.8},
     {"type": "horse", "def": hdef, "path": [[0, -7, -16], [T(b, a), -1, 0]], "yaw": 0.9}, {"type": "commander", "at": [6, 0, -6], "scale": 1.4}], ([0, 10, 27], [0, 5, -10], {"shake": [(T(wt(21, "ينهار"), a) + 30, 1.5)]}), sp={"dark": True, "castle": False})
snd(wt(21, "ينهار") + 1.0, "hit", 4); snd(wt(21, "ينهار") + 1.0, "thunder", -6)
# 22 strike the helmet
a, b = ls(22), ls(23); h = T(wt(22, "بكل"), a)
shot(a, b, "ak_field", "AK_DAWN", [hero(-3.2, -1, 75, K((0, "breathe"), (h - 11, "swing")), "grittedAngry")],
     [{"type": "commander", "at": [2.2, 0, -1], "scale": 1.45, "hitAt": h}], ([0, 8, 21], [0, 4.5, -1], {"shake": [(h, 2.2)]}), sp={"dark": True, "castle": True})
snd(wt(22, "بكل"), "hit", 5); snd(wt(22, "بكل") - 0.3, "whoosh_quick")
# 23 the helmet flies: empty (the one big moment)
a, b = ls(23), ls(24); e = T(wt(23, "فاضية"), a)
shot(a, wt(23, "وما") - 0.1, "ak_field", "AK_DAWN", [hero(-3.4, -3, 30, K((0, "breathe")), "hollowShock")], [{"type": "bighelmet", "from": [1, 8, -6], "to": [1.5, 7, 4], "arc": 6, "dur": 40, "scale": 2.4}], ([0, 9, 24], [0, 5, -3]), sp={"dark": True})
snd(a, "whoosh_air", 3)
t23 = wt(23, "وما") - 0.1
shot(t23, b, "ak_field", "AK_DARKDAY", [hero(-4.2, -6, 25, K((0, "breathe"), (T(wt(23, "فاضية"), t23), "jump")), "hollowShock")],
     [{"type": "bighelmet", "from": [1, 10, 2], "to": [1, 3.4, 2], "arc": 0, "dur": 18, "spin": 0, "tilt": -0.42, "scale": 3.2}], ([0, 3.2, 21], [0, 4.2, -2], {"push": 0.8}))
snd(t23 + 0.6, "hit", 3); snd(wt(23, "فاضية"), "bell_pop", 3)
# 24 the boy pulling the strings
a, b = ls(24), ls(25); g = wt(24, "يحركها")
strings = {"type": "ropes", "from": [0, 2.9, -0.2], "to": [[-4.6, 7.6, -7], [-2.8, 9.2, -7], [3, 6.2, -7], [4.6, 8.2, -7]]}
shot(a, g - 0.1, "ak_tent", "AK_IN", [], [{"type": "army", "cols": 3, "rows": 2, "dx": 4.4, "dz": 5, "at": [0, 0, -1], "shadow": True, "turn": [[10, 20], [22, -20]]}], ([0, 11, 24], [0, 3.5, -3]))
shot(g - 0.1, b, "ak_tent", "AK_IN", [boy(0, 0, 0, K((0, "shake")), "nervous")], [strings], ([0, 7.5, 21], [0, 4, -3], {"push": 0.76}))
snd(a, "transition"); snd(g, "riser_burst", -5); snd(wt(24, "ولد"), "pop")
# 25 boy speaks
a, b = ls(25), ls(26)
shot(a, b, "ak_tent", "AK_IN", [boy(1.8, 0, -55, K((0, "shake"), (T(wt(25, "ألف"), a), "armsUp")), F((0, "worried"), (T(wt(25, "ألف"), a), "scream")), talk=talk(25, a, 2)),
     hero(-2.4, 0.5, 60, K((0, "breathe")), "blank")], [], ([0, 7, 20], [0, 3.4, -1]))
snd(wt(25, "ألف"), "pop_b")
# 26 hero answers
a, b = ls(26), ls(27)
shot(a, b, "ak_tent", "AK_IN", [hero(-1.8, 0.5, 25, K((0, "breathe"), (6, "shrugOut")), "smug", talk=talk(26, a)), boy(2.4, -0.5, -50, faces="deadpan")], [], ([-3, 7, 20], [0, 3.4, -1]))
snd(a, "pop_soft")
# 27 both laugh, drop weapons
a, b = ls(27), ls(28); lf = T(wt(27, "وتنفجرون"), a)
shot(a, b, "ak_yard", "AK_GOLD", [hero(-2.4, -1, 45, K((0, "breathe"), (lf, "laughing")), F((0, "blank"), (lf, "laugh"))), boy(2.4, -1, -45, K((0, "breathe"), (lf + 2, "laughing")), F((0, "blank"), (lf + 2, "laugh")))],
     [{"type": "bighelmet", "from": [-2.4, 6, 2], "to": [-5, 0.3, 3], "arc": 3, "dur": 20, "at": T(wt(27, "وترمون"), a), "scale": 0.9}], ([0, 7, 21], [0, 3, -1]))
snd(wt(27, "وتنفجرون"), "pop_c"); snd(wt(27, "وترمون") + 0.6, "click", 4)
# 28 a real army
a, b = ls(28), ls(29); g = wt(28, "غبار")
real = lambda **kw: {"type": "army", "cols": 11, "rows": 9, "coat": "#8a2830", "trim": "#e0a83a", "shadow": False, **kw}
shot(a, b, "ak_horizon", "AK_GOLD", [hero(-2.6, 0, 180, K((0, "breathe"), (T(g, a), "pointUp")), "hollowShock"), boy(2.6, 0, 180)],
     [{"type": "puffs", "at": [0, 1, -75], "size": [70, 10], "n": 60, "from": 6, "r": 3.5}, real(at=[0, -1, -55], march=0.18)],
     ([0, 12, 27], [0, 4, -16], {"push": 0.86, "shake": [(0, 0.8), (30, 0.6)]}))
snd(a, "thunder"); snd(g, "riser", -3)
# 29 look at each other
a, b = ls(29), ls(30)
shot(a, b, "ak_wall", "AK_GOLD", [hero(-2.6, 0, 85, K((0, "breathe"), (T(wt(29, "تعرفون"), a), "nod")), F((0, "blank"), (T(wt(29, "تعرفون"), a), "smug"))),
     boy(2.6, 0, -85, K((0, "breathe"), (T(wt(29, "تعرفون"), a) + 5, "nod")), F((0, "worried"), (T(wt(29, "تعرفون"), a), "happyArcs")))], [real(at=[0, -14, -55], march=0.1)], ([0, 9, 23], [0, 2.6, -4]))
snd(wt(29, "تعرفون"), "pop_soft", 2)
# 30 to work
a, b = ls(30), ls(31); m = wt(30, "وأنت"); d2 = wt(30, "والطبول")
shot(a, m - 0.1, "ak_tent", "AK_IN", [boy(0, 0, 0, K((0, "pull")), "grittedAngry")], [strings], ([4, 8, 21], [0, 4, -3]))
shot(m - 0.1, d2 - 0.1, "ak_wall", "AK_GOLD", [hero(0, 3, 180, K((0, "pull")), "grittedAngry")], [{"type": "scarecrows", "list": rowz(-3), "hand": [0, 3.5, 2.4], "pulls": [4, 22]}, real(at=[0, -14, -55])], ([7, 12, 23], [0, 2, -3]))
shot(d2 - 0.1, b, "ak_tower", "AK_GOLD", [hero(0, -0.5, 0, K((0, "drum")), "grittedAngry")], [{"type": "drums", "list": [[-2.9, 0, 1], [2.9, 0, 1]]}], ([0, 8, 21], [0, 2.8, -2]))
snd(a, "whoosh_short"); snd(m, "whoosh_short")
for k in range(10): snd(d2 + k * 0.33, "hit", -2)
# 31 the army turns back
a, b = ls(31), ls(32); tn = wt(31, "ويلف")
shot(a, b, "ak_wall", "AK_GOLD", [], [real(at=[0, -14, -46], leave=T(tn, a), turn=[[8, 20], [24, -20], [36, 0]]), {"type": "scarecrows", "list": rowz(-3.4), "pulls": []}], ([0, 17, 24], [0, -3, -24]))
snd(tn, "whoosh_air"); snd(wt(31, "من"), "pop_c")
# 32 strongest army: just two
a, b = ls(32), ls(33)
shot(a, b, "ak_tower", "AK_GOLD", [hero(-2, 0, 0, K((0, "breathe"), (T(wt(32, "اثنين"), a), "armsUp")), F((0, "smug"), (T(wt(32, "اثنين"), a), "bigHappy"))),
     boy(2, 0, -10, K((0, "breathe"), (T(wt(32, "اثنين"), a) + 3, "cheerLoop")), F((0, "happyArcs"), (T(wt(32, "اثنين"), a), "laugh")))], [], ([0, 8, 22], [0, 3.6, -2]))
snd(wt(32, "اثنين"), "crowd_cheer", -6, 1.8); snd(wt(32, "اثنين"), "bell_pop")
# outro (33-36): the host himself, framed lower-middle so the buttons sit above him
def outro(n0, t1, clips, faces, c, setn="ak_tower", vf=()):
    a = ls(n0) if isinstance(n0, int) else n0
    words = [w for i in range(n0, 37) for w in L[i - 1] if w["t"] < t1]
    shot(a, t1, setn, "AK_GOLD", [hero(0, 1, 0, clips, faces, talk=[[T(w["t"], a), T(w["end"], a)] for w in words])], list(vf), c)
a = ls(33)
outro(33, ls(34), K((0, "breathe"), (6, "wave")), "bigHappy", ([0, 7.5, 20], [0, 5.2, -1], {"push": 0.85}))
outro(34, ls(35), K((0, "breathe"), (T(wt(34, "اضغط"), ls(34)), "pointUp"), (T(wt(34, "واشترك"), ls(34)), "castUpBoth"), (T(wt(34, "وفعل"), ls(34)), "pointUp")), "bigHappy", ([0, 7.5, 21], [0, 5.6, -1], {"push": 0.9}))
outro(35, ls(36), K((0, "breathe"), (8, "shrugOut")), "smug", ([0, 8, 21], [0, 5.2, -1], {"push": 0.9}), "ak_wall")
outro(36, END, K((0, "breathe"), (T(wt(36, "حكاية"), ls(36)), "jump"), (T(wt(36, "حكاية"), ls(36)) + 28, "wave")), "bigHappy", ([0, 7.5, 21], [0, 5.4, -1], {"push": 0.88}))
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
flash = [T(x, 0) for x in (18 / 30, br, wt(22, "بكل"), wt(10))]
extra += [{"f": f, "e": f + 6, "k": "flash", "w": ""} for f in flash]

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
