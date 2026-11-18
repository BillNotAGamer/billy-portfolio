"""THE LIGHT COURT - exterior architecture authoring.

Creative production takeover of the Astra seven-chapter museum. This script
opens Astra's committed scene (museum.blend), removes its exterior and
threshold, keeps the interior chapters (gallery, exhibits, maker), and builds
a new exterior: canopy wing, prow fin, west monolith, glazed bridge, passage,
plinth, court, planting. It then bakes a lightmap (sky + bounce + warm
emissive light; the direct sun stays real-time) and exports the runtime GLB.

Run from the worktree root:
  blender -b --factory-startup --python assets-source/astra/author_light_court.py -- bake=1 lm=2048 samples=96 render=hero,diag

Axes: geometry is written in Three coordinates (Y up, -Z into the building)
and converted with P().
"""

import bpy, bmesh, math, json, pathlib, random, sys, time
import numpy as np
from mathutils import Vector, noise

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "assets-source/astra"
PUB = ROOT / "public/museum/astra"
EVI = ROOT / "docs/astra/evidence/light-court"
CFG = json.loads((SRC / "light-court.json").read_text())
JOURNEY = json.loads((SRC / "journey.json").read_text())
ARGV = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OPT = dict(a.split("=", 1) for a in ARGV)
BAKE = OPT.get("bake", "1") == "1"
LM = int(OPT.get("lm", "2048"))
SAMPLES = int(OPT.get("samples", "96"))
RENDERS = [r for r in OPT.get("render", "").split(",") if r]
T0 = time.time()


def log(*a):
    print("[light-court %6.1fs]" % (time.time() - T0), *a, flush=True)


def P(p):
    return (p[0], -p[2], p[1])


# ---------------------------------------------------------------- scene reset
bpy.ops.wm.open_mainfile(filepath=str(SRC / "museum.blend"))
REMOVE = (
    "Mineral_Wing_Crown", "Wing_outer_return", "Wing_floor_", "Wing_pier_",
    "Glazing_", "Mullion", "Low_counterwall", "Left_abutment", "Bridge_",
    "Oxide_bearing", "Court_ground", "Paving_joint", "Reflecting_basin",
    "Water_surface", "Inclined_wing_buttress", "Tree_trunk", "Foliage",
    "Threshold_", "Passage_",
)
kept = 0
for o in list(bpy.data.objects):
    if o.type in {"CAMERA", "LIGHT", "CURVE"} or o.name.startswith(REMOVE):
        bpy.data.objects.remove(o, do_unlink=True)
    else:
        kept += 1
log("kept", kept, "interior objects from Astra's scene")
scene = bpy.context.scene


