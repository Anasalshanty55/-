import sys, glob, cv2, numpy as np
fs = sorted(glob.glob("../st/*.jpg")); ims = [cv2.resize(cv2.imread(f), (270, 480)) for f in fs]
for i, im in enumerate(ims): cv2.putText(im, str(i + 1), (6, 24), 0, 0.8, (0, 255, 0), 2)
cols = 8
while len(ims) % cols: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(sys.argv[1], np.vstack([np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)]), [1, 85])
