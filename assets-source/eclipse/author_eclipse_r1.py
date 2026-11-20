"""THE ECLIPSE (P2A-R1 room, P2A-R2 gate) - architectural authoring and local lightmap bake.

The Eclipse is a room built inside the existing Light Court passage shell
(x +-5.6, floor 0, ceiling 4.85, z -2 .. -14). It never edits the Light Court:
the protected scene is opened only as bake context (sun, sky, bounce, occluders)
and is never saved. Outputs, per gate variant (eclipse-r1.json "variants"):
  assets-source/eclipse/eclipse-r2-<v>.blend        Eclipse datablocks only (editable source)
  public/museum/eclipse/<v>/eclipse.glb             runtime geometry, TEXCOORD_0 = lightmap atlas
  public/museum/eclipse/<v>/eclipse-daylight.jpg    layer A: sky + sun bounce + permanent glows
  public/museum/eclipse/<v>/eclipse-light.jpg       layer B: the Eclipse's own architectural light
Both layers use the Light Court encoding (irradiance * pi / range) ** (1 / gamma).
R2 gate: the aperture (circle, or round-headed arch) is cut through a 1 m wall with a carved
rebate of radial voussoirs in oxide stone, a chamfered outer edge, a bronze lip, a stone reveal
with a deep concealed light joint, and a floor slot grazing the gate face.

Sequence (Three coordinates, Y up, -Z into the building):
  threshold   z -2.42..-4.55  daylight stone linings (x +-5.0), lintel at 4.25
  light seam  z -4.55..-4.80  U-shaped recessed light line between two stone volumes
  umbra hall  z -4.80..-12.4  fluted mineral walls (x +-4.2), soffit 3.9 with light coves,
                              folding up to the ceiling over z -10.2..-12.4
  eclipse     z -12.4..-13.4  1 m mineral gate wall with the variant's aperture

Run from the repository root:
  blender -b --factory-startup --python assets-source/eclipse/author_eclipse_r1.py -- variant=a [bake=1] [lm=1024] [samples=256]
"""

import bpy, bmesh, math, json, pathlib, sys, time
import numpy as np
from mathutils import Vector

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "assets-source/eclipse"
PUB = ROOT / "public/museum/eclipse"
COURT = ROOT / "assets-source/astra/light-court.blend"
CFG = json.loads((ROOT / "assets-source/astra/light-court.json").read_text())
ECL = json.loads((SRC / "eclipse-r1.json").read_text())
ARGV = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OPT = dict(a.split("=", 1) for a in ARGV)
BAKE = OPT.get("bake", "1") == "1"
LM = int(OPT.get("lm", "1024"))
SAMPLES = int(OPT.get("samples", "256"))
VARIANT = OPT.get("variant", ECL["variant"])
VAR = ECL["variants"][VARIANT]
PUB = PUB / VARIANT
T0 = time.time()


def log(*a):
    print("[eclipse %6.1fs]" % (time.time() - T0), *a, flush=True)


def P(p):  # Three -> Blender
    return (p[0], -p[2], p[1])


# ------------------------------------------------------------ bake context (read only)
bpy.ops.wm.open_mainfile(filepath=str(COURT))
scene = bpy.context.scene
log("opened protected Light Court scene as read-only bake context")


