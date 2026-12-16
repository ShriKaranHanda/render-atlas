# Render Atlas

Open [index.html](index.html) locally. The portable **Render Atlas.html** embeds the same atlas in one file. Both work offline. The live courtyard needs WebGL 2. Sound starts only when you press a playback button.

Every topic in [the original list](terms.txt) opens on **1 Practical difference**. Compare the pictures first. Choose **2 Visual explanation** for the mechanism. Press `1` or `2` to switch, `/` to search, and the arrow keys to move between topics. Space pauses an animation and F opens full screen.

## Start with ambient occlusion

[Compare SSAO, HBAO and GTAO](index.html#ao) on the same desk. Look between the keycaps, then choose **Mug**. The order of the shadows changes.

![Measured ambient light loss at a key gap and inside the mug handle](AO%20in%20practice.jpg)

- **Measure** reads the fraction of ambient light removed at the marked pixel. Move over a picture, tap it or focus it and use the arrow keys. Shift moves ten pixels. Select the same crop again to reset the marker.
- **AO only** removes color and direct lighting. White is full visibility. Darker regions receive less ambient light.
- **Wipe** lets you select any two methods. Turn off Measure and select a picture for a wipe against AO off.
- [Visual explanation](index.html#ao/explain) replays recorded C++ lookups at 101 positions near the radio. The lower diagrams simplify the radio to a single edge. Move **Distance from foot** and compare how the three methods count blockers.

The C++ studies use a nominal 36 cm radius. After filtering, the lighting pass multiplies ambient light by visibility raised to 1.45. The percentages come from that calculation before direct light, highlights and the display curve. They apply to the selected pixel and settings. The grayscale maps show visibility before that strength adjustment.

| Method | What the example does |
| --- | --- |
| [SSAO](https://learnopengl.com/Advanced-Lighting/SSAO) | Projects 16 hemisphere samples into the depth image. |
| [HBAO](https://developer.download.nvidia.com/presentations/2008/SIGGRAPH/HBAO_SIG08b.pdf) | Tracks a distance-weighted horizon in 12 directions with eight steps each. |
| [GTAO](https://github.com/GameTechDev/XeGTAO) | Uses those same horizons and integrates visible angles weighted by the surface normal. |
| HBAO+ style | Uses an independent eight-direction approximation. The NVIDIA library is not included. |
| Ray-traced AO | Tests 48 short rays against the whole 3D mesh. |

[Compare AO engines](index.html#engines/ao) uses actual masks from the Blender Cycles [Ambient Occlusion node](https://docs.blender.org/manual/en/latest/render/shader_nodes/input/ao.html), Three.js [SSAOPass](https://threejs.org/docs/pages/SSAOPass.html) and [GTAOPass](https://threejs.org/docs/pages/GTAOPass.html), and the C++ tracer. All share the mesh and camera. One C++ lighting pass applies each mask so only occlusion changes. Each method retains its own sampling, filtering and attenuation. Use **Side by side** to select two implementations, including C++ and Three.js versions of the same technique.

## More things to try

- [Global illumination](index.html#1-1) — Drag the divider across the underside of the knot. Open **Adjustable** to change the bounce.
- [Normal maps](index.html#5-4) — Select **Compare topics**, choose **Displacement** and inspect the outlines.
- [HDR](index.html#10-1) — Lower the exposure to see which highlights still contain detail. [Cine Camera](index.html#10-24) blends seven Cycles focus distances.
- [Coyote time](index.html#14-5) — Press **Key moment** to freeze a late jump. Move the delay slider and replay it.
- [Doppler effect](index.html#15-11) — Listen to A and B on headphones as the drone passes.
- [Compare courtyard engines](index.html#engines) — Hold the scene and camera constant, then change renderers. Or choose **Live 3D scene** to orbit, move the sun and adjust reflections.

![Courtyard lighting in three renderers](Courtyard.jpg)

The courtyard captures use Blender Cycles, Three.js WebGL and a standalone C++ CPU path tracer. The path tracers calculate diffuse bounces. Three.js uses placed fill lights, shadow maps and reflection captures. Color management, materials, filtering and resolution vary.

The other interactive scenes are teaching models. Simulated frame costs, sound cues and diagrams illustrate effects. Proprietary upscalers and denoisers are illustrative approximations. These examples do not benchmark hardware. For implementation details see [NVIDIA DLSS](https://developer.nvidia.com/rtx/dlss), [AMD FSR 2](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-temporal/) and [Intel XeSS](https://www.intel.com/content/www/us/en/developer/articles/guide/xe-super-sampling-developer-guide.html).

## Build and check

Use Node.js and local Chrome. Inter, Lucide and Three.js licenses are in [assets/licenses.txt](assets/licenses.txt).

```sh
npm ci
npm run build
npm test
```

The browser checks cover both steps of all 345 topics, the desktop and phone layouts, the live scene, search, sound controls, comparisons and embedded images. Diagnostic contact sheets go to `.work/`.

### Regenerate the captures

The checked-in media already contains these results. To render them again, use Blender 5.2, Chrome, clang++ and FFmpeg from the project root. Adjust the Blender path if necessary.

```sh
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
node engines/courtyard.mjs
"$BLENDER" -b -t 8 --factory-startup --python-exit-code 1 -P engines/cycles.py -- 1440 40 gi direct once soft hard sky rough matte standard filmic dof bright noisy denoised
WIDTH=960 SAMPLES=40 sh engines/cpp.sh gi direct rough matte soft hard sky once
node engines/three.mjs
"$BLENDER" -b -t 8 --factory-startup --python-exit-code 1 -P engines/camera.py --
ffmpeg -loglevel error -y -i .work/log-light.ppm -q:v 1 -pix_fmt yuvj444p media/log-light.jpg
sh engines/desk.sh
"$BLENDER" -b -t 8 --factory-startup --python-exit-code 1 -P engines/cycles.py -- 1536 16 desk-ao
node engines/ao-three.mjs
sh engines/relight.sh
npm run build
node engines/preview.mjs
node engines/ao-preview.mjs
```
