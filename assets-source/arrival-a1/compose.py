"""Offline compositing of explicitly authored regions; no runtime noise generation.
Requires existing Pillow/NumPy. Run from repository root. Writes only A1 derivatives.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

source = Path(__file__).parent
spec = json.loads((source / 'paint-regions.json').read_text())
out = Path('public/prototype-assets/arrival-a1')
out.mkdir(parents=True, exist_ok=True)
size = 512
wash = Image.new('L', (size, size), 128)
draw = ImageDraw.Draw(wash)
for x0, y0, x1, y1, value in spec['washes']:
    draw.ellipse((x0, y0, x1, y1), fill=128 + value)
wash = wash.filter(ImageFilter.GaussianBlur(27))
relief = Image.new('L', (size, size), 128)
draw = ImageDraw.Draw(relief)
for x0, y0, x1, y1, width in spec['strokes']:
    draw.line((x0, y0, x1, y1), fill=137, width=width)
for x, y, r in spec['pores']:
    draw.ellipse((x-r, y-r, x+r, y+r), fill=113)
relief = relief.filter(ImageFilter.GaussianBlur(.6))
edge = Image.new('L', (size, size), 0)
draw = ImageDraw.Draw(edge)
draw.rectangle((2, 2, 509, 509), outline=255, width=spec['edgeWidth'])
edge = edge.filter(ImageFilter.GaussianBlur(3))
tone = np.asarray(wash, dtype=float) - 128
e = np.asarray(edge, dtype=float) / 255
albedo = np.stack([234 + tone + e*3, 230 + tone + e*3, 220 + tone + e*3], axis=2)
Image.fromarray(np.uint8(np.clip(albedo, 0, 255))).save(out / 'mineral-albedo.png', optimize=True)
rough = 210 + tone*.8 - e*34
Image.fromarray(np.uint8(np.clip(rough, 0, 255))).save(out / 'mineral-roughness.png', optimize=True)
h = np.asarray(relief, dtype=float) / 255
dy, dx = np.gradient(h)
n = np.stack([-dx*2, dy*2, np.ones_like(dx)], axis=2)
n /= np.linalg.norm(n, axis=2, keepdims=True)
Image.fromarray(np.uint8(np.clip((n*.5+.5)*255, 0, 255))).save(out / 'mineral-normal.png', optimize=True)
ao = Image.new('L', (size, size), 255)
draw = ImageDraw.Draw(ao)
draw.rectangle(spec['notch'], fill=205)
ao = ao.filter(ImageFilter.GaussianBlur(12))
ao.save(out / 'contact-ao.png', optimize=True)
edge.save(out / 'region-mask.png', optimize=True)
bronze = Image.new('L', (size, size), 174)
draw = ImageDraw.Draw(bronze)
for x, width, value in [(42, 9, 158), (155, 13, 190), (320, 6, 161), (448, 18, 185)]:
    draw.line((x, 0, x, 512), fill=value, width=width)
bronze.filter(ImageFilter.GaussianBlur(4)).save(out / 'bronze-roughness.png', optimize=True)
# Source proof sheet, not a browser render or a runtime texture.
sheet = Image.new('RGB', (1536, 1024), '#d8d0c2')
for index, file in enumerate(out.glob('*.png')):
    sheet.paste(Image.open(file).convert('RGB'), ((index % 3)*512, (index//3)*512))
sheet.save(source / 'channel-proof.png')
print(json.dumps({p.name: p.stat().st_size for p in out.glob('*.png')}, indent=2))
