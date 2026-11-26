// Gap 17 = Chunks 92-97 (22:45-24:08, 83 s). v2 rebuild: six sets, an event on every phrase, real photos as prints.
// 1.79 "convicted of handling some of the stolen gold" | 4.19 "conspiring to evade VAT" | 5.89 "sentenced to 14 years"
// 10.15 "Police had found 11 gold bars hidden at his home" | 12.89 "banknotes with the serial prefix AE24" | 18.41 "raids on Noye and ... Brian Reader"
// 24.31 "Noye walked free in 1994 after serving 8 years" | 28.39 "Two years later, he killed Stephen Cameron in a road rage attack"
// 32.27 "finally released from that life sentence in 2019" | 36.85 "John Palmer was tried in 1987 ... acquitted"
// 42.09 "a timeshare empire in Tenerife" | 45.19 "in June 2015, he was shot dead at his home in Essex"
// 50.03 "laundered through accounts in Switzerland and Liechtenstein" | 53.77 "solicitor Michael Relton ... buy property"
// 59.77 "In 1988, Relton was sentenced to 12 years" | 64.15 "police found just 11 bars at Noye's home"
// 68.97 "Most of the 3 tons of gold was never recovered" | 72.79 "subscribe to Verion and turn on the bell" | 82.05 "See you in the next one"
// SETS: A court (0-10.15) | B Noye's house on the real aerial + AE24 note macro + raids (10.15-24.31) | C release road (24.31-36.85)
//       D Palmer (36.85-50.03) | E money map (50.03-64.15) | F the 11 bars vs the 3 tons (64.15-72.79) | G outro (72.79-83)
import { Stage, THREE, kf, spline, popScale, clamp, MAT, roundedBox, Walker, land } from "../lib/stage.js";
import { printPlane, makeGoldBar, makeBanknotes, dynLabel, loadTex, armChain, reachIK, fingerCurl, findBone } from "../lib/kit.js";

