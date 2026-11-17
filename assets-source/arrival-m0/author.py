"""M0 single neutral architectural maquette. Original 3D coordinates, not SVG extrusion."""
import bpy,math,json,bmesh
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
R=Path.cwd();S=R/'assets-source/arrival-m0';O=R/'public/prototype-assets/arrival-m0';E=R/'docs/phase-2a-s0-m0/evidence'
assert not (S/'maquette.blend').exists(),'Preserve existing M0 output'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24
collection=bpy.data.collections.new('FOLIO_M0');scene.collection.children.link(collection)
def cv(p):return Vector((p[0],-p[2],p[1]))
def mat(name,c,alpha=1):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*c,1);n.inputs['Roughness'].default_value=.85;n.inputs['Alpha'].default_value=alpha;return m
clays={f:mat('M0_'+f,c) for f,c in {'F1':(.64,.61,.55),'F2':(.55,.53,.48),'M1':(.32,.33,.32),'M3':(.48,.47,.43),'B1':(.2,.22,.22),'B2':(.4,.4,.36),'G1':(.52,.49,.43)}.items()};clays['M2']=mat('M0_M2_diagnostic_only',(.5,.6,.58),.13)
objects=[]
def mesh(name,v,faces,f):
 data=bpy.data.meshes.new(name);data.from_pydata([cv(p) for p in v],[],faces);data.update();ob=bpy.data.objects.new(name,data);collection.objects.link(ob);data.materials.append(clays[f]);ob['family']=f;objects.append(ob)
 bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');ob.select_set(False);return ob
def slab(name,profile,depth,pos,f,yaw=0):
 rot=Matrix.Rotation(yaw,3,'Y');v=[tuple(rot@Vector((x,y,z))+Vector(pos)) for z in (-depth/2,depth/2) for x,y in profile];n=len(profile)
 return mesh(name,v,[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],f)
def box(name,lo,hi,f):
 x,y,z=lo;xx,yy,zz=hi;return slab(name,[(x,y),(xx,y),(xx,yy),(x,yy)],zz-z,(0,0,(z+zz)/2),f)
def cut(ob,lo,hi):
 cutter=box('TEMP_CUT',lo,hi,'M1');bpy.context.view_layer.objects.active=ob;mod=ob.modifiers.new('True architectural opening','BOOLEAN');mod.operation='DIFFERENCE';mod.solver='EXACT';mod.object=cutter;bpy.ops.object.modifier_apply(modifier=mod.name);objects.remove(cutter);bpy.data.objects.remove(cutter,do_unlink=True)
# Ground is two unequal embedded bearing runs, not a rectangular showroom table.
g=box('G1_rear_bearing',(-4.8,.02,-2.1),(6.3,.34,.1),'G1')
slab('G1_forward_keel',[(-4.7,.02),(5.4,.02),(5.4,.32),(-3.8,.5),(-4.7,.22)],1.8,(.3,0,1.05),'G1',.08)
# Folded rear load path: nonparallel solid walls, with an open tall slot.
b=box('B1_fold_web',(.25,.34,-1.45),(2.1,8,-1.15),'B1');cut(b,(.75,1.4,-1.6),(1.6,5.9,-1.0))
box('B1_fold_return',(1.85,.34,-1.15),(2.1,7.7,-.35),'B1')
b2=box('B2_architectural_return',(3.2,.34,-2.0),(6.2,6.7,-1.6),'B2');cut(b2,(3.65,2.85,-2.2),(5.75,3.95,-1.4))
box('B2_depth_return',(5.95,.34,-1.6),(6.2,6.5,-.6),'B2')
# Folded core, with a displaced opening rather than a colored L-shaped strip.
m=slab('M1_folded_web',[(0,.34),(3.9,.34),(3.9,5.25),(.25,4.6)],.2,(.3,0,-.45),'M1',.12)
cut(m,(1.05,1.3,-1.2),(2.7,3.85,.7))
box('M1_return',(4.05,.34,-.2),(4.28,5.2,1.35),'M1')
box('M1_upper_seat',(.55,4.15,-.35),(4.28,4.45,1.35),'M1')
# Staggered wedge ledgers reach through the volume at two unequal elevations.
low=slab('M3_ledger_low',[(-3.8,2.32),(4.8,2.32),(4.35,2.57),(-3.5,2.57)],2.55,(0,0,.65),'M3',-.06)
high=slab('M3_ledger_high',[(-.8,4.45),(5.8,4.45),(5.5,4.67),(-.5,4.67)],1.65,(0,0,-.1),'M3',-.12)
f1=slab('F1_oblique_cheek',[(-2.15,2.62),(-.55,2.95),(-.35,3.7),(1.35,4.2),(1.45,6.5),(-1.95,5.55)],.38,(-.55,0,1.55),'F1',-.21)
box('F1_lower_seat',(-2.2,2.57,1.0),(-1.1,2.68,1.95),'B1')
box('F1_upper_seat',(.45,4.45,.6),(1.1,4.72,1.45),'B1')
f2=slab('F2_foreground_fin',[(-1.35,.38),(1.45,.65),(1.65,4.15),(-1.25,3.3)],.35,(3.6,0,2.35),'F2',.31)
box('F2_ground_shoe',(3.1,.3,2.05),(4.1,.6,2.55),'B1')
# Two actual thin volumes: no refraction; slots and shoes separate them from solids.
pane=slab('M2_tall_pane',[(-2.1,.7),(2.1,.7),(2.1,7.5),(-2.1,7.5)],.035,(1.5,0,.25),'M2',-.17)
cross=slab('M2_cross_pane',[(-2.25,.85),(2.25,.85),(2.25,2.15),(-2.25,2.15)],.035,(.9,0,1.1),'M2',.35)
# Carve exact pane-shaped clearance envelopes in ledgers, not transparent intersections.
for ledger in (low,high):
 cutter=pane.copy();cutter.data=pane.data.copy();collection.objects.link(cutter);cutter.scale=(1.01,1.01,1.01)
 bpy.context.view_layer.objects.active=ledger;mod=ledger.modifiers.new('M2 glazing slot','BOOLEAN');mod.operation='DIFFERENCE';mod.object=cutter;bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(cutter,do_unlink=True)
