// Gap 05 v2 = Chunks 23-26 (05:30-06:30, 60 s). FULL REBUILD after owner note ("bullshit, boring, bad animation/camera/concept").
// Concept: the case file + the supervisor's senses. Desk (statement, body chart, floor plan) -> real-scale floor at his feet ->
// INSIDE THE HOOD (we only see weave, light, words) -> the lighter's flame glowing through the cloth -> back to the plan for Robin.
// IN: top-down on the floor plan's stairwell (matches the previous AI top-down stair shot). OUT: Robin's pin led to the stairs
// (next AI shot: Robin led down the stairs).
// 0.69 "the supervisor says" statement types | 2.07 "his tying up" rope marks on the body chart wrists | 5.41 "violent kick on his side"
// impact burst on the chart, everything jolts | 7.71 "very cooperative" COOPERATIVE: YES | 10.51 "evil intentions" INTENTIONS: EVIL
// 14.27 "took the supervisor alone away" his pin lifts and is led to another room | 17.99 "took off his trousers" CUT to his feet:
// folded trousers drop | 22.39 "an insult" | 24.41 "one of them, carrying a jerry can" robber + can walk in | 28.03 "poured gasoline"
// stream + spreading pool | 30.85 "unable to see" crane up to the hood | 34.09 INTO the hood | 36.47 "do you know what this is?"
// 38.55 "smelled the odor" vapour wisps through the weave | 40.47 "burning sensation" the cloth pulses with heat | 43.11 "yes, gasoline."
// 44.81-51.27 the threat types; the lighter's lid opens and the flame glows through the weave on "fire" | 52.21 "okay, okay" (shaking)
// 54.6 lid snaps shut | 55.37 "not the only one" the plan: Robin's pin is led away toward the stairs.
import { land, Stage, THREE, kf, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { screenLabel, sizeScreenLabel, dynLabel, armChain, reachIK, fingerCurl, findBone, makePin, makeRing } from "../lib/kit.js";

window.NF = 1500;
const A = "/assets/polyhaven/";
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const BX = 50, CVX = 100, CVY = 10;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, x }; return t; }
function attach(obj, root, re) { let bone = null; root.traverse((o) => { if (!bone && o.isBone && re.test(o.name)) bone = o; }); root.updateMatrixWorld(true); const ws = new THREE.Vector3(); bone.getWorldScale(ws); obj.scale.multiplyScalar(1 / ws.x); obj.position.multiplyScalar(1 / ws.x); bone.add(obj); return bone; }

