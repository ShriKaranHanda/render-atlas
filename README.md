# Render Atlas

[Explore Render Atlas](https://ratlas.shrikaranhanda.com) · [Compare ambient occlusion](https://ratlas.shrikaranhanda.com/#occlusion) · [Browse the 345 topics](terms.txt)

[![Render Atlas, Graphics in motion. The atlas headline beside an iridescent sculpture.](Prism.jpg)](https://ratlas.shrikaranhanda.com)

Learn graphics and game development by changing one thing in a scene. Compare light bouncing around a room, the timing of a jump, or a siren passing you. Each example includes a short explanation and one detail to look or listen for.

All 345 lessons have a live 3D scene. Scroll through 17 sections or [jump straight to Water](https://ratlas.shrikaranhanda.com/#section-8). Drag to orbit, double-click to reset the view and switch between **A** and **B** to see what changed. Open a lesson by its title for a larger view and more comparison tools. **All lessons** returns to your spot. Bookmarks stay in this browser.

To use it offline, clone or download this repository and open `index.html` in a desktop browser. The scene files are included. The interactive models and live courtyard use WebGL 2. If the graphics context is lost during startup, the atlas retries automatically. If WebGL remains unavailable, you can explore the illustrated examples or select **Try 3D again**. Audio only starts when you press one of the sound buttons.

## Try these first

1. [**Global Illumination**](https://ratlas.shrikaranhanda.com/#1-1) — Look under the white knot. Raise the bounce strength and watch the red and green walls tint the shadows. Open the engine tabs for independently rendered examples.
2. **Live 3D scene** — Drag to orbit. Lower Warm fill, move the sun, then increase Roughness. Watch the reflected window on the middle sphere.
3. [**Normal Maps**](https://ratlas.shrikaranhanda.com/#5-4) — Choose **Compare topics** to open Displacement beside it. Turn both sliders up and see which one changes the silhouette.
4. **Juice** — Tap **1.4 s** in the tip to freeze the moment just after the gem pickup. Look for the sparks and the floating score.
5. **Coyote Time** — Tap **1.65 s** to see which ball made the jump. Move **How late you press** all the way right to make both miss.
6. **Doppler Effect** — Play the two clips with headphones. Listen for the pitch change as the sound passes you.

Press `/` to search all 345 entries from [terms.txt](terms.txt) by name or example. Try `gem` to find **Juice**. Inside a lesson, use the arrow keys for previous and next, Space for playback, and F for full screen. With a scene focused, the arrow keys rotate it and Home restores the view. The category name above the title opens its topic list. With reduced motion enabled, lessons with a highlighted time open paused at that moment.

## What the comparisons show

![Courtyard lighting in three renderers](Courtyard.jpg)

**Compare engines** uses eight conditions with the same geometry and camera across three backends. The images are saved renders. Six more Blender renders cover camera, display and denoising studies. Differences in sampling, tone mapping, material models and resolution remain visible. The images cannot establish a speed or quality ranking.

- Blender Cycles uses diffuse and glossy light paths, a plaster bump texture and denoising for most views.
- Three.js uses WebGL, shadow maps, reflection captures and warm fill lights to approximate indirect light. The live scene uses smaller shadow and reflection maps.
- The standalone C++ CPU renderer traces paths through a triangle hierarchy. It uses diffuse surfaces, simplified metal reflections and a small edge-aware filter.

**Live 3D** uses a shared Three.js renderer and a separate model for each active lesson. The teaching models in [src/space](src/space) include simulated workloads, a controller vibration preview and spatial audio examples synced to the scene. The upscaling lessons illustrate reconstruction with a moving plane. They do not run vendor implementations. For the actual implementations, see [NVIDIA DLSS](https://developer.nvidia.com/rtx/dlss), [AMD FSR 2](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-temporal/) and [Intel XeSS](https://www.intel.com/content/www/us/en/developer/articles/guide/xe-super-sampling-developer-guide.html).

The [occlusion comparison](https://ratlas.shrikaranhanda.com/#occlusion) uses three small screen-space shaders. They count scattered samples, search for horizons, or integrate across slices. All three use the same camera, geometry and lighting. Check the orange ball’s contact shadow first. Then turn on **Show samples** to see the search patterns. The models are independent teaching examples inspired by SSAO, [HBAO+](https://github.com/NVIDIAGameWorks/HBAOPlus/blob/master/README.md) and [GTAO](https://research.activision.com/publications/archives/atvi-tr-16-01practical-realtime-strategies-for-accurate-indirect-occlusion).

## Build and check

Use Node.js 22 or newer and local Chrome for development. The startup tests also use Playwright’s WebKit browser.

```sh
npm ci
npx playwright install webkit
npm run build
npm run test:startup
npm test
npm run test:3d
npm run test:web
```

The build creates **Render Atlas.html**, a single portable file with everything embedded. To host the web edition, publish the contents of `dist/web/` at the site root. Deploy `index.html`, `assets/` and `_headers` together. Lessons use hash links, so the server needs no rewrite rules.

The hosted page checks for a new release on each visit. Its scripts, stylesheet, icon and engine images use content hashes in their URLs. Hosts that support `_headers` let the browser reuse these files for a week. On other hosts, keep the homepage revalidating and apply the cache rules only to the listed asset paths.

The homepage includes all 345 lesson descriptions and the first two chapters’ 3D scenes. The web edition fetches the scenes for chapters 3–11 and 12–17 as you approach each group. Search, saved lessons and direct links work before the download finishes. The portable file includes every scene.

Moving previews hold their current frame while you scroll. They resume after a short pause unless you stopped them yourself. A preview playing a sound stays in sync with its audio.

The startup tests delay scripts and external fonts to catch flashes of the empty lesson viewer and changes in the headline’s width. They check desktop and phone layouts, open a direct lesson link and verify that a paused scene sleeps until the next input. They also simulate a lost WebGL context, a device without antialiasing and a browser with WebGL disabled. Set `ATLAS_URL` to run the loading checks against a deployment.

The initial page contains a render of the sculpture’s opening pose. It stays visible until the first live frame is drawn. If you change the model, material or camera, run `node engines/first-frame.mjs` before building to refresh `assets/prism-first.webp`.

The browser checks render every lesson at multiple camera angles and slider values. They verify search, audio, saved links, all 30 engine images, shared occlusion controls and offscreen cleanup. They open every lesson in the standalone file at phone width and check the linked pause times. Screenshots go to `.work/`. The web tests use the local export by default. Set `ATLAS_URL` to check a deployment instead.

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

[The Reveal · Prism](films/README.md#the-reveal--prism) is a 28-second film built from the 3D lessons. It includes all 17 chapters, a kinetic sculpture lit in Blender, 3D type and three synchronized renderer views. The film project also includes the original three short cuts and their music.

## License

The original code, lessons, scenes and renders are available under the [MIT License](LICENSE). The bundled Inter font, Lucide icons and Three.js library retain their [own licenses and notices](assets/licenses.txt).
