// Silk Road (Verion) — tactile paper / detective-board toolkit on top of mg.js.
// Everything is deterministic: build once, then pose by time t.
import { THREE, seg, E, lerp, clamp, hash } from "./mg.js";
export * from "./mg.js";

export const INK = { paper: "#efe7d6", paper2: "#e6dcc6", ink: "#1b1714", crimson: "#b3121c", red: "#c8161f", amber: "#e0a43a", cork: "#8a6a45" };
export const P = (rel) => "/proj/" + rel.replace(/\\/g, "/");

// ---------- fonts ----------
const FONT_CSS = `
@font-face{font-family:"PF";src:url("../../fonts/playfair-display-latin-700-normal.woff2");font-weight:700}
@font-face{font-family:"PF";src:url("../../fonts/playfair-display-latin-900-normal.woff2");font-weight:900}
@font-face{font-family:"PF";src:url("../../fonts/playfair-display-latin-400-italic.woff2");font-weight:400;font-style:italic}
@font-face{font-family:"TW";src:url("../../fonts/special-elite-latin-400-normal.woff2");font-weight:400}
@font-face{font-family:"MONO";src:url("../../fonts/ibm-plex-mono-latin-400-normal.woff2");font-weight:400}
@font-face{font-family:"MONO";src:url("../../fonts/ibm-plex-mono-latin-500-normal.woff2");font-weight:500}`;
export async function loadFonts() {
  const s = document.createElement("style"); s.textContent = FONT_CSS; document.head.appendChild(s);
  await Promise.all(["700 40px PF", "900 40px PF", "italic 400 40px PF", "400 40px TW", "400 40px MONO", "500 40px MONO"].map((f) => document.fonts.load(f)));
}

// ---------- canvas textures ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function canvasTex(c, { repeat = null } = {}) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
export function paperCanvas(w, h, { base = INK.paper, seed = 7, fibers = 900, blotch = 0.06 } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, rad = (0.05 + r() * 0.25) * Math.max(w, h); const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(120,90,50,${blotch * r()})`); gr.addColorStop(1, "rgba(120,90,50,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  const id = g.getImageData(0, 0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9; }
  g.putImageData(id, 0, 0);
  g.lineWidth = 1; for (let i = 0; i < fibers; i++) { const x = r() * w, y = r() * h, a = r() * Math.PI, l = 4 + r() * 18;
    g.strokeStyle = `rgba(${r() < 0.5 ? "90,70,40" : "255,255,250"},${0.05 + r() * 0.08})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  return c;
}
export function corkCanvas(w = 2048, h = 1280, seed = 3) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); const r = rng(seed);
  g.fillStyle = "#7d5d3b"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 9; i++) { const x = r() * w, y = r() * h, s = 1 + r() * 3.2; const k = r();
    g.fillStyle = k < 0.33 ? `rgba(40,25,12,${0.25 + r() * 0.4})` : k < 0.66 ? `rgba(170,130,85,${0.2 + r() * 0.4})` : `rgba(110,80,50,${0.3 + r() * 0.4})`; g.fillRect(x, y, s, s * (0.6 + r())); }
  return c;
}

// ---------- images ----------
const _img = {};
export function loadImage(url) { if (!_img[url]) _img[url] = new Promise((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => rej(new Error("img " + url)); i.src = url; }); return _img[url]; }

