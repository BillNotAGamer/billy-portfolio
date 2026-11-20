"""Frame-to-frame differences of a progress sweep (docs/eclipse-r1/sweep.mjs).

python docs/eclipse-r1/sweep_diff.py <sweepDir> [out.json]
Camera motion produces a smooth difference curve; geometry or light that appears/disappears
produces an isolated spike. A step is flagged when its difference exceeds 1.5x the median of
its neighbours (+-3 steps), i.e. a discontinuity relative to the local rate of change.
"""
import glob, json, os, sys
import numpy as np
from PIL import Image

d = sys.argv[1]
files = sorted(glob.glob(os.path.join(d, "p*.png")))
prev, rows = None, []
for f in files:
    im = np.asarray(Image.open(f).convert("L").resize((360, 225), Image.BILINEAR)).astype(np.float32)
    if prev is not None:
        rows.append({"to": os.path.basename(f)[1:-4], "meanAbs": round(float(np.abs(im - prev).mean()), 3)})
    prev = im
vals = [r["meanAbs"] for r in rows]
flags = []
for i, r in enumerate(rows):
    nb = vals[max(0, i - 3) : i] + vals[i + 1 : i + 4]
    med = float(np.median(nb)) if nb else 0.0
    r["neighbourMedian"] = round(med, 3)
    r["ratio"] = round(r["meanAbs"] / max(med, 0.05), 2)
    if r["ratio"] > 1.5 and r["meanAbs"] > 0.5:
        flags.append(r)
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(d, "sweep-diff.json")
top = sorted(rows, key=lambda r: -r["ratio"])[:5]
json.dump({"frames": len(files), "flagRatio": 1.5, "flagged": flags, "topRatios": top, "steps": rows}, open(out, "w"), indent=1)
print("frames", len(files), "max step", max(vals), "flagged", [(f["to"], f["meanAbs"], f["ratio"]) for f in flags], "top", [(t["to"], t["ratio"]) for t in top])
