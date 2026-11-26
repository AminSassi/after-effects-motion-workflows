# Fetch 3D assets: Poly Haven models (CC0, via api.polyhaven.com) + three.js example characters.
# python -I fetch_assets.py <polyhaven_id> [...]   (also always ensures Xbot.glb)
import json, os, sys, urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(ROOT, "assets")
UA = {"User-Agent": "Mozilla/5.0 (motion-pipeline asset fetch)"}

def get(url, dest=None):
    req = urllib.request.Request(url, headers=UA)
    data = urllib.request.urlopen(req, timeout=120).read()
    if dest:
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, "wb").write(data)
    return data

def polyhaven(aid, res="2k"):
    files = json.loads(get(f"https://api.polyhaven.com/files/{aid}"))
    g = files["gltf"].get(res) or files["gltf"][sorted(files["gltf"])[0]]
    g = g["gltf"]
    out = os.path.join(ASSETS, "polyhaven", aid)
    get(g["url"], os.path.join(out, os.path.basename(g["url"])))
    for rel, info in g.get("include", {}).items():
        get(info["url"], os.path.join(out, rel))
    print("polyhaven", aid, "->", out)

CHARS = {
    "Xbot.glb": "https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/models/gltf/Xbot.glb",
}

if __name__ == "__main__":
    for name, url in CHARS.items():
        p = os.path.join(ASSETS, "chars", name)
        if not os.path.exists(p):
            get(url, p); print("char", name)
    for aid in sys.argv[1:]:
        polyhaven(aid)
