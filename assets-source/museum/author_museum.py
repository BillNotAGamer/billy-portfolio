"""BILLY - The Museum of Built Worlds. Phase 01 reconstruction; Phase 02 targeted visual closure
(court, threshold and hall re-authored against the approved concepts, CC0 scanned materials); Phase 03
Signature Collection.

Canonical authoring source for the five connected destinations:
  01 The Light Court -> 02 The Threshold -> 03 Unified Grand Hall
  -> 04 Dedicated Gallery Wing -> 05 The Maker.

Builds the whole architectural shell from scratch (no previous geometry is
reused), bakes two lightmaps (exterior / interior: sky, emissive and artificial
lights direct + bounced, sun bounce only - the direct sun stays real-time),
checks the guided camera journey for clearance, and exports the runtime GLB.

Run from the repository root:
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup \
      --python assets-source/museum/author_museum.py -- bake=1 lm=2048 samples=256

Options: bake=0|1|keep, atlas=<exterior,interior,collection>, lm=<px>, samples=<n>, export=0|1, cams=<x,y,z,tx,ty,tz,fov;..>, render=<k0,k1,..>, res=<WxH>, rs=<render samples>, ev=<exposure>, out=<dir>
Geometry is written in Three coordinates (Y up, -Z into the building), converted with P().
The three signature works come from signature_collection.py; gallery frames and the portrait canvas are
neutral placeholders.
"""

import bpy, bmesh, math, json, pathlib, random, sys, time
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "assets-source/museum"
PUB = ROOT / "public/museum/architecture"
CFG = json.loads((SRC / "museum.json").read_text(encoding="utf-8"))
ARGV = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OPT = dict(a.split("=", 1) for a in ARGV)
BAKE = OPT.get("bake", "1") == "1"
KEEP = OPT.get("bake") == "keep"  # rebuild geometry and journey checks, keep the baked lightmaps
LM = int(OPT.get("lm", "2048"))
SAMPLES = int(OPT.get("samples", "128"))
RENDERS = [r for r in OPT.get("render", "").split(",") if r]
T0 = time.time()
PUB.mkdir(parents=True, exist_ok=True)


def log(*a):
    print("[museum %6.1fs]" % (time.time() - T0), *a, flush=True)


def P(p):
    return (p[0], -p[2], p[1])


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ------------------------------------------------------------------ materials
TEX = PUB / "tex"  # derived from CC0 scans by process_assets.py; the browser loads the same files


def image(name, noncolor=False):
    key = name + ("#n" if noncolor else "")
    im = bpy.data.images.get(key)
    if im is None:
        im = bpy.data.images.load(str(TEX / (name + ".webp")))
        im.name = key
        if noncolor:
            im.colorspace_settings.name = "Non-Color"
    return im


def panel_image(name, w, h, bond, joint=0.006, spread=0.1, nx=4, ny=4, px=1024, seed=5):
    """Stack- or half-bonded slabs: tone per slab and hairline joints (the runtime draws the same)."""
    im = bpy.data.images.get(name)
    if im is None:
        rng = np.random.default_rng(seed)
        yy, xx = np.mgrid[0:px, 0:px] / px
        row = np.floor(yy * ny)
        u = xx * nx + (bond * 0.5) * (row % 2)
        col = np.floor(u) % nx
        tone = rng.uniform(1 - spread, 1 + spread, (ny, nx))[row.astype(int), col.astype(int)]
        fx, fy = np.abs(u - np.round(u)) * w, np.abs(yy * ny - np.round(yy * ny)) * h
        line = (np.minimum(fx, fy) < joint * 0.75).astype(np.float32)
        v = tone * (1 - 0.45 * line)
        rgba = np.ones((px, px, 4), np.float32)
        rgba[..., :3] = v[..., None] * 0.8
        im = bpy.data.images.new(name, px, px, float_buffer=True)
        im.pixels.foreach_set(rgba.ravel())
        im.pack()
    return im, (w * nx, h * ny)


def nodes_of(m):
    m.use_nodes = True
    return m.node_tree, m.node_tree.nodes.get("Principled BSDF")


def surf(name, tex, size, tint=(1, 1, 1), rough=1.0, metal=0.0, bump=0.25, panel=None):
    """A box-projected scanned surface in world metres (matches the runtime's projection)."""
    m = bpy.data.materials.new(name)
    nt, b = nodes_of(m)
    N, L = nt.nodes.new, nt.links.new
    geo = N("ShaderNodeNewGeometry")

    def tex_node(img, scale):
        mp = N("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = scale
        L(geo.outputs["Position"], mp.inputs["Vector"])
        t = N("ShaderNodeTexImage")
        t.image = img
        t.projection = "BOX"
        t.projection_blend = 0.1
        L(mp.outputs[0], t.inputs["Vector"])
        return t

    k = (1 / size,) * 3
    c = tex_node(image(tex + "_c"), k)
    mul = N("ShaderNodeVectorMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = tint
    L(c.outputs["Color"], mul.inputs[0])
    out = mul
    if panel:
        img, (pw, ph) = panel
        p = tex_node(img, (1 / pw, 1 / pw, 1 / ph))
        mu = N("ShaderNodeVectorMath")
        mu.operation = "MULTIPLY"
        L(out.outputs[0], mu.inputs[0])
        L(p.outputs["Color"], mu.inputs[1])
        g = N("ShaderNodeVectorMath")
        g.operation = "SCALE"
        g.inputs["Scale"].default_value = 1.25
        L(mu.outputs[0], g.inputs[0])
        out = g
    L(out.outputs[0], b.inputs["Base Color"])
    n = tex_node(image(tex + "_n", True), k)
    sep = N("ShaderNodeSeparateColor")
    L(n.outputs["Color"], sep.inputs[0])
    r = N("ShaderNodeMath")
    r.operation = "MULTIPLY"
    r.inputs[1].default_value = rough
    L(sep.outputs["Blue"], r.inputs[0])
    L(r.outputs[0], b.inputs["Roughness"])
    bw = N("ShaderNodeRGBToBW")
    L(c.outputs["Color"], bw.inputs[0])
    bp = N("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    bp.inputs["Distance"].default_value = 0.03
    L(bw.outputs[0], bp.inputs["Height"])
    L(bp.outputs[0], b.inputs["Normal"])
    b.inputs["Metallic"].default_value = metal
    m.diffuse_color = (*[min(1, x * 0.5) for x in tint], 1)
    return m


def material(name, color, rough=0.6, metal=0.0, emission=None, strength=0.0):
    m = bpy.data.materials.new(name)
    _, b = nodes_of(m)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    m.diffuse_color = (*color, 1)
    if emission:
        b.inputs["Emission Color"].default_value = (*emission, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


def cutout(name, tex, translucency=0.4, gain=1.0):
    """Alpha-cut foliage from a scanned card, with light through the leaf."""
    m = bpy.data.materials.new(name)
    nt, b = nodes_of(m)
    N, L = nt.nodes.new, nt.links.new
    t = N("ShaderNodeTexImage")
    t.image = image(tex)
    g = N("ShaderNodeVectorMath")
    g.operation = "SCALE"
    g.inputs["Scale"].default_value = gain
    L(t.outputs["Color"], g.inputs[0])
    L(g.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.55
    tr = N("ShaderNodeBsdfTranslucent")
    L(g.outputs[0], tr.inputs["Color"])
    mix = N("ShaderNodeMixShader")
    mix.inputs[0].default_value = translucency
    L(b.outputs[0], mix.inputs[1])
    L(tr.outputs[0], mix.inputs[2])
    clear = N("ShaderNodeBsdfTransparent")
    cut = N("ShaderNodeMixShader")
    L(t.outputs["Alpha"], cut.inputs[0])
    L(clear.outputs[0], cut.inputs[1])
    L(mix.outputs[0], cut.inputs[2])
    L(cut.outputs[0], nt.nodes.get("Material Output").inputs["Surface"])
    return m


def scanned(name, tex):
    """A scanned object with its own UVs (boulder)."""
    m = bpy.data.materials.new(name)
    nt, b = nodes_of(m)
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = image(tex + "_c")
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.85
    return m


WALL_PANELS = panel_image("BM_PanelsWall", 3.0, 1.5, 0.0, joint=0.005, spread=0.05)
PAVING_PANELS = panel_image("BM_PanelsPaving", 1.8, 0.9, 1.0, joint=0.008, spread=0.06, seed=9)
FLOOR_PANELS = panel_image("BM_PanelsFloor", 2.4, 2.4, 0.0, spread=0.07)
STONE = surf("BM_Stone", "stone", 2.6, (1.0, 0.95, 0.93), 1.0, bump=0.2, panel=WALL_PANELS)
WALL = surf("BM_Wall", "stone", 2.6, (0.9, 0.93, 0.95), 0.95, bump=0.15, panel=WALL_PANELS)
PAVING = surf("BM_Paving", "floor", 2.4, (0.5, 0.43, 0.375), 1.0, bump=0.02, panel=PAVING_PANELS)
FLOOR = surf("BM_Floor", "floor", 2.4, (0.62, 0.53, 0.455), 0.7, bump=0.02, panel=FLOOR_PANELS)
OXIDE = surf("BM_Oxide", "oxide", 2.6, (1, 1, 1), 1.0, 0.0, bump=0.2)
CEIL = surf("BM_Ceiling", "bronze", 2.4, (1, 1, 1), 1.0, 0.5, bump=0.05)
DARK = surf("BM_Dark", "floor", 2.4, (0.2, 0.155, 0.12), 2.6, bump=0.0)
GRAVEL = surf("BM_Gravel", "pebble", 1.1, (1, 1, 1), 1.0, bump=0.8)
LAWN = surf("BM_Lawn", "lawn", 1.6, (1, 1, 1), 1.0, bump=0.4)
BARK = surf("BM_Bark", "bark", 0.7, (1, 1, 1), 1.0, bump=0.5)
BOULDER = scanned("BM_Boulder", "boulder")
PROXY = material("BM_Proxy", (0.46, 0.41, 0.35), 0.8)
PRINT = material("BM_Print", (0.45, 0.42, 0.38), 0.9)
BRONZE = material("BM_Bronze", (0.085, 0.06, 0.04), 0.4, 0.85)
GOLD = material("BM_Gold", (0.62, 0.44, 0.2), 0.32, 1.0)
INLAY = material("BM_Inlay", (0.75, 0.5, 0.24), 0.3, 1.0, (1.0, 0.5, 0.16), 0.12)
GLOW_STRENGTH = 1.9
GLOW = material("BM_Glow", (1.0, 0.6, 0.28), 0.5, 0, (1.0, 0.36, 0.075), GLOW_STRENGTH)
WARM_STRENGTH = 0.6
WARM = material("BM_Warm", (1.0, 0.7, 0.42), 0.5, 0, (1.0, 0.52, 0.22), WARM_STRENGTH)
LAY_STRENGTH = 5.0
LAYLIGHT = material("BM_Laylight", (1.0, 0.9, 0.76), 0.5, 0, (1.0, 0.86, 0.68), LAY_STRENGTH)
DIF_STRENGTH = 3.2
DIFFUSER = material("BM_Diffuser", (1.0, 0.93, 0.82), 0.5, 0, (1.0, 0.9, 0.76), DIF_STRENGTH)
CANVAS = material("BM_Canvas", (0.42, 0.38, 0.3), 0.9)
BEAM = material("BM_Beam", (1.0, 0.9, 0.7), 1.0)
LEAF = cutout("BM_Leaf", "leaf", 0.45, 0.95)
GRASS = cutout("BM_Grass", "grass", 0.35, 1.0)
SHRUB = cutout("BM_Shrub", "shrub", 0.3, 1.0)
EMISSIVE = (GLOW, LAYLIGHT, DIFFUSER, WARM)
# The Signature Collection's finishes.
SIG_STONE = surf("BM_SigStone", "stone", 2.2, (0.98, 1.04, 1.11), 0.8, bump=0.08)
SIG_FINE = surf("BM_SigFine", "stone", 3.4, (1.04, 1.11, 1.2), 0.7, bump=0.04)
SIG_SPLIT = surf("BM_SigSplit", "stone", 1.6, (0.94, 0.98, 1.03), 1.1, bump=0.5)
SIG_BRONZE = surf("BM_SigBronze", "bronze", 2.6, (1.75, 1.5, 1.1), 0.72, 1.0, bump=0.01)
SIG_LINING = surf("BM_SigLining", "bronze", 3.2, (4.6, 4.2, 3.0), 1.0, 1.0, bump=0.02)
SIG_BRIGHT = material("BM_SigBright", (0.74, 0.46, 0.18), 0.32, 1.0)
SIG_BASE = surf("BM_SigBase", "floor", 2.4, (0.13, 0.105, 0.085), 1.6, bump=0.0)


VEIL = 0.12  # radiance of the edge-lit glass at its foot


def clear_glass(name, tint, ior=1.75):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes.get("Principled BSDF"))
    mix, tr, gl, fr = (nt.nodes.new("ShaderNode" + k) for k in ("MixShader", "BsdfTransparent", "BsdfGlossy", "Fresnel"))
    fr.inputs["IOR"].default_value = ior
    tr.inputs["Color"].default_value = (*tint, 1)
    gl.inputs["Roughness"].default_value = 0.01
    # Edge-lit from its foot: an etched veil that clears with height.
    geo, sep, ramp, em, add = (nt.nodes.new("ShaderNode" + k) for k in ("NewGeometry", "SeparateXYZ", "MapRange", "Emission", "AddShader"))
    ramp.inputs["From Min"].default_value, ramp.inputs["From Max"].default_value = 0.2, 3.4
    ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = VEIL, 0.0
    em.inputs["Color"].default_value = (1.0, 0.8, 0.56, 1)
    for a, b in (
        (fr.outputs[0], mix.inputs[0]), (tr.outputs[0], mix.inputs[1]), (gl.outputs[0], mix.inputs[2]),
        (geo.outputs["Position"], sep.inputs[0]), (sep.outputs["Z"], ramp.inputs["Value"]), (ramp.outputs[0], em.inputs["Strength"]),
        (mix.outputs[0], add.inputs[0]), (em.outputs[0], add.inputs[1]), (add.outputs[0], nt.nodes.get("Material Output").inputs["Surface"]),
    ):
        nt.links.new(a, b)
    return m


GLASS_A = clear_glass("BM_GlassClear", (0.9, 0.93, 0.92))
GLASS_B = clear_glass("BM_GlassWarm", (0.93, 0.74, 0.5))
GLASS = bpy.data.materials.new("BM_Glass")
GLASS.use_nodes = True
GLASS.diffuse_color = (0.3, 0.36, 0.36, 0.3)
_nt = GLASS.node_tree
_out = _nt.nodes.get("Material Output")
_nt.nodes.remove(_nt.nodes.get("Principled BSDF"))
_mix = _nt.nodes.new("ShaderNodeMixShader")
_tr = _nt.nodes.new("ShaderNodeBsdfTransparent")
_gl = _nt.nodes.new("ShaderNodeBsdfGlossy")
_fr = _nt.nodes.new("ShaderNodeFresnel")
_fr.inputs["IOR"].default_value = 2.5  # coated solar glazing (F0 about 0.18)
_tr.inputs["Color"].default_value = (0.8, 0.77, 0.72, 1)
_gl.inputs["Roughness"].default_value = 0.01
_gl.inputs["Color"].default_value = (1.0, 0.9, 0.78, 1)
_nt.links.new(_fr.outputs[0], _mix.inputs[0])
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
        x0, x1 = min(x0, x1), max(x0, x1)
        z0, z1 = min(z0, z1), max(z0, z1)
        self.solid(
            [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)],
            [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)],
            mat,
        )

    def loft(self, stations, mat, caps=True, closed=True):
        n, b, k = len(stations[0]), len(self.v), self._m(mat)
        for st in stations:
            self.v.extend(P(p) for p in st)
        for i in range(len(stations) - 1):
            for j in range(n if closed else n - 1):
                j2 = (j + 1) % n
                self.f.append((b + i * n + j, b + i * n + j2, b + (i + 1) * n + j2, b + (i + 1) * n + j))
                self.mi.append(k)
        if caps and closed:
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


EXT = Soup("BM_ExtStatic")  # exterior, lightmapped (exterior atlas)
EXTLOW = Soup("BM_ExtLow")  # exterior, one lightmap cell per face (large landscape planes)
INT = Soup("BM_IntStatic")  # interior, lightmapped (interior atlas)
METAL_EXT = Soup("BM_MetalExt")
METAL_INT = Soup("BM_MetalInt")
GLAZE = Soup("BM_Glazing")
GLAZE_BRIDGE = Soup("BM_GlazingBridge")  # planar front: the runtime gives it its own probe
LIGHT = Soup("BM_Light")  # emissive lines and panels
FLAT = Soup("BM_Flat")  # metal floor inlays
WOOD = Soup("BM_Wood")
FOLIAGE = Soup("BM_Foliage")
GRASSES = Soup("BM_Grasses")
BEAMS = Soup("BM_Beams")  # the Maker's five light cones (runtime additive)
PORTRAIT = Soup("BM_Portrait")  # neutral placeholder canvas (owner supplies the portrait)
UP = (0, 1, 0)
DOWN = (0, -1, 0)


def lerp(a, b, t):
    return a + (b - a) * t


def wall(s, axis, at, a0, a1, y0, y1, t, mat, holes=()):
    """A wall slab along x (axis='x', fixed z=at) or z (axis='z', fixed x=at), thickness t
    growing toward +normal side (t may be negative). holes: (h0, h1, hy0, hy1)."""
    a0, a1 = min(a0, a1), max(a0, a1)
    cuts = sorted((min(h0, h1), max(h0, h1), hy0, hy1) for h0, h1, hy0, hy1 in holes)
    spans, cur = [], a0
    for h0, h1, hy0, hy1 in cuts:
        spans.append((cur, h0, y0, y1))
        if hy0 > y0:
            spans.append((h0, h1, y0, hy0))
        if hy1 < y1:
            spans.append((h0, h1, hy1, y1))
        cur = h1
    spans.append((cur, a1, y0, y1))
    for b0, b1, c0, c1 in spans:
        if b1 - b0 < 1e-4 or c1 - c0 < 1e-4:
            continue
        if axis == "x":
            s.box(b0, b1, c0, c1, at, at + t, mat)
        else:
            s.box(at, at + t, c0, c1, b0, b1, mat)


def cylinder(s, p0, p1, r0, r1, mat, sides=24, caps=True):
    a, b = Vector(p0), Vector(p1)
    d = (b - a).normalized()
    u = d.cross(Vector((0.31, 0.77, 0.55))).normalized()
    w = d.cross(u)
    ring = lambda c, r: [tuple(c + (u * math.cos(math.tau * k / sides) + w * math.sin(math.tau * k / sides)) * r) for k in range(sides)]
    s.loft([ring(a, r0), ring(b, r1)], mat, caps=caps)


def disc(s, c, r, y, mat, sides=64, facing=UP):
    s.poly([(c[0] + math.cos(-math.tau * i / sides) * r, y, c[1] + math.sin(-math.tau * i / sides) * r) for i in range(sides)], mat, facing)


def ring_strip(s, c, r0, r1, y, mat, sides=96):
    for i in range(sides):
        a, b = math.tau * i / sides, math.tau * (i + 1) / sides
        s.poly(
            [
                (c[0] + math.cos(a) * r0, y, c[1] + math.sin(a) * r0),
                (c[0] + math.cos(b) * r0, y, c[1] + math.sin(b) * r0),
                (c[0] + math.cos(b) * r1, y, c[1] + math.sin(b) * r1),
                (c[0] + math.cos(a) * r1, y, c[1] + math.sin(a) * r1),
            ],
            mat,
            UP,
        )


def catmull(points, per=12):
    pts = [Vector(p) for p in points]
    pts = [pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for k in range(per):
            t = k / per
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t))
    out.append(pts[-2])
    return out


def inlay(points, width=0.06, y=0.012, per=12):
    path = catmull(points, per)
    for a, b in zip(path, path[1:]):
        d = (b - a).normalized()
        n = Vector((-d.y, d.x)) * width / 2
        FLAT.poly([(a.x - n.x, y, a.y - n.y), (b.x - n.x, y, b.y - n.y), (b.x + n.x, y, b.y + n.y), (a.x + n.x, y, a.y + n.y)], INLAY, UP)


# =================================================================== 01 THE LIGHT COURT
# Phase 02 visual closure: authored against approved concepts 07 (arrival) and 02 (approach). Their
# pixel scale (clearance under the bridge, eye height) gives a level 1.7 m camera, 40.6 degree
# vertical field, about 45 m / 34 m out, raised lens; the masses below are placed from those
# measurements. Plan: z = 0 is the mouth plane, the journey runs toward -z.
def mass(s, pts, mat):
    """A faceted convex mass (hull of its corners)."""
    bm = bmesh.new()
    vs = [bm.verts.new(P(p)) for p in pts]
    bmesh.ops.convex_hull(bm, input=vs)
    bmesh.ops.dissolve_limit(bm, angle_limit=0.008, verts=bm.verts[:], edges=bm.edges[:])
    used = [v for v in bm.verts if v.link_faces]
    idx = {v: i for i, v in enumerate(used)}
    s.raw([tuple(v.co) for v in used], [[idx[v] for v in f.verts] for f in bm.faces], mat)
    bm.free()


def spline(points, per=6):
    """Catmull-Rom through tuples of any length."""
    pts = [np.array(p, float) for p in points]
    pts = [2 * pts[0] - pts[1]] + pts + [2 * pts[-1] - pts[-2]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1 : i + 3]
        for k in range(per):
            t = k / per
            out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t**3))
    out.append(pts[-2])
    return out


