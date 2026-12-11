// kit4: detailed mechanical props for the correction round (no plain boxes).
import { THREE, sheet, labelStrip, paperCanvas, canvasTex, hash, clamp, coin } from "./paper.js";
import { E, seg, lerp } from "./mg.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { M } from "./kit3.js";

export const shadowAll = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const RB = (w, h, d, r = 0.03, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
export const MAT = {
  ...M,
  glass: () => new THREE.MeshPhysicalMaterial({ color: 0xcfe0e4, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }),
  card: () => new THREE.MeshStandardMaterial({ color: 0xb98d5c, roughness: 0.92 }),
  cardDark: () => new THREE.MeshStandardMaterial({ color: 0x9c7346, roughness: 0.95 }),
  tape: () => new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.35, transparent: true, opacity: 0.85 }),
  red: () => new THREE.MeshStandardMaterial({ color: 0x9c2a22, roughness: 0.5 }),
  green: () => new THREE.MeshStandardMaterial({ color: 0x3f7a4f, roughness: 0.5 }),
  rubber: () => new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.8 }),
  gunmetal: () => new THREE.MeshStandardMaterial({ color: 0x2c2f33, metalness: 0.7, roughness: 0.4 }),
};
const emissive = (c, k = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });

// ---------- escrow machine: brass-framed glass chamber, coin slot, sliding bolt, hinged lid, two key plates ----------
export function escrowMachine({ s = 1 } = {}) {
  const g = new THREE.Group(); const brass = MAT.brass(), dark = MAT.gunmetal(), glass = MAT.glass();
  const W = 1.5 * s, H = 1.3 * s, D = 1.1 * s;
  const base = new THREE.Mesh(RB(W + 0.3, 0.22, D + 0.3, 0.05), dark); base.position.y = 0.11; g.add(base);
  const trim = new THREE.Mesh(RB(W + 0.34, 0.05, D + 0.34, 0.02), brass); trim.position.y = 0.235; g.add(trim);
  // corner posts
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, H, 16), brass); p.position.set(x * W / 2, 0.26 + H / 2, z * D / 2); g.add(p); });
  // glass walls
  const gw = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, H, D - 0.04), glass); gw.position.y = 0.26 + H / 2; g.add(gw);
  // top frame + hinged lid (hinge along the back edge)
  const lidPiv = new THREE.Group(); lidPiv.position.set(0, 0.26 + H, -D / 2); g.add(lidPiv);
  const lid = new THREE.Mesh(RB(W + 0.1, 0.09, D + 0.1, 0.03), dark); lid.position.set(0, 0.045, D / 2); lidPiv.add(lid);
  const lidTrim = new THREE.Mesh(RB(W + 0.12, 0.025, D + 0.12, 0.01), brass); lidTrim.position.set(0, 0.0, D / 2); lidPiv.add(lidTrim);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.1), emissive(0x050505)); slot.position.set(0, 0.095, D / 2); lidPiv.add(slot);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, W * 0.8, 16), brass); hinge.rotation.z = Math.PI / 2; lidPiv.add(hinge);
  // front lock: a brass bolt that slides across a keeper
  const lockPlate = new THREE.Mesh(RB(0.6, 0.34, 0.06, 0.02), brass); lockPlate.position.set(0, 0.26 + H + 0.02, D / 2 + 0.06); g.add(lockPlate);
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 16), MAT.steel()); bolt.rotation.z = Math.PI / 2; bolt.position.set(0, 0.26 + H + 0.02, D / 2 + 0.12); g.add(bolt);
  const keeper = new THREE.Mesh(RB(0.16, 0.16, 0.08, 0.02), brass); keeper.position.set(0.32, 0.26 + H + 0.02, D / 2 + 0.12); g.add(keeper);
  // lamp on the plate: red locked / green released
  const lampM = emissive(0xff4030); const lampB = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), lampM); lampB.position.set(-0.2, 0.26 + H + 0.1, D / 2 + 0.1); g.add(lampB);
  // engraved plaque
  const plq = sheet(labelStrip("ESCROW", { font: "500 54px MONO", base: "#d9c08a", color: "#2a2016" }), 0.9); plq.position.set(0, 0.12, D / 2 + 0.152); g.add(plq);
  shadowAll(g); gw.castShadow = false; gw.receiveShadow = false;
  return {
    group: g, top: 0.26 + H, inner: { w: W, h: H, d: D },
    lid: (k) => { lidPiv.rotation.x = -k * 1.25; },
    lock: (k) => { bolt.position.x = lerp(0, 0.26, k); lampM.color.set(k > 0.5 ? 0xff4030 : 0x50e07a); },
  };
}

// ---------- cardboard parcel with hinged flaps, tape, address label ----------
export function parcel({ w = 1.0, h = 0.55, d = 0.75, label = "", seed = 1 } = {}) {
  const g = new THREE.Group(); const card = MAT.card(), cardIn = MAT.cardDark();
  const t = 0.02;
  const wall = (W, H, x, z, ry) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W, H, t), card); m.position.set(x, H / 2, z); m.rotation.y = ry; g.add(m); return m; };
  wall(w, h, 0, d / 2, 0); wall(w, h, 0, -d / 2, 0); wall(d, h, w / 2, 0, Math.PI / 2); wall(d, h, -w / 2, 0, Math.PI / 2);
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), cardIn); bottom.position.y = t / 2; g.add(bottom);
  // four flaps hinged on the top edges
  const flaps = [];
  [[0, d / 2, 0, w, d / 2], [0, -d / 2, Math.PI, w, d / 2], [w / 2, 0, Math.PI / 2, d, w / 2], [-w / 2, 0, -Math.PI / 2, d, w / 2]].forEach(([x, z, ry, fw, fd], i) => {
    const piv = new THREE.Group(); piv.position.set(x, h, z); piv.rotation.y = ry; g.add(piv);
    const hinge = new THREE.Group(); piv.add(hinge); const f = new THREE.Mesh(new THREE.BoxGeometry(fw * (i < 2 ? 1 : 0.98), t, fd * 0.99), card); f.position.set(0, 0.012 * (i < 2 ? 1 : 0), -fd / 2); hinge.add(f); flaps.push(piv); });
  const tape = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, d + 0.04), MAT.tape()); tape.position.set(0, h + 0.015, 0); g.add(tape);
  const tapeF = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.006), MAT.tape()); tapeF.position.set(0, h - 0.08, d / 2 + 0.013); g.add(tapeF);
  let lab = null;
  if (label) { const c = paperCanvas(700, 420, { base: "#f3eee2", seed, fibers: 60 }); const x = c.getContext("2d"); x.fillStyle = "#1b1714"; x.font = "500 40px MONO"; x.fillText("SHIP TO:", 40, 70);
    x.font = "400 52px TW"; label.split("\n").forEach((L, i) => x.fillText(L, 40, 150 + i * 70)); x.strokeStyle = "#1b1714"; x.lineWidth = 3; for (let i = 0; i < 26; i++) { const bw = 2 + (hash(i + seed) * 7 | 0); x.fillRect(420 + i * 9, 330, bw, 60); }
    lab = sheet(c, w * 0.42); lab.position.set(-w * 0.18, h * 0.5, d / 2 + 0.012); g.add(lab); }
  shadowAll(g);
  return { group: g, h, open: (k) => { flaps.forEach((p, i) => { p.children[0].rotation.x = k * (i < 2 ? 1.9 : 1.75); }); tape.visible = k < 0.05; } };
}

