#!/usr/bin/env python3
"""Narration (S sounds softened by deess.py) + effects + a quiet synthesised music bed -> ../final/mix.wav, with the levels printed.
The bed is limited against the voice: at least 22 dB under it while he speaks, 17 dB under it in the gaps."""
import json, os, subprocess, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE); SFX = P + '/../../blocky-studio/sfx'
SR = 44100; N = int(2706 / 30 * SR)
rng = np.random.default_rng(7)

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

shots = json.load(open(P + '/final.json'))['shots']['shots']
start = [0]
for s in shots: start.append(start[-1] + s['frames'])
at = lambda shot, local=0: (start[shot - 1] + local) / 30           # seconds of a frame inside a numbered shot
end = lambda shot: start[shot] / 30

bg = np.zeros(N, np.float32)
def put(x, t, level=1.0):
    i = max(0, int(t * SR)); x = x[:max(0, N - i)]
    bg[i:i + len(x)] += x * level
def sfx(name, t, level=1.0, dur=None, lead=0.0):
    x = load(f'{SFX}/{name}.wav'); x = x / (np.abs(x).max() + 1e-9)
    if dur:                                                          # a layer: loop, with soft ends
        x = np.resize(x, int(dur * SR)); f = min(len(x) // 2, int(0.25 * SR)); r = np.linspace(0, 1, f); x[:f] *= r; x[-f:] *= r[::-1]
    put(x, t - lead, level)

# ---- synthesised sounds
def env(d, a=0.005, r=None):
    t = np.arange(int(d * SR)) / SR
    return t, np.minimum(1, t / a) * np.exp(-t / (r or d / 4))
def noise(d, lo, hi, a=0.01, r=None):
    t, e = env(d, a, r); X = np.fft.rfft(rng.standard_normal(len(t))); f = np.fft.rfftfreq(len(t), 1 / SR)
    X[(f < lo) | (f > hi)] = 0; x = np.fft.irfft(X, len(t)); return (x / (np.abs(x).max() + 1e-9) * e).astype(np.float32)
def tone(d, f0, f1, a=0.005, r=None):
    t, e = env(d, a, r); f = f0 * (f1 / f0) ** (t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * e).astype(np.float32)
def add(*xs):
    n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
step = lambda heavy=False: add(noise(0.09, 80 if heavy else 200, 900 if heavy else 2500, r=0.02), tone(0.09, 110, 60, r=0.02) * (0.9 if heavy else 0.4))
thud = lambda: add(tone(0.3, 120, 45, r=0.08), noise(0.2, 100, 1200, r=0.04) * 0.5)
cough = lambda: add(noise(0.16, 300, 2200, r=0.05), tone(0.14, 240, 130, r=0.05) * 0.6)
brush = lambda: noise(0.11, 2500, 7500, a=0.03, r=0.05)
slurp = lambda: add(noise(0.28, 500, 2600, a=0.08, r=0.09) * 0.5, tone(0.28, 280, 720, a=0.05, r=0.1) * 0.7)
ting = lambda f=2600: add(tone(0.25, f, f * 0.99, r=0.06), tone(0.2, f * 1.53, f * 1.5, r=0.04) * 0.5)
def sneeze():
    t, _ = env(0.45); rise = noise(0.45, 700, 3000, a=0.4, r=9) * np.linspace(0, 1, len(t)) ** 2 * 0.5
    return np.concatenate([rise, add(noise(0.35, 900, 7000, r=0.09), tone(0.25, 620, 200, r=0.08) * 0.5)]).astype(np.float32)
def walk(shot, every, level=0.5, heavy=False, a=0, b=None):
    f = a
    while f < (b or shots[shot - 1]['frames']): put(step(heavy), at(shot, f), level * rng.uniform(0.75, 1)); f += every
def scrub(shot):
    for k in range(int(shots[shot - 1]['frames'] / 3.93)): put(brush(), at(shot) + k * 3.93 / 30, 0.45 if k % 2 else 0.3)

# ---- beds of the places
sfx('fire', 0, 0.28, dur=at(4)); sfx('fire', at(5), 0.28, dur=at(12) - at(5)); sfx('fire', at(12), 0.55, dur=end(13) - at(12)); sfx('fire', at(50), 0.28, dur=90.2 - at(50))
night = at(40), end(49)
t = np.arange(int((night[1] - night[0]) * SR)) / SR
crickets = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > 0.3) * np.clip(np.sin(2 * np.pi * 1.1 * t), 0, 1)
put((crickets * np.minimum(1, t / 0.5) * np.minimum(1, (t[-1] - t) / 0.5)).astype(np.float32), night[0], 0.07)
for k in np.arange(night[0], night[1], 1.7): put(noise(1.4, 150, 900, a=0.6, r=0.4), k, 0.14)

