"""Reopen the final diagnostic and independently verify the exact P1 asset data."""
import bpy,json,hashlib
from pathlib import Path
ROOT=Path.cwd(); EVID=ROOT/'docs/phase-2a-s0-ld1/evidence'
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets-source/arrival-ld1/lookdev-studio.blend'))
original=json.loads((EVID/'lookdev-setup.json').read_text())['geometry_before']; actual={}
for ob in bpy.data.collections['P1_LOCKED_HERO_GEOMETRY'].objects:
    data={'matrix':list(v for row in ob.matrix_world for v in row),'vertices':[list(v.co) for v in ob.data.vertices], 'faces':[list(p.vertices) for p in ob.data.polygons], 'uv':[[list(v.uv) for v in layer.data] for layer in ob.data.uv_layers], 'corner_normals':[list(n.vector) for n in ob.data.corner_normals]}
    actual[ob.name]={'sha256':hashlib.sha256(json.dumps(data,sort_keys=True).encode()).hexdigest(),'vertices':len(ob.data.vertices),'triangles':len(ob.data.polygons),'materials':[m.name for m in ob.data.materials]}
assert actual==original
result={'project_loads':True,'blender':bpy.app.version_string,'asset_meshes':len(actual),'asset_triangles':sum(v['triangles'] for v in actual.values()),'exact_position_topology_normal_uv_matrix_material_assignment_match':True,'additional_environment_meshes':[{'name':o.name,'vertices':len(o.data.vertices),'polygons':len(o.data.polygons)} for o in bpy.context.scene.objects if o.type=='MESH' and o.name not in actual],'fingerprints':actual,'device_note':'First beauty explicitly selected OptiX. Studio scene requested GPU, but backend preferences were not re-enumerated in the second process; exact studio backend NOT VERIFIED. No renderer-speed comparison is claimed.'}
(EVID/'scene-reload-verification.json').write_text(json.dumps(result,indent=2));print(json.dumps({k:v for k,v in result.items() if k!='fingerprints'},indent=2))
