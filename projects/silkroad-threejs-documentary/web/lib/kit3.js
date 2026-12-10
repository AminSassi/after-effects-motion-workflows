// Part 3 kit: "alive" 3D builds — mechanisms that move, not just cards.
import { THREE, sheet, labelStrip, paperCanvas, canvasTex, hash, clamp, setOpacity } from "./paper.js";
import { E, seg, lerp } from "./mg.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const M = {
  wood: () => new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.6 }),
  dark: () => new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.5 }),
  brass: () => new THREE.MeshStandardMaterial({ color: 0xb08a3e, metalness: 0.85, roughness: 0.3 }),
  steel: () => new THREE.MeshStandardMaterial({ color: 0x9a9da2, metalness: 0.9, roughness: 0.3 }),
  paper: () => new THREE.MeshStandardMaterial({ color: 0xece4d2, roughness: 0.9 }),
};
const shadow = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

// label canvas -> mesh plane facing +z
export function facePlate(text, w, { font = "500 46px MONO", color = "#1b1714", seed = 3 } = {}) { const m = sheet(labelStrip(text, { font, color, seed }), w); return m; }

// card-catalog / evidence cabinet: drawers slide out along +z
export function cabinet({ cols = 2, rows = 4, dw = 1.7, dh = 0.78, depth = 1.6, seed = 1 } = {}) {
  const g = new THREE.Group(); const wood = M.wood(), dark = M.dark(), brass = M.brass();
  const W = cols * dw + 0.2, H = rows * dh + 0.3;
  const shell = new THREE.Group(); g.add(shell);
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.08), wood); back.position.set(0, H / 2, -depth / 2); shell.add(back);
  [[-W / 2, 0], [W / 2, 0]].forEach(([x]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, H, depth), wood); s.position.set(x, H / 2, 0); shell.add(s); });
  const top = new THREE.Mesh(new THREE.BoxGeometry(W + 0.12, 0.1, depth + 0.1), wood); top.position.set(0, H + 0.05, 0); shell.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(W, 0.15, depth), wood); bot.position.set(0, 0.075, 0); shell.add(bot);
  for (let r = 1; r < rows; r++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, depth), dark); sh.position.set(0, 0.15 + r * dh, 0); shell.add(sh); }
  for (let c = 1; c < cols; c++) { const sv = new THREE.Mesh(new THREE.BoxGeometry(0.04, H - 0.15, depth), dark); sv.position.set(-W / 2 + 0.1 + c * dw, H / 2 + 0.07, 0); shell.add(sv); }
  const drawers = [];
  for (let r = rows - 1; r >= 0; r--) for (let c = 0; c < cols; c++) {
    const d = new THREE.Group(); const x = -W / 2 + 0.1 + dw * (c + 0.5), y = 0.15 + dh * (r + 0.5); d.position.set(x, y, 0); g.add(d);
    const front = new THREE.Mesh(new RoundedBoxGeometry(dw - 0.06, dh - 0.06, 0.08, 3, 0.02), wood); front.position.z = depth / 2; d.add(front);
    const box = new THREE.Group(); d.add(box); const bw = dw - 0.16, bh = dh - 0.2, bd = depth - 0.15;
    [[0, -bh / 2, 0, bw, 0.03, bd], [-bw / 2, 0, 0, 0.03, bh, bd], [bw / 2, 0, 0, 0.03, bh, bd], [0, 0, -bd / 2, bw, bh, 0.03]].forEach(([px, py, pz, sx, sy, sz]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wood); p.position.set(px, py, pz); box.add(p); });
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 10, 24, Math.PI), brass); handle.rotation.z = Math.PI; handle.position.set(0, -0.17, depth / 2 + 0.06); d.add(handle);
    const holder = new THREE.Mesh(new THREE.BoxGeometry(dw * 0.78, 0.3, 0.02), brass); holder.position.set(0, 0.12, depth / 2 + 0.045); d.add(holder);
    const lc = document.createElement("canvas"); lc.width = 900; lc.height = 160; const lg = lc.getContext("2d"); const ltex = canvasTex(lc);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(dw * 0.74, 0.26), new THREE.MeshStandardMaterial({ map: ltex, roughness: 0.9 })); label.position.set(0, 0.12, depth / 2 + 0.057); d.add(label);
    const bg = paperCanvas(900, 160, { base: "#efe7d4", seed: seed + drawers.length, fibers: 80 });
    let last = null; const setLabel = (text, { color = "#1b1714", font = "600 58px MONO", k = 1 } = {}) => { const key = text + color + Math.round(k * 40); if (key === last) return; last = key;
      lg.drawImage(bg, 0, 0); lg.fillStyle = color; let fs = parseInt(font.match(/(\d+)px/)[1]); lg.font = font; while (lg.measureText(text).width > 840 && fs > 20) { fs -= 2; lg.font = font.replace(/\d+px/, fs + "px"); }
      lg.textBaseline = "middle"; lg.fillText(text.slice(0, Math.round(text.length * k)), 30, 82); ltex.needsUpdate = true; };
    setLabel("");
    const files = new THREE.Group(); box.add(files);
    const fill = (n = 9) => { for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.1, bh * (0.75 + hash(i + drawers.length * 9) * 0.3), 0.025), new THREE.MeshStandardMaterial({ color: i % 3 ? 0xe9dfc8 : 0xd2b47c, roughness: 0.9 })); f.position.set(0, -bh / 2 + f.geometry.parameters.height / 2, -bd / 2 + 0.1 + i * (bd - 0.2) / n); f.rotation.x = (hash(i * 3) - 0.5) * 0.12; files.add(f); } };
    const open = (k) => { d.position.z = k * (depth * 0.8); };
    drawers.push({ group: d, open, setLabel, fill, files });
  }
  shadow(g); return { group: g, drawers, W, H };
}

