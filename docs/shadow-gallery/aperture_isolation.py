"""Eclipse-room isolation for P2B. The Gallery is visible only through the convex gate aperture.
The aperture is estimated as the row-fill AND column-fill of visible (>8/255) change, grown by
G px (bloom and anti-aliasing); every change outside it is a change to the Eclipse room itself.
python docs/shadow-gallery/aperture_isolation.py <beforeDir> <afterDir> <out.json> name ..."""
import json, sys
import numpy as np
from PIL import Image
before, after, out, *names = sys.argv[1:]
G = 8
def fill(m):
    rows = np.zeros_like(m)
    for i in np.where(m.any(1))[0]:
        xs = np.where(m[i])[0]; rows[i, xs.min():xs.max() + 1] = True
    cols = np.zeros_like(m)
    for j in np.where(m.any(0))[0]:
        ys = np.where(m[:, j])[0]; cols[ys.min():ys.max() + 1, j] = True
    return rows & cols
rows = []
for n in names:
    a = np.asarray(Image.open(f"{before}/{n}.png").convert("RGB")).astype(np.int16)
    b = np.asarray(Image.open(f"{after}/{n}.png").convert("RGB")).astype(np.int16)
    d = np.abs(a - b).max(axis=2)
    ap = fill(d > 8)
    for _ in range(G):
        g = ap.copy(); g[1:] |= ap[:-1]; g[:-1] |= ap[1:]; g[:, 1:] |= ap[:, :-1]; g[:, :-1] |= ap[:, 1:]; ap = g
    outside = ~ap
    rows.append({"frame": n, "apertureShare": round(float(ap.mean()), 4), "changedOver8": int((d > 8).sum()),
                 "outsideOver2": int(((d > 2) & outside).sum()), "outsideOver8": int(((d > 8) & outside).sum()),
                 "maxOutside": int(d[outside].max()) if outside.any() else 0})
json.dump(rows, open(out, "w"), indent=1)
for r in rows:
    print(f"{r['frame']:14} aperture {r['apertureShare']*100:5.1f}%  outside >2 {r['outsideOver2']:6}  >8 {r['outsideOver8']:5}  max {r['maxOutside']:3}")

