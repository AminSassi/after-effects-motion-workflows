// Hole D (owner-cut) 09:50.92-09:56.08 (129 f). g = VO - 590.92
// -1.21 "operation had failed, and" | 0.47 "they had done all" | 1.35 "this for nothing." | 3.13 "So all they could" | 3.87 "do now was see" | 4.73 "if there were any"
// Two robbers at the locked safes: one wrenches a handle (it doesn't give), the other drops the empty holdall flat on "for nothing";
// then both torches swing off the safes and start searching the room toward the pallet (leads into hole E).
import { Stage, THREE, kf, popScale, clamp, MAT } from "../lib/stage.js";
import { armChain, reachIK, fingerCurl } from "../lib/kit.js";
import { buildVault, cameraRig, SQ } from "../lib/vaultset.js";

window.NF = 129;
export default async function () {
  const S = new Stage();
  const V = await buildVault(S, { dim: 0.55 });
  const s0 = V.safes[0], s1 = V.safes[1];
  // robber A at the left safe, right hand on its handle; robber B behind with the holdall + torch
  const A = V.robber({ path: [[0, s0.handle.x - 0.17, s0.front + 0.3]], face: [[0, Math.PI]] }, V.leonard);
  const Bw = V.robber({ path: [[0, s1.cx + 0.35, s1.front + 1.35], [3.3, s1.cx + 0.35, s1.front + 1.35], [5.16, s1.cx + 1.1, s1.front + 1.0]], face: [[0, Math.PI - 0.2], [3.2, Math.PI - 0.2]] }, V.josh);
  const aR = armChain(A.root, "Right"), bL = armChain(Bw.root, "Left");
  const tA = V.makeTorch(), tB = V.makeTorch();
  const HG = s0.handle.clone().add(new THREE.Vector3(0.0, 0.1, 0.07));   // wrist sits above the ring; the fingers wrap it
  const handA = () => { A.root.updateMatrixWorld(true); return aR.hand.getWorldPosition(new THREE.Vector3()); };
  S.contact("robber's hand on the safe handle", handA, () => HG, 0.45, 1.6, 0.08);
  // holdall (Sketchfab, CC-BY): in B's left hand, dropped on "for nothing", lands flat
  const bag = await S.prop("/assets/sketchfab/duffel/scene.glb", { size: 0.5, axis: "x" });
  bag.holder.traverse((o) => { o.userData.noSolid = true; if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.85 }); });
  const bagTop = new THREE.Box3().setFromObject(bag.holder).max.y;
  const handB = () => { Bw.root.updateMatrixWorld(true); return bL.hand.getWorldPosition(new THREE.Vector3()); };
  S.contact("holdall in the robber's hand", handB, () => bag.holder.position.clone().add(new THREE.Vector3(0, bagTop, 0)), 0, 1.3, 0.1);
  // torch aim paths: safes -> sweep the room -> the pallet
  const aimA = (t) => { const k = SQ(clamp((t - 3.15) / 1.9)); return s0.dial.clone().lerp(new THREE.Vector3(1.2, 0.7, -0.6), k).lerp(V.PAL.clone().add(new THREE.Vector3(0, 0.7, 0)), SQ(clamp((t - 4.4) / 0.7))); };
  const aimB = (t) => { const k = SQ(clamp((t - 3.25) / 1.8)); return s1.dial.clone().lerp(new THREE.Vector3(3.6, 1.0, 0.6), k).lerp(V.PAL.clone().add(new THREE.Vector3(-0.3, 0.9, 0.2)), SQ(clamp((t - 4.5) / 0.6))); };
  const cam = cameraRig(S, [
    [0, 0, [-1.55, 1.05, -2.0, 4.2, 12, 9]],
    [1.15, 1.7, [-0.75, 0.55, -1.25, 3.4, 18, 16]],            // the bag drops
    [3.15, 4.6, [1.6, 1.0, -1.8, 5.2, -4, 8]],                 // follow the beams across the room
  ]);
  S.onFrame((t) => {
    cam(t);
    A.update(t); Bw.update(t);
    // A: torch in the left hand on the safe; right hand wrenches the handle 0.45-1.6 (handle won't turn: locked)
    V.holdTorch(A, tA, "Left", aimA(t)); tA.set(1);
    const gw = kf([[0.3, 0], [0.5, 1, "out"], [1.55, 1], [1.85, 0, "inOut"]], t);
    if (gw > 0) { const jig = 0.025 * Math.sin(t * 38) * (t > 0.6 && t < 1.5 ? 1 : 0); const h0 = handA(); reachIK(aR, h0.lerp(HG.clone().add(new THREE.Vector3(0, jig, 0)), gw), 30); fingerCurl(A.root, "Right", 0.85 * gw, "x", 1); }
    // B: torch right hand; holdall left hand until 1.35, then it falls and slumps flat (empty)
    V.holdTorch(Bw, tB, "Right", aimB(t)); tB.set(1);
    if (t < 1.35) { const h = handB(); bag.holder.position.copy(h).sub(new THREE.Vector3(0, bagTop, 0)); bag.holder.rotation.set(0, Bw.root.rotation.y + Math.PI / 2, 0); bag.holder.scale.set(1, 1, 1); fingerCurl(Bw.root, "Left", 0.9, "x", 1); }
    else {
      if (!bag.holder.userData.drop) bag.holder.userData.drop = bag.holder.position.clone();
      const d0 = bag.holder.userData.drop, ft = t - 1.35, fall = Math.min(d0.y, 4.9 * ft * ft);
      bag.holder.position.set(d0.x, d0.y - fall, d0.z);
      const landed = fall >= d0.y; const squash = landed ? kf([[0, 1], [0.12, 0.55, "out"], [0.3, 0.62, "inOut"]], ft - Math.sqrt(d0.y / 4.9)) : 1;
      bag.holder.scale.set(1 + (1 - squash) * 0.35, squash, 1 + (1 - squash) * 0.2);
      bag.holder.rotation.z = landed ? 0 : -0.5 * clamp(ft / 0.4);
    }
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
