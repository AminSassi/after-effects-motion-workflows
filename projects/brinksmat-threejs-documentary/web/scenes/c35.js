// Gap 08 = Chunk 35 (08:30-08:45, 15 s). The gang leader's threat as kinetic type, one line at a time, one pop per word.
// Key words bring an object (banknotes, coins, safe, stopwatch); "evil" drops the lights and the full quote stacks up.
// 11.43 "Guard Robin kept swearing ... he was not delaying them": lights back on Riseley's card, "????" shaking.
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox, Walker } from "../lib/stage.js";
import { screenLabel, sizeScreenLabel, makeSafe, makeBanknotes } from "../lib/kit.js";

window.NF = 375;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.01; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 6, 18);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const labels = [];
  const addLabel = (lines, pos, tin, tout = Infinity, k = 0.042, light = false) => { const l = screenLabel(S, lines, { k, light }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout }); return l; };

  const LINES = [
    [["“WE", 1.5], ["KNOW", 1.8], ["EVERY", 2.15], ["BANKNOTE", 2.5, "notes"]],
    [["AND", 2.85], ["EVERY", 3.2], ["CURRENCY", 3.55, "coins"]],
    [["INSIDE", 4.05], ["THE", 4.4], ["SAFES,", 4.7, "safe"]],
    [["AND", 5.1], ["WE", 5.35], ["KNOW", 5.55], ["YOU'RE", 5.85], ["TRAINED", 6.2]],
    [["TO", 6.5], ["DELAY", 6.75, "watch"], ["US.", 7.1]],
    [["SO", 7.45], ["COOPERATE", 7.7], ["WITH", 8.25], ["US", 8.5]],
    [["OR", 8.75], ["YOU'LL", 9.05], ["SEE", 9.5], ["NOTHING", 9.7]],
    [["BUT", 10.0], ["EVIL.”", 10.35, "evil"]],
  ];
  const KEY = new Set(["BANKNOTE", "CURRENCY", "SAFES,", "DELAY", "COOPERATE", "EVIL.”"]);
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.4 });
  const greyMat = new THREE.MeshStandardMaterial({ color: 0x8a8a90, roughness: 0.5 });
  const CY = 0.8, MAXW = 1.25;
  const lines = [];
  for (const L of LINES) {
    const g = new THREE.Group(); sc.add(g);
    const inner = new THREE.Group(); g.add(inner);
    let x = 0; const ws = [];
    for (const [w, tw, obj] of L) {
      const big = KEY.has(w);
      const m = await S.text3d(w, { size: big ? 0.13 : 0.095, depth: 0.025, mat: big ? greyMat : blackMat });
      const wg = new THREE.Group(); wg.position.set(x, 0, 0); wg.add(m); inner.add(wg);
      ws.push({ wg, m, t: tw, obj });
      x += m.userData.width + 0.04;
    }
    const width = x - 0.04, k = Math.min(1, MAXW / width);
    inner.position.x = -width / 2; g.scale.setScalar(k);
    lines.push({ g, inner, ws, k, width, t0: L[0][1] });
  }
  const notes = makeBanknotes(0.7); sc.add(notes);
  const coins = new THREE.Group(); sc.add(coins);
  const coinMat = new THREE.MeshPhysicalMaterial({ color: 0xd4c29a, metalness: 1, roughness: 0.25 });
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.007, 40), i % 2 ? MAT.chrome() : coinMat); c.position.set((i % 4) * 0.045 - 0.07, Math.floor(i / 4) * 0.009, (i % 3) * 0.015); c.rotation.set(0.5 + i * 0.3, i, 0.2 * i); c.castShadow = true; coins.add(c); }
  const safe = makeSafe(0.17); sc.add(safe);
  const watch = new THREE.Group(); sc.add(watch);
  { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.016, 48), MAT.chrome()); body.rotation.x = Math.PI / 2; watch.add(body);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.049, 48), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.5 })); face.position.z = 0.0085; watch.add(face);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.04, 0.002), MAT.gloss()); hand.position.set(0, 0.017, 0.01); const hp = new THREE.Group(); hp.add(hand); watch.add(hp); watch.userData.hand = hp;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.016, 16), MAT.chrome()); crown.position.y = 0.062; watch.add(crown); watch.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
  const OBJ = { notes, coins, safe, watch };

  const leonard = await S.load("/assets/chars/leonard.glb");
  const leader = new Walker(S, leonard, { path: [[0, -0.5, 0.2]], face: [[0, 0.45]] });
  leader.root.scale.setScalar(0.55);
  const cardTex = canvasTex(600, 840, (c) => {
    c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 600, 840); c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = "#f6f6f4"; c.font = "700 40px Montserrat"; c.fillText("BRINK'S-MAT · UNIT 7", 40, 70);
    c.fillStyle = "#d8d8dc"; c.fillRect(40, 140, 520, 330); c.fillStyle = "#1a1a1d"; c.beginPath(); c.ellipse(300, 260, 66, 78, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(170, 470); c.quadraticCurveTo(180, 360, 300, 352); c.quadraticCurveTo(420, 360, 430, 470); c.closePath(); c.fill();
    c.fillStyle = "#0a0a0c"; c.font = "700 50px Montserrat"; c.fillText("ROBIN RISELEY", 40, 545); c.fillStyle = "#6a6a70"; c.font = "600 34px Montserrat"; c.fillText("GUARD", 40, 595);
    c.fillStyle = "#8a8a90"; c.font = "700 28px Montserrat"; c.fillText("SAFE CODES", 40, 690); c.fillStyle = "#0a0a0c"; c.font = "700 64px Montserrat"; c.fillText("? ? ? ?", 40, 775);
  });
  const card = new THREE.Group(); card.position.set(0.0, 0.0, 0.35); sc.add(card);
  const cBody = new THREE.Mesh(roundedBox(0.2, 0.28, 0.006, 0.01), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.8 })); cBody.position.y = 0.16; cBody.castShadow = true; card.add(cBody);
  const cFace = new THREE.Mesh(new THREE.PlaneGeometry(0.194, 0.272), new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.8 })); cFace.position.set(0, 0.16, 0.0035); card.add(cFace);

  addLabel(["THE GANG LEADER"], new THREE.Vector3(-0.5, 1.06, 0.2), 0.35, 1.4, 0.045);
  addLabel(["HE SWORE HE WASN'T STALLING"], new THREE.Vector3(0.0, 0.335, 0.35), 12.2, 15.5, 0.045, true);

  const CAM = [
    [0.0, [-0.35, 0.85, 1.9, -0.45, 0.62, 0.2]],
    [1.35, [0.05, 0.86, 1.85, 0.0, 0.8, 0.0]],
    [10.2, [-0.05, 0.84, 1.55, 0.0, 0.8, 0.0]],
    [10.7, [0.0, 0.9, 2.6, 0.0, 0.88, 0.0]],
    [11.15, [0.0, 0.9, 2.65, 0.0, 0.88, 0.0]],
    [11.8, [0.05, 0.32, 1.3, 0.0, 0.2, 0.35]],
    [15.0, [-0.03, 0.3, 1.15, 0.0, 0.2, 0.35]],
  ];
  const keyBase = S.key.intensity, hemi = S.scene.children.find((o) => o.isHemisphereLight), hemiBase = hemi.intensity, envBase = S.scene.environmentIntensity;
  const STACK = 10.45;

  S.onFrame((t) => {
    const c = spline(CAM, t);
    const drift = Math.sin(t * 0.7) * 0.03;
    S.camera.position.set(c[0] + drift, c[1], c[2]); S.camera.lookAt(c[3] + drift * 0.6, c[4], c[5]); S.camera.updateMatrixWorld();
    S.key.target.position.set(c[3], 0, c[5]); S.key.position.set(c[3] - 1.1, 2.3, c[5] + 1.8);
    Object.assign(S.key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.01, far: 8 }); S.key.shadow.camera.updateProjectionMatrix();

    leader.update(t); leader.root.visible = t < 1.9;
    const stack = ease.inOut(clamp((t - STACK) / 0.5));
    lines.forEach((L, li) => {
      const next = li + 1 < lines.length ? lines[li + 1].t0 : Infinity;
      const after = li + 2 < lines.length ? lines[li + 2].t0 : Infinity;
      const up = ease.inOut(clamp((t - next + 0.06) / 0.3));
      const gone = ease.inOut(clamp((t - after + 0.06) / 0.25));
      let y = CY + up * 0.24, s = L.k * (1 - 0.45 * up) * (1 - gone);
      const sy = 0.88 + (lines.length / 2 - li - 0.5) * 0.115, ss = Math.min(0.5, (1.25 / L.width) * 0.62);
      y = y * (1 - stack) + sy * stack; s = s * (1 - stack) + ss * stack;
      L.g.position.set(0, y, 0); L.g.scale.setScalar(Math.max(0.0001, s));
      L.g.visible = t > L.t0 - 0.06 && s > 0.003 && t < 11.05;
      L.ws.forEach((w) => {
        const p = popScale(t, w.t - 0.04, Infinity, 0.38); w.wg.scale.setScalar(p); w.wg.rotation.x = -0.5 * (1 - Math.min(1, p));
        w.wg.position.y = 0.02 * Math.max(0, Math.sin(clamp((t - w.t) / 0.3) * Math.PI));
        w.m.userData.decor = !(up < 0.05 && t > w.t + 0.1 && stack === 0) && !(t > 10.85 && t < 11.0);
        if (w.obj && OBJ[w.obj]) {
          const o = OBJ[w.obj]; const k = popScale(t, w.t + 0.05, after - 0.1, 0.4) * (1 - stack) * (1 - 0.45 * up);
          // park to the right of the line, vertically centred on it (never over the words)
          const sl = L.g.scale.x, rightEnd = (L.width / 2) * sl;
          const H = { notes: 0.15, coins: 0.03, safe: 0.19, watch: 0.0 }[w.obj];
          o.position.set(rightEnd + 0.12 * (1 - 0.45 * up), y + (0.045 - H / 2) * (1 - 0.45 * up), 0.06 + Math.sin(t * 2) * 0.005);
          o.scale.setScalar(Math.max(0.0001, k)); o.visible = k > 0.002;
        }
      });
    });
    notes.rotation.y = t * 0.8; coins.rotation.y = t * 1.2; safe.rotation.y = Math.sin(t) * 0.35; watch.userData.hand.rotation.z = -t * 6;
    const dark = kf([[10.35, 0], [10.6, 1, "out"], [11.25, 1], [11.6, 0]], t);
    S.key.intensity = keyBase * (1 - 0.85 * dark); hemi.intensity = hemiBase * (1 - 0.88 * dark); S.scene.environmentIntensity = envBase * (1 - 0.8 * dark);
    S.scene.background.setRGB(0.91 * (1 - 0.78 * dark), 0.91 * (1 - 0.78 * dark), 0.92 * (1 - 0.78 * dark));
    card.scale.setScalar(popScale(t, 11.2, Infinity, 0.5)); card.visible = t > 11.15;
    card.rotation.z = t > 12.4 ? Math.sin(t * 38) * 0.03 * Math.max(0, Math.sin((t - 12.4) * 2.2)) : 0;
    for (const { l, tin, tout } of labels) { const s = popScale(t, tin, tout, 0.4); l.visible = s > 0.002; sizeScreenLabel(l, s); }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
