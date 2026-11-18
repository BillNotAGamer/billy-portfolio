import bpy,math,random,json,sys,pathlib,bmesh
from mathutils import Vector
R=pathlib.Path(__file__).resolve().parents[2]; out=R/'public/museum/astra';out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);random.seed(71)
def xyz(p):return(p[0],-p[2],p[1])
def mat(n,c,rough=.6,metal=0):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m
stone=mat('Travertine',(0.64,.53,.38),.78);dark=mat('Basalt',(.065,.073,.068),.62);bronze=mat('Bronze',(.23,.16,.085),.35,.72);red=mat('Oxide',(.35,.065,.025),.53,.25);floor=mat('Limestone',(.45,.40,.31),.48);glass=mat('Glass',(.20,.32,.32),.13,.45);glass.diffuse_color=(.2,.32,.32,.28);g=glass.node_tree.nodes.get('Principled BSDF');g.inputs['Alpha'].default_value=.28;glass.surface_render_method='DITHERED'
light=mat('Light',(.95,.72,.39));p=light.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(1,.69,.32,1);p.inputs['Emission Strength'].default_value=3
# Original restrained mineral bitmap; stable UV mapping; packed source and GLB.
import numpy as np
a=np.random.default_rng(71).random((512,512)); yy,xx=np.mgrid[0:512,0:512]
v=.88+.07*a+.025*np.sin(yy*.11+np.sin(xx*.012)*3)
pixels=np.ones((512,512,4),dtype=np.float32);pixels[:,:,:3]=v[:,:,None]
im=bpy.data.images.new('Original_mineral_grain',512,512);im.pixels.foreach_set(pixels.ravel());im.pack()
for m in [stone,floor]:
 nt=m.node_tree;p=nt.nodes.get('Principled BSDF');tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
 mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[1].default_value=m.diffuse_color;nt.links.new(tex.outputs['Color'],mix.inputs[2]);nt.links.new(mix.outputs[0],p.inputs['Base Color'])
 # glTF ignores arbitrary mix: keep diffuse in export and retain procedural source for offline study.
def finish(o,n,m,bevel=.04):
 o.name=n;o.data.materials.append(m)
 if bevel:
  b=o.modifiers.new('Edge profile','BEVEL');b.width=bevel;b.segments=2
  o.modifiers.new('Area weighted normals','WEIGHTED_NORMAL')
 return o
def box(n,p,s,m,bevel=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p));o=bpy.context.object;o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,n,m,bevel)
def mesh(n,verts,faces,m):
 me=bpy.data.meshes.new(n);me.from_pydata([xyz(v)for v in verts],[],faces);me.update();bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free();o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);finish(o,n,m,.035)
 bpy.context.view_layer.objects.active=o;o.select_set(True)
 for f in me.polygons:f.use_smooth=False
 return o
def ribbon(n,points,m): # each station is x,z, bottom,top,width
 vs=[]
 for x,z,b,t,w in points:vs.extend([(x,b,z),(x+w,b,z),(x+w,t,z),(x,t,z)])
 fs=[]
 for i in range(len(points)-1):
  for j in range(4):fs.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
 fs.extend([(3,2,1,0),tuple((len(points)-1)*4+j for j in range(4))]);return mesh(n,vs,fs,m)
# ONE continuous court: rising wing, rear abutment and supported bridge.
pts=[]
for i in range(41):
 t=i/40;z=27-40*t;x=9-4.1*math.sin(t*math.pi*.85);h=20-10*t+1.5*math.sin(t*math.pi)
 pts.append((x,z,h-3.8,h,3.6))
ribbon('Mineral_Wing_Crown',pts,stone)
ribbon('Wing_outer_return',[(x+2.35,z,0,h,1.1)for x,z,b,h,w in pts],stone)
for i in range(0,40,4):
 x,z,b,h,w=pts[i];box('Wing_floor_'+str(i),(x+1.5,h*.44,z),(2.2,.18,4.1),bronze)
 # thick sculpted piers lean into the roof, recessed glazing behind
 x2,z2,_,h2,_=pts[min(i+4,40)]
 if i in [12,28]: mesh('Wing_pier_'+str(i),[(x-.7,0,z),(x+.25,0,z),(x+.5,h-3.8,z),(x-.3,h-3.8,z),(x-.7,0,z-.65),(x+.25,0,z-.65),(x+.5,h-3.8,z-.65),(x-.3,h-3.8,z-.65)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],stone)
 mesh('Glazing_'+str(i),[(x+.7,.3,z-.25),(x2+.7,.3,z2+.2),(x2+.7,h2-3.9,z2+.2),(x+.7,h-3.9,z-.25)],[(0,1,2,3)],glass)
 for k in range(2):
  f=k/2;gx=x+(x2-x)*f+.68;gz=z+(z2-z)*f
  box('Mullion',(gx,h*.5,gz),(.07,h-1,.09),bronze,.008)
