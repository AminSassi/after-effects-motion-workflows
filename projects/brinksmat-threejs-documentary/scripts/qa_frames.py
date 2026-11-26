# Frame-by-frame QA for a rendered chunk (run on every chunk BEFORE delivery).
# python qa_frames.py <frames_dir> [--sheet out.jpg]
# Checks:
#  - speckle/z-fight/shimmer: temporal deviation D = f(i) - (f(i-1)+f(i+1))/2, then keep only the
#    salt-and-pepper part (D minus its 5x5 median). Coherent motion edges cancel; z-fighting speckle survives.
#  - blank/black frames, duplicate frames, frame count.
#  - optional contact sheet with EVERY frame for a visual pass.
import sys, os
import numpy as np
from PIL import Image, ImageFilter

def load(path):
    im = Image.open(path).convert("L")
    if im.size != (1920, 1080):
        im = im.resize((1920, 1080), Image.LANCZOS)
    return np.asarray(im, np.float32)

def speckle(a, b, c):
    d = b - (a + c) / 2
    di = Image.fromarray(np.clip(d + 128, 0, 255).astype(np.uint8))
    med = np.asarray(di.filter(ImageFilter.MedianFilter(5)), np.float32) - 128
    s = np.abs(d - med)
    m = s > 35
    k = m.reshape(135, 8, 240, 8).sum(axis=(1, 3))
    hot = (k >= 5)
    return int(hot.sum()), hot

def main():
    src = sys.argv[1]
    sheet = sys.argv[sys.argv.index("--sheet") + 1] if "--sheet" in sys.argv else None
    fs = sorted(f for f in os.listdir(src) if f.endswith(".png"))
    n = len(fs)
    print("frames:", n)
    F = [None] * n
    get = lambda i: F[i] if F[i] is not None else F.__setitem__(i, load(os.path.join(src, fs[i]))) or F[i]
    issues = []
    for i in range(n):
        f = get(i)
        if f.mean() < 8:
            issues.append((i, "black frame", ""))
        if i and np.abs(f - get(i - 1)).mean() < 0.01:
            issues.append((i, "duplicate of previous", ""))
        if 1 <= i - 1 and i - 2 >= 0:
            j = i - 1
            cnt, hot = speckle(get(j - 1), get(j), get(j + 1))
            if cnt >= 3:
                ys, xs = np.nonzero(hot)
                issues.append((j, f"speckle {cnt} blocks", f"x{xs.min() * 8}-{xs.max() * 8 + 8} y{ys.min() * 8}-{ys.max() * 8 + 8}"))
        if i >= 3:
            F[i - 3] = None
    for i, w, box in issues:
        print(f"frame {i + 1:4d} ({i / 25:6.2f}s) {w} {box}")
    print("QA PASS" if not issues else f"QA: {len(issues)} issue(s)")
    if sheet:
        cols, tw, th = 15, 128, 72
        sh = Image.new("L", (cols * tw, ((n + cols - 1) // cols) * th))
        for i, f in enumerate(fs):
            sh.paste(Image.open(os.path.join(src, f)).convert("L").resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
        sh.save(sheet, quality=85)
        print("sheet:", sheet)

if __name__ == "__main__":
    main()