// ---------- vacuum-sealed pouch (shiny, creased) ----------
export function vacuumPouch({ w = 0.6, d = 0.42 } = {}) {
  const geo = new THREE.BoxGeometry(w, 0.08, d, 14, 1, 10); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); const n = Math.sin(x * 23 + z * 7) * 0.008 + Math.sin(z * 31 - x * 5) * 0.006;
    p.setY(i, y > 0 ? 0.04 * (1 - Math.pow(Math.abs(x) / (w / 2), 6)) * (1 - Math.pow(Math.abs(z) / (d / 2), 6)) + n : y * 0.2); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xdfe6e4, roughness: 0.12, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.92 }));
  m.castShadow = true; return m;
}

// ---------- US-style curbside mailbox with flag and door ----------
export function mailbox({ name = "BUYER" } = {}) {
  const g = new THREE.Group(); const body = MAT.gunmetal();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), MAT.wood()); post.position.y = 0.55; g.add(post);
  const shape = new THREE.Shape(); shape.moveTo(-0.32, 0); shape.lineTo(-0.32, 0.3); shape.absarc(0, 0.3, 0.32, Math.PI, 0, true); shape.lineTo(0.32, 0); shape.lineTo(-0.32, 0);
  const box = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.0, bevelEnabled: false, curveSegments: 24 }), body); box.position.set(0, 1.1, -0.5); g.add(box);
  const doorPiv = new THREE.Group(); doorPiv.position.set(0, 1.1, 0.5); g.add(doorPiv);
  const door = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false, curveSegments: 24 }), body); doorPiv.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), MAT.brass()); knob.position.set(0, 0.45, 0.05); doorPiv.add(knob);
  const flagPiv = new THREE.Group(); flagPiv.position.set(0.34, 1.3, 0.1); g.add(flagPiv);
  const flagM = MAT.red(); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.06), flagM); arm.position.y = 0.0; arm.geometry.translate(0, -0.22, 0); flagPiv.add(arm);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.22), flagM); fl.position.set(0, -0.42, 0.08); flagPiv.add(fl);
  const plate = sheet(labelStrip(name, { font: "900 60px PF" }), 0.55); plate.position.set(0, 0.85, 0.075); g.add(plate);
  shadowAll(g);
  return { group: g, door: (k) => { doorPiv.rotation.x = k * 1.5; }, flag: (k) => { flagPiv.rotation.x = lerp(-Math.PI / 2, -Math.PI, k); flagM.color.set(k > 0.6 ? 0x3f9a5a : 0x9c2a22); } };
}

// ---------- extruded star; row of 5 that fill one by one ----------
export function starRow({ n = 5, r = 0.16, gap = 0.42 } = {}) {
  const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; k ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); geo.center();
  const g = new THREE.Group(); const stars = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3a332c, metalness: 0.5, roughness: 0.4, emissive: 0xffb640, emissiveIntensity: 0 })); m.position.x = (i - (n - 1) / 2) * gap; m.castShadow = true; g.add(m); stars.push(m); }
  return { group: g, fill: (k, t) => stars.forEach((m, i) => { const u = clamp(k * n - i); m.material.color.setRGB(lerp(0.23, 0.95, u), lerp(0.2, 0.68, u), lerp(0.17, 0.22, u)); m.material.emissiveIntensity = 0.25 * u; m.rotation.y = (1 - E.expoOut(u)) * Math.PI * 2 * (u > 0 && u < 1 ? 1 : 0); m.scale.setScalar(0.7 + 0.3 * E.expoOut(u)); }) };
}

// ---------- slanted mail chute (open metal trough) ----------
export function chute(a, b, { w = 1.15 } = {}) {
  const g = new THREE.Group(); const L = a.distanceTo(b); const m = MAT.steel();
  const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, L), m); g.add(floor);
  [-1, 1].forEach((s) => { const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, L), m); side.position.set(s * w / 2, 0.09, 0); g.add(side); });
  g.position.copy(a).add(b).multiplyScalar(0.5); g.lookAt(b); shadowAll(g); return g;
}

// ---------- desk spike file (brass base + needle) ----------
export function spikeFile() { const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.07, 32), MAT.brass()); b.position.y = 0.035; g.add(b);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.014, 0.62, 12), MAT.steel()); n.position.y = 0.38; g.add(n); return shadowAll(g); }