// Photo print. crop = [x,y,w,h] in 0..1 of source. mode: "halftone" | "bw" | "color" | "sepia". frame: "polaroid" | "print" | "none"
export async function photoCanvas(url, { crop = [0, 0, 1, 1], px = 900, aspect = null, mode = "bw", contrast = 1.25, frame = "print", caption = "", captionFont = "400 46px TW", dot = 7, seed = 1, keyBlack = false } = {}) {
  const img = await loadImage(url);
  const sx = crop[0] * img.width, sy = crop[1] * img.height, sw = crop[2] * img.width, sh = crop[3] * img.height;
  const ar = aspect || sw / sh; const iw = px, ih = Math.round(px / ar);
  const im = document.createElement("canvas"); im.width = iw; im.height = ih; const gi = im.getContext("2d");
  gi.drawImage(img, sx, sy, sw, sh, 0, 0, iw, ih);
  const id = gi.getImageData(0, 0, iw, ih), d = id.data;
  const lum = new Float32Array(iw * ih);
  for (let i = 0, p = 0; i < d.length; i += 4, p++) { let l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255; l = clamp((l - 0.5) * contrast + 0.5 + 0.02); lum[p] = l;
    if (mode === "bw") { const v = l * 245 + 6; d[i] = v; d[i + 1] = v * 0.99; d[i + 2] = v * 0.96; }
    if (mode === "sepia") { const v = l * 240 + 8; d[i] = v * 1.02; d[i + 1] = v * 0.93; d[i + 2] = v * 0.78; } }
  if (mode === "bw" || mode === "sepia") gi.putImageData(id, 0, 0);
  if (mode === "halftone") {
    gi.fillStyle = "#efe9dc"; gi.fillRect(0, 0, iw, ih); gi.fillStyle = "#151210";
    const ang = 0.785, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.hypot(iw, ih);
    for (let u = -R; u < R; u += dot) for (let v = -R; v < R; v += dot) {
      const x = u * ca - v * sa + iw / 2, y = u * sa + v * ca + ih / 2; if (x < -dot || y < -dot || x > iw + dot || y > ih + dot) continue;
      const l = lum[clamp(Math.round(y), 0, ih - 1) * iw + clamp(Math.round(x), 0, iw - 1)]; const rad = (1 - l) * dot * 0.72; if (rad < 0.25) continue;
      gi.beginPath(); gi.arc(x, y, rad, 0, 6.2832); gi.fill(); }
  }
  // frame
  const bw = frame === "none" ? 0 : Math.round(iw * 0.055), bb = frame === "polaroid" ? Math.round(iw * 0.24) : bw;
  const c = document.createElement("canvas"); c.width = iw + bw * 2; c.height = ih + bw + bb; const g = c.getContext("2d");
  if (frame !== "none") { const pc = paperCanvas(c.width, c.height, { base: frame === "polaroid" ? "#f3efe6" : "#ece5d6", seed, fibers: 200, blotch: 0.03 }); g.drawImage(pc, 0, 0); }
  g.drawImage(im, bw, bw);
  if (frame !== "none") { g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2; g.strokeRect(bw, bw, iw, ih); }
  if (caption) { g.fillStyle = "#1b1714"; g.font = captionFont; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(caption, c.width / 2, ih + bw + (bb - bw) / 2 + bw / 2); }
  return c;
}

// ---------- physical objects ----------
// Paper sheet / card / print as a thin box with a canvas face. Width in world units, height from canvas aspect.
export function sheet(canvas, w, { depth = 0.012, edge = 0xe9e1cf, rough = 0.85, shadow = true, h = null } = {}) {
  const hh = h || w * canvas.height / canvas.width;
  const face = new THREE.MeshStandardMaterial({ map: canvasTex(canvas), roughness: rough, metalness: 0 });
  const side = new THREE.MeshStandardMaterial({ color: edge, roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, depth), [side, side, side, side, face, side]);
  m.castShadow = shadow; m.receiveShadow = true; m.userData = { w, h: hh, face }; return m;
}
// alpha cut-out (seals, medals, coins) — flat plane, casts shaped shadow via alphaTest
export function cutout(canvas, w, { rough = 0.6, metal = 0 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * canvas.height / canvas.width), new THREE.MeshStandardMaterial({ map: canvasTex(canvas), transparent: true, alphaTest: 0.4, roughness: rough, metalness: metal, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true; return m;
}
export function setOpacity(obj, o) { obj.traverse((m) => { if (!m.material) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt) => { mt.transparent = o < 0.999; mt.opacity = o; }); }); obj.visible = o > 0.003; }

export function pushPin(color = 0xb3121c, s = 1) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 24, 16), new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }));
  head.scale.set(1, 1, 0.8); head.position.z = 0.085 * s;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028 * s, 0.04 * s, 0.07 * s, 16), head.material); neck.rotation.x = Math.PI / 2; neck.position.z = 0.04 * s;
  [head, neck].forEach((m) => { m.castShadow = true; g.add(m); }); return g;
}
// red yarn between points (in parent's space). update(k) draws it on 0..1
export function yarn(points, { r = 0.012, color = 0xb3121c, sag = 0.0, segs = 120 } = {}) {
  let pts = points;
  if (points.length === 2 && sag) { const [a, b] = points; pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; const p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k); p.z += 0.02 * Math.sin(k * Math.PI); pts.push(p); } }
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const geo = new THREE.TubeGeometry(curve, segs, r, 8, false);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.75, emissive: color, emissiveIntensity: 0.08 }));
  m.castShadow = true; const total = geo.index.count;
  m.draw = (k) => { k = clamp(k); geo.setDrawRange(0, Math.floor(total * k / 6) * 6); m.visible = k > 0.001; };
  m.curve = curve; m.draw(0); return m;
}

