# contact sheet of images.  usage: sheet.py out.jpg cols w file...
import sys, cv2, numpy as np, os
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
T = []
for f in sys.argv[4:]:
    im = cv2.imread(f); h = int(w * 9 / 16) if im.shape[1] / im.shape[0] > 1.6 else int(w * 2 / 3)
    im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
    H = int(w * 2 / 3)
    im = cv2.copyMakeBorder(im, 0, H - h, 0, 0, cv2.BORDER_CONSTANT, value=(40, 40, 40))
    cv2.putText(im, os.path.basename(f)[:-4], (8, H - 8), 0, .6, (0, 0, 255), 2)
    T.append(im)
while len(T) % cols: T.append(np.zeros_like(T[0]))
cv2.imwrite(out, np.vstack([np.hstack(T[i:i + cols]) for i in range(0, len(T), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 88])
