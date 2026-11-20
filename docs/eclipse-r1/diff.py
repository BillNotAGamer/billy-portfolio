"""Pixel comparison of matched Chrome frames (protected-view regression for P2A-R1).

python docs/eclipse-r1/diff.py <beforeDir> <afterDir> <out.json> [name ...]
For each name: max channel difference, pixels differing by more than 2/255 and 8/255, and the
bounding box of the differing region (> 8/255). Frames must share size and capture conditions.
"""
import json, sys
import numpy as np
from PIL import Image

before, after, out, *names = sys.argv[1:]
rows = []
for n in names:
    a = np.asarray(Image.open(f"{before}/{n}.png").convert("RGB")).astype(np.int16)
    b = np.asarray(Image.open(f"{after}/{n}.png").convert("RGB")).astype(np.int16)
    d = np.abs(a - b).max(axis=2)
    big = np.argwhere(d > 8)
    box = None
    if len(big):
        (y0, x0), (y1, x1) = big.min(0), big.max(0)
        box = [int(x0), int(y0), int(x1), int(y1)]
    rows.append({
        "frame": n,
        "size": [int(a.shape[1]), int(a.shape[0])],
        "maxDiff": int(d.max()),
        "pixelsOver2": int((d > 2).sum()),
        "pixelsOver8": int((d > 8).sum()),
        "shareOver8": round(float((d > 8).mean()), 6),
        "boxOver8 [x0,y0,x1,y1]": box,
    })
json.dump(rows, open(out, "w"), indent=1)
for r in rows:
    print(r["frame"], "max", r["maxDiff"], ">8:", r["pixelsOver8"], r["boxOver8 [x0,y0,x1,y1]"])
