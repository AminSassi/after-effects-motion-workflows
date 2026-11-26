// Gap 14 part 2 = 18:37-20:00 (83 s). Tony Black's account, acted out in a cutaway of the loading-bay office.
// 0.03 "Tony Black should have seen the thieves loading the gold into their van" real photo (push in, hover, back)
// 4.91 "But here, the strange thing happened" | 7.39 "asking Tony Black if he saw" | 12.49 "he flatly denied it"
// 15.49 "How did you not see them? You're the one who opened the garage door" | 21.15 "Yes, I opened the door because they forced me"
// 25.61 "surely you saw them through this window in front of you" sight line | 30.67 "The view should have been clear"
// 32.75 "stammering ... No, I didn't see them" | 37.29 "I was standing in the corner" | 40.57 "pressing himself into the corner"
// 47.35 "maybe I was standing a bit closer" | 52.09 "No, right here, here" | 54.79 "...face practically touching it"
// 59.87 "his words and acting contradicted each other" | 64.79 "How did he press the button ... facing the wall?"
// 68.83 "Tony Black was trying to hide something" | 78.55 "Why was Tony Black lying?" | 80.69 "Why did he claim he couldn't see them?"
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { printPlane, dynLabel, pinScreen, armChain, reachIK, findBone, fingerCurl } from "../lib/kit.js";

