"""Camera / geometry clearance for THE LIGHT COURT (default) or any museum blend.

Run from the worktree root:
  blender -b --factory-startup --python docs/astra/verify_geometry.py -- [scene=assets-source/astra/light-court.blend] [out=docs/astra/verification/light-court-geometry-camera.json]

The camera is sampled exactly as components/astra/scene.ts poses it: per-interval smoothstep
between journey keys, the portrait opening keys and per-key FOVs for narrow viewports, and the
desktop off-axis view offset. For every sample it measures:
  - architecture clearance: nearest non-ground, non-foliage surface to the camera centre and the
    four near-plane corners (near = 0.1 m), with the nearest element named;
  - ground clearance (eye height above the floor surfaces);
  - foliage clearance (leaf cards and branches), reported separately;
  - path collisions: the straight segment between successive samples intersecting any surface;
  - view occlusion: the first surface on the ray from the camera to its look target. Occlusion is
    information, not failure: a camera looking through a passage at a wall is intended.
It does not prove a swept-volume or full-frustum clearance.
"""

import bpy, json, math, pathlib, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree

R = pathlib.Path(__file__).resolve().parents[2]
ARGS = dict(a.split("=", 1) for a in (sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []))
SCENE = R / ARGS.get("scene", "assets-source/astra/light-court.blend")
OUT = R / ARGS.get("out", "docs/astra/verification/light-court-geometry-camera.json")
MIN_ARCH = float(ARGS.get("min_arch", "1.0"))  # metres from camera centre/near-plane corners to architecture
MIN_EYE = float(ARGS.get("min_eye", "1.4"))  # metres above the floor
SAMPLES = int(ARGS.get("samples", "801"))
NEAR = float(ARGS.get("near", "0.1"))  # runtime camera near plane is 0.3
EXTRA = [R / e for e in ARGS.get("extra", "").split(",") if e]  # extra GLBs placed into the scene (read only)

DROP = tuple(d for d in ARGS.get("drop", "").split(",") if d)  # object-name prefixes removed at runtime

bpy.ops.wm.open_mainfile(filepath=str(SCENE))
for o in [o for o in bpy.data.objects if DROP and o.name.startswith(DROP)]:  # e.g. the legacy gallery
    bpy.data.objects.remove(o, do_unlink=True)
for glb in EXTRA:  # e.g. the Eclipse room; the opened blend is never saved
    bpy.ops.import_scene.gltf(filepath=str(glb))
J = json.loads((R / "assets-source/astra/journey.json").read_text())
LEGACY = ARGS.get("legacy_portrait") == "1"
if LEGACY:
    J = json.loads((R / ARGS.get("journey", "assets-source/astra/journey.json")).read_text())
PORTRAIT = None if LEGACY else J.get("portrait")


def T(v):  # Three (x, y, z) -> Blender
    return Vector((v[0], -v[2], v[1]))


def three(v):  # Blender -> Three
    return (round(v.x, 2), round(v.z, 2), round(-v.y, 2))


# Named architectural zones, Three coordinates, from author_light_court.py.
ZONES = [
    ("bridge", (-10.2, 5.8), (5.3, 9.8), (-1.9, 4.9)),
    ("passage (walls, ceiling, fins)", (-6.6, 6.6), (0.0, 5.4), (-14.1, -1.9)),
    ("passage pier (west)", (-9.6, -5.5), (0.0, 5.5), (-2.1, 4.1)),
    ("oxide wall", (5.5, 10.6), (0.0, 10.3), (-2.1, 3.5)),
    ("West Stone monolith", (-19.8, -9.5), (0.0, 18.7), (-4.1, 8.5)),
    ("upper mass behind bridge", (-19.6, 6.6), (5.3, 18.7), (-14.1, -3.9)),
    ("wing root", (6.4, 20.2), (0.0, 14.8), (-14.1, 3.1)),
    ("gallery and interior chapters", (-21.0, 21.0), (-1.0, 16.0), (-80.0, -13.5)),
    ("prow fin", (15.5, 24.5), (0.0, 32.0), (25.0, 35.0)),
    ("Mineral Wing / canopy / soffit / glazing", (-1.0, 32.0), (0.0, 45.0), (-14.1, 45.0)),
    ("planter", (-1.0, 13.0), (0.0, 1.6), (29.0, 43.0)),
    ("plinth and terrace", (-110.0, -12.0), (0.0, 3.3), (-31.0, 63.0)),
]
if DROP:  # Shadow Gallery (assets-source/shadow-gallery/shadow-gallery.json); first match wins
    i = [z[0] for z in ZONES].index("gallery and interior chapters")
    ZONES[i:i] = [
        ("Shadow Gallery mouth frame", (-7.5, 7.5), (0.0, 6.7), (-15.9, -13.9)),
        ("Shadow Gallery corona and ring beam", (-11.4, 11.4), (7.5, 13.7), (-52.4, -29.6)),
        ("Shadow Gallery plinths", (-11.4, 11.8), (0.0, 0.75), (-54.3, -23.0)),
    ]
