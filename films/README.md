# Render Atlas films

## The Reveal · Prism

The 28-second Prism cut is built entirely from 3D shots, including the chapter labels, product title and final logo. A moving divider shows a mechanical sculpture with two different lighting setups. At 0:03 the film asks **“What makes a game look good?”** over a close-up of iridescent metal. The 17 chapters use the atlas models. The comparison puts three 640 × 1080 animations side by side. Each renderer follows the same camera track. The last shot assembles 345 solids into the Render Atlas mark.

From the project root, install Node.js, Chrome, Blender, clang++, Python and FFmpeg with libx264, AAC and ffprobe. On other systems, adjust the Blender executable path and set `BLENDER` for the engine script.

```sh
npm ci
npm run build
python3 -m venv .work/film/venv
.work/film/venv/bin/python -m pip install 'fonttools[woff]' skia-pathops numpy scipy
.work/film/venv/bin/python films/prism/letters.py
node films/prism/verify-type.mjs
.work/film/venv/bin/python films/music.py --reveal
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P films/prism/opening.py -- --full
node films/prism/engines.mjs blender
node films/prism/engines.mjs three
node films/prism/engines.mjs cpp
node films/prism/render.mjs
node films/prism/render.mjs --encode
node films/prism/verify.mjs
```

The master is `Showcase/Render-Atlas-The-Reveal-Prism.mp4`. Frame numbers run from 0 through 1679. Animation files live in `.work/prism`. Rerun a command after an interruption to fill missing frames. To rebuild a shot after changing its timing, use `node films/prism/render.mjs --force --frames=180-359` and encode again. If the Blender or engine source changes, move its old render folder aside first.

The font build merges overlapping contours before turning them into solid letters. The type check compares the filled area of each glyph with the triangles on its 3D face. After changing the font or title renderer, regenerate the outlines, rerun the type check and render with `--force` to replace cached titles. Inspect the encoded film at full size and phone width, including the question, each chapter name, renderer labels and closing address.

On macOS you can also check the wording directly in the exported movie. This optional test uses Apple Vision to read the titles at their expected times. It checks the master by default or accepts the path of another export of the same cut. Inspect any reported frame to distinguish an actual typo from a recognition error.

```sh
swiftc films/prism/check-titles.swift -o .work/prism/check-titles
.work/prism/check-titles
```

For a quick check, use `--sample` in place of `--full` and add `--sample` to each engine command. Then run `node films/prism/render.mjs --test --frames=0,90,179,280,523,922,1210,1631`. Sample stills go to `.work/prism/drafts` and never enter the master.

## Original cuts

These three 1080p60 cuts use the illustrations, saved renders and interactive controls in the atlas. The music and interface sounds are synthesized locally. The videos play without narration.

| Cut | Duration | What it shows |
| --- | ---: | --- |
| The Reveal | 28 s | All 17 sections and the same courtyard in Blender, Three.js and C++ |
| The Never-Ending Slider | 25 s | A continuous wipe across 12 pairs of examples |
| The Speedrun | 29.6 s | The site in use, followed by all 345 lesson pages assembling into the logo |

### Build the original films

These earlier captures use the original site layout at commit [19bfdec](https://github.com/ShriKaranHanda/render-atlas/tree/19bfdec). Use that revision for the capture commands below and install the [atlas build requirements](../README.md). You also need FFmpeg with libx264 and AAC, ffprobe and Python 3 with NumPy and SciPy. These commands work with Chrome, Node 24, Python 3.12 and FFmpeg 9.

```sh
npm ci
npm run build
python3 -m venv .work/film/venv
.work/film/venv/bin/python -m pip install numpy scipy
node films/capture.mjs --force
node films/tour.mjs
node films/scroll.mjs
.work/film/venv/bin/python films/music.py
node films/render.mjs 1
node films/render.mjs 2
node films/render.mjs 3
node films/player.mjs
```

Open `Showcase/index.html` and use the thumbnails or keys 1, 2 and 3 to choose a cut. Keep the three MP4s alongside the player when moving it. Generated videos and capture files stay out of Git and the web build.

### Edit an original cut

Change the timeline in `films/compose.js` and the corresponding score in `films/music.py`. The capture scripts use the real page layout and event coordinates. Rerun them after changing lesson artwork or the interface.

- Use `node films/render.mjs 2 --preview` to create a contact sheet in `.work/film/v2-sheet.jpg`.
- Add `--times=0.3,8.7,24.9` to inspect selected seconds.
- After changing just the music, run the score script again, then `node films/render.mjs 2 --mux` to replace the audio without re-encoding the picture.
- Rerun `node films/player.mjs` to check the durations and refresh poster images.