SPOTS = []  # (name, position, target, cone degrees, watts): baked architectural lights


def uplight(x, z, at, watts=26.0, cone=70.0, r=0.07):
    """A flush floor fixture grazing a stone face (its scallop is baked)."""
    cylinder(METAL_INT, (x, 0.0, z), (x, 0.03, z), r + 0.035, r + 0.035, BRONZE, 20)
    disc(LIGHT, (x, z), r, 0.034, GLOW, 20, UP)
    SPOTS.append(("up_%.1f_%.1f" % (x, z), (x, 0.06, z), at, cone, watts))


# ---- Ground.
EXT.poly([(-14, 0, 0), (26, 0, 0), (26, 0, 62), (-14, 0, 62)], PAVING, UP)
EXT.poly([(7.6, 0, -6), (26, 0, -6), (26, 0, 0), (7.6, 0, 0)], PAVING, UP)
for ring, y in (
    ([(-60, 0, 62), (40, 0, 62), (400, 0, 400), (-400, 0, 400)], 0.0),
    ([(26, 0, 62), (26, 0, -3), (40, 0, -3), (40, 0, 62)], 0.0),
    ([(40, 0, 62), (40, 0, -140), (400, 0, -400), (400, 0, 400)], 0.0),
    ([(-60, 0, -140), (40, 0, -140), (40, 0, -3), (-60, 0, -3)], -0.06),
    ([(-60, 0, -140), (-400, 0, -400), (400, 0, -400), (40, 0, -140)], 0.0),
    ([(-400, 0, -400), (-60, 0, -140), (-60, 0, 62), (-400, 0, 400)], 0.0),
    ([(-60, 0, 62), (-60, 0, -3), (-14, 0, -3), (-14, 0, 62)], 0.0),
):
    EXTLOW.poly([(x, y, z) for x, _, z in ring], LAWN, UP)

# ---- The long low wall: a tapering stone prism beside the visitor, solved from concept 07 (near corner
# leans back, 1.9 m falling to 1.1 m); a shallow inset plinth on the court side carries short runs of light.
mass(EXT, [(-5.55, 0.27, 35.0), (-4.5, 0.27, 21.45), (-42, 0.27, 35.1), (-42, 0.27, 21.45), (-5.12, 2.12, 34.3), (-4.22, 1.3, 21.3), (-42, 1.8, 34.4), (-42, 1.3, 21.3)], STONE)
mass(EXT, [(-5.69, 0, 35.12), (-4.62, 0, 21.5), (-42, 0, 35.2), (-42, 0, 21.5), (-5.62, 0.275, 35.02), (-4.57, 0.275, 21.5), (-42, 0.275, 35.1), (-42, 0.275, 21.5)], STONE)
for u0, u1 in ((0.2, 0.6), (0.85, 0.93)):
    a = [lerp(-5.65, -4.585, u) + 0.012 for u in (u0, u1)]
    z = [lerp(35.05, 21.5, u) for u in (u0, u1)]
    LIGHT.poly([(a[0], 0.15, z[0]), (a[1], 0.15, z[1]), (a[1], 0.185, z[1]), (a[0], 0.185, z[0])], GLOW, (1, 0, 0))
EXTLOW.poly([(-6.6, 2.13, 33.9), (-5.0, 1.31, 21.35), (-42, 1.31, 21.35), (-42, 1.82, 33.9)], LAWN, UP)
# The planted court between wall and portal.
EXT.box(-42, -8.0, 0, 0.5, 10.5, 21.4, STONE)
EXTLOW.poly([(-8.5, 0.52, 20.9), (-8.5, 0.52, 11.0), (-42, 0.52, 11.0), (-42, 0.52, 20.9)], LAWN, UP)
# The terrace continues behind the visitor; its south face is out of every view.
EXT.box(-42, -14.0, 0, 2.2, 35.0, 61.0, STONE)
EXTLOW.poly([(-14.2, 2.22, 60.8), (-14.2, 2.22, 35.0), (-42, 2.22, 35.0), (-42, 2.22, 60.8)], LAWN, UP)
TER_Y = 2.22

# ---- Portal wedge (left of the mouth): a block whose court side overhangs the visitor; the bridge lands
# on it. Solved from concept 04 (near edge, overhang) and checked against concept 07.
mass(
    EXT,
    [(-4.9, 0, 8.0), (-5.0, 0, 0.5), (-5.2, 0, -2.5), (-18, 0, 10.8), (-18, 0, -2.5),
     (-3.8, 5.0, 7.2), (-3.75, 5.0, 1.0), (-4.3, 5.0, -2.5), (-18, 3.0, 9.4), (-18, 4.4, -2.5)],
    STONE,
)
# West monolith: a 12 m faceted tower behind the wedge.
mass(
    EXT,
    [(-15.2, 0, 4.6), (-9.0, 0, 6.0), (-7.0, 0, 0.6), (-7.4, 0, -10), (-15.2, 0, -10),
     (-12.6, 10.4, 2.0), (-8.6, 12.6, 3.0), (-6.7, 10.4, -0.8), (-7.0, 10.8, -10), (-13.2, 11.4, -10)],
    STONE,
)
# ---- The oblique glazed bridge: nearer and taller at the left, dying behind the oxide column.
BL, BR = np.array([-7.7, 3.4]), np.array([7.5, -3.4])
BLEN = float(np.linalg.norm(BR - BL))
bd = (BR - BL) / BLEN
bn = np.array([-bd[1], bd[0]])
bn = bn if bn[1] > 0 else -bn
by0 = lambda u: 4.88
by1 = lambda u: 8.95 - 0.35 * u / BLEN


def br(u, v, y):
    q = BL + bd * u + bn * v
    return (float(q[0]), y, float(q[1]))


def bbox(s, u0, u1, v0, v1, y0, y1, mat):
    f = lambda y: (y, y) if not callable(y) else None
    ya = (y0(u0), y0(u1)) if callable(y0) else (y0, y0)
    yb = (y1(u0), y1(u1)) if callable(y1) else (y1, y1)
    s.solid(
        [br(u0, v0, ya[0]), br(u1, v0, ya[1]), br(u1, v1, ya[1]), br(u0, v1, ya[0])],
        [br(u0, v0, yb[0]), br(u1, v0, yb[1]), br(u1, v1, yb[1]), br(u0, v1, yb[0])],
        mat,
    )