def material(name, color, rough=0.6, emission=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = 0.0  # bake proxies: irradiance only, runtime sets metalness
    m.diffuse_color = (*color, 1)
    if emission:
        b.inputs["Emission Color"].default_value = (*emission, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


G = ECL["glow"]
# Bounce albedos match the runtime look: interior limestone, honed floor, oxide, dark bronze.
STONE = material("EC_Stone", (0.58, 0.51, 0.42), 0.7)
SHADOW = material("EC_Shadow", (0.48, 0.42, 0.35), 0.75)
FLOOR = material("EC_Floor", (0.27, 0.23, 0.19), 0.4)
OXIDE = material("EC_Oxide", (0.42, 0.075, 0.03), 0.5)
BRONZE = material("EC_Bronze", (0.16, 0.11, 0.07), 0.4)
GLOW_A = material("EC_GlowA", (1, 0.7, 0.42), 0.5, G["emission"], G["permanent"])
GLOW_B = material("EC_GlowB", (1, 0.7, 0.42), 0.5, G["emission"], G["lines"])
COVE = material("EC_Cove", (1, 0.7, 0.42), 0.5, G["emission"], G["cove"])
CORONA = material("EC_Corona", (1, 0.62, 0.36), 0.5, G["coronaEmission"], G["corona"])
GRAZE = material("EC_Graze", (1, 0.7, 0.42), 0.5, G["emission"], G["graze"])


class Soup:
    def __init__(self, name):
        self.name, self.v, self.f, self.mi, self.mats = name, [], [], [], []

    def _m(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def poly(self, pts, mat, hint):
        """Polygon in Three coordinates, wound so its normal agrees with hint (visitor side)."""
        n = Vector()
        for i, a in enumerate(pts):  # Newell normal
            b = pts[(i + 1) % len(pts)]
            n.x += (a[1] - b[1]) * (a[2] + b[2])
            n.y += (a[2] - b[2]) * (a[0] + b[0])
            n.z += (a[0] - b[0]) * (a[1] + b[1])
        if n.dot(Vector(hint)) < 0:
            pts = list(reversed(pts))
        b0 = len(self.v)
        self.v.extend(P(p) for p in pts)
        self.f.append(tuple(range(b0, b0 + len(pts))))
        self.mi.append(self._m(mat))

    def grid(self, rows, mat, hint):
        """rows: list of equal-length point lists (Three); quads between neighbours, shared vertices."""
        n, b0, k = len(rows[0]), len(self.v), self._m(mat)
        for r in rows:
            self.v.extend(P(p) for p in r)
        total = Vector()  # summed quad normals: robust to degenerate quads (flute arrises)
        for i in range(len(rows) - 1):
            for j in range(n - 1):
                a, b, c = Vector(rows[i][j]), Vector(rows[i][j + 1]), Vector(rows[i + 1][j + 1])
                total += (b - a).cross(c - a)
                a, b, c = Vector(rows[i][j]), Vector(rows[i + 1][j + 1]), Vector(rows[i + 1][j])
                total += (b - a).cross(c - a)
        flip = total.dot(Vector(hint)) < 0
        for i in range(len(rows) - 1):
            for j in range(n - 1):
                q = (b0 + i * n + j, b0 + i * n + j + 1, b0 + (i + 1) * n + j + 1, b0 + (i + 1) * n + j)
                self.f.append(tuple(reversed(q)) if flip else q)
                self.mi.append(k)

    def box(self, x0, x1, y0, y1, z0, z1, mat):
        c = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
        for axis in range(3):
            for side in (0, 1):
                lo, hi = [x0, y0, z0], [x1, y1, z1]
                val = (lo, hi)[side][axis]
                o = [i for i in range(3) if i != axis]
                pts = []
                for u, v in ((0, 0), (1, 0), (1, 1), (0, 1)):
                    p = [0, 0, 0]
                    p[axis] = val
                    p[o[0]] = (lo, hi)[u][o[0]]
                    p[o[1]] = (lo, hi)[v][o[1]]
                    pts.append(tuple(p))
                h = [0, 0, 0]
                h[axis] = 1 if side else -1
                self.poly(pts, mat, h)

    def build(self, smooth=35.0):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(self.v, [], self.f)
        for m in self.mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", self.mi)
        me.update()
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0005)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
        bm.to_mesh(me)
        bm.free()
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(smooth))
        me.update()
        o = bpy.data.objects.new(self.name, me)
        scene.collection.objects.link(o)
        log("built", self.name, len(me.vertices), "verts", len(me.polygons), "faces")
        return o


S = Soup("EC_Static")  # lightmapped architecture
L = Soup("EC_Glow")  # emissive light lines (runtime-unlit)
D = ECL["dims"]
W, H = 5.6, 4.85
Z0, Z1, ZS, ZF, ZG, ZB, ZE = D["z"]  # -2.42 -4.55 -4.80 -10.2 (fold) -12.4 (gate) -13.4 (gate back) -14 (gallery)
assert Z0 > Z1 > ZS > ZF > ZG > ZB > ZE, "z stations must run into the building"
(X1,) = D["x"]  # 5.0 threshold lining
X2, XC = VAR["hall"]  # hall wall face, soffit edge (cove)
Y1, Y2, YC = D["y"]  # 4.25 lintel, 3.9 soffit, 4.12 cove top
RC, YO = VAR["aperture"]  # aperture radius, centre (circle) or springing (arch) height
RB, DB = VAR["rebate"]  # carved rebate width and depth
log("variant", VARIANT, VAR["label"])
GF = (math.sqrt(RC * RC - YO * YO) if VAR["shape"] == "circle" else RC) + 0.12  # floor through the gate
FL = 0.015  # floor overlay height
YS = 4.8  # seam ceiling


def yf(z):  # fold underside
    return Y2 + (H - Y2) * (ZF - z) / (ZF - ZG) if z < ZF else Y2


# ---------------------------------------------------------------- floor and thresholds
for x0, x1, z0, z1 in (
    (-X1, X1, Z0, Z1),
    (-5.55, 5.55, Z1, ZS),
    (-X2 - 0.1, X2 + 0.1, ZS, ZG),
    (-GF, GF, ZG, ZB),
    (-W, W, ZB, ZE + 0.12),
):
    S.poly([(x0, FL, z0), (x1, FL, z0), (x1, FL, z1), (x0, FL, z1)], FLOOR, (0, 1, 0))
S.box(-X1, X1, 0, FL + 0.003, -2.30, Z0, BRONZE)  # court threshold
S.box(-W, W, 0, FL + 0.003, ZE, ZE + 0.12, BRONZE)  # gallery threshold

# ---------------------------------------------------------------- threshold (daylight stone)
for s in (-1, 1):
    S.poly([(s * X1, 0, Z0), (s * X1, Y1, Z0), (s * X1, Y1, Z1), (s * X1, 0, Z1)], STONE, (-s, 0, 0))
    S.poly([(s * X1, 0, Z0), (s * W, 0, Z0), (s * W, H, Z0), (s * X1, H, Z0)], STONE, (0, 0, 1))
    S.poly([(s * X1, 0, Z1), (s * 5.55, 0, Z1), (s * 5.55, YS, Z1), (s * X1, YS, Z1)], STONE, (0, 0, -1))
S.poly([(-X1, Y1, Z0), (X1, Y1, Z0), (X1, Y1, Z1), (-X1, Y1, Z1)], STONE, (0, -1, 0))
S.poly([(-X1, Y1, Z0), (X1, Y1, Z0), (X1, H, Z0), (-X1, H, Z0)], STONE, (0, 0, 1))
S.poly([(-X1, Y1, Z1), (X1, Y1, Z1), (X1, YS, Z1), (-X1, YS, Z1)], STONE, (0, 0, -1))

# ---------------------------------------------------------------- light seam
for s in (-1, 1):
    S.poly([(s * 5.55, 0, Z1), (s * 5.55, YS, Z1), (s * 5.55, YS, ZS), (s * 5.55, 0, ZS)], STONE, (-s, 0, 0))
    zc = (Z1 + ZS) / 2
    L.box(min(s * 5.47, s * 5.53), max(s * 5.47, s * 5.53), FL, YS - 0.02, zc - 0.03, zc + 0.03, GLOW_B)
S.poly([(-5.55, YS, Z1), (5.55, YS, Z1), (5.55, YS, ZS), (-5.55, YS, ZS)], STONE, (0, -1, 0))
L.box(-5.53, 5.53, YS - 0.08, YS - 0.02, (Z1 + ZS) / 2 - 0.03, (Z1 + ZS) / 2 + 0.03, GLOW_B)

# ---------------------------------------------------------------- umbra hall
S.poly([(-XC, Y2, ZS), (XC, Y2, ZS), (XC, YS, ZS), (-XC, YS, ZS)], SHADOW, (0, 0, 1))
for s in (-1, 1):
    S.poly([(s * XC, YS, ZS), (s * XC, YC, ZS), (s * X2, YC, ZS), (s * X2, 0, ZS), (s * 5.55, 0, ZS), (s * 5.55, YS, ZS)], SHADOW, (0, 0, 1))
S.poly([(-XC, Y2, ZS), (XC, Y2, ZS), (XC, Y2, ZF), (-XC, Y2, ZF)], SHADOW, (0, -1, 0))  # soffit
S.poly([(-X2, Y2, ZF), (X2, Y2, ZF), (X2, H, ZG), (-X2, H, ZG)], SHADOW, (0, -1, -0.5))  # fold

PITCH, DEPTH, SEG = D["flute"]
count = round((ZS - ZG) / PITCH)
pitch = (ZS - ZG) / count
for s in (-1, 1):
    # Concave vertical flutes, grazed by the cove light above them.
    prof = []
    for k in range(count):
        for j in range(SEG + (1 if k == count - 1 else 0)):
            u = j / SEG
            prof.append((ZS - (k + u) * pitch, DEPTH * math.sin(math.pi * u)))
    base, top = 0.12, Y2
    S.grid([[(s * (X2 + d), y, z) for z, d in prof] for y in (base, top)], SHADOW, (-s, 0, 0))
    S.grid([[(s * (X2 + d), top, z) for z, d in prof], [(s * X2, top, z) for z, d in prof]], SHADOW, (0, -1, 0))
    # Base reveal: a shadow gap carrying the permanent floor-level light line.
    S.grid([[(s * (X2 + d), base, z) for z, d in prof], [(s * (X2 + 0.1), base, z) for z, d in prof]], SHADOW, (0, -1, 0))
    S.poly([(s * (X2 + 0.1), FL, ZS), (s * (X2 + 0.1), base, ZS), (s * (X2 + 0.1), base, ZG), (s * (X2 + 0.1), FL, ZG)], SHADOW, (-s, 0, 0))
    for z, h in ((ZS, 1), (ZG, -1)):
        S.poly([(s * X2, FL, z), (s * (X2 + 0.1), FL, z), (s * (X2 + 0.1), base, z), (s * X2, base, z)], SHADOW, (0, 0, h))
    L.box(min(s * (X2 + 0.05), s * (X2 + 0.09)), max(s * (X2 + 0.05), s * (X2 + 0.09)), FL, FL + 0.03, ZG + 0.05, ZS - 0.05, GLOW_A)
    # Plain wall above the flutes, the cove, and the fold returns.
    S.poly([(s * X2, Y2, ZS), (s * X2, YC, ZS), (s * X2, YC, ZF), (s * X2, Y2, ZF)], SHADOW, (-s, 0, 0))
    S.poly([(s * X2, Y2, ZF), (s * X2, H, ZG), (s * X2, Y2, ZG)], SHADOW, (-s, 0, 0))
    S.poly([(s * XC, YC, ZS), (s * X2, YC, ZS), (s * X2, YC, ZF), (s * XC, YC, ZF)], SHADOW, (0, -1, 0))
    S.poly([(s * XC, Y2, ZS), (s * XC, YC, ZS), (s * XC, YC, ZF), (s * XC, Y2, ZF)], BRONZE, (s, 0, 0))
    S.poly([(s * XC, Y2, ZF), (s * X2, Y2, ZF), (s * X2, YC, ZF), (s * XC, YC, ZF)], SHADOW, (0, 0, 1))
    L.box(min(s * (XC + 0.03), s * (X2 - 0.03)), max(s * (XC + 0.03), s * (X2 - 0.03)), YC - 0.035, YC - 0.01, ZF + 0.08, ZS - 0.08, COVE)

# ---------------------------------------------------------------- the eclipse gate (R2)
# The aperture profile for an offset radius r, as a polyline from the left floor foot, up and over,
# to the right floor foot. Point counts are fixed per segment so profiles of different radii
# correspond point by point (grids, voussoirs).
ARC_N, JAMB_N = (192, 0) if VAR["shape"] == "circle" else (144, 24)


def edge(r, z):
    if VAR["shape"] == "circle":
        lo = -math.asin(min(1.0, YO / r))
        hi = math.pi - lo
        return [(r * math.cos(hi - (hi - lo) * i / ARC_N), YO + r * math.sin(hi - (hi - lo) * i / ARC_N), z) for i in range(ARC_N + 1)]
    left = [(-r, YO * i / JAMB_N, z) for i in range(JAMB_N)]
    arc = [(r * math.cos(math.pi * (1 - i / ARC_N)), YO + r * math.sin(math.pi * (1 - i / ARC_N)), z) for i in range(ARC_N + 1)]
    right = [(r, YO * (1 - i / JAMB_N), z) for i in range(1, JAMB_N + 1)]
    return left + arc + right


def foot(r):
    return edge(r, 0)[-1][0]


CH = 0.05  # chamfer on the outer edge of the cut
R2 = RC + RB  # outer edge of the carved rebate
GZ0, GZ1, RJ = ZG - 0.55, ZG - 0.62, RC + 0.16  # deep light joint in the reveal
ZR = ZG - DB  # rebate face
# Hall face of the gate wall and the gallery face.
S.poly([(-X2, 0, ZG)] + edge(R2 + CH, ZG) + [(X2, 0, ZG), (X2, H, ZG), (-X2, H, ZG)], SHADOW, (0, 0, 1))
S.poly([(-W, 0, ZB)] + edge(RC, ZB) + [(W, 0, ZB), (W, H, ZB), (-W, H, ZB)], STONE, (0, 0, -1))
# Chamfered arris and the rebate's outer wall.
S.grid([edge(R2 + CH, ZG), edge(R2, ZG - CH)], SHADOW, (0, -0.4, 1))
S.grid([edge(R2, ZG - CH), edge(R2, ZR - 0.04)], SHADOW, (0, -1, 0))
S.grid([edge(R2, ZR - 0.04), edge(RC + 0.04, ZR - 0.04)], OXIDE, (0, 0, 1))  # joint bed, seen in the gaps
# Radial voussoirs: oxide stone blocks with 24 mm joints, proud of the joint bed.
inner, outer = edge(RC + 0.04, ZR), edge(R2, ZR)
SEC, GAP = 8, 0.012
for a in range(0, len(inner) - 1, SEC):
    b = min(a + SEC, len(inner) - 1)
    ii, oo = [Vector(p) for p in inner[a : b + 1]], [Vector(p) for p in outer[a : b + 1]]
    for pts in (ii, oo):
        pts[0] = pts[0] + (pts[1] - pts[0]).normalized() * GAP
        pts[-1] = pts[-1] + (pts[-2] - pts[-1]).normalized() * GAP
    S.grid([[tuple(p) for p in oo], [tuple(p) for p in ii]], OXIDE, (0, 0, 1))
    for k, t in ((0, ii[1] - ii[0]), (-1, ii[-2] - ii[-1])):
        back = Vector((0, 0, -0.04))
        S.poly([tuple(ii[k]), tuple(oo[k]), tuple(oo[k] + back), tuple(ii[k] + back)], OXIDE, tuple(-t))
# Bronze lip at the inner edge of the rebate.
S.grid([edge(RC + 0.04, ZR + 0.006), edge(RC, ZR + 0.006)], BRONZE, (0, 0, 1))
S.grid([edge(RC, ZR + 0.006), edge(RC, ZR)], BRONZE, (0, -1, 0))
# Stone reveal through the wall with a deep, concealed light joint at mid depth.
S.grid([edge(RC, ZR), edge(RC, GZ0)], STONE, (0, -1, 0))
S.grid([edge(RC, GZ1), edge(RC, ZB)], STONE, (0, -1, 0))
S.grid([edge(RC, GZ0), edge(RJ, GZ0)], STONE, (0, 0, -1))
S.grid([edge(RJ, GZ1), edge(RC, GZ1)], STONE, (0, 0, 1))
S.grid([edge(RJ, GZ0), edge(RJ, GZ1)], STONE, (0, -1, 0))
ring_in = edge(RJ - 0.015, 0)
for i in range(len(ring_in) - 1):
    a, b = ring_in[i], ring_in[i + 1]
    if a[1] < FL + 0.02 and b[1] < FL + 0.02:
        continue
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - YO
    L.poly([(a[0], a[1], GZ0 - 0.015), (b[0], b[1], GZ0 - 0.015), (b[0], b[1], GZ1 + 0.015), (a[0], a[1], GZ1 + 0.015)], CORONA, (-mx, -my if VAR["shape"] == "circle" or my > 0 else 0, 0))
# Floor slot grazing the gate face, with a bronze walking sill across the opening.
fo = foot(R2 + CH)
L.box(-X2 + 0.12, -fo - 0.08, FL - 0.004, FL + 0.002, ZG + 0.1, ZG + 0.15, GRAZE)
L.box(fo + 0.08, X2 - 0.12, FL - 0.004, FL + 0.002, ZG + 0.1, ZG + 0.15, GRAZE)
S.box(-fo - 0.08, fo + 0.08, 0, FL + 0.003, ZG + 0.08, ZG + 0.17, BRONZE)

static = S.build()
glow = L.build(smooth=0)

# ---------------------------------------------------------------- lightmap UVs
bpy.ops.object.select_all(action="DESELECT")
static.select_set(True)
bpy.context.view_layer.objects.active = static
static.data.uv_layers.new(name="lm")
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.004, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.object.mode_set(mode="OBJECT")
log("lightmap UVs ready")

# ---------------------------------------------------------------- bake two light layers
def emissive_inputs():
    out = []
    for m in bpy.data.materials:
        if not m.use_nodes or not m.node_tree:
            continue
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                out.append((m, n.inputs["Emission Strength"]))
            elif n.type == "EMISSION":
                out.append((m, n.inputs["Strength"]))
    return out


if BAKE:
    PUB.mkdir(parents=True, exist_ok=True)
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "OPTIX"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        scene.cycles.device = "GPU"
    except Exception as e:
        log("GPU unavailable", e)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_adaptive_sampling = False
    img = bpy.data.images.new("EC_Lightmap", LM, LM, alpha=False, float_buffer=True)
    img.colorspace_settings.name = "Non-Color"
    for m in static.data.materials:
        n = m.node_tree.nodes.new("ShaderNodeTexImage")
        n.name = "EC_BakeTarget"
        n.image = img
        m.node_tree.nodes.active = n
    sun = bpy.data.objects["LC_Sun"]
    bg = scene.world.node_tree.nodes["Background"]
    sky = bg.inputs["Strength"].default_value
    emit = emissive_inputs()
    stored = {id(i): i.default_value for _, i in emit}
    ours_b = {"EC_GlowB", "EC_Cove", "EC_Corona", "EC_Graze"}

    def set_emission(keep):
        for m, i in emit:
            i.default_value = stored[id(i)] if keep(m.name) else 0.0

    def bake(filt):
        bpy.ops.object.bake(type="DIFFUSE", pass_filter=filt, margin=max(4, LM // 128), use_clear=True, uv_layer="lm")
        a = np.empty(LM * LM * 4, np.float32)
        img.pixels.foreach_get(a)
        return a.reshape(LM, LM, 4)[:, :, :3].copy()

    # Layer A, pass 1: sky and every permanent light (Light Court glows + Eclipse floor lines).
    sun.hide_render, bg.inputs["Strength"].default_value = True, sky
    set_emission(lambda name: name not in ours_b)
    a1 = bake({"DIRECT", "INDIRECT"})
    log("baked A1 sky + permanent light")
    # Layer A, pass 2: bounced sun (direct sun is real time).
    sun.hide_render, bg.inputs["Strength"].default_value = False, 0.0
    set_emission(lambda name: False)
    a2 = bake({"INDIRECT"})
    log("baked A2 sun bounce")
    # Layer B: the Eclipse's own light lines and corona, direct + bounce.
    sun.hide_render = True
    set_emission(lambda name: name in ours_b)
    b1 = bake({"DIRECT", "INDIRECT"})
    log("baked B Eclipse light")
    sun.hide_render, bg.inputs["Strength"].default_value = False, sky
    set_emission(lambda name: True)

    def soften(im, sigma=1.0):
        mask = (im.sum(axis=2) > 0).astype(np.float32)
        r = int(sigma * 3)
        w = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
        w /= w.sum()

        def conv(x):
            for axis in (0, 1):
                x = sum(np.roll(x, k - r, axis=axis) * w[k] for k in range(2 * r + 1))
            return x

        num, den = conv(im * mask[..., None]), conv(mask)
        return np.where(mask[..., None] > 0, num / np.maximum(den, 1e-6)[..., None], im)

    gamma = CFG["lightmap"]["gamma"]
    assert ECL["lightmap"]["daylightRange"] == CFG["lightmap"]["range"], "layer A must share the Light Court encoding"
    for name, data, rng in (
        (ECL["lightmap"]["daylight"], a1 + a2, ECL["lightmap"]["daylightRange"]),
        (ECL["lightmap"]["light"], b1, ECL["lightmap"]["lightRange"]),
    ):
        irr = soften(data) * math.pi
        enc = np.clip(irr / rng, 0, 1) ** (1 / gamma)
        out = bpy.data.images.new(name, LM, LM, alpha=False)
        rgba = np.ones((LM, LM, 4), np.float32)
        rgba[:, :, :3] = enc
        out.pixels.foreach_set(rgba.ravel())
        out.filepath_raw = str(PUB / name)
        out.file_format = "JPEG"
        out.save(quality=90)
        lit = irr[irr.sum(axis=2) > 0]
        log("saved", name, "mean irradiance %.3f" % float(lit.mean()), "p99 %.3f" % float(np.percentile(lit, 99)), "clipped %.4f" % float((irr > rng).any(axis=2).mean()))
    for m in static.data.materials:
        m.node_tree.nodes.remove(m.node_tree.nodes["EC_BakeTarget"])

# ---------------------------------------------------------------- runtime asset and editable source
PUB.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action="DESELECT")
static.select_set(True)
glow.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(PUB / "eclipse.glb"),
    export_format="GLB",
    use_selection=True,
    export_cameras=False,
    export_lights=False,
    export_apply=True,
)
log("exported eclipse.glb")
ec_scene = bpy.data.scenes.new("EC_Eclipse")
for o in (static, glow):
    ec_scene.collection.objects.link(o)
bpy.data.libraries.write(str(SRC / f"eclipse-r2-{VARIANT}.blend"), {ec_scene}, fake_user=True)
log(f"saved eclipse-r2-{VARIANT}.blend (Eclipse datablocks only); protected scene not saved")
inventory = {o.name: {"vertices": len(o.data.vertices), "faces": len(o.data.polygons), "materials": [m.name for m in o.data.materials]} for o in (static, glow)}
(SRC / f"eclipse-r2-{VARIANT}-inventory.json").write_text(json.dumps(inventory, indent=2) + "\n")
