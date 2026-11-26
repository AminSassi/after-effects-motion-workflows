// Gap 13 part 3 = Chunks 60-62 (14:45-15:30, 45 s).
// 0.0 "asked the supervisor why the gold was outside the safes" | 5.13 "the quantity of gold was larger ... than the safes could hold"
// 11.0 "originally planned to leave quickly" | 15.31 "began pressuring the supervisor and ... Robin" interrogation table
// 20.27 "keys and secret codes" | 25.79 "do you want us to be convinced ... cooperating with the thieves?"
// 30.43 "we cooperated, but under threat" | 34.17 "beating us ... gasoline ... set us on fire" | 40.03 "the investigators' view ... suspicious"
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { makeKey, dynLabel, pinScreen, armChain, reachIK, fingerCurl, drawPortrait, loadPortraits } from "../lib/kit.js";

window.NF = 1125;
const A = "/assets/polyhaven/";
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  await loadPortraits();
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.02; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 12, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const heads = [];
  const head = (txt, tin, tout, light = false, y = 0.66, k = 0.07) => { const d = dynLabel(S, { k, light }); d.set(txt); heads.push({ d, tin, tout, y }); return d; };

  // ---------- A: the boxes don't fit the safes ----------
  // open safe shell (so the boxes inside are visible)
  const SX = -1.2, SZ = -0.3, SW = 1.2, SH = 1.45, SD = 1.0, T = 0.07;
  const shellM = MAT.gloss(), innerM = new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.8 });
  const panel = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(SX + x, y, SZ + z); b.castShadow = true; b.receiveShadow = true; sc.add(b); };
  panel(SW, SH, T, 0, SH / 2, -SD / 2, shellM); panel(T, SH, SD, -SW / 2, SH / 2, 0, shellM); panel(T, SH, SD, SW / 2, SH / 2, 0, shellM);
  panel(SW, T, SD, 0, SH - T / 2, 0, shellM); panel(SW, 0.18, SD, 0, 0.09, 0, shellM);
  panel(SW - 2 * T, SH - 0.25, 0.01, 0, SH / 2 + 0.05, -SD / 2 + T / 2 + 0.006, innerM);
  const hingeG = new THREE.Group(); hingeG.position.set(SX - SW / 2, 0, SZ + SD / 2); sc.add(hingeG);
  const door = new THREE.Mesh(new THREE.BoxGeometry(SW, SH, 0.09), new THREE.MeshPhysicalMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.6, clearcoat: 0.6 })); door.position.set(SW / 2, SH / 2, 0.045); door.castShadow = true; hingeG.add(door);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 48), MAT.chrome()); dial.rotation.x = Math.PI / 2; dial.position.set(SW / 2, SH * 0.58, 0.115); hingeG.add(dial);
  const boxM = new THREE.MeshStandardMaterial({ color: 0xb9a98f, roughness: 0.9 });
  const boxes = [];
  for (let i = 0; i < 40; i++) {
    const inside = i < 8;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.27, 0.42), boxM); b.castShadow = true; b.receiveShadow = true;
    const tx = inside ? SX + ((i % 2) - 0.5) * 0.46 : 0.4 + (i % 5) * 0.45, ty = inside ? 0.18 + 0.135 + Math.floor(i / 2) * 0.28 : 0.135 + Math.floor((i - 8) / 10) * 0.28, tz = inside ? SZ + 0.05 : -0.6 + Math.floor(((i - 8) % 10) / 5) * 0.47;
    b.userData = { tx, ty, tz, t0: inside ? 1.4 + i * 0.32 : 5.3 + (i - 8) * 0.12, inside };
    sc.add(b); boxes.push(b);
  }

  { const wm = new THREE.MeshStandardMaterial({ color: 0xd6d6da, roughness: 0.9 }); const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.2, 2.6), wm); w1.position.set(4.7, 1.1, -2.25); const w2 = w1.clone(); w2.position.z = 1.5; const li = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 1.1), wm); li.position.set(4.7, 1.65, -0.4); for (const w of [w1, w2, li]) { w.castShadow = true; w.receiveShadow = true; sc.add(w); } }
  // ---------- B: interrogation table ----------
  const BX = 9;
  const table = new THREE.Mesh(roundedBox(1.8, 1.0, 0.06, 0.03), MAT.charcoal()); table.rotation.x = -Math.PI / 2; table.position.set(BX, 0.75, 0); table.castShadow = true; table.receiveShadow = true; sc.add(table);
  for (const [x, z] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), MAT.charcoal()); l.position.set(BX + x, 0.375, z); sc.add(l); }
  const lamp = new THREE.Group(); lamp.position.set(BX, 2.95, 0.15); sc.add(lamp);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 8), MAT.gloss()); cord.position.y = -0.5; lamp.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 40, 1, true), MAT.gloss()); shade.material.side = THREE.DoubleSide; shade.position.y = -1.08; lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); bulb.position.y = -1.17; lamp.add(bulb);
  const lampL = new THREE.SpotLight(0xffffff, 0, 4, 0.75, 0.5, 1.5); lampL.position.y = -1.15; lamp.add(lampL); const tgt = new THREE.Object3D(); tgt.position.set(BX, 0.75, 0); sc.add(tgt); lampL.target = tgt; lampL.castShadow = false;
  const card = (x, name, role, holds) => {
    const tex = canvasTex(600, 840, (c) => {
      c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 600, 840); c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = "#f6f6f4"; c.font = "700 40px Montserrat"; c.fillText("BRINK'S-MAT · UNIT 7", 40, 70);
      c.fillStyle = "#d8d8dc"; c.fillRect(40, 140, 520, 330); c.fillStyle = "#1a1a1d"; c.beginPath(); c.ellipse(300, 260, 66, 78, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(170, 470); c.quadraticCurveTo(180, 360, 300, 352); c.quadraticCurveTo(420, 360, 430, 470); c.closePath(); c.fill();
      drawPortrait(c, name); c.fillStyle = "#0a0a0c"; c.font = "700 50px Montserrat"; c.fillText(name, 40, 545); c.fillStyle = "#6a6a70"; c.font = "600 34px Montserrat"; c.fillText(role, 40, 595);
      c.fillStyle = "#8a8a90"; c.font = "700 28px Montserrat"; c.fillText("HELD", 40, 690); c.fillStyle = "#0a0a0c"; c.font = "700 44px Montserrat"; c.fillText(holds, 40, 760);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); m.rotation.x = -Math.PI / 2; m.position.set(BX + x, 0.785, 0.05); m.castShadow = true; sc.add(m); return m;
  };
  const cS = card(-0.25, "MICHAEL SCOUSE", "SUPERVISOR", "KEYS + CODE"), cR = card(0.25, "ROBIN RISELEY", "GUARD", "KEY + CODE");
  const key1 = makeKey(); key1.scale.setScalar(2.2); key1.position.set(BX - 0.5, 0.79, 0.12); key1.rotation.set(0, 0.3, Math.PI / 2); sc.add(key1);
  const key2 = makeKey(); key2.scale.setScalar(2.2); key2.position.set(BX + 0.5, 0.79, 0.12); key2.rotation.set(0, -0.3, Math.PI / 2); sc.add(key2);
  const can = await S.prop(A + "metal_jerrycan/metal_jerrycan_2k.gltf", { size: 0.3, axis: "y", pos: [BX - 0.65, 0.78, -0.25] }); can.holder.rotation.y = 0.5;
  const lighter = await S.prop(A + "vintage_lighter/vintage_lighter_2k.gltf", { size: 0.11, axis: "y", pos: [BX + 0.6, 0.78, -0.2] });
  const mag = await S.prop(A + "magnifying_glass_01/magnifying_glass_01_2k.gltf", { size: 0.3, axis: "y" }); mag.root.rotation.x = -Math.PI / 2;
  const josh = await S.load("/assets/chars/josh2.glb");
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const detA = new Walker(S, leonard, { path: [[0, BX - 0.45, -0.78]], face: [[0, 0.1]] });
  const detB = new Walker(S, leonard, { path: [[0, BX + 0.5, -0.78]], face: [[0, -0.1]] });

  const dA = armChain(detA.root, "Right"), dB = armChain(detB.root, "Left");
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 8), MAT.charcoal()); thread.userData.noSolid = true; thread.userData.allowPop = true; sc.add(thread);
  const pour = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshPhysicalMaterial({ color: 0x3a3a40, roughness: 0.05, metalness: 0.5, clearcoat: 1, polygonOffset: true, polygonOffsetFactor: -3 })); pour.rotation.x = -Math.PI / 2; pour.position.set(BX - 0.3, 0.783, 0.05); pour.userData.noSolid = true; sc.add(pour);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff4de, toneMapped: false })); flame.userData.allowPop = true; flame.userData.noSolid = true; lighter.holder.add(flame); flame.position.set(0, 0.13 / lighter.holder.scale.x, 0);
  const flameL = new THREE.PointLight(0xffe6c0, 0, 1.4, 2); flame.add(flameL);
  const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const CA = [[0.0, [0.9, 2.1, 4.2, -0.4, 0.8, -0.3]], [2.5, [-0.4, 1.6, 2.9, -1.1, 0.8, -0.3]], [5.13, [-2.6, 1.9, 3.4, -0.6, 0.7, -0.4]], [8.5, [0.9, 2.5, 4.5, -0.1, 0.6, -0.4]], [11.0, [2.0, 1.6, 3.4, 1.6, 0.6, -0.4]], [13.4, [3.2, 1.5, 3.2, 3.6, 0.6, -0.4]], [15.31, [3.4, 1.7, 3.6, 4.4, 0.8, -0.4]]];
  const CB = [[15.31, [BX + 1.6, 2.0, 2.6, BX, 1.0, -0.3]], [18.0, [BX - 1.2, 1.7, 2.0, BX - 0.2, 1.0, -0.4]], [20.27, [BX - 0.2, 1.45, 0.95, BX, 0.78, 0.12]], [22.4, [BX + 0.4, 1.4, 1.5, BX, 1.05, -0.4]], [25.0, [BX + 0.9, 1.45, 1.8, BX, 1.2, -0.6]], [25.79, [BX + 1.5, 1.55, 1.9, BX, 1.15, -0.8]], [28.5, [BX + 0.9, 1.5, 1.6, BX + 0.3, 1.2, -0.9]], [30.43, [BX - 1.4, 1.5, 1.8, BX - 0.1, 1.15, -0.7]], [34.17, [BX - 0.75, 1.3, 1.1, BX - 0.45, 0.8, -0.15]], [37.0, [BX + 0.75, 1.25, 1.05, BX + 0.45, 0.8, -0.15]], [40.03, [BX + 0.15, 1.3, 0.9, BX, 0.78, 0.05]], [43.0, [BX - 0.1, 1.15, 0.65, BX, 0.78, 0.0]], [45.0, [BX, 1.7, 1.7, BX, 0.85, -0.1]]];
  S.cut(15.31);
  head("WHY WAS THE GOLD OUTSIDE THE SAFES?", 0.2, 5.0, true);
  head("THERE WAS TOO MUCH OF IT", 5.2, 10.8);
  head("IT WAS DUE TO MOVE OUT QUICKLY", 11.0, 15.1, true);
  head("THE TWO MEN WITH THE KEYS AND CODES", 15.4, 20.2, false, -0.72);
  const q1 = head("“DO YOU WANT US TO BELIEVE YOU WEREN'T HELPING THEM?”", 25.8, 30.2, false, -0.72, 0.058);
  head("“WE COOPERATED — BUT UNDER THREAT.”", 30.45, 34.0, true, -0.72, 0.066);
  head("BEATEN · DOUSED IN GASOLINE · THREATENED WITH FIRE", 34.2, 39.8, false, -0.72, 0.056);
  head("THE INVESTIGATORS STAYED SUSPICIOUS", 40.05, 46, true, -0.72);

  const CAM = [
    [0.0, [0.2, 2.0, 4.4, -0.2, 0.8, -0.3]],
    [5.0, [-0.6, 1.7, 3.6, -0.4, 0.8, -0.3]],
    [8.5, [1.6, 1.6, 3.4, 0.6, 0.7, -0.4]],
    [11.0, [2.5, 1.3, 2.6, 1.2, 0.6, -0.4]],
    [14.8, [1.0, 2.6, 3.4, 0.4, 0.6, -0.4]],
    [16.0, [BX + 0.2, 2.2, 2.2, BX, 0.8, 0.0]],
    [20.0, [BX - 0.1, 1.55, 0.95, BX, 0.78, 0.15]],
    [25.6, [BX + 0.15, 1.5, 0.9, BX, 0.78, 0.15]],
    [27.0, [BX + 0.4, 1.7, 2.3, BX, 1.1, -0.6]],
    [30.2, [BX - 0.5, 1.6, 2.0, BX, 1.0, -0.4]],
    [34.0, [BX + 0.1, 1.35, 1.4, BX, 0.8, -0.1]],
    [39.8, [BX - 0.2, 1.4, 1.35, BX, 0.8, -0.1]],
    [42.0, [BX + 0.1, 1.2, 0.75, BX, 0.78, 0.05]],
    [45.0, [BX - 0.05, 1.15, 0.7, BX, 0.78, 0.05]],
  ];

  S.onFrame((t) => {
    S._t = t; const c = spline(t < 15.31 ? CA : CB, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const dist = S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])), sz = clamp(dist * 0.9, 1, 8);
    S.key.target.position.set(c[3], 0, c[5]); S.key.position.set(c[3] - 0.45 * sz * 2, 0.95 * sz * 2, c[5] + 0.75 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();

    hingeG.rotation.y = -kf([[1.0, 0], [1.8, 1.9, "out"]], t);
    boxes.forEach((b, i) => { const u = b.userData, k = clamp((t - u.t0) / 0.4); const go = u.inside ? 0 : 3.2 * SQ(clamp((t - 11.3 - ((i - 8) % 5) * 0.12) / 2.6));
      b.visible = t > u.t0 - 0.05; b.scale.setScalar(Math.max(0.0001, Math.min(1, (t - u.t0 + 0.05) / 0.08))); b.position.set(u.tx + go, u.ty + (1 - ease.in(k)) * 2.2, u.tz); b.rotation.y = (1 - k) * 0.8; });
    detA.update(t); detB.update(t);
    { detA.root.updateMatrixWorld(true); const p1 = kf([[15.6, 0], [16.2, 1, "out"], [17.4, 1], [17.9, 0]], t), p2 = kf([[17.9, 0], [18.4, 1, "out"], [19.6, 1], [20.1, 0]], t);
      const tgt1 = cS.position.clone().add(new THREE.Vector3(0, 0.03, -0.05)), tgt2 = cR.position.clone().add(new THREE.Vector3(0, 0.03, -0.05)); const w = Math.max(p1, p2);
      if (w > 0) { reachIK(dA, dA.hand.getWorldPosition(new THREE.Vector3()).lerp(p1 > p2 ? tgt1 : tgt2, w), 22); fingerCurl(detA.root, "Right", 0.5 * w, "x", 1); } }
    { detB.root.updateMatrixWorld(true); const j = kf([[25.8, 0], [26.1, 1, "out"], [27.4, 1], [27.9, 0]], t); if (j > 0) reachIK(dB, dB.hand.getWorldPosition(new THREE.Vector3()).lerp(cR.position.clone().add(new THREE.Vector3(-0.02, 0.03, -0.08)), j), 22); }
    { const pb = SQ(clamp((t - 30.6) / 0.6)); if (t > 30.6) { key1.position.x = BX - 0.4 - 0.45 * pb; key1.position.z = 0.12 - 0.5 * pb; key2.position.x = BX + 0.4 + 0.45 * pb; key2.position.z = 0.12 - 0.5 * pb; } }
    { const tp = kf([[36.0, 0], [36.5, 1.1, "out"], [37.6, 1.1], [38.0, 0, "in"]], t); can.holder.rotation.z = -tp; pour.scale.setScalar(Math.max(0.0001, kf([[36.3, 0], [38.2, 0.32, "out"]], t))); pour.visible = t > 36.3; }
    { const fl = t > 38.6 ? 1 : 0; flame.visible = fl > 0; flame.scale.set(1, 2.4 + Math.sin(t * 31) * 0.3, 1); flameL.intensity = fl * (2.5 + Math.sin(t * 27) * 0.5); }
    { const d = clamp((t - 41.3) / 1.0); const a2 = cS.position.clone().add(new THREE.Vector3(0, 0.004, -0.12)), b2 = cR.position.clone().add(new THREE.Vector3(0, 0.004, -0.12)); const e = a2.clone().lerp(b2, d); const mid = a2.clone().lerp(e, 0.5);
      thread.position.copy(mid); thread.scale.set(1, Math.max(0.0001, a2.distanceTo(e)), 1); thread.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.clone().sub(a2).normalize().lengthSq() > 0 ? e.clone().sub(a2).normalize() : new THREE.Vector3(1, 0, 0)); thread.visible = d > 0.01; }
    lamp.rotation.z = Math.sin(t * 1.6) * 0.06 * kf([[15.3, 0], [16.0, 1]], t) + Math.sin(t * 2.1) * 0.08 * kf([[25.7, 0], [26.2, 1], [29.6, 1], [30.4, 0.2]], t);
    lampL.intensity = 30 * kf([[15.2, 0], [15.9, 1]], t);
    cS.scale.setScalar(popScale(t, 15.4, Infinity, 0.4)); cR.scale.setScalar(popScale(t, 16.9, Infinity, 0.4));
    { const k1 = SQ(clamp((t - 20.3) / 0.5)), k2 = SQ(clamp((t - 20.6) / 0.5)); key1.position.set(BX - 0.85 + 0.45 * k1, 0.79, 0.12); key2.position.set(BX + 0.85 - 0.45 * k2, 0.79, 0.12); key1.visible = t > 20.3; key2.visible = t > 20.6; key1.scale.setScalar(2.2 * Math.max(0.0001, Math.min(1, (t - 20.3) / 0.08))); key2.scale.setScalar(2.2 * Math.max(0.0001, Math.min(1, (t - 20.6) / 0.08))); }
    { const kc = SQ(clamp((t - 35.0) / 0.7)), kl = SQ(clamp((t - 37.0) / 0.6)); can.holder.position.set(BX - 1.2 + 0.68 * kc, 0.78, -0.05); lighter.holder.position.set(BX + 1.2 - 0.6 * kl, 0.78, -0.2); can.holder.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 35.0) / 0.1))); lighter.holder.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 37.0) / 0.1))); can.holder.visible = t > 35.0; lighter.holder.visible = t > 37.0; }
    const mk = ease.inOut(clamp((t - 40.1) / 4.2));
    mag.holder.position.set(BX - 0.3 + 0.6 * mk, 0.83 + Math.sin(t * 2) * 0.006, 0.05 + Math.sin(mk * Math.PI) * 0.08); mag.holder.rotation.y = -0.5; mag.holder.visible = popScale(t, 40.0, Infinity, 0.4) > 0.002; mag.holder.scale.setScalar(popScale(t, 40.0, Infinity, 0.4));

    for (const { d, tin, tout, y } of heads) { pinScreen(d.sp, S.camera, 0, y); const s = popScale(t, tin, tout, 0.4); d.size(s); d.sp.visible = s > 0.002; }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
