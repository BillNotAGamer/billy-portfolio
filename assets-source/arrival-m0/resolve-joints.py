"""Finish the same assembly audit: explicit receiver rebates and a glazing stop joint.
No silhouette redesign. Previous source/exports and the first interference audit retained.
"""
import bpy,bmesh,json
from pathlib import Path
from mathutils import Vector
R=Path.cwd();E=R/'docs/phase-2a-s0-m0/evidence';O=R/'public/prototype-assets/arrival-m0'
assert not (R/'assets-source/arrival-m0/maquette-resolved.blend').exists()
bpy.ops.wm.open_mainfile(filepath=str(R/'assets-source/arrival-m0/maquette-clearance.blend'))
collection=bpy.data.collections['FOLIO_M0'];objects=list(collection.objects);audit=json.loads((E/'assembly-audit.json').read_text());resolutions=[]
for pair in audit['contacts']:
 a=bpy.data.objects[pair['a']];b=bpy.data.objects[pair['b']];cutter=a;temporary=False
 if pair['glazing_conflict']:
  cutter=a.copy();cutter.data=a.data.copy();collection.objects.link(cutter);temporary=True
  center=sum((v.co for v in cutter.data.vertices),Vector())/len(cutter.data.vertices);normal=max(cutter.data.polygons,key=lambda p:p.area).normal.copy()
  for v in cutter.data.vertices:v.co+=normal*(.025 if (v.co-center).dot(normal)>0 else -.025)
 bpy.context.view_layer.objects.active=b;mod=b.modifiers.new('Explicit receiver rebate','BOOLEAN');mod.operation='DIFFERENCE';mod.solver='EXACT';mod.object=cutter;bpy.ops.object.modifier_apply(modifier=mod.name)
 if temporary:bpy.data.objects.remove(cutter,do_unlink=True)
 resolutions.append({'receiver':b.name,'bearing_or_clearance_source':a.name,'resolution':'25mm glazing stop gap' if temporary else 'Receiver recessed to source surface; intentional bearing, no solid overlap'})
def vol(mesh):
 bm=bmesh.new();bm.from_mesh(mesh);v=abs(bm.calc_volume(signed=True));bad=sum(not e.is_manifold for e in bm.edges);bm.free();return v,bad
remaining=[]
for i,a in enumerate(objects):
 for b in objects[i+1:]:
  temp=a.copy();temp.data=a.data.copy();collection.objects.link(temp);mod=temp.modifiers.new('Audit intersection','BOOLEAN');mod.operation='INTERSECT';mod.solver='EXACT';mod.object=b
  ev=temp.evaluated_get(bpy.context.evaluated_depsgraph_get());m=ev.to_mesh();v,_=vol(m);ev.to_mesh_clear();bpy.data.objects.remove(temp,do_unlink=True)
  if v>.00001:remaining.append({'a':a.name,'b':b.name,'volume':v})
topology=[]
for ob in objects:
 bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(ob.data);bm.free();v,bad=vol(ob.data);topology.append({'name':ob.name,'family':ob['family'],'triangles':len(ob.data.polygons),'volume':v,'nonmanifold_edges':bad})
audit.update({'objects':topology,'receiver_resolutions':resolutions,'remaining_intersections_over_1e-5':remaining,'note':'Numerical CSG volume audit, not structural certification. View/void rays from clearance source remain conservative: rebates only remove material.'})
(E/'final-assembly-audit.json').write_text(json.dumps(audit,indent=2))
bpy.ops.object.select_all(action='DESELECT')
for ob in objects:ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(O/'maquette-resolved.glb'),export_format='GLB',use_selection=True,export_yup=True,export_normals=True)
palette={o:o.data.materials[0] for o in objects}
black=bpy.data.materials.get('M0_silhouette') or bpy.data.materials.new('M0_silhouette');black.use_nodes=True;black.use_fake_user=True
bs=black.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(0,0,0,1);bs.inputs['Roughness'].default_value=1;bs.inputs['Specular IOR Level'].default_value=0
for ob in objects:ob.data.materials[0]=bpy.data.materials['M0_silhouette'];ob.select_set(ob['family']!='M2')
bpy.ops.export_scene.gltf(filepath=str(O/'silhouette-resolved.glb'),export_format='GLB',use_selection=True,export_yup=True)
for ob in objects:ob.data.materials[0]=palette[ob]
bpy.context.scene.render.filepath=str(E/'new-resolved-review');bpy.ops.wm.save_as_mainfile(filepath=str(R/'assets-source/arrival-m0/maquette-resolved.blend'))
print('M0_RESOLVED',json.dumps({'remaining':remaining,'topology_failures':[r for r in topology if r['nonmanifold_edges']]}))
