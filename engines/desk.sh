#!/bin/sh
set -eu
node engines/desk.mjs
clang++ -std=c++17 -O3 -ffast-math engines/ao.cpp -o .work/ao
.work/ao "${WIDTH:-1536}" "${SAMPLES:-48}"
out=${DEST:-media}
ffmpeg -loglevel error -y -i .work/desk-depth.pgm -q:v 2 -pix_fmt yuvj444p "$out/desk-depth.jpg"
ffmpeg -loglevel error -y -i .work/desk-loss.ppm -compression_level 9 -pix_fmt rgb24 "$out/desk-loss.png"
if [ "$out" = media ]; then cp .work/radio.js src/radio.js; fi
for mode in off ssao hbao plus gtao rtao; do
  ffmpeg -loglevel error -y -i ".work/desk-$mode.ppm" -q:v 2 -pix_fmt yuvj444p "$out/desk-$mode.jpg"
  if [ "$mode" != off ]; then
    ffmpeg -loglevel error -y -i ".work/ao-$mode.pgm" -q:v 2 -pix_fmt yuvj444p "$out/ao-$mode.jpg"
  fi
done
