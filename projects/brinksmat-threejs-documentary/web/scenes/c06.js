// Chunk 06 (01:15-01:30) - three.js rebuild with Poly Haven props + rigged Xbot mannequins.
// Beats (chunk seconds, from the word SRT):
// 0.3 "supposed to open at exactly" clock close-up | 1.75 "6.30" hands land + 06:30 digits
// 3.3 "that is what happened" pull back to the Unit 7 facade | 4.5 "supervisor arrived" walks in + tag
// 5.6 "opened" key flies into lock + turns | 6.4 "the door at 6.30 sharp" door swings, light floods
// 8.6 "team of guards entered" 4 guards walk up + queue | 11.3/12.2/13.4/14.5 names: tag, walk in, counter
import { Stage, THREE, kf, spline, popScale, ease, clamp, MAT, Walker } from "../lib/stage.js";
import { armChain, reachIK, fingerCurl } from "../lib/kit.js";

const A = "/assets/polyhaven/";
window.NF = 375;

export default async function () {
  for (const w of ["SemiBold", "Bold"]) {
    const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" });
    document.fonts.add(await ff.load());
  }
  const S = new Stage();
  const sc = S.scene;

  // ---------------- set ----------------
  const DOOR = { x0: -0.05, x1: 0.95, top: 2.15 };
  S.floorAndWall({ holes: [[DOOR.x0, DOOR.x1, DOOR.top]] });

  // roller shutter (Poly Haven), desaturated in post
  const shutter = await S.prop(A + "rollershutter_door/rollershutter_door_2k.gltf", { size: 3.0, axis: "y", pos: [-1.85, 0, 0] });
  { const gr = shutter.root.getObjectByName("rollershutter_door_graffiti"); if (gr) gr.parent.remove(gr); }
  { const bb = new THREE.Box3().setFromObject(shutter.holder); shutter.holder.position.x += -1.85 - (bb.min.x + bb.max.x) / 2; shutter.holder.position.z += 0.005 - bb.min.z; }

  // steel personnel door: frame + panel on hinge
  const black = MAT.gloss(), charcoal = MAT.charcoal(), chrome = MAT.chrome();
  const steel = new THREE.MeshPhysicalMaterial({ color: 0x9c9ca3, roughness: 0.42, metalness: 0.55, clearcoat: 0.3 });
  const FR = 0.07, DW = DOOR.x1 - DOOR.x0;
  S.box(FR, DOOR.top + FR, 0.36, black, [DOOR.x0 - FR / 2 + 0.015, (DOOR.top + FR) / 2, -0.13]);
  S.box(FR, DOOR.top + FR, 0.36, black, [DOOR.x1 + FR / 2 - 0.015, (DOOR.top + FR) / 2, -0.13]);
  S.box(DW + 2 * FR, FR, 0.36, black, [(DOOR.x0 + DOOR.x1) / 2, DOOR.top + FR / 2 - 0.015, -0.13]);
  const hinge = new THREE.Group(); hinge.position.set(DOOR.x0 + 0.05, 0, -0.2); sc.add(hinge);
  S.box(DW - 0.05, DOOR.top - 0.025, 0.05, steel, [(DW - 0.05) / 2, (DOOR.top - 0.025) / 2, 0], hinge);
  for (let k = 0; k < 6; k++) S.box(DW - 0.16, 0.022, 0.012, black, [DW / 2, 0.28 + k * 0.33, 0.03], hinge, { radius: 0.004 });
  S.box(0.012, DOOR.top * 0.92, 0.01, black, [0.09, DOOR.top / 2, 0.03], hinge);  // stile lines
  S.box(0.012, DOOR.top * 0.92, 0.01, black, [DW - 0.11, DOOR.top / 2, 0.03], hinge);
  const LOCK = new THREE.Vector3(DW - 0.15, 0.9, 0.045);
  S.box(0.1, 0.3, 0.016, chrome, [LOCK.x, 0.98, 0.033], hinge, { radius: 0.005 });
  const holeM = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 16), black);
  holeM.rotation.x = Math.PI / 2; holeM.position.set(LOCK.x, LOCK.y, 0.042); hinge.add(holeM);
  const lever = S.box(0.16, 0.03, 0.03, chrome, [LOCK.x - 0.06, 1.04, 0.08], hinge, { radius: 0.012 });
  S.box(0.03, 0.03, 0.06, chrome, [LOCK.x, 1.04, 0.055], hinge);
  for (const hy of [0.3, 1.1, 1.9]) S.box(0.025, 0.12, 0.025, chrome, [-0.005, hy, 0.02], hinge);

  // UNIT 7 sign
  const sign = S.box(0.62, 0.2, 0.03, charcoal, [(DOOR.x0 + DOOR.x1) / 2, DOOR.top + 0.3, 0.02], sc, { radius: 0.03 });
  const unit7 = await S.text3d("UNIT 7", { font: "Montserrat-Bold", size: 0.085, depth: 0.006, mat: MAT.white(), align: "center", bevel: false, decor: true });
  unit7.position.set((DOOR.x0 + DOOR.x1) / 2, DOOR.top + 0.26, 0.036); sc.add(unit7);

  // interior seen through the doorway: bright room + tool chest + boxes
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), glowMat); glow.position.set(0.45, 2.2, -4.5); sc.add(glow);
  const inFloor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.4), S.wallMat); inFloor.rotation.x = -Math.PI / 2; inFloor.position.set(0.45, 0.001, -2.4); inFloor.receiveShadow = true; sc.add(inFloor);
  await S.prop(A + "metal_tool_chest/metal_tool_chest_2k.gltf", { size: 1.05, axis: "y", pos: [1.5, 0, -2.2], rotY: -0.5 });
  await S.prop(A + "cardboard_box_01/cardboard_box_01_2k.gltf", { size: 0.5, pos: [-0.5, 0, -2.6], rotY: 0.3 });
  await S.prop(A + "cardboard_box_01/cardboard_box_01_2k.gltf", { size: 0.42, pos: [-0.45, 0.5, -2.62], rotY: -0.2 });
  const inLight = new THREE.PointLight(0xffffff, 0, 8, 1.5); inLight.position.set(0.45, 1.8, -1.6); sc.add(inLight);

  // wall clock (Poly Haven) with real hands
  const clock = await S.prop(A + "wall_clock/wall_clock_2k.gltf", { size: 0.62, axis: "y", pos: [1.72, 2.55, 0.0] });
  const bbC = new THREE.Box3().setFromObject(clock.holder);
  clock.holder.position.z += -bbC.min.z + 0.005;
  clock.holder.position.y += 2.85 - (bbC.min.y + bbC.max.y) / 2;
  const hands = {};
  clock.root.traverse((o) => { for (const n of ["minute", "second", "hours"]) if (o.name === `wall_clock_${n}_hand`) hands[n] = o; });
  const handBase = Object.fromEntries(Object.entries(hands).map(([k, o]) => [k, o.rotation.clone()]));
  const handAxis = new THREE.Vector3(0, 0, 1); // face normal is +z in model space
  const HB = { minute: (59 * Math.PI) / 180, hours: (302 * Math.PI) / 180, second: Math.PI }; // measured rest directions

  // "06:30" extruded digits beside the clock
  const anchorMat = new THREE.MeshStandardMaterial({ color: 0x8a8a90, roughness: 0.55 });
  const digits = [];
  let x = -0.12;
  for (const ch of "06:30") {
    const m = await S.text3d(ch, { size: 0.34, depth: 0.045, mat: anchorMat });
    m.position.set(x, 2.71, 0.0); sc.add(m); digits.push(m);
    x += ch === ":" ? 0.13 : m.userData.width + 0.035;
  }

  // on-duty counter panel (left of the door)
  const cnt = new THREE.Group(); cnt.position.set(-0.5, 1.5, 0.02); sc.add(cnt);
  S.box(0.6, 0.74, 0.04, charcoal, [0, 0, 0], cnt, { radius: 0.04 });
  const onduty = await S.text3d("ON DUTY", { font: "Montserrat-Bold", size: 0.065, depth: 0.005, mat: MAT.white(), align: "center", bevel: false });
  onduty.position.set(0, 0.22, 0.025); cnt.add(onduty);
  const of5 = await S.text3d("/5", { font: "Montserrat-Bold", size: 0.13, depth: 0.006, mat: MAT.grey(), align: "left", bevel: false });
  of5.position.set(0.07, -0.2, 0.025); cnt.add(of5);
  const digs = [];
  for (let d = 0; d <= 5; d++) {
    const m = await S.text3d(String(d), { size: 0.32, depth: 0.012, mat: MAT.white(), align: "right", bevel: false });
    const g = new THREE.Group(); g.position.set(0.04, -0.22, 0.03); g.add(m); cnt.add(g); digs.push(g);
  }
  const DIG_T = [7.4, 8.1, 11.3, 12.2, 13.4, 14.5];

  // ---------------- key ----------------
  // classic flat pin-tumbler key: blade (tip at x=0) with cut teeth, shoulder, round bow with hole
  const key = new THREE.Group(); hinge.add(key);
  const ks2 = new THREE.Shape();
  const bitting = [0.0045, 0.0015, 0.0035, 0.001, 0.004, 0.002];
  ks2.moveTo(0, 0.004); ks2.lineTo(0.004, 0.0075); ks2.lineTo(0.05, 0.0075);           // top edge of blade
  ks2.lineTo(0.052, 0.011); ks2.lineTo(0.058, 0.011);                                   // shoulder
  ks2.absarc(0.078, 0.0, 0.022, Math.PI * 0.62, -Math.PI * 0.62, true);                 // bow
  ks2.lineTo(0.052, -0.011); ks2.lineTo(0.05, -0.0075);
  for (let k = 0; k < bitting.length; k++) {                                            // teeth along the bottom
    const x1 = 0.046 - k * 0.0072, x2 = x1 - 0.0036;
    ks2.lineTo(x1, -0.0075 + bitting[k]); ks2.lineTo(x2, -0.0075 + bitting[k]); ks2.lineTo(x2 - 0.0018, -0.0075);
  }
  ks2.lineTo(0.004, -0.0075); ks2.lineTo(0, -0.002); ks2.lineTo(0, 0.004);
  const hole = new THREE.Path(); hole.absarc(0.086, 0, 0.0065, 0, Math.PI * 2, false); ks2.holes.push(hole);
  const kg = new THREE.ExtrudeGeometry(ks2, { depth: 0.0022, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0005, bevelSegments: 2, curveSegments: 32 });
  kg.translate(0, 0, -0.0011);
  const brass = new THREE.MeshStandardMaterial({ color: 0xd8d8dc, roughness: 0.22, metalness: 1 });
  const keyMesh = new THREE.Mesh(kg, brass); keyMesh.rotation.y = -Math.PI / 2; keyMesh.castShadow = true;
  // a groove line along the blade for realism
  const groove = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.0012, 0.0008), new THREE.MeshStandardMaterial({ color: 0x777780, roughness: 0.4, metalness: 1 }));
  groove.position.set(0.026, 0.002, 0.0016); keyMesh.add(groove);
  key.add(keyMesh);

  // ---------------- people ----------------
  const josh = await S.load("/assets/chars/josh.glb");
  const leonard = await S.load("/assets/chars/leonard.glb");
  hinge.traverse((o) => { o.userData.noSolid = true; });  // door slab is checked exactly (hinge-local) by solidHit
  const people = [];
  const scouse = new Walker(S, josh, {
    path: [[0, 5.2, 1.0], [3.8, 5.2, 1.0], [5.1, 1.3, 0.62], [5.6, 0.66, 0.3, "out"], [5.9, 0.62, 0.12], [7.0, 0.62, 0.12], [7.6, 0.5, -0.4, "inOut"], [8.0, 0.5, -0.75], [9.0, 0.52, -1.6, "lin"]],
    face: [[5.3, -Math.PI / 2], [5.6, Math.PI]],
  });
  people.push(scouse);
  // right hand + lever grip points (world space) for the push and for the contact audit
  let handBone = null; scouse.root.traverse((o) => { if (!handBone && o.isBone && /RightHand$/.test(o.name)) handBone = o; });
  const handPos = () => { scouse.root.updateMatrixWorld(true); return handBone.getWorldPosition(new THREE.Vector3()); };
  const armR = armChain(scouse.root, "Right");
  const BOW = new THREE.Vector3(0, 0, 0.1);   // key-local point the fingers hold (bow), wrist just behind it
  const GRIP_UP = new THREE.Vector3(0, 0.05, 0.03);  // wrist sits just above the bow so the curled fingers close on it
  const keyHold = () => { key.updateMatrixWorld(true); return key.localToWorld(BOW.clone()).add(GRIP_UP); };
  const leverGrip = () => { hinge.updateMatrixWorld(true); return new THREE.Vector3(LOCK.x - 0.1, 1.04, 0.1).applyMatrix4(hinge.matrixWorld); };
  // every bone of every person must stay out of solids: the wall/jambs (anywhere outside the doorway at wall depth) and the door slab
  const bonesOf = (w) => { const b = []; w.root.traverse((o) => { if (o.isBone && !/Thumb|Index|Middle|Ring|Pinky|End|Top/.test(o.name)) b.push(o); }); return b; };
  const solidHit = (w) => {
    if (!w.root.visible) return null;
    w.root.updateMatrixWorld(true); hinge.updateMatrixWorld(true);
    const inv = hinge.matrixWorld.clone().invert(), p = new THREE.Vector3();
    for (const b of w._bones || (w._bones = bonesOf(w))) {
      b.getWorldPosition(p);
      if (p.y > 0.05 && p.y < DOOR.top + 0.1 && p.z > -0.36 && p.z < 0.08 && (p.x < DOOR.x0 + 0.04 || p.x > DOOR.x1 - 0.04)) return `${b.name.replace("mixamorig", "")} inside the wall/jamb`;
      const l = p.clone().applyMatrix4(inv);
      if (l.x > 0.02 && l.x < DW - 0.05 && Math.abs(l.z) < 0.07 && l.y > 0 && l.y < DOOR.top) return `${b.name.replace("mixamorig", "")} inside the door slab`;
    }
    return null;
  };
  S.check("Scouse clear of wall + door", () => { const r = solidHit(scouse); return r && (r + " root " + scouse.root.position.x.toFixed(2) + "," + scouse.root.position.z.toFixed(2) + " door " + hinge.rotation.y.toFixed(2)); }, 0, 15);
  S.contact("Scouse's hand on the key", handPos, keyHold, 6.0, 6.3, 0.05);
  S.contact("Scouse's hand on the door lever", handPos, leverGrip, 6.52, 6.85, 0.05);
  // name tags live in the overlay (never occluded by the door frame); they follow each head every frame
  const overlayTag = (lines, scale) => { const sp = S.label(lines, { scale }); sp.material.depthTest = false; sp.renderOrder = 10; S.overlay.add(sp); return sp; };
  const followHead = (sp, w) => { w.tagAnchor.getWorldPosition(sp.position); };
  const sTag = overlayTag(["Michael Scouse", "SUPERVISOR"], 0.2);

  const NAMES = [["Robin Riseley", 11.3], ["Richard Holliday", 12.2], ["Peter Bentley", 13.4], ["Ron Clark", 14.5]];
  const SLOT = (s) => [1.55 + 0.78 * s, 0.95];
  const guards = NAMES.map(([nm, tc], gi) => {
    const start = [7.0 + gi * 0.9, 0.95];
    const tin = 8.45 + gi * 0.32;
    const path = [[0, ...start], [tin, ...start]];
    let slot = gi;
    path.push([10.2 + gi * 0.22, ...SLOT(slot), "out"]);
    for (let p = 0; p < gi; p++) {
      const tp = NAMES[p][1];
      path.push([tp + 0.2, ...SLOT(slot)]);
      slot -= 1;
      path.push([tp + 0.85, ...SLOT(slot)]);
    }
    path.push([tc, ...SLOT(slot)]);
    path.push([tc + 0.65, 0.52, 0.45]);
    path.push([tc + 1.6, 0.55, -1.6, "lin"]);
    const w = new Walker(S, gi % 2 ? josh : leonard, { path, face: [[0, -Math.PI / 2]] });
    const tag = overlayTag([nm, "GUARD"], 0.19);
    people.push(w);
    S.check(`${nm} clear of wall + door`, () => solidHit(w), 0, 15);
    return { w, tag, tc };
  });

  // ---------------- lights ----------------
  S.key.position.set(-3.5, 7.5, 7);
  S.key.target.position.set(0.5, 0, 0);

  // ---------------- camera ----------------
  const CAM = [
    [0.0, [1.15, 2.85, 2.4, 0.95, 2.85, 0]],
    [1.85, [1.1, 2.84, 2.15, 0.93, 2.84, 0]],
    [3.35, [1.2, 2.5, 4.4, 0.75, 2.2, 0]],
    [4.65, [2.1, 2.0, 6.4, 0.65, 1.5, 0.3]],
    [5.35, [2.3, 1.5, 2.4, 0.85, 1.1, 0.0]],
    [5.95, [0.98, 1.08, 0.72, 0.8, 0.92, -0.13]],
    [6.3, [0.97, 1.1, 0.76, 0.78, 0.95, -0.13]],
    [6.6, [1.05, 1.18, 0.95, 0.72, 1.0, -0.16]],
    [7.9, [0.9, 1.6, 5.1, 0.45, 1.25, 0]],
    [9.7, [4.4, 1.9, 5.4, 1.5, 1.25, 0.6]],
    [12.0, [4.0, 1.85, 4.8, 1.3, 1.3, 0.6]],
    [15.0, [3.4, 1.75, 4.2, 1.0, 1.3, 0.5]],
  ];

  // ---------------- per-frame ----------------
  S.onFrame((t) => {
    // clock: 6:24 -> 6:30 landing on "6.30" (1.75 s) with a spring
    const mins = t < 1.75 ? 24 + 6 * ease.inOut(t / 1.75) : 30 + Math.exp(-7 * (t - 1.75)) * Math.sin(16 * (t - 1.75)) * 0.9;
    const set = (k, ang) => { const o = hands[k]; if (!o) return; o.rotation.copy(handBase[k]); o.rotateOnAxis(handAxis, -(ang - HB[k])); };
    set("minute", (mins / 60) * Math.PI * 2);
    set("hours", ((6 + mins / 60) / 12) * Math.PI * 2);
    set("second", ((t < 1.75 ? 40 + 20 * (t / 1.75) : 60 + (t - 1.75)) / 60) * Math.PI * 2);

    digits.forEach((d, i) => { const s = popScale(t, 1.68 + i * 0.09, 3.9 + i * 0.04); d.scale.set(s, s, s); d.visible = t < 4.3; });

    // door: unlocked 6.0-6.3, pushed by his hand 6.45-7.2, then swings on by itself
    hinge.rotation.y = kf([[6.5, 0], [6.85, 0.18, "in"], [7.65, 1.66, "lin"], [7.95, 1.57, "inOut"]], t);
    hinge.updateMatrixWorld(true);
    scouse.update(t);
    // key: in his right hand as he walks up, his hand puts it in the lock and turns it; it stays in the lock
    const ks = popScale(t, 5.05, 7.4) * 0.72;   // real size (~7 cm), not a prop-sized key key.scale.set(ks, ks, ks);
    key.rotation.set(0, 0, kf([[6.0, 0], [6.3, (Math.PI * 70) / 180, "outBack"]], t));
    const lockW = new THREE.Vector3(LOCK.x, LOCK.y, LOCK.z - 0.012).applyMatrix4(hinge.matrixWorld);
    const bowOff = new THREE.Vector3(0, 0, BOW.z * ks).add(GRIP_UP);                 // key origin -> bow (door still shut, axes = world)
    // IK goal for the right hand over time
    const h0 = handPos();
    let goal = null, w = 0;
    if (t >= 5.6 && t < 6.3) { goal = lockW.clone().add(bowOff); w = kf([[5.6, 0], [6.0, 1, "inOut"]], t); }
    else if (t >= 6.3 && t < 6.5) { const a = ease.inOut((t - 6.3) / 0.2); goal = lockW.clone().add(bowOff).lerp(leverGrip(), a); w = 1; }
    else if (t >= 6.5) { goal = leverGrip(); w = kf([[6.85, 1], [7.15, 0, "inOut"]], t); }
    if (goal && w > 0) reachIK(armR, h0.clone().lerp(goal, w));
    fingerCurl(scouse.root, "Right", kf([[5.0, 0.55], [6.0, 0.9], [6.3, 0.9], [6.42, 0.4], [6.52, 0.85], [6.85, 0.85], [7.1, 0]], t), "x", 1);
    if (t < 6.0) { const hp = handPos().sub(bowOff); key.position.copy(hinge.worldToLocal(hp)); }
    else key.position.set(LOCK.x, LOCK.y, LOCK.z - 0.012);
    const fl = kf([[6.4, 0], [7.0, 1, "out"]], t);
    inLight.intensity = 9 * fl;
    glowMat.color.setScalar(0.25 + 0.75 * fl);

    people.forEach((p) => { if (p !== scouse) p.update(t); });
    const s1 = popScale(t, 4.55, 4.95); followHead(sTag, scouse); sTag.scale.set(sTag.userData.base[0] * s1, sTag.userData.base[1] * s1, 1);
    guards.forEach(({ w, tag, tc }, gi) => { const nextT = gi + 1 < guards.length ? guards[gi + 1].tc : Infinity; const s = popScale(t, tc, Math.min(tc + 1.25, nextT - 0.3)); followHead(tag, w); tag.scale.set(tag.userData.base[0] * s, tag.userData.base[1] * s, 1); });

    cnt.scale.setScalar(popScale(t, 7.4));
    digs.forEach((g, d) => { const s = (d === 0 ? popScale(t, 7.4, DIG_T[1] - 0.12) : popScale(t, DIG_T[d], d < 5 ? DIG_T[d + 1] - 0.12 : Infinity, 0.4)); g.scale.set(s, s, s); });

    const c = spline(CAM, t);
    S.camera.position.set(c[0], c[1], c[2]);
    S.camera.lookAt(c[3], c[4], c[5]);
  });

  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
