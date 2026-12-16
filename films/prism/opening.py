"""Two lighting setups for the same animated kinetic sculpture. Run inside Blender."""
from pathlib import Path
from math import pi, sin, cos
from mathutils import Vector
import sys
import bpy

preview = '--sample' in sys.argv
base = Path(__file__).resolve().parents[2] / '.work/prism'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 11 if preview else 22
sc.cycles.use_denoising = True
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = .027
sc.cycles.max_bounces = 7
sc.cycles.diffuse_bounces = 3
sc.cycles.glossy_bounces = 5
sc.cycles.use_animated_seed = False
sc.render.resolution_x = 1920
sc.render.resolution_y = 1080
sc.render.resolution_percentage = 50 if preview else 100
sc.render.use_persistent_data = True
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 99
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.threads_mode = 'FIXED'
sc.render.threads = 5
prefs = bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type = 'METAL'
    prefs.refresh_devices()
    if any(d.type == 'METAL' for d in prefs.devices):
        for device in prefs.devices:
            device.use = device.type == 'METAL'
        sc.cycles.device = 'GPU'
except (TypeError, ValueError):
    pass
sc.world = bpy.data.worlds.new('Vault')
sc.world.use_nodes = True
sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.055, .034, .118, 1)

def make(name, data, xyz):
    obj = bpy.data.objects.new(name, data)
    sc.collection.objects.link(obj)
    obj.location = xyz
    return obj

def coat(rgb, metal=0, rough=.25, enamel=0):
    mat = bpy.data.materials.new('Finish')
    mat.use_nodes = True
    p = mat.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value = (*rgb, 1)
    p['Metallic'].default_value = metal
    p['Roughness'].default_value = rough
    p['Coat Weight'].default_value = enamel
    p['Coat Roughness'].default_value = .095
    return mat

def finish(surface, parent=None, radius=0):
    obj = bpy.context.object
    obj.data.materials.append(surface)
    if parent:
        obj.parent = parent
    for face in obj.data.polygons:
        face.use_smooth = True
    if radius:
        edge = obj.modifiers.new('Soft edge', 'BEVEL')
        edge.width, edge.segments = radius, 6
        obj.modifiers.new('Machined face', 'WEIGHTED_NORMAL')
    return obj

def point_at(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()

def panel(p, rgb, size, intensity, target=(0,0,2.15)):
    lamp = bpy.data.lights.new('Softbox', 'AREA')
    lamp.color, lamp.energy = rgb, intensity
    lamp.shape = 'RECTANGLE'
    lamp.size, lamp.size_y = size
    ob = make('Softbox', lamp, p)
    point_at(ob, target)
    return ob

silver = coat((.75,.74,.99),.96,.144,.28)
pearl = coat((.77,.69,.94),.39,.191,.48)
lilac = coat((.208,.07,.7),.67,.2,.36)
indigo = coat((.042,.021,.138),.39,.27,.25)
rose = coat((.99,.26,.58),.79,.152,.32)
bpy.ops.mesh.primitive_plane_add(size=80)
finish(coat((.067,.046,.13),.52,.305))
bpy.ops.mesh.primitive_cube_add(location=(0,5,7),scale=(24,.22,8))
finish(coat((.07,.039,.182),.16,.52))
for i in range(-21,22):
    bpy.ops.mesh.primitive_cylinder_add(radius=.192,depth=13,vertices=40,location=(i*.3875,4.76,6.42))
    finish(indigo)
for r, z, h, m in [(1.62,.15,.3,indigo),(1.61,.32,.055,silver),(1.56,.41,.15,lilac),
                   (1.31,.524,.09,silver),(.58,.72,.34,indigo),(.53,.91,.06,rose)]:
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=144,location=(0,0,z))
    finish(m,radius=min(.046,h*.32))
hub = (0,0,2.62)
rotors = []
for k, (radius, thick, metal) in enumerate([(1.54,.104,silver),(1.285,.147,lilac),(.977,.08,rose)]):
    arm = make('Gimbal',None,hub)
    rotors.append(arm)
    for band, width, mat in [(0,thick,metal),(.84*thick,.238*thick,pearl),(-.84*thick,.19*thick,silver)]:
        bpy.ops.mesh.primitive_torus_add(major_radius=radius,minor_radius=width,major_segments=156,minor_segments=36,location=(0,0,band))
        finish(mat,arm)
    for j in range(2):
        a = k*1.7 + j*pi
        bpy.ops.mesh.primitive_uv_sphere_add(radius=thick*1.54,segments=56,ring_count=28,location=(radius*cos(a),radius*sin(a),0))
        finish([rose,silver,lilac][k],arm)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.698,segments=112,ring_count=65,location=hub)
finish(pearl)
panel((-3.8,-4.9,5.9),(1,.94,.99),(3.4,3.4),650)
accents = [
    panel((3.6,.75,4.44),(.045,.62,1),(1.12,6.9),946),
    panel((-3,1.96,4.71),(1,.041,.31),(1.03,5),858),
    panel((1.02,-.5,6.33),(.83,.68,1),(5,.938),548),
    panel((.24,2.9,2.73),(.45,.086,1),(2.6,1.55),471,(0,4.77,2.58)),
    panel((-1.4,-3.96,.67),(.31,.197,1),(3,.53),331),
]
cam = make('Camera',bpy.data.cameras.new('Camera'), (0,-10,3.17))
sc.camera = cam
cam.data.lens = 49
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 3.1

for i in ([0,90,179] if preview else range(180)):
    f = i/179
    a = f*f*(3-2*f)
    for k,o in enumerate(rotors):
        o.rotation_euler = [(1.29+.38*sin(3*f),.02+.37*f,.61-1.3*f),
                            (.63+1.42*f,-.6,.29-2.65*f),
                            (1.94-.78*f,.3+.58*f,-.95+2.37*f)][k]
    angle = -.32 + .64*f
    distance = 9.78+2.67*a
    cam.location = (distance*sin(angle),-distance*cos(angle),3.72+.43*sin(3*f))
    point_at(cam, (0,0,2.61-.52*a))
    cam.data.dof.focus_distance = (cam.location-Vector(hub)).length - .31
    for on in [False,True]:
        if not preview and ((on and i<12) or (not on and i>=156)):
            continue
        folder = base / (('sample-' if preview else 'hook-') + ('studio' if on else 'key'))
        folder.mkdir(parents=True,exist_ok=True)
        output = folder / f'{i:04d}.jpg'
        if output.exists() and not preview:
            continue
        for o in accents:
            o.hide_render = not on
        temp = output.with_suffix('.tmp.jpg')
        sc.render.filepath = str(temp)
        bpy.ops.render.render(write_still=True)
        temp.replace(output)
