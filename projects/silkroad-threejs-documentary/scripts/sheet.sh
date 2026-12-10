#!/bin/bash
# usage: sheet.sh scene "t1,t2,..." port  -> renders stills and tiles them to scratchpad/<scene>.jpg
cd /c/Users/ma267/Desktop/SilkRoad/06_motion_graphics
rm -f renders/stills/$1_*.jpg
timeout 400 node render.mjs $1 --gpu --port ${3:-8180} --stills $2 2>&1 | grep -i -E "exception|error|failed" | grep -v X4122
python -c "
import glob,sys
from PIL import Image
fs=sorted(glob.glob('renders/stills/$1_*.jpg'),key=lambda f:float(f.rsplit('_',1)[-1][:-4]))
ims=[Image.open(f).resize((960,540)) for f in fs]
out=Image.new('RGB',(1920,540*((len(ims)+1)//2)))
for i,im in enumerate(ims): out.paste(im,((i%2)*960,(i//2)*540))
out.save('C:/Users/ma267/AppData/Local/Temp/claude/s/987187034510/scratchpad/$1.jpg',quality=85)"
