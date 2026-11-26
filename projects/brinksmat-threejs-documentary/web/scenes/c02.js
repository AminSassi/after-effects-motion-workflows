// Gap 01 v2 = Chunks 02-03 (00:15-00:45, 30 s). Rebuilt after owner note 1 (map unclear, pops, leaves, no flags, camera).
// VO (scene time): 1.31 "Welcome to Verion" | 3.09 "The events of our" | 3.93 "story took place in" | 5.13 "the city of London"
// 6.07 "in Britain, specifically in" | 8.19 "a warehouse called Brinksmat" | 10.09 "a warehouse located next" | 11.99 "to the well-known"
// 12.87 "Heathrow airport." | 14.73 "This warehouse is considered" | 16.15 "a secure place to" | 17.35 "store valuable goods passing"
// 18.95 "through the airport, meaning" | 20.45 "it is like a" | 21.13 "transit station." | 22.55 "These valuable goods could"
// 23.85 "be banknotes, jewelry, gold," | 26.31 "or things of that" | 27.07 "sort." | 27.79 "So, this warehouse is" | 29.21 "supposed to be one"
// Beats: coin rolls across Britain and settles (Welcome) -> tips flat onto London (our story) -> crane up over a crisp map, city lights
// wave in (took place in) -> London pin + ring (London) -> Union Jack rises on a pole and waves (Britain) -> one continuous zoom to
// Heathrow drawn from 1983-correct OpenStreetMap data (no T4/T5, no M25) -> Unit 7 pin + torn 1983 photo, camera hovers close then
// backs off -> dashed "next to" link -> runways light up, jet lands westbound over Hounslow (Heathrow) -> photo fills frame (cut)
// -> 3D Unit 7: CCTV + fence (secure) -> roof lifts, vault (store) -> crate flow jet->vault->van (passing through) -> split-flap
// transit board with flags (transit station) -> airport X-ray scanner reveals banknotes / jewellery / gold -> more valuables
// (things of that sort) -> items settle back, lid shuts, push to the facade.
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox } from "../lib/stage.js";
import { printPlane, screenLabel, sizeScreenLabel, makePin, makeRing, buildMap, makeJet, makeGoldBar, makeBanknotes,
         makeRingJewel, makeSafe, claddingTexture, loadTex, ribbon, loadImg } from "../lib/kit.js";

