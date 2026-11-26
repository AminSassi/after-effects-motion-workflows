// Gap 16 = Chunks 89-90 (22:00-22:30, 30 s). v2 rebuild: four sets, an event on every phrase.
// A FOUNDRY 0-7.09: copper + brass chunks drop into the crucible, it tilts and pours into a sliding mould, four bars fill,
//   lift out onto a pallet ("sold back"), the stack grows with the GBP counter ("13 million").
// B FULL CIRCLE 7.09-12.37: a gold ring track: furnace -> JOHNSON MATTHEY bank (bought) ... the loop closes through UNIT 7 (stolen from).
// C BATH RAID 12.37-18.87: police cars pull up at Palmer's house, officers walk to the shed, one opens the doors: the furnace glows.
//   TENERIFE 18.87-21.31: the real press photo of Palmer on holiday, on a beach set.
// D KENT, NIGHT 21.31-30: date, DC John Fordham (real photo dossier card), the surveillance unit behind the wall, binocular POV on Noye's house.
import { Stage, THREE, kf, spline, popScale, clamp, MAT, roundedBox, Walker, land } from "../lib/stage.js";
import { printPlane, makeGoldBar, dynLabel, armChain, reachIK, fingerCurl, findBone } from "../lib/kit.js";

window.NF = 750;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.05; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 14, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.position.x = 40; floor.receiveShadow = true; sc.add(floor);
  let hemi = null; sc.traverse((o) => { if (o.isHemisphereLight) hemi = o; });
  const heads = [];
  const head = (txt, tin, tout, light = false, y = 0.58, k = 0.072) => { k = Math.min(0.098, Math.max(k, 0.07 * txt.length / 20)); const d = dynLabel(S, { k, light }); d.set(txt); const h = { d, tin, tout, y }; heads.push(h); return h; };
  const mk = (geo, mat, x, y, z, parent = sc) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const signTex = (lines, w = 512, h = 160) => canvasTex(w, h, (c) => { c.fillStyle = "#f4f4f6"; c.textAlign = "center"; lines.forEach(([t, sz, y]) => { c.font = `700 ${sz}px Montserrat`; c.fillText(t, w / 2, y); }); });
  const dark = MAT.gloss(), steelM = new THREE.MeshStandardMaterial({ color: 0x6a6a70, metalness: 0.7, roughness: 0.4 });
  const goldGlow = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffa640, emissiveIntensity: 1.6, roughness: 0.3 });
  const goldM = new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 1, roughness: 0.28 });

  // ================= A: FOUNDRY =================
  mk(new THREE.BoxGeometry(1.4, 0.06, 0.8), dark, 0.75, 0.57, 0); for (const [x, z] of [[0.12, -0.34], [1.38, -0.34], [0.12, 0.34], [1.38, 0.34]]) mk(new THREE.BoxGeometry(0.05, 0.54, 0.05), dark, x, 0.27, z);
  for (const z of [-0.32, 0.32]) mk(new THREE.BoxGeometry(0.06, 1.1, 0.06), dark, -0.05, 0.55, z);
  mk(new THREE.CylinderGeometry(0.018, 0.018, 0.7, 12), steelM, -0.05, 1.08, 0).rotation.x = Math.PI / 2;
  const cru = new THREE.Group(); cru.position.set(-0.05, 1.08, 0); sc.add(cru);
  const potM = new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.7, side: THREE.DoubleSide });
  mk(new THREE.CylinderGeometry(0.2, 0.14, 0.34, 40, 1, true), potM, 0, 0.0, 0, cru); mk(new THREE.CircleGeometry(0.14, 40), potM, 0, -0.17, 0, cru).rotation.x = Math.PI / 2;
  const lip = new THREE.Object3D(); lip.position.set(0.2, 0.15, 0); cru.add(lip);
  const molten = mk(new THREE.CircleGeometry(0.185, 40), goldGlow, 0, 0.11, 0, cru); molten.rotation.x = -Math.PI / 2;
  const glow = new THREE.PointLight(0xffb060, 5, 2.5, 1.6); glow.position.set(0, 0.25, 0); cru.add(glow);
  cru.traverse((o) => { o.userData.noSolid = true; });
  const streamM = new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff8a1a, emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.3 }); const stream = mk(new THREE.CylinderGeometry(0.011, 0.016, 1, 12), streamM, 0, 0, 0); stream.userData.noSolid = true; stream.userData.allowPop = true;
  const chips = []; for (let i = 0; i < 8; i++) { const c = mk(new THREE.BoxGeometry(0.06, 0.035, 0.045), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xb87333 : 0xc9a24a, metalness: 1, roughness: 0.35 }), 0, 0, 0); c.userData.noSolid = true; c.userData.allowPop = true; chips.push(c); }
  const mould = new THREE.Group(); sc.add(mould); mk(roundedBox(0.3, 0.07, 0.62, 0.015), dark, 0, 0.035, 0, mould);
  const CZ = [-0.21, -0.07, 0.07, 0.21];
  const fills = CZ.map((z) => { const f = mk(new THREE.BoxGeometry(0.22, 0.05, 0.11), goldGlow.clone(), 0, 0.07, z, mould); f.scale.y = 0.0001; f.userData.allowPop = true; f.userData.noSolid = true; return f; });
  mould.traverse((o) => (o.userData.noSolid = true));
  const PX = 0.155;
  const palX = 2.2; mk(new THREE.BoxGeometry(1.0, 0.12, 0.8), new THREE.MeshStandardMaterial({ color: 0xc8b48a, roughness: 0.9 }), palX, 0.06, 0);
  const stack = []; for (let i = 0; i < 28; i++) { const b = makeGoldBar(1.0); b.material = goldM; const L = Math.floor(i / 8), k = i % 8; b.userData.home = new THREE.Vector3(palX - 0.33 + (k % 4) * 0.22, 0.12 + 0.045 + L * 0.075, -0.13 + Math.floor(k / 4) * 0.26); b.userData.allowPop = true; sc.add(b); stack.push(b); }
  const money = head("", 4.25, 7.0, false, 0.58, 0.085);
  head("MELTED WITH COPPER + BRASS", 0.1, 2.0, false);
  head("SOLD BACK INTO THE MARKET", 2.1, 4.1, false);

  // ================= B: FULL CIRCLE =================
  const BX = 20, R = 2.0;
  const ang = (a) => new THREE.Vector3(BX + Math.cos(a) * R, 0, Math.sin(a) * R);
  const A_FUR = Math.PI * 0.15, A_JM = -Math.PI / 2, A_U7 = Math.PI * 0.85;
  const building = (w, h, d, lines, a) => { const p = ang(a); const g = new THREE.Group(); g.position.set(BX + Math.cos(a) * R * 1.4, 0, Math.sin(a) * R * 1.4); g.rotation.y = Math.atan2(BX - g.position.x, -g.position.z); sc.add(g);
    mk(roundedBox(w, h, d, 0.04), dark, 0, h / 2, 0, g); const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, w * 0.92 * 0.3), new THREE.MeshBasicMaterial({ map: signTex(lines), transparent: true, toneMapped: false })); s.position.set(0, h * 0.72, d / 2 + 0.005); g.add(s);
    mk(new THREE.BoxGeometry(w * 0.3, h * 0.42, 0.02), new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.5 }), 0, h * 0.21, d / 2 + 0.01, g); return g; };
  const jm = building(1.3, 1.0, 0.8, [["JOHNSON MATTHEY", 46, 70], ["BANKERS", 36, 128]], A_JM);
  const u7 = building(1.2, 0.8, 0.8, [["UNIT 7", 56, 80], ["HEATHROW", 32, 130]], A_U7);
  const furB = building(0.9, 0.7, 0.7, [["FURNACE", 52, 100]], A_FUR);
  const TAU = Math.PI * 2, wrap = (x) => ((x % TAU) + TAU) % TAU;
  const L1 = wrap(A_FUR - A_JM);   // furnace -> JM going clockwise (decreasing angle)
  const ringSegs = []; for (let i = 0; i < 96; i++) { const a0 = (i / 96) * TAU, a1 = ((i + 0.55) / 96) * TAU; const p0 = ang(a0), p1 = ang(a1); const m = mk(new THREE.BoxGeometry(p0.distanceTo(p1), 0.012, 0.05), goldM, (p0.x + p1.x) / 2, 0.008, (p0.z + p1.z) / 2); m.rotation.y = -Math.atan2(p1.z - p0.z, p1.x - p0.x); m.scale.setScalar(0.0001); m.userData.back = wrap(A_FUR - a0); m.userData.allowPop = true; m.userData.noSolid = true; ringSegs.push(m); }
  const rider = makeGoldBar(1.4); rider.material = goldM; sc.add(rider); rider.userData.noSolid = true; rider.userData.allowPop = true;
  head("1983 · STOLEN FROM UNIT 7", 10.0, 12.3, true, -0.74);
  head("BOUGHT BY JOHNSON MATTHEY BANKERS", 7.15, 9.05, false);
  head("THE VERY COMPANY IT WAS STOLEN FROM", 9.15, 12.3, false);

  // ================= C: BATH RAID =================
  const CX = 40;
  const house = new THREE.Group(); house.position.set(CX - 1.7, 0, -1.6); sc.add(house); mk(new THREE.BoxGeometry(2.0, 1.5, 1.4), S.wallMat, 0, 0.75, 0, house);
  { const rf = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.1, 3), dark); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 6; rf.scale.set(1, 1, 0.55); rf.position.set(0, 1.75, 0); rf.castShadow = true; house.add(rf); }
  for (const x of [-0.55, 0.55]) mk(new THREE.BoxGeometry(0.35, 0.35, 0.02), dark, x, 0.95, 0.71, house);
  const shed = new THREE.Group(); shed.position.set(CX + 0.8, 0, -0.8); sc.add(shed);
  const shM = new THREE.MeshStandardMaterial({ color: 0x8a8a90, roughness: 0.85 });
  mk(new THREE.BoxGeometry(1.0, 1.15, 0.04), shM, 0, 0.575, -0.43, shed); for (const sx of [-1, 1]) mk(new THREE.BoxGeometry(0.04, 1.15, 0.9), shM, sx * 0.48, 0.575, 0, shed);
  mk(new THREE.BoxGeometry(1.1, 0.05, 1.0), dark, 0, 1.18, 0, shed);
  const doors = [-1, 1].map((sx) => { const h = new THREE.Group(); h.position.set(sx * 0.46, 0, 0.45); shed.add(h); mk(new THREE.BoxGeometry(0.45, 1.1, 0.03), shM, -sx * 0.225, 0.56, 0, h); mk(new THREE.BoxGeometry(0.03, 0.08, 0.03), dark, -sx * 0.4, 0.95, 0.03, h); return h; });
  mk(new THREE.BoxGeometry(0.46, 0.62, 0.36), new THREE.MeshStandardMaterial({ color: 0x4a4a4e, roughness: 0.95 }), 0, 0.31, -0.18, shed);
  const mouth = mk(new THREE.PlaneGeometry(0.22, 0.16), goldGlow.clone(), 0, 0.34, 0.002, shed); mouth.material.emissiveIntensity = 0;
  const fLight = new THREE.PointLight(0xffb060, 0, 3, 1.5); fLight.position.set(0, 0.45, 0.1); shed.add(fLight);
  const makeCar = () => { const g = new THREE.Group(); sc.add(g); const body = new THREE.MeshStandardMaterial({ color: 0xe8e8ec, roughness: 0.4, metalness: 0.2 });
    mk(roundedBox(1.15, 0.3, 0.52, 0.06), body, 0, 0.3, 0, g); mk(roundedBox(0.6, 0.24, 0.48, 0.06), new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.2 }), 0.05, 0.55, 0, g);
    mk(new THREE.BoxGeometry(1.16, 0.06, 0.53), dark, 0, 0.3, 0, g);
    const wheels = []; for (const [x, z] of [[-0.36, -0.25], [0.36, -0.25], [-0.36, 0.25], [0.36, 0.25]]) { const w = mk(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 20), dark, x, 0.11, z, g); w.rotation.x = Math.PI / 2; wheels.push(w); }
    const bar = mk(new THREE.BoxGeometry(0.22, 0.05, 0.1), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 }), 0.05, 0.7, 0, g); g.userData = { wheels, bar }; return g; };
  const cars = [makeCar(), makeCar()];
  const CAR_STOP = [[CX + 2.3, 0.75], [CX + 3.7, 0.55]];
  const josh = await S.load("/assets/chars/josh2.glb"), leonard = await S.load("/assets/chars/leonard2.glb");
  const cop1 = new Walker(S, leonard, { path: [[0, CX + 8, 1.45], [13.0, CX + 8, 1.45], [15.0, CX + 1.4, 1.45], [16.3, CX + 0.76, 0.1, "out"], [17.2, CX + 0.76, 0.1], [17.8, CX + 0.95, 0.4, "inOut"]], face: [[0, -Math.PI / 2], [15.0, -Math.PI / 2], [15.6, -2.6], [16.2, Math.PI]] });
  const cop2 = new Walker(S, josh, { path: [[0, CX + 8.6, 1.95], [13.3, CX + 8.6, 1.95], [15.4, CX + 1.9, 1.95], [16.6, CX + 1.6, 0.75, "out"]], face: [[0, -Math.PI / 2], [15.4, -Math.PI / 2], [16.0, Math.PI * 0.95]] });
  const c1R = armChain(cop1.root, "Right");
  const handleW = (i) => { shed.updateMatrixWorld(true); return doors[i].localToWorld(new THREE.Vector3(i ? -0.4 : 0.4, 0.95, 0.05)); };
  const c1hand = () => { cop1.root.updateMatrixWorld(true); return c1R.hand.getWorldPosition(new THREE.Vector3()); };
  S.contact("officer's hand on the shed door", c1hand, () => handleW(0), 16.95, 17.18, 0.08);
  head("JAN 1985 · POLICE RAID PALMER'S, BATH", 12.45, 17.3, false);
  head("THEY FOUND THE FURNACE", 17.45, 18.8, true);
  const TX = 50;
  const sand = mk(new THREE.CircleGeometry(3.2, 64), new THREE.MeshStandardMaterial({ color: 0xd9d4c8, roughness: 1 }), TX, 0.004, 0); sand.rotation.x = -Math.PI / 2;
  const palm = new THREE.Group(); palm.position.set(TX + 0.9, 0, -0.7); sc.add(palm);
  for (let i = 0; i < 8; i++) { const s = mk(new THREE.CylinderGeometry(0.045 - i * 0.003, 0.05 - i * 0.003, 0.3, 10), new THREE.MeshStandardMaterial({ color: 0x6a5e50, roughness: 1 }), -i * i * 0.006, 0.15 + i * 0.29, 0, palm); s.rotation.z = i * 0.04; }
  const leaves = []; for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.16, 8, 1), new THREE.MeshStandardMaterial({ color: 0x3a3a3e, side: THREE.DoubleSide, roughness: 0.8 })); const p = l.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k) + 0.45; p.setY(k, p.getY(k) * (1 - x / 1.0)); p.setZ(k, -x * x * 0.35); } l.geometry.computeVertexNormals(); const g = new THREE.Group(); g.position.set(-0.4, 2.35, 0); g.rotation.y = (i / 7) * TAU; g.add(l); l.position.x = 0.45; l.castShadow = true; palm.add(g); leaves.push(g); }
  mk(roundedBox(0.5, 0.08, 1.1, 0.03), new THREE.MeshStandardMaterial({ color: 0xf0f0f2, roughness: 0.6 }), TX - 0.9, 0.3, 0.3).rotation.y = 0.4;
  const pw = await printPlane("/assets/prints/palmer_wife.jpg", 0.75, 0.015); pw.position.set(TX, 0.06 + 0.75 * pw.userData.aspect / 2, 0); sc.add(pw); pw.traverse((o) => (o.userData.allowPop = true));
  mk(new THREE.BoxGeometry(0.5, 0.06, 0.12), dark, TX, 0.03, -0.02);
  head("PALMER: ON HOLIDAY IN TENERIFE", 18.95, 21.25, false, -0.74);

  // ================= D: KENT, NIGHT =================
  const DX = 70;
  mk(new THREE.BoxGeometry(5, 0.9, 0.25), new THREE.MeshStandardMaterial({ color: 0x6a6a6e, roughness: 1 }), DX, 0.45, 0.6);
  for (let i = 0; i < 16; i++) { const x = DX - 4 + ((i * 0.61) % 8), z = -1.2 - ((i * 1.37) % 2.4); if (Math.abs(x - DX - 0.2) < 1.6) continue; const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g); mk(new THREE.CylinderGeometry(0.06, 0.08, 1.0, 8), dark, 0, 0.5, 0, g); mk(new THREE.ConeGeometry(0.5, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0x2e2e32, roughness: 1 }), 0, 1.7, 0, g); }
  const nh = new THREE.Group(); nh.position.set(DX + 0.2, 0, -4.5); sc.add(nh); mk(new THREE.BoxGeometry(2.6, 1.6, 1.4), new THREE.MeshStandardMaterial({ color: 0x5a5a60, roughness: 0.9 }), 0, 0.8, 0, nh);
  { const rf = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.7, 3), dark); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 6; rf.scale.set(1, 1, 0.6); rf.position.set(0, 1.85, 0); nh.add(rf); }
  const winM = new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffd27a, emissiveIntensity: 0 });
  for (const [x, y] of [[-0.8, 1.05], [0, 1.05], [0.8, 1.05], [-0.8, 0.45], [0.8, 0.45]]) mk(new THREE.PlaneGeometry(0.32, 0.3), winM, x, y, 0.705, nh);
  const nLight = new THREE.PointLight(0xffd8a0, 0, 4, 1.5); nLight.position.set(0, 1.0, 1.0); nh.add(nLight);
  const ford = new Walker(S, josh, { path: [[0, DX - 0.55, 1.15]], face: [[0, Math.PI]] });
  const mate = new Walker(S, leonard, { path: [[0, DX + 0.45, 1.2]], face: [[0, Math.PI * 1.05]] });
  const fA = [armChain(ford.root, "Left"), armChain(ford.root, "Right")];
  const bino = new THREE.Group(); sc.add(bino); for (const x of [-0.035, 0.035]) { const c = mk(new THREE.CylinderGeometry(0.024, 0.03, 0.1, 18), dark, x, 0, 0, bino); c.rotation.x = Math.PI / 2; } bino.traverse((o) => (o.userData.noSolid = true));
  const dossier = (() => { const tex = canvasTex(600, 760, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 600, 760); c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 600, 96); c.fillStyle = "#f6f6f4"; c.font = "700 36px Montserrat"; c.fillText("METROPOLITAN POLICE", 36, 62);
      c.fillStyle = "#0a0a0c"; c.font = "700 46px Montserrat"; c.fillText("DC JOHN FORDHAM", 36, 590); c.fillStyle = "#6a6a70"; c.font = "600 30px Montserrat"; c.fillText("SCOTLAND YARD · SURVEILLANCE", 36, 640); c.fillText("26 · 01 · 1985", 36, 690); });
    const g = new THREE.Group(); sc.add(g); const card = mk(new THREE.PlaneGeometry(0.42, 0.532), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 0, 0, g); card.userData.noSolid = true; card.userData.allowPop = true; return g; })();
  const fp = await printPlane("/assets/prints/fordham.png", 0.36, 0.0); dossier.add(fp); fp.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; });
  { const asp = fp.userData.aspect; const s = Math.min(1, 0.27 / (0.36 * asp)); fp.scale.setScalar(s); fp.position.set(0, 0.266 - 0.06 - 0.36 * asp * s / 2, 0.003); }
  const vig = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 576, (c) => { c.fillStyle = "#050506"; c.fillRect(0, 0, 1024, 576); c.globalCompositeOperation = "destination-out"; for (const x of [370, 654]) { const gr = c.createRadialGradient(x, 288, 150, x, 288, 250); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.beginPath(); c.arc(x, 288, 250, 0, TAU); c.fill(); } }), transparent: true, toneMapped: false, depthTest: false }));
  vig.renderOrder = 999; vig.userData.allowPop = true; vig.userData.noSolid = true; S.camera.add(vig); sc.add(S.camera); vig.visible = false;
  head("26 JANUARY 1985", 21.35, 24.2, true, 0.58, 0.085);
  
  head("SCOTLAND YARD SURVEILLANCE", 26.25, 27.85, true, -0.74);
  head("WATCHING NOYE'S HOME IN KENT", 27.95, 31, true, -0.74, 0.07);

  // ================= camera =================
  const CA = [[0.0, [-1.4, 1.7, 2.3, -0.05, 1.0, 0.0]], [1.2, [-0.9, 1.45, 2.1, 0.1, 0.9, 0.0]], [2.09, [0.9, 1.55, 2.5, 0.2, 0.85, 0.0]], [3.2, [2.1, 1.55, 2.7, 1.3, 0.55, 0.0]],
    [4.19, [3.3, 0.9, 1.8, palX, 0.3, 0.0]], [5.6, [3.0, 1.3, 2.0, palX, 0.35, 0.0]], [7.09, [1.6, 1.6, 2.2, palX, 0.4, 0.0]]];
  const CB = [[7.09, [BX + 3.2, 1.2, 2.4, BX + 1.6, 0.3, 0.2]], [8.2, [BX + 2.2, 1.5, 0.9, BX + 0.0, 0.4, -2.4]], [9.15, [BX + 3.8, 3.6, 5.2, BX, 0.2, -0.2]], [12.37, [BX - 3.8, 3.3, 4.8, BX, 0.2, -0.2]]];
  const CC = [[12.37, [CX + 5.0, 1.0, 2.6, CX + 2.8, 0.4, 0.6]], [14.0, [CX + 3.4, 2.6, 4.4, CX + 1.4, 0.5, 0.0]], [15.6, [CX + 2.6, 2.4, 3.9, CX + 1.0, 0.6, -0.3]], [17.0, [CX - 0.2, 1.5, 2.0, CX + 0.8, 0.6, -0.6]], [18.87, [CX - 0.15, 1.15, 1.25, CX + 0.8, 0.45, -0.75]]];
  const CT = [[18.87, [TX + 1.4, 1.2, 1.9, TX, 0.65, 0.0]], [21.31, [TX - 1.3, 1.05, 1.7, TX, 0.65, 0.0]]];
  const CD = [[21.31, [DX + 1.5, 4.5, 5.0, DX, 0.4, -1.0]], [24.35, [DX - 1.9, 1.3, 3.2, DX - 0.85, 1.05, 1.5]], [26.21, [DX + 2.5, 1.5, 3.5, DX, 1.0, 0.9]], [27.91, [DX + 1.9, 1.35, 3.0, DX, 1.0, 0.9]]];
  const CP = [[27.91, [DX - 0.55, 1.62, 1.03, DX + 0.2, 1.0, -4.5]], [30.0, [DX - 0.55, 1.62, 1.0, DX + 0.2, 1.0, -4.5]]];
  S.cut(7.09); S.cut(12.37); S.cut(18.87); S.cut(21.31); S.cut(27.91);

  S.onFrame((t) => {
    S._t = t;
    const c = spline(t < 7.09 ? CA : t < 12.37 ? CB : t < 18.87 ? CC : t < 21.31 ? CT : t < 27.91 ? CD : CP, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]);
    S.camera.fov = t >= 27.91 ? 34 - 16 * SQ(clamp((t - 27.91) / 1.6)) : 34; S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld();
    const tg = new THREE.Vector3(c[3], 0, c[5]); S.key.target.position.copy(tg); S.key.position.copy(tg).add(new THREE.Vector3(-3, 7, 5));
    Object.assign(S.key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 25 }); S.key.shadow.camera.updateProjectionMatrix();
    const night = t >= 21.31 ? 1 : 0; S.key.intensity = 2.4 * (1 - 0.82 * night); if (hemi) hemi.intensity = 0.9 * (1 - 0.8 * night); sc.environmentIntensity = 0.55 * (1 - 0.75 * night);
    sc.background.setScalar(night ? 0.16 : 0.91); sc.fog.color.setScalar(night ? 0.16 : 0.91); S.wallMat.color.setScalar(night ? 0.3 : 0.91);
    winM.emissiveIntensity = night ? 1.4 : 0; nLight.intensity = night ? 3 : 0;

    // ---- A ----
    chips.forEach((ch, i) => { const t0 = 0.1 + i * 0.09; const u = clamp((t - t0) / 0.45); const p0 = new THREE.Vector3(-0.05 + Math.sin(i * 2.1) * 0.1, 1.9, Math.cos(i * 1.7) * 0.1); const p1 = new THREE.Vector3(-0.05 + Math.sin(i * 2.1) * 0.06, 1.19, Math.cos(i * 1.7) * 0.06);
      ch.position.copy(p0.lerp(p1, u * u)); ch.rotation.set(t * 3 + i, i, t * 2); const sink = clamp((t - t0 - 0.45) / 0.35); ch.scale.setScalar(Math.max(0.0001, Math.min(1, (t - t0 + 0.05) / 0.12) * (1 - sink))); ch.visible = t > t0 - 0.05 && sink < 1; });
    const tilt = kf([[1.0, 0], [1.55, 1, "inOut"], [3.0, 1], [3.5, 0, "inOut"]], t); cru.rotation.z = -1.15 * tilt; molten.material.emissiveIntensity = 1.6 + Math.sin(t * 9) * 0.2;
    cru.updateMatrixWorld(true); const lw = lip.getWorldPosition(new THREE.Vector3());
    const pourOn = t > 1.5 && t < 3.05; const MY = 0.7; stream.visible = pourOn; if (pourOn) { const h = Math.max(0.01, lw.y - MY); const grow = Math.min(1, (t - 1.5) / 0.12), shrink = Math.min(1, (3.05 - t) / 0.12); stream.scale.set(grow * shrink, h, grow * shrink); stream.position.set(lw.x, MY + h / 2, 0); }
    const slide = (t - 1.55) / 0.36; const ci = clamp(Math.floor(slide), 0, 3);
    const mz = t < 1.55 ? -CZ[0] : t > 3.0 ? -CZ[3] : -(CZ[ci] + (CZ[Math.min(3, ci + 1)] - CZ[ci]) * SQ(clamp((slide - ci - 0.72) / 0.28)));
    mould.position.set(lw.x, 0.6, mz);
    fills.forEach((f, i) => { const u = clamp((t - (1.58 + i * 0.36)) / 0.3); f.scale.y = Math.max(0.0001, u); f.position.y = 0.045 + 0.025 * u; f.material.emissiveIntensity = 1.6 * (1 - clamp((t - 3.0) / 0.4)) + 0.05; f.visible = t < 3.35; });
    stack.forEach((b, i) => { const t0 = i < 4 ? 3.35 + i * 0.12 : 4.2 + (i - 4) * 0.105; const from = i < 4 ? new THREE.Vector3(mould.position.x, 0.67, mould.position.z + CZ[i]) : b.userData.home.clone().add(new THREE.Vector3(0, 0.9, 0));
      const u = clamp((t - t0) / 0.42); const p = from.clone().lerp(b.userData.home, SQ(u)); if (i < 4) p.y += Math.sin(u * Math.PI) * 0.35; else p.y = b.userData.home.y + 0.9 * (1 - land(t, t0, 0.42));
      b.position.copy(p); b.visible = t > t0 - 0.02; b.scale.setScalar(i < 4 ? 1 : Math.max(0.0001, Math.min(1, (t - t0 + 0.02) / 0.12))); });
    { const n = clamp(Math.floor((t - 4.2) / 0.105) + 4, 4, 28); money.d.set("£" + Math.round(13 * n / 28) + " MILLION"); }
    // ---- B ----
    const draw1 = clamp((t - 7.15) / 1.6), draw2 = clamp((t - 9.2) / 2.6);
    ringSegs.forEach((m) => { const b = m.userData.back; const on = b <= L1 ? b / L1 <= draw1 && t > 7.1 : (b - L1) / (TAU - L1) <= draw2 && t > 9.15; m.scale.setScalar(on ? 1 : 0.0001); m.visible = on; });
    { const aR = t < 9.15 ? A_FUR - L1 * SQ(clamp((t - 7.2) / 1.6)) : A_JM - (TAU - L1) * SQ(clamp((t - 9.2) / 2.6)); rider.position.copy(ang(aR)).add(new THREE.Vector3(0, 0.06, 0)); rider.rotation.y = -aR; rider.visible = t > 7.09 && t < 12.37; }
    jm.scale.setScalar(1 + 0.06 * Math.sin(clamp((t - 8.75) / 0.4) * Math.PI)); u7.scale.setScalar(1 + 0.08 * Math.sin(clamp((t - 10.1) / 0.4) * Math.PI)); furB.scale.setScalar(1 + 0.06 * Math.sin(clamp((t - 11.6) / 0.4) * Math.PI));
    // ---- C ----
    cars.forEach((g, i) => { const [sx, sz] = CAR_STOP[i]; const t0 = 12.4 + i * 0.45; const u = clamp((t - t0) / 1.4); const e = 1 - Math.pow(1 - u, 3); g.position.set(sx + 6 * (1 - e), 0, sz); g.rotation.z = u >= 1 ? 0.03 * Math.sin(clamp((t - t0 - 1.4) / 0.35) * Math.PI) : 0;
      g.userData.wheels.forEach((w) => (w.rotation.y = -e * 18)); g.userData.bar.material.emissiveIntensity = Math.sin(t * 14 + i) > 0 ? 2.2 : 0.1; });
    cop1.update(t); cop2.update(t); cop1.root.visible = t > 12.9 && t < 18.87; cop2.root.visible = t > 13.2 && t < 18.87;
    doors[0].rotation.y = -1.55 * kf([[17.0, 0], [17.3, 0.12], [17.95, 1, "inOut"]], t); doors[1].rotation.y = 1.55 * kf([[17.15, 0], [17.85, 1, "inOut"]], t);
    { const w = kf([[16.6, 0], [16.9, 1, "out"], [17.32, 1], [17.6, 0]], t); if (w > 0) { findBone(cop1.root, /Spine1$/).rotateX(0.6 * w); findBone(cop1.root, /Spine2$/).rotateX(0.3 * w); cop1.root.updateMatrixWorld(true); const h0 = c1hand(); reachIK(c1R, h0.lerp(handleW(0), w), 24); fingerCurl(cop1.root, "Right", 0.8 * w, "x", 1); } }
    const fo = kf([[17.2, 0], [17.9, 1, "out"]], t); mouth.material.emissiveIntensity = 2.2 * fo + 0.25 * fo * Math.sin(t * 11); fLight.intensity = 5 * fo;
    // ---- Tenerife ----
    leaves.forEach((g, i) => (g.rotation.z = Math.sin(t * 1.6 + i) * 0.06)); pw.rotation.y = Math.sin(t * 0.8) * 0.06;
    // ---- D ----
    ford.update(t); mate.update(t);
    { ford.root.updateMatrixWorld(true); const hp = findBone(ford.root, /Head$/).getWorldPosition(new THREE.Vector3()); const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(ford.root.quaternion);
      const bp = hp.clone().addScaledVector(fw, 0.13).add(new THREE.Vector3(0, 0.03, 0)); bino.position.copy(bp); bino.lookAt(bp.clone().addScaledVector(fw, 1)); bino.visible = t >= 21.31 && t < 27.91;
      const sd = new THREE.Vector3(1, 0, 0).applyQuaternion(ford.root.quaternion); if (t >= 21.31) { fA.forEach((a, k) => reachIK(a, bp.clone().addScaledVector(sd, k ? -0.05 : 0.05).addScaledVector(fw, -0.02).add(new THREE.Vector3(0, -0.025, 0)), 24)); fingerCurl(ford.root, "Left", 0.7, "x", 1); fingerCurl(ford.root, "Right", 0.7, "x", 1); } }
    { const ds = popScale(t, 24.4, 27.8, 0.45); dossier.position.set(DX - 0.95, 1.0 + 0.03 * Math.sin(t), 1.75); dossier.rotation.set(0, 0.55, 0); dossier.scale.setScalar(Math.max(0.0001, ds)); dossier.visible = ds > 0.002; }
    { const hb2 = findBone(mate.root, /Head$/); if (t > 26.2 && t < 27.8) hb2.rotateY(0.4 * Math.sin(clamp((t - 26.2) / 1.6) * Math.PI)); }
    vig.visible = t >= 27.91; if (vig.visible) { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); vig.position.set(0, 0, -0.5); vig.scale.set(0.5 * th * S.camera.aspect * 1.02, 0.5 * th * 1.02, 1); }
    ford.root.visible = mate.root.visible = t >= 21.31 && t < 27.91;
    { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); for (const h of heads) { const s = popScale(t, h.tin, h.tout, 0.35); h.d.size(s * th / Math.tan(THREE.MathUtils.degToRad(17))); h.d.sp.visible = s > 0.002; h.d.sp.position.copy(S.camera.localToWorld(new THREE.Vector3(0, h.y * th, -1))); } }
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