# ---- picture events
sfx('whoosh_quick', 0.0, 0.6); sfx('pop_c', at(1, 12), 0.7); walk(1, 5, 0.6, True, 0, 22)
sfx('transition', at(2), 0.45)
for s in (3, 4, 6, 44, 45): scrub(s)
sfx('whoosh_short', at(5), 0.5); walk(5, 9, 0.5, True)
sfx('pop_soft', at(6), 0.7)
sfx('whoosh_quick', at(7, 12), 0.7); sfx('pop_soft_in', at(7, 30), 0.8)
sfx('bell_pop', at(8, 8), 0.45)
sfx('pop_b', at(10), 0.55)
sfx('drip', at(11, 8), 0.5)
walk(12, 8, 0.55)
sfx('hiss', at(13, 20), 0.5); sfx('riser', end(13), 0.35, lead=1.84)
sfx('hiss', at(14), 0.5); sfx('crowd_panic', at(14), 0.22, dur=at(16) - at(14))
walk(15, 4, 0.55, True)
for f in (32, 41, 47): put(cough(), at(16, f), 0.8)
walk(16, 10, 0.35, False, 0, 30)
sfx('pop_c', at(17), 0.6); sfx('click', at(18, 10), 0.6); sfx('clock_tick', at(19), 0.35, dur=end(19) - at(19))
sfx('pop_soft', at(20), 0.6); sfx('whoosh_quick', at(21), 0.4)
put(thud(), at(22, 20), 0.9)
put(noise(1.6, 2500, 6000, a=0.3, r=0.6) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(int(1.6 * SR)) / SR)).astype(np.float32), at(23, 12), 0.18)
sfx('pop_soft_in', at(24), 0.6)
sfx('click', at(25, 4), 0.8); put(noise(0.5, 1500, 8000, a=0.05, r=0.15), at(25, 14), 0.5)
put(sneeze(), at(26, 2), 0.9)
sfx('whoosh_air', at(27, 2), 0.7); sfx('splash', at(27, 40), 0.22)
sfx('pop', at(28), 0.7); put(noise(0.8, 300, 5000, a=0.02, r=0.25), at(28), 0.4)
sfx('pop_b', at(29, 10), 0.4)
for k in range(9): sfx('whoosh_short', at(30, k), 0.35); put(ting(2200 + 130 * k), at(30, 8 + k), 0.2)
for s in (31, 33, 47, 48):
    for f in range(8, shots[s - 1]['frames'] - 6, 14): put(slurp(), at(s, f), 0.55)
sfx('clock_tick', at(32), 0.4, dur=end(32) - at(32))
sfx('riser_burst', end(34), 0.3, lead=2.31); put(thud(), at(35), 0.5)
sfx('whoosh_air', at(36), 0.6); walk(36, 4, 0.6); walk(36, 5, 0.45, True, 2)
walk(37, 5, 0.5)
sfx('pop_c', at(38), 0.6); sfx('crowd_panic', at(39), 0.2, dur=end(39) - at(39)); sfx('whoosh_air', at(39), 0.5)
sfx('transition', at(40), 0.4); walk(40, 9, 0.35)
sfx('pop_soft', at(41, 6), 0.6); sfx('whoosh_quick', at(42, 4), 0.6); sfx('pop_soft_in', at(42, 20), 0.7); walk(43, 6, 0.4, False, 14)
sfx('bell_pop', at(46, 2), 0.45)
put(noise(0.9, 150, 1200, a=0.1, r=0.3), at(49, 4), 0.35); put(add(thud() * 0.6, ting(700)), at(49, 30), 0.5)
sfx('transition', at(50), 0.4); sfx('pop_soft', at(51), 0.5)

