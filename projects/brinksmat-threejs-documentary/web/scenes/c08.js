// Gap 03 = Chunks 08-09 (01:45-02:15, 30 s). Tabletop, one continuous camera. Beats (chunk s):
// 1.23 "they sat down" reconstruction print | 2.73 "look at the logs" ledger opens | 4.75 "review the list of goods"
// rows type on + magnifier | 7.03 "transferred today" ticks | 10.09 "some days, no valuable goods" scale level, £0
// 13.0 "other days ... millions" banknotes drop, counter | 18.15 "that specific day" date | 19.45 "tens of millions" £26M
// 23.39 "Why?" back to the ledger's gold row | 24.21 "evening of the previous day" FRI 25 NOV EVENING
// 26.71 "a gold shipment weighing three tons had arrived" gold rains into the pan, scale slams, "3 TONS"
// ends top-down over the gold (match cut to the AI top-down vault shot of chunk 10)
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox } from "../lib/stage.js";
import { printPlane, screenLabel, sizeScreenLabel, makeGoldBar, makeBanknotes, dynLabel } from "../lib/kit.js";

window.NF = 750;
const A = "/assets/polyhaven/";

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  await document.fonts.load("700 40px 'Courier New'");
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.01; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 6, 20);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const labels = [];
  const addLabel = (lines, pos, tin, tout = Infinity, k = 0.04, light = false) => { const l = screenLabel(S, lines, { k, light }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout }); return l; };

  // ---------- reconstruction print + tea ----------
  const teaPrint = await printPlane("/assets/prints/guards_tea.png", 0.42, 0.03);
  teaPrint.rotation.set(-Math.PI / 2, 0, 0.1); sc.add(teaPrint);
  const tea = await S.load(A + "tea_set_01/tea_set_01_2k.gltf");
  const keep = { tea_set_01_teapot_01: [-0.62, 0, -0.34], tea_set_01_teapot_01_lid: [-0.62, 0, -0.34], tea_set_01_cup_small_01: [-0.3, 0, -0.38], tea_set_01_saucer_circular_04: [-0.3, 0, -0.38] };
  const teaG = new THREE.Group(); sc.add(teaG);
  for (const n of [...tea.scene.children]) if (keep[n.name]) { n.position.set(...keep[n.name]); n.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); teaG.add(n); }

  // ---------- ledger ----------
  const LX = 0.12, LZ = 0.0, PW = 0.3, PH = 0.4;
  const cover = new THREE.MeshPhysicalMaterial({ color: 0x1b1b1e, roughness: 0.55, clearcoat: 0.2 });
  const ledger = new THREE.Group(); ledger.position.set(LX, 0, LZ); sc.add(ledger);
  const backCover = new THREE.Mesh(roundedBox(PW + 0.012, PH + 0.02, 0.012, 0.004), cover); backCover.rotation.x = -Math.PI / 2; backCover.position.set(PW / 2, 0.006, 0); ledger.add(backCover);
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.9 });
  const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.02, PH), pageMat); rightBlock.position.set(PW / 2, 0.022, 0); rightBlock.castShadow = true; ledger.add(rightBlock);
  const leftPivot = new THREE.Group(); leftPivot.position.set(0, 0.012, 0); ledger.add(leftPivot);
  const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.02, PH), pageMat); leftBlock.position.set(PW / 2, 0.01, 0); leftPivot.add(leftBlock);
  const frontCover = new THREE.Mesh(roundedBox(PW + 0.012, PH + 0.02, 0.012, 0.004), cover); frontCover.rotation.x = -Math.PI / 2; frontCover.position.set(PW / 2, 0.026, 0); leftPivot.add(frontCover);
  frontCover.castShadow = true;
  const coverTitle = await S.text3d("CONSIGNMENT LOG", { font: "Montserrat-Bold", size: 0.018, depth: 0.001, mat: MAT.white(), align: "center", bevel: false, decor: true });
  coverTitle.rotation.x = -Math.PI / 2; coverTitle.position.set(PW / 2, 0.033, -0.03); leftPivot.add(coverTitle);
  // page canvases
  const pageTex = (draw) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 1365; const x = c.getContext("2d"); x.fillStyle = "#f3f1ea"; x.fillRect(0, 0, 1024, 1365); x.strokeStyle = "#c9c6bd"; x.lineWidth = 2; for (let y = 230; y < 1365; y += 86) { x.beginPath(); x.moveTo(40, y); x.lineTo(984, y); x.stroke(); } draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const leftTex = pageTex((x) => {
    x.fillStyle = "#1a1a1d"; x.font = "700 52px Montserrat"; x.fillText("BRINK'S-MAT LTD", 60, 100);
    x.font = "600 34px Montserrat"; x.fillStyle = "#55555b"; x.fillText("UNIT 7 · HEATHROW INTERNATIONAL", 60, 150); x.fillText("TRADING ESTATE", 60, 192);
    x.font = "700 40px 'Courier New'"; x.fillStyle = "#2a2a2e";
    x.fillText("DATE:  SAT 26 NOV 1983", 60, 300); x.fillText("SHIFT: 06:30", 60, 386); x.fillText("SUPERVISOR: M. SCOUSE", 60, 472); x.fillText("GUARDS ON DUTY: 5", 60, 558);
  });
  const leftPage = new THREE.Mesh(new THREE.PlaneGeometry(PW * 0.96, PH * 0.96), new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.9 }));
  leftPage.rotation.x = -Math.PI / 2; leftPage.position.set(-PW / 2, 0.0325, 0); ledger.add(leftPage);
  const rightBase = pageTex((x) => { x.fillStyle = "#55555b"; x.font = "700 30px Montserrat"; x.font = "700 26px Montserrat"; x.fillText("CONSIGNMENT", 50, 205); x.fillText("QTY", 500, 205); x.fillText("WEIGHT", 590, 205); x.fillText("OUT TODAY", 815, 205); });
  const rightPage = new THREE.Mesh(new THREE.PlaneGeometry(PW * 0.96, PH * 0.96), new THREE.MeshStandardMaterial({ map: rightBase, roughness: 0.9 }));
  rightPage.rotation.x = -Math.PI / 2; rightPage.position.set(PW / 2, 0.0325, 0); ledger.add(rightPage);
  const ROWS = [["GOLD BULLION (J.MATTHEY)", "76", "≈3,000 kg", true], ["DIAMONDS", "1", "—", true], ["TRAVELLERS' CHEQUES", "2", "—", false], ["CURRENCY", "4", "—", false]];
  const rowMeshes = [], ticks = [];
  const rowH = (86 / 1365) * PH * 0.96;
  for (let i = 0; i < ROWS.length; i++) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 86; const x = c.getContext("2d");
    x.fillStyle = "#1e1e22"; x.font = "700 30px 'Courier New'"; x.textBaseline = "middle";
    x.fillText(ROWS[i][0], 50, 46); x.fillText(ROWS[i][1], 505, 46); x.fillText(ROWS[i][2], 590, 46);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const g = new THREE.PlaneGeometry(PW * 0.96, rowH); g.translate(PW * 0.48, 0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9 }));
    m.rotation.x = -Math.PI / 2;
    const zTop = -PH * 0.48 + ((230 + 86 * i + 43) / 1365) * PH * 0.96;
    m.position.set(PW * 0.02, 0.0332, zTop); ledger.add(m); rowMeshes.push(m);
    if (ROWS[i][3]) {
      const tk = new THREE.Group(); tk.position.set(PW * (0.02 + 0.96 * 0.88), 0.034, zTop); ledger.add(tk);
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.001, 0.0025), MAT.charcoal()); a.rotation.y = -0.8; a.position.set(-0.004, 0, 0.002); tk.add(a);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.001, 0.0025), MAT.charcoal()); b.rotation.y = 0.9; b.position.set(0.005, 0, -0.002); tk.add(b);
      ticks.push(tk);
    }
  }
  const goldRowZ = rowMeshes[0].position.z;
  const highlight = new THREE.Mesh(new THREE.BoxGeometry(PW * 0.92, 0.0004, rowH * 0.9), new THREE.MeshStandardMaterial({ color: 0xd4c29a, roughness: 0.6, transparent: true, opacity: 0.55 }));
  highlight.position.set(PW / 2, 0.0329, goldRowZ); highlight.scale.x = 0.0001; ledger.add(highlight);
  // magnifier (Poly Haven)
  const mag = await S.prop(A + "magnifying_glass_01/magnifying_glass_01_2k.gltf", { size: 0.2, axis: "y" });
  mag.root.rotation.x = -Math.PI / 2; mag.root.position.z += 0.0;
  const magG = mag.holder;

  // ---------- balance scale ----------
  const SX = 1.45;
  const scale = new THREE.Group(); scale.position.set(SX, 0, 0); sc.add(scale);
  const chrome = MAT.chrome(), black = MAT.gloss();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.035, 64), black); base.position.y = 0.017; scale.add(base);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.5, 32), chrome); col.position.y = 0.285; scale.add(col);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.06, 32), black); cone.position.y = 0.55; scale.add(cone);
  const beam = new THREE.Group(); beam.position.y = 0.58; scale.add(beam);
  const BL = 0.38;
  const beamBar = new THREE.Mesh(new THREE.BoxGeometry(BL * 2, 0.014, 0.022), chrome); beam.add(beamBar);
  const pivotCap = new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), black); beam.add(pivotCap);
  const pans = [];
  for (const sgn of [-1, 1]) {
    const pan = new THREE.Group(); scale.add(pan);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.025, 64, 1, true), chrome); dish.material = chrome; dish.material.side = THREE.DoubleSide; pan.add(dish);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.13, 64), chrome); bottom.rotation.x = -Math.PI / 2; bottom.position.y = -0.012; pan.add(bottom);
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.27, 8), chrome);
      rod.position.set(Math.cos(a) * 0.08, 0.135, Math.sin(a) * 0.08); rod.lookAt(new THREE.Vector3(0, 0.27, 0).add(pan.position)); rod.rotation.set(Math.atan2(Math.sin(a) * 0.08, 0.27) * -1, 0, Math.atan2(Math.cos(a) * 0.08, 0.27)); pan.add(rod); }
    pan.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    pans.push({ pan, sgn });
  }
  scale.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  // loads: banknote stacks (left pan), gold bars (right pan)
  const notes = [];
  const NOTE_P = [[-0.07, 0, -0.04], [0, 0, -0.04], [0.07, 0, -0.04], [-0.07, 0, 0.04], [0, 0, 0.04], [0.07, 0, 0.04], [-0.035, 0.115, -0.02], [0.035, 0.115, 0.02], [-0.035, 0.115, 0.03], [0.035, 0.115, -0.03]];
  for (let i = 0; i < NOTE_P.length; i++) { const n = makeBanknotes(0.55); n.rotation.y = i * 0.7; pans[0].pan.add(n); notes.push(n); }
  const NOTE_T = [13.15, 13.5, 13.85, 15.2, 16.6, 19.6, 19.9, 20.2, 20.9, 21.5];
  const golds = [];
  const GP = [[-0.06, 0, -0.04], [0.06, 0, -0.04], [-0.06, 0, 0.04], [0.06, 0, 0.04], [0, 0.03, -0.04], [0, 0.03, 0.04], [-0.05, 0.03, 0], [0.05, 0.03, 0], [0, 0.06, 0], [0, 0.06, -0.035]];
  for (let i = 0; i < GP.length; i++) { const b = makeGoldBar(0.45); b.rotation.y = (i % 2) * Math.PI / 2 + 0.05 * i; pans[1].pan.add(b); golds.push(b); }
  const goldT = (i) => 26.8 + i * 0.09;
  // "3 TONS" anchor word behind the scale
  const tonsMat = new THREE.MeshStandardMaterial({ color: 0x8a8a90, roughness: 0.55 });
  const tons = await S.text3d("3 TONS", { size: 0.13, depth: 0.012, mat: tonsMat, align: "center" });
  const tonsG = new THREE.Group(); tonsG.position.set(SX - 0.05, 0.001, 0.36); tons.rotation.x = -Math.PI / 2; tonsG.add(tons); sc.add(tonsG);

  // labels + counter
  addLabel(["SAT 26 NOV 1983"], new THREE.Vector3(SX, 0.68, 0), 18.2, 19.25, 0.06);
  addLabel(["FRI 25 NOV · EVENING", "GOLD SHIPMENT ARRIVES"], new THREE.Vector3(LX + PW * 0.5, 0.05, LZ - PH * 0.62), 24.25, 25.85, 0.045);
  const counter = dynLabel(S, { k: 0.075, light: false });
  counter.sp.position.set(SX, 0.68, 0);
  const tonsL = dynLabel(S, { k: 0.085, light: true }); tonsL.set("3 TONS OF GOLD");

  // ---------- camera ----------
  const CAM = [
    [0.0, [-0.5, 0.95, 0.75, -0.45, 0.0, -0.12]],
    [1.2, [-0.48, 0.78, 0.6, -0.45, 0.0, -0.08]],
    [2.7, [-0.15, 0.7, 0.62, 0.0, 0.0, 0.0]],
    [4.6, [LX + 0.15, 0.48, 0.42, LX + 0.12, 0.0, -0.02]],
    [7.0, [LX + 0.24, 0.4, 0.34, LX + 0.2, 0.0, -0.05]],
    [9.6, [0.85, 0.6, 0.95, 0.9, 0.2, 0.0]],
    [11.0, [SX + 0.1, 0.72, 1.55, SX, 0.36, 0.0]],
    [16.5, [SX - 0.35, 0.76, 1.5, SX, 0.37, 0.0]],
    [22.8, [SX + 0.3, 0.72, 1.45, SX, 0.37, 0.0]],
    [23.6, [LX + 0.1, 0.3, 0.2, LX + 0.13, 0.0, goldRowZ]],
    [25.6, [LX + 0.12, 0.33, 0.24, LX + 0.14, 0.0, goldRowZ]],
    [26.5, [SX + 0.35, 0.78, 1.35, SX, 0.34, -0.05]],
    [28.6, [SX + 0.5, 0.95, 0.9, SX + 0.25, 0.25, 0.0]],
    [30.0, [SX + BL + 0.01, 1.25, 0.012, SX + BL, 0.0, 0.0]],
  ];

  let theta = 0;
  S.onFrame((t) => {
    const c = spline(CAM, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const tg = new THREE.Vector3(c[3], 0, c[5]);
    const sz = clamp(S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])) * 0.9, 0.5, 4);
    S.key.target.position.copy(tg); S.key.position.copy(tg).add(new THREE.Vector3(-0.45, 0.95, 0.75).multiplyScalar(sz * 2));
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.01, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();
    S.key.shadow.radius = 5;

    // reconstruction print drops on "they sat down"
    const pk = kf([[1.1, 0], [1.75, 1, "out"]], t);
    teaPrint.position.set(-0.5, 0.004 + (1 - pk) * 0.35, 0.02 + (1 - pk) * 0.1);
    teaPrint.rotation.set(-Math.PI / 2 - (1 - pk) * 0.8, (1 - pk) * 0.4, 0.1 + (1 - pk) * 0.5);
    teaPrint.visible = t > 1.1;
    teaG.visible = true;

    // ledger: closed until "logs", cover + left pages swing open
    const ok = kf([[2.7, 0], [3.5, 1, "outBack"]], t);
    leftPivot.rotation.z = Math.PI * ok;
    leftPivot.position.y = 0.012 + Math.sin(ok * Math.PI) * 0.02;
    leftPage.visible = ok > 0.97; leftPivot.visible = ok < 0.985;
    rowMeshes.forEach((m, i) => { const r = clamp((t - (4.8 + i * 0.45)) / 0.4); m.scale.x = Math.max(0.0001, r); m.visible = r > 0; });
    ticks.forEach((tk, i) => { const s = popScale(t, 7.3 + i * 0.35, Infinity, 0.35); tk.scale.setScalar(s); });
    highlight.scale.x = Math.max(0.0001, kf([[23.45, 0], [23.85, 1, "out"]], t));
    // magnifier glides across the rows
    const mk = clamp((t - 4.75) / 2.4);
    const mz = goldRowZ + kf([[4.75, 0], [5.6, 0], [6.4, rowH * 2], [7.2, rowH * 3]], t);
    magG.position.set(LX + PW * (0.2 + 0.55 * ease.inOut(mk)) + Math.sin(t * 2.2) * 0.004, 0.06 + (t < 4.6 ? 0.25 * (1 - clamp((t - 4.1) / 0.5)) : 0), LZ + mz + 0.05);
    magG.rotation.set(0, -0.5, 0);
    magG.visible = t > 4.1 && t < 9.6;
    magG.scale.setScalar(popScale(t, 4.1, 9.0, 0.5));

    // scale: beam angle from loads (left = banknotes, right = gold)
    let target = 0;
    notes.forEach((n, i) => { const tin = NOTE_T[i]; const k = t < tin ? 0 : Math.min(1, (t - tin) / 0.35); n.visible = t >= tin - 0.6; n.position.set(NOTE_P[i][0], 0.012 + NOTE_P[i][1] + (1 - ease.in(k)) * 0.5, NOTE_P[i][2]); if (k >= 1) target += 0.035; });
    golds.forEach((b, i) => { const tin = goldT(i); const k = t < tin ? 0 : Math.min(1, (t - tin) / 0.3); b.visible = t >= tin - 0.5; b.position.set(GP[i][0], 0.012 + GP[i][1] + (1 - ease.in(k)) * 0.6, GP[i][2]); if (k >= 1) target -= 0.075; });
    // spring the beam toward the target angle (deterministic: integrate from 0 each frame)
    let th = 0, vel = 0;
    for (let tt = 0; tt <= t; tt += 1 / 100) {
      let tgt = 0;
      notes.forEach((n, i) => { if (tt >= NOTE_T[i] + 0.35) tgt += 0.035; });
      golds.forEach((b, i) => { if (tt >= goldT(i) + 0.3) tgt -= 0.075; });
      tgt = Math.max(-0.42, Math.min(0.3, tgt));
      vel += ((tgt - th) * 60 - vel * 7) / 100; th += vel / 100;
    }
    theta = th;
    beam.rotation.z = theta;
    for (const { pan, sgn } of pans) {
      const ex = sgn * BL * Math.cos(theta), ey = 0.58 + sgn * BL * Math.sin(theta) * -1 * -1;
      pan.position.set(sgn * BL * Math.cos(theta), 0.58 + BL * Math.sin(theta) * sgn - 0.27, 0);
    }
    // counter
    let val = 0;
    if (t >= 10.2) val = 0;
    if (t >= 13.0) val = 1000000 * ease.out(clamp((t - 13.0) / 3.6));
    if (t >= 19.45) val = 1000000 + 25000000 * ease.inOut(clamp((t - 19.45) / 3.3));
    const shown = t < 13.0 ? "£0" : "£" + Math.round(val / 1000) * 1000 >= 0 ? "£" + Math.round(val).toLocaleString("en-GB") : "";
    counter.set(t < 13.0 ? "£0" : t < 19.45 ? (val >= 999000 ? "£1,000,000+" : "£" + (Math.round(val / 1000) * 1000).toLocaleString("en-GB")) : "£" + (Math.round(val / 100000) * 100000).toLocaleString("en-GB"));
    const cs = t < 19.0 ? popScale(t, 10.8, 18.0, 0.45) : popScale(t, 19.4, 22.55, 0.45);
    counter.size(cs);
    counter.sp.visible = cs > 0.002 && t < 23.6;
    // "3 TONS OF GOLD" rides above the gold pan
    pans[1].pan.getWorldPosition(tonsL.sp.position); tonsL.sp.position.y += 0.2;
    const ts = popScale(t, 27.05, Infinity, 0.5); tonsL.size(ts); tonsL.sp.visible = ts > 0.002;

    tonsG.visible = false;

    for (const { l, tin, tout } of labels) { const s = popScale(t, tin, tout, 0.45); l.visible = s > 0.002; sizeScreenLabel(l, s); }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