# ------------------------------------------------------------------ materials
def material(name, color, rough=0.6, metal=0.0, emission=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    m.diffuse_color = (*color, 1)
    if emission:
        b.inputs["Emission Color"].default_value = (*emission, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


STONE = material("LC_Stone", (0.66, 0.56, 0.43), 0.7)
PAVING = material("LC_Paving", (0.5, 0.45, 0.38), 0.3)
OXIDE = material("LC_Oxide", (0.42, 0.075, 0.03), 0.5, 0.15)
INTERIOR = material("LC_Interior", (0.62, 0.52, 0.4), 0.75)
INTFLOOR = material("LC_InteriorFloor", (0.2, 0.17, 0.14), 0.35)
GRAVEL = material("LC_Gravel", (0.36, 0.33, 0.29), 0.95)
BOULDER = material("LC_Boulder", (0.55, 0.5, 0.43), 0.85)
LAWN = material("LC_Lawn", (0.16, 0.19, 0.08), 0.95)
BRONZE = material("LC_Bronze", (0.105, 0.075, 0.05), 0.42, 0.85)
INLAY = material("LC_Inlay", (0.55, 0.38, 0.2), 0.3, 1.0)
GLOW_STRENGTH = 14.0
GLOW = material("LC_Glow", (1.0, 0.55, 0.22), 0.5, 0, (1.0, 0.52, 0.2), GLOW_STRENGTH)
BARK = material("LC_Bark", (0.1, 0.075, 0.055), 0.9)


def leaf_atlas(n=512, count=15, seed=4):
    """Original procedural leaf-cluster card (palmate leaves, gold to amber)."""
    rng = np.random.default_rng(seed)
    N = n * 2
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    rgba = np.zeros((N, N, 4), np.float32)
    rgba[:, :, :3] = (0.74, 0.58, 0.12)
    lobes, lens = np.radians([-84, -43, 0, 43, 84]), (0.5, 0.82, 1.0, 0.82, 0.5)
    for _ in range(count):
        cx, cy = rng.uniform(0.15, 0.85, 2) * N
        R, rot, hue = rng.uniform(0.12, 0.17) * N, rng.uniform(0, math.tau), rng.uniform()
        dx, dy = xx - cx, yy - cy
        r, th = np.hypot(dx, dy), np.arctan2(dy, dx) - rot
        rmax = np.zeros_like(r)
        for a, l in zip(lobes, lens):
            rmax = np.maximum(rmax, l * np.clip(np.cos(th - a), 0, 1) ** 10)
        rmax = R * (0.14 + 0.86 * rmax)
        mask = r < rmax
        col = np.array([0.8, 0.66, 0.14]) * (1 - hue) + np.array([0.76, 0.47, 0.08]) * hue
        if rng.uniform() < 0.28:
            col = np.array([0.5, 0.55, 0.14])
        shade = 0.72 + 0.28 * np.clip(r / np.maximum(rmax, 1.0), 0, 1)
        rgba[mask, :3] = (shade[..., None] * col)[mask]
        rgba[mask, 3] = 1.0
    rgba = rgba.reshape(n, 2, n, 2, 4).mean(axis=(1, 3))
    img = bpy.data.images.new("LC_LeafAtlas", n, n, alpha=True)
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = str(SRC / "light-court-leaves.png")
    img.file_format = "PNG"
    img.save()
    # Portable link: the open file (museum.blend) and the saved light-court.blend both live in SRC,
    # so a blend-relative path resolves on any checkout.
    img.filepath = "//" + "light-court-leaves.png"
    return img


LEAF = material("LC_Leaf", (0.6, 0.42, 0.07), 0.6)
_lt = LEAF.node_tree.nodes.new("ShaderNodeTexImage")
_lt.image = leaf_atlas()
_lb = LEAF.node_tree.nodes.get("Principled BSDF")
LEAF.node_tree.links.new(_lt.outputs["Color"], _lb.inputs["Base Color"])
LEAF.node_tree.links.new(_lt.outputs["Alpha"], _lb.inputs["Alpha"])
GRASS = material("LC_Grass", (0.5, 0.43, 0.2), 0.8)
GLASS = bpy.data.materials.new("LC_Glass")
GLASS.use_nodes = True
GLASS.diffuse_color = (0.3, 0.36, 0.36, 0.3)
_nt = GLASS.node_tree
_out = _nt.nodes.get("Material Output")
_mix = _nt.nodes.new("ShaderNodeMixShader")
_tr = _nt.nodes.new("ShaderNodeBsdfTransparent")
_gl = _nt.nodes.new("ShaderNodeBsdfGlossy")
_tr.inputs["Color"].default_value = (0.86, 0.9, 0.9, 1)
_gl.inputs["Roughness"].default_value = 0.03
_mix.inputs[0].default_value = 0.16
_nt.links.new(_tr.outputs[0], _mix.inputs[1])
_nt.links.new(_gl.outputs[0], _mix.inputs[2])
_nt.links.new(_mix.outputs[0], _out.inputs["Surface"])


# ------------------------------------------------------------- mesh assembly
class Soup:
    """Accumulates polygons for one exported object."""

    def __init__(self, name):
        self.name, self.v, self.f, self.mi, self.mats, self.facing, self.uv = name, [], [], [], [], {}, {}

    def _m(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def poly(self, pts, mat, facing=None, uv=None):
        b = len(self.v)
        if uv is not None:
            self.uv[len(self.f)] = uv
        self.v.extend(P(p) for p in pts)
        self.f.append(tuple(range(b, b + len(pts))))
        self.mi.append(self._m(mat))
        if facing is not None:
            self.facing[len(self.f) - 1] = Vector(P(facing))

    def solid(self, bottom, top, mat):
        n, b, k = len(bottom), len(self.v), self._m(mat)
        self.v.extend(P(p) for p in list(bottom) + list(top))
        self.f.append(tuple(b + i for i in reversed(range(n))))
        self.f.append(tuple(b + n + i for i in range(n)))
        self.mi += [k, k]
        for i in range(n):
            j = (i + 1) % n
            self.f.append((b + i, b + j, b + n + j, b + n + i))
            self.mi.append(k)

    def box(self, x0, x1, y0, y1, z0, z1, mat):
        self.solid(
            [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)],
            [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)],
            mat,
        )

    def loft(self, stations, mat, caps=True):
        n, b, k = len(stations[0]), len(self.v), self._m(mat)
        for st in stations:
            self.v.extend(P(p) for p in st)
        for i in range(len(stations) - 1):
            for j in range(n):
                j2 = (j + 1) % n
                self.f.append((b + i * n + j, b + i * n + j2, b + (i + 1) * n + j2, b + (i + 1) * n + j))
                self.mi.append(k)
        if caps:
            e = b + (len(stations) - 1) * n
            self.f.append(tuple(b + j for j in reversed(range(n))))
            self.f.append(tuple(e + j for j in range(n)))
            self.mi += [k, k]

    def raw(self, verts, faces, mat):
        b, k = len(self.v), self._m(mat)
        self.v.extend(verts)
        for f in faces:
            self.f.append(tuple(b + i for i in f))
            self.mi.append(k)

    def build(self, recalc=True, smooth=35.0):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(self.v, [], self.f)
        for m in self.mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", self.mi)
        me.update()
        bm = bmesh.new()
        bm.from_mesh(me)
        if recalc:
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bm.faces.ensure_lookup_table()
        bm.normal_update()
        for idx, d in self.facing.items():
            if bm.faces[idx].normal.dot(d) < 0:
                bm.faces[idx].normal_flip()
        bm.to_mesh(me)
        bm.free()
        if self.uv:
            layer = me.uv_layers.new(name="uv")
            for idx, uvs in self.uv.items():
                for li, c in zip(me.polygons[idx].loop_indices, uvs):
                    layer.data[li].uv = c
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(smooth))
        me.update()
        o = bpy.data.objects.new(self.name, me)
        bpy.context.collection.objects.link(o)
        log("built", self.name, len(me.vertices), "verts", len(me.polygons), "faces")
        return o


S = Soup("LC_Static")  # lightmapped architecture
LOW = Soup("LC_StaticLow")  # lightmapped at one cell per face
METAL = Soup("LC_Metal")
GLAZE = Soup("LC_Glazing")
LIGHT = Soup("LC_Light")
FLAT = Soup("LC_Flat")  # open, non-lightmapped sheets (inlays)
WOOD = Soup("LC_Wood")
FOLIAGE = Soup("LC_Foliage")
GRASSES = Soup("LC_Grasses")
UP = (0, 1, 0)

