"""Expose a high-range frame and a physical focus rack from the shared Cycles scene.
Run after geometry export, from the project root with Blender in background mode.
"""
import runpy, sys
sys.argv=sys.argv[:sys.argv.index('--')+1]+['960','26']
scope=runpy.run_path('engines/cycles.py')
globals().update({k:v for k,v in scope.items() if not k.startswith('_')})
scene.cycles.diffuse_bounces=5
scene.cycles.glossy_bounces=4
sun.data.angle=math.radians(2.4)
sun.data.energy=s['power'][0]
scene.render.image_settings.file_format='OPEN_EXR'
scene.render.image_settings.color_depth='16'
scene.render.filepath=str(root/'.work/range.exr')
bpy.ops.render.render(write_still=True)
# Compact per-channel logarithmic encoding retains light above display white.
img=bpy.data.images.load(scene.render.filepath)
import numpy as np
pixels=np.empty(960*540*4,dtype=np.float32)
img.pixels.foreach_get(pixels)
rgb=pixels.reshape(540,960,4)[::-1,:,:3]
rgb=np.round(np.log2(np.clip(rgb,2.0**-10,2.0**5))*17+170).clip(0,255).astype(np.uint8)
with open(root/'.work/log-light.ppm','wb') as stream:
    stream.write(b'P6\n960 540\n255\n')
    stream.write(rgb.tobytes())
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=94
cam.data.dof.use_dof=True
cam.data.dof.aperture_fstop=.23
for i in range(7):
    cam.data.dof.focus_distance=1/((1-i/6)/5.98+(i/6)/11)
    scene.render.filepath=str(root/('media/focus-%d.jpg'%i))
    bpy.ops.render.render(write_still=True)
