# whole-film sound: original synthesised music that changes by level, effects on the drawn contacts,
# everything held at least 22 dB under the narrator while he speaks.  python3 sound.py -> audio/mix.wav
import json, os, re, subprocess, sys, numpy as np
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
src = open(f'{D}/../audio/sound.py').read()
exec(src[src.index('rng = np.random'):src.index("if '--list' in sys.argv")])  # the approved effect synths
TL = json.load(open(f'{D}/tl.json'))
LN, DUR = TL['lines'], TL['dur']
N = int(SR * DUR)

# ---- effects: line: "name@seconds[:gain]"  (negative seconds count from the end of the line)
CUES = '''
0 whoosh@0:-10 piano_crash@1.08:0 jangle@1.3:-14
1 swish@0:-10 ding@.9:-12
2 tick@.3:-6 tick@1.3:-6 swish@-.25:-10
3 riser@-.9:-12 piano_crash@-.05:0
4 boing@2.05:-16
5 whoosh@0:-10 thud@.9:-14
8 whoosh@.16:-12 thud@1.1:-8
9 pop@2.0:-12
10 pop@.6:-12
17 step@.4:-14 step@1.0:-14
18 creak@.5:-16
19 scratch@.4:-8 pop@.9:-10
20 pop@.45:-12
21 whoosh@0:-8 piano_crash@.35:0 jangle@.6:-10 thud@1.15:-8
22 pop@1.6:-12
23 tick@.3:-8 tick@1.3:-8
24 thud@.8:-8 boing@1.0:-12
25 scrib@.4:-14
26 tick@.6:-8 tick@1.6:-8
28 pop@.5:-14
29 tick@.2:-6 tick@1.2:-6 tick@2.2:-6
30 tick@.5:-8
31 riser@.6:-16:1.0 piano_crash@1.65:0 jangle@1.8:-8
32 jangle@.2:-14 thud@.6:-12
33 pop@.8:-12
36 page@.5:-14 scrib@1.0:-16
37 pop@.8:-14 ding@1.8:-16 boing@3.45:-12
38 alarm@.9:-22:1.2
39 thud@1.35:-8 scrib@2.4:-14
40 thud@1.35:-6 knock@1.4:-14
41 tick@1.0:-10
42 clink@.6:-18
43 thud@1.9:-8 thud@2.35:-6 clink@2.4:-14
45 clink@.8:-16 clink@1.6:-16 ding@2.9:-12
46 page@.5:-16 pop@1.4:-16
48 boing@.4:-14 thud@.85:-10
49 whoosh@.3:-14 thud@1.1:-8
50 step@.5:-14 step@1.2:-14 thud@3.1:-6
51 page@.6:-16 pop@1.6:-16
52 tick@.5:-10 tick@1.5:-10
54 pop@2.4:-12
55 thud@3.0:-8
56 ding@1.5:-10 cheer@1.6:-22
57 page@.6:-16 clink@1.6:-16
58 clink@.7:-16
59 thud@.25:-10 thud@1.35:-8 cheer@1.3:-18
60 pop@.5:-16
61 pop@.4:-16 pop@1.4:-16
62 heartbeat@.3:-16:2.5 sting@4.1:-14
64 step@.4:-18 step@1.1:-18 pop@1.6:-16
65 gasp@1.5:-12 riser@.8:-18:1.6
66 whoosh@.4:-16 gasp@.5:-16
67 piano_crash@.15:-2 clink@.2:-8 boing@1.4:-14
68 whoosh@1.2:-14 thud@1.7:-4 pop@1.9:-14
69 bike@.5:-18 step@1.0:-16 gasp@1.4:-14
70 thud@.65:-2 splash@.7:-6 pop@.95:-14
71 step@.8:-16 whoosh@1.3:-12 thud@1.9:-2
72 whoosh@.6:-16:.9 whoosh@1.9:-16:.9
74 thud@.35:-2 bong@.36:-14:1.5 whoosh@.5:-14
75 scrib@.2:-14 scrib@1.1:-14 pop@1.4:-16
76 cheer@.5:-20
77 lick@1.0:-16 lick@2.2:-18
78 flutter@.4:-18
79 page@.4:-16 pop@1.3:-14
80 pop@.3:-18 pop@.9:-18 pop@1.5:-18 ding@1.4:-16
82 step@.4:-16 riser@.6:-18:.8 bong@1.45:-4:2.2 thud@1.45:-4
83 knock@.3:-20 gasp@1.9:-8 step@2.6:-10 step@2.9:-10
84 thud@.4:-10 boing@.6:-16 ding@.7:-16
85 page@.3:-16 page@1.2:-16 page@2.1:-16
87 whoosh@1.1:-8 thud@1.1:-4 thud@2.4:-8 alarm@.1:-24:.8
88 snore@.1:-14:1.3 gasp@1.4:-8
89 thud@.6:-4 thud@-2.6:-4 whoosh@.65:-12 whoosh@-2.55:-12
90 step@.3:-16 step@.8:-16
92 snore@2.8:-18
93 clink@.9:-18 clink@2.2:-18
94 thud@.95:-14 thud@1.55:-14 thud@2.15:-14 thud@2.75:-14 thud@3.35:-14 clink@4.2:-12 pop@4.4:-14
95 whoosh@.15:-12 boing@.5:-14
97 scrib@.1:-16 scrib@.9:-16
98 flutter@.5:-16 ding@1.0:-18
99 whoosh@.2:-18 pop@.9:-14
100 tick@1.5:-8 tick@2.5:-8
101 tick@.3:-8 tick@.7:-8 tick@1.1:-8 sting@1.7:-10
102 whoosh@.7:-12 thud@.9:0 boom_soft@.95:-10
103 flutter@.8:-22
105 whoosh@1.15:-10 thud@1.5:-10 flutter@1.55:-16
106 creak@1.9:-14 step@2.6:-16 thud@3.75:-10
108 creak@1.9:-18 whoosh@2.35:-14 thud@2.6:-2
109 knock@1.55:-8
110 creak@2.6:-14
111 pop@.6:-16
112 tick@.3:-6 tick@-1.9:-6 tick@-1.1:-6 ding@-.35:-8
113 thud@.6:-8 boing@.7:-14
114 gasp@.1:-10 boing@.6:-14
115 pop@.2:-16
116 laugh@.1:-20
117 pop@.1:-14 scratch@1.0:-18 pop@1.9:-14 scratch@2.9:-18 pop@3.6:-14
118 scrib@.3:-16 scrib@1.4:-16 scrib@2.6:-16
119 step@.5:-18 step@1.2:-18 lick@2.8:-18
121 clink@.4:-16
122 tick@-2.4:-8 tick@-1.4:-8 thud@-.45:-4
123 thud@.5:-10
124 thud@.1:-12 gasp@1.4:-16
126 cheer@.4:-18 ding@.7:-10
128 ding@.5:-14 boing@.9:-16 boing@1.6:-18
129 ding@3.4:-18 ding@4.1:-18 ding@4.8:-18
131 step@1.0:-18 step@1.7:-18
132 clink@1.4:-22
133 creak@.2:-16 step@1.0:-18
136 laugh@1.6:-24
140 whoosh@1.3:-22
141 heartbeat@.5:-22:2.4
143 step@.3:-22
144 step@.4:-20 ding@1.2:-12
145 tick@.5:-10 tick@1.5:-10 tick@2.5:-8
146 tick@.4:-10 tick@1.4:-10
147 boom_soft@.2:-14
148 tap@.4:-14 tap@.7:-14 tap@1.0:-14 tap@1.6:-14
151 ding@.3:-14 ding@.75:-16 ding@1.2:-16 ding@1.65:-16 sting@2.1:-12
152 riser@.4:-16:2.6
153 gasp@.3:-12 step@.6:-14 step@1.0:-14 step@1.5:-14
155 splash@.8:-20 splash@1.9:-20
156 whoosh@.3:-14 thud@1.4:-10 page@2.0:-12 page@2.5:-12
157 scrib@.6:-16 ding@4.7:-10
158 creak@1.0:-16 step@.4:-18 step@1.1:-18
159 boom_soft@.2:-10 riser@.5:-20:2.0
160 gasp@.3:-10
161 heartbeat@.3:-12:3.0 ding@-1.6:-14
163 thud@-1.75:2 piano_crash@-1.75:-6 boom_soft@-1.7:-2 clink@-1.2:-8
164 tap@.3:-14 tap@.5:-12 tap@.8:-14 tap@1.1:-16 tap@1.4:-16 tick@.1:-8
165 pop@.2:-16 cheer@-1.7:-16
167 heartbeat@.6:-14:3.4
168 cheer@.4:-14 pop@.2:-16 pop@.4:-16 pop@.6:-16
169 tick@.4:-8 tick@1.4:-8 tick@2.4:-8
170 riser@.3:-18:2.6 sting@.5:-12
171 step@.4:-20 step@1.2:-20 step@2.0:-20 step@2.8:-20
175 knock@.3:-8 knock@1.0:-12
177 creak@3.4:-18
178 step@.8:-20
181 clink@1.0:-22
182 thud@3.75:-12
183 page@1.9:-18 step@2.8:-22
184 creak@.6:-18
187 step@.9:-22 thud@3.3:-14
188 whoosh@.5:-18 boing@1.6:-20
189 scrib@.5:-18 scrib@1.6:-18 scrib@3.4:-18
190 thud@.05:-10 scrib@1.1:-18
191 boom_soft@.4:-20
193 page@.5:-20 scrib@1.0:-20
194 scrib@.2:-18 scrib@1.2:-18 scrib@2.1:-18
195 scrib@.2:-18 pop@.9:-18 pop@1.2:-18 scrib@1.6:-18
196 scrib@.3:-18 pop@.3:-18 scrib@2.4:-18
197 scrib@.9:-18
198 pop@.1:-16 pop@.55:-16 pop@1.1:-16 pop@1.65:-16
199 tick@.4:-12 tick@1.4:-12
203 creak@.5:-12
204 step@.8:-14 step@1.2:-14 thud@-1.6:-14 ding@-1.5:-16
205 scratch@.4:-16 step@1.0:-16
206 thud@.15:-8
208 page@1.0:-14
209 tap@1.2:-14 tap@2.35:-14 tap@3.5:-14
210 riser@.3:-18:2.2 ding@2.6:-14
211 scratch@.25:-6 page@.5:-12
212 step@.2:-12 step@.6:-12 gasp@1.1:-14
213 step@.6:-18 tap@2.5:-10 ding@2.6:-16
214 pop@.15:-14 pop@.35:-14 pop@.55:-14
215 step@.5:-18 step@1.3:-18 step@2.1:-18
216 page@1.1:-10 tap@2.65:-10
217 pop@.05:-14 pop@.25:-14 pop@.45:-14 pop@.65:-14
218 creak@.2:-18 step@.8:-22
219 tap@2.4:-12 ding@2.45:-18
220 pop@.05:-16 pop@.25:-16 pop@.45:-16 pop@.65:-16 pop@.85:-16
222 tap@1.2:-16 tap@2.6:-16 tap@4.0:-16
223 step@.3:-18 step@.7:-18 step@1.1:-18 step@1.5:-18 step@1.9:-18
224 ding@.5:-18 ding@1.4:-18 ding@2.6:-18
225 tap@4.4:-10 ding@4.45:-14
226 ding@1.6:-16 ding@2.6:-16 ding@3.4:-16 ding@4.4:-14
227 pop@.4:-18 pop@.6:-18 pop@.8:-18 pop@1.0:-18 jangle@1.7:-22
228 tick@.1:-6 tick@1.0:-6 tick@1.9:-6
229 piano_crash@0:-2 boom_soft@0:0 jangle@.1:-14
230 whoosh@.2:-14 whoosh@-2.4:-14
231 cheer@1.3:-14
232 laugh@2.0:-18
234 step@.2:-10 step@.45:-10 step@.7:-10 step@.95:-10 thud@1.5:-10
237 ding@1.4:-22
238 step@.4:-20 step@1.1:-20 snore@2.4:-20
239 ring@.05:-10 ring@.9:-14
240 tick@.6:-6 tick@2.4:-6
241 tick@.2:-6 tick@1.6:-6 tick@3.6:-6 boing@1.7:-18 boing@3.7:-18
242 tick@.05:-4 tick@1.3:-4
243 boom_soft@.2:-6 ding@.3:-16
245 ding@1.0:-22
247 boom_soft@.6:-16
249 thud@1.0:-14
250 laugh@.6:-26 tick@-3.6:-16
252 whoosh@.9:-14 thud@1.4:-8 pop@1.5:-10
253 ding@.4:-10 ding@.8:-14
254 page@.4:-16
255 whoosh@1.5:-12 piano_crash@2.4:-6
'''

