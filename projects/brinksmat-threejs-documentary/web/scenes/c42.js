// Gap 10 v2 = Chunk 42 (10:15-10:30, 15 s). REBUILD after owner note ("the gold is so wrong").
// The gold is now real: stamped Johnson Matthey ingots lying in rows in GREY cardboard boxes (the old tan boxes were kept gold by the grade).
// IN: match cut on the previous AI shot (an open box of gold bars seen from the front, torchlight) -> same composition in 3D.
// 0.75 "in front of them" crane up: a pallet of boxes, flaps opening one after another, rows of bars, "3 TONNES OF GOLD"
// 2.10 "couldn't believe what they were seeing" torch beam drags across the bars, macro push onto one stamp
// 4.33 "didn't know about this gold at all" the real 1983 photo (detectives with a JM bullion box): push in, hover, back
// 6.85 "Despite all the information and details" the gang's papers slap down on the table one by one | 9.31 "about the warehouse" Unit 7 print
// 10.75 "their target was the safes" three safes; a target ring locks on | 12.23 "info that they contained about" X-ray: cash inside
// 14.75 "3 million pounds" counter lands on £3,000,000.
import { Stage, THREE, kf, popScale, ease, clamp, MAT, roundedBox } from "../lib/stage.js";
import { printPlane, makeBanknotes, makeSafe, dynLabel, makeRing } from "../lib/kit.js";

