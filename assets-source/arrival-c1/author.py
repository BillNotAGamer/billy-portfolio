"""C1: two original silhouette-first Blender compositions, not R1 primitive exports."""
import bpy, math, json
from pathlib import Path
from mathutils import Vector, Matrix

ROOT=Path.cwd(); OUT=ROOT/'assets-source/arrival-c1'; RUN=ROOT/'public/prototype-assets/arrival-c1'; EVID=ROOT/'docs/phase-2a-s0-c1/evidence/blender'
for p in (OUT,RUN,EVID):p.mkdir(parents=True,exist_ok=True)
def cv(v):return (v[0],-v[2],v[1])
def mat(name,color,metal=0,rough=.75,glass=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.use_backface_culling=True
    n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*color,1);n.inputs['Metallic'].default_value=metal;n.inputs['Roughness'].default_value=rough
    if glass:
        n.inputs['Transmission Weight'].default_value=1;n.inputs['IOR'].default_value=1.5
        group=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree');group.interface.new_socket(name='Thickness',in_out='INPUT',socket_type='NodeSocketFloat');node=m.node_tree.nodes.new('ShaderNodeGroup');node.node_tree=group;node.inputs['Thickness'].default_value=.04
    return m

for concept in ('a','b'):
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24
    collection=bpy.data.collections.new('C1_'+concept.upper()+'_ARCHITECTURE');scene.collection.children.link(collection)
    mineral=mat('Mineral_warm',(.74,.69,.60));secondary=mat('Mineral_secondary',(.56,.51,.43));bronze=mat('Dark_bronze',(.15,.105,.065),.9,.38);oxide=mat('Oxide_structure',(.38,.055,.025),.18,.58);glass=mat('Glass_architecture',(.94,.98,.96),0,.06,True)
    clay=mat('Neutral_clay',(.53,.51,.46));clayglass=mat('Neutral_glass',(.53,.55,.52));clayglass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.16
    black=bpy.data.materials.new('Silhouette_emission');black.use_nodes=True;bn=black.node_tree.nodes;bn.clear();em=bn.new('ShaderNodeEmission');em.inputs['Color'].default_value=(0,0,0,1);o=bn.new('ShaderNodeOutputMaterial');black.node_tree.links.new(em.outputs[0],o.inputs['Surface'])

    def slab(name,profile,depth,pos=(0,0,0),yaw=0,roll=0,material=mineral,bevel=.04):
        r=Matrix.Rotation(yaw,3,'Y')@Matrix.Rotation(roll,3,'Z')
        verts=[cv(r@Vector((x,y,z))+Vector(pos)) for z in (-depth/2,depth/2) for x,y in profile];n=len(profile)
        faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        data=bpy.data.meshes.new(name);data.from_pydata(verts,[],faces);data.update();ob=bpy.data.objects.new(name,data);collection.objects.link(ob);data.materials.append(material)
        bpy.context.view_layer.objects.active=ob;ob.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
        mod=ob.modifiers.new('Architectural edge radius','BEVEL');mod.width=bevel;mod.segments=3;bpy.ops.object.modifier_apply(modifier=mod.name)
        mod=ob.modifiers.new('Export triangulation','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=mod.name)
        mod=ob.modifiers.new('Weighted plane normals','WEIGHTED_NORMAL');mod.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(island_margin=.02);bpy.ops.object.mode_set(mode='OBJECT');ob.select_set(False)
        ob['compositional_role']=name;return ob
    def rect(name,w,h,d,pos,yaw=0,material=mineral):
        return slab(name,[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],d,pos,yaw,material=material,bevel=.009 if material==glass else .035)

    if concept=='a':
        slab('Ground_counterweight',[(-5.6,.08),(4.1,.08),(4.1,.55),(-3.8,.72),(-5.6,.5)],3.2,(0,0,-.65))
        slab('Oblique_load_pier',[(-.8,0),(.8,0),(.8,4.85),(-.5,5.15)],1.15,(-2.05,.55,.65),.42)
        slab('Rear_mineral_pier',[(-1.15,0),(1.15,0),(1.15,6.4),(-.8,6.8)],.38,(2.25,.55,-1.3),-.48,material=secondary)
        slab('Cranked_portal_crown',[(-4.9,4.65),(-3.1,4.95),(2.6,5.25),(4.1,5.8),(3.5,6.5),(-4.6,5.4)],1.55,(0,0,-.1),-.08)
        slab('Low_projecting_wing',[(-5.4,1.3),(3.8,1.3),(3.2,1.65),(-4.7,1.8)],2.7,(-.15,0,.3),.18)
        slab('Internal_oxide_tie',[(-.35,.6),(.35,.6),(.35,3.9),(3.6,4.15),(3.6,4.65),(-.35,4.35)],.35,(.1,0,.45),.05,material=oxide)
        slab('Bronze_rear_spine',[(-.75,.65),(.75,.65),(.75,7.6),(-.55,7.9)],.18,(.4,0,-1.6),-.35,material=bronze)
        rect('Glass_portal_section',2.6,6.2,.04,(1.7,3.8,1.5),-.18,glass)
        rect('Glass_horizontal_section',6,1.0,.04,(-.9,2.3,1.8),.32,glass)
    else:
        slab('Folio_ground_anchor',[(-3.9,.08),(4,.08),(3.8,.5),(-3.4,.65)],3.2,(0,0,-.55),.12)
        slab('Foreground_counterleaf',[(-5.4,1.1),(1.4,1.1),(1.4,1.35),(-4.7,1.65)],2.5,(-.3,0,.9),.3)
        slab('Opening_left_leaf',[(-5.4,1.2),(-2.6,1),(-2.3,2.5),(0,2.8),(0,7),(-4.7,5.7)],.30,(.6,.2,0),.55,-.02)
        slab('Opening_right_leaf',[(0,.9),(2.9,1.6),(4.2,2.1),(4.2,5.7),(3.8,6.2),(0,5.3)],.29,(.6,.2,-.25),-.72)
        slab('Rear_offset_leaf',[(-1.35,0),(1.35,0),(1.1,7.8),(-1.15,7.45)],.22,(1.3,.5,-2.2),-.2,material=secondary)
        rect('Exposed_bronze_hinge',.62,7.25,.85,(.6,4.0,0),.05,bronze)
        slab('Oxide_folded_core',[(-.3,.5),(.3,.5),(.3,3.8),(3.1,4.4),(3.1,4.8),(-.3,4.1)],.35,(.6,0,.25),-.25,material=oxide)
        rect('Oxide_left_tie',4.8,.18,1.2,(-1.15,2.8,1.0),.35,oxide)
        rect('Glass_foreground_leaf',3.0,5.4,.04,(-.7,3.8,1.3),.75,glass)
        rect('Glass_right_leaf',2.8,6.8,.04,(3.1,4.1,1.5),-.45,glass)

    objects=list(collection.objects);palette={ob:ob.data.materials[0] for ob in objects}
    # Same diagnostic camera for both. Native source stores the shared material palette.
    bpy.ops.object.camera_add(location=cv((-12.5,8,17)));camera=bpy.context.object;camera.rotation_euler=(Vector(cv((0,3.8,0)))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=12;scene.camera=camera
    bpy.ops.object.light_add(type='AREA',location=cv((6,10,8)));light=bpy.context.object;light.data.energy=2200;light.data.size=5;light.rotation_euler=(Vector(cv((0,2,0)))-light.location).to_track_quat('-Z','Y').to_euler()
    world=bpy.data.worlds.new('Neutral_studio');scene.world=world;world.use_nodes=True;bg=world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.7,.67,.60,1);bg.inputs['Strength'].default_value=.5
    scene.render.resolution_x=1000;scene.render.resolution_y=900;scene.render.resolution_percentage=100
    def render(name):scene.render.filepath=str(EVID/(concept+'-'+name+'.png'));bpy.ops.render.render(write_still=True)
    for ob in objects:ob.data.materials[0]=clayglass if palette[ob]==glass else clay
    render('clay-three-quarter')
    camera.location=cv((13,5,.8));camera.rotation_euler=(Vector(cv((0,3.8,0)))-camera.location).to_track_quat('-Z','Y').to_euler();render('clay-depth')
    camera.location=cv((-12.5,8,17));camera.rotation_euler=(Vector(cv((0,3.8,0)))-camera.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(RUN/(concept+'-clay.glb')),export_format='GLB',use_selection=True,export_yup=True,export_normals=True,export_tangents=True)
    for ob in objects:ob.data.materials[0]=black;ob.hide_render=palette[ob]==glass
    bg.inputs['Color'].default_value=(1,1,1,1);bg.inputs['Strength'].default_value=1;render('silhouette')
    for ob in objects:ob.data.materials[0]=palette[ob];ob.hide_render=False
    bg.inputs['Color'].default_value=(.7,.67,.60,1);bg.inputs['Strength'].default_value=.5
    bpy.ops.export_scene.gltf(filepath=str(RUN/(concept+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_normals=True,export_tangents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/('concept-'+concept+'.blend')))
    (EVID/(concept+'-design.json')).write_text(json.dumps({'concept':concept,'version':bpy.app.version_string,'mesh_count':len(objects),'roles':[ob.name for ob in objects],'triangles':sum(len(ob.data.polygons) for ob in objects),'bounds':{ob.name:[list(v) for v in ob.bound_box] for ob in objects}},indent=2))
print('C1_TWO_COMPOSITIONS_COMPLETE')
