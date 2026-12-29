"""Writes the render inputs for the coast town stills and clip. usage: python make_town.py"""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
cast = json.load(open(os.path.join(here, "..", "cast.json")))
jobs = []
key = lambda f, p, ease=None: {"f": f, "pos": p, **({"ease": ease} if ease else {})}

def final(shot, caption=None, scale=None, size=(720, 960)):
    d = {"shots": {"fps": 30, "width": size[0], "height": size[1], "cast": cast, "shots": [shot]},
         "captions": [{"w": caption, "f": 0}] if caption else []}
    if scale: d["scale"] = scale
    return d

def write(name, data, frame=0, still=True):
    json.dump(data, open(os.path.join(here, name + ".json"), "w"), ensure_ascii=False)
    if still: jobs.append({"comp": "Final", "props": f"projects/laugh-float/tests/{name}.json", "frame": frame, "out": f"out/{name}.png"})

def shot(i, pos, target, fov, focus, extent, actors=(), crowds=(), vfx=(), frames=1, params=None, start=0, pos2=None):
    keys = [{"f": 0, "pos": pos, "target": target}]
    if pos2: keys.append({"f": frames - 1, "pos": pos2, "target": target, "ease": "linear"})
    d = {"id": i, "frames": frames, "set": "coastTown", "look": "SUNNY_COAST", "actors": list(actors), "crowds": list(crowds),
         "vfx": list(vfx), "shadow": {"focus": focus, "extent": extent}, "camera": {"fov": fov, "keys": keys}}
    if frames == 1: d["motionBlur"] = "off"
    if start: d["startAt"] = start
    if params: d["setParams"] = params
    return d

def who(name, x, z, yaw=0, face="neutralTalk", clips=None, **more):
    a = {"character": name, "pos": [x, z], "yaw": yaw, "faces": [{"f": 0, "v": face}], "blink": False, **more}
    if clips: a["clips"] = clips
    return a

def crowd(count, area, seed, **more):
    return {"palette": "town", "count": count, "area": area, "seed": seed, "lively": True, "mood": "calm", **more}

# 1. the square at midday
write("town_1_square", final(shot("square", [2, 13, 42], [-1, 5.6, -8], 54, [0, 0, -8], 36,
    actors=[who("khattaf", 0, 9, face="dead", prop="mic", clips=[{"clip": "holdMic", "at": -30}]),
            who("mum", -6.5, 3, 25, "happyArcs"), who("saud", 6, 4.5, -25, "bigHappy"), who("mayor", 9.5, -6, -15)],
    crowds=[crowd(14, [-20, -24, -6, -6], 3), crowd(12, [3, -28, 20, -12], 4, walk=0.55, walkDir=90, bothWays=True),
            crowd(4, [13, -2, 20, 12], 8, walk=0.5, walkDir=0, bothWays=True)], start=40), caption="مدينتنا"))

# 2. side street
write("town_2_street", final(shot("street", [7.8, 8.5, -22], [7.3, 7.6, -70], 54, [7, 0, -58], 36,
    actors=[who("khattaf", 6, -44, face="cool"), who("saud", 9.6, -51, -20, "laugh")],
    crowds=[crowd(9, [3.5, -90, 11.5, -56], 11, walk=0.7, walkDir=0, bothWays=True)], start=30)))

# 3. school front (camera in the square looking west)
write("town_3_school", final(shot("school", [4, 10.5, -3], [-40, 7.4, -8], 58, [-32, 0, -7], 30,
    actors=[who("khattaf", -16, -3.5, 90, "neutralTalk"), who("saud", -21, -10, 80, "bigHappy")],
    crowds=[crowd(11, [-34, -18, -25, 4], 21)], start=20, params={"cart": False})))

# 4. seafront
write("town_4_sea", final(shot("sea", [9, 12, 27], [50, 5, -14], 56, [38, 0, -4], 34,
    actors=[who("khattaf", 33, 6, -70, "hollowShock"), who("mum", 35.5, -3, -70, "worried")],
    crowds=[crowd(8, [39, -32, 43.5, -8], 31, walk=0.6, walkDir=0, bothWays=True)], start=20, params={"car": False})))