window.NF = 2075;

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.02; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 14, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const heads = [];
  const head = (txt, tin, tout, light = false, y = 0.66, k = 0.07) => { const d = dynLabel(S, { k, light }); d.set(txt); heads.push({ d, tin, tout, y }); return d; };

  // ---------- the real photo ----------
  const photo = await printPlane("/assets/prints/tony_black.png", 0.8, 0.02); photo.position.set(-4.2, 1.15, 0.0); photo.rotation.set(0, 0.3, 0.02); sc.add(photo);

  // ---------- office booth (cutaway: front wall with window + right wall) ----------
  const wallM = new THREE.MeshStandardMaterial({ color: 0xf0f0f2, roughness: 0.9 }), edgeM = MAT.gloss();
  const box = (w, h, d, x, y, z, m = wallM) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; sc.add(b); return b; };
  const FZ = 1.0, WH = 2.3;
  box(0.7, WH, 0.12, -0.85, WH / 2, FZ); box(0.7, WH, 0.12, 0.85, WH / 2, FZ);            // front wall sides
  box(1.0, 0.9, 0.12, 0, 0.45, FZ); box(1.0, 0.5, 0.12, 0, WH - 0.25, FZ);              // below/above the window
  box(0.12, WH, 2.2, 1.2, WH / 2, 0.0);                                                  // right wall
  box(2.52, 0.02, 2.2, 0, 0.01, 0, new THREE.MeshStandardMaterial({ color: 0xd8d8dc, roughness: 0.9 })); // office floor
  const glassM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.9), glassM); win.position.set(0, 1.35, FZ); sc.add(win);
  for (const [w, h, x, y] of [[1.04, 0.03, 0, 0.9], [1.04, 0.03, 0, 1.8], [0.03, 0.92, -0.5, 1.35], [0.03, 0.92, 0.5, 1.35]]) box(w, h, 0.14, x, y, FZ, edgeM);
  const btnPanel = box(0.16, 0.24, 0.04, -0.85, 1.25, FZ - 0.08, MAT.charcoal());
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 24), new THREE.MeshBasicMaterial({ color: 0xf4f4f6, toneMapped: false })); button.rotation.x = Math.PI / 2; button.position.set(-0.85, 1.25, FZ - 0.11); sc.add(button);
  // garage: wall + roller door to the right of the booth
  box(0.5, WH + 0.6, 0.15, 1.5, (WH + 0.6) / 2, FZ); box(0.5, WH + 0.6, 0.15, 4.25, (WH + 0.6) / 2, FZ); box(3.25, 0.6, 0.15, 2.875, WH + 0.3, FZ);
  const roller = new THREE.Group(); roller.position.set(2.875, 0, FZ); sc.add(roller);
  for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.19, 0.06), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x9a9aa0 : 0xb4b4ba, roughness: 0.6, metalness: 0.3 })); s.position.y = 0.1 + i * 0.19; s.castShadow = true; roller.add(s); }
  // outside: van + gold boxes
  const van = new THREE.Group(); van.position.set(1.4, 0, 3.4); van.rotation.y = 0.2; sc.add(van);
  const vanM = new THREE.MeshPhysicalMaterial({ color: 0x141418, roughness: 0.55, metalness: 0.3 });
  const vb = new THREE.Mesh(roundedBox(2.6, 1.7, 1.6, 0.12), vanM); vb.position.set(-0.4, 1.15, 0); vb.castShadow = true; van.add(vb);
  const cab = new THREE.Mesh(roundedBox(1.1, 1.3, 1.55, 0.15), vanM); cab.position.set(1.4, 0.95, 0); cab.castShadow = true; van.add(cab);
  // open sliding side door facing the garage: dark cargo hole + the door panel slid back along the body
  const hole = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 0.04), new THREE.MeshBasicMaterial({ color: 0x050506, toneMapped: false })); hole.position.set(0.05, 1.08, -0.79); van.add(hole);
  const slid = new THREE.Mesh(roundedBox(1.25, 1.35, 0.05, 0.02), vanM); slid.position.set(-1.05, 1.1, -0.85); slid.castShadow = true; van.add(slid);
  vb.userData.noSolid = true; hole.userData.noSolid = true;   // hands reach into the hole; torso is checked against the van side below
  for (const [x, z] of [[-1.2, 0.8], [-1.2, -0.8], [1.3, 0.8], [1.3, -0.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 24), MAT.charcoal()); w.rotation.x = Math.PI / 2; w.position.set(x, 0.32, z); van.add(w); }
  const boxM = new THREE.MeshStandardMaterial({ color: 0xb9a98f, roughness: 0.9 });
  const carried = [0, 1].map(() => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.27, 0.42), boxM); b.castShadow = true; b.userData.noSolid = true; b.userData.allowPop = true;   /* handed into the van's dark hold */ sc.add(b); return b; });
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const josh = await S.load("/assets/chars/josh2.glb");
  const loaders = [0, 1].map((i) => { const path = [[0, 1.05 + i * 0.6, 2.15], [16.85 + i * 0.5 + 1.9, 1.05 + i * 0.6, 2.15]]; for (let k = 5; k < 8; k++) { const t0 = k * 3.8 + 1.65 + i * 0.5; path.push([t0, 3.1 + i * 0.95, 0.2], [t0 + 1.6, 1.05 + i * 0.6, 2.15], [t0 + 1.9, 1.05 + i * 0.6, 2.15], [t0 + 3.5, 3.1 + i * 0.95, 0.2]); } return new Walker(S, leonard, { path }); });
  // carry rig: box rides at chest height in front of the hips, both hands IK'd onto its sides
  const rigs = loaders.map((l, i) => ({ L: armChain(l.root, "Left"), R: armChain(l.root, "Right"), hips: findBone(l.root, /Hips$/), tL: new THREE.Vector3(), tR: new THREE.Vector3(), on: false }));
  rigs.forEach((r, i) => {
    const hp = (c) => () => (r.on ? c.hand.getWorldPosition(new THREE.Vector3()) : null);
    S.contact(`loader ${i + 1} left hand on box`, hp(r.L), () => r.tL, 19, 31, 0.06);
    S.contact(`loader ${i + 1} right hand on box`, hp(r.R), () => r.tR, 19, 31, 0.06);
  });
  S.check("loaders stay outside the van", () => { for (const l of loaders) { if (!l.root.visible) continue; const sp = findBone(l.root, /Spine2$/).getWorldPosition(new THREE.Vector3()); const lp = van.worldToLocal(sp.clone()); if (Math.abs(lp.x + 0.4) < 1.3 && lp.z > -0.8 && lp.z < 0.8) return "torso inside the van"; } return null; }, 0, 999);
  // Tony Black
  const tonyFace = 0;
  const tony = new Walker(S, josh, {
    path: [[0, -0.85, 0.55], [37.2, -0.85, 0.55], [38.3, -0.1, 0.45, "in"], [39.6, 0.74, 0.62, "out"], [47.3, 0.78, 0.64, "inOut"], [48.4, 0.82, 0.69, "inOut"], [54.8, 0.82, 0.69], [55.6, 0.85, 0.72, "inOut"]],
    face: [[0, 0], [37.0, 0], [39.6, 0.62], [83, 0.62]],
  });
  // sight lines
  const sightM = new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false, transparent: true, opacity: 0 });
  const line = (a, b) => { const g = new THREE.Group(); g.position.copy(a); g.lookAt(b); sc.add(g); g.userData.noSolid = true; const geo = new THREE.CylinderGeometry(0.012, 0.012, 1, 8); geo.rotateX(Math.PI / 2); geo.translate(0, 0, 0.5); const m = new THREE.Mesh(geo, sightM.clone()); m.userData.noSolid = true; m.scale.z = a.distanceTo(b); g.add(m); return m; };
  const eyeB = new THREE.Vector3(-0.85, 1.6, 0.55), eyeC = new THREE.Vector3(0.98, 1.6, 0.78);
  const sightClear = line(eyeB, new THREE.Vector3(1.2, 1.2, 3.4));
  const sightWall = line(eyeC, new THREE.Vector3(1.12, 1.6, 0.93));
  const reach = line(new THREE.Vector3(0.98, 1.3, 0.78), new THREE.Vector3(-0.85, 1.25, 0.88));
  const reachL = dynLabel(S, { k: 0.04, light: true }); reachL.set("FAR FROM THE BUTTON"); reachL.sp.position.set(0.05, 1.45, 0.83);
  const qL = dynLabel(S, { k: 0.068, light: false });
  const QUOTES = [[12.5, 15.3, "“I DIDN'T SEE THEM.”", true], [21.2, 25.4, "“I OPENED IT BECAUSE THEY FORCED ME.”", true], [32.8, 37.1, "“NO… I DIDN'T SEE THEM.”", true], [37.3, 40.4, "“I WAS STANDING IN THE CORNER.”", true], [47.4, 52.0, "“MAYBE I WAS A BIT CLOSER…”", true], [52.1, 58.0, "“NO — RIGHT HERE, HERE.”", true]];

  head("TONY BLACK SHOULD HAVE SEEN THEM LOADING", 0.1, 4.8, true, -0.74, 0.058);
  head("THEN SOMETHING STRANGE HAPPENED", 4.95, 7.3);
  head("DID HE SEE THEM?", 7.4, 12.3, true);
  head("“YOU OPENED THE GARAGE DOOR, RIGHT?”", 15.5, 21.0, false, 0.62, 0.055);
  head("THE WINDOW WAS RIGHT IN FRONT OF HIM", 25.65, 30.5, true);
  head("A CLEAR VIEW", 30.7, 32.6);
  head("PRESSED INTO THE CORNER", 40.6, 47.2, true);
  head("FACE ALMOST TOUCHING THE WALL", 54.8, 59.7);
  head("HIS WORDS AND ACTIONS DIDN'T MATCH", 59.9, 64.6, true);
  head("HOW DID HE PRESS THE BUTTON FROM THERE?", 64.8, 68.6, false, 0.66, 0.06);
  head("HE WAS HIDING SOMETHING", 68.9, 78.3, true);
  head("WHY WAS TONY BLACK LYING?", 78.6, 84, false, -0.74, 0.075);

  const C1 = [[0.0, [-3.85, 1.25, 1.75, -4.2, 1.15, 0.0]], [4.91, [-4.3, 1.2, 1.05, -4.2, 1.18, 0.0]]];
  const C2 = [[4.91, [-1.9, 3.5, -2.5, 0.6, 0.8, 1.2]], [7.39, [-1.6, 2.0, -0.9, -0.6, 1.4, 0.9]], [12.49, [-0.2, 1.9, -0.9, -0.85, 1.5, 0.6]], [15.49, [-2.0, 2.7, -2.6, 2.2, 1.0, 2.0]], [18.0, [-2.4, 2.2, -1.2, 0.6, 1.2, 1.6]], [21.15, [-1.2, 1.6, -0.4, -0.75, 1.3, 0.9]], [25.61, [0.3, 1.75, -0.6, 0.8, 1.35, 2.8]], [30.67, [-0.3, 1.9, -1.0, 0.8, 1.3, 2.8]], [32.75, [-1.5, 1.75, -0.5, -0.85, 1.6, 0.6]],
    [37.29, [-1.0, 3.0, -2.2, 0.4, 0.9, 0.6]], [40.57, [-0.2, 1.8, -0.5, 0.95, 1.3, 0.85]], [47.35, [0.2, 1.75, -0.4, 1.0, 1.4, 0.85]], [52.09, [0.95, 1.75, -0.2, 1.05, 1.5, 0.9]], [54.79, [0.35, 1.68, 0.55, 1.08, 1.62, 0.92]], [59.87, [-0.8, 3.4, -2.2, 0.3, 0.9, 0.8]], [64.79, [-1.4, 2.2, -1.2, 0.1, 1.25, 0.85]], [68.83, [-0.6, 2.6, -2.2, 0.5, 1.0, 0.8]], [71.5, [-1.6, 2.1, -0.7, 0.1, 1.15, 0.8]], [74.5, [-0.25, 2.3, -2.1, 0.0, 1.4, 0.8]], [78.55, [0.4, 1.72, -0.15, 0.95, 1.5, 0.82]]];
  const C3 = [[78.55, [-3.9, 1.25, 1.8, -4.2, 1.15, 0.0]], [80.69, [-4.2, 1.2, 1.25, -4.2, 1.2, 0.0]], [83.0, [-4.22, 1.22, 0.95, -4.2, 1.24, 0.0]]];
  S.cut(4.91); S.cut(78.55);
  const fill = new THREE.PointLight(0xffffff, 0.9, 6, 1.4); sc.add(fill);
  const tR = armChain(tony.root, "Right");
  const tL = armChain(tony.root, "Left");
  const mkGold = new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 0.8, roughness: 0.3, emissive: 0x3a2a08 });
  const marks = [[new THREE.Vector3(0, 1.35, 0.93), "1"], [new THREE.Vector3(-0.85, 1.25, 0.9), "2"], [new THREE.Vector3(0.94, 2.0, 0.76), "3"]].map(([p, n]) => { const g = new THREE.Group(); g.position.copy(p); sc.add(g);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 10, 48), mkGold); g.add(r);
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#d8b36a"; x.beginPath(); x.arc(64, 64, 60, 0, Math.PI * 2); x.fill(); x.fillStyle = "#0a0a0c"; x.font = "700 80px Montserrat"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, 64, 70);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); d.position.set(0.12, 0.12, 0); g.add(d);
    g.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; }); g.visible = false; return g; });
  const tonySpot = new THREE.SpotLight(0xfff2d8, 0, 5, 0.32, 0.6, 1.2); tonySpot.position.set(0.5, 2.6, 0.2); sc.add(tonySpot, tonySpot.target); tonySpot.target.position.set(0.94, 1.0, 0.76);

  S.onFrame((t) => {
    S._t = t; const c = spline(t < 4.91 ? C1 : t < 78.55 ? C2 : C3, t); fill.position.set(c[0], c[1] + 0.3, c[2]);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const dist = S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])), sz = clamp(dist * 0.9, 2, 8);
    S.key.target.position.set(c[3], 0, c[5]); S.key.position.set(c[3] - 0.45 * sz * 2, 0.95 * sz * 2, c[5] + 0.75 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();

    photo.scale.setScalar(popScale(t, 0.0, Infinity, 0.5));
    tony.update(t); loaders.forEach((l) => l.update(t));
    { const m2 = t >= 68.83 && t < 78.55; marks.forEach((g, i) => { const sc2 = popScale(t, 71.6 + i * 0.85, 75.9, 0.35); g.scale.setScalar(Math.max(0.0001, sc2)); g.visible = m2 && sc2 > 0.002; g.quaternion.copy(S.camera.quaternion); g.children[0].rotation.z = t * 1.5; });
      const dim = kf([[74.4, 0], [75.4, 1, "inOut"]], t) * (m2 ? 1 : 0); S.key.intensity = 2.4 * (1 - 0.7 * dim); fill.intensity = 0.9 * (1 - 0.8 * dim); tonySpot.intensity = 22 * dim;
      if (m2) { tony.root.updateMatrixWorld(true); const hb = findBone(tony.root, /Head$/); const gl = kf([[69.3, 0], [69.9, 1, "inOut"], [70.8, 1], [71.4, 0, "inOut"]], t); hb.rotateY(-0.85 * gl); hb.rotateX(0.15 * kf([[74.5, 0], [75.2, 1]], t)); tony.root.updateMatrixWorld(true);
        const rub = kf([[75.0, 0], [75.6, 1, "out"], [77.6, 1], [78.2, 0]], t); if (rub > 0) { const nk = findBone(tony.root, /Neck$/).getWorldPosition(new THREE.Vector3()); const back = new THREE.Vector3(0, 0, -1).applyQuaternion(tony.root.quaternion); const h0 = tR.hand.getWorldPosition(new THREE.Vector3()); const hd2 = findBone(tony.root, /Head$/).getWorldPosition(new THREE.Vector3()); reachIK(tR, h0.lerp(hd2.clone().addScaledVector(back, -0.11).add(new THREE.Vector3(0, -0.07 + 0.012 * Math.sin(t * 6), 0)), rub), 24); fingerCurl(tony.root, "Right", 0.4 * rub, "x", 1); } } }
    { tony.root.updateMatrixWorld(true); const hb = findBone(tony.root, /Head$/);
      const look = kf([[7.4, 0], [8.0, 1, "out"], [11.8, 1], [12.3, 0]], t); hb.rotateY(0.5 * look); hb.rotateX(-0.1 * look);
      if (t > 12.5 && t < 13.8) hb.rotateY(Math.sin((t - 12.5) * 14) * 0.28 * (1 - (t - 12.5) / 1.3));
      if (t > 32.8 && t < 34.0) hb.rotateY(Math.sin((t - 32.8) * 16) * 0.2 * (1 - (t - 32.8) / 1.2));
      tony.root.updateMatrixWorld(true);
      const hand = tR.hand.getWorldPosition(new THREE.Vector3());
      const press = kf([[17.9, 0], [18.35, 1, "out"], [18.9, 1], [19.3, 0]], t);
      const slap = kf([[52.1, 0], [52.35, 1, "out"], [53.6, 1], [54.0, 0]], t);
      const strain = kf([[64.9, 0], [65.6, 1, "out"], [67.8, 1], [68.3, 0]], t);
      if (press > 0) { reachIK(tR, hand.clone().lerp(button.position.clone().add(new THREE.Vector3(0, 0, -0.03)), press), 24); fingerCurl(tony.root, "Right", 0.5 * press, "x", 1); }
      else if (slap > 0) reachIK(tR, hand.clone().lerp(new THREE.Vector3(1.04, 1.45, 0.93), slap), 24);
      else if (strain > 0) { const sh = tR.arm.getWorldPosition(new THREE.Vector3()); const dir = button.position.clone().sub(sh).normalize(); reachIK(tR, hand.clone().lerp(sh.clone().addScaledVector(dir, 0.75), strain), 24); } }
    // loaders carry boxes from the garage to the van while the door is up
    loaders.forEach((l, i) => {
      const r = rigs[i], toVan = Math.floor(((t - 1.65 - i * 0.5) / 3.8 + 1) % 1 * 4) < 2;
      l.root.visible = t > 4.91 && t < 31.5;
      r.on = carried[i].visible = t > 19 && t < 31 && toVan;
      if (!r.on) return;
      l.root.updateMatrixWorld(true);
      const ry = l.root.rotation.y, fw = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), rt = new THREE.Vector3(-Math.cos(ry), 0, Math.sin(ry));
      const hy = r.hips.getWorldPosition(new THREE.Vector3()).y;
      const c = l.root.position.clone().addScaledVector(fw, 0.34); c.y = hy + 0.12;
      carried[i].position.copy(c); carried[i].rotation.set(0, ry, 0);
      r.tR.copy(c).addScaledVector(rt, 0.215).addScaledVector(fw, -0.04); r.tR.y -= 0.03;
      r.tL.copy(c).addScaledVector(rt, -0.215).addScaledVector(fw, -0.04); r.tL.y -= 0.03;
      reachIK(r.R, r.tR); reachIK(r.L, r.tL);
    });
    // roller door: shut, rises on "opened the garage door"
    roller.position.y = kf([[18.6, 0], [20.0, 2.1, "inOut"], [31.0, 2.1], [32.4, 0, "inOut"]], t);
    button.material.color.setScalar(t > 18.3 && t < 18.9 ? 0.25 : t > 64.8 && t < 68.6 && Math.sin(t * 8) > 0 ? 0.3 : 1);
    sightClear.material.opacity = kf([[25.7, 0], [26.3, 1], [32.4, 1], [33.0, 0]], t);
    sightClear.scale.z = 3.3 * kf([[25.7, 0.01], [26.6, 1, "out"]], t);
    sightWall.material.opacity = kf([[59.9, 0], [60.5, 1], [68.5, 1], [69.0, 0]], t);
    reach.material.opacity = kf([[64.8, 0], [65.3, 1], [68.5, 1], [69.0, 0]], t);
    reachL.size(0.0001); reachL.sp.visible = false;
    // quotes above Tony
    let q = null; for (const Q of QUOTES) if (t >= Q[0] && t < Q[1] + 0.4) q = Q;
    if (q) qL.set(q[2]);
    pinScreen(qL.sp, S.camera, 0, -0.74);
    const qs = q ? popScale(t, q[0], q[1], 0.35) : 0; qL.size(Math.max(0.0001, qs)); qL.sp.visible = qs > 0.002;

    for (const { d, tin, tout, y } of heads) { pinScreen(d.sp, S.camera, 0, y); const s = popScale(t, tin, tout, 0.4); d.size(s); d.sp.visible = s > 0.002; }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