window.NF = 750;
const X2 = 100; // warehouse set offset (human scale)
const CUT = 15.6;
const M = (m) => m / 111200;   // metres -> world units (1 unit = 1 degree of latitude)
const SQ = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);   // squeezed ease (repo doc 11)

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  const S = new Stage();
  const sc = S.scene;
  S.cut(CUT); S.cut(28.5);
  sc.fog = null;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), S.wallMat);
  floor.rotation.x = -Math.PI / 2; floor.position.x = 50; floor.receiveShadow = true; sc.add(floor);
  const flags = {}; for (const k of ["uk", "ch", "us", "be", "fr", "ca", "jp"]) flags[k] = await loadImg(`/assets/flags/${k}.png`);
  const labels = [];
  const addLabel = (lines, pos, tin, tout = Infinity, k = 0.04, light = false, icon = null, set = 1) => {
    const l = screenLabel(S, lines, { k, light, icon }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout, set }); return l;
  };

  // =====================================================================================================
  // SET 1 — MAP
  // =====================================================================================================
  const geo = await (await fetch("/assets/geo/uk_region.json")).json();
  const map = buildMap(geo, { landH: 0.06 });
  sc.add(map.group);
  const LH = map.landH;
  const W = (lon, lat, y = LH) => map.toWorld(lon, lat, y);
  // crisp white coastline on the UK slab (clarity at country scale); fades out during the dive
  const coastMat = new THREE.MeshBasicMaterial({ color: 0xf2f2f4, toneMapped: false, transparent: true, opacity: 1 });
  const coast = new THREE.Group(); sc.add(coast);
  for (const f of geo.features) {
    if (f.iso !== "GBR" && f.iso !== "IMN") continue;
    for (const poly of f.polys) { const ring = poly[0]; if (ring.length < 12) continue; coast.add(ribbon(ring.map(([a, b]) => W(a, b, 0)), 0.014, coastMat, LH + 0.0008)); }
  }
  // graticule on the sea (1 degree), very light
  const gratMat = new THREE.MeshBasicMaterial({ color: 0xcfcfd4, toneMapped: false });
  const grat = new THREE.Group(); sc.add(grat);
  for (let lon = -11; lon <= 4; lon++) grat.add(ribbon([W(lon, 48.5, 0), W(lon, 60, 0)], 0.01, gratMat, 0.0012));
  for (let lat = 49; lat <= 60; lat++) grat.add(ribbon([W(-11, lat, 0), W(4, lat, 0)], 0.01, gratMat, 0.0012));
  // Thames at country scale (Natural Earth)
  const lines = await (await fetch("/assets/geo/london_lines.json")).json();
  const thamesMat = new THREE.MeshStandardMaterial({ color: 0x6a6a72, roughness: 0.3, metalness: 0.3, transparent: true });
  const thames = new THREE.Group(); sc.add(thames);
  for (const r of lines.rivers) thames.add(ribbon(r.pts.map(([a, b]) => W(a, b, 0)), 0.006, thamesMat, LH + 0.0006));
  // mid-scale layer (Greater London, Natural Earth): bridges the country view and the Heathrow detail. M25 left out:
  // its Heathrow section did not exist in 1983.
  const midMats = [];
  const mid = new THREE.Group(); sc.add(mid);
  { const mR = new THREE.MeshStandardMaterial({ color: 0x6e6e76, roughness: 0.5, transparent: true, opacity: 0 }), mM = new THREE.MeshStandardMaterial({ color: 0xd8d8dd, roughness: 0.5, transparent: true, opacity: 0 }), mT = new THREE.MeshStandardMaterial({ color: 0x7a7a83, roughness: 0.25, metalness: 0.35, transparent: true, opacity: 0 });
    midMats.push(mR, mM, mT);
    for (const r of lines.roads) { if (r.name === "M25") continue; const mw = /^M\d/.test(r.name); mid.add(ribbon(r.pts.map(([a, b]) => W(a, b, 0)), mw ? 0.0026 : 0.0014, mw ? mM : mR, LH + 0.0005)); }
    for (const r of lines.rivers) mid.add(ribbon(r.pts.map(([a, b]) => W(a, b, 0)), 0.0032, mT, LH + 0.00055)); }

  const LON = W(-0.1276, 51.5072), U7 = W(-0.4058, 51.469);
  // city lights (unnamed context; London is the only named place)
  const CITIES = [[-3.19, 55.95], [-4.25, 55.86], [-1.61, 54.97], [-1.55, 53.8], [-2.24, 53.48], [-2.98, 53.41], [-1.9, 52.49], [-2.59, 51.45], [-3.18, 51.48], [-5.93, 54.6], [-1.47, 53.38], [-1.13, 52.63], [-1.4, 50.9], [-4.14, 50.37]];
  const cityMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.3, emissive: 0x555555 });
  const cities = CITIES.map(([lo, la]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 24), cityMat); m.position.copy(W(lo, la, LH + 0.007)); m.castShadow = true; sc.add(m); return m; });

  // ---------------- logo coin: rolls across Britain on its edge, settles, tips flat onto London ----------------
  const logoTex = await loadTex("/assets/prints/verion_logo.png");
  const CR = 0.5, CT = 0.06;
  const coin = new THREE.Group(); sc.add(coin);           // coin local: face normal +z
  const face = new THREE.Mesh(new THREE.CircleGeometry(CR - 0.02, 96), new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.45 }));
  face.position.z = CT / 2 + 0.001; coin.add(face);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, CT, 96, 1, true), MAT.chrome()); rim.rotation.x = Math.PI / 2; coin.add(rim);
  const back = new THREE.Mesh(new THREE.CircleGeometry(CR, 96), MAT.chrome()); back.position.z = -CT / 2 - 0.001; back.rotation.y = Math.PI; coin.add(back);
  for (const zz of [CT / 2, -CT / 2]) { const rr = new THREE.Mesh(new THREE.TorusGeometry(CR - 0.012, 0.016, 16, 96), MAT.chrome()); rr.position.z = zz; coin.add(rr); }
  coin.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const ROLL0 = W(-2.25, 51.5072).x, ROLL1 = LON.x;      // Bath -> London, all on land
  const coinZ = LON.z - CR;                                // tipping back lands it centred on London
  const coinGlint = new THREE.PointLight(0xffffff, 0, 2.2, 1.4); sc.add(coinGlint);

  // ---------------- Union Jack on a pole (rises on "Britain") ----------------
  const FLAGP = W(-1.55, 53.15, LH);
  const pole = new THREE.Group(); pole.position.copy(FLAGP); sc.add(pole);
  const POLE_H = 1.55;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, POLE_H, 16), MAT.chrome()); shaft.position.y = POLE_H / 2; shaft.castShadow = true; pole.add(shaft);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), MAT.chrome()); fin.position.y = POLE_H + 0.02; pole.add(fin);
  const baseD = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.03, 24), MAT.charcoal()); baseD.position.y = 0.015; pole.add(baseD);
  const flagTex = new THREE.CanvasTexture(flags.uk); flagTex.colorSpace = THREE.SRGBColorSpace; flagTex.anisotropy = 8;
  const FW = 0.95, FH = FW * 0.6;
  const flagGeo = new THREE.PlaneGeometry(FW, FH, 48, 24); flagGeo.translate(FW / 2, 0, 0);
  const flagBase = flagGeo.attributes.position.array.slice();
  const cloth = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.75, side: THREE.DoubleSide }));
  cloth.position.set(0.012, POLE_H - FH / 2 - 0.03, 0); cloth.castShadow = true; pole.add(cloth);
  const waveFlag = (t, unfurl) => {
    const p = flagGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x0 = flagBase[i], y0 = flagBase[i + 1], u = x0 / FW;
      p[i] = x0 * unfurl - 0.02 * u * u;
      p[i + 1] = y0 - 0.03 * u * u + 0.012 * Math.sin(5.5 * u - t * 6.1);
      p[i + 2] = 0.07 * u * (0.6 + 0.4 * Math.sin(t * 1.3)) * Math.sin(7.5 * u - t * 7.2) + 0.02 * Math.sin(3 * u - t * 3.1 + y0 * 6);
    }
    flagGeo.attributes.position.needsUpdate = true; flagGeo.computeVertexNormals();
  };

  // ---------------- pins ----------------
  const pinL = makePin(1, true), pinU = makePin(1, true); sc.add(pinL, pinU);
  const ringL = makeRing(1, 0x0a0a0c); sc.add(ringL);
  const ringU = makeRing(1, 0xf4f4f6); sc.add(ringU);

  // ---------------- Heathrow detail from OpenStreetMap (1983-correct subset) ----------------
  const osm = await (await fetch("/assets/geo/osm/heathrow.json")).json();
  const det = new THREE.Group(); sc.add(det);
  const detMats = [];
  const dm = (color, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, transparent: true, opacity: 0, ...extra }); detMats.push(m); return m; };
  const in1983 = (pts) => {                     // drop T5 (west, 2008) and T4/cargo (south side, 1986)
    let cx = 0, cy = 0; for (const [a, b] of pts) { cx += a; cy += b; } cx /= pts.length; cy /= pts.length;
    if (cx < -0.476 && cy > 51.463 && cy < 51.478) return false;
    if (cy < 51.4628 && cx > -0.47 && cx < -0.425) return false;
    return true;
  };
  const polyMesh = (pts, mat, y) => {
    const sh = new THREE.Shape(pts.map(([a, b]) => { const v = W(a, b, 0); return new THREE.Vector2(v.x, -v.z); }));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m;
  };
  const fieldMat = dm(0x26262b);
  { // airfield ground = convex hull of the 1983 taxiway/runway network, padded 120 m
    const pts = []; for (const tw of osm.taxiways) if (in1983(tw)) for (const q of tw) pts.push(q); for (const r of osm.runways) for (const q of r.pts) pts.push(q);
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = []; for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    const hull = lo.slice(0, -1).concat(up.slice(0, -1));
    let cx = 0, cy = 0; for (const [a, b2] of hull) { cx += a; cy += b2; } cx /= hull.length; cy /= hull.length;
    const pad = hull.map(([a, b2]) => { const dx = (a - cx) * 0.6088, dy = b2 - cy, L = Math.hypot(dx, dy) || 1; return [a + (dx / L) * M(120) / 0.6088, b2 + (dy / L) * M(120)]; });
    det.add(polyMesh(pad, fieldMat, LH + 0.00005)); }
  const resMat = dm(0x5a5a63, { roughness: 0.12, metalness: 0.55 });
  for (const r of osm.reservoirs) if (r.pts.length > 4) det.add(polyMesh(r.pts, resMat, LH + 0.00008));
  const apronMat = dm(0x45454b);
  for (const a of osm.aprons) if (a.length > 3 && in1983(a)) det.add(polyMesh(a, apronMat, LH + 0.0001));
  const taxiMat = dm(0x5e5e66);
  for (const tw of osm.taxiways) if (in1983(tw)) det.add(ribbon(tw.map(([a, b]) => W(a, b, 0)), M(30), taxiMat, LH + 0.00012));
  const riverMat = dm(0x75757e, { roughness: 0.2, metalness: 0.4 });
  for (const r of osm.rivers) if (/Thames|Colne|Crane|Longford|Duke/.test(r.name)) det.add(ribbon(r.pts.map(([a, b]) => W(a, b, 0)), M(/Thames/.test(r.name) ? 90 : 35), riverMat, LH + 0.00009));
  const roadMat = dm(0x5c5c64), trunkMat = dm(0x8c8c95), mwayCase = dm(0x0a0a0c), mwayMat = dm(0xf0f0f3);
  const keepRoad = (r) => r.ref !== "M25" && r.ref !== "A3113" && in1983(r.pts);
  for (const r of osm.roads) if (keepRoad(r) && r.cls !== "motorway") det.add(ribbon(r.pts.map(([a, b]) => W(a, b, 0)), M(r.cls === "trunk" ? 50 : 30), r.cls === "trunk" ? trunkMat : roadMat, LH + 0.00014));
  for (const r of osm.roads) if (keepRoad(r) && r.cls === "motorway") { det.add(ribbon(r.pts.map(([a, b]) => W(a, b, 0)), M(110), mwayCase, LH + 0.00015)); det.add(ribbon(r.pts.map(([a, b]) => W(a, b, 0)), M(75), mwayMat, LH + 0.00016)); }
  // runways: OSM centre lines drawn 70 m wide, centreline dashes + threshold bars that light up on "Heathrow"
  const rwMat = dm(0xa4a4ac, { roughness: 0.7 });
  const rwLight = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0 });
  const runwayLines = [];
  const byRef = {}; for (const r of osm.runways) (byRef[r.ref] = byRef[r.ref] || []).push(r);
  for (const ref of Object.keys(byRef)) {
    const pts = byRef[ref].sort((a, b) => b.pts.length - a.pts.length)[0].pts;
    const ends = [pts[0], pts[pts.length - 1]].sort((a, b) => a[0] - b[0]);
    const A = W(ends[0][0], ends[0][1], 0), B = W(ends[1][0], ends[1][1], 0);   // A = west end, B = east end
    det.add(ribbon([A, B], M(95), rwMat, LH + 0.00018));
    const n = 34, dir = B.clone().sub(A), L = dir.length(); dir.normalize();
    for (let i = 1; i < n; i++) { const p0 = A.clone().addScaledVector(dir, (i / n) * L), p1 = A.clone().addScaledVector(dir, ((i + 0.45) / n) * L); det.add(ribbon([p0, p1], M(9), rwLight, LH + 0.0002)); }
    for (const [e, sgn] of [[A, 1], [B, -1]]) for (let k = -3; k <= 3; k++) { const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(M(8) * k); const p0 = e.clone().add(side).addScaledVector(dir, sgn * M(20)), p1 = p0.clone().addScaledVector(dir, sgn * M(55)); det.add(ribbon([p0, p1], M(4), rwLight, LH + 0.0002)); }
    runwayLines.push({ ref, A, B, dir, L, lat: (ends[0][1] + ends[1][1]) / 2 });
  }
  // the trading estate (Unit 7's block): filled + outlined, lights up with the pin
  const estMat = new THREE.MeshBasicMaterial({ color: 0xf4f4f6, toneMapped: false, transparent: true, opacity: 0 });
  const estFill = dm(0x3a3a40);
  for (const e of osm.estate) { det.add(polyMesh(e, estFill, LH + 0.00011)); det.add(ribbon(e.map(([a, b]) => W(a, b, 0)).concat([W(e[0][0], e[0][1], 0)]), M(14), estMat, LH + 0.00022)); }
  det.traverse((o) => { if (o.isMesh) o.castShadow = false; });

  // "next to": dashed link Unit 7 -> east end of the southern runway (27L)
  const r27L = runwayLines.slice().sort((a, b) => a.lat - b.lat)[0];
  const linkMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0 });
  const linkDash = [];
  { const a = U7.clone(), b = r27L.B.clone(); const n = 14; for (let i = 0; i < n; i++) { const p0 = a.clone().lerp(b, (i + 0.15) / n), p1 = a.clone().lerp(b, (i + 0.65) / n); const m = ribbon([p0, p1], M(22), linkMat.clone(), LH + 0.00025); sc.add(m); linkDash.push(m); } }

  // Brink's-Mat 1983 photo (real), torn print beside the pin
  const unit7Print = await printPlane("/assets/prints/unit7_bw.png", M(1500));
  sc.add(unit7Print);
  // jet lands westbound on 27L (approach over Hounslow, just south of the estate)
  const jet = makeJet(M(650), new THREE.MeshPhysicalMaterial({ color: 0xf2f2f4, roughness: 0.25, clearcoat: 1 })); sc.add(jet);
  S.keepClear("landing jet", jet, 11.9, 15.0);
  S.keepClear("Unit 7 pin", pinU, 8.9, 14.55);
  S.keepClear("1983 photo", unit7Print, 9.5, 14.55);

  addLabel(["LONDON"], LON.clone().add(new THREE.Vector3(0, 0.05, 0)), 5.3, 8.3, 0.036, true);
  addLabel(["UNITED KINGDOM"], FLAGP.clone().add(new THREE.Vector3(0.55, 0.12, 0.25)), 6.4, 8.2, 0.04, true, flags.uk);
  addLabel(["BRINK'S-MAT", "UNIT 7 · HEATHROW TRADING ESTATE"], U7.clone().add(new THREE.Vector3(-M(1000), M(60), -M(800))), 9.95, 14.55, 0.04, false);
  addLabel(["HEATHROW AIRPORT"], W(-0.462, 51.4745, LH + M(60)), 12.95, 14.55, 0.038, true);
  addLabel(["M4"], W(-0.45, 51.4925, LH + M(40)), 11.25, 14.55, 0.028, false);
  addLabel(["A30"], W(-0.47, 51.4515, LH + M(40)), 11.4, 14.55, 0.028, false);
  addLabel(["A4 · BATH ROAD"], W(-0.478, 51.4838, LH + M(40)), 11.55, 14.55, 0.026, false);

  // =====================================================================================================
  // SET 2 — WAREHOUSE (human scale, at X2)
  // =====================================================================================================
  const set2 = await buildSet2(S, sc, addLabel, flags);
  const wipePrint = await printPlane("/assets/prints/unit7_bw.png", 1.0); sc.add(wipePrint); wipePrint.userData.allowPop = true; // only exists across the cut

  // =====================================================================================================
  // CAMERA — stop-to-stop moves (repo doc 11): pose = [tx,ty,tz, dist, az°, el°]; each move is one squeezed ease,
  // holds drift slowly; distance interpolates in log space so a 3-orders-of-magnitude zoom feels even.
  // =====================================================================================================
  const P = (v, dist, az, el) => [v.x, v.y, v.z, dist, az, el];
  const coinRest = new THREE.Vector3(ROLL1, LH + CR, coinZ);
  const u7v = U7.clone().add(new THREE.Vector3(M(720), 0, M(80)));
  const MOVES = [
    [0.0, 0.0, P(new THREE.Vector3(ROLL0 + 0.35, LH + 0.45, coinZ), 2.2, 24, 8)],
    [0.0, 1.5, P(coinRest.clone().add(new THREE.Vector3(0, -0.04, 0)), 1.9, 4, 5)],           // track the roll, settle on the face
    [3.25, 4.8, P(new THREE.Vector3(-0.35, 0, -1.7), 12.8, 4, 58)],                           // crane up over Britain
    [4.85, 5.75, P(LON.clone(), 2.6, 2, 52)],                                                // push to London
    [5.95, 6.85, P(new THREE.Vector3(-0.05, 0.3, -0.2), 6.0, -16, 34)],                      // pull back: London + flag
    [8.05, 9.9, P(u7v, 0.034, 12, 54), "lead"],                                               // continuous dive (target leads, zoom squeezed)
    [10.05, 11.3, P(W(-0.436, 51.4702, LH), 0.085, -8, 50)],                                // back off: next to the airport
    [12.0, 13.1, P(W(-0.44, 51.4688, LH), 0.075, -16, 42)],                                 // lean in as the jet lands
  ];
  const MOVES2 = set2.moves;
  const lerpPose = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k), a[4] + (b[4] - a[4]) * k, a[5] + (b[5] - a[5]) * k];
  const poseAt = (moves, t) => {
    let cur = moves[0][2], lastEnd = moves[0][1];
    for (let i = 1; i < moves.length; i++) {
      const [t0, t1, p, mode] = moves[i];
      if (t < t0) break;
      if (t < t1) { const x = (t - t0) / (t1 - t0); const r = lerpPose(cur, p, SQ(x)); if (mode === "lead") { const kt = 1 - Math.pow(1 - x, 3.2); for (let j = 0; j < 3; j++) r[j] = cur[j] + (p[j] - cur[j]) * kt; } return r; }
      cur = p; lastEnd = t1;
    }
    const h = Math.min(2.5, t - lastEnd);
    return [cur[0], cur[1], cur[2], cur[3] * (1 - 0.018 * h), cur[4] + 0.6 * h, cur[5]];
  };
  let camDist = 1;
  const applyPose = (p) => {
    const [tx, ty, tz, d, az, el] = p; const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
    S.camera.position.set(tx + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(a));
    S.camera.near = Math.max(0.00004, d * 0.02); S.camera.far = d * 60 + 20; S.camera.updateProjectionMatrix();
    S.camera.lookAt(tx, ty, tz); S.camera.updateMatrixWorld(); camDist = d;
    S.ao.updateGtaoMaterial({ radius: Math.min(0.5, d * 0.05) });
    const sz = clamp(d * 0.9, 0.004, 22);
    S.key.target.position.set(tx, ty, tz); S.key.position.set(tx - 0.45 * sz * 2, ty + 0.95 * sz * 2, tz + 0.75 * sz * 2);
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: sz * 0.05, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();
    S.key.shadow.bias = -0.0004 * Math.min(1, sz);
  };
  const fwdPose = (dist) => { const f = new THREE.Vector3(); S.camera.getWorldDirection(f); return { pos: S.camera.position.clone().addScaledVector(f, dist), quat: S.camera.quaternion.clone() }; };
  const fitPrint = (pr) => { const vh = 2 * Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)), vw = vh * S.camera.aspect; const w = pr.userData.width, h = w * pr.userData.aspect; return Math.min(h / vh, w / vw) * 0.88; };

  // =====================================================================================================
  S.onFrame((t) => {
    const inSet2 = t >= CUT;
    applyPose(inSet2 ? poseAt(MOVES2, t) : poseAt(MOVES, Math.min(t, CUT - 0.001)));

    // ---- coin ----
    const rx = ROLL0 + (ROLL1 - ROLL0) * (1 - Math.pow(1 - clamp(t / 1.5), 2.4));
    const wob = t > 1.2 && t < 3.09 ? Math.sin((t - 1.2) * 9) * 0.05 * Math.exp(-(t - 1.2) * 2.4) : 0;
    const tip = kf([[3.09, 0], [3.48, Math.PI / 2, "in"], [3.6, Math.PI / 2 - 0.13, "out"], [3.72, Math.PI / 2, "in"], [3.8, Math.PI / 2 - 0.035, "out"], [3.87, Math.PI / 2, "in"]], t);
    const roll = -(rx - ROLL1) / CR;                 // ends at 0 -> logo upright when it settles
    const contact = new THREE.Vector3(rx, LH, coinZ - CT / 2);
    coin.position.copy(contact).add(new THREE.Vector3(0, CR, CT / 2).applyEuler(new THREE.Euler(-tip, 0, 0)));
    coin.quaternion.setFromEuler(new THREE.Euler(-tip, 0, roll + wob, "XYZ"));
    const cs = 1 - ease.inOut(clamp((t - 4.85) / 0.4));            // sinks away as the London pin lands on its spot
    coin.scale.setScalar(Math.max(0.0001, cs)); coin.visible = cs > 0.0005 && !inSet2;
    coinGlint.position.set(coin.position.x - 0.9 + 1.8 * clamp((t - 1.35) / 1.2), coin.position.y + 0.25, coin.position.z + 0.6);
    coinGlint.intensity = 3.5 * Math.sin(Math.PI * clamp((t - 1.35) / 1.2));

    // ---- country layer ----
    cities.forEach((c, i) => { const s = popScale(t, 3.95 + i * 0.045, Infinity, 0.45); c.scale.set(s, s, s); });
    const deep = clamp((Math.log(camDist) - Math.log(0.35)) / (Math.log(1.6) - Math.log(0.35)));
    coastMat.opacity = deep; coast.visible = deep > 0.002 && !inSet2;
    thamesMat.opacity = deep; thames.visible = deep > 0.002 && !inSet2;
    const ph = ease.out(clamp((t - 6.05) / 0.5));
    pole.scale.set(1, Math.max(0.0001, ph), 1); pole.visible = ph > 0.001 && !inSet2;
    waveFlag(t, Math.max(0.001, ease.out(clamp((t - 6.4) / 0.55))));
    cloth.visible = t > 6.4;

    // pins + rings
    const pinK = (p) => Math.max(M(60), S.camera.position.distanceTo(p) * 0.035);
    const placePin = (pin, pos, tin, k) => { const s = popScale(t, tin, Infinity, 0.6) * k; pin.scale.setScalar(Math.max(0.0001, s)); pin.position.copy(pos).add(new THREE.Vector3(0, kf([[tin, 0.6 * k], [tin + 0.35, 0, "in"]], t), 0)); };
    placePin(pinL, LON, 5.1, pinK(LON) * 0.6);
    placePin(pinU, U7, 8.6, pinK(U7) * 1.25);
    const rp = clamp((t - 5.2) / 1.1);
    ringL.position.copy(LON).setY(LH + 0.002); ringL.scale.setScalar(Math.max(0.0001, pinK(LON) * (0.2 + 2.4 * ease.out(rp)))); ringL.material.opacity = t < 5.2 ? 0 : 1 - rp;
    const ru = (((t - 8.8) % 1.6) + 1.6) % 1.6 / 1.6;
    ringU.position.copy(U7).setY(LH + 0.00026); ringU.scale.setScalar(Math.max(0.0001, pinK(U7) * (0.2 + 2.0 * ease.out(ru)))); ringU.material.opacity = t < 8.8 ? 0 : (1 - ru) * 0.9;

    // local detail fades in during the dive (opacity, never a pop)
    const loc = 1 - clamp((Math.log(camDist) - Math.log(0.11)) / (Math.log(0.42) - Math.log(0.11)));
    const midK = clamp((Math.log(2.2) - Math.log(camDist)) / (Math.log(2.2) - Math.log(0.9))) * (1 - loc);
    for (const m of midMats) m.opacity = midK; mid.visible = midK > 0.002 && !inSet2;
    for (const m of detMats) m.opacity = loc;
    det.visible = loc > 0.001 && !inSet2;
    estMat.opacity = loc * kf([[8.6, 0], [9.1, 1]], t);
    rwLight.opacity = loc * (0.3 + 0.7 * kf([[12.85, 0], [13.3, 1, "out"]], t));
    linkDash.forEach((d, i) => { const k = clamp((t - 10.1 - i * 0.07) / 0.25); d.material.opacity = k * loc; d.visible = k > 0 && !inSet2; });

    // 1983 photo: drops beside the pin (camera hovers on it), later lifts to fill the frame for the cut
    const landPos = U7.clone().add(new THREE.Vector3(M(1350), M(40), M(120)));
    const landQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -0.1));
    const dropK = kf([[8.95, 0], [9.55, 1, "out"]], t);
    const fromPos = landPos.clone().add(new THREE.Vector3(M(300), M(1800), M(700)));
    const fromQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0.6, -0.4));
    let pp = fromPos.clone().lerp(landPos, dropK), pq = fromQ.clone().slerp(landQ, dropK);
    if (t > 14.6) { const k = ease.inOut(clamp((t - 14.6) / 1.0)); const fp = fwdPose(fitPrint(unit7Print)); pp = landPos.clone().lerp(fp.pos, k); pq = landQ.clone().slerp(fp.quat, k); }
    unit7Print.position.copy(pp); unit7Print.quaternion.copy(pq);
    const ps = Math.max(0.0001, ease.out(clamp((t - 8.95) / 0.35)));
    unit7Print.scale.setScalar(ps); unit7Print.visible = ps > 0.001 && !inSet2;

    // jet: glide down the approach to 27L from the east, flare, touch down, roll out (heading west)
    const jk = clamp((t - 11.9) / 2.6);
    const startP = r27L.B.clone().addScaledVector(r27L.dir, M(4200)), touch = r27L.B.clone().addScaledVector(r27L.dir, -M(450)), endP = r27L.B.clone().addScaledVector(r27L.dir, -M(1900));
    const along = 1 - Math.pow(1 - jk, 1.8);
    const jp = startP.clone().lerp(endP, along);
    const dTouch = jp.clone().sub(touch).dot(r27L.dir);                 // >0 still on approach
    const alt = dTouch > 0 ? M(380) * Math.pow(dTouch / M(4650), 1.15) : 0;
    jet.position.set(jp.x, LH + M(16) + alt, jp.z);
    jet.rotation.set(0, Math.atan2(r27L.dir.z, -r27L.dir.x), 0);   // nose (+x) points west along the runway
    const js = Math.max(0.0001, ease.out(clamp((t - 11.9) / 0.4)));
    jet.scale.setScalar(js); jet.visible = js > 0.001 && !inSet2;

    // ---- across the cut ----
    if (inSet2) {
      if (wipePrint.userData.start === undefined) wipePrint.userData.start = fwdPose(fitPrint(wipePrint));
      const st = wipePrint.userData.start, k = ease.in(clamp((t - 15.7) / 0.75));
      wipePrint.position.copy(st.pos).add(new THREE.Vector3(0.4 * k, -3.2 * k * k, 1.0 * k));
      wipePrint.quaternion.copy(st.quat).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.2 * k, 0.3 * k, 0.5 * k)));
      wipePrint.visible = t < 16.5;
    } else wipePrint.visible = false;
    map.group.visible = !inSet2; grat.visible = !inSet2; cities.forEach((c) => (c.visible = !inSet2));
    pinL.visible = pinU.visible = !inSet2; ringL.visible = ringU.visible = !inSet2;
    set2.update(t, inSet2);

    for (const { l, tin, tout, set } of labels) { const s = popScale(t, tin, tout, 0.45); l.visible = s > 0.002 && (set === 2) === inSet2; sizeScreenLabel(l, s); }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}

