#!/bin/bash
# qa.sh NN -> frame count + tile of encoded frames (0.5, 4, 8, 11, 12, 13, 14, 14.95 s) at scratchpad/qa_NN.jpg
cd /c/Users/ma267/Desktop/SilkRoad
FF=/c/Users/ma267/tools/ffmpeg/bin/ffmpeg; FP=/c/Users/ma267/tools/ffmpeg/bin/ffprobe; SP=C:/Users/ma267/AppData/Local/Temp/claude/s/987187034510/scratchpad
f=$(ls 06_motion_graphics_renders/chunk_$1_*.mp4 | head -1)
echo "$(basename $f): frames=$($FP -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 $f) dur=$($FP -v error -show_entries format=duration -of csv=p=0 $f)"
$FF -y -hide_banner -loglevel error -i "$f" -vf "select='eq(n\,15)+eq(n\,120)+eq(n\,240)+eq(n\,330)+eq(n\,360)+eq(n\,390)+eq(n\,420)+eq(n\,449)',scale=960:540,tile=2x4" -frames:v 1 -fps_mode passthrough "$SP/qa_$1.jpg"
