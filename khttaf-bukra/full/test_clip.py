# 13 s rig test at full quality: elbow bend, a hand-holding chain of three, two supporting characters.
import sys, subprocess, numpy as np
from multiprocessing import Pool
from shots import *
from engine import W, H, FPS

OUT = f'{D}/check/rig_test.mp4'; SECS = 13.0

def blend_arm(q, name, i, target, u):  # from the resting angle to a world target, without a pose swap
    J = skeleton(name, q)
    rest = world(J, f'H{i}')
    q[f'r{i}'] = rest + (target - rest) * u

def frame(n):
    t = n / FPS
    f, C = scene('bg_square', *push(t, SECS, (900, 660, 1.3), (1000, 620, 1.18)))
    q = K(960, 1000, .74, mouth='smile', band=True)
    nora = K(lerp(260, 640, E(t, 2.6, 4.6)), 1005, .82)
    salem = K(lerp(1760, 1300, E(t, 5.2, 7.2)), 1005, .74, face=-1)
    nora.update(face(t, (0, 'calm'), (3.0, 'happy'), (9.2, 'shock'), (10.6, 'happy')))
    salem.update(face(t, (0, 'calm'), (5.6, 'happy'), (9.2, 'shock'), (10.6, 'happy')))
    if 2.6 < t < 4.6: walk(nora, t, 1.8, bump(t, 2.5, 4.7) ** .3)
    if 5.2 < t < 7.2: walk(salem, t, 1.8, bump(t, 5.1, 7.3) ** .3)
    alive(q, t, .4); alive(nora, t, 2.1); alive(salem, t, 3.9)
    # 0-2.6 s: he bends the elbow to look at the band, then lowers it
    up = E(t, .3, 1.2, 'back') * (1 - E(t, 2.2, 3.0))
    q['a1'] = (lerp(q['a1'][0], 62, up), lerp(q['a1'][1], 112, up))
    q['lx'] = 18 * up; q['ly'] = 14 * up; q['head'] += 7 * up
    held = []
    for other, name, t0 in ((nora, 'nora', 4.3), (salem, 'salem', 6.9)):
        u = E(t, t0, t0 + .8)
        if u <= 0: continue
        qa, qb = dict(q), dict(other)
        P, ha, hb = clasp('khttaf', qa, name, qb)  # where the held pose wants both hands
        other['x'] = lerp(other['x'], qb['x'], u)
        blend_arm(q, 'khttaf', ha, P, u); blend_arm(other, name, hb, P, u)
        if u > .5:
            q[f'h{ha}'] = 'gripside'; held.append(ha)
    hit = 9.2
    jump = kf(t, (hit, 0), (hit + .25, 70, 'out'), (hit + .65, 0, 'in_'))
    for p in (q, nora, salem):  # the hit is shared: all three hop together, so the hands stay joined
        p['lift'] += jump
        for i in (0, 1):
            if p.get(f'r{i}') is not None: p[f'r{i}'] = p[f'r{i}'] - (0, jump)
    if t > hit: q.update(mouth='o' if t < 10.4 else 'laugh', mo=int(6 if t < 10.4 else 3), eye='happy' if t > 10.6 else 'open', wide=int(30 * (1 - E(t, 10.2, 10.8))))
    actor(f, C, 'nora', nora); actor(f, C, 'salem', salem); actor(f, C, 'khttaf', q)
    for ha in held:
        actor(f, C, 'khttaf', q, only_hand=ha)
    jolt(f, C, t, hit, 960, 700)
    sign(f, t - .3, 'اختبار الحركة', 330, 20, 80)
    tag(f, t - hit - .3, 'انقسمت على ثلاثة!', 1580, 240, (90, 230, 160), 70)
    return np.clip(f, 0, 255).astype(np.uint8)

if __name__ == '__main__':
    if len(sys.argv) > 1:
        import cv2
        cv2.imwrite(sys.argv[1], np.vstack([np.hstack([cv2.resize(frame(int(t * FPS)), (640, 360)) for t in row]) for row in ((.2, 1.5, 3.6), (5.0, 6.2, 8.2), (9.45, 10.0, 12.5))]))
    else:
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
        with Pool(4) as pool:
            for f in pool.imap(frame, range(int(SECS * FPS)), chunksize=8):
                p.stdin.write(f.tobytes())
        p.stdin.close(); p.wait()
        print(OUT)
