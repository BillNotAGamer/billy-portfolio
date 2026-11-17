"""LD1: same P1 native delivery geometry/materials, matched off-axis camera, Cycles studio.
No P1 source or export is written. Additional geometry: one physical ground plane only.
"""
import bpy, json, math, hashlib, time
from pathlib import Path
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
ROOT=Path.cwd(); OUT=ROOT/'assets-source/arrival-ld1'; EVID=ROOT/'docs/phase-2a-s0-ld1/evidence'
SOURCE=ROOT/'assets-source/arrival-p1/g2/hero-delivery.blend'
assert not (OUT/'lookdev.blend').exists(), 'Preserve the previous LD1 scene'
bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
scene=bpy.context.scene; collection=bpy.data.collections['P1_LOCKED_HERO_GEOMETRY']; assets=list(collection.objects)
def fingerprint():
    records={}
    for ob in assets:
        data={'matrix':list(v for row in ob.matrix_world for v in row),'vertices':[list(v.co) for v in ob.data.vertices], 'faces':[list(p.vertices) for p in ob.data.polygons], 'uv':[[list(v.uv) for v in layer.data] for layer in ob.data.uv_layers], 'corner_normals':[list(n.vector) for n in ob.data.corner_normals]}
        records[ob.name]={'sha256':hashlib.sha256(json.dumps(data,sort_keys=True).encode()).hexdigest(),'vertices':len(ob.data.vertices),'triangles':len(ob.data.polygons),'materials':[m.name for m in ob.data.materials]}
    return records
before=fingerprint()
for ob in list(scene.objects):
    if ob.type in ('CAMERA','LIGHT'):bpy.data.objects.remove(ob,do_unlink=True)
scene.render.engine='CYCLES';scene.cycles.samples=256;scene.cycles.adaptive_threshold=.012;scene.cycles.use_denoising=True
scene.cycles.max_bounces=12;scene.cycles.diffuse_bounces=6;scene.cycles.glossy_bounces=6;scene.cycles.transmission_bounces=12;scene.cycles.transparent_max_bounces=12
scene.cycles.sample_clamp_indirect=10
devices=[];device_type='CPU'
preferences=bpy.context.preferences.addons['cycles'].preferences
try:
    preferences.compute_device_type='OPTIX';preferences.get_devices()
    devices=[{'name':d.name,'type':d.type,'id':d.id} for d in preferences.devices]
    if any(d.type=='OPTIX' for d in preferences.devices):
        device_type='OPTIX';scene.cycles.device='GPU'
        for d in preferences.devices:d.use=d.type=='OPTIX'
    else:scene.cycles.device='CPU'
except Exception as error:
    devices=[{'enumeration_error':str(error)}];scene.cycles.device='CPU'
scene.render.resolution_x=1586;scene.render.resolution_y=992;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.render.image_settings.color_depth='8'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=0;scene.view_settings.gamma=1
scene.render.film_transparent=False
def cv(v):return Vector((v[0],-v[2],v[1]))
# Camera inverse-rotated instead of touching any asset object transform.
inverse_group=Matrix.Rotation(.08,3,'Z')
camera_position=inverse_group@cv((-12.5,8,17));target=inverse_group@cv((0,3.5,0))
bpy.ops.object.camera_add(location=camera_position);camera=bpy.context.object;camera.name='LD1_BROWSER_MATCHED_OFF_AXIS';scene.camera=camera
camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='PERSP';camera.data.sensor_fit='VERTICAL';camera.data.sensor_height=24
camera.data.lens=24/(2*math.tan(math.radians(15))*992/927);camera.data.clip_start=.1;camera.data.clip_end=250
def project(p):
    q=world_to_camera_view(scene,camera,p);return (q.x*1586,(1-q.y)*992)
# Calibrate shift sign through Blender's actual projection API.
camera.data.shift_x=camera.data.shift_y=0;bpy.context.view_layer.update();base=project(target)
camera.data.shift_x=.1;test=project(target);camera.data.shift_x=(1165.71-base[0])/(test[0]-base[0])*.1
camera.data.shift_y=.1;test=project(target);camera.data.shift_y=(493.5-base[1])/(test[1]-base[1])*.1
bpy.context.view_layer.update()
browser_bounds=json.loads((ROOT/'docs/phase-2a-s0-p1/GEOMETRY_LANDMARKS.json').read_text())['objects']
byname={r['name']:r['screenBounds'] for r in browser_bounds};projections=[];max_error=0
for ob in assets:
    points=[project(ob.matrix_world@v.co) for v in ob.data.vertices]
    bounds={'left':min(p[0] for p in points),'right':max(p[0] for p in points),'top':min(p[1] for p in points),'bottom':max(p[1] for p in points)}
    error=max(abs(bounds[k]-byname[ob.name][k]) for k in bounds);max_error=max(max_error,error);projections.append({'name':ob.name,'cycles_bounds':bounds,'browser_bounds':byname[ob.name],'max_error_px':error})
