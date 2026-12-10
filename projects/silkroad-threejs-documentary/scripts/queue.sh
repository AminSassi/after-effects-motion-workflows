#!/bin/bash
# usage: queue.sh port scene1 scene2 ...   renders each (mb 6, gpu, 3 tries) and copies to ../06_motion_graphics_renders as chunk_NN_MMmSSs-MMmSSs_name.mp4
cd /c/Users/ma267/Desktop/SilkRoad/06_motion_graphics; port=$1; shift
FP=/c/Users/ma267/tools/ffmpeg/bin/ffprobe
for s in "$@"; do
  ok=0
  for try in 1 2 3; do
    node render.mjs $s --gpu --mb 6 --port $port > renders/$s.log 2>&1
    n=$($FP -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 renders/$s.mp4 2>/dev/null)
    [ "$n" = "450" ] && { ok=1; break; }; echo "retry $s ($try, frames=$n)"
  done
  [ $ok = 1 ] || { echo "FAIL $s"; continue; }
  n=$((10#${s:1:2})); a=$(( (n-1)*15 )); b=$(( n*15 ))
  name=$(printf "chunk_%02d_%02dm%02ds-%02dm%02ds_%s.mp4" $n $((a/60)) $((a%60)) $((b/60)) $((b%60)) "${s:4}")
  cp renders/$s.mp4 ../06_motion_graphics_renders/$name && echo "OK $name"
done
echo DONE
