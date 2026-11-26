// Gap 11 v2 = Chunks 44-47 (10:45-11:45, 60 s). FULL REBUILD after owner note ("looks like shit").
// Story: one bar -> three tonnes -> £26 million. IN: match cut on the previous AI shot (high angle into an open box of gold).
// OUT: low angle on the pallet of boxes with a pallet truck in the right foreground (next AI shot).
// A 0.13 "I knew at that moment they had found the gold" Scouse's words type over the open box, crane up
//   3.35 "the gold wasn't their target" lock-on brackets sit on the SAFES; the gold has none | 7.33 "didn't know it existed"
//   the gang's own target sheet on the floor: SAFES · CASH £3M · GOLD: — (rack from sheet to gold)
// B 10.09 macro: one bar lands on a precision scale, readout rolls to 0.440 kg | 13.99 "but their total" pull back,
//   bars spread across the floor in waves around a man for scale, counter -> 6,800 BARS | 18.53 -> 3 TONNES | 22.35 crane to top-down
// C 23.97 value counter -> $370,000,000, price ticker | 34.95 "back in 1983" year flips 2026 -> 1983
//   36.71 gold stack, 38.19 diamonds, 39.35 cash land on a plinth | 40.71 -> £26,000,000
// D 43.35 the real reconstruction photo (bars shown larger) | 47.47 big reenactment bar beside the real bar, shrinks to true size
//   55.89 pallet of boxes, pallet truck rolls in, forks slide under, handle pumps, pallet lifts.
import { land, Stage, THREE, kf, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { printPlane, makeBanknotes, dynLabel } from "../lib/kit.js";

window.NF = 1500;
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, x }; return t; }
const AX = 0, BX = 40, CX = 80, DX = 120;

