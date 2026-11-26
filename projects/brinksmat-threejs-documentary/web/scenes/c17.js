// Gap 04 v2 = Chunks 17-20 (04:00-05:00, 60 s). Rebuilt after owner note: pointer went through flipping cards; camera too static;
// wants the camera to follow the events + the text being written; an event on every word; match cut in.
// IN  matches the AI shot before: high angle over a table (there: guards seated, leader standing) -> here: the gang's dossier table.
// 0.09 "lived and the names" files dealt onto the table | 1.33 "of their families" the files square up, camera descends
// 2.81 "He would point to" pointer comes in (never touches a card: waits beside a flipping card, rides high over the row)
// 3.59 "one guard, call him" card 1 flips | 4.85 "by his full name" ROBIN RISELEY types on (camera follows the caret)
// 6.13 "and tell him the" pointer taps | 6.95 "street where he lived" street types (redacted) | 8.89 "his wife" wife line + a ring drops
// 9.79 "point to the second" pointer arcs to card 2 | 10.57 flips, fields type | 13.07 "even naming his father" father line + portrait drops
// 14.53-16.47 "Like that... one by one" cards 3-5 flip in rhythm, camera dollies the row | 17.73-19.73 "knew where their families lived"
// threads run to five houses | 20.53 "threatening method" the leader's shadow sweeps the table | 25.77 "wrong move" pointer slams the table,
// every file jumps | 26.75 "came prepared" binder slides in | 29.97-32.95 threads: files -> binder -> Unit 7 -> gold
// 35.17-42.8 guard quote types word by word, camera follows | 43.83-47.13 timeline Fri evening -> Sat 06:30 | 48.45-53.45 stopwatch races,
// "HOW DID THEY KNOW?" | 55.13 "a confusing thing" crane up over all the evidence | 57.33 "hands behind their backs" reconstruction print
import { land, Stage, THREE, kf, popScale, ease, clamp, MAT, roundedBox } from "../lib/stage.js";
import { printPlane, screenLabel, sizeScreenLabel, makeGoldBar, makeRingJewel, dynLabel } from "../lib/kit.js";

window.NF = 1500;
const A = "/assets/polyhaven/";
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, c);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, x }; return t;
}