// split-flap counter: set(str) flips digits; call tick(t) for flip motion
export function splitFlap(n, { cw = 0.42, ch = 0.66, seed = 1 } = {}) {
  const g = new THREE.Group(); const dark = M.dark(); const cells = [];
  const frame = new THREE.Mesh(new RoundedBoxGeometry(n * (cw + 0.06) + 0.2, ch + 0.25, 0.3, 3, 0.04), dark); frame.position.z = -0.12; g.add(frame);
  for (let i = 0; i < n; i++) {
    const c = document.createElement("canvas"); c.width = 200; c.height = 300; const cg = c.getContext("2d"); const tex = canvasTex(c);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), mat); p.position.x = (i - (n - 1) / 2) * (cw + 0.06); p.position.z = 0.04; g.add(p);
    const flap = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch / 2), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6, side: THREE.DoubleSide })); flap.geometry.translate(0, ch / 4, 0); flap.position.set(p.position.x, 0, 0.05); flap.visible = false; g.add(flap);
    let cur = null; const draw = (ch_) => { if (ch_ === cur) return; cur = ch_; cg.fillStyle = "#1d1d1f"; cg.fillRect(0, 0, 200, 300); cg.fillStyle = "#f1ead9"; cg.font = "700 210px MONO"; cg.textAlign = "center"; cg.textBaseline = "middle"; cg.fillText(ch_, 100, 160);
      cg.fillStyle = "rgba(0,0,0,0.55)"; cg.fillRect(0, 147, 200, 6); tex.needsUpdate = true; };
    draw(" "); cells.push({ draw, flap, last: " ", tFlip: -9 });
  }
  const set = (str, t) => { const s = str.padStart(n, " ").slice(-n); cells.forEach((c, i) => { if (s[i] !== c.last) { c.last = s[i]; c.tFlip = t; } c.draw(s[i]); const k = seg(t, c.tFlip, c.tFlip + 0.12); c.flap.visible = k > 0 && k < 1; c.flap.rotation.x = -k * Math.PI; }); };
  shadow(g); return { group: g, set };
}

