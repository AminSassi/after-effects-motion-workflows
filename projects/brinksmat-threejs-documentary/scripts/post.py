# Shared finishing pass for every chunk: studio vignette (no leaf gobos since owner note G2), encode with VO slice.
# KEEP_FLAGS=1 also keeps saturated flag red/blue (Union Jack etc.) through the mono grade.
# python post.py <frames_dir> <chunk_number> <out_name>
#   -> out/<out_name>.mp4 (with VO for review) and out/<out_name>_V.mp4 (video only, for the timeline)
import sys, os, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

FFMPEG = r"C:\Users\PC\AppData\Local\Programs\Python\Python312\Scripts\ffmpeg.exe"
VO = r"C:\Users\PC\Downloads\Brinks-Mat RobberyVO.mp3"
ROOT = r"C:\Users\PC\Documents\ai-director-pipeline\brinksmat_motion"
W, H, FPS = 1920, 1080, 25

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
d = np.sqrt(((xx - W * 0.5) / (W * 0.62)) ** 2 + ((yy - H * 0.47) / (H * 0.68)) ** 2)
t = np.clip((d - 0.45) / (1.3 - 0.45), 0, 1)
VIG = (1 - 0.22 * t * t * (3 - 2 * t))[..., None]

def leaf_poly(ox, oy, ang, L, Wd, n=28):
    pl, pr = [], []
    ca, sa = math.cos(ang), math.sin(ang)
    for i in range(n + 1):
        u = i / n
        x = u * L; y = Wd * (math.sin(math.pi * u) ** 0.75) * (1 - 0.25 * u)
        pl.append((ox + x * ca - y * sa, oy + x * sa + y * ca))
        pr.append((ox + x * ca + y * sa, oy + x * sa - y * ca))
    return pl + pr[::-1]

S = 700
def leaf_mask(tm, corner):
    im = Image.new("L", (S, S), 0); dr = ImageDraw.Draw(im)
    sway = math.radians(1.6) * math.sin(tm * 0.55 + (0 if corner == "tl" else 1.7))
    if corner == "tl":
        base = (-30, -40); spec = [(0.22, 230, 38), (0.64, 270, 44), (1.05, 235, 40), (1.40, 195, 32), (-0.12, 175, 28)]
    else:
        base = (S + 30, S + 40); spec = [(math.pi + 0.15, 300, 46), (math.pi + 0.55, 345, 52), (math.pi + 0.95, 300, 46), (math.pi + 1.32, 245, 38)]
    for ang, L, Wd in spec:
        a = ang + sway
        ox = base[0] + 70 * math.cos(a); oy = base[1] + 70 * math.sin(a)
        dr.polygon(leaf_poly(ox, oy, a, L, Wd), fill=255)
        dr.line([base, (ox, oy)], fill=255, width=9)
    im = im.filter(ImageFilter.GaussianBlur(5 if corner == "tl" else 16))
    return np.asarray(im, np.float32) / 255.0

MONO = True
KEEP_GOLD = True   # champagne-gold (gold bars) and the logo's yellow survive the monochrome grade
def finish(img, tm):
    if MONO:
        l = img[..., 0:1] * 0.299 + img[..., 1:2] * 0.587 + img[..., 2:3] * 0.114
        grey = np.repeat(l, 3, axis=2)
        if KEEP_GOLD:
            r, g, b = img[..., 0], img[..., 1], img[..., 2]
            mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
            sat = (mx - mn) / (mx + 1e-3)
            goldish = (r >= g) & (g > b) & ((g - b) > 0.45 * (r - b)) & (sat > 0.22) & (mx > 60)
            w = np.clip((sat - 0.22) / 0.2, 0, 1) * goldish
            if os.environ.get("KEEP_FLAGS"):
                red = (r > 120) & (g < 0.45 * r) & (b < 0.5 * r) & (sat > 0.55)
                blue = (b > 1.35 * r) & (b > 1.08 * g) & (sat > 0.45) & (mx > 40)
                w = np.maximum(w, np.clip((sat - 0.4) / 0.15, 0, 1) * (red | blue))
            img = grey * (1 - w[..., None]) + img * w[..., None]
        else:
            img = grey
    img = img * VIG
    # (leaf gobo shadows removed — owner note G2)
    return np.clip(img, 0, 255).astype(np.uint8)

if __name__ == "__main__":
    fdir, chunk, name = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    frames = sorted(f for f in os.listdir(fdir) if f.endswith(".png"))
    t0 = float(os.environ["T0"]) if os.environ.get("T0") else (chunk - 1) * 15.0
    dur = len(frames) / FPS
    out = os.path.join(ROOT, "out", name + ".mp4")
    cmd = [FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-ss", str(t0), "-t", str(dur), "-i", VO, "-map", "0:v", "-map", "1:a",
           "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
           "-frames:v", str(len(frames)), out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i, f in enumerate(frames):
        img = np.asarray(Image.open(os.path.join(fdir, f)).convert("RGB").resize((W, H), Image.LANCZOS), np.float32)
        p.stdin.write(finish(img, i / FPS).tobytes())
    p.stdin.close(); p.wait()
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", out, "-map", "0:v", "-c", "copy", out[:-4] + "_V.mp4"])
    print("done", out, len(frames), "frames")