(EVID/'camera-calibration.json').write_text(json.dumps({'max_landmark_error_px':max_error,'projection':projections,'lens_mm':camera.data.lens,'sensor_height_mm':camera.data.sensor_height,'sensor_fit':camera.data.sensor_fit,'shift':[camera.data.shift_x,camera.data.shift_y],'camera_blender':list(camera.location),'target_blender':list(target),'matching':'Browser canvas1586x927 at y30 inside1586x992. Inverse .08 group rotation applied to camera, not asset.'},indent=2))
assert max_error<.25, f'Camera projection mismatch: {max_error}px'

world=bpy.data.worlds.new('LD1_low_warm_studio');world.use_nodes=True;scene.world=world
background=world.node_tree.nodes.get('Background');background.inputs['Color'].default_value=(.73,.76,.78,1);background.inputs['Strength'].default_value=.16
floor=bpy.data.materials.new('LD1_honed_warm_architectural_floor');floor.use_nodes=True
bs=floor.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.60,.52,.41,1);bs.inputs['Roughness'].default_value=.68
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.025));ground=bpy.context.object;ground.name='LD1_DIAGNOSTIC_GROUND_ONLY';ground.data.materials.append(floor)
lights=[]
def area(name,position,aim,power,width,height,color):
    bpy.ops.object.light_add(type='AREA',location=inverse_group@cv(position));ob=bpy.context.object;ob.name=name;ob.data.shape='RECTANGLE';ob.data.energy=power;ob.data.size=width;ob.data.size_y=height;ob.data.color=color
    destination=inverse_group@cv(aim);ob.rotation_euler=(destination-ob.location).to_track_quat('-Z','Y').to_euler()
    lights.append({'name':name,'design_y_up_position':position,'design_y_up_target':aim,'blender_position':list(ob.location),'power_w':power,'size':[width,height],'color_linear':color})
area('LD1_architectural_key',(6,11,8),(0,2,0),2400,4.5,3.5,(1,.86,.7))
area('LD1_large_soft_fill',(-6,6,4),(0,3,0),550,7,6,(.83,.9,1))
area('LD1_bronze_glass_strip',(4,7,-5),(1,4,0),1000,1.5,5,(1,.93,.8))
after=fingerprint();assert before==after,'Asset geometry, normals, UV, transforms or assigned material changed'
material_data=[]
for m in set(mat for ob in assets for mat in ob.data.materials):
    material_data.append({'name':m.name,'nodes':[{'name':n.name,'type':n.bl_idname,'image':n.image.name if n.type=='TEX_IMAGE' and n.image else None,'inputs':{i.name:list(i.default_value) if hasattr(i.default_value,'__len__') else i.default_value for i in n.inputs if hasattr(i,'default_value') and isinstance(i.default_value,(float,int,str,Vector))}} for n in m.node_tree.nodes], 'links':[{'from':l.from_node.name,'output':l.from_socket.name,'to':l.to_node.name,'input':l.to_socket.name} for l in m.node_tree.links]})
settings={'blender':bpy.app.version_string,'source':str(SOURCE.relative_to(ROOT)),'source_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'engine':'CYCLES','device':device_type,'devices':devices,'samples':256,'adaptive_threshold':.012,'denoise':True,'bounces':{'total':12,'diffuse':6,'glossy':6,'transmission':12},'display':{'view':'AgX','look':scene.view_settings.look,'exposure_stops':0,'gamma':1},'resolution':[1586,992],'lights':lights,'world_strength':.16,'floor':{'size':200,'z':-.025,'linear_albedo':[.6,.52,.41],'roughness':.68},'geometry_before':before,'geometry_after':after,'geometry_unchanged':True,'materials_unchanged':True,'materials':material_data}
(EVID/'lookdev-setup.json').write_text(json.dumps(settings,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'lookdev.blend'))
started=time.perf_counter();scene.render.filepath=str(EVID/'cycles-beauty.png');bpy.ops.render.render(write_still=True);elapsed=time.perf_counter()-started
scene.render.image_settings.file_format='OPEN_EXR';scene.render.image_settings.color_depth='16';bpy.data.images['Render Result'].save_render(filepath=str(OUT/'cycles-beauty-linear.exr'),scene=scene)
(EVID/'render-receipt.json').write_text(json.dumps({'completed':True,'seconds':elapsed,'device':device_type,'blender':bpy.app.version_string,'png':'cycles-beauty.png','linear_exr':'assets-source/arrival-ld1/cycles-beauty-linear.exr','geometry_unchanged_after_render':fingerprint()==before},indent=2))
print('LD1_CYCLES_COMPLETE',elapsed,device_type)
