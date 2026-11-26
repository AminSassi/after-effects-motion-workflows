// 08:28.28-08:44.96 (16.68 s, 417 f) REBUILD replacing hole C + Gap 08. g = VO - 508.28.
// IN: match cut on the previous AI shot (one-point concrete corridor to the vault door) -> push straight through into the vault.
// 0.03 "thieves thought he was" Robin at the dial | 0.87 "stalling them" the dial wavers back and forth
// 2.01 "The gang leader said," the leader steps into the torchlight | 3.21 "We know every banknote" X-ray: the middle safe goes clear,
// banknote bundles inside | 4.55 "and every currency" bundles with £ $ FR DM bands | 6.13 "inside the safes" all three safes reveal stacks
// 7.25 "know you are trained to delay us" quote | 9.39 "cooperate with us or" revolver comes up to Robin's head (line of fire checked)
// 10.71 "you will see nothing but evil" both torches click off -> darkness | 13.15 "Robin kept swearing" light back, he turns, open palms
// 14.57-16.6 "he was not delaying… couldn't remember the codes" the code digits spin and never lock.
import { Stage, THREE, kf, popScale, ease, clamp, MAT, Walker } from "../lib/stage.js";
import { armChain, reachIK, fingerCurl, findBone, dynLabel, makeBanknotes, handFrame, orientHand, fistCentre } from "../lib/kit.js";
import { buildVault, SQ } from "../lib/vaultset.js";

