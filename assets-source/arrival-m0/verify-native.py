import bpy,json,hashlib
from pathlib import Path
R=Path.cwd();records=[]
for name in ('maquette-final.blend','maquette-review.blend'):
 bpy.ops.wm.open_mainfile(filepath=str(R/'assets-source/arrival-m0'/name));parts=bpy.data.collections['FOLIO_M0'].objects
 raw=json.dumps({o.name:{'v':[list(v.co) for v in o.data.vertices],'p':[list(p.vertices) for p in o.data.polygons],'matrix':[list(r) for r in o.matrix_world]} for o in parts},sort_keys=True).encode();records.append({'file':name,'geometry_sha256':hashlib.sha256(raw).hexdigest(),'mesh_count':len(parts)})
assert records[0]['geometry_sha256']==records[1]['geometry_sha256']
cam=bpy.context.scene.camera
(R/'docs/phase-2a-s0-m0/NATIVE_RELOAD.json').write_text(json.dumps({'records':records,'geometry_preserved':True,'reload':True,'camera_blender':list(cam.location),'lens_mm':cam.data.lens,'shift':[cam.data.shift_x,cam.data.shift_y]},indent=2));print('M0_RELOAD_PASS')
