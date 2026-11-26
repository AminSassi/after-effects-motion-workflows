// Gap 06 = Chunks 28-29 (06:45-07:15, 30 s). The vault's layers.
// 1.17 "This steel door only opens with" | 2.57 "two keys" | 4.11 "and two secret codes"
// 6.55 "Supervisor Michael Scouse has one of the keys and one of the secret codes" (left set)
// 11.75 "and Guard Robin Riseley has the second key and the second secret code" (right set)
// 16.61 "After opening the steel door" keys turn, dials stop, door swings | 18.79 "cross a small gate also opened with a key"
// 21.43 "After entering the vault room, three additional safes" | 26.35 "Valuable items are usually placed inside these safes"
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker, land } from "../lib/stage.js";
import { screenLabel, sizeScreenLabel, dynLabel, makeSafe, makeKey, makeGoldBar, makeBanknotes, armChain, reachIK, fingerCurl, drawPortrait, loadPortraits } from "../lib/kit.js";

window.NF = 750;

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  await loadPortraits();
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.02; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 10, 30);
  const DW = 1.5, DH = 2.2, DD = 0.28;
  S.floorAndWall({ holes: [[-DW / 2, DW / 2, DH]] });
  const labels = [];
  const addLabel = (lines, pos, tin, tout = Infinity, k = 0.042, light = false) => { const l = screenLabel(S, lines, { k, light }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout }); return l; };

  // ---------- vault door ----------
  const steel = new THREE.MeshPhysicalMaterial({ color: 0x9a9aa0, metalness: 0.9, roughness: 0.32, clearcoat: 0.3 });
  const dark = MAT.gloss(), chrome = MAT.chrome();
  // frame (pulled 1.5 cm into the opening so no faces are coplanar with the wall reveal)
  const FR = 0.12;
  S.box(FR, DH + FR, 0.42, dark, [-DW / 2 - FR / 2 + 0.015, (DH + FR) / 2, -0.15]);
  S.box(FR, DH + FR, 0.42, dark, [DW / 2 + FR / 2 - 0.015, (DH + FR) / 2, -0.15]);
  S.box(DW + 2 * FR, FR, 0.42, dark, [0, DH + FR / 2 - 0.015, -0.15]);
  const hinge = new THREE.Group(); hinge.position.set(DW / 2 - 0.03, 0, 0.06); sc.add(hinge); // hinge on the right, opens toward the camera
  const door = new THREE.Group(); door.position.set(-DW / 2 + 0.03, 0, 0); hinge.add(door);
  const slab = new THREE.Mesh(roundedBox(DW - 0.06, DH - 0.03, DD, 0.03), steel); slab.position.set(0, DH / 2, -DD / 2 + 0.02); slab.castShadow = true; slab.receiveShadow = true; door.add(slab);
  for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 10), chrome); r.position.set(sx * (DW / 2 - 0.12), 0.25 + i * 0.58, 0.025); door.add(r); }
  const plate = new THREE.Mesh(roundedBox(1.1, 1.0, 0.03, 0.04), new THREE.MeshPhysicalMaterial({ color: 0x2a2a2e, metalness: 0.6, roughness: 0.35 })); plate.position.set(0, 1.3, 0.035); door.add(plate);
  const SETS = [-0.3, 0.3].map((x) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0.055); door.add(g);
    const dial = new THREE.Group(); dial.position.set(0, 1.58, 0.0); g.add(dial);
    const dbody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 64), chrome); dbody.rotation.x = Math.PI / 2; dial.add(dbody);
    const ticks = new THREE.Group(); dial.add(ticks);
    for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2; const tk = new THREE.Mesh(new THREE.BoxGeometry(0.004, k % 5 ? 0.012 : 0.024, 0.004), dark); tk.position.set(Math.sin(a) * 0.092, Math.cos(a) * 0.092, 0.027); tk.rotation.z = -a; ticks.add(tk); }
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.05, 32), dark); knob.rotation.x = Math.PI / 2; knob.position.z = 0.045; dial.add(knob);
    const marker = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.025, 3), dark); marker.position.set(0, 0.135, 0.0); g.add(marker); marker.position.y = 1.58 + 0.13; marker.rotation.z = Math.PI;
    const lock = new THREE.Mesh(roundedBox(0.09, 0.16, 0.02, 0.01), chrome); lock.position.set(0, 1.02, 0.0); g.add(lock);
    const hole = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.035, 0.01), dark); hole.position.set(0, 1.0, 0.012); g.add(hole);
    const key = makeKey(); key.scale.setScalar(3.2); g.add(key);
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.215, 64), new THREE.MeshBasicMaterial({ color: 0xd4c29a, transparent: true, opacity: 0, toneMapped: false }));
    glow.position.set(0, 1.3, 0.03); glow.scale.set(1, 2.1, 1); g.add(glow);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const kh = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.072, 48), new THREE.MeshBasicMaterial({ color: 0xd4c29a, transparent: true, opacity: 0, toneMapped: false })); kh.position.set(0, 1.02, 0.03); kh.scale.set(1, 1.6, 1); kh.userData.allowPop = true; kh.userData.noSolid = true; g.add(kh);
    return { g, dial, key, glow, kh };
  });
  // big locking wheel
  const wheel = new THREE.Group(); wheel.position.set(0, 1.3, 0.07); door.add(wheel);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 32), chrome); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 12), chrome); sp.rotation.z = (k / 4) * Math.PI; sp.position.z = 0.03; wheel.add(sp); }
  wheel.visible = false; // keeps the two locks readable; enabled for nothing

  // ---------- small gate ----------
  const GZ = -1.6;
  const gateFrame = new THREE.Group(); gateFrame.position.set(0, 0, GZ); sc.add(gateFrame);
  for (const sx of [-1, 1]) S.box(0.08, 2.1, 0.08, dark, [sx * 0.62, 1.05, 0], gateFrame);
  S.box(1.32, 0.08, 0.08, dark, [0, 2.1, 0], gateFrame);
  const gate = new THREE.Group(); gateFrame.add(gate);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.0, 12), chrome); b.position.set(-0.52 + i * 0.13, 1.03, 0); b.castShadow = true; gate.add(b); }
  for (const y of [0.25, 1.05, 1.85]) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.035, 0.03), chrome); r.position.set(0, y, 0); gate.add(r); }
  const gLock = new THREE.Mesh(roundedBox(0.1, 0.14, 0.05, 0.01), dark); gLock.position.set(0.5, 1.05, 0.03); gate.add(gLock);
  const gKey = makeKey(); gKey.scale.setScalar(2.6); gateFrame.add(gKey);
  // side walls of the corridor between door and gate
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 2.3), S.wallMat); w.position.set(sx * 0.95, 1.3, -1.3); w.receiveShadow = true; sc.add(w); }
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 2.3), S.wallMat); ceil.position.set(0, 2.5, -1.3); sc.add(ceil);

  // ---------- vault room ----------
  const VZ = -4.6;
  const room = new THREE.Group(); sc.add(room);
  const back = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.2), S.wallMat); back.position.set(0, 1.5, VZ - 1.2); back.receiveShadow = true; room.add(back);
  const mkOpenSafe = () => { const g = new THREE.Group(); const W = 1, H = 1.1, D = 0.9, T = 0.07, m = MAT.gloss(); const lin = new THREE.MeshStandardMaterial({ color: 0x55555c, roughness: 0.6 });
    const bx = (w, h, d, x, y, z, mm = m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
    bx(W, H, T, 0, H / 2, -D / 2 + T / 2); bx(T, H, D, -W / 2 + T / 2, H / 2, 0); bx(T, H, D, W / 2 - T / 2, H / 2, 0); bx(W, T, D, 0, T / 2, 0); bx(W, T, D, 0, H - T / 2, 0);
    bx(W - 2 * T - 0.004, H - 2 * T - 0.004, 0.01, 0, H / 2, -D / 2 + T + 0.006, lin); bx(W - 2 * T - 0.004, 0.03, D - T - 0.02, 0, 0.56, T / 2 - 0.01, lin);
    const hinge = new THREE.Group(); hinge.position.set(-W / 2, 0, D / 2); g.add(hinge);
    const dr = new THREE.Mesh(roundedBox(W - 0.02, H - 0.02, 0.07, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.6, clearcoat: 0.6 })); dr.position.set(W / 2, H / 2, 0.036); dr.castShadow = true; hinge.add(dr);
    const dial = new THREE.Group(); dial.position.set(W / 2, H / 2 + 0.12, 0.08); hinge.add(dial); const dc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 48), MAT.chrome()); dc.rotation.x = Math.PI / 2; dial.add(dc); const nb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.02), MAT.gloss()); nb.position.set(0, 0.04, 0.02); dial.add(nb);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 12, 32), MAT.chrome()); hd.position.set(W / 2 + 0.25, H / 2 - 0.15, 0.08); hinge.add(hd);
    g.userData = { dial, hinge }; return g; };
  const safes = [-1.1, 0, 1.1].map((x) => { const sf = mkOpenSafe(); sf.position.set(x, 0, VZ - 0.4); room.add(sf); return sf; });
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3, 3.6), S.wallMat); w.position.set(sx * 2.4, 1.5, VZ - 0.3); w.receiveShadow = true; room.add(w); }
  { const fw = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3, 0.2), S.wallMat); for (const sx of [-1, 1]) { const m = fw.clone(); m.position.set(sx * 1.7, 1.5, -2.55); room.add(m); } }
  const vLight = new THREE.PointLight(0xffffff, 0, 8, 1.4); vLight.position.set(0, 2.3, VZ + 0.4); sc.add(vLight);

  // ---------- the two keyholders ----------
  const josh = await S.load("/assets/chars/josh2.glb"), leonard = await S.load("/assets/chars/leonard2.glb");
  const scouse = new Walker(S, leonard, { path: [[0, -2.6, 1.3], [6.55, -2.6, 1.3], [8.0, -0.38, 0.55, "out"], [16.95, -0.38, 0.55], [17.55, -1.1, 1.65, "inOut"], [18.85, 0.15, -1.25, "inOut"], [20.3, 0.15, -1.25], [21.0, 0.1, -0.85, "inOut"]], face: [[0, Math.PI / 2], [8.1, Math.PI], [16.95, Math.PI], [17.55, Math.PI * 0.85], [18.4, Math.PI], [20.3, Math.PI]] });
  const robin = new Walker(S, josh, { path: [[0, 2.6, 1.3], [11.75, 2.6, 1.3], [13.2, 0.38, 0.55, "out"], [16.95, 0.38, 0.55], [17.55, 1.4, 1.75, "inOut"]], face: [[0, -Math.PI / 2], [13.3, Math.PI], [16.95, Math.PI], [17.55, -Math.PI * 0.85]] });
  const sA = armChain(scouse.root, "Right"), rA = armChain(robin.root, "Left");
  const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const mkCard = (name, role) => { const c = document.createElement("canvas"); c.width = 600; c.height = 760; const x = c.getContext("2d"); x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 600, 760); x.fillStyle = "#0a0a0c"; x.fillRect(0, 0, 600, 100); x.fillStyle = "#f6f6f4"; x.font = "700 38px Montserrat"; x.fillText("BRINK'S-MAT · UNIT 7", 36, 64);
    x.fillStyle = "#d8d8dc"; x.fillRect(40, 130, 520, 330); x.fillStyle = "#1a1a1d"; x.beginPath(); x.ellipse(300, 250, 66, 78, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(170, 460); x.quadraticCurveTo(180, 350, 300, 342); x.quadraticCurveTo(420, 350, 430, 460); x.closePath(); x.fill();
    drawPortrait(x, name, 40, 130, 520, 330); x.fillStyle = "#0a0a0c"; x.font = "700 46px Montserrat"; x.fillText(name, 40, 530); x.fillStyle = "#6a6a70"; x.font = "600 32px Montserrat"; x.fillText(role, 40, 580); x.fillStyle = "#0a0a0c"; x.font = "700 40px Montserrat"; x.fillText("1 KEY + 1 CODE", 40, 680);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.532), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.castShadow = true; m.userData.noSolid = true; m.userData.allowPop = true; sc.add(m); return m; };
  const cardS = mkCard("MICHAEL SCOUSE", "SUPERVISOR"), cardR = mkCard("ROBIN RISELEY", "GUARD");
  const loot = []; safes.forEach((sf) => { for (let k = 0; k < 5; k++) { const g = makeGoldBar(0.9); g.position.set(-0.24 + (k % 3) * 0.24, 0.07 + Math.floor(k / 3) * 0.075, 0.0); sf.add(g); loot.push(g); } for (let k = 0; k < 2; k++) { const n = makeBanknotes(0.7); n.position.set(-0.17 + k * 0.34, 0.575, 0.0); sf.add(n); loot.push(n); } });

  S.cut(6.55); S.cut(16.61); S.cut(21.43);
  // ---------- labels ----------
  const head = dynLabel(S, { k: 0.085, light: false }); head.set("2 KEYS · 2 SECRET CODES"); head.sp.position.set(0, 2.05, 0.12);
  
  
  
  
  const safesL = addLabel(["3 MORE SAFES"], new THREE.Vector3(), 21.6, 26.2, 0.06, true);
  const valL = addLabel(["VALUABLES KEPT INSIDE"], new THREE.Vector3(), 26.5, 30.5, 0.06);

  // ---------- camera ----------
  const CAM = [
    [0.0, [1.25, 1.6, 2.7, 0.0, 1.3, 0.0]], [2.57, [-1.0, 1.4, 2.0, 0.0, 1.12, 0.0]], [4.11, [-0.2, 1.62, 1.0, 0.0, 1.55, 0.0]], [6.55, [-2.3, 1.75, 3.2, -0.6, 1.4, 0.3]],
    [9.0, [-1.6, 1.8, 2.6, -0.55, 1.45, 0.2]], [11.75, [2.3, 1.75, 3.2, 0.6, 1.4, 0.3]], [13.8, [1.6, 1.8, 2.6, 0.55, 1.45, 0.2]], [15.2, [-1.25, 1.3, 1.3, 0.0, 1.05, 0.1]], [16.61, [-1.45, 1.35, 2.85, 0.0, 1.1, 0.0]],
    [18.2, [-0.1, 1.55, 3.0, 0.0, 1.2, -1.0]], [18.79, [0.75, 1.4, -0.55, 0.45, 1.05, GZ]], [20.4, [0.45, 1.5, -0.4, 0.0, 0.9, VZ - 0.4]], [21.43, [0.25, 1.75, -1.75, 0.0, 0.6, VZ - 0.4]],
    [24.5, [-0.25, 1.6, -1.8, 0.0, 0.6, VZ - 0.4]], [26.35, [0.4, 1.35, -2.1, 0.0, 0.55, VZ - 0.4]], [30.0, [-0.15, 1.2, -2.7, 0.0, 0.5, VZ - 0.4]],
  ];

  S.onFrame((t) => {
    const c = spline(CAM, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const tg = new THREE.Vector3(c[3], 0, c[5]);
    const sz = clamp(S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])) * 0.9, 1.5, 6);
    S.key.target.position.copy(tg); S.key.position.copy(tg).add(new THREE.Vector3(-0.45, 0.95, 0.75).multiplyScalar(sz * 2));
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();

    SETS.forEach(({ dial, key, glow, kh }, i) => {
      { const u = t - (2.6 + i * 0.25); kh.material.opacity = u > 0 && u < 1.6 ? Math.sin(Math.min(1, u / 0.3) * Math.PI / 2) * (1 - Math.max(0, u - 1.2) / 0.4) : 0; kh.visible = kh.material.opacity > 0.01; }
      // key floats in front of its lock, inserts + turns when the door opens
      const appear = popScale(t, 2.6 + i * 0.15, Infinity, 0.5);
      const ins = kf([[15.9, 0], [16.5, 1, "inOut"]], t);
      key.position.set(0, 1.0, 0.35 - 0.32 * ins + Math.sin(t * 1.8 + i) * 0.01 * (1 - ins));
      key.rotation.set(0.25 * (1 - ins), (i ? -0.75 : 0.75) * (1 - ins), kf([[16.5, 0], [16.85, Math.PI / 2, "outBack"]], t));
      key.scale.setScalar(3.2 * appear);
      // dials spin on "secret codes" and when opening
      dial.rotation.z = kf([[4.1, 0], [5.6, -4.2, "inOut"], [15.7, -4.2], [16.6, 1.6, "inOut"]], t);
      // highlight the set being described
      const on = i === 0 ? kf([[6.6, 0], [7.0, 1], [11.2, 1], [11.6, 0]], t) : kf([[11.8, 0], [12.2, 1], [16.0, 1], [16.4, 0]], t);
      glow.material.opacity = on * 0.9;
    });
    scouse.update(t); robin.update(t); scouse.root.visible = t >= 6.55 && t < 21.43; robin.root.visible = t >= 6.55 && t < 18.0;
    { door.updateMatrixWorld(true); const dS = SETS[0].dial.getWorldPosition(new THREE.Vector3()), dR = SETS[1].dial.getWorldPosition(new THREE.Vector3()); const kS = SETS[0].key.getWorldPosition(new THREE.Vector3()), kR = SETS[1].key.getWorldPosition(new THREE.Vector3());
      const onDialS = kf([[8.2, 0], [8.6, 1, "out"], [10.6, 1], [11.0, 0]], t), onDialR = kf([[13.4, 0], [13.8, 1, "out"], [15.2, 1], [15.5, 0]], t);
      const onKey = kf([[15.6, 0], [15.9, 1, "out"], [16.85, 1], [17.05, 0]], t);
      scouse.root.updateMatrixWorld(true); robin.root.updateMatrixWorld(true);
      const tS = onKey > 0 ? kS.clone().add(new THREE.Vector3(0, 0, 0.04)) : dS.clone().add(new THREE.Vector3(-0.05, 0, 0.06)); const wS = Math.max(onDialS, onKey);
      const tR = onKey > 0 ? kR.clone().add(new THREE.Vector3(0, 0, 0.04)) : dR.clone().add(new THREE.Vector3(0.05, 0, 0.06)); const wR = Math.max(onDialR, onKey);
      if (wS > 0) { reachIK(sA, sA.hand.getWorldPosition(new THREE.Vector3()).lerp(tS, wS), 24); fingerCurl(scouse.root, "Right", 0.8 * wS, "x", 1); }
      if (wR > 0) { reachIK(rA, rA.hand.getWorldPosition(new THREE.Vector3()).lerp(tR, wR), 24); fingerCurl(robin.root, "Left", 0.8 * wR, "x", 1); } }
    { const ins = kf([[15.9, 0], [16.5, 1, "inOut"]], t); [[0, sA, scouse], [1, rA, robin]].forEach(([i, ch, w]) => { const k = SETS[i].key; if (t >= 6.55 && t < 16.5) { w.root.updateMatrixWorld(true); const hp = ch.hand.getWorldPosition(new THREE.Vector3()); door.updateMatrixWorld(true); const lp = SETS[i].g.worldToLocal(hp.clone()); const lock = new THREE.Vector3(0, 1.0, 0.03); k.position.copy(lp.lerp(lock, ins)); k.rotation.set(0, 0, 0); k.scale.setScalar(3.2); if (i === 0) fingerCurl(scouse.root, "Right", 0.8, "x", 1); else fingerCurl(robin.root, "Left", 0.8, "x", 1); } k.visible = t >= 6.55; }); }
    { const cs = popScale(t, 7.0, 11.4, 0.4), cr = popScale(t, 12.2, 15.15, 0.4); cardS.position.set(-0.95, 1.75, 0.5); cardS.rotation.y = 0.3; cardS.scale.setScalar(Math.max(0.0001, cs)); cardS.visible = cs > 0.002; cardR.position.set(0.95, 1.75, 0.5); cardR.rotation.y = -0.3; cardR.scale.setScalar(Math.max(0.0001, cr)); cardR.visible = cr > 0.002; }
    safes.forEach((sf, i) => { sf.userData.hinge.rotation.y = -1.45 * kf([[26.45 + i * 0.3, 0], [27.3 + i * 0.3, 1, "inOut"]], t); });
    { const NDC = (x, y) => { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); return S.camera.localToWorld(new THREE.Vector3(x * th * S.camera.aspect, y * th, -1)); }; safesL.position.copy(NDC(0, 0.66)); valL.position.copy(NDC(0, 0.66)); }
    hinge.rotation.y = kf([[17.3, 0], [18.45, 1.5, "inOut"]], t);
    const hs = popScale(t, 4.6, 6.15, 0.45); { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); head.sp.position.copy(S.camera.localToWorld(new THREE.Vector3(0, 0.66 * th, -1))); } head.size(hs); head.sp.visible = hs > 0.002;
    // gate: key flies in, turns, gate slides open
    const gk = kf([[19.4, 0], [19.9, 1, "out"]], t);
    { const gw = kf([[18.9, 0], [19.3, 1, "out"], [20.35, 1], [20.6, 0]], t); scouse.root.updateMatrixWorld(true); gateFrame.updateMatrixWorld(true); const lockW = gateFrame.localToWorld(new THREE.Vector3(0.5, 1.03, 0.1)); const hp0 = sA.hand.getWorldPosition(new THREE.Vector3()); if (gw > 0) { reachIK(sA, hp0.clone().lerp(lockW, gw), 24); fingerCurl(scouse.root, "Right", 0.8 * gw, "x", 1); } scouse.root.updateMatrixWorld(true); const hp = gateFrame.worldToLocal(sA.hand.getWorldPosition(new THREE.Vector3())); gKey.position.copy(hp.lerp(new THREE.Vector3(0.5, 1.03, 0.08), gk)); }
    gKey.rotation.set(0, 0, kf([[20.0, 0], [20.3, Math.PI / 2, "outBack"]], t));
    gKey.visible = t > 18.9 && t < 21.43; gKey.scale.setScalar(2.6 * Math.max(0.0001, Math.min(1, (t - 18.9) / 0.25)));
    gate.position.x = kf([[20.4, 0], [21.3, -1.15, "inOut"]], t);
    // vault room: safes rise on "three additional safes"
    safes.forEach((sf, i) => { const s = popScale(t, 20.9 + i * 0.2, Infinity, 0.6); sf.scale.setScalar(s); sf.userData.dial.rotation.z = kf([[21.6 + i * 0.3, 0], [23.0 + i * 0.3, 6 + i, "inOut"], [25.6 + i * 0.3, 6 + i], [26.4 + i * 0.3, 2 + i, "inOut"]], t); });
    vLight.intensity = 9 * kf([[21.4, 0], [22.6, 1]], t);

    for (const { l, tin, tout } of labels) { const s = popScale(t, tin, tout, 0.45); l.visible = s > 0.002; sizeScreenLabel(l, s); }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
