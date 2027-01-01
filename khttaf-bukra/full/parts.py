# cut green-keyed sheets into named pieces (row by row, left to right)
import os, cv2, numpy as np
D = os.path.dirname(os.path.abspath(__file__))

def key(path):  # flat green -> alpha with spill removed (same as ../film.py)
    c = cv2.imread(path).astype(np.float32); b, g, r = c[..., 0], c[..., 1], c[..., 2]
    ex = g - np.maximum(r, b)
    al = cv2.erode(np.clip((120 - ex) / 90, 0, 1), np.ones((2, 2), np.uint8))
    c[..., 1] = np.where(ex > 0, np.maximum(r, b), g)
    return np.dstack([c, al * 255]).astype(np.uint8)

def key_dist(path):  # for sheets with green clothing/props: key by distance to the exact backdrop colour
    c = cv2.imread(path).astype(np.float32); bg = np.median(c[:8, :8].reshape(-1, 3), axis=0)
    al = np.clip((np.linalg.norm(c - bg, axis=2) - 35) / 55, 0, 1)
    al = cv2.erode(al, np.ones((2, 2), np.uint8))
    edge = cv2.erode((al > .99).astype(np.uint8), np.ones((5, 5), np.uint8)) == 0
    b, g, r = c[..., 0], c[..., 1], c[..., 2]; m = np.maximum(r, b)
    c[..., 1] = np.where(edge & (g > m), m, g)
    return np.dstack([c, al * 255]).astype(np.uint8)

def pieces(img, minarea=1500, merge=6):
    """connected pieces as (crop, offset), ordered in rows then x"""
    m = (img[..., 3] > 60).astype(np.uint8)
    grown = cv2.dilate(m, np.ones((merge, merge), np.uint8)) if merge else m
    n, lab, st, ce = cv2.connectedComponentsWithStats(grown, 8)
    out = []
    for i in range(1, n):
        mm = (lab == i) & (m > 0)
        if mm.sum() < minarea: continue
        ys, xs = np.nonzero(mm); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        s = img[y0:y1, x0:x1].copy(); s[..., 3] *= mm[y0:y1, x0:x1]
        out.append((cv2.copyMakeBorder(s, 3, 3, 3, 3, cv2.BORDER_CONSTANT), (x0 - 3, y0 - 3), (y0, y1, x0)))
    out.sort(key=lambda p: p[2][0])
    rows = []
    for p in out:
        y0, y1, _ = p[2]
        if rows and y0 < rows[-1][0] + (rows[-1][1] - rows[-1][0]) * .6:
            rows[-1][2].append(p); rows[-1][1] = max(rows[-1][1], y1)
        else:
            rows.append([y0, y1, [p]])
    return [[(p[0], p[1]) for p in sorted(r[2], key=lambda p: p[2][2])] for r in rows]

if __name__ == '__main__':
    import sys
    for f in sys.argv[1:]:
        r = pieces(key(f'{D}/gen/{f}.png'))
        print(f, [[(p[0].shape[1], p[0].shape[0]) for p in row] for row in r])
