"""Derive the Museum's runtime textures from the CC0 sources (fetch_assets.py).

  python assets-source/museum/process_assets.py [--preview <dir>]

Writes public/museum/architecture/tex/*.webp (used by the browser *and* by author_museum.py for
the Cycles reference, so both see the same material) and external/runtime-manifest.json.
Surface sets are two files: <name>_c (color; tileable) and <name>_n (R,G normal GL; B roughness).
Deterministic: same inputs give the same files.
"""

import hashlib, json, math, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = pathlib.Path(__file__).resolve().parent
EXT = HERE / "external"
OUT = HERE.parents[1] / "public/museum/architecture/tex"
OUT.mkdir(parents=True, exist_ok=True)
CFG = json.loads((HERE / "museum.json").read_text(encoding="utf-8"))
made = []


def src(aid, *keys):
    for p in sorted((EXT / aid).rglob("*")):
        if p.is_file() and all(k.lower() in p.name.lower() for k in keys):
            return p
    raise FileNotFoundError((aid, keys))


def load(aid, *keys, size=None, mode="RGB"):
    im = Image.open(src(aid, *keys)).convert(mode)
    if size:
        im = im.resize((size, size), Image.LANCZOS)
    return np.asarray(im, np.float32) / 255


def lin(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def blur(x, s):
    if x.ndim == 3:
        return np.dstack([nd.gaussian_filter(x[..., i], s, mode="wrap") for i in range(x.shape[2])])
    return nd.gaussian_filter(x, s, mode="wrap")


def lum(x):
    return x @ np.array([0.2126, 0.7152, 0.0722], np.float32)


def flatten(x, s, keep=0.25):
    """Remove large-scale tone so the tile does not read as a repeat; keep a little."""
    low = blur(x, s)
    return np.clip(x / np.maximum(low, 1e-4) * (low * keep + low.mean((0, 1)) * (1 - keep)), 0, 1)


def to_mean(x, mean):
    return np.clip(x * (np.asarray(mean, np.float32) / x.reshape(-1, 3).mean(0)), 0, 1)


def normal_of(aid, size, strength):
    n = load(aid, "nor", size=size)
    return (n[..., :2] * 2 - 1) * strength


def height_normal(h, strength):
    gx = np.roll(h, -1, 1) - np.roll(h, 1, 1)
    gy = np.roll(h, -1, 0) - np.roll(h, 1, 0)
    return np.dstack([-gx, gy]) * strength  # GL: +y up, rows run down


def save(name, rgb, quality, inputs, size=None):
    im = Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8))
    if size:
        im = im.resize(size, Image.LANCZOS)
    p = OUT / (name + ".webp")
    im.save(p, "WEBP", quality=quality, method=6)
    d = p.read_bytes()
    made.append({"file": "public/museum/architecture/tex/" + p.name, "bytes": len(d), "sha256": hashlib.sha256(d).hexdigest(), "size": list(im.size), "from": inputs})
    if "--preview" in sys.argv:
        q = pathlib.Path(sys.argv[sys.argv.index("--preview") + 1])
        q.mkdir(parents=True, exist_ok=True)
        im.convert("RGB").save(q / (name + ".jpg"), quality=88)
    print(f"{name:14s} {im.size} {len(d)/1024:7.0f} KB", flush=True)


def surface(name, color_lin, nxy, rough, inputs, cq=82, nq=86, size=None):
    save(name + "_c", srgb(color_lin), cq, inputs, size)
    n = np.clip(nxy, -1, 1) * 0.5 + 0.5
    save(name + "_n", np.dstack([n[..., 0], n[..., 1], np.clip(rough, 0, 1)]), nq, inputs, size)


