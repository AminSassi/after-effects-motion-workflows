// agency_rooms: cut-away miniature offices arranged in an arc around the Silk Road laptop (chunks 17 + 18 share it so the cut matches).
import { THREE, seg, E, lerp, clamp, P, photoCanvas, sheet, labelStrip, paperCanvas, canvasTex, hash, setOpacity } from "./paper.js";
import { deskSet, laptop } from "./kit2.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const RB = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const sh = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
export const W = 2.8, D = 2.0, H = 1.55;
export const LAP = new THREE.Vector3(0, 0, 2.3);
export const SLOTS = {
  bal: { x: -5.4, z: -0.1, ry: 0.55, title: "BALTIMORE", sub: "TASK FORCE  ·  LED BY HSI", wall: "#6c7056", n: 5 },
  ny: { x: -1.75, z: -2.25, ry: 0.17, title: "NEW YORK", sub: "FBI", wall: "#4d5666", n: 3 },
  chi: { x: 1.75, z: -2.25, ry: -0.17, title: "CHICAGO", sub: "HOMELAND SECURITY  ·  ONE AGENT", wall: "#6e5c4a", n: 1 },
  irs: { x: 5.4, z: -0.1, ry: -0.55, title: "IRS", sub: "ITS OWN MAN ON THE CASE", wall: "#5b6a5c", n: 1 },
};
// world position of a point given in a room's local frame
export const W2 = (k, x, y, z) => { const s = SLOTS[k], c = Math.cos(s.ry), n = Math.sin(s.ry); return new THREE.Vector3(s.x + x * c + z * n, y, s.z - x * n + z * c); };
// shared camera keys
export const CAM = {
  wide: { p: [0, 9.5, 11.5], l: [0, 0.4, -0.4], fov: 42 },
  chiEnd: { p: W2("chi", 0.5, 2.9, 4.6).toArray(), l: W2("chi", 0.0, 0.4, 0.3).toArray(), fov: 36 },
};