def creak(o):
    n = int(SR * .5); t = np.arange(n) / SR; f = 180 + 140 * t * 2
    return lp(tone(f, .5, 'saw') * (np.sin(2 * np.pi * 27 * t) > 0), .12) * np.sin(np.pi * np.linspace(0, 1, n)) * .7
def splash(o):
    n = int(SR * .45); return lp(noise(.45), .3) * env(n, .005, .12) * 1.2
L.update(creak=creak, splash=splash)

def effects():
    b = np.zeros(N, np.float32); cache = {}
    for line in CUES.split('\n'):
        if not line.strip(): continue
        i, *items = line.split(); i = int(i)
        for it in items:
            name, rest = it.split('@'); parts = rest.split(':')
            at = float(parts[0]); gain = float(parts[1]) if len(parts) > 1 else -8
            d = float(parts[2]) if len(parts) > 2 else None
            if (name, d) not in cache: cache[name, d] = L[name]({'d': d} if d else {}).astype(np.float32)
            x = cache[name, d]
            s = int(SR * (LN[i]['t'] + (at if at >= 0 else LN[i]['d'] + at)))
            if i < len(LN) - 1: assert at < LN[i]['d'] + .3, (i, it, LN[i]['d'])
            k = min(len(x), N - s)
            if k > 0: b[s:s + k] += x[:k] * 10 ** (gain / 20)
    b /= max(1e-9, np.abs(b).max()); return np.tanh(b * 1.8) / np.tanh(1.8)

