# 8 consecutive stills 0.1 s apart per shot: strips.py out.jpg shot[:startFraction] ...
import json, subprocess, sys
S = json.load(open("projects/akher/shots.json"))["shots"]["shots"]; fr, lab = [], []
for arg in sys.argv[2:]:
    i, u = (arg + ":0.35").split(":")[:2]; i = int(i); t0 = sum(s["frames"] for s in S[:i - 1])
    a = t0 + int(S[i - 1]["frames"] * float(u))
    for k in range(8): fr.append(str(a + k * 3)); lab.append(f"{i}.{k}")
r = subprocess.run(["bash", "projects/akher/stills.sh", sys.argv[1], ",".join(lab), "8", "48", *fr], capture_output=True, text=True)
print("\n".join(l[:300] for l in (r.stdout + r.stderr).split("\n") if "Error" in l)[:1500])
