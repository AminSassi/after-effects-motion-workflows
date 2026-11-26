// Shared three.js engine for the Brink's-Mat white-studio motion chunks.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { TTFLoader } from "three/addons/loaders/TTFLoader.js";
import { Font } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

export { THREE };
export const FPS = 25;
export const W = 1920, H = 1080;
export const SS = new URLSearchParams(location.search).get("preview") ? 0.5 : 2; // 2x supersampling for finals; preview = quarter-res proxy

// ---------------- easing + timeline ----------------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = {
  lin: (x) => x,
  out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x,
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  outBack: (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
};
const lerp = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);

// keys: [[t, value, easeName?], ...]; easing applies to the segment arriving at that key
export function kf(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e = "inOut"] = keys[i];
      return lerp(v0, v1, ease[e](clamp((t - t0) / (t1 - t0))));
    }
  }
  return keys[keys.length - 1][1];
}

// smooth spline through timed keys (Catmull-Rom tangents) - for cameras: no stops at keys
export function spline(keys, t) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (t > keys[i + 1][0]) i++;
  const [t0, p0] = keys[i], [t1, p1] = keys[i + 1];
  const h = t1 - t0, u = (t - t0) / h;
  // monotone (Fritsch-Carlson) tangents: smooth, but never overshoots past neighbouring keys
  const tan = (j) => keys[j][1].map((v, k) => {
    const dPrev = j > 0 ? (v - keys[j - 1][1][k]) / (keys[j][0] - keys[j - 1][0]) : null;
    const dNext = j < n - 1 ? (keys[j + 1][1][k] - v) / (keys[j + 1][0] - keys[j][0]) : null;
    let m;
    if (dPrev === null) m = dNext; else if (dNext === null) m = dPrev;
    else if (dPrev * dNext <= 0) m = 0;
    else m = (2 * dPrev * dNext) / (dPrev + dNext);
    return m * h;
  });
  const m0 = tan(i), m1 = tan(i + 1);
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  return p0.map((v, k) => h00 * v + h10 * m0[k] + h01 * p1[k] + h11 * m1[k]);
}

// pop-in with overshoot, optional pop-out
// landing curve for drops: falls in, one small bounce UPWARD, settles. Never below the rest height (unlike outBack).
export function land(t, tin, dur = 0.4) { return kf([[tin, 0], [tin + dur * 0.72, 1, "in"], [tin + dur * 0.86, 0.95, "out"], [tin + dur, 1, "in"]], t); }
export function popScale(t, tin, tout = Infinity, dur = 0.5) {
  if (t < tin) return 0.0001;
  let s;
  const x = (t - tin) / dur;
  s = x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x);
  if (t > tout) s *= 1 - ease.inOut(clamp((t - tout) / 0.25));
  return Math.max(0.0001, s);
}