export default async function () {
  for (const w of ["SemiBold", "Bold"]) { const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" }); document.fonts.add(await ff.load()); }
  await document.fonts.load("700 40px 'Courier New'");
  const S = new Stage();
  const sc = S.scene;
  sc.fog = new THREE.Fog(0xe8e8eb, 6, 22);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), S.wallMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const labels = [];
  const addLabel = (lines, pos, tin, tout = Infinity, k = 0.042, light = false) => { const l = screenLabel(S, lines, { k, light }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout }); return l; };

  // ---------------- guard files ----------------
  const CW = 0.17, CH = 0.24, CX = [-0.5, -0.25, 0, 0.25, 0.5];
  const FIELDS = ["FULL NAME", "STREET", "WIFE", "FATHER"];
  const FY = [430, 500, 570, 640];
  const NAMES = ["ROBIN RISELEY", "RICHARD HOLLIDAY", "PETER BENTLEY", "RON CLARK", "MICHAEL SCOUSE"];
  // what gets typed (redaction blocks '#' = known to them, unknown to us — never invented), and when
  const TYPE = [
    [[NAMES[0], 4.85, 1.0], ["## ######## ROAD", 6.95, 0.95], ["##### ########", 8.89, 0.75], null],
    [[NAMES[1], 10.57, 0.75], ["### ###### AVENUE", 11.3, 0.6], ["#### ########", 11.9, 0.55], ["##### " + "HOLLIDAY", 13.07, 0.8]],
    [[NAMES[2], 14.75, 0.35], ["## ###### STREET", 15.1, 0.25], ["###### #######", 15.35, 0.2], ["##### BENTLEY", 15.55, 0.2]],
    [[NAMES[3], 15.7, 0.35], ["### ##### LANE", 16.05, 0.25], ["#### #####", 16.3, 0.2], ["##### CLARK", 16.5, 0.2]],
    [[NAMES[4], 16.6, 0.35], ["## ####### CLOSE", 16.95, 0.25], ["###### ######", 17.2, 0.2], ["##### SCOUSE", 17.4, 0.2]],
  ];
  const FLIP = [3.59, 10.2, 14.5, 15.45, 16.35];
  const DEAL = [0.1, 0.28, 0.46, 0.64, 0.82];
  const backTex = canvasTex(512, 720, (x) => { x.fillStyle = "#26262a"; x.fillRect(0, 0, 512, 720); x.strokeStyle = "#5a5a60"; x.lineWidth = 6; x.strokeRect(24, 24, 464, 672); x.fillStyle = "#77777d"; x.font = "700 40px Montserrat"; x.textAlign = "center"; x.fillText("FILE", 256, 372); });
  const cards = [];
  const drawCard = (i, t) => {
    const c = cards[i]; const { x } = c.tex.userData;
    x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 512, 720);
    x.fillStyle = "#0a0a0c"; x.font = "700 40px Montserrat"; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fillText(`GUARD ${i + 1}`, 40, 66);
    x.fillStyle = "#8a8a90"; x.font = "600 22px Montserrat"; x.fillText("BRINK'S-MAT · UNIT 7", 40, 98);
    x.fillStyle = "#d8d8dc"; x.fillRect(40, 120, 432, 250);
    x.fillStyle = "#1a1a1d"; x.beginPath(); x.ellipse(256, 210, 52, 62, 0, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.moveTo(150, 370); x.quadraticCurveTo(160, 285, 256, 280); x.quadraticCurveTo(352, 285, 362, 370); x.closePath(); x.fill();
    let caret = null;
    FIELDS.forEach((f, k) => {
      x.fillStyle = "#6a6a70"; x.font = "700 24px Montserrat"; x.fillText(f, 40, FY[k] + 8);
      x.strokeStyle = "#c9c9ce"; x.lineWidth = 2; x.beginPath(); x.moveTo(200, FY[k] + 18); x.lineTo(472, FY[k] + 18); x.stroke();
      const ty = TYPE[i][k]; if (!ty) return;
      const [txt, t0, dur] = ty; const n = clamp((t - t0) / dur) * txt.length; const shown = Math.floor(n);
      x.font = "700 26px 'Courier New'"; x.fillStyle = "#0a0a0c";
      let px = 204; const cw = x.measureText("M").width * 0.92;
      for (let j = 0; j < shown; j++) { const ch = txt[j]; if (ch === "#") x.fillRect(px + 1, FY[k] - 8, cw - 2, 20); else if (ch !== " ") x.fillText(ch, px, FY[k] + 10); px += cw; }
      if (t >= t0 && n < txt.length) { caret = { px, py: FY[k] + 2 }; if (Math.floor(t * 8) % 2 === 0) x.fillRect(px, FY[k] - 10, 3, 24); }
    });
    c.caret = caret; c.tex.needsUpdate = true;
  };
  for (let i = 0; i < 5; i++) {
    const tex = canvasTex(512, 720, () => {});
    const g = new THREE.Group(); g.position.set(CX[i], 0, 0); sc.add(g);
    const flip = new THREE.Group(); g.add(flip);
    const body = new THREE.Mesh(roundedBox(CW, CH, 0.004, 0.006), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.85 })); body.rotation.x = -Math.PI / 2; body.castShadow = true; body.receiveShadow = true; flip.add(body);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(CW * 0.97, CH * 0.97), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })); face.rotation.x = -Math.PI / 2; face.position.y = 0.0026; flip.add(face);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(CW * 0.97, CH * 0.97), new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.6 })); back.rotation.x = Math.PI / 2; back.position.y = -0.0026; flip.add(back);
    cards.push({ g, flip, tex, caret: null, last: "" });
  }
  // canvas px -> world point on a face-up card i
  const cardPt = (i, px, py) => new THREE.Vector3(CX[i] - CW / 2 + (px / 512) * CW * 0.97 + CW * 0.015, 0.006, -CH / 2 + (py / 720) * CH * 0.97 + CH * 0.015);
  const fieldPt = (i, k) => cardPt(i, 150, FY[k] - 4);   // the pointer tip rests on the field label, left of the typed text
  // ring (wife, card 1) and portrait (father, card 2)
  const ring = makeRingJewel(0.12); ring.position.copy(cardPt(0, 440, FY[2] - 30)); ring.rotation.x = -Math.PI / 2 + 0.25; sc.add(ring);
  const portTex = canvasTex(256, 320, (x) => { x.fillStyle = "#ede6d8"; x.fillRect(0, 0, 256, 320); x.fillStyle = "#c8c0b0"; x.fillRect(16, 16, 224, 260); x.fillStyle = "#4a4640"; x.beginPath(); x.ellipse(128, 120, 40, 48, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(50, 276); x.quadraticCurveTo(58, 200, 128, 194); x.quadraticCurveTo(198, 200, 206, 276); x.closePath(); x.fill(); });
  const portrait = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.002, 0.0625), [0, 0, new THREE.MeshStandardMaterial({ map: portTex, roughness: 0.7 }), 0, 0, 0].map((m) => m || new THREE.MeshStandardMaterial({ color: 0xede6d8 })));
  portrait.position.copy(cardPt(1, 430, FY[3] - 10)).add(new THREE.Vector3(0, 0.002, 0)); portrait.rotation.y = -0.15; portrait.castShadow = true; sc.add(portrait);

  // ---------------- pointer (chrome rod, black tip) — rod always rises steeply away from the tip ----------------
  const pointer = new THREE.Group(); sc.add(pointer);
  const RODL = 0.5, RODDIR = new THREE.Vector3(-0.5, 0.6, -0.62).normalize();   // rod rises away to the back-left: never over the text being typed
  const rodG = new THREE.CylinderGeometry(0.004, 0.006, RODL, 16); rodG.translate(0, RODL / 2, 0);
  const rod = new THREE.Mesh(rodG, MAT.chrome()); rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), RODDIR); pointer.add(rod);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), MAT.gloss()); pointer.add(tip);
  pointer.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.noSolid = true; } });
  const TOP = 0.021;     // tip centre above a face-up card (tap brings the 9 mm tip down to touch, not sink)
  const BES = (i) => new THREE.Vector3(CX[i] - 0.14, 0.05, -0.03);  // waiting beside card i (outside its flip arc)
  const HIGH = (x) => new THREE.Vector3(x, 0.2, 0.02);             // riding high over the row
  const tapY = (t0) => (t) => Math.max(0, 1 - Math.abs(t - t0) / 0.12) * 0.0065;
  const PK = [   // [t, point]
    [2.81, new THREE.Vector3(-0.95, 0.24, -0.25)], [3.45, BES(0)], [4.2, BES(0)], [4.6, fieldPt(0, 0).add(new THREE.Vector3(0.0, TOP, 0))],
    [6.13, fieldPt(0, 0).add(new THREE.Vector3(0.0, TOP, 0))], [6.6, fieldPt(0, 1).add(new THREE.Vector3(0, TOP, 0))], [8.4, fieldPt(0, 1).add(new THREE.Vector3(0, TOP, 0))],
    [8.8, fieldPt(0, 2).add(new THREE.Vector3(0, TOP, 0))], [9.6, fieldPt(0, 2).add(new THREE.Vector3(0, TOP, 0))], [9.8, HIGH(CX[0] + 0.05)], [10.05, BES(1)], [10.8, BES(1)],
    [11.0, fieldPt(1, 0).add(new THREE.Vector3(0, TOP, 0))], [12.75, fieldPt(1, 2).add(new THREE.Vector3(0, TOP, 0))], [13.0, fieldPt(1, 3).add(new THREE.Vector3(0, TOP, 0))],
    [14.2, fieldPt(1, 3).add(new THREE.Vector3(0, TOP, 0))], [14.45, HIGH(CX[1] + 0.1)], [16.9, HIGH(CX[4] + 0.1)], [17.5, new THREE.Vector3(0.95, 0.35, -0.3)],
    [25.3, new THREE.Vector3(0.6, 0.35, -0.2)], [25.62, new THREE.Vector3(0.125, 0.18, 0.17)], [25.77, new THREE.Vector3(0.125, 0.011, 0.17)], [25.95, new THREE.Vector3(0.125, 0.05, 0.17)], [26.5, new THREE.Vector3(0.6, 0.35, -0.3)],
  ];
  const ptrAt = (t) => { if (t <= PK[0][0]) return PK[0][1].clone(); for (let i = 1; i < PK.length; i++) if (t < PK[i][0]) { const k = SQ((t - PK[i - 1][0]) / (PK[i][0] - PK[i - 1][0])); return PK[i - 1][1].clone().lerp(PK[i][1], k); } return PK[PK.length - 1][1].clone(); };
  const TAPS = [4.85, 6.95, 8.89, 11.0, 13.07].map(tapY);
  // audit: the rod must never be inside a card (incl. flipping cards)
  S.check("pointer clear of the files", () => {
    if (!pointer.visible) return null;
    const boxes = cards.map((c) => new THREE.Box3().setFromObject(c.flip).expandByScalar(0.002));
    for (let s = 0; s <= 20; s++) { const p = pointer.position.clone().addScaledVector(RODDIR, (s / 20) * RODL); for (let i = 0; i < 5; i++) if (boxes[i].containsPoint(p)) return `rod inside file ${i + 1}`; }
    for (let i = 0; i < 5; i++) if (boxes[i].distanceToPoint(pointer.position) < 0.009 - 0.0015) return `tip sinking into file ${i + 1}`;
    return null;
  }, 2.8, 26.6);

  // ---------------- families: houses + threads ----------------
  const houseShape = new THREE.Shape(); houseShape.moveTo(-0.018, 0); houseShape.lineTo(0.018, 0); houseShape.lineTo(0.018, 0.022); houseShape.lineTo(0, 0.038); houseShape.lineTo(-0.018, 0.022); houseShape.closePath();
  const houseGeo = new THREE.ExtrudeGeometry(houseShape, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 2 }); houseGeo.translate(0, 0, -0.013);
  const thread = (from, to) => { const g = new THREE.Group(); g.position.copy(from); g.lookAt(to); sc.add(g); const L = from.distanceTo(to); const cg = new THREE.CylinderGeometry(0.0012, 0.0012, 1, 6); cg.rotateX(Math.PI / 2); cg.translate(0, 0, 0.5); const m = new THREE.Mesh(cg, MAT.gloss()); m.scale.set(1, 1, 0.0001); g.add(m); m.castShadow = true; return { m, L, from, to }; };
  const houses = [], fThreads = [];
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(houseGeo, MAT.gloss()); h.position.set(CX[i], 0.0, -0.215); h.castShadow = true; sc.add(h); houses.push(h); fThreads.push(thread(new THREE.Vector3(CX[i], 0.006, -CH / 2), new THREE.Vector3(CX[i], 0.006, -0.2))); }
  // ---------------- the leader's shadow ----------------
  const shTex = canvasTex(512, 512, (x) => { x.filter = "blur(18px)"; x.fillStyle = "rgba(0,0,0,0.85)"; x.beginPath(); x.ellipse(256, 150, 62, 74, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(80, 520); x.quadraticCurveTo(110, 250, 256, 236); x.quadraticCurveTo(402, 250, 432, 520); x.closePath(); x.fill(); });
  const shadowMan = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0 }));
  shadowMan.rotation.x = -Math.PI / 2; shadowMan.position.y = 0.0035; shadowMan.userData.allowPop = true; sc.add(shadowMan);
  // ---------------- binder, Unit 7, gold, knowledge threads ----------------
  const binder = await S.prop(A + "binder_notebook/binder_notebook_2k.gltf", { size: 0.36, pos: [0.82, 0, 0.05] });
  { const open = binder.root.getObjectByName("binder_notebook"); if (open) open.parent.remove(open); }
  { const bb = new THREE.Box3().setFromObject(binder.holder); binder.holder.position.x += 0.82 - (bb.min.x + bb.max.x) / 2; binder.holder.position.z += 0.05 - (bb.min.z + bb.max.z) / 2; }
  const binderHome = binder.holder.position.clone();
  const u7 = await printPlane("/assets/prints/unit7_bw.png", 0.2, 0.02); u7.rotation.set(-Math.PI / 2, 0, -0.08); u7.position.set(1.12, 0.004, -0.09); sc.add(u7);
  const gold = new THREE.Group(); for (const [x, y, z, r] of [[-0.03, 0, 0, 0.05], [0.03, 0, 0.01, -0.05], [0, 0.014, 0, 0.1]]) { const b = makeGoldBar(0.28); b.position.set(x, y, z); b.rotation.y = r; gold.add(b); }
  gold.position.set(1.12, 0, 0.13); sc.add(gold);
  const kThreads = [thread(new THREE.Vector3(CX[4] + 0.06, 0.006, 0.05), new THREE.Vector3(0.7, 0.012, 0.05)), thread(new THREE.Vector3(0.92, 0.02, 0.0), new THREE.Vector3(1.03, 0.006, -0.08)), thread(new THREE.Vector3(0.92, 0.02, 0.08), new THREE.Vector3(1.08, 0.008, 0.12))];
  // ---------------- guard quote (types with the VO; caret tracked) ----------------
  const QX = 1.62, QW = 0.5, QH = 0.3;
  const QUOTE = "“I was surprised how they knew all this information about me, and how they knew that today there was a big gold shipment in the warehouse.”".split(" ");
  const QT = [35.95, 36.35, 36.75, 37.29, 37.55, 37.8, 38.07, 38.5, 38.9, 39.2, 39.45, 39.7, 39.95, 40.19, 40.45, 40.7, 40.95, 41.21, 41.4, 41.7, 42.0, 42.33, 42.55, 42.8];
  const qTex = canvasTex(1600, 960, () => {});
  let qLast = -1, qCaret = { px: 110, py: 170 };
  const HEAD = "ONE OF THE GUARDS SAYS:";
  const drawQuote = (n, h = HEAD.length) => {
    const key = n * 100 + h; if (key === qLast) return; qLast = key;
    const { x } = qTex.userData; x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, 1600, 960);
    x.fillStyle = "#0a0a0c"; x.font = "700 64px Montserrat"; x.textAlign = "left";
    x.fillStyle = "#8a8a90"; x.font = "700 46px 'Courier New'"; x.fillText(HEAD.slice(0, h), 110, 110); if (h < HEAD.length) x.fillRect(110 + x.measureText(HEAD.slice(0, h)).width + 4, 78, 5, 40);
    x.fillStyle = "#0a0a0c"; x.font = "700 64px Montserrat";
    let line = "", y = 230; const lines = [];
    for (const w of QUOTE.slice(0, n)) { const test = line ? line + " " + w : w; if (x.measureText(test).width > 1380) { lines.push(line); line = w; } else line = test; }
    if (line) lines.push(line);
    lines.forEach((l, i) => x.fillText(l, 110, y + i * 96));
    const li = Math.max(0, lines.length - 1); qCaret = { px: 110 + (lines.length ? x.measureText(lines[li]).width : 0), py: y + li * 96 - 20 };
    x.fillStyle = "#8a8a90"; x.font = "600 40px Montserrat"; if (n >= QUOTE.length) x.fillText("— ONE OF THE BRINK'S-MAT GUARDS", 110, 880);
    qTex.needsUpdate = true;
  };
  drawQuote(0);
  const qCard = new THREE.Group(); qCard.position.set(QX, 0, 0); sc.add(qCard);
  const qBody = new THREE.Mesh(roundedBox(QW, QH, 0.006, 0.01), new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.85 })); qBody.rotation.x = -Math.PI / 2; qBody.castShadow = true; qBody.receiveShadow = true; qCard.add(qBody);
  const qFace = new THREE.Mesh(new THREE.PlaneGeometry(QW * 0.97, QH * 0.97), new THREE.MeshStandardMaterial({ map: qTex, roughness: 0.85 })); qFace.rotation.x = -Math.PI / 2; qFace.position.y = 0.0035; qCard.add(qFace);
  const qPt = () => new THREE.Vector3(QX - QW * 0.485 + (qCaret.px / 1600) * QW * 0.97, 0.004, -QH * 0.485 + (qCaret.py / 960) * QH * 0.97);
  // ---------------- timeline + stopwatch ----------------
  const TX = 2.45;
  const tline = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.004, 0.012), MAT.charcoal()); tline.position.set(TX, 0.002, 0.06); sc.add(tline);
  const fillG = new THREE.BoxGeometry(1, 0.005, 0.014); fillG.translate(0.5, 0, 0);
  const tfill = new THREE.Mesh(fillG, new THREE.MeshPhysicalMaterial({ color: 0xd4c29a, metalness: 1, roughness: 0.25 })); tfill.position.set(TX - 0.4, 0.003, 0.06); tfill.scale.set(0.0001, 1, 1); sc.add(tfill);
  const markers = [-0.4, 0.4].map((dx) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 24), MAT.gloss()); m.position.set(TX + dx, 0.006, 0.06); m.castShadow = true; sc.add(m); return m; });
  const sw = new THREE.Group(); sw.position.set(TX, 0.12, -0.06); sc.add(sw);
  const swBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 64), MAT.chrome()); swBody.rotation.x = Math.PI / 2; sw.add(swBody);
  const swFaceTex = canvasTex(512, 512, (x) => { x.fillStyle = "#f6f6f4"; x.beginPath(); x.arc(256, 256, 250, 0, Math.PI * 2); x.fill(); x.fillStyle = "#0a0a0c"; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; const L = i % 5 ? 14 : 34; x.save(); x.translate(256, 256); x.rotate(a); x.fillRect(-2 - (i % 5 ? 0 : 2), -238, i % 5 ? 4 : 8, L); x.restore(); } });
  const swFace = new THREE.Mesh(new THREE.CircleGeometry(0.066, 64), new THREE.MeshStandardMaterial({ map: swFaceTex, roughness: 0.5 })); swFace.position.z = 0.0131; sw.add(swFace);
  const swHandP = new THREE.Group(); swHandP.position.z = 0.0145; sw.add(swHandP);
  const swHand = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.058, 0.002), MAT.gloss()); swHand.position.y = 0.024; swHandP.add(swHand);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.02, 24), MAT.chrome()); crown.position.y = 0.085; sw.add(crown);
  const ringS = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 12, 32), MAT.chrome()); ringS.position.y = 0.1; sw.add(ringS);
  sw.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const tGold = makeGoldBar(0.3); tGold.position.set(TX - 0.4, 0.012, 0.0); sc.add(tGold);
  const tClockTex = canvasTex(256, 256, (x) => { x.fillStyle = "#f6f6f4"; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = "#0a0a0c"; x.lineWidth = 10; x.stroke(); x.lineCap = "round"; x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 214); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(128, 128); x.lineTo(118, 70); x.stroke(); });
  const tClock = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 40), [MAT.charcoal(), new THREE.MeshStandardMaterial({ map: tClockTex, roughness: 0.5 }), MAT.charcoal()]); tClock.position.set(TX + 0.4, 0.008, 0.0); tClock.castShadow = true; sc.add(tClock);
  const hooded = await printPlane("/assets/prints/hooded_guards.png", 0.36, 0.03); sc.add(hooded); hooded.userData.allowPop = true;

  // ---------------- labels ----------------
  addLabel(["THEY KNEW WHERE", "THEIR FAMILIES LIVED"], new THREE.Vector3(0.0, 0.02, -0.3), 18.5, 20.3, 0.05, true);
  const warnL = addLabel(["A WARNING", "NO ONE RESISTS"], new THREE.Vector3(0, 0, 0), 22.9, 25.5, 0.05);
  addLabel(["THE GANG CAME PREPARED"], new THREE.Vector3(0.82, 0.05, -0.12), 27.9, 29.85, 0.05, true);
  addLabel(["THE WAREHOUSE"], new THREE.Vector3(1.12, 0.03, -0.2), 31.97, 34.3, 0.042);
  addLabel(["THE GOLD"], new THREE.Vector3(1.12, 0.05, 0.22), 32.95, 34.3, 0.042, true);
  addLabel(["FRI 25 NOV · EVENING", "GOLD ARRIVES"], new THREE.Vector3(TX - 0.4, 0.01, 0.12), 46.0, 48.1, 0.04, true);
  addLabel(["SAT 26 NOV · 06:30", "THE ROBBERY"], new THREE.Vector3(TX + 0.33, 0.01, 0.12), 47.13, 48.1, 0.04, true);
  addLabel(["ONLY HOURS APART"], new THREE.Vector3(TX, 0.22, -0.06), 49.53, 53.2, 0.045);
  const howL = dynLabel(S, { k: 0.085, light: false }); howL.set("HOW DID THEY KNOW?"); howL.sp.position.set(TX, 0.22, -0.06);

  // ---------------- camera: shots that follow their event, blended with a squeezed ease, always drifting ----------------
  const card = (i) => new THREE.Vector3(CX[i], 0.0, 0.0);
  const caretW = (i, fallback) => { const c = cards[i].caret; return c ? cardPt(i, c.px, c.py) : fallback; };
  let follow = null;   // smoothed tracking target
  const sm = (key, v, k = 0.18) => { if (!follow || follow.key !== key) follow = { key, v: v.clone() }; follow.v.lerp(v, k); return follow.v.clone(); };
  const SHOTS = [
    [0.0, (t) => [new THREE.Vector3(0, 0, 0), 1.75 - 0.35 * SQ(clamp(t / 2.6)), 6 * SQ(clamp(t / 2.6)), 62 - 16 * SQ(clamp(t / 2.6))]],      // IN: high angle over the table
    [2.6, (t) => [sm("p1", ptrAt(t).lerp(card(0), 0.45)), 0.62, 14 - 6 * clamp((t - 2.6) / 2), 40]],                                       // pointer finds guard 1
    [4.6, (t) => [sm("c1", caretW(0, fieldPt(0, 0)).lerp(card(0), 0.25)), 0.4, 8 - 3 * Math.sin((t - 4.6) * 0.5), 46]],                     // follow the typing on file 1
    [9.7, (t) => [sm("p2", ptrAt(t).lerp(card(1), 0.5)), 0.55, -12 + 4 * clamp((t - 9.7) / 1.2), 40]],                                     // pointer arcs to guard 2
    [10.9, (t) => [sm("c2", caretW(1, fieldPt(1, 0)).lerp(card(1), 0.25)), 0.42, -6 + 8 * clamp((t - 10.9) / 3.4), 46]],                    // follow the typing on file 2
    [14.4, (t) => [new THREE.Vector3(CX[2] + (CX[4] - CX[2]) * SQ(clamp((t - 14.4) / 3.0)), 0, 0.0), 0.78, 18, 36]],                        // dolly the row: 3, 4, 5
    [17.6, (t) => [new THREE.Vector3(0, 0, -0.12), 1.15, 24 - 30 * SQ(clamp((t - 17.6) / 2.8)), 50]],                                       // rise: threads to their homes
    [20.4, (t) => [new THREE.Vector3(-0.3 + 0.55 * SQ(clamp((t - 20.4) / 5.3)), 0.02, 0.02), 0.62, -30 + 26 * SQ(clamp((t - 20.4) / 5.4)), 16]], // low over the files as the shadow sweeps
    [26.4, (t) => [new THREE.Vector3(0.78, 0.03, 0.03), 0.58, 16 - 18 * SQ(clamp((t - 26.4) / 3.4)), 30]],                                  // the binder
    [29.85, (t) => { const k = SQ(clamp((t - 29.85) / 3.6)); const a = new THREE.Vector3(0.62, 0, 0.04), b = new THREE.Vector3(1.1, 0, 0.02); return [a.lerp(b, k), 0.64, -4 + 10 * k, 38]; }],   // threads: binder -> Unit 7 -> gold
    [34.6, (t) => [sm("q", qPt().lerp(new THREE.Vector3(QX, 0, 0), 0.35 + 0.65 * (1 - clamp((t - 35.4) / 0.8))), 0.12), 0.95 - 0.45 * SQ(clamp((t - 35.6) / 1.0)), -6 + 10 * clamp((t - 35) / 8), 56]],   // card in context, then push in and follow the quote as it types
    [43.4, (t) => [new THREE.Vector3(TX, 0.02, 0.07), 0.98 - 0.08 * SQ(clamp((t - 43.4) / 4.8)), 8 - 6 * clamp((t - 43.4) / 4.8), 26]],                           // timeline: Friday evening -> 06:30 Saturday
    [48.3, (t) => [new THREE.Vector3(TX, 0.13, -0.06), 0.38 + 0.14 * SQ(clamp((t - 52.9) / 1.2)), -22 + 40 * clamp((t - 48.3) / 6.6), 18]],  // the stopwatch races; pull back for the question
    [55.0, (t) => [new THREE.Vector3(1.0, 0, 0), 2.8, 26 * SQ(clamp((t - 55) / 2.3)), 70]],                                                 // a confusing thing: crane over all the evidence
  ];
  const poseOf = (i, t) => { const [tg, d, az, el] = SHOTS[i][1](t); return { tg, d, az, el }; };
  const camPos = (p) => { const a = THREE.MathUtils.degToRad(p.az), e = THREE.MathUtils.degToRad(p.el); return p.tg.clone().add(new THREE.Vector3(p.d * Math.cos(e) * Math.sin(a), p.d * Math.sin(e), p.d * Math.cos(e) * Math.cos(a))); };
  const fitPrint = (pr) => { const vh = 2 * Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)), vw = vh * S.camera.aspect; const w = pr.userData.width, h = w * pr.userData.aspect; return Math.min(h / vh, w / vw) * 0.88; };
  let lastTap = 0;

  S.check("dropped props never sink below their rest height", () => { const t = S._t; if (t === undefined) return null; if (t > 46.0 && tGold.position.y < 0.012 - 0.0005) return "gold bar sinks into the table"; if (t > 9.0 && ring.position.y < 0.012 - 0.0005) return "ring sinks into the card"; if (t > 13.25 && portrait.position.y < 0.006 - 0.0005) return "portrait sinks into the card"; return null; }, 0, 1e9);
  S.onFrame((t) => {
    S._t = t;
    // typing first (camera tracks the caret)
    cards.forEach((c, i) => drawCard(i, t));
    { const h = Math.floor(clamp((t - 35.17) / 0.7) * HEAD.length); drawQuote(Math.min(QUOTE.length, t >= 43.0 ? QUOTE.length : QT.filter((q) => t >= q).length), h); if (t < 35.95) qCaret = { px: 110 + 26 * h, py: 100 }; }
    // camera
    let si = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) si = i;
    let p = poseOf(si, t);
    const bt = 0.6; if (si > 0 && t - SHOTS[si][0] < bt) { const q = poseOf(si - 1, t), k = SQ((t - SHOTS[si][0]) / bt); p = { tg: q.tg.clone().lerp(p.tg, k), d: Math.exp(Math.log(q.d) + (Math.log(p.d) - Math.log(q.d)) * k), az: q.az + (p.az - q.az) * k, el: q.el + (p.el - q.el) * k }; }
    const shake = Math.exp(-Math.max(0, t - 25.77) * 9) * (t > 25.77 ? 1 : 0) * 0.006;
    S.camera.position.copy(camPos(p)).add(new THREE.Vector3(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake, 0));
    S.camera.near = 0.01; S.camera.updateProjectionMatrix(); S.camera.lookAt(p.tg); S.camera.updateMatrixWorld();
    const sz = clamp(p.d * 0.9, 0.5, 4);
    S.key.target.position.copy(p.tg); S.key.position.copy(p.tg).add(new THREE.Vector3(-0.45, 0.95, 0.75).multiplyScalar(sz * 2));
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.01, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix(); S.key.shadow.radius = 5;

    // files: dealt in (slide from off-table + drop), flip face-up, jump when the pointer slams the table
    const jump = Math.max(0, Math.sin(clamp((t - 25.8) / 0.22) * Math.PI)) * 0.018;
    cards.forEach(({ g, flip }, i) => {
      const dk = kf([[DEAL[i], 0], [DEAL[i] + 0.45, 1, "out"]], t);
      g.position.set(CX[i] + (1 - dk) * 0.9, 0.04 * Math.sin(dk * Math.PI) + jump * (0.7 + 0.3 * Math.sin(i * 2.1)), (1 - dk) * 0.25);
      g.rotation.y = (1 - dk) * (0.6 + i * 0.1) + Math.sin(i * 1.7) * 0.02;
      const k = kf([[FLIP[i], 0], [FLIP[i] + 0.55, 1, "outBack"]], t);
      flip.rotation.z = Math.PI * (1 - k); flip.position.y = 0.0022 + Math.sin(clamp(k) * Math.PI) * 0.05;
    });
    // ring + portrait drop onto their lines
    const drop = (o, tin, base) => { const k = land(t, tin, 0.4); o.visible = t >= tin; o.position.y = base + (1 - k) * 0.12; o.scale.setScalar(Math.max(0.0001, Math.min(1, (t - tin) / 0.1))); };
    drop(ring, 9.0, 0.012); drop(portrait, 13.25, 0.004 + 0.002);
    ring.position.y += jump; portrait.position.y += jump;
    // pointer
    const pt = ptrAt(t); let tapd = 0; for (const f of TAPS) tapd = Math.max(tapd, f(t));
    pointer.position.copy(pt).add(new THREE.Vector3(0, -tapd, 0));
    const pv = t > 2.81 && t < 26.5 && !(t > 17.5 && t < 25.3);
    pointer.visible = pv;
    // families
    houses.forEach((h, i) => { const s = popScale(t, 18.0 + i * 0.14, Infinity, 0.45); h.scale.setScalar(s); });
    fThreads.forEach(({ m }, i) => { m.scale.z = Math.max(0.0001, clamp((t - (17.75 + i * 0.14)) / 0.35) * 0.08); });
    // shadow sweep
    const sk = clamp((t - 20.5) / 5.2);
    shadowMan.position.set(-0.85 + 1.7 * ease.inOut(sk), 0.0035, 0.0);
    shadowMan.material.opacity = Math.min(1, Math.sin(sk * Math.PI) * 1.8) * 0.85; shadowMan.visible = sk > 0 && sk < 1;
    // binder + knowledge threads
    const bk = kf([[26.75, 0], [27.5, 1, "out"]], t);
    binder.holder.position.set(binderHome.x + (1 - bk) * 0.6, binderHome.y + Math.sin(bk * Math.PI) * 0.03, binderHome.z);
    binder.holder.rotation.y = (1 - bk) * 0.6; binder.holder.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 26.7) / 0.12))); binder.holder.visible = t > 26.7;
    u7.scale.setScalar(popScale(t, 31.97, Infinity, 0.5)); u7.visible = t > 31.95;
    gold.scale.setScalar(popScale(t, 32.95, Infinity, 0.5)); gold.visible = t > 32.9;
    [29.97, 31.5, 33.2].forEach((t0, j) => { kThreads[j].m.scale.z = Math.max(0.0001, clamp((t - t0) / 0.5) * kThreads[j].L); });
    // quote card
    qCard.scale.setScalar(popScale(t, 34.55, Infinity, 0.5)); qCard.visible = t > 34.5;
    // timeline + stopwatch
    tline.scale.x = Math.max(0.0001, kf([[43.83, 0.0001], [44.4, 1, "out"]], t));
    markers.forEach((m, i) => m.scale.setScalar(popScale(t, i ? 47.13 : 46.0, Infinity, 0.4)));
    { const k = land(t, 46.01, 0.4); tGold.visible = t > 46.0; tGold.position.y = 0.012 + (1 - k) * 0.1; tGold.scale.setScalar(Math.max(0.0001, Math.min(1, (t - 46.0) / 0.08))); }
    { const s2 = popScale(t, 47.13, Infinity, 0.45); tClock.scale.setScalar(s2); tClock.visible = s2 > 0.002; }
    tfill.scale.x = Math.max(0.0001, kf([[46.0, 0], [47.13, 0.8, "inOut"]], t));
    const swk = popScale(t, 48.45, Infinity, 0.6); sw.scale.setScalar(swk); sw.visible = t > 48.4;
    sw.rotation.set(-0.55, Math.sin(t * 0.9) * 0.12, 0); sw.position.y = 0.12 + Math.sin(t * 1.4) * 0.006;
    swHandP.rotation.z = -(t < 49.53 ? (t - 48.45) * 0.6 : (49.53 - 48.45) * 0.6 + Math.pow(t - 49.53, 1.6) * 3.2);
    const hs = popScale(t, 53.45, 54.9, 0.45); howL.size(hs); howL.sp.visible = hs > 0.002;
    // closing print
    const hk = ease.inOut(clamp((t - 57.4) / 2.2));
    const f = new THREE.Vector3(); S.camera.getWorldDirection(f);
    hooded.position.copy(new THREE.Vector3(1.0, 0.004, 0.45)).lerp(S.camera.position.clone().addScaledVector(f, fitPrint(hooded)), hk);
    hooded.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.1))).slerp(S.camera.quaternion, hk);
    hooded.visible = t > 57.3; hooded.scale.setScalar(popScale(t, 57.3, Infinity, 0.4));
    warnL.position.copy(new THREE.Vector3(0, -0.62, 0.2).unproject(S.camera));   // pinned to the lower frame during the low moving shot
    for (const { l, tin, tout } of labels) { const s = popScale(t, tin, tout, 0.45); l.visible = s > 0.002; sizeScreenLabel(l, s); }
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