for ob in objects:
 bpy.context.view_layer.objects.active=ob
 mod=ob.modifiers.new('Maquette edge radius','BEVEL');mod.width=.012 if ob['family']!='M2' else .003;mod.segments=2;bpy.ops.object.modifier_apply(modifier=mod.name)
 mod=ob.modifiers.new('Delivery triangles','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=mod.name)
 mod=ob.modifiers.new('Plane normals','WEIGHTED_NORMAL');mod.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=mod.name)
 ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(O/'maquette.glb'),export_format='GLB',use_selection=True,export_yup=True,export_normals=True)
black=mat('M0_silhouette',(0,0,0));black.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=0
palette={o:o.data.materials[0] for o in objects}
for ob in objects:ob.data.materials[0]=black;ob.select_set(ob['family']!='M2')
bpy.ops.export_scene.gltf(filepath=str(O/'silhouette.glb'),export_format='GLB',use_selection=True,export_yup=True)
for ob in objects:ob.data.materials[0]=palette[ob]
# Record topology before diagnostic environment is added.
def topology(ob):
 bm=bmesh.new();bm.from_mesh(ob.data);bad=sum(not e.is_manifold for e in bm.edges);vol=abs(bm.calc_volume(signed=True));bm.free();return {'name':ob.name,'family':ob['family'],'triangles':len(ob.data.polygons),'nonmanifold_edges':bad,'volume':vol}
records=[topology(o) for o in objects]
def ray_hits(start,end,skipglass=True):
 start=cv(start);end=cv(end);length=(end-start).length;direction=(end-start).normalized();hits=[]
 for ob in objects:
  if skipglass and ob['family']=='M2':continue
  hit,normal,index,distance=BVHTree.FromObject(ob,bpy.context.evaluated_depsgraph_get()).ray_cast(start,direction,length)
  if hit is not None:hits.append({'object':ob.name,'distance':distance})
 return sorted(hits,key=lambda h:h['distance'])
camera=(-12.5,8,17)
voids=[]
for name,center,depth,boundaries in [('V1',(1.7,3.5,1.8),1.4,['F1','F2','M3']),('V2',(1.8,3.25,-.3),1.1,['M1','B1']),('V3',(4.6,3.35,-1.1),1.0,['M3','B2'])]:
 hits=ray_hits(camera,center);voids.append({'id':name,'center_y_up':center,'approx_depth':depth,'boundaries':boundaries,'hero_ray_hits_before_center':hits,'hero_center_visible':not hits})
corridors=[]
for name,points in [('E1',[(6.9,3.1,7),(6.9,3.1,3),(6.9,3.1,-.1)]),('E2',[(-3,3.6,4),(-1,3.6,2),(1.5,3.6,-.1)])]:
 hits=[]
 for a,b in zip(points,points[1:]):hits+=ray_hits(a,b)
 corridors.append({'id':name,'control_points_y_up':points,'centerline_hits':hits,'centerline_clear':not hits,'swept_radius_guarantee':False,'note':'Centerline sampling only; body/near-plane and full opaque coverage require further validation.'})
(E/'geometry.json').write_text(json.dumps({'version':bpy.app.version_string,'objects':records,'voids':voids,'corridors':corridors,'provenance':'Original M0 Blender script; neutral materials only; no SVG extrusion/downloads.'},indent=2))
# Native editable source and orthographic diagnostics. No web lighting change.
scene.world.color=(.4,.4,.4)
bpy.ops.object.camera_add(location=cv(camera));cam=bpy.context.object;scene.camera=cam
bpy.ops.object.light_add(type='AREA',location=cv((6,11,8)));light=bpy.context.object;light.data.energy=2300;light.data.size=5;light.rotation_euler=(cv((0,3,0))-light.location).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x=1000;scene.render.resolution_y=900;scene.render.resolution_percentage=100
def view(name,pos,target,scale):
 cam.location=cv(pos);cam.rotation_euler=(cv(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=scale;scene.render.filepath=str(E/(name+'.png'));bpy.ops.render.render(write_still=True)
scene.render.filepath=str(E/'rerender-new-name');bpy.ops.wm.save_as_mainfile(filepath=str(S/'maquette.blend'))
for name,pos,target,scale in [('blender-hero',camera,(0,3.7,0),13),('plan',(0,18,0),(0,0,0),15),('elevation',(0,4,22),(0,4,0),14),('side',(20,4,0),(0,4,0),12)]:view(name,pos,target,scale)
print('M0_AUTHOR_COMPLETE',len(objects),'meshes')
