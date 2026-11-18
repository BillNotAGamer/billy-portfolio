import bpy,json,pathlib,bmesh
r=pathlib.Path(__file__).resolve().parents[2];bpy.ops.wm.open_mainfile(filepath=str(r/'assets-source/astra/museum.blend'));out=[]
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 bm=bmesh.new();bm.from_mesh(o.data)
 boundary=sum(1 for e in bm.edges if not e.is_manifold)
 if boundary:out.append({'object':o.name,'nonmanifoldEdges':boundary,'expected':o.name.startswith('Glazing_')})
 bm.free()
(r/'docs/astra/verification/topology.json').write_text(json.dumps({'nonmanifold':out,'notes':'Base editable geometry. Glazing sheets intentionally open; model is architectural visualization, not structural certification.'},indent=2));print(json.dumps(out))
