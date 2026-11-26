// Gap A (owner-cut hole) 03:01.72-03:15.68 = 13.96 s / 349 frames. Gap time g = VO - 181.72.
// 0.07 "greeted them quickly, then" | 1.39 "took off his jacket" | 2.31 "and said he needed" | 3.21 "to go to the" | 3.69 "bathroom, so he went"
// 4.93 "back downstairs." | 6.61 "The guards stayed in" | 7.53 "room discussing and preparing" | 9.13 "themselves for the mission"
// 10.35 "awaiting them, and supervisor" | 12.17 "Michael Scouse went up" | 13.57 "to the radio room" (next AI shot: Scouse in the radio room)
// Set: two-storey cutaway of Unit 7's staff side. Upstairs: guard room | corridor | radio room. 45° stair (Mixamo ascend/descend
// clips at matching stride). Ground: WC. Tony Black (real photo) greets with a raised hand, takes the jacket off his shoulder and hangs
// it on the hook, "I need the bathroom", walks out and down the stairs into the WC. Guards plan round a clipboard (items tick on the
// words). Scouse climbs the stairs toward the RADIO ROOM door.
import { Stage, THREE, kf, popScale, ease, clamp, MAT, Walker } from "../lib/stage.js";
import { armChain, reachIK, fingerCurl, findBone, dynLabel, loadTex } from "../lib/kit.js";

window.NF = 349;
const F2 = 2.7;                       // upper floor level
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const ST0 = 1.9, ST1 = 4.6, SZ = -2.3; // stair: top x, bottom x, centre z (run 2.7 = rise 2.7)