// ---------- jigsaw piece: extruded card with a typed face; tab right / slot left ----------
export function jigsaw({ s = 1.6, tab = true, slot = true, face = null, color = 0x9c7c52 } = {}) {
  const r = s * 0.14, h = s / 2, sp = new THREE.Shape(); sp.moveTo(-h, -h); sp.lineTo(h, -h);
  if (tab) { sp.lineTo(h, -r); sp.absarc(h, 0, r, -Math.PI / 2, Math.PI / 2, false); } sp.lineTo(h, h); sp.lineTo(-h, h);
  if (slot) { sp.lineTo(-h, r); sp.absarc(-h, 0, r, Math.PI / 2, -Math.PI / 2, true); } sp.lineTo(-h, -h);
  const geo = new THREE.ExtrudeGeometry(sp, { depth: 0.07, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 24 });
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.9 })); m.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.add(m);
  if (face) { const f = sheet(face, s * 0.84); f.rotation.x = -Math.PI / 2; f.position.y = 0.085; g.add(f); }
  return shadowAll(g);
}

// ---------- server rack: frame, glass door, 1U servers with blinking LEDs ----------
export function serverRack({ units = 9, label = "" } = {}) {
  const g = new THREE.Group(); const dark = new THREE.MeshStandardMaterial({ color: 0x1a1c1f, metalness: 0.6, roughness: 0.45 });
  const W = 1.1, Dp = 1.0, U = 0.13, Hh = units * U + 0.3;
  const shell = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), dark); m.position.set(x, y, z); g.add(m); };
  shell(0.05, Hh, Dp, -W / 2, Hh / 2, 0); shell(0.05, Hh, Dp, W / 2, Hh / 2, 0); shell(W, 0.06, Dp, 0, Hh - 0.03, 0); shell(W, 0.1, Dp, 0, 0.05, 0); shell(W, Hh, 0.04, 0, Hh / 2, -Dp / 2);
  const fc = document.createElement("canvas"); fc.width = 512; fc.height = 60; const x = fc.getContext("2d"); x.fillStyle = "#24272b"; x.fillRect(0, 0, 512, 60);
  x.fillStyle = "#0c0d0f"; for (let i = 0; i < 26; i++) x.fillRect(150 + i * 12, 14, 6, 32); x.fillStyle = "#3a3e44"; x.fillRect(20, 18, 90, 24); x.fillStyle = "#8d939b"; x.fillRect(470, 10, 14, 40);
  const ftex = canvasTex(fc); const leds = [];
  for (let i = 0; i < units; i++) { const y = 0.16 + i * U + U / 2;
    const u = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, U - 0.012, Dp - 0.1), new THREE.MeshStandardMaterial({ color: 0x2b2e33, metalness: 0.6, roughness: 0.4 })); u.position.set(0, y, -0.02); g.add(u);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, U - 0.016), new THREE.MeshStandardMaterial({ map: ftex, metalness: 0.5, roughness: 0.45 })); f.position.set(0, y, Dp / 2 - 0.069); g.add(f);
    for (let j = 0; j < 4; j++) { const lm = new THREE.MeshBasicMaterial({ color: 0x55ff88, toneMapped: false }); const l = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), lm); l.position.set(-0.42 + j * 0.035, y, Dp / 2 - 0.062); g.add(l); leds.push({ m: lm, i, j }); } }
  const doorPiv = new THREE.Group(); doorPiv.position.set(-W / 2, 0, Dp / 2); g.add(doorPiv);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(W, Hh - 0.12, 0.012), new THREE.MeshStandardMaterial({ color: 0x1c2a30, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false })); glass.position.set(W / 2, Hh / 2, 0.01); doorPiv.add(glass);
  [[W / 2, 0.08, W, 0.05], [W / 2, Hh - 0.05, W, 0.05], [0.02, Hh / 2, 0.04, Hh], [W - 0.02, Hh / 2, 0.04, Hh]].forEach(([a, b, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), dark); m.position.set(a, b, 0.01); doorPiv.add(m); });
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.04), MAT.steel()); handle.position.set(W - 0.07, Hh / 2, 0.04); doorPiv.add(handle);
  if (label) { const p = sheet(labelStrip(label, { font: "500 46px MONO", base: "#d9d4c8" }), 0.8); p.position.set(0, Hh - 0.13, Dp / 2 + 0.03); g.add(p); }
  shadowAll(g); glass.castShadow = false;
  return { group: g, H: Hh, W, D: Dp, door: (k) => { doorPiv.rotation.y = -k * 1.7; },
    leds: (t, act = 1) => leds.forEach(({ m, i, j }) => { const on = hash(Math.floor(t * (6 + j * 3) * act) * 13 + i * 7 + j) > (j === 0 ? 0.05 : 0.45); m.color.setHex(!act ? 0x1a2a1f : j === 3 ? (on ? 0xffb040 : 0x2a1a08) : on ? 0x55ff88 : 0x0f2a18); }) };
}

// ---------- external drive with a live progress ring on top ----------
export function extDrive() {
  const g = new THREE.Group(); const body = new THREE.Mesh(RB(0.7, 0.18, 1.0, 0.05), new THREE.MeshStandardMaterial({ color: 0x141518, metalness: 0.4, roughness: 0.35 })); body.position.y = 0.09; g.add(body);
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); const tex = canvasTex(c);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); top.rotation.x = -Math.PI / 2; top.position.set(0, 0.182, 0.1); g.add(top);
  const ledM = new THREE.MeshBasicMaterial({ color: 0x222222, toneMapped: false }); const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.01), ledM); led.position.set(0, 0.09, 0.505); g.add(led);
  const draw = (k, t) => { x.clearRect(0, 0, 512, 512); x.lineWidth = 34; x.strokeStyle = "rgba(255,255,255,0.12)"; x.beginPath(); x.arc(256, 256, 190, 0, 6.29); x.stroke();
    x.strokeStyle = "#ffcf7a"; x.shadowColor = "#ffb040"; x.shadowBlur = 30; x.beginPath(); x.arc(256, 256, 190, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); x.stroke(); x.shadowBlur = 0;
    x.fillStyle = "#f3e6c8"; x.font = "500 92px MONO"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(Math.floor(k * 100) + "%", 256, 240); x.font = "500 38px MONO"; x.fillStyle = "#b9ad94"; x.fillText("COPYING", 256, 320); tex.needsUpdate = true;
    ledM.color.setHex(k > 0 && Math.sin(t * 40) > 0 ? 0x5cff8a : 0x1a3322); };
  draw(0, 0); return { group: shadowAll(g), draw };
}