// ---------------- stage ----------------
export class Stage {
  constructor({ wallColor = 0xe8e8eb, exposure = 1.0 } = {}) {
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }));
    r.setPixelRatio(SS);
    r.setSize(W, H);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = exposure;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.VSMShadowMap;
    document.body.appendChild(r.domElement);
    const gl = r.getContext();
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    window.GPU_INFO = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "unknown";

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(wallColor);
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;

    this.camera = new THREE.PerspectiveCamera(34, W / H, 0.05, 200);
    this.wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.92 });

    // key light with soft VSM shadows
    const key = (this.key = new THREE.DirectionalLight(0xffffff, 2.4));
    key.position.set(-4, 7, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -4, near: 0.5, far: 30 });
    key.shadow.radius = 10; key.shadow.blurSamples = 20; key.shadow.bias = -0.0004;
    this.scene.add(key, key.target);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8dc, 0.9));

    const rt = new THREE.WebGLRenderTarget(W * SS, H * SS, { samples: 4, type: THREE.HalfFloatType });
    const comp = (this.composer = new EffectComposer(r, rt));
    comp.setPixelRatio(SS); comp.setSize(W, H);
    comp.addPass(new RenderPass(this.scene, this.camera));
    const ao = (this.ao = new GTAOPass(this.scene, this.camera, W * SS, H * SS));
    ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.5, thickness: 1.0, scale: 1.0, samples: 16 });
    ao.blendIntensity = 0.85;
    comp.addPass(ao);
    comp.addPass(new OutputPass());

    this.updaters = [];
    this.overlay = new THREE.Scene(); // labels: drawn after post (no AO halos)
    this.gltf = new GLTFLoader();
    this.fonts = {};
  }

  onFrame(fn) { this.updaters.push(fn); }

  render(frame) {
    const t = (frame - 1) / FPS;
    for (const u of this.updaters) u(t, frame);
    this.composer.render();
    this.renderer.autoClear = false;
    this.renderer.render(this.overlay, this.camera);
    this.renderer.autoClear = true;
    return this.renderer.domElement.toDataURL("image/png");
  }

  // ---------- contact audit: declared interactions (hand on handle, hand holding a prop) must actually touch ----------
  // generic logic check: fn(t) returns an issue string (or null) — e.g. a body inside a solid object
  check(name, fn, tin, tout) { (this.checks = this.checks || []).push({ name, fn, tin, tout }); }
  // physical continuity: a prop that lands on / rests on a surface must never go below it (catches overshoot eases, drops through tables)
  restOn(name, obj, surfaceY, tin = 0, tout = 1e9, tol = 0.002) {
    const bb = new THREE.Box3();
    this.check(name + " stays on its surface", () => { let v = true; for (let o = obj; o; o = o.parent) if (!o.visible) v = false; if (!v) return null;
      obj.updateMatrixWorld(true); bb.setFromObject(obj); const y = typeof surfaceY === "function" ? surfaceY() : surfaceY;
      return bb.min.y < y - tol ? `sinks ${((y - bb.min.y) * 1000).toFixed(0)} mm into the surface` : null; }, tin, tout);
  }
  // objects whose screen box must never be covered by a label (planes, pins, hero props)
  keepClear(name, obj, tin = 0, tout = 1e9) { (this.clearObjs = this.clearObjs || []).push({ name, obj, tin, tout }); }
  // times of deliberate hard cuts (pop audit ignores frames across a cut)
  cut(t) { (this.cuts = this.cuts || []).push(t); }
  contact(name, a, b, tin, tout, max = 0.06) { (this.contacts = this.contacts || []).push({ name, a, b, tin, tout, max }); }
  // ---------- text audit: every label / tag / 3D word must be fully on screen and unoccluded ----------
  // returns [{name, issue}] for frame f. Items that are popping (scale < 0.6) are ignored.
  audit(frame) {
    const t = (frame - 1) / FPS;
    for (const u of this.updaters) u(t, frame);
    const cam = this.camera; cam.updateMatrixWorld(); this.scene.updateMatrixWorld(true); this.overlay.updateMatrixWorld(true);
    const out = [], P = cam.projectionMatrix.elements;
    const ws = new THREE.Vector3();
    const visibleChain = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    // overlay sprites (labels / tags)
    const rects = [];
    this.overlay.traverse((o) => {
      if (!o.isSprite || !visibleChain(o) || o.userData.allowPop) return;   // full-screen fades / flashes are not labels
      if (!o.userData.base && Math.min(o.scale.x, o.scale.y) < 0.02) return; // icon sprite still popping / hidden
      const k = o.userData.base ? o.scale.y / (o.material.sizeAttenuation === false ? (o.userData.k || o.scale.y) : o.userData.base[1]) : 1;
      if (k < 0.6) return;
      const v = o.getWorldPosition(new THREE.Vector3()).project(cam);
      if (v.z > 1) return;
      const mv = o.getWorldPosition(new THREE.Vector3()).applyMatrix4(cam.matrixWorldInverse);
      const sx = (o.material.sizeAttenuation === false ? o.scale.x * P[0] : o.scale.x * P[0] / -mv.z) * (o.userData.fillW || 1);
      const sy = o.material.sizeAttenuation === false ? o.scale.y * P[5] : o.scale.y * P[5] / -mv.z;
      const x0 = v.x - sx * o.center.x * 2 / 2 * 1, y0 = v.y - sy * o.center.y;
      const minX = v.x - sx * o.center.x, maxX = minX + sx, minY = v.y - sy * o.center.y, maxY = minY + sy;
      if (o.userData.base && (minX < -1 || maxX > 1 || minY < -1 || maxY > 1)) out.push({ name: o.userData.text || "label", issue: `label cut by frame edge (${minX.toFixed(2)},${minY.toFixed(2)})-(${maxX.toFixed(2)},${maxY.toFixed(2)})` });
      rects.push({ n: o.userData.text || "label", minX, maxX, minY, maxY, icon: !o.userData.base });
    });
    // labels must never overlap each other
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const A = rects[i], B = rects[j];
      if (A.icon && B.icon) continue;
      if (A.minX < B.maxX && B.minX < A.maxX && A.minY < B.maxY && B.minY < A.maxY) out.push({ name: A.n + " x " + B.n, issue: "labels overlap" });
    }
    // G6: labels must not cover registered objects (screen-space box of the object vs label rects)
    for (const c of this.clearObjs || []) {
      if (t < c.tin || t > c.tout || !visibleChain(c.obj)) continue;
      const bb = new THREE.Box3().setFromObject(c.obj); if (bb.isEmpty()) continue;
      let ex = [9, -9, 9, -9], front = false;
      for (let i = 0; i < 8; i++) { const v = new THREE.Vector3(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).project(cam); if (v.z < 1) front = true; ex = [Math.min(ex[0], v.x), Math.max(ex[1], v.x), Math.min(ex[2], v.y), Math.max(ex[3], v.y)]; }
      if (!front || ex[1] < -1 || ex[0] > 1 || ex[3] < -1 || ex[2] > 1) continue;
      for (const R of rects) { if (R.icon) continue; if (R.minX < ex[1] && ex[0] < R.maxX && R.minY < ex[3] && ex[2] < R.maxY) out.push({ name: `${R.n} over ${c.name}`, issue: "label covers object" }); }
    }
    // G3: nothing may pop in/out. Tracks every mesh/sprite's presence frame to frame; a full-size object that
    // switches visible on/off on screen (instead of scaling/fading) is reported. userData.allowPop opts out.
    {
      const st = this._pop || (this._pop = { prevT: -1, m: new Map() });
      const cutBetween = (this.cuts || []).some((c) => c > st.prevT && c <= t + 1e-6) || t - st.prevT > 0.05 || st.prevT < 0;
      const seen = new Set(), wsv = new THREE.Vector3(), cp = new THREE.Vector3();
      const scan = (root, isOv) => root.traverse((o) => {
        if (!(o.isMesh || o.isSprite) || o.userData.allowPop) return;
        let ap = false; for (let x = o; x; x = x.parent) if (x.userData.allowPop) { ap = true; break; } if (ap) return;
        const vis = visibleChain(o);
        o.getWorldScale(wsv); let sc = Math.min(Math.abs(wsv.x), Math.abs(wsv.y), Math.abs(wsv.z));
        if (o.isSprite) sc = Math.min(o.scale.x, o.scale.y);
        let opa = 1; const mt = o.material; if (mt && !Array.isArray(mt) && mt.transparent) opa = mt.opacity;
        o.getWorldPosition(cp); const v = cp.clone().project(cam); const onS = v.z < 1 && v.z > -1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1;
        const r = st.m.get(o) || { max: 0, prev: null, pp: null };
        const cur = { vis, sc, opa, onS };
        const nm = (o.userData.text || o.name || o.geometry?.type || "obj") + (isOv ? " (label)" : "");
        if (r.prev && !cutBetween && r.max > 0) {
          // vanish: was at >=85% of its largest size so far, now switched off while on screen
          if (r.prev.vis && r.prev.sc >= 0.85 * r.max && r.prev.opa > 0.6 && !cur.vis && r.prev.onS) out.push({ name: nm, issue: "vanished without exit animation" });
        }
        // pop-in: invisible two frames ago, visible last frame and this frame with no growth / fade between them
        if (r.pp && r.prev && !cutBetween && !r.pp.vis && r.prev.vis && cur.vis && r.prev.onS && Math.abs(cur.sc - r.prev.sc) <= 0.02 * Math.max(cur.sc, 1e-9) && Math.abs(cur.opa - r.prev.opa) < 0.02 && r.prev.opa > 0.6) out.push({ name: nm, issue: "popped in without entry animation" });
        r.max = Math.max(r.max, vis ? sc : 0);
        r.pp = cutBetween ? null : r.prev; r.prev = cur; st.m.set(o, r);
      });
      scan(this.scene, false); scan(this.overlay, true);
      st.prevT = t;
    }
    // 3D text meshes
    const ray = new THREE.Raycaster();
    const blockers = [];
    this.scene.traverse((o) => { if (o.isMesh && visibleChain(o)) blockers.push(o); });
    this.scene.traverse((o) => {
      if (!o.isMesh || !o.userData.isText || o.userData.decor || !visibleChain(o)) return;
      o.getWorldScale(ws); if (Math.min(ws.x, ws.y) < 0.6 * (o.userData.baseScale || 1) * 0.0001 + 0.6 * (o.userData.refScale || 1) && Math.min(ws.x, ws.y) < 0.6) return;
      const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty()) return;
      const c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
      const pts = [c];
      for (const [dx, dy] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) pts.push(c.clone().add(new THREE.Vector3(dx * sz.x, dy * sz.y, dx * sz.z)));
      let off = false, occ = 0;
      const corners = [];
      for (let i = 0; i < 8; i++) corners.push(new THREE.Vector3(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z));
      let inside = 0; let ex = [9, -9, 9, -9];
      for (const q of corners) { const v = q.clone().project(cam); ex = [Math.min(ex[0], v.x), Math.max(ex[1], v.x), Math.min(ex[2], v.y), Math.max(ex[3], v.y)]; if (v.z < 1 && v.z > -1 && v.x >= -1 && v.x <= 1 && v.y >= -1 && v.y <= 1) inside++; else off = true; }
      if (inside === 0) return; // not on screen at all
      for (const q of pts) {
        const d = q.distanceTo(cam.position);
        ray.set(cam.position, q.clone().sub(cam.position).normalize()); ray.far = Math.max(0.001, d - sz.length() * 0.6);
        const hit = ray.intersectObjects(blockers, false).find((h) => { let x = h.object; while (x) { if (x === o || x.userData.isText) return false; x = x.parent; } return true; });
        if (hit) occ++;
      }
      const v = c.clone().project(cam);
      if (v.z > 1 || v.z < -1) return;
      if (off) out.push({ name: o.userData.text, issue: `3D text cut by frame edge (x ${ex[0].toFixed(2)}..${ex[1].toFixed(2)} y ${ex[2].toFixed(2)}..${ex[3].toFixed(2)})` });
      if (occ >= 2) out.push({ name: o.userData.text, issue: `3D text occluded (${occ}/5 rays blocked)` });
    });
    // generic: no character bone inside a solid prop (world AABB shrunk 3 cm). Opt out per mesh with userData.noSolid,
    // per scene with stage.noAutoSolid. Walls/floors (any dimension > 5 m) and anything under a character are skipped.
    if (!this.noAutoSolid && this.walkers && this.walkers.length) {
      const live = this.walkers.filter((w) => visibleChain(w.root));
      if (live.length) {
        const under = (o) => { for (let x = o; x; x = x.parent) if (x.userData.walkerRoot || x.isBone) return true; return false; };
        for (const w of live) w.root.userData.walkerRoot = true;
        const boxes = [], bb = new THREE.Box3(), sz = new THREE.Vector3();
        this.scene.traverse((o) => {
          if (!o.isMesh || o.isInstancedMesh || o.userData.noSolid || !visibleChain(o) || under(o)) return;
          const m = o.material; if (m && (m.transparent && m.opacity < 0.5 || m.depthWrite === false)) return;
          bb.setFromObject(o); bb.getSize(sz);
          if (sz.x > 5 || sz.y > 5 || sz.z > 5 || Math.min(sz.x, sz.y, sz.z) < 0.004) return;
          boxes.push([bb.clone().expandByScalar(-0.03), o]);
        });
        const p = new THREE.Vector3();
        for (const w of live) {
          const bones = w._abones || (w._abones = (() => { const b = []; w.root.traverse((o) => { if (o.isBone && !/Thumb|Index|Middle|Ring|Pinky|End|Top|Eye/.test(o.name)) b.push(o); }); return b; })());
          let hit = null;
          for (const b of bones) { b.getWorldPosition(p); for (const [bx, o] of boxes) if (bx.containsPoint(p)) { hit = `${b.name.replace("mixamorig", "")} inside ${o.name || o.geometry?.type || "mesh"} @${bx.getCenter(new THREE.Vector3()).toArray().map((v) => v.toFixed(2))} size ${bx.getSize(new THREE.Vector3()).toArray().map((v) => v.toFixed(2))}`; break; } if (hit) break; }
          if (hit) out.push({ name: `person ${this.walkers.indexOf(w) + 1} in solid`, issue: hit });
        }
      }
    }
    // people must not stand inside each other (hips closer than 0.42 m on the same level)
    if (this.walkers && this.walkers.length > 1) {
      const ws2 = this.walkers.filter((w) => visibleChain(w.root)), hp = (w) => { const h = w._hips || (w._hips = (() => { let b = null; w.root.traverse((o) => { if (!b && o.isBone && /Hips$/.test(o.name)) b = o; }); return b; })()); return h.getWorldPosition(new THREE.Vector3()); };
      for (let i = 0; i < ws2.length; i++) for (let j = i + 1; j < ws2.length; j++) { const a = hp(ws2[i]), b = hp(ws2[j]); if (Math.hypot(a.x - b.x, a.z - b.z) < 0.42 && Math.abs(a.y - b.y) < 1) out.push({ name: `person ${this.walkers.indexOf(ws2[i]) + 1} x person ${this.walkers.indexOf(ws2[j]) + 1}`, issue: "people overlap" }); }
    }
    for (const c of this.checks || []) { if (t < c.tin || t > c.tout) continue; const r = c.fn(t); if (r) out.push({ name: c.name, issue: r }); }
    for (const c of this.contacts || []) {
      if (t < c.tin || t > c.tout) continue;
      const A = c.a(), B = c.b(); if (!A || !B) continue;
      const d = A.distanceTo(B);
      if (d > c.max) out.push({ name: c.name, issue: `contact broken: ${(d * 100).toFixed(1)} cm apart (max ${(c.max * 100).toFixed(0)} cm)` });
    }
    return out;
  }

  // ---------- geometry helpers ----------
  box(w, h, d, mat, pos = [0, 0, 0], parent = this.scene, { shadow = true, radius = 0 } = {}) {
    const g = radius ? roundedBox(w, h, d, radius) : new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, mat);
    m.position.set(...pos);
    m.castShadow = shadow; m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  floorAndWall({ wallZ = 0, height = 4.4, holes = [] } = {}) {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), this.wallMat);
    fl.rotation.x = -Math.PI / 2; fl.position.z = wallZ + 18; fl.receiveShadow = true;
    this.scene.add(fl);
    // wall as a shape with rectangular holes, extruded
    const s = new THREE.Shape();
    s.moveTo(-30, 0); s.lineTo(30, 0); s.lineTo(30, height); s.lineTo(-30, height); s.lineTo(-30, 0);
    for (const [x0, x1, y1] of holes) {
      const p = new THREE.Path(); p.moveTo(x0, 0.0001); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, 0.0001); p.lineTo(x0, 0.0001);
      s.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false });
    const wall = new THREE.Mesh(g, this.wallMat);
    wall.position.z = wallZ - 0.3; wall.receiveShadow = true; wall.castShadow = true;
    this.scene.add(wall);
    // skirting line for scale/detail
    this.box(60, 0.08, 0.02, new THREE.MeshStandardMaterial({ color: 0xd2d2d6, roughness: 0.8 }), [0, 0.04, wallZ + 0.01]);
    return wall;
  }

  async load(url) {
    return new Promise((res, rej) => this.gltf.load(url, res, undefined, rej));
  }

  // normalise a model: fit largest dim (or given axis) to size, sit it on y=0
  async prop(url, { size = 1, axis = "max", pos = [0, 0, 0], rotY = 0, mono = false } = {}) {
    const g = await this.load(url);
    const root = g.scene;
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const bb = new THREE.Box3().setFromObject(root), sz = bb.getSize(new THREE.Vector3());
    const ref = axis === "max" ? Math.max(sz.x, sz.y, sz.z) : sz[axis];
    const k = size / ref;
    const holder = new THREE.Group();
    root.scale.setScalar(k);
    root.position.set(-(bb.min.x + sz.x / 2) * k, -bb.min.y * k, -(bb.min.z + sz.z / 2) * k);
    holder.add(root);
    holder.position.set(...pos); holder.rotation.y = rotY;
    this.scene.add(holder);
    return { holder, root, gltf: g };
  }

  async font(name) {
    if (this.fonts[name]) return this.fonts[name];
    const json = await new Promise((res, rej) => new TTFLoader().load(`/assets/fonts/${name}.ttf`, res, undefined, rej));
    return (this.fonts[name] = new Font(json));
  }

  // extruded 3D text, origin at bottom-left of the text (or centred with align)
  async text3d(str, { font = "Montserrat-ExtraBold", size = 0.4, depth = 0.04, mat, align = "left", bevel = true, decor = false } = {}) {
    const f = await this.font(font);
    const g = new TextGeometry(str, { font: f, size, depth, curveSegments: 10, bevelEnabled: bevel, bevelThickness: depth * 0.25, bevelSize: size * 0.012, bevelSegments: 3 });
    g.computeBoundingBox();
    const bb = g.boundingBox;
    const dx = align === "center" ? -(bb.max.x + bb.min.x) / 2 : align === "right" ? -bb.max.x : -bb.min.x;
    g.translate(dx, 0, 0);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true; m.receiveShadow = true;
    m.userData.width = bb.max.x - bb.min.x;
    m.userData.isText = true; m.userData.text = str; m.userData.decor = decor;
    return m;
  }

  // camera-facing label card (sprite, crisp canvas text)
  // icon: optional HTMLImageElement (e.g. a flag) drawn as a chip left of the text
  label(lines, { scale = 0.5, bg = "#2D2D32", fg = "#FFFFFF", sub = "#9a9aa0", icon = null } = {}) {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    const pad = 44, f1 = 64, f2 = 40;
    ctx.font = `600 ${f1}px Montserrat`;
    const w1 = ctx.measureText(lines[0]).width;
    ctx.font = `600 ${f2}px Montserrat`;
    const w2 = lines[1] ? ctx.measureText(lines[1]).width : 0;
    const h = lines[1] ? 190 : 120;
    const iconH = icon ? (lines[1] ? 92 : 64) : 0, iconW = icon ? Math.round(iconH * icon.width / icon.height) : 0, ix = icon ? iconW + 30 : 0;
    const w = Math.ceil(Math.max(w1, w2) + pad * 2 + ix);
    c.width = w; c.height = h + 30;
    ctx.fillStyle = "rgba(0,0,0,0.22)"; rr(ctx, 6, 16, w - 12, h, 30); ctx.filter = "blur(8px)"; ctx.fill(); ctx.filter = "none";
    ctx.fillStyle = bg; rr(ctx, 0, 0, w, h, 30); ctx.fill();
    ctx.textBaseline = "middle"; ctx.fillStyle = fg; ctx.font = `600 ${f1}px Montserrat`;
    if (icon) { const iy = (h - iconH) / 2; ctx.save(); rr(ctx, pad, iy, iconW, iconH, 8); ctx.clip(); ctx.drawImage(icon, pad, iy, iconW, iconH); ctx.restore(); ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 3; rr(ctx, pad, iy, iconW, iconH, 8); ctx.stroke(); ctx.fillStyle = fg; ctx.font = `600 ${f1}px Montserrat`; }
    ctx.fillText(lines[0], pad + ix, lines[1] ? 66 : h / 2);
    if (lines[1]) { ctx.fillStyle = sub; ctx.font = `600 ${f2}px Montserrat`; ctx.fillText(lines[1], pad + ix, 136); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false, depthTest: true }));
    sp.center.set(0.5, 0);
    sp.userData.base = [scale * (c.width / c.height), scale];
    sp.userData.text = lines.join(" / ");
    sp.scale.set(...sp.userData.base, 1);
    return sp;
  }
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function roundedBox(w, h, d, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - r * 0.6, bevelEnabled: true, bevelThickness: r * 0.3, bevelSize: r * 0.3, bevelSegments: 4, curveSegments: 8 });
  g.translate(0, 0, -(d - r * 0.6) / 2);
  return g;
}

