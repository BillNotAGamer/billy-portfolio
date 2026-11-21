"""THE SHADOW GALLERY (P2B) - architectural authoring and local lightmap bake.

The Shadow Gallery is a hall built inside the Light Court's existing gallery envelope (the
protected exterior cladding at x -20..20, z -14..-75, 15 m high). It replaces Astra's legacy
gallery blockout (Gallery_*, Skylight_baffle*, the three cylinder plinths) at runtime; the
exhibits and the Maker are kept. The protected Light Court scene is opened only as bake context
(occluders, exhibits, sky) and is never saved; the approved Eclipse Option A GLB is imported as a
read-only occluder so the passage admits light exactly as the built gate does.

Architecture (Three coordinates, Y up, -Z into the building):
  hall        x +-16.6, z -14.6 .. -72, ceiling 13.6; ten structural bays of mineral fins with
              floor slots that graze the walls; transverse beams carried to a circular ring beam
  corona      a 410-degree spiral stone drop-wall hanging inside the ring beam, its lower edge
              falling from 11.4 m to 7.6 m, with a bronze lip and a concealed light joint; it
              frames a recessed circular laylight (diffused daylight) - the Eclipse's circle,
              resolved as light
  mouth       a deep stone frame where the Eclipse passage opens into the hall
  plinths     Freight: layered rectangular tiers over an oxide reveal; Hospitality: an ivory
              circular dais floating on a light joint; Portal: a low basalt block on a cool line
  niche       a travertine niche in the end wall, behind the Maker; its head is a daylight laylight
              fed by a light well in the end wall's poche (R1), plus the electric wash
R1 refinements: vertical stone ribs (the band's hangers) on the corona's outer face with bronze
  caps, the crown slot moved clear of them, and a daylight roof slot beside it; the niche laylight.
Outputs:
  public/museum/shadow-gallery/gallery.glb            SG_Static (TEXCOORD_0 = lightmap atlas),
                                                       SG_Glow (emissive), SG_Shell (roof)
  public/museum/shadow-gallery/gallery-daylight.jpg   layer A: laylight daylight + sky
  public/museum/shadow-gallery/gallery-light.jpg      layer B: the gallery's electric light
  assets-source/shadow-gallery/shadow-gallery.blend   Shadow Gallery datablocks only
Both layers use the Light Court encoding (irradiance * pi / range) ** (1 / gamma).

Run from the repository root:
  blender -b --factory-startup --python assets-source/shadow-gallery/author_shadow_gallery.py -- [bake=1] [lm=2048] [samples=256]
"""

import bpy, bmesh, math, json, pathlib, sys, time
import numpy as np
from mathutils import Vector

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "assets-source/shadow-gallery"
COURT = ROOT / "assets-source/astra/light-court.blend"
CFG = json.loads((ROOT / "assets-source/astra/light-court.json").read_text())
ECL = json.loads((ROOT / "assets-source/eclipse/eclipse-r1.json").read_text())
ECLIPSE_GLB = ROOT / "public/museum/eclipse" / ECL["variant"] / "eclipse.glb"
G = json.loads((SRC / "shadow-gallery.json").read_text())
PUB = ROOT / "public" / G["runtime"]["base"].strip("/")
ARGV = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OPT = dict(a.split("=", 1) for a in ARGV)
BAKE = OPT.get("bake", "1") == "1"
LM = int(OPT.get("lm", "2048"))
SAMPLES = int(OPT.get("samples", "256"))
T0 = time.time()
LEGACY = ("Gallery_", "Skylight_baffle", "Freight_plinth", "Freight_light", "Freight_top",
          "Hospitality_plinth", "Hospitality_light", "Hospitality_top", "Portal_plinth", "Portal_light", "Portal_top")


def log(*a):
    print("[shadow-gallery %6.1fs]" % (time.time() - T0), *a, flush=True)


def P(p):  # Three -> Blender
    return (p[0], -p[2], p[1])


# ------------------------------------------------------------ bake context (read only)
bpy.ops.wm.open_mainfile(filepath=str(COURT))
scene = bpy.context.scene
removed = 0
for o in list(bpy.data.objects):
    if o.name.startswith(LEGACY):
        bpy.data.objects.remove(o, do_unlink=True)
        removed += 1
log("opened protected Light Court scene read-only; legacy gallery objects dropped from the bake context:", removed)
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(ECLIPSE_GLB))
eclipse_objs = [o for o in bpy.data.objects if o not in before]
log("imported approved Eclipse", ECL["variant"], "as occluder:", len(eclipse_objs), "objects")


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