export default async function () {
  for (const w of ["SemiBold", "Bold"]) { const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" }); document.fonts.add(await ff.load()); }
  await document.fonts.load("700 40px 'Courier New'");
  const S = new Stage(); const sc = S.scene;
  S.cut(10.09); S.cut(34.95); S.cut(43.35); S.cut(47.47); S.cut(55.89);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 100), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);

  // ---------- gold ingot + grey JM box ----------
  const stamp = canvasTex(512, 256, (x) => { x.fillStyle = "#c9a24a"; x.fillRect(0, 0, 512, 256); x.strokeStyle = "rgba(90,64,20,0.85)"; x.lineWidth = 6; x.strokeRect(26, 26, 460, 204);
    x.fillStyle = "rgba(90,64,20,0.9)"; x.textAlign = "center"; x.font = "700 46px Montserrat"; x.fillText("JOHNSON MATTHEY", 256, 98); x.font = "700 36px Montserrat"; x.fillText("FINE GOLD", 256, 148); x.font = "700 40px Montserrat"; x.fillText("999.9", 256, 200); });
  const goldM = new THREE.MeshPhysicalMaterial({ color: 0xd8b25a, metalness: 1, roughness: 0.22, clearcoat: 0.6 });
  const topM = new THREE.MeshPhysicalMaterial({ map: stamp, metalness: 1, roughness: 0.3, clearcoat: 0.6 });
  const BL = 0.17, BW = 0.08, BH = 0.03;
  const barGeo = (() => { const w0 = BL, d0 = BW, w1 = BL * 0.88, d1 = BW * 0.78, h = BH;
    const v = [[-w0 / 2, 0, -d0 / 2], [w0 / 2, 0, -d0 / 2], [w0 / 2, 0, d0 / 2], [-w0 / 2, 0, d0 / 2], [-w1 / 2, h, -d1 / 2], [w1 / 2, h, -d1 / 2], [w1 / 2, h, d1 / 2], [-w1 / 2, h, d1 / 2]];
    const f = [[0, 2, 1], [0, 3, 2], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]]; const pos = []; for (const tri of f) for (const i of [tri[2], tri[1], tri[0]]) pos.push(...v[i]);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return { g, w1, d1, h }; })();
  const makeBar = () => { const b = new THREE.Group(); const body = new THREE.Mesh(barGeo.g, goldM); body.castShadow = true; body.receiveShadow = true; b.add(body);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(barGeo.w1 * 0.98, barGeo.d1 * 0.98), topM); top.rotation.x = -Math.PI / 2; top.position.y = barGeo.h + 0.0005; b.add(top); return b; };
  const card = new THREE.MeshStandardMaterial({ color: 0x8e8c88, roughness: 0.9 }), cardIn = new THREE.MeshStandardMaterial({ color: 0x6e6c69, roughness: 0.95 });
  const BXW = 0.62, BXD = 0.36, BXH = 0.13;
  const makeBox = (no, open = true, withBars = true) => { const g = new THREE.Group();
    const wall = (w, h, d, x, y, z, m = card) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
    wall(BXW, 0.01, BXD, 0, 0.005, 0, cardIn); wall(BXW, BXH, 0.008, 0, BXH / 2, BXD / 2); wall(BXW, BXH, 0.008, 0, BXH / 2, -BXD / 2); wall(0.008, BXH, BXD, BXW / 2, BXH / 2, 0); wall(0.008, BXH, BXD, -BXW / 2, BXH / 2, 0);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.062), new THREE.MeshStandardMaterial({ map: canvasTex(600, 200, (x) => { x.fillStyle = "#8e8c88"; x.fillRect(0, 0, 600, 200); x.fillStyle = "#1a1a1d"; x.font = "700 64px Montserrat"; x.fillText("JOHNSON MATTHEY", 18, 90); x.font = "600 44px Montserrat"; x.fillText("BULLION  No. " + no, 18, 160); }), roughness: 0.9 }));
    lab.position.set(0, BXH * 0.5, BXD / 2 + 0.005); g.add(lab);
    if (withBars) for (let Ly = 0; Ly < 3; Ly++) for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const b = makeBar(); b.rotation.y = Math.PI / 2; b.position.set(-BXW / 2 + 0.06 + c * 0.1, 0.012 + Ly * 0.031, -BXD / 2 + 0.095 + r * 0.17); g.add(b); }
    if (open) { const flap = (w, d, px, pz, axis, sign) => { const p = new THREE.Group(); p.position.set(px, BXH, pz); g.add(p); const f = new THREE.Mesh(new THREE.BoxGeometry(w, 0.006, d), card); f.castShadow = true; if (axis === "x") { f.position.set(0, 0, sign * d / 2); p.rotation.x = -sign * 2.1; } else { f.position.set(sign * w / 2, 0, 0); p.rotation.z = sign * 2.1; } p.add(f); };
      flap(BXW, BXD * 0.3, 0, BXD / 2, "x", -1); flap(BXW, BXD * 0.3, 0, -BXD / 2, "x", 1); flap(BXW * 0.22, BXD, BXW / 2, 0, "z", -1); flap(BXW * 0.22, BXD, -BXW / 2, 0, "z", 1); }
    else { const lid = new THREE.Mesh(new THREE.BoxGeometry(BXW, 0.008, BXD), card); lid.position.y = BXH; lid.castShadow = true; g.add(lid); }
    return g; };
  const makeSafeBox = (x, z) => { const g = new THREE.Group(); const b = new THREE.Mesh(roundedBox(0.9, 1.0, 0.8, 0.06), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.3 })); b.position.y = 0.5; b.castShadow = true; b.receiveShadow = true; g.add(b);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 40), MAT.chrome()); dial.rotation.x = Math.PI / 2; dial.position.set(-0.1, 0.62, 0.415); g.add(dial);
    const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 10, 30), MAT.chrome()); hdl.position.set(0.18, 0.42, 0.415); g.add(hdl); g.position.set(x, 0, z); sc.add(g); return g; };

  // SET A: the vault
  const heroA = makeBox("0427"); heroA.position.set(AX, 0, 0); sc.add(heroA);
  [[-0.75, -0.55], [0.75, -0.55], [0, -1.05]].forEach(([x, z], i) => { const b = makeBox("04" + (30 + i), i === 1); b.position.set(AX + x, 0, z); b.rotation.y = (i - 1) * 0.08; sc.add(b); });
  [makeSafeBox(AX - 3.1, -0.6), makeSafeBox(AX - 2.05, -0.6), makeSafeBox(AX - 1.0, -0.6)];
  const bm = new THREE.MeshBasicMaterial({ color: 0x0a0a0c, transparent: true, toneMapped: false, side: THREE.DoubleSide });
  const brk = []; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.06), bm), v = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.42), bm); h.position.set(-sx * 0.18, 0, 0); v.position.set(0, -sy * 0.18, 0); g.add(h, v); g.userData = { sx, sy }; g.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; }); sc.add(g); brk.push(g); }
  const sheetTex = canvasTex(600, 800, () => {});
  const drawSheet = (t) => { const { x } = sheetTex.userData; x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 600, 800); x.fillStyle = "#0a0a0c"; x.font = "700 52px Montserrat"; x.fillText("THE TARGET", 50, 100); x.fillRect(50, 125, 500, 5);
    const Ls = [["SAFES", 7.4], ["CASH  £3M", 7.75], ["GOLD:", 8.31]]; x.font = "700 64px 'Courier New'";
    Ls.forEach(([s, t0], i) => { const n = Math.floor(clamp((t - t0) / 0.35) * s.length); x.fillText(s.slice(0, n), 50, 240 + i * 120); });
    if (t > 8.75) x.fillRect(270, 462, 220 * clamp((t - 8.75) / 0.25), 16);
    sheetTex.needsUpdate = true; };
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  sheet.rotation.set(-Math.PI / 2, 0, 0.12); sheet.position.set(AX + 0.25, 0.004, 0.85); sheet.receiveShadow = true; sc.add(sheet);
  const torch = new THREE.SpotLight(0xffffff, 0, 7, 0.32, 0.5, 1.2); torch.castShadow = true; sc.add(torch); sc.add(torch.target);

  // SET B: one bar -> 6,800 bars
  const scaleG = new THREE.Group(); scaleG.position.set(BX, 0, 0); sc.add(scaleG);
  const sBase = new THREE.Mesh(roundedBox(0.42, 0.07, 0.34, 0.02), new THREE.MeshStandardMaterial({ color: 0x1c1c1f, roughness: 0.4 })); sBase.position.y = 0.035; sBase.castShadow = true; sBase.receiveShadow = true; scaleG.add(sBase);
  const sPlat = new THREE.Mesh(roundedBox(0.3, 0.01, 0.24, 0.005), MAT.chrome()); sPlat.position.set(0, 0.075, -0.03); sPlat.receiveShadow = true; scaleG.add(sPlat);
  const PLAT_TOP = 0.08;
  const lcd = canvasTex(512, 160, () => {});
  const drawLcd = (v) => { const { x } = lcd.userData; x.fillStyle = "#0b0b0d"; x.fillRect(0, 0, 512, 160); x.fillStyle = "#f2f2ee"; x.font = "700 104px 'Courier New'"; x.textAlign = "right"; x.fillText(v.toFixed(3), 400, 120); x.font = "700 56px Montserrat"; x.fillText("kg", 490, 118); lcd.needsUpdate = true; };
  const lcdM = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.0625), new THREE.MeshBasicMaterial({ map: lcd, toneMapped: false })); lcdM.rotation.x = -0.25; lcdM.position.set(0, 0.04, 0.172); scaleG.add(lcdM);
  const heroBar = makeBar(); heroBar.position.set(BX, PLAT_TOP, -0.03); heroBar.traverse((o) => { o.userData.allowPop = true; }); sc.add(heroBar);
  S.restOn("bar on the scale", heroBar, PLAT_TOP, 10.0, 13.9);
  const NB = 6800, COLS = 85, ROWS = 80, PX = 0.215, PZ = 0.125;
  const fullGeo = (() => { const w0 = BL, d0 = BW, w1 = BL * 0.88, d1 = BW * 0.78, h = BH; const v = [[-w0 / 2, 0, -d0 / 2], [w0 / 2, 0, -d0 / 2], [w0 / 2, 0, d0 / 2], [-w0 / 2, 0, d0 / 2], [-w1 / 2, h, -d1 / 2], [w1 / 2, h, -d1 / 2], [w1 / 2, h, d1 / 2], [-w1 / 2, h, d1 / 2]];
    const f = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]]; const pos = []; for (const tri of f) for (const i of [tri[2], tri[1], tri[0]]) pos.push(...v[i]); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; })();   // closed ingot (with its top) for the field
  const field = new THREE.InstancedMesh(fullGeo, goldM, NB); field.castShadow = true; field.receiveShadow = true; field.frustumCulled = false; field.userData.noSolid = true; field.userData.allowPop = true; sc.add(field);
  const fieldPos = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = BX - (COLS / 2) * PX + c * PX + 0.1, z = -(ROWS / 2) * PZ + r * PZ + 0.05; fieldPos.push([x, z, Math.hypot(x - BX, z)]); }
  fieldPos.forEach((p) => { if (p[2] < 0.32 || Math.hypot(p[0] - (BX + 1.4), p[1] + 0.2) < 0.28) p[3] = true; });
  const order = fieldPos.map((p, i) => i).sort((a, b) => fieldPos[a][2] - fieldPos[b][2]); const rank = new Array(NB); order.forEach((i, k) => (rank[i] = k));
  const man = new Walker(S, await S.load("/assets/chars/leonard2.glb"), { path: [[0, BX + 1.4, -0.2]], face: [[0, -0.6]] });
  man.root.traverse((o) => { o.userData.allowPop = true; });
  const dummy = new THREE.Object3D();

  // SET C: 1983: gold, diamonds, cash
  const plinth = new THREE.Mesh(roundedBox(2.6, 0.5, 1.2, 0.03), new THREE.MeshStandardMaterial({ color: 0x9c9ca2, roughness: 0.7 })); plinth.position.set(CX, 0.25, 0); plinth.castShadow = true; plinth.receiveShadow = true; sc.add(plinth);
  const PL_TOP = 0.5;
  const goldStack = new THREE.Group(); sc.add(goldStack); goldStack.position.set(CX - 0.72, PL_TOP, 0);
  { let Ly = 0; for (const n of [5, 4, 3, 2, 1]) { for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const b = makeBar(); b.scale.setScalar(1.6); b.position.set((i - (n - 1) / 2) * BL * 1.62, Ly * BH * 1.6, (j - 0.5) * BW * 1.7 + (Ly % 2) * 0.01); goldStack.add(b); } Ly++; } }
  S.restOn("gold stack on the plinth", goldStack, PL_TOP, 36.8, 43.3);
  const diaGeo = new THREE.LatheGeometry([new THREE.Vector2(0, -0.43), new THREE.Vector2(0.5, 0), new THREE.Vector2(0.5, 0.04), new THREE.Vector2(0.3, 0.2), new THREE.Vector2(0, 0.2)], 8).toNonIndexed(); diaGeo.computeVertexNormals();
  const diaM = new THREE.MeshPhysicalMaterial({ color: 0xf4f6ff, metalness: 0.35, roughness: 0.0, clearcoat: 1, flatShading: true, iridescence: 0.3 });
  const dias = []; for (let k = 0; k < 7; k++) { const d = new THREE.Mesh(diaGeo, diaM); d.scale.setScalar(0.07 + (k % 3) * 0.015); d.castShadow = true; sc.add(d); dias.push({ d, x: CX - 0.12 + (k % 4) * 0.15, z: -0.2 + Math.floor(k / 4) * 0.3, ry: k });
    S.restOn("diamond " + k, d, PL_TOP, 38.1, 43.3); }
  const cashC = []; for (let k = 0; k < 4; k++) { const n = makeBanknotes(1.2); n.position.set(CX + 0.62 + (k % 2) * 0.36, PL_TOP, -0.15 + Math.floor(k / 2) * 0.3); sc.add(n); cashC.push(n); S.restOn("cash " + k, n, PL_TOP, 39.3, 43.3); }

  // SET D: reconstruction, true size, pallet
  const recon = await printPlane("/assets/prints/reenact_bars.png", 1.25, 0.02); recon.position.set(DX, 1.0, 0); sc.add(recon);
  const bigBar = makeBar(), realBar = makeBar(); bigBar.position.set(DX + 6 - 0.2, 0, 0); realBar.position.set(DX + 6 + 0.16, 0, 0); sc.add(bigBar); sc.add(realBar);
  S.restOn("real bar", realBar, 0, 48.9, 55.89);
  const dimTex = (txt) => canvasTex(512, 96, (x) => { x.fillStyle = "#0a0a0c"; x.font = "700 60px Montserrat"; x.textAlign = "center"; x.fillText(txt, 256, 72); });
  const dimBig = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.065), new THREE.MeshBasicMaterial({ map: dimTex("REENACTMENT"), transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })), dimReal = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.065), new THREE.MeshBasicMaterial({ map: dimTex("REAL: < 0.5 KG"), transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  for (const d of [dimBig, dimReal]) { d.rotation.x = -Math.PI / 2; d.userData.allowPop = true; d.userData.noSolid = true; sc.add(d); }
  const PALX = DX + 12;
  const pallet = new THREE.Group(); pallet.position.set(PALX, 0, 0); sc.add(pallet);
  { const wd = new THREE.MeshStandardMaterial({ color: 0x9a9894, roughness: 0.85 }); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.12), wd); s.position.set(0, 0.05, -0.45 + i * 0.45); s.castShadow = true; pallet.add(s); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.025, 1.0), wd); top.position.y = 0.1125; top.castShadow = true; top.receiveShadow = true; pallet.add(top);
    for (let Ly = 0; Ly < 4; Ly++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const b = makeBox("05" + Ly + i + j, false, false); b.position.set(-0.3 + i * 0.6 + (Ly % 2) * 0.01, 0.125 + Ly * (BXH + 0.01), -0.25 + j * 0.5); pallet.add(b); } }
  const truck = new THREE.Group(); sc.add(truck); const forks = [];
  { const tm = new THREE.MeshStandardMaterial({ color: 0x55555a, roughness: 0.5, metalness: 0.4 }); for (const z of [-0.18, 0.18]) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.16), tm); f.position.set(-0.575, 0.03, z); f.castShadow = true; truck.add(f); forks.push(f); }
    const body = new THREE.Mesh(roundedBox(0.22, 0.3, 0.56, 0.03), tm); body.position.set(0.11, 0.17, 0); body.castShadow = true; truck.add(body);
    for (const z of [-0.12, 0.12]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 24), MAT.charcoal()); w.rotation.x = Math.PI / 2; w.position.set(0.12, 0.09, z); truck.add(w); }
    const hp = new THREE.Group(); hp.position.set(0.16, 0.3, 0); truck.add(hp); truck.userData.handle = hp;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 12), tm); shaft.position.y = 0.5; hp.add(shaft); const grip = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 10, 24, Math.PI), tm); grip.position.y = 1.0; hp.add(grip); }
  truck.traverse((o) => { o.userData.noSolid = true; });

  // words
  const Lb = (k, light) => dynLabel(S, { k: k * 1.25, light, size: 84 });
  const W = [
    [Lb(0.068, true), "“I KNEW AT THAT MOMENT", 0.13, 1.0, 3.05, 0.7], [Lb(0.068, true), "THEY HAD FOUND THE GOLD.”", 0.97, 2.0, 3.05, 0.38],
    [Lb(0.066, false), "THEIR TARGET: THE SAFES", 3.6, 4.2, 6.95, 0.66], [Lb(0.066, true), "THE GOLD WASN'T THE PLAN", 4.65, 5.5, 6.95, 0.38],
    [Lb(0.066, false), "THEY DIDN'T KNOW IT EXISTED", 8.95, 9.3, 9.95, 0.66],
    [Lb(0.066, true), "SMALL BARS", 11.33, 11.7, 13.85, 0.66], [Lb(0.066, true), "LESS THAN HALF A KILO EACH", 12.99, 13.6, 13.85, 0.38],
    [Lb(0.07, false), "A SCARY QUANTITY", 22.35, 22.9, 23.8, 0.66],
    [Lb(0.062, true), "GOLD: $3,880 / OUNCE · NOV 2026", 28.99, 30.3, 34.55, 0.66],
    [Lb(0.066, false), "GOLD + DIAMONDS + CASH", 36.71, 37.5, 43.2, 0.66],
    [Lb(0.066, true), "RECONSTRUCTION — BARS SHOWN LARGER", 43.6, 44.6, 47.3, 0.7],
    [Lb(0.062, false), "STACKED · ON A PALLET · READY TO MOVE", 57.71, 58.8, 60.5, 0.66]];
  const cnt1 = dynLabel(S, { k: 0.085, light: true, size: 96 }), cnt2 = dynLabel(S, { k: 0.085, light: false, size: 96 }), year = dynLabel(S, { k: 0.2, light: false, size: 120 });
  const NDC = (x, y) => { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); return S.camera.localToWorld(new THREE.Vector3(x * th * S.camera.aspect, y * th, -1)); };

  // camera
  const heroC = new THREE.Vector3(AX, 0.08, 0);
  const shot = (t) => {
    if (t < 3.35) { const k = SQ(clamp(t / 3.35)); return [heroC.clone().add(new THREE.Vector3(0.0, 0.6 + 0.5 * k, 0.3 + 0.35 * k)), heroC.clone().add(new THREE.Vector3(0, 0, -0.03))]; }
    if (t < 7.33) { const k = SQ(clamp((t - 3.35) / 3.98)); return [new THREE.Vector3(AX - 1.75 + 0.35 * k, 2.1 - 0.2 * k, 4.6 - 0.9 * k), new THREE.Vector3(AX - 1.6 + 0.3 * k, 0.45, -0.4)]; }
    if (t < 10.09) { const k = SQ(clamp((t - 7.33) / 2.76)); const sp = sheet.position; const r2 = SQ(clamp((t - 9.0) / 1.0)); const tg = sp.clone().add(new THREE.Vector3(0.02, 0, -0.04)).lerp(heroC, r2); return [sp.clone().add(new THREE.Vector3(0.05 - 0.25 * r2, 1.0 + 0.2 * r2, 0.28 + 0.5 * r2)), tg]; }
    if (t < 13.99) { const k = SQ(clamp((t - 10.09) / 3.9)); const c = new THREE.Vector3(BX, 0.08, 0.04); return [c.clone().add(new THREE.Vector3(0.18 - 0.12 * k, 0.2 + 0.04 * k, 0.5 - 0.1 * k)), c]; }
    if (t < 22.35) { const k = SQ(clamp((t - 13.99) / 8.36)); return [new THREE.Vector3(BX + 0.3 + 2.2 * k, 0.4 + 2.4 * k, 0.9 + 4.4 * k), new THREE.Vector3(BX + 0.5 * k, 0.1 + 0.4 * k, 0)]; }
    if (t < 34.95) { const k = SQ(clamp((t - 22.35) / 3.0)); const o = (t - 22.35) * 0.12; const r = 6 * (1 - 0.55 * k); const h = 3 + 4.2 * k - 1.2 * SQ(clamp((t - 25.5) / 9)); return [new THREE.Vector3(BX + r * Math.sin(0.4 + o) + 0.6 * Math.sin(o), h, r * Math.cos(0.4 + o) + 0.6 * Math.cos(o)), new THREE.Vector3(BX, 0, 0)]; }
    if (t < 43.35) { const k = SQ(clamp((t - 34.95) / 8.4)); return [new THREE.Vector3(CX + 0.6 - 0.9 * k, 1.5 - 0.15 * k, 3.4 - 0.5 * k), new THREE.Vector3(CX - 0.02, 0.58, 0)]; }
    if (t < 47.47) { const k = (t - 43.35) / 4.12; const d = 1.55 - 0.45 * SQ(clamp(k / 0.4)) + 0.25 * SQ(clamp((k - 0.75) / 0.25)); return [recon.position.clone().add(new THREE.Vector3(0.08 * Math.sin(k * 2), 0.05, d)), recon.position.clone().add(new THREE.Vector3(0, 0.05, 0))]; }
    if (t < 55.89) { const k = SQ(clamp((t - 47.47) / 8.4)); const c = new THREE.Vector3(DX + 6, 0.03, 0.08); return [c.clone().add(new THREE.Vector3(0.1 - 0.2 * k, 0.42 - 0.08 * k, 0.7 - 0.12 * k)), c]; }
    const k = SQ(clamp((t - 55.89) / 4.1)); return [new THREE.Vector3(PALX + 2.1 - 0.4 * k, 0.75 - 0.1 * k, 2.3 - 0.3 * k), new THREE.Vector3(PALX + 0.25, 0.35, 0)];
  };
  S.onFrame((t) => {
    S._t = t;
    man.update(t);
    const [cp, ct] = shot(t); S.camera.position.copy(cp); S.camera.lookAt(ct); S.camera.near = (t >= 10.09 && t < 13.99) || (t >= 47.47 && t < 55.89) ? 0.01 : 0.05; S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld();
    const sz = t >= 13.99 && t < 34.95 ? 9 : 3; S.key.target.position.copy(ct); S.key.position.copy(ct).add(new THREE.Vector3(-2.5, 6, 4).multiplyScalar(sz / 3)); Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.1, far: 60 }); S.key.shadow.camera.updateProjectionMatrix();
    const sw = Math.sin(t * 1.4) * 0.25; torch.intensity = t < 10.09 ? 12 : 0; torch.position.set(AX + 0.4 + sw, 1.6, 1.2); torch.target.position.set(AX + sw * 0.6, 0.05, 0);
    const rk = kf([[3.6, 0], [4.05, 1, "out"]], t); const sp = 1 + 0.4 * (1 - rk); bm.opacity = Math.min(1, rk * 2);
    brk.forEach((g) => { const { sx, sy } = g.userData; g.position.set(AX - 2.05 + sx * 1.75 * sp, sy < 0 ? 0.08 + 0.2 * (sp - 1) : 1.22 + 0.3 * (sp - 1), 0.0); g.visible = t > 3.6 && t < 10.09; });
    drawSheet(t);
    { const k = land(t, 10.2, 0.45); heroBar.position.y = PLAT_TOP + (1 - k) * 0.25; heroBar.visible = t >= 10.2 && t < 13.99; drawLcd(t < 10.52 ? 0 : 0.44 * SQ(clamp((t - 10.6) / 1.5))); }
    const spread = clamp((t - 14.3) / 3.4);
    for (let i = 0; i < NB; i++) { const p = fieldPos[i]; const r0 = rank[i] / NB; const a = p[3] ? 0 : clamp((spread - r0) * 14); const y = (1 - land(a, 0, 1)) * 0.06;   /* low drop: never crosses the low camera */
      const jx = Math.sin(i * 12.9898) * 0.012, jz = Math.cos(i * 78.233) * 0.01; dummy.position.set(p[0] + jx, a > 0 ? y : -1, p[1] + jz); dummy.rotation.set(0, Math.sin(i * 4.1) * 0.12, 0); /* length along x, fits the 0.215 m pitch: bars never overlap */ dummy.scale.setScalar(a > 0 ? 1 : 0.0001); dummy.updateMatrix(); field.setMatrixAt(i, dummy.matrix); }
    field.instanceMatrix.needsUpdate = true; field.visible = t > 14.2 && t < 34.95;
    man.root.visible = t > 13.99 && t < 34.95;
    if (t >= 13.99 && t < 22.3) { const n = Math.min(6800, Math.round(6800 * clamp((t - 14.3) / 3.4) * 1.0));   /* tracks the spreading bars */ cnt1.set(n.toLocaleString("en-GB") + (n === 1 ? " BAR" : " BARS")); }
    if (t >= 18.53 && t < 22.3) { const w = Math.round(3000 * SQ(clamp((t - 18.6) / 1.8))); cnt2.set(t > 20.43 ? "3 TONNES" : w.toLocaleString("en-GB") + " KG"); }
    if (t >= 23.97 && t < 34.9) { const v = Math.round(370000000 * SQ(clamp((t - 24.2) / 2.6)) / 100000) * 100000; cnt1.set("$" + v.toLocaleString("en-US")); }
    if (t >= 34.95 && t < 36.7) { const y = Math.round(2026 - 43 * SQ(clamp((t - 35.0) / 1.2))); year.set(String(y)); }
    if (t >= 40.71) { const v = Math.round(26000000 * SQ(clamp((t - 40.71) / 1.6)) / 100000) * 100000; cnt2.set("£" + v.toLocaleString("en-GB")); }
    { const k = land(t, 36.9, 0.45); goldStack.position.y = PL_TOP + (1 - k) * 0.6; goldStack.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 36.9) / 0.08))); goldStack.visible = t >= 36.9 && t < 43.35; }
    dias.forEach(({ d, x, z, ry }, i) => { const k = land(t, 38.19 + i * 0.07, 0.4); const s = (0.16 + (i % 3) * 0.03) * Math.max(0.0001, Math.min(1, (t - (38.19 + i * 0.07)) / 0.08)); d.scale.setScalar(s); d.position.set(x, PL_TOP + 0.43 * s + 0.001 + (1 - k) * 0.4, z); d.rotation.set(0, ry + t * 0.3, 0); d.visible = t >= 38.19 + i * 0.07 && t < 43.35; });
    cashC.forEach((n, i) => { const k = land(t, 39.35 + i * 0.1, 0.4); n.position.y = PL_TOP + (1 - k) * 0.4; n.scale.setScalar(Math.max(0.0001, Math.min(1, (t - (39.35 + i * 0.1)) / 0.08))); n.visible = t >= 39.35 + i * 0.1 && t < 43.35; });
    recon.scale.setScalar(popScale(t, 43.35, Infinity, 0.4));
    { const sh = kf([[50.63, 0], [51.6, 1, "inOut"]], t); bigBar.scale.setScalar(1.7 - 0.7 * sh); bigBar.position.x = DX + 6 - 0.2 + 0.06 * sh; bigBar.visible = t >= 47.47; }
    { const k = land(t, 48.91, 0.4); realBar.position.y = (1 - k) * 0.25; realBar.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 48.91) / 0.08))); realBar.visible = t >= 48.91; }
    dimBig.position.set(bigBar.position.x - 0.05, 0.003, -0.13); dimBig.material.opacity = popScale(t, 47.6, Infinity, 0.3); dimBig.visible = t > 47.6;
    dimReal.position.set(realBar.position.x + 0.03, 0.003, 0.15); dimReal.material.opacity = popScale(t, 53.11, Infinity, 0.3); dimReal.visible = t > 53.11;
    { const k = SQ(clamp((t - 55.95) / 2.2)); truck.position.set(PALX + 1.95 - 1.25 * k, 0, 0); truck.userData.handle.rotation.z = 0.35 - (t > 58.35 ? 0.35 * Math.max(0, Math.sin((t - 58.35) * Math.PI / 0.55)) : 0); const lift = kf([[58.4, 0], [58.75, 0.025, "out"], [58.95, 0.025], [59.3, 0.05, "out"], [59.5, 0.05], [59.85, 0.07, "out"]], t); pallet.position.y = lift; forks.forEach((f) => (f.position.y = 0.03 + lift)); }
    for (const [lb, txt, t0, t1, tout, y] of W) { const n = txt.startsWith("“") || txt.startsWith("THEY HAD") ? Math.max(1, Math.ceil(clamp((t - t0) / (t1 - t0)) * txt.length)) : txt.length; lb.set(txt.slice(0, n)); const on = t >= t0 && t < tout + 0.25; const pop = ease.out(clamp((t - t0) / 0.18)), fade = 1 - clamp((t - tout) / 0.25);
      lb.sp.position.copy(NDC(0, y)); lb.size(on ? 0.85 + 0.15 * pop : 0.0001); lb.sp.material.opacity = on ? pop * fade : 0; lb.sp.visible = on && lb.sp.material.opacity > 0.01; }
    const showC = (lb, wins, y, x = 0) => { let sc2 = 0; for (const [a, b] of wins) sc2 = Math.max(sc2, popScale(t, a, b, 0.22)); lb.sp.position.copy(NDC(x, y)); lb.size(Math.max(0.0001, sc2)); lb.sp.visible = sc2 > 0.002; };
    showC(cnt1, [[14.3, 22.1], [24.2, 34.7]], -0.8, t < 23 ? -0.42 * SQ(clamp((t - 18.3) / 0.35)) : 0);
    showC(cnt2, [[18.6, 22.1], [40.71, 43.1]], -0.8, t < 23 ? 0.42 : 0);
    showC(year, [[34.95, 36.5]], 0.05);
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
