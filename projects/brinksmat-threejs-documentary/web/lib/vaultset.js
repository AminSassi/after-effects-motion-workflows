// Shared Unit 7 vault set (holes C, D, E): concrete room, open vault door, three combination safes along the back wall,
// steel grille at the entrance, a pallet stacked with cardboard boxes, robbers (matte) with working torches, guard Robin (gloss).
import { THREE, MAT, Walker, kf, clamp } from "./stage.js";
import { makeSafe, armChain, reachIK, fingerCurl, findBone, handFrame, orientHand, fistCentre } from "./kit.js";

export const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export async function buildVault(S, { dim = 0.55 } = {}) {
  const sc = S.scene;
  // dim the studio so torch beams read
  sc.traverse((o) => { if (o.isHemisphereLight) o.intensity *= dim; });
  S.key.intensity *= dim * 1.1;
  const conc = (() => { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#b9b9be"; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { const g = 160 + Math.random() * 50; x.fillStyle = `rgba(${g},${g},${g + 3},0.25)`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
    x.strokeStyle = "rgba(80,80,86,0.55)"; x.lineWidth = 3; x.strokeRect(1, 1, 510, 510); for (const [a, b] of [[128, 128], [384, 384]]) { x.fillStyle = "rgba(70,70,76,0.6)"; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const wallM = (rx, ry) => { const t = conc.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }); };
  const B = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; sc.add(o); return o; };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0x9c9ca2, roughness: 0.85 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const H = 2.9;
  B(10, H, 0.3, 0, H / 2, -3.6, wallM(5, 1.5));                  // back wall
  B(0.3, H, 7.2, -5.0, H / 2, 0, wallM(3.6, 1.5));               // left wall
  B(0.3, H, 7.2, 5.0, H / 2, 0, wallM(3.6, 1.5));                // right wall
  // vault door (open, swung against the left wall) + frame
  const steel = new THREE.MeshPhysicalMaterial({ color: 0x8e8e94, roughness: 0.32, metalness: 0.85, clearcoat: 0.4 });
  B(0.25, 2.3, 1.7, -4.82, 1.15, -2.0, steel);
  const vd = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.32, 48), steel); vd.rotation.z = Math.PI / 2; vd.position.set(-4.62, 1.15, -0.9); vd.castShadow = true; sc.add(vd);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 16), MAT.chrome()); bolt.rotation.z = Math.PI / 2; bolt.position.set(-4.44, 1.15 + Math.sin(a) * 0.62, -0.9 + Math.cos(a) * 0.62); sc.add(bolt); }
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 10, 40), MAT.chrome()); wheel.rotation.y = Math.PI / 2; wheel.position.set(-4.4, 1.15, -0.9); sc.add(wheel);
  // three safes along the back wall
  const safes = [];
  const PLINTH = 0.35; B(4.5, PLINTH, 1.35, -0.85, PLINTH / 2, -2.92, wallM(2.2, 0.2));   // concrete plinth the safes stand on
  for (let k = 0; k < 3; k++) { const sf = makeSafe(1.15); sf.position.set(-2.4 + k * 1.55, PLINTH, -2.92); sc.add(sf); const bb = new THREE.Box3().setFromObject(sf); safes.push({ g: sf, bb, front: bb.max.z, cx: (bb.min.x + bb.max.x) / 2, top: bb.max.y, dial: sf.position.clone().add(new THREE.Vector3(0, 0.62 * 1.15, 0.5 * 1.15 + 0.03)), handle: sf.position.clone().add(new THREE.Vector3(0.22 * 1.15, 0.4 * 1.15, 0.5 * 1.15 + 0.03)), dialMesh: sf.userData.dial }); }
  // steel grille gate at the entrance (right wall opening)
  const bars = new THREE.Group(); sc.add(bars);
  for (let k = 0; k < 12; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.3, 8), steel); b.position.set(4.82, 1.15, 0.4 + k * 0.12); b.castShadow = true; bars.add(b); }
  for (const y of [0.15, 1.15, 2.2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 1.45), steel); r.position.set(4.82, y, 1.06); bars.add(r); }
  // pallet with stacked boxes (right side)
  const PAL = new THREE.Vector3(2.9, 0, -2.2);
  const palM = new THREE.MeshStandardMaterial({ color: 0x8a7a64, roughness: 0.85 });
  for (const z of [-0.5, 0, 0.5]) B(1.2, 0.04, 0.12, PAL.x, 0.12, PAL.z + z, palM);
  for (const x of [-0.5, 0, 0.5]) B(0.12, 0.1, 1.2, PAL.x + x, 0.05, PAL.z, palM);
  for (const z of [-0.55, 0, 0.55]) B(1.2, 0.022, 0.1, PAL.x, 0.011, PAL.z + z, palM);
  const boxSrc = await S.prop("/assets/polyhaven/cardboard_box_01/cardboard_box_01_2k.gltf", { size: 0.52, pos: [0, -50, 0] });
  boxSrc.holder.traverse((o) => { if (o.isMesh) { const m = o.material.clone(); m.color = new THREE.Color(0x9a9aa0); m.map = null; m.roughness = 0.85; o.material = m; } });   // neutral grey: gold colour is reserved for gold
  const boxes = [];
  for (let ly = 0; ly < 2; ly++) for (let ix = 0; ix < 2; ix++) for (let iz = 0; iz < 2; iz++) { const c = boxSrc.holder.clone(); c.position.set(PAL.x - 0.27 + ix * 0.54, 0.14 + ly * 0.42, PAL.z - 0.27 + iz * 0.54); c.rotation.y = (ix + iz + ly) * 0.04 - 0.04; sc.add(c); boxes.push(c); }
  const palTop = 0.14 + 2 * 0.42;
  // ceiling strip lights (off-ish) for shape
  for (const x of [-2.5, 0, 2.5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.12), new THREE.MeshBasicMaterial({ color: 0x9a9aa0, toneMapped: false })); l.position.set(x, H - 0.02, -1.0); sc.add(l); }

  // torch: flashlight model + spot light + faint beam cone, held in a hand
  const torchModel = await S.load("/assets/sketchfab/flashlight/scene.glb");
  const makeTorch = () => {
    const g = new THREE.Group(); sc.add(g);
    const m = torchModel.scene.clone(true); const bb = new THREE.Box3().setFromObject(m); const sz = bb.getSize(new THREE.Vector3()); const k = 0.24 / sz.x;
    m.scale.setScalar(k); m.position.set(-(bb.min.x + sz.x / 2) * k, -(bb.min.y + sz.y / 2) * k, -(bb.min.z + sz.z / 2) * k); m.rotation.y = Math.PI / 2;   // long axis x -> z (lens toward -z after flip below)
    const holder = new THREE.Group(); holder.add(m); holder.rotation.y = 0; g.add(holder);   // lens at -z (verified)
    m.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.4, metalness: 0.7 }); o.castShadow = true; } });
    const sp = new THREE.SpotLight(0xffffff, 0, 9, 0.32, 0.45, 1.2); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0005; sp.position.set(0, 0, -0.13); g.add(sp);
    const tgt = new THREE.Object3D(); tgt.position.set(0, 0, -3); g.add(tgt); sp.target = tgt;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 3.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.03, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
    cone.rotation.x = -Math.PI / 2; cone.position.set(0, 0, -1.73); cone.userData.noSolid = true; cone.userData.allowPop = true; g.add(cone);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.022, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); lens.position.set(0, 0, -0.125); lens.rotation.y = Math.PI; g.add(lens);
    g.traverse((o) => { o.userData.noSolid = true; });
    return { g, sp, cone, set(on) { sp.intensity = 26 * on; cone.material.opacity = 0; cone.visible = false; lens.visible = on > 0.05; } };
  };
  const josh = await S.load("/assets/chars/josh2.glb");
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const matte = new THREE.MeshStandardMaterial({ color: 0x323236, roughness: 0.95 });
  const robber = (opts, m = leonard) => { const w = new Walker(S, m, opts); w.root.traverse((o) => { if (o.isMesh) o.material = matte; }); return w; };
  // hold a torch in a hand, aimed at a world point (IK reach + torch oriented along the aim)
  // real grip: the torch barrel runs through the closed fist (knuckle line), lens out of the index side, aimed at aimPt
  const holdTorch = (w, torch, side, aimPt, w8 = 1) => {
    w.root.updateMatrixWorld(true);
    const ch = armChain(w.root, side); const sh = ch.arm.getWorldPosition(new THREE.Vector3());
    const dir = aimPt.clone().sub(sh).normalize();
    const hp = sh.clone().addScaledVector(dir, 0.45).add(new THREE.Vector3(0, -0.08, 0));
    const h0 = ch.hand.getWorldPosition(new THREE.Vector3()); reachIK(ch, h0.lerp(hp, w8), 24);
    let G = handFrame(w.root, side); const aim = aimPt.clone().sub(G.h).normalize();
    G = orientHand(w.root, side, aim, new THREE.Vector3(0, -1, 0).addScaledVector(aim, 0.2));
    fingerCurl(w.root, side, 0.95, "x", 1); w.root.updateMatrixWorld(true);
    torch.g.position.copy(fistCentre(G, side === "Left" ? -1 : 1)); torch.g.lookAt(torch.g.position.clone().sub(aim));
    torch.g.userData.grip = fistCentre(G, side === "Left" ? -1 : 1); torch.g.userData.axis = aim.clone();
    return G.h;
  };
  return { sc, B, safes, PAL, palTop, boxes, bars, makeTorch, robber, holdTorch, josh, leonard, matte, H };
}