// ---------------- characters ----------------
export const MAT = {
  gloss: () => new THREE.MeshPhysicalMaterial({ color: 0x0b0b0d, roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 }),
  chrome: () => new THREE.MeshStandardMaterial({ color: 0xdedee2, roughness: 0.12, metalness: 1 }),
  charcoal: () => new THREE.MeshStandardMaterial({ color: 0x2d2d32, roughness: 0.45, metalness: 0.2 }),
  grey: () => new THREE.MeshStandardMaterial({ color: 0x8a8a90, roughness: 0.55 }),
  white: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.35 }),
};

export class Walker {
  // path: [[t, x, z, ease?], ...]; face: [[t, headingRad], ...] used while standing (heading 0 = facing +z / camera)
  // gestures: [[tStart, clipName, {from, to, fade}], ...] one-shot clips layered over walk/idle
  // loco: [[t0, t1, clipName], ...] replaces the walk cycle (e.g. ascend/descend on stairs); yFn(x, z, t) lifts the root
  constructor(stage, src, { path, face = [], stride = null, gestures = [], silhouette = true, loco = [], yFn = null } = {}) {
    this.root = SkeletonUtils.clone(src.scene);
    const body = MAT.gloss(), joints = MAT.chrome();
    this.root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
        o.material = !silhouette && /Joints/i.test(o.material?.name || "") ? joints : body;
      }
    });
    stage.scene.add(this.root);
    (stage.walkers = stage.walkers || []).push(this);
    this.mixer = new THREE.AnimationMixer(this.root);
    this.clips = {};
    for (const c of src.animations) {
      const cc = c.clone();
      // strip horizontal root motion from the hips (the path moves the character)
      const tr = cc.tracks.find((t) => /Hips\.position$/.test(t.name));
      if (tr && /ascend|descend/.test(c.name)) {   // stairs: remove the linear drift on all axes (path + yFn move the body)
        const v = tr.values, n = v.length / 3; const dr = [0, 1, 2].map((k) => v[(n - 1) * 3 + k] - v[k]);
        (this.clipStride = this.clipStride || {})[c.name] = Math.hypot(dr[0], dr[2]) * 0.01;
        (this.clipRise = this.clipRise || {})[c.name] = dr[1] * 0.01;
        for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) v[i * 3 + k] -= dr[k] * (i / (n - 1));
      } else if (tr) {
        const v = tr.values, n = v.length / 3;
        const drift = [0, 1, 2].map((k) => Math.abs(v[(n - 1) * 3 + k] - v[k]));
        const ax = drift.indexOf(Math.max(...drift));
        if (drift[ax] > 1e-3) { if (!this.rootStride) this.rootStride = {}; this.rootStride[c.name] = drift[ax]; for (let i = 0; i < n; i++) v[i * 3 + ax] = v[ax]; }
      }
      this.clips[c.name] = this.mixer.clipAction(cc);
      this.clips[c.name].play(); this.clips[c.name].weight = 0;
    }
    this.idle = this.clips.idle; this.walk = this.clips.walk;
    // stride in metres per walk cycle (root motion is in cm under a 0.01 armature scale for Mixamo; xbot ~1.45)
    const rs = this.rootStride?.walk;
    this.stride = stride ?? (rs ? (rs > 10 ? rs * 0.01 : rs) : 1.45);  // Mixamo root motion is in cm
    this.path = path; this.face = face; this.gestures = gestures; this.loco = loco; this.yFn = yFn;
    this.heading = null;
    this.tagAnchor = new THREE.Object3D(); this.tagAnchor.position.y = 2.02; this.root.add(this.tagAnchor);
    // fingers: frozen to the idle pose at t=0 (the clips' finger tracks twitch); fingerCurl() bends them deliberately when needed
    this.fingers = []; this.root.traverse((o) => { if (o.isBone && /Hand(Thumb|Index|Middle|Ring|Pinky)\d$/.test(o.name)) this.fingers.push(o); });
    for (const a2 of Object.values(this.clips)) a2.weight = 0; this.idle.weight = 1; this.idle.time = 0; this.mixer.update(0);
    this.fingerRest = this.fingers.map((b) => b.quaternion.clone());
  }
  posAt(t) { return kf(this.path.map(([tt, x, z, e]) => [tt, [x, z], e || "inOut"]), t); }
  update(t) {
    const [x, z] = this.posAt(t);
    const [x2, z2] = this.posAt(t + 0.08);
    const dx = x2 - x, dz = z2 - z, sp = Math.hypot(dx, dz) / 0.08;
    const steps = Math.max(1, Math.round(t * 50));
    let d = 0, [px, pz] = this.posAt(0);
    for (let i = 1; i <= steps; i++) { const [qx, qz] = this.posAt((t * i) / steps); d += Math.hypot(qx - px, qz - pz); px = qx; pz = qz; }
    // heading: look ahead along the path; when standing use face keys - deterministic (no frame state)
    let h;
    const ov = this.face.length ? kf(this.face.map(([tt, a]) => [tt, a]), t) : 0;
    if (sp > 0.15) h = Math.atan2(dx, dz);
    else {
      // last moving direction before t, else face override
      h = ov;
      for (let k = 1; k <= 20; k++) { const tb = t - k * 0.05; if (tb < 0) break; const [ax, az] = this.posAt(tb), [bx, bz] = this.posAt(tb + 0.05); if (Math.hypot(bx - ax, bz - az) / 0.05 > 0.15) { h = Math.atan2(bx - ax, bz - az); break; } }
      if (this.face.length && this.face.some(([tt]) => tt <= t)) h = ov;
    }
    this.root.position.set(x, this.yFn ? this.yFn(x, z, t) : 0, z);
    this.root.rotation.y = h;
    const wW = clamp(sp / 0.7);
    // gestures
    let gW = 0, gName = null, gTime = 0;
    for (const [t0, name, o = {}] of this.gestures) {
      const from = o.from ?? 0, to = o.to ?? this.clips[name].getClip().duration, fade = o.fade ?? 0.3;
      const len = (to - from) / (o.speed ?? 1);
      if (t >= t0 && t <= t0 + len) {
        const w = Math.min(1, (t - t0) / fade, (t0 + len - t) / fade);
        if (w > gW) { gW = w; gName = name; gTime = from + (t - t0) * (o.speed ?? 1); }
      }
    }
    for (const [n, a] of Object.entries(this.clips)) a.weight = 0;
    let lw = this.walk, lstride = this.stride;
    let lph = 0, ld0 = 0;
    const distTo = (tt) => { const n = Math.max(1, Math.round(tt * 50)); let dd = 0, [ax, az] = this.posAt(0); for (let i = 1; i <= n; i++) { const [bx, bz] = this.posAt((tt * i) / n); dd += Math.hypot(bx - ax, bz - az); ax = bx; az = bz; } return dd; };
    for (const [t0, t1, nm, ph = 0] of this.loco) if (t >= t0 && t <= t1 && this.clips[nm]) { lw = this.clips[nm]; lstride = (this.clipStride && this.clipStride[nm]) || this.stride; lph = ph; ld0 = distTo(t0); }
    lw.weight = wW * (1 - gW); this.idle.weight = (1 - wW) * (1 - gW);
    lw.time = ((((d - ld0) / lstride + lph) % 1 + 1) % 1) * lw.getClip().duration;
    this.idle.time = t % this.idle.getClip().duration;
    if (gName) { this.clips[gName].weight = gW; this.clips[gName].time = gTime; }
    this.mixer.update(0);
    this.fingers.forEach((b, i) => b.quaternion.copy(this.fingerRest[i]));
  }
}
