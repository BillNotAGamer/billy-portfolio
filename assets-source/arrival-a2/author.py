"""Original Blender 5.3 assembly. Run --background --factory-startup --python this-file.
No downloaded assets; every mesh/node and Cycles bake is authored here.
"""
import bpy, math, json, struct
from pathlib import Path
from mathutils import Vector, Matrix

ROOT=Path.cwd()
SOURCE=ROOT/'assets-source/arrival-a2'
RUNTIME=ROOT/'public/prototype-assets/arrival-a2'
EVIDENCE=ROOT/'docs/phase-2a-s0-a2/evidence'
for p in (SOURCE,RUNTIME,EVIDENCE): p.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'; scene.cycles.samples=24
scene.cycles.device='CPU'
scene.render.bake.margin=8
collection=bpy.data.collections.new('A2_AUTHORED_ASSEMBLY');scene.collection.children.link(collection)

def convert(v): return (v[0],-v[2],v[1])
def mesh(name,verts,faces,material,bevel):
    data=bpy.data.meshes.new(name);data.from_pydata([convert(v) for v in verts],[],faces);data.update()
    ob=bpy.data.objects.new(name,data);collection.objects.link(ob);data.materials.append(material)
    bpy.context.view_layer.objects.active=ob;ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    mod=ob.modifiers.new('Purposeful edge radii','BEVEL');mod.width=bevel;mod.segments=4
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mod=ob.modifiers.new('Explicit glTF triangulation','TRIANGULATE')
    bpy.ops.object.modifier_apply(modifier=mod.name)
    # Flat primary faces, smoothed bevel strips via weighted corner normals.
    mod=ob.modifiers.new('Area weighted architectural normals','WEIGHTED_NORMAL');mod.keep_sharp=True;mod.weight=50
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(65),island_margin=.025);bpy.ops.object.mode_set(mode='OBJECT')
    ob.select_set(False);return ob

def material(name,color,metal=0,rough=.7):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    mat.use_backface_culling=True
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    return mat,bs

mineral,bs=material('Mineral_SOURCE_nodes',(0.72,.66,.55))
nodes=mineral.node_tree.nodes;links=mineral.node_tree.links
co=nodes.new('ShaderNodeTexCoord')
broad=nodes.new('ShaderNodeTexNoise');broad.name='Slow mineral tonal structure';broad.inputs['Scale'].default_value=2.8;broad.inputs['Detail'].default_value=2
links.new(co.outputs['Generated'],broad.inputs['Vector'])
ramp=nodes.new('ShaderNodeValToRGB');ramp.name='Restrained ivory color range'
ramp.color_ramp.elements[0].color=(.67,.61,.51,1);ramp.color_ramp.elements[1].color=(.80,.76,.66,1)
links.new(broad.outputs['Fac'],ramp.inputs[0]);links.new(ramp.outputs['Color'],bs.inputs['Base Color'])
fine=nodes.new('ShaderNodeTexNoise');fine.name='Fine mineral relief';fine.inputs['Scale'].default_value=190;fine.inputs['Detail'].default_value=2;fine.inputs['Roughness'].default_value=.65
links.new(co.outputs['Generated'],fine.inputs['Vector'])
bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.2;bump.inputs['Distance'].default_value=.028
links.new(fine.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs[0],bs.inputs['Normal'])
rough=nodes.new('ShaderNodeMapRange');rough.name='Independent roughness response';rough.inputs['From Min'].default_value=0;rough.inputs['From Max'].default_value=1;rough.inputs['To Min'].default_value=.64;rough.inputs['To Max'].default_value=.86
rough_noise=nodes.new('ShaderNodeTexNoise');rough_noise.inputs['Scale'].default_value=24
links.new(co.outputs['Generated'],rough_noise.inputs['Vector']);links.new(rough_noise.outputs['Fac'],rough.inputs['Value']);links.new(rough.outputs[0],bs.inputs['Roughness'])
bronze,metal=material('Bronze_structural',(.19,.13,.075),.96,.34)
glass,gbs=material('Glass_dielectric',(.94,.98,.96),0,.055);gbs.inputs['IOR'].default_value=1.5;gbs.inputs['Transmission Weight'].default_value=1
glass.surface_render_method='DITHERED'

outline=[(-2.75,0),(-.7,.18),(-.5,1.85),(1.7,2.15),(2.1,5.95),(-2.2,4.9)]
rotation=Matrix.Rotation(-.13,3,'Y')@Matrix.Rotation(-.025,3,'Z')
verts=[tuple(rotation@Vector((x,y,z))+Vector((-.85,1.65,1.15))) for z in (0,.29) for x,y in outline]
n=len(outline);faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
wing=mesh('Mineral_notched_wing',verts,faces,mineral,.045)

def prism_x(name,x,profile,width,mat,bevel):
    v=[(xx,y,z) for xx in (x-width/2,x+width/2) for y,z in profile];n=len(profile)
    return mesh(name,v,[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],mat,bevel)
for x in (-.6,-.32):
    prism_x('Bronze_connected_bracket',x,[(.65,-.13),(5.05,-.13),(5.05,1.17),(4.9,1.17),(4.9,.07),(.65,.07)],.14,bronze,.018)
v=[(x,y,z) for x in (-2.3,2.3) for y in (-.95,.95) for z in (-.0275,.0275)]
ry=Matrix.Rotation(-.12,3,'Y');v=[tuple(ry@Vector(p)+Vector((1.05,2.3,2.5))) for p in v]
pane=mesh('Glass_thick_polished_pane',v,[(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3),(0,2,3,1),(4,5,7,6)],glass,.008)