// shared camera helpers (stop-to-stop, squeezed)
export function cameraRig(S, MOVES) {
  const lerpPose = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k), a[4] + (b[4] - a[4]) * k, a[5] + (b[5] - a[5]) * k];
  const poseAt = (t) => { let cur = MOVES[0][2], le = 0; for (let i = 1; i < MOVES.length; i++) { const [t0, t1, p] = MOVES[i]; if (t < t0) break; if (t < t1) return lerpPose(cur, p, SQ((t - t0) / (t1 - t0))); cur = p; le = t1; } const h = Math.min(2.5, t - le); return [cur[0], cur[1], cur[2], cur[3] * (1 - 0.02 * h), cur[4] + 0.6 * h, cur[5]]; };
  return (t) => {
    const [tx, ty, tz, d, az, el] = poseAt(t); const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
    S.camera.position.set(tx + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(a));
    S.camera.near = 0.02; S.camera.updateProjectionMatrix(); S.camera.lookAt(tx, ty, tz); S.camera.updateMatrixWorld();
    const sz = clamp(d * 0.85, 2.5, 9);
    S.key.target.position.set(tx, ty, tz); S.key.position.set(tx - 0.5 * sz * 2, ty + 1.1 * sz * 2, tz + 0.8 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.1, far: sz * 7 }); S.key.shadow.camera.updateProjectionMatrix();
  };
}