export default async function () {
  { const q = new URLSearchParams(location.search).get("lph"); if (q !== null) window.LPH = Number(q); const q2 = new URLSearchParams(location.search).get("dph"); if (q2 !== null) window.DPH = Number(q2); }
  for (const w of ["SemiBold", "Bold"]) { const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" }); document.fonts.add(await ff.load()); }
  const S = new Stage();
  const sc = S.scene;
  S.cut(1.39); S.cut(2.25); S.cut(6.6); S.cut(10.3);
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
  B(0.95, 0.95, 0.1, -1.125, F2 + 0.475, -0.4); B(0.95, 0.45, 0.1, -1.125, F2 + 2.275, -0.4);
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.1), new THREE.MeshPhysicalMaterial({ color: 0xc8ccd2, roughness: 0.03, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.16, depthWrite: false })); gl.userData.noSolid = true; gl.position.set(-1.125, F2 + 1.5, -0.39); sc.add(gl);
    for (const x of [-1.58, -0.67]) B(0.04, 1.1, 0.06, x, F2 + 1.5, -0.37, MAT.charcoal()); B(0.95, 0.04, 0.06, -1.125, F2 + 0.97, -0.37, MAT.charcoal()); B(0.95, 0.04, 0.06, -1.125, F2 + 2.03, -0.37, MAT.charcoal()); B(0.03, 1.1, 0.04, -1.125, F2 + 1.5, -0.37, MAT.charcoal()); } B(0.65, 2.5, 0.1, 0.575, F2 + 1.25, -0.4); B(0.9, 0.4, 0.1, -0.2, F2 + 2.3, -0.4);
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

  // ---------------- people ----------------
  const josh = await S.load("/assets/chars/josh2.glb");
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const upY = () => F2;
  const stairY = (x) => clamp(ST1 + 0.16 - x, 0, F2);   // line through the treads (half a step above the nosings)
  const guards = [[-5.0, -1.15, Math.PI / 2], [-3.22, -1.2, -Math.PI / 2], [-3.9, -2.55, 0], [-4.75, -2.5, 0.45]].map(([x, z, f], i) =>
    new Walker(S, i % 2 ? josh : leonard, { path: [[0, x, z]], yFn: upY, face: [[0, f], [0.3, f + (i === 1 ? 0.9 : i === 0 ? 0.35 : 0.55)], [2.6, f + (i === 1 ? 0.9 : 0.35)], [3.2, f], [6.7, f], [7.0, f + [0.25, 0.12, 0.4, -0.3][i]], [8.6, f + [0.25, 0.12, 0.4, -0.3][i]], [8.9, f - [0.2, -0.2, 0.3, -0.25][i]], [14, f - [0.2, -0.2, 0.3, -0.25][i]]] }));
  // Tony Black: corridor -> guard room (greets) -> hook (jacket) -> out -> down the stairs -> WC
  const tony = new Walker(S, leonard, {
    path: [[0, 0.55, 0.5], [0.85, -2.1, 0.25, "out"], [1.32, -2.38, -0.4, "inOut"], [2.6, -2.38, -0.4], [3.1, -2.0, 0.4], [3.5, -1.3, 0.45], [4.65, 1.35, 0.6], [5.1, 1.4, -2.0], [5.3, 1.85, -2.3], [7.9, 4.72, -2.3, "lin"], [8.4, 4.72, -0.4], [9.05, 6.25, -0.35], [9.4, 6.25, -1.3], [10.0, 6.55, -2.3]],
    yFn: (x, z, t) => (t < 5.2 ? F2 : stairY(x)), loco: [[5.25, 7.95, "descend", window.DPH ?? 0.25]],
    face: [[1.32, 2.95], [2.3, 2.95], [2.55, -1.7]],
  });
  // Michael Scouse: from the entrance, up the stairs toward the radio room
  const scouse = new Walker(S, josh, {
    path: [[0, 9.6, 1.3], [6.4, 9.6, 1.3], [7.6, 5.6, 1.3, "out"], [8.5, 5.6, 1.3], [8.95, 4.95, -0.1], [9.3, 4.98, -2.25], [9.45, 4.72, -2.3], [12.8, 1.85, -2.3, "lin"], [13.3, 1.4, -0.3], [13.96, 0.3, 0.05]],
    yFn: (x, z, t) => clamp(ST1 + 0.33 - x, 0, F2) + 0.07 * clamp((2.45 - x) / 0.25) * clamp((x - 1.85) / 0.2), loco: [[9.3, 12.7, "ascend", window.LPH ?? 0.78]],   // small lift on the top treads so the toe clears the top riser
  });
  const people = [...guards, tony, scouse];
  // jacket: draped on Tony's left shoulder -> grabbed by his right hand -> hung on the hook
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
  // WORN JACKET: a skinned shell on Tony's own skeleton — his torso + arm triangles, pushed out 1.2 cm, mid grey
  const shells = [];
  { const keep = /Spine|Hips|Shoulder|Arm|Neck/, drop = /Head|UpLeg|Leg|Foot|Toe|Eye/;
    const src = []; tony.root.traverse((o) => { if (o.isSkinnedMesh && /Sweater/.test(o.name)) src.push(o); });   // build on his sweater mesh
    for (const o of src) {
      const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pos = g.attributes.position, nrm = g.attributes.normal;
      const dom = new Array(pos.count);
      for (let v = 0; v < pos.count; v++) { let best = 0, bi = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(v, k); if (w > best) { best = w; bi = si.getComponent(v, k); } } const nm = o.skeleton.bones[bi]?.name || ""; dom[v] = keep.test(nm) && !drop.test(nm); }
      const idx = g.index ? g.index.array : [...Array(pos.count).keys()]; const out = [];
      for (let k = 0; k < idx.length; k += 3) if (dom[idx[k]] && dom[idx[k + 1]] && dom[idx[k + 2]]) out.push(idx[k], idx[k + 1], idx[k + 2]);
      if (!out.length) continue;
      const ng = g.clone(); const ws = 1; const p2 = ng.attributes.position;   // geometry is already in metres (the 0.01 is on the armature)
      for (let v = 0; v < p2.count; v++) { p2.setXYZ(v, p2.getX(v) + nrm.getX(v) * 0.012 / ws, p2.getY(v) + nrm.getY(v) * 0.012 / ws, p2.getZ(v) + nrm.getZ(v) * 0.012 / ws); }
      ng.setIndex(out);
      const sh = new THREE.SkinnedMesh(ng, new THREE.MeshStandardMaterial({ color: 0x5a5a62, roughness: 0.8, side: THREE.DoubleSide }));
      sh.bind(o.skeleton, o.bindMatrix); sh.position.copy(o.position); sh.quaternion.copy(o.quaternion); sh.scale.copy(o.scale); sh.frustumCulled = false; sh.castShadow = true;
      o.parent.add(sh); shells.push(sh);
    } }
  const armR = armChain(tony.root, "Right");
  const tShoulderL = findBone(tony.root, /RightShoulder$/), tSpine = findBone(tony.root, /Spine2$/);
  const shoulderAnchor = () => { tony.root.updateMatrixWorld(true); const p = tShoulderL.getWorldPosition(new THREE.Vector3()); const out2 = new THREE.Vector3(0.04, 0, -0.15).applyQuaternion(tony.root.quaternion); return p.add(out2).add(new THREE.Vector3(0, 0.08, 0)); };   // hangs down his back from the left shoulder   // slung over the outside of the left shoulder
  const handPos = () => { tony.root.updateMatrixWorld(true); return armR.hand.getWorldPosition(new THREE.Vector3()); };
  const g2Hand = () => { guards[1].root.updateMatrixWorld(true); return g2R.hand.getWorldPosition(new THREE.Vector3()); };
  S.contact("guard's pointing hand reaches the rota", g2Hand, () => CB_POINT.clone().add(new THREE.Vector3(0.14, 0.25, 0)), 7.85, 8.75, 0.08);
  S.contact("Tony's hand on the jacket collar", handPos, () => jacket.holder.position.clone(), 1.4, 2.02, 0.17);   // wrist bone to collar: fingers hold the collar ~12-16 cm beyond the wrist
  S.check("jacket lands on the hook without a jump", () => { const t = S._t; if (t === undefined || t < 1.98 || t > 2.06) return null; const off = new THREE.Vector3(0, 0, 0.16).applyQuaternion(tony.root.quaternion); const d = handPos().add(off).distanceTo(HOOK); return d > 0.06 ? `collar ${(d * 100).toFixed(0)} cm from hook at release` : null; }, 0, 14);
  S.check("Tony's arm not through the jacket", () => { if (S._t === undefined) return null; const t = S._t; /* in his hand from the insert onward */ if (t < 1.45 || t > 2.02) return null; jacket.holder.updateMatrixWorld(true); const inv = jacket.holder.matrixWorld.clone().invert();
    for (const b of [armR.fore, armR.arm]) { const l = b.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv); if (Math.abs(l.x) < 0.22 && l.y < -0.05 && l.y > -0.65 && Math.abs(l.z) < 0.06) return b.name + " inside the jacket"; } return null; }, 0, 14);
  // guard 2 points at the clipboard
  const g2R = armChain(guards[1].root, "Right");
  // tags + quote + real photo
  const tag = (lines) => { const sp = S.label(lines, { scale: 1 }); sp.material.depthTest = false; sp.material.sizeAttenuation = false; sp.renderOrder = 10; sp.userData.k = 0.042; S.overlay.add(sp); return sp; };   // constant on-screen size
  const tTag = tag(["Tony Black", "GUARD"]), sTag = tag(["Michael Scouse", "SUPERVISOR"]);
  const quote = dynLabel(S, { k: 0.05, light: true }); quote.set("“I NEED TO GO TO THE BATHROOM.”");
  const photoTex = await loadTex("/assets/prints/tony_black.png");
  const photo = new THREE.Sprite(new THREE.SpriteMaterial({ map: photoTex, toneMapped: false, depthTest: false, sizeAttenuation: false })); photo.renderOrder = 12; S.overlay.add(photo);
  const PH = 0.29, PAR = photoTex.image.width / photoTex.image.height;

  // ---------------- camera (stop-to-stop, squeezed ease) ----------------
  const Pz = (x, y, z, d, az, el) => [x, y, z, d, az, el];
  const MOVES = [
    [0, 0, Pz(-0.4, F2 + 1.25, 0.45, 2.5, 88, 3)],             // IN: behind him in the corridor (matches the previous AI walk)
    [0.1, 0.95, Pz(-3.9, F2 + 1.1, -1.2, 3.65, 61, 4), "lead"],      //   follow him to the doorway: frame-in-frame, he walks in, the guards turn to him
    [1.39, 1.39, Pz(-2.3, F2 + 1.62, -0.85, 1.35, 28, 4)],      // CUT on "took off his jacket": insert on the coat stand
    [1.39, 2.24, Pz(-2.3, F2 + 1.66, -0.9, 1.15, 22, 3)],
    [2.25, 2.25, Pz(-3.05, F2 + 1.05, -0.55, 5.6, -6, 7)],     // CUT back: him in his shirt, the guards
    [2.75, 3.6, Pz(0.4, 2.6, -0.8, 13.5, 2, 9)],                // wide: he walks out; WC sign downstairs lights up
    [4.75, 5.7, Pz(3.2, 1.8, -1.6, 7.6, 24, 8)],                // down the stairs
    [6.6, 6.6, Pz(-3.9, F2 + 1.0, -1.25, 6.2, -8, 18)],         // CUT on "The guards stayed" -> guards around the table
    [7.35, 8.0, Pz(-3.6, TABLE_TOP + 0.02, -1.12, 1.5, -8, 44)],  // the rota ticks (readable)
    [10.3, 10.3, Pz(3.0, 1.9, -1.9, 8.6, 18, 12)],              // CUT on "and supervisor" -> Scouse on the stairs
    [12.1, 13.9, Pz(-0.35, F2 + 1.35, -0.25, 3.3, 16, 4)],      // OUT: Scouse arrives at the radio room; push toward its glass (next AI shot is through it)
  ];
  const lerpPose = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k), a[4] + (b[4] - a[4]) * k, a[5] + (b[5] - a[5]) * k];
  const poseAt = (t) => { let cur = MOVES[0][2], le = 0; for (let i = 1; i < MOVES.length; i++) { const [t0, t1, p, mode] = MOVES[i]; if (t < t0) break; if (t < t1) { const x = (t - t0) / (t1 - t0); const r = lerpPose(cur, p, SQ(x)); if (mode === "lead") { const kt = SQ(x); const camA = (q) => { const a = THREE.MathUtils.degToRad(q[4]), e = THREE.MathUtils.degToRad(q[5]); return new THREE.Vector3(q[0] + q[3] * Math.cos(e) * Math.sin(a), q[1] + q[3] * Math.sin(e), q[2] + q[3] * Math.cos(e) * Math.cos(a)); }; r.camPos = camA(cur).lerp(camA(p), kt); } return r; } cur = p; le = t1; } const h = Math.min(2.5, t - le); return [cur[0], cur[1], cur[2], cur[3] * (1 - 0.02 * h), cur[4] + 0.7 * h, cur[5]]; };

  S.onFrame((t) => {
    S._t = t;
    const pz = poseAt(t); const [tx, ty, tz, d, az, el] = pz; const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
    if (pz.camPos) S.camera.position.copy(pz.camPos); else S.camera.position.set(tx + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(a));   // lead: straight camera path (through the doorway)
    S.camera.near = 0.03; S.camera.updateProjectionMatrix(); S.camera.lookAt(tx, ty, tz); S.camera.updateMatrixWorld();
    const sz = clamp(d * 0.85, 2.5, 10);
    S.key.target.position.set(tx, ty, tz); S.key.position.set(tx - 0.5 * sz * 2, ty + 1.1 * sz * 2, tz + 0.8 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.1, far: sz * 7 }); S.key.shadow.camera.updateProjectionMatrix();

    people.forEach((p) => p.update(t));
    // greeting: right hand up beside the head, small side-to-side wave
    const wv = kf([[0.2, 0], [0.45, 1, "out"], [1.05, 1], [1.3, 0, "inOut"]], t);
    if (wv > 0) { tony.root.updateMatrixWorld(true); const head = findBone(tony.root, /Head$/).getWorldPosition(new THREE.Vector3());
      const side = new THREE.Vector3(-0.32, 0.12, 0.12).applyQuaternion(tony.root.quaternion); const tgt = head.clone().add(side); tgt.x += 0.06 * Math.sin(t * 16) ; const h0 = handPos(); reachIK(armR, h0.lerp(tgt, wv)); fingerCurl(tony.root, "Right", 0.15 * wv, "x", 1); }
    // jacket: WORN (skinned shell) until the cut at 1.39; in the insert his hand carries it to the hook (2.02); hung after
    for (const sh of shells) sh.visible = t < 1.39;
    const onHook = t >= 2.02, inHand = t >= 1.39 && !onHook;
    jacket.holder.visible = t >= 1.39;
    const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(tony.root.quaternion);
    const gr = kf([[1.39, 1], [2.05, 1], [2.35, 0, "inOut"]], t) * (t >= 1.39 ? 1 : 0);
    if (gr > 0) {
      tony.root.updateMatrixWorld(true);
      const shp = armR.arm.getWorldPosition(new THREE.Vector3());
      const start = shp.clone().addScaledVector(fw, 0.28).add(new THREE.Vector3(0, -0.05, 0));
      const goal = t < 2.02 ? start.lerp(HOOK.clone().addScaledVector(fw, -0.16), SQ(clamp((t - 1.39) / 0.6))) : HOOK.clone().addScaledVector(fw, -0.16);
      const h0 = handPos(); reachIK(armR, h0.lerp(goal, gr), 30); fingerCurl(tony.root, "Right", 0.85 * gr, "x", 1);
    }
    jacket.holder.position.copy(inHand ? handPos().addScaledVector(fw, 0.16) : HOOK);
    jacket.holder.rotation.set(onHook ? 0.08 * Math.sin((t - 2.02) * 7) * Math.exp(-(t - 2.02) * 2.5) : 0, onHook ? 0 : tony.root.rotation.y, 0);
    // guard 2 points at the rota
    const pt = kf([[7.45, 0], [7.8, 1, "inOut"], [8.8, 1], [9.15, 0, "inOut"]], t);
    if (pt > 0) { guards[1].root.updateMatrixWorld(true); const h0 = g2R.hand.getWorldPosition(new THREE.Vector3()); reachIK(g2R, h0.lerp(CB_POINT.clone().add(new THREE.Vector3(0.14, 0.25, 0)), pt), 30); fingerCurl(guards[1].root, "Right", 0.5 * pt, "x", 1); }

    // WC sign lights on "bathroom"
    const wk = kf([[3.7, 0], [3.95, 1, "out"]], t); if (Math.abs(wk - (wcSign.userData.k ?? -1)) > 0.01) { drawWC(wk); wcSign.userData.k = wk; } wcGlow.intensity = 4 * wk;
    if (t > 7.4 && t < 10.3 && Math.abs(t - cbLast) > 0.03) { drawCB(t); cbLast = t; }

    // keep an overlay sprite inside the frame (anchored bottom-centre): clamp its NDC position
    const inFrame = (sp, halfW, h) => { const v = sp.position.clone().project(S.camera); v.x = clamp(v.x, -0.95 + halfW, 0.95 - halfW); v.y = clamp(v.y, -0.9, 0.92 - h); sp.position.copy(v.unproject(S.camera)); };
    radioSign.userData.decor = true;   // set signage (cropped by the final push to the window)
    // tags follow heads; quote above Tony; real photo pinned top-left
    const follow = (sp, w, s) => { w.tagAnchor.getWorldPosition(sp.position); sp.position.y += 0.08; const k = sp.userData.k; sp.scale.set((sp.userData.base[0] / sp.userData.base[1]) * k * s, k * s, 1); sp.visible = s > 0.002; const P5 = S.camera.projectionMatrix.elements; inFrame(sp, sp.scale.x * P5[0] / 2, sp.scale.y * P5[5]); };
    follow(tTag, tony, popScale(t, 0.95, 1.2));
    follow(sTag, scouse, popScale(t, 10.4, 13.2));
    const qs = popScale(t, 2.4, 4.35); tony.tagAnchor.getWorldPosition(quote.sp.position); quote.sp.position.y += 0.1; quote.size(qs); inFrame(quote.sp, quote.sp.scale.x * (quote.sp.userData.fillW || 1) * S.camera.projectionMatrix.elements[0] / 2, quote.sp.scale.y * S.camera.projectionMatrix.elements[5]); quote.sp.visible = qs > 0.002;
    const ps = popScale(t, 0.7, 1.12);
    const v = new THREE.Vector3(-0.8, 0.3, 0.1).unproject(S.camera); photo.position.copy(v); photo.center.set(0.5, 0);
    photo.scale.set(PH * PAR * ps, PH * ps, 1); photo.visible = ps > 0.002;
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