GL = G["glow"]
# Bake albedos match the runtime look (bounce colour and strength).
FLOOR = material("SG_Floor", (0.07, 0.062, 0.054), 0.3)
WALL = material("SG_Wall", (0.15, 0.125, 0.1), 0.85)
STONE = material("SG_Stone", (0.42, 0.35, 0.27), 0.75)
CEIL = material("SG_Ceiling", (0.1, 0.088, 0.075), 0.9)
CORONA = material("SG_Corona", (0.62, 0.52, 0.38), 0.7)
BRONZE = material("SG_Bronze", (0.16, 0.11, 0.07), 0.4)
OXIDE = material("SG_Oxide", (0.42, 0.075, 0.03), 0.5)
IVORY = material("SG_Ivory", (0.66, 0.6, 0.5), 0.6)
BASALT = material("SG_Basalt", (0.06, 0.065, 0.07), 0.35)
DARK = material("SG_Dark", (0.13, 0.11, 0.09), 0.6)
TRAV = material("SG_Travertine", (0.56, 0.47, 0.35), 0.75)
ROOF = material("SG_Roof", (0.18, 0.15, 0.12), 0.9)
LAYLIGHT = material("SG_Laylight", GL["laylightColor"], 0.5, GL["laylightColor"], GL["laylight"])
# R1: the Maker niche's head is a daylight laylight fed by a light well behind the end wall.
NICHEL = material("SG_NicheLight", GL["laylightColor"], 0.5, GL["laylightColor"], GL["nicheLaylight"])
# R1: a daylight roof slot beside the electric crown slot around the corona.
CROWND = material("SG_CrownDay", GL["laylightColor"], 0.5, GL["laylightColor"], GL["crownDaylight"])
GRAZE = material("SG_Graze", GL["emission"], 0.5, GL["emission"], GL["graze"])
JOINT = material("SG_Line", GL["emission"], 0.5, GL["emission"], GL["joint"])
RINGL = material("SG_Ring", GL["emission"], 0.5, GL["emission"], GL["ring"])
WASH = material("SG_Wash", GL["emission"], 0.5, GL["emission"], GL["wash"])
PLINTHL = material("SG_Plinth", GL["emission"], 0.5, GL["emission"], GL["plinth"])
COOL = material("SG_Cool", GL["cool"], 0.5, GL["cool"], GL["plinth"])
LENS = material("SG_Lens", GL["emission"], 0.5, GL["emission"], GL["lens"])
CROWN = material("SG_Crown", GL["emission"], 0.5, GL["emission"], GL["crown"])
COVE = material("SG_Cove", GL["emission"], 0.5, GL["emission"], GL["cove"])
LAYER_A = {"SG_Laylight", "SG_NicheLight", "SG_CrownDay"}
LAYER_B = {"SG_Graze", "SG_Line", "SG_Ring", "SG_Wash", "SG_Plinth", "SG_Cool", "SG_Lens", "SG_Crown", "SG_Cove", "Light"}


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

    def box(self, x0, x1, y0, y1, z0, z1, mat, skip=()):
        """Axis box; skip names hidden faces: 'x0','x1','y0','y1','z0','z1'."""
        for axis in range(3):
            for side in (0, 1):
                if "xyz"[axis] + str(side) in skip:
                    continue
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

    def cyl(self, cx, cz, r, y0, y1, mat, outward=True, n=96, a0=0.0, a1=math.tau):
        for i in range(n):
            t0, t1 = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
            p0 = (cx + r * math.sin(t0), cz + r * math.cos(t0))
            p1 = (cx + r * math.sin(t1), cz + r * math.cos(t1))
            tm = (t0 + t1) / 2
            d = (math.sin(tm), 0, math.cos(tm))
            self.poly([(p0[0], y0, p0[1]), (p1[0], y0, p1[1]), (p1[0], y1, p1[1]), (p0[0], y1, p0[1])], mat,
                      d if outward else (-d[0], 0, -d[2]))

    def annulus(self, cx, cz, r0, r1, y, mat, up=True, n=96):
        for i in range(n):
            t0, t1 = math.tau * i / n, math.tau * (i + 1) / n
            pts = [(cx + r * math.sin(t), y, cz + r * math.cos(t)) for r, t in ((r0, t0), (r0, t1), (r1, t1), (r1, t0))]
            self.poly(pts, mat, (0, 1 if up else -1, 0))

    def disk(self, cx, cz, r, y, mat, up=True, n=96):
        self.poly([(cx + r * math.sin(math.tau * i / n), y, cz + r * math.cos(math.tau * i / n)) for i in range(n)], mat,
                  (0, 1 if up else -1, 0))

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


