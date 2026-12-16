"""Import the shared mesh stream into Blender and render the selected studies."""
import bpy, json, math, sys, os, struct
from mathutils import Vector
from pathlib import Path
root=Path.cwd()
args=sys.argv[sys.argv.index('--')+1:]
width=int(args[0])
samples=int(args[1])
mesh_path=Path('.work/desk' if args[2:]==['desk-ao'] else '.work/room')
s=json.loads(mesh_path.with_suffix('.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=samples
scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.018
scene.render.resolution_x=width
scene.render.resolution_y=round(width*9/16)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=95
scene.render.threads_mode='FIXED'
scene.render.threads=8
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
def mat(i,spec):
    m=bpy.data.materials.new('Surface %s'%i)
    m.use_nodes=True
    node=m.node_tree.nodes.get("Principled BSDF")
    node.inputs['Base Color'].default_value=(*spec[:3],1)
    node.inputs['Metallic'].default_value=spec[3]
    node.inputs['Roughness'].default_value=spec[4]
    if i in (0,1,6):
        noise=m.node_tree.nodes.new('ShaderNodeTexNoise')
        coord=m.node_tree.nodes.new('ShaderNodeTexCoord')
        m.node_tree.links.new(coord.outputs['Object'],noise.inputs['Vector'])
        noise.inputs['Scale'].default_value=95
        noise.inputs['Detail'].default_value=3
        bump=m.node_tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.27
        bump.inputs['Distance'].default_value=.005
        m.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs['Normal'],node.inputs['Normal'])
    return node
materials=[mat(i,t) for i,t in enumerate(s['mats'])]
def add(name,data):
    ob=bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    return ob
def xyz(v):return Vector((v[0],-v[2],v[1]))
with mesh_path.with_suffix('.bin').open('rb') as f:
    for entry in s['objects']:
        n=entry['n']
        read=lambda:[(x,-z,y) for x,y,z in struct.iter_unpack('<fff',f.read(n*12))]
        p=read()
        norm=read()
        mesh=bpy.data.meshes.new('Shape')
        mesh.from_pydata(p,[],[(j,j+1,j+2) for j in range(0,n,3)])
        mesh.update()
        mesh.shade_smooth()
        mesh.normals_split_custom_set_from_vertices(norm)
        add('Courtyard',mesh)
        mesh.materials.append(bpy.data.materials['Surface %s'%entry['m']])
scene.world=bpy.data.worlds.new('Sky')
scene.world.use_nodes=True
sky=scene.world.node_tree.nodes['Background'].inputs[0]
sky.default_value=(*s['sky'],1)
sun=add('Sun',bpy.data.lights.new('Sun','SUN'))
sun.data.color=[k/s['power'][0] for k in s['power']]
sun.rotation_euler=(-xyz(s['sun'])).to_track_quat('-Z','Y').to_euler()
cam=add('Camera',bpy.data.cameras.new('Camera'))
cam.location=xyz(s['eye'])
cam.rotation_euler=(xyz(s['aim'])-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.sensor_fit='VERTICAL'
cam.data.angle_y=math.radians(s['fov'])
scene.camera=cam
def capture_desk():
    # Return the AO node's scalar output as linear grayscale, without scene lights.
    # The common C++ lighting pass later applies each engine's visibility field.
    material=bpy.data.materials.new('Desk visibility')
    material.use_nodes=True
    tree=material.node_tree
    tree.nodes.clear()
    ao=tree.nodes.new('ShaderNodeAmbientOcclusion')
    ao.inputs['Distance'].default_value=.36
    ao.samples=8
    emit=tree.nodes.new('ShaderNodeEmission')
    out=tree.nodes.new('ShaderNodeOutputMaterial')
    tree.links.new(ao.outputs['AO'],emit.inputs['Color'])
    tree.links.new(emit.outputs[0],out.inputs['Surface'])
    for obj in scene.objects:
        if obj.type=='MESH':obj.data.materials[0]=material
    scene.cycles.use_adaptive_sampling=False
    scene.cycles.use_denoising=False
    scene.cycles.max_bounces=0
    scene.view_settings.look='None'
    scene.view_settings.view_transform='Raw'
    scene.render.dither_intensity=0
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='BW'
    scene.render.image_settings.color_depth='8'
    scene.render.filepath=str(root/'.work/blender-ao.png')
    bpy.ops.render.render(write_still=True)

for mode in args[2:]:
    if mode=='desk-ao':
        capture_desk()
        continue
    scene.cycles.diffuse_bounces={'direct':0,'once':1}.get(mode,5)
    scene.cycles.glossy_bounces=4
    sun.data.angle=math.radians({'soft':19,'hard':.02}.get(mode,2.4))
    sun.data.energy=0 if mode=='sky' else s['power'][0]
    materials[3].inputs['Roughness'].default_value=.57 if mode=='rough' else s['mats'][3][4]
    materials[3].inputs['Metallic'].default_value=0 if mode=='matte' else 1
    scene.view_settings.view_transform={'standard':'Standard','filmic':'Filmic'}.get(mode,'AgX')
    scene.view_settings.look='None' if mode in ('standard','filmic') else 'AgX - Medium High Contrast'
    scene.cycles.samples=2 if mode in ("noisy","denoised") else samples
    scene.cycles.use_denoising=mode!="noisy"
    cam.data.dof.use_dof=mode=="dof"
    cam.data.dof.focus_distance=7.0
    cam.data.dof.aperture_fstop=.4
    scene.view_settings.exposure=1.5 if mode=="bright" else 0
    scene.render.filepath=str(root/('media/blender-'+mode+'.jpg'))
    bpy.ops.render.render(write_still=True)
