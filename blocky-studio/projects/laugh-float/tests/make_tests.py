"""Writes the render inputs of the engine tests (stills and the take-off clip). usage: python make_tests.py"""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
cast = json.load(open(os.path.join(here, "..", "cast.json")))

def final(shot, caption=None, scale=None, size=(720, 960)):
    d = {"shots": {"fps": 30, "width": size[0], "height": size[1], "cast": cast, "shots": [shot]},
         "captions": [{"w": caption, "f": 0}] if caption else []}
    if scale: d["scale"] = scale
    return d

def cam(pos, target, fov=47, pos2=None, frames=1):
    keys = [{"f": 0, "pos": pos, "target": target}]
    if pos2: keys.append({"f": frames - 1, "pos": pos2, "target": target, "ease": "linear"})
    return {"fov": fov, "keys": keys}

def write(name, data):
    json.dump(data, open(os.path.join(here, name + ".json"), "w"), ensure_ascii=False)

# (a) full body, front, one still per expression
for e in ["neutralTalk", "happyArcs", "angryFrown", "hollowShock", "dead", "laugh"]:
    write("front_" + e, final({"id": e, "frames": 1, "set": "tabletPlaza", "setParams": {"debris": [], "sign": {"x": -60}}, "look": "DAY_COOL", "motionBlur": "off",
        "actors": [{"character": "khattaf", "pos": [0, 0], "blink": False, "faces": [{"f": 0, "v": e}]}],
        "camera": cam([0, 3.6, 12.5], [0, 2.9, 0])}))

# (b) the town around the pajama, KHTTAF alone on the ground
pajama = {"type": "pajama", "pos": [0, 17.5, -9], "size": 9}
crowd = {"palette": "fire", "count": 14, "area": [-9, -16, 9, -4], "mood": "cheer", "seed": 5,
         "fly": {"start": 0, "stagger": 10, "rise": 30, "vfx": 0, "radius": [8.4, 7.4, 1.6]}}
stuck = lambda who, at, roll, face: {"character": who, "pos": [0, -8], "faces": [{"f": 0, "v": face}],
                                     "stick": {"vfx": 0, "at": at, "from": -60, "roll": roll}}
write("float", final({"id": "float", "frames": 120, "set": "tabletPlaza", "look": "DAY_COOL", "motionBlur": "off", "startAt": 90,
    "shadow": {"focus": [0, 0, -6], "extent": 30},
    "actors": [{"character": "khattaf", "pos": [0, 6], "faces": [{"f": 0, "v": "dead"}], "blink": False},
               stuck("mayor", [-4.6, -7, 1.6], 0.5, "laugh"), stuck("mum", [4.6, -7.2, 1.6], -0.45, "laugh"), stuck("saud", [5.6, 0.2, 1], -0.9, "bigHappy")],
    "vfx": [pajama], "crowds": [crowd], "setParams": {"debris": [], "sign": {"x": -60}},
    "camera": cam([0, 6.5, 33], [0, 12, -4])}, caption="ضحّكك"))

# (c) the sign with KHTTAF under it
sign = {"x": 0, "y": 8.3, "z": -5, "w": 9.6, "h": 4.4, "yaw": 0, "text": ["لا تضحك وأنت", "برا البيت"]}
write("sign", final({"id": "sign", "frames": 1, "set": "tabletPlaza", "setParams": {"sign": sign, "debris": []}, "look": "DAY_COOL", "motionBlur": "off",
    "actors": [{"character": "khattaf", "pos": [0, -3], "faces": [{"f": 0, "v": "dead"}], "blink": False}],
    "camera": cam([0, 4.6, 19], [0, 4.9, -4])}))

# motion test: 4 s. Mum, Saud and the crowd take off; Saud comes back down and lands; KHTTAF walks in with the microphone
N = 120
key = lambda f, p, ease=None: {"f": f, "pos": p, **({"ease": ease} if ease else {})}
write("takeoff", final({"id": "takeoff", "frames": N, "set": "tabletPlaza", "setParams": {"debris": [], "sign": {"x": -60}}, "look": "DAY_COOL", "shadow": {"focus": [0, 0, -4], "extent": 30},
    "actors": [
        {"character": "khattaf", "pos": [-7, 4], "path": [{"f": 0, "pos": [-7, 4]}, {"f": 75, "pos": [-1.2, 4]}, {"f": N, "pos": [-1.2, 4]}], "prop": "mic", "turn": {"f": 76, "yaw": 0},
         "clips": [{"clip": "walkLive", "at": 0}, {"clip": "rest", "at": 76}, {"clip": "holdMic", "at": 92}],
         "faces": [{"f": 0, "v": "neutralTalk"}, {"f": 45, "v": "hollowShock"}, {"f": 80, "v": "dead"}]},
        {"character": "mum", "pos": [4, 0], "faces": [{"f": 0, "v": "bigHappy"}, {"f": 12, "v": "laugh"}],
         "air": [key(0, [4, 0, 0]), key(18, [4, 0, 0]), key(48, [3.6, 9.5, -1], "out"), key(N, [2.6, 12.5, -2], "inOut")]},
        {"character": "saud", "pos": [0.5, -2], "faces": [{"f": 0, "v": "laugh"}, {"f": 66, "v": "scream"}, {"f": 98, "v": "blank"}],
         "air": [key(0, [0.5, 0, -2]), key(10, [0.5, 0, -2]), key(40, [1, 8, -2], "out"), key(66, [1.3, 9, -2]), key(96, [2, 0, 1.5], "in"), key(N, [2, 0, 1.5])]},
    ],
    "vfx": [{"type": "pajama", "pos": [0, 15, -9], "size": 6.5, "move": [key(0, [-9, -3, 0]), key(40, [0, 0, 0], "out"), key(N, [1.5, 1, 0])]}],
    "crowds": [{"palette": "fire", "count": 16, "area": [-11, -20, 11, -4], "mood": "cheer", "seed": 9, "lively": True,
                "fly": {"start": 24, "stagger": 40, "rise": 40, "vfx": 0, "radius": [8, 6, 2]}}],
    "camera": cam([0, 6, 30], [0, 7, -3], pos2=[0, 6.2, 31], frames=N)}, scale=1, size=(540, 720)))
print("ok")