S = Soup("SG_Static")  # lightmapped architecture
L = Soup("SG_Glow")  # emissive (runtime-unlit)
R = Soup("SG_Shell")  # exterior roof face (not lightmapped)
H = G["hall"]
X, ZF, ZE, YC, YR = H["x"], H["front"], H["end"], H["ceiling"], H["roof"]
FD, FT = H["fin"]  # fin depth, thickness
BD, BT = H["beam"]
SW, SD = H["slot"]
CV, CY = H["cove"]  # cove ledge depth, ledge top
BAYS = H["bays"]
PITCH = (ZF - ZE) / BAYS
ZK = [ZF - PITCH * k for k in range(1, BAYS)]  # fin / beam stations
CO = G["corona"]
CX, CZ = CO["center"]
RB0, RB1 = CO["ringBeam"]
RL, RS = G["laylight"]["radius"], G["laylight"]["recess"]
log("bay pitch %.2f m, stations" % PITCH, [round(z, 2) for z in ZK])

# ---------------------------------------------------------------- floor and wall slots
S.poly([(-X + SW, 0, ZF), (X - SW, 0, ZF), (X - SW, 0, ZE), (-X + SW, 0, ZE)], FLOOR, (0, 1, 0))
for s in (-1, 1):
    xi, xw = s * (X - SW), s * X
    S.poly([(xi, -SD, ZF), (xw, -SD, ZF), (xw, -SD, ZE), (xi, -SD, ZE)], DARK, (0, 1, 0))
    S.poly([(xi, -SD, ZF), (xi, 0, ZF), (xi, 0, ZE), (xi, -SD, ZE)], DARK, (s, 0, 0))
    S.poly([(xw, -SD, ZF), (xw, YC, ZF), (xw, YC, ZE), (xw, -SD, ZE)], WALL, (-s, 0, 0))
    for zz, h in ((ZF, -1), (ZE, 1)):
        S.poly([(xi, -SD, zz), (xw, -SD, zz), (xw, 0, zz), (xi, 0, zz)], DARK, (0, 0, h))
    # Fins: mineral piers with a bronze inlay, one per structural station.
    for z in ZK:
        xf = s * (X - FD)
        S.poly([(xf, 0, z + FT / 2), (xf, YC, z + FT / 2), (xf, YC, z - FT / 2), (xf, 0, z - FT / 2)], STONE, (-s, 0, 0))
        for dz in (FT / 2, -FT / 2):
            S.poly([(xf, 0, z + dz), (xw, 0, z + dz), (xw, YC, z + dz), (xf, YC, z + dz)], STONE, (0, 0, 1 if dz > 0 else -1))
        xb = xf - s * 0.012
        S.box(min(xf, xb), max(xf, xb), 0.0, YC - BD, z - 0.03, z + 0.03, BRONZE, skip=("y0",))
    # Grazing light: a concealed strip in the slot of every bay.
    edges = [ZF] + ZK + [ZE]
    for k in range(BAYS):
        z0, z1 = edges[k] - (FT / 2 + 0.1 if k else 0.15), edges[k + 1] + (FT / 2 + 0.1 if k < BAYS - 1 else 0.15)
        L.box(min(s * (X - 0.16), s * (X - 0.06)), max(s * (X - 0.16), s * (X - 0.06)), -SD, -SD + 0.02, z1, z0, GRAZE)
        # Cove: a stone ledge high in every bay, uplighting the ceiling so the beams read.
        lo, hi = min(s * (X - CV), s * X), max(s * (X - CV), s * X)
        S.box(lo, hi, CY - 0.22, CY, z1, z0, STONE, skip=("x0",) if s < 0 else ("x1",))
        S.box(min(s * (X - CV), s * (X - CV + 0.05)), max(s * (X - CV), s * (X - CV + 0.05)), CY, CY + 0.12, z1, z0, STONE,
              skip=("y0",))
        L.box(min(s * (X - 0.12), s * (X - 0.04)), max(s * (X - 0.12), s * (X - 0.04)), CY, CY + 0.015, z1, z0, COVE)

