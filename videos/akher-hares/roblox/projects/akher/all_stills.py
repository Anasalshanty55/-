import json, subprocess, sys
S = json.load(open("projects/akher/shots.json"))["shots"]["shots"]; st = [0]
for s in S: st.append(st[-1] + s["frames"])
ids = [int(x) for x in sys.argv[2:]] or range(1, len(S) + 1)
fr, lab = [], []
for i in ids:
    for u, c in ((.15, "a"), (.5, "b"), (.85, "c")):
        fr.append(str(st[i - 1] + int(S[i - 1]["frames"] * u))); lab.append(f"{i}{c}")
r = subprocess.run(["bash", "projects/akher/stills.sh", sys.argv[1], ",".join(lab), "9", "36", *fr], capture_output=True, text=True)
print("\n".join(l[:300] for l in (r.stdout + r.stderr).split("\n") if "Error" in l)[:1500])