# ----------------------------------------------------------------- the wing
WN = 42


def wframe(s):
    sc = max(s, 0.0)
    x = 10.5 + 8.5 * sc**1.7
    z = 3 + 27 * s
    dx = 8.5 * 1.7 * sc**0.7 if sc > 0 else 0.0
    L = math.hypot(dx, 27.0)
    t = (dx / L, 27.0 / L)
    return x, z, t, (-t[1], t[0])


def wH(s):
    return 18 + 14 * max(s, 0) ** 1.6


def wOv(s):
    return 3.5 + 5.5 * max(s, 0)


def wF(s):
    return 2.6 + 1.6 * max(s, 0)


def wG(s):
    return wH(s) - wF(s) - 0.8 - 1.0 * max(s, 0)


def wpt(s, o, y, a=0.0):
    x, z, t, n = wframe(s)
    return (x + n[0] * o + t[0] * a, y, z + n[1] * o + t[1] * a)


S_IN = [i / WN for i in range(WN + 1)]
S_ALL = [-17 / 27, -7 / 27] + S_IN

# Canopy: thick canted fascia, deep soffit, roof falling to the court.
PROW = 0.3


def canopy(s):
    pts = [
        (wOv(s), wH(s)),
        (wOv(s) - 0.7 - 0.5 * max(s, 0), wH(s) - wF(s)),
        (0.35, wG(s)),
        (-0.35, wG(s)),
        (-9.0, wG(s) + 0.3),
        (-9.6, wH(s) + 1.2),
    ]
    if s > 1:  # beyond the fin the roof tapers to a free cantilevered prow
        k = ((s - 1) / PROW) ** 0.8 * 0.9
        tx_, ty_ = wOv(s) - 1.4, wH(s) - 0.35
        pts = [pts[0]] + [(o + (tx_ - o) * k, y + (ty_ - y) * k) for o, y in pts[1:]]
    return [wpt(s, o, y) for o, y in pts]


S.loft([canopy(s) for s in S_ALL + [1 + PROW * u / 6 for u in range(1, 7)]], STONE)
# Outer east wall, interior lining, ground floor, glazing curb.
S.loft([[wpt(s, -9.0, 0), wpt(s, -9.6, 0), wpt(s, -9.6, wG(s) + 0.3), wpt(s, -9.0, wG(s) + 0.3)] for s in S_IN], STONE)
S.loft([[wpt(s, -8.9, 0.05), wpt(s, -9.0, 0.05), wpt(s, -9.0, wG(s) + 0.25), wpt(s, -8.9, wG(s) + 0.25)] for s in S_IN], INTERIOR)
S.loft([[wpt(s, -9.0, 0), wpt(s, -0.3, 0), wpt(s, -0.3, 0.12), wpt(s, -9.0, 0.12)] for s in S_IN], INTFLOOR)
S.loft([[wpt(s, -0.25, 0), wpt(s, 0.42, 0), wpt(s, 0.42, 0.3), wpt(s, -0.25, 0.3)] for s in S_IN], STONE)
# Floor plates with bronze spandrels and warm coves.
for k in range(1, 5):
    y = 4.6 * k
    st = [s for s in S_IN if wG(s) - y >= 2.4]
    if len(st) < 2:
        continue
    S.loft([[wpt(s, -9.0, y - 0.45), wpt(s, -0.9, y - 0.45), wpt(s, -0.9, y), wpt(s, -9.0, y)] for s in st], INTERIOR)
    METAL.loft([[wpt(s, -0.9, y - 0.62), wpt(s, -0.72, y - 0.62), wpt(s, -0.72, y + 0.14), wpt(s, -0.9, y + 0.14)] for s in st], BRONZE)
    METAL.loft([[wpt(s, -0.06, y - 0.1), wpt(s, 0.14, y - 0.1), wpt(s, 0.14, y + 0.1), wpt(s, -0.06, y + 0.1)] for s in st], BRONZE)
    for o in (-1.9, -5.4):
        LIGHT.loft([[wpt(s, o, y - 0.5), wpt(s, o + 0.22, y - 0.5), wpt(s, o + 0.22, y - 0.46), wpt(s, o, y - 0.46)] for s in st], GLOW)
# Ceiling line under the canopy at the head of the glazing.
LIGHT.loft([[wpt(s, -1.6, wG(s) + 0.02), wpt(s, -1.38, wG(s) + 0.02), wpt(s, -1.38, wG(s) + 0.06), wpt(s, -1.6, wG(s) + 0.06)] for s in S_IN], GLOW)
# Glazing panes, mullion fins and two stone blades for hierarchy.
BLADES = (12, 27)
for i in range(0, WN, 3):
    a, b = S_IN[i], S_IN[i + 3]
    n = wframe((a + b) / 2)[3]
    GLAZE.poly([wpt(a, 0, 0.3), wpt(b, 0, 0.3), wpt(b, 0, wG(b)), wpt(a, 0, wG(a))], GLASS, (n[0], 0, n[1]))
