"""Drive the atlas Cycles rig along the common camera path."""
import json
import runpy
from pathlib import Path
from math import radians

base = Path(__file__).resolve().parents[2]
rig = runpy.run_path(str(base / 'engines/cycles.py'))
camera, scene, sun, xyz = [rig[k] for k in ('cam', 'scene', 'sun', 'xyz')]
config = json.loads(Path('drive.json').read_text())
scene.render.resolution_y = config['height']
scene.render.threads = 5
prefs = rig['bpy'].context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type = 'METAL'
    prefs.refresh_devices()
    if any(d.type == 'METAL' for d in prefs.devices):
        for device in prefs.devices:
            device.use = device.type == 'METAL'
        scene.cycles.device = 'GPU'
except (TypeError, ValueError):
    pass
scene.render.use_persistent_data = True
scene.render.image_settings.quality = 98
scene.cycles.diffuse_bounces = 5
scene.cycles.glossy_bounces = 4
scene.cycles.use_animated_seed = False
sun.data.energy = rig['s']['power'][0]
sun.data.angle = radians(2.4)
for i in config['frames']:
    path = Path(config['path']) / f'{i:04d}.jpg'
    if path.is_file() and len(config['frames']) > 3:
        continue
    key = config['track'][i]
    camera.location = xyz(key['eye'])
    camera.rotation_euler = (xyz(key['aim']) - camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.angle_y = radians(key['fov'])
    temp = path.with_suffix('.tmp.jpg')
    scene.render.filepath = str(temp)
    rig['bpy'].ops.render.render(write_still=True)
    temp.replace(path)
    Path('../blender.status').write_text(f'blender {i+1}/{len(config["track"])}')
