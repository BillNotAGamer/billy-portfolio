import bpy,json,math,pathlib
from mathutils import Vector
from mathutils.bvhtree import BVHTree
R=pathlib.Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(R/'assets-source/astra/museum.blend'))
data=json.loads((R/'assets-source/astra/journey.json').read_text())
def xyz(p):return Vector((p[0],-p[2],p[1]))
deps=bpy.context.evaluated_depsgraph_get()
verts=[];faces=[];owners=[];meshinfo=[]
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 e=o.evaluated_get(deps);m=e.to_mesh();offset=len(verts)
 verts.extend([e.matrix_world@v.co for v in m.vertices])
 faces.extend([tuple(offset+i for i in f.vertices)for f in m.polygons]);owners.extend([o.name]*len(m.polygons))
 meshinfo.append({'name':o.name,'vertices':len(m.vertices),'faces':len(m.polygons)})
 e.to_mesh_clear()
bvh=BVHTree.FromPolygons(verts,faces)
out={'source':'Evaluated Blender geometry, world-space BVH','samplesPerProfile':401,'near':.1,'test':'Camera center and four near-plane corners nearest-surface distance; centerline segment ray intersections. This does not establish a swept-volume proof or full-frustum visibility.','profiles':[]}
for mobile in [False,True]:
 nearest=1e9;hits=[];last=None;closest=None
 for j in range(401):
  p=j/400;k=0
  while k<len(data['stops'])-2 and p>data['stops'][k+1]:k+=1
  t=(p-data['stops'][k])/(data['stops'][k+1]-data['stops'][k]);t=t*t*(3-2*t)
  pos=Vector(data['positions'][k]).lerp(Vector(data['positions'][k+1]),t)
  look=Vector(data['targets'][k]).lerp(Vector(data['targets'][k+1]),t)
  if mobile and p<.25:pos.x+=6*(1-p/.25);pos.z+=7*(1-p/.25);look.y-=3*(1-p/.25)
  pos=xyz(pos);look=xyz(look);f=(look-pos).normalized();right=f.cross(Vector((0,0,1))).normalized();up=right.cross(f)
  h=.1*math.tan(math.radians(58 if mobile else 48)/2);w=h*(390/844 if mobile else 1440/900)
  # Desktop off-axis view moves near-plane center horizontally; include exact offset.
  center=pos+f*.1+right*(-.32*w if not mobile else 0)
  probes=[pos]+[center+right*x*w+up*y*h for x in [-1,1] for y in [-1,1]]
  for v in probes:
   co,n,i,d=bvh.find_nearest(v)
   if d<nearest:nearest=d;closest={'p':p,'object':owners[i]}
  if last is not None:
   direction=pos-last
   if direction.length>1e-8:
    co,n,i,d=bvh.ray_cast(last,direction.normalized(),direction.length)
    if co is not None:hits.append({'p':p,'object':owners[i]})
  last=pos
 out['profiles'].append({'profile':'mobile'if mobile else'desktop','minimumSampledClearance':nearest,'closest':closest,'centerlineIntersections':hits})
out['meshCount']=len(meshinfo);out['evaluatedMeshes']=meshinfo
(R/'docs/astra/verification/geometry-camera.json').write_text(json.dumps(out,indent=2))
print(json.dumps({k:v for k,v in out.items()if k!='evaluatedMeshes'},indent=2))