bpy.ops.object.select_all(action='DESELECT');wing.select_set(True);bpy.context.view_layer.objects.active=wing
output=nodes.get('Material Output');emission=nodes.new('ShaderNodeEmission')
bakes={}
def bake(name,kind,socket=None):
    image=bpy.data.images.new(name,width=1024,height=1024,alpha=False)
    image.colorspace_settings.name='sRGB' if name=='albedo' else 'Non-Color'
    target=nodes.new('ShaderNodeTexImage');target.image=image;nodes.active=target
    if socket:
        links.new(socket,emission.inputs['Color']);links.new(emission.outputs[0],output.inputs['Surface'])
    else: links.new(bs.outputs[0],output.inputs['Surface'])
    bpy.ops.object.bake(type=kind)
    image.filepath_raw=str(SOURCE/(name+'.png'));image.file_format='PNG';image.save();image.pack();bakes[name]=image
bake('albedo','EMIT',ramp.outputs['Color'])
bake('roughness','EMIT',rough.outputs[0])
bake('normal','NORMAL')
bake('occlusion','AO')
links.new(bs.outputs[0],output.inputs['Surface']);mineral.use_fake_user=True

runtime,rbs=material('Mineral_BAKED_gltf',(1,1,1),0,1)
rn=runtime.node_tree.nodes;rl=runtime.node_tree.links
for name,target in [('albedo','Base Color'),('roughness','Roughness')]:
    node=rn.new('ShaderNodeTexImage');node.image=bakes[name];rl.new(node.outputs['Color'],rbs.inputs[target])
normal=rn.new('ShaderNodeTexImage');normal.image=bakes['normal'];nm=rn.new('ShaderNodeNormalMap');rl.new(normal.outputs['Color'],nm.inputs['Color']);rl.new(nm.outputs[0],rbs.inputs['Normal'])
ao_group=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree');ao_group.interface.new_socket(name='Occlusion',in_out='INPUT',socket_type='NodeSocketFloat')
ao_group.interface.new_socket(name='Thickness',in_out='INPUT',socket_type='NodeSocketFloat')
glass_output=glass.node_tree.nodes.new('ShaderNodeGroup');glass_output.node_tree=ao_group;glass_output.inputs['Thickness'].default_value=.055
gn=rn.new('ShaderNodeGroup');gn.node_tree=ao_group;ao=rn.new('ShaderNodeTexImage');ao.image=bakes['occlusion'];rl.new(ao.outputs['Color'],gn.inputs['Occlusion'])
wing.data.materials.clear();wing.data.materials.append(runtime)

# Native editable source includes the original nodes and baked material separately.
for i,node in enumerate(nodes):node.location=(i%4*230,-(i//4)*200)
evidence={'version':bpy.app.version_string,'engine':scene.render.engine,'source_nodes':[{ 'name':n.name,'type':n.bl_idname } for n in nodes], 'links':[{'from':l.from_node.name,'to':l.to_node.name,'input':l.to_socket.name} for l in links], 'objects':[{'name':o.name,'vertices':len(o.data.vertices),'polygons':len(o.data.polygons),'uv_layers':list(o.data.uv_layers.keys()),'scale':list(o.scale)} for o in collection.objects]}
(EVIDENCE/'authoring.json').write_text(json.dumps(evidence,indent=2))
# Actual UV coordinates as a portable vector diagnostic, not a fabricated GUI screenshot.
uv=wing.data.uv_layers.active.data
paths=[]
for poly in wing.data.polygons:
    points=' '.join(f'{uv[i].uv.x*768:.2f},{(1-uv[i].uv.y)*768:.2f}' for i in poly.loop_indices)
    paths.append(f'<polygon points="{points}" fill="none" stroke="#473d30" stroke-width=".6"/>')
(EVIDENCE/'uv-layout.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768"><rect width="768" height="768" fill="#eee7da"/>'+''.join(paths)+'</svg>')
bpy.ops.object.select_all(action='DESELECT')
for ob in collection.objects:ob.select_set(True)
# Keep original 1k Cycles bakes as source; use 512px delivery copies.
for node in rn:
    if node.type=='TEX_IMAGE' and node.image:
        derivative=node.image.copy();derivative.name=node.image.name+'_delivery512';derivative.scale(512,512);node.image=derivative;derivative.pack()
bpy.ops.export_scene.gltf(filepath=str(RUNTIME/'assembly.glb'),export_format='GLB',use_selection=True,export_apply=True,export_texcoords=True,export_normals=True,export_tangents=True,export_yup=True)
raw=(RUNTIME/'assembly.glb').read_bytes();length,kind=struct.unpack_from('<II',raw,12);document=json.loads(raw[20:20+length]);(EVIDENCE/'glb-inspection.json').write_text(json.dumps(document,indent=2))

# Diagnostic preview lighting belongs only to Blender, never exported as browser lighting.
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.render.resolution_x=1000;scene.render.resolution_y=800;scene.render.resolution_percentage=100
scene.world.color=(.3,.3,.3)
bpy.ops.object.camera_add(location=convert((-10,7,15)));camera=bpy.context.object;camera.rotation_euler=(Vector(convert((0,3.8,1)))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=10;scene.camera=camera
bpy.ops.object.light_add(type='AREA',location=convert((-4,10,8)));light=bpy.context.object;light.data.energy=1800;light.data.shape='DISK';light.data.size=5;light.rotation_euler=(Vector(convert((0,3,0)))-light.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE/'assembly.blend'))
scene.render.filepath=str(EVIDENCE/'blender-overview.png');bpy.ops.render.render(write_still=True)
camera.data.ortho_scale=4;camera.location=convert((-5,5,10));camera.rotation_euler=(Vector(convert((-.8,3.5,1.3)))-camera.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath=str(EVIDENCE/'blender-detail.png');bpy.ops.render.render(write_still=True)
print('A2_EXPORT_COMPLETE',len(raw),'bytes')
