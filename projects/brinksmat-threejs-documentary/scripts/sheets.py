# python sheets.py <preview_dir> [cols=10] -> <preview_dir>/sheet_NN.jpg (50 thumbs each, frame numbers stamped)
import sys, os
from PIL import Image, ImageDraw
d = sys.argv[1]; cols = int(sys.argv[2]) if len(sys.argv) > 2 else 10
fs = sorted(f for f in os.listdir(d) if f.startswith("p_"))
tw, th = 192, 108
for si in range(0, len(fs), cols * 5):
    part = fs[si:si + cols * 5]; rows = (len(part) + cols - 1) // cols
    sh = Image.new("RGB", (cols * tw, rows * th))
    for k, f in enumerate(part):
        im = Image.open(os.path.join(d, f)).convert("RGB").resize((tw, th))
        ImageDraw.Draw(im).text((4, 2), f[2:7].lstrip("0"), fill=(255, 0, 0))
        sh.paste(im, ((k % cols) * tw, (k // cols) * th))
    sh.save(os.path.join(d, "sheet_%02d.jpg" % (si // (cols * 5))), quality=85)
print("sheets:", (len(fs) + cols * 5 - 1) // (cols * 5))
