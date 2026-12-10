// Real-footage break: a vintage wood-cased monitor on the dossier desk plays a frame sequence, frame-exact.
// Frames are JPGs in assets/footage/<name>/f0000.jpg… (30 fps). render.mjs awaits window.__prep(t) before each frame.
import { THREE, createStage, seg, E, lerp, clamp, loadFonts, sheet, labelStrip, rig, drift, setOpacity, tungsten, desk, enableShadows, hash } from "./paper.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export async function footageTV({ name, frames, source, offset = 0, lead = 1.0, tail = 0.8, seed = 1, side = 1, staticUntil = 0 }) {
  await loadFonts();
  const dur = lead + frames / 30 + tail;
  const st = await createStage({ duration: dur, offset, dof: { focus: 5.2, aperture: 0.0011, maxblur: 0.006 }, bloom: { strength: 0.18, radius: 0.5, threshold: 0.92 }, grain: 0.05, envIntensity: 0.08, exposure: 0.9 });
  const { scene, camera } = st; enableShadows(st); scene.background = new THREE.Color(0x070605);
  desk(scene, { base: "#4a3828", seed: 300 + seed, w: 30, h: 20 });
  const lamp = tungsten(scene, { pos: [-3.2 * side, 6.5, 3.5], target: [0, 0, 0], power: 120, angle: 0.75, penumbra: 0.9, fill: 0.06 });
  // back wall so the screen spill has something to hit
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.95 })); wall.position.set(0, 6, -3.2); wall.receiveShadow = true; scene.add(wall);

  // ---- the monitor ----
  const SW = 3.2, SH = 1.8;
  const tv = new THREE.Group(); scene.add(tv);
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.55, metalness: 0.05 });
  const black = new THREE.MeshStandardMaterial({ color: 0x141312, roughness: 0.4 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.9, SH + 0.62, 1.6, 6, 0.12), wood); body.position.set(0, (SH + 0.62) / 2 + 0.22, -0.55); body.castShadow = body.receiveShadow = true; tv.add(body);
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.3, SH + 0.3, 0.12, 4, 0.06), black); bezel.position.set(-0.12, body.position.y + 0.05, 0.27); tv.add(bezel);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.28, SH + 0.2, 0.06), black); panel.position.set(SW / 2 + 0.22, body.position.y + 0.05, 0.25); tv.add(panel);
  const knobs = [0.5, 0.0, -0.5].map((y, i) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 24), new THREE.MeshStandardMaterial({ color: 0xb9a27a, metalness: 0.8, roughness: 0.3 })); k.rotation.x = Math.PI / 2; k.position.set(SW / 2 + 0.22, body.position.y + y, 0.3); tv.add(k); return k; });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3b2a, toneMapped: false })); led.position.set(SW / 2 + 0.22, body.position.y - SH / 2 + 0.05, 0.3); tv.add(led);
  const feet = [-1, 1].map((s) => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 1.2), black); f.position.set(s * (SW / 2 - 0.1), 0.11, -0.55); f.castShadow = true; tv.add(f); return f; });
  // antenna
  const ant = new THREE.Group(); ant.position.set(0.3, body.position.y + (SH + 0.62) / 2, -0.7); tv.add(ant);
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), black); ant.add(base);
  const rods = [-1, 1].map((s) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0xcfcfcf, metalness: 0.9, roughness: 0.2 })); r.geometry.translate(0, 0.8, 0); r.rotation.z = s * 0.5; ant.add(r); return r; });
  // screen: curved glass with the footage canvas
  const cw = 1280, ch = 720; const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; const g = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const sg = new THREE.PlaneGeometry(SW, SH, 32, 18); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (SW / 2), y = p.getY(i) / (SH / 2); p.setZ(i, 0.06 * (1 - x * x) * (1 - y * y)); } }
  const smat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); const screen = new THREE.Mesh(sg, smat); screen.position.set(-0.12, body.position.y + 0.05, 0.34); tv.add(screen);
  const glassMat = new THREE.MeshBasicMaterial({ color: 0x0c100f, transparent: true, opacity: 0.85 }); const glass = new THREE.Mesh(sg, glassMat); glass.position.copy(screen.position); glass.position.z += 0.012; tv.add(glass);
  const spill = new THREE.PointLight(0xbfd4ff, 0, 9, 1.6); spill.position.set(-0.12, 0.25, 2.2); scene.add(spill);
  // scanline overlay pattern
  const scan = document.createElement("canvas"); scan.width = 4; scan.height = 4; { const s = scan.getContext("2d"); s.fillStyle = "rgba(0,0,0,0)"; s.fillRect(0, 0, 4, 4); s.fillStyle = "rgba(0,0,0,0.22)"; s.fillRect(0, 2, 4, 1); }
  const scanPat = g.createPattern(scan, "repeat");
  const probe = document.createElement("canvas"); probe.width = probe.height = 6; const pg = probe.getContext("2d", { willReadFrequently: true });

  // ---- props that keep the set alive ----
  const strip = sheet(labelStrip(source, { font: "500 46px MONO" }), 3.0); strip.rotation.x = -Math.PI / 2; const stripG = new THREE.Group(); stripG.add(strip); stripG.position.set(-0.4 * side, 0.03, 1.35); stripG.rotation.y = 0.04 * side; scene.add(stripG);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(1.6, 0.4, -1.3), new THREE.Vector3(2.6, 0.03, -1.0), new THREE.Vector3(3.4, 0.03, 0.4), new THREE.Vector3(5.5, 0.03, 0.9)]), 60, 0.025, 8), black); cable.castShadow = true; scene.add(cable);
  const remote = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.08, 1.0, 3, 0.03), black); remote.position.set(2.5 * side, 0.04, 1.2); remote.rotation.y = -0.5 * side; remote.castShadow = true; scene.add(remote);
  // dust in the lamp beam
  const N = 260, dpos = new Float32Array(N * 3), dseed = []; for (let i = 0; i < N; i++) dseed.push([hash(i * 3 + seed) * 12 - 6, hash(i * 3 + 1) * 4.5 + 0.2, hash(i * 3 + 2) * 2.0 - 3.0, hash(i + 77) * 6.28]);
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute("position", new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ color: 0xffe2b0, size: 0.018, transparent: true, opacity: 0.55, depthWrite: false })); scene.add(dust);

  // ---- frame loading ----
  let loaded = -2; const url = (i) => `/assets/footage/${name}/f${String(i).padStart(4, "0")}.jpg`;
  const cache = new Map();
  const get = (i) => { if (!cache.has(i)) { const im = new Image(); im.src = url(i); cache.set(i, im.decode().then(() => im)); } return cache.get(i); };
  let lum = [0.5, 0.5, 0.6];
  window.__prep = async (t) => {
    const i = clamp(Math.floor((t - lead) * 30 + 1e-4), -1, frames - 1); if (i === loaded) return;
    for (const k of cache.keys()) if (k < i - 2) cache.delete(k);
    if (i >= 0 && i < staticUntil) { const nd = g.createImageData(320, 180); let r = (i + 1) * 9301; for (let k = 0; k < nd.data.length; k += 4) { r = (r * 1103515245 + 12345) & 0x7fffffff; const v = (r >> 16) & 255; nd.data[k] = nd.data[k + 1] = nd.data[k + 2] = v * 0.8; nd.data[k + 3] = 255; }
      const tmp = document.createElement('canvas'); tmp.width = 320; tmp.height = 180; tmp.getContext('2d').putImageData(nd, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(tmp, 0, 0, cw, ch); g.imageSmoothingEnabled = true; lum = [0.4, 0.4, 0.42]; g.fillStyle = scanPat; g.fillRect(0, 0, cw, ch); }
    else if (i >= 0) { const im = await get(i); for (let j = 1; j <= 4; j++) if (i + j < frames) get(i + j);
      g.drawImage(im, 0, 0, cw, ch); pg.drawImage(im, 0, 0, 6, 6); const d = pg.getImageData(0, 0, 6, 6).data; let r = 0, gg = 0, b = 0; for (let k = 0; k < d.length; k += 4) { r += d[k]; gg += d[k + 1]; b += d[k + 2]; } lum = [r / 36 / 255, gg / 36 / 255, b / 36 / 255];
      g.fillStyle = scanPat; g.fillRect(0, 0, cw, ch); const vg = g.createRadialGradient(cw / 2, ch / 2, ch * 0.35, cw / 2, ch / 2, ch * 0.95); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.45)"); g.fillStyle = vg; g.fillRect(0, 0, cw, ch);
    } else { g.fillStyle = "#050607"; g.fillRect(0, 0, cw, ch); }
    tex.needsUpdate = true; loaded = i;
  };
  await window.__prep(lead + 0.01); loaded = -2;
  const firstWarm = get(Math.min(staticUntil, frames - 1));
  await firstWarm;

  const end = lead + frames / 30;
  const cam = rig(camera, [
    { t: 0.0, p: [2.6 * side, 2.6, 7.4], l: [0, 1.5, 0], fov: 38 },
    { t: lead + 1.6, p: [0.35 * side, 1.62, 5.0], l: [-0.12, 1.33, 0], fov: 34 },
    { t: end - 0.2, p: [0.1 * side, 1.55, 4.55], l: [-0.12, 1.33, 0], fov: 34 },
    { t: dur, p: [1.4 * side, 2.2, 6.4], l: [0, 1.3, 0], fov: 36 },
  ], st);
  st.start((t) => {
    cam(t); drift(camera, t, 0.004);
    // power on: white line expands to the full picture; power off: picture collapses to a dot
    const on = E.expoOut(seg(t, lead - 0.35, lead + 0.05)), off = seg(t, end, end + 0.32);
    const sy = t < end ? Math.max(0.006, on) : Math.max(0.004, 1 - E.expoIn(off) * 1.0), sx = t < end ? 1 : 1 - E.expoIn(seg(t, end + 0.18, end + 0.45));
    screen.scale.set(Math.max(0.004, sx), sy, 1);
    glassMat.opacity = 0.85 * (1 - E.smooth(seg(t, lead - 0.35, lead))) + 0.85 * E.smooth(seg(t, end + 0.3, end + 0.5)) + 0.04;
    const flash = (t > lead - 0.35 && t < lead + 0.1) ? 1.6 : 1; smat.color.setScalar(flash * (t < lead - 0.35 || t > end + 0.45 ? 0 : 1));
    led.material.color.set(t > lead - 0.4 && t < end + 0.3 ? 0x6bff8a : 0xff3b2a);
    const vis = t > lead - 0.3 && t < end + 0.3 ? 1 : 0; spill.intensity = vis * 14 * (0.35 + (lum[0] + lum[1] + lum[2]) / 3); spill.color.setRGB(0.55 + lum[0] * 0.45, 0.6 + lum[1] * 0.4, 0.7 + lum[2] * 0.3);
    lamp.setPower(1 - 0.45 * E.smooth(seg(t, lead - 0.3, lead + 1.2)) + 0.45 * E.smooth(seg(t, end, end + 0.8)));
    rods.forEach((r, i) => (r.rotation.z = (i ? 1 : -1) * (0.5 + Math.sin(t * 0.7 + i) * 0.02)));
    knobs[1].rotation.y = E.cubicInOut(seg(t, lead - 0.8, lead - 0.4)) * 1.2;
    for (let i = 0; i < N; i++) { const [x, y, z, ph] = dseed[i]; dpos[i * 3] = x + Math.sin(t * 0.21 + ph) * 0.35; dpos[i * 3 + 1] = y + Math.sin(t * 0.13 + ph * 2) * 0.25 + t * 0.012; dpos[i * 3 + 2] = z + Math.cos(t * 0.17 + ph) * 0.3; }
    dgeo.attributes.position.needsUpdate = true;
    setOpacity(stripG, clamp((t - 0.2) * 2));
  });
}