for i in range(0, WN + 1, 3):
    s = S_IN[i]
    if i in BLADES:
        S.solid(
            [wpt(s, -0.4, 0, -1.0), wpt(s, -0.4, 0, 1.0), wpt(s, 1.6, 0, 1.0), wpt(s, 1.6, 0, -1.0)],
            [wpt(s, -0.4, wG(s) + 0.2, -0.7), wpt(s, -0.4, wG(s) + 0.2, 0.7), wpt(s, 0.95, wG(s) + 0.2, 0.7), wpt(s, 0.95, wG(s) + 0.2, -0.7)],
            STONE,
        )
        continue
    METAL.solid(
        [wpt(s, -0.08, 0.25, -0.045), wpt(s, -0.08, 0.25, 0.045), wpt(s, 0.5, 0.25, 0.045), wpt(s, 0.5, 0.25, -0.045)],
        [wpt(s, -0.08, wG(s) + 0.05, -0.045), wpt(s, -0.08, wG(s) + 0.05, 0.045), wpt(s, 0.5, wG(s) + 0.05, 0.045), wpt(s, 0.5, wG(s) + 0.05, -0.045)],
        BRONZE,
    )
# Interior cores read through the glass; the middle one carries the oxide accent.
for s, m in ((0.24, INTERIOR), (0.52, OXIDE), (0.8, INTERIOR)):
    S.solid(
        [wpt(s, -9.0, 0.12, -0.25), wpt(s, -9.0, 0.12, 0.25), wpt(s, -3.4, 0.12, 0.25), wpt(s, -3.4, 0.12, -0.25)],
        [wpt(s, -9.0, wG(s), -0.25), wpt(s, -9.0, wG(s), 0.25), wpt(s, -3.4, wG(s), 0.25), wpt(s, -3.4, wG(s), -0.25)],
        m,
    )
# Front end wall and the prow fin.
S.solid(
    [wpt(1, -9.6, 0, 0), wpt(1, -9.6, 0, 0.8), wpt(1, 0.42, 0, 0.8), wpt(1, 0.42, 0, 0)],
    [wpt(1, -9.6, wG(1) + 0.3, 0), wpt(1, -9.6, wG(1) + 0.3, 0.8), wpt(1, 0.42, wG(1) + 0.3, 0.8), wpt(1, 0.42, wG(1) + 0.3, 0)],
    STONE,
)
FIN_B = [(-8.5, 0.9), (0.8, 0.9), (0.8, 3.9), (-8.5, 3.9)]
FIN_T = [(-3.3, 0.7), (0.8, 0.7), (0.8, 2.9), (-3.3, 2.9)]
S.solid([wpt(1, o, 0, a) for a, o in FIN_B], [wpt(1, o, 31.2, a) for a, o in FIN_T], STONE)
METAL.solid(
    [wpt(1, 1.15, 0.02, -8.57), wpt(1, 3.65, 0.02, -8.57), wpt(1, 3.65, 0.02, -8.46), wpt(1, 1.15, 0.02, -8.46)],
    [wpt(1, 0.98, 26.0, -4.24), wpt(1, 2.82, 26.0, -4.24), wpt(1, 2.82, 26.0, -4.13), wpt(1, 0.98, 26.0, -4.13)],
    BRONZE,
)
# Warm line of light up the fin's court-side edge.
e0, e1 = wpt(1, 3.93, 0.3, -8.5), wpt(1, 2.93, 26.0, -8.5 + (26.0 / 31.2) * 5.2)
tx, tz = wframe(1)[2]
LIGHT.solid(
    [(e0[0] - tx * 0.05, e0[1], e0[2] - tz * 0.05), (e0[0] + tx * 0.05, e0[1], e0[2] + tz * 0.05), (e0[0] + tx * 0.05, e0[1] + 0.01, e0[2] + tz * 0.05 + 0.04), (e0[0] - tx * 0.05, e0[1] + 0.01, e0[2] - tz * 0.05 + 0.04)],
    [(e1[0] - tx * 0.05, e1[1], e1[2] - tz * 0.05), (e1[0] + tx * 0.05, e1[1], e1[2] + tz * 0.05), (e1[0] + tx * 0.05, e1[1] + 0.01, e1[2] + tz * 0.05 + 0.04), (e1[0] - tx * 0.05, e1[1] + 0.01, e1[2] - tz * 0.05 + 0.04)],
    GLOW,
)

# ------------------------------------------------- root masses and west stone
S.box(6.5, 20.1, 0, 14.7, -14, -4, STONE)  # wing root, rear
S.box(10.5, 20.1, 0, 14.7, -4, 3, STONE)  # wing root, front
S.solid(  # upper mass behind the bridge, rising to the canopy
    [(-19.5, 5.4, -4), (6.5, 5.4, -4), (6.5, 5.4, -14), (-19.5, 5.4, -14)],
    [(-19.5, 15.0, -5.6), (6.5, 18.6, -5.6), (6.5, 18.6, -14), (-19.5, 15.0, -14)],
    STONE,
)
S.box(-19.5, -6.5, 0, 5.4, -14, -4, STONE)
S.solid(  # WEST STONE: faceted monolith
    [(-19.6, 0, 8.4), (-9.9, 0, 6.8), (-9.6, 0, -4), (-19.6, 0, -4)],
    [(-18.2, 18.0, 5.8), (-11.9, 14.4, 4.8), (-10.6, 15.8, -4), (-19.3, 18.6, -4)],
    STONE,
)
S.box(5.6, 10.5, 0, 10.2, -2, 3.4, OXIDE)  # OXIDE WALL
S.box(-9.5, -5.6, 0, 5.4, -2, 4.0, STONE)  # passage pier, west

