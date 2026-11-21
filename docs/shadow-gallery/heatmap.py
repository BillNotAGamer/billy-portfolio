"""Change heatmaps (blue 3-8, amber 9-40, red >40 levels of 255) over the dimmed after-frame.
python docs/shadow-gallery/heatmap.py <beforeDir> <afterDir> <outDir> name ..."""
import os, sys
import numpy as np
from PIL import Image
before, after, out, *names = sys.argv[1:]
os.makedirs(out, exist_ok=True)
for n in names:
    a = np.asarray(Image.open(f"{before}/{n}.png").convert("RGB")).astype(int)
    b = np.asarray(Image.open(f"{after}/{n}.png").convert("RGB")).astype(int)
    d = np.abs(a - b).max(2)
    m = (b * 0.3).astype(np.uint8)
    m[(d > 2) & (d <= 8)] = (60, 120, 255)
    m[(d > 8) & (d <= 40)] = (255, 220, 0)
    m[d > 40] = (255, 40, 40)
    Image.fromarray(m).save(f"{out}/{n}-heat.png")
print("heatmaps", len(names))