# ---------------------------------------------------------------- ceiling, beams, ring beam, laylight
corners = [(-X, ZF), (X, ZF), (X, ZE), (-X, ZE)]


def to_rect(t):
    """Ray from the corona centre at plan angle t (x = sin, z = cos) to the hall rectangle."""
    dx, dz = math.sin(t), math.cos(t)
    best = 1e9
    for v, d, c in ((X, dx, CX), (-X, dx, CX), (ZF, dz, CZ), (ZE, dz, CZ)):
        if abs(d) > 1e-9:
            k = (v - c) / d
            if k > 0:
                px, pz = CX + dx * k, CZ + dz * k
                if -X - 1e-6 <= px <= X + 1e-6 and ZE - 1e-6 <= pz <= ZF + 1e-6:
                    best = min(best, k)
    return (CX + dx * best, CZ + dz * best)


angles = sorted({math.tau * i / 192 for i in range(192)} | {math.atan2(x - CX, z - CZ) % math.tau for x, z in corners})
for i, t0 in enumerate(angles):
    t1 = angles[(i + 1) % len(angles)] + (math.tau if i == len(angles) - 1 else 0)
    a, b = to_rect(t0), to_rect(t1)
    S.poly([(CX + RL * math.sin(t0), YC, CZ + RL * math.cos(t0)), (a[0], YC, a[1]), (b[0], YC, b[1]),
            (CX + RL * math.sin(t1), YC, CZ + RL * math.cos(t1))], CEIL, (0, -1, 0))
S.cyl(CX, CZ, RL, YC - 0.02, YC + RS, STONE, outward=False, n=128)
S.annulus(CX, CZ, RL, RL + 0.12, YC - 0.02, BRONZE, up=False, n=128)
S.cyl(CX, CZ, RL + 0.12, YC - 0.02, YC, BRONZE, outward=True, n=128)
L.disk(CX, CZ, RL, YC + RS, LAYLIGHT, up=False, n=128)
# Ring beam: the compression ring that carries the corona.
S.annulus(CX, CZ, RB0, RB1, YC - BD, CEIL, up=False, n=192)
S.cyl(CX, CZ, RB0, YC - BD, YC, CEIL, outward=False, n=192)
S.cyl(CX, CZ, RB1, YC - BD, YC, CEIL, outward=True, n=192)
xin = X - FD
for z in ZK:
    dz = z - CZ
    spans = [(-xin, xin)]
    if abs(dz) < (RB0 + RB1) / 2:
        xe = math.sqrt(((RB0 + RB1) / 2) ** 2 - dz * dz)
        spans = [(-xin, -xe), (xe, xin)]
    for x0, x1 in spans:
        S.box(x0, x1, YC - BD, YC, z - BT / 2, z + BT / 2, CEIL, skip=("x0", "x1", "y1"))

# ---------------------------------------------------------------- the corona (spiral drop-wall)
R0, R1 = CO["radius"]
H0, H1 = CO["low"]
TH, N = CO["thickness"], CO["segments"]
A0, SWP = math.radians(CO["start"]), math.radians(CO["sweep"])
JD, LIP, JT = 0.06, 0.06, 0.14  # joint depth, bronze lip height, joint top above the lower edge
# R1: vertical stone ribs on the outer face - the hangers that carry the band from the ceiling.
RIB = CO["ribs"]
RE, RD = RIB["every"], RIB["depth"]
CG = RD + RIB["crownGap"]  # the crown slot clears the ribs



def cp(t, r, y):
    return (CX + r * math.sin(t), y, CZ + r * math.cos(t))


ring = []
for i in range(N + 1):
    u = i / N
    ring.append((A0 + SWP * u, R0 + (R1 - R0) * u, H0 + (H1 - H0) * u))
