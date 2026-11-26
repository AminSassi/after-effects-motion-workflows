// Hole E (owner-cut) 10:00.00-10:06.92 (173 f). g = VO - 600
// -1.09 "items other than those" | 0.09 "inside the locked safes." | 2.23 "Here, their eyes fell" | 3.39 "on a set of" | 3.97 "boxes stacked on a"
// 5.17 "pallet inside the vault" | 6.43 "room."  (next AI shot: a robber opens the boxes on the pallet)
// Torches pass over the three locked safes (label), then both beams swing and settle on the boxes on the pallet; the camera pushes in over
// their shoulders onto the boxes (no invented box count).
import { Stage, THREE, kf, popScale, clamp, MAT } from "../lib/stage.js";
import { screenLabel, sizeScreenLabel } from "../lib/kit.js";
import { buildVault, cameraRig, SQ } from "../lib/vaultset.js";

window.NF = 173;
export default async function () {
  for (const w of ["SemiBold", "Bold"]) { const ff = new FontFace("Montserrat", `url(/assets/fonts/Montserrat-${w}.ttf)`, { weight: w === "Bold" ? "700" : "600" }); document.fonts.add(await ff.load()); }
  const S = new Stage();
  const V = await buildVault(S, { dim: 0.55 });
  const P = V.PAL;
  const A = V.robber({ path: [[0, -0.4, -0.4]], face: [[0, Math.PI + 0.35], [2.2, Math.PI + 0.35], [2.6, 2.3]] }, V.leonard);
  const Bw = V.robber({ path: [[0, 1.0, 0.25]], face: [[0, Math.PI - 0.1], [2.25, Math.PI - 0.1], [2.65, 2.6]] }, V.josh);
  const tA = V.makeTorch(), tB = V.makeTorch();
  const sd = V.safes.map((s) => s.dial);
  const boxPt = P.clone().add(new THREE.Vector3(0, 0.62, 0.25));
  const aimA = (t) => { const k = clamp(t / 2.0); const along = sd[0].clone().lerp(sd[2], SQ(k)); return along.lerp(boxPt.clone().add(new THREE.Vector3(-0.2, 0, 0)), SQ(clamp((t - 2.25) / 0.7))); };
  const aimB = (t) => { const k = clamp((t - 0.2) / 2.0); const along = sd[2].clone().lerp(sd[1], SQ(k)); return along.lerp(boxPt.clone().add(new THREE.Vector3(0.2, 0.15, 0)), SQ(clamp((t - 2.35) / 0.7))); };
  // labels
  const lab = (lines, pos, tin, tout, k = 0.042) => { const l = screenLabel(S, lines, { k, light: true }); l.position.copy(pos); S.overlay.add(l); return { l, tin, tout }; };
  const L1 = lab(["THE SAFES", "LOCKED"], new THREE.Vector3(V.safes[1].cx, V.safes[1].top + 0.35, V.safes[1].front - 0.4), 0.2, 2.1);
  const L2 = lab(["BOXES ON A PALLET"], P.clone().add(new THREE.Vector3(0, V.palTop + 0.25, 0)), 4.0, 5.55);
  const cam = cameraRig(S, [
    [0, 0, [-0.85, 1.05, -2.2, 4.6, 6, 10]],                       // the locked safes in torchlight
    [2.2, 3.2, [1.9, 0.75, -1.4, 4.4, -22, 12]],                   // eyes fall on the pallet (over their shoulders)
    [3.4, 6.6, [P.x - 0.05, 0.62, P.z + 0.1, 2.4, -14, 14]],       // slow push to the boxes
  ]);
  S.onFrame((t) => {
    cam(t);
    A.update(t); Bw.update(t);
    V.holdTorch(A, tA, "Right", aimA(t)); tA.set(1);
    V.holdTorch(Bw, tB, "Right", aimB(t)); tB.set(1);
    for (const { l, tin, tout } of [L1, L2]) { const s = popScale(t, tin, tout, 0.45); l.visible = s > 0.002; sizeScreenLabel(l, s); }
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
