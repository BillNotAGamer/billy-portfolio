"""P2B protected-view regression on matched real-Chrome frames.

python docs/shadow-gallery/regression.py <beforeDir> <afterDir> <out.json> <maskDir> name[:x0,y0,x1,y1] ...
For each frame: pixels whose max channel difference exceeds 8/255 (and 2/255), split into those
inside the named region (the approved doorway / Eclipse aperture, where the Gallery is visible)
and those outside it, plus the bounding box of all changes. A mask PNG marks changed pixels
(red = outside the region, amber = inside). Frames without a region count every change as outside.
"""
import json, os, sys
import numpy as np
from PIL import Image

before, after, out, masks, *specs = sys.argv[1:]
os.makedirs(masks, exist_ok=True)
rows = []
for spec in specs:
    name, _, box = spec.partition(":")
    a = np.asarray(Image.open(f"{before}/{name}.png").convert("RGB")).astype(np.int16)
    b = np.asarray(Image.open(f"{after}/{name}.png").convert("RGB")).astype(np.int16)
    d = np.abs(a - b).max(axis=2)
    inside = np.zeros(d.shape, bool)
    if box:
        x0, y0, x1, y1 = map(int, box.split(","))
        inside[y0:y1, x0:x1] = True
    big = d > 8
    pts = np.argwhere(big)
    bbox = None
    if len(pts):
        (y0_, x0_), (y1_, x1_) = pts.min(0), pts.max(0)
        bbox = [int(x0_), int(y0_), int(x1_), int(y1_)]
    rows.append({
        "frame": name,
        "region [x0,y0,x1,y1]": [int(v) for v in box.split(",")] if box else None,
        "maxDiff": int(d.max()),
        "pixelsOver2": int((d > 2).sum()),
        "pixelsOver8": int(big.sum()),
        "over8InsideRegion": int((big & inside).sum()),
        "over8OutsideRegion": int((big & ~inside).sum()),
        "maxDiffOutsideRegion": int(d[~inside].max()) if (~inside).any() else 0,
        "boxOver8 [x0,y0,x1,y1]": bbox,
    })
    m = (np.asarray(Image.open(f"{after}/{name}.png").convert("RGB")) * 0.35).astype(np.uint8)
    m[big & inside] = (255, 170, 40)
    m[big & ~inside] = (255, 30, 30)
    Image.fromarray(m).save(f"{masks}/{name}-mask.png")
json.dump(rows, open(out, "w"), indent=1)
for r in rows:
    print(f"{r['frame']:16} max {r['maxDiff']:3}  >8 {r['pixelsOver8']:7}  inside {r['over8InsideRegion']:7}  outside {r['over8OutsideRegion']:6}  maxOutside {r['maxDiffOutsideRegion']:3}")