BD = 4.0  # depth
bbox(EXT, -0.6, BLEN, -BD, 0.0, 4.88, 5.5, CEIL)  # bronze soffit and fascia (lightmapped: it carries the glow)
bbox(METAL_EXT, -0.6, BLEN, -0.02, 0.03, 5.46, 5.5, BRONZE)
bbox(EXT, -0.7, BLEN + 0.2, -BD - 0.1, 0.12, lambda u: by1(u) - 0.36, by1, CEIL)
bbox(EXT, 0, BLEN, -BD, -0.1, 5.5, 5.54, FLOOR)
bbox(EXT, 0, BLEN, -BD, -BD + 0.2, 5.5, lambda u: by1(u) - 0.36, DARK)
NB = 13
for i in range(NB):
    u0, u1 = BLEN * i / NB, BLEN * (i + 1) / NB
    GLAZE_BRIDGE.poly([br(u0, -0.12, 5.5), br(u1, -0.12, 5.5), br(u1, -0.12, by1(u1) - 0.36), br(u0, -0.12, by1(u0) - 0.36)], GLASS, (float(bn[0]), 0, float(bn[1])))
    bbox(METAL_EXT, u0 - 0.03, u0 + 0.03, -0.2, 0.0, 5.5, lambda u: by1(u) - 0.3, BRONZE)
bbox(METAL_EXT, -0.08, 0.0, -BD, 0.0, 5.5, lambda u: by1(u) - 0.3, BRONZE)
bbox(LIGHT, 0.3, BLEN - 0.2, -BD + 0.45, -BD + 0.52, lambda u: by1(u) - 0.42, lambda u: by1(u) - 0.38, GLOW)
bbox(LIGHT, 0.3, BLEN - 0.2, -BD + 0.24, -BD + 0.3, 5.56, 5.62, GLOW)
bbox(LIGHT, 0.3, BLEN - 0.2, -0.5, -0.45, 5.56, 5.6, GLOW)

# ---- Oxide: the right jamb leans out over the mouth and rises as a column to the canopy.
mass(EXT, [(5.7, 0, -2.6), (7.6, 0, -2.6), (7.6, 0, -4.2), (5.7, 0, -4.2), (4.55, 4.9, -2.9), (7.6, 4.9, -2.9), (7.6, 4.9, -4.2), (4.55, 4.9, -4.2)], OXIDE)
EXT.box(6.6, 9.3, 0, 9.9, -4.4, -2.0, OXIDE)

# ---- The east wing: one concave sweep from far behind the bridge to the fin beside the visitor.
# Stations: fascia plan (x, z), fascia bottom and top, glazing plan (x, z), glazing head.
SW = spline(
    [
        (2.9, 0.4, 8.1, 13.9, 8.9, -2.0, 9.1),
        (5.4, 5.6, 9.2, 14.5, 10.0, 4.2, 9.8),
        (8.2, 11.4, 10.6, 15.8, 11.6, 10.4, 10.8),
        (11.2, 16.6, 12.2, 17.8, 13.8, 16.0, 12.0),
        (14.0, 20.6, 13.8, 20.2, 16.4, 20.6, 13.2),
        (17.6, 24.2, 15.6, 22.8, 19.8, 24.4, 14.8),
    ],
    per=7,
)


def gnormal(i):
    a, b = SW[max(0, i - 1)], SW[min(len(SW) - 1, i + 1)]
    t = np.array([b[4] - a[4], b[5] - a[5]])
    t /= np.linalg.norm(t)
    n = np.array([-t[1], t[0]])
    return t, (n if n[0] < 0 else -n)  # toward the court


def gp(i, o, y, a=0.0):
    s = SW[i]
    t, n = gnormal(i)
    return (float(s[4] + n[0] * o + t[0] * a), y, float(s[5] + n[1] * o + t[1] * a))


NS = len(SW)
EXT.loft([[(s[0], s[2], s[1]), (s[0] - 0.25, s[3], s[1] + 0.1), gp(i, -8.6, s[3] - 1.2), gp(i, -8.6, s[6] + 0.2), gp(i, -0.25, s[6] + 0.12), gp(i, 0.25, s[6])] for i, s in enumerate(SW)], STONE)
EXT.loft([[gp(i, -8.0, 0), gp(i, -8.4, 0), gp(i, -8.4, s[6] + 0.3), gp(i, -8.0, s[6] + 0.3)] for i, s in enumerate(SW)], DARK)
EXT.loft([[gp(i, -8.0, 0), gp(i, -0.2, 0), gp(i, -0.2, 0.1), gp(i, -8.0, 0.1)] for i in range(NS)], FLOOR)
EXT.loft([[gp(i, -0.16, 0), gp(i, 0.2, 0), gp(i, 0.2, 0.16), gp(i, -0.16, 0.16)] for i in range(NS)], DARK)
EXT.solid([gp(0, -8.4, 0), gp(0, -0.3, 0), gp(0, -0.3, 0, 0.3), gp(0, -8.4, 0, 0.3)], [gp(0, -8.4, 9.6), gp(0, -0.3, 9.6), gp(0, -0.3, 9.6, 0.3), gp(0, -8.4, 9.6, 0.3)], DARK)
BLADE = 11  # the station of the stone blade; floors open only beyond it (concept 07)
for y in (4.2, 7.4):
    EXT.loft([[gp(i, -8.0, y - 0.3), gp(i, -1.3, y - 0.3), gp(i, -1.3, y), gp(i, -8.0, y)] for i in range(BLADE, NS)], WALL)
    EXT.loft([[gp(i, -1.3, y - 0.22), gp(i, -1.1, y - 0.22), gp(i, -1.1, y + 0.75), gp(i, -1.3, y + 0.75)] for i in range(BLADE, NS)], CEIL)
    LIGHT.loft([[gp(i, -1.34, y - 0.33), gp(i, -1.31, y - 0.33), gp(i, -1.31, y - 0.3), gp(i, -1.34, y - 0.3)] for i in range(BLADE, NS)], GLOW)
    LIGHT.loft([[gp(i, -6.2, y - 0.32), gp(i, -4.6, y - 0.32), gp(i, -4.6, y - 0.305), gp(i, -6.2, y - 0.305)] for i in range(BLADE, NS)], WARM)
LIGHT.loft([[gp(i, -6.2, SW[i][6] + 0.08), gp(i, -5.0, SW[i][6] + 0.08), gp(i, -5.0, SW[i][6] + 0.1), gp(i, -6.2, SW[i][6] + 0.1)] for i in range(BLADE, NS)], WARM)
for k in (2, 5, 8):  # warm uplights on the back wall of the tall bay
    x, _, z = gp(k, -6.6, 0)
    SPOTS.append(("wing_%d" % k, (x, 0.5, z), gp(k, -8.0, 3.6), 80.0, 60.0))
for i in range(NS - 1):
    t, n = gnormal(i)
    GLAZE.poly([gp(i, 0, 0.16), gp(i + 1, 0, 0.16), gp(i + 1, 0, SW[i + 1][6]), gp(i, 0, SW[i][6])], GLASS, (float(n[0]), 0, float(n[1])))
for i in range(NS):
    if i == BLADE:  # one broad stone blade stands in the glazing, as in concept 07
        EXT.solid([gp(i, -0.8, 0, -0.5), gp(i, 0.35, 0, -0.5), gp(i, 0.35, 0, 0.5), gp(i, -0.8, 0, 0.5)], [gp(i, -0.8, SW[i][6], -0.5), gp(i, 0.35, SW[i][6], -0.5), gp(i, 0.35, SW[i][6], 0.5), gp(i, -0.8, SW[i][6], 0.5)], STONE)
        continue
    if i % 2 == 0:
        continue
    METAL_EXT.solid([gp(i, -0.1, 0.1, -0.03), gp(i, 0.05, 0.1, -0.03), gp(i, 0.05, 0.1, 0.03), gp(i, -0.1, 0.1, 0.03)], [gp(i, -0.1, SW[i][6], -0.03), gp(i, 0.05, SW[i][6], -0.03), gp(i, 0.05, SW[i][6], 0.03), gp(i, -0.1, SW[i][6], 0.03)], BRONZE)
METAL_EXT.loft([[gp(i, -0.06, 2.86), gp(i, 0.03, 2.86), gp(i, 0.03, 2.94), gp(i, -0.06, 2.94)] for i in range(NS)], BRONZE)
for i in (4, 14, 20, 25):  # interior columns read through the glass; one is oxide
    m = OXIDE if i == 14 else WALL
    EXT.solid([gp(i, -4.4, 0.1, -0.5), gp(i, -3.6, 0.1, -0.5), gp(i, -3.6, 0.1, 0.5), gp(i, -4.4, 0.1, 0.5)], [gp(i, -4.4, SW[i][6], -0.5), gp(i, -3.6, SW[i][6], -0.5), gp(i, -3.6, SW[i][6], 0.5), gp(i, -4.4, SW[i][6], 0.5)], m)
# The same parapet runs on behind the bridge; its foot is cut back into a dark recess.
WB_ = spline([(-11.0, -27.0, 8.2, 13.3), (-5.0, -15.4, 8.6, 13.5), (-1.2, -8.0, 9.8, 13.7), (2.9, 0.4, 10.9, 13.9)], per=5)
EXT.loft([[(s[0], s[2], s[1]), (s[0] - 0.25, s[3], s[1] + 0.1), (s[0] + 4.5, s[3] - 0.4, s[1] - 2.2), (s[0] + 4.5, s[2] + 0.1, s[1] - 2.2)] for s in WB_], STONE)
EXT.loft([[(s[0] + 2.4, 5.2, s[1] - 1.2), (s[0] + 2.4, s[2] + 0.4, s[1] - 1.2), (s[0] + 2.9, s[2] + 0.4, s[1] - 1.5), (s[0] + 2.9, 5.2, s[1] - 1.5)] for s in WB_[:-5]], CEIL)
mass(EXT, [(1.0, 8, -7), (12.0, 8, -7), (1.0, 8, -12), (12.0, 8, -12), (1.0, 15.2, -7), (12.0, 18.7, -7), (1.0, 15.2, -12), (12.0, 18.7, -12)], DARK)
# Closing masses behind the front (below every skyline).
EXT.box(-18, -7.8, 0, 8.4, -19.4, -9.0, STONE)
EXT.box(-7.8, 7.8, 5.7, 8.2, -19.4, -8.0, STONE)
EXT.box(7.8, 20.0, 0, 9.0, -19.4, -4.2, STONE)

# ---- The prow (concept 07): a leaning stone fin, a folded bronze recess with an edge of light, a near slab.
mass(
    EXT,
    [(8.6, 0, 21.2), (10.4, 0, 21.0), (12.8, 0, 17.4), (11.6, 0, 17.0),
     (12.2, 12.2, 20.6), (14.85, 13.25, 20.4), (15.4, 13.3, 18.0), (13.6, 12.4, 17.2)],
    STONE,
)
mass(EXT, [(10.62, 0, 20.55), (12.3, 0, 19.2), (12.3, 0, 17.6), (11.2, 0, 18.0), (14.95, 13.2, 20.0), (15.4, 13.2, 19.4), (15.4, 13.2, 17.6), (14.7, 13.2, 18.0)], CEIL)
mass(EXT, [(12.3, 0, 19.2), (15.4, 0, 24.2), (16.2, 0, 23.6), (13.2, 0, 18.4), (15.3, 13.4, 19.4), (17.6, 13.6, 24.0), (18.4, 13.6, 23.4), (16.2, 13.4, 18.4)], CEIL)
LIGHT.solid(
    [(10.42, 0.05, 21.03), (10.46, 0.05, 21.03), (10.46, 0.05, 20.97), (10.42, 0.05, 20.97)],
    [(14.72, 12.9, 20.43), (14.76, 12.9, 20.43), (14.76, 12.9, 20.37), (14.72, 12.9, 20.37)],
    GLOW,
)
uplight(13.5, 21.9, (14.0, 3.2, 21.2), 200.0, 100.0)
mass(EXT, [(6.95, 0, 32.0), (16, 0, 31.0), (16, 0, 27.4), (9.4, 0, 28.2), (8.4, 11, 31.0), (17, 11, 29.6), (17, 11, 27.0), (10.6, 11, 27.8)], STONE)
EXT.poly([(10.9, 0.012, 21.4), (9.1, 0.012, 23.2), (9.3, 0.012, 28.2), (14.6, 0.012, 27.6), (14.6, 0.012, 24.2), (12.6, 0.012, 20.6)], GRAVEL, UP)

# ---- Planter, with a thin raised curb.
PC, PR = Vector((4.3, 15.4)), 4.4
EXT.loft([[(PC.x + math.cos(a) * r, y, PC.y + math.sin(a) * r) for r, y in ((PR - 0.24, 0), (PR, 0), (PR, 0.15), (PR - 0.24, 0.15))] for a in [math.tau * i / 96 for i in range(97)]], STONE, caps=False)
EXT.poly([(PC.x + math.cos(-math.tau * i / 64) * (PR - 0.24), 0.1, PC.y + math.sin(-math.tau * i / 64) * (PR - 0.24)) for i in range(64)], GRAVEL, UP)
COURT_LINE = [(0.6, 41.0), (2.9, 37.1), (4.4, 32.7), (5.2, 27.3), (4.4, 22.9), (1.6, 20.8), (-0.9, 17.0), (-0.9, 10.0), (0.6, 2.0), (0.6, -9.0), (-0.6, -19.6)]
inlay(COURT_LINE, 0.032)
inlay([(0.45, 41.0), (2.74, 37.1), (4.24, 32.7), (5.04, 27.3), (4.3, 23.0), (1.55, 20.97), (-1.04, 17.0)], 0.02)


# ----------------------------------------------------------------------- vegetation
# Trees carry sprigs photographed leaf by leaf (LeafSet010); grasses, shrubs and boulders are scans.
# One mesh per prototype, planted as linked duplicates (instanced at runtime).
PROTOS = {}
PLANTS = []