# ---------------------------------------------------------------- the bridge
METAL.box(-10.0, 5.6, 5.4, 5.86, -1.6, 4.6, BRONZE)
METAL.box(-10.1, 5.7, 9.25, 9.68, -1.8, 4.85, BRONZE)
S.box(-10.0, 5.6, 5.86, 5.92, -1.6, 4.4, INTFLOOR)
S.box(-10.0, 5.6, 5.86, 9.25, -1.6, -1.3, INTERIOR)
GLAZE.poly([(-10.0, 5.86, 4.42), (5.6, 5.86, 4.42), (5.6, 9.25, 4.42), (-10.0, 9.25, 4.42)], GLASS, (0, 0, 1))
for i in range(11):
    x = -10.0 + 15.6 * i / 10
    METAL.box(x - 0.04, x + 0.04, 5.86, 9.25, 4.36, 4.62, BRONZE)
LIGHT.box(-9.8, 5.4, 9.19, 9.23, 3.5, 3.72, GLOW)
LIGHT.box(-9.8, 5.4, 9.19, 9.23, -0.9, -0.68, GLOW)
LIGHT.box(-5.4, 5.4, 5.36, 5.4, 4.1, 4.26, GLOW)

# --------------------------------------------------------------- the passage
S.box(-6.5, -5.6, 0, 5.1, -14, -2, STONE)
S.box(5.6, 6.5, 0, 5.1, -14, -2, STONE)
METAL.box(-6.5, 6.5, 4.85, 5.35, -14, -2, BRONZE)
for z in (-4, -7, -10, -13):
    for sx in (-1, 1):
        METAL.box(min(sx * 5.6, sx * 5.25), max(sx * 5.6, sx * 5.25), 0, 4.85, z - 0.2, z + 0.2, BRONZE)
for z in (3.0, 1.0, -5.5, -8.5, -11.5):
    for sx in (-1, 1):
        LIGHT.box(min(sx * 5.6, sx * 5.5), max(sx * 5.6, sx * 5.5), 0.04, 0.2, z - 0.25, z + 0.25, GLOW)
LIGHT.box(5.9, 10.3, 0.03, 0.09, 3.42, 3.5, GLOW)  # wash on the oxide wall

# --------------------------------------------- gallery cladding (multi-view)
LOW.box(-20.0, -18.2, 0, 15.0, -75, -14, STONE)
LOW.box(17.6, 20.1, 0, 14.7, -75, -14, STONE)
LOW.box(-20.0, 20.1, 0, 15.0, -75, -73.2, STONE)

# ------------------------------------------------------- plinth and terrace
PB = Vector((-17.5, 45.5))
PD = Vector((22.5, -5.5)).normalized()
PN = Vector((-PD.y, PD.x))
if PN.y < 0:
    PN = -PN
PA = PB - PD * 46


def pl(p, off, y):
    q = p + PN * off
    return (q.x, y, q.y)


S.solid(
    [pl(PA, 0.55, 0), pl(PB + PD * 1.6, 0.55, 0), pl(PB + PD * 1.6, -3.0, 0), pl(PA, -3.0, 0)],
    [pl(PA, 0.0, 3.1), pl(PB - PD * 1.2, 0.0, 2.25), pl(PB - PD * 1.2, -3.0, 2.25), pl(PA, -3.0, 3.1)],
    STONE,
)
LIGHT.solid(
    [pl(PA, 0.56, 0.03), pl(PB + PD * 1.2, 0.56, 0.03), pl(PB + PD * 1.2, 0.62, 0.03), pl(PA, 0.62, 0.03)],
    [pl(PA, 0.55, 0.1), pl(PB + PD * 1.2, 0.55, 0.1), pl(PB + PD * 1.2, 0.6, 0.1), pl(PA, 0.6, 0.1)],
    GLOW,
)
TE = [pl(PA, -3.0, 0), pl(PB - PD * 1.2, -3.0, 0), (-21.5, 0, 30), (-21.5, 0, -30), (-100, 0, -30), (-100, 0, 62)]
S.box(-22.1, -21.5, 0, 2.0, -30, 43.0, STONE)
LOW.poly([(p[0], 1.95, p[2]) for p in TE], LAWN, UP)

# ------------------------------------------------------------ court and site
S.poly([(-45, 0, -12.5), (40, 0, -12.5), (40, 0, 72), (-45, 0, 72)], PAVING, UP)
for ring in (
    [(-45, 0, 72), (40, 0, 72), (400, 0, 400), (-400, 0, 400)],
    [(40, 0, 72), (40, 0, -12.5), (400, 0, -400), (400, 0, 400)],
    [(40, 0, -12.5), (20.1, 0, -12.5), (20.1, 0, -400), (400, 0, -400)],
    [(-45, 0, -12.5), (-45, 0, 72), (-400, 0, 400), (-400, 0, -400)],
    [(-20, 0, -12.5), (-45, 0, -12.5), (-400, 0, -400), (-20, 0, -400)],
):
    LOW.poly(ring, PAVING, UP)
PC = Vector((6.0, 36.0))
PR = 5.5
S.loft(
    [
        [
            (PC.x + math.cos(a) * r, y, PC.y + math.sin(a) * r)
            for r, y in ((PR, 0), (PR + 0.42, 0), (PR + 0.42, 0.38), (PR, 0.38))
        ]
        for a in [math.tau * i / 72 for i in range(73)]
    ],
    STONE,
    caps=False,
)
S.poly([(PC.x + math.cos(-math.tau * i / 48) * PR, 0.3, PC.y + math.sin(-math.tau * i / 48) * PR) for i in range(48)], GRAVEL, UP)
for r, a0, a1 in ((13.8, 1.75, 4.5), (21.0, 2.1, 4.1)):
    for i in range(60):
        a, b = a0 + (a1 - a0) * i / 60, a0 + (a1 - a0) * (i + 1) / 60
        FLAT.poly(
            [
                (PC.x + math.cos(a) * r, 0.012, PC.y + math.sin(a) * r),
                (PC.x + math.cos(b) * r, 0.012, PC.y + math.sin(b) * r),
                (PC.x + math.cos(b) * (r + 0.06), 0.012, PC.y + math.sin(b) * (r + 0.06)),
                (PC.x + math.cos(a) * (r + 0.06), 0.012, PC.y + math.sin(a) * (r + 0.06)),
            ],
            INLAY,
            UP,
        )