window.NF = 418;
export default async function () {
  for (const w of ["SemiBold", "Bold"]) { const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" }); document.fonts.add(await ff.load()); }
  await document.fonts.load("700 40px 'Courier New'");
  const S = new Stage();
  const V = await buildVault(S, { dim: 0.6 });
  const sc = S.scene;
  V.bars.visible = false;   // the grille stands open
  // cut a real doorway in the vault's entrance wall (x = 5) where the corridor arrives (z 0.3-1.95)
  sc.traverse((o) => { if (o.isMesh && Math.abs(o.position.x - 5.0) < 0.01 && o.geometry.parameters && Math.abs(o.geometry.parameters.depth - 7.2) < 0.01) { o.visible = false; o.userData.allowPop = true;
      const mk = (d, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, V.H, d), o.material); m.position.set(5.0, V.H / 2, z); m.receiveShadow = true; m.castShadow = true; sc.add(m); };
      mk(3.6 + 0.3, -3.6 + (3.6 + 0.3) / 2); mk(3.6 - 1.95, 1.95 + (3.6 - 1.95) / 2);
      const lint = new THREE.Mesh(new THREE.BoxGeometry(0.3, V.H - 2.3, 1.65), o.material); lint.position.set(5.0, 2.3 + (V.H - 2.3) / 2, 1.12); sc.add(lint); } });
  // ---------- the corridor to the vault (matches the previous AI shot: one-point, concrete, strip lights, door at the end) ----------
  const cm = new THREE.MeshStandardMaterial({ color: 0x5c5c62, roughness: 0.92 });
  const CB = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cm); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = true; sc.add(m); return m; };
  CB(9, 2.9, 0.25, 9.5, 1.45, 0.3); CB(9, 2.9, 0.25, 9.5, 1.45, 1.95); CB(9, 0.2, 1.9, 9.5, 2.95, 1.12);
  for (let k = 0; k < 4; k++) { for (const z of [0.45, 1.8]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); l.position.set(6.4 + k * 1.9, 2.1, z); sc.add(l); }
    const pl = new THREE.PointLight(0xffffff, 0.7, 2.6, 1.8); pl.position.set(6.4 + k * 1.9, 2.0, 1.12); sc.add(pl); }
  // ---------- people ----------
  const safe = V.safes[1];
  const RHD = Math.atan2((safe.dial.x - 1.25) - (safe.dial.x - 0.16), (safe.front + 1.3) - (safe.front + 0.42));   // heading toward the leader
  const robin = new Walker(S, V.josh, { path: [[0, safe.dial.x - 0.16, safe.front + 0.42]], face: [[0, Math.PI], [13.2, Math.PI], [13.85, RHD + Math.PI * 2]] });
  const rR = armChain(robin.root, "Right"), rL = armChain(robin.root, "Left");
  const LX = safe.dial.x - 1.25, LZ = safe.front + 1.3;
  const leader = V.robber({ path: [[0, safe.dial.x - 2.4, safe.front + 1.9], [2.0, safe.dial.x - 2.4, safe.front + 1.9], [3.0, LX, LZ, "out"]], face: [[3.05, Math.atan2(safe.dial.x - 0.16 - LX, safe.front + 0.42 - LZ)]] }, V.leonard);
  const lR = armChain(leader.root, "Right");
  const rob2 = V.robber({ path: [[0, safe.dial.x + 1.25, safe.front + 0.55]], face: [[0, -Math.PI / 2 - 0.35]] }, V.josh);
  const tA = V.makeTorch(), tB = V.makeTorch(); for (const tt of [tA, tB]) tt.g.traverse((o) => { o.userData.allowPop = true; });   // torch lens switching on/off is the event
  const gun = await S.prop("/assets/sketchfab/revolver/scene.glb", { size: 0.25, axis: "z" });
  gun.holder.traverse((o) => { o.userData.noSolid = true; if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.3, metalness: 0.85 }); });
  const handR = () => { robin.root.updateMatrixWorld(true); return rR.hand.getWorldPosition(new THREE.Vector3()); };
  const DIAL_GRIP = safe.dial.clone().add(new THREE.Vector3(0.07, -0.02, 0.07));
  S.contact("Robin's hand on the dial", handR, () => DIAL_GRIP, 0.2, 12.9, 0.07);
  const gunDir = new THREE.Vector3();
  const head = () => { robin.root.updateMatrixWorld(true); return findBone(robin.root, /Head$/).getWorldPosition(new THREE.Vector3()); };
  S.check("leader's revolver aims at Robin", () => { const t = S._t; if (t === undefined || t < 9.9 || t > 13.0) return null; const muzzle = gun.holder.position.clone().addScaledVector(gunDir, 0.12).add(new THREE.Vector3(0, 0.08, 0).applyQuaternion(gun.holder.quaternion)); const want = head().sub(muzzle).normalize(); const a = THREE.MathUtils.radToDeg(gunDir.angleTo(want)); return a > 12 ? `barrel ${a.toFixed(0)}° off` : null; }, 0, 17);
  // ---------- X-ray safes + cash ----------
  const xrayMats = [];
  V.safes.forEach((sf) => sf.g.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; xrayMats.push({ m: o.material, sf }); } }));
  const CUR = ["£", "$", "FR", "DM", "¥", "£"];
  const bandTex = (c) => { const cv = document.createElement("canvas"); cv.width = 128; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = "#0a0a0c"; x.fillRect(0, 0, 128, 128); x.fillStyle = "#f4f4f6"; x.font = "700 64px Montserrat"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(c, 64, 70); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const stacks = [];
  V.safes.forEach((sf, si) => { for (let k = 0; k < 6; k++) { const n = makeBanknotes(1.15); const col = k % 2, row = Math.floor(k / 2);
      n.position.set(sf.cx - 0.17 + col * 0.34, 0.35 + 0.12 + row * 0.27, sf.front - 0.5); sc.add(n);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.07), new THREE.MeshBasicMaterial({ map: bandTex(CUR[(k + si * 2) % CUR.length]), toneMapped: false })); tag.position.set(0, 0.11, 0.075); n.add(tag);
      n.traverse((o) => { o.userData.noSolid = true; }); stacks.push({ n, si, k }); } });
  // ---------- words ----------
  const q = (light) => dynLabel(S, { k: 0.07, light, size: 84 });
  const QL = [[q(false), "“WE KNOW EVERY BANKNOTE", 3.21, 4.4, 7.0, 0.7], [q(false), "AND EVERY CURRENCY", 4.55, 5.5, 7.0, 0.46], [q(false), "INSIDE THE SAFES.", 6.13, 6.9, 7.0, 0.22],
    [q(true), "WE KNOW YOU ARE TRAINED", 7.25, 8.0, 9.1, 0.7], [q(true), "TO DELAY US.", 8.17, 8.8, 9.1, 0.46],
    [q(false), "COOPERATE — OR YOU WILL SEE", 9.39, 10.6, 12.8, 0.7], [q(false), "NOTHING BUT EVIL.”", 10.71, 11.6, 12.8, 0.46],
    [q(true), "“I'M NOT DELAYING YOU.", 13.2, 14.4, 15.4, 0.7], [q(true), "I CAN'T REMEMBER THE CODES.”", 15.6, 16.6, 16.68, 0.46]];
  const codeL = dynLabel(S, { k: 0.095, light: false, size: 96 });
  const tagL = S.label(["THE GANG LEADER"], { scale: 1 }); tagL.material.depthTest = false; tagL.material.sizeAttenuation = false; tagL.renderOrder = 10; S.overlay.add(tagL);
  const tagR = S.label(["ROBIN RISELEY", "GUARD"], { scale: 1, bg: "#F4F4F6", fg: "#0A0A0C", sub: "#6a6a70" }); tagR.material.depthTest = false; tagR.material.sizeAttenuation = false; tagR.renderOrder = 10; S.overlay.add(tagR);
  const shade = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x000000, transparent: true, depthTest: false, sizeAttenuation: false })); shade.renderOrder = 5; shade.scale.set(4, 4, 1); shade.userData.allowPop = true; S.overlay.add(shade);
  const NDC = (x, y) => new THREE.Vector3(x, y, 0.1).unproject(S.camera);
  S.cut(1.05); S.cut(3.21); S.cut(7.25); S.cut(13.15);

  // ---------- camera (each shot follows its event; always moving) ----------
  const hemis = []; sc.traverse((o) => { if (o.isHemisphereLight) { o.userData.base = o.intensity; hemis.push(o); } });
  const look = (pos, tg) => { S.camera.position.copy(pos); S.camera.lookAt(tg); };
  const shot = (t) => {
    if (t < 1.05) { const k = SQ(clamp(t / 1.05)); return [new THREE.Vector3(12.8 - 7.2 * k, 1.55, 1.12), new THREE.Vector3(-3, 1.2 - 0.15 * k, 1.12 - 1.8 * SQ(clamp((t - 0.7) / 0.35)))]; }              // corridor push (match cut IN)
    if (t < 3.21) { const k = SQ(clamp((t - 1.05) / 2.1)); return [new THREE.Vector3(safe.dial.x + 0.55 - 0.3 * k, 1.75, safe.front + 2.1 - 0.45 * k), safe.dial.clone().add(new THREE.Vector3(-0.3 - 0.35 * k, 0.2, 0.2))]; }   // in on Robin at the dial, leader enters
    if (t < 7.25) { const k = SQ(clamp((t - 3.21) / 4)); return [new THREE.Vector3(safe.cx + 3.2 * Math.sin(0.5 - 0.85 * k), 1.75, safe.front + 3.2 * Math.cos(0.5 - 0.85 * k)), new THREE.Vector3(safe.cx - 0.2 * k, 0.9, safe.front - 0.5)]; }   // orbit the X-rayed safes
    if (t < 13.15) { const k = SQ(clamp((t - 7.25) / 5.9)); leader.root.updateMatrixWorld(true); const h = head(), lh = findBone(leader.root, /Head$/).getWorldPosition(new THREE.Vector3()); const M = h.clone().lerp(lh, 0.5).add(new THREE.Vector3(0, -0.15, 0)); const ax = lh.clone().sub(h).setY(0).normalize(); const perp = new THREE.Vector3(-ax.z, 0, ax.x); if (perp.z < 0) perp.negate(); return [M.clone().addScaledVector(perp, 2.4 - 0.5 * k).addScaledVector(ax, 0.3 * k).add(new THREE.Vector3(0, 0.2, 0)), M]; }   // over the leader's shoulder: gun, Robin
    const k = SQ(clamp((t - 13.15) / 3.5)); const h = head(); const d = new THREE.Vector3(Math.sin(RHD), 0, Math.cos(RHD)); const side = new THREE.Vector3(d.z, 0, -d.x); return [h.clone().addScaledVector(d, 1.9 - 0.5 * k).addScaledVector(side, 0.55).add(new THREE.Vector3(0, 0.05, 0)), h.clone().add(new THREE.Vector3(0, -0.2, 0))];   // Robin swears, digits spin
  };
  const inFrame = (sp) => { const v = sp.position.clone().project(S.camera); const P = S.camera.projectionMatrix.elements; const hw = sp.scale.x * P[0] / 2, h = sp.scale.y * P[5]; v.x = clamp(v.x, -0.95 + hw, 0.95 - hw); v.y = clamp(v.y, -0.9, 0.9 - h); sp.position.copy(v.unproject(S.camera)); };
  S.onFrame((t) => {
    S._t = t;
    robin.update(t); leader.update(t); rob2.update(t);
    const [cp, ct] = shot(t); look(cp, ct); S.camera.near = 0.02; S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld();
    const sz = 4; S.key.target.position.copy(ct); S.key.position.copy(ct).add(new THREE.Vector3(-3, 7, 5)); Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.1, far: 30 }); S.key.shadow.camera.updateProjectionMatrix();
    const dark = kf([[10.71, 0], [10.85, 1], [12.95, 1], [13.15, 0]], t);
    shade.position.copy(new THREE.Vector3(0, 0, 0.1).unproject(S.camera)); shade.material.opacity = 0.82 * dark; shade.visible = dark > 0.01;   // torches out: the room drops to near-black (text stays on top)
    S.key.intensity = 1.4 * (1 - 0.92 * dark); for (const hl of hemis) hl.intensity = hl.userData.base * (1 - 0.85 * dark);
    // Robin: dial hand (wavers), then turns and opens his palms
    const plead = kf([[13.35, 0], [13.95, 1, "out"]], t);
    if (plead < 1) { reachIK(rR, handR().lerp(DIAL_GRIP, 1 - plead), 20); fingerCurl(robin.root, "Right", 0.75 * (1 - plead), "x", 1); if (plead > 0) { fingerCurl(robin.root, "Right", 0.12 * plead, "x", 1); fingerCurl(robin.root, "Left", 0.12 * plead, "x", 1); } }
    if (plead > 0) { robin.root.updateMatrixWorld(true); const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(robin.root.quaternion), sd = new THREE.Vector3(1, 0, 0).applyQuaternion(robin.root.quaternion); const ch = findBone(robin.root, /Spine2$/).getWorldPosition(new THREE.Vector3());
      for (const [c, sg] of [[rR, -1], [rL, 1]]) { const tg = ch.clone().addScaledVector(fw, 0.34).addScaledVector(sd, 0.26 * sg).add(new THREE.Vector3(0, 0.2, 0)); reachIK(c, c.hand.getWorldPosition(new THREE.Vector3()).lerp(tg, plead), 18); } }
    safe.dialMesh.rotation.y = kf([[0, 0.3], [0.5, 1.2, "inOut"], [0.9, 1.2], [1.3, 0.4, "inOut"], [1.6, 0.4], [2.1, 1.0, "inOut"], [2.5, 0.7, "inOut"]], t) + (t > 2.5 ? Math.sin((t - 2.5) * 2.2) * 0.25 : 0);
    // leader: torch on Robin; revolver comes up on "cooperate"
    const aim = kf([[9.39, 0], [9.9, 1, "out"]], t);
    leader.root.updateMatrixWorld(true);
    const sh = lR.arm.getWorldPosition(new THREE.Vector3()); const hd = head();
    // real pistol grip: straight arm toward the aim point, hand turned so the knuckle line stands up and the knuckles face the target,
    // fist closed round the grip; the barrel direction is read back from the gun itself for the audit
    const lowAim = leader.root.position.clone().add(new THREE.Vector3(0, 0.55, 0)).addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(leader.root.quaternion), 1.3);
    const aimPt = lowAim.lerp(hd, aim);
    const dA = aimPt.clone().sub(sh).normalize(); reachIK(lR, sh.clone().addScaledVector(dA, 0.5), 30);
    let F = handFrame(leader.root, "Right"); const barrel = aimPt.clone().sub(F.h).normalize(); const up = new THREE.Vector3(0, 1, 0);
    F = orientHand(leader.root, "Right", up.clone().addScaledVector(barrel, -up.dot(barrel)), barrel);
    fingerCurl(leader.root, "Right", 0.95, "x", 1); leader.root.updateMatrixWorld(true);
    const gm = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(F.a, F.b.clone().negate()), F.a, F.b.clone().negate());
    gun.holder.quaternion.setFromRotationMatrix(gm);
    gun.holder.position.copy(fistCentre(F, 1)).sub(new THREE.Vector3(0, 0.06, 0.075).applyQuaternion(gun.holder.quaternion));
    gunDir.set(0, 0, -1).applyQuaternion(gun.holder.quaternion);
    gun.holder.visible = t > 2.0;
    V.holdTorch(leader, tA, "Left", hd.clone().add(new THREE.Vector3(0, -0.2, 0))); V.holdTorch(rob2, tB, "Right", safe.dial.clone());
    const torchOn = 0.5 * (1 - dark) * (t < 3.21 || t > 7.0 ? 1 : 0.6); tA.set(torchOn * (t > 2.0 ? 1 : 0)); tB.set(torchOn);
    // X-ray reveal
    const xr = (si) => si === 1 ? kf([[3.3, 0], [3.9, 1, "inOut"], [6.7, 1], [7.2, 0, "inOut"]], t) : kf([[5.6, 0], [6.13, 1, "inOut"], [6.7, 1], [7.2, 0, "inOut"]], t);
    for (const { m, sf } of xrayMats) { const k = xr(V.safes.indexOf(sf)); m.opacity = 1 - 0.88 * k; m.depthWrite = k < 0.5; }
    for (const { n, si, k } of stacks) { const tin = si === 1 ? (k < 2 ? 3.5 : k < 4 ? 4.6 : 5.2) + (k % 2) * 0.12 : 5.8 + k * 0.06; const s = popScale(t, tin, 6.95, 0.35); n.scale.setScalar(Math.max(0.0001, s)); n.visible = s > 0.002; }
    // words
    for (const [lb, txt, t0, t1, tout, y] of QL) { const n = Math.max(1, Math.ceil(clamp((t - t0) / Math.max(0.01, t1 - t0)) * txt.length)); lb.set(txt.slice(0, n));
      const on = t >= t0 && t < tout + 0.25; const pop = ease.out(clamp((t - t0) / 0.18)), fade = 1 - clamp((t - tout) / 0.25);
      lb.sp.position.copy(NDC(0, y)); lb.size(on ? 0.85 + 0.15 * pop : 0.0001); lb.sp.material.opacity = on ? pop * fade : 0; lb.sp.visible = on && lb.sp.material.opacity > 0.01; }
    // code digits that never lock (14.57 -)
    const cOn = t > 14.5; if (cOn) { const r = (i) => { const ph = ((t - 14.5 + i * 0.27) % 0.9) / 0.9; const step = ph < 0.4 ? Math.floor(t * 16) : Math.floor((t - ph * 0.9 + 0.5) * 3); const x = Math.sin(step * 12.9898 + i * 78.233) * 43758.5; return Math.floor((x - Math.floor(x)) * 100); }; const d = (i) => String(r(i)).padStart(2, "0"); codeL.set(`${d(1)} — ${d(2)} — ${d(3)}`); }
    const cs = cOn ? ease.out(clamp((t - 14.5) / 0.2)) : 0; codeL.sp.position.copy(NDC(0, -0.78)); codeL.size(Math.max(0.0001, cs)); codeL.sp.visible = cs > 0.01;
    // name tags
    const lt = popScale(t, 2.55, 3.15, 0.4); tagL.position.copy(leader.tagAnchor.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, 0.12, 0)); tagL.scale.set((tagL.userData.base[0] / tagL.userData.base[1]) * 0.05 * lt, 0.05 * lt, 1); tagL.visible = lt > 0.002; inFrame(tagL);
    const rt = popScale(t, 1.3, 2.3, 0.4); tagR.position.copy(robin.tagAnchor.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, 0.12, 0)); tagR.scale.set((tagR.userData.base[0] / tagR.userData.base[1]) * 0.05 * rt, 0.05 * rt, 1); tagR.visible = rt > 0.002; inFrame(tagR);
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