N = 1536
# ---- Limestone: warm, saw-cut, pitted and faintly cracked; no banding (concepts 02 and 04).
base = flatten(lin(load("sandstone_cracks", "diff", size=N)), 90, 0.3)
g = lum(base)
g = g / g.mean()
# Pores: irregular, elongated, clustered - scattered (tileable) rather than lifted from the scan,
# whose block courses would read as masonry lines.
prng = np.random.default_rng(3)
pits = np.zeros((N, N), np.float32)
dens = sum(blur(prng.standard_normal((N, N)).astype(np.float32), s) * s for s in (40, 110))
dens = (dens - dens.mean()) / dens.std()
for _ in range(5200):
    y0, x0 = prng.integers(0, N, 2)
    if dens[y0, x0] + prng.normal() * 0.8 < 0.15:
        continue
    a_ = float(np.clip(prng.lognormal(1.6, 0.75), 1.4, 42))
    b_ = a_ * prng.uniform(0.16, 0.42)
    th = prng.normal(1.45, 0.45)  # mostly upright, as the concepts' stone
    R_ = int(a_ * 1.6) + 2
    yy, xx = np.mgrid[-R_ : R_ + 1, -R_ : R_ + 1].astype(np.float32)
    u_ = (xx * math.cos(th) + yy * math.sin(th)) / a_
    v_ = (-xx * math.sin(th) + yy * math.cos(th)) / b_
    wob = 1 + 0.35 * np.sin(3 * np.arctan2(v_, u_) + prng.uniform(0, 6)) * prng.uniform(0.2, 1)
    m_ = np.clip((1 - np.sqrt(u_ * u_ + v_ * v_) / wob) * 2.2, 0, 1) * prng.uniform(0.45, 1)
    iy, ix = (np.arange(-R_, R_ + 1) + y0) % N, (np.arange(-R_, R_ + 1) + x0) % N
    sub = pits[np.ix_(iy, ix)]
    pits[np.ix_(iy, ix)] = np.maximum(sub, m_)
pits = blur(pits, 0.7)
rng = np.random.default_rng(7)
cloud = sum(blur(rng.standard_normal((N, N)).astype(np.float32), s) * s for s in (24, 60, 130))
cloud = (cloud - cloud.mean()) / cloud.std()
chroma = base / np.maximum(lum(base)[..., None], 1e-4)
# Fine near-vertical grain, as saw-cut travertine (its scale keeps it far from wood).
noise_ = prng.standard_normal((N, N)).astype(np.float32)
grain = nd.gaussian_filter(noise_, (26, 1.6), mode="wrap") - nd.gaussian_filter(noise_, (26, 9), mode="wrap")
yy_, xx_ = np.mgrid[0:N, 0:N].astype(np.float32)
warp = blur(prng.standard_normal((N, N)).astype(np.float32), 60)
grain = nd.map_coordinates(grain, np.array([yy_, (xx_ + 22 * warp / warp.std()) % N]), order=1, mode="wrap")
grain /= grain.std()
tone = 1 + (np.clip(g, 0.5, 1.5) - 1) * 0.7 + cloud * 0.08 + grain * 0.06
stone = tone[..., None] * (0.55 * chroma / chroma.reshape(-1, 3).mean(0) + 0.45)
stone *= np.array([0.53, 0.425, 0.325], np.float32) / stone.reshape(-1, 3).mean(0)
warm = np.dstack([1 + 0.02 * cloud, 1 + 0 * cloud, 1 - 0.035 * cloud])
stone = np.clip(stone * warm, 0, 1) * (1 - 0.62 * pits[..., None] * np.array([0.9, 1.0, 1.1]))
nrm = normal_of("sandstone_cracks", N, 0.2) + height_normal(-blur(pits, 1.2), 2.6)
rough = np.clip(0.66 + 0.2 * pits + (1 - g) * 0.12, 0.35, 0.98)
surface("stone", stone, nrm, rough, ["sandstone_cracks"], cq=80)

# ---- Polished stone floor: warm grey, clouded, faint veins. Mean 0.5 (tinted per use).
m = flatten(lin(load("Marble007", "color", size=1024)), 150, 0.5)
v = flatten(lin(load("Marble024", "color", size=1024)), 150, 0.5)
ml, vl = lum(m) / lum(m).mean(), lum(v) / lum(v).mean()
t = 1 + (ml - 1) * 0.2 + (vl - 1) * 0.75
floor = t[..., None] * np.array([0.53, 0.5, 0.46], np.float32)
floor *= 1 + (m / m.reshape(-1, 3).mean(0) - ml[..., None]) * 0.25
smudge = sum(blur(rng.standard_normal((1024, 1024)).astype(np.float32), s) * s for s in (10, 34, 80))
smudge = (smudge - smudge.mean()) / smudge.std()
rough = np.clip(0.2 + 0.022 * smudge + (1 - ml) * 0.06, 0.08, 0.4)
surface("floor", np.clip(floor, 0, 1), np.zeros((1024, 1024, 2), np.float32) + height_normal(blur(ml, 1.5), 0.5), rough, ["Marble007", "Marble024"])

