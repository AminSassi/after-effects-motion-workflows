// Gap 12 = Chunk 51 (12:30-12:45, 15 s).
// 0.0 top-down van (matches the end of chunk 50) | 1.05 "But luckily" | 1.49 "they decided to leave" van doors shut
// 2.35 "let us alone" | 4.33 "Even one of them" robber in the doorway | 5.27 "before leaving, turned to us"
// 6.55 "thanks for your cooperation" | 9.29 "and have a merry Christmas" (flakes drift) | 11.11 "The guards remained tied up"
// 13.43 "until they heard the sound of [the car engine]" engine rings, van pulls away
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { dynLabel, pinScreen, armChain, reachIK, fingerCurl, findBone } from "../lib/kit.js";

window.NF = 375;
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
  sc.fog = new THREE.Fog(0xe8e8eb, 14, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const heads = [];
  const head = (txt, tin, tout, light = false, y = 0.66, k = 0.078) => { const d = dynLabel(S, { k, light }); d.set(txt); heads.push({ d, tin, tout, y }); return d; };

  // ---------- loading bay + van (x = 8) ----------
  const VX = 8;
  const bayLine = new THREE.MeshStandardMaterial({ color: 0x2d2d32, roughness: 0.6 });
  for (const x of [-1.4, 1.4]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.01, 6), bayLine); l.position.set(VX + x, 0.005, 0); sc.add(l); }
  const van = new THREE.Group(); van.position.set(VX, 0, 0); van.rotation.y = Math.PI / 2; sc.add(van);
  const vanM = new THREE.MeshPhysicalMaterial({ color: 0x141418, roughness: 0.55, metalness: 0.3, clearcoat: 0.2 });
  const vb = new THREE.Mesh(roundedBox(2.6, 1.7, 1.6, 0.12), vanM); vb.position.set(-0.4, 1.15, 0); vb.castShadow = true; van.add(vb);
  const cab = new THREE.Mesh(roundedBox(1.1, 1.3, 1.55, 0.15), vanM); cab.position.set(1.4, 0.95, 0); cab.castShadow = true; van.add(cab);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 1.3), new THREE.MeshPhysicalMaterial({ color: 0x9a9aa0, metalness: 0.9, roughness: 0.05 })); ws.position.set(1.96, 1.2, 0); van.add(ws);
  for (const [x, z] of [[-1.2, 0.8], [-1.2, -0.8], [1.3, 0.8], [1.3, -0.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 24), MAT.charcoal()); w.rotation.x = Math.PI / 2; w.position.set(x, 0.32, z); van.add(w); }
  const doors = [-1, 1].map((sgn) => { const p = new THREE.Group(); p.position.set(-1.7, 0.3, sgn * 0.8); van.add(p); const d = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.6, 0.8), MAT.gloss()); d.position.set(0, 0.8, -sgn * 0.4); d.castShadow = true; p.add(d); return { p, sgn }; });
  const tail = [-1, 1].map((sgn) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.2), new THREE.MeshBasicMaterial({ color: 0x555558, toneMapped: false })); m.position.set(-1.72, 0.7, sgn * 0.62); van.add(m); return m; });
  const exhaust = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshStandardMaterial({ color: 0xcfcfd3, transparent: true, opacity: 0, roughness: 1 })); sc.add(s); exhaust.push(s); }

  // ---------- guards' room (x = 0) — REBUILD: hooded guards seated on stools, wrists tied; the robber turns back at the doorway ----------
  const josh = await S.load("/assets/chars/josh2.glb");
  const leonard = await S.load("/assets/chars/leonard2.glb");
  S.cut(4.33); S.cut(6.55); S.cut(11.11);
  const wallM = new THREE.MeshStandardMaterial({ color: 0xe6e6e9, roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.2), wallM); back.position.set(0, 1.5, -2.2); back.receiveShadow = true; sc.add(back);
  const wallSeg = (w, h, z, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, h, w), wallM); m.position.set(2.6, y, z); m.receiveShadow = true; m.castShadow = true; sc.add(m); return m; };
  wallSeg(2.6, 3, -0.9, 1.5); wallSeg(0.8, 3, 1.8, 1.5); wallSeg(1.0, 0.8, 0.9, 2.6);
  const doorHole = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.2), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); doorHole.rotation.y = -Math.PI / 2; doorHole.position.set(3.75, 1.5, 0.9); doorHole.userData.noSolid = true; sc.add(doorHole);
  // door leaf standing open against the wall, frame
  const frameM = MAT.charcoal(); for (const z of [0.38, 1.42]) { const j = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.2, 0.05), frameM); j.position.set(2.6, 1.1, z); sc.add(j); }
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.15, 0.98), new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.6 })); leaf.position.set(2.15, 1.08, 1.92); leaf.rotation.y = -1.2; leaf.castShadow = true; sc.add(leaf);
  // tinsel garland over the doorway (late November: the office already decorated)
  const garland = new THREE.Group(); sc.add(garland);
  { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(2.47, 2.42 - Math.sin(u * Math.PI) * 0.16, 0.25 + u * 1.3)); }
    const curve = new THREE.CatmullRomCurve3(pts); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.035, 8), new THREE.MeshPhysicalMaterial({ color: 0xd0d0d4, metalness: 1, roughness: 0.35 })); garland.add(tube);
    for (let i = 1; i < 6; i++) { const p = curve.getPoint(i / 6); const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xe8e8ec, metalness: 1, roughness: 0.08 })); b.position.copy(p).add(new THREE.Vector3(0, -0.1, 0)); garland.add(b);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.06, 6), MAT.charcoal()); str.position.copy(p).add(new THREE.Vector3(0, -0.04, 0)); garland.add(str); } }
  garland.traverse((o) => { o.userData.noSolid = true; });
  // sack hood (folds, gathered neck, corner ears) + drawstring
  const weave = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#4e4b46"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { x.fillStyle = i % 8 ? "rgba(40,38,34,0.45)" : "rgba(150,145,135,0.35)"; x.fillRect(i, 0, 2, 256); x.fillRect(0, i, 256, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); return t; })();
  const sackG = new THREE.SphereGeometry(1, 64, 40); { const P = sackG.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const a = Math.atan2(z, x);
      let r = 1 + 0.05 * Math.sin(11 * a + y * 4) * (1 - y) * 0.5 + 0.025 * Math.sin(23 * a - y * 9); if (y < -0.45) r *= 0.72 + 0.28 * Math.pow((y + 1) / 0.55, 0.6); if (y < -0.85) r *= 1.25;
      const ear = Math.pow(Math.abs(Math.cos(a)), 6) * Math.max(0, y - 0.6) * 0.16; P.setXYZ(i, x * r, y + ear, z * r * 0.95); } sackG.computeVertexNormals(); }
  const hoodM = new THREE.MeshStandardMaterial({ map: weave, roughness: 1 });
  const stoolM = new THREE.MeshStandardMaterial({ color: 0x55555a, roughness: 0.6 });
  const SEATS = [[-1.9, -0.9], [-1.05, -1.0], [-0.2, -0.9], [0.65, -1.0]];
  const guards = SEATS.map(([x, z], i) => {
    const heading = Math.atan2(2.6 - x, 0.9 - z) * 0.35 + 0.0;   // facing the room / doorway side
    const w = new Walker(S, i % 2 ? josh : leonard, { path: [[0, x, z]], face: [[0, heading]] });
    const h = new THREE.Mesh(sackG, hoodM); h.scale.set(0.155, 0.215, 0.165); h.position.set(0, 0.05, 0.012); h.castShadow = true; attach(h, w.root, /Head$/);
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.008, 8, 32), MAT.charcoal()); cord.rotation.x = Math.PI / 2; cord.position.set(0, -0.06, 0.01); attach(cord, w.root, /Head$/);
    // stool behind the hips
    const fw = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
    const st = new THREE.Group(); st.position.set(x - fw.x * 0.12, 0, z - fw.z * 0.12); st.rotation.y = heading; sc.add(st);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 28), stoolM); seat.position.y = 0.44; seat.castShadow = true; seat.receiveShadow = true; st.add(seat);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 8), stoolM); lg.position.set(Math.cos(a) * 0.13, 0.22, Math.sin(a) * 0.13); lg.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1); st.add(lg); }
    st.traverse((o) => { o.userData.noSolid = true; });
    // rope at the wrists
    const rope = new THREE.Group(); sc.add(rope); for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.013, 8, 24), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 1 })); r.position.x = (k - 1) * 0.018; r.rotation.y = Math.PI / 2; rope.add(r); } rope.traverse((o) => { o.userData.noSolid = true; });
    return { w, L: armChain(w.root, "Left"), R: armChain(w.root, "Right"), rope, heading, x, z };
  });
  const sitPose = (w) => { for (const side of ["Left", "Right"]) { const up = findBone(w.root, new RegExp(side + "UpLeg$")), lg = findBone(w.root, new RegExp(side + "Leg$")); up.rotateX(1.5); lg.rotateX(-1.5); } w.root.position.y = -0.42; };
  // the robber: walks to the doorway, turns back, mock salute, steps out
  const matte = new THREE.MeshStandardMaterial({ color: 0x323236, roughness: 0.95 });
  const robber = new Walker(S, josh, { path: [[0, 0.3, 0.9], [4.33, 0.3, 0.9], [5.25, 2.05, 0.9, "out"], [9.75, 2.05, 0.9], [11.4, 4.6, 0.9, "in"]], face: [[0, Math.PI / 2], [5.27, Math.PI / 2], [5.9, -Math.PI / 2], [9.29, -Math.PI / 2], [9.75, Math.PI / 2]] });
  robber.root.traverse((o) => { if (o.isMesh) o.material = matte; });
  const rbR = armChain(robber.root, "Right");
  const roomLight = new THREE.PointLight(0xffffff, 0, 7, 1.5); roomLight.position.set(-0.5, 2.6, 0.5); sc.add(roomLight);
  // engine sound rings: roll in through the doorway
  const rings = []; for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: 0x0a0a0c, transparent: true, opacity: 0, toneMapped: false })); r.rotation.y = Math.PI / 2; r.position.set(2.7, 1.2, 0.9); r.userData.allowPop = true; r.userData.noSolid = true; sc.add(r); rings.push({ r, t0: 13.45 + i * 0.32 }); }

  head("THEY DECIDED TO LEAVE", 1.5, 4.2, true);
  head("ONE OF THEM TURNED BACK", 5.3, 6.4);
  const q1 = dynLabel(S, { k: 0.078, light: true }), q2 = dynLabel(S, { k: 0.078, light: true });
  q1.set("“THANKS FOR YOUR COOPERATION…”"); q2.set("“…AND HAVE A MERRY CHRISTMAS.”");
  head("THE GUARDS STAYED TIED UP", 11.3, 13.3);
  head("…UNTIL THE ENGINE FADED AWAY", 13.5, 16);

  const VCAM = [[0.0, [VX + 0.05, 9.0, 0.45, VX, 0, 0]], [1.4, [VX + 0.2, 7.2, 1.2, VX, 0.4, 0]], [4.33, [VX + 2.4, 2.6, 5.0, VX - 0.5, 0.9, 0]]];
  const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const rHead = () => { robber.root.updateMatrixWorld(true); return findBone(robber.root, /Head$/).getWorldPosition(new THREE.Vector3()); };
  const roomShot = (t) => {
    if (t < 6.55) { const k = SQ(clamp((t - 4.33) / 2.22)); return [new THREE.Vector3(-3.3 + 0.5 * k, 2.05 - 0.1 * k, 3.0 - 0.25 * k), new THREE.Vector3(0.4 + 0.4 * k, 0.85, -0.3)]; }                              // past the hooded guards to the robber at the doorway
    if (t < 9.29) { const k = SQ(clamp((t - 6.55) / 2.74)); const h = rHead(); return [h.clone().add(new THREE.Vector3(-2.4 + 0.5 * k, -0.15, 0.75 - 0.15 * k)), h.clone().add(new THREE.Vector3(0, -0.3, 0))]; }   // push in: the salute
    if (t < 11.11) { const k = SQ(clamp((t - 9.29) / 1.82)); return [new THREE.Vector3(1.0 - 0.1 * k, 1.5 + 0.3 * k, 1.1), new THREE.Vector3(2.5, 1.5 + 0.85 * SQ(clamp((t - 10.3) / 0.75)), 0.9)]; }   // tilt up to the tinsel as he steps out under it
    if (t < 13.37) { const k = SQ(clamp((t - 11.11) / 2.26)); return [new THREE.Vector3(-1.6 + 1.0 * k, 2.35, -1.95), new THREE.Vector3(-0.85 + 0.6 * k, 0.6, -0.55)]; }                  // track behind them: tied wrists
    const k = SQ(clamp((t - 13.37) / 1.63)); return [new THREE.Vector3(-2.5 + 0.3 * k, 1.85, -1.9 + 0.15 * k), new THREE.Vector3(1.5, 0.85, 0.5)];                                                // low behind the guards toward the doorway: the engine
  };

  S.onFrame((t) => {
    S._t = t;
    if (t < 4.33) { const c = spline(VCAM, t); S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); }
    else { const [cp, ct] = roomShot(t); S.camera.position.copy(cp); S.camera.lookAt(ct); }
    S.camera.updateMatrixWorld();
    const ct = t < 4.33 ? new THREE.Vector3(VX, 0, 0) : new THREE.Vector3(0.5, 0, 0);
    S.key.target.position.copy(ct); S.key.position.copy(ct).add(new THREE.Vector3(-4, 9, 7));
    Object.assign(S.key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 }); S.key.shadow.camera.updateProjectionMatrix();

    doors.forEach(({ p, sgn }) => { p.rotation.y = sgn * kf([[1.45, 1.6], [2.0, 0, "out"]], t); });
    const on = t > 2.1;
    tail.forEach((m) => m.material.color.setScalar(on ? 0.95 : 0.33));
    van.position.x = VX + 2.2 * Math.pow(clamp((t - 13.5) / 1.5), 2);
    van.position.y = on && t < 13.5 ? Math.sin(t * 40) * 0.006 : 0;
    exhaust.forEach((s, i) => { const u = ((t - 2.1) * 0.9 + i / exhaust.length) % 1; s.visible = on; s.position.set(van.position.x + 0.62, 0.3 + u * 0.6, 1.85 + u * 0.8); s.scale.setScalar(0.4 + u * 1.6); s.material.opacity = (1 - u) * 0.5; });

    robber.update(t);
    // the mock salute: two fingers from the brow, out toward the guards
    const sal = kf([[6.55, 0], [7.0, 1, "out"], [8.6, 1], [9.1, 0, "inOut"]], t);
    if (sal > 0) { robber.root.updateMatrixWorld(true); const h = rHead(); const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(robber.root.quaternion), side = new THREE.Vector3(1, 0, 0).applyQuaternion(robber.root.quaternion);
      const brow = h.clone().addScaledVector(fwd, 0.17).addScaledVector(side, -0.1).add(new THREE.Vector3(0, 0.06, 0)); const out = h.clone().addScaledVector(fwd, 0.42).addScaledVector(side, -0.3).add(new THREE.Vector3(0, -0.1, 0));
      const tg = brow.lerp(out, SQ(clamp((t - 7.4) / 0.5))); reachIK(rbR, rbR.hand.getWorldPosition(new THREE.Vector3()).lerp(tg, sal), 24); fingerCurl(robber.root, "Right", 0.15 * sal, "x", 1); }

    for (const g of guards) { g.w.update(t); sitPose(g.w); g.w.root.updateMatrixWorld(true);
      const hips = findBone(g.w.root, /Hips$/).getWorldPosition(new THREE.Vector3()); const backV = new THREE.Vector3(-Math.sin(g.heading), 0, -Math.cos(g.heading)), side = new THREE.Vector3(Math.cos(g.heading), 0, -Math.sin(g.heading));
      const wrist = hips.clone().addScaledVector(backV, 0.2).add(new THREE.Vector3(0, 0.02, 0));
      reachIK(g.L, wrist.clone().addScaledVector(side, 0.035), 18); reachIK(g.R, wrist.clone().addScaledVector(side, -0.035), 18);
      g.rope.position.copy(wrist); g.rope.rotation.y = g.heading;
      // hoods turn toward the engine sound
      const gi = guards.indexOf(g); const turn = kf([[13.55 + gi * 0.12, 0], [14.15 + gi * 0.12, 1, "inOut"]], t); if (turn > 0) { const hb = findBone(g.w.root, /Head$/); hb.rotateY(-0.95 * turn); } }
    garland.rotation.x = Math.sin(t * 1.3) * 0.004;
    roomLight.intensity = 3 * (1 - 0.35 * kf([[11.1, 0], [12.0, 1]], t));
    // quotes ride beside the robber's head
    const NDC = (x, y) => { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); return S.camera.localToWorld(new THREE.Vector3(x * th * S.camera.aspect, y * th, -1)); };
    const s1 = popScale(t, 6.6, 9.15, 0.3), s2 = popScale(t, 9.3, 10.95, 0.3);
    q1.sp.position.copy(NDC(0, 0.66)); q1.size(Math.max(0.0001, s1)); q1.sp.visible = s1 > 0.002;
    q2.sp.position.copy(NDC(0, 0.66)); q2.size(Math.max(0.0001, s2)); q2.sp.visible = s2 > 0.002;
    rings.forEach(({ r, t0 }) => { const u = (t - t0) / 1.3; r.visible = u > 0 && u < 1; if (r.visible) { r.scale.setScalar(0.25 + 2.2 * u); r.position.x = 2.7 - 2.2 * u; r.material.opacity = (1 - u) * 0.95; } });
    for (const { d, tin, tout, y } of heads) { d.sp.position.copy(NDC(0, y)); const s = popScale(t, tin, tout, 0.4); d.size(Math.max(0.0001, s)); d.sp.visible = s > 0.002; }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
