import { Stage, THREE, Walker } from "../lib/stage.js";
window.NF = 17;
export default async function () {
  const S = new Stage(); S.floorAndWall({});
  const src = await S.load("/assets/chars/josh.glb");
  const w = new Walker(S, src, { path: [[0, 0, 1.2]], face: [[0, Math.PI / 2]], gestures: [[0, "opendoor", { fade: 0.001 }]] });
  console.log("height", new THREE.Box3().setFromObject(w.root).getSize(new THREE.Vector3()).y.toFixed(2), "stride", w.stride.toFixed(2));
  S.onFrame((t, f) => { w.update((f - 1) * 0.4); S.camera.position.set(0.3, 1.1, 5.2); S.camera.lookAt(0.3, 0.95, 1.2); });
  window.renderFrame = (f) => S.render(f);
}