for i in range(N):
    (t0, r0, h0), (t1, r1, h1) = ring[i], ring[i + 1]
    tm = (t0 + t1) / 2
    inward = (-math.sin(tm), 0, -math.cos(tm))
    outward = (math.sin(tm), 0, math.cos(tm))
    # Bronze soffit and lip.
    S.poly([cp(t0, r0, h0), cp(t1, r1, h1), cp(t1, r1 + TH, h1), cp(t0, r0 + TH, h0)], BRONZE, (0, -1, 0))
    S.poly([cp(t0, r0, h0), cp(t1, r1, h1), cp(t1, r1, h1 + LIP), cp(t0, r0, h0 + LIP)], BRONZE, inward)
    # Concealed light joint.
    S.poly([cp(t0, r0, h0 + LIP), cp(t1, r1, h1 + LIP), cp(t1, r1 + JD, h1 + LIP), cp(t0, r0 + JD, h0 + LIP)], STONE, (0, 1, 0))
    S.poly([cp(t0, r0 + JD, h0 + LIP), cp(t1, r1 + JD, h1 + LIP), cp(t1, r1 + JD, h1 + JT), cp(t0, r0 + JD, h0 + JT)], DARK, inward)
    S.poly([cp(t0, r0, h0 + JT), cp(t1, r1, h1 + JT), cp(t1, r1 + JD, h1 + JT), cp(t0, r0 + JD, h0 + JT)], STONE, (0, -1, 0))
    L.poly([cp(t0, r0 + JD - 0.004, h0 + LIP + 0.012), cp(t1, r1 + JD - 0.004, h1 + LIP + 0.012),
            cp(t1, r1 + JD - 0.004, h1 + JT - 0.012), cp(t0, r0 + JD - 0.004, h0 + JT - 0.012)], JOINT, inward)
    # Inner face (catches the laylight) and outer face.
    S.poly([cp(t0, r0, h0 + JT), cp(t1, r1, h1 + JT), cp(t1, r1, YC), cp(t0, r0, YC)], CORONA, inward)
    S.poly([cp(t0, r0 + TH, h0), cp(t1, r1 + TH, h1), cp(t1, r1 + TH, YC), cp(t0, r0 + TH, YC)], CORONA, outward)
    if i % RE == RE // 2 and 0 < i < N - 1:
        # Rib: one segment wide, standing proud of the outer face from the lower edge to the ceiling.
        o0, o1 = r0 + TH + RD, r1 + TH + RD
        S.poly([cp(t0, o0, h0), cp(t1, o1, h1), cp(t1, o1, YC), cp(t0, o0, YC)], CORONA, outward)
        for t, r, h, sgn in ((t0, r0, h0, -1), (t1, r1, h1, 1)):
            side = (math.cos(t) * sgn, 0, -math.sin(t) * sgn)
            S.poly([cp(t, r + TH, h), cp(t, r + TH + RD, h), cp(t, r + TH + RD, YC), cp(t, r + TH, YC)], CORONA, side)
        S.poly([cp(t0, r0 + TH, h0), cp(t1, r1 + TH, h1), cp(t1, o1, h1), cp(t0, o0, h0)], BRONZE, (0, -1, 0))
    # Crown slot: a concealed ceiling light just outside the band (and its ribs), grazing the outer face.
    L.poly([cp(t0, r0 + TH + CG, YC - 0.006), cp(t1, r1 + TH + CG, YC - 0.006),
            cp(t1, r1 + TH + CG + 0.06, YC - 0.006), cp(t0, r0 + TH + CG + 0.06, YC - 0.006)], CROWN, (0, -1, 0))
    # R1: beside it, a daylight slot (roof light) - the band holds a faint halo while the hall sleeps.
    L.poly([cp(t0, r0 + TH + CG + 0.06, YC - 0.006), cp(t1, r1 + TH + CG + 0.06, YC - 0.006),
            cp(t1, r1 + TH + CG + 0.14, YC - 0.006), cp(t0, r0 + TH + CG + 0.14, YC - 0.006)], CROWND, (0, -1, 0))
for k, sign in ((0, -1), (N, 1)):
    t, r, h = ring[k]
    tangent = (math.cos(t) * sign, 0, -math.sin(t) * sign)
    S.poly([cp(t, r, h), cp(t, r + TH, h), cp(t, r + TH, YC), cp(t, r, YC)], CORONA, tangent)