window.NF = 2075;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, x }; return t; }
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.03; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 14, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.position.x = 60; floor.receiveShadow = true; sc.add(floor);
  let hemi = null; sc.traverse((o) => { if (o.isHemisphereLight) hemi = o; });
  const heads = [];
  const head = (txt, tin, tout, light = false, y = 0.58, k = 0.07) => { k = Math.min(0.098, Math.max(k, 0.07 * txt.length / 20)); const d = dynLabel(S, { k, light }); d.set(txt); const h = { d, tin, tout, y }; heads.push(h); return h; };
  const mk = (geo, mat, x, y, z, parent = sc) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const dark = MAT.gloss(), charM = MAT.charcoal();
  const goldM = new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 1, roughness: 0.28 });
  const standPrint = async (url, w, x, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sc.add(g); const p = await printPlane(url, w, 0.012); const h = w * p.userData.aspect; p.position.set(0, 0.07 + h / 2, 0); g.add(p); mk(new THREE.BoxGeometry(w * 0.7, 0.07, 0.12), dark, 0, 0.035, -0.02, g); g.traverse((o) => (o.userData.allowPop = true)); g.userData.h = h; return g; };
  const plate = (txt, w = 0.5, light = false) => { const t = canvasTex(600, 110, (c) => { c.fillStyle = light ? "#f4f4f6" : "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = light ? "#0a0a0c" : "#f4f4f6"; c.font = "700 50px Montserrat"; c.textAlign = "center"; c.fillText(txt, 300, 72); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 110 / 600), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.userData.allowPop = true; m.userData.noSolid = true; return m; };
  const silTex = (name, sub) => canvasTex(500, 640, (c) => { c.fillStyle = "#d8d8dc"; c.fillRect(0, 0, 500, 640); c.fillStyle = "#1a1a1d"; c.beginPath(); c.ellipse(250, 220, 80, 95, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(90, 520); c.quadraticCurveTo(100, 330, 250, 320); c.quadraticCurveTo(400, 330, 410, 520); c.closePath(); c.fill(); c.fillStyle = "#0a0a0c"; c.fillRect(0, 540, 500, 100); c.fillStyle = "#f4f4f6"; c.font = "700 40px Montserrat"; c.textAlign = "center"; c.fillText(name, 250, 590); c.font = "600 24px Montserrat"; c.fillText(sub, 250, 625); });
  const josh = await S.load("/assets/chars/josh2.glb"), leonard = await S.load("/assets/chars/leonard2.glb");

  // ================= A: COURT (x = 0) =================
  mk(new THREE.BoxGeometry(4, 2.8, 0.1), S.wallMat, 0, 1.4, -1.3);
  const tallyT = canvasTex(1024, 300, () => {});
  const drawTally = (t) => { const { x } = tallyT.userData; x.clearRect(0, 0, 1024, 300); const n = clamp(Math.floor((t - 6.1) / 0.22) + 1, 0, 14); x.strokeStyle = "#1a1a1d"; x.lineWidth = 12; x.lineCap = "round";
    for (let i = 0; i < n; i++) { const grp = Math.floor(i / 5), k = i % 5; const gx = 60 + grp * 250; if (k < 4) { x.beginPath(); x.moveTo(gx + k * 40, 60); x.lineTo(gx + k * 40, 240); x.stroke(); } else { x.beginPath(); x.moveTo(gx - 20, 220); x.lineTo(gx + 150, 80); x.stroke(); } } tallyT.needsUpdate = true; };
  const tally = mk(new THREE.PlaneGeometry(1.6, 0.47), new THREE.MeshBasicMaterial({ map: tallyT, transparent: true, toneMapped: false }), 0.75, 1.75, -1.24); tally.userData.allowPop = true; tally.userData.noSolid = true;
  mk(new THREE.BoxGeometry(1.6, 0.05, 0.05), dark, -0.2, 0.95, 0.35); for (const x of [-1.0, -0.2, 0.6]) mk(new THREE.BoxGeometry(0.05, 0.95, 0.05), dark, x, 0.475, 0.35);
  const aNoye = await standPrint("/assets/prints/noye_mugshot.jpg", 0.75, -0.25, -0.15, 0.08); aNoye.position.y = 0.95; mk(new THREE.BoxGeometry(0.5, 0.95, 0.3), dark, -0.25, 0.475, -0.17);
  const aPlate = plate("KENNETH NOYE · 1986", 0.46); aPlate.position.set(-0.25, 0.8, -0.015); sc.add(aPlate);
  // scale of justice: gold bar vs a VAT ledger
  const scale = new THREE.Group(); scale.position.set(1.05, 0, 0.3); sc.add(scale); mk(new THREE.CylinderGeometry(0.02, 0.05, 0.8, 16), dark, 0, 0.4, 0, scale);
  const beam = new THREE.Group(); beam.position.y = 0.82; scale.add(beam); mk(new THREE.BoxGeometry(0.7, 0.025, 0.025), dark, 0, 0, 0, beam);
  const pans = [-0.33, 0.33].map((x) => { const pg = new THREE.Group(); pg.position.set(x, 0, 0); beam.add(pg); mk(new THREE.CylinderGeometry(0.003, 0.003, 0.22, 6), dark, 0, -0.11, 0, pg); mk(new THREE.CylinderGeometry(0.12, 0.1, 0.02, 24), MAT.chrome(), 0, -0.23, 0, pg); return pg; });
  const sBar = makeGoldBar(0.9); sBar.material = goldM; sBar.position.set(0, -0.2, 0); pans[0].add(sBar);
  const ledT = canvasTex(400, 520, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 400, 520); c.fillStyle = "#0a0a0c"; c.font = "700 54px Montserrat"; c.fillText("VAT", 30, 70); c.fillStyle = "#9a9aa0"; for (let i = 0; i < 10; i++) c.fillRect(30, 110 + i * 38, 200 + ((i * 53) % 120), 9); });
  const ledger = mk(new THREE.BoxGeometry(0.15, 0.025, 0.19), new THREE.MeshStandardMaterial({ color: 0xf6f6f4 }), 0, -0.208, 0, pans[1]); const ledTop = mk(new THREE.PlaneGeometry(0.15, 0.19), new THREE.MeshStandardMaterial({ map: ledT }), 0, -0.195, 0, pans[1]); ledTop.rotation.x = -Math.PI / 2;
  scale.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; });
  const spotA = new THREE.SpotLight(0xffffff, 0, 6, 0.28, 0.5, 1); spotA.position.set(-0.25, 3, 1.6); sc.add(spotA, spotA.target); spotA.target.position.set(-0.25, 1.2, -0.15);
  head("CONVICTED OF HANDLING THE GOLD", 1.85, 4.05, false);
  head("AND CONSPIRING TO EVADE VAT", 4.2, 5.8, false);
  head("14 YEARS", 5.95, 10.0, false, 0.58, 0.085);

  // ================= B: NOYE'S HOUSE ON THE AERIAL, THE AE24 NOTE, THE RAIDS (x = 20) =================
  const BX = 20;
  const aer = await printPlane("/assets/prints/noye_house.jpg", 3.2, 0.0); aer.rotation.x = -Math.PI / 2; aer.position.set(BX, 0.006, 0); sc.add(aer); aer.traverse((o) => (o.userData.noSolid = true));
  const house = new THREE.Group(); house.position.set(BX, 0.006, 0); house.scale.setScalar(0.55); sc.add(house);
  const hW = new THREE.MeshStandardMaterial({ color: 0xe8e8ec, roughness: 0.8 }); mk(new THREE.BoxGeometry(1.4, 0.04, 1.0), charM, 0, 0.02, 0, house);
  for (const [w, d, x, z] of [[1.4, 0.05, 0, -0.475], [1.4, 0.05, 0, 0.475], [0.05, 1.0, -0.675, 0], [0.05, 1.0, 0.675, 0]]) mk(new THREE.BoxGeometry(w, 0.7, d), hW, x, 0.37, z, house);
  const roof = new THREE.Group(); roof.position.set(0, 0.72, -0.5); house.add(roof); { const rf = mk(new THREE.CylinderGeometry(0.62, 0.62, 1.5, 3), dark, 0, 0.18, 0.5, roof); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 6; rf.scale.set(1, 1, 0.55); }
  house.traverse((o) => (o.userData.noSolid = true));
  const hBars = []; for (let i = 0; i < 11; i++) { const b = makeGoldBar(1.0); b.material = goldM; b.rotation.y = Math.PI / 2; b.position.set(-0.5 + (i % 6) * 0.2, 0.08 + Math.floor(i / 6) * 0.09, -0.05 + Math.floor(i / 6) * 0.03); house.add(b); b.userData.allowPop = true; b.userData.noSolid = true; hBars.push(b); }
  // the banknote macro (x = 26)
  const NX = 26;
  mk(new THREE.BoxGeometry(1.6, 0.05, 1.0), charM, NX, 0.75, 0);
  const noteT = canvasTex(1024, 540, (c) => { c.fillStyle = "#e8e6df"; c.fillRect(0, 0, 1024, 540); c.strokeStyle = "#5a5a60"; c.lineWidth = 6; c.strokeRect(24, 24, 976, 492); c.fillStyle = "#3a3a40"; c.font = "700 64px Montserrat"; c.fillText("BANK OF ENGLAND", 60, 110); c.font = "700 150px Montserrat"; c.fillText("£50", 700, 470);
    c.fillStyle = "#6a6a70"; for (let i = 0; i < 6; i++) c.fillRect(60, 170 + i * 30, 420 - i * 30, 8); c.fillStyle = "#1a1a1d"; c.font = "700 70px 'Courier New'"; c.fillText("AE24 381722", 60, 470); });
  const note = mk(new THREE.PlaneGeometry(0.62, 0.327), new THREE.MeshStandardMaterial({ map: noteT, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 }), NX, 0.777, 0.05); note.rotation.x = -Math.PI / 2; note.userData.noSolid = true;
  const notesUnder = makeBanknotes(0.8); notesUnder.position.set(NX + 0.45, 0.775, -0.2); sc.add(notesUnder);
  const mag = new THREE.Group(); sc.add(mag); { const r = mk(new THREE.TorusGeometry(0.08, 0.008, 12, 48), dark, 0, 0, 0, mag); r.rotation.x = Math.PI / 2; const gl = mk(new THREE.CircleGeometry(0.078, 40), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, transparent: true, opacity: 0.25 }), 0, 0, 0, mag); gl.rotation.x = -Math.PI / 2; const hd = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), dark, 0.16, 0, 0, mag); hd.rotation.z = Math.PI / 2; } mag.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; });
  // the raids (x = 32): two front doors pushed open by officers, torch beams inside
  const RX = 32;
  const doorsR = [-1.1, 1.1].map((dx, i) => { const g = new THREE.Group(); g.position.set(RX + dx, 0, 0); sc.add(g); mk(new THREE.BoxGeometry(1.2, 2.2, 0.15), S.wallMat, -0.95, 1.1, 0, g); mk(new THREE.BoxGeometry(1.2, 2.2, 0.15), S.wallMat, 0.95, 1.1, 0, g); mk(new THREE.BoxGeometry(0.7, 0.2, 0.15), S.wallMat, 0, 2.1, 0, g);
    const h = new THREE.Group(); h.position.set(-0.35, 0, -0.02); g.add(h); mk(new THREE.BoxGeometry(0.68, 1.98, 0.05), dark, 0.34, 0.99, 0, h); const pl = plate(i ? "READER" : "NOYE", 0.36, true); pl.position.set(i ? 0.62 : -0.62, 1.55, 0.08); g.add(pl);
    const beamL = new THREE.SpotLight(0xffffff, 0, 5, 0.3, 0.6, 1); beamL.position.set(0, 1.3, 0.6); g.add(beamL); g.add(beamL.target); beamL.target.position.set(0, 0.6, -2); return { g, h, beamL }; });
  const copsR = [0, 1].map((i) => { const x = RX + (i ? 1.1 : -1.1) + 0.1, t0 = 18.9 + i * 0.25; return new Walker(S, i ? josh : leonard, { path: [[0, x, 0.4], [t0 + 0.3, x, 0.4], [t0 + 1.0, x, 0.12, "inOut"]], face: [[0, Math.PI]] }); });
  const cRA = copsR.map((w) => armChain(w.root, "Right"));
  const doorEdge = (i) => { doorsR[i].g.updateMatrixWorld(true); return doorsR[i].h.localToWorld(new THREE.Vector3(0.5, 1.0, 0.04)); };
  copsR.forEach((w, i) => S.contact(`officer ${i + 1} pushes the door`, () => { w.root.updateMatrixWorld(true); return cRA[i].hand.getWorldPosition(new THREE.Vector3()); }, () => doorEdge(i), 18.9 + i * 0.25, 19.07 + i * 0.25, 0.08));
  head("11 GOLD BARS HIDDEN AT HIS HOME", 10.2, 12.75, false);
  head("NOTES WITH THE PREFIX AE24", 12.95, 18.25, true, -0.74);
  head("RAIDS ON NOYE AND BRIAN READER", 18.45, 24.1, false);

  // ================= C: RELEASE ROAD (x = 45) =================
  const CX = 45;
  const road = mk(new THREE.BoxGeometry(9, 0.01, 1.2), new THREE.MeshStandardMaterial({ color: 0x3a3a3e, roughness: 0.9 }), CX + 2, 0.005, 0.3);
  for (let i = 0; i < 18; i++) mk(new THREE.BoxGeometry(0.22, 0.012, 0.03), new THREE.MeshStandardMaterial({ color: 0xf4f4f6 }), CX - 2.2 + i * 0.5, 0.008, 0.3);
  mk(new THREE.BoxGeometry(0.15, 2.0, 1.6), S.wallMat, CX - 1.0, 1.0, -1.1); mk(new THREE.BoxGeometry(0.15, 2.0, 1.6), S.wallMat, CX - 1.0, 1.0, 1.7);
  const gate = new THREE.Group(); gate.position.set(CX - 1.0, 0, 0.3); sc.add(gate); for (let i = 0; i < 8; i++) mk(new THREE.CylinderGeometry(0.014, 0.014, 1.9, 8), dark, 0, 0.95, -0.45 + i * 0.13, gate); for (const y of [0.15, 1.8]) mk(new THREE.BoxGeometry(0.03, 0.04, 1.0), dark, 0, y, 0.0, gate); gate.traverse((o) => (o.userData.noSolid = true));
  const noyeW = new Walker(S, leonard, { path: [[0, CX - 1.6, 0.3], [24.9, CX - 1.6, 0.3], [27.6, CX + 0.4, 0.3]], face: [[0, Math.PI / 2]] });
  const post = (txt, x) => { const g = new THREE.Group(); g.position.set(x, 0, -0.45); sc.add(g); mk(new THREE.BoxGeometry(0.05, 0.9, 0.05), dark, 0, 0.45, 0, g); const p = plate(txt, 0.42, false); p.position.set(0, 1.0, 0.03); g.add(p); g.traverse((o) => (o.userData.allowPop = true)); return g; };
  const p1994 = post("1994", CX + 0.2), p1996 = post("1996", CX + 2.0), p2019 = post("2019", CX + 4.2);
  const car = new THREE.Group(); sc.add(car); { const body = new THREE.MeshStandardMaterial({ color: 0x4a4a50, roughness: 0.4, metalness: 0.3 }); mk(roundedBox(1.0, 0.26, 0.46, 0.05), body, 0, 0.26, 0, car); mk(roundedBox(0.5, 0.2, 0.42, 0.05), new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.2 }), -0.05, 0.47, 0, car);
    car.userData.wheels = []; for (const [x, z] of [[-0.32, -0.22], [0.32, -0.22], [-0.32, 0.22], [0.32, 0.22]]) { const w = mk(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 18), dark, x, 0.1, z, car); w.rotation.x = Math.PI / 2; car.userData.wheels.push(w); }
    car.userData.haz = [-1, 1].map((sz) => mk(new THREE.BoxGeometry(0.04, 0.07, 0.12), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffc860, emissiveIntensity: 0 }), -0.5, 0.3, sz * 0.15, car)); }
  const later = await standPrint("/assets/prints/noye_later.png", 0.5, CX + 4.9, -0.1, -0.35);
  head("1994 · NOYE WALKS FREE AFTER 8 YEARS", 24.4, 28.2, false);
  head("1996 · HE KILLED STEPHEN CAMERON IN A ROAD-RAGE ATTACK", 28.45, 32.1, true, -0.74);
  head("2019 · RELEASED FROM THE LIFE SENTENCE", 32.35, 36.7, false);

  // ================= D: PALMER (x = 60) =================
  const DX = 60;
  const dPal = await standPrint("/assets/prints/palmer_arrest.png", 0.75, DX - 0.6, -0.2, 0.2);
  const jus = new THREE.Group(); jus.position.set(DX + 0.45, 0, 0.2); sc.add(jus); mk(new THREE.CylinderGeometry(0.02, 0.06, 0.9, 16), dark, 0, 0.45, 0, jus); const jBeam = new THREE.Group(); jBeam.position.y = 0.92; jus.add(jBeam); mk(new THREE.BoxGeometry(0.6, 0.02, 0.02), MAT.chrome(), 0, 0, 0, jBeam);
  [-0.28, 0.28].forEach((x) => { const pg = new THREE.Group(); pg.position.x = x; jBeam.add(pg); mk(new THREE.CylinderGeometry(0.003, 0.003, 0.2, 6), dark, 0, -0.1, 0, pg); mk(new THREE.CylinderGeometry(0.1, 0.08, 0.015, 24), MAT.chrome(), 0, -0.2, 0, pg); }); jus.traverse((o) => (o.userData.noSolid = true));
  const acq = plate("ACQUITTED · 1987", 0.55, true); acq.position.set(0, 0.07 + dPal.userData.h + 0.07, 0.03); dPal.add(acq);
  // Tenerife timeshare: an island with resort blocks rising (x = 66)
  const TX = 66;
  const island = mk(new THREE.CylinderGeometry(1.3, 1.5, 0.12, 9), new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 1 }), TX, 0.06, 0); island.scale.set(1, 1, 0.65);
  const blocks = []; for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 0.25 + (i % 5) * 0.2; const h = 0.12 + ((i * 7) % 5) * 0.05; const b = mk(new THREE.BoxGeometry(0.14, h, 0.14), new THREE.MeshStandardMaterial({ color: 0xf2f2f4, roughness: 0.6 }), TX + Math.cos(a) * r, 0.12 + h / 2, Math.sin(a) * r * 0.6); b.userData.h = h; b.userData.allowPop = true; blocks.push(b); }
  const coins = []; for (let i = 0; i < 9; i++) { const c = mk(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 24), goldM, TX + 1.1, 0.13 + i * 0.022, 0.55); c.userData.allowPop = true; c.userData.noSolid = true; coins.push(c); }
  // Essex, night: the window goes dark (x = 72)
  const EX = 72;
  const eh = new THREE.Group(); eh.position.set(EX, 0, -0.6); sc.add(eh); mk(new THREE.BoxGeometry(1.8, 1.3, 1.1), new THREE.MeshStandardMaterial({ color: 0x6a6a70, roughness: 0.9 }), 0, 0.65, 0, eh);
  { const rf = mk(new THREE.CylinderGeometry(0.75, 0.75, 1.9, 3), dark, 0, 1.52, 0, eh); rf.rotation.z = Math.PI / 2; rf.rotation.x = Math.PI / 6; rf.scale.set(1, 1, 0.6); }
  const ewM = new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffd27a, emissiveIntensity: 0 }); const ew = []; for (const [x, y] of [[-0.5, 0.85], [0.5, 0.85], [-0.5, 0.35]]) ew.push(mk(new THREE.PlaneGeometry(0.3, 0.28), ewM.clone(), x, y, 0.555, eh));
  const eLight = new THREE.PointLight(0xffd8a0, 0, 3, 1.5); eLight.position.set(0, 0.8, 0.9); eh.add(eLight);
  head("JOHN PALMER · TRIED 1987 · ACQUITTED", 36.9, 41.9, false);
  head("A TIMESHARE EMPIRE IN TENERIFE", 42.15, 45.0, false);
  head("JUNE 2015 · SHOT DEAD AT HIS HOME IN ESSEX", 45.25, 49.9, true, -0.74);

  // ================= E: MONEY MAP (x = 85) =================
  const MX = 85;
  const land3 = (txt, x, z, w, d) => { const t = canvasTex(512, 256, (c) => { c.fillStyle = "#d8d8dc"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#0a0a0c"; c.font = "700 54px Montserrat"; c.textAlign = "center"; c.fillText(txt, 256, 145); }); const m = mk(new THREE.BoxGeometry(w, 0.06, d), [S.wallMat, S.wallMat, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), S.wallMat, S.wallMat, S.wallMat], MX + x, 0.03, z); return new THREE.Vector3(MX + x, 0.09, z); };
  const UK = land3("UK", -1.5, 0.3, 1.0, 0.6), CH = land3("SWITZERLAND", 0.6, -0.2, 1.3, 0.55), LI = land3("LIECHTENSTEIN", 1.5, 0.75, 1.3, 0.5);
  const arc = (a, b, u) => { const p = a.clone().lerp(b, u); p.y += Math.sin(u * Math.PI) * 0.6; return p; };
  const flyNotes = []; for (let i = 0; i < 14; i++) { const n = makeBanknotes(0.6); sc.add(n); n.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; }); flyNotes.push(n); }
  const relton = new THREE.Group(); relton.position.set(MX - 0.3, 0, 1.3); sc.add(relton); { mk(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshStandardMaterial({ map: silTex("MICHAEL RELTON", "SOLICITOR"), roughness: 0.85 }), 0, 0.07 + 0.27, 0, relton); mk(new THREE.BoxGeometry(0.3, 0.07, 0.12), dark, 0, 0.035, -0.02, relton); relton.traverse((o) => (o.userData.allowPop = true)); }
  const r12 = plate("12 YEARS · 1988", 0.46, true); r12.position.set(0, 0.07 + 0.54 + 0.07, 0.02); relton.add(r12);
  const props = []; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(UK.x - 0.36 + i * 0.18, 0.06, UK.z - 0.12 + (i % 2) * 0.2); g.scale.setScalar(1.5); sc.add(g); mk(new THREE.BoxGeometry(0.1, 0.08, 0.1), new THREE.MeshStandardMaterial({ color: 0xf2f2f4 }), 0, 0.04, 0, g); const rf = mk(new THREE.ConeGeometry(0.085, 0.07, 4), dark, 0, 0.115, 0, g); rf.rotation.y = Math.PI / 4; g.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; }); props.push(g); }
  head("LAUNDERED VIA SWITZERLAND + LIECHTENSTEIN", 50.1, 53.6, false);
  head("SOLICITOR MICHAEL RELTON BOUGHT PROPERTY", 53.85, 59.6, false);

  // ================= F: 11 BARS vs 3 TONS (x = 105) =================
  const FX = 105;
  const fBars = []; for (let i = 0; i < 11; i++) { const b = makeGoldBar(1.0); b.material = goldM; b.rotation.y = Math.PI / 2; b.position.set(FX - 0.75 + i * 0.15, 0.022, 0); sc.add(b); b.userData.allowPop = true; fBars.push(b); }
  const nums = fBars.map((b, i) => { const p = plate(String(i + 1), 0.11, true); p.position.copy(b.position).add(new THREE.Vector3(0, 0.1, 0)); sc.add(p); return p; });
  const ghostM = new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false, transparent: true, opacity: 0 });
  const ghost = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.05), ghostM, 1600); { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); let k = 0; for (let r = 0; r < 40; r++) for (let c = 0; c < 40; c++) { m4.compose(new THREE.Vector3(FX - 2.4 + c * 0.12, 0.004, -2.6 + r * 0.075), q, new THREE.Vector3(1, 1, 1)); ghost.setMatrixAt(k++, m4); } } ghost.userData.allowPop = true; ghost.userData.noSolid = true; sc.add(ghost);
  head("POLICE FOUND JUST 11 BARS", 64.2, 68.8, false);
  head("MOST OF THE 3 TONS WAS NEVER RECOVERED", 69.05, 72.6, true);

  // ================= G: OUTRO (x = 125) =================
  const GX = 125;
  const logoTex = await loadTex("/assets/prints/verion_logo.png");
  const coin = new THREE.Group(); sc.add(coin);
  { const cf = mk(new THREE.CircleGeometry(0.4, 96), new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.5 }), 0, 0, 0.026, coin); const cr = mk(new THREE.CylinderGeometry(0.415, 0.415, 0.05, 96, 1, true), goldM, 0, 0, 0, coin); cr.rotation.x = Math.PI / 2; const cb = mk(new THREE.CircleGeometry(0.415, 96), dark, 0, 0, -0.025, coin); cb.rotation.y = Math.PI; }
  coin.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; });
  const btnTex = canvasTex(1024, 256, (c) => { c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 1024, 256); c.fillStyle = "#f4f4f6"; c.font = "700 120px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SUBSCRIBE", 512, 136); });
  const btn = new THREE.Group(); btn.position.set(GX - 0.15, 0.2, 0.35); sc.add(btn); const bb = mk(roundedBox(0.9, 0.23, 0.1, 0.06), dark, 0, 0, 0, btn); const bf = mk(new THREE.PlaneGeometry(0.82, 0.2), new THREE.MeshBasicMaterial({ map: btnTex, toneMapped: false }), 0, 0, 0.066, btn); mk(new THREE.BoxGeometry(0.05, 0.1, 0.05), dark, 0, -0.15, -0.02, btn).position.y = -0.15;
  btn.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; });
  const bell = new THREE.Group(); bell.position.set(GX + 0.62, 0.45, 0.35); sc.add(bell); { const d = mk(new THREE.SphereGeometry(0.11, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), goldM, 0, -0.05, 0, bell); d.material = goldM.clone(); d.material.side = THREE.DoubleSide; mk(new THREE.SphereGeometry(0.02, 12, 8), dark, 0, -0.08, 0, bell); mk(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 6), dark, 0, 0.2, 0, bell); } bell.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; });
  const finger = new THREE.Group(); sc.add(finger); { const fm = new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.4 }); const fc = mk(new THREE.CapsuleGeometry(0.03, 0.14, 8, 16), fm, 0, 0, 0.1, finger); fc.rotation.x = Math.PI / 2; } finger.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; });
  head("SUBSCRIBE TO VERION · TURN ON THE BELL", 72.85, 81.8, false);
  head("SEE YOU IN THE NEXT ONE", 82.0, 84, true, -0.74);

  // ================= camera =================
  const CA = [[0.0, [1.3, 1.6, 2.8, -0.25, 1.3, -0.15]], [1.79, [-0.9, 1.5, 2.3, -0.25, 1.3, -0.15]], [4.19, [1.75, 1.2, 1.7, 1.05, 0.72, 0.3]], [5.89, [0.4, 1.5, 3.0, 0.25, 1.35, -0.6]], [10.15, [-0.6, 1.55, 3.2, 0.2, 1.3, -0.6]]];
  const CB = [[10.15, [BX + 1.6, 2.6, 2.2, BX, 0.2, 0.0]], [11.3, [BX + 0.55, 1.15, 0.85, BX, 0.12, 0.0]], [12.89, [BX + 0.3, 0.95, 0.65, BX, 0.1, 0.0]]];
  const CN = [[12.89, [NX - 0.5, 1.2, 0.5, NX - 0.05, 0.78, 0.05]], [15.5, [NX + 0.2, 1.15, 0.45, NX + 0.0, 0.78, 0.05]], [18.41, [NX + 0.5, 1.25, 0.6, NX + 0.1, 0.78, 0.05]]];
  const CR = [[18.41, [RX, 1.5, 4.2, RX, 1.1, 0.0]], [21.0, [RX - 0.6, 1.4, 3.4, RX - 0.6, 1.0, -0.5]], [24.31, [RX + 0.6, 1.4, 3.3, RX + 0.6, 1.0, -0.5]]];
  const CC = [[24.31, [CX + 0.4, 1.25, 3.2, CX - 0.8, 0.85, 0.3]], [27.0, [CX + 1.6, 1.35, 3.5, CX + 0.2, 0.95, 0.3]], [28.39, [CX + 1.2, 1.1, 2.2, CX + 2.0, 0.4, 0.3]], [31.0, [CX + 2.0, 2.4, 3.2, CX + 2.0, 0.3, 0.3]], [32.27, [CX + 3.7, 1.0, 1.7, CX + 4.5, 0.65, -0.2]], [36.85, [CX + 4.5, 0.95, 1.45, CX + 4.8, 0.65, -0.15]]];
  const CD = [[36.85, [DX - 1.4, 1.15, 1.9, DX - 0.5, 0.6, 0.0]], [39.5, [DX + 0.5, 1.15, 1.8, DX - 0.15, 0.62, 0.0]], [42.09, [DX + 0.9, 1.2, 1.9, DX - 0.1, 0.6, 0.0]]];
  const CT = [[42.09, [TX + 1.8, 2.0, 2.4, TX, 0.2, 0.0]], [45.19, [TX - 1.6, 1.6, 2.2, TX, 0.2, 0.0]]];
  const CS = [[45.19, [EX + 1.6, 1.3, 3.0, EX, 0.75, -0.6]], [50.03, [EX - 1.2, 1.2, 2.6, EX, 0.75, -0.6]]];
  const CE = [[50.03, [MX + 0.1, 3.0, 3.5, MX + 0.15, 0.2, 0.3]], [52.5, [MX + 0.5, 2.6, 3.3, MX + 0.2, 0.2, 0.3]], [53.77, [MX + 0.8, 1.6, 2.8, MX - 0.4, 0.4, 0.8]], [57.0, [MX - 1.9, 1.3, 2.4, MX - 1.2, 0.3, 0.6]], [59.77, [MX + 0.3, 1.1, 2.6, MX - 0.3, 0.5, 1.3]], [64.15, [MX - 0.6, 1.0, 2.5, MX - 0.3, 0.5, 1.3]]];
  const CF = [[64.15, [FX - 0.7, 0.55, 1.05, FX - 0.05, 0.06, 0.0]], [66.8, [FX + 0.6, 0.55, 1.0, FX + 0.05, 0.06, 0.0]], [68.97, [FX + 0.2, 0.9, 1.2, FX, 0.05, 0.0]], [72.79, [FX - 0.3, 3.4, 2.6, FX - 0.2, 0.0, -0.9]]];
  const CG = [[72.79, [GX + 0.9, 1.0, 2.6, GX + 0.1, 0.45, 0.2]], [78.0, [GX - 0.8, 1.05, 2.4, GX + 0.1, 0.45, 0.2]], [83.0, [GX + 0.3, 1.0, 2.2, GX + 0.1, 0.5, 0.2]]];
  const CUTS = [10.15, 12.89, 18.41, 24.31, 36.85, 42.09, 45.19, 50.03, 64.15, 72.79]; CUTS.forEach((c) => S.cut(c));
  const camSets = [CA, CB, CN, CR, CC, CD, CT, CS, CE, CF, CG];

  S.onFrame((t) => {
    S._t = t;
    let si = 0; while (si < CUTS.length && t >= CUTS[si]) si++;
    const c = spline(camSets[si], t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const tg = new THREE.Vector3(c[3], 0, c[5]); S.key.target.position.copy(tg); S.key.position.copy(tg).add(new THREE.Vector3(-3, 7, 5));
    Object.assign(S.key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 25 }); S.key.shadow.camera.updateProjectionMatrix();
    const night = t >= 45.19 && t < 50.03 ? 1 : 0; S.key.intensity = 2.4 * (1 - 0.8 * night); if (hemi) hemi.intensity = 0.9 * (1 - 0.78 * night); sc.environmentIntensity = 0.55 * (1 - 0.7 * night); sc.background.setScalar(night ? 0.18 : 0.91); sc.fog.color.setScalar(night ? 0.18 : 0.91); S.wallMat.color.setScalar(night ? 0.32 : 0.91);
    // ---- A ----
    spotA.intensity = 30 * kf([[1.8, 0], [2.3, 1, "out"], [9.8, 1], [10.15, 0]], t);
    { const tip = kf([[4.3, 0], [5.0, 1, "inOut"]], t); beam.rotation.z = -0.32 * tip + 0.06 * Math.sin(t * 2) * (1 - tip); pans.forEach((p) => (p.rotation.z = -beam.rotation.z)); }
    drawTally(t);
    // ---- B ----
    { const lift = kf([[10.5, 0], [11.3, 1, "inOut"]], t); roof.rotation.x = -1.9 * lift; roof.position.y = 0.72 + 0.4 * lift; hBars.forEach((b, i) => { const s2 = popScale(t, 10.9 + i * 0.1, Infinity, 0.25); b.scale.setScalar(Math.max(0.0001, s2)); b.visible = s2 > 0.002; }); }
    { const u = clamp((t - 13.3) / 1.8), v = clamp((t - 15.4) / 1.0); const mx = NX - 0.24 + 0.2 * SQ(u) + 0.25 * SQ(v); mag.position.set(mx, 0.83 + 0.02 * Math.sin(t * 2), 0.15 - 0.22 * SQ(v)); mag.rotation.y = 0.2 * Math.sin(t * 0.7); mag.visible = t > 12.89 && t < 18.41; }
    copsR.forEach((w, i) => { w.update(t); w.root.visible = t >= 18.41 && t < 24.31; const d = doorsR[i]; const t0 = 18.9 + i * 0.25; const open = kf([[t0, 0], [t0 + 0.35, 0.35, "in"], [t0 + 0.9, 1.4, "out"]], t); d.h.rotation.y = open; d.beamL.intensity = 18 * kf([[t0 + 0.5, 0], [t0 + 0.9, 1]], t) * (t < 24.31 ? 1 : 0);
      const pw = kf([[t0 - 0.35, 0], [t0 - 0.05, 1, "out"], [t0 + 0.22, 1], [t0 + 0.45, 0]], t); if (pw > 0) { w.root.updateMatrixWorld(true); findBone(w.root, /Spine1$/).rotateX(0.3 * pw); w.root.updateMatrixWorld(true); const h0 = cRA[i].hand.getWorldPosition(new THREE.Vector3()); reachIK(cRA[i], h0.lerp(doorEdge(i), pw), 24); fingerCurl(w.root, "Right", 0.3 * pw, "x", 1); } });
    // ---- C ----
    gate.position.z = 0.3 - 0.0; gate.rotation.y = -1.4 * kf([[24.4, 0], [25.2, 1, "inOut"]], t) * (t < 32.27 ? 1 : 0) - 1.4 * kf([[32.4, 0], [33.2, 1, "inOut"]], t) * (t >= 32.27 ? 1 : 0);
    noyeW.update(t); noyeW.root.visible = t >= 24.31 && t < 28.39;
    [[p1994, 24.6], [p1996, 28.5], [p2019, 32.4]].forEach(([g, t0]) => { const r = land(t, t0, 0.45); g.scale.set(1, Math.max(0.0001, r), 1); g.visible = t > t0 - 0.02; });
    { const u = clamp((t - 28.4) / 1.3); const e = 1 - Math.pow(1 - u, 2.5); car.position.set(CX - 0.6 + 2.4 * e, 0, 0.55); car.userData.wheels.forEach((w) => (w.rotation.y = -e * 14)); car.rotation.z = u >= 1 ? 0.035 * Math.sin(clamp((t - 29.7) / 0.3) * Math.PI) : 0; car.visible = t >= 28.39 && t < 32.27;
      car.userData.haz.forEach((h) => (h.material.emissiveIntensity = t > 29.9 && Math.sin(t * 9) > 0 ? 2.0 : 0)); }
    { const dim = kf([[30.2, 0], [31.4, 1, "inOut"]], t) * (t < 32.27 ? 1 : 0); if (t >= 28.39 && t < 32.27) { S.key.intensity *= 1 - 0.6 * dim; if (hemi) hemi.intensity *= 1 - 0.5 * dim; } }
    { const r = land(t, 32.9, 0.5); later.scale.set(1, Math.max(0.0001, r), 1); later.visible = t > 32.88; }
    // ---- D ----
    { const lv = kf([[39.6, 0], [40.4, 1, "inOut"]], t); jBeam.rotation.z = 0.28 * (1 - lv) + 0.03 * Math.sin(t * 3) * lv * 0; acq.visible = t > 39.6; acq.scale.setScalar(Math.max(0.0001, popScale(t, 39.7, Infinity, 0.35))); }
    blocks.forEach((b, i) => { const r = land(t, 42.4 + i * 0.1, 0.4); b.scale.set(1, Math.max(0.0001, r), 1); b.position.y = 0.12 + b.userData.h * r / 2; b.visible = t > 42.38 + i * 0.1; });
    coins.forEach((c2, i) => { const t0 = 43.2 + i * 0.15; c2.position.y = 0.13 + i * 0.022 + 0.6 * (1 - land(t, t0, 0.35)); c2.visible = t > t0 - 0.02; c2.scale.setScalar(Math.max(0.0001, Math.min(1, (t - t0 + 0.02) / 0.08))); });
    { const on = night ? 1 - kf([[47.4, 0], [47.6, 1]], t) : 0; ew.forEach((w, i) => (w.material.emissiveIntensity = (i === 0 ? on : night ? 1 : 0) * 1.4)); eLight.intensity = 3 * (night ? 0.4 + 0.6 * on : 0); }
    // ---- E ----
    flyNotes.forEach((n, i) => { let p, vis = false; if (i < 9) { const t0 = 50.3 + i * 0.3; const u = clamp((t - t0) / 1.1); const leg2 = clamp((t - t0 - 1.1) / 0.9); p = u < 1 ? arc(UK, CH, SQ(u)) : arc(CH, LI, SQ(leg2)); vis = t > t0 && t < 53.77 + i * 0.05; }
      else { const t0 = 54.6 + (i - 9) * 0.35; const u = clamp((t - t0) / 1.2); p = arc(LI, UK.clone().add(new THREE.Vector3(-0.2 + (i - 9) * 0.1, 0, 0)), SQ(u)); vis = t > t0 && t < t0 + 1.25; }
      if (p) n.position.copy(p); n.rotation.y = t * 0.8 + i; n.visible = vis; n.scale.setScalar(vis ? 1 : 0.0001); });
    props.forEach((g, i) => { const r = land(t, 56.2 + i * 0.35, 0.4); g.scale.set(1.5, Math.max(0.0001, 1.5 * r), 1.5); g.visible = t > 56.18 + i * 0.35; });
    { const r = land(t, 53.9, 0.45); relton.scale.set(1, Math.max(0.0001, r), 1); relton.visible = t > 53.88; r12.visible = t > 59.85; r12.scale.setScalar(Math.max(0.0001, popScale(t, 59.85, Infinity, 0.35))); relton.rotation.x = -0.15 * kf([[60.4, 0], [61.0, 1, "inOut"]], t); }
    // ---- F ----
    nums.forEach((n, i) => { const s2 = popScale(t, 64.5 + i * 0.3, 68.9, 0.25); n.scale.setScalar(Math.max(0.0001, s2)); n.visible = s2 > 0.002; });
    ghostM.opacity = 0.55 * clamp((t - 69.2) / 1.5); ghost.visible = t > 69.2 && t < 72.79;
    // ---- G ----
    { const d = land(t, 73.0, 0.6); coin.position.set(GX + 0.1, 0.62 + 1.6 * (1 - d), -0.1); coin.rotation.y = (1 - clamp((t - 73.0) / 1.4)) * Math.PI * 4; coin.visible = t > 72.95;
      const push = kf([[75.3, 0], [75.55, 1, "in"], [75.9, 0, "out"]], t); btn.position.z = 0.35 - 0.03 * push; bf.material.color.setScalar(t > 75.55 ? 0.75 : 1);
      const fIn = kf([[74.6, 0], [75.3, 1, "out"], [76.1, 1], [76.6, 0.0]], t); finger.position.set(GX - 0.15 + 0.25, 0.2, 0.43 + 0.25 * (1 - fIn) - 0.03 * push); finger.visible = fIn > 0.01; finger.scale.setScalar(Math.max(0.0001, fIn));
      bell.scale.setScalar(Math.max(0.0001, popScale(t, 76.0, Infinity, 0.4))); bell.rotation.z = t > 76.6 ? Math.sin(t * 26) * 0.3 * Math.exp(-(t - 76.6) * 1.2) : 0; }
    // ---- labels ----
    { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); for (const h of heads) { const s = popScale(t, h.tin, h.tout, 0.35); h.d.size(s); h.d.sp.visible = s > 0.002; h.d.sp.position.copy(S.camera.localToWorld(new THREE.Vector3(0, h.y * th, -1))); } }
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