// ---------- leather case book: cover + riffling pages + hidden cut-out compartment ----------
export function caseBook({ w = 1.8, d = 2.4, th = 0.42, title = "UNITED STATES v. ULBRICHT", inside = null, nPages = 9 } = {}) {
  const g = new THREE.Group(); const leather = new THREE.MeshStandardMaterial({ color: 0x4a1f17, roughness: 0.6 }), paper = new THREE.MeshStandardMaterial({ color: 0xe9e0c9, roughness: 0.95 });
  const back = new THREE.Mesh(RB(w + 0.06, 0.04, d + 0.06, 0.015), leather); back.position.y = 0.02; g.add(back);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(th / 2, th / 2, d + 0.06, 20, 1, false, Math.PI, Math.PI), leather); spine.rotation.x = Math.PI / 2; spine.position.set(-w / 2, th / 2, 0); g.add(spine);
  const top = th - 0.02, cw = w * 0.52, cd = d * 0.6, cx = 0.06; // cavity
  const blk = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, top - 0.04, z1 - z0), paper); m.position.set((x0 + x1) / 2, 0.04 + (top - 0.04) / 2, (z0 + z1) / 2); g.add(m); };
  const X0 = -w / 2 + 0.02, X1 = w / 2 - 0.03, Z0 = -d / 2 + 0.03, Z1 = d / 2 - 0.03;
  blk(X0, cx - cw / 2, Z0, Z1); blk(cx + cw / 2, X1, Z0, Z1); blk(cx - cw / 2, cx + cw / 2, Z0, -cd / 2); blk(cx - cw / 2, cx + cw / 2, cd / 2, Z1);
  const vel = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.02, cd), new THREE.MeshStandardMaterial({ color: 0x1d2a44, roughness: 1 })); vel.position.set(cx, 0.06, 0); g.add(vel);
  if (inside) { inside.position.set(cx, 0.08, 0); g.add(inside); }
  // pages that flip from right to left (hinged at the spine)
  const pages = []; for (let i = 0; i < nPages; i++) { const p = new THREE.Group(); p.position.set(-w / 2 + 0.02, top + 0.002 + i * 0.0025, 0); g.add(p);
    const pc = paperCanvas(600, 800, { base: "#ece4cf", seed: 300 + i, fibers: 80 }); { const x2 = pc.getContext("2d"); x2.fillStyle = "rgba(40,32,26,0.55)"; for (let r = 0; r < 26; r++) x2.fillRect(60, 70 + r * 26, 480 - hash(r + i * 31) * 160, 8); }
    const pmM = new THREE.MeshStandardMaterial({ map: canvasTex(pc), roughness: 0.95 }); const pm = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.003, d - 0.07), [paper, paper, pmM, pmM, paper, paper]); pm.position.x = (w - 0.06) / 2; p.add(pm); pages.push(p); }
  // cover with gold-stamped title
  const cov = new THREE.Group(); cov.position.set(-w / 2, th, 0); g.add(cov);
  const cm = new THREE.Mesh(RB(w + 0.06, 0.045, d + 0.06, 0.015), leather); cm.position.x = (w + 0.06) / 2 - 0.0; cov.add(cm);
  const c = document.createElement("canvas"); c.width = 720; c.height = 960; const x = c.getContext("2d"); x.fillStyle = "#4a1f17"; x.fillRect(0, 0, 720, 960); x.strokeStyle = "#c9a24e"; x.lineWidth = 8; x.strokeRect(40, 40, 640, 880); x.lineWidth = 2; x.strokeRect(62, 62, 596, 836);
  x.fillStyle = "#d8b45e"; x.textAlign = "center"; x.font = "900 54px PF"; const words = title.split(" v. "); x.fillText(words[0], 360, 380); x.font = "italic 400 48px PF"; x.fillText("v.", 360, 450); x.font = "900 60px PF"; x.fillText(words[1] || "", 360, 530);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, d * 0.9), new THREE.MeshStandardMaterial({ map: canvasTex(c), transparent: true, metalness: 0.0, roughness: 0.5 })); lbl.rotation.x = -Math.PI / 2; lbl.position.set((w + 0.06) / 2, 0.024, 0); cov.add(lbl);
  shadowAll(g);
  return { group: g, top, open: (k) => { cov.rotation.z = k * Math.PI * 0.98; }, riffle: (k) => pages.forEach((p, i) => { const u = clamp(k * nPages - (nPages - 1 - i)); p.rotation.z = E.cubicInOut(u) * Math.PI * (0.97 - i * 0.004); }) };
}
// ---------- gold federal badge (shield + star) ----------
export function badge({ s = 0.5 } = {}) {
  const sp = new THREE.Shape(); sp.moveTo(0, s * 0.55); sp.quadraticCurveTo(s * 0.25, s * 0.42, s * 0.42, s * 0.48); sp.lineTo(s * 0.42, s * 0.05); sp.quadraticCurveTo(s * 0.38, -s * 0.38, 0, -s * 0.58); sp.quadraticCurveTo(-s * 0.38, -s * 0.38, -s * 0.42, s * 0.05); sp.lineTo(-s * 0.42, s * 0.48); sp.quadraticCurveTo(-s * 0.25, s * 0.42, 0, s * 0.55);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a940, metalness: 0.95, roughness: 0.22, emissive: 0x3a2400 });
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sp, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 3, curveSegments: 20 }), gold);
  const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.08 : s * 0.19; k ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: 0xbfc3c8, metalness: 0.95, roughness: 0.2 })); star.position.set(0, s * 0.02, 0.045);
  const c = document.createElement("canvas"); c.width = 512; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#c99a38"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#5a3a08"; x.font = "900 64px PF"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("FEDERAL AGENT", 256, 64);
  const t = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.7, s * 0.175), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true })); t.position.set(0, -s * 0.3, 0.046);
  const g = new THREE.Group(); g.add(m, star, t); g.rotation.x = -Math.PI / 2; const o = new THREE.Group(); o.add(g); return shadowAll(o);
}

