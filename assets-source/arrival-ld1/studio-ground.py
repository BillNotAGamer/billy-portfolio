"""One bounded staging correction: replace the diagnostic finite floor with a cove.
No asset mesh, transform or material changes; lights/camera/color settings retained.
"""
import bpy,math,json,time,hashlib
from pathlib import Path
from mathutils import Vector
ROOT=Path.cwd();OUT=ROOT/'assets-source/arrival-ld1';EVID=ROOT/'docs/phase-2a-s0-ld1/evidence'
assert not (OUT/'lookdev-studio.blend').exists(),'Preserve prior studio scene'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'lookdev.blend'))
scene=bpy.context.scene;assets=list(bpy.data.collections['P1_LOCKED_HERO_GEOMETRY'].objects)
def fingerprint():
    records={}
    for ob in assets:
        data={'matrix':list(v for row in ob.matrix_world for v in row),'vertices':[list(v.co) for v in ob.data.vertices], 'faces':[list(p.vertices) for p in ob.data.polygons], 'uv':[[list(v.uv) for v in layer.data] for layer in ob.data.uv_layers], 'corner_normals':[list(n.vector) for n in ob.data.corner_normals]}
        records[ob.name]={'sha256':hashlib.sha256(json.dumps(data,sort_keys=True).encode()).hexdigest(),'vertices':len(ob.data.vertices),'triangles':len(ob.data.polygons),'materials':[m.name for m in ob.data.materials]}
    return records
original=json.loads((EVID/'lookdev-setup.json').read_text())
assert fingerprint()==original['geometry_before']
old=bpy.data.objects['LD1_DIAGNOSTIC_GROUND_ONLY'];mat=old.data.materials[0];bpy.data.objects.remove(old,do_unlink=True)
section=[(0,35),(0,-5)]+[(4*(1-math.cos(i*math.pi/48)),-5-4*math.sin(i*math.pi/48)) for i in range(1,25)]+[(18,-9)]
verts=[(x,-z,y-.025) for x in (-35,35) for y,z in section];n=len(section)
faces=[(i,i+1,i+1+n,i+n) for i in range(n-1)]
mesh=bpy.data.meshes.new('LD1_studio_cove_mesh');mesh.from_pydata(verts,[],faces);mesh.update()
cove=bpy.data.objects.new('LD1_DIAGNOSTIC_STUDIO_COVE',mesh);scene.collection.objects.link(cove);mesh.materials.append(mat)
bpy.ops.object.select_all(action='DESELECT');cove.select_set(True);bpy.context.view_layer.objects.active=cove
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
for p in mesh.polygons:p.use_smooth=True
assert fingerprint()==original['geometry_before']
# Record actual defaults, including RGBA arrays that the first export omitted.
def value(v):
    if isinstance(v,(float,int,bool,str)):return v
    try:return list(v)
    except TypeError:return str(type(v).__name__)
materials=[]
for m in sorted(set(mat for ob in assets for mat in ob.data.materials),key=lambda m:m.name):
    materials.append({'name':m.name,'nodes':[{'name':node.name,'type':node.bl_idname,'image':node.image.name if node.type=='TEX_IMAGE' and node.image else None,'image_size':list(node.image.size) if node.type=='TEX_IMAGE' and node.image else None,'inputs':{i.name:value(i.default_value) for i in node.inputs if hasattr(i,'default_value')}} for node in m.node_tree.nodes],'links':[{'from':l.from_node.name,'output':l.from_socket.name,'to':l.to_node.name,'input':l.to_socket.name} for l in m.node_tree.links]})
settings={'source':'assets-source/arrival-ld1/lookdev.blend','change':'Finite floor replaced by one54-vertex/26-quad seamless studio cove. Asset, materials, camera, three lights, world and color settings unchanged.','cove_vertices':len(verts),'cove_quads':len(faces),'geometry_before':original['geometry_before'],'geometry_after':fingerprint(),'geometry_unchanged':True,'materials':materials,'camera':{'matrix':[list(r) for r in scene.camera.matrix_world],'lens':scene.camera.data.lens,'shift':[scene.camera.data.shift_x,scene.camera.data.shift_y]},'lights':original['lights'],'display':original['display'],'samples':scene.cycles.samples}
(EVID/'studio-setup.json').write_text(json.dumps(settings,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'lookdev-studio.blend'))
started=time.perf_counter();scene.render.filepath=str(EVID/'cycles-studio-beauty.png');bpy.ops.render.render(write_still=True);elapsed=time.perf_counter()-started
scene.render.image_settings.file_format='OPEN_EXR';scene.render.image_settings.color_depth='16';bpy.data.images['Render Result'].save_render(filepath=str(OUT/'cycles-studio-linear.exr'),scene=scene)
(EVID/'studio-render-receipt.json').write_text(json.dumps({'completed':True,'seconds':elapsed,'engine':'CYCLES','device':scene.cycles.device,'geometry_unchanged_after_render':fingerprint()==original['geometry_before']},indent=2))
print('LD1_STUDIO_COMPLETE',elapsed)
