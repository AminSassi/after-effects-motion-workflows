// Reusable props + helpers for the Brink's-Mat chunks (prints, pins, labels, map, jet, crates, valuables...).
import { THREE, MAT, roundedBox, popScale, clamp, ease } from "./stage.js";

const texLoader = new THREE.TextureLoader();
export const loadTex = (url) => new Promise((r) => texLoader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; r(t); }));

// torn-paper print: plane with RGBA texture, gentle curl, casts alpha-tested shadow
export async function printPlane(url, width = 1, curl = 0.04) {
  const tex = await loadTex(url);
  const aspect = tex.image.height / tex.image.width;
  const g = new THREE.PlaneGeometry(width, width * aspect, 40, 24);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / width; p.setZ(i, curl * width * (x * x * 2 - 0.2)); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 }));
  m.castShadow = true; m.receiveShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.userData.aspect = aspect; m.userData.width = width;
  return m;
}

// camera-facing label that keeps a constant on-screen size (k = fraction of screen height)
export function screenLabel(stage, lines, { k = 0.045, anchorBottom = true, light = false, icon = null } = {}) {
  const sp = stage.label(lines, light ? { scale: 1, bg: "#F4F4F6", fg: "#0A0A0C", sub: "#6a6a70", icon } : { scale: 1, icon });
  sp.material.sizeAttenuation = false;
  sp.material.depthTest = false; sp.renderOrder = 10;
  sp.userData.k = k;
  if (!anchorBottom) sp.center.set(0.5, 0.5);
  return sp;
}
export function sizeScreenLabel(sp, s) {
  const [bw, bh] = sp.userData.base; const k = sp.userData.k;
  sp.scale.set((bw / bh) * k * s, k * s, 1);
}

// map pin: black glossy needle + chrome head
export function makePin(h = 1, light = false) {
  const g = new THREE.Group();
  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.06 * h, 0.6 * h, 24), light ? MAT.chrome() : MAT.gloss());
  needle.rotation.x = Math.PI; needle.position.y = 0.3 * h; g.add(needle);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13 * h, 32, 16), light ? new THREE.MeshPhysicalMaterial({ color: 0xf2f2f4, roughness: 0.25, clearcoat: 1 }) : MAT.gloss()); head.position.y = 0.66 * h; g.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05 * h, 16, 8), MAT.chrome()); cap.position.set(0.05 * h, 0.72 * h, 0.09 * h); g.add(cap);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function makeRing(r = 1, color = 0x0a0a0c) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.92, r, 64), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; return m;
}

// ---------- map from Natural Earth subset ----------
export function buildMap(geo, { lon0 = -1.5, lat0 = 52.5, landH = 0.06, otherH = 0.03 } = {}) {
  const k = Math.cos((lat0 * Math.PI) / 180);
  const P = (lon, lat) => [(lon - lon0) * k, lat - lat0];
  const group = new THREE.Group();
  const matUK = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: 0.5, metalness: 0.05, clearcoat: 0.3, clearcoatRoughness: 0.35 });
  const matSide = new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.5 });
  const matSideO = new THREE.MeshStandardMaterial({ color: 0xbdbdc2, roughness: 0.9 });
  const matOther = new THREE.MeshStandardMaterial({ color: 0xd6d6db, roughness: 0.9 });
  const uk = new THREE.Group(); group.add(uk);
  for (const f of geo.features) {
    const isUK = f.iso === "GBR" || f.iso === "IMN";
    const shapes = [];
    for (const poly of f.polys) {
      const s = new THREE.Shape(poly[0].map(([a, b]) => new THREE.Vector2(...P(a, b))));
      for (const hole of poly.slice(1)) s.holes.push(new THREE.Path(hole.map(([a, b]) => new THREE.Vector2(...P(a, b)))));
      shapes.push(s);
    }
    const g = new THREE.ExtrudeGeometry(shapes, { depth: isUK ? landH : otherH, bevelEnabled: false, curveSegments: 1 });
    const m = new THREE.Mesh(g, isUK ? [matUK, matSide] : [matOther, matSideO]);
    m.rotation.x = -Math.PI / 2; m.castShadow = true; m.receiveShadow = true;
    (isUK ? uk : group).add(m);
  }
  const toWorld = (lon, lat, y = 0) => { const [x, yy] = P(lon, lat); return new THREE.Vector3(x, y, -yy); };
  return { group, uk, toWorld, landH };
}

