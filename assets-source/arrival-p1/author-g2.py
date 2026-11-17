"""P1 G2: load the locked G1 native geometry; author/bake original PBR, export GLB.
Blender 5.3, background, CPU Cycles. No downloaded textures or concept pixels.
"""
import bpy, json, math, struct
from pathlib import Path
from mathutils import Vector
ROOT=Path.cwd(); SOURCE=ROOT/'assets-source/arrival-p1/g2'; RUN=ROOT/'public/prototype-assets/arrival-p1'; EVID=ROOT/'docs/phase-2a-s0-p1/evidence/g2-blender'
for p in (SOURCE,EVID):p.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets-source/arrival-p1/g1-locked/concept-a.blend'))
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.device='CPU';scene.render.bake.margin=12
collection=bpy.data.collections['P1_G1_MONUMENTAL_INTERLOCK'];collection.name='P1_LOCKED_HERO_GEOMETRY'
objects=list(collection.objects)

def material(name,color,metal=0,rough=.7):
    mat=bpy.data.materials.new(name);mat.use_nodes=True;mat.use_backface_culling=True
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    return mat,bs

# Shared secondary surfaces, deliberately distinct from the two baked hero faces.
mineral,_=material('P1_honed_secondary_mineral',(.68,.62,.52),0,.77)
bronze,_=material('P1_satin_bronze',(.23,.145,.075),.91,.34)
oxide,_=material('P1_integral_oxide',(.34,.045,.019),.12,.61)
glass,gbs=material('P1_clear_architectural_glass',(.95,.99,.97),0,.075)
gbs.inputs['Transmission Weight'].default_value=1;gbs.inputs['IOR'].default_value=1.5
volume=glass.node_tree.nodes.new('ShaderNodeVolumeAbsorption');volume.inputs['Color'].default_value=(.72,.86,.76,1);volume.inputs['Density'].default_value=.12
glass.node_tree.links.new(volume.outputs[0],glass.node_tree.nodes.get('Material Output').inputs['Volume'])
group=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree')
group.interface.new_socket(name='Occlusion',in_out='INPUT',socket_type='NodeSocketFloat');group.interface.new_socket(name='Thickness',in_out='INPUT',socket_type='NodeSocketFloat')
gn=glass.node_tree.nodes.new('ShaderNodeGroup');gn.node_tree=group;gn.inputs['Thickness'].default_value=.04
for ob in objects:
    ob.data.materials.clear();ob.data.materials.append(glass if ob.name.startswith('Glass') else bronze if ob.name.startswith('Bronze') else oxide if ob.name.startswith('Internal_oxide') else mineral)