if EXTRA:  # Eclipse room inside the passage shell (assets-source/eclipse/eclipse-r1.json)
    ZONES[1:1] = [
        ("Eclipse gate (circular aperture, oxide reveal)", (-5.7, 5.7), (0.0, 4.9), (-13.45, -12.35)),
        ("Eclipse hall (fluted walls, soffit, cove, fold)", (-5.7, 5.7), (0.0, 4.9), (-12.35, -4.75)),
        ("Eclipse threshold (linings, lintel, light seam)", (-5.7, 5.7), (0.0, 4.9), (-4.75, -2.25)),
    ]


def zone(p):
    x, y, z = three(p)
    for name, (x0, x1), (y0, y1), (z0, z1) in ZONES:
        if x0 <= x <= x1 and y0 <= y <= y1 and z0 <= z <= z1:
            return name
    return "court furniture / other"


deps = bpy.context.evaluated_depsgraph_get()
sets = {"arch": ([], [], []), "ground": ([], [], []), "foliage": ([], [], []), "all": ([], [], [])}
meshes = []
for o in bpy.context.scene.objects:
    if o.type != "MESH" or o.hide_render:
        continue
    e = o.evaluated_get(deps)
    m = e.to_mesh()
    mw = e.matrix_world
    nm = mw.to_3x3().inverted().transposed()
    vs = [mw @ v.co for v in m.vertices]
    folia = o.name in ("LC_Foliage", "LC_Wood", "LC_Grasses")
    meshes.append({"name": o.name, "faces": len(m.polygons)})
    for f in m.polygons:
        pts = [vs[i] for i in f.vertices]
        c = sum(pts, Vector()) / len(pts)
        n = (nm @ f.normal).normalized()
        kind = "foliage" if folia else ("ground" if n.z > 0.9 and c.z < 2.0 else "arch")
        for key in (kind, "all"):
            V, F, O = sets[key]
            off = len(V)
            V.extend(pts)
            F.append(tuple(range(off, off + len(pts))))
            O.append(o.name)
    e.to_mesh_clear()
bvh = {k: BVHTree.FromPolygons(v[0], v[1]) for k, v in sets.items()}
owner = {k: v[2] for k, v in sets.items()}


def pose(p, portrait):
    stops = J["stops"]
    k = 0
    while k < len(stops) - 2 and p > stops[k + 1]:
        k += 1
    t = min(max((p - stops[k]) / (stops[k + 1] - stops[k]), 0.0), 1.0)
    t = t * t * (3 - 2 * t)

    def key(name, i):
        own = PORTRAIT[name] if portrait and PORTRAIT else []
        return Vector(own[i] if i < len(own) else J[name][i])

    pos = key("positions", k).lerp(key("positions", k + 1), t)
    look = key("targets", k).lerp(key("targets", k + 1), t)
    if portrait and LEGACY:  # caf3132 runtime: additive offsets fading out by p = 0.25, fov 58
        w = max(0.0, 1 - p / 0.25)
        pos += Vector((5 * w, 0, 12 * w))
        look += Vector((-3 * w, 3 * w, 0))
        return pos, look, 58.0
    if portrait and PORTRAIT:
        fovs = PORTRAIT.get("fovs", [])
        f = lambda i: fovs[i] if i < len(fovs) else PORTRAIT["fov"]
        fov = f(k) + (f(k + 1) - f(k)) * t
    else:
        fov = 48.0
    return pos, look, fov