// ---------- jet (stylised airliner; nose +x, wings along z) ----------
export function makeJet(len = 1, mat = null) {
  const g = new THREE.Group(), L = len;
  const body = mat || MAT.gloss(), chrome = MAT.chrome();
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.055 * L, 0.8 * L, 12, 24), body); fus.rotation.z = Math.PI / 2; g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055 * L, 24, 16), body); nose.scale.set(1.6, 1, 1); nose.position.x = 0.44 * L; g.add(nose);
  const wing = new THREE.Shape(); wing.moveTo(0.14 * L, 0); wing.lineTo(-0.12 * L, 0); wing.lineTo(-0.27 * L, 0.44 * L); wing.lineTo(-0.17 * L, 0.44 * L); wing.closePath();
  const tailW = new THREE.Shape(); tailW.moveTo(-0.33 * L, 0); tailW.lineTo(-0.46 * L, 0); tailW.lineTo(-0.52 * L, 0.16 * L); tailW.lineTo(-0.46 * L, 0.16 * L); tailW.closePath();
  for (const sgn of [1, -1]) {
    for (const [shape, y] of [[wing, -0.025 * L], [tailW, 0.02 * L]]) {
      const w = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.01 * L, bevelEnabled: false }), body);
      w.rotation.x = sgn > 0 ? -Math.PI / 2 : Math.PI / 2; w.position.y = y; g.add(w);
    }
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.028 * L, 0.032 * L, 0.15 * L, 20), chrome);
    eng.rotation.z = Math.PI / 2; eng.position.set(0.05 * L, -0.06 * L, sgn * 0.17 * L); g.add(eng);
  }
  const fin = new THREE.Shape(); fin.moveTo(-0.3 * L, 0); fin.lineTo(-0.47 * L, 0); fin.lineTo(-0.52 * L, 0.2 * L); fin.lineTo(-0.43 * L, 0.2 * L); fin.closePath();
  const f = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.01 * L, bevelEnabled: false }), body); f.position.set(0, 0.04 * L, -0.005 * L); g.add(f);
  const winMat = new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.3 });
  for (let i = 0; i < 16; i++) for (const zz of [1, -1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.016 * L, 0.011 * L, 0.004 * L), winMat); w.position.set((0.34 - i * 0.042) * L, 0.018 * L, zz * 0.054 * L); g.add(w); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- valuables ----------
