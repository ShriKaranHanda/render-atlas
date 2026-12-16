# Render Atlas

[Explore Render Atlas](https://ratlas.shrikaranhanda.com) · [Browse the 345 topics](terms.txt)

Learn graphics and game development by changing one thing in a scene. Compare light bouncing around a room, the timing of a jump, or a siren passing you. Each example includes a short explanation and one detail to look or listen for.

Scroll through all 17 sections or use the section menu to [jump straight to Water](https://ratlas.shrikaranhanda.com/#section-8). Drag a divider or move a slider right on the page. Open a lesson by its title for a larger view and more comparison tools. **All lessons** returns to your spot. Bookmarks stay in this browser.

To use it offline, clone or download this repository and open `index.html` in a desktop browser. The scene files are included. The live courtyard needs WebGL 2. Audio only starts when you press one of the sound buttons.

## Try these first

1. **Global Illumination** — Drag the divider over the underside of the white knot. The warmer side receives light reflected off the room. Choose **Illustration** to vary the amount of bounce.
2. **Live 3D scene** — Drag to orbit. Lower Warm fill, move the sun, then increase Roughness. Watch the reflected window on the middle sphere.
3. **Normal Maps** — Choose **Compare topics**. Displacement opens beside it. Turn both sliders up and see which one changes the edge of the sheet.
4. **Juice** — Tap **1.4 s** in the tip to freeze the moment just after the gem pickup. Look for the sparks and the floating score.
5. **Coyote Time** — Tap **1.65 s** to see which ball made the jump. Move **How late you press** all the way right to make both miss.
6. **Doppler Effect** — Play the two clips with headphones. Listen for the pitch change as the sound passes you.

Press `/` to search all 345 entries from [terms.txt](terms.txt) by name or example. Try `gem` to find **Juice**. Inside a lesson, use the arrow keys for previous and next, Space for playback, and F for full screen. The category name above the title opens its topic list. With reduced motion enabled, lessons with a highlighted time open paused at that moment.

## What the comparisons show

![Courtyard lighting in three renderers](Courtyard.jpg)

**Compare engines** uses eight conditions with the same geometry and camera across three backends. The images are saved renders. Six more Blender renders cover camera, display and denoising studies. Differences in sampling, tone mapping, material models and resolution remain visible. The images cannot establish a speed or quality ranking.

- Blender Cycles uses diffuse and glossy light paths, a plaster bump texture and denoising for most views.
- Three.js uses WebGL, shadow maps, reflection captures and warm fill lights to approximate indirect light. The live scene uses smaller shadow and reflection maps.
- The standalone C++ CPU renderer traces paths through a triangle hierarchy. It uses diffuse surfaces, simplified metal reflections and a small edge-aware filter.

**Interactive illustration** explains a visual effect or the work a renderer does. The visual lessons include simplified models of vendor algorithms, simulated workloads and a visual rumble waveform. The upscaling examples use a common moving test pattern and illustrative sampling. For the actual implementations, see [NVIDIA DLSS](https://developer.nvidia.com/rtx/dlss), [AMD FSR 2](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-temporal/) and [Intel XeSS](https://www.intel.com/content/www/us/en/developer/articles/guide/xe-super-sampling-developer-guide.html).

The SSAO, [HBAO+](https://github.com/NVIDIAGameWorks/HBAOPlus/blob/master/README.md) and [GTAO](https://research.activision.com/publications/archives/atvi-tr-16-01practical-realtime-strategies-for-accurate-indirect-occlusion) illustrations keep the shade under the ball the same. Use **Compare topics** to see the different ways of checking for nearby objects. The dots, spokes and fans are simplified diagrams. They cannot tell you which method will look best in a particular game.

## Build and check

Use Node.js 22 or newer and local Chrome for development. The tests use Chrome through Playwright.

```sh
npm ci
npm run build
npm test
npm run test:web
```

The build creates **Render Atlas.html**, a single portable file with everything embedded. To host the web edition, publish the contents of `dist/web/` at the site root. Serve `index.html` and the adjacent `assets/` directory together. Lessons use hash links, so the server needs no rewrite rules.

The browser checks sample every illustration pair and its slider, exercise search, audio, the live viewport and comparisons, and decode all 30 renders. They open every lesson in the standalone file at phone width and check the linked pause times. Screenshots go to `.work/`. The web tests use the local export by default. Set `ATLAS_URL` to check a deployment instead.

To regenerate the courtyard captures, run these commands from the project root. They use Blender 5.2, Chrome, clang++ and FFmpeg. Change the Blender executable path as needed.

```sh
node engines/courtyard.mjs
/Applications/Blender.app/Contents/MacOS/Blender -b -t 8 --factory-startup --python-exit-code 1 -P engines/cycles.py -- 1440 40 gi direct once soft hard sky rough matte standard filmic dof bright noisy denoised
WIDTH=960 SAMPLES=40 sh engines/cpp.sh gi direct rough matte soft hard sky once
node engines/three.mjs
npm run build
node engines/preview.mjs
```

## Showcase videos

The [film project](films/README.md) records the real controls and scenes, synthesizes music and renders three short MP4s. The local player lets you switch between the section tour, the continuous comparison slider and the walkthrough.

## License

The original code, lessons, scenes and renders are available under the [MIT License](LICENSE). The bundled Inter font, Lucide icons and Three.js library retain their [own licenses and notices](assets/licenses.txt).
