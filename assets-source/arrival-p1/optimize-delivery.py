"""Reload actual 512px PNGs to avoid copied packed-image bytes retaining the 1K source.
Preserve the first export and native project; write new delivery artifacts.
"""
import bpy,json,struct
from pathlib import Path
ROOT=Path.cwd();RUN=ROOT/'public/prototype-assets/arrival-p1';EVID=ROOT/'docs/phase-2a-s0-p1/evidence/g2-blender'
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets-source/arrival-p1/g2/hero.blend'))
records=[]
for mat in bpy.data.materials:
    if not mat.name.endswith('_BAKED_GLTF'):continue
    for node in mat.node_tree.nodes:
        if node.type=='TEX_IMAGE' and node.image:
            previous=node.image
            image=bpy.data.images.load(str(RUN/(previous.name+'.png')),check_existing=False)
            image.colorspace_settings.name=previous.colorspace_settings.name;image.pack();node.image=image
            assert tuple(image.size)==(512,512),(image.name,list(image.size))
            records.append({'material':mat.name,'image':image.name,'dimensions':list(image.size),'color_space':image.colorspace_settings.name})
bpy.ops.object.select_all(action='DESELECT')
for ob in bpy.data.collections['P1_LOCKED_HERO_GEOMETRY'].objects:ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(RUN/'hero-optimized.glb'),export_format='GLB',use_selection=True,export_apply=True,export_texcoords=True,export_normals=True,export_tangents=True,export_yup=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets-source/arrival-p1/g2/hero-delivery.blend'))
raw=(RUN/'hero-optimized.glb').read_bytes();length,_=struct.unpack_from('<II',raw,12);doc=json.loads(raw[20:20+length]);(EVID/'glb-optimized-inspection.json').write_text(json.dumps(doc,indent=2));(EVID/'delivery-images.json').write_text(json.dumps(records,indent=2))
print('P1_OPTIMIZED_EXPORT_COMPLETE',len(raw))
