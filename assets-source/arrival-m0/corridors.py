"""Read-only finite ray-fan feasibility; no animation or camera-path implementation."""
import bpy,json,math
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
R=Path.cwd();bpy.ops.wm.open_mainfile(filepath=str(R/'assets-source/arrival-m0/maquette-final.blend'))
objects=list(bpy.data.collections['FOLIO_M0'].objects)
def cv(p):return Vector((p[0],-p[2],p[1]))
trees=[(o.name,BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get())) for o in objects if o['family']!='M2']
results=[]
for name,pos,target in [('E1',(6.9,3.1,3),(3.8,2.5,2.3)),('E2',(-1,3.6,2),(-1,4,1.5))]:
 origin=cv(pos);direction=cv(target)-origin;rotation=direction.to_track_quat('-Z','Y');rays=[]
 for u in (-1,-.5,0,.5,1):
  for v in (-1,-.5,0,.5,1):
   ray=rotation@Vector((u*math.tan(math.radians(15))*1586/927,v*math.tan(math.radians(15)),-1));ray.normalize();hits=[]
   for mesh,tree in trees:
    point,n,index,d=tree.ray_cast(origin,ray,30)
    if point is not None:hits.append({'mesh':mesh,'distance':d})
   rays.append({'ndc':[u,v],'nearest_hit':min(hits,key=lambda x:x['distance']) if hits else None})
 results.append({'id':name,'stop_position':pos,'look_target':target,'fov':30,'aspect':1586/927,'opaque_hits':sum(r['nearest_hit'] is not None for r in rays),'ray_count':25,'rays':rays,'limitations':'Single sampled pose/ray fan, not continuous coverage, near-plane sweep or approved choreography.'})
(R/'docs/phase-2a-s0-m0/evidence/corridor-occlusion.json').write_text(json.dumps(results,indent=2));print([(r['id'],r['opaque_hits']) for r in results])
