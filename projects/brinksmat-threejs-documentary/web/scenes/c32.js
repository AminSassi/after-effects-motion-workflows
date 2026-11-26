// Gap 07 = Chunk 32 (07:45-08:00, 15 s). One animation per word; the camera hovers close on each card.
// 0.0 "protected" | 0.5 "keys" lock glints | 1.43 "secret" dials spin | 1.8 "codes" dots
// 2.63 "The keys" rise | 3.45 "to the safes" tilt | 4.29 "the supervisor" keys -> Scouse card (push in + hover)
// 5.85 "the secret codes" flip display | 6.4 "were with Guard" | 7.03 "Robin Riseley" -> Riseley card (push in + hover)
// 8.59 "But the problem" | 9.67 "these secret codes" | 10.93 "changed periodically" digits cycle
// 13.07 "the codes had just been" | 14.03 "changed" new code + JUST CHANGED | 14.6 "and Guard Robin" digits scramble (forgot)
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox } from "../lib/stage.js";
import { screenLabel, sizeScreenLabel, dynLabel, makeSafe, makeKey, drawPortrait, loadPortraits } from "../lib/kit.js";

window.NF = 375;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  await loadPortraits();
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.01; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 5, 16);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const labels = [];
  const addLabel = (lines, pos, tin, tout = Infinity, k = 0.042, light = false) => { const l = screenLabel(S, lines, { k, light }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout }); return l; };

  // ---------- safes ----------
  const SAFE_X = [-0.36, 0, 0.36];
  const safes = SAFE_X.map((x) => { const s = makeSafe(0.32); s.position.set(x, 0, -0.45); sc.add(s); return s; });
  const glints = safes.map((s) => { const g = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.02, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false })); g.position.set(0.07, 0.13, 0.165); s.add(g); return g; });
  const dots = safes.map((s) => { const g = new THREE.Group(); g.position.set(0, 0.42, 0); s.add(g); for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 10), MAT.gloss()); d.position.x = (k - 1.5) * 0.034; d.castShadow = true; g.add(d); } return g; });

  // ---------- keys ----------
  const keys = SAFE_X.map(() => { const k = makeKey(); k.children[0].material.roughness = 0.42; sc.add(k); return k; });

  // ---------- ID cards ----------
  const card = (x, name, role, holds) => {
    const tex = canvasTex(600, 840, (c) => {
      c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 600, 840);
      c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = "#f6f6f4"; c.font = "700 40px Montserrat"; c.fillText("BRINK'S-MAT · UNIT 7", 40, 70);
      c.fillStyle = "#d8d8dc"; c.fillRect(40, 140, 520, 330);
      c.fillStyle = "#1a1a1d"; c.beginPath(); c.ellipse(300, 260, 66, 78, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(170, 470); c.quadraticCurveTo(180, 360, 300, 352); c.quadraticCurveTo(420, 360, 430, 470); c.closePath(); c.fill();
      drawPortrait(c, name);
      c.fillStyle = "#0a0a0c"; c.font = "700 50px Montserrat"; c.fillText(name, 40, 545);
      c.fillStyle = "#6a6a70"; c.font = "600 34px Montserrat"; c.fillText(role, 40, 595);
      c.fillStyle = "#8a8a90"; c.font = "700 28px Montserrat"; c.fillText("HOLDS", 40, 690);
      c.strokeStyle = "#c9c9ce"; c.lineWidth = 3; c.beginPath(); c.moveTo(40, 760); c.lineTo(560, 760); c.stroke();
    });
    const g = new THREE.Group(); g.position.set(x, 0, 0.05); sc.add(g);
    const tilt = new THREE.Group(); g.add(tilt);
    const body = new THREE.Mesh(roundedBox(0.2, 0.28, 0.006, 0.01), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.8 })); body.position.y = 0.14; body.castShadow = true; tilt.add(body);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.194, 0.272), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); face.position.set(0, 0.14, 0.0035); tilt.add(face);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.05), MAT.gloss()); stand.position.set(0, 0.006, 0); g.add(stand);
    const holdsAt = new THREE.Vector3(x + 0.0, 0.05, 0.065); // world spot over the HOLDS line
    return { g, tilt, holdsAt, name };
  };
  const cS = card(-0.62, "MICHAEL SCOUSE", "SUPERVISOR", "KEYS");
  const cR = card(0.62, "ROBIN RISELEY", "GUARD", "CODES");
  const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 12), MAT.chrome()); peg.rotation.x = Math.PI / 2; peg.position.set(-0.745, 0.2, 0.065); sc.add(peg);
  const pegPost = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.2, 0.01), MAT.gloss()); pegPost.position.set(-0.745, 0.1, 0.05); sc.add(pegPost);
  S.cut(4.29); S.cut(8.59);

  // ---------- split-flap code display ----------
  const digitTex = {};
  for (const ch of "0123456789?") digitTex[ch] = canvasTex(256, 360, (c) => { c.fillStyle = "#16161a"; c.fillRect(0, 0, 256, 360); c.fillStyle = "#2a2a30"; c.fillRect(0, 178, 256, 4); c.fillStyle = "#f4f4f6"; c.font = "700 250px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ch, 128, 196); });
  const strip = new THREE.Group(); sc.add(strip);
  const tiles = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.position.x = (i - 1.5) * 0.058; strip.add(g);
    const box = new THREE.Mesh(roundedBox(0.05, 0.07, 0.016, 0.006), MAT.gloss()); g.add(box);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.062), new THREE.MeshBasicMaterial({ map: digitTex["0"], toneMapped: false })); face.position.z = 0.0085; g.add(face);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    tiles.push({ g, face });
  }
  const CODES = [[5.85, "4719"], [10.93, "2053"], [11.55, "8641"], [12.15, "7302"], [14.03, "3927"], [14.42, "????"]];
  const codeAt = (t) => { let c = CODES[0][1]; for (const [tt, v] of CODES) if (t >= tt) c = v; return c; };
  const lastChange = (t) => { let l = -1; for (const [tt] of CODES) if (t >= tt) l = tt; return l; };

  // ---------- labels ----------
  const topL = addLabel(["KEYS + SECRET CODES"], new THREE.Vector3(), 0.5, 2.5, 0.06, true);
  const chL = addLabel(["CHANGED PERIODICALLY"], new THREE.Vector3(), 10.95, 12.95, 0.06);
  const just = dynLabel(S, { k: 0.068, light: true }); just.set("JUST CHANGED");

  // ---------- camera (hover close on each card) ----------
  const CAM = [
    [0.0, [0.55, 0.32, 0.5, 0.1, 0.16, -0.45]], [1.43, [0.05, 0.22, 0.32, 0.0, 0.18, -0.45]], [2.63, [-0.45, 0.3, 0.45, -0.1, 0.2, -0.3]], [3.7, [-0.3, 0.3, 0.6, -0.2, 0.22, -0.15]], [4.29, [-0.2, 0.3, 0.75, -0.66, 0.15, 0.05]],
    [5.85, [-0.55, 0.32, 0.95, -0.15, 0.2, 0.0]], [6.4, [0.1, 0.3, 0.75, 0.5, 0.2, 0.05]], [8.59, [0.95, 0.28, 0.72, 0.62, 0.2, 0.05]], [8.6, [0.75, 0.38, 0.42, 0.62, 0.33, 0.1]],
    [9.67, [0.6, 0.35, 0.36, 0.62, 0.34, 0.1]], [10.93, [0.35, 0.3, 0.62, 0.62, 0.24, 0.07]], [13.07, [0.9, 0.32, 0.62, 0.62, 0.25, 0.07]], [15.0, [0.7, 0.36, 0.42, 0.62, 0.32, 0.1]],
  ];

  S.onFrame((t) => {
    const c = spline(CAM, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const tg = new THREE.Vector3(c[3], 0, c[5]);
    S.key.target.position.copy(tg); S.key.position.copy(tg).add(new THREE.Vector3(-0.45, 0.95, 0.75).multiplyScalar(1.6));
    Object.assign(S.key.shadow.camera, { left: -0.9, right: 0.9, top: 0.9, bottom: -0.9, near: 0.01, far: 5 }); S.key.shadow.camera.updateProjectionMatrix();

    // "protected": safes settle with a small bounce; "keys": glint; "secret": dials spin; "codes": dots
    safes.forEach((s, i) => {
      s.position.y = Math.max(0, Math.sin(clamp((t - i * 0.08) / 0.4) * Math.PI) * 0.015 * (t < 0.6 ? 1 : 0));
      s.userData.dial.rotation.y = kf([[1.43, 0], [2.2, 5 + i, "out"]], t);
      const gt = t - (0.5 + i * 0.08); glints[i].material.opacity = gt > 0 && gt < 0.5 ? Math.sin((gt / 0.5) * Math.PI) : 0; glints[i].scale.setScalar(1 + gt * 3);
      dots[i].children.forEach((d, k) => d.scale.setScalar(popScale(t, 1.8 + i * 0.06 + k * 0.04, 2.55, 0.3)));
    });
    // keys: rise in front of the safes, tilt toward them, then fly to Scouse's card
    keys.forEach((k, i) => {
      const rise = popScale(t, 2.63 + i * 0.07, Infinity, 0.45);
      const front = new THREE.Vector3(SAFE_X[i] * 0.8, 0.27 + Math.sin(t * 2 + i) * 0.006, -0.1);
      const dest = new THREE.Vector3(-0.745 + (i - 1) * 0.012, 0.2 - 0.03, 0.062 + i * 0.004);
      const fk = ease.inOut(clamp((t - (4.29 + i * 0.09)) / 0.6));
      const p = front.clone().lerp(dest, fk); p.y += Math.sin(fk * Math.PI) * 0.12;
      k.position.copy(p);
      const tiltT = kf([[3.45, 0], [3.8, 1, "outBack"]], t) * (1 - fk);
      { const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, -0.5 * tiltT + Math.sin(t * 1.5 + i) * 0.05)); const sw = fk >= 1 ? Math.sin((t - 5.2) * 7 + i) * 0.12 * Math.exp(-Math.max(0, t - 5.2) * 2.5) : 0;
        const qb = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2 + sw).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)); k.quaternion.copy(qa.slerp(qb, fk)); }
      k.scale.setScalar(2.2 * rise * (1 - 0.62 * fk));
    });
    // cards: pop in, nod forward when their holder is named
    cS.g.scale.setScalar(popScale(t, 3.9, Infinity, 0.5)); cR.g.scale.setScalar(popScale(t, 5.0, Infinity, 0.5));
    cS.tilt.rotation.x = -0.12 * Math.sin(clamp((t - 4.4) / 0.5) * Math.PI);
    cR.tilt.rotation.x = -0.12 * Math.sin(clamp((t - 7.1) / 0.5) * Math.PI) - 0.15 * kf([[14.6, 0], [15.0, 1, "out"]], t);
    // code strip: appears digit by digit, flies to Riseley's card, digits cycle, scramble at the end
    const sp = kf([[6.4, 0], [7.15, 1, "inOut"]], t);
    const a = new THREE.Vector3(0.28, 0.26, -0.05), b = new THREE.Vector3(0.62, 0.345, 0.1);
    strip.position.copy(a).lerp(b, sp); strip.position.y += Math.sin(sp * Math.PI) * 0.06 + Math.sin(t * 1.7) * 0.004;
    strip.rotation.set(-0.1, -0.15 * (1 - sp), 0);
    strip.position.x += t > 8.9 && t < 9.4 ? Math.sin(t * 60) * 0.002 : 0; // "the problem"
    const code = codeAt(t), lc = lastChange(t);
    tiles.forEach(({ g, face }, i) => {
      g.scale.setScalar(popScale(t, 5.85 + i * 0.08, Infinity, 0.35));
      const fl = clamp((t - lc - i * 0.05) / 0.28);
      g.rotation.x = lc > 6 && fl < 1 ? -fl * Math.PI * 2 : 0;
      face.material.map = digitTex[fl < 0.5 && lc > 6 ? (codeAt(lc - 0.01)[i] || "0") : code[i]];
      face.material.color.setScalar(t > 9.67 && t < 10.9 ? 1.0 : 0.92);
    });
    { const th = Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)); const NDC = (x, y) => S.camera.localToWorld(new THREE.Vector3(x * th * S.camera.aspect, y * th, -1)); topL.position.copy(NDC(0, 0.68)); chL.position.copy(NDC(-0.5, 0.5)); just.sp.position.copy(NDC(-0.62, 0.72)); }
    const js = popScale(t, 14.1, 14.65, 0.35); just.size(js); just.sp.visible = js > 0.002;

    for (const { l, tin, tout } of labels) { const s = popScale(t, tin, tout, 0.4); l.visible = s > 0.002; sizeScreenLabel(l, s); }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
