"""Exterior doorway sightline metric for the Eclipse options (real Chrome frames).

python docs/eclipse-r2/sightline.py <out.json> <out.png>
For each protected exterior frame, inside the passage doorway region (outside it every option is
pixel-identical to the approved frame), report the share of pixels still within 8/255 of the
approved pre-P2A frame (higher = more of the approved deep Gallery view survives), and the
number of changed pixels. Also writes an enlarged crop sheet: approved | R1 | Option A | Option B.
"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw

out_json, out_png = sys.argv[1:3]
SRC = {
    "approved (pre-P2A)": "docs/eclipse-r1/evidence/protected-A",
    "R1": "docs/eclipse-r1/evidence/protected-C",
    "R2 option A": "docs/eclipse-r2/evidence/option-a/protected",
    "R2 option B": "docs/eclipse-r2/evidence/option-b/protected",
}
# Doorway regions [x0, y0, x1, y1] in the captured frames (from the R1 difference boxes, padded).
DOOR = {
    "hero": [655, 555, 812, 642],
    "clean": [655, 555, 812, 642],
    "approach": [706, 504, 1077, 690],
    "mobile": [8, 938, 236, 1042],
    "mobile-360": [0, 888, 214, 988],
}
SCALE = {"hero": 4, "clean": 4, "approach": 2, "mobile": 3, "mobile-360": 3}
rows, tiles = [], []
for frame, (x0, y0, x1, y1) in DOOR.items():
    ref = np.asarray(Image.open(f"{SRC['approved (pre-P2A)']}/{frame}.png").convert("RGB")).astype(np.int16)
    crops = []
    for label, d in SRC.items():
        im = Image.open(f"{d}/{frame}.png").convert("RGB")
        a = np.asarray(im).astype(np.int16)
        diff = np.abs(a - ref).max(axis=2)
        full_changed = int((diff > 8).sum())
        region = diff[y0:y1, x0:x1]
        rows.append({
            "frame": frame, "version": label,
            "doorwayRetained": round(float((region <= 8).mean()), 4),
            "doorwayChangedPixels": int((region > 8).sum()),
            "changedOutsideDoorway": full_changed - int((region > 8).sum()),
        })
        c = im.crop((x0, y0, x1, y1))
        s = SCALE[frame]
        crops.append((label, c.resize((c.width * s, c.height * s), Image.LANCZOS)))
    tiles.append((frame, crops))
json.dump(rows, open(out_json, "w"), indent=1)
W = max(sum(c.width + 10 for _, c in crops) + 10 for _, crops in tiles)
H = sum(crops[0][1].height + 44 for _, crops in tiles) + 10
sheet = Image.new("RGB", (W, H), (21, 19, 15))
d = ImageDraw.Draw(sheet)
y = 8
for frame, crops in tiles:
    x = 10
    for label, c in crops:
        r = next(r for r in rows if r["frame"] == frame and r["version"] == label)
        d.text((x, y), f"{frame} | {label} | doorway retained {r['doorwayRetained']*100:.1f}%", fill=(233, 223, 204))
        sheet.paste(c, (x, y + 18))
        x += c.width + 10
    y += crops[0][1].height + 44
sheet.save(out_png)
for r in rows:
    print(f"{r['frame']:11} {r['version']:20} retained {r['doorwayRetained']*100:5.1f}%  changed {r['doorwayChangedPixels']:6}  outside {r['changedOutsideDoorway']}")
