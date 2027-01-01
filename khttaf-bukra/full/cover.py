# cover.jpg from gen/cover.png: short Arabic line in the empty top left, checked at 320 px wide
import cv2, numpy as np
from engine import text, prem, blit, M
D = __file__.rsplit('/', 1)[0]
f = cv2.resize(cv2.imread(f'{D}/gen/cover_punch.png'), (1280, 720), interpolation=cv2.INTER_AREA).astype(np.float32)
for s, y, col in (('الوجع يوصل', 62, (255, 255, 255)), ('بعد يوم!', 158, (255, 226, 0))):
    t = text(s, 88, fill=col, stroke=(70, 25, 10), sw=14)
    t = t if t.dtype == np.float32 else prem(t)
    k = min(1, 500 / t.shape[1])
    blit(f, M(300, y, t.shape[1] / 2, t.shape[0] / 2, 3, k), t)
cv2.imwrite(f'{D}/out/cover.jpg', f, [1, 93])
cv2.imwrite(f'{D}/out/cover_320.jpg', cv2.resize(f, (320, 180), interpolation=cv2.INTER_AREA))