# ---- music: a light plucked line over a soft drone, written here (original)
def pluck(f, d=0.9):
    n = int(SR / f); buf = rng.uniform(-1, 1, n); out = np.empty(int(d * SR), np.float32)
    for i in range(len(out)):                                        # Karplus-Strong string
        out[i] = buf[i % n]; buf[i % n] = 0.996 * 0.5 * (buf[i % n] + buf[(i + 1) % n])
    return out
hz = lambda semi: 146.83 * 2 ** (semi / 12)                          # D
notes = {s: pluck(hz(s)) for s in (0, 1, 4, 5, 7, 8, 12)}
line = [0, None, 4, 5, 7, None, 5, 4, 1, None, 0, None, 4, 7, 8, 7, 5, None, 4, 1, 0, None, None, None, 7, None, 12, 8, 7, 5, 4, None]
music = np.zeros(N, np.float32); beat = 60 / 104 / 2
for k in range(int(N / SR / beat)):
    s = line[k % len(line)]
    if s is not None:
        i = int(k * beat * SR); x = notes[s][:N - i]; music[i:i + len(x)] += x * 0.35
T = np.arange(N) / SR
music += (0.05 * (np.sin(2 * np.pi * hz(-12) * T) + 0.6 * np.sin(2 * np.pi * hz(-5) * T)) * (1 + 0.15 * np.sin(2 * np.pi * 0.3 * T))).astype(np.float32)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
bg[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))

# ---- levels against the voice
voice = load(P + '/audio/narration-soft.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))
assert np.abs(voice[N:]).max(initial=0) < 0.02, 'the video would cut off speech'
voice = voice[:N]
W = int(0.05 * SR)
def smooth(x, k):                                                    # centred moving average
    c = np.cumsum(np.concatenate([np.zeros(1), np.pad(x.astype(np.float64), (k // 2, k - k // 2 - 1))])); return (c[k:] - c[:-k]) / k
rms = lambda x: np.sqrt(np.maximum(smooth(x.astype(np.float64) ** 2, W), 0) + 1e-12)
db = lambda v: 20 * np.log10(v + 1e-9)
v_env = rms(voice); speaking = db(v_env) > -38
V = db(np.sqrt((voice[speaking] ** 2).mean()))
talk = smooth(speaking.astype(float), int(0.25 * SR)) > 0.02   # held over short gaps

def limit(x, under_talk, under_gap):
    ceil = 10 ** (np.where(talk, V - under_talk, V - under_gap) / 20)
    gain = np.minimum(1, ceil / rms(x))
    k = int(0.08 * SR); gain = smooth(gain, k)
    return (x * gain).astype(np.float32)

set_level = lambda x, under: x * 10 ** ((V - under - db(np.sqrt((x[np.abs(x) > 1e-4] ** 2).mean()))) / 20)
music = limit(set_level(music, 27), 27, 22)
bg = limit(set_level(bg, 24), 25, 18)
bed = bg + music
mix = voice + bed
peak = np.abs(mix).max()
assert peak < 0.99, f'clipping {peak}'

os.makedirs(P + '/final', exist_ok=True)
def save(path, x):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save(P + '/final/mix.wav', mix); save(P + '/final/bed.wav', bed)

B = db(np.sqrt((bed[speaking] ** 2).mean())); G = db(np.sqrt((bed[~talk] ** 2).mean()))
worst = db(rms(bed))[speaking] - V
report = {'voice_rms_dbfs': round(V, 1), 'bed_under_voice_while_speaking_db': round(V - B, 1), 'bed_under_voice_in_gaps_db': round(V - G, 1),
          'loudest_moment_while_speaking_db_under': round(-np.percentile(worst, 99.9), 1), 'mix_peak_dbfs': round(float(db(peak)), 1)}
print(report)
assert V - B >= 20
report = {k: round(float(v), 1) for k, v in report.items()}
json.dump(report, open(HERE + '/levels.json', 'w'))
