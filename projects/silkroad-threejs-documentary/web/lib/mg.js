// Shared stage for the FTX "Glass Void" motion graphics.
// Deterministic: the scene is a pure function of time, so render.mjs can seek frame by frame.
// Motion blur = accumulation of `mb` subframes over a 180° shutter. Grain/vignette/fringe applied once per final frame.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";

export { THREE };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const E = {
  sineIn: (k) => 1 - Math.cos((k * Math.PI) / 2),
  cubicIn: (k) => k * k * k,
  backOut: (k) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
  bounceOut: (k) => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; },
  expoOut: (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)),
  expoIn: (k) => (k <= 0 ? 0 : Math.pow(2, 10 * (k - 1))),
  cubicOut: (k) => 1 - Math.pow(1 - k, 3),
  quartOut: (k) => 1 - Math.pow(1 - k, 4),
  cubicInOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  sineInOut: (k) => -(Math.cos(Math.PI * k) - 1) / 2,
  smooth: (k) => k * k * (3 - 2 * k),
};
export const params = new URLSearchParams(location.search);
export const COL = { void: 0x030304, teal: 0x2ec5d8, crimson: 0xe0262f, gold: 0xe8b25a, white: 0xedebe6 };

const VS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

export function radialTexture(inner = "rgba(255,255,255,1)", outer = "rgba(255,255,255,0)", size = 512) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d"); const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function createStage(opts = {}) {
  const { bloom = { strength: 0.5, radius: 0.55, threshold: 0.8 }, dof = null, grain = 0.05, vignette = 1.0, exposure = 1.0, envIntensity = 0.6 } = opts;
  const W = +params.get("w") || 1920, H = +params.get("h") || 1080, mb = +params.get("mb") || 1, fps = +params.get("fps") || 30;
  await Promise.all([300, 400, 500, 700].map((w) => document.fonts.load(`${w} 40px HN`))); await document.fonts.ready;
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  renderer.localClippingEnabled = true;
  document.body.prepend(renderer.domElement);
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene(); scene.background = new THREE.Color(COL.void);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = envIntensity;
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 300);

  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.renderToScreen = false;
  composer.addPass(new RenderPass(scene, camera));
  let bokeh = null;
  if (dof) { bokeh = new BokehPass(scene, camera, { focus: dof.focus, aperture: dof.aperture, maxblur: dof.maxblur }); composer.addPass(bokeh); }
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), bloom.strength, bloom.radius, bloom.threshold);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const accum = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const quadScene = new THREE.Scene(); quadScene.add(quad);
  const accMat = new THREE.ShaderMaterial({ uniforms: { tex: { value: null }, w: { value: 1 } }, vertexShader: VS,
    fragmentShader: "uniform sampler2D tex; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tex, vUv).rgb * w, 1.0); }",
    blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false });
  const finMat = new THREE.ShaderMaterial({ uniforms: { tex: { value: null }, time: { value: 0 }, grain: { value: grain }, vig: { value: vignette }, res: { value: new THREE.Vector2(W, H) }, fade: { value: 1 } },
    vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tex; uniform float time, grain, vig, fade; uniform vec2 res; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 d = vUv - 0.5; float r = length(d * vec2(res.x / res.y, 1.0));
        vec2 off = d * 0.0016 * smoothstep(0.25, 0.9, r);
        vec3 c = vec3(texture2D(tex, vUv + off).r, texture2D(tex, vUv).g, texture2D(tex, vUv - off).b);
        c *= mix(0.5, 1.0, smoothstep(1.05, 0.3, r * vig));
        c += (h(floor(vUv * res) + fract(time * 7.13) * 97.0) - 0.5) * grain;
        gl_FragColor = vec4(c * fade, 1.0);
      }` });

  const film = { duration: opts.duration || 5, offset: opts.offset || 0, time: 0 };
  window.__film = film;
  let update3d = () => {}, overlay = () => {};
  const shutter = 0.5 / fps;
  function renderAt(t) {
    film.time = t;
    renderer.setRenderTarget(accum); renderer.setClearColor(0x000000, 1); renderer.clear();
    for (let k = 0; k < mb; k++) {
      const tt = mb > 1 ? t + shutter * ((k + 0.5) / mb - 0.5) : t;
      update3d(Math.max(0, tt));
      if (bokeh) bokeh.uniforms.focus.value = stage.focus;
      composer.render();
      renderer.setRenderTarget(accum); renderer.autoClear = false;
      quad.material = accMat; accMat.uniforms.tex.value = composer.readBuffer.texture; accMat.uniforms.w.value = 1 / mb;
      renderer.render(quadScene, quadCam); renderer.autoClear = true;
    }
    overlay(t);
    renderer.setRenderTarget(null);
    quad.material = finMat; finMat.uniforms.tex.value = accum.texture; finMat.uniforms.time.value = t; finMat.uniforms.fade.value = stage.fade;
    renderer.render(quadScene, quadCam);
  }
  const v = new THREE.Vector3();
  const stage = {
    THREE, scene, camera, renderer, film, bloomPass, bokeh, focus: dof ? dof.focus : 10, fade: 1, W, H,
    project(p) { v.copy(p).project(camera); return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H }; },
    start(u3, ov) {
      update3d = u3; overlay = ov || (() => {});
      window.__seek = renderAt;
      window.__ready = true;
      if (params.get("ui") !== "0") {
        const t0 = performance.now() - (+params.get("t") || 0) * 1000;
        const loop = () => { renderAt(((performance.now() - t0) / 1000) % film.duration); requestAnimationFrame(loop); };
        loop();
      } else renderAt(0);
    },
  };
  return stage;
}

// Word-by-word overlay element helper (Pin-on-Social grammar): enter = scale 1.3→1, blur 12→0, opacity, expoOut 0.45s.
export function word(ov, text, css) {
  const el = document.createElement("div"); el.className = "w"; el.textContent = text; Object.assign(el.style, css); ov.appendChild(el); return el;
}
export function enter(el, t, t0, { dur = 0.45, fromScale = 1.3, blur = 12, rise = 0, out = null, outDur = 0.25 } = {}) {
  const k = seg(t, t0, t0 + dur), e = E.expoOut(k);
  let o = clamp(k * 2.2), s = lerp(fromScale, 1, e), b = lerp(blur, 0, e), y = lerp(rise, 0, e);
  if (out !== null && t > out) { const q = E.expoIn(seg(t, out, out + outDur)); o *= 1 - q; b += q * 10; s *= 1 + q * 0.06; }
  el.style.opacity = t < t0 ? 0 : o.toFixed(3);
  el.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : "none";
  el.style.transform = `translate(-50%, -50%) translateY(${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
}

// ---------- shared builders ----------
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TTFLoader } from "three/addons/loaders/TTFLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
let _fontP = {};
export function loadFont(file = "HelveticaNeueBold.otf") {
  if (!_fontP[file]) _fontP[file] = new TTFLoader().loadAsync(new URL("../fonts/" + file, import.meta.url).href).then((j) => new FontLoader().parse(j));
  return _fontP[file];
}
// extruded glyph geometries centred per glyph (x), shared baseline from "0"
export function glyphSet(font, chars, { size = 1, depth = 0.3, bevel = true } = {}) {
  const opt = { font, size, depth, curveSegments: 10, bevelEnabled: bevel, bevelThickness: 0.035 * size, bevelSize: 0.022 * size, bevelSegments: 4 };
  const geo = {}; for (const ch of chars) geo[ch] = new TextGeometry(ch, opt);
  const z = new TextGeometry("0", opt); z.computeBoundingBox(); const yMid = (z.boundingBox.min.y + z.boundingBox.max.y) / 2;
  for (const ch in geo) { const g = geo[ch]; g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -yMid, -depth / 2); }
  return geo;
}
// crisp text on a transparent plane in 3D (canvas texture). Returns mesh with .setText(), .canvas
export function textPlane(text, { font = "700 64px HN", color = "#edebe6", height = 0.5, pad = 16, letterSpacing = "0px", glow = null, align = "center" } = {}) {
  const c = document.createElement("canvas"); const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); mesh.renderOrder = 9;
  mesh.setText = (t) => {
    g.font = font; g.letterSpacing = letterSpacing; const m = g.measureText(t);
    const px = parseInt(font.match(/(\d+)px/)[1]);
    c.width = Math.ceil(m.width + pad * 2 + (glow ? glow.blur * 2 : 0)); c.height = Math.ceil(px * 1.35 + pad * 2 + (glow ? glow.blur * 2 : 0));
    g.font = font; g.letterSpacing = letterSpacing; g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = color;
    if (glow) { g.shadowColor = glow.color; g.shadowBlur = glow.blur; }
    g.fillText(t, c.width / 2, c.height / 2); tex.needsUpdate = true;
    const h = height * (c.height / (px * 1.35)); mesh.scale.set(h * c.width / c.height, h, 1);
    mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry(1, 1); if (align === "left") mesh.geometry.translate(0.5, 0, 0); if (align === "right") mesh.geometry.translate(-0.5, 0, 0);
  };
  mesh.setText(text); return mesh;
}
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// glass card with a live canvas face: const c = glassCard(6, 3.2); c.draw((g, W, H) => {...}); scene.add(c.group)
import { RoundedBoxGeometry as _RBG } from "three/addons/geometries/RoundedBoxGeometry.js";
export function glassCard(w, h, { px = 2048, tint = 0x0c0d10, radius = 0.18, depth = 0.1 } = {}) {
  const cw = px, ch = Math.round(px * h / w);
  const c = document.createElement("canvas"); c.width = cw; c.height = ch; const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const group = new THREE.Group();
  const body = new THREE.Mesh(new _RBG(w, h, depth, 6, radius), new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2, transparent: true }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
  face.position.z = depth / 2 + 0.002; face.renderOrder = 7; group.add(body, face);
  const api = { group, body, face, g, W: cw, H: ch,
    draw(fn) { g.clearRect(0, 0, cw, ch); g.strokeStyle = "rgba(255,255,255,0.09)"; g.lineWidth = 3; g.beginPath(); g.roundRect(3, 3, cw - 6, ch - 6, cw * radius / w * 0.9); g.stroke(); fn(g, cw, ch); tex.needsUpdate = true; },
    set opacity(o) { body.material.opacity = o; face.material.opacity = o; group.visible = o > 0.002; } };
  return api;
}
// soft additive glow plane
export function glowPlane(w, h, rgba) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: radialTexture(rgba, rgba.replace(/[\d.]+\)$/, "0)")), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.renderOrder = 6; return m; }
// dark backdrop + unlit fading floor shared by most scenes
export function voidSet(scene, { tint = "rgba(22,24,28,1)", floor = true, floorY = 0 } = {}) {
  const back = new THREE.Mesh(new THREE.PlaneGeometry(260, 140), new THREE.MeshBasicMaterial({ map: radialTexture(tint, "rgba(3,3,4,1)"), toneMapped: false }));
  back.position.set(0, 10, -70); scene.add(back);
  if (!floor) return { back };
  const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { y: { value: floorY } },
    vertexShader: "varying vec3 wp; void main(){ vec4 w = modelMatrix * vec4(position,1.0); wp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "varying vec3 wp; void main(){ float d = length(wp.xz * vec2(0.5,1.0)); gl_FragColor = vec4(0.008,0.009,0.011, mix(0.88,1.0,smoothstep(1.5,10.0,d))); }" });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), fm); fl.rotation.x = -Math.PI / 2; fl.position.y = floorY; fl.renderOrder = 5; scene.add(fl);
  return { back, floor: fl };
}
