"""Re-export the currently loaded editable LAB1 .blend to a NEW named JSON file.
Run Blender --background <edited.blend> --python this.py -- <new-output.json>.
Never overwrites reviewed runtime/evidence files.
"""
import bpy,json,sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);assert not out.exists(),'Choose a new output path'
cam=bpy.data.objects['LAB1_camera_open'];look=bpy.data.objects['LAB1_look_target']
def sample(obj,t):
 sp=obj.data.splines[0];q=t*(len(sp.bezier_points)-1);i=min(int(q),len(sp.bezier_points)-2);u=q-i;a,b=sp.bezier_points[i:i+2]
 v=obj.matrix_world@(a.co*(1-u)**3+a.handle_right*3*(1-u)**2*u+b.handle_left*3*(1-u)*u*u+b.co*u**3)
 return [v.x,v.z,-v.y]
rows=[{'t':i/240,'position':sample(cam,i/240),'target':sample(look,i/240)} for i in range(241)];distances=[0.]
for a,b in zip(rows,rows[1:]):distances.append(distances[-1]+(Vector(a['position'])-Vector(b['position'])).length)
for row,distance in zip(rows,distances):row['progress']=distance/distances[-1]
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps({'version':1,'open':True,'source':'edited Blender Bezier curves','coordinates':'Three Y-up: (Blender.x,Blender.z,-Blender.y)','length':distances[-1],'samples':rows},indent=2),encoding='utf8')
