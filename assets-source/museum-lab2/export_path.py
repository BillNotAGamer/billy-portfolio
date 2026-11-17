"""LAB2 original open desktop/mobile camera and look-target Bezier paths.
Blender Z-up -> Three Y-up: (x,z,-y). Reuses LAB1 sampled-path workflow.
"""
import bpy,json,math,sys
from pathlib import Path
from mathutils import Vector
R=Path.cwd();S=R/'assets-source/museum-lab2';O=R/'public/prototype-assets/museum-lab2';D=R/'docs/phase-2a-lab2'
EDIT='--export-edited' in sys.argv
if not EDIT:
 assert not (S/'living-museum.blend').exists(),'Preserve existing source'
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 def curve(name,points):
  c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';sp=c.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
  for b,p in zip(sp.bezier_points,points):b.co=(p[0],-p[2],p[1]);b.handle_left_type='AUTO';b.handle_right_type='AUTO'
  o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o)
 pos=[(-24,10,34),(-16,7.5,27),(-6.5,4.3,17),(-1.2,2.8,9),(.7,2.6,1),(1.2,2.6,-4.5),(4,2.9,-10.5),(4.8,3.6,-15),(0,4.5,-18)]
 mobile=pos[:7]+[(4.5,3.8,-12.8),(0,5.2,-13.5)]
 targets=[(0,4,0),(0,4,1),(.5,3,2),(.7,3,0),(1,3,-8),(2.3,3,-11),(1.5,4,-25),(0,4,-34),(0,3.3,-35)]
 curve('LAB2_DESKTOP',pos);curve('LAB2_MOBILE',mobile);curve('LAB2_LOOK',targets)
 bpy.ops.wm.save_as_mainfile(filepath=str(S/'living-museum.blend'))
def sample(name,t):
 obj=bpy.data.objects[name];b=obj.data.splines[0].bezier_points;q=t*(len(b)-1);i=min(int(q),len(b)-2);u=q-i;a,c=b[i],b[i+1];v=obj.matrix_world@(a.co*(1-u)**3+a.handle_right*3*(1-u)**2*u+c.handle_left*3*(1-u)*u*u+c.co*u**3);return [v.x,v.z,-v.y]
rows=[{'t':i/320,'position':sample('LAB2_DESKTOP',i/320),'mobile':sample('LAB2_MOBILE',i/320),'target':sample('LAB2_LOOK',i/320)} for i in range(321)]
beats=[0,.22,.48,.70,1]
for beat in range(4):
 a=beat*80;b=a+80;dist=[0.]
 for x,y in zip(rows[a:b],rows[a+1:b+1]):dist.append(dist[-1]+(Vector(x['position'])-Vector(y['position'])).length)
 for j,d in enumerate(dist):rows[a+j]['progress']=beats[beat]+(beats[beat+1]-beats[beat])*d/dist[-1]
out=Path(sys.argv[sys.argv.index('--export-edited')+1]) if EDIT else O/'journey.json'
assert not out.exists(),'Choose new export output'
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps({'version':1,'open':True,'coordinates':'Three Y-up (Blender.x, Blender.z, -Blender.y)','beats':beats,'samples':rows},indent=2),encoding='utf8')
print('Exported321 samples with four arc-length narrative intervals')