def boulder(center, scale, seed):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    off = Vector((seed * 3.1, seed * 1.7, seed * 0.9))
    vs = []
    for v in bm.verts:
        d = 1 + 0.32 * noise.noise(v.co * 1.1 + off) + 0.1 * noise.noise(v.co * 3.7 + off)
        c = v.co * d
        c.z = max(c.z, -0.45)
        vs.append((center[0] + c.x * scale[0], -center[2] + c.y * scale[2], center[1] + (c.z + 0.45) * scale[1]))
    S.raw(vs, [[v.index for v in f.verts] for f in bm.faces], BOULDER)
    bm.free()


# Two monolithic benches give the court a human measure.
S.box(-4.6, -2.2, 0, 0.46, 29.4, 30.0, STONE)
S.box(-1.6, -1.0, 0, 0.46, 38.2, 40.6, STONE)
boulder((7.6, 0.28, 35.2), (2.3, 1.1, 1.5), 1)
boulder((3.4, 0.28, 37.6), (0.9, 0.55, 0.8), 2)
boulder((4.9, 0.28, 33.2), (1.2, 0.7, 1.0), 3)
boulder((13.2, 0, 27.5), (1.6, 0.8, 1.2), 4)

rng = random.Random(11)
for i in range(22):
    a, r = rng.uniform(0, math.tau), PR * math.sqrt(rng.uniform(0.02, 0.85))
    cx, cz = PC.x + math.cos(a) * r, PC.y + math.sin(a) * r
    if abs(cx - 7.6) < 2.4 and abs(cz - 35.2) < 1.6:
        continue
    for j in range(16):
        ba, lean, h = rng.uniform(0, math.tau), rng.uniform(0.15, 0.6), rng.uniform(0.45, 1.1)
        dx, dz = math.cos(ba), math.sin(ba)
        px, pz = -dz * 0.014, dx * 0.014
        b0 = (cx + dx * 0.08, 0.3, cz + dz * 0.08)
        b1 = (cx + dx * (0.08 + lean * 0.35 * h), 0.3 + h * 0.6, cz + dz * (0.08 + lean * 0.35 * h))
        b2 = (cx + dx * (0.08 + lean * h), 0.3 + h, cz + dz * (0.08 + lean * h))
        GRASSES.poly([(b0[0] - px, b0[1], b0[2] - pz), (b0[0] + px, b0[1], b0[2] + pz), (b1[0] + px * 0.7, b1[1], b1[2] + pz * 0.7), (b1[0] - px * 0.7, b1[1], b1[2] - pz * 0.7)], GRASS)
        GRASSES.poly([(b1[0] - px * 0.7, b1[1], b1[2] - pz * 0.7), (b1[0] + px * 0.7, b1[1], b1[2] + pz * 0.7), b2], GRASS)


# ----------------------------------------------------------------------- trees
def tree(base, height, seed, leaves, leaf_size, spread=1.0, lean=(0.0, 0.0)):
    rnd = random.Random(seed)
    tips = []

    def tube(pts, r0, r1, sides):
        rings = []
        for i, p in enumerate(pts):
            d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            u = d.cross(Vector((0.31, 0.2, 0.93))).normalized()
            w = d.cross(u)
            r = r0 + (r1 - r0) * i / (len(pts) - 1)
            rings.append([tuple(p + (u * math.cos(math.tau * k / sides) + w * math.sin(math.tau * k / sides)) * r) for k in range(sides)])
        WOOD.loft(rings, BARK)

    def branch(p, d, length, r, depth):
        pts = [p]
        for _ in range(4):
            d = (d + Vector((rnd.uniform(-0.16, 0.16), rnd.uniform(-0.05, 0.1), rnd.uniform(-0.16, 0.16)))).normalized()
            pts.append(pts[-1] + d * (length / 4))
        tube(pts, r, r * 0.6, 7 if depth < 2 else 4)
        end = pts[-1]
        if depth >= 2:
            tips.extend(pts[2:])
        if depth >= 5 or r < 0.012:
            return
        for _ in range(2 if depth == 0 else rnd.choice((2, 3))):
            perp = d.cross(Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))).normalized()
            ang = rnd.uniform(0.5, 1.0) * spread
            nd = d * math.cos(ang) + perp * math.sin(ang)
            nd.y = nd.y * 0.75 + 0.12
            branch(end, nd.normalized(), length * rnd.uniform(0.62, 0.8), r * 0.6, depth + 1)

    branch(Vector(base), Vector((lean[0], 1.0, lean[1])).normalized(), height * 0.4, height * 0.016, 0)
    for i in range(leaves):
        c = tips[rnd.randrange(len(tips))] + Vector((rnd.gauss(0, 0.4), rnd.gauss(0, 0.22), rnd.gauss(0, 0.4))) * (height / 9.0)
        nrm = Vector((rnd.gauss(0, 0.5), 1.0, rnd.gauss(0, 0.5))).normalized()
        u = nrm.cross(Vector((rnd.uniform(-1, 1), 0.1, rnd.uniform(-1, 1)))).normalized()
        w = nrm.cross(u)
        s = leaf_size * rnd.uniform(0.75, 1.25) * 0.5
        FOLIAGE.poly([tuple(c - u * s - w * s), tuple(c + u * s - w * s), tuple(c + u * s + w * s), tuple(c - u * s + w * s)], LEAF, uv=((0, 0), (1, 0), (1, 1), (0, 1)))


