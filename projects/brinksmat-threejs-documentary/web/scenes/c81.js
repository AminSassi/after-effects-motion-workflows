// Gap 15 = Chunks 81-87 (20:00-21:45, 105 s). v2 rebuild: six sets, an event on every phrase, real photos as prints.
// 0.05 "he knew if he admitted seeing them, the next question would be to describe them" | 12.13 "Tony Black became a top suspect"
// 18.91 "Tony Black's sister was living with ... Brian Robinson" | 23.79 "notorious criminal in South London" | 25.37 "brothers-in-law"
// 29.03 "Police arrested Tony Black" | 32.15 "He broke down and confessed in December 1983" | 37.85 "impressions of the key"
// 40.57 "security measures and the guards" | 44.11 "Tony Black named three gang members: Brian Robinson, Micky McAvoy ... and Tony White"
// 52.79 "Robinson and McAvoy were arrested 10 days after" | 57.03 "Tony White ... was acquitted"
// 60.55 "December 1984, at the Old Bailey" | 63.97 "each sentenced to 25 years" | 67.01 "Black ... six years ... new identity"
// 72.47 "But the gold was still missing" | 74.79 "McAvoy had asked an associate, Brian Perry, to hide it"
// 79.41 "when McAvoy later tried to reclaim his share ... neither gold nor money was there" | 86.63 "Perry had brought in Kenneth Noye"
// 91.33 "and John Palmer, a gold dealership near Bristol" | 95.69 "every bar carried the Johnson Matthey stamp and a serial number"
// 101.05 "could not be sold as it was. It had to be melted down."
// SETS: A interrogation room (0-12.13, again 29.03-37.85: match) | B suspect wall (12.13-29.03) | C wax key + plan (37.85-44.11)
//       D gang plinths (44.11-60.55) | E Old Bailey (60.55-72.47) | F gold trail (72.47-95.69) | G the stamped bar melts (95.69-105)
import { Stage, THREE, kf, spline, popScale, clamp, MAT, roundedBox, Walker, land } from "../lib/stage.js";
import { printPlane, makeGoldBar, makeKey, dynLabel, armChain, reachIK, fingerCurl, findBone } from "../lib/kit.js";

