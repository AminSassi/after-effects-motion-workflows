// Gap 09 = Chunks 38-39 (09:15-09:45, 30 s). Two-floor cutaway: hooded guards upstairs, the vault (Robin + 2 robbers) below.
// 1.95 "From the sound of" rings | 2.73 "the screams and commotion" bigger rings, light flicker | 5.29 "guards tied up upstairs say"
// 6.6 quote "We could hear the sounds" | 9.13 "but we didn't know what was happening" (? over hoods) | 11.47 "...torturing Robin"
// 13.77 "After the thieves exhausted all means" | 17.0 "they realized the man had genuinely forgotten the codes" | 20.5 "wasn't lying"
// 22.03 "Although they beat and tortured him" | 24.0 "didn't intend to kill him" | 26.67 "They didn't want ... a murder case"
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { screenLabel, sizeScreenLabel, dynLabel, printPlane, makeSafe, armChain, reachIK, fingerCurl, findBone, handFrame, orientHand, fistCentre } from "../lib/kit.js";

window.NF = 750; window.THZ = 1.25;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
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
  sc.fog = new THREE.Fog(0xe8e8eb, 16, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const labels = [];
  const addLabel = (lines, pos, tin, tout = Infinity, k = 0.045, light = false) => { const l = screenLabel(S, lines, { k, light }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout }); return l; };

  // ---------- cutaway building (front removed, black section edges) ----------
  const W = 7, D = 4, FH = 2.7;
  const wallM = new THREE.MeshStandardMaterial({ color: 0xf0f0f2, roughness: 0.9 });
  const cutM = MAT.gloss();
  const box = (w, h, d, x, y, z, m = wallM) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; sc.add(b); return b; };
  box(W, FH * 2 + 0.3, 0.2, 0, FH + 0.15, -D / 2);            // back wall
  box(0.2, FH * 2 + 0.3, D, -W / 2, FH + 0.15, 0);            // left
  box(0.2, FH * 2 + 0.3, D, W / 2, FH + 0.15, 0);             // right
  const slab = box(W, 0.3, D, 0, FH + 0.15, 0);              // floor between levels
  box(W, 0.3, D, 0, FH * 2 + 0.45, 0);                         // roof
  // black "section cut" edges on the cut face
  for (const [w, h, x, y] of [[W + 0.2, 0.3, 0, FH + 0.15], [W + 0.2, 0.3, 0, FH * 2 + 0.45], [0.2, FH * 2 + 0.6, -W / 2, FH + 0.3], [0.2, FH * 2 + 0.6, W / 2, FH + 0.3]]) box(w, h, 0.05, x, y, D / 2 + 0.01, cutM);
  // stairs on the right connecting the floors
  for (let i = 0; i < 12; i++) box(1.0, 0.22, 0.3, 2.7, 0.11 + i * 0.225, -1.6 + i * 0.26, new THREE.MeshStandardMaterial({ color: 0xd8d8dc, roughness: 0.8 }));
  // vault: safes + hanging lamp
  for (let i = 0; i < 3; i++) { const s = makeSafe(0.95); s.position.set(-2.6 + i * 1.05, 0, -1.3); sc.add(s); }
  const lampG = new THREE.Group(); lampG.position.set(-0.8, FH - 0.05, 0); sc.add(lampG);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 8), cutM); cord.position.y = -0.3; lampG.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), cutM); shade.position.y = -0.65; shade.material.side = THREE.DoubleSide; lampG.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); bulb.position.y = -0.72; lampG.add(bulb);
  const vLight = new THREE.PointLight(0xffffff, 6, 7, 1.4); vLight.position.y = -0.75; lampG.add(vLight);
  // upstairs: table + reconstruction photo on the wall
  box(1.6, 0.06, 0.8, -1.2, FH + 0.3 + 0.75, -0.9, MAT.charcoal());
  for (const x of [-1.9, -0.5]) box(0.06, 0.75, 0.06, x, FH + 0.3 + 0.375, -0.9, MAT.charcoal());
  const photo = await printPlane("/assets/prints/raid_room.png", 1.25, 0.02); photo.traverse((o) => (o.userData.allowPop = true)); photo.position.set(1.0, FH + 0.3 + 1.55, -D / 2 + 0.13); sc.add(photo);

  // ---------- people ----------
  const josh = await S.load("/assets/chars/josh2.glb");
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const weave = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#4e4b46"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { x.fillStyle = i % 8 ? "rgba(40,38,34,0.45)" : "rgba(150,145,135,0.35)"; x.fillRect(i, 0, 2, 256); x.fillRect(0, i, 256, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); return t; })();
  const hoodMat = new THREE.MeshStandardMaterial({ map: weave, roughness: 1 });
  const sackG = new THREE.SphereGeometry(1, 64, 40); { const P = sackG.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const a = Math.atan2(z, x);
      let r = 1 + 0.05 * Math.sin(11 * a + y * 4) * (1 - y) * 0.5 + 0.025 * Math.sin(23 * a - y * 9); if (y < -0.45) r *= 0.72 + 0.28 * Math.pow((y + 1) / 0.55, 0.6); if (y < -0.85) r *= 1.25;
      const ear = Math.pow(Math.abs(Math.cos(a)), 6) * Math.max(0, y - 0.5) * 0.5; const yy = y > 0.55 ? 0.55 + (y - 0.55) * 0.35 : y; P.setXYZ(i, x * r * (y > 0.4 ? 1.06 : 1), yy + ear, z * r * 0.92); } sackG.computeVertexNormals(); }
  const hood = (w) => { const h = new THREE.Mesh(sackG, hoodMat); h.scale.set(0.152, 0.19, 0.18); h.position.set(0, 0.095, 0.04); h.castShadow = true; attach(h, w.root, /Head$/); const dsg = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.009, 8, 32), new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 1 })); dsg.rotation.x = Math.PI / 2; dsg.position.set(0, -0.045, 0.01); attach(dsg, w.root, /Head$/); };
  const UP = FH + 0.3;
  const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const guards = [[-2.4, -0.3], [-1.6, 0.2], [-0.4, 0.15], [0.4, -0.25]].map(([x, z], i) => {
    const w = new Walker(S, i % 2 ? josh : leonard, { path: [[0, x, z]], face: [[0, 0.2 * (i - 1.5)]] });
    w.root.position.y = UP; hood(w); w.arms = [armChain(w.root, "Left"), armChain(w.root, "Right")]; return w;
  });
  const RX = -0.8, RZ = 0.5;
  const robin = new Walker(S, josh, { path: [[0, RX, RZ]], face: [[0, 0.0]] });
  const rob1 = new Walker(S, leonard, { path: [[0, -1.7, 0.4]], face: [[0, 1.35]] });
  const rob2 = new Walker(S, leonard, { path: [[0, -0.33, 0.28], [16.9, -0.33, 0.28], [17.4, -0.05, 0.2, "inOut"], [21.7, -0.05, 0.2], [22.1, -0.33, 0.28, "inOut"]], face: [[0, -1.12], [17.0, -1.12], [17.5, -1.3], [21.7, -1.3], [22.1, -1.12]] });
  const people = [...guards, robin, rob1, rob2];
  const rArms = [armChain(robin.root, "Left"), armChain(robin.root, "Right")];
  const r1R = armChain(rob1.root, "Right"), r2R = armChain(rob2.root, "Right");
  // chair (Robin is tied to it)
  const chairM = MAT.charcoal(); const chair = new THREE.Group(); chair.position.set(RX, 0, RZ - 0.04); sc.add(chair);
  const cb = (w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), chairM); b.position.set(x, y, z); b.castShadow = true; b.userData.noSolid = true; chair.add(b); };
  cb(0.46, 0.04, 0.44, 0, 0.44, 0); cb(0.46, 0.5, 0.04, 0, 0.71, -0.22); for (const [x, z] of [[-0.21, -0.2], [0.21, -0.2], [-0.21, 0.2], [0.21, 0.2]]) cb(0.035, 0.44, 0.035, x, 0.22, z);
  const rope = new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 1 });
  const binds = people.map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 20), rope); r.userData.noSolid = true; r.visible = false; sc.add(r); return r; });
  // revolver in rob1's fist
  const gun = await S.prop("/assets/sketchfab/revolver/scene.glb", { size: 0.25, axis: "z" });
  gun.holder.traverse((o) => { o.userData.noSolid = true; if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.3, metalness: 0.85 }); });
  const gunDir = new THREE.Vector3();
  const headOf = (w) => { w.root.updateMatrixWorld(true); return findBone(w.root, /Head$/).getWorldPosition(new THREE.Vector3()); };
  S.check("revolver aims at Robin", () => { const t = S._t; if (t === undefined || t < 0.5 || t > 20.4) return null; const muzzle = gun.holder.position.clone().addScaledVector(gunDir, 0.12).add(new THREE.Vector3(0, 0.08, 0).applyQuaternion(gun.holder.quaternion)); const want = headOf(robin).sub(muzzle).normalize(); const a = THREE.MathUtils.radToDeg(gunDir.angleTo(want)); return a > 12 ? `barrel ${a.toFixed(0)} deg off` : null; }, 0, 30);
  const collar = () => { robin.root.updateMatrixWorld(true); return findBone(robin.root, /Spine2$/).getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.05, 0.15, -0.07)); };
  const shoulder = () => { robin.root.updateMatrixWorld(true); return findBone(robin.root, /LeftShoulder$/).getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.04, 0.05, 0.0)); };
  const r2hand = () => { rob2.root.updateMatrixWorld(true); return r2R.hand.getWorldPosition(new THREE.Vector3()); };
  S.contact("rob2 grabs Robin's collar", r2hand, collar, 2.3, 4.7, 0.08);
  S.contact("rob2 hand on Robin's shoulder", r2hand, shoulder, 14.5, 16.5, 0.08);
  const qTex = canvasTex(256, 256, (c) => { c.fillStyle = "#0a0a0c"; c.font = "700 220px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 128, 140); });
  const qs = guards.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: qTex, toneMapped: false })); s.scale.setScalar(0.0001); S.overlay.add(s); return s; });

  // ---------- sound rings from the vault ----------
  const rings = [];
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: 0x0a0a0c, transparent: true, opacity: 0, toneMapped: false })); r.position.set(-0.8, 1.4, 0.6); sc.add(r); rings.push({ r, t0: 1.95 + i * 0.55 }); }

  // ---------- case cards ----------
  const caseCard = (txt, x) => {
    const tex = canvasTex(800, 520, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 800, 520); c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 800, 90); c.fillStyle = "#f6f6f4"; c.font = "700 40px Montserrat"; c.fillText("CASE FILE", 40, 60); c.fillStyle = "#0a0a0c"; let fz = 92; c.font = `700 ${fz}px Montserrat`; while (c.measureText(txt).width > 720) { fz -= 4; c.font = `700 ${fz}px Montserrat`; } c.fillText(txt, 40, 300); c.fillStyle = "#8a8a90"; c.font = "600 34px Montserrat"; c.fillText("BRINK'S-MAT · 26 NOV 1983", 40, 440); });
    const g = new THREE.Group(); g.position.set(x, 0, 2.4); sc.add(g);
    const tilt = new THREE.Group(); g.add(tilt);
    const b = new THREE.Mesh(roundedBox(1.1, 0.72, 0.02, 0.03), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.8 })); b.position.y = 0.4; b.castShadow = true; tilt.add(b);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.07, 0.7), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); f.position.set(0, 0.4, 0.011); tilt.add(f);
    return { g, tilt };
  };
  const cRob = caseCard("ARMED ROBBERY", -0.7), cMur = caseCard("MURDER", 0.65);
  const xM = new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false });
  const xs = [0.56, -0.56].map((r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.045), xM); m.position.set(0, 0.4, 0.016); m.rotation.z = r; m.scale.x = 0.0001; m.userData.allowPop = true; m.userData.noSolid = true; cMur.tilt.add(m); return m; });
  // ---------- labels (pinned to the screen) ----------
  const topL = dynLabel(S, { k: 0.078, light: false }), botL = dynLabel(S, { k: 0.076, light: true });
  const TOP = [[2.9, 5.1, "SCREAMS FROM THE VAULT"], [5.4, 6.5, "GUARDS TIED UP UPSTAIRS"], [14.6, 18.9, "SAFE CODES: ? ? ? ?"], [18.95, 20.45, "HE HAD FORGOTTEN THEM"], [20.6, 21.95, "HE WASN'T LYING"], [24.2, 26.5, "NO INTENT TO KILL"]];
  const BOT = [[6.65, 9.05, "\u201cWE COULD HEAR THE SOUNDS\u2026\u201d"], [9.13, 11.4, "\u201c\u2026BUT WE DIDN'T KNOW WHAT WAS HAPPENING\u201d"], [11.47, 13.5, "\u201c\u2026OR THAT THEY WERE TORTURING ROBIN\u201d"]];
  // ---------- camera: one move per phrase, hard cuts between sets ----------
  const CA = [[0.0, [0.3, 3.0, 10.5, 0.0, 2.7, 0.0]], [1.95, [-2.1, 1.45, 3.0, RX, 1.05, RZ]], [3.6, [-1.15, 1.2, 2.55, RX, 1.0, RZ]], [5.29, [-2.6, 1.35, 2.1, RX, 1.0, RZ]]];
  const CB = [[5.29, [1.4, UP + 1.5, 4.0, -1.0, UP + 1.0, 0.0]], [6.6, [0.95, UP + 1.6, 2.7, 1.0, UP + 1.55, -1.8]], [9.13, [1.15, UP + 1.56, 2.3, 1.0, UP + 1.55, -1.8]]];
  const CC = [[9.13, [-1.8, UP + 1.45, 3.7, -1.0, UP + 1.2, 0.0]], [11.47, [-0.2, UP + 1.35, 3.5, -1.0, UP + 1.2, 0.0]], [12.4, [-0.6, UP + 0.9, 6.0, -0.8, UP + 0.4, 0.0]], [13.77, [-0.6, 1.5, 5.0, RX, 1.1, RZ]], [15.5, [-0.7, 1.45, 3.3, RX - 0.2, 1.1, RZ]],
    [17.0, [-2.1, 1.25, 2.9, RX - 0.2, 1.05, RZ]], [20.5, [-1.1, 1.1, 2.45, RX - 0.1, 1.05, RZ]], [22.0, [-0.9, 1.05, 2.2, RX, 1.0, RZ]]];
  const CD = [[22.03, [-1.25, 0.9, 2.7, RX + 0.1, 1.2, RZ]], [24.0, [-0.3, 1.3, 3.0, RX, 1.15, RZ]], [26.67, [-1.7, 1.4, 3.0, RX, 1.1, RZ]]];
  const CE = [[26.67, [0.15, 0.85, 4.3, 0.0, 0.42, 2.4]], [30.0, [-0.05, 0.75, 3.75, 0.0, 0.42, 2.4]]];
  S.cut(5.29); S.cut(9.13); S.cut(22.03); S.cut(26.67);

  S.onFrame((t) => {
    S._t = t; const c = spline(t < 5.29 ? CA : t < 9.13 ? CB : t < 22.03 ? CC : t < 26.67 ? CD : CE, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    S.key.target.position.set(0, 2, 0); S.key.position.set(-5, 11, 12);
    Object.assign(S.key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -3, near: 0.5, far: 40 }); S.key.shadow.camera.updateProjectionMatrix();
    people.forEach((p) => p.update(t));
    guards.forEach((g) => (g.root.position.y = UP));
    // Robin seated, tied
    robin.root.position.y = -0.42; findBone(robin.root, /LeftUpLeg$/).rotateX(1.5); findBone(robin.root, /RightUpLeg$/).rotateX(1.5); findBone(robin.root, /LeftLeg$/).rotateX(-1.5); findBone(robin.root, /RightLeg$/).rotateX(-1.5);
    // hands behind the back (rope between the wrists)
    const tie = (w, arms, back, ri) => { w.root.updateMatrixWorld(true); const hips = findBone(w.root, /Hips$/).getWorldPosition(new THREE.Vector3()); const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(w.root.quaternion); const sd = new THREE.Vector3(1, 0, 0).applyQuaternion(w.root.quaternion);
      arms.forEach((a, k) => reachIK(a, hips.clone().addScaledVector(fw, -back).addScaledVector(sd, k ? -0.05 : 0.05).add(new THREE.Vector3(0, -0.02, 0)), 24)); w.root.updateMatrixWorld(true);
      const m = arms[0].hand.getWorldPosition(new THREE.Vector3()).add(arms[1].hand.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5); binds[ri].position.copy(m); binds[ri].lookAt(m.clone().add(sd)); binds[ri].visible = true; };
    guards.forEach((g, i) => tie(g, g.arms, 0.16, i)); tie(robin, rArms, 0.3, 4);
    // heads: guards flinch at the screams, tilt down to listen, shake on "didn't know"; Robin hangs his head, shakes it on "forgotten"
    guards.forEach((g, i) => { const hb = findBone(g.root, /Head$/); const fl = (t > 3.0 + i * 0.06 && t < 3.6 + i * 0.06) || (t > 11.5 + i * 0.06 && t < 12.1 + i * 0.06) ? Math.sin((t % 1) * 30) * 0.08 : 0;
      hb.rotateX(0.32 * kf([[6.6 + i * 0.15, 0], [7.2 + i * 0.15, 1, "inOut"], [8.9, 1], [9.4, 0.4, "inOut"]], t) + fl); if (t > 9.4 && t < 11.0) hb.rotateY(Math.sin((t - 9.4 - i * 0.1) * 9) * 0.22 * Math.min(1, (11.0 - t) / 0.4)); });
    { const hb = findBone(robin.root, /Head$/); hb.rotateX(0.38 - 0.3 * kf([[2.7, 0], [2.9, 1, "out"], [3.4, 0.2, "inOut"]], t) - 0.25 * kf([[20.6, 0], [21.2, 1, "inOut"], [21.9, 1], [22.3, 0]], t));
      if (t > 17.2 && t < 19.9) hb.rotateY(Math.sin((t - 17.2) * 7.5) * 0.3 * Math.min(1, (19.9 - t) / 0.5)); if (t > 22.35 && t < 22.75) hb.rotateY(-0.25 * Math.sin((t - 22.35) / 0.4 * Math.PI)); }
    // rob1: real pistol grip, barrel on Robin's head; lowered once they believe him
    { rob1.root.updateMatrixWorld(true); const hb1 = findBone(rob1.root, /Head$/); if (t > 18.0 && t < 20.4) hb1.rotateY(-0.5 * Math.sin(clamp((t - 18.0) / 2.4) * Math.PI)); rob1.root.updateMatrixWorld(true);
      const aim = 1 - kf([[20.5, 0], [21.3, 1, "inOut"]], t); const sh = r1R.arm.getWorldPosition(new THREE.Vector3()); const hd = headOf(robin);
      const lowAim = rob1.root.position.clone().add(new THREE.Vector3(0, 0.45, 0)).addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(rob1.root.quaternion), 1.2);
      const aimPt = lowAim.lerp(hd, aim); const dA = aimPt.clone().sub(sh).normalize(); reachIK(r1R, sh.clone().addScaledVector(dA, 0.5), 30);
      let F = handFrame(rob1.root, "Right"); const barrel = aimPt.clone().sub(F.h).normalize(); const up = new THREE.Vector3(0, 1, 0);
      F = orientHand(rob1.root, "Right", up.clone().addScaledVector(barrel, -up.dot(barrel)), barrel); fingerCurl(rob1.root, "Right", 0.95, "x", 1); rob1.root.updateMatrixWorld(true);
      const gm = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(F.a, F.b.clone().negate()), F.a, F.b.clone().negate()); gun.holder.quaternion.setFromRotationMatrix(gm);
      gun.holder.position.copy(fistCentre(F, 1)).sub(new THREE.Vector3(0, 0.06, 0.075).applyQuaternion(gun.holder.quaternion)); gunDir.set(0, 0, -1).applyQuaternion(gun.holder.quaternion); }
    // rob2: collar grab, shoulder, look to rob1, raised fist that stops short
    { const hb2 = findBone(rob2.root, /Head$/); if (t > 17.5 && t < 20.4) hb2.rotateY(0.45 * Math.sin(clamp((t - 17.5) / 2.9) * Math.PI)); rob2.root.updateMatrixWorld(true);
      { const lean = Math.max(kf([[1.9, 0], [2.3, 1, "out"], [4.7, 1], [5.1, 0]], t), kf([[14.1, 0], [14.5, 1, "out"], [16.5, 1], [16.9, 0]], t)); findBone(rob2.root, /Spine1$/).rotateX(0.4 * lean); findBone(rob2.root, /Spine2$/).rotateX(0.2 * lean); rob2.root.updateMatrixWorld(true); }
      const h0 = r2hand(); const wC = kf([[1.9, 0], [2.3, 1, "out"], [4.7, 1], [5.1, 0]], t), wS = kf([[14.1, 0], [14.5, 1, "out"], [16.5, 1], [16.9, 0]], t);
      const wF = kf([[22.1, 0], [22.45, 1, "out"], [23.9, 1], [24.5, 0, "inOut"]], t);
      if (wC > 0) { const shake = t > 2.6 && t < 4.4 ? Math.sin(t * 22) * 0.025 : 0; reachIK(r2R, h0.clone().lerp(collar().add(new THREE.Vector3(shake, 0, 0)), wC), 24); fingerCurl(rob2.root, "Right", 0.9 * wC, "x", 1); }
      else if (wS > 0) { reachIK(r2R, h0.clone().lerp(shoulder(), wS), 24); fingerCurl(rob2.root, "Right", 0.6 * wS, "x", 1); }
      else if (wF > 0) { const fist = headOf(robin).add(new THREE.Vector3(0.16, 0.42, 0.02)); reachIK(r2R, h0.clone().lerp(fist, wF), 24); fingerCurl(rob2.root, "Right", 1.25 * wF, "x", 1); for (const n of ["1", "2", "3"]) { const tb = findBone(rob2.root, new RegExp("RightHandThumb" + n + "$")); if (tb) { tb.rotateZ(window.THZ * wF); tb.rotateX(0.5 * wF); } } } }
    // rings: emitted from the vault, expand through the floor into the guards' room
    rings.forEach(({ r, t0 }) => { const u = (t - t0) / 1.7; const on = u > 0 && u < 1 && t < 13.4; r.visible = on; if (on) { const s2 = 0.3 + 4.2 * u; r.scale.setScalar(s2); r.material.opacity = (1 - u) * (t > 2.73 && t < 4.6 ? 0.9 : 0.55); } });
    lampG.rotation.z = Math.sin(t * 2.6) * 0.12 * kf([[3.0, 0], [3.6, 1], [12.5, 1], [13.5, 0.3]], t) + (t > 22.4 && t < 24 ? Math.sin(t * 5) * 0.1 : 0);
    const flick = (t > 3.2 && t < 4.4) || (t > 22.45 && t < 23.4) ? (Math.sin(t * 47) > 0.2 ? 1 : 0.25) : 1;
    vLight.intensity = 6 * flick; bulb.material.color.setScalar(flick);
    qs.forEach((q, i) => { const hp = new THREE.Vector3(); guards[i].tagAnchor.getWorldPosition(hp); q.position.copy(hp).add(new THREE.Vector3(0, -0.1, 0)); const s2 = popScale(t, 9.6 + i * 0.12, 12.2, 0.4) * 0.22; q.scale.set(Math.max(0.0001, s2), Math.max(0.0001, s2), 1); q.visible = s2 > 0.002; });
    // labels
    { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); const NDC = (x, y) => S.camera.localToWorld(new THREE.Vector3(x * th * S.camera.aspect, y * th, -1));
      let a = null; for (const L of TOP) if (t >= L[0] - 0.01 && t < L[1] + 0.4) a = L; if (a) { topL.set(a[2]); const z = popScale(t, a[0], a[1], 0.35); topL.size(z); topL.sp.visible = z > 0.002; } else topL.sp.visible = false; topL.sp.position.copy(NDC(0, 0.68));
      let b = null; for (const L of BOT) if (t >= L[0] - 0.01 && t < L[1] + 0.4) b = L; if (b) { botL.set(b[2]); const z = popScale(t, b[0], b[1], 0.35); botL.size(z); botL.sp.visible = z > 0.002; } else botL.sp.visible = false; botL.sp.position.copy(NDC(0, -0.74)); }
    // case cards slide in; MURDER is crossed out and falls away
    { const ri = SQ(clamp((t - 26.75) / 0.6)), mi = SQ(clamp((t - 27.2) / 0.6)); cRob.g.position.x = -2.6 + 1.9 * ri + 0.7 * SQ(clamp((t - 29.1) / 0.8)); cRob.g.visible = t > 26.7; const away = kf([[28.9, 0], [29.8, 1, "inOut"]], t);
      cMur.g.position.set(2.5 - 1.85 * mi + away * 0.5, 0, 2.4 - away * 0.6); cMur.tilt.rotation.x = -away * 1.35; cMur.g.visible = t > 27.15;
      xs.forEach((m, i) => (m.scale.x = Math.max(0.0001, SQ(clamp((t - 28.05 - i * 0.3) / 0.3))))); cRob.tilt.rotation.x = -0.1 * Math.sin(clamp((t - 29.4) / 0.5) * Math.PI); }
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