# ---- Oxide: deep red mineral, mottled and veined, restrained saturation.
r = lum(flatten(lin(load("Rust009", "color", size=1024)), 120, 0.6))
p = lum(flatten(lin(load("red_plaster_weathered", "diff", size=1024)), 120, 0.5))
k = 0.6 * (r / r.mean()) + 0.4 * (p / p.mean())
k = (k - k.mean()) / k.std()
u = np.clip(0.46 + k * 0.105, 0, 1)
ramp_x = [0.0, 0.3, 0.55, 0.8, 1.0]
ramp = np.array([[0.04, 0.0095, 0.007], [0.085, 0.0185, 0.0115], [0.132, 0.0315, 0.018], [0.18, 0.05, 0.027], [0.25, 0.088, 0.047]])
ox = np.dstack([np.interp(u, ramp_x, ramp[:, i]) for i in range(3)]).astype(np.float32)
surface("oxide", ox, normal_of("red_plaster_weathered", 1024, 0.6), np.clip(0.5 - k * 0.07, 0.25, 0.85), ["Rust009", "red_plaster_weathered"])

# ---- Dark architectural bronze: patina from Metal025.
b = lum(flatten(lin(load("Metal025", "color", size=1024)), 100, 0.5))
k = (b - b.mean()) / b.std()
u = np.clip(0.5 + k * 0.1, 0, 1)
ramp = np.array([[0.030, 0.021, 0.014], [0.062, 0.043, 0.029], [0.098, 0.068, 0.045], [0.14, 0.098, 0.064], [0.2, 0.14, 0.09]])
br = np.dstack([np.interp(u, ramp_x, ramp[:, i]) for i in range(3)]).astype(np.float32)
surface("bronze", br, normal_of("Metal025", 1024, 0.25), np.clip(0.4 - k * 0.07, 0.18, 0.7), ["Metal025"], cq=78, size=(768, 768))

# ---- Landscape.
c = lin(load("Rocks006", "color", size=1024))
surface("pebble", np.clip(to_mean(0.5 * c + 0.5 * lum(c)[..., None], (0.21, 0.175, 0.14)), 0, 1), normal_of("Rocks006", 1024, 1.0), load("Rocks006", "rough", size=1024)[..., 0], ["Rocks006"], cq=76, nq=80)
c = lin(load("Grass004", "color", size=1024))
surface("lawn", to_mean(c, (0.105, 0.115, 0.045)), normal_of("Grass004", 1024, 1.0), np.full((1024, 1024), 0.95), ["Grass004"], cq=72, nq=74, size=(512, 512))
c = lin(load("Bark014", "color", size=1024))
surface("bark", to_mean(c, (0.16, 0.115, 0.08)), normal_of("Bark014", 1024, 1.0), np.full((1024, 1024), 0.9), ["Bark014"], cq=76, nq=78, size=(512, 512))
for aid, name, mean in (("namaqualand_boulder_05", "boulder", (0.36, 0.29, 0.22)),):
    c = lin(load(aid, "diff", size=1024))
    surface(name, to_mean(c, mean), normal_of(aid, 1024, 1.0), load(aid, "arm", size=1024)[..., 1], [aid], cq=80)
c = lin(load("shrub_02", "diff", size=1024))
a_ = load("shrub_02", "alpha", size=1024, mode="L")
save("shrub", np.dstack([srgb(np.clip(c * np.array([1.45, 1.3, 0.75]), 0, 1)), a_]), 82, ["shrub_02"], (512, 512))