// domino tile with a label on its face; returns {group, fall(k)} — pivots on its front-bottom edge
export function domino(text, { w = 1.1, h = 2.0, d = 0.28, seed = 1, font = "900 64px PF" } = {}) {
  const g = new THREE.Group(); const piv = new THREE.Group(); g.add(piv);
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: 0.35 })); body.position.set(-w / 2, h / 2, -d / 2); piv.add(body); piv.position.x = w / 2;
  const lines = text.split("\n"); const c = paperCanvas(560, 1000, { base: "#efe7d4", seed, fibers: 120 }); const cg = c.getContext("2d"); cg.fillStyle = "#1b1714"; cg.textAlign = "center";
  let fs = parseInt(font.match(/(\d+)px/)[1]); cg.font = font; lines.forEach((L) => { while (cg.measureText(L).width > 500 && fs > 24) { fs -= 2; cg.font = font.replace(/\d+px/, fs + "px"); } });
  lines.forEach((L, i) => cg.fillText(L, 280, 500 + (i - (lines.length - 1) / 2) * fs * 1.25 + fs * 0.35));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, h * 0.9), new THREE.MeshStandardMaterial({ map: canvasTex(c), roughness: 0.85 })); face.position.set(-w / 2, h / 2, 0.003); piv.add(face);
  shadow(g); return { group: g, fall: (deg) => { piv.rotation.z = -deg * Math.PI / 180; } };
}

// paper shredder: feed(sheetMesh) not needed — shred(k) pulls a sheet down into the slot and spits strips out the bottom front
export function shredder({ seed = 1, text = "" } = {}) {
  const g = new THREE.Group(); const dark = M.dark();
  const bin = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.8, 1.4, 3, 0.06), new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.5, metalness: 0.2 })); bin.position.y = 0.9; g.add(bin);
  const head = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.45, 1.6, 3, 0.08), dark); head.position.y = 2.02; g.add(head);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.02, 0.06), new THREE.MeshBasicMaterial({ color: 0x000000 })); slot.position.set(0, 2.25, 0); g.add(slot);
  const ledG = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: 0x4cff7a, toneMapped: false })); ledG.position.set(1.0, 2.1, 0.81); g.add(ledG);
  // the sheet
  const c = paperCanvas(800, 1040, { base: "#f1ead9", seed, fibers: 200 }); const cg = c.getContext("2d");
  if (text) { cg.fillStyle = "#1b1714"; cg.font = "900 64px PF"; text.split("\n").forEach((L, i) => cg.fillText(L, 60, 150 + i * 90)); cg.fillStyle = "rgba(27,23,20,0.35)"; for (let i = 0; i < 12; i++) cg.fillRect(60, 420 + i * 46, 520 + hash(i + seed) * 160, 14); }
  const tex = canvasTex(c);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.08), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }));
  const clipTop = new THREE.Plane(new THREE.Vector3(0, 1, 0), -2.25);
  paper.material.clippingPlanes = [clipTop]; g.add(paper);
  // strips falling out of a front chute into the bin window
  const strips = []; for (let i = 0; i < 22; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide })); s.material.map = tex; const u0 = i / 22; s.geometry.attributes.uv.array.set([u0, 1, u0 + 0.04, 1, u0, 0, u0 + 0.04, 0]); g.add(s); strips.push(s); }
  shadow(g); paper.castShadow = false;
  const shred = (k, t, worldClip = true) => { // k 0..1
    const y = 2.25 + 1.04 - k * 2.2; paper.position.set(0, y + 0.02, 0); paper.visible = k < 0.99;
    if (worldClip) { const wp = new THREE.Vector3(); g.getWorldPosition(wp); clipTop.constant = -(wp.y + 2.25); }
    strips.forEach((s, i) => { const born = (i / strips.length) * 0.9; const a = clamp((k - born) * 3); s.visible = a > 0; s.position.set(-0.75 + (i / strips.length) * 1.5, 2.2 - a * 1.4 - hash(i) * 0.2, 0.74 + hash(i + 5) * 0.05); s.rotation.z = (hash(i + 9) - 0.5) * 0.6 * a; s.rotation.x = -0.2; });
    ledG.material.color.set(k > 0 && k < 1 ? (Math.sin(t * 30) > 0 ? 0xff5a3a : 0x5a1a10) : 0x4cff7a);
    g.position.x = (g.userData.x0 ??= g.position.x) + (k > 0 && k < 1 ? Math.sin(t * 90) * 0.006 : 0);
  };
  return { group: g, shred };
}

