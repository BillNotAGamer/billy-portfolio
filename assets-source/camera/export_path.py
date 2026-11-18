"""Export editable reference curves; never overwrite sources or reviewed outputs.
Blender --background <source.blend> --python export_path.py -- lab1|lab2 <NEW.json>
Original Billy LAB1/LAB2 Bezier/arc-length workflow, extracted in RC1.
"""
import bpy
import json
import sys
from pathlib import Path
from mathutils import Vector
profile, destination = sys.argv[sys.argv.index("--") + 1:]
assert profile in ("lab1", "lab2")
out = Path(destination)
assert not out.exists(), "Choose a new output; preserve existing exports"
names = {"position": "LAB1_camera_open", "target": "LAB1_look_target"} if profile == "lab1" else {
    "position": "LAB2_DESKTOP", "target": "LAB2_LOOK", "mobile": "LAB2_MOBILE", "mobileTarget": "LAB2_MOBILE_LOOK"}
def sample(name, t):
    obj = bpy.data.objects[name]
    points = obj.data.splines[0].bezier_points
    assert len(points) >= 2 and not obj.data.splines[0].use_cyclic_u
    q = t * (len(points) - 1)
    i = min(int(q), len(points) - 2)
    u = q - i
    a, b = points[i:i + 2]
    v = obj.matrix_world @ (a.co*(1-u)**3 + a.handle_right*3*(1-u)**2*u + b.handle_left*3*(1-u)*u*u + b.co*u**3)
    return [v.x, v.z, -v.y]
count = 240 if profile == "lab1" else 320
rows = [dict(t=i/count, **{key: sample(name, i/count) for key, name in names.items()}) for i in range(count + 1)]
beats = [0, 1] if profile == "lab1" else [0, .22, .48, .70, 1]
step = count // (len(beats) - 1)
for beat in range(len(beats) - 1):
    start = beat * step
    distances = [0.]
    for a, b in zip(rows[start:start+step], rows[start+1:start+step+1]):
        distances.append(distances[-1] + (Vector(a["position"]) - Vector(b["position"])).length)
    assert distances[-1] > 0
    for j, distance in enumerate(distances):
        rows[start+j]["progress"] = beats[beat] + (beats[beat+1]-beats[beat])*distance/distances[-1]
out.parent.mkdir(parents=True, exist_ok=True)
with out.open("x", encoding="utf8") as f:
    json.dump(dict(version=1, open=True, coordinates="Three Y-up (Blender.x, Blender.z, -Blender.y)", beats=beats, samples=rows), f, indent=2)
print(json.dumps({"profile": profile, "samples": len(rows), "output": str(out), "blender": bpy.app.version_string, "objects": list(names.values())}))
