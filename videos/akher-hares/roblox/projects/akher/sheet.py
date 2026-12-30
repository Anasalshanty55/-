import sys, glob, json, cv2, numpy as np
fs = sorted(glob.glob("../st/*.jpg")); ims = [cv2.resize(cv2.imread(f), (270, 480)) for f in fs]
lab = sys.argv[2].split(",") if len(sys.argv) > 2 else [str(i + 1) for i in range(len(ims))]
for im, t in zip(ims, lab): cv2.putText(im, t, (6, 24), 0, 0.8, (0, 255, 0), 2)
cols, per = int(sys.argv[3]) if len(sys.argv) > 3 else 9, int(sys.argv[4]) if len(sys.argv) > 4 else 36
for p in range(0, len(ims), per):
    page = ims[p:p + per]
    while len(page) % cols: page.append(np.zeros_like(ims[0]))
    cv2.imwrite(sys.argv[1].replace(".jpg", f"_{p // per + 1}.jpg"), np.vstack([np.hstack(page[i:i + cols]) for i in range(0, len(page), cols)]), [1, 82])
