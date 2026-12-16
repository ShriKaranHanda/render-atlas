#!/bin/sh
set -eu
clang++ -std=c++17 -O3 -ffast-math engines/path.cpp -o .work/trace
for mode in "$@"; do
  echo "Rendering $mode"
  .work/trace "$mode" "${WIDTH:-1152}" "${SAMPLES:-64}" > .work/frame.ppm
  ffmpeg -loglevel error -y -i .work/frame.ppm -q:v 2 -pix_fmt yuvj444p "media/cpp-$mode.jpg"
done
