import bpy,json
from pathlib import Path
R=Path.cwd();S=R/'assets-source/museum-lab2';O=R/'public/prototype-assets/museum-lab2';assert not (S/'living-museum-polish.blend').exists()
# Only mobile framing changes; camera positions/desktop look curves are retained.
points=[(0,11,0),(0,9,1),(.5,6,2),(.7,3,0),(1,3,-8),(2.3,3,-11),(1.5,4,-25),(0,4,-34),(0,3.3,-35)]
c=bpy.data.curves.new('LAB2_MOBILE_LOOK','CURVE');c.dimensions='3D';sp=c.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
for b,p in zip(sp.bezier_points,points):b.co=(p[0],-p[2],p[1]);b.handle_left_type='AUTO';b.handle_right_type='AUTO'
o=bpy.data.objects.new('LAB2_MOBILE_LOOK',c);bpy.context.collection.objects.link(o)
bpy.ops.wm.save_as_mainfile(filepath=str(S/'living-museum-polish.blend'))
# Start with exactly the existing arc-length/progress and camera samples.
data=json.loads((O/'journey.json').read_text(encoding='utf8'))
for row in data['samples']:
 q=row['t']*8;i=min(int(q),7);u=q-i;a,b=sp.bezier_points[i:i+2];v=a.co*(1-u)**3+a.handle_right*3*(1-u)**2*u+b.handle_left*3*(1-u)*u*u+b.co*u**3;row['mobileTarget']=[v.x,v.z,-v.y]
assert not (O/'journey-polish.json').exists();(O/'journey-polish.json').write_text(json.dumps(data,indent=2),encoding='utf8')
