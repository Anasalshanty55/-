# voice/raw*.wav + whisper words + script.md -> audio/vo.wav (speed-matched, level-matched) + tl.json
# The approved sample opening (../audio/vo.wav, 0-18.4 s) is reused. Silence is added only at
# level cards and at the script's (صمت Nث) beats, cut at the quietest point between two lines.
import os, re, json, difflib, subprocess, numpy as np
from tr_check import norm
D = os.path.dirname(os.path.abspath(__file__)); SR = 24000
SPEED, CARD, SAMPLE_END = 1.13, 2.0, 18.4
GROUPS = [[0, 1], [2], [3], [4, 5], [6, 7], [8], [9], [10, 11]]

def load(path, af='anull'):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                        capture_output=True, check=True).stdout, np.float32).copy()

def level(a):  # RMS of the spoken parts
    n = len(a) // 1200 * 1200; r = np.sqrt((a[:n].reshape(-1, 1200) ** 2).mean(1))
    return np.sqrt((r[r > r.max() * .08] ** 2).mean())

def script():
    L = []
    for l in open(D + '/script.md').read().split('\n## جدول الضربات')[0].split('\n'):
        if l.startswith('## ') and '(' in l: L.append([])
        elif L and ' | ' in l and not l.startswith('المنطوق'):
            a, v = l.split(' | ', 1); m = re.search(r'صمت (\d+)ث', v)
            L[-1].append(dict(text=a, seen=v, sil=int(m[1]) if m else 0))
    assert len(L) == 12, len(L)
    return L

def line_times(words, lines, dur):  # start time of each line in the raw chunk
    ref = [(i, norm(w)) for i, x in enumerate(lines) for w in x['text'].split()]
    sm = difflib.SequenceMatcher(None, [w for _, w in ref], [norm(w[0]) for w in words], autojunk=False)
    at = {}
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): at[a + k] = words[b + k]
    idx = sorted(at)
    first, n = [], 0
    for x in lines:
        first.append(n); n += len(x['text'].split())
    out = []
    for i in first:  # matched word at the line start, else interpolate between neighbours
        if i in at: out.append(at[i][1]); continue
        lo = max([j for j in idx if j < i], default=None); hi = min([j for j in idx if j > i], default=None)
        t0, i0 = (at[lo][2], lo) if lo is not None else (0.0, 0)
        t1, i1 = (at[hi][1], hi) if hi is not None else (dur, len(ref))
        out.append(t0 + (t1 - t0) * (i - i0 - 1) / max(1, i1 - i0 - 1))
    return out

def quiet(a, t, back=.45, fwd=.08):  # quietest 20 ms just before a word onset
    i0, i1 = max(0, int((t - back) * SR)), min(len(a), int((t + fwd) * SR))
    if i1 - i0 < 480: return i0
    r = np.convolve(a[i0:i1] ** 2, np.ones(480) / 480, 'valid')
    return i0 + int(np.argmin(r)) + 240

if __name__ == '__main__':
    L = script()
    base = load(D + '/../audio/vo.wav')[:int(SAMPLE_END * SR)]
    ref = level(base)
    out, tl, T = [base], [], SAMPLE_END
    sample_words = [0.0, 3.3, 8.2, 12.9]  # line starts inside the approved sample
    for i, x in enumerate(L[0][:4]):
        tl.append(dict(x, lv=0, t=sample_words[i], src='sample'))
    for c, g in enumerate(GROUPS, 1):
        if not os.path.exists(f'{D}/voice/w{c}.json'):
            print('no words for chunk', c, '- stopping here'); break
        a = load(f'{D}/voice/raw{c}.flac', f'atempo={SPEED}')
        a *= ref / level(a)
        words = [(w, s / SPEED, e / SPEED) for w, s, e in json.load(open(f'{D}/voice/w{c}.json'))]
        lines = [dict(x, lv=lv, first=(k == 0 and lv > 0 and lv < 11)) for lv in g for k, x in enumerate(L[lv][4 if lv == 0 else 0:])]
        st = line_times(words, lines, len(a) / SR)
        cuts = [0] + [quiet(a, s) for s in st[1:]] + [len(a)]
        for k, x in enumerate(lines):
            if x.pop('first'):
                out.append(np.zeros(int(CARD * SR), np.float32)); tl.append(dict(text='', seen='بطاقة المستوى', lv=x['lv'], t=T, card=True, sil=0)); T += CARD
            seg = a[cuts[k]:cuts[k + 1]]
            if x['sil'] and len(seg) > 240:
                seg = seg.copy(); seg[-240:] *= np.linspace(1, 0, 240)
            tl.append(dict(x, t=round(T, 3)))
            out.append(seg); T += len(seg) / SR
            if x['sil']:
                out.append(np.zeros(int(x['sil'] * SR), np.float32)); T += x['sil']
    y = np.concatenate(out)
    peak = np.abs(y).max()
    os.makedirs(D + '/audio', exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.95:level=false', '-ar', '48000',
                    D + '/audio/vo.wav'], input=y.astype(np.float32).tobytes(), check=True)
    for a, b in zip(tl, tl[1:]):
        a['d'] = round(b['t'] - a['t'], 3)
        assert a['d'] > .2, (a, b)
    tl[-1]['d'] = round(T - tl[-1]['t'], 3)
    json.dump(dict(dur=T, lines=tl), open(D + '/tl.json', 'w'), ensure_ascii=False, indent=0)
    print(f'total {int(T//60)}:{T%60:04.1f}  lines {len(tl)}  peak {peak:.2f}')
