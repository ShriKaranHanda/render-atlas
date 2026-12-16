# Render Atlas

Open [index.html](index.html) directly in a desktop browser. The generated **Render Atlas.html** is a portable copy with everything embedded. Both run offline. The live courtyard needs WebGL 2. The audio examples use Web Audio and only start when you press a playback button.

## Try these first

1. **Global Illumination** — Drag the divider over the underside of the white knot. The warmer side receives light reflected off the room. Choose **Illustration** to vary the amount of bounce.
2. **Live 3D scene** — Drag to orbit. Lower Warm fill, move the sun, then increase Roughness. Watch the reflected window on the middle sphere.
3. **Normal Maps** — Choose **Compare topics** below the scene and select **Displacement**. Turn both sliders up and compare the outer contours.
4. **Coyote Time** — Pause and scrub just past 1.5 seconds. Increase the input delay until both characters miss the jump.
5. **Doppler Effect** — Play the two clips with headphones. Listen for the pitch change as the source moves past you.

Press `/` to search all 345 entries from [terms.txt](terms.txt). Use the arrow keys for previous and next, Space for playback, and F for full screen. The category name above the title opens its topic list.

## What the comparisons show

![Courtyard lighting in three renderers](Courtyard.jpg)

**Compare engines** uses eight conditions with the same geometry and camera across three backends. The images are saved renders. Six more Blender renders cover camera, display and denoising studies. Differences in sampling, tone mapping, material models and resolution remain visible. The images cannot establish a speed or quality ranking.

- Blender Cycles uses diffuse and glossy light paths, a plaster bump texture and denoising for most views.
- Three.js uses WebGL, shadow maps, reflection captures and warm fill lights to approximate indirect light. The live scene uses smaller shadow and reflection maps.
- The standalone C++ CPU renderer traces paths through a triangle hierarchy. It uses diffuse surfaces, simplified metal reflections and a small edge-aware filter.

**Interactive illustration** explains a visual effect or the work a renderer does. The visual lessons include simplified models of vendor algorithms, simulated workloads and a visual rumble waveform. The upscaling examples use a common moving test pattern and illustrative sampling. For the actual implementations, see [NVIDIA DLSS](https://developer.nvidia.com/rtx/dlss), [AMD FSR 2](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-temporal/) and [Intel XeSS](https://www.intel.com/content/www/us/en/developer/articles/guide/xe-super-sampling-developer-guide.html).

## Build and check

Node.js and local Chrome are used for development. Inter, Lucide and Three.js licenses are in [assets/licenses.txt](assets/licenses.txt).

```sh
npm ci
npm run build
npm test
```

The browser checks sample every illustration pair, exercise search, audio, the live viewport and comparisons, and decode all 30 photos from the standalone file. Screenshots go to `.work/`.

To regenerate the courtyard captures, run these commands from the project root. They use Blender 5.2, Chrome, clang++ and FFmpeg. Change the Blender executable path as needed.

```sh
node engines/courtyard.mjs
/Applications/Blender.app/Contents/MacOS/Blender -b -t 8 --factory-startup --python-exit-code 1 -P engines/cycles.py -- 1440 40 gi direct once soft hard sky rough matte standard filmic dof bright noisy denoised
WIDTH=960 SAMPLES=40 sh engines/cpp.sh gi direct rough matte soft hard sky once
node engines/three.mjs
npm run build
node engines/preview.mjs
```
