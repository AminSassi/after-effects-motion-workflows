// Dark-slate network of buyers/sellers on a matte floor, links with travelling packets. Deterministic.
import { THREE, seg, E, clamp, hash, radialTexture } from "./mg.js";

export function darkFloor(scene, { color = 0x0d0e11 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.1 }));
  m.rotation.x = -Math.PI / 2; m.position.y = -0.002; m.receiveShadow = true; scene.add(m); return m;
}
const glowTex = radialTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)", 256);
export function glow(color, size) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.set(size, size, 1); s.renderOrder = 20; return s; }
// light pool lying on the floor
export function pool(color, size) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 4; return m; }

// n nodes in a disc (avoid centre radius r0); each: {p, kind:0 buyer/1 seller, t0}
export function makeNet(scene, { n = 70, R = 7, r0 = 1.2, seed = 1, t0 = 0, spread = 3, links = 90, center = [0, 0] } = {}) {
  const nodes = [], group = new THREE.Group(); scene.add(group);
  const BUY = new THREE.Color(0.75, 0.9, 1.0), SELL = new THREE.Color(1.0, 0.66, 0.28);
  for (let i = 0; i < n; i++) {
    const a = hash(i * 3.1 + seed) * Math.PI * 2, r = r0 + Math.sqrt(hash(i * 7.7 + seed)) * (R - r0);
    const p = new THREE.Vector3(center[0] + Math.cos(a) * r, 0.06, center[1] + Math.sin(a) * r * 0.75), kind = hash(i * 1.3 + seed) < 0.55 ? 0 : 1;
    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 12), new THREE.MeshBasicMaterial({ color: (kind ? SELL : BUY).clone().multiplyScalar(2.2), toneMapped: false, transparent: true }));
    disc.position.copy(p); const g = pool((kind ? SELL : BUY).clone().multiplyScalar(0.6), 0.8); g.position.set(p.x, 0.005, p.z);
    group.add(disc, g); nodes.push({ p, kind, disc, g, t0: t0 + hash(i * 5.5 + seed) * spread, r });
  }
  // links between near pairs buyer↔seller
  const L = []; const lineMat = new THREE.LineBasicMaterial({ color: 0x8fb4c8, transparent: true, opacity: 0, toneMapped: false });
  for (let k = 0; L.length < links && k < links * 20; k++) {
    const i = Math.floor(hash(k * 2.3 + seed * 9) * n), j = Math.floor(hash(k * 4.9 + seed * 3) * n); if (i === j || nodes[i].kind === nodes[j].kind) continue;
    if (nodes[i].p.distanceTo(nodes[j].p) > 3.2) continue;
    const geo = new THREE.BufferGeometry().setFromPoints([nodes[i].p, nodes[j].p]); const line = new THREE.Line(geo, lineMat); group.add(line);
    const pk = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.1), toneMapped: false, transparent: true })); group.add(pk);
    L.push({ a: nodes[i], b: nodes[j], line, pk, ph: hash(k * 1.7), sp: 0.45 + hash(k * 8.1) * 0.5 });
  }
  return {
    nodes, links: L, group, lineMat,
    update(t, { linkK = 1, packets = 1, dim = 1 } = {}) {
      for (const N of nodes) { const k = E.expoOut(seg(t, N.t0, N.t0 + 0.5)); N.disc.material.opacity = k * dim; N.g.material.opacity = k * 0.8 * dim; N.disc.scale.setScalar(Math.max(0.001, k)); }
      lineMat.opacity = 0.22 * linkK * dim;
      for (const l of L) { const on = Math.min(seg(t, l.a.t0 + 0.3, l.a.t0 + 0.8), seg(t, l.b.t0 + 0.3, l.b.t0 + 0.8)); l.line.visible = on > 0;
        const u = ((t * l.sp + l.ph) % 1); l.pk.position.lerpVectors(l.a.p, l.b.p, u); l.pk.position.y += 0.07; l.pk.material.opacity = on * packets * dim * Math.sin(u * Math.PI); }
    },
  };
}
// translucent onion shell
export function shell(r, color = 0x8b5cc8, opacity = 0.18) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 32), new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, metalness: 0, transmission: 0, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, emissive: color, emissiveIntensity: 0.25 }));
  const wire = new THREE.Mesh(new THREE.SphereGeometry(r * 1.001, 24, 12), new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: opacity * 0.9, toneMapped: false, depthWrite: false }));
  m.add(wire); m.wire = wire; return m;
}