export default async function () {
  for (const w of ["SemiBold", "Bold"]) { const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" }); document.fonts.add(await ff.load()); }
  await document.fonts.load("700 40px 'Courier New'");
  const S = new Stage();
  const sc = S.scene;
  S.cut(17.99); S.cut(34.09); S.cut(55.37);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const labels = [];
  const addLabel = (lines, pos, tin, tout, k = 0.042, light = false) => { const l = screenLabel(S, lines, { k, light }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout }); return l; };
  const paper = (w, h, tex, x, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sc.add(g);
    const b = new THREE.Mesh(roundedBox(w, h, 0.003, 0.004), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.9 })); b.rotation.x = -Math.PI / 2; b.position.y = 0.0015; b.castShadow = true; b.receiveShadow = true; g.add(b);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.97, h * 0.97), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); f.rotation.x = -Math.PI / 2; f.position.y = 0.0032; g.add(f); return g; };

  // =============================== DESK ===============================
  const PW = 0.5, PD = 0.357, PX = -0.36, PZ = 0.04;
  const planTex = canvasTex(1400, 1000, (x) => {
    x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 1400, 1000);
    x.strokeStyle = "#e2e2e6"; x.lineWidth = 1; for (let i = 0; i < 1400; i += 50) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1000); x.stroke(); } for (let j = 0; j < 1000; j += 50) { x.beginPath(); x.moveTo(0, j); x.lineTo(1400, j); x.stroke(); }
    x.strokeStyle = "#0a0a0c"; x.lineWidth = 12; x.strokeRect(80, 80, 1240, 840);
    const wall = (a, b, c, d) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
    x.lineWidth = 8; wall(560, 80, 560, 520); wall(560, 620, 560, 920); wall(80, 520, 470, 520); wall(560, 520, 1320, 520); wall(900, 520, 900, 920); wall(1080, 80, 1080, 420);
    x.lineWidth = 3; for (let k = 0; k < 11; k++) wall(700, 110 + k * 30, 940, 110 + k * 30); x.lineWidth = 6; x.strokeRect(700, 110, 240, 300); wall(820, 110, 820, 410);
    x.fillStyle = "#6a6a70"; x.font = "700 30px Montserrat"; x.textAlign = "center";
    x.fillText("GUARD ROOM", 320, 300); x.fillText("STAIRS", 820, 450); x.fillText("RADIO ROOM", 1200, 260); x.fillText("CORRIDOR", 900, 590); x.fillText("STORE ROOM", 730, 780); x.fillText("VAULT", 1110, 780); x.fillText("OFFICE", 320, 730);
    x.fillStyle = "#0a0a0c"; x.font = "700 34px Montserrat"; x.textAlign = "left"; x.fillText("UNIT 7 · STAFF FLOOR", 90, 60);
  });
  const plan = paper(PW, PD, planTex, PX, PZ, 0);
  const pp = (px, py) => new THREE.Vector3(PX - PW / 2 + (px / 1400) * PW * 0.97 + PW * 0.015, 0.004, PZ - PD / 2 + (py / 1000) * PD * 0.97 + PD * 0.015);
  const MEN = [["SCOUSE", 300, 380], ["RISELEY", 220, 300], ["HOLLIDAY", 400, 300], ["BENTLEY", 200, 430], ["CLARK", 430, 430], ["BLACK", 320, 220]];
  const pins = MEN.map(([n, x0, y0], i) => { const p = makePin(1, false); p.position.copy(pp(x0, y0)); sc.add(p); return p; });
  const pathS = [[300, 380], [515, 470], [515, 570], [700, 640], [730, 740]];
  const pathR = [[220, 300], [515, 470], [620, 570], [760, 470], [820, 420]];
  const dashes = (pts) => { const segs = []; for (let i = 0; i < pts.length - 1; i++) { const a = pp(...pts[i]), b = pp(...pts[i + 1]); const n = Math.max(2, Math.round(a.distanceTo(b) / 0.012));
      for (let k = 0; k < n; k++) { const p0 = a.clone().lerp(b, (k + 0.2) / n), p1 = a.clone().lerp(b, (k + 0.7) / n); const m = new THREE.Mesh(new THREE.BoxGeometry(p0.distanceTo(p1), 0.001, 0.0045), MAT.charcoal()); m.position.copy(p0).lerp(p1, 0.5).setY(0.0045); m.rotation.y = -Math.atan2(p1.z - p0.z, p1.x - p0.x); sc.add(m); segs.push(m); } } return segs; };
  const dS = dashes(pathS), dR = dashes(pathR);
  const along = (pts, k) => { const P = pts.map((q) => pp(...q)); let L = 0; const ls = []; for (let i = 0; i < P.length - 1; i++) { ls.push(P[i].distanceTo(P[i + 1])); L += ls[i]; } let d = clamp(k) * L; for (let i = 0; i < ls.length; i++) { if (d <= ls[i]) return P[i].clone().lerp(P[i + 1], d / ls[i]); d -= ls[i]; } return P[P.length - 1].clone(); };
  const ringP = makeRing(0.03, 0x0a0a0c); sc.add(ringP); ringP.userData.allowPop = true;
  // statement
  const SW = 0.3, SH = 0.4, SX = 0.05, SZ = 0.0;
  const FORM = [["NAME", "MICHAEL SCOUSE", 0.75, 0.7], ["ROLE", "SUPERVISOR", 1.5, 0.45], ["RESTRAINED", "HANDS TIED", 2.4, 0.6], ["INJURY", "KICKED IN THE SIDE", 5.41, 0.8], ["COOPERATIVE", "YES", 7.71, 0.35], ["INTENTIONS", "EVIL", 10.51, 0.45]];
  const stTex = canvasTex(900, 1200, () => {});
  let stCaret = null, stLast = -1;
  const drawSt = (t) => {
    const key = Math.floor(t * 25); if (key === stLast) return; stLast = key;
    const { x } = stTex.userData; x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 900, 1200);
    x.fillStyle = "#0a0a0c"; x.font = "700 46px Montserrat"; x.textAlign = "left"; x.fillText("WITNESS STATEMENT", 70, 110);
    x.fillStyle = "#8a8a90"; x.font = "600 26px Montserrat"; x.fillText("ROBBERY · UNIT 7 · 26 NOV 1983", 70, 152); x.fillRect(70, 180, 760, 4);
    stCaret = null;
    FORM.forEach(([k, v, t0, dur], i) => { const y = 280 + i * 140; x.fillStyle = "#6a6a70"; x.font = "700 28px Montserrat"; x.fillText(k, 70, y);
      x.strokeStyle = "#c9c9ce"; x.lineWidth = 2; x.beginPath(); x.moveTo(70, y + 62); x.lineTo(830, y + 62); x.stroke();
      x.font = "700 54px 'Courier New'"; const n = Math.floor(clamp((t - t0) / dur) * v.length); x.fillStyle = "#0a0a0c"; x.fillText(v.slice(0, n), 74, y + 50);
      if (t >= t0 && n < v.length) { const px = 74 + x.measureText(v.slice(0, n)).width; stCaret = { px, py: y + 30 }; if (Math.floor(t * 8) % 2 === 0) x.fillRect(px + 2, y + 14, 5, 44); }
      if (false) { const k2 = clamp((t - t0 - 0.9) / 0.3); const wv = x.measureText(v).width; x.strokeStyle = "#0a0a0c"; x.lineWidth = 6; x.beginPath(); x.ellipse(74 + wv / 2, y + 36, wv / 2 + 24, 38, 0, 0, Math.PI * 2 * k2); x.stroke(); } });
    stTex.needsUpdate = true;
  };
  const stmt = paper(SW, SH, stTex, SX, SZ, 0.04);
  const stPt = () => { if (!stCaret) return null; const v = new THREE.Vector3(-SW * 0.485 + (stCaret.px / 900) * SW * 0.97, 0.004, -SH * 0.485 + (stCaret.py / 1200) * SH * 0.97); return v.applyEuler(stmt.rotation).add(stmt.position); };
  // body chart
  const CWd = 0.24, CHt = 0.34, CX = 0.36, CZ = 0.03;
  const chTex = canvasTex(720, 1020, () => {});
  let chLast = -1;
  const drawChart = (t) => {
    const key = Math.floor(t * 25); if (key === chLast) return; chLast = key;
    const { x } = chTex.userData; x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 720, 1020);
    x.fillStyle = "#0a0a0c"; x.font = "700 40px Montserrat"; x.textAlign = "left"; x.fillText("BODY CHART", 50, 80); x.fillStyle = "#8a8a90"; x.font = "600 22px Montserrat"; x.fillText("M. SCOUSE · INJURIES", 50, 116);
    x.strokeStyle = "#1a1a1d"; x.lineWidth = 11; x.lineJoin = "round"; x.lineCap = "round";
    x.beginPath(); x.arc(360, 210, 52, 0, 7); x.stroke();
    x.beginPath(); x.moveTo(330, 262); x.lineTo(250, 290); x.lineTo(215, 520); x.lineTo(245, 525); x.lineTo(280, 350); x.lineTo(290, 560); x.lineTo(300, 900); x.lineTo(345, 900); x.lineTo(360, 610); x.lineTo(375, 900); x.lineTo(420, 900); x.lineTo(430, 560); x.lineTo(440, 350); x.lineTo(475, 525); x.lineTo(505, 520); x.lineTo(470, 290); x.lineTo(390, 262); x.closePath(); x.stroke();
    const r = clamp((t - 2.07) / 1.0); if (r > 0) { x.lineWidth = 7; x.strokeStyle = "#0a0a0c"; for (const [cx, cy] of [[230, 515], [490, 515]]) for (let k = 0; k < 4; k++) { const a = clamp(r * 4 - k); if (a > 0) { x.beginPath(); x.ellipse(cx, cy - 30 + k * 13, 30, 9, -0.25 + k * 0.12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a); x.stroke(); } } }
    const kk = clamp((t - 5.41) / 0.25); if (kk > 0) { x.strokeStyle = "#0a0a0c"; x.lineWidth = 10; const cx = 418, cy = 420, s = 34 * kk;
      x.beginPath(); x.moveTo(cx - s, cy - s); x.lineTo(cx + s, cy + s); x.moveTo(cx + s, cy - s); x.lineTo(cx - s, cy + s); x.stroke();
      x.lineWidth = 5; for (let a = 0; a < 8; a++) { const an = (a / 8) * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.cos(an) * 44 * kk, cy + Math.sin(an) * 44 * kk); x.lineTo(cx + Math.cos(an) * 64 * kk, cy + Math.sin(an) * 64 * kk); x.stroke(); } }
    chTex.needsUpdate = true;
  };
  const chart = paper(CWd, CHt, chTex, CX, CZ, -0.05);
  const chPt = (px, py) => new THREE.Vector3(-CWd * 0.485 + (px / 720) * CWd * 0.97, 0.005, -CHt * 0.485 + (py / 1020) * CHt * 0.97).applyEuler(chart.rotation).add(chart.position);
  const kickRing = makeRing(0.02, 0x0a0a0c); sc.add(kickRing); kickRing.userData.allowPop = true;

  // =============================== FLOOR (BX) ===============================
  const conc = canvasTex(512, 512, (x) => { x.fillStyle = "#bdbdc2"; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { const g = 165 + ((i * 37) % 45); x.fillStyle = `rgba(${g},${g},${g + 2},0.3)`; x.fillRect((i * 97) % 512, (i * 53) % 512, 2, 2); } x.strokeStyle = "rgba(90,90,96,0.5)"; x.lineWidth = 3; x.strokeRect(1, 1, 510, 510); });
  conc.wrapS = conc.wrapT = THREE.RepeatWrapping; conc.repeat.set(4, 4);
  const cfloor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: conc, roughness: 0.9 })); cfloor.rotation.x = -Math.PI / 2; cfloor.position.set(BX, 0.002, 0); cfloor.receiveShadow = true; sc.add(cfloor);
  const bwall = new THREE.Mesh(new THREE.BoxGeometry(8, 3, 0.2), new THREE.MeshStandardMaterial({ map: conc, roughness: 0.9 })); bwall.position.set(BX, 1.5, -1.4); bwall.receiveShadow = true; sc.add(bwall);
  const josh = await S.load("/assets/chars/josh2.glb"), leonard = await S.load("/assets/chars/leonard2.glb");
  const sup = new Walker(S, leonard, { path: [[0, BX, 0]], face: [[0, 0.35]] });
  const supPants = []; sup.root.traverse((o) => { if (o.isMesh && /Pants/.test(o.name)) supPants.push(o); });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3e3e44, roughness: 0.85 }); let bareMat = null; sup.root.traverse((o) => { if (!bareMat && o.isMesh && /Body/.test(o.name)) bareMat = o.material; });
  const weave = canvasTex(256, 256, (x) => { x.fillStyle = "#4e4b46"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { x.fillStyle = i % 8 ? "rgba(40,38,34,0.45)" : "rgba(150,145,135,0.35)"; x.fillRect(i, 0, 2, 256); x.fillRect(0, i, 256, 2); } });
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.repeat.set(12, 12);
  const sackG = new THREE.SphereGeometry(1, 64, 40); { const P = sackG.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const a = Math.atan2(z, x);
      let r = 1 + 0.08 * Math.sin(11 * a + y * 4) * (1 - y) * 0.5 + 0.025 * Math.sin(23 * a - y * 9);
      if (y < -0.45) r *= 0.72 + 0.28 * Math.pow((y + 1) / 0.55, 0.6);
      if (y < -0.85) r *= 1.25;
      const ear = Math.pow(Math.abs(Math.cos(a)), 6) * Math.max(0, y - 0.55) * 0.5;
      P.setXYZ(i, x * r, y + ear, z * r * 0.95); } sackG.computeVertexNormals(); }
  const hood = new THREE.Mesh(sackG, new THREE.MeshStandardMaterial({ map: weave, roughness: 1 })); hood.scale.set(0.155, 0.215, 0.165); hood.position.set(0, 0.05, 0.012); hood.castShadow = true; attach(hood, sup.root, /Head$/);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.008, 8, 32), MAT.charcoal()); cord.rotation.x = Math.PI / 2; cord.position.set(0, -0.06, 0.01); attach(cord, sup.root, /Head$/);
  const supL = armChain(sup.root, "Left"), supR = armChain(sup.root, "Right");
  const trousers = new THREE.Group(); sc.add(trousers);
  { const tm = new THREE.MeshStandardMaterial({ color: 0x3e3e44, roughness: 0.85 });
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(roundedBox(0.34, 0.022, 0.24, 0.01), tm); b.position.y = 0.011 + k * 0.021; b.rotation.y = (k - 1) * 0.03; b.castShadow = true; trousers.add(b); }
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.04), MAT.charcoal()); belt.position.set(0, 0.068, -0.1); trousers.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.014, 0.034), MAT.chrome()); buckle.position.set(0.02, 0.072, -0.1); trousers.add(buckle); }
  trousers.traverse((o) => { o.userData.noSolid = true; });
  const TRP = new THREE.Vector3(BX - 0.1, 0, 0.55);
  const matte = new THREE.MeshStandardMaterial({ color: 0x323236, roughness: 0.95 });
  const rob = new Walker(S, josh, { path: [[0, BX + 3.0, 0.35], [24.41, BX + 3.0, 0.35], [27.2, BX + 0.8, 0.12, "out"]], face: [[27.3, -Math.PI / 2 - 0.1]] });
  rob.root.traverse((o) => { if (o.isMesh) o.material = matte; });
  const robR = armChain(rob.root, "Right"), robL = armChain(rob.root, "Left");
  const can = await S.prop(A + "metal_jerrycan/metal_jerrycan_2k.gltf", { size: 0.42, axis: "y" });
  can.holder.traverse((o) => { o.userData.noSolid = true; });
  const CANH = 0.42;
  const handRob = () => { rob.root.updateMatrixWorld(true); return robR.hand.getWorldPosition(new THREE.Vector3()); };
  S.contact("robber's hand on the jerry can", handRob, () => can.holder.userData.grip || new THREE.Vector3(), 24.4, 31.0, 0.09);
  const NDROP = 220;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.016, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xd8d8dc, roughness: 0.05, metalness: 0.1, clearcoat: 1 }), NDROP); drops.frustumCulled = false; drops.userData.noSolid = true; drops.userData.allowPop = true; sc.add(drops);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshPhysicalMaterial({ color: 0x2c2c30, roughness: 0.04, metalness: 0.6, clearcoat: 1 })); pool.rotation.x = -Math.PI / 2; pool.position.set(BX + 0.1, 0.004, 0.08); pool.userData.noSolid = true; sc.add(pool);
  const dummy = new THREE.Object3D();

  // =============================== VOID: inside the hood ===============================
  const voidSph = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 16), new THREE.MeshBasicMaterial({ color: 0x050506, side: THREE.BackSide, toneMapped: false })); voidSph.position.set(CVX, CVY, 0); voidSph.userData.noSolid = true; voidSph.userData.allowPop = true; sc.add(voidSph);
  const clothTex = canvasTex(1024, 1024, (x) => { x.fillStyle = "#1a1917"; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 1024; i += 6) { x.fillStyle = i % 12 ? "rgba(70,66,60,0.55)" : "rgba(40,38,34,0.6)"; x.fillRect(i, 0, 3, 1024); x.fillRect(0, i, 1024, 3); } for (let i = 0; i < 1024; i += 6) for (let j = 0; j < 1024; j += 6) if ((i * 7 + j * 13) % 11 === 0) { x.fillStyle = "rgba(255,250,235,0.35)"; x.fillRect(i + 3, j + 3, 2, 2); } });
  clothTex.wrapS = clothTex.wrapT = THREE.RepeatWrapping; clothTex.repeat.set(2, 1.2);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.6, 24, 14), new THREE.MeshBasicMaterial({ map: clothTex, transparent: true, toneMapped: false })); cloth.position.set(CVX, CVY, -1.0); cloth.userData.noSolid = true; cloth.userData.allowPop = true; sc.add(cloth);
  const clothBase = cloth.geometry.attributes.position.array.slice();
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.6), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (x) => { const g = x.createRadialGradient(256, 300, 4, 256, 300, 250); g.addColorStop(0, "rgba(255,250,235,0.5)"); g.addColorStop(0.6, "rgba(255,250,235,0.15)"); g.addColorStop(1, "rgba(255,250,235,0)"); x.fillStyle = g; x.fillRect(0, 0, 512, 512); }), transparent: true, depthWrite: false, toneMapped: false })); leak.position.set(CVX, CVY, -0.93); leak.scale.setScalar(0.95); leak.userData.noSolid = true; leak.userData.allowPop = true; sc.add(leak);
  const puffTex = canvasTex(256, 256, (x) => { for (let k = 0; k < 14; k++) { const cx = 128 + Math.sin(k * 2.3) * 50, cy = 128 + Math.cos(k * 1.7) * 50, r = 40 + (k * 13) % 40; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } });
  const wisps = []; for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: puffTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); m.position.set(CVX - 1.1 + k * 0.24, CVY - 0.7, -0.95 + k * 0.002); m.userData.noSolid = true; m.userData.allowPop = true; sc.add(m); wisps.push(m); }
  const lighter = await S.prop(A + "vintage_lighter/vintage_lighter_2k.gltf", { size: 0.19, axis: "y" });
  const LG = lighter.holder; LG.position.set(CVX + 0.0, CVY - 0.15, -0.6); LG.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; });
  const lid = lighter.root.getObjectByName("vintage_lighter_hinge"), hammer = lighter.root.getObjectByName("vintage_lighter_hammer");
  const flameG = new THREE.Group(); LG.add(flameG); flameG.position.set(0, 0.165, 0);
  const flOuter = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.45, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); flOuter.scale.set(1, 3.0, 1); flOuter.position.y = 0.012;
  const fl1 = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff4de, transparent: true, opacity: 0.95, toneMapped: false })); fl1.scale.set(1, 2.6, 1); fl1.position.y = 0.004; flameG.add(fl1); flameG.add(flOuter);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 2, 128, 128, 128); g.addColorStop(0, "rgba(255,240,210,0.9)"); g.addColorStop(1, "rgba(255,240,210,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  glow.position.set(CVX, CVY + 0.03, -0.985); glow.userData.noSolid = true; glow.userData.allowPop = true; sc.add(glow);
  const flameLight = new THREE.PointLight(0xffe6c0, 0, 2.5, 2); flameG.add(flameLight);
  const lspot = new THREE.PointLight(0xffffff, 0, 1.6, 2); lspot.position.set(CVX + 0.3, CVY + 0.1, -0.3); sc.add(lspot);
  const say = (light) => dynLabel(S, { k: 0.07, light, size: 84 });
  const QL = [
    [say(true), "\u201CDO YOU KNOW", 36.47, 37.1, 42.7, 0.68], [say(true), "WHAT THIS IS?\u201D", 37.0, 37.5, 42.7, 0.44],
    [say(false), "\u201CYES\u2026 GASOLINE.\u201D", 43.11, 43.6, 44.75, -0.55],
    [say(true), "“EXACTLY.", 44.81, 45.3, 48.8, 0.68], [say(true), "IF YOU DON'T DO", 45.95, 46.8, 48.8, 0.44], [say(true), "WHAT WE TELL YOU…", 47.0, 48.0, 48.8, 0.2],
    [say(true), "…WE WON'T HESITATE", 49.15, 50.0, 51.85, 0.68], [say(true), "TO SET YOU ON FIRE.”", 50.15, 51.25, 51.85, 0.44],
    [say(true), "\u201COKAY, OKAY.\u201D", 52.21, 52.6, 55.0, 0.6],
  ];

  const kickL = addLabel(["A KICK TO THE SIDE"], new THREE.Vector3(), 5.6, 7.45, 0.05);
  const aloneL = addLabel(["TAKEN ALONE"], new THREE.Vector3(), 15.2, 17.8, 0.05, true);
  const reasonL = addLabel(["FOR NO CLEAR REASON"], new THREE.Vector3(), 19.07, 22.2, 0.05, true);
  const insultL = addLabel(["AN INSULT"], new THREE.Vector3(), 22.39, 24.2, 0.05, true);
  const gasL = addLabel(["A JERRY CAN OF GASOLINE"], new THREE.Vector3(), 26.31, 28.2, 0.042, true);
  const blindL = addLabel(["HE COULD SEE NOTHING"], new THREE.Vector3(), 32.01, 33.6, 0.05);
  const notOneL = addLabel(["HE WAS NOT THE ONLY ONE"], new THREE.Vector3(), 55.85, 60.5, 0.05, true);
  const dip = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x000000, transparent: true, depthTest: false, sizeAttenuation: false })); dip.renderOrder = 50; dip.scale.set(4, 4, 1); dip.userData.allowPop = true; S.overlay.add(dip);
  const robinL = addLabel(["ROBIN RISELEY", "GUARD"], new THREE.Vector3(), 56.2, 60.5, 0.05);

  // =============================== camera ===============================
  const supHead = () => { sup.root.updateMatrixWorld(true); return findBone(sup.root, /Head$/).getWorldPosition(new THREE.Vector3()); };
  let follow = null; const sm = (key, v, k = 0.16) => { if (!follow || follow.key !== key) follow = { key, v: v.clone() }; follow.v.lerp(v, k); return follow.v.clone(); };
  const stC = (fb) => stPt() || fb;
  const SHOTS = [
    [0.0, (t) => [pp(820, 330), 0.58 - 0.08 * clamp(t / 0.7), 0, 86 - 4 * clamp(t / 0.7)]],
    [0.55, (t) => [new THREE.Vector3(SX, 0, SZ - 0.03), 0.62 - 0.1 * SQ(clamp((t - 0.6) / 1.5)), -6 + 6 * clamp((t - 0.6) / 1.5), 70]],
    [2.0, (t) => [chPt(370, 480), 0.62 - 0.14 * SQ(clamp((t - 2) / 3.3)), 14 - 10 * clamp((t - 2) / 3.4), 70]],
    [5.3, (t) => [chPt(430, 400), 0.42 - 0.08 * SQ(clamp((t - 5.6) / 1.9)), 4 + 10 * clamp((t - 5.3) / 2.2), 68]],
    [7.5, (t) => [new THREE.Vector3(SX - 0.01, 0, SZ + 0.05 + 0.03 * SQ(clamp((t - 9.8) / 1.2))), 0.46 - 0.12 * SQ(clamp((t - 10.4) / 3.4)), -8 + 8 * clamp((t - 7.5) / 6), 66]],
    [14.0, (t) => [pp(520, 560), 0.55 - 0.08 * SQ(clamp((t - 14) / 3.9)), 4 + 8 * clamp((t - 14) / 3.9), 76]],
    [17.99, (t) => [new THREE.Vector3(BX + 0.05, 0.85, 0.2), 3.0 - 0.5 * SQ(clamp((t - 18) / 6)), 26 - 12 * clamp((t - 18) / 6), 6], true],
    [24.3, (t) => [new THREE.Vector3(BX + 0.55 + 0.4 * (1 - SQ(clamp((t - 24.3) / 3.2))), 0.95, 0.1), 3.4, 30 - 6 * clamp((t - 24.3) / 3.4), 6]],
    [27.8, (t) => [new THREE.Vector3(BX + 0.35, 0.95 - 0.1 * clamp((t - 28.2) / 2.4), 0.1), 2.9, 30 - 8 * clamp((t - 27.8) / 3), 5]],
    [30.75, (t) => { const h = supHead(); const k = SQ(clamp((t - 30.75) / 3.3)); return [h, 1.4 - 1.08 * k, 34 - 14 * k, 2]; }],
    [34.09, () => [new THREE.Vector3(CVX, CVY, -1), 1.0, 0, 0], true],
    [55.37, (t) => [pp(560, 380), 0.58 - 0.1 * SQ(clamp((t - 55.4) / 4.6)), -4 + 8 * clamp((t - 55.4) / 4.6), 78], true],
  ];
  const poseOf = (i, t) => { const [tg, d, az, el] = SHOTS[i][1](t); return { tg, d, az, el }; };
  const camPos = (p) => { const a = THREE.MathUtils.degToRad(p.az), e = THREE.MathUtils.degToRad(p.el); return p.tg.clone().add(new THREE.Vector3(p.d * Math.cos(e) * Math.sin(a), p.d * Math.sin(e), p.d * Math.cos(e) * Math.cos(a))); };
  const NDC = (x, y) => new THREE.Vector3(x, y, 0.1).unproject(S.camera);

  S.restOn("folded trousers", trousers, 0.0, 18.2, 34.0);
  S.onFrame((t) => {
    S._t = t;
    drawSt(t); drawChart(t);
    // bodies first (camera can follow them)
    sup.update(t); rob.update(t);
    let si = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) si = i;
    let p = poseOf(si, t);
    if (si > 0 && !SHOTS[si][2] && t - SHOTS[si][0] < 0.6) { const q = poseOf(si - 1, t), k = SQ((t - SHOTS[si][0]) / 0.6); p = { tg: q.tg.clone().lerp(p.tg, k), d: Math.exp(Math.log(q.d) + (Math.log(p.d) - Math.log(q.d)) * k), az: q.az + (p.az - q.az) * k, el: q.el + (p.el - q.el) * k }; }
    const inVoid = t >= 34.09 && t < 55.37;
    const sh = (t > 5.41 ? Math.exp(-(t - 5.41) * 10) * 0.012 : 0) + (t > 52.21 && t < 54.6 ? 0.004 : 0);
    if (inVoid) { S.camera.position.set(CVX + Math.sin(t * 0.7) * 0.02, CVY + Math.sin(t * 0.9) * 0.012 + Math.sin(t * 2.2) * 0.006, 0.0); S.camera.lookAt(CVX, CVY, -1); }
    else { S.camera.position.copy(camPos(p)); S.camera.lookAt(p.tg); }
    S.camera.position.add(new THREE.Vector3(Math.sin(t * 93) * sh, Math.cos(t * 71) * sh, 0));
    S.camera.near = inVoid ? 0.05 : 0.01; S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld();
    const sz = clamp(p.d * 0.9, 0.4, 4);
    S.key.target.position.copy(p.tg); S.key.position.copy(p.tg).add(new THREE.Vector3(-0.45, 0.95, 0.75).multiplyScalar(sz * 2));
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.01, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();
    S.key.intensity = inVoid ? 0.15 : 2.4; S.ao.enabled = !inVoid; floor.visible = !inVoid; S.key.castShadow = !inVoid;

    // desk
    const jolt = t > 5.41 ? Math.sin(clamp((t - 5.41) / 0.18) * Math.PI) * 0.018 : 0;
    chart.position.y = jolt; stmt.position.y = jolt * 0.6; plan.position.y = jolt * 0.4;
    const kr = clamp((t - 5.41) / 0.7); kickRing.position.copy(chPt(418, 420)).setY(0.008 + jolt); kickRing.scale.setScalar(Math.max(0.0001, 0.8 + 3.4 * ease.out(kr))); kickRing.material.opacity = 1 - kr; kickRing.visible = t > 5.41 && kr < 1;
    const ks = clamp((t - 14.4) / 3.0), kr2 = clamp((t - 55.6) / 3.6);
    pins.forEach((pn, i) => { const s = popScale(t, 0.05 + i * 0.06, Infinity, 0.4); pn.scale.setScalar(0.06 * Math.max(0.0001, s) * (i < 2 ? 1.4 : 1)); });
    pins.forEach((pn, i) => { if (i > 1) pn.position.copy(pp(MEN[i][1], MEN[i][2])).setY(0.004 + jolt * 0.4); });
    pins[0].position.copy(along(pathS, SQ(ks))).setY(0.004 + jolt * 0.4 + (t > 14.27 && t < 14.8 ? Math.sin(Math.PI * clamp((t - 14.27) / 0.5)) * 0.02 : 0));
    pins[1].position.copy(along(pathR, SQ(kr2))).setY(0.004 + jolt * 0.4);
    dS.forEach((m, k) => { const a = clamp((t - 14.3) * 8 - k * 0.6); m.scale.set(Math.max(0.0001, a), 1, 1); m.visible = a > 0.001; });
    dR.forEach((m, k) => { const a = clamp((t - 55.5) * 8 - k * 0.6); m.scale.set(Math.max(0.0001, a), 1, 1); m.visible = a > 0.001; });
    const rr = (t % 1.1) / 1.1; ringP.position.copy(t < 30 ? pins[0].position : pins[1].position).setY(0.0046); ringP.scale.setScalar(Math.max(0.0001, 0.4 + 1.6 * rr)); ringP.material.opacity = (t > 14.3 && t < 18) || t > 55.5 ? 1 - rr : 0; ringP.visible = ringP.material.opacity > 0.01;

    // floor
    for (const m of supPants) m.material = t < 17.99 ? pantsMat : bareMat;   // trousers off: bare mannequin legs
    sup.root.updateMatrixWorld(true);
    { const hips = findBone(sup.root, /Hips$/).getWorldPosition(new THREE.Vector3()); const back = new THREE.Vector3(0, 0, -1).applyQuaternion(sup.root.quaternion); const side = new THREE.Vector3(1, 0, 0).applyQuaternion(sup.root.quaternion);
      reachIK(supL, hips.clone().addScaledVector(back, 0.17).addScaledVector(side, 0.05).add(new THREE.Vector3(0, -0.02, 0)), 16); reachIK(supR, hips.clone().addScaledVector(back, 0.17).addScaledVector(side, -0.05).add(new THREE.Vector3(0, -0.02, 0)), 16); }
    const tk = land(t, 18.2, 0.42); trousers.visible = t >= 18.2; trousers.position.copy(TRP).setY((1 - tk) * 2.6 + 0.006); trousers.rotation.set((1 - tk) * 0.9, 0.2 + (1 - tk) * 1.1, (1 - tk) * 0.4); trousers.scale.setScalar(1);   // falls in from above the frame
    const raise = kf([[27.5, 0], [28.0, 1, "inOut"], [30.85, 1], [31.3, 0, "inOut"]], t);
    const shoulderPour = new THREE.Vector3(BX + 0.5, 1.72, 0.12);
    if (raise > 0) { const h0 = handRob(); reachIK(robR, h0.lerp(shoulderPour, raise), 24); reachIK(robL, robL.hand.getWorldPosition(new THREE.Vector3()).lerp(shoulderPour.clone().add(new THREE.Vector3(0.14, -0.2, 0.05)), raise), 24); fingerCurl(rob.root, "Left", 0.7 * raise, "x", 1); }
    fingerCurl(rob.root, "Right", 0.85, "x", 1);
    const hr = handRob(); const tilt = kf([[28.0, 0], [28.35, 1.95, "out"], [30.75, 1.95], [31.1, 0, "in"]], t);
    can.holder.position.copy(hr).add(new THREE.Vector3(0, -CANH * 0.92 * Math.cos(tilt * 0.5), 0)); can.holder.rotation.set(0, Math.PI / 2, tilt); can.holder.userData.grip = hr.clone();
    const spout = can.holder.position.clone().add(new THREE.Vector3(-0.17 * Math.sin(tilt), 0.36 * Math.cos(tilt) + 0.02, 0));
    for (let k = 0; k < NDROP; k++) { const a = (t - 28.3) - k * 0.011; const born = t - a;
      if (a > 0 && born < 30.85) { const y = spout.y - 4.9 * a * a; if (y > 0.01) { dummy.position.set(spout.x - 0.15 * a + Math.sin(k * 3.1) * 0.006, y, spout.z + Math.cos(k * 1.7) * 0.006); dummy.scale.set(0.8, 1.6 + a * 2, 0.8); dummy.updateMatrix(); drops.setMatrixAt(k, dummy.matrix); continue; } }
      dummy.position.set(0, -5, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix(); drops.setMatrixAt(k, dummy.matrix); }
    drops.instanceMatrix.needsUpdate = true;
    const pr = kf([[28.65, 0], [31.2, 0.5, "out"]], t); pool.scale.set(Math.max(0.0001, pr), Math.max(0.0001, pr * 0.8), 1); pool.visible = pr > 0.001;

    // inside the hood
    cloth.visible = leak.visible = inVoid; voidSph.visible = inVoid;
    const clothIn = clamp((t - 34.09) / 0.8);
    const burn = t > 40.47 && t < 44.0 ? 0.5 + 0.5 * Math.sin((t - 40.47) * 9) : 0;
    { const pa = cloth.geometry.attributes.position.array; for (let i = 0; i < pa.length; i += 3) { const x0 = clothBase[i], y0 = clothBase[i + 1]; pa[i + 2] = 0.012 * Math.sin(x0 * 2 + t * 1.2) * Math.cos(y0 * 3 - t * 0.9) + 0.006 * burn * Math.sin(x0 * 9 + t * 11); } cloth.geometry.attributes.position.needsUpdate = true; }
    const see = kf([[48.6, 0], [49.6, 1, "inOut"], [54.6, 1], [54.9, 0]], t);
    cloth.material.opacity = clothIn; { const b = Math.min(1.8, 0.9 + 0.9 * burn) * Math.max(0.05, clothIn); cloth.material.color.setRGB(b, b * (1 - 0.25 * burn), b * (1 - 0.5 * burn)); }
    leak.material.opacity = clothIn * (0.22 + 0.08 * Math.sin(t * 0.8) + 0.45 * burn);
    wisps.forEach((w, k) => { const a = (((t - 38.55 - k * 0.37) / 2.8) % 1 + 1) % 1; const on = t > 38.55 + k * 0.1 && t < 44.6; const fade = clamp((44.6 - t) / 0.6); w.material.opacity = on ? Math.sin(Math.PI * a) * 0.32 * fade : 0; w.position.y = CVY - 0.7 + a * 1.2; w.position.x = CVX - 1.1 + k * 0.24 + Math.sin(t * 0.8 + k) * 0.06; w.scale.setScalar(0.45 + a * 0.7); w.rotation.z = t * 0.2 + k; w.visible = inVoid && w.material.opacity > 0.005; });
    const lgS = popScale(t, 48.75, Infinity, 0.5); LG.scale.setScalar(Math.max(0.0001, lgS)); LG.visible = lgS > 0.002 && inVoid; LG.rotation.y = -0.4 + Math.sin(t * 0.7) * 0.08;
    if (lid) lid.rotation.z = kf([[50.15, 0], [50.4, 2.1, "outBack"], [54.45, 2.1], [54.6, 0, "in"]], t);
    if (hammer) hammer.rotation.z = -kf([[50.9, 0], [51.1, 1.2, "out"], [51.3, 0, "in"]], t);
    const fk = t > 51.27 && t < 54.55 ? 1 : 0; flameG.visible = fk > 0;
    fl1.scale.set(1 + Math.sin(t * 37) * 0.08, 2.6 + Math.sin(t * 23) * 0.3, 1); flOuter.scale.set(1 + Math.sin(t * 29) * 0.12, 3.0 + Math.sin(t * 19) * 0.45 + Math.sin(t * 47) * 0.2, 1); flOuter.rotation.z = Math.sin(t * 13) * 0.08;
    flameLight.intensity = fk * (3 + Math.sin(t * 29) * 0.5); lspot.intensity = inVoid ? 3.0 * lgS : 0;
    glow.material.opacity = fk * (0.75 + 0.15 * Math.sin(t * 31)); glow.visible = fk > 0; glow.scale.setScalar(1 + 0.08 * Math.sin(t * 17));
    for (const [q, txt, t0, t1, tout, y] of QL) {
      const n = Math.max(1, Math.ceil(clamp((t - t0) / Math.max(0.01, t1 - t0)) * txt.length)); q.set(txt.slice(0, n));
      const on = inVoid && t >= t0 && t < tout + 0.3; const pop = ease.out(clamp((t - t0) / 0.18)); const fade = 1 - clamp((t - tout) / 0.3);
      const shk = txt.includes("OKAY") ? 0.006 : 0; q.sp.position.copy(NDC(Math.sin(t * 61) * shk, y + Math.cos(t * 53) * shk)); q.size(on ? Math.max(0.0001, 0.85 + 0.15 * pop) : 0.0001);
      q.sp.material.opacity = on ? pop * fade : 0; q.sp.visible = on && q.sp.material.opacity > 0.01; }

    aloneL.position.copy(pins[0].position).add(new THREE.Vector3(0.0, 0.07, -0.045));
    kickL.position.copy(chPt(600, 330).add(new THREE.Vector3(0, 0.01, 0))); reasonL.position.copy(NDC(0, 0.66)); insultL.position.copy(NDC(0, 0.66));
    gasL.position.copy(NDC(0, 0.7));
    blindL.position.copy(NDC(0, -0.72)); notOneL.position.copy(NDC(0, -0.7));
    robinL.position.copy(pins[1].position).add(new THREE.Vector3(0, 0.07, -0.04));
    for (const { l, tin, tout } of labels) { const s = popScale(t, tin, tout, 0.45); l.visible = s > 0.002; sizeScreenLabel(l, s); }
    dip.position.copy(NDC(0, 0)); const dk = t >= 55.37 ? 1 - clamp((t - 55.37) / 0.45) : 0; dip.material.opacity = dk; dip.visible = dk > 0.01;
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
