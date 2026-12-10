#!/bin/bash
# usage: render_footage.sh port scene...  -> renders TV footage scenes (mb 2) and copies to 06_motion_graphics_renders/footage_<scene>.mp4
cd /c/Users/ma267/Desktop/SilkRoad/06_motion_graphics
P=$1; shift
for s in "$@"; do
  for try in 1 2; do
    node render.mjs $s --gpu --mb 2 --port $P > renders/$s.log 2>&1 && cp renders/$s.mp4 ../06_motion_graphics_renders/footage_$s.mp4 && echo "OK $s" && break
    echo "retry $s"
  done
done
echo DONE
