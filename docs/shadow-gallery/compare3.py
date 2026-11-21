"""Side-by-side comparison sheets of matched real-Chrome frames (no retouching).

python docs/shadow-gallery/compare3.py <out.png> <title> <labelA>=<dirA> <labelB>=<dirB> [...] -- name[:x0,y0,x1,y1[:pad]] ...
Each row is one frame; each column one source directory. With a region, the crop (plus pad) is
enlarged to the row width; without one, the full frame is scaled. Pixels are only resampled.
"""
import sys
from PIL import Image, ImageDraw, ImageFont

out, title, *rest = sys.argv[1:]
cut = rest.index("--")
cols = [c.split("=", 1) for c in rest[:cut]]
rows = rest[cut + 1 :]
W = 620  # column width
try:
    font = ImageFont.truetype("arial.ttf", 15)
    big = ImageFont.truetype("arialbd.ttf", 18)
except OSError:
    font = big = ImageFont.load_default()
tiles = []
for spec in rows:
    name, *box = spec.split(":")
    row = []
    for label, d in cols:
        im = Image.open(f"{d}/{name}.png").convert("RGB")
        if box:
            x0, y0, x1, y1 = map(int, box[0].split(","))
            pad = int(box[1]) if len(box) > 1 else 40
            x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
            x1, y1 = min(im.width, x1 + pad), min(im.height, y1 + pad)
            im = im.crop((x0, y0, x1, y1))
        h = round(W * im.height / im.width)
        row.append((label, name, im.resize((W, h), Image.LANCZOS)))
    tiles.append(row)
gap, head, lab = 10, 40, 22
H = head + sum(max(t[2].height for t in r) + lab + gap for r in tiles)
sheet = Image.new("RGB", (len(cols) * (W + gap) + gap, H), (21, 19, 15))
d = ImageDraw.Draw(sheet)
d.text((gap, 10), title, fill=(233, 223, 204), font=big)
y = head
for r in tiles:
    rh = max(t[2].height for t in r)
    for i, (label, name, im) in enumerate(r):
        x = gap + i * (W + gap)
        d.text((x, y), f"{name} | {label}", fill=(233, 223, 204), font=font)
        sheet.paste(im, (x, y + lab))
    y += rh + lab + gap
sheet.save(out)
print(out, sheet.size)
