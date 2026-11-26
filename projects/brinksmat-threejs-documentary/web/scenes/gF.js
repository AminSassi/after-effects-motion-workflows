// Hole F (owner-cut) 12:50.64-12:57.52: overhead of the guard room; Scouse calls each man by name, each answers (tick); all safe.
import { Stage, THREE, kf, popScale, ease, clamp, MAT, Walker } from "../lib/stage.js";
import { armChain, reachIK, fingerCurl, findBone, dynLabel, loadTex } from "../lib/kit.js";

window.NF = 172;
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
  // ================= Hole F (12:50.64-12:57.52, 172 f): after the raid, Scouse calls each man by name =================
  // g -0.61 "they were sure the" | 0.17 "thieves had left, the" | 1.53 "supervisor started calling his" | 3.11 "colleagues by name, and"
  // 4.75 "one answered so he" | 6.13 "knew they were all (safe)"
  // Overhead of the empty guard room (the men lay bound here): one name disc per man on the floor where he lay. From Scouse's disc a
  // call ring pulses and a dashed line reaches each colleague in turn; each disc flips to a tick as he answers; "ALL SAFE".
  jacket.holder.position.copy(HOOK);
  const POS = [["MICHAEL SCOUSE", "SUPERVISOR", -5.3, 1.25], ["ROBIN RISELEY", "GUARD", -2.6, 1.3], ["RICHARD HOLLIDAY", "GUARD", -5.85, -0.4],
               ["PETER BENTLEY", "GUARD", -2.4, -0.15], ["RON CLARK", "GUARD", -5.0, -2.5], ["TONY BLACK", "GUARD", -2.5, -2.4]];
  const CALLS = [[1, 1.6], [2, 2.35], [3, 3.1], [4, 3.85], [5, 4.6]];
  const FL = F2 + 0.012;
  const ringMat = () => new THREE.MeshBasicMaterial({ color: 0xf4f4f6, toneMapped: false, transparent: true });
  const mk = POS.map(([n, r, x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, FL, z); sc.add(g);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.34, 48), new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false })); disc.rotation.x = -Math.PI / 2; g.add(disc);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.39, 48), ringMat()); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.002; g.add(rim);
    const tick = new THREE.Group(); tick.position.y = 0.004; g.add(tick);
    const tm = new THREE.MeshBasicMaterial({ color: 0xf4f4f6, toneMapped: false });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.16), tm); a.rotation.x = -Math.PI / 2; a.rotation.z = 0.8; a.position.set(-0.07, 0, 0.03); tick.add(a);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.3), tm); b.rotation.x = -Math.PI / 2; b.rotation.z = -0.65; b.position.set(0.06, 0, -0.02); tick.add(b);
    const pulse = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.42, 48), ringMat()); pulse.rotation.x = -Math.PI / 2; pulse.position.y = 0.003; pulse.userData.allowPop = true; g.add(pulse);
    const tag = S.label([n, r], { scale: 1 }); tag.material.depthTest = false; tag.material.sizeAttenuation = false; tag.renderOrder = 10; tag.position.set(x, FL + 0.05, z - 0.42); S.overlay.add(tag);
    g.traverse((o) => { o.userData.noSolid = true; });
    S.keepClear(n + " disc", disc, 0, 7);
    return { g, tick, pulse, tag, x, z };
  });
  const lines = CALLS.map(([i]) => {
    const a = new THREE.Vector3(POS[0][2], FL + 0.006, POS[0][3]), b = new THREE.Vector3(POS[i][2], FL + 0.006, POS[i][3]);
    const dir = b.clone().sub(a); const L = dir.length(); dir.normalize(); a.addScaledVector(dir, 0.45); const L2 = L - 0.9;
    const segs = []; const n = Math.max(4, Math.round(L2 / 0.22));
    for (let k = 0; k < n; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, (L2 / n) * 0.55), new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(dir.x, -dir.z); m.position.copy(a).addScaledVector(dir, (k + 0.5) * L2 / n); sc.add(m); segs.push(m); }
    return segs;
  });
  const call = dynLabel(S, { k: 0.05, light: true });
  const NAMES = ["", "ROBIN?", "RICHARD?", "PETER?", "RON?", "TONY?"];
  const allSafe = S.label(["ALL SAFE"], { scale: 1, bg: "#0A0A0C" }); allSafe.material.depthTest = false; allSafe.material.sizeAttenuation = false; allSafe.renderOrder = 12; S.overlay.add(allSafe);
  const Pz = (x, y, z, d, az, el) => [x, y, z, d, az, el];
  const P0 = Pz(-3.95, F2, -0.55, 9.8, -6, 74), P1 = Pz(-3.95, F2, -0.55, 9.0, 6, 72);
  const lerpPose = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k), a[4] + (b[4] - a[4]) * k, a[5] + (b[5] - a[5]) * k];
  S.onFrame((t) => {
    S._t = t;
    const [tx, ty, tz, d, az, el] = lerpPose(P0, P1, clamp(t / 6.9)); const ar = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
    S.camera.position.set(tx + d * Math.cos(e) * Math.sin(ar), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(ar));
    S.camera.near = 0.05; S.camera.updateProjectionMatrix(); S.camera.lookAt(tx, ty, tz); S.camera.updateMatrixWorld();
    S.key.target.position.set(tx, ty, tz); S.key.position.set(tx - 6, ty + 13, tz + 9);
    Object.assign(S.key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 40 }); S.key.shadow.camera.updateProjectionMatrix();
    mk.forEach((m, i) => {
      const s = popScale(t, 0.15 + i * 0.07, Infinity, 0.45); m.g.scale.setScalar(Math.max(0.0001, s));
      const ts = popScale(t, 0.3 + i * 0.07, Infinity, 0.45); m.tag.scale.set((m.tag.userData.base[0] / m.tag.userData.base[1]) * 0.032 * ts, 0.032 * ts, 1); m.tag.visible = ts > 0.002;
      const c = CALLS.find((q) => q[0] === i); const ans = i === 0 ? 1.55 : c[1] + 0.4;
      const tk = popScale(t, ans, Infinity, 0.35); m.tick.scale.setScalar(Math.max(0.0001, tk));
      m.pulse.material.opacity = 0;
    });
    const cur = CALLS.filter((q) => t >= q[1] - 0.05).pop();
    if (t > 1.5 && t < 5.4) { const ph = ((t - 1.5) % 0.75) / 0.75; mk[0].pulse.scale.setScalar(1 + ph * 1.6); mk[0].pulse.material.opacity = 1 - ph; }
    CALLS.forEach(([i, tc], j) => { lines[j].forEach((m, k) => { const kk = clamp((t - tc - k * 0.03) / 0.12); m.scale.set(1, Math.max(0.0001, kk), 1); m.visible = kk > 0.001; }); });
    if (cur && t < 5.35) { call.set("“" + NAMES[cur[0]] + "”"); const s = popScale(t, cur[1], cur[1] + 0.6, 0.3); call.sp.position.set(POS[0][2] + 1.25, FL + 0.05, POS[0][3] + 0.15); call.size(s); call.sp.visible = s > 0.002; }
    else { call.sp.visible = false; call.size(0.0001); }
    const as = popScale(t, 6.15, Infinity, 0.45); const v = new THREE.Vector3(-0.62, 0.62, 0.1).unproject(S.camera); allSafe.position.copy(v); allSafe.scale.set((allSafe.userData.base[0] / allSafe.userData.base[1]) * 0.07 * as, 0.07 * as, 1); allSafe.visible = as > 0.002;
    radioSign.userData.decor = true;
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
