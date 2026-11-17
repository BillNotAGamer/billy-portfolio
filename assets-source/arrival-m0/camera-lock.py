"""Save review camera in a separate editable native source; no asset/export change."""
import bpy,json,hashlib,math
from pathlib import Path
from mathutils import Vector,Matrix
R=Path.cwd();out=R/'assets-source/arrival-m0/maquette-review.blend';assert not out.exists()
bpy.ops.wm.open_mainfile(filepath=str(R/'assets-source/arrival-m0/maquette-final.blend'))
def fingerprint():
 return hashlib.sha256(json.dumps({o.name:{'v':[list(v.co) for v in o.data.vertices],'p':[list(p.vertices) for p in o.data.polygons],'matrix':[list(r) for r in o.matrix_world]} for o in bpy.data.collections['FOLIO_M0'].objects},sort_keys=True).encode()).hexdigest()
before=fingerprint();scene=bpy.context.scene;cam=scene.camera
def cv(p):return Vector((p[0],-p[2],p[1]))
rotation=Matrix.Rotation(.08,3,'Z');cam.location=rotation@cv((-12.5,8,17));target=rotation@cv((0,3.5,0));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='PERSP';cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=24;cam.data.lens=24/(2*math.tan(math.radians(15))*992/927);cam.data.shift_x=-.3757159114;cam.data.shift_y=-.00252057868
scene.render.resolution_x=1586;scene.render.resolution_y=992;scene.render.filepath=str(R/'docs/phase-2a-s0-m0/evidence/choose-new-review-output');assert fingerprint()==before
bpy.ops.wm.save_as_mainfile(filepath=str(out))
bpy.ops.wm.open_mainfile(filepath=str(out));assert fingerprint()==before
scene=bpy.context.scene;cam=scene.camera
(R/'docs/phase-2a-s0-m0/NATIVE_RELOAD.json').write_text(json.dumps({'source':str(out.relative_to(R)),'geometry_sha256':before,'geometry_preserved':True,'reload':True,'projection':'P1 canvas927 high at y30 in992 frame; inverse group rotation in camera; no asset transform change','lens_mm':scene.camera.data.lens,'shift':[cam.data.shift_x,cam.data.shift_y]},indent=2))
print('M0_NATIVE_REVIEW_VERIFIED')