// ---------- sets ----------
export function enableShadows(st) { st.renderer.shadowMap.enabled = true; st.renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
// tungsten desk/board lamp: returns {spot, fill, setPower(k)}
export function tungsten(scene, { pos = [2, 6, 7], target = [0, 0, 0], power = 900, angle = 0.62, penumbra = 0.75, color = 0xffd2a0, fill = 0.22, fillColor = 0x8a9ab8, map = 2048 } = {}) {
  const spot = new THREE.SpotLight(color, power, 0, angle, penumbra, 2); spot.position.set(...pos); spot.target.position.set(...target);
  spot.castShadow = true; spot.shadow.mapSize.set(map, map); spot.shadow.bias = -0.0002; spot.shadow.normalBias = 0.02; spot.shadow.radius = 6;
  scene.add(spot, spot.target);
  const hemi = new THREE.HemisphereLight(0xfff1dc, 0x2a2018, fill); scene.add(hemi);
  const rim = new THREE.DirectionalLight(fillColor, fill * 0.6); rim.position.set(-6, 3, 4); scene.add(rim);
  return { spot, hemi, rim, setPower(k) { spot.intensity = power * k; hemi.intensity = fill * (0.35 + 0.65 * k); rim.intensity = fill * 0.6 * k; } };
}
// big paper desk (lying in XZ plane, y=0)
export function desk(scene, { w = 40, h = 26, base = "#d9ceb6", seed = 11 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(paperCanvas(2048, 1332, { base, seed, fibers: 3000, blotch: 0.09 })), roughness: 0.95 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); return m;
}
// vertical corkboard in XY plane at z=0
export function corkboard(scene, { w = 16, h = 10, frame = true } = {}) {
  const g = new THREE.Group();
  const cork = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), new THREE.MeshStandardMaterial({ map: canvasTex(corkCanvas(2048, Math.round(2048 * h / w))), roughness: 1 }));
  cork.position.z = -0.1; cork.receiveShadow = true; g.add(cork);
  if (frame) { const fm = new THREE.MeshStandardMaterial({ color: 0x3b2716, roughness: 0.55 }); const t = 0.28;
    [[0, h / 2 + t / 2, w + 2 * t, t], [0, -h / 2 - t / 2, w + 2 * t, t], [-w / 2 - t / 2, 0, t, h], [w / 2 + t / 2, 0, t, h]].forEach(([x, y, ww, hh]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.34), fm); b.position.set(x, y, 0); b.castShadow = b.receiveShadow = true; g.add(b); }); }
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(w * 6, h * 6), new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 1 })); wall.position.z = -0.4; wall.receiveShadow = true; g.add(wall);
  scene.add(g); return g;
}

// upright print on a small wooden foot (stands on the desk, bottom at y=0)
export function standee(canvas, w) {
  const g = new THREE.Group(); const s = sheet(canvas, w, { depth: 0.02 }); s.position.y = s.userData.h / 2 + 0.06; g.add(s);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.08, 0.3), new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 0.6 })); foot.position.y = 0.04; foot.castShadow = foot.receiveShadow = true; g.add(foot);
  g.userData.h = s.userData.h + 0.06; return g;
}
// stack of used books; returns group (bottom at y=0)
export function bookStack(n, seed = 1, { w = 1.3, d = 0.95 } = {}) {
  const g = new THREE.Group(); const r = rng(seed); let y = 0;
  const cols = [0x6b2a22, 0x2f4a3a, 0x24344f, 0x7a5a2a, 0x4a3b33, 0x5c2f3f, 0x3c4d55, 0x8a7350];
  for (let i = 0; i < n; i++) { const h = 0.14 + r() * 0.12, ww = w * (0.78 + r() * 0.3), dd = d * (0.8 + r() * 0.25);
    const cover = new THREE.MeshStandardMaterial({ color: cols[Math.floor(r() * cols.length)], roughness: 0.7 }); const pages = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.95 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(ww, h, dd), [pages, cover, cover, cover, cover, pages]); b.position.set((r() - 0.5) * 0.12, y + h / 2, (r() - 0.5) * 0.1); b.rotation.y = (r() - 0.5) * 0.25;
    b.castShadow = b.receiveShadow = true; g.add(b); y += h; }
  g.userData.h = y; return g;
}
// physical coin with canvas face (₿ engraved look)
export function coin(r = 0.5, { color = 0xd8a640, label = "B" } = {}) {
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d");
  const gr = g.createRadialGradient(220, 200, 30, 256, 256, 256); gr.addColorStop(0, "#f6d27a"); gr.addColorStop(1, "#b07d22"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(90,55,10,0.7)"; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 212, 0, 6.29); g.stroke();
  g.fillStyle = "rgba(90,55,10,0.85)"; g.font = "900 290px PF"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, 262, 270);
  g.fillRect(222, 92, 20, 70); g.fillRect(272, 92, 20, 70); g.fillRect(222, 372, 20, 60); g.fillRect(272, 372, 20, 60);
  const face = new THREE.MeshStandardMaterial({ map: canvasTex(c), metalness: 0.85, roughness: 0.32 }); const edge = new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.3 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.16, 64), [edge, face, face]); m.castShadow = m.receiveShadow = true; return m;
}