# 5. everyone flying round the pajama above the square
pajama = {"type": "pajama", "pos": [0, 23, -9], "size": 9}
stuck = lambda name, at, roll, face: {**who(name, 0, -8, face=face), "stick": {"vfx": 0, "at": at, "from": -60, "roll": roll}}
write("town_5_flight", final(shot("flight", [0, 7.5, 42], [0, 14.6, -6], 58, [0, 0, -6], 36,
    actors=[who("khattaf", 0, 9, face="dead", prop="mic", clips=[{"clip": "holdMic", "at": -30}]),
            stuck("mayor", [-4.8, -7, 1.6], 0.5, "laugh"), stuck("mum", [4.8, -7.2, 1.6], -0.45, "laugh"), stuck("saud", [5.8, 0.2, 1], -0.9, "bigHappy")],
    vfx=[pajama], crowds=[crowd(18, [-12, -18, 12, -2], 5, mood="cheer", fly={"start": 0, "stagger": 10, "rise": 30, "vfx": 0, "radius": [9, 7.6, 2]})],
    frames=120, start=90), caption="ضحّكك"))

# 6. high view of the town
write("town_6_high", final(shot("high", [-12, 100, 118], [4, -4, -44], 50, [0, 0, -20], 110,
    actors=[who("khattaf", 0, 9, face="dead"), who("mum", -8, 2, 20, "happyArcs"), who("saud", 8, 0, -20, "laugh")],
    crowds=[crowd(46, [-24, -24, 24, 22], 41, walk=0.3, bothWays=True, walkDir=90)], start=30)))

# clip: 5 s in the square. Saud and the mayor walk in, KHTTAF walks up with the microphone, mum and the crowd take off
N = 150
write("town_clip", final(shot("clip", [1, 10, 39], [0, 7.4, -8], 54, [0, 0, -8], 36, frames=N, pos2=[0, 10.4, 41],
    actors=[
        {"character": "khattaf", "pos": [-9, 8], "path": [{"f": 0, "pos": [-9, 8]}, {"f": 90, "pos": [-1.2, 8]}, {"f": N, "pos": [-1.2, 8]}], "prop": "mic", "turn": {"f": 91, "yaw": 0},
         "clips": [{"clip": "walkLive", "at": 0}, {"clip": "rest", "at": 91}, {"clip": "holdMic", "at": 108}],
         "faces": [{"f": 0, "v": "neutralTalk"}, {"f": 60, "v": "hollowShock"}, {"f": 100, "v": "dead"}]},
        {"character": "mayor", "pos": [13, 2], "path": [{"f": 0, "pos": [13, 2]}, {"f": N, "pos": [4.5, -3]}], "clips": [{"clip": "walkLive", "at": 0}],
         "faces": [{"f": 0, "v": "neutralTalk"}, {"f": 80, "v": "hollowShock"}]},
        {"character": "mum", "pos": [6, 4], "faces": [{"f": 0, "v": "bigHappy"}, {"f": 30, "v": "laugh"}],
         "air": [key(0, [6, 0, 4]), key(40, [6, 0, 4]), key(80, [5.6, 11, 1], "out"), key(N, [4.4, 15, -2], "inOut")]},
        {"character": "saud", "pos": [-4, -4], "faces": [{"f": 0, "v": "laugh"}, {"f": 90, "v": "scream"}],
         "air": [key(0, [-4, 0, -4]), key(28, [-4, 0, -4]), key(64, [-3.4, 9, -4], "out"), key(N, [-2, 13, -5], "inOut")]},
    ],
    vfx=[{"type": "pajama", "pos": [0, 19, -10], "size": 7, "move": [key(0, [-15, -1.5, -20]), key(70, [0, 0, 0], "out"), key(N, [2, 1.5, 0])]}],
    crowds=[crowd(16, [-16, -22, 14, -5], 9, mood="cheer", fly={"start": 45, "stagger": 55, "rise": 45, "vfx": 0, "radius": [8.5, 6, 2]}),
            crowd(8, [11, -26, 22, -12], 4, walk=0.8, walkDir=90, bothWays=True)]), scale=1, size=(540, 720)), still=False)
json.dump(jobs, open(os.path.join(here, "town_jobs.json"), "w"))
print("ok")