tree((-20.5, 0, 33.0), 7.6, 5, 900, 0.95, lean=(0.14, 0.05))  # feature tree
tree((-27.0, 0, 58.0), 12.5, 8, 1050, 0.9, lean=(0.3, -0.12))  # overhead, dapples the court
tree((-38.0, 0, 59.0), 11.5, 13, 850, 0.9, lean=(0.1, -0.2))  # dapples the plinth
tree((-25.0, 0, 70.0), 12.0, 31, 850, 0.9, lean=(0.2, -0.1))  # behind the visitor: dapples the foreground
tree((-12.0, 0, 76.0), 13.0, 37, 850, 0.9, lean=(-0.1, -0.15))
for i, (x, z, h) in enumerate(((-27, 16, 11), (-32, -2, 13), (-25.5, -19, 14), (-44, 18, 14), (-54, 36, 15), (-62, 8, 14), (-46, -16, 13))):
    tree((x, 1.95, z), h, 20 + i, 1300, 1.3)
FLAT.poly([(-20.5 + math.cos(-math.tau * i / 24) * 0.95, 0.012, 33.0 + math.sin(-math.tau * i / 24) * 0.95) for i in range(24)], BRONZE, UP)

static = S.build()
low = LOW.build()
others = [METAL.build(), LIGHT.build(), WOOD.build(smooth=60), GLAZE.build(recalc=False), FLAT.build(recalc=False), FOLIAGE.build(recalc=False, smooth=180), GRASSES.build(recalc=False, smooth=180)]