window.NF = 375;
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export default async function () {
  for (const w of ["SemiBold", "Bold"]) { const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" }); document.fonts.add(await ff.load()); }
  const S = new Stage(); const sc = S.scene;
  S.cut(4.33); S.cut(6.85); S.cut(10.75);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  // ---------- gold ingot: tapered, stamped top ----------
  const stamp = canvasTex(512, 256, (x) => { x.fillStyle = "#c9a24a"; x.fillRect(0, 0, 512, 256); x.strokeStyle = "rgba(90,64,20,0.85)"; x.lineWidth = 6; x.strokeRect(26, 26, 460, 204);
    x.fillStyle = "rgba(90,64,20,0.9)"; x.textAlign = "center"; x.font = "700 46px Montserrat"; x.fillText("JOHNSON MATTHEY", 256, 98); x.font = "700 36px Montserrat"; x.fillText("FINE GOLD", 256, 148); x.font = "700 40px Montserrat"; x.fillText("999.9", 256, 200); });
  const goldM = new THREE.MeshPhysicalMaterial({ color: 0xd8b25a, metalness: 1, roughness: 0.22, clearcoat: 0.6 });
  const topM = new THREE.MeshPhysicalMaterial({ map: stamp, metalness: 1, roughness: 0.3, clearcoat: 0.6, color: 0xffffff });
  const BL = 0.17, BW = 0.08, BH = 0.03;   // ingot length / width / height
  const barGeo = (() => { const w0 = BL, d0 = BW, w1 = BL * 0.88, d1 = BW * 0.78, h = BH;
    const v = [[-w0 / 2, 0, -d0 / 2], [w0 / 2, 0, -d0 / 2], [w0 / 2, 0, d0 / 2], [-w0 / 2, 0, d0 / 2], [-w1 / 2, h, -d1 / 2], [w1 / 2, h, -d1 / 2], [w1 / 2, h, d1 / 2], [-w1 / 2, h, d1 / 2]];
    const f = [[0, 2, 1], [0, 3, 2], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]]; const pos = []; for (const tri of f) for (const i of [tri[2], tri[1], tri[0]]) pos.push(...v[i]);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return { g, w1, d1, h }; })();
  const makeBar = () => { const b = new THREE.Group(); const body = new THREE.Mesh(barGeo.g, goldM); body.castShadow = true; body.receiveShadow = true; b.add(body);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(barGeo.w1 * 0.98, barGeo.d1 * 0.98), topM); top.rotation.x = -Math.PI / 2; top.position.y = barGeo.h + 0.0005; b.add(top); return b; };
  // ---------- grey cardboard box with four flaps, two rows of six ingots ----------
  const card = new THREE.MeshStandardMaterial({ color: 0x8e8c88, roughness: 0.9 }), cardIn = new THREE.MeshStandardMaterial({ color: 0x6e6c69, roughness: 0.95 });
  const BXW = 0.62, BXD = 0.36, BXH = 0.13;
  const makeBox = (labelNo) => { const g = new THREE.Group();
    const wall = (w, h, d, x, y, z, m = card) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
    wall(BXW, 0.01, BXD, 0, 0.005, 0, cardIn); wall(BXW, BXH, 0.008, 0, BXH / 2, BXD / 2); wall(BXW, BXH, 0.008, 0, BXH / 2, -BXD / 2); wall(0.008, BXH, BXD, BXW / 2, BXH / 2, 0); wall(0.008, BXH, BXD, -BXW / 2, BXH / 2, 0);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), new THREE.MeshStandardMaterial({ map: canvasTex(600, 200, (x) => { x.fillStyle = "#8e8c88"; x.fillRect(0, 0, 600, 200); x.fillStyle = "#1a1a1d"; x.font = "700 64px Montserrat"; x.fillText("JOHNSON MATTHEY", 18, 90); x.font = "600 44px Montserrat"; x.fillText("BULLION  No. " + labelNo, 18, 160); }), roughness: 0.9 }));
    lab.scale.setScalar(0.62); lab.position.set(0, BXH * 0.5, BXD / 2 + 0.005); g.add(lab);
    const bars = []; for (let L = 0; L < 3; L++) for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const b = makeBar(); b.rotation.y = Math.PI / 2; b.position.set(-BXW / 2 + 0.06 + c * 0.1, 0.012 + L * 0.031, -BXD / 2 + 0.095 + r * 0.17); g.add(b); bars.push(b); }
    const flaps = []; const flap = (w, d, px, pz, axis, sign) => { const p = new THREE.Group(); p.position.set(px, BXH, pz); g.add(p); const f = new THREE.Mesh(new THREE.BoxGeometry(w, 0.006, d), card); f.castShadow = true;
      if (axis === "x") f.position.set(0, 0, sign * d / 2); else f.position.set(sign * w / 2, 0, 0); p.add(f); flaps.push({ p, axis, sign }); };
    flap(BXW, BXD * 0.3, 0, BXD / 2, "x", -1); flap(BXW, BXD * 0.3, 0, -BXD / 2, "x", 1); flap(BXW * 0.22, BXD, BXW / 2, 0, "z", -1); flap(BXW * 0.22, BXD, -BXW / 2, 0, "z", 1);
    return { g, bars, flaps }; };
  // hero box (match cut) + pallet of boxes behind it
  const pal = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 1.4), new THREE.MeshStandardMaterial({ color: 0x9a9894, roughness: 0.85 })); pal.position.set(0, 0.07, -0.55); pal.castShadow = true; pal.receiveShadow = true; sc.add(pal);
  const boxes = [];
  const hero = makeBox("0427"); hero.g.position.set(0, 0, 0.55); sc.add(hero.g); boxes.push({ ...hero, t0: -1 });
  [[-0.8, -0.95], [0, -0.95], [0.8, -0.95], [-0.8, -0.38], [0, -0.38], [0.8, -0.38]].forEach(([x, z], i) => { const b = makeBox("04" + (28 + i)); b.g.position.set(x, 0.14, z); sc.add(b.g); boxes.push({ ...b, t0: 0.85 + i * 0.12 }); });
  const torch = new THREE.SpotLight(0xffffff, 0, 6, 0.28, 0.5, 1.2); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); sc.add(torch); sc.add(torch.target);
  // ---------- real photo ----------
  const photo = await printPlane("/assets/prints/cater_jm_box.png", 0.95, 0.02); photo.position.set(6, 0.9, 0); sc.add(photo);
  // ---------- the gang's papers + Unit 7 ----------
  const TBX = 12;
  const table = new THREE.Mesh(roundedBox(2.0, 0.05, 1.1, 0.02), new THREE.MeshStandardMaterial({ color: 0x4a4a4f, roughness: 0.6 })); table.position.set(TBX, 0.75, 0); table.castShadow = true; table.receiveShadow = true; sc.add(table);
  for (const [x, z] of [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), MAT.charcoal()); l.position.set(TBX + x, 0.375, z); sc.add(l); }
  const papers = []; const PT = ["GUARD ROTA", "KEY HOLDERS", "SITE PLAN", "ALARM", "SHIFT TIMES", "VAULT"];
  PT.forEach((h, i) => { const tex = canvasTex(400, 520, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 400, 520); c.fillStyle = "#0a0a0c"; c.font = "700 38px Montserrat"; c.fillText(h, 30, 66); c.fillStyle = "#9a9aa0"; for (let k = 0; k < 9; k++) c.fillRect(30, 110 + k * 42, 200 + ((k * 57 + i * 31) % 140), 12); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.39), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.castShadow = true; m.receiveShadow = true; sc.add(m); papers.push(m); });
  const PH = [[-0.62, -0.24, 0.1], [-0.2, -0.24, -0.06], [0.22, -0.24, 0.05], [-0.62, 0.22, -0.08], [-0.2, 0.22, 0.07], [0.22, 0.22, -0.05]];
  const PTIN = [6.86, 7.02, 7.35, 7.7, 8.11, 8.45];
  const TABLE_TOP = 0.775;
  const u7 = await printPlane("/assets/prints/unit7_bw.png", 0.42, 0.02); sc.add(u7);
  papers.forEach((m, i) => S.restOn(PT[i] + " paper", m, TABLE_TOP, 6.8, 10.75)); S.restOn("Unit 7 print", u7, TABLE_TOP, 9.3, 10.75);
  // ---------- the safes (target) with cash inside ----------
  const SFX = 20; const safes = [];
  for (let i = 0; i < 3; i++) { const s = makeSafe(1.0); s.position.set(SFX - 1.35 + i * 1.35, 0, 0); sc.add(s); const mats = []; s.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } }); safes.push({ s, mats }); }
  const cash = []; safes.forEach((sf, si) => { for (let k = 0; k < 6; k++) { const n = makeBanknotes(1.1); n.position.set(sf.s.position.x - 0.17 + (k % 2) * 0.34, 0.08 + Math.floor(k / 2) * 0.3, -0.05); sc.add(n); cash.push({ n, si, k }); } });
  // lock-on: four corner brackets that close in on the safe group (never cross the safes)
  const brk = []; const bm = new THREE.MeshBasicMaterial({ color: 0x0a0a0c, transparent: true, toneMapped: false, side: THREE.DoubleSide });
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.03), bm), v = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.32), bm);
    h.position.set(-sx * 0.145, 0, 0); v.position.set(0, -sy * 0.145, 0); g.add(h, v); g.userData = { sx, sy, allowPop: true }; g.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; }); sc.add(g); brk.push(g); }
  // ---------- words ----------
  const L = (k, light) => dynLabel(S, { k, light, size: 84 });
  const words = [[L(0.07, true), "3 TONNES OF GOLD", 0.85, 1.15, 4.2, 0.64], [L(0.066, false), "THEY DIDN'T KNOW IT WAS THERE", 4.45, 4.85, 6.7, 0.66],
    [L(0.066, true), "EVERY DETAIL OF THE WAREHOUSE", 6.95, 7.45, 10.55, 0.64], [L(0.07, false), "THEIR TARGET: THE SAFES", 10.85, 11.3, 14.95, 0.64]];
  const counter = dynLabel(S, { k: 0.11, light: true, size: 96 });
  const NDC = (x, y) => { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); return S.camera.localToWorld(new THREE.Vector3(x * th * S.camera.aspect, y * th, -1)); };   // 1 m in front of the lens: stable through cuts
  // ---------- camera ----------
  const heroC = hero.g.position.clone().add(new THREE.Vector3(0, 0.1, 0));
  const shot = (t) => {
    if (t < 0.75) { const k = SQ(clamp(t / 0.75)); return [heroC.clone().add(new THREE.Vector3(0, 0.66 - 0.06 * k, 0.34 - 0.03 * k)), heroC.clone().add(new THREE.Vector3(0, -0.06, -0.03))]; }   // IN: open box, front-high (AI match)
    if (t < 2.1) { const k = SQ(clamp((t - 0.75) / 1.35)); return [heroC.clone().add(new THREE.Vector3(0.25 * k, 0.6 + 1.9 * k, 0.31 + 2.2 * k)), heroC.clone().add(new THREE.Vector3(0, -0.06, -0.03 - 0.75 * k))]; }                // crane up: the pallet
    if (t < 4.33) { const k = SQ(clamp((t - 2.1) / 2.23)); const b = hero.bars[32].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.03, 0)); return [b.clone().add(new THREE.Vector3(0.06 - 0.04 * k, 0.32 - 0.16 * k, 0.12 - 0.05 * k)), b]; }   // macro on a stamp
    if (t < 6.85) { const k = (t - 4.33) / 2.52; const d = 1.75 - 0.5 * SQ(clamp(k / 0.35)) + 0.5 * SQ(clamp((k - 0.72) / 0.28)); const tg = photo.position.clone().add(new THREE.Vector3(0, 0.1, 0)); return [tg.clone().add(new THREE.Vector3(0.06 * Math.sin(k * 2), 0, d)), tg]; }   // photo: push, hover, back
    if (t < 10.75) { const k = SQ(clamp((t - 6.85) / 3.9)); return [new THREE.Vector3(TBX + 0.05 + 0.15 * k, 3.05 - 0.4 * k, 1.15 - 0.2 * k), new THREE.Vector3(TBX + 0.08, 0.76, 0.0)]; }   // papers slap down
    const k = SQ(clamp((t - 10.75) / 4.25)); return [new THREE.Vector3(SFX + 1.1 - 1.0 * k, 2.0, 5.4 - 0.6 * k), new THREE.Vector3(SFX, 0.55, 0)];      // the safes
  };
  S.onFrame((t) => {
    S._t = t;
    const [cp, ct] = shot(t); S.camera.position.copy(cp); S.camera.lookAt(ct); S.camera.near = t >= 6.85 && t < 10.75 ? 0.1 : 0.01; S.camera.updateProjectionMatrix();   // tight near only for the macro (depth precision) S.camera.updateMatrixWorld();
    const sz = 3; S.key.target.position.copy(ct); S.key.position.copy(ct).add(new THREE.Vector3(-2.5, 6, 4)); Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.1, far: 20 }); S.key.shadow.camera.updateProjectionMatrix();
    // flaps: hero box open from the start; pallet boxes open one by one; torch sweep across the bars
    for (const b of boxes) { const k = b.t0 < 0 ? 1 : kf([[b.t0, 0], [b.t0 + 0.35, 1, "outBack"]], t); b.flaps.forEach(({ p, axis, sign }) => { const a = (axis === "x" ? -sign : sign) * 2.1 * k; if (axis === "x") p.rotation.x = a; else p.rotation.z = a; }); }
    const sweep = t < 0.75 ? -0.25 + 0.5 * (t / 0.75) : t < 2.1 ? 0.25 : t < 4.33 ? 0.25 - 0.5 * SQ(clamp((t - 2.1) / 2.0)) : 0;
    torch.intensity = t < 4.33 ? 14 : 0; torch.position.copy(heroC).add(new THREE.Vector3(sweep * 0.6, 1.4, 0.9)); torch.target.position.copy(heroC).add(new THREE.Vector3(sweep, -0.1, 0));
    // photo
    photo.scale.setScalar(popScale(t, 4.33, Infinity, 0.4));
    // papers slap down on the table, Unit 7 print joins
    papers.forEach((m, i) => { const k = kf([[PTIN[i], 0], [PTIN[i] + 0.3, 1, "out"]], t); const [x, z, r] = PH[i]; m.position.set(TBX + x, 0.782 + (1 - k) * 0.6 + 0.0015 * i, z); m.rotation.set(-Math.PI / 2 + (1 - k) * 0.9, 0, r + (1 - k) * 0.6); m.visible = t >= PTIN[i]; m.scale.setScalar(Math.max(0.0001, Math.min(1, (t - PTIN[i]) / 0.08))); });
    { const k = kf([[9.31, 0], [9.62, 1, "in"], [9.7, 0.96, "out"], [9.78, 1, "in"]], t); u7.position.set(TBX + 0.0, 0.795 + (1 - k) * 1.1 + 0.012, 0.0); u7.rotation.set(-Math.PI / 2 + (1 - k) * 0.8, 0, -0.08); u7.visible = t >= 9.31; u7.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 9.31) / 0.08))); }
    // safes rise, target ring locks on, X-ray reveals the cash
    safes.forEach((sf, i) => { const k = kf([[10.75 + i * 0.12, 0], [11.2 + i * 0.12, 1, "outBack"]], t); sf.s.position.y = -1.2 * (1 - k); const xr = kf([[12.23, 0], [12.8, 1, "inOut"]], t); sf.mats.forEach((m) => { m.opacity = 1 - 0.62 * xr; m.depthWrite = xr < 0.5; }); });
    const rk = kf([[11.3, 0], [11.8, 1, "out"]], t); const sp = 1 + 0.35 * (1 - rk);
    brk.forEach((g) => { const { sx, sy } = g.userData; g.position.set(SFX + sx * 2.05 * sp, sy < 0 ? 0.1 + 0.2 * (sp - 1) : 1.3 + 0.5 * (sp - 1), 0.75); g.visible = t > 11.3; bm.opacity = Math.min(1, rk * 2); });
    cash.forEach(({ n, si, k }) => { const s = popScale(t, 12.5 + si * 0.15 + k * 0.06, Infinity, 0.35); n.scale.setScalar(Math.max(0.0001, s)); n.visible = s > 0.002; });
    // words
    for (const [lb, txt, t0, t1, tout, y] of words) { const n = Math.max(1, Math.ceil(clamp((t - t0) / (t1 - t0)) * txt.length)); lb.set(txt.slice(0, n)); const on = t >= t0 && t < tout + 0.25; const pop = ease.out(clamp((t - t0) / 0.18)), fade = 1 - clamp((t - tout) / 0.25);
      lb.sp.position.copy(NDC(0, y)); lb.size(on ? 0.85 + 0.15 * pop : 0.0001); lb.sp.material.opacity = on ? pop * fade : 0; lb.sp.visible = on && lb.sp.material.opacity > 0.01; }
    const cv = Math.round(3000000 * SQ(clamp((t - 13.63) / 1.12)) / 1000) * 1000; const cOn = t >= 13.63; counter.set("£" + cv.toLocaleString("en-GB")); counter.sp.position.copy(NDC(0, -0.82)); counter.size(cOn ? 0.85 + 0.15 * ease.out(clamp((t - 13.63) / 0.2)) : 0.0001); counter.sp.visible = cOn;
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