// ---------- thin rod between two points (strings, cables) ----------
const _up = new THREE.Vector3(0, 1, 0);
export function rod(r = 0.004, color = 0xd8d2c4) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 5), new THREE.MeshBasicMaterial({ color })); m.frustumCulled = false;
  m.userData.set = (a, b) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(_up, d.normalize()); }; return m; }

// ---------- jointed paper puppet with a name on its chest ----------
export function puppet({ name = "", color = "#e9e1cf", ink = "#1b1714", seed = 1 } = {}) {
  const pc = paperCanvas(256, 256, { base: color, seed, fibers: 60 }); const mat = new THREE.MeshStandardMaterial({ map: canvasTex(pc), roughness: 0.9 });
  const part = (w, h) => { const m = new THREE.Mesh(RB(w, h, 0.025, 0.02), mat); m.castShadow = true; return m; };
  const g = new THREE.Group(); const torso = part(0.32, 0.44); torso.position.y = 0.22; g.add(torso);
  const headP = new THREE.Group(); headP.position.y = 0.46; g.add(headP); const head = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 28), mat); head.rotation.x = Math.PI / 2; head.position.y = 0.15; head.castShadow = true; headP.add(head);
  const fc = document.createElement("canvas"); fc.width = fc.height = 128; { const x = fc.getContext("2d"); x.fillStyle = ink; x.beginPath(); x.arc(44, 54, 9, 0, 6.3); x.arc(84, 54, 9, 0, 6.3); x.fill(); x.lineWidth = 5; x.strokeStyle = ink; x.beginPath(); x.arc(64, 74, 22, 0.25, Math.PI - 0.25); x.stroke(); }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ map: canvasTex(fc), transparent: true })); face.position.set(0, 0.15, 0.014); headP.add(face);
  const limb = (x, y, w, h) => { const p = new THREE.Group(); p.position.set(x, y, 0.005); const m = part(w, h); m.position.y = -h / 2 + 0.03; p.add(m); g.add(p); return p; };
  const aL = limb(-0.2, 0.42, 0.09, 0.36), aR = limb(0.2, 0.42, 0.09, 0.36), lL = limb(-0.09, 0.02, 0.1, 0.4), lR = limb(0.09, 0.02, 0.1, 0.4);
  if (name) { const t = sheet(labelStrip(name, { font: "500 48px MONO" }), 0.42); t.position.set(0, 0.24, 0.016); g.add(t); }
  const hand = (p) => p.localToWorld(new THREE.Vector3(0, -0.33, 0));
  return { group: g, pose: (t, ph) => { aL.rotation.z = -0.3 + Math.sin(t * 3.1 + ph) * 0.55; aR.rotation.z = 0.3 + Math.sin(t * 2.7 + ph + 1) * 0.55; lL.rotation.z = Math.sin(t * 3.3 + ph) * 0.25; lR.rotation.z = -Math.sin(t * 3.0 + ph + 0.5) * 0.25; headP.rotation.z = Math.sin(t * 2 + ph) * 0.15; },
    anchors: () => [hand(aL), hand(aR), headP.localToWorld(new THREE.Vector3(0, 0.28, 0))] };
}
// ---------- marionette cross control ----------
export function marionetteBar() { const g = new THREE.Group(); const w = MAT.wood();
  const a = new THREE.Mesh(RB(1.9, 0.06, 0.08), w); g.add(a); const b = new THREE.Mesh(RB(0.08, 0.06, 0.7), w); b.position.y = 0.01; g.add(b);
  return shadowAll(g); }