export function makeGoldBar(s = 1) {
  // tapered ingot with champagne gold metal
  const w0 = 0.25 * s, d0 = 0.11 * s, w1 = 0.21 * s, d1 = 0.08 * s, h = 0.05 * s;
  const v = [[-w0 / 2, 0, -d0 / 2], [w0 / 2, 0, -d0 / 2], [w0 / 2, 0, d0 / 2], [-w0 / 2, 0, d0 / 2],
             [-w1 / 2, h, -d1 / 2], [w1 / 2, h, -d1 / 2], [w1 / 2, h, d1 / 2], [-w1 / 2, h, d1 / 2]];
  const f = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]];
  const pos = [];
  for (const tri of f) for (const i of [tri[2], tri[1], tri[0]]) pos.push(...v[i]);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xe6cf98, metalness: 1, roughness: 0.16, clearcoat: 0.5, emissive: 0x6b5520, emissiveIntensity: 0.55 }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function makeBanknotes(s = 1) {
  const g = new THREE.Group();
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#e9e9e6"; x.fillRect(0, 0, 512, 256); x.strokeStyle = "#8a8a90"; x.lineWidth = 6; x.strokeRect(14, 14, 484, 228);
  x.fillStyle = "#6e6e74"; x.font = "800 96px Montserrat"; x.fillText("£50", 300, 150); x.beginPath(); x.arc(150, 128, 70, 0, Math.PI * 2); x.fillStyle = "#cfcfd2"; x.fill();
  x.font = "600 22px Montserrat"; x.fillStyle = "#6e6e74"; x.fillText("BANK OF ENGLAND", 40, 230);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const top = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), side = new THREE.MeshStandardMaterial({ color: 0xdedede, roughness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.3 * s, 0.05 * s, 0.15 * s), [side, side, top, side, side, side]);
    b.position.set((i % 2) * 0.01 * s, i * 0.052 * s + 0.025 * s, (i % 3) * 0.006 * s); b.rotation.y = (i - 1.5) * 0.06; b.castShadow = true; b.receiveShadow = true; g.add(b);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.05 * s, 0.052 * s, 0.152 * s), MAT.charcoal()); band.position.copy(b.position); band.rotation.copy(b.rotation); g.add(band);
  }
  return g;
}
export function makeRingJewel(s = 1) {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.09 * s, 0.016 * s, 24, 64), MAT.chrome()); g.add(band);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045 * s, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transmission: 1, thickness: 0.05, ior: 2.4, clearcoat: 1 }));
  gem.position.y = 0.12 * s; gem.scale.y = 1.2; g.add(gem);
  const set = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.02 * s, 0.03 * s, 6), MAT.chrome()); set.position.y = 0.095 * s; g.add(set);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function makeSafe(s = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(roundedBox(1 * s, 1.1 * s, 0.9 * s, 0.08 * s), MAT.gloss()); body.position.y = 0.55 * s; g.add(body);
  const door = new THREE.Mesh(roundedBox(0.8 * s, 0.9 * s, 0.06 * s, 0.03 * s), new THREE.MeshPhysicalMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.6, clearcoat: 0.6 }));
  door.position.set(0, 0.55 * s, 0.46 * s); g.add(door);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.11 * s, 0.05 * s, 48), MAT.chrome()); dial.rotation.x = Math.PI / 2; dial.position.set(0, 0.62 * s, 0.5 * s); g.add(dial);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07 * s, 0.012 * s, 12, 32), MAT.chrome()); handle.position.set(0.22 * s, 0.4 * s, 0.5 * s); g.add(handle);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.dial = dial;
  return g;
}

// ribbed cladding texture like the real Unit 7 facade (dark panels + light striped bays + brick plinth)
export function claddingTexture() {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 512; const x = c.getContext("2d");
  x.fillStyle = "#2a2a2e"; x.fillRect(0, 0, 2048, 512);
  const bays = [[560, 220], [1260, 200]];
  for (const [bx, bw] of bays) { x.fillStyle = "#d8d8dc"; x.fillRect(bx, 0, bw, 380); for (let i = bx; i < bx + bw; i += 22) { x.fillStyle = "#9a9aa0"; x.fillRect(i, 0, 9, 380); } }
  for (let i = 0; i < 2048; i += 16) { x.fillStyle = "rgba(255,255,255,0.05)"; x.fillRect(i, 0, 3, 380); }
  x.fillStyle = "#e6e6e8"; x.fillRect(0, 372, 2048, 14);
  for (let r = 386; r < 512; r += 18) for (let i = ((r / 18) % 2) * 26; i < 2048; i += 52) { x.fillStyle = "#77777c"; x.fillRect(i, r, 48, 15); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// flat ribbon along a polyline (roads / rivers on a map)
export function ribbon(pts, width, mat, y = 0) {
  const pos = [], idx = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1;
    const nx = -dz / L * width / 2, nz = dx / L * width / 2;
    pos.push(pts[i].x + nx, y, pts[i].z + nz, pts[i].x - nx, y, pts[i].z - nz);
    if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  mat.side = THREE.DoubleSide;
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true;
  return m;
}

// overlay label whose text can change per frame (counters); constant screen size
export function dynLabel(stage, { k = 0.06, light = false, font = 700, size = 96 } = {}) {
  const c = document.createElement("canvas"); c.width = 1400; c.height = 220;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false, depthTest: false, sizeAttenuation: false }));
  sp.renderOrder = 11; sp.center.set(0.5, 0); sp.userData.k = k; sp.userData.base = [c.width / c.height, 1];
  let last = null;
  const set = (txt) => {
    if (txt === last) return; last = txt; sp.userData.text = txt;
    ctx.clearRect(0, 0, c.width, c.height);
    let fs = size; ctx.font = `${font} ${fs}px Montserrat`;
    while (ctx.measureText(txt).width > c.width - 140 && fs > 30) { fs -= 3; ctx.font = `${font} ${fs}px Montserrat`; }
    const w = Math.min(c.width - 20, ctx.measureText(txt).width + 90);
    const x0 = (c.width - w) / 2;
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.roundRect(x0 + 6, 26, w - 12, 170, 40); ctx.fill();
    ctx.fillStyle = light ? "#F4F4F6" : "#0A0A0C"; ctx.beginPath(); ctx.roundRect(x0, 14, w, 170, 40); ctx.fill();
    ctx.fillStyle = light ? "#0A0A0C" : "#F4F4F6"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(txt, c.width / 2, 102);
    tex.needsUpdate = true;
    // the visible pill is narrower than the canvas: report its real width for the audit
    sp.userData.fillW = w / c.width;
  };
  stage.overlay.add(sp);
  return { sp, set, size: (s) => { sp.scale.set(sp.userData.base[0] * k * s, k * s, 1); } };
}

