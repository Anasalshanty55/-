#!/usr/bin/env python3
"""check_frames.py <dir> <first> <last> <final.json>: every frame present, none blank, no sudden jump inside a shot
(a browser process killed by the system leaves white, black or unlit frames)."""
import glob, json, re, sys
from PIL import Image, ImageChops, ImageStat

d, a, b, props = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), json.load(open(sys.argv[4]))
cuts, t = set(), 0
for s in props['shots']['shots']: cuts.add(t); t += s['frames']
files = sorted(glob.glob(d + '/*.jpeg'), key=lambda p: int(re.findall(r'(\d+)\.jpeg', p)[0]))
bad = [] if len(files) == b - a + 1 else [f'{len(files)} frames instead of {b - a + 1}']
prev = None
for k, f in enumerate(files):
    n = a + k
    low = Image.open(f).convert('L').resize((108, 192)).crop((0, 64, 108, 192))   # below the captions
    m = ImageStat.Stat(low).mean[0]
    if not 12 < m < 240: bad.append(f'frame {n} blank ({m:.0f})')
    elif prev is not None and n not in cuts and abs(m - prev) > 22: bad.append(f'frame {n} jumps {prev:.0f}->{m:.0f}')
    prev = m
if bad: print('\n'.join(bad[:20]))
sys.exit(1 if bad else 0)