// ---------- cut-out-letter ransom note (letters appear one at a time) ----------
export function ransomNote(text = "PAY $250,000", { w = 1.9, seed = 7 } = {}) {
  const c = paperCanvas(1100, 700, { base: "#efe8d6", seed, fibers: 100 }); const base = document.createElement("canvas"); base.width = 1100; base.height = 700; base.getContext("2d").drawImage(c, 0, 0);
  const x = c.getContext("2d"); const tex = canvasTex(c); const m = sheet(c, w, { depth: 0.01 }); m.material.map = tex;
  const fonts = ["900 120px PF", "500 110px MONO", "italic 400 120px PF", "400 120px TW", "900 104px MONO"], cols = ["#f4f1e6", "#e2c64e", "#1b1714", "#c9d6e2", "#b8322a", "#ffffff"];
  const glyphs = []; let px = 70, py = 260; const nl = text.split("\n").length; py = 350 - (nl - 1) * 110; const lw = (L) => L.length * 112; px = (1100 - lw(text.split("\n")[0])) / 2 + 56; let li = 0;
  for (let i = 0; i < text.length; i++) { const ch = text[i]; if (ch === "\n") { li++; py += 220; px = (1100 - lw(text.split("\n")[li])) / 2 + 56; continue; } if (ch === " ") { px += 60; continue; }
    const f = fonts[(hash(i + seed) * fonts.length) | 0], bg = cols[(hash(i * 3 + seed) * cols.length) | 0]; glyphs.push({ ch, f, bg, ink: bg === "#1b1714" || bg === "#b8322a" ? "#f4f1e6" : "#1b1714", x: px, y: py + (hash(i * 7) - 0.5) * 40, r: (hash(i * 11) - 0.5) * 0.35 }); px += 104 + hash(i * 5) * 12; }
  let shown = -1; const draw = (n) => { n = Math.min(n, glyphs.length); if (n === shown) return; shown = n; x.drawImage(base, 0, 0); for (let i = 0; i < n; i++) { const G = glyphs[i]; x.save(); x.translate(G.x, G.y); x.rotate(G.r); x.font = G.f; const tw = x.measureText(G.ch).width;
      x.fillStyle = "rgba(0,0,0,0.25)"; x.fillRect(-tw / 2 - 14, -84, tw + 34, 138); x.fillStyle = G.bg; x.fillRect(-tw / 2 - 18, -90, tw + 34, 138); x.fillStyle = G.ink; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(G.ch, 0, -18); x.restore(); } tex.needsUpdate = true; };
  draw(0); return { mesh: m, n: glyphs.length, draw };
}
// ---------- bank-teller window: glass partition (normal along x) + sliding brass tray ----------
export function tellerWindow({ w = 1.8, h = 1.3 } = {}) {
  const g = new THREE.Group(); const wood = MAT.wood(), brass = MAT.brass();
  const counter = new THREE.Mesh(RB(1.6, 0.12, w + 0.3, 0.02), wood); counter.position.y = 0.06; g.add(counter);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.012, h - 0.2, w - 0.08), new THREE.MeshStandardMaterial({ color: 0xb8ccd2, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false })); glass.position.set(0, 0.32 + (h - 0.2) / 2, 0); g.add(glass);
  [[0.22, 0.04, w], [h + 0.12, 0.05, w], [0, 0, 0]].forEach(([y, hh, ww], i) => { if (i === 2) return; const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, hh, ww), brass); b.position.set(0, y + 0.1, 0); g.add(b); });
  [-1, 1].forEach((s) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.05, 0.06), brass); p.position.set(0, 0.12 + (h + 0.05) / 2, s * w / 2); g.add(p); });
  const grill = new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), new THREE.MeshStandardMaterial({ color: 0x8a7340, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide })); grill.rotation.y = Math.PI / 2; grill.position.set(0, 0.95, 0); g.add(grill);
  const tray = new THREE.Group(); g.add(tray); const tb = new THREE.Mesh(RB(0.9, 0.03, 0.6, 0.01), brass); tray.add(tb);
  [[0, 0.04, 0.3, 0.9, 0.06, 0.02], [0, 0.04, -0.3, 0.9, 0.06, 0.02], [0.45, 0.04, 0, 0.02, 0.06, 0.6], [-0.45, 0.04, 0, 0.02, 0.06, 0.6]].forEach(([x, y, z, a, b, c]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), brass); m.position.set(x, y, z); tray.add(m); });
  tray.position.set(-0.55, 0.14, 0);
  shadowAll(g); glass.castShadow = false;
  return { group: g, tray, slide: (k) => { tray.position.x = lerp(-0.55, 0.55, k); } };
}
// ---------- wall section with a hinged picture hiding a safe ----------
export function wallSafe({ w = 2.4, h = 2.0 } = {}) {
  const g = new THREE.Group(); const wallC = paperCanvas(512, 512, { base: "#5f604c", seed: 77, fibers: 200, blotch: 0.1 }); { const x = wallC.getContext("2d"); x.fillStyle = "rgba(0,0,0,0.1)"; for (let i = 0; i < 512; i += 40) x.fillRect(i, 0, 2, 512); }
  const wm = new THREE.MeshStandardMaterial({ map: canvasTex(wallC), roughness: 0.9 }); const sw = 0.62;
  const piece = (x0, x1, y0, y1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.14), wm); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); g.add(m); };
  const cy = 1.15; piece(-w / 2, -sw / 2, 0, h); piece(sw / 2, w / 2, 0, h); piece(-sw / 2, sw / 2, 0, cy - sw / 2); piece(-sw / 2, sw / 2, cy + sw / 2, h);
  const cav = new THREE.Mesh(new THREE.BoxGeometry(sw, sw, 0.02), new THREE.MeshStandardMaterial({ color: 0x0b0b0c })); cav.position.set(0, cy, -0.06); g.add(cav);
  const steel = MAT.gunmetal(); const sdP = new THREE.Group(); sdP.position.set(-sw / 2, cy, 0.075); g.add(sdP);
  const sd = new THREE.Mesh(RB(sw, sw, 0.06, 0.02), steel); sd.position.x = sw / 2; sdP.add(sd);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 28), MAT.steel()); dial.rotation.x = Math.PI / 2; dial.position.set(sw / 2, 0.06, 0.05); sdP.add(dial);
  const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.03), MAT.steel()); hdl.position.set(sw / 2, -0.12, 0.05); sdP.add(hdl);
  const pc = paperCanvas(600, 460, { base: "#c9b98e", seed: 78, fibers: 100 }); { const x = pc.getContext("2d"); const gr = x.createLinearGradient(0, 0, 0, 460); gr.addColorStop(0, "#9fb3bf"); gr.addColorStop(0.55, "#e2d2a8"); gr.addColorStop(0.56, "#6f7d4c"); gr.addColorStop(1, "#4b5a33"); x.fillStyle = gr; x.fillRect(30, 30, 540, 400);
    x.fillStyle = "#3c4a2a"; x.beginPath(); x.moveTo(30, 260); x.lineTo(180, 150); x.lineTo(300, 240); x.lineTo(430, 120); x.lineTo(570, 250); x.lineTo(570, 430); x.lineTo(30, 430); x.fill(); }
  const picP = new THREE.Group(); picP.position.set(-0.5, cy, 0.12); g.add(picP);
  const frame = new THREE.Mesh(RB(1.0, 0.8, 0.06, 0.02), MAT.brass()); frame.position.x = 0.5; picP.add(frame);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshStandardMaterial({ map: canvasTex(pc), roughness: 0.8 })); art.position.set(0.5, 0, 0.032); picP.add(art);
  shadowAll(g);
  return { group: g, mouth: new THREE.Vector3(0, cy, -0.02), pic: (k) => { picP.rotation.y = -k * 1.6; }, door: (k) => { sdP.rotation.y = -k * 1.9; dial.rotation.y = 0; }, spin: (a) => { dial.rotation.y = a; } };
}