def maple(name, height, seed, cards, size, stems=3, lean=(0, 0), spread=1.0, clear=0.22, droop=0.35):
    rnd = random.Random(seed)
    s = Soup("BM_Tree_" + name)
    twigs = []

    def tube(pts, r0, r1, sides):
        rings = []
        for i, p in enumerate(pts):
            d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            u = d.cross(Vector((0.31, 0.2, 0.93))).normalized()
            w = d.cross(u)
            r = r0 + (r1 - r0) * i / (len(pts) - 1)
            rings.append([tuple(p + (u * math.cos(math.tau * k / sides) + w * math.sin(math.tau * k / sides)) * r) for k in range(sides)])
        s.loft(rings, BARK)

    def branch(p, d, length, r, depth):
        n = 5 if depth < 2 else 3
        pts = [p]
        for k in range(n):
            up = 0.1 if depth < 2 else 0.02
            d = (d + Vector((rnd.uniform(-0.15, 0.15), rnd.uniform(-0.06, 0.1) + up * 0.4, rnd.uniform(-0.15, 0.15)))).normalized()
            pts.append(pts[-1] + d * (length / n))
        tube(pts, r, r * 0.55, (8, 6, 4, 3)[min(depth, 3)])
        if depth >= 2:
            for k in range(1, len(pts)):
                twigs.append((pts[k], (pts[k] - pts[k - 1]).normalized()))
        if depth >= 3 or r < 0.006:
            return
        kids = {0: 4, 1: 4, 2: 3}[depth]
        for k in range(kids):
            t = 0.35 + 0.65 * (k + rnd.uniform(0.2, 0.9)) / kids
            i = min(n, max(1, int(t * n)))
            perp = d.cross(Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))).normalized()
            ang = rnd.uniform(0.55, 1.0) * spread
            nd = d * math.cos(ang) + perp * math.sin(ang)
            nd.y = nd.y * 0.65 + 0.12  # layered, horizontal habit
            branch(pts[i], nd.normalized(), length * rnd.uniform(0.5, 0.68), r * 0.45, depth + 1)

    base = Vector((0, 0, 0))
    for k in range(stems):
        a = math.tau * (k + rnd.uniform(-0.2, 0.2)) / max(1, stems)
        tilt = 0.0 if stems == 1 else rnd.uniform(0.16, 0.34)
        d = Vector((math.cos(a) * tilt + lean[0], 1.0, math.sin(a) * tilt + lean[1])).normalized()
        if stems == 1:
            tube([base, base + d * height * clear], height * 0.02, height * 0.016, 10)
            branch(base + d * height * clear, d, height * 0.5, height * 0.016, 0)
        else:
            branch(base + Vector((math.cos(a) * 0.06, 0, math.sin(a) * 0.06)), d, height * 0.62, height * 0.0085, 0)
    sprigs(s, twigs, cards, size, rnd, droop)
    PROTOS[name] = (s, height, 60)


def sprigs(s, twigs, cards, size, rnd, droop=0.35):
    for _ in range(cards):
        p, d = twigs[rnd.randrange(len(twigs))]
        a = rnd.uniform(0, math.tau)
        out = Vector((math.cos(a), rnd.uniform(-0.15, 0.35), math.sin(a)))
        ax = (d * 0.55 + out).normalized()
        side = ax.cross(Vector((rnd.gauss(0, 0.45), 1.0, rnd.gauss(0, 0.45)))).normalized()
        L = size * rnd.uniform(0.75, 1.25)
        w = L * 0.5
        v = rnd.randrange(4)
        u0, v0 = (v % 2) * 0.5, (v // 2) * 0.5
        rows = []
        q = p + Vector((rnd.gauss(0, 0.08), rnd.gauss(0, 0.05), rnd.gauss(0, 0.08)))
        dd = ax
        for k in range(3):
            rows.append((tuple(q - side * w), tuple(q + side * w)))
            dd = (dd + Vector((0, -droop * rnd.uniform(0.5, 1.1), 0))).normalized()
            q = q + dd * (L / 2)
        for k in range(2):
            t0, t1 = v0 + 0.25 * k, v0 + 0.25 * (k + 1)
            s.poly([rows[k][0], rows[k][1], rows[k + 1][1], rows[k + 1][0]], LEAF, uv=((u0, t0), (u0 + 0.5, t0), (u0 + 0.5, t1), (u0, t1)))


def bough(name, length, seed, cards, size):
    """An overhanging bough reaching into the top of the arrival frame."""
    rnd = random.Random(seed)
    s = Soup("BM_Tree_" + name)
    twigs = []

    def run(p, d, L, r, depth):
        pts = [p]
        for _ in range(6):
            d = (d + Vector((rnd.uniform(-0.1, 0.1), rnd.uniform(-0.1, 0.03), rnd.uniform(-0.12, 0.12)))).normalized()
            pts.append(pts[-1] + d * (L / 6))
        rings = []
        for i, q in enumerate(pts):
            dd = (pts[min(i + 1, 6)] - pts[max(i - 1, 0)]).normalized()
            u = dd.cross(Vector((0.31, 0.2, 0.93))).normalized()
            w = dd.cross(u)
            rr = r * (1 - 0.5 * i / 6)
            rings.append([tuple(q + (u * math.cos(math.tau * k / 6) + w * math.sin(math.tau * k / 6)) * rr) for k in range(6)])
        s.loft(rings, BARK)
        if depth >= 1:
            for k in range(2, 7):
                twigs.append((pts[k], (pts[k] - pts[k - 1]).normalized()))
        if depth < 3:
            for k in range(4 if depth == 0 else 3):
                i = min(6, 2 + k)
                side = Vector((rnd.uniform(0.2, 0.8), rnd.uniform(-0.45, 0.1), rnd.choice((-1, 1)) * rnd.uniform(0.4, 1)))
                run(pts[i], side.normalized(), L * rnd.uniform(0.32, 0.5), r * 0.5, depth + 1)

    run(Vector((0, 0, 0)), Vector((1, -0.02, -0.12)).normalized(), length, 0.045, 0)
    sprigs(s, twigs, cards, size, rnd, 0.3)
    PROTOS[name] = (s, length, 60)


def plant(name, base, height, yaw):
    PLANTS.append((name, base, height, yaw))


maple("Maple", 4.4, 5, 420, 0.42, stems=3, spread=1.15)
maple("Court", 9.0, 8, 800, 0.6, stems=3, spread=1.05, clear=0.2)
maple("Tall", 16.0, 21, 620, 0.85, stems=1, spread=0.95, clear=0.24)
maple("High", 16.0, 33, 420, 0.85, stems=1, spread=0.8, clear=0.56)
maple("Garden", 7.0, 53, 480, 0.56, stems=3, lean=(0.08, 0.0), spread=1.05)
bough("Bough", 5.6, 31, 170, 0.46)

# Scanned landscape, reduced for the browser.
EXTERNAL = SRC / "external"


def scan(proto, folder, names, mat, tris, up=1.0):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(next((EXTERNAL / folder).glob("*.gltf"))))
    new = [o for o in bpy.data.objects if o not in before]
    keep = [o for o in new if o.type == "MESH" and any(o.name.startswith(n) for n in names)]
    for o in keep:
        o.data = o.data.copy()
        o.parent = None
        o.matrix_world.identity()
        n = len(o.data.polygons)
        if n > tris:
            d = o.modifiers.new("reduce", "DECIMATE")
            d.ratio = tris / n
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier="reduce")
        o.data.materials.clear()
        o.data.materials.append(mat)
        for a in list(o.data.color_attributes):
            o.data.color_attributes.remove(a)
        o.data.uv_layers[0].name = "uv"
    for o in new:
        if o not in keep:
            bpy.data.objects.remove(o, do_unlink=True)
    for k, o in enumerate(keep):
        nm = proto if len(keep) == 1 else proto + "abcdefg"[k]
        o.name = "BM_Tree_" + nm
        zs = [v.co.z for v in o.data.vertices]
        lo = min(zs)
        for v in o.data.vertices:
            v.co.z -= lo
        PROTOS[nm] = (o, max(zs) - lo, None)
    return [proto if len(keep) == 1 else proto + "abcdefg"[k] for k in range(len(keep))]


BOULDERS = scan("Boulder", "namaqualand_boulder_05", ["namaqualand_boulder_05"], BOULDER, 2000)
SHRUBS = scan("Shrub", "shrub_02", ["shrub_02_b", "shrub_02_d"], SHRUB, 850)
TUFTS = scan("Tuft", "grass_medium_02", ["grass_medium_02_d", "grass_medium_02_e"], GRASS, 650)

# Arrival: the small maple behind the wall, a bough at the top edge, and a loose sun-side canopy whose
# shade dapples the wall and the paving (outside the frame, up-sun of the court).
plant("Maple", (-6.7, 0.5, 19.0), 4.7, 0.4)
plant("Maple", (-18.6, 0.5, 15.4), 4.0, 2.6)
plant("Bough", (-7.6, 6.7, 37.6), 5.6, 0.0)
plant("Bough", (-9.6, 5.4, 37.0), 4.4, 0.5)
plant("Court", (-12.4, TER_Y, 41.6), 8.6, 0.7)
plant("Court", (-9.4, 2.2, 49.0), 9.6, 4.0)
plant("Court", (-16.0, 1.2, 30.5), 9.0, 2.4)
plant("Court", (-12.6, 2.2, 46.0), 9.2, 5.2)
plant("High", (-14.5, 0.5, 33.0), 28.0, 1.1)  # their high crowns dapple the parapet
plant("High", (-18.0, 0.5, 37.0), 31.0, 3.0)
plant("Tall", (-29.0, 1.2, 27.5), 21.0, 0.6)  # dapples the wedge
plant("Tall", (-25.5, 1.6, 34.0), 23.0, 2.2)  # dapples the paving before the mouth
for i, (x, z, h) in enumerate(((-34, 2, 12), (-40, -7, 13), (-32, 12, 10), (-46, 8, 14))):  # seen only in the glass
    plant("Court", (x, 0.0, z), h, i * 1.7)
plant("Tall", (-8.0, 0, 70.0), 14.0, 3.1)
plant("Tall", (12.0, 0, 72.0), 15.0, 4.4)
plant("Court", (28.0, 0, 50.0), 11.0, 1.2)
plant("Court", (30.0, 0, 36.0), 10.0, 2.9)
for i in range(16):
    t = i / 15
    z = 32.4 - 10.6 * t
    plant(SHRUBS[i % 2], (-8.4 - (i * 37 % 5) * 0.5 + 0.11 * (32.4 - z) * 0.4, 2.1 - 0.8 * t, z), 0.22 + 0.2 * ((i * 7) % 4) / 3, i * 2.3)
for i in range(10):
    plant(SHRUBS[i % 2], (-9.4 - (i * 53 % 7) * 0.6, 0.5, 11.8 + i * 0.9), 0.5 + 0.4 * ((i * 5) % 3) / 2, i * 1.9)
rng = random.Random(11)
for i in range(64):
    a, r = rng.uniform(0, math.tau), (PR - 0.7) * math.sqrt(rng.uniform(0.15, 1.0))
    x, z = PC.x + math.cos(a) * r, PC.y + math.sin(a) * r
    if (abs(x - 4.5) < 1.7 and abs(z - 13.3) < 1.2) or r < 1.6 or x < 1.6:
        continue
    plant(TUFTS[i % 2], (x, 0.08, z), rng.uniform(0.55, 1.3) ** 1.2, a)
for x, z, h in ((12.9, 24.2, 1.1), (10.3, 24.4, 0.8), (12.4, 26.0, 1.0), (9.9, 26.4, 0.7), (13.2, 22.0, 1.2)):
    plant(TUFTS[0], (x, 0.0, z), h, x)
plant("Boulder", (4.5, 0.04, 13.3), 0.85, 0.35)
plant("Boulder", (2.3, 0.05, 12.0), 0.35, 2.0)
plant("Boulder", (11.6, -0.05, 23.0), 1.25, 1.2)
rng = random.Random(5)
for i in range(13):
    k = 2 + i * 2
    if k >= NS:
        break
    x, _, z = gp(k, 0.9 + rng.uniform(0, 0.5), 0)
    plant(TUFTS[i % 2], (x, 0.0, z), rng.uniform(0.45, 0.8), rng.uniform(0, 6))

# =================================================================== 02 THE THRESHOLD
# Concepts 01, 04 and 05: a wide low passage under one bronze soffit; broad stone piers stand forward
# of dark recesses, each grazed from the floor; the oxide plane leans in on the right. The court's
# paving runs through unbroken, so nothing but light changes at the mouth.
TZ1, TH = -20.0, 5.0
XW = 7.4  # outer dark walls
INT.poly([(-XW, 0, 0), (XW + 0.2, 0, 0), (XW + 0.2, 0, TZ1), (-XW, 0, TZ1)], PAVING, UP)
INT.solid(  # soffit: its front edge hides above the oblique bridge
    [(-XW - 0.4, TH, 0.6), (6.0, TH, -5.6), (XW + 0.4, TH, -5.6), (XW + 0.4, TH, TZ1), (-XW - 0.4, TH, TZ1)],
    [(-XW - 0.4, TH + 0.6, 0.6), (6.0, TH + 0.6, -5.6), (XW + 0.4, TH + 0.6, -5.6), (XW + 0.4, TH + 0.6, TZ1), (-XW - 0.4, TH + 0.6, TZ1)],
    CEIL,
)
for za, zb in ((-8.2, -10.6), (-12.2, -14.6), (-16.2, -18.6)):  # shallow steps, a hand deep
    INT.box(-XW, XW, TH - 0.13, TH, za, zb, CEIL)
INT.box(-XW - 0.4, -XW, 0, TH, -2.4, TZ1, CEIL)
INT.box(XW, XW + 0.4, 0, TH, -4.2, TZ1, CEIL)
for sx in (-1, 1):  # a soft line at the foot of the recess walls
    LIGHT.box(sx * (XW - 0.08), sx * (XW - 0.03), 0.015, 0.04, -4.6 if sx < 0 else -9.8, TZ1 + 0.6, WARM)
for z in (-4.5, -8.5, -12.5, -16.5):  # slim bronze reveals in the recess walls
    METAL_INT.box(-XW, -XW + 0.02, 0, TH, z - 0.02, z + 0.02, BRONZE)
    METAL_INT.box(XW - 0.02, XW, 0, TH, z - 0.02, z + 0.02, BRONZE)
mass(INT, [(5.7, 0, -4.2), (7.4, 0, -4.2), (7.4, 0, -9.4), (6.4, 0, -9.4), (4.55, TH, -4.2), (7.4, TH, -4.2), (7.4, TH, -9.4), (5.6, TH, -9.4)], OXIDE)
uplight(5.25, -5.4, (5.6, 2.4, -6.4), 22.0)
for side, zs in ((-1, (-3.2, -7.2, -11.2, -15.2, -18.8)), (1, (-11.2, -15.2, -18.8))):
    for z in zs:
        INT.box(side * 5.1, side * 7.1, 0, TH, z - 0.55, z + 0.55, STONE)
        uplight(side * 5.75, z + 0.95, (side * 5.95, 3.2, z + 0.5), 48.0)