// =====================================================================================================
// SET 2 — Unit 7 at human scale
// =====================================================================================================
async function buildSet2(S, sc, addLabel, flags) {
  const P = (v, dist, az, el) => [v.x, v.y, v.z, dist, az, el];
  const V = (x, y, z) => new THREE.Vector3(X2 + x, y, z);
  const root = new THREE.Group(); sc.add(root);
  const L2 = (lines, pos, tin, tout, k = 0.038, light = false, icon = null) => addLabel(lines, pos, tin, tout, k, light, icon, 2);

  // ---------------- building ----------------
  const BW = 14, BH = 4.5, BD = 8;
  const clad = claddingTexture(); clad.wrapS = THREE.RepeatWrapping;
  const cladMat = new THREE.MeshStandardMaterial({ map: clad, roughness: 0.7, metalness: 0.15 });
  const sideTex = clad.clone(); sideTex.needsUpdate = true; sideTex.repeat.set(0.55, 1);
  const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.7, metalness: 0.15 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6, metalness: 0.2 });
  const bld = new THREE.Group(); bld.position.set(X2, 0, 0); root.add(bld);
  const wallBox = (w, x, z, ry, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, BH, 0.2), mat); m.position.set(x, BH / 2, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; bld.add(m); return m; };
  wallBox(BW, 0, BD / 2, 0, cladMat); wallBox(BW, 0, -BD / 2, 0, cladMat);
  wallBox(BD, -BW / 2, 0, Math.PI / 2, sideMat); wallBox(BD, BW / 2, 0, Math.PI / 2, sideMat);
  for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.6, 2.4), new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.5 })); d.position.set(sx * (BW / 2 + 0.02), 1.3, 2); bld.add(d); }
  const roof = new THREE.Group(); bld.add(roof);
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.4, 0.35, BD + 0.4), darkMat); roofSlab.position.y = BH + 0.17; roofSlab.castShadow = true; roof.add(roofSlab);
  for (let k = -6; k <= 6; k += 1.5) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, BD + 0.4), MAT.charcoal()); r.position.set(k, BH + 0.38, 0); roof.add(r); }
  const signP = new THREE.Mesh(roundedBox(2.4, 0.6, 0.08, 0.06), MAT.charcoal()); signP.position.set(-3.6, BH - 0.7, BD / 2 + 0.14); bld.add(signP);
  const signT = await S.text3d("UNIT 7", { font: "Montserrat-Bold", size: 0.32, depth: 0.012, mat: MAT.white(), align: "center", bevel: false, decor: true });
  signT.position.set(-3.6, BH - 0.86, BD / 2 + 0.19); bld.add(signT);
  // front roller shutter (the facade the next AI shot shows)
  const shut = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 0.08), new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.5, metalness: 0.5 })); shut.position.set(2.6, 1.6, BD / 2 + 0.12); bld.add(shut);
  for (let k = 0; k < 16; k++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.02, 0.1), MAT.charcoal()); sl.position.set(2.6, 0.1 + k * 0.2, BD / 2 + 0.13); bld.add(sl); }
  const inFloor = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.3, BD - 0.3), new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.9 })); inFloor.rotation.x = -Math.PI / 2; inFloor.position.set(0, 0.006, 0); inFloor.receiveShadow = true; bld.add(inFloor);
  for (let k = 0; k < 3; k++) { const sf = makeSafe(1.7); sf.position.set(-4.6 + k * 2.3, 0, -2.4); bld.add(sf); }
  const pal = new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.8 });
  const boxSrc = await S.prop("/assets/polyhaven/cardboard_box_01/cardboard_box_01_2k.gltf", { size: 0.7, pos: [0, -50, 0] });
  for (const [x, z] of [[2.4, -2.4], [3.8, -2.4], [5.2, -2.4], [3.8, -0.6]]) {
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 1.2), pal); p2.position.set(x, 0.07, z); p2.castShadow = true; bld.add(p2);
    for (const [dx, dz, y] of [[-0.3, -0.3, 0.14], [0.3, -0.3, 0.14], [-0.3, 0.3, 0.14], [0.3, 0.3, 0.14], [0, 0, 0.84]]) { const c = boxSrc.holder.clone(); c.position.set(x + dx, y, z + dz); c.rotation.y = (x + dx) * 2.1; bld.add(c); }
  }
  const inLight = new THREE.PointLight(0xffffff, 0, 16, 1.2); inLight.position.set(X2, 3.6, 0); root.add(inLight);
  L2(["SECURE STORAGE"], V(-2.3, 2.6, -2.4), 18.0, 18.75, 0.04);

  // ---------------- security: CCTV cameras on the front corners + perimeter fence ----------------
  const cams = [];
  for (const sx of [-1, 1]) {
    const mount = new THREE.Group(); mount.position.set(X2 + sx * (BW / 2 - 0.25), BH - 0.3, BD / 2 + 0.12); root.add(mount);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.55), MAT.charcoal()); arm.position.z = 0.27; mount.add(arm);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.04), MAT.charcoal()); mount.add(plate);
    const pan = new THREE.Group(); pan.position.z = 0.55; mount.add(pan);
    const tilt = new THREE.Group(); pan.add(tilt);
    const body = new THREE.Mesh(roundedBox(0.26, 0.24, 0.62, 0.05), new THREE.MeshPhysicalMaterial({ color: 0xeeeef0, roughness: 0.35, clearcoat: 0.6 })); body.position.set(0, -0.12, 0.18); tilt.add(body);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.72), MAT.charcoal()); hood.position.set(0, 0.015, 0.2); tilt.add(hood);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.06, 32), MAT.chrome()); lens.rotation.x = Math.PI / 2; lens.position.set(0, -0.12, 0.5); tilt.add(lens);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.062, 32), new THREE.MeshPhysicalMaterial({ color: 0x0a0a0c, roughness: 0.05, metalness: 0.9 })); glass.position.set(0, -0.12, 0.532); tilt.add(glass);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true })); led.position.set(0.09, -0.04, 0.49); tilt.add(led);
    mount.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    cams.push({ mount, pan, tilt, led, sx });
  }
  const FZ = 7.6, posts = [], panels = [];
  const meshTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.strokeStyle = "#ffffff"; x.lineWidth = 6;
    for (let i = -256; i < 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i, 256); x.lineTo(i + 256, 0); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; })();
  const meshMat = new THREE.MeshStandardMaterial({ alphaMap: meshTex, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.6, color: 0x2a2a2e });
  for (let k = -4; k <= 4; k++) {
    const x = X2 + k * 2.0;
    const post = new THREE.Group(); post.position.set(x, 0, FZ); root.add(post);
    const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 12), MAT.charcoal()); pm.position.y = 1.3; pm.castShadow = true; post.add(pm);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 0.05), MAT.charcoal()); top.position.set(0, 2.75, -0.12); top.rotation.x = -0.6; post.add(top);
    posts.push({ g: post, d: Math.abs(k) });
    if (k < 4) { const pn = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.4), meshMat); pn.geometry.translate(0, 1.2, 0); pn.position.set(x + 1.0, 0.05, FZ); pn.castShadow = true; root.add(pn); panels.push({ m: pn, d: Math.abs(k + 0.5) }); }
  }
  const coilPts = []; for (let i = 0; i <= 900; i++) { const u = i / 900, a = u * Math.PI * 2 * 70; coilPts.push(new THREE.Vector3(16 * u, 0.14 * Math.sin(a), 0.14 * Math.cos(a))); }
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 1800, 0.012, 5), MAT.chrome()); coil.castShadow = true; coil.position.set(X2 - 8, 2.72, FZ - 0.18); root.add(coil);

  // ---------------- route: jet -> vault -> van, crates flow along it ----------------
  const bigJet = makeJet(13); bigJet.position.set(X2 - 14.5, 1.8, 9.0); bigJet.rotation.y = 0.35; root.add(bigJet);
  for (const [x, z] of [[-0.25, 0], [0.25, 1.4], [0.25, -1.4]]) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.0, 12), MAT.chrome()); const v = new THREE.Vector3(x * 16 * 0.4, 1.0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.35); gr.position.set(X2 - 14.5 + v.x * 0.8, 0.85, 9.0 + v.z); gr.scale.y = 0.85; root.add(gr); }
  const van = new THREE.Group(); van.position.set(X2 + 12.2, 0, 7.6); van.rotation.y = 0.5; van.scale.setScalar(1.5); root.add(van);
  const vb = new THREE.Mesh(roundedBox(2.6, 1.7, 1.6, 0.12), MAT.gloss()); vb.position.set(-0.4, 1.15, 0); van.add(vb);
  const cab = new THREE.Mesh(roundedBox(1.1, 1.3, 1.55, 0.15), MAT.gloss()); cab.position.set(1.4, 0.95, 0); van.add(cab);
  const wsc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 1.3), new THREE.MeshPhysicalMaterial({ color: 0x9a9aa0, metalness: 0.9, roughness: 0.05 })); wsc.position.set(1.96, 1.2, 0); van.add(wsc);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.1, 1.62), MAT.white()); stripe.position.set(-0.4, 1.0, 0); van.add(stripe);
  const rearDoor = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.3, 1.3), new THREE.MeshBasicMaterial({ color: 0x050506, toneMapped: false })); rearDoor.position.set(-1.72, 1.15, 0); van.add(rearDoor);
  for (const [x, z] of [[-1.2, 0.8], [-1.2, -0.8], [1.3, 0.8], [1.3, -0.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 24), MAT.charcoal()); w.rotation.x = Math.PI / 2; w.position.set(x, 0.32, z); van.add(w); }
  van.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const flowCurve = new THREE.CatmullRomCurve3([V(-11.8, 0, 9.4), V(-9.6, 0, 5.6), V(-BW / 2 - 0.6, 0, 2), V(0, 0, 2), V(BW / 2 + 0.6, 0, 2), V(9.4, 0, 4.4), V(10.0, 0, 6.5)]);
  const routeDash = [];
  for (let i = 0; i < 60; i++) { const a = flowCurve.getPointAt(i / 60), b = flowCurve.getPointAt((i + 0.5) / 60); const d = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b), 0.02, 0.16), new THREE.MeshStandardMaterial({ color: 0x2d2d32, roughness: 0.5 })); d.position.copy(a).lerp(b, 0.5).setY(0.012); d.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); root.add(d); routeDash.push({ d, u: i / 60 }); }
  const flowers = []; for (let i = 0; i < 9; i++) { const c = boxSrc.holder.clone(); c.scale.setScalar(1.6); root.add(c); flowers.push(c); }
  L2(["FROM THE AIRCRAFT"], V(-10.6, 4.2, 8.0), 19.6, 20.05, 0.034);
  L2(["UNIT 7 · STORED"], V(0, BH + 1.0, 0), 19.5, 20.05, 0.04, true);
  L2(["ONWARD DELIVERY"], V(11.0, 3.8, 7.2), 19.8, 20.05, 0.034);

  // ---------------- split-flap transit board (with flags of origin) ----------------
  const BX = X2 + 22.0, BZ = -3.0;   // open floor, clear of the van
  const board = new THREE.Group(); board.position.set(BX, 0, BZ); root.add(board);
  const BWd = 7.2, BHt = 4.1;
  for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 0.22), MAT.charcoal()); leg.position.set(sx * 2.6, 1.1, 0); leg.castShadow = true; board.add(leg); }
  const frame = new THREE.Mesh(roundedBox(BWd + 0.3, BHt + 0.3, 0.35, 0.08), MAT.charcoal()); frame.position.y = 2.2 + BHt / 2; frame.castShadow = true; board.add(frame);
  const cv = document.createElement("canvas"); cv.width = 2048; cv.height = Math.round(2048 * BHt / BWd);
  const bctx = cv.getContext("2d");
  const btex = new THREE.CanvasTexture(cv); btex.colorSpace = THREE.SRGBColorSpace; btex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(BWd, BHt), new THREE.MeshBasicMaterial({ map: btex, toneMapped: false })); screen.position.set(0, 2.2 + BHt / 2, 0.18); board.add(screen);
  const ROWS = [["ch", "ZURICH", "GOLD BULLION", "ARRIVED"], ["us", "NEW YORK", "BANKNOTES", "IN VAULT"], ["be", "ANTWERP", "DIAMONDS", "IN VAULT"], ["fr", "PARIS", "JEWELLERY", "DEPARTING"], ["jp", "TOKYO", "GOLD", "DEPARTING"], ["ca", "TORONTO", "BANKNOTES", "ARRIVED"]];
  const CHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  let lastDraw = -1;
  const drawBoard = (t) => {
    const W2 = cv.width, H2 = cv.height; bctx.fillStyle = "#0b0b0d"; bctx.fillRect(0, 0, W2, H2);
    bctx.textBaseline = "middle"; bctx.textAlign = "left";
    bctx.fillStyle = "#f2f2f4"; bctx.font = "700 74px Montserrat"; bctx.fillText("UNIT 7 · HEATHROW", 70, 92);
    bctx.fillStyle = "#9a9aa0"; bctx.font = "600 52px Montserrat"; bctx.fillText("IN TRANSIT", W2 - 420, 92);
    bctx.fillStyle = "#3a3a40"; bctx.fillRect(60, 160, W2 - 120, 4);
    bctx.fillStyle = "#7a7a82"; bctx.font = "600 38px Montserrat"; bctx.fillText("FROM", 240, 212); bctx.fillText("CONTENTS", 900, 212); bctx.fillText("STATUS", 1520, 212);
    const cell = 40, rowH = (H2 - 270) / ROWS.length;
    ROWS.forEach((r, ri) => {
      const y = 270 + ri * rowH + rowH / 2;
      const rowT = 20.9 + ri * 0.09;
      const fk = clamp((t - rowT) / 0.18);
      bctx.fillStyle = "#1c1c20"; bctx.fillRect(80, y - 40, 120, 80);
      if (fk > 0) { const fw = 120, fh = 80, sy = Math.sin(fk * Math.PI / 2); bctx.save(); bctx.translate(80 + fw / 2, y); bctx.scale(1, sy); bctx.drawImage(flags[r[0]], -fw / 2, -fh / 2, fw, fh); bctx.restore(); }
      const cols = [[r[1], 240, 13], [r[2], 900, 12], [r[3], 1520, 9]];
      cols.forEach(([txt, x0, n], ci) => {
        for (let c = 0; c < n; c++) {
          const x = x0 + c * (cell + 5);
          bctx.fillStyle = "#18181c"; bctx.fillRect(x, y - 40, cell, 80);
          const settle = rowT + 0.05 + ci * 0.1 + c * 0.02 + rnd(ri * 50 + ci * 20 + c) * 0.08;
          const target = c < txt.length ? txt[c] : " ";
          let ch = target;
          if (t < rowT) ch = " "; else if (t < settle) ch = CHS[Math.floor(rnd(Math.floor(t * 25) + c * 7 + ri * 13 + ci) * CHS.length)];
          if (ch !== " ") { bctx.fillStyle = "#f2f2f4"; bctx.font = "700 46px Montserrat"; bctx.textAlign = "center"; bctx.fillText(ch, x + cell / 2, y + 3); bctx.textAlign = "left"; }
          bctx.fillStyle = "#050506"; bctx.fillRect(x, y - 1, cell, 3);
        }
      });
    });
    btex.needsUpdate = true;
  };
  drawBoard(0);
  L2(["IT IS LIKE A TRANSIT STATION"], new THREE.Vector3(BX, 2.2 + BHt + 0.7, BZ), 21.15, 22.25, 0.042, true);

  // ---------------- airport X-ray scanner + monitor ----------------
  const XZ = 6.0, XC = X2 + 42, BELT_Y = 0.82;   // own spot on open studio floor (clean background)
  const xr = new THREE.Group(); xr.position.set(XC, 0, XZ); root.add(xr);   // children in xr-local coords
  const belt = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.12, 1.1), new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.8 })); belt.position.set(0.3, BELT_Y - 0.06, 0); belt.receiveShadow = true; xr.add(belt);
  const beltLines = new THREE.Group(); xr.add(beltLines);
  for (let k = 0; k < 39; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 1.08), MAT.charcoal()); bl.position.set(-3.6 + k * 0.2, BELT_Y + 0.002, 0); beltLines.add(bl); }
  for (const sx of [-3.6, 4.2]) for (const sz of [-0.5, 0.5]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.08, BELT_Y - 0.12, 0.08), MAT.chrome()); lg.position.set(sx, (BELT_Y - 0.12) / 2, sz); xr.add(lg); }
  const tunnel = new THREE.Group(); tunnel.position.set(0, BELT_Y, 0); xr.add(tunnel);
  const tMat = new THREE.MeshPhysicalMaterial({ color: 0xe8e8ec, roughness: 0.35, clearcoat: 0.5 });
  for (const [w, h, d, x, y, z] of [[2.0, 0.16, 1.5, 0, 1.36, 0], [2.0, 1.36, 0.16, 0, 0.68, 0.67], [2.0, 1.36, 0.16, 0, 0.68, -0.67]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tMat); m.position.set(x, y, z); m.castShadow = true; tunnel.add(m); }
  const tStripe = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.08, 1.52), MAT.charcoal()); tStripe.position.set(0, 1.2, 0); tunnel.add(tStripe);
  const curtains = [];
  for (const ex of [-1.0, 1.0]) for (let k = 0; k < 9; k++) { const g = new THREE.BoxGeometry(0.012, 1.08, 0.13); g.translate(0, -0.54, 0); const c = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6 })); c.position.set(ex, 1.28, -0.56 + k * 0.14); tunnel.add(c); curtains.push({ c, ex }); }
  const mon = new THREE.Group(); mon.position.set(XC - 2.55, 0, XZ - 0.9); mon.rotation.y = 0.28; root.add(mon);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 12), MAT.chrome()); stand.position.y = 0.75; mon.add(stand);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.05, 24), MAT.charcoal()); foot.position.y = 0.025; mon.add(foot);
  const bezel = new THREE.Mesh(roundedBox(1.7, 1.1, 0.1, 0.04), MAT.charcoal()); bezel.position.y = 1.95; bezel.castShadow = true; mon.add(bezel);
  const xc = document.createElement("canvas"); xc.width = 1024; xc.height = 640; const xctx = xc.getContext("2d");
  const xtex = new THREE.CanvasTexture(xc); xtex.colorSpace = THREE.SRGBColorSpace;
  const xscreen = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.975), new THREE.MeshBasicMaterial({ map: xtex, toneMapped: false })); xscreen.position.set(0, 1.95, 0.052); mon.add(xscreen);
  const drawXray = (t) => {
    const g = xctx; g.fillStyle = "#050507"; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = "rgba(255,255,255,0.06)"; g.lineWidth = 2; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); } for (let y = 0; y < 640; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    g.fillStyle = "#c8c8cc"; g.font = "700 30px Montserrat"; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText("X-RAY · CARGO SCAN", 30, 36);
    const scan = clamp((t - 22.75) / 0.95);
    if (scan > 0) {
      g.save(); g.beginPath(); g.rect(0, 70, 1024 * scan, 570); g.clip();
      g.strokeStyle = "rgba(230,230,235,0.55)"; g.lineWidth = 6; g.strokeRect(110, 130, 800, 440);
      g.shadowColor = "rgba(255,255,255,0.8)"; g.shadowBlur = 18;
      g.fillStyle = "rgba(225,225,230,0.85)"; for (let k = 0; k < 4; k++) g.fillRect(170, 200 + k * 70, 190, 52);
      g.fillStyle = "#ffffff"; for (let k = 0; k < 4; k++) g.fillRect(250, 200 + k * 70, 26, 52);
      g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 16; g.beginPath(); g.arc(520, 360, 62, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(520, 266); g.lineTo(548, 290); g.lineTo(520, 314); g.lineTo(492, 290); g.closePath(); g.fill();
      for (const [x, y] of [[660, 230], [770, 230], [660, 330], [770, 330], [715, 430]]) { g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 90, y); g.lineTo(x + 100, y + 70); g.lineTo(x, y + 70); g.closePath(); g.fill(); }
      g.restore(); g.shadowBlur = 0;
      if (scan < 1) { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(1024 * scan - 3, 70, 6, 570); }
    }
    const box = (tin, x, y, w, h, txt) => { const k = clamp((t - tin) / 0.2); if (k <= 0) return; g.globalAlpha = k; g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.setLineDash([16, 10]); g.strokeRect(x, y, w, h); g.setLineDash([]); g.font = "700 26px Montserrat"; const tw = g.measureText(txt).width; g.fillStyle = "#ffffff"; g.fillRect(x, y - 44, tw + 30, 40); g.fillStyle = "#050507"; g.fillText(txt, x + 15, y - 24); g.globalAlpha = 1; };
    box(23.95, 150, 180, 230, 300, "BANKNOTES"); box(24.8, 440, 250, 160, 190, "JEWELLERY"); box(25.55, 640, 210, 250, 310, "GOLD");
    xtex.needsUpdate = true;
  };
  drawXray(0);
  // hero crate: rides the belt through the scanner, opens at the exit
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a7a66, roughness: 0.85 });
  const hero = new THREE.Group(); root.add(hero);
  const CS = 0.9;
  for (const [w, h, d, x, y, z] of [[CS, 0.06, CS, 0, 0.03, 0], [CS, CS * 0.7, 0.06, 0, CS * 0.35, CS / 2], [CS, CS * 0.7, 0.06, 0, CS * 0.35, -CS / 2], [0.06, CS * 0.7, CS, CS / 2, CS * 0.35, 0], [0.06, CS * 0.7, CS, -CS / 2, CS * 0.35, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; hero.add(b); }
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, CS * 0.7, -CS / 2); hero.add(lidPivot);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(CS + 0.04, 0.06, CS + 0.04), wood); lid.position.set(0, 0.03, CS / 2); lid.castShadow = true; lidPivot.add(lid);
  const stencil = await S.text3d("FRAGILE · HEATHROW", { font: "Montserrat-Bold", size: 0.055, depth: 0.003, mat: MAT.charcoal(), align: "center", bevel: false, decor: true });
  stencil.position.set(0, 0.3, CS / 2 + 0.035); hero.add(stencil);
  const notes = makeBanknotes(2.0), jewel = makeRingJewel(2.2), gold = new THREE.Group();
  for (const [x, y, z, r] of [[-0.26, 0, 0, 0.04], [0.02, 0, 0.03, -0.05], [0.3, 0, 0, 0.06], [-0.12, 0.11, 0.01, -0.03], [0.16, 0.11, 0.02, 0.05], [0.02, 0.22, 0.01, 0.0]]) { const b = makeGoldBar(2.2); b.position.set(x, y, z); b.rotation.y = r; gold.add(b); }
  root.add(notes, jewel, gold);
  // "things of that sort": diamond, wristwatch, pearl necklace, gold coin stack
  const extra = [];
  { const dia = new THREE.Group(); const dm2 = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0.1, clearcoat: 1, flatShading: true });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.07, 8), dm2); top.position.y = 0.035; dia.add(top);
    const bot = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 8), dm2); bot.rotation.x = Math.PI; bot.position.y = -0.1; dia.add(bot); extra.push(dia); }
  { const w = new THREE.Group(); const caseM = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 40), MAT.chrome()); caseM.rotation.x = Math.PI / 2; w.add(caseM);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.095, 40), MAT.white()); dial.position.z = 0.021; w.add(dial);
    for (const [len, ang] of [[0.07, 0.6], [0.05, 2.4]]) { const hg = new THREE.BoxGeometry(0.008, len, 0.004); hg.translate(0, len / 2, 0); const h = new THREE.Mesh(hg, MAT.charcoal()); h.position.z = 0.025; h.rotation.z = -ang; w.add(h); }
    for (const sy of [1, -1]) { const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.02), MAT.chrome()); strap.position.set(0, sy * 0.18, -0.005); w.add(strap); }
    extra.push(w); }
  { const nk = new THREE.Group(); const pm = new THREE.MeshPhysicalMaterial({ color: 0xf6f6f8, roughness: 0.15, clearcoat: 1 });
    for (let k = 0; k < 34; k++) { const a = (k / 34) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), pm); b.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.21 - 0.03 * Math.cos(a * 2), 0); nk.add(b); }
    extra.push(nk); }
  { const cs2 = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({ color: 0xd8b25a, roughness: 0.25, metalness: 1 });
    for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.022, 36), gm); c.position.set(Math.sin(k * 1.7) * 0.008, k * 0.024, Math.cos(k * 2.1) * 0.008); cs2.add(c); }
    extra.push(cs2); }
  for (const e of extra) { e.traverse((o) => { if (o.isMesh) o.castShadow = true; }); root.add(e); }
  const heroFill = new THREE.PointLight(0xffffff, 0, 8, 1.5); root.add(heroFill);
  const ITEM_X = XC + 2.55;
  L2(["BANKNOTES"], new THREE.Vector3(ITEM_X - 1.1, BELT_Y + 2.15, XZ), 23.95, 26.15, 0.034, true);
  L2(["JEWELLERY"], new THREE.Vector3(ITEM_X, BELT_Y + 2.62, XZ), 24.8, 26.15, 0.034, true);
  L2(["GOLD"], new THREE.Vector3(ITEM_X + 1.1, BELT_Y + 2.15, XZ), 25.55, 26.15, 0.034, true);
  const goldPrint = await printPlane("/assets/prints/gold_bars.png", 1.2, 0.04); goldPrint.position.set(ITEM_X + 1.95, BELT_Y + 0.75, XZ - 1.3); goldPrint.rotation.set(-0.1, -0.55, 0.0); root.add(goldPrint);
  for (const o of [notes, jewel, gold]) S.keepClear("valuable", o, 24.2, 27.6);

  const moves = [
    [CUT, CUT, P(V(-1.5, 2.2, 4.0), 13.5, 8, 6)],
    [16.1, 16.95, P(V(-0.6, 2.2, 4.5), 17.0, -16, 11)],
    [17.3, 18.4, P(V(0, 0.5, 0.5), 21.5, 6, 52)],
    [18.8, 19.8, P(V(-0.5, 0.5, 4.0), 36.0, 4, 44)],
    [20.3, 21.05, P(new THREE.Vector3(BX, 2.2 + BHt / 2 + 0.2, BZ), 10.4, 22, 5), "lead"],
    [22.3, 23.15, P(new THREE.Vector3(XC + 1.0, 1.8, XZ), 9.2, 8, 10)],
    [23.75, 24.4, P(new THREE.Vector3(XC + 1.9, 2.0, XZ), 8.2, 4, 10)],
    [26.1, 26.75, P(new THREE.Vector3(XC + 2.4, 2.0, XZ), 7.0, -6, 12)],
    [28.5, 28.5, P(V(-1.5, 2.3, 4.2), 11.0, -6, 6)],           // cut on the lid shutting -> the facade
    [28.5, 30.1, P(V(-1.6, 2.3, 4.2), 7.4, -3, 4)],
  ];

  const update = (t, on) => {
    root.visible = on; if (!on) return;
    cams.forEach((c, i) => { const s = popScale(t, 16.2 + i * 0.15, Infinity, 0.5); c.mount.scale.setScalar(s); c.pan.rotation.y = -c.sx * kf([[16.3 + i * 0.15, 0.9], [16.9 + i * 0.15, 0.25, "outBack"]], t) + Math.sin(t * 0.8 + i) * 0.18 * clamp(t - 17.2); c.tilt.rotation.x = 0.28; c.led.material.opacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 7 + i)); });
    posts.forEach(({ g, d }) => { const k = ease.out(clamp((t - 16.45 - d * 0.07) / 0.45)); g.scale.set(1, Math.max(0.0001, k), 1); });
    panels.forEach(({ m, d }) => { const k = ease.out(clamp((t - 16.6 - d * 0.07) / 0.45)); m.scale.set(1, Math.max(0.0001, k), 1); });
    coil.scale.set(Math.max(0.0001, ease.inOut(clamp((t - 17.0) / 0.6))), 1, 1);
    const rk = kf([[17.3, 0], [18.2, 1, "inOut"], [20.3, 1], [21.0, 0, "inOut"]], t);   // roof settles back as we leave for the board
    roof.position.set(0, rk * 6, -rk * 9); roof.rotation.x = -rk * 0.35; inLight.intensity = 8 * rk;
    routeDash.forEach(({ d, u }) => { const k = clamp((t - 18.9 - u * 1.2) / 0.15) * (1 - clamp((t - 22.2) / 0.4)); d.scale.set(Math.max(0.0001, k), 1, Math.max(0.0001, k)); d.visible = k > 0.001; });
    flowers.forEach((c, i) => {
      const u = (t - 19.0 - i * 0.42) / 3.6;
      const s = Math.min(ease.out(clamp(u / 0.05)), 1 - ease.in(clamp((u - 0.95) / 0.05))) * (1 - clamp((t - 22.2) / 0.3));
      c.visible = u > 0 && u < 1 && s > 0.001; c.scale.setScalar(1.6 * Math.max(0.0001, s));
      if (c.visible) { const p = flowCurve.getPointAt(clamp(u)); c.position.copy(p); const tn = flowCurve.getTangentAt(clamp(u)); c.rotation.y = Math.atan2(tn.x, tn.z); }
    });
    const bk = ease.out(clamp((t - 20.3) / 0.6));
    board.scale.set(1, Math.max(0.0001, bk), 1); board.visible = bk > 0.001;
    if (t > 20.85 && t < 22.6 && Math.abs(t - lastDraw) > 0.035) { drawBoard(t); lastDraw = t; }
    const xk = ease.out(clamp((t - 21.9) / 0.5));
    xr.scale.setScalar(Math.max(0.0001, xk)); mon.scale.setScalar(Math.max(0.0001, ease.out(clamp((t - 22.05) / 0.5))));
    if (t > 22.6 && t < 26.0) drawXray(t);
    beltLines.position.x = (((kf([[22.0, -3.2], [23.65, 2.55, "inOut"], [27.95, 2.55], [29.0, 4.0, "in"]], t) + 3.2) % 0.2));   // belt moves only with the crate
    const cx = kf([[22.0, -3.2], [23.65, 2.55, "inOut"], [27.95, 2.55], [29.0, 4.0, "in"]], t);
    hero.position.set(XC + cx, BELT_Y, XZ);
    hero.scale.setScalar(Math.max(0.0001, Math.min(ease.out(clamp((t - 22.0) / 0.35)), 1 - ease.in(clamp((t - 28.75) / 0.3)))));
    hero.visible = t > 22.0 && t < 29.1;
    curtains.forEach(({ c, ex }) => { const d = cx - ex; c.rotation.z = Math.abs(d) < 0.55 ? -(0.55 - Math.abs(d)) * 1.5 * Math.sign(d || 1) : 0; });
    lidPivot.rotation.x = -kf([[23.7, 0], [24.05, 1.95, "outBack"], [28.0, 1.95], [28.45, 0, "in"]], t);
    const base = new THREE.Vector3(XC + cx, BELT_Y + 0.35, XZ);
    const rise = (obj, tin, x, y, spin = 0) => {
      const k = kf([[tin, 0], [tin + 0.6, 1, "outBack"]], t) * (1 - kf([[27.8, 0], [28.3, 1, "in"]], t));
      obj.visible = t > tin && k > 0.001;
      obj.position.set(base.x + x * k, base.y + (y - 0.35) * k + Math.sin(t * 1.6 + x * 5) * 0.02 * k, base.z);
      obj.scale.setScalar(Math.max(0.0001, k)); obj.rotation.y = spin + (t - tin) * 0.45;
    };
    rise(notes, 23.95, -0.85, 1.4, 0.3); notes.rotation.x = 0.45; rise(jewel, 24.8, 0, 1.62); jewel.rotation.x = 0.35; rise(gold, 25.55, 0.85, 1.35, -0.25); gold.rotation.x = 0.28;
    const EX = [[-1.55, 1.85], [-0.5, 2.45], [0.55, 2.45], [1.6, 1.8]];
    extra.forEach((e, i) => { const tin = 26.35 + i * 0.13; const k = kf([[tin, 0], [tin + 0.55, 1, "outBack"]], t) * (1 - kf([[27.8 + i * 0.05, 0], [28.25 + i * 0.05, 1, "in"]], t));
      e.visible = t > tin && k > 0.001; e.scale.setScalar(Math.max(0.0001, k) * 1.3);
      e.position.set(base.x + EX[i][0] * k, base.y + (EX[i][1] - 0.35) * k + Math.sin(t * 1.4 + i) * 0.025, base.z - 0.35 * k); e.rotation.set(0.25, (t - tin) * 0.6 + i, 0); });
    heroFill.position.set(base.x + 0.3, 3.2, XZ + 2.4); heroFill.intensity = 14 * kf([[23.6, 0], [24.0, 1], [27.9, 1], [28.4, 0]], t);
    const gp = popScale(t, 25.65, 27.75); goldPrint.scale.setScalar(gp); goldPrint.visible = gp > 0.002;
  };
  return { moves, update };
}