function agent({ suit = 0x262a31, skin = 0xd6b08a, shirt = 0xe8e2d4, hat = false } = {}) {
  const g = new THREE.Group(); const sm = std(suit), km = std(skin, { roughness: 0.7 });
  [-0.05, 0.05].forEach((x) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.26, 10), std(0x1a1b1e)); l.position.set(x, 0.13, 0); g.add(l); });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.18, 6, 14), sm); body.position.y = 0.4; body.scale.z = 0.72; g.add(body);
  const tie = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.16), std(shirt)); tie.position.set(0, 0.44, 0.073); g.add(tie);
  [-1, 1].forEach((s) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.2, 4, 8), sm); a.position.set(s * 0.125, 0.38, 0); a.rotation.z = s * 0.12; g.add(a); });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), km); head.position.y = 0.62; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 10, 0, Math.PI * 2, 0, 1.2), std(0x2a1f18)); hair.position.y = 0.625; hair.rotation.x = -0.25; g.add(hair);
  return sh(g);
}
function plankCanvas(seed) { const c = paperCanvas(512, 512, { base: "#6a4a30", seed, fibers: 300 }); const g = c.getContext("2d");
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${40 + hash(i + seed) * 30},${25 + hash(i * 3 + seed) * 18},12,0.35)`; g.fillRect(0, i * 64, 512, 62); g.fillStyle = "rgba(20,12,6,0.55)"; g.fillRect(0, i * 64 + 62, 512, 2); g.fillRect((hash(i * 7 + seed) * 512) | 0, i * 64, 2, 64); }
  return c; }
function wallCanvas(base, seed) { const c = paperCanvas(512, 512, { base, seed, fibers: 200, blotch: 0.08 }); const g = c.getContext("2d"); g.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < 512; i += 32) g.fillRect(i, 0, 1, 512); return c; }
function corkCanvas(seed) { const c = paperCanvas(512, 340, { base: "#a37b4f", seed, fibers: 800 }); const g = c.getContext("2d");
  for (let i = 0; i < 7; i++) { g.save(); g.translate(40 + hash(i + seed) * 400, 30 + hash(i * 5 + seed) * 220); g.rotate((hash(i * 9) - 0.5) * 0.3); g.fillStyle = i % 3 ? "#ece4d0" : "#d9cfb5"; g.fillRect(0, 0, 80, 64); g.fillStyle = "rgba(30,25,20,0.5)"; for (let r = 0; r < 4; r++) g.fillRect(8, 10 + r * 12, 60 - r * 9, 4); g.fillStyle = "#a0281e"; g.beginPath(); g.arc(40, 6, 5, 0, 6.3); g.fill(); g.restore(); }
  g.strokeStyle = "#a0281e"; g.lineWidth = 3; g.beginPath(); g.moveTo(80, 60); g.lineTo(300, 180); g.lineTo(440, 80); g.stroke(); return c; }

function room(scene, key) {
  const s = SLOTS[key]; const g = new THREE.Group(); g.position.set(s.x, 0, s.z); g.rotation.y = s.ry; scene.add(g);
  const seed = key.charCodeAt(0) * 7;
  const floorM = std(0xffffff, { map: canvasTex(plankCanvas(seed)) }); floorM.map.wrapS = floorM.map.wrapT = THREE.RepeatWrapping; floorM.map.repeat.set(1.5, 1);
  const floor = new THREE.Mesh(RB(W, 0.1, D, 0.02), floorM); floor.position.y = 0.05; g.add(floor);
  const inner = new THREE.Group(); inner.position.y = 0.1; g.add(inner);
  // walls rise from the floor (scale y)
  const walls = new THREE.Group(); inner.add(walls); const wm = std(0xffffff, { map: canvasTex(wallCanvas(s.wall, seed)) });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.06), wm); back.position.set(0, H / 2, -D / 2 + 0.03); walls.add(back);
  [-1, 1].forEach((x) => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.06, H, D), wm); w.position.set(x * (W / 2 - 0.03), H / 2, 0); walls.add(w);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, D + 0.02), std(0x2a2420)); cap.position.set(x * (W / 2 - 0.03), H + 0.02, 0); walls.add(cap); });
  const capB = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, 0.08), std(0x2a2420)); capB.position.set(0, H + 0.02, -D / 2 + 0.03); walls.add(capB);
  const base = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, 0.07, 0.02), std(0x2a2420)); base.position.set(0, 0.035, -D / 2 + 0.07); walls.add(base);
  // pinboard, clock and window on the back wall
  const cork = sheet(corkCanvas(seed), 1.0); cork.position.set(-0.55, 0.92, -D / 2 + 0.065); walls.add(cork);
  const clockG = new THREE.Group(); clockG.position.set(0.45, 1.18, -D / 2 + 0.07); walls.add(clockG);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 32), std(0xf1ead8)); face.rotation.x = Math.PI / 2; clockG.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 8, 32), std(0x1d1d1d, { metalness: 0.5 })); clockG.add(rim);
  const hh = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.006), std(0x111111)); hh.geometry.translate(0, 0.035, 0); hh.position.z = 0.014; clockG.add(hh);
  const mh = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.006), std(0x111111)); mh.geometry.translate(0, 0.055, 0); mh.position.z = 0.018; clockG.add(mh);
  const winG = new THREE.Group(); winG.position.set(0.95, 0.85, -D / 2 + 0.066); walls.add(winG);
  const skyM = new THREE.MeshBasicMaterial({ color: 0x9fb8cc, toneMapped: false }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), skyM); winG.add(sky);
  const orbM = new THREE.MeshBasicMaterial({ color: 0xfff1c0, toneMapped: false }); const orb = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), orbM); orb.position.z = 0.002; winG.add(orb);
  [[0, 0.31, 0.56, 0.03], [0, -0.31, 0.56, 0.03], [0.265, 0, 0.03, 0.62], [-0.265, 0, 0.03, 0.62], [0, 0, 0.02, 0.62], [0, 0, 0.5, 0.02]].forEach(([x, y, w, h]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), std(0xe9e1cf)); f.position.set(x, y, 0.01); winG.add(f); });
  // furniture
  const deskT = new THREE.Mesh(RB(1.0, 0.05, 0.5), std(0x5a3d26)); deskT.position.set(0.15, 0.42, -0.45); inner.add(deskT);
  [[-0.45, -0.2], [0.45, -0.2], [-0.45, 0.2], [0.45, 0.2]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.04), std(0x3d2919)); l.position.set(0.15 + x, 0.21, -0.45 + z); inner.add(l); });
  const lap = laptop({ w: 0.36, d: 0.25, screen: (gg, w, h) => { gg.fillStyle = "#0b1a14"; gg.fillRect(0, 0, w, h); } }); lap.group.position.set(0.15, 0.445, -0.42); lap.open(1); inner.add(lap.group);
  const dl = new THREE.Group(); dl.position.set(-0.22, 0.445, -0.55); inner.add(dl);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.02, 16), std(0x2b4a33, { metalness: 0.4 })); dl.add(b); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), std(0xb08a3c, { metalness: 0.8 })); a.position.y = 0.13; dl.add(a);
    const shd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.08, 16, 1, true), std(0x2b4a33, { side: THREE.DoubleSide })); shd.position.set(0.04, 0.26, 0.04); shd.rotation.z = -0.4; dl.add(shd); }
  const cab = new THREE.Mesh(RB(0.36, 0.7, 0.4), std(0x6d7174, { metalness: 0.4, roughness: 0.5 })); cab.position.set(-1.05, 0.35, -0.7); inner.add(cab);
  [0.18, 0.4, 0.62].forEach((y) => { const h = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.02), std(0xc8c2b4, { metalness: 0.7 })); h.position.set(-1.05, y, -0.49); inner.add(h); });
  const chair = new THREE.Group(); chair.position.set(0.15, 0, -0.05); inner.add(chair);
  { const seat = new THREE.Mesh(RB(0.32, 0.05, 0.3), std(0x1d1d1f)); seat.position.y = 0.26; chair.add(seat); const bk = new THREE.Mesh(RB(0.32, 0.34, 0.04), std(0x1d1d1f)); bk.position.set(0, 0.45, 0.14); chair.add(bk);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), std(0x777777, { metalness: 0.7 })); post.position.y = 0.12; chair.add(post); }
  // pendant lamp + a warm point light that switches on
  const pend = new THREE.Group(); pend.position.set(0, H + 0.6, -0.1); inner.add(pend);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.7, 6), std(0x111111)); cord.position.y = 0.0; pend.add(cord);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.2, 0.15, 24, 1, true), std(0x1f3a2b, { side: THREE.DoubleSide, metalness: 0.3 })); shade.position.y = -0.38; pend.add(shade);
  const bulbM = new THREE.MeshBasicMaterial({ color: 0x3a2a1a, toneMapped: false }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), bulbM); bulb.position.y = -0.44; pend.add(bulb);
  const light = new THREE.PointLight(0xffc27a, 0, 4.2, 1.6); light.position.set(0, H - 0.2, 0.1); inner.add(light);
  // roll-down shutter across the open front (anchored at the top, scale y 0..1)
  const shc = paperCanvas(256, 512, { base: "#8b8f92", seed: seed + 1, fibers: 30 }); { const x = shc.getContext("2d"); for (let i = 0; i < 512; i += 18) { x.fillStyle = "rgba(0,0,0,0.35)"; x.fillRect(0, i, 256, 3); x.fillStyle = "rgba(255,255,255,0.18)"; x.fillRect(0, i + 4, 256, 2); } }
  const shutG = new THREE.Group(); shutG.position.set(0, H, D / 2 - 0.02); inner.add(shutG);
  const shutM = std(0xffffff, { map: canvasTex(shc), metalness: 0.5, roughness: 0.45 }); const shut = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, H, 0.025), shutM); shut.geometry.translate(0, -H / 2, 0); shutG.add(shut);
  const lockM = std(0xc8a24a, { metalness: 0.8, roughness: 0.3 }); const lock = new THREE.Group(); lock.position.set(0, -H + 0.12, 0.03); shutG.add(lock);
  { const b = new THREE.Mesh(RB(0.14, 0.12, 0.05), lockM); lock.add(b); const sh2 = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16, Math.PI), std(0xbfbfbf, { metalness: 0.9, roughness: 0.2 })); sh2.position.y = 0.06; lock.add(sh2); }
  const box = new THREE.Mesh(RB(W - 0.02, 0.12, 0.16), std(0x2a2420)); box.position.set(0, H + 0.04, D / 2 - 0.02); inner.add(box);
  // agents
  const agents = []; const spots = [[0.15, -0.05], [-0.5, 0.25], [0.75, 0.3], [-0.15, 0.55], [0.45, 0.65]];
  for (let i = 0; i < s.n; i++) { const a = agent({ suit: [0x262a31, 0x30343c, 0x3a3227, 0x22262c, 0x2d3036][i] }); const [x, z] = spots[i]; a.position.set(x, 0, z + (i === 0 ? 0.25 : 0)); a.rotation.y = (hash(i + seed) - 0.5) * 0.8; inner.add(a); agents.push(a); }
  // labels on the desk in front
  const lt = sheet(labelStrip(s.title, { font: "900 92px PF", padX: 50 }), Math.min(2.2, 0.36 * s.title.length + 0.4)); const ltG = new THREE.Group(); lt.rotation.x = -Math.PI / 2; ltG.add(lt); ltG.position.set(0, 0.03, D / 2 + 0.45); g.add(ltG);
  const ls = sheet(labelStrip(s.sub, { font: "500 50px MONO" }), Math.min(2.6, 0.12 * s.sub.length + 0.3)); const lsG = new THREE.Group(); ls.rotation.x = -Math.PI / 2; lsG.add(ls); lsG.position.set(0, 0.03, D / 2 + 0.95); g.add(lsG);
  sh(g); [cork, back].forEach((m) => (m.castShadow = false));
  return {
    group: g, inner, agents, lap, ltG, lsG, light, chair,
    walls: (k) => { walls.scale.y = Math.max(0.001, k); walls.visible = k > 0.001; },
    lamp: (k) => { light.intensity = 3.2 * k; bulbM.color.setRGB(lerp(0.23, 1.0, k), lerp(0.16, 0.85, k), lerp(0.1, 0.55, k)); },
    shutter: (k) => { shutG.scale.y = Math.max(0.001, k); shutG.visible = k > 0.002; lock.visible = k > 0.97; },
    clock: (hrs) => { hh.rotation.z = -hrs / 12 * Math.PI * 2; mh.rotation.z = -hrs * Math.PI * 2; },
    sky: (ph) => { const d = 0.5 + 0.5 * Math.cos(ph * Math.PI * 2); skyM.color.setRGB(lerp(0.05, 0.62, d), lerp(0.07, 0.74, d), lerp(0.16, 0.86, d)); orbM.color.set(d > 0.5 ? 0xfff1c0 : 0xdfe6f2);
      const a = (ph % 1) * Math.PI * 2; orb.position.set(Math.sin(a * 2) * 0.16, Math.cos(a * 2) * 0.18, 0.002); },
  };
}

export async function buildRooms(st) {
  const { scene, lamp, flat, place } = deskSet(st, { seed: 33, w: 40, h: 28, base: "#4b3929", lamp: { pos: [0, 12, 8], target: [0, 0, -0.6], power: 380, angle: 0.95, penumbra: 0.95, fill: 0.16 } });
  // central pedestal with the Silk Road laptop
  const ped = new THREE.Group(); place(ped, LAP.x, LAP.z, 0);
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.4, 48), std(0x1c1c1e, { metalness: 0.3, roughness: 0.5 })); c.position.y = 0.2; ped.add(c);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.025, 8, 64), std(0xb08a3c, { metalness: 0.85, roughness: 0.3 })); r.rotation.x = Math.PI / 2; r.position.y = 0.4; ped.add(r); sh(ped); }
  const SR = laptop({ w: 1.25, d: 0.86, screen: (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1d2a1f"); gr.addColorStop(1, "#0d140f"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e8dcc0"; g.font = "italic 400 150px PF"; g.textAlign = "center"; g.fillText("Silk Road", w / 2, h * 0.5); g.font = "500 44px MONO"; g.fillStyle = "#9fbf9a"; g.fillText("anonymous marketplace", w / 2, h * 0.66); } });
  SR.group.position.y = 0.4; SR.open(1); ped.add(SR.group); SR.group.rotation.y = 0;
  const glow = new THREE.PointLight(0x9fd0a8, 1.6, 3.5, 1.5); glow.position.set(0, 1.2, 0.6); ped.add(glow);
  const rooms = {}; for (const k of Object.keys(SLOTS)) rooms[k] = room(scene, k);
  // red threads: from each room's front edge to the laptop, drawn on with drawRange
  const threads = {};
  for (const k of Object.keys(SLOTS)) {
    const a = W2(k, 0, 0.12, D / 2 + 0.05), b = LAP.clone().add(new THREE.Vector3(0, 0.95, 0)).add(a.clone().sub(LAP).setY(0).normalize().multiplyScalar(0.55));
    const m = a.clone().lerp(b, 0.5); m.y = Math.max(a.y, b.y) + 0.55;
    const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 80, 0.018, 6, false);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xb3241b, roughness: 0.6, emissive: 0x3a0603 })); mesh.castShadow = true; scene.add(mesh);
    const total = geo.index.count; threads[k] = (kk) => { geo.setDrawRange(0, Math.floor(total * clamp(kk) / 6) * 6); mesh.visible = kk > 0.001; };
    threads[k](0);
  }
  return { scene, lamp, flat, place, rooms, threads, SR, glow };
}
export const pop = (o, t, t0, d = 0.45) => { const k = seg(t, t0, t0 + d); const e = k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); o.scale.setScalar(Math.max(0.001, e)); o.visible = k > 0; };
export const fade = (o, t, t0, d = 0.5) => { const k = seg(t, t0, t0 + d); setOpacity(o, k); o.visible = k > 0; o.position.y = (o.userData.y0 ??= o.position.y) + (1 - E.expoOut(k)) * 0.3; };