// simple instanced crowd of silhouettes with raised arms/signs; wave(t,k)
export function crowd(n, { w = 10, d = 5, seed = 1, signs = [] } = {}) {
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0x0d0c0b, roughness: 0.8 });
  const people = [];
  for (let i = 0; i < n; i++) { const p = new THREE.Group(); const h = 1.55 + hash(i * 7 + seed) * 0.35;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, h - 0.6, 4, 10), mat); body.position.y = (h - 0.6) / 2 + 0.22; p.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), mat); head.position.y = h - 0.05; p.add(head);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.55, 3, 6), mat); arm.geometry.translate(0, 0.3, 0); arm.position.set(0.2, h - 0.35, 0); p.add(arm);
    let sign = null; if (signs.length && hash(i + 31) < 0.28) { const c = paperCanvas(400, 240, { base: "#f2efe6", seed: i, fibers: 30 }); const cg = c.getContext("2d"); cg.fillStyle = "#b3121c"; let fs = 92; cg.font = `900 ${fs}px PF`; while (cg.measureText(signs[i % signs.length]).width > 360 && fs > 30) { fs -= 4; cg.font = `900 ${fs}px PF`; } cg.textAlign = "center"; cg.fillText(signs[i % signs.length], 200, 120 + fs * 0.35);
      sign = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.48), new THREE.MeshStandardMaterial({ map: canvasTex(c), roughness: 0.8, side: THREE.DoubleSide })); sign.position.set(0, 0.62, 0.02); arm.add(sign); }
    p.position.set((hash(i * 3 + seed) - 0.5) * w, 0, (hash(i * 5 + seed) - 0.5) * d); p.rotation.y = (hash(i + 11) - 0.5) * 0.4; g.add(p); people.push({ p, arm, ph: hash(i + 3) * 6.28, sign });
  }
  shadow(g);
  const wave = (t, k) => people.forEach(({ p, arm, ph, sign }, i) => { arm.rotation.z = -0.1 + Math.sin(t * 6 + ph) * 0.45 * k; if (sign) sign.rotation.z = -arm.rotation.z * 0.8; p.position.y = Math.max(0, Math.sin(t * 7 + ph)) * 0.14 * k; });
  return { group: g, wave };
}

// prison cell: back wall with barred window (light shaft), bars in front; returns {group, window, bars}
export function cell({ w = 6, h = 4.2, d = 4 } = {}) {
  const g = new THREE.Group(); const conc = new THREE.MeshStandardMaterial({ color: 0x6b655c, roughness: 0.95 }); const steel = M.steel();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), conc); floor.rotation.x = -Math.PI / 2; floor.position.z = -d / 2; g.add(floor);
  // back wall with a window hole (four boxes around the hole)
  const wz = -d, hx = 0.9, hy0 = 2.4, hy1 = 3.3;
  [[0, hy1 + (h - hy1) / 2, w, h - hy1], [0, hy0 / 2, w, hy0], [-(w / 2 + hx) / 2 - 0, (hy0 + hy1) / 2, w / 2 - hx, hy1 - hy0], [(w / 2 + hx) / 2, (hy0 + hy1) / 2, w / 2 - hx, hy1 - hy0]].forEach(([x, y, sx, sy], i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.3), conc); m.position.set(i === 2 ? -(hx + (w / 2 - hx) / 2) : i === 3 ? hx + (w / 2 - hx) / 2 : x, y, wz); g.add(m); });
  for (let i = -2; i <= 2; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, hy1 - hy0, 8), steel); b.position.set(i * 0.34, (hy0 + hy1) / 2, wz); g.add(b); }
  [-1, 1].forEach((s) => { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), conc); sw.position.set(s * (w / 2 + 0.15), h / 2, -d / 2); g.add(sw); });
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.2, d), conc); ceil.position.set(0, h + 0.1, -d / 2); g.add(ceil);
  const bars = new THREE.Group(); for (let i = 0; i < 15; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, h, 10), steel); b.position.set(-w / 2 + 0.2 + i * (w - 0.4) / 14, h / 2, 0); bars.add(b); }
  [0.2, h - 0.2].forEach((y) => { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), steel); r.position.set(0, y, 0); bars.add(r); });
  g.add(bars);
  const bunk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.9), steel); bunk.position.set(-w / 2 + 1.3, 0.75, -d + 0.6); g.add(bunk);
  const mattress = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.16, 0.85, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0x8a8578, roughness: 1 })); mattress.position.set(-w / 2 + 1.3, 0.92, -d + 0.6); g.add(mattress);
  shadow(g); return { group: g, bars, windowPos: new THREE.Vector3(0, (hy0 + hy1) / 2, wz) };
}

