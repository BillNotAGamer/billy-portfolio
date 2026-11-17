"""Repair the single coplanar CSG seam with a clean receiver solid; retain every earlier output."""
import bpy,bmesh,json,math
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
R=Path.cwd();E=R/'docs/phase-2a-s0-m0/evidence';O=R/'public/prototype-assets/arrival-m0'
assert not (R/'assets-source/arrival-m0/maquette-final.blend').exists()
bpy.ops.wm.open_mainfile(filepath=str(R/'assets-source/arrival-m0/maquette-resolved.blend'));scene=bpy.context.scene;collection=bpy.data.collections['FOLIO_M0']
ob=bpy.data.objects['M1_upper_seat'];material=ob.data.materials[0]
v=[(x,-z,y) for z in (-.35,1.35) for x,y in [(.55,4.15),(4.03,4.15),(4.03,4.45),(.55,4.45)]]
mesh=bpy.data.meshes.new('M1_clean_receiver');mesh.from_pydata(v,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);mesh.update();ob.data=mesh;mesh.materials.append(material)
for pane in [p for p in collection.objects if p['family']=='M2']:
 cutter=pane.copy();cutter.data=pane.data.copy();collection.objects.link(cutter);normal=max(cutter.data.polygons,key=lambda p:p.area).normal.copy();center=sum((v.co for v in cutter.data.vertices),Vector())/len(cutter.data.vertices)
 for vertex in cutter.data.vertices:vertex.co+=normal*(.03 if (vertex.co-center).dot(normal)>0 else -.03)
 bpy.context.view_layer.objects.active=ob;mod=ob.modifiers.new('Clean glazing rebate','BOOLEAN');mod.operation='DIFFERENCE';mod.solver='EXACT';mod.object=cutter;bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(cutter,do_unlink=True)
objects=list(collection.objects)
def vol(mesh):
 bm=bmesh.new();bm.from_mesh(mesh);value=abs(bm.calc_volume(signed=True));bad=sum(not e.is_manifold for e in bm.edges);bm.free();return value,bad
topology=[]
for o in objects:
 bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free();volume,bad=vol(o.data);topology.append({'name':o.name,'family':o['family'],'triangles':len(o.data.polygons),'nonmanifold_edges':bad,'volume':volume})
remaining=[]
for i,a in enumerate(objects):
 for b in objects[i+1:]:
  temp=a.copy();temp.data=a.data.copy();collection.objects.link(temp);mod=temp.modifiers.new('Final audit','BOOLEAN');mod.operation='INTERSECT';mod.solver='EXACT';mod.object=b;ev=temp.evaluated_get(bpy.context.evaluated_depsgraph_get());m=ev.to_mesh();volume,_=vol(m);ev.to_mesh_clear();bpy.data.objects.remove(temp,do_unlink=True)
  if volume>1e-5:remaining.append({'a':a.name,'b':b.name,'volume':volume})
audit=json.loads((E/'final-assembly-audit.json').read_text());audit.update({'objects':topology,'remaining_intersections_over_1e-5':remaining,'seam_fix':'Clean upper receiver ending X4.03; M1 return starts4.05, deliberate .02 reveal. No silhouette redesign.'})
def cv(p):return Vector((p[0],-p[2],p[1]))
def hits(a,b):
 a=cv(a);b=cv(b);out=[]
 for o in objects:
  if o['family']=='M2':continue
  hit,n,i,d=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()).ray_cast(a,(b-a).normalized(),(b-a).length)
  if hit is not None:out.append({'object':o.name,'distance':d})
 return out
for void in audit['voids']:
 void['hero_ray_hits_before_center']=hits(audit['camera_native_y_up'],void['center_y_up']);void['hero_center_visible']=not void['hero_ray_hits_before_center']
 c=Vector(void['center_y_up']);void['depth_probe_rays']=[{'offset':[x,y],'hits':hits(c+Vector((x,y,2)),c+Vector((x,y,-void['approx_depth']/2)))} for x in (-.15,0,.15) for y in (-.15,0,.15)]
for corridor in audit['corridors']:
 for test in corridor['offset_clearance_tests']:
  points=[Vector(p)+Vector(test['offset']) for p in corridor['control_points_y_up']];test['hits']=sum((hits(a,b) for a,b in zip(points,points[1:])),[])
 corridor['sampled_clearance_pass']=all(not t['hits'] for t in corridor['offset_clearance_tests'])
(E/'verified-assembly.json').write_text(json.dumps(audit,indent=2))
bpy.ops.object.select_all(action='DESELECT')
for o in objects:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(O/'maquette-final.glb'),export_format='GLB',use_selection=True,export_yup=True,export_normals=True)
palette={o:o.data.materials[0] for o in objects}
for o in objects:o.data.materials[0]=bpy.data.materials['M0_silhouette'];o.select_set(o['family']!='M2')
bpy.ops.export_scene.gltf(filepath=str(O/'silhouette-final.glb'),export_format='GLB',use_selection=True,export_yup=True)
for o in objects:o.data.materials[0]=palette[o]
scene.render.filepath=str(E/'new-final-render');bpy.ops.wm.save_as_mainfile(filepath=str(R/'assets-source/arrival-m0/maquette-final.blend'))
cam=scene.camera
for name,pos,target,scale in [('final-plan',(0,20,0),(0,0,0),15),('final-elevation',(0,4,22),(0,4,0),14),('final-side',(20,4,0),(0,4,0),12),('void-V1',(-8,5,12),(1.7,3.5,1.8),5),('void-V2',(-6,4,9),(1.8,3.25,-.3),4),('void-V3',(10,4,7),(4.6,3.35,-1.1),4)]:
 cam.location=cv(pos);cam.rotation_euler=(cv(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=scale;scene.render.resolution_x=800;scene.render.resolution_y=800;scene.render.filepath=str(E/(name+'.png'));bpy.ops.render.render(write_still=True)
print('M0_VERIFIED',json.dumps({'remaining':remaining,'topology_failures':[r for r in topology if r['nonmanifold_edges']]}))
