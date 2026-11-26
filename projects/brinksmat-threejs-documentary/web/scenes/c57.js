// Gap 13 part 2 = Chunks 57-59 (14:00-14:45, 45 s).
// 2.95 "some guards were badly beaten and hurt" | 6.15 "weren't allowed to go to the hospital" | 8.17 "Paramedics were brought"
// 10.43 "Everyone was a suspect" | 12.45 "found the place turned upside down" real 1983 reenactment photo (push in, hover)
// 17.85 "Furniture and chairs were overturned" | 19.0 "bags, masks, and ropes" evidence markers | 23.61 "strong smell of gasoline"
// 27.45 "the entire robbery lasted only 15 minutes" stopwatch | 32.23 "took the guards' statements" | 36.0 "three safes ... locked"
// 41.9 "It was clear the thieves couldn't open them"
import { land, Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { printPlane, makeSafe, dynLabel, pinScreen, armChain, reachIK, findBone, fingerCurl } from "../lib/kit.js";

window.NF = 1125;
const A = "/assets/polyhaven/";
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function attach(obj, root, re) {
  let bone = null; root.traverse((o) => { if (!bone && o.isBone && re.test(o.name)) bone = o; });
  root.updateMatrixWorld(true); const ws = new THREE.Vector3(); bone.getWorldScale(ws);
  obj.scale.multiplyScalar(1 / ws.x); obj.position.multiplyScalar(1 / ws.x); bone.add(obj); return bone;
}

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.02; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 12, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const heads = [];
  const head = (txt, tin, tout, light = false, y = 0.66, k = 0.072) => { const d = dynLabel(S, { k, light }); d.set(txt); heads.push({ d, tin, tout, y }); return d; };

  const CX_DESK = 18 + 1.6;
  // ---------- A: hurt guards, no hospital, paramedics, suspects ----------
  const josh = await S.load("/assets/chars/josh2.glb");
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const guards = [-1.5, -0.5, 0.5, 1.5].map((x, i) => new Walker(S, i % 2 ? josh : leonard, { path: [[0, x, -0.6]], face: [[0, 0]] }));
  const hTex = canvasTex(256, 256, (c) => { c.fillStyle = "#f4f4f6"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#0a0a0c"; c.font = "700 190px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("H", 128, 140); });
  const hSign = new THREE.Group(); hSign.position.set(2.5, 1.35, -0.6); hSign.scale.setScalar(1.5); sc.add(hSign);
  const hb = new THREE.Mesh(roundedBox(0.7, 0.7, 0.05, 0.08), new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.6 })); hSign.add(hb);
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshStandardMaterial({ map: hTex, roughness: 0.6 })); hf.position.z = 0.03; hSign.add(hf);
  const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.03), MAT.gloss()); cross1.rotation.z = 0.785; cross1.position.z = 0.05; hSign.add(cross1);
  const cross2 = cross1.clone(); cross2.rotation.z = -0.785; hSign.add(cross2);
  const kit = new THREE.Group(); sc.add(kit); kit.userData.noSolid = true;
  const kb = new THREE.Mesh(roundedBox(0.5, 0.32, 0.22, 0.04), new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.5 })); kb.position.y = 0.16; kb.castShadow = true; kit.add(kb);
  for (const [w, h] of [[0.2, 0.06], [0.06, 0.2]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.01), MAT.gloss()); c.position.set(0, 0.17, 0.115); kit.add(c); }
  const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24, Math.PI), MAT.gloss()); hnd.position.set(0, 0.32, 0); kit.add(hnd); kit.traverse((o) => { o.userData.noSolid = true; });   /* carried by the medic */
  const gCh = guards.map((g) => ({ L: armChain(g.root, "Left"), R: armChain(g.root, "Right") }));
  const medic = new Walker(S, josh, { path: [[0, 4.4, 0.4], [8.17, 4.4, 0.4], [9.9, 2.15, -0.25, "out"]], face: [[0, -Math.PI / 2], [10.0, -Math.PI / 2 - 0.3]] });
  medic.root.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x55555c, roughness: 0.6 }); });
  const mR = armChain(medic.root, "Right");
  const spots = guards.map((g, i) => { const sp = new THREE.SpotLight(0xffffff, 0, 6, 0.22, 0.4, 1); sp.position.set([-1.5, -0.5, 0.5, 1.5][i], 3.4, 0.4); sp.target.position.set([-1.5, -0.5, 0.5, 1.5][i], 0, -0.6); sc.add(sp); sc.add(sp.target);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.2, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); cone.position.set([-1.5, -0.5, 0.5, 1.5][i], 1.6, -0.5); cone.userData.allowPop = true; cone.userData.noSolid = true; sc.add(cone); return { sp, cone }; });
  // gasoline puddle
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshPhysicalMaterial({ color: 0x3a3a40, roughness: 0.05, metalness: 0.5, clearcoat: 1, polygonOffset: true, polygonOffsetFactor: -2 })); puddle.rotation.x = -Math.PI / 2; puddle.userData.noSolid = true; sc.add(puddle);
  // dark desk under the statements
  const desk = new THREE.Mesh(roundedBox(1.1, 0.04, 0.8, 0.02), MAT.charcoal()); desk.position.set(CX_DESK, 0.02, 0.6); desk.receiveShadow = true; sc.add(desk);
  const ringM = new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false, transparent: true });
  const suspectRings = guards.map((g) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.37, 64), ringM.clone()); r.rotation.x = -Math.PI / 2; r.position.set([-1.5, -0.5, 0.5, 1.5][guards.indexOf(g)], 0.005, -0.6); sc.add(r); return r; });

  // ---------- B: the trashed room ----------
  const BX = 9;
  const photo = await printPlane("/assets/prints/reenact_floor.png", 1.5, 0.02); photo.position.set(BX - 1.6, 1.2, -1.6); photo.rotation.set(0, 0.35, 0.02); sc.add(photo);
  const chair = await S.load(A + "WoodenChair_01/WoodenChair_01_2k.gltf");
  const chairs = [];
  for (const [x, z, ry] of [[-0.6, 0.0, 0.4], [0.4, -0.3, -0.6], [1.1, 0.5, 1.8]]) {
    const holder = new THREE.Group(); holder.position.set(BX + x, 0, z); holder.rotation.y = ry; sc.add(holder);
    const c = chair.scene.clone(); const bb = new THREE.Box3().setFromObject(c); const k = 0.9 / (bb.max.y - bb.min.y); c.scale.setScalar(k); c.position.y = -bb.min.y * k;
    c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const pivot = new THREE.Group(); pivot.position.set(0, 0, -0.22); holder.add(pivot); c.position.z = 0.22; pivot.add(c);
    chairs.push(pivot);
  }
  const table = new THREE.Group(); table.position.set(BX + 0.2, 0, 0.9); sc.add(table);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.75), MAT.charcoal()); top.position.y = 0.72; top.castShadow = true; table.add(top);
  for (const [x, z] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 0.05), MAT.charcoal()); l.position.set(x, 0.35, z); table.add(l); }
  const items = [];
  const bagM = new THREE.MeshStandardMaterial({ color: 0x7a7a80, roughness: 1 });
  const add = (m, x, z, ry) => { m.position.set(BX + x, m.position.y, z); m.rotation.y = ry; m.castShadow = true; sc.add(m); items.push(m); return m; };
  const duffel = await S.load("/assets/sketchfab/duffel/scene.glb");
  const mkDuffel = (sz) => { const g = new THREE.Group(); const m = duffel.scene.clone(true); const bb = new THREE.Box3().setFromObject(m); const s2 = bb.getSize(new THREE.Vector3()); const k = sz / Math.max(s2.x, s2.z); m.scale.setScalar(k); m.position.set(-(bb.min.x + s2.x / 2) * k, -bb.min.y * k, -(bb.min.z + s2.z / 2) * k); m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.material = bagM; } }); g.add(m); return g; };
  const bag1 = add(mkDuffel(0.55), -1.0, 0.9, 0.3); bag1.position.y = 0.0;
  const bag2 = add(mkDuffel(0.5), 1.5, -0.2, 0.9); bag2.position.y = 0.0;
  const knit = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#1c1c1e"; x.fillRect(0, 0, 128, 128); for (let k = 0; k < 128; k += 4) { x.fillStyle = "rgba(80,80,84,0.5)"; x.fillRect(k, 0, 2, 128); } const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(6, 6); return tx; })();
  const maskG = new THREE.Group(); { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 28, 20), new THREE.MeshStandardMaterial({ map: knit, roughness: 1 })); m.scale.set(1, 0.6, 1.25); m.position.y = 0.06; m.castShadow = true; maskG.add(m);
    const holeM = new THREE.MeshBasicMaterial({ color: 0xd8d8dc, toneMapped: false }); for (const [x, z, w] of [[0, 0.07, 0.11], [0, -0.02, 0.05]]) { const h = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.028), holeM); h.rotation.x = -Math.PI / 2; h.position.set(x, 0.127, z); maskG.add(h); } }
  const mask = add(maskG, 0.0, 1.5, 0.5); mask.position.y = 0;
  const ropeG = new THREE.Group(); { const rm = new THREE.MeshStandardMaterial({ color: 0xc9c4ba, roughness: 0.95 }); for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13 - k * 0.006, 0.014, 10, 48), rm); r.rotation.x = Math.PI / 2; r.position.set(Math.sin(k) * 0.01, 0.014 + k * 0.022, Math.cos(k) * 0.01); r.castShadow = true; ropeG.add(r); }
    const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.12, 0.02, 0), new THREE.Vector3(0.3, 0.014, 0.08), new THREE.Vector3(0.45, 0.014, 0.02)]), 30, 0.014, 8), rm); ropeG.add(tail); }
  const rope = add(ropeG, 0.8, 1.4, 0); rope.position.y = 0;
  const can = await S.prop(A + "metal_jerrycan/metal_jerrycan_2k.gltf", { size: 0.4, axis: "y", pos: [BX - 1.4, 0, 0.2] }); can.holder.rotation.set(0, 0.5, Math.PI / 2 - 0.05); can.holder.position.y = 0.09;
  const tentTex = (n) => canvasTex(128, 128, (c) => { c.fillStyle = "#f4f4f6"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#0a0a0c"; c.font = "700 90px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), 64, 70); });
  const tents = [bag1, mask, rope, bag2, can.holder].map((o, i) => {
    const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ map: tentTex(i + 1), roughness: 0.5, side: THREE.DoubleSide });
    for (const sg of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.1), m); pl.position.set(0, 0.046, sg * 0.018); pl.rotation.x = sg * 0.36; pl.castShadow = true; g.add(pl); }
    g.position.copy(o.position).add(new THREE.Vector3(0.24, 0, 0.2)); g.position.y = 0; g.rotation.y = 0.3; g.traverse((q) => { q.userData.noSolid = true; }); sc.add(g); return g;
  });
  const vapor = []; for (let i = 0; i < 6; i++) { const v = new THREE.Mesh(new THREE.TorusGeometry(0.18 + i * 0.03, 0.006, 6, 48, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color: 0x8a8a90, transparent: true, opacity: 0, toneMapped: false })); v.rotation.z = Math.PI * 0.05; sc.add(v); vapor.push(v); }

  // ---------- C: 15 minutes ----------
  const CX = 18;
  const sw = new THREE.Group(); sw.position.set(CX, 1.0, 0); sc.add(sw);
  const swb = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.12, 96), MAT.chrome()); swb.rotation.x = Math.PI / 2; sw.add(swb);
  const swFace = canvasTex(1024, 1024, (c) => { c.fillStyle = "#f6f6f4"; c.beginPath(); c.arc(512, 512, 505, 0, Math.PI * 2); c.fill(); c.fillStyle = "#0a0a0c"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 70px Montserrat"; for (let m = 0; m < 60; m++) { const a = (m / 60) * Math.PI * 2; c.save(); c.translate(512, 512); c.rotate(a); c.fillRect(m % 5 ? -3 : -6, -490, m % 5 ? 6 : 12, m % 5 ? 30 : 60); c.restore(); if (m % 5 === 0) c.fillText(String(m), 512 + Math.sin(a) * 380, 512 - Math.cos(a) * 380); } });
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.56, 96), new THREE.MeshStandardMaterial({ map: swFace, roughness: 0.5 })); face.position.z = 0.061; sw.add(face);
  const wedge = new THREE.Mesh(new THREE.CircleGeometry(0.52, 64, Math.PI / 2, 0.0001), new THREE.MeshBasicMaterial({ color: 0xd4c29a, transparent: true, opacity: 0.6, toneMapped: false })); wedge.position.z = 0.062; sw.add(wedge);
  const handP = new THREE.Group(); handP.position.z = 0.068; sw.add(handP);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.01), MAT.gloss()); hand.position.y = 0.22; handP.add(hand);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 24), MAT.chrome()); crown.position.y = 0.68; sw.add(crown);
  sw.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const notebook = new THREE.Group(); notebook.position.set(CX + 1.6, 0, 0.6); sc.add(notebook);
  const pages = [0, 1, 2].map((i) => { const tex = canvasTex(400, 520, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 400, 520); c.fillStyle = "#0a0a0c"; c.font = "700 32px Montserrat"; c.fillText("STATEMENT " + (i + 1), 30, 60); c.fillStyle = "#9a9aa0"; for (let k = 0; k < 10; k++) c.fillRect(30, 100 + k * 38, 220 + ((k * 61 + i * 23) % 120), 10); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.castShadow = true; notebook.add(m); return m; });

  // ---------- D: the safes, still locked ----------
  const DX = 26;
  const safes = [-1.1, 0, 1.1].map((x) => { const s = makeSafe(0.95); s.position.set(DX + x, 0, 0); sc.add(s); return s; });
  const lockTex = canvasTex(256, 256, (c) => { c.fillStyle = "#0a0a0c"; c.beginPath(); c.arc(128, 128, 120, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#f4f4f6"; c.lineWidth = 16; c.beginPath(); c.arc(128, 105, 38, Math.PI, 0); c.stroke(); c.fillStyle = "#f4f4f6"; c.fillRect(78, 110, 100, 72); });
  const locks = safes.map((s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lockTex, toneMapped: false, transparent: true, depthWrite: false, depthTest: false })); sp.position.copy(s.position).add(new THREE.Vector3(0, 1.3, 0)); sp.scale.setScalar(0.0001); S.overlay.add(sp); return sp; });

  head("SOME GUARDS WERE BADLY HURT", 3.0, 6.0, true);
  head("NO HOSPITAL", 6.2, 8.0);
  head("PARAMEDICS CAME TO THEM", 8.2, 10.3, true);
  head("EVERYONE WAS A SUSPECT", 10.45, 12.3, false, 0.62, 0.07);
  head("THE PLACE TURNED UPSIDE DOWN", 12.5, 17.7, true);
  head("BAGS · MASKS · ROPES", 19.0, 23.4);
  head("A STRONG SMELL OF GASOLINE", 23.65, 27.3, true);
  head("THE WHOLE ROBBERY: 15 MINUTES", 27.5, 32.1, false, 0.62, 0.065);
  head("THE GUARDS' STATEMENTS", 32.25, 35.9, true);
  head("THE 3 SAFES: STILL LOCKED", 36.0, 41.8, false, -0.72);
  head("THE THIEVES COULDN'T OPEN THEM", 41.95, 46, true, -0.72);

  const CA = [[0.0, [-1.6, 1.9, 4.4, -0.2, 1.1, -0.6]], [2.95, [0.2, 1.75, 3.6, 0.0, 1.15, -0.6]], [4.2, [-0.9, 1.55, 2.2, -1.1, 1.25, -0.6]], [6.15, [1.2, 1.65, 3.4, 1.4, 1.3, -0.6]], [8.17, [2.9, 1.5, 3.4, 2.2, 1.0, -0.2]], [10.4, [0.0, 2.7, 4.3, 0.0, 0.7, -0.6]], [12.45, [-1.2, 2.4, 4.2, 0.3, 0.7, -0.6]]];
  const CB = [[12.45, [BX - 1.1, 1.3, 0.55, BX - 1.6, 1.2, -1.6]], [15.0, [BX - 1.55, 1.15, -0.45, BX - 1.75, 1.05, -1.6]], [17.85, [BX + 1.2, 2.4, 3.8, BX, 0.3, 0.4]], [19.0, [BX - 0.6, 1.45, 2.9, BX - 0.9, 0.1, 0.9]], [19.9, [BX + 0.3, 1.25, 3.0, BX, 0.05, 1.4]], [20.8, [BX + 1.3, 1.25, 3.0, BX + 0.7, 0.05, 1.3]], [23.61, [BX - 0.3, 1.35, 2.3, BX - 1.3, 0.1, 0.25]], [27.45, [BX - 0.8, 1.0, 1.6, BX - 1.3, 0.1, 0.25]]];
  const CC = [[27.45, [CX + 0.6, 1.0, 3.2, CX, 0.95, 0.0]], [29.0, [CX + 0.1, 1.0, 2.6, CX, 0.92, 0.0]], [32.23, [CX - 0.25, 0.95, 2.2, CX, 0.9, 0.0]], [32.24, [CX + 1.9, 1.3, 1.7, CX + 1.6, 0.0, 0.55]], [36.0, [CX + 1.4, 0.95, 1.15, CX + 1.6, 0.0, 0.65]]];
  const CD = [[36.0, [DX + 2.6, 1.5, 3.6, DX, 0.6, 0.0]], [39.0, [DX + 0.3, 1.3, 3.9, DX, 0.6, 0.0]], [41.9, [DX - 1.9, 1.2, 3.0, DX, 0.6, 0.0]], [45.0, [DX - 0.6, 1.35, 3.0, DX - 0.1, 0.7, 0.0]]];
  S.cut(12.45); S.cut(27.45); S.cut(32.23); S.cut(36.0);

  S.onFrame((t) => {
    S._t = t; const c = spline(t < 12.45 ? CA : t < 27.45 ? CB : t < 36.0 ? CC : CD, t); if (t > 41.9 && t < 42.6) { const sh = Math.exp(-(t - 41.9) * 6) * 0.07; c[0] += Math.sin(t * 90) * sh; c[1] += Math.cos(t * 70) * sh; }
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const dist = S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])), sz = clamp(dist * 0.9, 1, 8);
    S.key.target.position.set(c[3], 0, c[5]); S.key.position.set(c[3] - 0.45 * sz * 2, 0.95 * sz * 2, c[5] + 0.75 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();

    guards.forEach((g) => g.update(t));
    // hurt: guards slump slightly on "badly beaten and hurt"
    guards.forEach((g, i) => { const k = kf([[2.5 + i * 0.12, 0], [3.0 + i * 0.12, 1, "out"]], t); if (k <= 0) return; g.root.updateMatrixWorld(true);
      const hd = findBone(g.root, /Head$/); hd.rotateX(0.4 * k); const sp = findBone(g.root, /Spine1$/); sp.rotateX(0.24 * k); sp.rotateZ((i % 2 ? -0.1 : 0.1) * k); g.root.updateMatrixWorld(true);
      const ch = findBone(g.root, /Spine1$/).getWorldPosition(new THREE.Vector3()), hw = findBone(g.root, /Head$/).getWorldPosition(new THREE.Vector3());
      if (i % 2 === 0) reachIK(gCh[i].L, gCh[i].L.hand.getWorldPosition(new THREE.Vector3()).lerp(ch.clone().add(new THREE.Vector3(0.12, -0.05, 0.1)), k), 18);   // clutching the ribs
      else reachIK(gCh[i].R, gCh[i].R.hand.getWorldPosition(new THREE.Vector3()).lerp(hw.clone().add(new THREE.Vector3(-0.08, 0.02, 0.09)), k), 18); });   // hand to the head
    medic.update(t); medic.root.visible = t > 8.0 && t < 12.45;
    { medic.root.updateMatrixWorld(true); const hp = mR.hand.getWorldPosition(new THREE.Vector3()); kit.position.copy(hp).add(new THREE.Vector3(0, -0.36, 0)); kit.rotation.y = medic.root.rotation.y; fingerCurl(medic.root, "Right", 0.9, "x", 1); }
    spots.forEach(({ sp, cone }, i) => { const t0 = 10.5 + i * 0.45; const on = i < 3 ? kf([[t0, 0], [t0 + 0.08, 1], [t0 + 0.5, 1], [t0 + 0.62, 0]], t) : kf([[t0, 0], [t0 + 0.08, 1], [12.3, 1], [12.45, 0]], t); sp.intensity = 30 * on; cone.material.opacity = 0.1 * on; cone.visible = on > 0.01; });
    { const r = kf([[23.7, 0], [26.5, 0.55, "out"]], t); puddle.position.set(BX - 1.15, 0.004, 0.25); puddle.scale.setScalar(Math.max(0.0001, r)); puddle.visible = r > 0.001; }
    const setA = t < 12.45, setB = t >= 12.45 && t < 27.45; guards.forEach((g) => (g.root.visible = setA)); hSign.visible = hSign.visible && setA;
    { const k = land(t, 6.2, 0.4); hSign.position.y = 1.35 + (1 - k) * 0.5; const ex = popScale(t, 6.0, 8.3, 0.3); hSign.scale.setScalar(1.5 * Math.max(0.0001, t < 7 ? Math.min(1, (t - 6.2) / 0.1) : ex)); hSign.visible = t >= 6.2 && ex > 0.002; } cross1.scale.x = cross2.scale.x = Math.max(0.0001, kf([[6.7, 0.0001], [7.0, 1, "out"]], t));
    kit.visible = t > 8.0 && t < 12.45;
    suspectRings.forEach((r, i) => { r.scale.setScalar(popScale(t, 10.45 + i * 0.12, 12.6, 0.35)); });
    photo.scale.setScalar(popScale(t, 12.5, Infinity, 0.5));
    chairs.forEach((p, i) => { p.rotation.x = -kf([[17.85 + i * 0.25, 0], [18.3 + i * 0.25, 1.52, "in"]], t); });
    table.rotation.z = kf([[18.2, 0], [18.7, 0.25, "in"]], t); table.position.y = 0;
    const IT = [19.0, 19.9, 20.6, 19.2, 0]; items.forEach((m, i) => { const t0 = IT[i]; const k = land(t, t0, 0.35); if (m.userData.y0 === undefined) m.userData.y0 = m.position.y; m.position.y = m.userData.y0 + (1 - k) * 0.4; m.scale.setScalar(Math.max(0.0001, Math.min(1, (t - t0) / 0.08)) * (m.userData.s0 || 1)); m.visible = t >= t0; });
    { const k = land(t, 23.5, 0.4); can.holder.position.y = 0.09 + (1 - k) * 0.5; can.holder.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 23.5) / 0.08))); can.holder.visible = t > 23.5; can.holder.rotation.x = t > 23.9 && t < 25.6 ? Math.sin((t - 23.9) * 14) * 0.04 * Math.exp(-(t - 23.9) * 1.2) : 0; }
    const TT = [19.2, 20.1, 20.8, 19.4, 23.8]; tents.forEach((g, i) => g.scale.setScalar(Math.max(0.0001, popScale(t, TT[i], Infinity, 0.3))));
    vapor.forEach((v, i) => { v.userData.allowPop = true; const u = ((t - 23.65) * 0.5 + i / vapor.length) % 1; v.visible = t > 23.65 && t < 28; v.position.set(BX - 1.4, 0.25 + u * 0.8, 0.2); v.material.opacity = Math.sin(u * Math.PI) * 0.35; v.scale.setScalar(0.6 + u * 0.8); });
    // stopwatch sweeps exactly 15 minutes on "only 15 minutes"
    const mins = 15 * ease.inOut(clamp((t - 27.8) / 3.0));
    handP.rotation.z = -(mins / 60) * Math.PI * 2;
    wedge.geometry.dispose(); wedge.geometry = new THREE.CircleGeometry(0.52, 64, Math.PI / 2 - (mins / 60) * Math.PI * 2, Math.max(0.0001, (mins / 60) * Math.PI * 2));
    sw.scale.setScalar(popScale(t, 27.5, Infinity, 0.5)); sw.rotation.y = Math.sin(t * 0.8) * 0.12;
    pages.forEach((p, i) => { const k = ease.out(clamp((t - (32.3 + i * 0.4)) / 0.4)); p.position.set((i - 1) * 0.12, 0.045 + i * 0.002 + (1 - k) * 0.5, (i - 1) * 0.05); p.rotation.z = (i - 1) * 0.12; p.scale.setScalar(Math.max(0.0001, Math.min(1, (t - (32.3 + i * 0.4)) / 0.08))); p.visible = k > 0; });
    safes.forEach((s, i) => { s.scale.setScalar(1); s.visible = t >= 36.0; s.userData.dial.rotation.y = t < 41.9 ? (t - 36) * (3 + i) : 17.7 + i * 5.9 + Math.sin((t - 41.9) * 30) * 0.03 * Math.exp(-(t - 41.9) * 3); });
    locks.forEach((l, i) => { const s = popScale(t, 36.4 + i * 0.3, Infinity, 0.3) * 0.32; l.scale.set(Math.max(0.0001, s), Math.max(0.0001, s), 1); }); safes.forEach((sf, i) => { const j = t > 41.9 + i * 0.15 && t < 42.6 + i * 0.15 ? Math.sin((t - 41.9 - i * 0.15) * 40) * 0.05 : 0; sf.rotation.z = j; });

    for (const { d, tin, tout, y } of heads) { pinScreen(d.sp, S.camera, 0, y); const s = popScale(t, tin, tout, 0.4); d.size(s); d.sp.visible = s > 0.002; }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
