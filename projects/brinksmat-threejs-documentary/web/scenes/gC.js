// Hole C (owner-cut) 08:28.28-08:30.00 (43 f): "...the thieves thought he was stalling them."
// Close on Robin's hand at the safe dial: it turns one way, stops, turns back (he can't remember); a robber's revolver comes in behind him.
import { Stage, THREE, kf, popScale, clamp, MAT, Walker } from "../lib/stage.js";
import { armChain, reachIK, fingerCurl, findBone } from "../lib/kit.js";
import { buildVault, cameraRig } from "../lib/vaultset.js";

window.NF = 43;
export default async function () {
  const S = new Stage();
  const V = await buildVault(S, { dim: 0.7 });
  const safe = V.safes[1];
  // Robin at the middle safe, right hand on the dial
  const robin = new Walker(S, V.josh, { path: [[0, safe.dial.x - 0.16, safe.front + 0.42]], face: [[0, Math.PI]] });
  const rR = armChain(robin.root, "Right");
  // robber behind him, revolver at Robin's head
  const rob = V.robber({ path: [[0, safe.dial.x - 0.7, safe.front + 1.25]], face: [[0, Math.PI - 0.5]] });
  const gR = armChain(rob.root, "Right");
  const gun = await S.prop("/assets/sketchfab/revolver/scene.glb", { size: 0.25, axis: "z" });
  gun.holder.traverse((o) => { o.userData.noSolid = true; if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.3, metalness: 0.85 }); });
  const torch = V.makeTorch();
  const handR = () => { robin.root.updateMatrixWorld(true); return rR.hand.getWorldPosition(new THREE.Vector3()); };
  const DIAL_GRIP = safe.dial.clone().add(new THREE.Vector3(0.07, -0.02, 0.07));
  S.contact("Robin's hand on the dial", handR, () => DIAL_GRIP, 0, 1.72, 0.07);
  const cam = cameraRig(S, [[0, 0, [safe.dial.x - 0.15, safe.dial.y + 0.35, safe.front + 0.45, 2.6, 52, 6]], [0, 1.72, [safe.dial.x - 0.15, safe.dial.y + 0.32, safe.front + 0.45, 2.25, 46, 5]]]);
  S.onFrame((t) => {
    cam(t);
    robin.update(t); rob.update(t);
    reachIK(rR, DIAL_GRIP.clone(), 20); fingerCurl(robin.root, "Right", 0.75, "x", 1);
    // the dial goes one way, hesitates, comes back: he can't remember the numbers
    safe.dialMesh.rotation.y = kf([[0, 0], [0.45, 1.1, "inOut"], [0.75, 1.1], [1.1, 0.35, "inOut"], [1.35, 0.35], [1.72, 0.8, "inOut"]], t);
    // revolver levelled at the back of Robin's head; torch in the other hand on the dial
    rob.root.updateMatrixWorld(true); robin.root.updateMatrixWorld(true);
    const head = findBone(robin.root, /Head$/).getWorldPosition(new THREE.Vector3());
    const sh = gR.arm.getWorldPosition(new THREE.Vector3());
    const push = kf([[0.2, 0], [0.9, 1, "inOut"]], t);
    const dir = head.clone().sub(sh).normalize();
    const grip = sh.clone().addScaledVector(dir, 0.42 + 0.1 * push).add(new THREE.Vector3(0, -0.05, 0));
    reachIK(gR, grip, 20); fingerCurl(rob.root, "Right", 0.8, "x", 1);
    gun.holder.position.copy(gR.hand.getWorldPosition(new THREE.Vector3())); gun.holder.lookAt(gun.holder.position.clone().add(dir)); gun.holder.rotateY(Math.PI);   // revolver model: barrel along -z
    V.holdTorch(rob, torch, "Left", safe.dial.clone()); torch.set(1);
  });
  window.STAGE = S;
  window.renderFrame = (f) => S.render(f);
}
