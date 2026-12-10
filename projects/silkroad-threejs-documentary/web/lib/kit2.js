// Part 2 shared props: desk set-up, laptop, manila folder, envelope, balance scale, server box, counter standee.
import { THREE, seg, E, lerp, clamp, sheet, paperCanvas, canvasTex, enableShadows, tungsten, desk, labelStrip, settle, setOpacity } from "./paper.js";

export function deskSet(st, { base = "#4f3c2b", seed = 71, w = 30, h = 20, bg = 0x0a0807, lamp = {} } = {}) {
  const { scene } = st; enableShadows(st); scene.background = new THREE.Color(bg);
  desk(scene, { base, seed, w, h });
  const L = tungsten(scene, { pos: [0.4, 7.5, 4.0], target: [0, 0, 0.2], power: 240, angle: 0.8, penumbra: 0.9, fill: 0.12, ...lamp });
  const flat = (m, x, z, ry = 0, y = 0.03) => { const g = new THREE.Group(); m.rotation.x = -Math.PI / 2; g.add(m); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
  const place = (m, x, z, ry = 0, y = 0) => { const g = new THREE.Group(); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
  return { scene, lamp: L, flat, place };
}
export function drop(g, t, t0, { dur = 0.6, h = 0.6 } = {}) { const s = settle(t, t0, dur); setOpacity(g, clamp(s.k * 4)); g.position.y = (g.userData.y0 ??= g.position.y) + s.lift * h; g.visible = s.k > 0; }
export function lift(g, t, t0, { dur = 0.6, h = 0.8 } = {}) { const k = E.cubicInOut(seg(t, t0, t0 + dur)); setOpacity(g, 1 - k); g.position.y = (g.userData.y0 ??= g.position.y) + k * h; }

// laptop: base + hinged lid; screen canvas is live (draw(fn) repaints). open(k) 0..1
export function laptop({ w = 2.4, d = 1.65, color = 0x8e9096, screen = null } = {}) {
  const g = new THREE.Group(); const metal = new THREE.MeshStandardMaterial({ color, metalness: 0.75, roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), metal); base.position.y = 0.04; base.castShadow = base.receiveShadow = true; g.add(base);
  // keyboard plate
  const kc = document.createElement("canvas"); kc.width = 1024; kc.height = 700; const kg = kc.getContext("2d"); kg.fillStyle = "#8a8c91"; kg.fillRect(0, 0, 1024, 700);
  kg.fillStyle = "#26272b"; for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { kg.fillRect(70 + c * 63, 50 + r * 62, 52, 50); }
  kg.fillRect(250, 365, 520, 50); kg.fillStyle = "#7d7f84"; kg.fillRect(330, 450, 360, 220);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, d * 0.94), new THREE.MeshStandardMaterial({ map: canvasTex(kc), metalness: 0.4, roughness: 0.6 }));
  kb.rotation.x = -Math.PI / 2; kb.position.y = 0.081; g.add(kb);
  const hinge = new THREE.Group(); hinge.position.set(0, 0.08, -d / 2); g.add(hinge);
  const lidM = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(1.12), metalness: 0.7, roughness: 0.28 }); const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 0.995, 0.05, d * 0.99), lidM); lid.position.set(0, 0.037, d / 2); lid.castShadow = true; hinge.add(lid);
  const sc = document.createElement("canvas"); sc.width = 1280; sc.height = 860; const sg = sc.getContext("2d"); sg.fillStyle = "#050607"; sg.fillRect(0, 0, 1280, 860);
  const stex = canvasTex(sc); const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, d * 0.88), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false }));
  scr.rotation.x = Math.PI / 2; scr.position.set(0, -0.001, d / 2); hinge.add(scr);
  const open = (k) => { hinge.rotation.x = lerp(0, -1.85, k); };
  const draw = (fn) => { fn(sg, 1280, 860); stex.needsUpdate = true; };
  if (screen) draw(screen);
  open(0); return { group: g, open, draw, screenMat: scr.material, d };
}
// manila folder with a typed tab label (lies flat; bottom at y=0)
export function folder(label, { w = 2.2, d = 1.6, seed = 3, color = "#d2b47c" } = {}) {
  const c = paperCanvas(1100, 860, { base: color, seed, fibers: 400, blotch: 0.06 }); const g = c.getContext("2d");
  g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(0, 0, 1100, 120);
  const lab = labelStrip(label, { font: "500 52px MONO", padX: 30, padY: 14, seed: seed + 4 }); g.drawImage(lab, 60, 22, Math.min(lab.width, 980), lab.height * Math.min(1, 980 / lab.width));
  const m = sheet(c, w, { depth: 0.05 }); m.rotation.x = -Math.PI / 2; const grp = new THREE.Group(); m.position.y = 0.03; grp.add(m); return grp;
}
// envelope (flat), canvas address
export function envelope(lines, { w = 2.6, seed = 8 } = {}) {
  const c = paperCanvas(1200, 760, { base: "#e6d7b4", seed, fibers: 500, blotch: 0.08 }); const g = c.getContext("2d");
  g.strokeStyle = "rgba(90,70,40,0.35)"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 360); g.lineTo(1200, 0); g.stroke();
  g.textBaseline = "top"; let y = 430; lines.forEach((L) => { g.font = L.font || "400 54px TW"; g.fillStyle = L.color || "#1b1714"; g.fillText(L.text, 430, y); y += (parseInt(g.font.match(/(\d+)px/)[1]) * 1.35); });
  const m = sheet(c, w, { depth: 0.03 }); m.rotation.x = -Math.PI / 2; const grp = new THREE.Group(); m.position.y = 0.02; grp.add(m); return grp;
}
// balance scale: tilt(k) -1..1 ; pans are groups you can add things to
export function scales({ s = 1, brass = 0xb08a3e } = {}) {
  const mt = new THREE.MeshStandardMaterial({ color: brass, metalness: 0.85, roughness: 0.3 });
  const g = new THREE.Group(); const add = (geo, x, y, z) => { const m = new THREE.Mesh(geo, mt); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(new THREE.CylinderGeometry(0.55 * s, 0.7 * s, 0.12 * s, 48), 0, 0.06 * s, 0); add(new THREE.CylinderGeometry(0.06 * s, 0.08 * s, 2.6 * s, 24), 0, 1.36 * s, 0);
  add(new THREE.SphereGeometry(0.1 * s, 24, 16), 0, 2.7 * s, 0);
  const beam = new THREE.Group(); beam.position.y = 2.62 * s; g.add(beam);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.8 * s, 0.07 * s, 0.07 * s), mt); bar.castShadow = true; beam.add(bar);
  const pans = [-1, 1].map((sx) => { const hang = new THREE.Group(); hang.position.x = sx * 1.35 * s; beam.add(hang);
    for (const a of [0.5, 2.6, 4.7]) { const top = new THREE.Vector3(0, 0, 0), bot = new THREE.Vector3(Math.cos(a) * 0.5 * s, -1.25 * s, Math.sin(a) * 0.5 * s); const len = top.distanceTo(bot);
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.009 * s, 0.009 * s, len, 6), mt); ch.position.copy(top).add(bot).multiplyScalar(0.5);
      ch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize()); hang.add(ch); }
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.6 * s, 0.45 * s, 0.08 * s, 40), mt); pan.position.y = -1.27 * s; pan.castShadow = pan.receiveShadow = true; hang.add(pan);
    const load = new THREE.Group(); load.position.y = -1.22 * s; hang.add(load); return { hang, load }; });
  const tilt = (k) => { beam.rotation.z = -k * 0.22; pans.forEach((p) => { p.hang.rotation.z = k * 0.22; }); };
  tilt(0); return { group: g, pans, tilt };
}
// 1U-style server box with blinking LEDs; leds(t) animates
export function serverBox({ w = 2.6, h = 0.5, d = 1.8, label = "" } = {}) {
  const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0x2a2c30, metalness: 0.6, roughness: 0.45 }));
  body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const fc = document.createElement("canvas"); fc.width = 1300; fc.height = 250; const fg = fc.getContext("2d"); const ftex = canvasTex(fc);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ftex, emissiveMap: ftex, emissive: 0xffffff, emissiveIntensity: 0.6, metalness: 0.5, roughness: 0.5 }));
  face.position.set(0, h / 2, d / 2 + 0.002); g.add(face);
  const leds = (t, on = 1) => { fg.fillStyle = "#1c1e22"; fg.fillRect(0, 0, 1300, 250); fg.fillStyle = "#121315"; for (let i = 0; i < 24; i++) fg.fillRect(380 + i * 34, 40, 22, 170);
    for (let i = 0; i < 6; i++) { const b = on * (0.5 + 0.5 * Math.sin(t * (7 + i * 3.1) + i * 1.7) > 0.2 ? 1 : 0.15); fg.fillStyle = `rgba(${i % 2 ? 80 : 255},${i % 2 ? 230 : 180},${i % 2 ? 120 : 60},${b})`; fg.beginPath(); fg.arc(80 + i * 45, 125, 12, 0, 6.29); fg.fill(); }
    if (label) { fg.fillStyle = "#c9c4b8"; fg.font = "500 40px MONO"; fg.fillText(label, 1230 - fg.measureText(label).width, 140); }
    ftex.needsUpdate = true; };
  leds(0); return { group: g, leds };
}
// upright counter standee whose text can change per frame; set(text)
export function counterStandee(w, { cw = 1400, ch = 560, seed = 5, font = "900 230px PF", sub = "", subFont = "500 54px MONO", subColor = "#9c2a22" } = {}) {
  const bg = paperCanvas(cw, ch, { base: "#f1ead9", seed, fibers: 300, blotch: 0.04 }); const c = document.createElement("canvas"); c.width = cw; c.height = ch; const g = c.getContext("2d");
  const s = sheet(c, w, { depth: 0.02 }); const tex = s.userData.face.map; let last = null;
  const grp = new THREE.Group(); s.position.y = s.userData.h / 2 + 0.06; grp.add(s);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.08, 0.3), new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 0.6 })); foot.position.y = 0.04; foot.castShadow = true; grp.add(foot);
  const set = (text, subText = sub) => { const key = text + "|" + subText; if (key === last) return; last = key; g.drawImage(bg, 0, 0); g.textAlign = "center"; g.textBaseline = "middle";
    g.font = font; g.fillStyle = "#1b1714"; g.fillText(text, cw / 2, ch * 0.44); if (subText) { g.font = subFont; g.fillStyle = subColor; g.fillText(subText, cw / 2, ch * 0.82); } tex.needsUpdate = true; };
  set(""); grp.userData.h = s.userData.h; return { group: grp, set };
}
// silhouette canvas (honest placeholder when no verified photo)
export function silhouette({ seed = 7 } = {}) { const c = paperCanvas(700, 900, { base: "#e9e1cf", seed, fibers: 200 }); const g = c.getContext("2d");
  g.fillStyle = "rgba(30,24,20,0.85)"; g.beginPath(); g.arc(350, 360, 150, 0, 6.29); g.fill(); g.beginPath(); g.ellipse(350, 860, 300, 280, 0, Math.PI, 0); g.fill(); return c; }
export const fmt = (n) => Math.round(n).toLocaleString("en-US");
