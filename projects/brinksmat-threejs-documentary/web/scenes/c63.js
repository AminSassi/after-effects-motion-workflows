// Gap 13 part 4 = Chunks 63-66 (15:30-16:30, 60 s).
// 0.59 "thieves knew a lot of information about the warehouse and even personal info" | 6.05 "suspected one of the guards had a connection"
// 10.89 "how could they have known all this information?" | 13.95 "thieves were actually targeting the safes" | 20.79 "the real loot was inside"
// 24.41 "no knowledge of the gold at all" | 28.15 "if the thieves had managed to reach the three safes ... not even noticed the gold"
// 35.51 "What made them notice the gold ... couldn't open the safes" | 43.03 "Robin forgetting the secret codes ... best thing for the thieves"
// 49.05 "biggest suspicion was on supervisor Michael Scouse" | 55.55 "warehouse and its systems" | 58.0 "only person with access to alarm systems"
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox } from "../lib/stage.js";
import { makeSafe, makeGoldBar, makeBanknotes, dynLabel, pinScreen, drawPortrait, loadPortraits } from "../lib/kit.js";

window.NF = 1500;
const A = "/assets/polyhaven/";
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function idCard(name, role, dark = false) {
  return canvasTex(600, 840, (c) => {
    c.fillStyle = dark ? "#16161a" : "#f6f6f4"; c.fillRect(0, 0, 600, 840);
    c.fillStyle = dark ? "#f6f6f4" : "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = dark ? "#0a0a0c" : "#f6f6f4"; c.font = "700 40px Montserrat"; c.fillText(dark ? "UNKNOWN" : "BRINK'S-MAT · UNIT 7", 40, 70);
    c.fillStyle = dark ? "#2a2a30" : "#d8d8dc"; c.fillRect(40, 140, 520, 330); c.fillStyle = dark ? "#f6f6f4" : "#1a1a1d"; c.beginPath(); c.ellipse(300, 260, 66, 78, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(170, 470); c.quadraticCurveTo(180, 360, 300, 352); c.quadraticCurveTo(420, 360, 430, 470); c.closePath(); c.fill();
    drawPortrait(c, name); c.fillStyle = dark ? "#f6f6f4" : "#0a0a0c"; c.font = "700 46px Montserrat"; c.fillText(name, 40, 545); c.fillStyle = "#8a8a90"; c.font = "600 34px Montserrat"; c.fillText(role, 40, 595);
  });
}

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
  const head = (txt, tin, tout, light = false, y = 0.66, k = 0.072) => { const d = dynLabel(S, { k, light }); d.set(txt); heads.push({ d, tin, tout, y }); return d; };
  const standCard = (tex, x, z, w = 0.4) => { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); m.position.y = w * 0.7 + 0.03; m.castShadow = true; g.add(m); const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.03, 0.1), MAT.gloss()); base.position.y = 0.015; g.add(base); return g; };

  // ---------- A: who told them? ----------
  const plan = canvasTex(800, 560, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 800, 560); c.strokeStyle = "#0a0a0c"; c.lineWidth = 8; c.strokeRect(60, 80, 680, 420); c.lineWidth = 4; c.beginPath(); c.moveTo(400, 80); c.lineTo(400, 300); c.moveTo(60, 300); c.lineTo(740, 300); c.stroke(); c.fillStyle = "#0a0a0c"; c.font = "700 34px Montserrat"; c.fillText("UNIT 7 · PLAN", 60, 55); c.font = "600 28px Montserrat"; c.fillText("VAULT", 120, 200); c.fillText("GUARDS' ROOM", 450, 200); c.fillText("LOADING BAY", 280, 420); });
  const planM = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), new THREE.MeshStandardMaterial({ map: plan, roughness: 0.85 })); planM.rotation.x = -Math.PI / 2; planM.position.set(-0.8, 0.003, 0.9); planM.castShadow = true; sc.add(planM);
  const persTex = canvasTex(600, 760, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 600, 760); c.fillStyle = "#0a0a0c"; c.font = "700 36px Montserrat"; c.fillText("PERSONAL DETAILS", 40, 70); c.fillStyle = "#6a6a70"; c.font = "700 26px Montserrat"; ["NAME", "ADDRESS", "WIFE", "FATHER"].forEach((f, i) => { c.fillText(f, 40, 160 + i * 130); c.fillStyle = "#0a0a0c"; c.fillRect(40, 180 + i * 130, 460, 28); c.fillStyle = "#6a6a70"; }); });
  const persM = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.76), new THREE.MeshStandardMaterial({ map: persTex, roughness: 0.85 })); persM.rotation.x = -Math.PI / 2; persM.rotation.z = -0.15; persM.position.set(0.5, 0.004, 0.95); persM.castShadow = true; sc.add(persM);
  const gang = standCard(idCard("THE GANG", "WHO TOLD THEM?", true), 0, -1.9, 0.5);
  const NAMES = [["MICHAEL SCOUSE", "SUPERVISOR"], ["ROBIN RISELEY", "GUARD"], ["RICHARD HOLLIDAY", "GUARD"], ["PETER BENTLEY", "GUARD"], ["RON CLARKE", "GUARD"]];
  const cards = NAMES.map(([n, r], i) => standCard(idCard(n, r), (i - 2) * 0.62, -0.35));
  const threads = cards.map((c) => { const g = new THREE.Group(); g.position.set(0, 0.5, -1.85); sc.add(g); const to = new THREE.Vector3(c.position.x, 0.45, -0.37); g.lookAt(to); const L = g.position.distanceTo(to); const geo = new THREE.CylinderGeometry(0.004, 0.004, 1, 6); geo.rotateX(Math.PI / 2); geo.translate(0, 0, 0.5); const m = new THREE.Mesh(geo, MAT.gloss()); m.scale.set(1, 1, 0.0001); g.add(m); return { m, L }; });

  // ---------- B: two timelines ----------
  const BX = 9;
  const safes = [-0.5, 0, 0.5].map((x) => { const s = makeSafe(0.42); s.position.set(BX + x - 1.6, 0, 0); sc.add(s); return s; });
  const pallet = new THREE.Group(); pallet.position.set(BX + 1.7, 0, 0.9); sc.add(pallet);
  const boxM = new THREE.MeshStandardMaterial({ color: 0xb9a98f, roughness: 0.9 });
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.3), boxM); b.position.set((i % 3 - 1) * 0.32, 0.1 + Math.floor(i / 3) * 0.21, 0); b.castShadow = true; pallet.add(b); }
  const goldTop = new THREE.Group(); for (let k = 0; k < 4; k++) { const g = makeGoldBar(0.5); g.position.set((k - 1.5) * 0.12, 0.43, 0); goldTop.add(g); } pallet.add(goldTop);
  const cash = makeBanknotes(1.0); cash.position.set(BX + 1.7, 0, -1.0); sc.add(cash);
  const path = (pts, dashed) => { const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(BX + x, 0.01, z))); const segs = []; for (let i = 0; i < 40; i++) { const a = curve.getPointAt(i / 40), b = curve.getPointAt((i + (dashed ? 0.5 : 0.95)) / 40); const m = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b), 0.012, 0.05), dashed ? new THREE.MeshStandardMaterial({ color: 0xa0a0a6, roughness: 0.6 }) : MAT.gloss()); m.position.copy(a).lerp(b, 0.5); m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); sc.add(m); segs.push({ m, u: i / 40 }); } const tok = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 32), dashed ? new THREE.MeshStandardMaterial({ color: 0xa0a0a6 }) : MAT.gloss()); tok.castShadow = true; sc.add(tok); return { curve, segs, tok }; };
  const markPop = (P) => { P.segs.forEach(({ m }) => { m.userData.allowPop = true; }); P.tok.userData.allowPop = true; return P; };
  const planned = markPop(path([[-1.6, -0.35], [-0.4, -0.9], [0.9, -1.1], [1.6, -1.0]], true));
  const real = markPop(path([[-1.6, 0.35], [-0.6, 0.9], [0.6, 1.05], [1.4, 0.95]], false));

  // ---------- C: the supervisor ----------
  const CX = 18;
  const scouse = standCard(idCard("MICHAEL SCOUSE", "SUPERVISOR"), CX, 0, 0.7);
  const spot = new THREE.SpotLight(0xffffff, 0, 6, 0.4, 0.6, 1.2); spot.position.set(CX, 3.2, 1.2); spot.target = scouse; sc.add(spot);
  const mag = await S.prop(A + "magnifying_glass_01/magnifying_glass_01_2k.gltf", { size: 0.45, axis: "y" });
  const icons = [];
  const bldg = new THREE.Mesh(roundedBox(0.4, 0.3, 0.3, 0.03), MAT.gloss()); icons.push(bldg);
  const keyI = new THREE.Group(); { const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 12, 32), MAT.chrome()); r.position.x = -0.12; keyI.add(r); const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.03), MAT.chrome()); b.position.x = 0.05; keyI.add(b); const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 0.03), MAT.chrome()); t1.position.set(0.12, -0.04, 0); keyI.add(t1); } icons.push(keyI);
  const bell = new THREE.Group(); { const d = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), MAT.chrome()); d.material.side = THREE.DoubleSide; bell.add(d); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 32), MAT.gloss()); bell.add(base); const cl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), MAT.gloss()); cl.position.y = -0.04; bell.add(cl); } icons.push(bell);
  icons.forEach((o, i) => { o.position.set(CX - 0.6 + i * 0.6, 1.25, 0.25); o.scale.multiplyScalar(1.3); o.traverse((m) => { if (m.isMesh) m.castShadow = true; }); sc.add(o); });

  const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const bm = new THREE.MeshBasicMaterial({ color: 0x0a0a0c, transparent: true, toneMapped: false, side: THREE.DoubleSide });
  const brk = []; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.03), bm), v = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.22), bm); h.position.set(-sx * 0.095, 0, 0); v.position.set(0, -sy * 0.095, 0); g.add(h, v); g.userData = { sx, sy }; g.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; }); sc.add(g); brk.push(g); }
  const sMats = []; safes.forEach((sf) => sf.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; sMats.push(o.material); } }));
  const inCash = safes.map((sf) => { const n = makeBanknotes(0.55); n.position.set(sf.position.x, 0.08, sf.position.z - 0.02); n.visible = false; sc.add(n); return n; });
  const codeTex = (() => { const c = document.createElement("canvas"); c.width = 600; c.height = 400; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { x: c.getContext("2d") }; return t; })();
  const drawCode = (t) => { const x = codeTex.userData.x; x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 600, 400); x.fillStyle = "#0a0a0c"; x.font = "700 44px Montserrat"; x.fillText("ROBIN RISELEY · CODE", 40, 80); x.fillRect(40, 100, 520, 5);
    x.font = "700 120px 'Courier New'"; const lost = clamp((t - 44.6) / 1.4); const dig = [0, 1, 2].map((i) => (lost > (i + 1) / 3 ? "?" : String(Math.floor(Math.abs(Math.sin(Math.floor(t * 12) * 7.1 + i * 3.3)) * 10)))); x.fillText(dig.join(" "), 90, 280); codeTex.needsUpdate = true; };
  const codeCard = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshStandardMaterial({ map: codeTex, roughness: 0.8 })); codeCard.position.set(BX + 1.7, 0.85, 1.75); codeCard.rotation.y = -0.2; codeCard.castShadow = true; codeCard.userData.allowPop = true; sc.add(codeCard);
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.53, 64), new THREE.MeshBasicMaterial({ color: 0x0a0a0c, transparent: true, toneMapped: false, side: THREE.DoubleSide })); pulse.position.set(CX, 0.5, 0.02); pulse.userData.allowPop = true; pulse.userData.noSolid = true; sc.add(pulse);
  const sweep = new THREE.SpotLight(0xffffff, 0, 5, 0.18, 0.5, 1); sweep.position.set(0, 2.6, 0.9); sc.add(sweep); sc.add(sweep.target);
  const CA = [[0.0, [-0.2, 2.3, 2.6, -0.7, 0.0, 0.9]], [3.0, [-1.0, 1.2, 1.7, -0.6, 0.0, 0.9]], [4.6, [0.9, 1.15, 1.75, 0.45, 0.0, 0.95]], [6.05, [-1.6, 1.3, 2.2, -0.6, 0.45, -0.4]], [8.5, [1.4, 1.2, 1.9, 0.6, 0.45, -0.4]], [10.89, [0.2, 1.8, 3.2, 0.0, 0.45, -1.0]], [13.95, [-0.6, 2.1, 3.6, 0.0, 0.5, -1.1]]];
  const CB = [[13.95, [BX - 0.4, 1.1, 1.9, BX - 1.6, 0.25, 0.0]], [17.0, [BX - 2.6, 1.0, 1.5, BX - 1.6, 0.25, 0.0]], [20.79, [BX - 1.3, 0.75, 1.2, BX - 1.6, 0.2, 0.0]], [24.41, [BX + 0.6, 1.0, 2.0, BX + 1.6, 0.3, 0.9]], [28.15, [BX - 1.0, 2.8, 3.2, BX - 0.2, 0.0, -0.4]], [31.5, [BX + 1.2, 2.4, 2.6, BX + 0.9, 0.0, -0.8]], [35.51, [BX - 1.2, 2.6, 3.4, BX - 0.4, 0.0, 0.5]], [39.0, [BX + 0.8, 2.2, 3.1, BX + 0.9, 0.0, 0.8]], [43.03, [BX + 1.4, 1.2, 2.9, BX + 1.7, 0.75, 1.6]], [49.05, [BX + 1.6, 1.05, 2.45, BX + 1.7, 0.8, 1.7]]];
  const CC = [[49.05, [CX + 1.2, 1.4, 2.8, CX, 0.75, 0.0]], [52.0, [CX - 0.8, 1.05, 1.8, CX, 0.75, 0.0]], [55.55, [CX + 0.3, 1.6, 3.0, CX, 1.0, 0.0]], [58.0, [CX + 0.9, 1.4, 2.4, CX + 0.4, 1.2, 0.2]], [60.0, [CX + 0.6, 1.3, 2.0, CX + 0.6, 1.25, 0.2]]];
  S.cut(13.95); S.cut(49.05);
  head("THEY KNEW THE WAREHOUSE — AND THE GUARDS", 0.6, 5.9, true);
  head("ONE OF THE GUARDS MUST BE CONNECTED", 6.05, 10.7);
  head("HOW ELSE COULD THEY KNOW?", 10.9, 13.8, true, 0.62, 0.07);
  head("THE TARGET WAS THE SAFES", 13.95, 20.6);
  head("THEY THOUGHT THE LOOT WAS INSIDE", 20.8, 24.3, true);
  head("THEY DIDN'T KNOW ABOUT THE GOLD", 24.4, 28.0);
  const tagP = dynLabel(S, { k: 0.042, light: true }); tagP.set("IF THE SAFES HAD OPENED"); tagP.sp.position.set(BX + 0.2, 0.25, -1.25);
  const tagR = dynLabel(S, { k: 0.042, light: false }); tagR.set("WHAT ACTUALLY HAPPENED"); tagR.sp.position.set(BX + 0.0, 0.25, 1.35);
  head("THE SAFES WOULDN'T OPEN — SO THEY LOOKED AROUND", 35.5, 42.9, true, 0.66, 0.058);
  head("ROBIN'S FORGOTTEN CODES HELPED THE THIEVES", 43.0, 48.9);
  head("SUSPECT NO. 1: THE SUPERVISOR", 49.05, 55.4, true, 0.62, 0.065);
  head("HE KNEW THE WAREHOUSE AND ITS SYSTEMS", 55.55, 61);

  const CAM = [
    [0.0, [-0.5, 1.5, 2.3, -0.6, 0.0, 0.9]],
    [3.4, [-0.4, 1.4, 2.1, -0.4, 0.0, 0.9]],
    [5.2, [0.35, 1.25, 2.0, 0.4, 0.0, 0.95]],
    [6.0, [0.0, 1.5, 2.6, 0.0, 0.4, -0.6]],
    [10.6, [0.4, 1.0, 1.6, 0.0, 0.5, -1.0]],
    [13.8, [-0.4, 1.3, 2.4, 0.0, 0.5, -1.2]],
    [15.0, [BX - 1.6, 1.1, 1.6, BX - 1.6, 0.25, 0.0]],
    [20.6, [BX - 1.4, 0.9, 1.4, BX - 1.6, 0.25, 0.0]],
    [24.0, [BX - 1.2, 1.0, 1.6, BX - 1.5, 0.25, 0.0]],
    [25.4, [BX + 1.0, 1.2, 2.6, BX + 1.7, 0.3, 0.9]],
    [28.0, [BX + 0.3, 5.4, 4.6, BX, 0.0, 0.0]],
    [35.4, [BX - 0.2, 5.8, 4.4, BX, 0.0, 0.0]],
    [42.8, [BX + 1.4, 1.6, 3.0, BX + 1.4, 0.3, 0.9]],
    [48.9, [BX + 1.2, 1.2, 2.3, BX + 1.6, 0.4, 0.9]],
    [50.0, [CX + 0.1, 1.2, 2.6, CX, 0.75, 0.0]],
    [55.4, [CX - 0.15, 1.0, 1.7, CX, 0.75, 0.0]],
    [60.0, [CX + 0.0, 1.4, 3.6, CX, 0.95, 0.0]],
  ];

  S.onFrame((t) => {
    S._t = t; const c = spline(t < 13.95 ? CA : t < 49.05 ? CB : CC, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const dist = S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])), sz = clamp(dist * 0.9, 1, 8);
    S.key.target.position.set(c[3], 0, c[5]); S.key.position.set(c[3] - 0.45 * sz * 2, 0.95 * sz * 2, c[5] + 0.75 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();

    planM.scale.setScalar(popScale(t, 0.6, Infinity, 0.4)); persM.scale.setScalar(popScale(t, 3.6, Infinity, 0.4));
    gang.scale.setScalar(popScale(t, 6.1, Infinity, 0.45));
    cards.forEach((g, i) => g.scale.setScalar(popScale(t, 6.4 + i * 0.15, Infinity, 0.4)));
    // threads swing from the gang to each guard in turn, never settling
    threads.forEach(({ m, L }, i) => { const on = clamp((t - (7.6 + i * 0.6)) / 0.4); const flick = t > 10.9 ? 0.55 + 0.45 * Math.sin(t * 4 + i * 1.7) : 1; m.scale.z = Math.max(0.0001, L * on * (t > 10.9 ? flick : 1)); });
    safes.forEach((s, i) => { s.scale.setScalar(popScale(t, 13.9 + i * 0.15, Infinity, 0.45)); s.userData.dial.rotation.y = t * (0.6 + i * 0.2); });
    cash.visible = false;
    pallet.scale.setScalar(popScale(t, 24.4, Infinity, 0.45)); goldTop.visible = t > 24.4;
    // planned path (grey): safes open -> cash, gold never touched
    planned.segs.forEach(({ m, u }) => (m.visible = t > 28.2 + u * 1.6));
    real.segs.forEach(({ m, u }) => (m.visible = t > 35.6 + u * 1.6));
    const pu = clamp((t - 29.0) / 3.5), ru = clamp((t - 36.4) / 3.5);
    planned.tok.position.copy(planned.curve.getPointAt(pu)).setY(0.035); planned.tok.visible = t > 28.9;
    real.tok.position.copy(real.curve.getPointAt(ru)).setY(0.035); real.tok.visible = t > 36.3;
    cash.position.set(BX + 1.7, 0, -1.0); cash.visible = t > 31.8; cash.scale.setScalar(popScale(t, 31.8, Infinity, 0.4));
    { pinScreen(tagP.sp, S.camera, -0.42, -0.72); pinScreen(tagR.sp, S.camera, 0.42, -0.72); const a = popScale(t, 28.3, 35.4, 0.4), b = popScale(t, 35.7, 40.9, 0.4); tagP.size(a); tagP.sp.visible = a > 0.002; tagR.size(b); tagR.sp.visible = b > 0.002; }
    goldTop.children.forEach((g, k) => (g.position.y = 0.43 + Math.max(0, Math.sin((t - 43.0) * 3 + k)) * 0.04 * (t > 43 && t < 49 ? 1 : 0)));
    scouse.scale.setScalar(popScale(t, 49.1, Infinity, 0.5));
    spot.intensity = 40 * kf([[49.1, 0], [49.8, 1]], t);
    const mk = ease.inOut(clamp((t - 50.4) / 4.6));
    mag.holder.position.set(CX - 0.25 + 0.5 * mk, 0.42 + Math.sin(mk * Math.PI) * 0.14, 0.3); mag.holder.rotation.set(0, 0, 0.5);   /* lens faces the upright card */ { const ms = popScale(t, 50.3, 55.6, 0.3); mag.holder.scale.setScalar(Math.max(0.0001, ms)); mag.holder.visible = ms > 0.002; }
    icons.forEach((o, i) => { o.scale.setScalar(1.3 * Math.max(0.0001, popScale(t, 55.6 + i * 0.9, Infinity, 0.4))); o.rotation.y = t * 0.6; });
    bell.rotation.z = t > 57.4 ? Math.sin(t * 30) * 0.12 * Math.exp(-(t - 57.4) * 2) : 0;

    { const rk = kf([[14.4, 0], [14.9, 1, "out"]], t); const sp = 1 + 0.5 * (1 - rk); bm.opacity = Math.min(1, rk * 2); brk.forEach((g) => { const { sx, sy } = g.userData; g.position.set(BX - 1.6 + sx * 0.9 * sp, sy < 0 ? 0.06 + 0.1 * (sp - 1) : 0.66 + 0.2 * (sp - 1), 0.32); g.visible = t > 14.4 && t < 24.3; }); }
    { const xr = kf([[20.9, 0], [21.5, 1, "inOut"], [23.8, 1], [24.3, 0, "inOut"]], t); sMats.forEach((m) => { m.opacity = 1 - 0.75 * xr; m.depthWrite = xr < 0.5; }); inCash.forEach((n, i) => { const s2 = popScale(t, 21.2 + i * 0.12, 24.1, 0.3); n.scale.setScalar(Math.max(0.0001, s2)); n.visible = s2 > 0.002; }); }
    if (t > 35.6 && t < 37.4) safes.forEach((sf, i) => { sf.rotation.z = Math.sin((t - 35.6 - i * 0.2) * 38) * 0.03 * Math.exp(-(t - 35.6) * 1.5); }); else safes.forEach((sf) => (sf.rotation.z = 0));
    drawCode(t); { const cs = popScale(t, 43.1, 49.0, 0.4); codeCard.scale.setScalar(Math.max(0.0001, cs)); codeCard.visible = cs > 0.002; }
    { const u = ((t - 49.6) % 1.2) / 1.2; pulse.scale.setScalar(Math.max(0.0001, 0.7 + 0.8 * u)); pulse.material.opacity = t > 49.6 && t < 55.4 ? 1 - u : 0; pulse.visible = pulse.material.opacity > 0.01; }
    { const sx = -1.24 + 2.48 * SQ(clamp((t - 6.4) / 4.2)); sweep.target.position.set(sx, 0.4, -0.35); sweep.position.set(sx, 2.6, 0.9); sweep.intensity = t > 6.3 && t < 13.9 ? 26 : 0; }
    for (const { d, tin, tout, y } of heads) { pinScreen(d.sp, S.camera, 0, y); const s = popScale(t, tin, tout, 0.4); d.size(s); d.sp.visible = s > 0.002; }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