# ---------------------------------------------------------------- the mouth (Eclipse -> hall)
MX, MY = G["mouth"]["x"], G["mouth"]["y"]
FX, FY, FZ = G["mouth"]["frame"]
ZM = ZF - FZ  # frame face
S.poly([(-X, 0, ZF), (-FX, 0, ZF), (-FX, FY, ZF), (-X, FY, ZF)], WALL, (0, 0, -1))
S.poly([(FX, 0, ZF), (X, 0, ZF), (X, FY, ZF), (FX, FY, ZF)], WALL, (0, 0, -1))
S.poly([(-X, FY, ZF), (X, FY, ZF), (X, YC, ZF), (-X, YC, ZF)], WALL, (0, 0, -1))
for s in (-1, 1):
    S.poly([(s * FX, 0, ZF), (s * FX, FY, ZF), (s * FX, FY, ZM), (s * FX, 0, ZM)], STONE, (s, 0, 0))
    S.poly([(s * FX, 0, ZM), (s * MX, 0, ZM), (s * MX, MY, ZM), (s * FX, MY, ZM)], STONE, (0, 0, -1))
    S.poly([(s * MX, 0, -14.08), (s * MX, MY, -14.08), (s * MX, MY, ZM), (s * MX, 0, ZM)], STONE, (-s, 0, 0))
    S.poly([(s * MX, 0, -14.0), (s * MX, MY, -14.0), (s * MX, MY, -14.08), (s * MX, 0, -14.08)], BRONZE, (-s, 0, 0))
S.poly([(-FX, FY, ZF), (FX, FY, ZF), (FX, FY, ZM), (-FX, FY, ZM)], STONE, (0, 1, 0))
S.poly([(-FX, MY, ZM), (FX, MY, ZM), (FX, FY, ZM), (-FX, FY, ZM)], STONE, (0, 0, -1))
S.poly([(-MX, MY, -14.08), (MX, MY, -14.08), (MX, MY, ZM), (-MX, MY, ZM)], STONE, (0, -1, 0))
S.poly([(-MX, MY, -14.0), (MX, MY, -14.0), (MX, MY, -14.08), (-MX, MY, -14.08)], BRONZE, (0, -1, 0))
S.poly([(-MX, 0, -14.0), (MX, 0, -14.0), (MX, 0, ZF), (-MX, 0, ZF)], FLOOR, (0, 1, 0))
# Bronze arris around the opening on the frame face.
for x0, x1, y0, y1 in ((-MX - 0.07, -MX, 0, MY + 0.07), (MX, MX + 0.07, 0, MY + 0.07), (-MX - 0.07, MX + 0.07, MY, MY + 0.07)):
    S.box(x0, x1, y0, y1, ZM - 0.012, ZM, BRONZE, skip=("z1",))

# ---------------------------------------------------------------- end wall and the Maker niche
NX, ND, NH = G["niche"]["x"], G["niche"]["depth"], G["niche"]["height"]
ZN = ZE - ND
S.poly([(-X, 0, ZE), (-NX, 0, ZE), (-NX, YC, ZE), (-X, YC, ZE)], WALL, (0, 0, 1))
S.poly([(NX, 0, ZE), (X, 0, ZE), (X, YC, ZE), (NX, YC, ZE)], WALL, (0, 0, 1))
S.poly([(-NX, NH, ZE), (NX, NH, ZE), (NX, YC, ZE), (-NX, YC, ZE)], WALL, (0, 0, 1))
for s in (-1, 1):
    S.poly([(s * NX, 0, ZE), (s * NX, NH, ZE), (s * NX, NH, ZN), (s * NX, 0, ZN)], STONE, (-s, 0, 0))
# R1: the niche head is a stone lip (hiding the electric wash) and, behind it, a recessed daylight
# laylight fed from a light well in the end wall's poche - constant daylight on the travertine, so
# the far end of the axis glows softly even while the hall's electric light sleeps.
NL, NW = G["niche"]["lip"], G["niche"]["well"]
ZL = ZE - NL
S.poly([(-NX, NH, ZE), (NX, NH, ZE), (NX, NH, ZL), (-NX, NH, ZL)], STONE, (0, -1, 0))
S.poly([(-NX, NH, ZL), (NX, NH, ZL), (NX, NH + NW, ZL), (-NX, NH + NW, ZL)], STONE, (0, 0, -1))
for s in (-1, 1):
    S.poly([(s * NX, NH, ZL), (s * NX, NH + NW, ZL), (s * NX, NH + NW, ZN), (s * NX, NH, ZN)], STONE, (-s, 0, 0))
L.poly([(-NX, NH + NW, ZL), (NX, NH + NW, ZL), (NX, NH + NW, ZN), (-NX, NH + NW, ZN)], NICHEL, (0, -1, 0))
S.poly([(-NX, 0, ZN), (NX, 0, ZN), (NX, NH + NW, ZN), (-NX, NH + NW, ZN)], TRAV, (0, 0, 1))
S.poly([(-NX, 0, ZE), (NX, 0, ZE), (NX, 0, ZN), (-NX, 0, ZN)], FLOOR, (0, 1, 0))
L.box(-NX + 0.1, NX - 0.1, NH - 0.04, NH - 0.01, ZE - 0.22, ZE - 0.12, WASH)