uplight(-4.42, 4.6, (-4.5, 3.0, 4.2), 12.0, 120.0)  # the wedge's face beside the mouth
uplight(-4.5, 0.9, (-4.6, 3.0, 0.6), 8.0, 120.0)
INT.box(-XW - 0.4, XW + 0.4, TH - 0.5, TH, TZ1 + 0.3, TZ1 - 0.1, CEIL)
METAL_INT.box(-XW, XW, 0.0, 0.012, TZ1 - 0.04, TZ1 + 0.04, BRONZE)

# =================================================================== 03 UNIFIED GRAND HALL
HX0, HX1, HZ0, HZ1, HH = -15.0, 15.0, -20.0, -60.0, 10.6
INT.poly([(HX0, 0, HZ0), (HX1, 0, HZ0), (HX1, 0, HZ1), (HX0, 0, HZ1)], FLOOR, UP)
# ---- Portico: the bronze soffit carries on into the hall between a leaning stone pier (left) and a
# bronze fin with the oxide plane (right): concept 06's dark frame around the bright room.
PZ = -25.6
# It stops at x = -9, so the low sun reaches the floor before the visitor through the west glazing.
INT.solid([(-9, TH, HZ0), (12.5, TH, HZ0), (12.5, TH, PZ + 0.9), (-9, TH, PZ - 0.35)], [(-9, TH + 0.7, HZ0), (12.5, TH + 0.7, HZ0), (12.5, TH + 0.7, PZ + 0.9), (-9, TH + 0.7, PZ - 0.35)], CEIL)
mass(INT, [(-8.6, 0, -20.2), (-5.2, 0, -20.2), (-4.4, 0, -24.4), (-8.6, 0, -25.5), (-8.9, TH, -20.2), (-5.7, TH, -20.2), (-4.9, TH, -23.9), (-8.9, TH, -25.0)], STONE)
mass(INT, [(4.6, 0, -23.8), (5.8, 0, -23.9), (5.6, 0, -25.1), (4.3, 0, -24.8), (4.35, TH, -23.6), (5.6, TH, -23.8), (5.4, TH, -24.9), (4.05, TH, -24.6)], CEIL)
mass(INT, [(4.2, 0, -20.2), (12.5, 0, -20.2), (12.5, 0, -25.4), (4.6, 0, -23.8), (3.8, TH, -20.2), (12.5, TH, -20.2), (12.5, TH, -24.8), (4.3, TH, -23.6)], OXIDE)
uplight(-4.1, -23.0, (-4.8, 2.4, -22.8), 20.0, 120.0)
uplight(4.0, -22.2, (4.2, 2.4, -22.0), 12.0, 120.0)
SPOTS.append(("wash_pier", (-2.6, TH - 0.06, -21.4), (-5.0, 1.8, -22.2), 80.0, 140.0))
SPOTS.append(("wash_oxide", (2.2, TH - 0.06, -21.2), (4.2, 2.0, -21.9), 80.0, 60.0))
# ---- Ceiling: pale folded stone planes rising from the glazing to a narrow daylight slot and falling
# to the east wall; thin dark track slots. Fine baffles in the slot cast the sun's stripes.
VX0, VX1, VY = -3.2, 0.8, 12.9
VZ0, VZ1 = -27.0, HZ1 + 1.5
EAVE, EAST = 10.7, 9.4


def fold(xa, ya, xb, yb, z0, z1, mat, t=0.5):
    INT.solid([(xa, ya, z0), (xb, yb, z0), (xb, yb, z1), (xa, ya, z1)], [(xa, ya + t, z0), (xb, yb + t, z0), (xb, yb + t, z1), (xa, ya + t, z1)], mat)


fold(HX0 - 2.4, EAVE - 0.4, VX0, VY - 0.6, HZ0 + 0.4, HZ1 - 0.4, WALL)
fold(VX1, VY - 0.9, HX1 + 0.6, EAST, HZ0 + 0.4, HZ1 - 0.4, WALL)
fold(VX0, VY - 0.6, VX1, VY - 0.9, HZ0 + 0.4, VZ0, WALL)
fold(VX0, VY - 0.6, VX1, VY - 0.9, VZ1, HZ1 - 0.4, WALL)
for x, y0, y1 in ((VX0, VY - 0.6, VY + 1.6), (VX1, VY - 0.9, VY + 1.6)):
    INT.box(x - 0.25 if x < 0 else x, x if x < 0 else x + 0.25, y0, y1, VZ0, VZ1, WALL)
INT.box(VX0, VX1, VY - 0.5, VY + 1.6, VZ0, VZ0 + 0.25, WALL)
INT.box(VX0, VX1, VY - 0.5, VY + 1.6, VZ1 - 0.25, VZ1, WALL)
GLAZE.poly([(VX0, VY + 1.5, VZ0), (VX1, VY + 1.5, VZ0), (VX1, VY + 1.5, VZ1), (VX0, VY + 1.5, VZ1)], GLASS, DOWN)
BAFFLES = [VZ0 - 1.0 - i * 2.0 for i in range(int((VZ0 - VZ1 - 1.5) / 2.0) + 1)]
for z in BAFFLES:
    INT.box(VX0, VX1, VY - 0.1, VY + 1.35, z - 0.07, z + 0.07, WALL)
for x, y in ((-9.5, 11.28), (6.4, 10.95)):  # recessed track slots
    INT.box(x - 0.07, x + 0.07, y - 0.14, y + 0.3, -28.0, -57.0, DARK)
    for z in (-31, -35, -39, -43, -47, -51, -55):
        disc(LIGHT, (x, z), 0.045, y - 0.145, GLOW, 12, DOWN)
DAY = [  # (name, centre, size x, size z or y, faces, radiance, colour)
    ("west", (HX0 + 0.3, 5.6, -35.5), 29.0, 10.0, (1, 0, 0), 0.55, (1.0, 0.93, 0.86)),
    # The polished floor's return on the bronze soffits (the bake has no glossy bounce).
    ("soffit_threshold", (0.0, 0.05, -10.5), 9.0, 17.0, (0, 1, 0), 0.14, (1.0, 0.76, 0.54)),
    ("soffit_portico", (0.0, 0.05, -22.6), 8.0, 4.0, (0, 1, 0), 0.16, (1.0, 0.78, 0.58)),
    ("slot", ((VX0 + VX1) / 2, VY - 0.3, (VZ0 + VZ1) / 2), 3.6, VZ0 - VZ1 - 1.0, (0, -1, 0), 1.1, (1.0, 0.95, 0.9)),
]
# ---- Walls. South (above and beside the portico) and north with the gallery portal.
wall(INT, "x", HZ0, HX0, HX1 + 0.6, 0, 13.2, 0.6, WALL, holes=[(-XW, XW, 0, TH)])
GPX0, GPX1, GPH = 6.0, 12.0, 5.0
wall(INT, "x", HZ1, HX0, HX1 + 0.6, 0, 13.2, -0.6, CEIL, holes=[(GPX0, GPX1, 0, GPH)])
for x0, x1 in ((GPX0 - 0.35, GPX0), (GPX1, GPX1 + 0.35)):
    METAL_INT.box(x0, x1, 0, GPH + 0.35, HZ1 + 0.08, HZ1 - 0.68, BRONZE)
METAL_INT.box(GPX0 - 0.35, GPX1 + 0.35, GPH, GPH + 0.35, HZ1 + 0.08, HZ1 - 0.68, BRONZE)
for x0, x1 in ((4.2, GPX0 - 0.35), (GPX1 + 0.35, 14.2)):
    INT.box(x0, x1, 0, GPH + 0.35, HZ1, HZ1 + 1.1, STONE)
INT.box(4.2, 14.2, GPH + 0.35, 6.8, HZ1, HZ1 + 1.1, STONE)
# The axial niche: a tall bronze field between stone piers, lit from its foot (concept 06).
for x0, x1 in ((-7.2, -5.6), (2.4, 4.2)):
    INT.box(x0, x1, 0, 10.4, HZ1, HZ1 + 1.4, STONE)
INT.box(-5.6, 2.4, 2.5, 9.4, HZ1, HZ1 + 0.25, CEIL)
LIGHT.box(-5.4, 2.2, 2.42, 2.46, HZ1 + 0.3, HZ1 + 0.36, GLOW)
for x in (-4.4, -1.6, 1.2):
    SPOTS.append(("axis_%.1f" % x, (x, 2.6, HZ1 + 1.3), (x, 6.8, HZ1 + 0.2), 110.0, 260.0))
for x in (-3.6, -1.6, 0.4):
    METAL_INT.box(x - 0.015, x + 0.015, 2.5, 9.4, HZ1 + 0.27, HZ1 + 0.25, BRONZE)
# ---- East: monumental folded stone. Each leaning facet turns toward the visitor and the daylight;
# its far return drops into shadow. The oxide alcove opens between.
ALC = (-27.5, -36.5)
wall(INT, "z", HX1, HZ0, HZ1, 0, 12.0, 0.6, CEIL, holes=[(ALC[1], ALC[0], 0, 6.2)])
for za, zb, xa, xb, h in ((-25.2, -27.2, 13.6, 13.2, 9.0), (-36.9, -44.6, 14.7, 12.5, 9.1), (-45.4, -52.4, 14.7, 12.9, 8.9), (-53.0, -59.0, 14.6, 13.4, 8.7)):
    mass(INT, [(xa, 0, za), (xb, 0, zb), (15.0, 0, zb), (15.0, 0, za), (xa + 0.2, h, za), (xb + 1.5, h, zb + 1.2), (15.0, h, zb + 1.2), (15.0, h, za)], STONE)
for z, x in ((-39.0, 13.7), (-43.0, 12.6), (-47.6, 13.8), (-51.0, 12.9), (-55.6, 13.8)):
    uplight(x - 0.75, z, (x + 0.1, 3.4, z), 20.0)
INT.box(HX1, HX1 + 2.6, 0, 0.02, ALC[1], ALC[0], FLOOR)
INT.box(HX1 + 2.6, HX1 + 3.0, 0, 6.2, ALC[1] - 0.4, ALC[0] + 0.4, OXIDE)
INT.box(HX1 - 1.2, HX1 + 2.6, 0, 6.2, ALC[1] - 0.4, ALC[1], OXIDE)
INT.box(HX1 - 1.2, HX1 + 2.6, 0, 6.2, ALC[0], ALC[0] + 0.4, OXIDE)
INT.box(HX1 - 1.2, HX1 + 3.0, 6.2, 6.6, ALC[1] - 0.4, ALC[0] + 0.4, OXIDE)
LIGHT.box(HX1 + 2.5, HX1 + 2.56, 6.05, 6.13, ALC[1] + 0.2, ALC[0] - 0.2, GLOW)
INT.box(HX1 + 1.2, HX1 + 2.2, 0, 0.9, -33.6, -30.4, STONE)
# ---- West: full-height glazing (z -20.6 to -46), then a stone pier and the dark relief wall.
GZE = -51.0
INT.box(HX0 - 0.5, HX0, 0, 0.12, HZ0, GZE, DARK)
GLAZE.poly([(HX0 - 0.2, 0.12, HZ0 - 0.6), (HX0 - 0.2, 0.12, GZE), (HX0 - 0.2, EAVE, GZE), (HX0 - 0.2, EAVE, HZ0 - 0.6)], GLASS, (1, 0, 0))
for i in range(12):
    z = HZ0 - 0.8 - i * (HZ0 - GZE - 1.0) / 11
    METAL_INT.box(HX0 - 0.34, HX0 + 0.04, 0.12, EAVE, z - 0.04, z + 0.04, BRONZE)
METAL_INT.box(HX0 - 0.42, HX0 + 0.1, EAVE - 0.2, EAVE, HZ0, GZE, BRONZE)
mass(INT, [(-16.0, 0, -50.6), (-12.9, 0, -50.6), (-13.1, 0, -52.4), (-16.0, 0, -52.4), (-16.0, 11.2, -50.6), (-14.0, 11.2, -50.6), (-14.1, 11.2, -52.4), (-16.0, 11.2, -52.4)], STONE)
uplight(-12.7, -50.3, (-13.3, 3.2, -50.7), 14.0, 110.0)
mass(INT, [(-15.4, 0, -52.2), (-14.0, 0, -52.2), (-11.6, 0, -59.6), (-15.4, 0, -59.6), (-15.4, 8.6, -52.2), (-14.0, 8.6, -52.2), (-11.6, 8.6, -59.6), (-15.4, 8.6, -59.6)], CEIL)
INT.box(-15.6, -11.0, 8.6, 13.0, -52.2, -59.8, WALL)
# Relief panels: carved strata on the dark wall (architecture, not exhibits).
rw0, rw1 = np.array([-14.0, -52.2]), np.array([-11.6, -59.6])
rd = (rw1 - rw0) / np.linalg.norm(rw1 - rw0)
rn = np.array([-rd[1], rd[0]])
rn = rn if rn[0] > 0 else -rn


