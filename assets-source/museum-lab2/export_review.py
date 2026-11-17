"""Export the currently loaded edited LAB2 .blend to a NEW review JSON.
Blender --background <source.blend> --python export_review.py -- <new-output.json>
"""
import bpy,json,sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);assert not out.exists(),'Preserve reviewed outputs'
def sample(name,t):
 obj=bpy.data.objects[name];b=obj.data.splines[0].bezier_points;q=t*(len(b)-1);i=min(int(q),len(b)-2);u=q-i;a,c=b[i],b[i+1];v=obj.matrix_world@(a.co*(1-u)**3+a.handle_right*3*(1-u)**2*u+c.handle_left*3*(1-u)*u*u+c.co*u**3);return [v.x,v.z,-v.y]
rows=[{'t':i/320,'position':sample('LAB2_DESKTOP',i/320),'mobile':sample('LAB2_MOBILE',i/320),'target':sample('LAB2_LOOK',i/320),'mobileTarget':sample('LAB2_MOBILE_LOOK',i/320)} for i in range(321)];beats=[0,.22,.48,.70,1]
for beat in range(4):
 a=beat*80;b=a+80;d=[0.]
 for x,y in zip(rows[a:b],rows[a+1:b+1]):d.append(d[-1]+(Vector(x['position'])-Vector(y['position'])).length)
 for j,value in enumerate(d):rows[a+j]['progress']=beats[beat]+(beats[beat+1]-beats[beat])*value/d[-1]
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps({'version':1,'open':True,'coordinates':'Three Y-up (Blender.x, Blender.z, -Blender.y)','beats':beats,'samples':rows},indent=2),encoding='utf8')
