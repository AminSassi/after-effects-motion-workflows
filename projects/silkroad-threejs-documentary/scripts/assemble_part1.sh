#!/bin/bash
# Builds 06_motion_graphics_renders/PART1_preview_withVO.mp4: chunks 01–23 in order, AI chunks as 15.0 s black gaps with a small slate, VO 00:00–05:45 underneath.
set -e
cd /c/Users/ma267/Desktop/SilkRoad
FF=/c/Users/ma267/tools/ffmpeg/bin/ffmpeg; OUT=06_motion_graphics_renders
AI=" 01 05 10 15 19 21 "
args=(); filt=""; i=0
for n in $(seq -w 1 23); do
  if [[ "$AI" == *" $n "* ]]; then
    a=$(( (10#$n-1)*15 )); b=$(( 10#$n*15 ))
    label=$(printf "AI CHUNK %s  %02d\\\\:%02d - %02d\\\\:%02d" $n $((a/60)) $((a%60)) $((b/60)) $((b%60)))
    args+=(-f lavfi -t 15 -i "color=c=black:s=1920x1080:r=30")
    filt+="[$i:v]drawtext=fontfile='C\:/Windows/Fonts/consola.ttf':text='$label':fontcolor=0x666666:fontsize=28:x=60:y=h-80,setsar=1,format=yuv420p[v$i];"
  else
    f=$(ls $OUT/chunk_${n}_*.mp4 2>/dev/null | head -1)
    [ -z "$f" ] && { echo "MISSING MG chunk $n"; exit 1; }
    args+=(-i "$f"); filt+="[$i:v]setsar=1,format=yuv420p,fps=30[v$i];"
  fi
  i=$((i+1))
done
cat=""; for k in $(seq 0 $((i-1))); do cat+="[v$k]"; done
args+=(-ss 0 -t 345 -i 00_project_files/SilkroadVO.mp3)
"$FF" -y -hide_banner -loglevel error "${args[@]}" -filter_complex "${filt}${cat}concat=n=$i:v=1:a=0[v]" -map "[v]" -map $i:a \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -t 345 "$OUT/PART1_preview_withVO.mp4"
/c/Users/ma267/tools/ffmpeg/bin/ffprobe -v error -show_entries format=duration:stream=nb_frames -of csv=p=0 "$OUT/PART1_preview_withVO.mp4"