def relief(u0, w, y0, h, seed, nu=26, nv=44):
    vs, fs = [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            u, v = i / nu, j / nv
            p = Vector((u * w * 1.1 + seed * 7.3, v * h * 1.1, seed * 1.9))
            d = abs(noise.noise(p * 1.3)) * 0.5 + abs(noise.noise(Vector((p.x * 2.2 + 0.8 * noise.noise(p), p.y * 1.0, p.z)) * 2.1)) * 0.28 + noise.noise(p * 6.0) * 0.05
            edge = min(1, min(u, 1 - u) * 14, min(v, 1 - v) * 20)
            dep = 0.1 + d * 0.42 * edge
            q = rw0 + rd * (u0 + u * w) + rn * dep
            vs.append(P((float(q[0]), y0 + v * h, float(q[1]))))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            fs.append((a, a + 1, a + nu + 2, a + nu + 1))
    RELIEF.raw(vs, fs, STONE)
    for u_, uu in ((u0 - 0.02, u0), (u0 + w, u0 + w + 0.02)):
        a, b = rw0 + rd * u_, rw0 + rd * uu
        INT.solid([(a[0], y0, a[1]), (b[0], y0, b[1]), (b[0] + rn[0] * 0.12, y0, b[1] + rn[1] * 0.12), (a[0] + rn[0] * 0.12, y0, a[1] + rn[1] * 0.12)], [(a[0], y0 + h, a[1]), (b[0], y0 + h, b[1]), (b[0] + rn[0] * 0.12, y0 + h, b[1] + rn[1] * 0.12), (a[0] + rn[0] * 0.12, y0 + h, a[1] + rn[1] * 0.12)], STONE)


RELIEF = Soup("BM_IntRelief")
for k, (u0, w, y0, h) in enumerate(((0.7, 1.5, 1.3, 3.2), (2.6, 1.3, 1.3, 4.4), (4.3, 1.2, 1.3, 3.1), (5.9, 1.2, 1.3, 2.8))):
    relief(u0, w, y0, h, k + 1)
    q = rw0 + rd * (u0 + w / 2) + rn * 1.5
    t = rw0 + rd * (u0 + w / 2)
    SPOTS.append(("relief_%d" % k, (float(q[0]), 7.9, float(q[1])), (float(t[0]), 2.4, float(t[1])), 34.0, 90.0))
a, b = rw0 + rd * 0.4 + rn * 0.9, rw0 + rd * 7.3 + rn * 0.9
INT.solid([(float(a[0]), 0, float(a[1])), (float(b[0]), 0, float(b[1])), (float(b[0] - rn[0] * 0.9), 0, float(b[1] - rn[1] * 0.9)), (float(a[0] - rn[0] * 0.9), 0, float(a[1] - rn[1] * 0.9))], [(float(a[0]), 0.5, float(a[1])), (float(b[0]), 0.5, float(b[1])), (float(b[0] - rn[0] * 0.9), 0.5, float(b[1] - rn[1] * 0.9)), (float(a[0] - rn[0] * 0.9), 0.5, float(a[1] - rn[1] * 0.9))], DARK)
a, b = rw0 + rd * 0.3 + rn * 0.06, rw0 + rd * 7.5 + rn * 0.06
LIGHT.poly([(float(a[0]), 8.35, float(a[1])), (float(b[0]), 8.35, float(b[1])), (float(b[0]), 8.42, float(b[1])), (float(a[0]), 8.42, float(a[1]))], GLOW, (float(rn[0]), 0, float(rn[1])))

# ---- The Signature Collection (Phase 03): three works, their plinths and their lights.
SIGNATURE = Soup("BM_Signature")  # closed solids
SIGNATURE_SHEET = Soup("BM_SignatureSheet")  # wound open surfaces: leaves, split faces, plinths
SIGNATURE_GLASS = Soup("BM_SignatureGlass")
sys.dont_write_bytecode = True
sys.path.insert(0, str(SRC))
import signature_collection
from types import SimpleNamespace

SPOTS += signature_collection.build(
    SimpleNamespace(
        P=P, CFG=CFG, SOUP=SIGNATURE, OPEN=SIGNATURE_SHEET, GLASS_SOUP=SIGNATURE_GLASS, LIGHT=LIGHT, GLOW=GLOW,
        STONE=SIG_STONE, FINE=SIG_FINE, SPLIT=SIG_SPLIT, BRONZE=SIG_BRONZE, LINING=SIG_LINING, BRIGHT=SIG_BRIGHT, BASE=SIG_BASE, GLASS_A=GLASS_A, GLASS_B=GLASS_B,
    )
)
HALL_LINE = [(-0.6, -19.6), (-2.4, -27.0), (-3.4, -36.0), (1.6, -45.6), (7.6, -54.0), (9.0, -60.2)]
inlay(HALL_LINE, 0.03)

# ---- The garden beyond the glazing: a sunlit stone wall, a maple close to the glass, grasses.
GX0, GZ0, GZ1 = -28.0, -17.0, -62.0
EXT.poly([(GX0, 0, GZ0), (HX0 - 0.5, 0, GZ0), (HX0 - 0.5, 0, GZ1), (GX0, 0, GZ1)], GRAVEL, UP)
EXT.box(GX0 - 1.0, GX0, 0, 6.2, GZ0 + 4, GZ1 - 1.0, STONE)
EXT.box(GX0 - 1.0, HX0 - 0.5, 0, 6.2, GZ1, GZ1 - 1.0, STONE)
EXT.box(-60, -18.2, 0, 1.4, GZ0, GZ0 + 0.7, STONE)
for c, rr in (((-19.0, -29.5), 1.9), ((-20.5, -40.0), 2.4), ((-24.0, -33.0), 2.2)):
    disc(EXT, c, rr, 0.02, LAWN, 40)
plant("Garden", (-18.6, 0.0, -29.6), 6.6, 0.4)
plant("Garden", (-20.5, 0.0, -40.0), 7.2, 2.2)
plant("Garden", (-24.5, 0.0, -33.4), 6.2, 4.1)
plant("Maple", (-19.2, 0.0, -24.0), 4.2, 5.0)
for i, (x, z) in enumerate(((-17.6, -28.2), (-19.8, -31.0), (-18.4, -38.6), (-21.4, -41.6), (-22.8, -31.6), (-25.4, -34.8), (-18.0, -33.0), (-24.8, -25.0), (-26.4, -40.0))):
    plant(TUFTS[i % 2], (x, 0.0, z), 0.6 + 0.1 * (i % 4), i * 1.7)
for i, (x, z) in enumerate(((-26.6, -22.0), (-26.8, -28.0), (-26.5, -37.0), (-26.6, -44.0), (-25.8, -50.0))):
    plant(SHRUBS[i % 2], (x, 0.0, z), 1.2, i * 2.1)
plant("Boulder", (-21.6, 0.0, -35.8), 0.9, 0.8)
for i, (x, z, h) in enumerate(((-40, -46, 11), (-35, -62, 12), (-20, -72, 11))):
    plant("Tall", (x, 0, z), h, 3.0 + i * 1.3)

# =================================================================== 04 DEDICATED GALLERY WING
GLX0, GLX1, GLZ0, GLZ1, GLH = 2.0, 16.0, -66.0, -106.0, 8.0
# Connector (compression between hall and wing).
INT.poly([(GPX0, 0, HZ1), (GPX1, 0, HZ1), (GPX1, 0, GLZ0), (GPX0, 0, GLZ0)], FLOOR, UP)
INT.box(GPX0 - 0.6, GPX0, 0, GPH, HZ1 - 0.6, GLZ0, WALL)
INT.box(GPX1, GPX1 + 0.6, 0, GPH, HZ1 - 0.6, GLZ0, WALL)
INT.box(GPX0 - 0.6, GPX1 + 0.6, GPH, GPH + 0.6, HZ1 - 0.6, GLZ0, CEIL)
LIGHT.box(8.8, 9.2, GPH - 0.02, GPH - 0.005, HZ1 - 1.2, GLZ0 + 0.6, LAYLIGHT)
# The wing: floor, ceiling with a long laylight, end walls with openings.
INT.poly([(GLX0, 0, GLZ0), (GLX1, 0, GLZ0), (GLX1, 0, GLZ1), (GLX0, 0, GLZ1)], FLOOR, UP)
INT.box(GLX0 - 0.6, 7.2, GLH, GLH + 0.8, GLZ0, GLZ1, CEIL)
INT.box(10.8, GLX1 + 0.6, GLH, GLH + 0.8, GLZ0, GLZ1, CEIL)
INT.box(7.2, 10.8, GLH, GLH + 0.8, GLZ0, GLZ0 - 1.0, CEIL)
INT.box(7.2, 10.8, GLH, GLH + 0.8, GLZ1 + 1.0, GLZ1, CEIL)
INT.box(7.2, 10.8, GLH + 0.4, GLH + 0.8, GLZ0, GLZ1, CEIL)  # cap over the laylight
INT.box(GLX0 - 0.6, GLX1 + 0.6, GLH + 0.8, GLH + 1.0, GLZ0, GLZ1, STONE)
# Ceiling (Phase 02): a recessed diffuser laylight in a bronze frame with fine bronze ribs, and
# soft coves washing the upper walls - quieter than Phase 01's open slot and beams.
LIGHT.box(7.6, 10.4, GLH + 0.38, GLH + 0.4, GLZ0 - 1.4, GLZ1 + 1.4, DIFFUSER)
for x0, x1 in ((7.2, 7.6), (10.4, 10.8)):
    INT.box(x0, x1, GLH - 0.05, GLH + 0.4, GLZ0 - 1.0, GLZ1 + 1.0, WALL)  # light well sides
    METAL_INT.box(x0 + (0.34 if x0 < 9 else 0.0), x0 + (0.4 if x0 < 9 else 0.06), GLH - 0.12, GLH - 0.02, GLZ0 - 1.0, GLZ1 + 1.0, BRONZE)
INT.box(7.2, 10.8, GLH - 0.05, GLH + 0.4, GLZ0 - 0.6, GLZ0 - 1.0, WALL)
INT.box(7.2, 10.8, GLH - 0.05, GLH + 0.4, GLZ1 + 1.0, GLZ1 + 0.6, WALL)
for i in range(int((GLZ0 - GLZ1 - 2.8) / 2.25) + 1):
    z = GLZ0 - 1.4 - i * 2.25
    METAL_INT.box(7.6, 10.4, GLH + 0.25, GLH + 0.36, z - 0.03, z + 0.03, BRONZE)
for xw, sx in ((GLX0, 1), (GLX1, -1)):
    INT.box(xw, xw + sx * 0.7, GLH - 0.55, GLH, GLZ0, GLZ1, CEIL)  # cove bulkhead
    LIGHT.box(xw + sx * 0.62, xw + sx * 0.7, GLH - 0.57, GLH - 0.55, GLZ0 - 0.3, GLZ1 + 0.3, DIFFUSER)
wall(INT, "x", GLZ0, GLX0 - 0.6, GLX1 + 0.6, 0, GLH, 0.6, WALL, holes=[(GPX0, GPX1, 0, GPH)])
MDX0, MDX1, MDH = 7.2, 10.8, 4.2
wall(INT, "x", GLZ1, GLX0 - 0.6, GLX1 + 0.6, 0, GLH, -0.6, WALL, holes=[(MDX0, MDX1, 0, MDH)])
METAL_INT.box(MDX0 - 0.25, MDX0, 0, MDH + 0.25, GLZ1 + 0.06, GLZ1 - 0.66, BRONZE)
METAL_INT.box(MDX1, MDX1 + 0.25, 0, MDH + 0.25, GLZ1 + 0.06, GLZ1 - 0.66, BRONZE)
METAL_INT.box(MDX0 - 0.25, MDX1 + 0.25, MDH, MDH + 0.25, GLZ1 + 0.06, GLZ1 - 0.66, BRONZE)
# Side walls: modular exhibition bays between stone pilasters (one reusable bay, repeated).
BAYS = CFG["plan"]["gallery"]["bays"]
BAY_W, NICHE, FW, FH, FY = 6.4, 0.75, 3.0, 1.9, 2.75
for side, xw in ((-1, GLX0), (1, GLX1)):
    t = side * 0.6  # wall thickness outward
    edges = [GLZ0] + sum([[zc + BAY_W / 2, zc - BAY_W / 2] for zc in BAYS], []) + [GLZ1]
    for z0, z1 in zip(edges[0::2], edges[1::2]):  # stone pilasters between bays, slightly proud
        INT.box(xw - side * 0.12, xw + t, 0, GLH - 0.55, z0, z1, STONE)
    for zc in BAYS:
        za, zb = zc + BAY_W / 2, zc - BAY_W / 2
        back = xw + side * NICHE
        INT.box(back, back + t, 0, GLH, za, zb, WALL)  # niche back wall
        INT.box(xw, back, 0, 0.02, za, zb, FLOOR)  # niche floor
        INT.box(xw - side * 0.12, back + t, 6.2, GLH - 0.55, za, zb, WALL)  # niche head
        # Bronze reveals line the niche: the reusable bay reads as one crafted object.
        METAL_INT.box(xw - side * 0.12, back, 0, 6.2, za - 0.06, za, BRONZE)
        METAL_INT.box(xw - side * 0.12, back, 0, 6.2, zb, zb + 0.06, BRONZE)
        METAL_INT.box(xw - side * 0.12, back, 6.14, 6.2, za, zb, BRONZE)
        # Picture light: a slim bronze bar on a short arm, washing the frame from above.
        py = FY + FH / 2 + 0.55
        METAL_INT.box(back, back - side * 0.42, py, py + 0.06, zc - 0.03, zc + 0.03, BRONZE)
        METAL_INT.box(back - side * 0.36, back - side * 0.5, py - 0.05, py + 0.04, zc - 1.4, zc + 1.4, BRONZE)
        LIGHT.box(back - side * 0.38, back - side * 0.48, py - 0.06, py - 0.05, zc - 1.3, zc + 1.3, GLOW)
        # Bronze frame, pale passe-partout, neutral print.
        fx = back - side * 0.02
        METAL_INT.box(fx, fx - side * 0.1, FY - FH / 2 - 0.3, FY + FH / 2 + 0.3, zc - FW / 2 - 0.3, zc + FW / 2 + 0.3, BRONZE)
        INT.box(fx - side * 0.1, fx - side * 0.106, FY - FH / 2 - 0.22, FY + FH / 2 + 0.22, zc - FW / 2 - 0.22, zc + FW / 2 + 0.22, PROXY)
        INT.box(fx - side * 0.106, fx - side * 0.112, FY - FH / 2, FY + FH / 2, zc - FW / 2, zc + FW / 2, PRINT)
        METAL_INT.box(fx, fx - side * 0.03, 1.0, 1.28, zc - FW / 2 - 0.3, zc - FW / 2 + 1.2, BRONZE)  # title plate

# =================================================================== 05 THE MAKER
MK = CFG["plan"]["maker"]
MX0, MX1 = MK["x"]
MZ0, MZ1 = MK["z"]
MH = MK["height"]
INT.poly([(MDX0, 0, GLZ1), (MDX1, 0, GLZ1), (MDX1, 0, MZ0), (MDX0, 0, MZ0)], FLOOR, UP)
INT.box(MDX0 - 0.5, MDX0, 0, MDH, GLZ1 - 0.6, MZ0, DARK)
INT.box(MDX1, MDX1 + 0.5, 0, MDH, GLZ1 - 0.6, MZ0, DARK)
INT.box(MDX0 - 0.5, MDX1 + 0.5, MDH, MDH + 0.5, GLZ1 - 0.6, MZ0, DARK)
INT.poly([(MX0, 0, MZ0), (MX1, 0, MZ0), (MX1, 0, MZ1), (MX0, 0, MZ1)], FLOOR, UP)
INT.box(MX0 - 0.5, MX1 + 0.5, MH, MH + 0.6, MZ0, MZ1 - 0.5, DARK)
wall(INT, "x", MZ0, MX0 - 0.5, MX1 + 0.5, 0, MH, 0.5, DARK, holes=[(MDX0, MDX1, 0, MDH)])
INT.box(MX0 - 0.5, MX1 + 0.5, 0, MH, MZ1, MZ1 - 0.5, DARK)
INT.box(MX0 - 0.5, MX0, 0, MH, MZ0, MZ1, DARK)
INT.box(MX1, MX1 + 0.5, 0, MH, MZ0, MZ1, DARK)
# Symmetrical end-wall surround: a shallow dark bronze field behind the portrait.
INT.box(MX0 + 3.2, MX1 - 3.2, 0.0, 6.9, MZ1 + 0.12, MZ1, DARK)
# Plinth line and the two information plaques flanking the portrait.
for x0, x1 in ((MX0, MX0 + 0.06), (MX1 - 0.06, MX1)):
    METAL_INT.box(x0, x1, 0.0, 0.14, MZ0, MZ1, BRONZE)
METAL_INT.box(MX0, MX1, 0.0, 0.14, MZ1 + 0.06, MZ1, BRONZE)
for x in (MX0 + 1.4, MX1 - 3.4):
    METAL_INT.box(x, x + 2.0, 2.0, 4.2, MZ1 + 0.06, MZ1, BRONZE)
INT.box(7.3, 10.7, 0, 0.45, -119.4, -120.2, STONE)  # a solemn museum bench
# Phase 02: panelled walls - fine bronze reveals and a dado line - so the dark room keeps its
# architecture; a bronze rail carries the five spotlights across the ceiling.
for z in [MZ0 - 1.6 - i * 2.0 for i in range(7)]:
    for x0, x1 in ((MX0, MX0 + 0.025), (MX1 - 0.025, MX1)):
        METAL_INT.box(x0, x1, 0.14, MH, z - 0.018, z + 0.018, BRONZE)
for x0, x1 in ((MX0, MX0 + 0.03), (MX1 - 0.03, MX1)):
    METAL_INT.box(x0, x1, 1.02, 1.06, MZ0, MZ1, BRONZE)
for x in (MX0 + 1.0, MX0 + 3.2, MX1 - 3.2, MX1 - 1.0):
    METAL_INT.box(x - 0.018, x + 0.018, 0.14, MH, MZ1 + 0.025, MZ1, BRONZE)
_rz = MK["spots"][0][2]
METAL_INT.box(MK["spots"][0][0] - 0.6, MK["spots"][-1][0] + 0.6, MH - 0.1, MH - 0.02, _rz - 0.06, _rz + 0.06, BRONZE)
# The portrait: gold frame (mitred profile) around a neutral placeholder canvas.
PCX, PCY, PCZ = MK["portrait"]["center"]
PW, PH = MK["portrait"]["size"]
PORTRAIT.poly([(PCX - PW / 2, PCY - PH / 2, PCZ), (PCX + PW / 2, PCY - PH / 2, PCZ), (PCX + PW / 2, PCY + PH / 2, PCZ), (PCX - PW / 2, PCY + PH / 2, PCZ)], CANVAS, (0, 0, 1), uv=((0, 0), (1, 0), (1, 1), (0, 1)))
# Classical moulding (sight-edge bead, cove, flat, ogee crown, outer bead), mitred at the corners.
PROFILE = [(0.0, 0.012), (0.012, 0.035), (0.026, 0.05), (0.04, 0.05), (0.055, 0.075), (0.075, 0.095), (0.1, 0.1),
           (0.13, 0.1), (0.15, 0.115), (0.17, 0.14), (0.195, 0.158), (0.22, 0.16), (0.245, 0.15), (0.265, 0.128),
           (0.28, 0.13), (0.295, 0.115), (0.305, 0.09), (0.31, 0.06), (0.31, -0.12)]
FRAME = Soup("BM_Frame")
stations = []
for d, depth in PROFILE:
    hw, hh, z = PW / 2 + d, PH / 2 + d, PCZ + depth
    stations.append([(PCX - hw, PCY + hh, z), (PCX + hw, PCY + hh, z), (PCX + hw, PCY - hh, z), (PCX - hw, PCY - hh, z)])  # wound to face the room
FRAME.loft(stations, GOLD, caps=False)
# Exactly five architectural spotlights, aimed at the portrait.
for i, sp in enumerate(MK["spots"]):
    p = Vector(sp)
    aim = (Vector((PCX, PCY + 0.15, PCZ)) - p).normalized()
    METAL_INT.box(sp[0] - 0.05, sp[0] + 0.05, sp[1], MH, sp[2] - 0.05, sp[2] + 0.05, BRONZE)  # stem
    cylinder(METAL_INT, tuple(p - aim * 0.25), tuple(p + aim * 0.25), 0.15, 0.17, BRONZE)
    lens = p + aim * 0.255
    cylinder(LIGHT, tuple(lens), tuple(lens + aim * 0.005), 0.13, 0.13, GLOW, 20)
    # Faint volumetric cone to the canvas plane (runtime additive; uv.y runs along the beam).
    end = Vector((PCX + (sp[0] - PCX) * 0.06, PCY + 0.15, PCZ + 0.08))
    d = (end - lens).normalized()
    u = d.cross(Vector((0, 1, 0))).normalized()
    w = d.cross(u)
    n = 18
    for k in range(n):
        a0, a1 = math.tau * k / n, math.tau * (k + 1) / n
        r0, r1 = 0.12, 0.55
        q = lambda c, r, a: tuple(c + (u * math.cos(a) + w * math.sin(a)) * r)
        BEAMS.poly([q(lens, r0, a0), q(lens, r0, a1), q(end, r1, a1), q(end, r1, a0)], BEAM, uv=((k / n, 0), ((k + 1) / n, 0), ((k + 1) / n, 1), (k / n, 1)))
    # The bake light sits just outside the closed fixture body, on its aim axis.
    SPOTS.append(("maker_%d" % i, tuple(p + aim * 0.32), (PCX, PCY + 0.15, PCZ), 34.0, 1500.0))
# D11: the room has no other light source than the five aimed spotlights.

# ----------------------------------------------------------------------- build
static_ext = EXT.build(smooth=18.0)
low_ext = EXTLOW.build()
static_int = INT.build(smooth=18.0)
signature = [SIGNATURE.build(smooth=60.0), SIGNATURE_SHEET.build(recalc=False, smooth=60.0)]
for ob in signature:  # chamfers shade as a soft edge, the faces stay flat
    mod = ob.modifiers.new("weighted", "WEIGHTED_NORMAL")
    mod.keep_sharp = True
    mod.weight = 80
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=mod.name)
relief = RELIEF.build(recalc=False, smooth=60)
others = [
    SIGNATURE_GLASS.build(recalc=False),
    METAL_EXT.build(),
    METAL_INT.build(),
    LIGHT.build(),
    GLAZE.build(recalc=False),
    GLAZE_BRIDGE.build(recalc=False),
    FLAT.build(recalc=False),
    BEAMS.build(recalc=False, smooth=180),
    PORTRAIT.build(recalc=False),
    FRAME.build(recalc=False, smooth=55),
]
# Vegetation: each prototype is one mesh; every planting is a linked duplicate (shared data).
_protos = {name: (s.build(recalc=False, smooth=a) if a else s, h) for name, (s, h, a) in PROTOS.items()}
_used = set()
for i, (name, base, height, yaw) in enumerate(PLANTS):
    proto, h = _protos[name]
    if name in _used:
        ob = bpy.data.objects.new("BM_Plant_%s_%02d" % (name, i), proto.data)
        bpy.context.collection.objects.link(ob)
    else:
        ob, _ = proto, _used.add(name)
    ob.location = P(base)
    ob.rotation_euler = (0.0, 0.0, yaw)
    ob.scale = (height / h,) * 3
    others.append(ob)