# ---------------------------------------------------------------- plinths
# Freight: layered rectangular tiers over a recessed oxide reveal.
S.box(-11.3, -2.9, 0, 0.32, -30.9, -23.1, DARK, skip=("y0",))
S.box(-10.6, -3.6, 0.32, 0.4, -30.2, -23.8, OXIDE, skip=("y0", "y1"))
S.box(-10.7, -3.5, 0.4, 0.7, -30.3, -23.7, STONE)
# Hospitality: ivory dais floating on a light joint.
HX, HZ = 7.0, -41.0
S.cyl(HX, HZ, 4.7, 0, 0.3, IVORY)
S.annulus(HX, HZ, 3.95, 4.7, 0.3, IVORY)
S.cyl(HX, HZ, 3.95, 0.3, 0.36, DARK)
S.annulus(HX, HZ, 3.95, 4.1, 0.36, IVORY, up=False)
S.cyl(HX, HZ, 4.1, 0.36, 0.66, IVORY)
S.cyl(HX, HZ, 4.1, 0.66, 0.7, BRONZE)
S.disk(HX, HZ, 4.1, 0.7, IVORY)
L.cyl(HX, HZ, 3.97, 0.312, 0.348, PLINTHL)
# Portal: a low basalt block on a cool line.
S.box(-11.0, -3.0, 0.08, 0.7, -54.0, -50.0, BASALT)
S.box(-10.85, -3.15, 0, 0.08, -53.85, -50.15, DARK, skip=("y0", "y1"))
for x0, x1, z0, z1 in ((-10.9, -3.1, -50.12, -50.1), (-10.9, -3.1, -53.9, -53.88), (-10.9, -10.88, -53.88, -50.12), (-3.12, -3.1, -53.88, -50.12)):
    L.box(x0, x1, 0.012, 0.05, z0, z1, COOL)

# ---------------------------------------------------------------- floor ring (inlay + light line)
FR, CLR = G["floorRing"]["radius"], G["floorRing"]["clear"]


def clear(x, z):
    def rect(x0, x1, z0, z1):
        dx = max(x0 - x, 0, x - x1)
        dz = max(z0 - z, 0, z - z1)
        return math.hypot(dx, dz)

    return min(rect(-11.3, -2.9, -30.9, -23.1), math.hypot(x - HX, z - HZ) - 4.7, rect(-11.0, -3.0, -54.0, -50.0)) > CLR


steps = 720
ok = [clear(CX + FR * math.sin(math.tau * i / steps), CZ + FR * math.cos(math.tau * i / steps)) for i in range(steps)]
for i in range(steps):
    if not (ok[i] and ok[(i + 1) % steps]):
        continue
    t0, t1 = math.tau * i / steps, math.tau * (i + 1) / steps
    for r0, r1, y, soup, mat in ((FR - 0.05, FR + 0.05, 0.002, S, BRONZE), (FR - 0.012, FR + 0.012, 0.004, L, RINGL)):
        soup.poly([(CX + r * math.sin(t), y, CZ + r * math.cos(t)) for r, t in ((r0, t0), (r0, t1), (r1, t1), (r1, t0))], mat, (0, 1, 0))
log("floor ring segments", sum(1 for i in range(steps) if ok[i] and ok[(i + 1) % steps]), "of", steps)

# ---------------------------------------------------------------- accent fixtures (lights baked, exhibits lit live)
spots = []
for a in G["accents"]:
    px, py, pz = a["position"]
    S.cyl(px, pz, 0.17, py, YC, BRONZE, n=24)
    L.disk(px, pz, 0.13, py - 0.004, LENS, up=False, n=24)
    ld = bpy.data.lights.new("SG_Accent_" + a["name"], "SPOT")
    ld.energy = a["power"]
    ld.color = G["runtime"]["accentColor"]
    ld.spot_size = math.radians(2 * a["angle"])
    ld.spot_blend = 0.55
    ld.shadow_soft_size = 0.12
    ob = bpy.data.objects.new(ld.name, ld)
    scene.collection.objects.link(ob)
    ob.location = P(a["position"])
    ob.rotation_euler = (Vector(P(a["target"])) - ob.location).to_track_quat("-Z", "Y").to_euler()
    spots.append(ob)