window.NF = 2625;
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
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.position.x = 45; floor.receiveShadow = true; sc.add(floor);
  const heads = [];
  const head = (txt, tin, tout, light = false, y = 0.58, k = 0.07) => { k = Math.min(0.098, Math.max(k, 0.07 * txt.length / 20)); const d = dynLabel(S, { k, light }); d.set(txt); const h = { d, tin, tout, y }; heads.push(h); return h; };
  const mk = (geo, mat, x, y, z, parent = sc) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const dark = MAT.gloss(), charM = MAT.charcoal();
  const goldM = new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 1, roughness: 0.28 });
  const threadM = new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 0.8, roughness: 0.35, emissive: 0x3a2a08 });
  const thread = () => { const m = mk(new THREE.CylinderGeometry(0.006, 0.006, 1, 8), threadM, 0, 0, 0); m.userData.allowPop = true; m.userData.noSolid = true; m.visible = false; return m; };
  const setThread = (m, a, b, u) => { if (u <= 0.001) { m.visible = false; return; } const e = a.clone().lerp(b, u); const d = e.clone().sub(a); m.visible = true; m.position.copy(a).add(e).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  // a real print on a black stand, origin at floor
  const standPrint = async (url, w, x, z, ry = 0, parent = sc) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const p = await printPlane(url, w, 0.012); const h = w * p.userData.aspect; p.position.set(0, 0.07 + h / 2, 0); g.add(p); mk(new THREE.BoxGeometry(w * 0.7, 0.07, 0.12), dark, 0, 0.035, -0.02, g); g.traverse((o) => { o.userData.allowPop = true; }); g.userData.h = h; return g; };
  const silCard = (name, sub, w = 0.5) => canvasTex(500, 640, (c) => { c.fillStyle = "#d8d8dc"; c.fillRect(0, 0, 500, 640); c.fillStyle = "#1a1a1d"; c.beginPath(); c.ellipse(250, 220, 80, 95, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(90, 520); c.quadraticCurveTo(100, 330, 250, 320); c.quadraticCurveTo(400, 330, 410, 520); c.closePath(); c.fill(); c.fillStyle = "#0a0a0c"; c.fillRect(0, 540, 500, 100); c.fillStyle = "#f4f4f6"; c.font = "700 40px Montserrat"; c.textAlign = "center"; c.fillText(name, 250, 590); c.font = "600 24px Montserrat"; c.fillText(sub, 250, 625); });
  const nameTag = (txt, w = 0.5) => { const t = canvasTex(600, 110, (c) => { c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = "#f4f4f6"; c.font = "700 50px Montserrat"; c.textAlign = "center"; c.fillText(txt, 300, 72); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 110 / 600), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.userData.allowPop = true; m.userData.noSolid = true; return m; };
  const josh = await S.load("/assets/chars/josh2.glb"), leonard = await S.load("/assets/chars/leonard2.glb");

  // ================= A: INTERROGATION ROOM (x = 0) =================
  mk(new THREE.BoxGeometry(1.4, 0.05, 0.8), charM, 0, 0.745, 0); for (const [x, z] of [[-0.64, -0.34], [0.64, -0.34], [-0.64, 0.34], [0.64, 0.34]]) mk(new THREE.BoxGeometry(0.05, 0.72, 0.05), charM, x, 0.36, z);
  const backW = mk(new THREE.BoxGeometry(5, 3, 0.1), S.wallMat, 0, 1.5, -1.6);
  const lampG = new THREE.Group(); lampG.position.set(0, 2.3, 0); sc.add(lampG); mk(new THREE.CylinderGeometry(0.008, 0.008, 0.7, 6), dark, 0, -0.35, 0, lampG); const shade = mk(new THREE.ConeGeometry(0.24, 0.2, 32, 1, true), dark, 0, -0.78, 0, lampG); shade.material = dark.clone(); shade.material.side = THREE.DoubleSide;
  const lampL = new THREE.SpotLight(0xfff2d8, 9, 4, 0.7, 0.5, 1.2); lampL.position.set(0, -0.8, 0); lampG.add(lampL); lampG.add(lampL.target); lampL.target.position.set(0, -2.3, 0); lampL.castShadow = true;
  const chair = new THREE.Group(); chair.position.set(0, 0, 0.82); sc.add(chair); for (const [w, h, d, x, y, z] of [[0.46, 0.04, 0.44, 0, 0.44, 0], [0.46, 0.5, 0.04, 0, 0.71, 0.22]]) { const b = mk(new THREE.BoxGeometry(w, h, d), charM, x, y, z, chair); b.userData.noSolid = true; } for (const [x, z] of [[-0.21, -0.2], [0.21, -0.2], [-0.21, 0.2], [0.21, 0.2]]) mk(new THREE.BoxGeometry(0.035, 0.44, 0.035), charM, x, 0.22, z, chair).userData.noSolid = true;
  const black = new Walker(S, josh, { path: [[0, 0, 0.8]], face: [[0, Math.PI]] });
  const det = new Walker(S, leonard, { path: [[0, 0.35, -0.72]], face: [[0, -0.15]] });
  const bA = [armChain(black.root, "Left"), armChain(black.root, "Right")], dR = armChain(det.root, "Right");
  // sketch pad: a face being drawn, then a question mark
  const padTex = canvasTex(512, 680, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 512, 680); });
  const drawPad = (t) => { const { x } = padTex.userData; x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 512, 680); x.fillStyle = "#0a0a0c"; x.font = "700 34px Montserrat"; x.fillText("DESCRIBE THE ROBBERS", 40, 60);
    const u = clamp((t - 6.4) / 2.6); x.strokeStyle = "#1a1a1d"; x.lineWidth = 6; x.beginPath(); x.ellipse(256, 330, 120, 150, -Math.PI / 2, 0, Math.PI * 2 * u); x.stroke(); if (u >= 1) { x.font = "700 220px Montserrat"; x.textAlign = "center"; x.fillStyle = "rgba(10,10,12," + clamp((t - 9.0) / 0.6) + ")"; x.fillText("?", 256, 410); x.textAlign = "left"; } padTex.needsUpdate = true; };
  const pad = mk(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.772, 0); pad.rotation.x = -Math.PI / 2; pad.userData.noSolid = true;
  const pen = mk(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8), dark, 0.25, 0.778, 0.0); pen.rotation.z = Math.PI / 2; pen.userData.noSolid = true;
  // confession sheet + cuffs (part 2)
  const stTex = canvasTex(512, 680, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 512, 680); c.fillStyle = "#0a0a0c"; c.font = "700 40px Montserrat"; c.fillText("STATEMENT", 40, 70); c.font = "600 26px Montserrat"; c.fillText("ANTHONY BLACK · DEC 1983", 40, 110); c.fillStyle = "#9a9aa0"; for (let i = 0; i < 14; i++) c.fillRect(40, 160 + i * 32, 300 + ((i * 97) % 130), 10); c.fillStyle = "#0a0a0c"; c.font = "italic 600 40px Montserrat"; c.fillText("A. Black", 60, 650); });
  const sheet = mk(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: stTex, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.773, 0); sheet.rotation.x = -Math.PI / 2; sheet.userData.noSolid = true; sheet.userData.allowPop = true;
  const cuffs = new THREE.Group(); sc.add(cuffs); const cuffM = new THREE.MeshStandardMaterial({ color: 0xcfcfd4, metalness: 1, roughness: 0.25 });
  const cuffR = [0, 1].map(() => { const r = mk(new THREE.TorusGeometry(0.045, 0.009, 10, 28), cuffM, 0, 0, 0, cuffs); r.userData.noSolid = true; return r; }); const chainC = mk(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), cuffM, 0, 0, 0, cuffs); chainC.userData.noSolid = true; cuffs.traverse((o) => (o.userData.allowPop = true));
  head("IF HE ADMITTED SEEING THEM…", 0.15, 5.9, false);
  head("…HE'D HAVE TO DESCRIBE THEM", 6.0, 11.9, false);
  head("POLICE ARREST TONY BLACK", 29.1, 32.0, false);
  head("HE CONFESSED · DECEMBER 1983", 32.2, 37.7, false);

  // ================= B: SUSPECT WALL (x = 20) =================
  const BX = 20;
  const corkT = canvasTex(1024, 512, (c) => { c.fillStyle = "#8a8378"; c.fillRect(0, 0, 1024, 512); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${40 + (i % 60)},${36 + (i % 50)},${30 + (i % 40)},0.35)`; c.fillRect((i * 97) % 1024, (i * 61) % 512, 2, 2); } });
  mk(new THREE.BoxGeometry(3.2, 1.7, 0.05), new THREE.MeshStandardMaterial({ map: corkT, roughness: 1 }), BX, 1.55, -0.6); mk(new THREE.BoxGeometry(3.3, 1.8, 0.03), dark, BX, 1.55, -0.64);
  const onWall = async (url, w, x, y, rz) => { const p = await printPlane(url, w, 0.01); p.position.set(BX + x, y, -0.56); p.rotation.z = rz; sc.add(p); p.traverse((o) => (o.userData.allowPop = true)); const pin = mk(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 0.8, roughness: 0.3 }), BX + x, y + w * p.userData.aspect / 2 - 0.03, -0.53); pin.userData.allowPop = true; pin.userData.noSolid = true; return { p, pin, top: new THREE.Vector3(BX + x, y + w * p.userData.aspect / 2 - 0.03, -0.53) }; };
  const wBlack = await onWall("/assets/prints/tony_black.png", 0.55, -0.85, 1.55, -0.03);
  const wRob = await onWall("/assets/prints/robinson.png", 0.6, 0.85, 1.6, 0.03);
  const fogFaces = []; for (const [x, y] of [[-1.35, 1.05], [-0.1, 2.05], [0.05, 1.0], [1.4, 1.1]]) { const m = mk(new THREE.PlaneGeometry(0.3, 0.38), new THREE.MeshStandardMaterial({ map: silCard("?", "", 0.3), roughness: 0.9 }), BX + x, y, -0.565); m.userData.allowPop = true; fogFaces.push(m); }
  const spot = new THREE.SpotLight(0xffe6b0, 0, 6, 0.22, 0.5, 1); spot.position.set(BX, 3.2, 1.5); sc.add(spot, spot.target);
  const th1 = thread(), th2 = thread();
  const sisTag = nameTag("SISTER", 0.5); sc.add(sisTag); sisTag.position.set(BX, 1.88, -0.5);
  head("TONY BLACK · TOP SUSPECT", 12.2, 18.8, false);
  head("HIS SISTER LIVED WITH BRIAN ROBINSON", 18.95, 23.6, false);
  head("A NOTORIOUS SOUTH LONDON CRIMINAL", 23.85, 25.25, true, -0.74);
  head("BROTHERS-IN-LAW", 25.4, 28.9, false, 0.58, 0.085);

  // ================= C: WAX KEY + PLAN (x = 30) =================
  const CXX = 30;
  mk(new THREE.BoxGeometry(1.6, 0.06, 1.0), charM, CXX, 0.75, 0); for (const [x, z] of [[-0.75, -0.45], [0.75, -0.45], [-0.75, 0.45], [0.75, 0.45]]) mk(new THREE.BoxGeometry(0.05, 0.72, 0.05), charM, CXX + x, 0.36, z);
  const wax = mk(roundedBox(0.2, 0.05, 0.12, 0.015), new THREE.MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.6 }), CXX - 0.35, 0.805, 0.1);
  const key = makeKey(); key.scale.setScalar(1.8); sc.add(key);
  const imprint = makeKey(0x6a6458); imprint.scale.set(0.12, 1.8, 1.8); sc.add(imprint); imprint.rotation.set(0, Math.PI / 2, Math.PI / 2); imprint.position.set(CXX - 0.44, 0.8312, 0.1); imprint.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } });
  const planT = canvasTex(1024, 640, (c) => { c.fillStyle = "#f4f4f6"; c.fillRect(0, 0, 1024, 640); c.strokeStyle = "#0a0a0c"; c.lineWidth = 8; c.strokeRect(30, 30, 964, 580); c.lineWidth = 5; c.strokeRect(60, 60, 380, 260); c.strokeRect(620, 60, 344, 520); c.strokeRect(60, 380, 380, 200);
    c.fillStyle = "#0a0a0c"; c.font = "700 44px Montserrat"; c.fillText("GUARD ROOM", 90, 120); c.fillText("VAULT", 700, 130); c.fillText("ALARMS", 90, 440); c.font = "700 30px Montserrat"; c.fillText("UNIT 7 · HEATHROW", 470, 600); });
  const plan = mk(new THREE.PlaneGeometry(0.9, 0.5625), new THREE.MeshStandardMaterial({ map: planT, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), CXX + 0.3, 0.782, 0.0); plan.rotation.x = -Math.PI / 2; plan.userData.noSolid = true;
  const pawns = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); sc.add(g); mk(new THREE.CylinderGeometry(0.018, 0.024, 0.06, 14), dark, 0, 0.03, 0, g); mk(new THREE.SphereGeometry(0.018, 14, 10), dark, 0, 0.075, 0, g); g.userData.home = new THREE.Vector3(CXX + 0.3 - 0.36 + (i % 3) * 0.08, 0.782, -0.16 + Math.floor(i / 3) * 0.07); g.traverse((o) => (o.userData.noSolid = true)); pawns.push(g); }
  const alarms = []; for (let i = 0; i < 3; i++) { const m = mk(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 20), new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 0.6, roughness: 0.3, emissive: 0x6a4a10 }), CXX + 0.3 - 0.34 + i * 0.09, 0.79, 0.15); m.userData.noSolid = true; m.userData.allowPop = true; alarms.push(m); }
  head("IMPRESSIONS OF THE KEYS", 37.95, 40.4, false);
  head("THE SECURITY · THE GUARDS", 40.65, 44.0, false);

  // ================= D: THE GANG (x = 40) =================
  const DX = 40;
  const gBlack = await standPrint("/assets/prints/tony_black.png", 0.42, DX - 1.6, 0.6, 0.5);
  const gRob = await standPrint("/assets/prints/robinson.png", 0.5, DX - 0.6, 0, 0.15);
  const gMac = await standPrint("/assets/prints/mcavoy.png", 0.48, DX + 0.25, -0.1, 0);
  const gWhite = new THREE.Group(); gWhite.position.set(DX + 1.1, 0, 0); gWhite.rotation.y = -0.15; sc.add(gWhite); { const m = mk(new THREE.PlaneGeometry(0.46, 0.59), new THREE.MeshStandardMaterial({ map: silCard("TONY WHITE", "NO CONFIRMED PHOTO"), roughness: 0.85 }), 0, 0.07 + 0.295, 0, gWhite); mk(new THREE.BoxGeometry(0.32, 0.07, 0.12), dark, 0, 0.035, -0.02, gWhite); gWhite.userData.h = 0.59; gWhite.traverse((o) => (o.userData.allowPop = true)); }
  const gang = [gRob, gMac, gWhite], gNames = ["BRIAN ROBINSON", "MICKY McAVOY", "TONY WHITE"], gT = [46.3, 48.3, 50.4];
  const gTags = gang.map((g, i) => { const n = nameTag(gNames[i], 0.46); n.position.set(0, -0.0, 0.02); n.position.y = 0.07 + g.userData.h + 0.07; g.add(n); return n; });
  const gThreads = gang.map(() => thread());
  const cages = [gRob, gMac].map((g) => { const c = new THREE.Group(); sc.add(c); const r = 0.4; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; mk(new THREE.CylinderGeometry(0.008, 0.008, 1.05, 8), dark, Math.cos(a) * r, 0.525, Math.sin(a) * r, c); } for (const y of [0.02, 1.05]) { const ring = mk(new THREE.TorusGeometry(r, 0.012, 8, 48), dark, 0, y, 0, c); ring.rotation.x = Math.PI / 2; } c.traverse((o) => (o.userData.noSolid = true)); c.userData.home = g.position.clone(); return c; });
  head("BLACK NAMED THREE GANG MEMBERS", 44.2, 52.6, false);
  head("ARRESTED 10 DAYS AFTER THE ROBBERY", 52.85, 56.9, false);
  head("TONY WHITE · ACQUITTED", 57.1, 60.4, true, -0.74);

  // ================= E: OLD BAILEY (x = 55) =================
  const EX = 55;
  mk(new THREE.BoxGeometry(2.6, 0.9, 0.34), new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.7 }), EX, 0.45, -1.2); mk(new THREE.BoxGeometry(2.8, 0.06, 0.42), charM, EX, 0.93, -1.2);
  mk(new THREE.BoxGeometry(3.4, 2.6, 0.1), S.wallMat, EX, 1.3, -2.1); mk(new THREE.CircleGeometry(0.35, 48), new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 0.7, roughness: 0.4 }), EX, 2.0, -2.04);
  const judge = new Walker(S, leonard, { path: [[0, EX + 0.62, -1.68]], face: [[0, 0]] }); const jR = armChain(judge.root, "Right");
  const gavel = new THREE.Group(); gavel.position.set(EX + 0.45, 0.96, -1.2); sc.add(gavel); const gHandle = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 10), new THREE.MeshStandardMaterial({ color: 0x6a5040, roughness: 0.6 }), 0.14, 0.0, 0, gavel); gHandle.rotation.z = Math.PI / 2; const gHead = mk(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 18), new THREE.MeshStandardMaterial({ color: 0x4a3828, roughness: 0.5 }), 0.0, 0.0, 0, gavel); gavel.traverse((o) => (o.userData.noSolid = true));
  const block = mk(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), new THREE.MeshStandardMaterial({ color: 0x4a3828 }), EX + 0.45, 0.975, -1.2); block.userData.noSolid = true;
  // the dock: rail + Robinson and McAvoy prints, "25 YEARS" plates; Black's card flips to a new identity
  mk(new THREE.BoxGeometry(2.0, 0.05, 0.05), dark, EX - 0.2, 0.95, 0.75); for (const x of [-1.2, -0.2, 0.8]) mk(new THREE.BoxGeometry(0.05, 0.95, 0.05), dark, EX + x, 0.475, 0.75);
  const eRob = await standPrint("/assets/prints/robinson.png", 0.42, EX - 0.75, 0.35, 0.1), eMac = await standPrint("/assets/prints/mcavoy.png", 0.4, EX + 0.25, 0.35, -0.1);
  const yrs = [eRob, eMac].map((g) => { const n = nameTag("25 YEARS", 0.4); n.position.set(0, 0.07 + g.userData.h + 0.08, 0.02); g.add(n); return n; });
  const flip = new THREE.Group(); flip.position.set(EX + 1.55, 0.75, -0.45); flip.rotation.y = -0.35; sc.add(flip);
  { const fp = await printPlane("/assets/prints/tony_black.png", 0.4, 0.0); fp.position.z = 0.004; flip.add(fp); const asp = fp.userData.aspect; const back = mk(new THREE.PlaneGeometry(0.4, 0.4 * asp), new THREE.MeshStandardMaterial({ map: silCard("NEW IDENTITY", "6 YEARS"), roughness: 0.85 }), 0, 0, -0.004, flip); back.rotation.y = Math.PI; mk(new THREE.BoxGeometry(0.42, 0.4 * asp + 0.02, 0.006), dark, 0, 0, 0, flip); mk(new THREE.BoxGeometry(0.03, 0.75 - 0.2 * asp, 0.03), dark, EX + 1.55, (0.75 - 0.2 * asp) / 2, -0.45); flip.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; }); }
  head("OLD BAILEY · DECEMBER 1984", 60.6, 63.8, false);
  head("25 YEARS EACH", 64.0, 66.9, false, 0.58, 0.085);
  head("BLACK: 6 YEARS · A NEW IDENTITY", 67.05, 72.3, true, -0.74);

  // ================= F: THE GOLD TRAIL (x = 70) =================
  const FX = 70;
  mk(new THREE.BoxGeometry(1.2, 0.12, 0.9), new THREE.MeshStandardMaterial({ color: 0xc8b48a, roughness: 0.9 }), FX, 0.06, 0);
  const outlines = []; const lineM = new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false }); for (let i = 0; i < 12; i++) { const g = new THREE.Group(); g.position.set(FX - 0.42 + (i % 4) * 0.28, 0.123, -0.27 + Math.floor(i / 4) * 0.27); sc.add(g); for (const [w, d, x, z] of [[0.22, 0.008, 0, -0.045], [0.22, 0.008, 0, 0.045], [0.008, 0.098, -0.11, 0], [0.008, 0.098, 0.11, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineM); m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); g.add(m); } g.traverse((o) => { o.userData.allowPop = true; o.userData.noSolid = true; }); outlines.push(g); }
  const fMac = await standPrint("/assets/prints/mcavoy.png", 0.42, FX - 1.7, 1.1, 0.45), fPerry = await standPrint("/assets/prints/perry.png", 0.46, FX + 1.6, 1.0, -0.45);
  const fNoye = await standPrint("/assets/prints/noye.png", 0.42, FX + 2.55, 0.1, -0.6), fPalmer = await standPrint("/assets/prints/palmer.png", 0.42, FX + 3.35, -0.85, -0.7), fScad = await standPrint("/assets/prints/scadlynn.png", 0.6, FX + 4.25, -1.4, -0.75);
  [[fMac, "McAVOY"], [fPerry, "BRIAN PERRY"], [fNoye, "KENNETH NOYE"], [fPalmer, "JOHN PALMER"]].forEach(([g, n]) => { const tg = nameTag(n, 0.4); tg.position.set(0, 0.07 + g.userData.h + 0.06, 0.02); g.add(tg); });
  const crate = new THREE.Group(); crate.position.set(FX + 0.85, 0, 0.95); crate.rotation.y = -0.3; sc.add(crate); const crM = new THREE.MeshStandardMaterial({ color: 0x9a8a70, roughness: 0.9 });
  mk(new THREE.BoxGeometry(0.6, 0.04, 0.42), crM, 0, 0.02, 0, crate); for (const [w, d, x, z] of [[0.6, 0.03, 0, -0.195], [0.6, 0.03, 0, 0.195], [0.03, 0.42, -0.285, 0], [0.03, 0.42, 0.285, 0]]) mk(new THREE.BoxGeometry(w, 0.32, d), crM, x, 0.18, z, crate);
  const lidH = new THREE.Group(); lidH.position.set(0, 0.34, -0.21); crate.add(lidH); mk(new THREE.BoxGeometry(0.62, 0.03, 0.44), crM, 0, 0.0, 0.22, lidH); crate.traverse((o) => (o.userData.noSolid = true));
  const fBars = []; for (let i = 0; i < 6; i++) { const b = makeGoldBar(1.0); b.material = goldM; sc.add(b); b.userData.noSolid = true; b.userData.allowPop = true; fBars.push(b); }
  const tPN = thread(), tNP = thread(), tPS = thread();
  head("BUT THE GOLD WAS STILL MISSING", 72.55, 74.6, false);
  head("McAVOY ASKED BRIAN PERRY TO HIDE IT", 74.85, 79.2, false);
  head("NEITHER GOLD NOR MONEY WAS THERE", 80.6, 86.4, true, -0.74);
  head("PERRY BROUGHT IN KENNETH NOYE", 86.7, 91.1, false);
  head("JOHN PALMER · GOLD DEALER NEAR BRISTOL", 91.4, 95.5, false);

  // ================= G: THE STAMPED BAR (x = 90) =================
  const GX = 90;
  mk(new THREE.BoxGeometry(2.4, 0.06, 1.2), charM, GX, 0.5, 0);
  const serial = { n: 0 };
  const stampT = canvasTex(1024, 512, (c) => {});
  const drawStamp = (t) => { const { x } = stampT.userData; x.fillStyle = "#c9a24a"; x.fillRect(0, 0, 1024, 512); x.strokeStyle = "#6a5020"; x.lineWidth = 10; x.strokeRect(40, 40, 944, 432); x.fillStyle = "#5a4214"; x.textAlign = "center";
    x.font = "700 86px Montserrat"; x.fillText("JOHNSON MATTHEY", 512, 160); x.font = "600 50px Montserrat"; x.fillText("ASSAYERS · MELTERS", 512, 240); x.font = "700 70px Montserrat"; x.fillText("FINE GOLD 999.9", 512, 330);
    const sn = "No. " + String(41700 + Math.floor(clamp((t - 96.2) / 3.2) * 263)).padStart(6, "0"); x.font = "700 60px 'Courier New'"; x.fillText(sn, 512, 420); stampT.needsUpdate = true; };
  const bigBar = new THREE.Group(); bigBar.position.set(GX, 0.53, 0); sc.add(bigBar);
  const barMat = new THREE.MeshStandardMaterial({ color: 0xd8b36a, metalness: 1, roughness: 0.3, emissive: 0xa86a20, emissiveIntensity: 0 });
  const barBody = mk(roundedBox(1.2, 0.22, 0.6, 0.06), barMat, 0, 0.11, 0, bigBar);
  const barTop = mk(new THREE.PlaneGeometry(1.06, 0.53), new THREE.MeshStandardMaterial({ map: stampT, metalness: 0.9, roughness: 0.35, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.2395, 0, bigBar); barTop.rotation.x = -Math.PI / 2;
  bigBar.traverse((o) => (o.userData.noSolid = true));
  const heat = new THREE.PointLight(0xff9a40, 0, 3, 1.5); heat.position.set(0, 0.5, 0.3); bigBar.add(heat);
  head("EVERY BAR: JOHNSON MATTHEY STAMP + SERIAL", 95.75, 100.9, false);
  head("IT HAD TO BE MELTED DOWN", 101.1, 106, true, -0.74);

  // ================= camera =================
  const C1 = [[0.0, [1.6, 1.4, 1.9, 0.0, 1.0, 0.2]], [2.5, [1.15, 1.3, -0.45, 0.0, 0.9, 0.4]], [5.6, [0.75, 1.2, -0.75, 0.0, 0.78, 0.1]], [6.4, [0.5, 1.15, -0.5, 0.0, 0.77, 0.05]], [9.0, [-1.2, 1.25, 1.6, 0.0, 1.05, 0.6]], [12.13, [-1.6, 1.35, 1.8, 0.0, 1.0, 0.5]]];
  const C2 = [[12.13, [BX - 1.4, 1.3, 1.6, BX - 0.85, 1.55, -0.56]], [14.5, [BX - 0.6, 1.6, 1.3, BX - 0.85, 1.55, -0.56]], [17.0, [BX - 1.1, 1.45, 1.05, BX - 0.85, 1.55, -0.56]], [18.91, [BX, 1.75, 2.8, BX, 1.6, -0.56]], [21.5, [BX + 0.4, 1.6, 2.4, BX, 1.6, -0.56]], [23.79, [BX + 1.25, 1.65, 1.2, BX + 0.85, 1.6, -0.56]], [25.37, [BX - 0.2, 1.45, 3.0, BX, 1.55, -0.56]], [29.03, [BX + 0.3, 1.7, 2.6, BX, 1.55, -0.56]]];
  const C3 = [[29.03, [-1.5, 1.05, 1.4, 0.0, 0.85, 0.5]], [32.15, [1.3, 1.5, 1.6, 0.0, 0.9, 0.4]], [35.0, [0.55, 1.5, 1.55, 0.0, 0.78, 0.1]], [37.85, [0.25, 1.4, 1.35, 0.0, 0.78, 0.1]]];
  const C4 = [[37.85, [CXX - 0.2, 1.05, 0.5, CXX - 0.35, 0.82, 0.1]], [40.57, [CXX - 0.6, 1.25, 0.65, CXX - 0.1, 0.8, 0.05]], [42.4, [CXX + 0.6, 1.4, 0.75, CXX + 0.3, 0.78, 0.0]], [44.11, [CXX + 0.3, 1.6, 0.9, CXX + 0.3, 0.78, 0.0]]];
  const C5 = [[44.11, [DX - 1.1, 1.1, 2.6, DX - 1.4, 0.5, 0.5]], [46.3, [DX - 0.9, 0.95, 1.9, DX - 0.6, 0.45, 0.0]], [48.3, [DX - 0.1, 0.95, 1.8, DX + 0.25, 0.45, -0.1]], [50.4, [DX + 0.8, 0.95, 1.8, DX + 1.1, 0.45, 0.0]], [52.79, [DX - 0.3, 1.5, 3.2, DX - 0.15, 0.5, 0.0]], [55.0, [DX + 0.4, 1.3, 2.9, DX + 0.0, 0.5, 0.0]], [57.03, [DX + 1.4, 1.1, 2.4, DX + 1.05, 0.5, 0.3]], [60.55, [DX + 1.9, 1.0, 2.3, DX + 1.1, 0.5, 0.4]]];
  const C6 = [[60.55, [EX - 0.6, 1.5, 2.6, EX + 0.3, 1.1, -1.3]], [62.6, [EX + 0.3, 1.4, 1.2, EX + 0.45, 1.1, -1.4]], [63.97, [EX + 1.1, 1.3, -0.15, EX + 0.45, 1.05, -1.25]], [65.0, [EX - 0.4, 1.2, 2.2, EX - 0.25, 0.65, 0.35]], [67.01, [EX + 2.5, 1.05, 1.2, EX + 1.55, 0.75, -0.45]], [72.47, [EX + 2.3, 1.0, 1.0, EX + 1.55, 0.75, -0.45]]];
  const C7 = [[72.47, [FX, 1.0, 0.9, FX, 0.12, 0.0]], [74.79, [FX - 0.3, 2.3, 3.9, FX + 0.0, 0.3, 0.4]], [77.0, [FX + 0.7, 1.7, 3.8, FX + 0.6, 0.4, 0.7]], [79.41, [FX + 0.3, 1.6, 3.7, FX - 0.3, 0.4, 0.9]], [81.5, [FX - 0.5, 1.5, 3.5, FX - 0.45, 0.35, 0.9]], [84.5, [FX + 0.2, 1.5, 3.4, FX - 0.4, 0.35, 0.9]], [86.63, [FX + 1.9, 1.0, 1.6, FX + 2.2, 0.5, 0.4]], [89.0, [FX + 2.4, 0.95, 1.4, FX + 2.5, 0.5, 0.1]], [90.9, [FX + 2.25, 0.95, 1.3, FX + 2.55, 0.5, 0.1]], [91.33, [FX + 3.1, 1.0, 1.0, FX + 3.5, 0.5, -0.75]], [95.69, [FX + 3.0, 1.15, 1.2, FX + 3.9, 0.55, -1.1]]];
  const C8 = [[95.69, [GX - 0.3, 1.6, 0.9, GX - 0.1, 0.75, 0.0]], [98.5, [GX + 0.3, 1.55, 0.85, GX + 0.1, 0.75, 0.0]], [101.05, [GX + 0.9, 1.3, 1.4, GX, 0.65, 0.0]], [105.0, [GX - 0.6, 1.5, 1.7, GX, 0.6, 0.0]]];
  const CUTS = [12.13, 29.03, 37.85, 44.11, 60.55, 72.47, 95.69]; CUTS.forEach((c) => S.cut(c));
  const camSets = [C1, C2, C3, C4, C5, C6, C7, C8];

  S.onFrame((t) => {
    S._t = t;
    let si = 0; while (si < CUTS.length && t >= CUTS[si]) si++;
    const c = spline(camSets[si], t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const tg = new THREE.Vector3(c[3], 0, c[5]); S.key.target.position.copy(tg); S.key.position.copy(tg).add(new THREE.Vector3(-3, 7, 5));
    Object.assign(S.key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 25 }); S.key.shadow.camera.updateProjectionMatrix();

    // ---- A / C1: interrogation ----
    black.update(t); det.update(t);
    const inRoom = t < 12.13 || (t >= 29.03 && t < 37.85); black.root.visible = det.root.visible = inRoom;
    black.root.position.y = -0.42; for (const [re, a] of [[/LeftUpLeg$/, 1.5], [/RightUpLeg$/, 1.5], [/LeftLeg$/, -1.5], [/RightLeg$/, -1.5]]) findBone(black.root, re).rotateX(a);
    black.root.updateMatrixWorld(true);
    const bHead = findBone(black.root, /Head$/);
    const part2 = t >= 29.03;
    const look = !part2 ? kf([[6.5, 0], [7.2, 1, "inOut"], [10.8, 1], [11.6, 0.4]], t) : 0;
    bHead.rotateY(0.6 * look); const slump = part2 ? kf([[32.2, 0], [33.0, 1, "inOut"]], t) : 0; bHead.rotateX(0.45 * slump + 0.1);
    black.root.updateMatrixWorld(true);
    { const hp = bHead.getWorldPosition(new THREE.Vector3()); const fw = new THREE.Vector3(0, 0, -1);
      const mouthW = !part2 ? kf([[8.2, 0], [8.7, 1, "out"], [11.0, 1], [11.6, 0]], t) : 0; const faceW = slump;
      bA.forEach((a, k) => { const sx = k ? -1 : 1; let tgt = new THREE.Vector3(sx * 0.16, 0.79, 0.3);
        if (part2) { tgt = new THREE.Vector3(sx * 0.055, 0.79, 0.26); if (faceW > 0) tgt.lerp(hp.clone().addScaledVector(fw, 0.11).add(new THREE.Vector3(sx * 0.05, -0.06, 0)), faceW); }
        else if (k === 1 && mouthW > 0) tgt.lerp(hp.clone().addScaledVector(fw, 0.1).add(new THREE.Vector3(0, -0.07, 0)), mouthW);
        reachIK(a, tgt, 24); }); fingerCurl(black.root, "Left", 0.35, "x", 1); fingerCurl(black.root, "Right", 0.35, "x", 1); black.root.updateMatrixWorld(true); }
    // detective slides the pad (part 1) and the statement (part 2) across the table
    { const pw = !part2 ? kf([[5.3, 0], [5.6, 1, "out"], [6.3, 1], [6.6, 0]], t) : kf([[33.3, 0], [33.6, 1, "out"], [34.4, 1], [34.7, 0]], t);
      const pp = !part2 ? kf([[5.6, 0], [6.3, 1, "inOut"]], t) : kf([[33.6, 0], [34.4, 1, "inOut"]], t);
      const pz = -0.2 + 0.3 * pp; const pObj = part2 ? sheet : pad; pObj.position.set(0, 0.772, pz); pad.visible = !part2 && t < 12.13; sheet.visible = part2 && t >= 33.3 && t < 37.85;
      if (!part2) pad.position.z = t < 5.6 ? -0.2 : pz; drawPad(t);
      if (pw > 0) { det.root.updateMatrixWorld(true); findBone(det.root, /Spine1$/).rotateX(0.45 * pw); det.root.updateMatrixWorld(true); const h0 = dR.hand.getWorldPosition(new THREE.Vector3()); reachIK(dR, h0.lerp(new THREE.Vector3(0.0, 0.8, pz - 0.17), pw), 24); fingerCurl(det.root, "Right", 0.3 * pw, "x", 1); } }
    // cuffs on the wrists from the arrest on
    { const on = part2 && t < 37.85; cuffs.visible = on; if (on) { black.root.updateMatrixWorld(true); const w0 = bA[0].hand.getWorldPosition(new THREE.Vector3()), w1 = bA[1].hand.getWorldPosition(new THREE.Vector3()); const sc0 = Math.max(0.0001, SQ(clamp((t - 29.4) / 0.35)));
      [w0, w1].forEach((w, k) => { const fw2 = bA[k].hand.parent.getWorldPosition(new THREE.Vector3()); cuffR[k].position.copy(w.clone().lerp(fw2, 0.25)); cuffR[k].lookAt(fw2); cuffR[k].scale.setScalar(sc0); }); setThread(chainC, cuffR[0].position, cuffR[1].position, sc0 > 0.9 ? 1 : 0); } }
    lampG.rotation.z = Math.sin(t * 1.3) * 0.03;
    // ---- B: suspect wall ----
    { const sp = kf([[12.3, 0], [13.0, 1, "out"]], t); spot.intensity = 28 * sp * (t < 29.03 ? 1 : 0); const aim = t < 18.91 ? wBlack.p.position : t < 23.79 ? new THREE.Vector3(BX, 1.6, -0.56) : wRob.p.position; spot.target.position.lerp(aim, 0.08 + 0.92 * (t < 12.5 ? 1 : 0.06)); if (t < 12.2) spot.target.position.copy(wBlack.p.position);
      const pinY = 1.0 - land(t, 12.6, 0.35); wBlack.pin.position.y = wBlack.top.y + pinY * 0.4; wBlack.pin.visible = t > 12.55;
      fogFaces.forEach((m, i) => { const f = 1 - SQ(clamp((t - 13.2 - i * 0.2) / 0.5)); m.scale.setScalar(Math.max(0.0001, f)); m.visible = f > 0.002; });
      setThread(th1, wBlack.top, wRob.top, SQ(clamp((t - 19.2) / 1.4))); setThread(th2, wBlack.top.clone().add(new THREE.Vector3(0, -0.05, 0)), wRob.top.clone().add(new THREE.Vector3(0, -0.05, 0)), SQ(clamp((t - 25.5) / 1.0)));
      wRob.pin.position.y = wRob.top.y + 0.4 * (1 - land(t, 19.0, 0.35)); wRob.pin.visible = t > 18.95;
      const ss = popScale(t, 20.4, 28.9, 0.35); sisTag.scale.setScalar(Math.max(0.0001, ss)); sisTag.visible = ss > 0.002;
      wRob.p.scale.setScalar(1 + 0.06 * Math.sin(clamp((t - 23.8) / 0.6) * Math.PI)); }
    // ---- C: wax + plan ----
    { const down = kf([[38.2, 0], [38.9, 1, "inOut"], [39.6, 1], [40.2, 0, "inOut"]], t); key.position.set(CXX - 0.44, 0.834 + 0.25 * (1 - down), 0.1); key.rotation.set(0, Math.PI / 2, Math.PI / 2); key.visible = t >= 37.85 && t < 44.11;
      const im = clamp((t - 39.6) / 0.4); imprint.traverse((o) => { if (o.isMesh) o.material.opacity = im; }); imprint.visible = im > 0.01;
      wax.scale.y = 1 - 0.12 * clamp((t - 38.8) / 0.2);
      pawns.forEach((p, i) => { const t0 = 40.8 + i * 0.22; p.position.copy(p.userData.home).add(new THREE.Vector3(0, 0.5 * (1 - land(t, t0, 0.4)), 0)); p.visible = t > t0 - 0.02; p.scale.setScalar(Math.max(0.0001, Math.min(1, (t - t0 + 0.02) / 0.1))); });
      alarms.forEach((a, i) => { const s2 = popScale(t, 42.4 + i * 0.25, Infinity, 0.3); a.scale.setScalar(Math.max(0.0001, s2)); a.visible = s2 > 0.002; a.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 8 + i); }); }
    // ---- D: gang ----
    { gang.forEach((g, i) => { const r = land(t, gT[i] - 0.5, 0.5); g.scale.set(1, Math.max(0.0001, r), 1); g.visible = t > gT[i] - 0.52; gTags[i].visible = r > 0.9;
        const src = gBlack.position.clone().add(new THREE.Vector3(0, 0.04, 0.08)); const dst = g.position.clone().add(new THREE.Vector3(0, 0.04, 0.08)); setThread(gThreads[i], src, dst, SQ(clamp((t - gT[i] + 0.2) / 0.6)) * (t < 60.55 ? 1 : 0)); });
      gBlack.scale.setScalar(Math.max(0.0001, popScale(t, 44.2, Infinity, 0.45)));
      cages.forEach((cg, i) => { const t0 = 53.1 + i * 0.35; cg.position.copy(cg.userData.home).add(new THREE.Vector3(0, 1.6 * (1 - land(t, t0, 0.5)), 0)); cg.visible = t > t0 - 0.05 && t < 60.55; });
      gWhite.position.z = 0.0 + 0.55 * SQ(clamp((t - 57.2) / 1.2)); gWhite.rotation.y = -0.15 + 0.25 * SQ(clamp((t - 57.2) / 1.2)); }
    // ---- E: Old Bailey ----
    { const strike = (t0) => (t > t0 && t < t0 + 0.35 ? Math.sin(((t - t0) / 0.35) * Math.PI) : 0); { const up = 1 - Math.max(strike(63.6), strike(64.2)) * 0 ; const k2 = (t > 63.6 && t < 63.95) || (t > 64.2 && t < 64.55) ? 1 - Math.max(strike(63.6), strike(64.2)) : 1; const a = 0.75 * k2; const lift = 0.13 * k2;
        judge.update(t); judge.root.visible = t >= 60.55 && t < 72.47; judge.root.updateMatrixWorld(true); findBone(judge.root, /Spine1$/).rotateX(0.35); judge.root.updateMatrixWorld(true);
        const tgt = block.position.clone().add(new THREE.Vector3(0.26 * Math.cos(a), 0.03 + 0.026 + lift - 0.26 * Math.sin(a) + 0.26 * Math.sin(a), 0)); tgt.y = 0.99 + 0.035 + lift; reachIK(jR, tgt, 30); fingerCurl(judge.root, "Right", 0.9, "x", 1); judge.root.updateMatrixWorld(true);
        const hp = jR.hand.getWorldPosition(new THREE.Vector3()); gavel.rotation.set(0, 0, -a); gavel.position.copy(hp).add(new THREE.Vector3(-0.26 * Math.cos(a), 0.26 * Math.sin(a), 0)); }
      yrs.forEach((n, i) => { const s2 = popScale(t, 64.0 + i * 0.3, Infinity, 0.35); n.scale.setScalar(Math.max(0.0001, s2)); n.visible = s2 > 0.002; });
      flip.rotation.y = -0.35 + Math.PI * SQ(clamp((t - 67.6) / 0.9)); { const r = land(t, 66.7, 0.45); flip.scale.set(1, Math.max(0.0001, r), 1); flip.visible = t > 66.68; } }
    // ---- F: gold trail ----
    { outlines.forEach((o, i) => { const s2 = popScale(t, 72.6 + i * 0.05, Infinity, 0.3); o.scale.setScalar(Math.max(0.0001, s2)); o.visible = s2 > 0.002; });
      crate.updateMatrixWorld(true); const into = crate.localToWorld(new THREE.Vector3(0, 0.06, 0));
      fBars.forEach((b, i) => { const t0 = 75.2 + i * 0.32; const from = fMac.position.clone().add(new THREE.Vector3(0.35 + (i % 3) * 0.12, 0.05, 0.25 + Math.floor(i / 3) * 0.1)); const to = into.clone().add(new THREE.Vector3(-0.15 + (i % 3) * 0.15, Math.floor(i / 3) * 0.06, 0));
        const u = clamp((t - t0) / 0.9); const p = from.clone().lerp(to, SQ(u)); p.y += Math.sin(u * Math.PI) * 0.35; b.position.copy(p); b.rotation.y = -0.3; const app = Math.min(1, Math.max(0, (t - 74.9 - i * 0.05) / 0.25)); b.scale.setScalar(Math.max(0.0001, app)); b.visible = t > 74.9 && t < 79.6; });
      lidH.rotation.x = -1.7 * (1 - kf([[78.5, 0], [79.1, 1, "in"]], t)) * (t < 80.3 ? 1 : 0) - 1.7 * kf([[80.3, 0], [80.9, 1, "out"]], t) * (t >= 80.3 ? 1 : 0);
      fMac.rotation.x = 0.0 - 0.18 * kf([[81.2, 0], [81.8, 1, "inOut"], [85.5, 1], [86.2, 0]], t);
      const rise = (g, t0) => { const r = land(t, t0, 0.5); g.scale.set(1, Math.max(0.0001, r), 1); g.visible = t > t0 - 0.02; };
      rise(fNoye, 86.9); rise(fPalmer, 91.5); rise(fScad, 92.6);
      const top = (g) => g.position.clone().add(new THREE.Vector3(0, 0.04, 0.08));
      setThread(tPN, top(fPerry), top(fNoye), SQ(clamp((t - 87.5) / 0.8))); setThread(tNP, top(fNoye), top(fPalmer), SQ(clamp((t - 92.0) / 0.8))); setThread(tPS, top(fPalmer), top(fScad), SQ(clamp((t - 93.2) / 0.7))); }
    // ---- G: stamped bar ----
    { drawStamp(t); const hot = clamp((t - 101.3) / 1.6); const melt = SQ(clamp((t - 102.4) / 2.2)); barMat.emissiveIntensity = 0.75 * hot; heat.intensity = 6 * hot;
      bigBar.scale.set(1 + 0.45 * melt, 1 - 0.72 * melt, 1 + 0.35 * melt); barTop.material.opacity = 1 - clamp((t - 102.0) / 1.2); barMat.roughness = 0.3 - 0.15 * hot; }
    // ---- labels ----
    { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); for (const h of heads) { const s = popScale(t, h.tin, h.tout, 0.35); h.d.size(s); h.d.sp.visible = s > 0.002; h.d.sp.position.copy(S.camera.localToWorld(new THREE.Vector3(0, h.y * th, -1))); } }
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
