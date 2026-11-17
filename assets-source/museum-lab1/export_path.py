"""Original LAB1 open Bezier camera and look-target curves. Export sampled Blender spline."""
import bpy,json,math
from pathlib import Path
from mathutils import Vector
R=Path.cwd();S=R/'assets-source/museum-lab1';O=R/'public/prototype-assets/museum-lab1';assert not (S/'journey-path.blend').exists()
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def cv(p):return (p[0],-p[2],p[1])
def curve(name,points):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';sp=c.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
 for b,p in zip(sp.bezier_points,points):b.co=cv(p);b.handle_left_type='AUTO';b.handle_right_type='AUTO'
 obj=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(obj);return sp
camera=curve('LAB1_camera_open',[(0,2.4,16),(.7,2.4,10),(-.4,2.5,4),(-1.3,2.6,-3),(-.6,2.7,-10),(1.6,2.8,-16),(3.4,3.1,-20)])
target=curve('LAB1_look_target',[(0,3,-3),(0,3,-8),(0,3,-13),(0,3,-18),(0,3,-24),(0,3.3,-28),(0,3.4,-28)])
def bezier(sp,t):
 count=len(sp.bezier_points)-1;q=min(t,1)*count;i=min(int(q),count-1);u=q-i;a=sp.bezier_points[i];b=sp.bezier_points[i+1];return a.co*(1-u)**3+a.handle_right*3*(1-u)**2*u+b.handle_left*3*(1-u)*u*u+b.co*u**3
def unc(p):return [p.x,p.z,-p.y]
samples=[{'t':i/240,'position':unc(bezier(camera,i/240)),'target':unc(bezier(target,i/240))} for i in range(241)]
# Resample by camera arc length so native scroll mapping does not inherit segment-speed jumps.
d=[0.]
for a,b in zip(samples,samples[1:]):d.append(d[-1]+(Vector(a['position'])-Vector(b['position'])).length)
for row,length in zip(samples,d):row['progress']=length/d[-1]
assert all(-4<r['position'][0]<4 and r['position'][1]>2 for r in samples)
(O/'camera-path.json').write_text(json.dumps({'version':1,'open':True,'source':'original Blender Bezier spline','coordinates':'Three Y-up: (Blender.x,Blender.z,-Blender.y)','length':d[-1],'samples':samples},indent=2),encoding='utf8')
bpy.ops.wm.save_as_mainfile(filepath=str(S/'journey-path.blend'))
print('Exported241 samples, length',d[-1])
