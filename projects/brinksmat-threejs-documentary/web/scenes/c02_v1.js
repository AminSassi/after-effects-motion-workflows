// Gap 01 = Chunks 02-03 (00:15-00:45, 30 s). One event per phrase:
// 1.31 "Welcome to Verion" logo coin | 3.1 map of Britain rises | 5.13 "London" pin | 6.07 "Britain"
// 8.19 "warehouse called Brink's-Mat" real 1983 print + Unit 7 pin | 10.09 "next to" route line
// 12.87 "Heathrow airport" runways + jet | 14.73 "This warehouse" print fills frame -> 3D Unit 7
// 16.15 "secure place to store valuable goods" wall lifts, vault | 18.95 "passing through the airport" crate flow
// 20.45 "transit station" | 22.55 crate opens | 23.85 banknotes, 24.9 jewellery, 25.6 gold (+ real gold print)
// 27.8 "So, this warehouse is supposed to be one..." wall closes, push to the facade (cuts to AI fence shot)
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, roundedBox } from "../lib/stage.js";
import { printPlane, screenLabel, sizeScreenLabel, makePin, makeRing, buildMap, makeJet, makeGoldBar, makeBanknotes,
         makeRingJewel, makeSafe, claddingTexture, loadTex, ribbon } from "../lib/kit.js";

