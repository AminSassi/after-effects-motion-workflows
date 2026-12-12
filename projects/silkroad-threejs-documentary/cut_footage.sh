#!/bin/bash
# Cuts every real-footage clip on sentence boundaries (checked with faster-whisper word timings):
# each window starts on the first word of a sentence and ends after the last word of a sentence.
# Writes assets/footage/<name>.mp4 (1280x720, 30 fps, audio) + a JPEG frame folder for the TV scene.
cd /c/Users/ma267/Desktop/SilkRoad; FF=/c/Users/ma267/tools/ffmpeg/bin/ffmpeg; B=04_videos_broll; O=06_motion_graphics/assets/footage
cut() { n=$1; src=$(ls $B/$2); shift 2; i=0; flt=""; parts=""
  for w in "$@"; do a=${w%-*}; b=${w#*-}
    flt="$flt[0:v]trim=$a:$b,setpts=PTS-STARTPTS,${CROP:+crop=$CROP,}scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=30,setsar=1[v$i];[0:a]atrim=$a:$b,asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.03,areverse,afade=t=in:d=0.08,areverse[a$i];"
    parts="$parts[v$i][a$i]"; i=$((i+1)); done
  $FF -y -loglevel error -i "$src" -filter_complex "${flt}${parts}concat=n=$i:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k "${O:?}/${n:?}.mp4"
  mkdir -p "${O:?}/${n:?}"; rm -f "${O:?}/${n:?}"/f*.jpg; $FF -y -loglevel error -i "$O/$n.mp4" -q:v 3 -start_number 0 "$O/$n/f%04d.jpg"
  echo "$n $(ls "$O/$n" | wc -l)"; }
CROP=622:350:9:65 cut N1_dpr_princess_bride "01_*/01_Silk*.mp4" 24.45-43.75
cut N2_bbc_senators "01_*/04_BBC*.mp4" 11.95-34.45
cut N3_bbc_alford "01_*/04_BBC*.mp4" 109.2-151.9
cut N4_extradition_news "01_*/02_Ross*.mp4" 2.6-39.3
cut F1_cbs_sentence "01_*/03_CBS*.mp4" 0-12.3 51.06-53.6 69.57-74.4
cut F2_curtis_green "02_*/02_Curtis*.mp4" 45.80-65.90 70.34-84.36
cut F3_trump_lnc "03_*/01_Trump*.mp4" 16.5-31.0 48.5-53.6
cut F4_ross_bitcoin2025 "03_*/03_Ross*.mp4" 33.8-76.7