ribbon('Low_counterwall',[(-24+14*t,35-33*t,0,1.4+2.2*t,1.3)for t in [i/20 for i in range(21)]],stone)
box('Left_abutment',(-7,6,-2),(3,12,6),stone)
box('Bridge_soffit',(0,5.2,-1),(13,1,5),bronze)
box('Bridge_mineral_cap',(0,8.1,-1),(13,.7,5.5),stone)
box('Bridge_glass',(0,6.8,1.4),(11,2.5,.12),glass,.02)
box('Oxide_bearing',(5.8,2.4,-.6),(.8,4.8,4),red)
for x in range(-5,6):box('Bridge_mullion',(x,6.7,1.3),(.07,2.6,.12),bronze,.005)
box('Court_ground',(0,-.2,11),(220,.4,220),floor)
# Expansion joints articulate scale with low geometric cost.
for x in range(-24,26,4):box('Paving_joint',(x,.006,13),(.014,.008,54),bronze,0)
for z in range(-12,42,4):box('Paving_joint',(0,.007,z),(50,.008,.014),bronze,0)
# Reflecting water court away from walkable center
water=mat('Water',(.055,.11,.10),.12,.7)
box('Reflecting_basin',(-17,.03,9),(7,.08,21),dark);box('Water_surface',(-17,.09,9),(6.6,.02,20.6),water,0)
# Covered entrance opens directly into shadow gallery.
box('Threshold_left',(-6,2.5,-8),(1,5,12),stone);box('Threshold_right',(6,2.5,-8),(1,5,12),dark)
box('Threshold_roof',(0,5.1,-8),(13,.5,12),dark)
for z in [-3,-7,-11]:
 box('Passage_portal_left',(-5.4,2.5,z),(.35,5,.4),bronze)
 box('Passage_light',(-5.18,2.4,z),(.035,4.5,.08),light,0)
box('Gallery_floor',(0,-.15,-42),(34,.3,59),dark)
ribbon('Gallery_left',[(-17,z,0,7+5*min(1,(-z-14)/12),.8)for z in [-14,-20,-26,-72]],dark)
ribbon('Gallery_right',[(16.6,z,0,7+5*min(1,(-z-14)/12),.8)for z in [-14,-20,-26,-72]],dark)
box('Gallery_end',(0,6,-72),(34,12,.8),stone)
ribbon('Gallery_roof_left',[(-17,z,7+5*min(1,(-z-14)/12),7.5+5*min(1,(-z-14)/12),12)for z in [-14,-20,-26,-72]],dark)
ribbon('Gallery_roof_right',[(5,z,7+5*min(1,(-z-14)/12),7.5+5*min(1,(-z-14)/12),12)for z in [-14,-20,-26,-72]],dark)
for z in range(-18,-71,-7):
 for x in [-16,16]:box('Gallery_rib',(x,(7+5*min(1,(-z-14)/12))/2,z),(.45,7+5*min(1,(-z-14)/12),.55),bronze);box('Gallery_uplight',(x*.98,1.2,z),(.08,2.4,.1),light,0)
# Slotted skylight: physical ribs and void, not a background picture.
for z in range(-15,-71,-3):box('Skylight_baffle',(0,7+5*min(1,(-z-14)/12),z),(10,.25,.15),bronze,.015)
# Three original exhibits. Hierarchies allow reversible layer/duality/language interactions.
def group(name):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);return o
def parent_since(g,old):
 for o in set(bpy.context.scene.objects)-old:
  if o!=g:o.parent=g
def cylinder(n,p,r,d,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=d,location=xyz(p));return finish(bpy.context.object,n,m,.03)
for name,p in [('Freight',(-8,0,-29)),('Hospitality',(7,0,-41)),('Portal',(-7,0,-52))]:
 cylinder(name+'_plinth',(p[0],.3,p[2]),4.3,.6,dark)
 cylinder(name+'_light',(p[0],.61,p[2]),4.0,.025,light)
 cylinder(name+'_top',(p[0],.68,p[2]),3.95,.12,dark)
g=group('Exhibit_Freight')
for i in range(5):
 layer=group('Freight_dimension_'+str(i));layer.parent=g
 old=set(bpy.context.scene.objects)
 box('Freight_layer_'+str(i),(-8+i*.45,2.6+i*.45,-29+i*.6),(3.6,3.8,.22),stone if i%2==0 else red)
 for j in range(3):box('Freight_record',(-9+j*.85+i*.45,2.1+i*.45,-28.8+i*.6),(.65,.2,.18),bronze,.015)
 parent_since(layer,old)