# ---- Foliage cards: sprigs composed from the scanned LeafSet010 leaves (2 x 2 atlas, alpha).
col = Image.open(src("LeafSet010", "color")).convert("RGB")
opa = Image.open(src("LeafSet010", "opacity")).convert("L")
leafs = np.dstack([np.asarray(col), np.asarray(opa)])
lab, nlab = nd.label(nd.binary_opening(leafs[..., 3] > 128, iterations=3))
boxes = sorted(nd.find_objects(lab), key=lambda s: -(s[0].stop - s[0].start) * (s[1].stop - s[1].start))[:4]
cut = []
for s in boxes:
    pad = 6
    y0, y1, x0, x1 = max(0, s[0].start - pad), s[0].stop + pad, max(0, s[1].start - pad), s[1].stop + pad
    cut.append(Image.fromarray(leafs[y0:y1, x0:x1], "RGBA"))
Q = 512
atlas = Image.new("RGBA", (Q * 2, Q * 2), (0, 0, 0, 0))
rnd = np.random.default_rng(11)
for q in range(4):
    cell = Image.new("RGBA", (Q, Q), (0, 0, 0, 0))
    # A drooping twig from the bottom centre; leaves in pairs along it, larger toward the tip.
    bend = rnd.uniform(-0.25, 0.25)
    pts = [(Q * (0.5 + bend * t * t + 0.03 * math.sin(6 * t)), Q * (0.97 - 0.58 * t)) for t in np.linspace(0, 1, 24)]
    from PIL import ImageDraw

    d = ImageDraw.Draw(cell)
    d.line(pts, fill=(92, 74, 40, 255), width=4)
    order = []
    for j in range(5):
        t = 0.22 + j * 0.17
        for side in (-1, 1):
            order.append((t + rnd.uniform(-0.03, 0.03), side))
    order.append((1.0, 0))
    for t, side in sorted(order):
        i = min(23, int(t * 23))
        leaf = cut[rnd.integers(len(cut))]
        size = Q * rnd.uniform(0.25, 0.34) * (0.85 + 0.12 * t)
        s = size / max(leaf.size)
        L = leaf.resize((max(1, int(leaf.width * s)), max(1, int(leaf.height * s))), Image.LANCZOS)
        ang = -side * rnd.uniform(38, 82) + rnd.uniform(-10, 10)
        tint = rnd.uniform(0.78, 1.08)
        a = np.asarray(L, np.float32).copy()
        a[..., :3] *= tint * np.array([1.0 + rnd.uniform(-0.06, 0.1), 1.0, rnd.uniform(0.75, 1.0)])
        L = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")
        # Rotate about the stalk (bottom centre of the cut leaf).
        W = int(2.2 * max(L.size))
        canvas = Image.new("RGBA", (W, W), (0, 0, 0, 0))
        canvas.paste(L, (W // 2 - L.width // 2, W // 2 - L.height), L)
        canvas = canvas.rotate(ang, Image.BICUBIC)
        x, y = pts[i]
        cell.alpha_composite(canvas, (0, 0)) if False else None
        tmp = Image.new("RGBA", (Q, Q), (0, 0, 0, 0))
        tmp.paste(canvas, (int(x - W / 2), int(y - W / 2)), canvas)
        cell = Image.alpha_composite(cell, tmp)
    atlas.paste(cell, ((q % 2) * Q, (q // 2) * Q))
A = np.asarray(atlas, np.float32) / 255
# Dilate color under transparent texels so mip levels do not darken the leaf edges.
rgb, alpha = A[..., :3].copy(), A[..., 3]
for _ in range(5):
    m_ = alpha > 0.05
    idx = nd.distance_transform_edt(~m_, return_distances=False, return_indices=True)
    rgb = rgb[idx[0], idx[1]]
    break
c = lin(rgb)
fol = to_mean(0.8 * c + 0.2 * lum(c)[..., None], (0.135, 0.1, 0.028))
save("leaf", np.dstack([srgb(fol), alpha]), 84, ["LeafSet010"])
# Planter grass: scanned dry blades, the golden fountain grass of the concepts.
c = lin(load("grass_medium_02", "dry_diff", size=512))
gr = lin(load("grass_medium_02", "grass_medium_02_diff", size=512))
a_ = load("grass_medium_02", "alpha", size=512, mode="L")
save("grass", np.dstack([srgb(np.clip((0.7 * c * np.array([1.1, 1.0, 0.72]) + 0.3 * gr) * 1.35, 0, 1)), a_]), 84, ["grass_medium_02"])


# ---- Sky: the HDRI rotated so its sun sits on the Museum's sun azimuth, upper hemisphere only.
def read_hdr(path):
    data = path.read_bytes()
    pos = data.index(b"\n\n") + 2
    end = data.index(b"\n", pos)
    parts = data[pos:end].split()
    h, w = int(parts[1]), int(parts[3])
    buf = np.frombuffer(data, np.uint8, offset=end + 1)
    out = np.empty((h, w, 4), np.uint8)
    i = 0
    for y in range(h):
        i += 4  # new-style RLE scanline header
        for ch in range(4):
            x = 0
            row = out[y, :, ch]
            while x < w:
                n = int(buf[i])
                if n > 128:
                    row[x : x + n - 128] = buf[i + 1]
                    x += n - 128
                    i += 2
                else:
                    row[x : x + n] = buf[i + 1 : i + 1 + n]
                    x += n
                    i += 1 + n
    e = np.ldexp(1.0, out[..., 3].astype(np.int32) - 136).astype(np.float32)
    return out[..., :3].astype(np.float32) * e[..., None]


hdr = read_hdr(src("kloppenheim_06_puresky", ".hdr"))
H, W = hdr.shape[:2]
L = lum(hdr)
sy, sx = np.unravel_index(np.argmax(blur(L[: H // 2 + 20], 3)), (H // 2 + 20, W))
# Equirect convention used by three.js and here: u = atan2(dir.z, dir.x) / 2pi + 0.5.
sd = CFG["sun"]["direction"]
want = (math.atan2(sd[2], sd[0]) / (2 * math.pi) + 0.5) * W
hdr = np.roll(hdr, int(round(want - sx)), axis=1)
CFGSKY = CFG["skyMap"]
print("HDRI sun elevation", round(90 - sy / H * 180, 1), "mean upper", hdr[: H // 2].reshape(-1, 3).mean(0).round(3))
# Golden-hour grade (shared by Cycles and the browser): paler, slightly warm, and a peach haze that
# hugs the horizon and is strongest to the visitor's left, where the concepts' sky is brightest.
el = (0.5 - (np.arange(H) + 0.5) / H) * math.pi
az = ((np.arange(W) + 0.5) / W - 0.5) * 2 * math.pi
dx, dz = np.cos(az), np.sin(az)
left = np.clip(-dx * 0.96 + dz * -0.1, -1, 1)
sunw = np.clip(dx * sd[0] + dz * sd[2], -1, 1)
w1 = np.exp(-np.maximum(el, 0)[:, None] / math.radians(13)) * (0.42 + 0.3 * np.clip(left, 0, 1) ** 2 + 0.2 * np.clip(sunw, 0, 1))[None]
w2 = np.exp(-np.maximum(el, 0)[:, None] / math.radians(34)) * (0.14 + 0.46 * np.clip(left, 0, 1) ** 3 + 0.25 * np.clip(sunw, 0, 1) ** 2)[None]
g_ = hdr * np.array([1.12, 0.93, 0.95], np.float32)
gl_ = lum(g_)[..., None]
g_ = gl_ + (g_ - gl_) * 0.9  # soften the blue
for w_, c_ in ((w2, (1.25, 0.9, 0.7)), (w1, (1.5, 0.92, 0.56))):
    g_ = g_ * (1 - w_[..., None]) + np.array(c_, np.float32) * w_[..., None]
ground = np.array([0.3, 0.235, 0.17], np.float32)
below = np.clip(-el / math.radians(4), 0, 1)[:, None, None]
g_ = (g_ * (1 - below) + ground * below).astype(np.float32)
sky = g_[: H // 2]
enc = np.clip(sky / CFGSKY["range"], 0, 1) ** (1 / 2.2)
save("sky", enc, 88, ["kloppenheim_06_puresky"], (4096, 1024))
env = np.stack([nd.zoom(g_[..., i], 0.5, order=1) for i in range(3)], -1)
np.save(EXT / "sky_env.npy", env.astype(np.float16))
man = {"note": "Runtime files derived from the CC0 sources by process_assets.py.", "files": made}
(EXT / "runtime-manifest.json").write_text(json.dumps(man, indent=2), encoding="utf-8")
print("total", round(sum(f["bytes"] for f in made) / 1e6, 2), "MB in", len(made), "files")
