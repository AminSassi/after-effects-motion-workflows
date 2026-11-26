// Gap 13 part 1 = Chunks 54-56 (13:15-14:00, 45 s).
// 0.0 "...warehouse after receiving a report" real 1983 police photos (push in + hover on each)
// 3.63 "The investigators who took the case" | 7.0 "a large amount" | 10.57 "three million pounds in cash" small cash stack
// 14.47 "So it was the shock of their lives" | 18.47 "stolen was three tons of gold" boxes rain down around the cash
// 22.57 "They couldn't even comprehend the number" a detective looks up at the pile
// 26.71 "ordered a lockdown of the area" estate model, cordon + police cars | 31.0 "questioning ... neighbouring buildings"
// 35.0 "one of the biggest in British history" | 40.3 "detain all the guards as suspects"
import { land, Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { printPlane, makeBanknotes, dynLabel, pinScreen, claddingTexture, armChain, reachIK, findBone } from "../lib/kit.js";

window.NF = 1125;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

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

  // ---------- A: real photos on a board ----------
  const board = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.9, 0.06), MAT.charcoal()); board.position.set(0, 1.25, -0.4); board.receiveShadow = true; sc.add(board);
  const P = [];
  for (const [f, x, y, r, t0] of [["police_control", -1.35, 1.35, -0.04, 0.0], ["police_officer", 0.05, 1.2, 0.03, 3.6], ["police_scene", 1.4, 1.32, -0.02, 5.4]]) {
    const p = await printPlane(`/assets/prints/${f}.png`, 1.25, 0.015); p.position.set(x, y, -0.35); p.rotation.z = r; sc.add(p); P.push({ p, t0, x, y });
  }

  // ---------- B: £3M vs 3 tons ----------
  const BX = 8;
  const table = new THREE.Mesh(roundedBox(2.4, 1.4, 0.06, 0.03), MAT.charcoal()); table.rotation.x = -Math.PI / 2; table.position.set(BX, 0.03, 0); table.receiveShadow = true; sc.add(table);
  const cash = makeBanknotes(1.6); cash.position.set(BX, 0.06, 0.1); sc.add(cash);
  const towers = []; for (let i = 0; i < 8; i++) { const n = makeBanknotes(1.6); const a = (i / 8) * Math.PI * 2; n.position.set(BX + Math.cos(a) * 0.62, 0.06, 0.1 + Math.sin(a) * 0.42); n.rotation.y = a; sc.add(n); towers.push(n); }
  S.cut(9.6); S.cut(26.6);
  const boxM = new THREE.MeshStandardMaterial({ color: 0xb9a98f, roughness: 0.9 });
  const jmTex = canvasTex(256, 160, (c) => { c.fillStyle = "#b9a98f"; c.fillRect(0, 0, 256, 160); c.fillStyle = "#2a2a2e"; c.font = "700 80px Montserrat"; c.fillText("JM", 22, 110); });
  const jmM = new THREE.MeshStandardMaterial({ map: jmTex, roughness: 0.9 });
  const boxes = [];
  for (let i = 0; i < 76; i++) {
    const layer = Math.floor(i / 19), k = i % 19;
    const ang = (k / 19) * Math.PI * 2 + layer * 0.17, rad = 1.35 + (k % 2) * 0.42 - layer * 0.12;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.27, 0.42), [boxM, boxM, boxM, boxM, jmM, boxM]);
    b.castShadow = true; b.receiveShadow = true;
    b.userData = { x: BX + Math.cos(ang) * rad, z: Math.sin(ang) * rad * 0.8 - 0.4, y: 0.135 + layer * 0.27, ry: -ang + Math.PI / 2, t0: 18.4 + i * 0.035 };
    sc.add(b); boxes.push(b);
  }
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const det = new Walker(S, leonard, { path: [[0, BX + 2.6, 2.4], [22.0, BX + 2.6, 2.4], [24.4, BX + 1.6, 1.25, "out"]], face: [[0, -2.3], [24.6, Math.PI + 0.35]] });

  // ---------- C: estate model with cordon ----------
  const CX = 20;
  const blk = (w, h, d, x, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(CX + x, h / 2, z); b.castShadow = true; b.receiveShadow = true; sc.add(b); return b; };
  const roadM = new THREE.MeshStandardMaterial({ color: 0xd2d2d6, roughness: 0.9 });
  const rd1 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.01, 0.9), roadM); rd1.position.set(CX, 0.005, 1.6); sc.add(rd1);
  const rd2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.01, 10), roadM); rd2.position.set(CX + 2.6, 0.005, 0); sc.add(rd2);
  const clad = claddingTexture(); const cladM = new THREE.MeshStandardMaterial({ map: clad, roughness: 0.7 }); const roofM = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6 });
  const unit7 = blk(2.4, 0.9, 1.6, 0, -0.3, [cladM, cladM, roofM, roofM, cladM, cladM]);
  const u7tag = dynLabel(S, { k: 0.04, light: true }); u7tag.set("UNIT 7 · BRINK'S-MAT"); u7tag.sp.position.set(CX, 1.05, -0.3);
  const neighbours = [[-3.4, -0.4], [-3.4, 3.4], [0, 3.6], [5.0, -0.6], [5.0, 3.4], [-0.2, -3.6], [5.0, -3.8]].map(([x, z]) => blk(2.0, 0.7, 1.4, x, z, new THREE.MeshStandardMaterial({ color: 0xbcbcc2, roughness: 0.8 })));
  const tapeTex = canvasTex(512, 32, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#0a0a0c" : "#f4f4f6"; c.fillRect(i * 32, 0, 32, 32); } });
  tapeTex.wrapS = THREE.RepeatWrapping; tapeTex.repeat.set(10, 1);
  const tape = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.1, 96, 1, true), new THREE.MeshStandardMaterial({ map: tapeTex, side: THREE.DoubleSide, roughness: 0.6 }));
  tape.position.set(CX, 0.35, -0.3); tape.userData.noSolid = true; tape.scale.set(1, 1, 0.75); sc.add(tape);
  const posts = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 8), MAT.gloss()); p.position.set(CX + Math.cos(a) * 2.3, 0.22, -0.3 + Math.sin(a) * 2.3 * 0.75); sc.add(p); posts.push(p); }
  const cars = [[1.6, 1.6, 0], [-1.4, 1.65, 0.2], [2.6, -2.2, Math.PI / 2]].map(([x, z, r]) => {
    const g = new THREE.Group(); g.position.set(CX + x, 0, z); g.rotation.y = r; sc.add(g);
    const b = new THREE.Mesh(roundedBox(0.75, 0.22, 0.36, 0.05), new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.4 })); b.position.y = 0.17; b.castShadow = true; g.add(b);
    const roof = new THREE.Mesh(roundedBox(0.4, 0.14, 0.32, 0.04), new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.4 })); roof.position.set(-0.05, 0.33, 0); g.add(roof);
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.1), new THREE.MeshBasicMaterial({ color: 0x222226, toneMapped: false })); beacon.position.set(-0.05, 0.42, 0); g.add(beacon);
    g.userData.beacon = beacon; return g;
  });
  const qTex = canvasTex(256, 256, (c) => { c.fillStyle = "#0a0a0c"; c.beginPath(); c.arc(128, 128, 110, 0, Math.PI * 2); c.fill(); c.fillStyle = "#f4f4f6"; c.font = "700 170px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 128, 140); });
  const qs = neighbours.map((n) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: qTex, toneMapped: false, transparent: true, depthWrite: false, depthTest: false })); s.position.copy(n.position).add(new THREE.Vector3(0, 0.75, 0)); s.scale.setScalar(0.0001); S.overlay.add(s); return s; });
  const suspects = [0, 1, 2, 3, 4].map((i) => { const g = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 6, 12), MAT.gloss()); g.position.set(CX - 0.8 + i * 0.4, 0.15, 0.85); g.castShadow = true; sc.add(g); return g; });

  const officer = new Walker(S, leonard, { path: [[0, CX - 2.4, 2.3], [31.0, CX - 2.4, 2.3], [32.6, CX - 3.4, 0.55, "inOut"], [33.4, CX - 3.4, 0.55], [34.3, CX - 2.6, 2.45, "inOut"], [35.2, CX - 0.6, 2.75, "inOut"], [36.0, CX - 0.6, 2.75], [37.0, CX + 1.6, 2.65, "inOut"], [38.0, CX + 3.8, 0.4, "inOut"]], face: [[0, -Math.PI / 2], [32.7, Math.PI], [33.5, Math.PI / 2], [35.3, 0], [36.1, Math.PI / 2]] });
  officer.root.scale.multiplyScalar(0.32); officer.root.visible = false; officer.root.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.6 }); });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.225, 64, 1, 0, Math.PI * 2), new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false, transparent: true })); ring.userData.allowPop = true; ring.userData.noSolid = true; sc.add(ring);
  head("POLICE ARRIVE AT UNIT 7", 0.4, 3.5, true);
  head("THEY EXPECTED A LARGE AMOUNT", 7.0, 10.4);
  head("£3 MILLION IN CASH?", 10.6, 14.3, true, 0.62, 0.07);
  head("THE SHOCK OF THEIR LIVES", 14.5, 18.3);
  head("3 TONS OF GOLD", 18.5, 22.4, true, 0.62, 0.08);
  head("THEY COULDN'T COMPREHEND IT", 22.6, 26.5, false, -0.72);
  head("AREA LOCKED DOWN", 26.8, 30.8, true);
  head("NEIGHBOURS QUESTIONED", 31.0, 34.8, false, -0.72);
  head("ONE OF BRITAIN'S BIGGEST CASES", 35.0, 40.1, true, -0.72, 0.08);
  head("ALL GUARDS DETAINED AS SUSPECTS", 40.3, 46, false, -0.72);

  const CAM = [
    [0.0, [-1.55, 1.38, 1.05, -1.35, 1.35, -0.35]], [2.6, [-1.15, 1.3, 0.62, -1.4, 1.3, -0.35]],
    [3.6, [0.3, 1.24, 0.95, 0.05, 1.2, -0.35]], [5.2, [-0.12, 1.36, 0.55, 0.1, 1.38, -0.35]],
    [6.0, [1.7, 1.36, 1.0, 1.4, 1.32, -0.35]], [7.8, [1.5, 1.32, 0.68, 1.5, 1.3, -0.35]], [9.6, [1.25, 1.55, 1.25, 1.4, 1.1, -0.35]]];
  const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const shotB = (t) => {
    if (t < 14.47) { const k = SQ(clamp((t - 9.6) / 4.87)); const a = 0.9 - 2.4 * k; return [new THREE.Vector3(BX + Math.sin(a) * (1.7 - 0.35 * k), 0.75 - 0.15 * k, 0.1 + Math.cos(a) * (1.7 - 0.35 * k)), new THREE.Vector3(BX, 0.14, 0.1)]; }   // orbit while the towers stack up
    if (t < 18.4) { const k = SQ(clamp((t - 14.47) / 3.93)); return [new THREE.Vector3(BX - 0.45 + 0.2 * k, 0.2 + 0.9 * k, 1.15 + 1.4 * k), new THREE.Vector3(BX, 0.3 - 0.1 * k, 0.1)]; }                // low tilt-up punch, then pull out for the boxes
    if (t < 22.57) { const k = SQ(clamp((t - 18.4) / 4.17)); const sh = boxShake(t); return [new THREE.Vector3(BX + 0.6 * k + sh, 1.2 + 1.3 * k, 2.6 + 0.9 * k), new THREE.Vector3(BX, 0.3 + 0.15 * k, -0.25)]; }   // crane up as boxes keep landing
    const k = SQ(clamp((t - 22.57) / 4.03)); det.root.updateMatrixWorld(true); const hd = det.root.position.clone().add(new THREE.Vector3(0, 1.55, 0));
    const pos = hd.clone().add(new THREE.Vector3(1.3 - 0.5 * k, 0.35, 1.7 - 0.4 * k)); const tg = new THREE.Vector3(BX, 0.4, -0.3);   // over his shoulder onto the pile, dolly-zoom
    return [pos, tg, 50 - 18 * SQ(clamp((t - 24.0) / 2.4))];
  };
  const shotC = (t) => { const o = 0.25 + (t - 26.6) * 0.045; const r = 6.4 - 1.4 * SQ(clamp((t - 26.6) / 8)) + 2.2 * SQ(clamp((t - 35) / 4.5)) - 4.5 * SQ(clamp((t - 40.3) / 4.7)); const h = 4.4 - 1.2 * SQ(clamp((t - 26.6) / 8)) + 2.0 * SQ(clamp((t - 35) / 4.5)) - 4.0 * SQ(clamp((t - 40.3) / 4.7));
    return [new THREE.Vector3(CX + Math.sin(o) * r, h, -0.3 + Math.cos(o) * r), new THREE.Vector3(CX + 0.2 * Math.sin(t * 0.3), 0.2, -0.3 + 0.6 * SQ(clamp((t - 40.3) / 4.7)))]; };   // continuous orbit; crane up for "biggest in history"; push onto the doors
  const boxShake = (t) => { let v = 0; for (let i = 0; i < 76; i += 6) { const t0 = 18.4 + i * 0.035 + 0.35; if (t > t0) v += Math.exp(-(t - t0) * 14) * 0.012 * Math.sin((t - t0) * 70); } return v; };

  S.onFrame((t) => {
    S._t = t; det.update(t); officer.update(t);
    let c; S.camera.fov = 50;
    if (t < 9.6) { const q = spline(CAM, t); c = q; S.camera.position.set(q[0], q[1], q[2]); S.camera.lookAt(q[3], q[4], q[5]); }
    else { const [ps, tg, fov] = t < 26.6 ? shotB(t) : shotC(t); if (fov) S.camera.fov = fov; S.camera.position.copy(ps); S.camera.lookAt(tg); c = [ps.x, ps.y, ps.z, tg.x, tg.y, tg.z]; }
    S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld();
    const dist = S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])), sz = clamp(dist * 0.9, 1, 9);
    S.key.target.position.set(c[3], 0, c[5]); S.key.position.set(c[3] - 0.45 * sz * 2, 0.95 * sz * 2, c[5] + 0.75 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();

    P.forEach(({ p, t0 }) => { const k = popScale(t, t0, Infinity, 0.5); p.scale.setScalar(Math.max(0.0001, k)); p.visible = k > 0.002; });
    cash.scale.setScalar(popScale(t, 9.9, Infinity, 0.45)); cash.rotation.y = Math.sin(t * 0.6) * 0.3;
    towers.forEach((n, i) => { const k = land(t, 9.7 + i * 0.4, 0.35); n.position.y = 0.06 + (1 - k) * 0.5; n.scale.setScalar(Math.max(0.0001, Math.min(1, (t - (9.7 + i * 0.4)) / 0.08))); n.visible = t >= 9.7 + i * 0.4; });
    { const r = clamp((t - 1.2) / 0.8); ring.geometry.dispose(); ring.geometry = new THREE.RingGeometry(0.2, 0.225, 64, 1, Math.PI / 2, Math.max(0.001, Math.PI * 2 * r)); ring.position.set(-1.62, 1.22, -0.33); ring.visible = t > 1.2 && t < 3.6; }
    boxes.forEach((b) => { const u = b.userData, k = clamp((t - u.t0) / 0.35); b.visible = t > u.t0 - 0.3; b.position.set(u.x, u.y + (1 - ease.in(k)) * 2.5, u.z); b.scale.setScalar(Math.max(0.0001, Math.min(1, (t - u.t0 + 0.3) / 0.08))); b.rotation.set(0, u.ry + (1 - k) * 1.2, 0); });
    { const sc2 = kf([[24.6, 0], [25.0, 1, "out"], [25.9, 1], [26.3, 0]], t); if (sc2 > 0) { det.root.updateMatrixWorld(true); const dh = findBone(det.root, /Head$/).getWorldPosition(new THREE.Vector3()); const dR = armChain(det.root, "Right"); reachIK(dR, dR.hand.getWorldPosition(new THREE.Vector3()).lerp(dh.clone().add(new THREE.Vector3(0.06, 0.1, -0.02)), sc2), 20); } }
    det.root.visible = t > 20 && t < 26.6; officer.root.visible = t >= 26.6;
    tape.scale.set(1, Math.max(0.0001, clamp((t - 28.2) / 0.5)), 0.75); tapeTex.offset.x = t * 0.05;
    posts.forEach((p, i) => { const k = land(t, 26.8 + i * 0.09, 0.3); p.scale.set(1, Math.max(0.0001, k), 1); p.visible = t >= 26.8 + i * 0.09; });
    cars.forEach((g, i) => { const k = SQ(clamp((t - 27.0 - i * 0.4) / 1.6)); if (!g.userData.home) g.userData.home = g.position.clone(); const dir = new THREE.Vector3(Math.cos(g.rotation.y), 0, -Math.sin(g.rotation.y)); g.position.copy(g.userData.home).addScaledVector(dir, -16 * (1 - k)); g.visible = t >= 26.6; g.userData.beacon.material.color.setScalar(Math.sin(t * 9 + i) > 0 ? 1 : 0.13); });
    const QT = [32.7, 35.4, 38.0, 33.2, 36.2, 34.0, 38.6]; qs.forEach((q, i) => { const s = popScale(t, QT[i], 39.8, 0.4) * 0.55; q.scale.set(Math.max(0.0001, s), Math.max(0.0001, s), 1); });
    neighbours.forEach((n, i) => { const g = clamp((t - QT[i]) / 0.3) * (1 - clamp((t - 39.8) / 0.5)); n.material.color.setRGB(...[0, 0, 0].map(() => (0xbc - (0xbc - 0x8a) * g) / 255)); });
    { const s = popScale(t, 26.9, 34.8, 0.4); u7tag.size(s); u7tag.sp.visible = s > 0.002; }
    suspects.forEach((sp, i) => { const k = SQ(clamp((t - 40.5 - i * 0.35) / 2.2)); sp.position.set(CX - 0.9 + i * 0.16 + 1.2 * k, 0.15, 0.72 + 0.25 * k);   /* they stay inside the cordon */ sp.scale.setScalar(1.25 * Math.max(0.0001, Math.min(1, (t - 40.5 - i * 0.35) / 0.15))); sp.visible = t > 40.5 + i * 0.35; });

    const inA = t < 9.6, inB = t >= 9.6 && t < 26.6; board.visible = inA; P.forEach(({ p }) => { if (!inA) p.visible = false; }); table.visible = cash.visible = inB; towers.forEach((n) => { if (!inB) n.visible = false; }); boxes.forEach((b) => { if (!inB) b.visible = false; }); const inC = t >= 26.6; [unit7, rd1, rd2, tape, ...neighbours, ...posts, ...cars, ...suspects].forEach((o) => { if (!inC) o.visible = false; else if (o === unit7 || o === rd1 || o === rd2 || o === tape || neighbours.includes(o)) o.visible = true; });
    for (const { d, tin, tout, y } of heads) { pinScreen(d.sp, S.camera, 0, y); const s = popScale(t, tin, tout, 0.4); d.size(s); d.sp.visible = s > 0.002; }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
