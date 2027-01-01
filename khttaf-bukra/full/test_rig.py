# self-check: reachable targets are met exactly, then a pose sheet for the eye
from rig import *
import numpy as np
S = np.array((0., 0.))
for T in ((100., 50.), (-30., 120.), (150., -20.)):
    E, Wr = ik(S, np.array(T), 100, 90, 1)
    assert np.allclose(Wr, T, atol=1e-6) and abs(np.linalg.norm(E) - 100) < 1e-6 and abs(np.linalg.norm(Wr - E) - 90) < 1e-6
f = np.full((H, W, 3), 150, np.float32); C = np.eye(3)
actor(f, C, 'khttaf', pose(x=170, g=620, s=.6, a0=(60, 70), a1=(100, 60), band=True))
actor(f, C, 'kh_q', pose(x=520, g=620, s=.6, r1=(640, 330), h1='fist', band=True))
actor(f, C, 'kh_side', pose(x=820, g=620, s=.6, a1=(70, 40), h1='point'))
actor(f, C, 'nora', pose(x=1080, g=620, s=.6, a0=(30, 20), a1=(70, 60)))
actor(f, C, 'mom', pose(x=1440, g=620, s=.5, expr='happy'))
actor(f, C, 'salem', pose(x=1760, g=620, s=.6, blink=True, a1=(110, 60)))
actor(f, C, 'buhamad', pose(x=170, g=1060, s=.4, expr='shock'))
a = pose(x=600, g=1060, s=.5, view='kh_q')
b = pose(x=860, g=1060, s=.6, face=-1)
P_, ha, hb = clasp('khttaf', a, 'nora', b)
actor(f, C, 'khttaf', a); actor(f, C, 'nora', b); actor(f, C, 'khttaf', a, only_hand=ha)
J = skeleton('khttaf', a); K = skeleton('nora', b)
gd = np.linalg.norm(world(J, f'H{ha}') - world(K, f'H{hb}')); print('grip distance px', gd); assert gd < 20, 'hands do not meet'
for n, j, w in (('kh', J, f'W{ha}'), ('nora', K, f'W{hb}')):
    c = j['c']; i = int(w[1]); print(n, 'reach', c.arm[i][0].len + c.arm[i][1].len, 'used', np.linalg.norm(j[w] - j['S' + str(i)]))
actor(f, C, 'mom', pose(x=1200, g=1060, s=.4, blink=True))
actor(f, C, 'nora', pose(x=1420, g=1060, s=.6, blink=True, expr='worried'))
actor(f, C, 'buhamad', pose(x=1700, g=1060, s=.4, blink=True))
cv2.imwrite('/tmp/claude-0/s/641016883018/scratchpad/rig.jpg', f)