PROFILES = [
    ("desktop 1440x900", False, 1440 / 900, -0.32),
    ("portrait 390x844", True, 390 / 844, 0.0),
    ("portrait 360x800", True, 360 / 800, 0.0),
]
report = {
    "scene": SCENE.relative_to(R).as_posix(),
    "journey": "assets-source/astra/journey.json",
    "method": __doc__.strip().splitlines()[0],
    "samplesPerProfile": SAMPLES,
    "near": NEAR,
    "extra": [e.relative_to(R).as_posix() for e in EXTRA],
    "thresholds": {"architectureClearance": MIN_ARCH, "eyeHeight": MIN_EYE},
    "profiles": [],
}
ok = True
for label, portrait, aspect, shift in PROFILES:
    worst = {"arch": (1e9, None), "foliage": (1e9, None), "ground": (1e9, None)}
    collisions, occlusion, below, last, series = [], {}, [], None, []
    for j in range(SAMPLES):
        p = j / (SAMPLES - 1)
        pos3, look3, fov = pose(p, portrait)
        pos, look = T(pos3), T(look3)
        f = (look - pos).normalized()
        right = f.cross(Vector((0, 0, 1))).normalized()
        up = right.cross(f)
        h = NEAR * math.tan(math.radians(fov) / 2)
        w = h * aspect
        centre = pos + f * NEAR + right * (shift * w)
        probes = [pos] + [centre + right * x * w + up * y * h for x in (-1, 1) for y in (-1, 1)]
        if j % 8 == 0:
            near = min(bvh["arch"].find_nearest(v)[3] for v in probes)
            series.append([round(p, 4), [round(c, 2) for c in pos3], round(near, 2)])
        for kind in worst:
            for v in probes:
                hit = bvh[kind].find_nearest(v)
                if hit[0] is not None and hit[3] < worst[kind][0]:
                    worst[kind] = (hit[3], {"p": round(p, 4), "camera": list(pos3), "element": zone(hit[0]) if kind == "arch" else owner[kind][hit[2]], "point": three(hit[0])})
        g = bvh["ground"].ray_cast(pos, Vector((0, 0, -1)), 50)
        if g[0] is not None and g[3] < MIN_EYE:
            below.append({"p": round(p, 4), "eyeHeight": round(g[3], 3)})
        if last is not None and (pos - last).length > 1e-8:
            d = pos - last
            hit = bvh["all"].ray_cast(last, d.normalized(), d.length)
            if hit[0] is not None:
                collisions.append({"p": round(p, 4), "element": zone(hit[0]), "object": owner["all"][hit[2]]})
        last = pos
        dist = (look - pos).length
        hit = bvh["all"].ray_cast(pos, f, dist)
        if hit[0] is not None and j % 20 == 0:
            name = zone(hit[0]) if owner["all"][hit[2]] not in ("LC_Foliage", "LC_Wood") else "foliage"
            occlusion.setdefault(name, []).append(round(p, 3))
    arch = worst["arch"][0]
    passed = arch >= MIN_ARCH and not collisions and not below
    ok &= passed
    report["profiles"].append(
        {
            "profile": label,
            "pass": passed,
            "architectureClearance": round(arch, 3),
            "architectureClosest": worst["arch"][1],
            "foliageClearance": round(worst["foliage"][0], 3),
            "foliageClosest": worst["foliage"][1],
            "minimumEyeHeight": round(worst["ground"][0], 3),
            "eyeHeightBelowThreshold": below[:10],
            "pathCollisions": collisions,
            "viewOcclusionByElement (sampled every 20th, informational)": occlusion,
            "series [p, camera, architectureClearance] every 8th sample": series,
        }
    )
report["pass"] = ok
report["evaluatedMeshes"] = meshes
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(report, indent=2))
print(json.dumps({k: v for k, v in report.items() if k != "evaluatedMeshes"}, indent=2))
print("GEOMETRY_PASS" if ok else "GEOMETRY_FAIL")