records=[]
for object_name,tag in [('Rising_notched_crown','crown'),('Foreground_mineral_interface','foreground')]:
    ob=bpy.data.objects[object_name]
    source,bs=material('P1_'+tag+'_EDITABLE_SOURCE',(.72,.67,.57))
    source.use_fake_user=True;ob.data.materials[0]=source
    n=source.node_tree.nodes;l=source.node_tree.links;out=n.get('Material Output')
    co=n.new('ShaderNodeTexCoord')
    # Slow tonal structure, directionally compressed sediment and independent pores.
    mapping=n.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(1.2,1.2,7.5);l.new(co.outputs['Generated'],mapping.inputs[0])
    broad=n.new('ShaderNodeTexNoise');broad.name='Subtle directional mineral bedding';broad.inputs['Scale'].default_value=3.8;broad.inputs['Detail'].default_value=2;l.new(mapping.outputs[0],broad.inputs['Vector'])
    ramp=n.new('ShaderNodeValToRGB');ramp.name='Warm honed limestone tonal field';ramp.color_ramp.elements[0].color=(.62,.57,.47,1);ramp.color_ramp.elements[1].color=(.79,.74,.64,1);l.new(broad.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs['Color'],bs.inputs['Base Color'])
    rough_noise=n.new('ShaderNodeTexNoise');rough_noise.name='Independent uneven honing';rough_noise.inputs['Scale'].default_value=18;rough_noise.inputs['Detail'].default_value=2;l.new(co.outputs['Generated'],rough_noise.inputs['Vector'])
    rough=n.new('ShaderNodeMapRange');rough.inputs['To Min'].default_value=.57;rough.inputs['To Max'].default_value=.83;l.new(rough_noise.outputs['Fac'],rough.inputs['Value']);l.new(rough.outputs[0],bs.inputs['Roughness'])
    fine=n.new('ShaderNodeTexNoise');fine.name='Fine shallow mineral pores';fine.inputs['Scale'].default_value=145;fine.inputs['Detail'].default_value=2;l.new(co.outputs['Generated'],fine.inputs['Vector'])
    bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.018;l.new(fine.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],bs.inputs['Normal'])
    emission=n.new('ShaderNodeEmission');bakes={}
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
    def bake(name,kind,socket=None):
        image=bpy.data.images.new(tag+'_'+name,width=1024,height=1024,alpha=False);image.colorspace_settings.name='sRGB' if name=='albedo' else 'Non-Color'
        target=n.new('ShaderNodeTexImage');target.image=image;n.active=target
        if socket:l.new(socket,emission.inputs['Color']);l.new(emission.outputs[0],out.inputs['Surface'])
        else:l.new(bs.outputs[0],out.inputs['Surface'])
        bpy.ops.object.bake(type=kind)
        image.filepath_raw=str(SOURCE/(tag+'_'+name+'.png'));image.file_format='PNG';image.save();image.pack();bakes[name]=image
    bake('albedo','EMIT',ramp.outputs['Color']);bake('roughness','EMIT',rough.outputs[0]);bake('normal','NORMAL');bake('occlusion','AO');l.new(bs.outputs[0],out.inputs['Surface'])
    runtime,rbs=material('P1_'+tag+'_BAKED_GLTF',(1,1,1),0,1);rn=runtime.node_tree.nodes;rl=runtime.node_tree.links
    for name,target in [('albedo','Base Color'),('roughness','Roughness')]:
        node=rn.new('ShaderNodeTexImage');node.image=bakes[name];rl.new(node.outputs['Color'],rbs.inputs[target])
    normal=rn.new('ShaderNodeTexImage');normal.image=bakes['normal'];nm=rn.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.8;rl.new(normal.outputs['Color'],nm.inputs['Color']);rl.new(nm.outputs[0],rbs.inputs['Normal'])
    ao=rn.new('ShaderNodeTexImage');ao.image=bakes['occlusion'];output=rn.new('ShaderNodeGroup');output.node_tree=group;rl.new(ao.outputs['Color'],output.inputs['Occlusion'])
    ob.data.materials[0]=runtime
    # Actual mesh UV coordinates, portable diagnostic rather than simulated UI.
    uv=ob.data.uv_layers.active.data;paths=[]
    for p in ob.data.polygons:
        points=' '.join(f'{uv[i].uv.x*768:.2f},{(1-uv[i].uv.y)*768:.2f}' for i in p.loop_indices);paths.append(f'<polygon points="{points}" fill="none" stroke="#40392e" stroke-width=".6"/>')
    (EVID/(tag+'-uv.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768"><rect width="768" height="768" fill="#f0e6d6"/>'+''.join(paths)+'</svg>')
    for i,node in enumerate(n):node.location=(i%4*240,-(i//4)*210)
    records.append({'object':object_name,'source_nodes':[{'name':v.name,'type':v.bl_idname} for v in n],'links':[{'from':v.from_node.name,'to':v.to_node.name,'input':v.to_socket.name} for v in l],'uv_layers':list(ob.data.uv_layers.keys()),'source_bakes':{k:[1024,1024,v.colorspace_settings.name] for k,v in bakes.items()}})
    # Packed 1K source plus separate 512 runtime derivatives.
    for node in rn:
        if node.type=='TEX_IMAGE' and node.image:
            image=node.image.copy();image.name=node.image.name+'_delivery512';image.scale(512,512);image.filepath_raw=str(RUN/(image.name+'.png'));image.file_format='PNG';image.save();image.pack();node.image=image

bpy.ops.object.select_all(action='DESELECT')
for ob in objects:ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(RUN/'hero.glb'),export_format='GLB',use_selection=True,export_apply=True,export_texcoords=True,export_normals=True,export_tangents=True,export_yup=True)
raw=(RUN/'hero.glb').read_bytes();length,kind=struct.unpack_from('<II',raw,12);doc=json.loads(raw[20:20+length]);(EVID/'glb-inspection.json').write_text(json.dumps(doc,indent=2))
(EVID/'authoring.json').write_text(json.dumps({'blender':bpy.app.version_string,'geometry_source':'g1-locked/concept-a.blend','objects':[{'name':o.name,'triangles':len(o.data.polygons),'scale':list(o.scale),'uv':list(o.data.uv_layers.keys())} for o in objects],'materials':records},indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE/'hero.blend'))
scene.render.resolution_x=1000;scene.render.resolution_y=900;scene.render.resolution_percentage=100;scene.render.filepath=str(EVID/'blender-overview.png');bpy.ops.render.render(write_still=True)
def cv(v):return (v[0],-v[2],v[1])
scene.camera.location=cv((-6,5.5,10));scene.camera.rotation_euler=(Vector(cv((-.5,3.7,1)))-scene.camera.location).to_track_quat('-Z','Y').to_euler();scene.camera.data.ortho_scale=5
scene.render.filepath=str(EVID/'blender-material-closeup.png');bpy.ops.render.render(write_still=True)
print('P1_G2_EXPORT_COMPLETE',len(raw),'bytes')