# ---------------------------------------------------------------- roof (exterior face only)
R.poly([(-X - 0.8, YR, -14.0), (X + 0.8, YR, -14.0), (X + 0.8, YR, ZE - 1.4), (-X - 0.8, YR, ZE - 1.4)], ROOF, (0, 1, 0))

static = S.build()
glow = L.build(smooth=0)
shell = R.build(smooth=0)

# ---------------------------------------------------------------- lightmap UVs
bpy.ops.object.select_all(action="DESELECT")
static.select_set(True)
bpy.context.view_layer.objects.active = static
static.data.uv_layers.new(name="lm")
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0.003, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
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
    scene.cycles.max_bounces = 6
    img = bpy.data.images.new("SG_Lightmap", LM, LM, alpha=False, float_buffer=True)
    img.colorspace_settings.name = "Non-Color"
    for m in static.data.materials:
        n = m.node_tree.nodes.new("ShaderNodeTexImage")
        n.name = "SG_BakeTarget"
        n.image = img
        m.node_tree.nodes.active = n
    sun = bpy.data.objects["LC_Sun"]
    bg = scene.world.node_tree.nodes["Background"]
    sky = bg.inputs["Strength"].default_value
    emit = emissive_inputs()
    stored = {id(i): i.default_value for _, i in emit}

    def set_emission(keep):
        for m, i in emit:
            i.default_value = stored[id(i)] if keep(m.name) else 0.0

    def bake(filt):
        bpy.ops.object.bake(type="DIFFUSE", pass_filter=filt, margin=max(4, LM // 128), use_clear=True, uv_layer="lm")
        a = np.empty(LM * LM * 4, np.float32)
        img.pixels.foreach_get(a)
        return a.reshape(LM, LM, 4)[:, :, :3].copy()

    sun.hide_render = True
    # Layer A: daylight - the laylight and the sky reaching in through the Eclipse.
    for o in spots:
        o.hide_render = True
    bg.inputs["Strength"].default_value = sky
    set_emission(lambda name: name in LAYER_A)
    a = bake({"DIRECT", "INDIRECT"})
    log("baked A daylight")
    # Layer B: the gallery's electric light - grazers, joints, wash, accents.
    for o in spots:
        o.hide_render = False
    bg.inputs["Strength"].default_value = 0.0
    set_emission(lambda name: name in LAYER_B)
    b = bake({"DIRECT", "INDIRECT"})
    log("baked B electric light")
    bg.inputs["Strength"].default_value = sky
    sun.hide_render = False
    set_emission(lambda name: True)

    def soften(im, sigma=1.5):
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
    LMC = G["lightmap"]
    assert LMC["daylightRange"] == CFG["lightmap"]["range"], "layer A must share the Light Court encoding"
    for name, data, rng in ((LMC["daylight"], a, LMC["daylightRange"]), (LMC["light"], b, LMC["lightRange"])):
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
        log("saved", name, "mean irradiance %.3f" % float(lit.mean()), "p99 %.3f" % float(np.percentile(lit, 99)),
            "clipped %.4f" % float((irr > rng).any(axis=2).mean()))
    for m in static.data.materials:
        m.node_tree.nodes.remove(m.node_tree.nodes["SG_BakeTarget"])

# ---------------------------------------------------------------- runtime asset and editable source
PUB.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action="DESELECT")
for o in (static, glow, shell):
    o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(PUB / "gallery.glb"),
    export_format="GLB",
    use_selection=True,
    export_cameras=False,
    export_lights=False,
    export_apply=True,
)
log("exported gallery.glb")
sg_scene = bpy.data.scenes.new("SG_ShadowGallery")
for o in (static, glow, shell, *spots):
    sg_scene.collection.objects.link(o)
bpy.data.libraries.write(str(SRC / "shadow-gallery.blend"), {sg_scene}, fake_user=True)
log("saved shadow-gallery.blend (Shadow Gallery datablocks only); protected scene not saved")
inventory = {o.name: {"vertices": len(o.data.vertices), "faces": len(o.data.polygons), "materials": [m.name for m in o.data.materials]}
             for o in (static, glow, shell)}
inventory["accents"] = [{"name": o.name, "energyW": o.data.energy, "spotSizeDeg": round(math.degrees(o.data.spot_size), 2)} for o in spots]
(SRC / "shadow-gallery-inventory.json").write_text(json.dumps(inventory, indent=2) + "\n")
