// Shared set for chunks 17–18: big US-east map on the desk, three city pins (Baltimore, New York, Chicago), agency cards, glass partitions.
import { THREE, seg, E, lerp, clamp, P, photoCanvas, sheet, cutout, typer, pushPin, enableShadows, tungsten, desk, labelStrip, usMap, CITY, settle, setOpacity, paperCanvas } from "./paper.js";

export async function buildAgencyMap(st) {
  const { scene } = st; enableShadows(st); scene.background = new THREE.Color(0x0d0a08);
  desk(scene, { base: "#5b4632", seed: 33, w: 60, h: 40 });
  const lamp = tungsten(scene, { pos: [0, 12, 6], target: [0, 0, 0], power: 300, angle: 0.9, penumbra: 0.9, fill: 0.14 });
  const MW = 30; const mp = await usMap({ w: 3000, h: 1900, seed: 41 }); const MH = MW * 1900 / 3000;
  const mapS = sheet(mp.canvas, MW); mapS.rotation.x = -Math.PI / 2; const mapG = new THREE.Group(); mapG.add(mapS); scene.add(mapG);
  const raw = (ll) => { const a = mp.at(...ll); return new THREE.Vector3((a.x - 0.5) * MW, 0, (a.y - 0.5) * MH); };
  const mid = raw(CITY.baltimore).add(raw(CITY.newYork)).add(raw(CITY.chicago)).multiplyScalar(1 / 3);
  mapG.position.set(-mid.x, 0.005, -mid.z);
  const at = (ll) => raw(ll).sub(mid).setY(0.02);
  const city = { bal: at(CITY.baltimore), ny: at(CITY.newYork), chi: at(CITY.chicago) };
  const flat = (m, p, ry = 0, y = 0.03) => { const g = new THREE.Group(); m.rotation.x = -Math.PI / 2; g.add(m); g.position.set(p.x, y, p.z); g.rotation.y = ry; scene.add(g); return g; };
  const pins = {}; for (const k in city) { const pn = pushPin(0xb3121c, 2.0); pn.rotation.x = -Math.PI / 2; pn.position.copy(city[k]); scene.add(pn); pins[k] = pn; }
  // agency cards (offset from the pins so nothing overlaps)
  const card = (lines, w, seed) => typer(w * 1.35, lines, { cw: 1100, ch: 46 + lines.length * 90 + 40, seed });
  const cBal = card([{ text: "BALTIMORE", t0: -9, font: "900 72px PF" }, { text: "multi-agency task force", t0: -9, font: "italic 400 50px PF" }, { text: "led by HSI", t0: -9, font: "500 48px MONO", color: "#9c2a22" }], 3.2, 1);
  const cNY = card([{ text: "NEW YORK", t0: -9, font: "900 72px PF" }, { text: "FBI · its own operation", t0: -9, font: "italic 400 50px PF" }], 3.2, 2);
  const cChi = card([{ text: "CHICAGO", t0: -9, font: "900 72px PF" }, { text: "one HSI agent", t0: -9, font: "italic 400 50px PF" }], 3.0, 3);
  const cards = { bal: flat(cBal.mesh, city.bal.clone().add(new THREE.Vector3(0.6, 0, 2.6)), 0.03), ny: flat(cNY.mesh, city.ny.clone().add(new THREE.Vector3(2.6, 0, -1.6)), -0.03), chi: flat(cChi.mesh, city.chi.clone().add(new THREE.Vector3(-1.2, 0, -2.4)), 0.04) };
  // seals beside cards
  const seal = async (f, w) => cutout(await photoCanvas(P("03_documents_and_exhibits/Court_Exhibits_Laptop_Journal_IDs/" + f), { mode: "sepia", frame: "none", px: 500, contrast: 1.1 }), w);
  const sFBI = flat(await seal("Seal_FBI_lead.png", 1.3), city.ny.clone().add(new THREE.Vector3(4.9, 0, -0.1)), 0, 0.035);
  const sIRS = flat(await seal("Seal_IRS_lead.png", 1.3), city.ny.clone().add(new THREE.Vector3(4.6, 0, 1.9)), 0, 0.035);
  const irsCard = flat(sheet(labelStrip("IRS  ·  ITS OWN MAN ON THE CASE", { font: "400 50px TW" }), 2.9), city.ny.clone().add(new THREE.Vector3(4.4, 0, 3.0)), 0, 0.035);
  // silhouette card for the Chicago agent (no verified photo exists in our set → honest silhouette)
  const sil = (() => { const c = paperCanvas(700, 900, { base: "#e9e1cf", seed: 7, fibers: 200 }); const g = c.getContext("2d");
    g.fillStyle = "rgba(30,24,20,0.85)"; g.beginPath(); g.arc(350, 360, 150, 0, 6.29); g.fill(); g.beginPath(); g.ellipse(350, 860, 300, 280, 0, Math.PI, 0); g.fill();
    g.strokeStyle = "rgba(40,30,25,0.4)"; g.lineWidth = 6; g.strokeRect(20, 20, 660, 860); return c; })();
  const silG = flat(sheet(sil, 1.5), city.chi.clone().add(new THREE.Vector3(-3.6, 0, 1.2)), 0.08, 0.035);
  const jared = typer(3.0, [{ text: "JARED DER-YEGHIAYAN", t0: 0.9, cps: 26, font: "500 52px MONO" }, { text: "HSI · undercover on the site", t0: 1.7, cps: 32, font: "italic 400 50px PF" }, { text: "for nearly two years", t0: 2.9, cps: 30, font: "italic 400 50px PF", mark: true }], { cw: 1200, ch: 380, seed: 9 });
  const jaredG = flat(jared.mesh, city.chi.clone().add(new THREE.Vector3(-3.3, 0, 3.4)), 0.03, 0.035);
  // glass partitions (upright panes) between the three cities
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xa8b8bc, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const frameM = new THREE.MeshStandardMaterial({ color: 0x2a2420, metalness: 0.6, roughness: 0.4 });
  function pane(a, b, len, h = 3.0) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, 0.05), glassM); m.position.y = h / 2; g.add(m);
    const top = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.08), frameM); top.position.y = h; g.add(top); const bot = top.clone(); bot.position.y = 0.03; g.add(bot);
    [-1, 1].forEach((sx) => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.1), frameM); post.position.set(sx * len / 2, h / 2, 0); post.castShadow = true; g.add(post); });
    const mid = a.clone().add(b).multiplyScalar(0.5); const dir = b.clone().sub(a); g.position.set(mid.x, 0, mid.z); g.rotation.y = -Math.atan2(dir.z, dir.x) + Math.PI / 2; scene.add(g); g.m = m; return g; }
  const panes = [pane(city.chi, city.bal.clone().add(city.ny).multiplyScalar(0.5), 9.0), pane(city.bal, city.ny, 5.0)];
  return { lamp, city, pins, cards, sFBI, sIRS, irsCard, silG, jared, jaredG, panes, glassM, flat, mapG };
}
export function drop(g, t, t0, { dur = 0.6, h = 0.6 } = {}) { const s = settle(t, t0, dur); setOpacity(g, clamp(s.k * 4)); g.position.y = (g.userData.y0 ??= g.position.y) + s.lift * h; g.visible = s.k > 0; }
