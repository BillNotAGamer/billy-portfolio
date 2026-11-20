"""Geometric Gallery-visibility through the passage doorway, independent of lighting.

blender -b --factory-startup --python docs/eclipse-r2/sightline_rays.py -- out=docs/eclipse-r2/verification/sightline-rays.json
Opens the protected Light Court scene read-only (never saved). For each approved exterior eye
(Arrival and Approach, desktop and portrait keys) it casts rays through a 120 x 60 grid on the
passage mouth (x -5.6..5.6, y 0..5.4 at z 4) and counts the share whose first hit lies in the
Gallery (z < -14), i.e. the share of the doorway that still shows the Gallery. Configurations:
original passage, R1, R2 option A, R2 option B, and option A with its gate zone ignored
(diagnostic: what the hall alone, without any gate, leaves visible).
"""
import bpy, json, pathlib, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree

R = pathlib.Path(__file__).resolve().parents[2]
ARGS = dict(a.split("=", 1) for a in (sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []))
OUT = R / ARGS.get("out", "docs/eclipse-r2/verification/sightline-rays.json")
J = json.loads((R / "assets-source/astra/journey.json").read_text())
EYES = {
    "desktop Arrival (p 0)": J["positions"][0],
    "portrait Arrival (p 0)": J["portrait"]["positions"][0],
    "desktop Courtyard Approach (p 0.13)": J["positions"][1],
    "portrait Courtyard Approach (p 0.13)": J["portrait"]["positions"][1],
}
CONFIGS = {
    "approved (no Eclipse)": None,
    "R1": "public/museum/eclipse/eclipse.glb",
    "R2 option A": "public/museum/eclipse/a/eclipse.glb",
    "R2 option B": "public/museum/eclipse/b/eclipse.glb",
    "diagnostic: hall without gate": "public/museum/eclipse/a/eclipse.glb#nogate",
}
B = lambda v: Vector((v[0], -v[2], v[1]))  # Three -> Blender


def polys(objs, skip_gate=False):
    deps = bpy.context.evaluated_depsgraph_get()
    V, F = [], []
    for o in objs:
        e = o.evaluated_get(deps)
        m = e.to_mesh()
        mw = e.matrix_world
        for f in m.polygons:
            pts = [mw @ m.vertices[i].co for i in f.vertices]
            c = sum(pts, Vector()) / len(pts)
            if skip_gate and -13.45 <= -c.y <= -12.35 and c.z > 0.03:
                continue  # gate wall, rebate, reveal (Three z = -Blender y)
            F.append(tuple(range(len(V), len(V) + len(pts))))
            V.extend(pts)
        e.to_mesh_clear()
    return V, F


bpy.ops.wm.open_mainfile(filepath=str(R / "assets-source/astra/light-court.blend"))
court = [o for o in bpy.context.scene.objects if o.type == "MESH" and not o.hide_render]
cV, cF = polys(court)
result = {"method": __doc__.strip().splitlines()[0], "grid": [120, 60], "configs": {}}
for label, src in CONFIGS.items():
    V, F = list(cV), list(cF)
    added = []
    if src:
        path, _, flag = src.partition("#")
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(R / path))
        added = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
        eV, eF = polys(added, skip_gate=flag == "nogate")
        off = len(V)
        V += eV
        F += [tuple(i + off for i in f) for f in eF]
    bvh = BVHTree.FromPolygons(V, F)
    row = {}
    for name, eye in EYES.items():
        o, hits, total = B(eye), 0, 0
        for i in range(120):
            for j in range(60):
                target = B((-5.6 + 11.2 * (i + 0.5) / 120, 5.4 * (j + 0.5) / 60, 4.0))
                d = (target - o).normalized()
                loc, n, idx, dist = bvh.ray_cast(o, d, 400)
                total += 1
                if loc is not None and -loc.y < -14.0:
                    hits += 1
        row[name] = round(hits / total, 4)
    result["configs"][label] = row
    for ob in added:
        bpy.data.objects.remove(ob, do_unlink=True)
    print(label, row, flush=True)
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(result, indent=2) + "\n")