// classic flat pin-tumbler key; tip at the origin, blade along +z (bow toward the camera)
export function makeKey(color = 0xd8d8dc) {
  const s = new THREE.Shape();
  const bitting = [0.0045, 0.0015, 0.0035, 0.001, 0.004, 0.002];
  s.moveTo(0, 0.004); s.lineTo(0.004, 0.0075); s.lineTo(0.05, 0.0075); s.lineTo(0.052, 0.011); s.lineTo(0.058, 0.011);
  s.absarc(0.078, 0.0, 0.022, Math.PI * 0.62, -Math.PI * 0.62, true);
  s.lineTo(0.052, -0.011); s.lineTo(0.05, -0.0075);
  for (let k = 0; k < bitting.length; k++) { const x1 = 0.046 - k * 0.0072, x2 = x1 - 0.0036; s.lineTo(x1, -0.0075 + bitting[k]); s.lineTo(x2, -0.0075 + bitting[k]); s.lineTo(x2 - 0.0018, -0.0075); }
  s.lineTo(0.004, -0.0075); s.lineTo(0, -0.002); s.lineTo(0, 0.004);
  const hole = new THREE.Path(); hole.absarc(0.086, 0, 0.0065, 0, Math.PI * 2, false); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.0022, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0005, bevelSegments: 2, curveSegments: 32 });
  g.translate(0, 0, -0.0011);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.22, metalness: 1 }));
  m.rotation.y = -Math.PI / 2; m.castShadow = true;
  const k = new THREE.Group(); k.add(m); return k;
}

// keep an overlay sprite at a fixed screen position (NDC x,y; sprite anchored bottom-centre) — can never leave the frame
export function pinScreen(sp, camera, x, y) {
  const v = new THREE.Vector3(x, y, 0.1).unproject(camera);
  sp.position.copy(v);
}

