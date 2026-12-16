# Render Atlas films

These three 1080p60 cuts use the illustrations, saved renders and interactive controls in the atlas. The music and interface sounds are synthesized locally. The videos play without narration.

| Cut | Duration | What it shows |
| --- | ---: | --- |
| The Reveal | 28 s | All 17 sections and the same courtyard in Blender, Three.js and C++ |
| The Never-Ending Slider | 25 s | A continuous wipe across 12 pairs of examples |
| The Speedrun | 29.6 s | The site in use, followed by all 345 lesson pages assembling into the logo |

## Build the films

From the repository root, install the [atlas build requirements](../README.md). You also need FFmpeg with libx264 and AAC, ffprobe and Python 3 with NumPy and SciPy. These commands work with Chrome, Node 24, Python 3.12 and FFmpeg 9.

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

## Edit a cut

Change the timeline in `films/compose.js` and the corresponding score in `films/music.py`. The capture scripts use the real page layout and event coordinates. Rerun them after changing lesson artwork or the interface.

- Use `node films/render.mjs 2 --preview` to create a contact sheet in `.work/film/v2-sheet.jpg`.
- Add `--times=0.3,8.7,24.9` to inspect selected seconds.
- After changing just the music, run the score script again, then `node films/render.mjs 2 --mux` to replace the audio without re-encoding the picture.
- Rerun `node films/player.mjs` to check the durations and refresh poster images.
