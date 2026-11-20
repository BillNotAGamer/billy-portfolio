"""A / B / C comparison sheet for the Eclipse (real Chrome frames, unretouched, downscaled only).

python docs/eclipse-r1/compare.py <out.png> label:A_frame:B_frame:C_frame ...
A = original Eclipse (HEAD 6aa05c9 build), B = failed Codex P2A (its own production captures),
C = Claude P2A-R1. Missing frames are shown as an empty panel. Optional first argument
heads=H1|H2|... sets the column headers (and column count).
"""
import os, sys
from PIL import Image, ImageDraw

out, *rows = sys.argv[1:]
heads = ["A  ORIGINAL ECLIPSE", "B  CODEX P2A (rejected)", "C  CLAUDE P2A-R1"]
if rows and rows[0].startswith("heads="):
    heads = rows.pop(0)[6:].split("|")
W, H, PAD, LBL = 640, 400, 12, 26
if os.environ.get("TALL"):
    W, H = 300, 650
sheet = Image.new("RGB", (PAD + len(heads) * (W + PAD), PAD + len(rows) * (H + LBL + PAD) + LBL), (21, 19, 15))
d = ImageDraw.Draw(sheet)
for i, head in enumerate(heads):
    d.text((PAD + i * (W + PAD), 8), head, fill=(233, 223, 204))
for r, row in enumerate(rows):
    label, *frames = row.split("|")
    y = LBL + PAD + r * (H + LBL + PAD)
    d.text((PAD, y), label, fill=(200, 188, 168))
    for i, f in enumerate(frames):
        x = PAD + i * (W + PAD)
        if f and os.path.exists(f):
            im = Image.open(f).convert("RGB")
            k = min(W / im.width, H / im.height)  # aspect-correct, letterboxed
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            sheet.paste(im, (x + (W - im.width) // 2, y + LBL - 6 + (H - im.height) // 2))
        else:
            d.rectangle([x, y + LBL - 6, x + W, y + LBL - 6 + H], outline=(70, 64, 56))
            d.text((x + 10, y + LBL + 4), "no matching frame", fill=(120, 110, 96))
sheet.save(out)
print(out, sheet.size)
