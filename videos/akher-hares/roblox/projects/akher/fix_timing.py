# Whisper word starts often sit inside a pause. Re-assign words to the narration's real speech runs (DP), keeping close to Whisper.
import json, re
W = json.load(open("words_whisper.json", encoding="utf-8")); words = W["words"]; sil = json.load(open("sil.json"))
segs, t = [], 0.0
for a, b in sil:
    if a - t > 0.08: segs.append((t, a))
    t = b
if W["speech_end"] - t > 0.08: segs.append((t, W["speech_end"]))
ln = [len(re.sub(r"[^\w]", "", w["w"])) + 1.0 for w in words]
rate = sum(b - a for a, b in segs) / sum(ln)
punct = [bool(re.search(r"[!؟.,،:]$", w["w"])) for w in words]
N, S = len(words), len(segs); INF = 1e18
best = [[INF] * (N + 1) for _ in range(S + 1)]; back = [[0] * (N + 1) for _ in range(S + 1)]; best[0][0] = 0
for s, (a, b) in enumerate(segs):
    for i in range(N + 1):
        if best[s][i] >= INF: continue
        dur = 0
        for j in range(i, min(N, i + 16) + 1):
            if j > i:
                dur += ln[j - 1] * rate
                mid = (words[i]["t"] + words[j - 1]["end"]) / 2
                cost = ((b - a) - dur) ** 2 + 0.35 * min(9, (mid - (a + b) / 2) ** 2) + (0 if punct[j - 1] or j == N else 0.12)
            else: cost = (b - a) ** 2 * 4          # a run with no word (breath, tail)
            if best[s][i] + cost < best[s + 1][j]: best[s + 1][j] = best[s][i] + cost; back[s + 1][j] = i
j = N
for s in range(S, 0, -1):
    i = back[s][j]; a, b = segs[s - 1]; tot = sum(ln[i:j]); c = a
    for k in range(i, j):
        d = (b - a) * ln[k] / tot; words[k] = {"w": words[k]["w"], "t": round(c, 3), "end": round(c + d, 3)}; c += d
    j = i
assert j == 0 and all(x["t"] <= y["t"] for x, y in zip(words, words[1:]))
json.dump({"speech_end": W["speech_end"], "words": words}, open("words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
