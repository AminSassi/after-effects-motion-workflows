// Gap 14 part 1 = 17:30-18:37 (67 s).
// 3.13 "they decided to do a reenactment of the events with the guards" | 6.13 "document this reenactment on video" camera
// 9.49 "investigators brought cameras and started filming" REC | 18.05 "These clips you see are real footage" TV plays genuine 1983 footage
// 28.15 "taking his keys and turning on the security system" | 34.87 "security procedures ... very high" layers
// 41.13 "yet the thieves managed to breach it" | 44.19 "one of the guards was definitely involved" | 49.25 "There had to be an inside man"
// 51.93 "The guards reenacted the moment they were tied up" footage again | 58.67 "masks or bags" | 62.85 "handcuffs" | 65.73 "legs with tape"
import { land, Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { makeKey, dynLabel, pinScreen, armChain, reachIK, findBone, fingerCurl, drawPortrait, loadPortraits } from "../lib/kit.js";

window.NF = 1675;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function idCard(name, role, dark = false) {
  return canvasTex(600, 840, (c) => {
    c.fillStyle = dark ? "#16161a" : "#f6f6f4"; c.fillRect(0, 0, 600, 840); c.fillStyle = dark ? "#f6f6f4" : "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = dark ? "#0a0a0c" : "#f6f6f4"; c.font = "700 40px Montserrat"; c.fillText(dark ? "INSIDE MAN?" : "BRINK'S-MAT · UNIT 7", 40, 70);
    c.fillStyle = dark ? "#2a2a30" : "#d8d8dc"; c.fillRect(40, 140, 520, 330); c.fillStyle = dark ? "#f6f6f4" : "#1a1a1d"; c.font = "700 260px Montserrat"; c.textAlign = "center";
    if (dark) c.fillText("?", 300, 400); else { c.beginPath(); c.ellipse(300, 260, 66, 78, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(170, 470); c.quadraticCurveTo(180, 360, 300, 352); c.quadraticCurveTo(420, 360, 430, 470); c.closePath(); c.fill(); }
    c.textAlign = "left"; drawPortrait(c, name); c.fillStyle = dark ? "#f6f6f4" : "#0a0a0c"; c.font = "700 44px Montserrat"; c.fillText(name, 40, 545); c.fillStyle = "#8a8a90"; c.font = "600 34px Montserrat"; c.fillText(role, 40, 595);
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
  const standCard = (tex, x, z, w = 0.4) => { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.FrontSide })); m.position.y = w * 0.7 + 0.03; m.castShadow = true; g.add(m); const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.03, 0.1), MAT.gloss()); base.position.y = 0.015; g.add(base); return g; };

  // ---------- A: guards gather, the police camera ----------
  const josh = await S.load("/assets/chars/josh2.glb");
  const leonard = await S.load("/assets/chars/leonard2.glb");
  const guards = [0, 1, 2, 3, 4].map((i) => new Walker(S, i % 2 ? josh : leonard, { path: [[0, 2.6 + i * 0.75, -0.6 + (i % 2) * 0.12], [4.8 + i * 0.22, -1.2 + i * 0.6, -0.6, "out"]], face: [[0, -Math.PI / 2], [5.0 + i * 0.22, -Math.PI / 2], [5.6 + i * 0.22, 0]] }));
  const cam = new THREE.Group(); cam.position.set(0.0, 0, 2.2); cam.rotation.y = Math.PI; sc.add(cam);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.3, 8), MAT.gloss()); leg.position.set(Math.cos(a) * 0.22, 0.62, Math.sin(a) * 0.22); leg.rotation.set(Math.sin(a) * 0.33, 0, -Math.cos(a) * 0.33); cam.add(leg); }
  const body = new THREE.Mesh(roundedBox(0.22, 0.24, 0.55, 0.04), MAT.gloss()); body.position.set(0, 1.35, 0); cam.add(body);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.22, 32), MAT.chrome()); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.35, -0.36); cam.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.07, 32), new THREE.MeshPhysicalMaterial({ color: 0x111116, roughness: 0, metalness: 0.5, clearcoat: 1 })); glass.position.set(0, 1.35, -0.471); glass.rotation.y = Math.PI; cam.add(glass);
  const tally = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), new THREE.MeshBasicMaterial({ color: 0x333336, toneMapped: false })); tally.position.set(0.06, 1.5, -0.2); cam.add(tally);
  cam.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const rec = dynLabel(S, { k: 0.07, light: false }); rec.set("● REC");

  // ---------- B: the vintage TV with the genuine footage ----------
  const TX = 9;
  const tv = new THREE.Group(); tv.position.set(TX, 0, 0); sc.add(tv);
  const cab = new THREE.Mesh(roundedBox(1.5, 1.15, 0.9, 0.08), new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.55 })); cab.position.y = 1.05; cab.castShadow = true; tv.add(cab);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.48, 0.7), MAT.charcoal()); stand.position.y = 0.24; stand.castShadow = true; tv.add(stand);
  const bezel = new THREE.Mesh(roundedBox(1.22, 0.92, 0.04, 0.06), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.4 })); bezel.position.set(-0.08, 1.05, 0.45); tv.add(bezel);
  const ftex = new THREE.Texture(); ftex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.62, 16, 10), new THREE.MeshBasicMaterial({ map: ftex, toneMapped: false }));
  { const p = screen.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.04 - (x * x + y * y) * 0.06); } }
  screen.position.set(-0.08, 1.05, 0.47); tv.add(screen);
  for (let k = 0; k < 2; k++) { const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 24), MAT.chrome()); kn.rotation.x = Math.PI / 2; kn.position.set(0.62, 1.2 - k * 0.2, 0.46); tv.add(kn); }
  const imgs = {}, loadImg = (src) => imgs[src] || (imgs[src] = new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; }));
  // footage schedule: [tStart, tEnd, folder, firstFrame]
  const CLIPS = [[18.05, 28.0, "reen", 1], [51.5, 54.6, "reen", 276]];
  const footageFor = (t) => { for (const [a, b, d, f0] of CLIPS) if (t >= a && t < b) return `/assets/footage/${d}/f_${String(Math.min(341, f0 + Math.floor((t - a) * 25))).padStart(4, "0")}.jpg`; return null; };

  // ---------- C: the morning routine (keys + alarm) ----------
  const CX = 17;
  const panel = new THREE.Group(); panel.position.set(CX, 0, -0.3); sc.add(panel);
  const pbox = new THREE.Mesh(roundedBox(0.7, 0.9, 0.12, 0.04), MAT.charcoal()); pbox.position.y = 1.2; pbox.castShadow = true; panel.add(pbox);
  const leds = [0, 1, 2, 3].map((i) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: 0x333336, toneMapped: false })); l.position.set(-0.18 + i * 0.12, 1.42, 0.065); panel.add(l); return l; });
  const lockP = new THREE.Mesh(roundedBox(0.12, 0.2, 0.03, 0.01), MAT.chrome()); lockP.position.set(0, 1.08, 0.07); panel.add(lockP);
  const key = makeKey(); key.scale.setScalar(3.0); panel.add(key);
  const scouse = new Walker(S, josh, { path: [[0, CX + 0.42, 0.3]], face: [[0, -2.6]] });

  // ---------- D: layers breached + inside man ----------
  const DX = 25;
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshPhysicalMaterial({ color: 0xd4c29a, metalness: 1, roughness: 0.25 })); core.position.set(DX, 0.15, 0); core.castShadow = true; sc.add(core);
  const LAYERS = ["KEYS", "ALARM", "STEEL DOOR", "SECRET CODES"];
  const rings = LAYERS.map((n, i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.45 + i * 0.32, 0.035, 12, 96), i % 2 ? MAT.chrome() : MAT.gloss()); r.rotation.x = Math.PI / 2; r.position.set(DX, 0.05, 0); r.castShadow = true; sc.add(r); const l = dynLabel(S, { k: 0.032, light: i % 2 === 1 }); l.set(n); { const a = [0.35, 1.05, 1.75, 2.45][i], rr = 0.45 + i * 0.32; l.sp.position.set(DX + Math.cos(a) * rr, 0.1, Math.sin(a) * rr); } return { r, l }; });
  const breach = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 8), MAT.gloss()); breach.userData.allowPop = true; breach.rotation.z = Math.PI / 2; sc.add(breach);
  const NAMES = [["MICHAEL SCOUSE", "SUPERVISOR"], ["ROBIN RISELEY", "GUARD"], ["RICHARD HOLLIDAY", "GUARD"], ["PETER BENTLEY", "GUARD"], ["RON CLARKE", "GUARD"], ["TONY BLACK", "GUARD"]];
  const tonyImg = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "/assets/prints/tony_black.png"; });
  const photoCard = (name, role, img) => canvasTex(600, 840, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 600, 840); c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = "#f6f6f4"; c.font = "700 40px Montserrat"; c.fillText("BRINK'S-MAT · UNIT 7", 40, 70);
    if (img) { const ar = img.width / img.height, bw = 520, bh = 330; let sw = img.width, sh = img.height, sx = 0, sy = 0; if (ar > bw / bh) { sw = img.height * bw / bh; sx = (img.width - sw) / 2; } else { sh = img.width * bh / bw; sy = (img.height - sh) * 0.25; } c.filter = "grayscale(1)"; c.drawImage(img, sx, sy, sw, sh, 40, 140, bw, bh); c.filter = "none"; }
    c.fillStyle = "#0a0a0c"; c.font = "700 46px Montserrat"; c.fillText(name, 40, 545); c.fillStyle = "#8a8a90"; c.font = "600 34px Montserrat"; c.fillText(role, 40, 595); });
  const cards = NAMES.map(([n, r], i) => { const g = standCard(i === 5 ? photoCard(n, r, tonyImg) : idCard(n, r), DX + 3.2 + (i - 2.5) * 0.5, 0.0, 0.38); const back = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.532), new THREE.MeshStandardMaterial({ map: idCard("", "", true), roughness: 0.8 })); back.position.y = 0.296; back.rotation.y = Math.PI; g.add(back); return g; });

  // ---------- E: hood, handcuffs, tape ----------
  const EX = TX;
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 18), new THREE.MeshStandardMaterial({ color: 0x6e6e74, roughness: 1 })); hood.scale.set(1, 1.2, 1); hood.castShadow = true; sc.add(hood);
  const cuffs = new THREE.Group(); sc.add(cuffs);
  for (const x of [-0.11, 0.11]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 12, 48), MAT.chrome()); r.position.x = x; cuffs.add(r); }
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), MAT.chrome()); chain.rotation.z = Math.PI / 2; cuffs.add(chain); cuffs.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const tape = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.04, 16, 48), new THREE.MeshStandardMaterial({ color: 0x8a8a90, roughness: 0.5 })); tape.castShadow = true; sc.add(tape);

  const sg = new Walker(S, leonard, { path: [[0, EX, 2.0]], face: [[0, 0.5]] });
  const sitPose = (w) => { for (const side of ["Left", "Right"]) { const up = findBone(w.root, new RegExp(side + "UpLeg$")), lg = findBone(w.root, new RegExp(side + "Leg$")); up.rotateX(1.5); lg.rotateX(-1.5); } w.root.position.y = -0.42; };
  const stool = new THREE.Group(); { const sm = new THREE.MeshStandardMaterial({ color: 0x55555a, roughness: 0.6 }); const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 28), sm); seat.position.y = 0.44; stool.add(seat); for (let k = 0; k < 4; k++) { const a2 = k * Math.PI / 2 + 0.78; const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 8), sm); lg.position.set(Math.cos(a2) * 0.13, 0.22, Math.sin(a2) * 0.13); stool.add(lg); } }
  stool.position.set(EX - Math.sin(0.5) * 0.12, 0, 2.0 - Math.cos(0.5) * 0.12); stool.traverse((o) => { o.userData.noSolid = true; o.castShadow = true; }); sc.add(stool);
  const sgL = armChain(sg.root, "Left"), sgR = armChain(sg.root, "Right");
  const sackG = new THREE.SphereGeometry(1, 64, 40); { const P = sackG.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const a = Math.atan2(z, x);
      let r = 1 + 0.05 * Math.sin(11 * a + y * 4) * (1 - y) * 0.5 + 0.025 * Math.sin(23 * a - y * 9); if (y < -0.45) r *= 0.72 + 0.28 * Math.pow((y + 1) / 0.55, 0.6); if (y < -0.85) r *= 1.25;
      const ear = Math.pow(Math.abs(Math.cos(a)), 6) * Math.max(0, y - 0.6) * 0.16; P.setXYZ(i, x * r, y + ear, z * r * 0.95); } sackG.computeVertexNormals(); }
  const weave = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#4e4b46"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 4) { x.fillStyle = i % 8 ? "rgba(40,38,34,0.45)" : "rgba(150,145,135,0.35)"; x.fillRect(i, 0, 2, 256); x.fillRect(0, i, 256, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); return t; })();
  const hood2 = new THREE.Mesh(sackG, new THREE.MeshStandardMaterial({ map: weave, roughness: 1 })); hood2.scale.set(0.155, 0.2, 0.165); hood2.castShadow = true; hood2.userData.noSolid = true; sc.add(hood2);
  const tapeL = new THREE.Group(); for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 8, 40), new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.4 })); r.rotation.x = Math.PI / 2; r.scale.y = 0.55; r.position.y = k * 0.022; tapeL.add(r); } tapeL.traverse((o) => { o.userData.noSolid = true; o.userData.allowPop = true; }); sc.add(tapeL);
  const EXC = [[56.0, [EX + 1.6, 1.3, 3.6, EX, 0.75, 2.0]], [58.7, [EX + 1.5, 1.45, 3.6, EX, 1.15, 2.0]], [62.85, [EX - 0.75, 1.15, 0.9, EX, 0.65, 1.95]], [65.73, [EX + 1.0, 0.55, 3.3, EX, 0.15, 2.1]], [67.0, [EX + 1.2, 0.6, 3.2, EX, 0.18, 2.1]]];
  head("A FILMED REENACTMENT", 3.2, 9.3, true);
  head("THE POLICE FILMED THE GUARDS", 9.5, 17.8);
  const real = head("REAL 1983 POLICE REENACTMENT FOOTAGE", 18.1, 27.9, true, -0.74, 0.058);
  head("THE SUPERVISOR'S FIRST STEP: KEYS + ALARM", 28.2, 34.7, false);
  head("SECURITY WAS VERY TIGHT", 34.9, 40.6, true);
  head("YET THE THIEVES GOT THROUGH", 41.0, 44.0);
  head("ONE OF THE GUARDS MUST BE INVOLVED", 44.2, 49.1, true);
  head("THERE HAD TO BE AN INSIDE MAN", 49.3, 51.8, false, 0.62, 0.07);
  head("REAL 1983 POLICE REENACTMENT FOOTAGE", 51.6, 54.5, true, -0.74, 0.058);
  head("BAGS OVER THEIR HEADS", 58.7, 62.7);
  head("HANDCUFFED BEHIND THEIR BACKS", 62.9, 65.6, true);
  head("LEGS TAPED", 65.75, 68);

  const CA = [[0.0, [3.2, 1.6, 3.4, 3.4, 1.0, -0.6]], [3.2, [1.4, 1.6, 3.6, 1.2, 1.0, -0.6]], [5.8, [-0.6, 1.55, 4.0, 0.0, 1.05, -0.6]], [7.8, [1.3, 1.5, 3.6, 0.0, 1.2, 1.4]], [9.6, [-1.3, 1.55, 1.9, -0.7, 1.4, -0.6]], [16.8, [1.3, 1.55, 1.9, 0.7, 1.4, -0.6]], [18.05, [1.5, 1.6, 2.1, 0.9, 1.4, -0.6]]];
  const CBt = [[18.05, [TX + 0.5, 1.15, 2.7, TX - 0.08, 1.05, 0.45]], [24.0, [TX - 0.4, 1.08, 1.9, TX - 0.08, 1.05, 0.45]], [28.15, [TX - 0.08, 1.06, 1.35, TX - 0.08, 1.05, 0.45]]];
  const CCk = [[28.15, [CX - 1.1, 1.55, 1.7, CX + 0.25, 1.1, -0.1]], [31.0, [CX - 0.7, 1.4, 1.15, CX + 0.1, 1.12, -0.15]], [34.87, [CX - 0.45, 1.35, 0.95, CX, 1.15, -0.2]]];
  const CD = [[34.87, [DX + 2.6, 3.7, 3.6, DX, 0.0, 0.0]], [38.5, [DX - 2.1, 3.2, 3.4, DX, 0.0, 0.0]], [41.13, [DX + 0.5, 2.6, 3.4, DX + 0.5, 0.0, 0.0]], [44.19, [DX + 3.2, 1.0, 3.1, DX + 3.2, 0.38, 0.0]], [47.0, [DX + 2.5, 0.95, 2.7, DX + 3.1, 0.38, 0.0]], [49.25, [DX + 3.9, 0.95, 2.7, DX + 3.3, 0.38, 0.0]], [51.5, [DX + 3.2, 0.9, 2.3, DX + 3.2, 0.38, 0.0]]];
  const CE = [[51.5, [TX - 0.08, 1.07, 1.6, TX - 0.08, 1.05, 0.45]], [56.0, [TX - 0.08, 1.06, 1.3, TX - 0.08, 1.05, 0.45]]];
  S.cut(18.05); S.cut(28.15); S.cut(34.87); S.cut(44.19); S.cut(51.5); S.cut(56.0);

  S.onFrame((t) => {
    S._t = t; const c = spline(t < 18.05 ? CA : t < 28.15 ? CBt : t < 34.87 ? CCk : t < 51.5 ? CD : t < 56.0 ? CE : EXC, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const dist = S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])), sz = clamp(dist * 0.9, 1, 8);
    S.key.target.position.set(c[3], 0, c[5]); S.key.position.set(c[3] - 0.45 * sz * 2, 0.95 * sz * 2, c[5] + 0.75 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();

    guards.forEach((g) => { g.update(t); g.root.visible = t < 18.05; });
    { const k = land(t, 6.1, 0.45); cam.position.y = (1 - k) * 0.5; cam.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 6.1) / 0.1))); cam.visible = t > 6.1; }
    tally.material.color.setScalar(t > 9.5 && Math.sin(t * 6) > -0.2 ? 1 : 0.2);
    pinScreen(rec.sp, S.camera, -0.66, 0.7); { const s = popScale(t, 9.6, 17.6, 0.3) * (Math.sin(t * 6) > -0.2 ? 1 : 0.9); rec.size(s); rec.sp.visible = s > 0.002; }
    tv.scale.setScalar(popScale(t, 17.6, Infinity, 0.5));
    // TV: footage when scheduled, otherwise static-grey
    screen.material.color.setScalar(footageFor(t) ? 1 : 0.18);
    // keys + alarm
    const kin = kf([[28.2, 0], [29.2, 1, "inOut"]], t);
    key.position.set(0.0, 1.08, 0.36 - 0.29 * kin); key.rotation.set(0, 0, kf([[29.5, 0], [29.9, Math.PI / 2, "outBack"]], t)); key.visible = t > 28.1;
    leds.forEach((l, i) => l.material.color.setScalar(t > 30.0 + i * 0.25 ? 1 : 0.2));
    scouse.update(t); scouse.root.visible = t > 27.9 && t < 35.5;
    { const kw = kf([[28.2, 0], [28.6, 1, "out"], [31.0, 1], [31.4, 0]], t); if (kw > 0) { panel.updateMatrixWorld(true); const kp = key.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0, 0.09)); const sR = armChain(scouse.root, "Right"); reachIK(sR, sR.hand.getWorldPosition(new THREE.Vector3()).lerp(kp, kw), 24); fingerCurl(scouse.root, "Right", 0.9 * kw, "x", 1); } }
    sg.update(t); sitPose(sg); sg.root.visible = t >= 56.0;
    { sg.root.updateMatrixWorld(true); const hd = findBone(sg.root, /Head$/).getWorldPosition(new THREE.Vector3()); const k = land(t, 58.75, 0.45); hood2.position.copy(hd).add(new THREE.Vector3(0, 0.05 + (1 - k) * 0.6, 0)); hood2.visible = t >= 58.75; hood2.scale.set(0.155, 0.215, 0.165).multiplyScalar(Math.max(0.0001, Math.min(1, (t - 58.75) / 0.08)));
      const hips = findBone(sg.root, /Hips$/).getWorldPosition(new THREE.Vector3()); const back = new THREE.Vector3(-Math.sin(0.5), 0, -Math.cos(0.5)), side = new THREE.Vector3(Math.cos(0.5), 0, -Math.sin(0.5));
      const ck = kf([[62.9, 0], [63.4, 1, "inOut"]], t); const wr = hips.clone().addScaledVector(back, 0.2).add(new THREE.Vector3(0, 0.02, 0));
      if (ck > 0) { reachIK(sgL, sgL.hand.getWorldPosition(new THREE.Vector3()).lerp(wr.clone().addScaledVector(side, 0.035), ck), 18); reachIK(sgR, sgR.hand.getWorldPosition(new THREE.Vector3()).lerp(wr.clone().addScaledVector(side, -0.035), ck), 18); }
      cuffs.position.copy(wr); cuffs.rotation.set(0, 0.5, 0); cuffs.scale.setScalar(0.55 * Math.max(0.0001, popScale(t, 63.3, Infinity, 0.25))); cuffs.visible = t > 63.3;
      const an = findBone(sg.root, /LeftFoot$/).getWorldPosition(new THREE.Vector3()).lerp(findBone(sg.root, /RightFoot$/).getWorldPosition(new THREE.Vector3()), 0.5); const tk = clamp((t - 65.8) / 0.6);
      tapeL.position.copy(an).add(new THREE.Vector3(0, 0.04, 0)); tapeL.children.forEach((r, k2) => { r.visible = tk > k2 / 4; }); tapeL.visible = t > 65.8; }
    // layers
    rings.forEach(({ r, l }, i) => { r.scale.setScalar(popScale(t, 35.0 + i * 0.45, Infinity, 0.5)); const s = popScale(t, 35.3 + i * 0.45, 41.1, 0.35); l.size(s); l.sp.visible = s > 0.002; });
    const bk = ease.inOut(clamp((t - 41.2) / 1.2)); const L = 2.4 * bk; breach.scale.set(1, Math.max(0.0001, L), 1); breach.position.set(DX + 1.9 - L / 2, 0.12, 0); breach.visible = t > 41.15 && t < 45;
    core.rotation.y = t * 0.5;
    cards.forEach((g, i) => { g.scale.setScalar(popScale(t, 44.3 + i * 0.15, Infinity, 0.4)); g.rotation.y = i === 5 ? 0 : 0; });
    // one card keeps flipping between faces: nobody knows which one yet
    const flip = t > 49.3 ? Math.PI * (Math.floor((t - 49.3) / 0.6) % 2) + 0 : 0;
    cards.forEach((g, i) => { if (t > 49.3) g.rotation.y = i === Math.floor((t - 49.3) / 0.6) % 6 ? Math.PI : 0; });
    // hood / cuffs / tape on the reenactment words
    hood.visible = false; tape.visible = false;

    for (const { d, tin, tout, y } of heads) { pinScreen(d.sp, S.camera, 0, y); const s = popScale(t, tin, tout, 0.4); d.size(s); d.sp.visible = s > 0.002; }
  });

  window.STAGE = S;
  window.renderFrame = async (f) => {
    const src = footageFor((f - 1) / 25);
    if (src) { const im = await loadImg(src); if (im && ftex.image !== im) { ftex.image = im; ftex.needsUpdate = true; } }
    return S.render(f);
  };
}
