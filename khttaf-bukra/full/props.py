# painted props cut from the two ChatGPT sheets (gen/props_*.png)
import functools, cv2, numpy as np
from engine import M, blit, prem, shadow
from parts import key, pieces
D = __file__.rsplit('/', 1)[0]
NAMES = dict(frame=('props_furniture', 0, 0), leaf=('props_furniture', 0, 1), booth=('props_furniture', 0, 2), crate=('props_furniture', 0, 3),
             table=('props_furniture', 1, 0), bench=('props_furniture', 1, 1), mattress=('props_furniture', 1, 2),
             shirt=('props_misc', 0, 0), trousers=('props_misc', 0, 1), dress=('props_misc', 0, 2), towel=('props_misc', 0, 3), basin=('props_misc', 0, 4),
             rubble=('props_misc', 1, 0), brick=('props_misc', 1, 1), stone=('props_misc', 1, 2), slab=('props_misc', 1, 3), portrait=('props_misc', 1, 4))

@functools.lru_cache(maxsize=None)
def sheet(n):
    return pieces(key(f'{D}/gen/{n}.png'))

@functools.lru_cache(maxsize=None)
def art(name):
    s, r, i = NAMES[name]
    return prem(sheet(s)[r][i][0])

def stand(f, C, name, x, bottom, w, h=None, deg=0.0, ground=True):
    img = art(name); kx = w / img.shape[1]; ky = kx if h is None else h / img.shape[0]
    if ground: shadow(f, C, x, bottom - 3, w * .46, .35)
    blit(f, C @ M(x, bottom, img.shape[1] / 2, img.shape[0] - 3, deg, kx, ky), img)

@functools.lru_cache(maxsize=None)
def hole(name):  # the see-through opening of a frame or booth, as fractions (x0, y0, x1, y1) of the sprite
    a = (art(name)[..., 3] < 128).astype(np.uint8); H, W = a.shape
    n, lab, st, _ = cv2.connectedComponentsWithStats(a, 4)
    if name == 'frame':  # open at the bottom: measure the run through the middle
        row = art(name)[int(H * .6), :, 3] > 128; col = art(name)[:, W // 2, 3] > 128
        x0 = W // 2 - np.argmax(row[W // 2::-1]); x1 = W // 2 + np.argmax(row[W // 2:])
        top = np.argmax(col); y0 = top + np.argmax(~col[top:])
        return x0 / W, y0 / H, x1 / W, 1.0
    inner = [i for i in range(1, n) if st[i, 0] > 0 and st[i, 1] > 0 and st[i, 0] + st[i, 2] < W and st[i, 1] + st[i, 3] < H]
    i = max(inner, key=lambda i: st[i, 4]); x, y, w, h = st[i, :4]
    return x / W, y / H, (x + w) / W, (y + h) / H

def booth(f, C, x0, y0, x1):  # the ticket booth, its window starting at (x0, y0) and x1 - x0 wide
    img = art('booth'); a, b, c, _ = hole('booth'); k = (x1 - x0) / ((c - a) * img.shape[1])
    blit(f, C @ M(x0, y0, a * img.shape[1], b * img.shape[0], 0, k), img)

def warp(f, img, src, dst):  # premultiplied sprite onto the frame through four corners
    P = cv2.getPerspectiveTransform(np.float32(src), np.float32(dst))
    o = cv2.warpPerspective(img, P, (f.shape[1], f.shape[0]), flags=cv2.INTER_LINEAR)
    x, y, w, h = cv2.boundingRect(np.int32(dst)); x, y = max(0, x), max(0, y)
    d = f[y:y + h, x:x + w]; o = o[y:y + h, x:x + w]
    if d.size: d[:] = np.clip(d * (1 - o[..., 3:] / 255) + o[..., :3], 0, 255)