// fountain pen that writes a signature path (pass a THREE.CurvePath in sheet-local XY); returns {group, pen, draw(k)}
export function signature(points, { w = 3.2, h = 1.2, color = 0x14213d } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], 0)));
  const N = 400; const geo = new THREE.TubeGeometry(curve, N, 0.012, 6, false); const mat = new THREE.MeshBasicMaterial({ color });
  const ink = new THREE.Mesh(geo, mat); const total = geo.index.count;
  const pen = new THREE.Group(); { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.3, 20), new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.5, roughness: 0.25 })); body.position.y = 0.7; pen.add(body);
    const nib = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 20), M.brass()); nib.rotation.x = Math.PI; nib.position.y = 0.0; pen.add(nib); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 20), M.brass()); band.position.y = 0.3; pen.add(band); }
  pen.rotation.z = -0.5; pen.rotation.x = -0.3;
  const draw = (k) => { geo.setDrawRange(0, Math.floor(total * clamp(k) / 6) * 6); const p = curve.getPoint(clamp(k)); pen.position.set(p.x, p.y, 0.08); };
  draw(0); return { ink, pen, draw, curve };
}

// classical courthouse: steps, columns, pediment, and a pair of doors that can open; returns {group, doors(k), label}
export function courthouse({ w = 3.6, cols = 6, seed = 1, stone = 0xd8d0c0, name = "" } = {}) {
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: stone, roughness: 0.8 }); const dark = new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 0.7 });
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6 - i * 0.2, 0.1, 1.8 - i * 0.15), mat); s.position.set(0, 0.05 + i * 0.1, 0.15 - i * 0.07); g.add(s); }
  const body = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 1.6, 1.0), mat); body.position.set(0, 0.3 + 0.8, -0.35); g.add(body);
  for (let i = 0; i < cols; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.6, 16), mat); c.position.set(-w / 2 + 0.25 + i * (w - 0.5) / (cols - 1), 1.1, 0.35); g.add(c); }
  const ent = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.18, 1.3), mat); ent.position.set(0, 1.99, -0.05); g.add(ent);
  const tri = new THREE.Shape(); tri.moveTo(-w / 2 - 0.05, 0); tri.lineTo(w / 2 + 0.05, 0); tri.lineTo(0, 0.6); tri.lineTo(-w / 2 - 0.05, 0);
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.2, bevelEnabled: false }), mat); ped.position.set(0, 2.08, -0.65); g.add(ped);
  const doors = [-1, 1].map((s) => { const piv = new THREE.Group(); piv.position.set(s * 0.32, 0.3, 0.155); g.add(piv); const d = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 0.04), dark); d.position.set(-s * 0.16, 0.45, 0); piv.add(d); return { piv, s }; });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.88), new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false })); glow.position.set(0, 0.75, 0.14); g.add(glow);
  let label = null; if (name) { label = sheet(labelStrip(name, { font: "600 44px MONO", seed }), Math.min(w * 0.85, 2.6, name.length * 0.1 + 0.35)); g.add(label); label.position.set(0, 1.99, 0.62); }
  shadow(g);
  return { group: g, doors: (k) => doors.forEach(({ piv, s }) => (piv.rotation.y = s * k * 1.4)), label, glow };
}