# ---- original music, one mood per stretch of the story
mt = lambda m: 440 * 2 ** ((m - 69) / 12)
def bell(m, d=2.2): n = int(SR * d); f = mt(m); return (tone(f, d) + .35 * tone(2 * f, d) * env(n, .001, .3) + .12 * tone(4.02 * f, d) * env(n, .001, .08)) * env(n, .003, .6)
def pluck(m, d=.7): n = int(SR * d); f = mt(m); return (tone(f, d) + .45 * tone(2 * f, d) * env(n, .001, .08) + .2 * tone(3 * f, d) * env(n, .001, .05)) * env(n, .003, .13)
def pad(m, d):
    n = int(SR * d); f = mt(m); t = np.arange(n) / SR; e = np.clip(np.minimum(t / .7, (d - t) / .7), 0, 1)
    return sum(tone(f * x, d) for x in (1, 1.004, .997)) * e / 3 + .2 * tone(2 * f, d) * e
def brass(m, d=.5): n = int(SR * d); f = mt(m); return lp(tone(f, d, 'saw') + .5 * tone(f * 1.005, d, 'saw'), .14) * env(n, .03, .3)
NOTES = {}
def note(fn, m, d):
    if (fn.__name__, m, round(d, 3)) not in NOTES: NOTES[fn.__name__, m, round(d, 3)] = fn(m, d).astype(np.float32)
    return NOTES[fn.__name__, m, round(d, 3)]
