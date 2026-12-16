#!/bin/sh
set -eu
node engines/desk.mjs
clang++ -std=c++17 -O3 -ffast-math engines/ao.cpp -o .work/ao
.work/ao "${WIDTH:-1536}" "${SAMPLES:-48}"
out=${DEST:-media}
for mode in off ssao hbao plus gtao rtao; do
  ffmpeg -loglevel error -y -i ".work/desk-$mode.ppm" -q:v 2 -pix_fmt yuvj444p "$out/desk-$mode.jpg"
  if [ "$mode" != off ]; then
    ffmpeg -loglevel error -y -i ".work/ao-$mode.pgm" -q:v 2 -pix_fmt yuvj444p "$out/ao-$mode.jpg"
  fi
done
