#!/usr/bin/env python3
"""Soften only the harsh S sounds: audio/narration.wav -> audio/narration-soft.wav (same length and timing)."""
import os, wave
import numpy as np
from scipy.signal import stft, istft
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/audio/'
w = wave.open(A + 'narration.wav'); assert w.getnchannels() == 1 and w.getsampwidth() == 2
sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
f, t, X = stft(x, sr, nperseg=1024, noverlap=768)
hi = np.clip((f - 3500) / 1500, 0, 1)                       # 0 below 3.5 kHz, full effect from 5 kHz
P = np.abs(X) ** 2; ref = np.percentile(P[(f > 150) & (f < 4000)].sum(0), 90)
over = 10 * np.log10(P[f > 4500].sum(0) / ref + 1e-12) + 9   # anything louder than 9 dB under strong speech
cut = np.convolve(np.clip(over, 0, 12), np.ones(3) / 3, 'same')
y = istft(X * 10 ** (-hi[:, None] * cut[None] / 20), sr, nperseg=1024, noverlap=768)[1][:len(x)]
assert len(y) == len(x) and np.abs(y).max() < 1
o = wave.open(A + 'narration-soft.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
o.writeframes((y * 32767).astype(np.int16).tobytes())
print('softened', round(float((cut > .5).mean() * 100), 1), '% of the time, by up to', round(float(cut.max()), 1), 'dB; biggest jump', round(float(np.abs(np.diff(x)).max()), 2), '->', round(float(np.abs(np.diff(y)).max()), 2))