for name, (proto, _) in _protos.items():
    if name not in _used:
        bpy.data.objects.remove(proto, do_unlink=True)
log("planted", len(PLANTS), "plants from", len(_used), "prototypes")


# -------------------------------------------------------------- lightmap UVs
def smart_lm(ob, margin=0.0012, squeeze=1.0):
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    ob.data.uv_layers.new(name="lm")
    ob.data.uv_layers.active = ob.data.uv_layers["lm"]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=margin, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    if squeeze != 1.0:
        uv = ob.data.uv_layers["lm"]
        arr = np.empty(len(uv.data) * 2, np.float32)
        uv.data.foreach_get("uv", arr)
        arr[0::2] *= squeeze
        uv.data.foreach_set("uv", arr)


smart_lm(static_ext, squeeze=0.965)
smart_lm(static_int, squeeze=0.935)


def collection_lm():
    """One atlas for the Signature Collection. The leaves are unwrapped whole (no seam across their light)."""
    for ob in signature:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        ob.data.uv_layers.active = ob.data.uv_layers.new(name="lm")
        whole = {i for i, m in enumerate(ob.data.materials) if ob is signature[1] and m in (SIG_FINE, SIG_LINING, SIG_BRIGHT)}
        for pick in (False, True):
            sel = [(p.material_index in whole) == pick for p in ob.data.polygons]
            if not any(sel):
                continue
            bpy.ops.object.mode_set(mode="EDIT")
            bpy.ops.mesh.select_mode(type="FACE")
            bpy.ops.mesh.select_all(action="DESELECT")
            bpy.ops.object.mode_set(mode="OBJECT")
            ob.data.polygons.foreach_set("select", sel)
            bpy.ops.object.mode_set(mode="EDIT")
            if pick:
                bpy.ops.uv.unwrap(method="ANGLE_BASED", margin=0.002)
            else:
                bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.002)
            bpy.ops.object.mode_set(mode="OBJECT")
    for ob in signature:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = signature[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=True, margin=0.0025)
    bpy.ops.object.mode_set(mode="OBJECT")


collection_lm()
# The relief panels are grids: each takes one rectangle of the strip left free beside the interior.
rl = relief.data.uv_layers.new(name="lm")
_nu, _nv = 26, 44
for fi, poly in enumerate(relief.data.polygons):
    k, g = divmod(fi, _nu * _nv)
    j, i = divmod(g, _nu)
    for li, (a, b) in zip(poly.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))):
        rl.data[li].uv = (0.944 + 0.05 * (i + a) / _nu, 0.006 + 0.25 * k + 0.235 * (j + b) / _nv)