CH = dict(Am=[57, 60, 64], F=[53, 57, 60], C=[48, 55, 64], G=[55, 59, 62], Dm=[50, 57, 65], Em=[52, 59, 67], E=[52, 56, 59], Bb=[46, 53, 62])

def music():
    mus = np.zeros((N, 2), np.float32)
    def M(t, x, g, p=0.0):
        i = int(SR * t); k = min(len(x), N - i)
        if i < 0 or k <= 0: return
        mus[i:i + k, 0] += x[:k] * g * (1 - max(0, p)); mus[i:i + k, 1] += x[:k] * g * (1 + min(0, p))
    def mood(a, b, chords, bpm, kind, g):
        bt = 60 / bpm; t = a; i = 0
        hat = (hp(noise(.04), .5) * env(int(SR * .04), .001, .01)).astype(np.float32)
        kick = (tone(np.linspace(110, 45, int(SR * .18)), .18) * env(int(SR * .18), .002, .05)).astype(np.float32)
        while t < b - .05:
            c = [CH[x] for x in chords.split()][(i // 8) % len(chords.split())]
            if i % 8 == 0:
                d = min(8 * bt / 2 + .7, b - t + .25)
                for m in c: M(t, note(pad, m, d), g * dict(fun=.16, hero=.28, warm=.4, full=.45).get(kind, .34))
                M(t, note(pluck, c[0] - 12 if c[0] > 50 else c[0], .9), g * (.9 if kind == 'fun' else .35))
            s = i % 8
            if kind == 'fun':
                if s in (0, 3, 4, 6): M(t, note(pluck, c[[0, 0, 0, 1, 2, 0, 1, 0][s]] + 12, .7), g * .8, .3)
                if i % 2: M(t, hat, g * .25, -.3)
            elif kind == 'hero':
                if s in (0, 2, 3, 4, 6): M(t, note(brass, c[[0, 0, 1, 2, 2, 1, 1, 0][s]] + 12, .5), g * .55, .2)
                if s % 2 == 0: M(t, kick, g * .8)
                else: M(t, hat, g * .2, -.3)
            elif kind == 'tired':
                if s % 4 == 0: M(t, note(pluck, c[(i // 4) % 3], .9), g * .55, .2 if i % 8 else -.2)
            elif kind == 'tender':
                if s % 2 == 0: M(t, note(bell, c[[0, 1, 2, 1][s // 2]] + 12, 2.2), g * .42, .25 if s % 4 else -.25)
            elif kind == 'sad':
                if s in (0, 5): M(t, note(bell, c[(i // 5) % 3] + 12, 2.2), g * .4, .25 if s else -.25)
            elif kind == 'threat':
                if s % 2 == 0: M(t, note(brass, c[0] - 12, .4), g * .6)
                if s in (0, 1): M(t, kick, g * 1.0)
                if s == 6: M(t, note(bell, c[1] + 24, 1.6), g * .22, .4)
            elif kind in ('warm', 'full'):
                M(t, note(bell, c[[0, 1, 2, 1, 0, 2, 1, 2][s]] + 12, 1.6), g * .38, .3 * (-1) ** i)
                if kind == 'full' and s % 4 == 0:
                    for m in c: M(t, note(pad, m + 12, min(2.5, b - t + .2)), g * .22)
            t += bt / 2; i += 1
    T = lambda i, off=0.0: LN[i]['t'] + (off if off >= 0 else LN[i]['d'] + off)
    for a, b, ch, bpm, kind, g in (
        (0, T(3, -1.0), 'C G', 118, 'fun', 1.0), (T(4), T(16), 'Am F', 76, 'sad', .8),
        (T(16), T(31), 'C F G C', 116, 'fun', .9), (T(32), T(35), 'Dm Am', 74, 'tired', .9),
        (T(35), T(59), 'F C Dm G', 112, 'fun', .85), (T(59), T(63), 'Am E', 84, 'threat', .7),
        (T(63), T(83), 'C G Am F', 112, 'hero', .85), (T(83), T(86), 'Am F', 80, 'threat', .6),
        (T(86), T(97), 'Dm Bb F C', 70, 'tired', .9), (T(97), T(103), 'C Am F G', 92, 'warm', .8),
        (T(103), T(107), 'Am F Dm E', 66, 'sad', .9), (T(107), T(119), 'F C Dm Bb', 84, 'tender', .85),
        (T(119), T(129), 'C G Am F', 114, 'fun', .85), (T(129), T(130), 'Am E', 70, 'sad', .6),
        (T(130), T(140), 'F Am Bb C', 72, 'tender', .85), (T(140), T(145), 'Dm Am', 60, 'sad', .6),
        (T(145), T(147), 'Am E', 88, 'threat', .6), (T(147), T(150), 'F C Bb C', 66, 'tender', .8),
        (T(150), T(163, -3.8), 'Am Am F E', 100, 'threat', .9),  # silence, then the hit
        (T(164), T(169), 'C F G C', 108, 'hero', .85), (T(169), T(172), 'Am F E Am', 72, 'threat', .7),
        (T(172), T(188), 'Am Dm F E', 62, 'sad', .9), (T(188), T(193), 'Dm Bb F C', 68, 'tender', .85),
        (T(193), T(200), 'F C G Am', 88, 'tender', .8), (T(200), T(209), 'Am F C G', 96, 'threat', .6),
        (T(209), T(218), 'F G Am C', 96, 'warm', .8), (T(218), T(228), 'C G Am F', 104, 'hero', .85),
        (T(229), T(233), 'C F G C', 112, 'hero', .9), (T(233), T(238), 'F C Dm G', 76, 'warm', .8),
        (T(238), T(242, -2.2), 'Am E', 66, 'sad', .6),  # silence, then the hug arrives
        (T(243, .1), T(248), 'F C Bb F', 72, 'full', .9), (T(248), T(251), 'C Am F G', 66, 'tender', .9),
        (T(251), T(252), 'F G C C', 78, 'full', 1.0), (T(252), DUR, 'C G Am F', 110, 'fun', .8)):
        mood(a, b, ch, bpm, kind, g)
    for a, b in ((T(163, -3.75), T(163, -1.75)), (T(228, -1.8), T(229)), (T(242, -2.0), T(243))):  # dead silence
        mus[int(a * SR):int(b * SR)] = 0
    mus /= max(1e-9, np.abs(mus).max()); mus[-int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR), dtype=np.float32)[:, None]
    return mus

# ---- mix
H_ = 2400  # 50 ms
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def rms(x): return np.sqrt((x[:len(x) // H_ * H_] ** 2).reshape(-1, H_, x.shape[1]).mean((1, 2)) + 1e-20)
db = lambda a: 20 * np.log10(a + 1e-12)
def curve(g): return np.interp(np.arange(N, dtype=np.float64), (np.arange(len(g)) + .5) * H_, g).astype(np.float32)[:, None]

if __name__ == '__main__':
    os.makedirs(f'{D}/audio', exist_ok=True)
    v = load(f'{D}/audio/vo.wav'); v = np.pad(v, ((0, max(0, N - len(v))), (0, 0)))[:N]
    rv = rms(v); talk = db(rv) > db(np.percentile(rv, 95)) - 25
    L_ = db(np.sqrt(np.mean(rv[talk] ** 2)))
    s = np.repeat(effects()[:, None], 2, 1); m = music()
    def place(x, pct, under):
        r = rms(x); r = r[r > 1e-4]; x *= 10 ** ((L_ - under - db(np.percentile(r, pct))) / 20); return x
    m = place(m, 50, 24); s = place(s, 92, 15)
    g = np.convolve(talk.astype(float), np.ones(9) / 9, 'same'); g = np.maximum(g, np.r_[g[3:], np.zeros(3)])
    e = curve(g); m *= 10 ** (-5 * e / 20); s *= 10 ** (-5 * e / 20); bed = m + s; del m, s, e
    rb = rms(bed); cap = 10 ** ((L_ - np.where(g > .05, 23.0, 9.0)) / 20)
    c = np.minimum(1, cap / rb); c = np.minimum(c, np.minimum(np.r_[c[1:], 1], np.r_[1, c[:-1]]))
    bed *= curve(c)
    margin = L_ - db(rms(bed))[talk]
    gaps = L_ - db(rms(bed))[~talk]
    print(f'voice {L_:.1f} dBFS; bed under voice while he speaks: min {margin.min():.1f} dB, worst 1% {np.percentile(margin, 1):.1f}, median {np.median(margin):.1f} dB over {talk.sum() * .05:.0f} s; loudest gap hit {gaps.min():.1f} dB under')
    assert margin.min() >= 22, 'effects or music too loud under the voice'
    x = (v + bed).astype(np.float32); del v, bed
    def lufs(f):
        err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode()
        return re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1], re.findall(r'Peak:\s+(-?[\d.]+) dBFS', err)[-1]
    x.tofile(f'{D}/audio/mix.f32'); raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', f'{D}/audio/mix.f32']
    gain = 10 ** ((-14 - float(lufs(raw)[0])) / 20); (x * np.float32(gain)).tofile(f'{D}/audio/mix.f32')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *raw, '-af', 'alimiter=limit=0.84:level=false:attack=2:release=60', '-ar', str(SR), f'{D}/audio/mix.wav'], check=True)
    os.remove(f'{D}/audio/mix.f32')
    print('mix.wav loudness %s LUFS, peak %s dBFS, %.1f s' % (*lufs(['-i', f'{D}/audio/mix.wav']), DUR))
