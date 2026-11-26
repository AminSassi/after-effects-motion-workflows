// Hole B v2: storm with a fan formation, shouldered shotguns, clear lines of fire; crane-up match to the next AI overhead.
import { Stage, THREE, kf, popScale, ease, clamp, MAT, Walker } from "../lib/stage.js";
import { armChain, reachIK, fingerCurl, findBone, dynLabel, loadTex, handFrame, orientHand, fistCentre } from "../lib/kit.js";

window.NF = 127;
const F2 = 2.7;                       // upper floor level
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const ST0 = 1.9, ST1 = 4.6, SZ = -2.3; // stair: top x, bottom x, centre z (run 2.7 = rise 2.7)

export default async function () {
  { const q = new URLSearchParams(location.search).get("lph"); if (q !== null) window.LPH = Number(q); const q2 = new URLSearchParams(location.search).get("dph"); if (q2 !== null) window.DPH = Number(q2); }
  for (const w of ["SemiBold", "Bold"]) { const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" }); document.fonts.add(await ff.load()); }
  const S = new Stage();
  const sc = S.scene;
  const wallM = new THREE.MeshStandardMaterial({ color: 0xdedee2, roughness: 0.85 });
  const wallDk = new THREE.MeshStandardMaterial({ color: 0xb8b8be, roughness: 0.8 });
  const floorM = new THREE.MeshStandardMaterial({ color: 0xf2f2f4, roughness: 0.9 });
  const slabM = new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.7 });
  const stepM = new THREE.MeshStandardMaterial({ color: 0x5a5a60, roughness: 0.6 });
  const rail = MAT.chrome();
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), S.wallMat); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; sc.add(gnd);
  const B = (w, h, d, x, y, z, m = wallM) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; sc.add(o); return o; };
  // ---------------- ground floor ----------------
  B(14.0, 0.04, 4.9, 0.7, 0.02, -0.55, floorM);
  B(14.0, F2 - 0.2, 0.15, 0.7, (F2 - 0.2) / 2, -3.05);                      // back wall (ground)
  B(0.15, F2 - 0.2, 4.9, -6.3, (F2 - 0.2) / 2, -0.55);
  // WC: x 5.3..6.8, z -3..-0.9, door gap x 5.6..6.3
  B(0.1, 2.5, 2.1, 5.6, 1.25, -1.95); B(0.1, 2.5, 2.1, 7.1, 1.25, -1.95);
  B(0.3, 2.5, 0.1, 5.75, 1.25, -0.9); B(0.5, 2.5, 0.1, 6.85, 1.25, -0.9); B(0.7, 0.4, 0.1, 6.25, 2.3, -0.9);
  const wcDoor = new THREE.Group(); wcDoor.position.set(6.6, 0, -0.95); sc.add(wcDoor);
  { const d = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.08, 0.04), wallDk); d.position.set(-0.34, 1.04, 0); d.castShadow = true; wcDoor.add(d); }
  wcDoor.rotation.y = -1.6;                                                // already open (he walks straight in)
  // WC sign: icon + letters on a plate, lights on "bathroom"
  const wcC = document.createElement("canvas"); wcC.width = 512; wcC.height = 256; const wx = wcC.getContext("2d");
  const wcTex = new THREE.CanvasTexture(wcC); wcTex.colorSpace = THREE.SRGBColorSpace;
  const drawWC = (k) => {
    wx.fillStyle = k > 0.5 ? "#f4f4f6" : "#2a2a2e"; wx.fillRect(0, 0, 512, 256);
    const fg = k > 0.5 ? "#0a0a0c" : "#d8d8dc"; wx.fillStyle = fg;
    // pictograms (man + woman)
    for (const [cx, skirt] of [[90, false], [190, true]]) { wx.beginPath(); wx.arc(cx, 58, 22, 0, Math.PI * 2); wx.fill();
      if (skirt) { wx.beginPath(); wx.moveTo(cx - 34, 180); wx.lineTo(cx + 34, 180); wx.lineTo(cx + 16, 92); wx.lineTo(cx - 16, 92); wx.closePath(); wx.fill(); wx.fillRect(cx - 18, 180, 12, 50); wx.fillRect(cx + 6, 180, 12, 50); }
      else { wx.fillRect(cx - 26, 90, 52, 80); wx.fillRect(cx - 24, 170, 20, 62); wx.fillRect(cx + 4, 170, 20, 62); } }
    wx.font = "700 120px Montserrat"; wx.textBaseline = "middle"; wx.fillText("WC", 280, 136); wcTex.needsUpdate = true;
  };
  drawWC(0);
  const wcSignM = new THREE.MeshBasicMaterial({ map: wcTex, toneMapped: false });
  const wcSign = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), wcSignM); wcSign.position.set(6.25, 2.0, -0.84); sc.add(wcSign);
  const wcGlow = new THREE.PointLight(0xffffff, 0, 3, 1.5); wcGlow.position.set(6.25, 2.0, -0.4); sc.add(wcGlow);
  // ---------------- stairs (12 steps, 0.225 x 0.225) + rail ----------------
  for (let i = 0; i < 12; i++) { const top = (i + 1) * 0.225, x1 = ST1 - i * 0.225, x0 = x1 - 0.225; B(0.225, top, 1.0, (x0 + x1) / 2, top / 2, SZ, stepM); }
  { const len = Math.hypot(2.7, 2.7); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 10), rail); r.position.set((ST0 + ST1) / 2, F2 / 2 + 0.95, SZ + 0.52); r.rotation.z = Math.PI / 4; r.castShadow = true; sc.add(r);
    for (let k = 0; k < 6; k++) { const x = ST1 - 0.2 - k * 0.48, y = (ST1 - x); B(0.025, 0.95, 0.025, x, y + 0.475, SZ + 0.52, rail); } }
  // ---------------- upper floor ----------------
  B(8.3, 0.2, 4.9, -2.15, F2 - 0.1, -0.55, slabM);                            // slab x -6.3..1.9
  B(8.3, 2.5, 0.15, -2.15, F2 + 1.25, -3.05);                                // back wall (upper)
  B(0.15, 2.5, 4.9, -6.3, F2 + 1.25, -0.55);
  // guard room | corridor partition at x = -1.6, door gap z -0.1..0.9
  B(0.1, 2.5, 2.9, -1.6, F2 + 1.25, -1.55); B(0.1, 2.5, 0.9, -1.6, F2 + 1.25, 1.35); B(0.1, 0.4, 1.0, -1.6, F2 + 2.3, 0.4);
  // radio room x -1.6..0.9, z -3..-0.4; door gap x -0.65..0.25
  B(0.1, 2.5, 2.6, 0.9, F2 + 1.25, -1.7);
  B(0.95, 2.5, 0.1, -1.125, F2 + 1.25, -0.4); B(0.65, 2.5, 0.1, 0.575, F2 + 1.25, -0.4); B(0.9, 0.4, 0.1, -0.2, F2 + 2.3, -0.4);
  const radioSignP = B(1.25, 0.26, 0.04, -0.2, F2 + 2.28, -0.33, MAT.charcoal());
  const radioSign = await S.text3d("RADIO ROOM", { font: "Montserrat-Bold", size: 0.1, depth: 0.006, mat: MAT.white(), align: "center", bevel: false });
  radioSign.position.set(-0.2, F2 + 2.235, -0.305); sc.add(radioSign);
  // props: table + clipboard + tea (guard room), radio set (radio room), hook rack
  const table = await S.prop("/assets/sketchfab/metal_table/scene.glb", { size: 0.76, axis: "y", pos: [-3.9, F2, -1.2] });
  const tbb = new THREE.Box3().setFromObject(table.holder); const TABLE_TOP = tbb.max.y;
  const tea = await S.prop("/assets/polyhaven/tea_set_01/tea_set_01_2k.gltf", { size: 0.42, pos: [-4.35, TABLE_TOP, -1.35] });
  const radio = await S.prop("/assets/sketchfab/radio_military/scene.glb", { size: 0.55, pos: [-0.7, F2 + 0.75, -2.6] });
  B(1.4, 0.05, 0.6, -0.7, F2 + 0.74, -2.6, MAT.charcoal()); B(0.05, 0.74, 0.05, -1.35, F2 + 0.37, -2.35, MAT.charcoal()); B(0.05, 0.74, 0.05, -0.05, F2 + 0.37, -2.35, MAT.charcoal());
  // free-standing coat stand (real proportions: 1.8 m, weighted base, four hook arms)
  const RACK = new THREE.Vector3(-2.3, F2, -1.0);
  { const wood = new THREE.MeshStandardMaterial({ color: 0x3a3a3f, roughness: 0.5, metalness: 0.3 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.05, 32), wood); base.position.copy(RACK).add(new THREE.Vector3(0, 0.025, 0)); base.castShadow = true; sc.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.78, 16), wood); pole.position.copy(RACK).add(new THREE.Vector3(0, 0.89, 0)); pole.castShadow = true; sc.add(pole);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), MAT.chrome()); knob.position.copy(RACK).add(new THREE.Vector3(0, 1.8, 0)); sc.add(knob);
    for (let k = 0; k < 4; k++) { const ang = k * Math.PI / 2 + Math.PI / 4; const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.2, 10), MAT.chrome());
      arm.position.copy(RACK).add(new THREE.Vector3(Math.sin(ang) * 0.07, 1.66, Math.cos(ang) * 0.07)); arm.rotation.set(Math.cos(ang) * 0.9, 0, -Math.sin(ang) * 0.9); arm.castShadow = true; sc.add(arm); } }
  const HOOK = RACK.clone().add(new THREE.Vector3(0.0, 1.72, 0.13));
  // clipboard with a checklist that ticks on the words
  const cbC = document.createElement("canvas"); cbC.width = 512; cbC.height = 680; const cx = cbC.getContext("2d");
  const cbTex = new THREE.CanvasTexture(cbC); cbTex.colorSpace = THREE.SRGBColorSpace; cbTex.anisotropy = 8;
  const ITEMS = [["KEYS & ALARMS", 7.55], ["RADIO CHECK", 8.3], ["VAULT ROUND", 9.15], ["TODAY'S CONSIGNMENT", 9.9]];
  let cbLast = -1;
  const drawCB = (t) => {
    cx.fillStyle = "#f6f6f8"; cx.fillRect(0, 0, 512, 680); cx.fillStyle = "#0a0a0c"; cx.font = "700 40px Montserrat"; cx.textBaseline = "middle"; cx.fillText("DUTY ROTA", 40, 70);
    cx.fillStyle = "#6a6a70"; cx.font = "600 26px Montserrat"; cx.fillText("SAT 26 NOV 1983 · UNIT 7", 40, 118); cx.fillRect(40, 150, 432, 3);
    ITEMS.forEach(([txt, tin], i) => { const y = 220 + i * 105; cx.strokeStyle = "#0a0a0c"; cx.lineWidth = 5; cx.strokeRect(40, y - 26, 52, 52);
      const k = clamp((t - tin) / 0.25); if (k > 0) { cx.beginPath(); cx.moveTo(50, y); cx.lineTo(50 + 14 * Math.min(1, k * 2), y + 14 * Math.min(1, k * 2)); if (k > 0.5) cx.lineTo(64 + 26 * (k - 0.5) * 2, y + 14 - 34 * (k - 0.5) * 2); cx.lineWidth = 8; cx.stroke(); }
      cx.fillStyle = "#0a0a0c"; cx.font = "700 30px Montserrat"; cx.fillText(txt, 116, y); });
    cbTex.needsUpdate = true;
  };
  drawCB(0);
  const cb = new THREE.Group(); cb.position.set(-3.6, TABLE_TOP + 0.012, -1.15); cb.rotation.set(-Math.PI / 2, 0, 0.18); sc.add(cb);
  { const board = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.012), new THREE.MeshStandardMaterial({ color: 0x6a5a48, roughness: 0.8 })); board.position.z = -0.006; cb.add(board);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({ map: cbTex, toneMapped: false })); paper.position.z = 0.002; cb.add(paper);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.02), MAT.chrome()); clip.position.set(0, 0.2, 0.01); cb.add(clip); }
  const CB_POINT = new THREE.Vector3(-3.55, TABLE_TOP + 0.03, -1.12);

  // hung jacket built to size (0.5 x 0.7 m): body with shoulders + hanging sleeves, lapels, buttons; origin = collar
  const jacket = { holder: new THREE.Group() }; sc.add(jacket.holder);
  { const sh = new THREE.Shape();
    sh.moveTo(-0.05, 0); sh.lineTo(-0.2, -0.05); sh.quadraticCurveTo(-0.27, -0.07, -0.285, -0.14); sh.lineTo(-0.3, -0.6); sh.lineTo(-0.23, -0.62); sh.lineTo(-0.215, -0.24);
    sh.lineTo(-0.21, -0.7); sh.lineTo(0.21, -0.7); sh.lineTo(0.215, -0.24); sh.lineTo(0.23, -0.62); sh.lineTo(0.3, -0.6); sh.lineTo(0.285, -0.14); sh.quadraticCurveTo(0.27, -0.07, 0.2, -0.05); sh.lineTo(0.05, 0); sh.lineTo(0, -0.04); sh.closePath();
    const jm = new THREE.MeshStandardMaterial({ color: 0x47474e, roughness: 0.78 });
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3, curveSegments: 12 }), jm); body.position.z = -0.04; body.castShadow = true; jacket.holder.add(body);
    const lap = new THREE.MeshStandardMaterial({ color: 0x2c2c31, roughness: 0.6 });
    for (const sg of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.3, 0.01), lap); l.position.set(sg * 0.055, -0.17, 0.042); l.rotation.z = sg * 0.32; jacket.holder.add(l); }
    for (let k = 0; k < 3; k++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 12), MAT.chrome()); bt.rotation.x = Math.PI / 2; bt.position.set(0.02, -0.36 - k * 0.1, 0.045); jacket.holder.add(bt); }
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 16), lap); loop.position.set(0, 0.01, -0.01); jacket.holder.add(loop); }
  jacket.holder.traverse((o) => { o.userData.noSolid = true; });
  // ================= Hole B v2 (03:32.44-03:37.52, 127 f) =================
  // g -0.91 "warehouse and immediately stormed" | 1.05 "the guards' room, pointing" | 2.45 "their weapons at them." | 4.21 "How this gang stormed (the place, no one knows)"
  // IN: matches the AI shot before (doorway right, guards at the table left, men coming through the door).
  // Robbers fan out across the room (never single file), shoulder their shotguns, each covering one guard with a clear line of fire;
  // guards turn to the barrel on them and raise their hands. OUT: crane up to the overhead of the next AI shot; "HOW DID THEY GET IN?"
  S.cut(1.15);
  const josh = await S.load("/assets/chars/josh2.glb");
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const upY = () => F2;
  const matte = new THREE.MeshStandardMaterial({ color: 0x323236, roughness: 0.95 });
  const GP = [[-5.0, -1.15], [-3.22, -1.25], [-3.9, -2.55], [-4.75, -2.5]];
  // robbers: final fan positions across the front of the room; each covers one guard
  const RP = [
    { path: [[0, -0.75, 0.42], [0.5, -1.75, 0.38], [0.95, -2.1, -0.35, "out"]], m: josh, tgt: 1 },
    { path: [[0, 0.35, 0.42], [0.3, -0.25, 0.4], [0.7, -1.75, 0.4], [1.25, -3.35, 1.05, "out"]], m: leonard, tgt: 2 },
    { path: [[0, 1.6, 0.4], [0.6, 0.55, 0.4], [1.05, -1.75, 0.42], [1.6, -4.6, 0.75, "out"]], m: josh, tgt: 0 },
  ];
  const facing = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
  const robbers = RP.map((r) => { const [ex, ez] = r.path[r.path.length - 1].slice(1); const [gx, gz] = GP[r.tgt]; const tEnd = r.path[r.path.length - 1][0];
    const w = new Walker(S, r.m, { path: r.path, yFn: upY, face: [[tEnd, facing(r.path[0][1], r.path[0][2], ex, ez)], [tEnd + 0.25, facing(ex, ez, gx, gz)]] }); w.root.traverse((o) => { if (o.isMesh) o.material = matte; }); return w; });
  // guards turn to the man covering them (from the door, then to their own robber) and put their hands up
  const coveredBy = GP.map((_, gi) => RP.findIndex((r) => r.tgt === gi));
  const guards = GP.map(([x, z], i) => { const ri = coveredBy[i]; const [rx, rz] = ri >= 0 ? RP[ri].path[RP[ri].path.length - 1].slice(1) : [-2.4, 0.6];
    const f0 = [Math.PI / 2, -Math.PI / 2, 0, 0.45][i];
    return new Walker(S, i % 2 ? josh : leonard, { path: [[0, x, z]], yFn: upY, face: [[0, f0], [0.5 + i * 0.06, f0], [0.9 + i * 0.06, facing(x, z, -1.9, 0.4)], [1.2 + i * 0.06, facing(x, z, -1.9, 0.4)], [1.6 + i * 0.06, facing(x, z, rx, rz)]] }); });
  // sawn-off shotguns, shouldered
  const guns = [];
  for (let i = 0; i < 3; i++) { const g = await S.prop("/assets/sketchfab/shotgun_sawed/scene.glb", { size: 0.62, axis: "z" }); const gm = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.35, metalness: 0.8 }); g.holder.traverse((o) => { o.userData.noSolid = true; if (o.isMesh) o.material = gm; }); guns.push(g.holder); }
  const chest = (w) => { w.root.updateMatrixWorld(true); return findBone(w.root, /Spine2$/).getWorldPosition(new THREE.Vector3()); };
  const arms = robbers.map((w) => ({ R: armChain(w.root, "Right"), L: armChain(w.root, "Left") }));
  const gArms = guards.map((w) => ({ R: armChain(w.root, "Right"), L: armChain(w.root, "Left") }));
  const GL = 0.31;   // half gun length: holder origin is the gun's middle
  const gunDir = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  robbers.forEach((w, i) => S.contact(`robber ${i + 1} holds the gun`, () => arms[i].R.hand.getWorldPosition(new THREE.Vector3()), () => guns[i].userData.grip, 0.05, 5.1, 0.08));
  // LINE OF FIRE: barrel must point at its guard (<10°) and no other person may stand on the line (once aimed)
  robbers.forEach((w, i) => S.check(`robber ${i + 1} line of fire`, () => {
    const t = S._t; if (t === undefined || t < 1.6 + i * 0.12) return null;
    const muzzle = guns[i].position.clone().addScaledVector(gunDir[i], GL); const tgt = chest(guards[RP[i].tgt]); const want = tgt.clone().sub(muzzle);
    const ang = THREE.MathUtils.radToDeg(gunDir[i].angleTo(want)); if (ang > 10) return `barrel ${ang.toFixed(0)}° off its target`;
    const L = want.length(); const dir = want.clone().normalize();
    for (const o of [...guards, ...robbers]) { if (o === w || o === guards[RP[i].tgt]) continue; o.root.updateMatrixWorld(true);
      for (const re of [/Spine2$/, /Head$/, /Hips$/]) { const p = findBone(o.root, re).getWorldPosition(new THREE.Vector3()); const s = clamp(p.clone().sub(muzzle).dot(dir), 0, L); if (muzzle.clone().addScaledVector(dir, s).distanceTo(p) < 0.24) return "another person is on the line of fire"; } }
    return null; }, 0, 6));
  // labels for the crane-up
  const lblQ = S.label(["HOW DID THEY GET IN?", "NO ONE KNOWS"], { scale: 1, bg: "#F4F4F6", fg: "#0A0A0C", sub: "#6a6a70" }); lblQ.material.depthTest = false; lblQ.material.sizeAttenuation = false; lblQ.renderOrder = 12; S.overlay.add(lblQ);
  jacket.holder.position.copy(HOOK);

  // camera: IN matches the previous AI shot (eye level, door right, table left) -> low three-quarter on the barrels -> crane to overhead
  const Pz = (x, y, z, d, az, el) => [x, y, z, d, az, el];
  const MOVES = [
    [0, 0, Pz(-3.0, F2 + 1.15, -0.6, 6.0, 8, 4)],
    [1.15, 1.15, Pz(-3.45, F2 + 1.3, 0.55, 3.6, 176, 21)],       // CUT on "pointing": reverse over the guards' raised hands, barrels at us
    [1.15, 4.0, Pz(-3.45, F2 + 1.3, 0.6, 3.1, 184, 19)],         //   slow push
    [4.05, 5.08, Pz(-3.7, F2 + 0.4, -0.7, 6.4, 184, 82)],       // crane straight up to overhead (matches the next AI shot)
  ];
  const lerpPose = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k), a[4] + (b[4] - a[4]) * k, a[5] + (b[5] - a[5]) * k];
  const poseAt = (t) => { let cur = MOVES[0][2], le = 0; for (let i = 1; i < MOVES.length; i++) { const [t0, t1, p] = MOVES[i]; if (t < t0) break; if (t < t1) return lerpPose(cur, p, SQ((t - t0) / (t1 - t0))); cur = p; le = t1; } const h = Math.min(2.5, t - le); return [cur[0], cur[1], cur[2], cur[3] * (1 - 0.02 * h), cur[4] + 0.6 * h, cur[5]]; };

  S.onFrame((t) => {
    S._t = t;
    const [tx, ty, tz, d, az, el] = poseAt(t); const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
    S.camera.position.set(tx + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(a));
    S.camera.near = 0.03; S.camera.updateProjectionMatrix(); S.camera.lookAt(tx, ty, tz); S.camera.updateMatrixWorld();
    const sz = clamp(d * 0.85, 2.5, 11);
    S.key.target.position.set(tx, ty, tz); S.key.position.set(tx - 0.5 * sz * 2, ty + 1.1 * sz * 2, tz + 0.8 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.1, far: sz * 7 }); S.key.shadow.camera.updateProjectionMatrix();
    [...guards, ...robbers].forEach((w) => w.update(t));
    // robbers: gun comes up from the hip to the shoulder; right hand on the grip under the cheek, left hand on the fore-end
    robbers.forEach((w, i) => {
      const tEnd = RP[i].path[RP[i].path.length - 1][0];
      const aim = kf([[tEnd - 0.1, 0], [tEnd + 0.35, 1, "out"]], t);
      w.root.updateMatrixWorld(true);
      const sh = findBone(w.root, /RightShoulder$/).getWorldPosition(new THREE.Vector3());
      const tgt = chest(guards[RP[i].tgt]);
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(w.root.quaternion);
      const hipDir = fwd.clone().add(new THREE.Vector3(0, -0.5, 0)).normalize();
      const gd = hipDir.clone().lerp(tgt.clone().sub(sh).normalize(), aim).normalize(); gunDir[i].copy(gd);
      const inward = new THREE.Vector3(0.06, 0, 0).applyQuaternion(w.root.quaternion);
      const grip = sh.clone().add(inward).add(new THREE.Vector3(0, -0.07 - 0.25 * (1 - aim), 0)).addScaledVector(gd, 0.2);
      reachIK(arms[i].R, grip.clone(), 24);
      const upv = new THREE.Vector3(0, 1, 0); const F = orientHand(w.root, "Right", upv.clone().addScaledVector(gd, -upv.dot(gd)), gd); fingerCurl(w.root, "Right", 0.95, "x", 1); w.root.updateMatrixWorld(true);
      const g = guns[i]; const gm = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(F.a, F.b.clone().negate()), F.a, F.b.clone().negate()); g.quaternion.setFromRotationMatrix(gm);
      const fc = fistCentre(F, 1); g.userData.grip = fc.clone(); const gy = new THREE.Vector3(0, 1, 0).applyQuaternion(g.quaternion); gunDir[i].set(0, 0, -1).applyQuaternion(g.quaternion);
      g.position.copy(fc).addScaledVector(gy, 0.035).addScaledVector(gunDir[i], GL - 0.12);
      reachIK(arms[i].L, g.position.clone().addScaledVector(gunDir[i], 0.12).addScaledVector(gy, -0.035), 24); fingerCurl(w.root, "Left", 0.8, "x", 1);
    });
    // guards: hands up once the barrel is on them
    guards.forEach((w, i) => {
      const up = kf([[1.35 + i * 0.07, 0], [1.75 + i * 0.07, 1, "out"]], t); if (up <= 0) return;
      w.root.updateMatrixWorld(true);
      for (const [side, s] of [["R", -1], ["L", 1]]) { const ch = gArms[i][side]; const sh = ch.arm.getWorldPosition(new THREE.Vector3());
        const tg = sh.clone().add(new THREE.Vector3(0.22 * s, 0.38, 0.05).applyQuaternion(w.root.quaternion)); const h0 = ch.hand.getWorldPosition(new THREE.Vector3()); reachIK(ch, h0.lerp(tg, up), 16); }
    });
    const ls = popScale(t, 4.35, Infinity, 0.45); const v = new THREE.Vector3(0, 0.74, 0.1).unproject(S.camera); lblQ.position.copy(v); lblQ.scale.set((lblQ.userData.base[0] / lblQ.userData.base[1]) * 0.06 * ls, 0.06 * ls, 1); lblQ.visible = ls > 0.002;
    radioSign.userData.decor = true;
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
