# every character's soles must touch the ground line where its shadow is drawn
from rig import *
import numpy as np
for name in ('khttaf', 'kh_q', 'kh_side', 'nora', 'mom', 'salem', 'buhamad', 'teacher', 'girl', 'boy'):
    f = np.zeros((H, W, 3), np.float32)
    actor(f, np.eye(3), name, pose(x=960, g=900, s=.7, shadow=False))
    low = int(np.nonzero(f.max(axis=2).max(axis=1) > 12)[0].max())
    print(name, low - 900, end='; ')