// ---------- wall of numbered account lockers (doors hinge open) ----------
export function lockerWall({ cols = 8, rows = 4, cw = 0.5, ch = 0.5, title = "" } = {}) {
  const g = new THREE.Group(); const W = cols * cw, H = rows * ch, by = 0.22; const frameM = new THREE.MeshStandardMaterial({ color: 0x2c3034, metalness: 0.6, roughness: 0.45 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.2, 0.5), frameM); back.position.set(0, by + H / 2, -0.25); g.add(back);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, by, 0.55), frameM); plinth.position.set(0, by / 2, -0.22); g.add(plinth);
  const cav = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.9 }); const coinM = new THREE.MeshStandardMaterial({ color: 0xd8a640, metalness: 0.9, roughness: 0.3, emissive: 0x2a1800 });
  const doors = [], centers = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = -W / 2 + cw / 2 + c * cw, y = by + ch / 2 + r * ch; const hole = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.04, ch - 0.04), cav); hole.position.set(x, y, 0.005); g.add(hole);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 18), coinM); stack.position.set(x, y - ch / 2 + 0.1, -0.12); g.add(stack);
    const dc = document.createElement("canvas"); dc.width = 200; dc.height = 200; const d2 = dc.getContext("2d"); d2.fillStyle = "#7d848a"; d2.fillRect(0, 0, 200, 200); d2.fillStyle = "rgba(0,0,0,0.45)"; for (let i = 0; i < 5; i++) d2.fillRect(50, 26 + i * 12, 100, 5);
    d2.fillStyle = "#e9e4d6"; d2.fillRect(56, 112, 88, 40); d2.fillStyle = "#1b1714"; d2.font = "500 30px MONO"; d2.textAlign = "center"; d2.fillText(String(1000 + r * cols + c + (hash(r * 9 + c) * 8000 | 0)), 100, 142); d2.fillStyle = "#c8ccd0"; d2.fillRect(160, 90, 14, 40);
    const piv = new THREE.Group(); piv.position.set(x - cw / 2 + 0.02, y, 0.03); g.add(piv);
    const dm = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.045, ch - 0.045, 0.025), new THREE.MeshStandardMaterial({ map: canvasTex(dc), metalness: 0.5, roughness: 0.45 })); dm.position.x = (cw - 0.04) / 2; piv.add(dm);
    doors.push({ piv, r, c, stack }); centers.push(new THREE.Vector3(x, y - ch / 2 + 0.12, -0.1));
  }
  if (title) { const p = sheet(labelStrip(title, { font: "600 50px MONO", base: "#d9d4c8" }), 2.2); p.position.set(0, by + H + 0.24, 0.0); g.add(p); }
  shadowAll(g);
  return { group: g, W, H: H + by, doors, centers, open: (fn) => doors.forEach((d, i) => { const k = fn(d, i); d.piv.rotation.y = -k * 1.9; }) };
}
// ---------- duffel bag that swells ----------
export function duffel() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x2d3138, roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.9, 8, 24), m); body.rotation.z = Math.PI / 2; body.position.y = 0.36; body.scale.set(1, 1, 0.85); g.add(body);
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.16), new THREE.MeshBasicMaterial({ color: 0x050505 })); mouth.rotation.x = -Math.PI / 2; mouth.position.y = 0.745; g.add(mouth);
  [-1, 1].forEach((s) => { const z = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.02, 0.025), MAT.steel()); z.position.set(0, 0.74, s * 0.09); g.add(z); });
  [-0.25, 0.25].forEach((x) => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 20, Math.PI), m); h.position.set(x, 0.7, 0); h.rotation.y = Math.PI / 2; g.add(h); });
  return shadowAll(g); }
// ---------- wall card reader ----------
export function cardReader() { const g = new THREE.Group(); const b = new THREE.Mesh(RB(0.34, 0.5, 0.12, 0.03), MAT.gunmetal()); g.add(b);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: 0x050505 })); slot.position.set(0, 0.12, 0.062); g.add(slot);
  const ledM = new THREE.MeshBasicMaterial({ color: 0xff3020, toneMapped: false }); const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), ledM); led.position.set(0, -0.12, 0.06); g.add(led);
  return { group: shadowAll(g), led: (c) => ledM.color.setHex(c) }; }

