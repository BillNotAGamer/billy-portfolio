"""One documented assembly correction, not an alternate sculpture: glazing slots and seats."""
import bpy,bmesh,json,math
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
R=Path.cwd();E=R/'docs/phase-2a-s0-m0/evidence';O=R/'public/prototype-assets/arrival-m0'
assert not (R/'assets-source/arrival-m0/maquette-clearance.blend').exists()
bpy.ops.wm.open_mainfile(filepath=str(R/'assets-source/arrival-m0/maquette.blend'))
objects=list(bpy.data.collections['FOLIO_M0'].objects);collection=bpy.data.collections['FOLIO_M0'];scene=bpy.context.scene
def cv(p):return Vector((p[0],-p[2],p[1]))
# Extend the two intentional bearing seats to meet the oblique cheek.
for name,axis,threshold,delta in [('F1_lower_seat',2,2.65,.28),('F1_upper_seat',1,-1.40,-.4)]:
 ob=bpy.data.objects[name]
 for v in ob.data.vertices:
  if (v.co[axis]>threshold if axis==2 else v.co[axis]<threshold):v.co[axis]+=delta
 ob.data.update()
for pane in [o for o in objects if o['family']=='M2']:
 center=sum((v.co for v in pane.data.vertices),Vector())/len(pane.data.vertices)
 normal=max(pane.data.polygons,key=lambda p:p.area).normal.copy()
 cutter=pane.copy();cutter.data=pane.data.copy();collection.objects.link(cutter)
 for v in cutter.data.vertices:v.co+=normal*(.03 if (v.co-center).dot(normal)>0 else -.03)
 for ob in objects:
  if ob['family']=='M2':continue
  bpy.context.view_layer.objects.active=ob;mod=ob.modifiers.new('Resolved M2 clearance 30mm diagnostic','BOOLEAN');mod.operation='DIFFERENCE';mod.solver='EXACT';mod.object=cutter;bpy.ops.object.modifier_apply(modifier=mod.name)
 bpy.data.objects.remove(cutter,do_unlink=True)
def volume_mesh(mesh):
 bm=bmesh.new();bm.from_mesh(mesh);v=abs(bm.calc_volume(signed=True));bad=sum(not e.is_manifold for e in bm.edges);bm.free();return v,bad
# Exact evaluated solid-intersection volumes, broad-phase AABB first.
def bounds(ob):
 pts=[ob.matrix_world@Vector(v) for v in ob.bound_box];return [(min(p[i] for p in pts),max(p[i] for p in pts)) for i in range(3)]
bpy.context.view_layer.update();contacts=[]
for i,a in enumerate(objects):
 for b in objects[i+1:]:
  aa,bb=bounds(a),bounds(b)
  if any(min(aa[k][1],bb[k][1])-max(aa[k][0],bb[k][0])<.0001 for k in range(3)):continue
  temp=a.copy();temp.data=a.data.copy();collection.objects.link(temp);mod=temp.modifiers.new('Audit only','BOOLEAN');mod.operation='INTERSECT';mod.solver='EXACT';mod.object=b
  evaluated=temp.evaluated_get(bpy.context.evaluated_depsgraph_get());mesh=evaluated.to_mesh();v,_=volume_mesh(mesh);evaluated.to_mesh_clear();bpy.data.objects.remove(temp,do_unlink=True)
  if v>.00001:contacts.append({'a':a.name,'b':b.name,'volume':v,'glazing_conflict':a['family']=='M2' or b['family']=='M2','interpretation':'Review against intended support/ledger lap list; intersection alone is not structural certification.'})
# Rebuild outward normals after CSG and inspect manifold boundaries.
topology=[]
for ob in objects:
 bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(ob.data);bm.free();v,bad=volume_mesh(ob.data);topology.append({'name':ob.name,'family':ob['family'],'triangles':len(ob.data.polygons),'volume':v,'nonmanifold_edges':bad})
def ray_hits(a,b):
 a=cv(a);b=cv(b);out=[]
 for ob in objects:
  if ob['family']=='M2':continue
  hit,n,i,d=BVHTree.FromObject(ob,bpy.context.evaluated_depsgraph_get()).ray_cast(a,(b-a).normalized(),(b-a).length)
  if hit is not None:out.append({'object':ob.name,'distance':d})
 return out
initial=json.loads((E/'geometry.json').read_text());camera=Matrix.Rotation(.08,3,'Y')@Vector((-12.5,8,17))
for v in initial['voids']:
 v['hero_ray_hits_before_center']=ray_hits(camera,v['center_y_up']);v['hero_center_visible']=not v['hero_ray_hits_before_center']
 # Diagnostic 3x3 parallel ray fan through the stated pocket depth, no glass blockers.
 c=Vector(v['center_y_up']);rays=[]
 for dx in (-.15,0,.15):
  for dy in (-.15,0,.15):
   a=c+Vector((dx,dy,2));b=c+Vector((dx,dy,-v['approx_depth']/2));rays.append({'offset':[dx,dy],'hits':ray_hits(a,b)})
 v['depth_probe_rays']=rays
for c in initial['corridors']:
 # Five offset centerlines, radius0.3. Not continuous swept-volume certification.
 tests=[]
 for offset in [(0,0,0),(.3,0,0),(-.3,0,0),(0,.3,0),(0,-.3,0)]:
  points=[Vector(p)+Vector(offset) for p in c['control_points_y_up']];hits=[]
  for a,b in zip(points,points[1:]):hits+=ray_hits(a,b)
  tests.append({'offset':offset,'hits':hits})
 c['offset_clearance_tests']=tests;c['sampled_clearance_pass']=all(not t['hits'] for t in tests)
initial.update({'objects':topology,'contacts':contacts,'correction':'Two F1 bearing seats extended; all opaque solids receive pane-normal clearance cut. Original source/export retained. Hero rays now account for browser group rotation.','camera_native_y_up':list(camera)})
(E/'assembly-audit.json').write_text(json.dumps(initial,indent=2))
bpy.ops.object.select_all(action='DESELECT')
for ob in objects:ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(O/'maquette-clearance.glb'),export_format='GLB',use_selection=True,export_yup=True,export_normals=True)
palette={o:o.data.materials[0] for o in objects};black=bpy.data.materials.get('M0_silhouette')
for ob in objects:ob.data.materials[0]=black;ob.select_set(ob['family']!='M2')
bpy.ops.export_scene.gltf(filepath=str(O/'silhouette-clearance.glb'),export_format='GLB',use_selection=True,export_yup=True)
for ob in objects:ob.data.materials[0]=palette[ob]
scene.render.filepath=str(E/'new-review-render');bpy.ops.wm.save_as_mainfile(filepath=str(R/'assets-source/arrival-m0/maquette-clearance.blend'))
print('M0_CLEARANCE_COMPLETE',json.dumps({'contacts':contacts,'voids':[(v['id'],v['hero_center_visible']) for v in initial['voids']]}))
