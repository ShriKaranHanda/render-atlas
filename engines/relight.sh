#!/bin/sh
set -eu
# Use the same lighting stage as the original C++ renders.
for mode in blender three-ssao three-gtao; do
  src=$mode
  if [ "$mode" = blender ]; then src=blender-ao; fi
  ffmpeg -loglevel error -y -i ".work/$src.png" -pix_fmt gray ".work/$mode.pgm"
done
clang++ -std=c++17 -O3 -ffast-math engines/ao.cpp -o .work/ao
.work/ao "${WIDTH:-1536}" "${SAMPLES:-48}" --external
ffmpeg -loglevel error -y -i .work/engine-loss.ppm -compression_level 9 -pix_fmt rgb24 media/engine-loss.png
for mode in blender three-ssao three-gtao; do
  ffmpeg -loglevel error -y -i ".work/desk-$mode.ppm" -q:v 2 -pix_fmt yuvj444p "media/desk-$mode.jpg"
  ffmpeg -loglevel error -y -i ".work/ao-$mode.pgm" -q:v 2 -pix_fmt yuvj444p "media/ao-$mode.jpg"
done