// ---------- little theatre stage: platform, velvet curtains, bulb marquee, trapdoor ----------
export function stage({ w = 5.2, d = 2.4, h = 0.4, title = "SILK ROAD 2.0", trapX = 1.2 } = {}) {
  const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 0.7 }); const velvet = new THREE.MeshStandardMaterial({ color: 0x7a1414, roughness: 0.95, side: THREE.DoubleSide });
  const tw = 0.7; // trapdoor size
  const slab = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), wood); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); g.add(m); };
  slab(-w / 2, trapX - tw / 2, -d / 2, d / 2); slab(trapX + tw / 2, w / 2, -d / 2, d / 2); slab(trapX - tw / 2, trapX + tw / 2, -d / 2, -tw / 2); slab(trapX - tw / 2, trapX + tw / 2, tw / 2, d / 2);
  const pit = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.02, tw), new THREE.MeshBasicMaterial({ color: 0x030303 })); pit.position.set(trapX, 0.01, 0); g.add(pit);
  const flaps = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(trapX + s * tw / 2, h, 0); g.add(p); const f = new THREE.Mesh(new THREE.BoxGeometry(tw / 2, 0.03, tw), wood); f.position.set(-s * tw / 4, -0.015, 0); p.add(f); p.userData.s = s; return p; });
  const lip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.06, 0.08), MAT.brass()); lip.position.set(0, h - 0.03, d / 2 + 0.03); g.add(lip);
  // back wall + valance
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.2), new THREE.MeshStandardMaterial({ color: 0x1a0f0c, roughness: 1 })); back.position.set(0, h + 1.6, -d / 2); g.add(back);
  const curtainGeo = (cw) => { const geo = new THREE.PlaneGeometry(cw, 2.9, 48, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * 0.07); geo.computeVertexNormals(); geo.translate(0, -1.45, 0); return geo; };
  const half = w / 2 + 0.1; const curt = [-1, 1].map((s) => { const piv = new THREE.Group(); piv.position.set(s * half, h + 2.95, d / 2 - 0.15); g.add(piv); const m = new THREE.Mesh(curtainGeo(half), velvet); m.position.x = -s * half / 2; piv.add(m); m.castShadow = true; return { piv, m, s }; });
  const val = new THREE.Mesh(curtainGeo(w + 0.4), velvet); val.scale.y = 0.16; val.position.set(0, h + 3.05, d / 2 - 0.05); g.add(val);
  // marquee
  const mq = new THREE.Group(); mq.position.set(0, h + 3.45, d / 2 - 0.1); g.add(mq);
  const board = new THREE.Mesh(RB(3.0, 0.75, 0.1, 0.04), new THREE.MeshStandardMaterial({ color: 0x14100d, roughness: 0.5 })); mq.add(board);
  const tc = document.createElement("canvas"); tc.width = 1200; tc.height = 280; { const x = tc.getContext("2d"); x.fillStyle = "#14100d"; x.fillRect(0, 0, 1200, 280); x.fillStyle = "#f6e2b0"; x.font = "900 170px PF"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(title, 600, 150); }
  const tm = new THREE.MeshBasicMaterial({ map: canvasTex(tc), toneMapped: false }); const txt = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.6), tm); txt.position.z = 0.055; mq.add(txt);
  const bulbs = []; const per = (u) => { const L = 2 * (2.86 + 0.62); let s = u * L; if (s < 2.86) return [-1.43 + s, 0.31]; s -= 2.86; if (s < 0.62) return [1.43, 0.31 - s]; s -= 0.62; if (s < 2.86) return [1.43 - s, -0.31]; s -= 2.86; return [-1.43, -0.31 + s]; };
  for (let i = 0; i < 30; i++) { const [x, y] = per(i / 30); const bm = new THREE.MeshBasicMaterial({ color: 0xffd38a, toneMapped: false }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), bm); b.position.set(x, y, 0.07); mq.add(b); bulbs.push(bm); }
  shadowAll(g); back.castShadow = false;
  return { group: g, h, trapX,
    curtains: (k) => curt.forEach(({ piv, s }) => { piv.scale.x = lerp(1, 0.22, k); }),
    trap: (k) => flaps.forEach((p) => { p.rotation.z = p.userData.s * -k * 1.7; }),
    marquee: (k, t) => { bulbs.forEach((bm, i) => { const on = k > 0 ? (0.45 + 0.55 * (Math.sin(t * 9 - i * 0.9) > 0 ? 1 : 0.25)) * k : 0.05; bm.color.setRGB(1 * on + 0.06, 0.83 * on + 0.04, 0.54 * on + 0.03); }); tm.color.setScalar(0.15 + 0.85 * k); } };
}
// ---------- plaster bust on a plinth with a name plate ----------
export function bust({ name = "", seed = 1 } = {}) {
  const g = new THREE.Group(); const pl = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.75 });
  const plinth = new THREE.Mesh(RB(0.5, 0.5, 0.5, 0.03), new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.5 })); plinth.position.y = 0.25; g.add(plinth);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), pl); sh.scale.set(1, 0.55, 0.62); sh.position.y = 0.5; g.add(sh);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 18), pl); neck.position.y = 0.72; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), pl); head.scale.set(0.9, 1.12, 1.0); head.position.y = 0.95; g.add(head);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 10), pl); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.93, 0.18); g.add(nose);
  if (name) { const p = sheet(labelStrip(name, { font: "600 48px MONO", base: "#cfa75a", color: "#2a1d0e" }), 0.42); p.position.set(0, 0.28, 0.256); g.add(p); }
  return { group: shadowAll(g), face: new THREE.Vector3(0, 0.99, 0.15) };
}
// ---------- curved domino eye mask (black, gold trim) ----------
export function eyeMask({ w = 0.42 } = {}) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0.02); s.bezierCurveTo(-w / 2, 0.1, -0.06, 0.1, 0, 0.05); s.bezierCurveTo(0.06, 0.1, w / 2, 0.1, w / 2, 0.02); s.bezierCurveTo(w / 2, -0.07, 0.07, -0.08, 0, -0.03); s.bezierCurveTo(-0.07, -0.08, -w / 2, -0.07, -w / 2, 0.02);
  [-1, 1].forEach((k) => { const hh = new THREE.Path(); hh.absellipse(k * 0.09, 0.015, 0.05, 0.03, 0, Math.PI * 2, true); s.holes.push(hh); });
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 24 });
  const p = geo.attributes.position, R = 0.19; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const a = x / R; p.setX(i, Math.sin(a) * (R + z)); p.setZ(i, Math.cos(a) * (R + z) - R); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x6a1216, roughness: 0.35, metalness: 0.25 })); m.castShadow = true;
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: 0xd8b45e, toneMapped: false }));
  const g = new THREE.Group(); g.add(m, edges); return g;
}
// ---------- auction lectern + gavel + block ----------
export function auction({ lot = "" } = {}) {
  const g = new THREE.Group(); const wood = MAT.wood();
  const lect = new THREE.Mesh(RB(0.9, 1.2, 0.6, 0.04), wood); lect.position.set(0, 0.6, 0); g.add(lect);
  const top = new THREE.Mesh(RB(1.0, 0.06, 0.7, 0.02), wood); top.position.set(0, 1.23, 0.02); top.rotation.x = 0.18; g.add(top);
  const blk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x3a2214, roughness: 0.4 })); blk.position.set(0.25, 1.29, 0.05); g.add(blk);
  const gp = new THREE.Group(); gp.position.set(-0.15, 1.3, 0.05); g.add(gp);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.36, 10), new THREE.MeshStandardMaterial({ color: 0x5a3519, roughness: 0.4 })); handle.rotation.z = Math.PI / 2; handle.position.x = 0.18; gp.add(handle);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 18), new THREE.MeshStandardMaterial({ color: 0x4a2b14, roughness: 0.35 })); head.position.set(0.38, 0, 0); gp.add(head);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 18), MAT.brass()); band.position.set(0.38, 0, 0); gp.add(band);
  if (lot) { const c = paperCanvas(700, 420, { base: "#efe6d2", seed: 61, fibers: 60 }); const x = c.getContext("2d"); x.fillStyle = "#1b1714"; x.textAlign = "center"; x.font = "500 50px MONO"; x.fillText("LOT 1", 350, 90);
    x.font = "900 96px PF"; x.fillText(lot.split("|")[0], 350, 220); x.font = "500 44px MONO"; x.fillStyle = "#9c2a22"; x.fillText(lot.split("|")[1] || "", 350, 320);
    const card = sheet(c, 0.86); card.position.set(0, 0.75, 0.31); g.add(card); }
  return { group: shadowAll(g), strike: (k) => { gp.rotation.z = -0.9 * (1 - k) + 0.02; } };
}
