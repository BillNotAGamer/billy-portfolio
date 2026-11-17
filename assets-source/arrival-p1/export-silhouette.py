"""Load the G1 native source; export its structural silhouette, never a new design."""
import bpy
from pathlib import Path
material=bpy.data.materials.new('P1_STRUCTURAL_SILHOUETTE');material.use_nodes=True
nodes=material.node_tree.nodes;nodes.clear();em=nodes.new('ShaderNodeEmission');em.inputs['Color'].default_value=(0,0,0,1);out=nodes.new('ShaderNodeOutputMaterial');material.node_tree.links.new(em.outputs[0],out.inputs['Surface'])
bpy.ops.object.select_all(action='DESELECT')
for ob in bpy.data.collections['P1_G1_MONUMENTAL_INTERLOCK'].objects:
    if ob.type=='MESH' and not ob.name.startswith('Glass'):
        ob.data.materials.clear();ob.data.materials.append(material);ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'public/prototype-assets/arrival-p1/g1-silhouette.glb'),export_format='GLB',use_selection=True,export_yup=True)
