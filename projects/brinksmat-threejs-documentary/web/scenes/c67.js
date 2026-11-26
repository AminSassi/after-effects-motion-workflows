// Gap 13 part 5 = Chunks 67-70 (16:30-17:30, 60 s).
// 0.81 "yet no alarm went off during the robbery" silent bell | 4.83 "Could he have disabled it?" switch
// 6.47 "under suspicion, but he kept denying it" | 10.33 "all the guards were injured ... terror and shock" | 17.77 "even more confusing"
// 20.95 "Let's take a quick break" Verion logo | 22.55 "...exhausted me the most ... research and writing" papers stack
// 30.61 "If you're enjoying the story so far, subscribe to Verion and turn on the bell" | 36.89 "a new case every week"
// 38.75 "Now, back to the story" | 41.07 "News of the operation quickly spread" newspapers | 47.29 "front-page headlines ... around the world"
// 52.53 "Investigations continued ... couldn't reach anything new" | 57.99 "no clue or lead pointing them to the gold or the gang"
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox } from "../lib/stage.js";
import { makeGoldBar, dynLabel, pinScreen, loadTex, drawPortrait, loadPortraits } from "../lib/kit.js";

window.NF = 1500;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function idCard(name, role) {
  return canvasTex(600, 840, (c) => {
    c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 600, 840); c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 600, 110); c.fillStyle = "#f6f6f4"; c.font = "700 40px Montserrat"; c.fillText("BRINK'S-MAT · UNIT 7", 40, 70);
    c.fillStyle = "#d8d8dc"; c.fillRect(40, 140, 520, 330); c.fillStyle = "#1a1a1d"; c.beginPath(); c.ellipse(300, 260, 66, 78, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(170, 470); c.quadraticCurveTo(180, 360, 300, 352); c.quadraticCurveTo(420, 360, 430, 470); c.closePath(); c.fill();
    drawPortrait(c, name); c.fillStyle = "#0a0a0c"; c.font = "700 46px Montserrat"; c.fillText(name, 40, 545); c.fillStyle = "#8a8a90"; c.font = "600 34px Montserrat"; c.fillText(role, 40, 595);
  });
}

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  await document.fonts.load("700 40px Georgia");
  await loadPortraits();
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.02; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 12, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const heads = [];
  const head = (txt, tin, tout, light = false, y = 0.66, k = 0.072) => { const d = dynLabel(S, { k, light }); d.set(txt); heads.push({ d, tin, tout, y }); return d; };
  const standCard = (tex, x, z, w = 0.4) => { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); m.position.y = w * 0.7 + 0.03; m.castShadow = true; g.add(m); const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.03, 0.1), MAT.gloss()); base.position.y = 0.015; g.add(base); g.userData.face = m; return g; };

  // ---------- A: no alarm / denial / trauma ----------
  const panel = new THREE.Group(); panel.position.set(-0.9, 0, -0.3); sc.add(panel);
  const pbox = new THREE.Mesh(roundedBox(0.7, 0.9, 0.12, 0.04), MAT.charcoal()); pbox.position.y = 1.0; pbox.castShadow = true; panel.add(pbox);
  const pTex = canvasTex(256, 64, (c) => { c.fillStyle = "#f4f4f6"; c.font = "700 40px Montserrat"; c.textAlign = "center"; c.fillText("ALARM", 128, 46); });
  const pLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.1), new THREE.MeshBasicMaterial({ map: pTex, transparent: true, toneMapped: false })); pLabel.position.set(0, 1.33, 0.065); panel.add(pLabel);
  const leds = [0, 1, 2, 3].map((i) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: 0xf4f4f6, toneMapped: false })); l.position.set(-0.18 + i * 0.12, 1.18, 0.065); panel.add(l); return l; });
  const sw = new THREE.Group(); sw.position.set(0, 0.85, 0.07); panel.add(sw);
  const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.02), MAT.chrome()); sw.add(swPlate);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.05), MAT.gloss()); lever.position.set(0, 0.04, 0.03); sw.add(lever);
  const bell = new THREE.Group(); bell.position.set(-0.05, 1.2, -0.3); sc.add(bell);
  { const d = new THREE.Mesh(new THREE.SphereGeometry(0.22, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), MAT.chrome()); d.material.side = THREE.DoubleSide; d.rotation.x = Math.PI / 2; bell.add(d); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 40), MAT.gloss()); base.rotation.x = Math.PI / 2; base.position.z = -0.02; bell.add(base); bell.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
  const muteBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.03), MAT.gloss()); muteBar.rotation.z = 0.78; muteBar.position.set(-0.05, 1.2, -0.05); sc.add(muteBar);
  const scouse = standCard(idCard("MICHAEL SCOUSE", "SUPERVISOR"), 0.0, 0.6, 0.55);
  const GN = [["ROBIN RISELEY", "GUARD"], ["RICHARD HOLLIDAY", "GUARD"], ["PETER BENTLEY", "GUARD"], ["RON CLARKE", "GUARD"]];
  const guards = GN.map(([n, r], i) => standCard(idCard(n, r), (i - 1.5) * 0.55, 1.5, 0.42));
  const qTex = canvasTex(256, 256, (c) => { c.fillStyle = "#0a0a0c"; c.font = "700 220px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 128, 140); });
  const qs = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: qTex, toneMapped: false, transparent: true, depthWrite: false, depthTest: false })); s.scale.setScalar(0.0001); S.overlay.add(s); qs.push(s); }

  // ---------- B: break + subscribe ----------
  const BX = 10;
  const logoTex = await loadTex("/assets/prints/verion_logo.png");
  const coin = new THREE.Group(); coin.position.set(BX, 1.0, 0); sc.add(coin);
  const cFace = new THREE.Mesh(new THREE.CircleGeometry(0.5, 96), new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.5 })); cFace.position.z = 0.031; coin.add(cFace);
  const cRim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 96, 1, true), MAT.chrome()); cRim.rotation.x = Math.PI / 2; coin.add(cRim);
  const cBack = new THREE.Mesh(new THREE.CircleGeometry(0.52, 96), MAT.gloss()); cBack.position.z = -0.03; cBack.rotation.y = Math.PI; coin.add(cBack);
  coin.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const papers = []; for (let i = 0; i < 18; i++) { const tex = canvasTex(300, 400, (c) => { c.fillStyle = "#f6f6f4"; c.fillRect(0, 0, 300, 400); c.fillStyle = "#9a9aa0"; for (let k = 0; k < 11; k++) c.fillRect(24, 30 + k * 32, 160 + ((k * 47 + i * 29) % 90), 9); }); const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.006, 0.56), [new THREE.MeshStandardMaterial({ color: 0xeeeeec }), new THREE.MeshStandardMaterial({ color: 0xeeeeec }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: 0xeeeeec }), new THREE.MeshStandardMaterial({ color: 0xeeeeec }), new THREE.MeshStandardMaterial({ color: 0xeeeeec })]); m.castShadow = true; m.receiveShadow = true; sc.add(m); papers.push(m); }
  const subBtn = new THREE.Group(); subBtn.position.set(BX, 0.0, 0.9); sc.add(subBtn);
  const btnTex = canvasTex(1024, 256, (c) => { c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, 1024, 256); c.fillStyle = "#f4f4f6"; c.font = "700 120px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SUBSCRIBE", 512, 136); });
  const btnBody = new THREE.Mesh(roundedBox(1.1, 0.28, 0.12, 0.1), MAT.gloss()); btnBody.position.y = 0.5; btnBody.castShadow = true; subBtn.add(btnBody);
  const btnFace = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), new THREE.MeshBasicMaterial({ map: btnTex, toneMapped: false })); btnFace.position.set(0, 0.5, 0.062); subBtn.add(btnFace);
  const bell2 = bell.clone(); bell2.position.set(BX + 0.0, 1.05, 0.9); bell2.scale.setScalar(0.9); sc.add(bell2);

  // ---------- C: newspapers ----------
  const CX = 20;
  const MAST = ["THE DAILY NEWS", "LE JOURNAL", "DIE ZEITUNG", "EL DIARIO", "THE EVENING STAR", "THE TIMES OF THE WORLD"];
  const HEAD = ["£26M GOLD RAID", "HOLD-UP DU SIÈCLE", "GOLDRAUB IN LONDON", "ROBO DEL SIGLO", "3 TONS OF GOLD GONE", "HEATHROW GOLD HEIST"];
  const papersC = MAST.map((m, i) => {
    const tex = canvasTex(820, 1100, (c) => {
      c.fillStyle = "#f2f1ec"; c.fillRect(0, 0, 820, 1100); c.fillStyle = "#0a0a0c"; c.font = "700 74px Georgia"; c.textAlign = "center"; c.fillText(m, 410, 110);
      c.fillRect(40, 140, 740, 6); c.font = "600 26px Montserrat"; c.fillText("SATURDAY 26 NOVEMBER 1983", 410, 185); c.fillRect(40, 205, 740, 3);
      c.font = "700 88px Montserrat"; let fz = 88; while (c.measureText(HEAD[i]).width > 740) { fz -= 4; c.font = `700 ${fz}px Montserrat`; } c.fillText(HEAD[i], 410, 320);
      c.fillStyle = "#c9c9ce"; c.fillRect(60, 370, 420, 330); c.fillStyle = "#9a9aa0"; for (let k = 0; k < 18; k++) c.fillRect(510, 380 + k * 18, 250, 7); for (let k = 0; k < 20; k++) c.fillRect(60, 740 + k * 17, 700 - ((k * 37) % 120), 7);
      c.fillStyle = "#8a8a90"; c.font = "600 22px Montserrat"; c.fillText("ILLUSTRATION", 410, 1080);
    });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.83), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide })); p.castShadow = true; sc.add(p); return p;
  });
  const goldQ = makeGoldBar(3.2); goldQ.position.set(CX + 3.3, 0, 0.25); sc.add(goldQ);
  const gangQ = standCard(canvasTex(600, 840, (c) => { c.fillStyle = "#16161a"; c.fillRect(0, 0, 600, 840); c.fillStyle = "#f6f6f4"; c.font = "700 300px Montserrat"; c.textAlign = "center"; c.fillText("?", 300, 520); c.font = "700 46px Montserrat"; c.fillText("THE GANG", 300, 720); }), CX + 4.4, 0.0, 0.5);

  head("NO ALARM WENT OFF", 0.85, 4.7, true, 0.62, 0.07);
  head("COULD HE HAVE DISABLED IT?", 4.85, 6.3, false, -0.72);
  head("HE KEPT DENYING IT", 6.5, 10.2, true);
  head("ALL THE GUARDS WERE HURT AND IN SHOCK", 10.35, 17.6);
  head("EVEN MORE CONFUSING", 17.8, 20.8, true);
  head("A QUICK BREAK", 20.95, 22.4, false);
  head("SUBSCRIBE TO VERION · TURN ON THE BELL", 30.65, 36.7, true, 0.66, 0.062);
  head("A NEW CASE EVERY WEEK", 36.9, 38.6);
  head("BACK TO THE STORY", 38.75, 40.9, true);
  head("THE NEWS SPREAD FAST", 41.1, 47.1);
  head("FRONT PAGES AROUND THE WORLD", 47.3, 52.3, true);
  head("NOTHING NEW FOR DAYS", 52.55, 57.8);
  head("NO LEAD TO THE GOLD — OR THE GANG", 58.0, 61, true);

  const CA = [[0.0, [0.6, 1.5, 2.8, -0.5, 1.1, -0.3]], [2.4, [-1.4, 1.35, 2.2, -0.5, 1.12, -0.3]], [4.83, [-0.75, 0.95, 0.75, -0.9, 0.86, -0.2]], [6.47, [0.9, 0.95, 2.4, 0.0, 0.5, 0.6]], [8.6, [-0.8, 0.8, 2.1, 0.0, 0.45, 0.6]], [10.33, [0.0, 1.0, 3.2, 0.0, 0.35, 1.4]], [12.5, [-1.1, 0.75, 2.8, -0.55, 0.35, 1.5]], [14.5, [1.1, 0.75, 2.8, 0.55, 0.35, 1.5]], [17.77, [0.2, 1.7, 4.0, 0.0, 0.5, 1.3]], [20.95, [-0.6, 2.0, 4.2, 0.0, 0.5, 1.2]]];
  const CB = [[20.95, [BX + 0.6, 1.15, 2.4, BX, 1.0, 0.0]], [22.55, [BX - 0.5, 1.05, 1.9, BX, 0.95, 0.0]], [24.2, [BX + 1.3, 1.1, 1.4, BX + 0.9, 0.05, 0.2]], [28.5, [BX + 0.6, 0.6, 0.95, BX + 0.9, 0.08, 0.2]], [30.61, [BX + 0.4, 1.0, 2.9, BX, 0.75, 0.9]], [33.0, [BX - 0.3, 0.75, 2.2, BX, 0.6, 0.9]], [36.89, [BX + 0.5, 1.1, 2.6, BX, 0.85, 0.9]], [41.07, [BX - 0.4, 1.3, 3.1, BX, 0.7, 0.4]]];
  const CC = [[41.07, [CX + 0.3, 1.7, 1.7, CX, 0.0, 0.0]], [44.0, [CX - 0.25, 1.3, 1.2, CX, 0.0, 0.0]], [47.29, [CX - 1.9, 1.1, 1.6, CX - 0.7, 0.0, 0.0]], [49.5, [CX, 0.8, 1.6, CX, 0.0, 0.0]], [52.53, [CX + 1.9, 1.0, 1.4, CX + 0.7, 0.0, -0.3]], [53.6, [CX + 2.7, 1.3, 2.6, CX + 3.6, 0.4, 0.1]], [57.0, [CX + 4.6, 1.1, 2.0, CX + 3.6, 0.4, 0.1]], [60.0, [CX + 4.2, 1.6, 3.4, CX + 3.6, 0.4, 0.1]]];
  S.cut(20.95); S.cut(41.07);

  S.onFrame((t) => {
    S._t = t; const c = spline(t < 20.95 ? CA : t < 41.07 ? CB : CC, t);
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const dist = S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5])), sz = clamp(dist * 0.9, 1, 8);
    S.key.target.position.set(c[3], 0, c[5]); S.key.position.set(c[3] - 0.45 * sz * 2, 0.95 * sz * 2, c[5] + 0.75 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();

    // no alarm: LEDs stay dark, bell is muted, switch flips on "disabled"
    leds.forEach((l, i) => l.material.color.setScalar(t < 0.85 + i * 0.15 ? 0.95 : 0.18));
    muteBar.scale.x = Math.max(0.0001, kf([[1.5, 0.0001], [1.9, 1, "out"]], t)); bell.rotation.z = t > 0.9 && t < 2.6 ? Math.sin((t - 0.9) * 26) * 0.08 * Math.exp(-(t - 0.9) * 1.4) : 0;
    lever.rotation.x = kf([[5.0, -0.5], [5.4, 0.5, "outBack"]], t); lever.position.y = 0.04 * Math.cos(lever.rotation.x) - 0.0;
    scouse.scale.setScalar(popScale(t, 6.5, Infinity, 0.45));
    scouse.rotation.y = t > 7.6 && t < 10.2 ? Math.sin((t - 7.6) * 9) * 0.25 * Math.exp(-(t - 7.6) * 0.6) : 0; // "no, no"
    guards.forEach((g, i) => { g.scale.setScalar(Math.max(0.0001, popScale(t, 10.4 + i * 0.25, Infinity, 0.4))); const hit = 12.6 + i * 0.9; const k = kf([[hit, 0], [hit + 0.25, 1, "in"]], t); g.rotation.x = -0.42 * k; g.rotation.z = (t > hit && t < hit + 0.5 ? Math.sin((t - hit) * 40) * 0.05 * (1 - (t - hit) / 0.5) : 0); });
    qs.forEach((q, i) => { const a = t * 0.8 + i * 0.63, r = 1.1 + (i % 3) * 0.2; q.position.set(Math.cos(a) * r, 0.55 + Math.sin(t * 1.3 + i) * 0.12 + (i % 2) * 0.12, 1.4 + Math.sin(a) * r * 0.5); const s = popScale(t, 17.8 + i * 0.08, 20.8, 0.35) * 0.3; q.scale.set(Math.max(0.0001, s), Math.max(0.0001, s), 1); });
    // break
    const cs = popScale(t, 21.0, 30.5, 0.6);
    coin.scale.setScalar(cs); coin.rotation.y = kf([[21.0, -Math.PI * 2], [22.0, 0, "out"]], t) + Math.sin(t * 1.2) * 0.12; coin.position.y = 1.0 + Math.sin(t * 1.6) * 0.03;
    papers.forEach((p, i) => { const k = ease.out(clamp((t - (24.1 + i * 0.28)) / 0.35)); p.position.set(BX + 0.9 + Math.sin(i * 2.3) * 0.03, 0.003 + i * 0.0065 + (1 - k) * 0.8, 0.2 + Math.cos(i * 1.7) * 0.03); p.rotation.y = Math.sin(i * 3.1) * 0.25; p.visible = k > 0; });
    subBtn.scale.setScalar(popScale(t, 30.65, 40.9, 0.5));
    btnBody.position.y = 0.5 - Math.max(0, 1 - Math.abs(t - 33.0) / 0.15) * 0.04; btnFace.position.y = btnBody.position.y;
    btnFace.material.color.setScalar(t > 33.0 ? 0.75 : 1);
    bell2.scale.setScalar(0.9 * Math.max(0.0001, popScale(t, 33.8, 40.9, 0.4))); bell2.rotation.z = t > 34.2 ? Math.sin(t * 28) * 0.25 * Math.exp(-(t - 34.2) * 1.5) : 0;
    // newspapers fly in and stack, then spread on "around the world"
    papersC.forEach((p, i) => {
      const k = ease.out(clamp((t - (41.2 + i * 0.5)) / 0.6));
      const spread = ease.inOut(clamp((t - 47.4) / 1.2));
      const sx = CX + (i - 2.5) * 0.08 * (1 - spread) + (i % 3 - 1) * 0.7 * spread, sz2 = (Math.floor(i / 3) - 0.5) * 0.9 * spread;
      p.position.set(sx, 0.004 + i * 0.002 + (1 - k) * 1.2, sz2 + (1 - k) * -0.6);
      p.rotation.set(-Math.PI / 2 + (1 - k) * 0.9, 0, (i - 2.5) * 0.08 + (1 - k) * 0.6);
      p.visible = t > 41.1 + i * 0.5;
    });
    goldQ.scale.setScalar(popScale(t, 53.0, Infinity, 0.45)); goldQ.rotation.y = t * 0.4;
    gangQ.scale.setScalar(popScale(t, 53.5, Infinity, 0.45));
    const fade = kf([[58.2, 0], [59.6, 1]], t); goldQ.material.color.setRGB(0.9 - 0.45 * fade, 0.81 - 0.36 * fade, 0.6 - 0.15 * fade);

    for (const { d, tin, tout, y } of heads) { pinScreen(d.sp, S.camera, 0, y); const s = popScale(t, tin, tout, 0.4); d.size(s); d.sp.visible = s > 0.002; }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