# -------------------------------------------------------------- lightmap UVs
bpy.ops.object.select_all(action="DESELECT")
static.select_set(True)
bpy.context.view_layer.objects.active = static
static.data.uv_layers.new(name="lm")
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0012, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.object.mode_set(mode="OBJECT")
uv = static.data.uv_layers["lm"]
arr = np.empty(len(uv.data) * 2, np.float32)
uv.data.foreach_get("uv", arr)
arr[0::2] *= 0.965
uv.data.foreach_set("uv", arr)
CELL = 8
cols = max(1, int(0.026 * LM // CELL))
luv = low.data.uv_layers.new(name="lm")
for i, poly in enumerate(low.data.polygons):
    cx, cy = i % cols, i // cols
    x0, x1 = 0.972 + (cx * CELL + 2) / LM, 0.972 + (cx * CELL + CELL - 2) / LM
    y0, y1 = (cy * CELL + 2) / LM, (cy * CELL + CELL - 2) / LM
    corners = ((x0, y0), (x1, y0), (x1, y1), (x0, y1))
    for j, li in enumerate(poly.loop_indices):
        luv.data[li].uv = corners[j % 4]
log("lightmap UVs ready")

# ------------------------------------------------------------ light and world
D = Vector(P(CFG["sun"]["direction"])).normalized()
bpy.ops.object.light_add(type="SUN", location=(0, 0, 60))
sun = bpy.context.object
sun.name = "LC_Sun"
sun.rotation_euler = (-D).to_track_quat("-Z", "Y").to_euler()
sun.data.energy = CFG["sun"]["strength"]
sun.data.color = CFG["sun"]["color"]
sun.data.angle = 0.02
world = bpy.data.worlds.new("LC_GoldenHour")
world.use_nodes = True
nt = world.node_tree
bg = nt.nodes["Background"]
tc = nt.nodes.new("ShaderNodeTexCoord")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
ramp = nt.nodes.new("ShaderNodeValToRGB")
mr = nt.nodes.new("ShaderNodeMapRange")
mr.inputs["From Min"].default_value = -1
mr.inputs["From Max"].default_value = 1
nt.links.new(tc.outputs["Generated"], sep.inputs[0])
nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
nt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
sky = CFG["sky"]
els = ramp.color_ramp.elements
els[0].position, els[0].color = 0.0, (*sky["ground"], 1)
els[1].position, els[1].color = 1.0, (*sky["zenith"], 1)
for pos, key in ((0.495, "ground"), (0.505, "horizon"), (0.6, "mid")):
    e = els.new(pos)
    e.color = (*sky[key], 1)
bg.inputs["Strength"].default_value = sky["strength"]
scene.world = world

scene.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            if any(d.type == kind for d in prefs.devices):
                for d in prefs.devices:
                    d.use = True
                scene.cycles.device = "GPU"
                log("Cycles device", kind)
                break
        except Exception:
            continue
except Exception as e:
    log("GPU unavailable", e)
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.012
scene.cycles.adaptive_min_samples = 24
scene.view_settings.view_transform = "AgX"
scene.view_settings.exposure = -0.6

# -------------------------------------------------- native journey and cameras
for name, values in (("Journey_positions", JOURNEY["positions"]), ("Journey_targets", JOURNEY["targets"])):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    sp = c.splines.new("POLY")
    sp.points.add(len(values) - 1)
    for p, v in zip(sp.points, values):
        p.co = (*P(v), 1)
    ob = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(ob)
    ob.hide_render = True
    ob["purpose"] = "Editable key poses; runtime uses per-interval smoothstep."


def camera(name, pos, target, shift=0.0):
    cd = bpy.data.cameras.new(name)
    cd.sensor_width = 36
    cd.lens = (36 / 1.6 / 2) / math.tan(math.radians(24))
    cd.shift_x = shift
    cd.clip_end = 1500
    ob = bpy.data.objects.new(name, cd)
    bpy.context.collection.objects.link(ob)
    ob.location = P(pos)
    ob.rotation_euler = (Vector(P(target)) - ob.location).to_track_quat("-Z", "Y").to_euler()
    return ob


CAMS = {
    "hero": camera("LC_Hero", JOURNEY["positions"][0], JOURNEY["targets"][0], -0.16),
    "approach": camera("LC_Approach", JOURNEY["positions"][1], JOURNEY["targets"][1], -0.16),
    "diag": camera("LC_ThreeQuarter", CFG["diagnostic"]["threeQuarter"]["position"], CFG["diagnostic"]["threeQuarter"]["target"]),
}
scene.camera = CAMS["hero"]
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = 1440, 900, 100

bpy.ops.wm.save_as_mainfile(filepath=str(SRC / "light-court.blend"))
log("saved light-court.blend")

# ------------------------------------------------------------------- lightmap
if BAKE:
    img = bpy.data.images.new("LC_Lightmap", LM, LM, alpha=False, float_buffer=True)
    img.colorspace_settings.name = "Non-Color"
    nodes = []
    for ob in (static, low):
        for m in ob.data.materials:
            if any(n.name == "LC_BakeTarget" for n in m.node_tree.nodes):
                continue
            n = m.node_tree.nodes.new("ShaderNodeTexImage")
            n.name = "LC_BakeTarget"
            n.image = img
            m.node_tree.nodes.active = n
            nodes.append((m, n))
    bpy.ops.object.select_all(action="DESELECT")
    static.select_set(True)
    low.select_set(True)
    bpy.context.view_layer.objects.active = static

    def bake(filt):
        bpy.ops.object.bake(type="DIFFUSE", pass_filter=filt, margin=max(4, LM // 256), use_clear=True, uv_layer="lm")
        a = np.empty(LM * LM * 4, np.float32)
        img.pixels.foreach_get(a)
        return a.reshape(LM, LM, 4)[:, :, :3].copy()

    glow_node = GLOW.node_tree.nodes.get("Principled BSDF")
    # Pass 1: sky and warm emissive light, direct + bounced. No sun.
    sun.hide_render = True
    a = bake({"DIRECT", "INDIRECT"})
    log("baked sky + emissive")
    # Pass 2: bounced sunlight only (direct sun is real-time).
    sun.hide_render = False
    bg.inputs["Strength"].default_value = 0
    glow_node.inputs["Emission Strength"].default_value = 0
    b = bake({"INDIRECT"})
    log("baked sun bounce")
    bg.inputs["Strength"].default_value = sky["strength"]
    glow_node.inputs["Emission Strength"].default_value = GLOW_STRENGTH
    def soften(img, sigma=1.1):
        # Masked gaussian: removes path-tracing speckle without bleeding empty texels.
        mask = (img.sum(axis=2) > 0).astype(np.float32)
        r = int(sigma * 3)
        w = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
        w /= w.sum()

        def conv(x):
            for axis in (0, 1):
                x = sum(np.roll(x, k - r, axis=axis) * w[k] for k in range(2 * r + 1))
            return x

        num = conv(img * mask[..., None])
        den = conv(mask)
        return np.where(mask[..., None] > 0, num / np.maximum(den, 1e-6)[..., None], img)

    irradiance = soften(a + b) * math.pi
    enc = np.clip(irradiance / CFG["lightmap"]["range"], 0, 1) ** (1 / CFG["lightmap"]["gamma"])
    out = bpy.data.images.new("LC_LightmapEncoded", LM, LM, alpha=False)
    rgba = np.ones((LM, LM, 4), np.float32)
    rgba[:, :, :3] = enc
    out.pixels.foreach_set(rgba.ravel())
    out.filepath_raw = str(PUB / CFG["lightmap"]["file"])
    out.file_format = "JPEG"
    out.save(quality=92)
    log("lightmap saved", "mean irradiance %.3f" % float(irradiance[irradiance.sum(axis=2) > 0].mean()))
    for m, n in nodes:
        m.node_tree.nodes.remove(n)

# -------------------------------------------------- offline look/diagnostics
if RENDERS:
    EVI.mkdir(parents=True, exist_ok=True)
    scene.cycles.samples = 64
    for name in RENDERS:
        scene.camera = CAMS[name]
        scene.render.filepath = str(EVI / ("blender-" + name + ".png"))
        bpy.ops.render.render(write_still=True)
        log("rendered", name)

# -------------------------------------------------------------- runtime asset
bpy.ops.object.select_all(action="DESELECT")
count = 0
for o in scene.objects:
    if o.type in {"MESH", "EMPTY"}:
        o.select_set(True)
        count += 1
bpy.ops.export_scene.gltf(
    filepath=str(PUB / "light-court.glb"),
    export_format="GLB",
    use_selection=True,
    export_cameras=False,
    export_lights=False,
    export_apply=True,
)
inventory = [{"name": o.name, "type": o.type, "vertices": len(o.data.vertices) if o.type == "MESH" else 0} for o in scene.objects]
(ROOT / "docs/astra/LIGHT_COURT_INVENTORY.json").write_text(json.dumps(inventory, indent=2))
log("exported light-court.glb with", count, "objects")
