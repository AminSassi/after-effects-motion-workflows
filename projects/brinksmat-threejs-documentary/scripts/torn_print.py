# Turn an archival photo into a torn-paper print (RGBA PNG) for the 3D scenes.
# python torn_print.py <in.jpg> <out.png> [--color] [--credit "Photo: ..."] [--crop l,t,r,b] [--width 1600]
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageEnhance

def fbm1d(n, seed, octaves=5, base=0.012):
    rng = np.random.default_rng(seed)
    out = np.zeros(n)
    amp, freq = 1.0, base
    for _ in range(octaves):
        pts = rng.uniform(-1, 1, int(n * freq) + 3)
        xs = np.linspace(0, len(pts) - 3, n)
        i = xs.astype(int); f = xs - i
        f = f * f * (3 - 2 * f)
        out += amp * (pts[i] * (1 - f) + pts[i + 1] * f)
        amp *= 0.5; freq *= 2.2
    return out

def main():
    a = sys.argv[1:]
    src, dst = a[0], a[1]
    color = "--color" in a
    credit = a[a.index("--credit") + 1] if "--credit" in a else None
    crop = [int(v) for v in a[a.index("--crop") + 1].split(",")] if "--crop" in a else None
    width = int(a[a.index("--width") + 1]) if "--width" in a else 1600
    seed = sum(map(ord, dst)) % 10000

    im = Image.open(src).convert("RGB")
    if crop:
        im = im.crop(crop)
    im = im.resize((width, int(im.height * width / im.width)), Image.LANCZOS)
    if not color:
        im = ImageOps.grayscale(im).convert("RGB")
    im = ImageEnhance.Contrast(im).enhance(1.12)
    arr = np.asarray(im, np.float32)
    # film grain + slight print fade
    rng = np.random.default_rng(seed)
    arr += rng.normal(0, 6, arr.shape[:2])[..., None]
    arr = arr * 0.93 + 255 * 0.05
    photo = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

    pw, ph = photo.size
    border = int(pw * 0.045)
    cap = int(pw * 0.035) if credit else 0
    W, H = pw + border * 2, ph + border * 2 + cap
    paper = np.full((H, W, 3), 246, np.float32)
    paper += rng.normal(0, 2.5, (H, W))[..., None]          # paper tooth
    paper[border:border + ph, border:border + pw] = np.asarray(photo, np.float32)
    # thin inner shadow line where the photo meets the paper
    out = Image.fromarray(np.clip(paper, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(out)
    d.rectangle((border - 1, border - 1, border + pw, border + ph), outline=(215, 215, 215), width=1)
    if credit:
        try:
            f = ImageFont.truetype(r"C:\Users\PC\AppData\Local\Microsoft\Windows\Fonts\Montserrat-SemiBold.ttf", max(12, cap // 2))
        except Exception:
            f = ImageFont.load_default()
        d.text((border, border + ph + cap * 0.25), credit, font=f, fill=(120, 120, 124))

    # torn alpha: irregular edge on all four sides (deeper tear on one side), fibrous lighter rim
    mask = np.ones((H, W), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    depth = border * 0.55
    top = depth * (0.55 + 0.45 * fbm1d(W, seed + 1)) + depth * 0.15
    bot = depth * (0.55 + 0.45 * fbm1d(W, seed + 2)) + depth * 0.15
    lef = depth * (0.55 + 0.45 * fbm1d(H, seed + 3)) + depth * 0.15
    rig = depth * (1.4 + 0.9 * fbm1d(H, seed + 4, base=0.02))   # the real "torn" side
    mask[yy < top[xx]] = 0
    mask[yy > H - 1 - bot[xx]] = 0
    mask[xx < lef[yy]] = 0
    mask[xx > W - 1 - rig[yy]] = 0
    m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    # fibre rim: pixels near the edge get brighter/whiter (torn paper core)
    dist = np.asarray(m.filter(ImageFilter.GaussianBlur(4)), np.float32) / 255
    rim = np.clip((1 - dist) * 2.2, 0, 1) * (np.asarray(m, np.float32) / 255)
    o = np.asarray(out, np.float32)
    o = o * (1 - rim[..., None] * 0.6) + 255 * rim[..., None] * 0.6
    rgba = np.dstack([np.clip(o, 0, 255), np.asarray(m, np.float32)]).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(dst)
    print("print", dst, W, H)

if __name__ == "__main__":
    main()