// ---------- typed card canvases ----------
export function typedCard(lines, { w = 1000, h = 600, base = "#f1ead9", pad = 70, seed = 5, rule = true, ruleColor = "rgba(178,30,40,0.55)", font = "400 64px TW", color = "#1b1714", lineH = 1.45, align = "left", fade = true } = {}) {
  const c = paperCanvas(w, h, { base, seed, fibers: 300, blotch: 0.04 }); const g = c.getContext("2d");
  if (rule) { g.strokeStyle = "rgba(70,110,170,0.22)"; g.lineWidth = 2; for (let y = pad + 120; y < h - 20; y += 62) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = ruleColor; g.beginPath(); g.moveTo(0, pad + 40); g.lineTo(w, pad + 40); g.stroke(); }
  let y = pad; g.textBaseline = "top"; g.textAlign = align;
  for (const L of lines) { const f = L.font || font; g.font = f; g.fillStyle = L.color || color; const px = parseInt(f.match(/(\d+)px/)[1]);
    const x = align === "center" ? w / 2 : pad; if (fade) g.globalAlpha = 0.9; g.fillText(L.text ?? L, x, y + (L.dy || 0)); g.globalAlpha = 1; y += px * (L.lh || lineH); }
  return c;
}
// card whose lines type on over time. lines: [{text, t0, font?, color?, cps?}] → {mesh, set(t)}
export function typer(w, lines, { cw = 1100, ch = 640, pad = 70, base = "#f1ead9", seed = 6, font = "400 60px TW", lineH = 1.5, depth = 0.012, header = null } = {}) {
  const bg = paperCanvas(cw, ch, { base, seed, fibers: 300, blotch: 0.04 });
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const g = c.getContext("2d");
  const mesh = sheet(c, w, { depth }); const tex = mesh.userData.face.map; let last = -1;
  const set = (t) => {
    let key = 0; const counts = lines.map((L) => { const n = Math.floor(clamp((t - L.t0) * (L.cps || 26), 0, L.text.length)); key = key * 131 + n;
      if (L.mark) key = key * 37 + Math.round(clamp((t - L.t0 - L.text.length / (L.cps || 26)) / 0.5) * 30); return n; });
    if (key === last) return; last = key;
    g.drawImage(bg, 0, 0);
    if (header) { g.fillStyle = "rgba(178,30,40,0.75)"; g.fillRect(0, 0, cw, 10); g.font = "500 30px MONO"; g.fillStyle = "rgba(40,30,25,0.65)"; g.textBaseline = "top"; g.fillText(header, pad, 28); }
    let y = pad + (header ? 40 : 0); g.textBaseline = "top";
    lines.forEach((L, i) => { const f = L.font || font; g.font = f; const px = parseInt(f.match(/(\d+)px/)[1]); g.fillStyle = L.color || "#1b1714"; g.globalAlpha = 0.92;
      g.fillText(L.text.slice(0, counts[i]), pad, y + (L.dy || 0)); g.globalAlpha = 1;
      if (L.mark && counts[i] === L.text.length) markerStroke(g, pad - 8, y - 4, g.measureText(L.text).width + 16, px * 1.2, clamp((t - L.t0 - L.text.length / (L.cps || 26)) / 0.5), { seed: i + 3 });
      y += px * (L.lh || lineH); });
    tex.needsUpdate = true;
  };
  set(0); return { mesh, set };
}
// small label strip (dymo/typed paper) — returns canvas
export function labelStrip(text, { font = "400 64px TW", color = "#1b1714", base = "#efe6d2", padX = 40, padY = 22, seed = 9 } = {}) {
  const m = document.createElement("canvas").getContext("2d"); m.font = font; const tw = m.measureText(text).width; const px = parseInt(font.match(/(\d+)px/)[1]);
  const c = paperCanvas(Math.ceil(tw + padX * 2), Math.ceil(px * 1.25 + padY * 2), { base, seed, fibers: 60, blotch: 0.02 }); const g = c.getContext("2d");
  g.font = font; g.fillStyle = color; g.textBaseline = "middle"; g.textAlign = "center"; g.fillText(text, c.width / 2, c.height / 2 + px * 0.05); return c;
}

