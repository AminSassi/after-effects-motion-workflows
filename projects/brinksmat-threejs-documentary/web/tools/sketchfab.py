# Sketchfab fetcher (owner's free account token in ../../.secrets/sketchfab_token — never inside web/, which is served).
#   python -I sketchfab.py search "door lock" [n]      -> list downloadable CC models (uid, name, licence, faces, author)
#   python -I sketchfab.py get <uid> <name>            -> web/assets/sketchfab/<name>/scene.glb + credit.json
# Only licences that allow reuse are accepted (CC0, CC-BY, CC-BY-SA); credit.json keeps author + licence + page for the credits.
import sys, os, json
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import sys, os, json, urllib.request, urllib.parse, zipfile, io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOK = open(os.path.join(ROOT, "..", ".secrets", "sketchfab_token")).read().strip()
UA = {"User-Agent": "motion-asset-fetch/1.0"}
def lic_ok(label):  # reusable on a monetised channel: CC0 / CC-BY / CC-BY-SA only (no NonCommercial, no NoDerivs)
    l = (label or "").lower()
    return ("cc0" in l or "public domain" in l or l.startswith("cc attribution")) and "noncommercial" not in l and "noderiv" not in l

def api(url, auth=False):
    h = dict(UA)
    if auth: h["Authorization"] = "Token " + TOK
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60))

def search(q, n=12):
    p = {"type": "models", "q": q, "downloadable": "true", "count": str(n), "sort_by": "-likeCount"}
    d = api("https://api.sketchfab.com/v3/search?" + urllib.parse.urlencode(p))
    for m in d.get("results", []):
        lic = (m.get("license") or {}).get("label", "?")
        if not lic_ok(lic): continue
        print(f'{m["uid"]}  {m["name"][:48]:48s}  {lic:26s}  faces={m.get("faceCount")}  by {m["user"]["displayName"]}')

def get(uid, name):
    info = api(f"https://api.sketchfab.com/v3/models/{uid}")
    lic = (info.get("license") or {}).get("label", "")
    if not lic_ok(lic): sys.exit(f"licence {lic!r} not allowed")
    dl = api(f"https://api.sketchfab.com/v3/models/{uid}/download", auth=True)
    url = (dl.get("glb") or {}).get("url")
    if not url: sys.exit("no glb download for this model")
    out = os.path.join(ROOT, "assets", "sketchfab", name); os.makedirs(out, exist_ok=True)
    data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300).read()
    if data[:2] == b"PK":
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            g = [n for n in z.namelist() if n.lower().endswith(".glb")][0]
            data = z.read(g)
    open(os.path.join(out, "scene.glb"), "wb").write(data)
    json.dump({"name": info["name"], "uid": uid, "page": info.get("viewerUrl"), "author": info["user"]["displayName"],
               "license": lic}, open(os.path.join(out, "credit.json"), "w"), indent=1)
    print("saved", out, len(data) // 1024, "KB", lic)

if __name__ == "__main__":
    if sys.argv[1] == "search": search(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 12)
    elif sys.argv[1] == "get": get(sys.argv[2], sys.argv[3])