g=group('Exhibit_Hospitality');old=set(bpy.context.scene.objects)
for side in [-1,1]:
 vs=[];fs=[];count=80
 for i in range(count+1):
  t=i/count;a=t*math.pi*1.35+(0 if side==1 else math.pi);radius=2.05 if side==1 else 2.55
  low=.9+t*2.7;high=low+.85
  for rr,yy in [(radius-.10,low),(radius+.10,low),(radius+.10,high),(radius-.10,high)]:
   vs.append((7+rr*math.cos(a),yy,-41+rr*math.sin(a)))
 for i in range(count):
  for j in range(4):fs.append((4*i+j,4*i+(j+1)%4,4*(i+1)+(j+1)%4,4*(i+1)+j))
 fs.extend([(3,2,1,0),tuple(4*count+j for j in range(4))])
 o=mesh('Hospitality_ribbon',vs,fs,stone if side==1 else red)
 for f in o.data.polygons:
  if f.index<count*4 and f.index%4 in [1,3]:f.use_smooth=True
parent_since(g,old)
g=group('Exhibit_Portal');old=set(bpy.context.scene.objects)
for side in [-1,1]:
 box('Portal_frame',(-7+side*1.4,3,-52),(2.4,4.6,.22),bronze)
 box('Portal_glass',(-7+side*1.4,3,-51.83),(2.18,4.35,.08),glass,.01)
 for j in range(6):box('Portal_signal',(-7+side*1.4,1.6+j*.5,-51.74),(1.6,.035,.03),light,0)
parent_since(g,old)
# Maker: a quiet mineral writing table under a circular suspended light.
box('Maker_table',(0,1.1,-66),(7,.25,2.6),stone)
for x in [-2.7,2.7]:box('Maker_support',(x,.5,-66),(.25,1,2.2),bronze)
bpy.ops.mesh.primitive_torus_add(major_radius=3,minor_radius=.035,major_segments=96,minor_segments=8,location=xyz((0,6,-66)));finish(bpy.context.object,'Maker_halo',light,0)

# A grounded inclined mineral buttress articulates the rising end of the wing.
mesh('Inclined_wing_buttress',[(6,0,30),(9.6,0,30),(12.6,20,27),(9,20,27),(6,0,27.5),(9.6,0,27.5),(12.6,20,24.5),(9,20,24.5)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],stone)
box('Gallery_front_left',(-11.3,3.5,-14),(11.4,7,.8),stone)
box('Gallery_front_right',(11.3,3.5,-14),(11.4,7,.8),dark)
box('Gallery_front_header',(0,6.1,-14),(11.2,1.8,.8),dark)

# Editable original tree geometry adds scale; no imported stock assets.
bark=mat('Bark',(.12,.10,.065),.9);leaf=mat('Olive',(.19,.23,.09),.85)
for tx,tz in [(15,32)]:
 cylinder('Tree_trunk',(tx,2.4,tz),.17,4.8,bark)
 for k in range(35):
  a=random.random()*math.tau;r=random.random()*3
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1,location=xyz((tx+math.cos(a)*r,4+random.random()*2.8,tz+math.sin(a)*r)))
  o=bpy.context.object;o.scale=(1.0,.8,.35);finish(o,'Foliage',leaf,0)
# Native camera/source and offline diagnostic.
def camera(n,pos,target):
 bpy.ops.object.camera_add(location=xyz(pos));c=bpy.context.object;c.name=n;c.rotation_euler=(Vector(xyz(target))-c.location).to_track_quat('-Z','Y').to_euler();c.data.lens=32;return c
hero=camera('Arrival_camera',(-22,5.5,58),(1,8,5));bpy.context.scene.camera=hero
bpy.ops.object.light_add(type='SUN',location=(0,0,20));sun=bpy.context.object;sun.rotation_euler=(.5,-.4,-.6);sun.data.energy=3;sun.data.angle=.12
bpy.context.scene.world=bpy.data.worlds.new('Warm daylight');bpy.context.scene.world.use_nodes=True;bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.65,.8,1);bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.35
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.render.resolution_x=1200;scene.render.resolution_y=750;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'

journey=json.loads((R/'assets-source/astra/journey.json').read_text())
for name,values in [('Journey_positions',journey['positions']),('Journey_targets',journey['targets'])]:
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';sp=c.splines.new('POLY');sp.points.add(len(values)-1)
 for p,v in zip(sp.points,values):p.co=(*xyz(v),1)
 ob=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(ob);ob.hide_render=True
 ob['purpose']='Editable key poses; runtime uses per-interval smoothstep, not the linear polyline.'

bpy.ops.wm.save_as_mainfile(filepath=str(R/'assets-source/astra/museum.blend'))
# export actual original geometry, no cameras/lights; native source preserved.
bpy.ops.export_scene.gltf(filepath=str(out/'museum.glb'),export_format='GLB',export_cameras=False,export_lights=False,export_apply=True)
inventory=[{'name':o.name,'type':o.type,'vertices':len(o.data.vertices)if o.type=='MESH'else 0}for o in scene.objects]
(R/'docs/astra/ASSET_INVENTORY.json').write_text(json.dumps(inventory,indent=2))
scene.render.filepath=str(R/'docs/astra/evidence/blender-arrival-delivery.png');bpy.ops.render.render(write_still=True)