// ---------- camera rig ----------
// keys: [{t, p:[x,y,z], l:[x,y,z], fov?}] → smooth path through all keys (centripetal Catmull-Rom), eased by time.
export function rig(camera, keys, st) {
  const P = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.p)), false, "centripetal");
  const L = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.l)), false, "centripetal");
  const n = keys.length - 1, look = new THREE.Vector3();
  return (t) => {
    let i = 0; while (i < n - 1 && t > keys[i + 1].t) i++;
    const k = E.sineInOut(clamp((t - keys[i].t) / (keys[i + 1].t - keys[i].t)));
    const u = (i + k) / n; // Catmull-Rom passes through keys at i/n (uniform param)
    camera.position.copy(P.getPoint(u)); L.getPoint(u, look); camera.lookAt(look);
    const f0 = keys[i].fov || 30, f1 = keys[i + 1].fov || 30; const fov = lerp(f0, f1, k); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    if (st) st.focus = camera.position.distanceTo(look);
    return look;
  };
}
// gentle hand-held drift
export function drift(camera, t, amt = 0.012) { camera.rotation.z += Math.sin(t * 0.7) * amt * 0.3; camera.position.x += Math.sin(t * 0.53) * amt; camera.position.y += Math.sin(t * 0.71 + 1) * amt * 0.7; }

// "settle" landing for paper objects: drop in from above with soft overshoot
export function settle(t, t0, dur = 0.8) { const k = seg(t, t0, t0 + dur); return { k, e: E.expoOut(k), lift: (1 - E.expoOut(k)) }; }

// ---------- US map canvas (d3-geo + us-atlas) ----------
export async function usMap({ w = 3000, h = 1900, base = "#e9dfc8", stroke = "rgba(40,30,20,0.55)", seed = 21 } = {}) {
  const [d3, topo, us] = await Promise.all([import("https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/+esm"), import("https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm"),
    fetch("https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json").then((r) => r.json())]);
  const states = topo.feature(us, us.objects.states);
  const lower = { type: "FeatureCollection", features: states.features.filter((f) => !["02", "15", "72", "78", "60", "66", "69"].includes(f.id)) };
  const proj = d3.geoAlbersUsa().fitExtent([[w * 0.05, h * 0.06], [w * 0.95, h * 0.94]], lower);
  const c = paperCanvas(w, h, { base, seed, fibers: 1500, blotch: 0.07 }); const g = c.getContext("2d"); const path = d3.geoPath(proj, g);
  g.fillStyle = "rgba(255,250,238,0.35)"; g.beginPath(); path(lower); g.fill();
  g.strokeStyle = stroke; g.lineWidth = 2.2; g.beginPath(); path(topo.mesh(us, us.objects.states, (a, b) => a !== b)); g.stroke();
  g.strokeStyle = "rgba(30,22,14,0.8)"; g.lineWidth = 4; g.beginPath(); path(topo.mesh(us, us.objects.states, (a, b) => a === b)); g.stroke();
  const at = (lon, lat) => { const p = proj([lon, lat]); return { x: p[0] / w, y: p[1] / h }; }; // normalized canvas coords
  return { canvas: c, at };
}
export const CITY = { austin: [-97.74, 30.27], dallas: [-96.75, 32.99], stateCollege: [-77.86, 40.79], baltimore: [-76.61, 39.29], newYork: [-74.0, 40.71], chicago: [-87.63, 41.88], spanishFork: [-111.65, 40.11], sanFrancisco: [-122.42, 37.77], washington: [-77.04, 38.9] };

// hand-drawn crimson marker stroke on a canvas over a rect (k = 0..1 progress)
export function markerStroke(g, x, y, w, h, k, { color = "rgba(214,40,40,0.42)", seed = 3 } = {}) {
  if (k <= 0) return; const r = rng(seed); g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = color;
  const x1 = x + w * k; g.beginPath(); g.moveTo(x, y + h * 0.12 + r() * 4);
  for (let xx = x; xx <= x1; xx += 18) g.lineTo(xx, y + h * 0.1 + (r() - 0.5) * 5);
  for (let xx = x1; xx >= x; xx -= 18) g.lineTo(xx, y + h * 0.95 + (r() - 0.5) * 5);
  g.closePath(); g.fill(); g.restore();
}