// ---------- reach IK: CCD on shoulder -> elbow so a Mixamo hand lands on a world target ----------
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
export function findBone(root, re) { let b = null; root.traverse((o) => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; }
export function armChain(root, side) { return { arm: findBone(root, new RegExp(side + "Arm$")), fore: findBone(root, new RegExp(side + "ForeArm$")), hand: findBone(root, new RegExp(side + "Hand$")) }; }
export function reachIK(chain, target, iters = 12) {
  const { arm, fore, hand } = chain;
  for (let it = 0; it < iters; it++) {
    for (const j of [fore, arm]) {
      j.updateMatrixWorld(true);
      const jp = j.getWorldPosition(_v1), hp = hand.getWorldPosition(_v2);
      const a = _v2.sub(jp).normalize(), b = _v3.copy(target).sub(jp).normalize();
      const rot = _q1.setFromUnitVectors(a, b);                 // world-space delta
      j.getWorldQuaternion(_q2); j.parent.getWorldQuaternion(_q3);
      j.quaternion.copy(_q3.invert().multiply(rot.multiply(_q2)));
    }
  }
  arm.updateMatrixWorld(true);
  return hand.getWorldPosition(new THREE.Vector3()).distanceTo(target);
}

// ---------- finger curl: amt 0..1 bends every finger joint (Mixamo) about `axis` (local), thumb less ----------
export function fingerCurl(root, side, amt, axis = "z", sign = 1) {
  if (amt <= 0) return;
  root.traverse((o) => {
    if (!o.isBone) return;
    const m = o.name.match(new RegExp(side + "Hand(Thumb|Index|Middle|Ring|Pinky)([123])$"));
    if (!m) return;
    const a = (m[1] === "Thumb" ? 0.45 : 1.15) * amt * sign;
    if (axis === "x") o.rotateX(a); else if (axis === "y") o.rotateY(a); else o.rotateZ(a);
  });
}

export const loadImg = (url) => new Promise((r, e) => { const i = new Image(); i.onload = () => r(i); i.onerror = e; i.src = url; });

// ---------- real grips: orient the HAND so an object's grip axis runs through the fist ----------
// Hand frame from the bones: a = pinky1 -> index1 (knuckle line, the axis a fist wraps around),
// b = wrist -> knuckles (perpendicular to a), c = a x b (palm normal, sign calibrated by `palmSign`).
export function handFrame(root, side) {
  const hb = findBone(root, new RegExp(side + "Hand$")), i1 = findBone(root, new RegExp(side + "HandIndex1$")), p1 = findBone(root, new RegExp(side + "HandPinky1$")), m1 = findBone(root, new RegExp(side + "HandMiddle1$"));
  root.updateMatrixWorld(true);
  const h = hb.getWorldPosition(new THREE.Vector3()), I = i1.getWorldPosition(new THREE.Vector3()), P = p1.getWorldPosition(new THREE.Vector3()), Mm = m1.getWorldPosition(new THREE.Vector3());
  const a = I.clone().sub(P).normalize(); const f = Mm.clone().sub(h); const b = f.clone().addScaledVector(a, -f.dot(a)).normalize(); const c = new THREE.Vector3().crossVectors(a, b);
  return { hb, h, a, b, c, knuck: Mm, len: f.length() };
}
// rotate the hand bone so its (a, b) frame matches (wantA, wantB) in world space
export function orientHand(root, side, wantA, wantB) {
  const F = handFrame(root, side);
  const cur = new THREE.Matrix4().makeBasis(F.a, F.b, F.c), wa = wantA.clone().normalize(), wb = wantB.clone().addScaledVector(wa, -wantB.dot(wa)).normalize();
  const want = new THREE.Matrix4().makeBasis(wa, wb, new THREE.Vector3().crossVectors(wa, wb));
  const qCur = new THREE.Quaternion().setFromRotationMatrix(cur), qWant = new THREE.Quaternion().setFromRotationMatrix(want);
  const dq = qWant.multiply(qCur.invert());                       // world delta
  const hw = F.hb.getWorldQuaternion(new THREE.Quaternion()), pw = F.hb.parent.getWorldQuaternion(new THREE.Quaternion());
  F.hb.quaternion.copy(pw.invert().multiply(dq.multiply(hw)));
  root.updateMatrixWorld(true);
  return handFrame(root, side);
}
// grip centre inside the closed fist (between the palm and the curled fingers)
export const fistCentre = (F, palmSign = 1) => F.h.clone().addScaledVector(F.b, F.len * 0.72).addScaledVector(F.c, palmSign * 0.028);

// ---------- real portraits for ID cards (owner's asset folder; only verified real photos) ----------
export async function loadPortraits() {
  const L = { "MICHAEL SCOUSE": "/assets/prints/guard_scouse.jpg", "RON CLARKE": "/assets/prints/guard_clarke.jpg", "TONY BLACK": "/assets/prints/tony_black.png" };
  const P = {}; for (const [k, src] of Object.entries(L)) P[k] = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  window.PORTRAITS = P; return P;
}
// draw a portrait (greyscale, cover-cropped, face kept in the upper part) into the card's photo box
export function drawPortrait(c, name, x = 40, y = 140, bw = 520, bh = 330) {
  const img = (window.PORTRAITS || {})[name]; if (!img) return false;
  const ar = img.width / img.height; let sw = img.width, sh = img.height, sx = 0, sy = 0;
  if (ar > bw / bh) { sw = img.height * bw / bh; sx = (img.width - sw) / 2; } else { sh = img.width * bh / bw; sy = (img.height - sh) * 0.2; }
  c.save(); c.filter = "grayscale(1) contrast(1.08)"; c.drawImage(img, sx, sy, sw, sh, x, y, bw, bh); c.restore(); return true;
}