window.NF = 750;
const X2 = 100; // warehouse set offset

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  const S = new Stage();
  const sc = S.scene;
  S.camera.near = 0.01; S.camera.updateProjectionMatrix();
  sc.fog = new THREE.Fog(0xe8e8eb, 18, 70);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), S.wallMat);
  floor.rotation.x = -Math.PI / 2; floor.position.x = 50; floor.receiveShadow = true; sc.add(floor);
  const labels = [];
  const addLabel = (lines, pos, tin, tout = Infinity, k = 0.04, light = false) => { const l = screenLabel(S, lines, { k, light }); l.position.copy(pos); S.overlay.add(l); labels.push({ l, tin, tout }); return l; };

  // ---------------- logo coin ----------------
  const logoTex = await loadTex("/assets/prints/verion_logo.png");
  const coin = new THREE.Group(); coin.position.set(0.6, 0.95, 3.4); sc.add(coin);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.5, 96), new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.5 }));
  face.position.z = 0.031; coin.add(face);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 96, 1, true), MAT.chrome()); rim.rotation.x = Math.PI / 2; coin.add(rim);
  const back = new THREE.Mesh(new THREE.CircleGeometry(0.52, 96), MAT.gloss()); back.position.z = -0.03; back.rotation.y = Math.PI; coin.add(back);
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.515, 0.018, 16, 96), MAT.chrome()); rimRing.position.z = 0.03; coin.add(rimRing);
  coin.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  // ---------------- map ----------------
  const geo = await (await fetch("/assets/geo/uk_region.json")).json();
  const map = buildMap(geo, { landH: 0.06 });
  sc.add(map.group);
  // real Thames + motorways (Natural Earth 10m) for close-up detail
  const lines = await (await fetch("/assets/geo/london_lines.json")).json();
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x7c7c82, roughness: 0.6 });
  const mwayMat = new THREE.MeshStandardMaterial({ color: 0xb4b4ba, roughness: 0.5 });
  const riverMat = new THREE.MeshStandardMaterial({ color: 0x3c3c42, roughness: 0.25, metalness: 0.4 });
  const detail = new THREE.Group(); sc.add(detail);
  for (const r of lines.rivers) detail.add(ribbon(r.pts.map(([a, b]) => map.toWorld(a, b)), 0.0045, riverMat, map.landH + 0.0004));
  for (const r of lines.roads) { const mw = /^M\d/.test(r.name); detail.add(ribbon(r.pts.map(([a, b]) => map.toWorld(a, b)), mw ? 0.0022 : 0.0011, mw ? mwayMat : roadMat, map.landH + 0.0006)); }
  const LON = map.toWorld(-0.1276, 51.5072, map.landH);
  const U7 = map.toWorld(-0.4207, 51.4754, map.landH);
  const HR = map.toWorld(-0.4543, 51.47, map.landH);
  const pinL = makePin(1, true), pinU = makePin(1, true); sc.add(pinL, pinU);
  const ringL = makeRing(1, 0xf4f4f6); ringL.position.copy(LON).setY(map.landH + 0.002); sc.add(ringL);
  const britain = [];
  // upright word floating over the open North Sea, turned to the camera every frame (nothing can occlude it)
  const britainG = new THREE.Group(); britainG.position.set(2.3, 0.3, -1.1); sc.add(britainG);
  {
    const mat = new THREE.MeshStandardMaterial({ color: 0x8a8a90, roughness: 0.55 });
    let x = -1.25;
    for (const ch of "BRITAIN") {
      const m = await S.text3d(ch, { size: 0.5, depth: 0.04, mat });
      const g = new THREE.Group(); g.position.set(x, 0, 0); g.add(m); britainG.add(g); britain.push(g); m.scale.setScalar(0.8);
      x += m.userData.width * 0.8 + 0.05;
    }
  }
  addLabel(["LONDON"], LON.clone().add(new THREE.Vector3(0, 0.02, 0)), 5.25, 14.6, 0.035, true);
  const unit7Print = await printPlane("/assets/prints/unit7_bw.png", 0.14);
  sc.add(unit7Print);
  addLabel(["BRINK'S-MAT", "UNIT 7 · HEATHROW"], U7.clone().add(new THREE.Vector3(0.0, 0.0, 0.0)), 9.0, 14.6, 0.045, true);
  // route London -> Unit 7 as dashes
  const dashes = [];
  { const n = 22; for (let i = 0; i < n; i++) { const a = LON.clone().lerp(U7, (i + 0.25) / n), b = LON.clone().lerp(U7, (i + 0.75) / n);
      const d = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b), 0.0012, 0.0016), MAT.white());
      d.position.copy(a).lerp(b, 0.5).setY(map.landH + 0.001); d.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); sc.add(d); dashes.push(d); } }
  addLabel(["≈ 23 km west of central London"], LON.clone().lerp(U7, 0.36).setY(map.landH + 0.004).add(new THREE.Vector3(0, 0, 0.05)), 11.0, 14.6, 0.03, true);
  // Heathrow runways
  const runways = new THREE.Group(); sc.add(runways);
  for (const lat of [51.4775, 51.4647]) {
    const a = map.toWorld(-0.4900, lat, map.landH), b = map.toWorld(-0.4330, lat, map.landH);
    const r = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b), 0.0015, 0.0022), new THREE.MeshStandardMaterial({ color: 0x5a5a60, roughness: 0.6 }));
    r.position.copy(a).lerp(b, 0.5).setY(map.landH + 0.0008); r.scale.z = 1.8; runways.add(r);
    for (let i = 0; i < 9; i++) { const dsh = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.0016, 0.0002), MAT.white()); dsh.position.set(r.position.x - a.distanceTo(b) / 2 + (i + 0.5) * a.distanceTo(b) / 9, map.landH + 0.0012, r.position.z); runways.add(dsh); }
  }
  addLabel(["HEATHROW AIRPORT"], HR.clone().add(new THREE.Vector3(-0.03, 0, 0.03)), 12.95, 14.6, 0.035, true);
  const jet = makeJet(0.04, new THREE.MeshPhysicalMaterial({ color: 0xf2f2f4, roughness: 0.25, clearcoat: 1 })); sc.add(jet);

  // ---------------- warehouse set (human scale, offset X2) ----------------
  const BW = 14, BH = 4.5, BD = 8;
  const clad = claddingTexture(); clad.wrapS = THREE.RepeatWrapping;
  const cladMat = new THREE.MeshStandardMaterial({ map: clad, roughness: 0.7, metalness: 0.15 });
  const sideTex = clad.clone(); sideTex.needsUpdate = true; sideTex.repeat.set(0.55, 1);
  const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.7, metalness: 0.15 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6, metalness: 0.2 });
  const bld = new THREE.Group(); bld.position.set(X2, 0, 0); sc.add(bld);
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
  const inFloor = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.3, BD - 0.3), new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.9 })); inFloor.rotation.x = -Math.PI / 2; inFloor.position.set(0, 0.006, 0); inFloor.receiveShadow = true; bld.add(inFloor);
  for (let k = 0; k < 3; k++) { const sf = makeSafe(1.7); sf.position.set(-4.6 + k * 2.3, 0, -2.4); bld.add(sf); }
  const pal = new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.8 });
  const boxSrc = await S.prop("/assets/polyhaven/cardboard_box_01/cardboard_box_01_2k.gltf", { size: 0.7, pos: [0, -50, 0] });
  for (const [x, z] of [[2.4, -2.4], [3.8, -2.4], [5.2, -2.4], [3.8, -0.6]]) {
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 1.2), pal); p2.position.set(x, 0.07, z); p2.castShadow = true; bld.add(p2);
    for (const [dx, dz, y] of [[-0.3, -0.3, 0.14], [0.3, -0.3, 0.14], [-0.3, 0.3, 0.14], [0.3, 0.3, 0.14], [0, 0, 0.84]]) { const c = boxSrc.holder.clone(); c.position.set(x + dx, y, z + dz); c.rotation.y = (x + dx) * 2.1; bld.add(c); }
  }
  const inLight = new THREE.PointLight(0xffffff, 0, 16, 1.2); inLight.position.set(X2, 3.6, 0); sc.add(inLight);
  addLabel(["SECURE STORAGE"], new THREE.Vector3(X2 - 2.3, 2.4, -2.4), 16.6, 18.8, 0.04);

  // jet, van and the crate route airport -> Unit 7 -> onward delivery
  const bigJet = makeJet(13); bigJet.position.set(X2 - 13.5, 1.8, 8.0); bigJet.rotation.y = 0.35; sc.add(bigJet);
  for (const [x, z] of [[-0.25, 0], [0.25, 1.4], [0.25, -1.4]]) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.0, 12), MAT.chrome()); const v = new THREE.Vector3(x * 16 * 0.4, 1.0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.35); gr.position.set(X2 - 13.5 + v.x * 0.8, 0.85, 8.0 + v.z); gr.scale.y = 0.85; sc.add(gr); }
  const van = new THREE.Group(); van.position.set(X2 + 12.2, 0, 7.2); van.rotation.y = 0.5; van.scale.setScalar(1.5); sc.add(van);
  const vb = new THREE.Mesh(roundedBox(2.6, 1.7, 1.6, 0.12), MAT.gloss()); vb.position.set(-0.4, 1.15, 0); van.add(vb);
  const cab = new THREE.Mesh(roundedBox(1.1, 1.3, 1.55, 0.15), MAT.gloss()); cab.position.set(1.4, 0.95, 0); van.add(cab);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 1.3), new THREE.MeshPhysicalMaterial({ color: 0x9a9aa0, metalness: 0.9, roughness: 0.05 })); ws.position.set(1.96, 1.2, 0); van.add(ws);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.1, 1.62), MAT.white()); stripe.position.set(-0.4, 1.0, 0); van.add(stripe);
  for (const [x, z] of [[-1.2, 0.8], [-1.2, -0.8], [1.3, 0.8], [1.3, -0.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 24), MAT.charcoal()); w.rotation.x = Math.PI / 2; w.position.set(x, 0.32, z); van.add(w); }
  van.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const flowCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(X2 - 11.0, 0, 9.0), new THREE.Vector3(X2 - 9.2, 0, 4.8), new THREE.Vector3(X2 - BW / 2 - 0.5, 0, 2), new THREE.Vector3(X2, 0, 2), new THREE.Vector3(X2 + BW / 2 + 0.5, 0, 2), new THREE.Vector3(X2 + 9.6, 0, 4.6), new THREE.Vector3(X2 + 10.6, 0, 6.4)]);
  const routeDash = [];
  for (let i = 0; i < 60; i++) { const a = flowCurve.getPointAt(i / 60), b = flowCurve.getPointAt((i + 0.5) / 60); const d = new THREE.Mesh(new THREE.BoxGeometry(a.distanceTo(b), 0.02, 0.16), new THREE.MeshStandardMaterial({ color: 0x2d2d32, roughness: 0.5 })); d.position.copy(a).lerp(b, 0.5).setY(0.012); d.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); sc.add(d); routeDash.push({ d, u: i / 60 }); }
  const flowers = [];
  for (let i = 0; i < 9; i++) { const c = boxSrc.holder.clone(); c.scale.setScalar(1.6); sc.add(c); flowers.push(c); }
  addLabel(["AIRPORT"], new THREE.Vector3(X2 - 10.0, 3.6, 7.0), 20.2, 21.7, 0.038);
  addLabel(["ONWARD DELIVERY"], new THREE.Vector3(X2 + 11.0, 3.4, 7.0), 20.5, 21.7, 0.038);
  addLabel(["TRANSIT STATION"], new THREE.Vector3(X2, BH + 1.2, 0), 20.6, 21.7, 0.06, true);

  // hero crate (open wooden crate) + valuables
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a7a66, roughness: 0.85 });
  const hero = new THREE.Group(); hero.position.set(X2, 0, 9.5); sc.add(hero);
  const CS = 1.0;
  for (const [w, h, d, x, y, z] of [[CS, 0.06, CS, 0, 0.03, 0], [CS, CS * 0.7, 0.06, 0, CS * 0.35, CS / 2], [CS, CS * 0.7, 0.06, 0, CS * 0.35, -CS / 2], [0.06, CS * 0.7, CS, CS / 2, CS * 0.35, 0], [0.06, CS * 0.7, CS, -CS / 2, CS * 0.35, 0]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; hero.add(b);
  }
  for (const yy of [0.12, 0.6]) for (const [w, d, x, z] of [[CS + 0.02, 0.08, 0, CS / 2 + 0.03], [CS + 0.02, 0.08, 0, -CS / 2 - 0.03], [0.08, CS + 0.02, CS / 2 + 0.03, 0], [0.08, CS + 0.02, -CS / 2 - 0.03, 0]]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), new THREE.MeshStandardMaterial({ color: 0x6e604e, roughness: 0.85 })); sl.position.set(x, yy, z); hero.add(sl); }
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, CS * 0.7, -CS / 2); hero.add(lidPivot);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(CS + 0.04, 0.06, CS + 0.04), wood); lid.position.set(0, 0.03, CS / 2); lid.castShadow = true; lidPivot.add(lid);
  const stencil = await S.text3d("FRAGILE · HEATHROW", { font: "Montserrat-Bold", size: 0.06, depth: 0.003, mat: MAT.charcoal(), align: "center", bevel: false, decor: true });
  stencil.position.set(0, 0.32, CS / 2 + 0.035); hero.add(stencil);
  const notes = makeBanknotes(2.2), jewel = makeRingJewel(2.4), gold = new THREE.Group();
  for (const [x, y, z, r] of [[-0.28, 0, 0, 0.04], [0.02, 0, 0.03, -0.05], [0.32, 0, 0, 0.06], [-0.13, 0.12, 0.01, -0.03], [0.17, 0.12, 0.02, 0.05], [0.02, 0.24, 0.01, 0.0]]) { const b = makeGoldBar(2.4); b.position.set(x, y, z); b.rotation.y = r; gold.add(b); }
  const heroFill = new THREE.PointLight(0xffffff, 0, 8, 1.5); heroFill.position.set(X2 + 0.3, 2.6, 11.8); sc.add(heroFill);
  sc.add(notes, jewel, gold);
  addLabel(["BANKNOTES"], new THREE.Vector3(X2 - 1.0, 2.0, 9.5), 23.95, 27.7, 0.034, true);
  addLabel(["JEWELLERY"], new THREE.Vector3(X2, 2.25, 9.5), 24.95, 27.7, 0.034, true);
  addLabel(["GOLD"], new THREE.Vector3(X2 + 1.05, 2.0, 9.5), 25.65, 27.7, 0.034, true);
  const goldPrint = await printPlane("/assets/prints/gold_bars.png", 1.5, 0.04); goldPrint.position.set(X2 + 2.15, 0.62, 9.1); goldPrint.rotation.set(-0.18, -0.55, 0.0); sc.add(goldPrint);
  // second print used for the wipe (identical to the map print)
  const wipePrint = await printPlane("/assets/prints/unit7_bw.png", 1.0); sc.add(wipePrint);

  // ---------------- camera ----------------
  const CAM = [
    [0.0, [0.6, 1.05, 5.9, 0.6, 0.95, 3.4]],
    [2.6, [0.62, 1.0, 5.15, 0.6, 0.95, 3.4]],
    [3.6, [0.4, 3.6, 7.4, 0.2, 0.2, 1.4]],
    [4.8, [-0.3, 7.6, 6.8, -0.8, 0, -1.3]],
    [7.4, [0.2, 6.2, 5.8, -0.4, 0, -0.6]],
    [8.4, [0.75, 1.9, 2.6, 0.7, 0.05, 1.05]],
    [9.4, [0.72, 0.62, 1.42, 0.72, 0.05, 1.07]],
    [12.0, [0.68, 0.52, 1.36, 0.68, 0.05, 1.07]],
    [14.4, [0.64, 0.46, 1.31, 0.64, 0.05, 1.07]],
  ];
  const CAM2 = [
    [15.6, [X2 + 1.5, 2.3, 17.5, X2 + 0.5, 2.2, 0]],
    [16.4, [X2 + 2.4, 3.2, 17.0, X2, 2.0, 0]],
    [18.6, [X2 + 3.0, 15.5, 11.5, X2, 0, 0]],
    [20.4, [X2 + 0.3, 27, 27, X2 - 0.3, 0, 4.0]],
    [21.4, [X2 + 0.3, 26, 26, X2 - 0.3, 0, 4.2]],
    [22.3, [X2 + 0.2, 20, 23, X2, 0, 5.5]],
    [23.6, [X2 + 1.1, 2.3, 13.6, X2, 1.2, 9.5]],
    [26.8, [X2 - 0.7, 2.3, 13.5, X2 + 0.2, 1.3, 9.5]],
    [28.4, [X2 - 1.0, 3.0, 17.0, X2 - 2.0, 2.6, 4.0]],
    [30.0, [X2 - 3.0, 2.6, 9.4, X2 - 3.4, 2.7, 4.0]],
  ];

  const fwdPose = (cam, dist) => {
    const f = new THREE.Vector3(); cam.getWorldDirection(f);
    return { pos: cam.position.clone().addScaledVector(f, dist), quat: cam.quaternion.clone() };
  };
  // distance at which a print covers the WHOLE frame (both width and height), with 12% overfill
  const fitPrint = (pr) => {
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)), vw = vh * S.camera.aspect;
    const w = pr.userData.width, h = w * pr.userData.aspect;
    return Math.min(h / vh, w / vw) * 0.88;
  };

  S.onFrame((t) => {
    // camera (two sets with a hidden cut at 15.6 behind the full-frame print)
    const set2 = t >= 15.6;
    const c = set2 ? spline(CAM2, t) : spline(CAM, Math.min(t, 15.6));
    S.camera.position.set(c[0], c[1], c[2]); S.camera.lookAt(c[3], c[4], c[5]); S.camera.updateMatrixWorld();
    const camDist = S.camera.position.distanceTo(new THREE.Vector3(c[3], c[4], c[5]));
    // key light follows the action; shadow frustum scales with framing
    const tg = new THREE.Vector3(c[3], 0, c[5]);
    const sz = clamp(camDist * 0.75, 0.6, 14);
    S.key.target.position.copy(tg); S.key.position.copy(tg).add(new THREE.Vector3(-0.45, 0.95, 0.85).multiplyScalar(sz * 2));
    Object.assign(S.key.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 0.01, far: sz * 6 }); S.key.shadow.camera.updateProjectionMatrix();
    S.key.shadow.radius = 6;

    // logo coin
    const cs = popScale(t, 1.15, Infinity, 0.7);
    const flat = kf([[2.95, 0], [3.7, 1, "in"]], t);
    coin.scale.setScalar(cs * (1 - 0.6 * flat));
    coin.rotation.set(-Math.PI / 2 * flat, kf([[1.15, -Math.PI * 2], [2.2, 0, "out"]], t) + Math.sin(t * 1.3) * 0.05, 0);
    coin.position.y = 0.95 + Math.sin(t * 1.7) * 0.02 - 0.9 * flat;
    coin.visible = t < 3.8;

    // map rise + London + Britain
    map.uk.scale.y = Math.max(0.02, kf([[3.0, 0.02], [4.3, 1, "out"]], t));
    detail.visible = t > 4.3; detail.position.y = 0;
    const pinK = (p) => Math.max(0.02, S.camera.position.distanceTo(p) * 0.035);
    const placePin = (pin, pos, tin, k) => { const s = popScale(t, tin, Infinity, 0.6) * k; pin.scale.setScalar(Math.max(0.0001, s)); pin.position.copy(pos).add(new THREE.Vector3(0, kf([[tin, 0.6 * k], [tin + 0.35, 0, "in"]], t), 0)); };
    placePin(pinL, LON, 5.1, pinK(LON) * 0.55);
    placePin(pinU, U7, 8.35, pinK(U7) * 0.55);
    const rp = clamp((t - 5.25) / 1.0);
    ringL.scale.setScalar(Math.max(0.0001, pinK(LON) * (0.2 + 2.2 * ease.out(rp))));
    ringL.material.opacity = t < 5.25 ? 0 : 1 - rp;
    britain.forEach((g, i) => { const s = popScale(t, 6.05 + i * 0.05, 7.25 + i * 0.02); g.scale.set(s, s, s); });
    { const cp = S.camera.position, bp = britainG.position; britainG.rotation.set(-Math.atan2(cp.y - bp.y, Math.hypot(cp.x - bp.x, cp.z - bp.z)) * 0.6, Math.atan2(cp.x - bp.x, cp.z - bp.z), 0, "YXZ"); }
    britainG.visible = t > 6.0 && t < 7.7;

    // Brink's-Mat print lands on the map, later lifts to fill the frame (wipe)
    const landPos = U7.clone().add(new THREE.Vector3(0.05, 0.004, -0.075));
    const landQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.12));
    const dropK = kf([[8.55, 0], [9.25, 1, "out"]], t);
    const fromPos = landPos.clone().add(new THREE.Vector3(0.1, 0.5, 0.25));
    const fromQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.4, 0.6, -0.4));
    let pp = fromPos.clone().lerp(landPos, dropK), pq = fromQ.clone().slerp(landQ, dropK);
    if (t > 14.6) {
      const k = ease.inOut(clamp((t - 14.6) / 1.0));
      const fp = fwdPose(S.camera, fitPrint(unit7Print));
      pp = landPos.clone().lerp(fp.pos, k); pq = landQ.clone().slerp(fp.quat, k);
    }
    unit7Print.position.copy(pp); unit7Print.quaternion.copy(pq);
    unit7Print.visible = t >= 8.55 && !set2;
    dashes.forEach((d, i) => { d.visible = t > 10.1 + i * 0.055 && !set2; });
    runways.scale.set(1, Math.max(0.01, kf([[12.6, 0.01], [13.1, 1, "out"]], t)), 1); runways.visible = t > 12.6;
    // jet sweeps over Heathrow toward the camera
    // jet lands on the northern runway, west -> east, over "Heathrow airport"
    const jk = clamp((t - 12.2) / 2.3);
    jet.visible = jk > 0 && !set2;
    const ej = 1 - Math.pow(1 - jk, 2);
    jet.position.copy(map.toWorld(-0.62 + 0.17 * ej, 51.4775, map.landH)).add(new THREE.Vector3(0, 0.07 * Math.pow(1 - jk, 1.6) + 0.006, 0));
    jet.rotation.set(0, 0, -0.12 * (1 - jk));

    // set 2: wipe print falls away, revealing the 3D Unit 7
    if (set2) {
      const fp = fwdPose(S.camera, fitPrint(wipePrint));
      if (t < 15.62) { wipePrint.position.copy(fp.pos); wipePrint.quaternion.copy(fp.quat); }
      const k = ease.in(clamp((t - 15.7) / 0.75));
      if (wipePrint.userData.start === undefined && t >= 15.6) wipePrint.userData.start = { p: fp.pos.clone(), q: fp.quat.clone() };
      const st = wipePrint.userData.start || fp;
      wipePrint.position.copy(st.p || st.pos).add(new THREE.Vector3(0.4 * k, -3.2 * k * k, 1.0 * k));
      wipePrint.quaternion.copy(st.q || st.quat).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.2 * k, 0.3 * k, 0.5 * k)));
      wipePrint.visible = t < 16.5;
    } else wipePrint.visible = false;

    // roof lifts off for the look inside, returns at the end
    const rk = kf([[16.3, 0], [17.3, 1, "inOut"], [27.8, 1], [28.7, 0, "inOut"]], t);
    roof.position.set(0, rk * 6, -rk * 9); roof.rotation.x = -rk * 0.35;
    inLight.intensity = 8 * rk;

    // crate route draws on, crates travel along it
    routeDash.forEach(({ d, u }) => { d.visible = t > 18.8 + u * 1.2 && t < 22.5; });
    flowers.forEach((c, i) => {
      const u = (t - 19.0 - i * 0.42) / 3.6;
      c.visible = u > 0 && u < 1 && t < 22.5;
      if (c.visible) { const p = flowCurve.getPointAt(clamp(u)); c.position.copy(p); const tn = flowCurve.getTangentAt(clamp(u)); c.rotation.y = Math.atan2(tn.x, tn.z); }
    });

    // hero crate + valuables
    const hs = popScale(t, 22.2, 27.85, 0.6); hero.scale.setScalar(hs); hero.visible = t > 22.2 && t < 28.2;
    lidPivot.rotation.x = -kf([[22.8, 0], [23.4, 1.95, "outBack"]], t);
    const rise = (obj, tin, x, y, spin = 0) => {
      const k = kf([[tin, 0], [tin + 0.6, 1, "outBack"]], t) * (1 - kf([[27.6, 0], [28.2, 1, "in"]], t));
      obj.visible = t > tin && k > 0.001;
      obj.position.set(X2 + x * k, 0.5 + (y - 0.5) * k + Math.sin(t * 1.6 + x * 5) * 0.02 * k, 9.5);
      obj.scale.setScalar(Math.max(0.0001, k));
      obj.rotation.y = spin + (t - tin) * 0.45;
    };
    rise(notes, 23.85, -1.0, 1.4, 0.3); notes.rotation.x = 0.45; rise(jewel, 24.9, 0, 1.6); jewel.rotation.x = 0.35; rise(gold, 25.6, 1.05, 1.35, -0.25); gold.rotation.x = 0.28;
    heroFill.intensity = 14 * kf([[22.2, 0], [23.0, 1], [27.8, 1], [28.4, 0]], t);
    goldPrint.visible = t > 25.7 && t < 28.2; goldPrint.scale.setScalar(popScale(t, 25.7, 27.8));

    for (const { l, tin, tout } of labels) { const s = popScale(t, tin, tout, 0.45); l.visible = s > 0.002 && (l.position.x > 50) === set2; sizeScreenLabel(l, s); }
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