CELL = 8
cols = max(1, int(0.026 * LM // CELL))
luv = low_ext.data.uv_layers.new(name="lm")
for i, poly in enumerate(low_ext.data.polygons):
    cx, cy = i % cols, i // cols
    x0, x1 = 0.972 + (cx * CELL + 2) / LM, 0.972 + (cx * CELL + CELL - 2) / LM
    y0, y1 = (cy * CELL + 2) / LM, (cy * CELL + CELL - 2) / LM
    corners = ((x0, y0), (x1, y0), (x1, y1), (x0, y1))
    for j, li in enumerate(poly.loop_indices):
        luv.data[li].uv = corners[j % 4]
log("lightmap UVs ready")

# ------------------------------------------------------------ light and world
D = Vector(P(CFG["sun"]["direction"])).normalized()
sun_data = bpy.data.lights.new("BM_Sun", "SUN")
sun = bpy.data.objects.new("BM_Sun", sun_data)
scene.collection.objects.link(sun)
sun.rotation_euler = (-D).to_track_quat("-Z", "Y").to_euler()
sun_data.energy = CFG["sun"]["strength"]
sun_data.color = CFG["sun"]["color"]
sun_data.angle = 0.0093
spot_objects = []
for name, pos, target, angle, power in SPOTS:
    ld = bpy.data.lights.new("BM_Spot_" + name, "SPOT")
    ld.energy = power * (4.0 if name.startswith("up_") else 1.0)
    ld.spot_size = math.radians(angle)
    ld.spot_blend = 1.0 if name.startswith("up_") else 0.8 if name.startswith("maker") else 0.45
    ld.shadow_soft_size = 0.5 if name.endswith("heart") else 0.08
    ld.color = (1.0, 0.86, 0.68) if name.startswith(("maker", "hall", "relief", "wash")) else (1.0, 0.68, 0.42)
    lo = bpy.data.objects.new("BM_Spot_" + name, ld)
    scene.collection.objects.link(lo)
    lo.location = P(pos)
    lo.rotation_euler = (Vector(P(target)) - Vector(P(pos))).to_track_quat("-Z", "Y").to_euler()
    spot_objects.append(lo)
for name, pos, sx, sy, n, rad, col in DAY:
    ld = bpy.data.lights.new("BM_Day_" + name, "AREA")
    ld.shape = "RECTANGLE"
    ld.size, ld.size_y = sx, sy
    ld.energy = rad * math.pi * sx * sy
    ld.color = col
    lo = bpy.data.objects.new("BM_Day_" + name, ld)
    scene.collection.objects.link(lo)
    lo.location = P(pos)
    d = Vector(P(n))
    if abs(d.z) > 0.5:
        lo.rotation_euler = (0, 0, 0) if d.z < 0 else (math.pi, 0, 0)
    else:
        lo.rotation_euler = d.to_track_quat("-Z", "Z").to_euler()
    lo.visible_camera = lo.visible_glossy = lo.visible_transmission = False
    spot_objects.append(lo)
world = bpy.data.worlds.new("BM_GoldenHour")
world.use_nodes = True
nt = world.node_tree
bg = nt.nodes["Background"]
# The graded golden-hour sky (process_assets.py): the same map the browser shows.
_env = np.load(SRC / "external/sky_env.npy").astype(np.float32)
_h, _w = _env.shape[:2]
_img = bpy.data.images.new("BM_Sky", _w, _h, float_buffer=True)
_px = np.ones((_h, _w, 4), np.float32)
_px[..., :3] = _env[::-1]
_img.pixels.foreach_set(_px.ravel())
_img.pack()
_tex = nt.nodes.new("ShaderNodeTexEnvironment")
_tex.image = _img
# The concepts' shade is warm (stone bounce beyond the modelled site): diffuse light sees a warmer sky.
_warm = nt.nodes.new("ShaderNodeVectorMath")
_warm.operation = "MULTIPLY"
_warm.inputs[1].default_value = CFG["sky"]["ambient"]
nt.links.new(_tex.outputs["Color"], _warm.inputs[0])
_lp = nt.nodes.new("ShaderNodeLightPath")
_mx = nt.nodes.new("ShaderNodeMix")
_mx.data_type = "RGBA"
nt.links.new(_lp.outputs["Is Diffuse Ray"], _mx.inputs["Factor"])
nt.links.new(_tex.outputs["Color"], _mx.inputs[6])
nt.links.new(_warm.outputs[0], _mx.inputs[7])
nt.links.new(_mx.outputs[2], bg.inputs["Color"])
sky = CFG["sky"]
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
scene.cycles.adaptive_min_samples = min(24, SAMPLES)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - " + OPT.get("look", "Punchy").replace("_", " ")
scene.view_settings.exposure = float(OPT.get("ev", "0.0"))

# -------------------------------------------- journey: native curves, cameras, clearance
KEYS = CFG["journey"]["keys"]
for name, field in (("Journey_positions", "pos"), ("Journey_targets", "look")):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    sp = c.splines.new("POLY")
    sp.points.add(len(KEYS) - 1)
    for p, k in zip(sp.points, KEYS):
        p.co = (*P(k[field]), 1)
    ob = bpy.data.objects.new(name, c)
    scene.collection.objects.link(ob)
    ob.hide_render = True


RES = [int(v) for v in OPT.get("res", "1672x941").split("x")]


def camera(name, pos, target, fov=48.0, shift=0.0, rise=0.0):
    cd = bpy.data.cameras.new(name)
    cd.sensor_fit = "VERTICAL"
    cd.sensor_height = 24
    cd.lens = 12 / math.tan(math.radians(fov / 2))
    cd.shift_x = shift * RES[0] / RES[1]
    cd.shift_y = rise
    cd.clip_end = 1500
    ob = bpy.data.objects.new(name, cd)
    scene.collection.objects.link(ob)
    ob.location = P(pos)
    ob.rotation_euler = (Vector(P(target)) - ob.location).to_track_quat("-Z", "Y").to_euler()
    return ob


CAMS = {"k%d" % i: camera("BM_Key%02d" % i, k["pos"], k["look"], k["fov"], -k["shift"], k.get("rise", 0.0)) for i, k in enumerate(KEYS)}
for i, spec in enumerate(c for c in OPT.get("cams", "").split(";") if c):  # previews: px,py,pz,tx,ty,tz,fov
    v = [float(x) for x in spec.split(",")]
    CAMS["c%d" % i] = camera("BM_Cam%02d" % i, v[:3], v[3:6], v[6])
CAMS["plan"] = camera("BM_Plan", (2, 260, -40), (2, 0, -40.01), 40)
scene.camera = CAMS["k0"]
scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = RES[0], RES[1], 100


def sample_journey(portrait=False, n=1200):
    over = CFG["journey"]["portrait"]["keys"] if portrait else {}
    ks = [dict(k, **over.get(str(i), {})) for i, k in enumerate(KEYS)]
    out = []
    for j in range(n + 1):
        p = j / n
        i = 0
        while i < len(ks) - 2 and p > ks[i + 1]["p"]:
            i += 1
        t = min(max((p - ks[i]["p"]) / (ks[i + 1]["p"] - ks[i]["p"]), 0), 1)
        t = t * t * (3 - 2 * t)
        out.append((p, Vector(curve_point([k["pos"] for k in ks], i, t))))
    return out


def curve_point(pts, k, t):
    """Centripetal Catmull-Rom, identical to components/astra/journey.ts curvePoint()."""
    n = len(pts)
    p1, p2 = pts[k], pts[k + 1]
    p0 = pts[k - 1] if k > 0 else [2 * a - b for a, b in zip(p1, p2)]
    p3 = pts[k + 2] if k + 2 < n else [2 * a - b for a, b in zip(p2, p1)]
    d = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.25
    dt1 = d(p1, p2) or 1.0
    dt1 = dt1 if dt1 >= 1e-4 else 1.0
    dt0, dt2 = d(p0, p1), d(p2, p3)
    dt0 = dt0 if dt0 >= 1e-4 else dt1
    dt2 = dt2 if dt2 >= 1e-4 else dt1
    out = []
    for x0, x1, x2, x3 in zip(p0, p1, p2, p3):
        t1 = ((x1 - x0) / dt0 - (x2 - x0) / (dt0 + dt1) + (x2 - x1) / dt1) * dt1
        t2 = ((x2 - x1) / dt1 - (x3 - x1) / (dt1 + dt2) + (x3 - x2) / dt2) * dt1
        c2, c3 = -3 * x1 + 3 * x2 - 2 * t1 - t2, 2 * x1 - 2 * x2 + t1 + t2
        out.append(x1 + t1 * t + c2 * t * t + c3 * t * t * t)
    return out


def clearance():
    depsgraph = bpy.context.evaluated_depsgraph_get()
    trees = []
    for ob in [static_ext, low_ext, static_int, relief] + signature + others:
        if ob.name in ("BM_Foliage", "BM_Grasses", "BM_Beams", "BM_Light", "BM_Flat"):
            continue
        ev = ob.evaluated_get(depsgraph)
        me = ev.to_mesh()
        mw = ob.matrix_world
        verts = [(lambda c: Vector((c.x, c.z, -c.y)))(mw @ v.co) for v in me.vertices]  # world, Three axes
        polys = [tuple(p.vertices) for p in me.polygons]
        trees.append((ob.name, BVHTree.FromPolygons(verts, polys)))
        ev.to_mesh_clear()
    report = {}
    for label, portrait in (("desktop", False), ("portrait", True)):
        worst = (1e9, None, None)
        for p, pos in sample_journey(portrait):
            for name, bvh in trees:
                hit = bvh.find_nearest(pos)
                if hit[0] is not None and hit[3] < worst[0]:
                    worst = (hit[3], p, name)
        report[label] = {"minClearance": round(worst[0], 3), "atProgress": round(worst[1], 4), "nearest": worst[2]}
    return report


CLEAR = clearance()
log("journey clearance", CLEAR)

PREVIEW = OPT.get("export") == "0"  # render only: no source, lightmap or runtime file is written
if not PREVIEW:
    bpy.context.preferences.filepaths.save_version = 0  # no .blend1 copies beside the source
    bpy.ops.wm.save_as_mainfile(filepath=str(SRC / "museum.blend"))
    log("saved museum.blend")

# ------------------------------------------------------------------- lightmaps
glow_nodes = [m.node_tree.nodes.get("Principled BSDF") for m in EMISSIVE]
glow_strengths = [GLOW_STRENGTH, LAY_STRENGTH, DIF_STRENGTH, WARM_STRENGTH]
veil_nodes = [n for m in (GLASS_A, GLASS_B) for n in m.node_tree.nodes if n.type == "MAP_RANGE"]
ATLASES = OPT.get("atlas", "exterior,interior,collection").split(",")  # bake only these; keep the others


def soften(img, sigma=1.1):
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


def srgb(x):
    # The exact curve the browser decodes (a plain 2.2 power lifted the darks by up to 60 %).
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - 0.055)


def bake_atlas(objs, cfg, label, LM=LM):
    img = bpy.data.images.new("BM_LM_" + label, LM, LM, alpha=False, float_buffer=True)
    img.colorspace_settings.name = "Non-Color"
    nodes = []
    for ob in objs:
        for m in ob.data.materials:
            n = m.node_tree.nodes.get("BM_BakeTarget")
            if n is None:
                n = m.node_tree.nodes.new("ShaderNodeTexImage")
                n.name = "BM_BakeTarget"
                nodes.append((m, n))
            n.image = img
            m.node_tree.nodes.active = n
    bpy.ops.object.select_all(action="DESELECT")
    for ob in objs:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]

    def bake(filt):
        bpy.ops.object.bake(type="DIFFUSE", pass_filter=filt, margin=max(4, LM // 256), use_clear=True, uv_layer="lm")
        a = np.empty(LM * LM * 4, np.float32)
        img.pixels.foreach_get(a)
        return a.reshape(LM, LM, 4)[:, :, :3].copy()

    # Pass 1: sky, emissive lines and artificial lights; direct + bounced. No sun.
    sun.hide_render = True
    for lo in spot_objects:
        lo.hide_render = False
    a = bake({"DIRECT", "INDIRECT"})
    log("baked", label, "sky + emissive + spots")
    # Pass 2: bounced sunlight only (direct sun is real-time).
    sun.hide_render = False
    for lo in spot_objects:
        lo.hide_render = True
    bg.inputs["Strength"].default_value = 0
    for n in glow_nodes:
        n.inputs["Emission Strength"].default_value = 0
    for n in veil_nodes:
        n.inputs["To Min"].default_value = 0
    b = bake({"INDIRECT"})
    log("baked", label, "sun bounce")
    bg.inputs["Strength"].default_value = sky["strength"]
    for n, s in zip(glow_nodes, glow_strengths):
        n.inputs["Emission Strength"].default_value = s
    for n in veil_nodes:
        n.inputs["To Min"].default_value = VEIL
    for lo in spot_objects:
        lo.hide_render = False
    irradiance = soften(a + b, 1.1 * math.sqrt(LM / 1024)) * math.pi
    enc = srgb(irradiance / cfg["range"])
    out = bpy.data.images.new("BM_LM_" + label + "_enc", LM, LM, alpha=False)
    rgba = np.ones((LM, LM, 4), np.float32)
    rgba[:, :, :3] = enc
    out.pixels.foreach_set(rgba.ravel())
    out.filepath_raw = str(PUB / cfg["file"])
    out.file_format = "JPEG"
    out.save(quality=90)
    lit = irradiance[irradiance.sum(axis=2) > 0]
    log("lightmap", cfg["file"], "mean %.3f p99 %.3f" % (float(lit.mean()), float(np.percentile(lit, 99))))
    for m, n in nodes:
        m.node_tree.nodes.remove(n)


def flat_atlas(cfg, value):
    out = bpy.data.images.new("BM_LM_flat", 64, 64, alpha=False)
    rgba = np.ones((64, 64, 4), np.float32)
    rgba[:, :, :3] = srgb(np.float64(value / cfg["range"]))
    out.pixels.foreach_set(rgba.ravel())
    out.filepath_raw = str(PUB / cfg["file"])
    out.file_format = "JPEG"
    out.save(quality=90)


if PREVIEW:
    pass
elif BAKE:
    for m in bpy.data.materials:  # the runtime adds surface relief; the light itself is baked smooth
        for n in m.node_tree.nodes if m.node_tree else ():
            if n.type == "BUMP":
                n.inputs["Strength"].default_value = 0.0
    # The additive light cones are a runtime effect; they must not occlude the bake lights.
    bpy.data.objects["BM_Beams"].hide_render = True
    if "exterior" in ATLASES:
        bake_atlas([static_ext, low_ext], CFG["lightmap"]["exterior"], "exterior")
    for m in (SIG_BRONZE, SIG_LINING, SIG_BRIGHT):  # metals have no diffuse light to bake: a matte stand-in
        m.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 0.0
    if "interior" in ATLASES:
        bake_atlas([static_int, relief], CFG["lightmap"]["interior"], "interior")
    if "collection" in ATLASES:
        bake_atlas(signature, CFG["lightmap"]["collection"], "collection", CFG["lightmap"]["collection"]["size"])
elif KEEP:
    log("bake skipped: existing lightmaps kept (geometry must be unchanged since they were baked)")
else:
    flat_atlas(CFG["lightmap"]["exterior"], 1.2)
    flat_atlas(CFG["lightmap"]["interior"], 0.4)
    flat_atlas(CFG["lightmap"]["collection"], 0.6)
    log("bake skipped: flat placeholder lightmaps written")

# -------------------------------------------------- offline renders (optional)
if RENDERS:
    out_dir = pathlib.Path(OPT["out"]) if "out" in OPT else ROOT / "docs/reports/phase-02-closure/cycles"
    out_dir.mkdir(parents=True, exist_ok=True)
    scene.cycles.samples = int(OPT.get("rs", "64"))
    for name in RENDERS:
        scene.camera = CAMS[name]
        # Scene-linear output; tone.py applies the browser's own display transform to it.
        scene.render.image_settings.file_format = "OPEN_EXR"
        scene.render.image_settings.color_depth = "16"
        exr = out_dir / ("blender-" + name + ".exr")
        scene.render.filepath = str(exr)
        bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(str(exr))
        px = np.empty(im.size[0] * im.size[1] * 4, np.float32)
        im.pixels.foreach_get(px)
        np.save(exr.with_suffix(".npy"), px.reshape(im.size[1], im.size[0], 4)[::-1, :, :3].astype(np.float16))
        bpy.data.images.remove(im)
        exr.unlink()
        log("rendered", name)

# -------------------------------------------------------------- runtime asset
if PREVIEW:
    sys.exit(0)
# The browser assigns its own materials by name: export names only, no images.
for m in bpy.data.materials:
    if m.node_tree:
        m.node_tree.nodes.clear()
        m.node_tree.nodes.new("ShaderNodeOutputMaterial")
for o in list(scene.objects):
    o.select_set(o.type == "MESH")
bpy.ops.export_scene.gltf(
    filepath=str(PUB / "museum.glb"),
    export_format="GLB",
    use_selection=True,
    export_cameras=False,
    export_lights=False,
    export_apply=True,
)
inventory = {
    "objects": [{"name": o.name, "vertices": len(o.data.vertices), "faces": len(o.data.polygons)} for o in scene.objects if o.type == "MESH"],
    "journeyClearance": CLEAR,
    "spots": [{"name": n, "position": p, "target": t, "angle": a, "power": w} for n, p, t, a, w in SPOTS],
    "bake": {"enabled": BAKE, "lm": LM, "samples": SAMPLES},
}
(SRC / "museum-inventory.json").write_text(json.dumps(inventory, indent=2), encoding="utf-8")
log("exported museum.glb", (PUB / "museum.glb").stat().st_size, "bytes")
