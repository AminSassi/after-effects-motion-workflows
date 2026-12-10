// Renders one scene to MP4 (clean) + a review copy with the VO under it.
// Usage: node render.mjs <scene-folder> [--fps 30] [--mb 8] [--w 1920] [--h 1080] [--gpu] [--peek dir]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const scene = args[0];
const opt = (n, f) => { const i = args.indexOf("--" + n); return i < 0 ? f : args[i + 1]; };
const flag = (n) => args.includes("--" + n);
const fps = Number(opt("fps", 30)), W = Number(opt("w", 1920)), H = Number(opt("h", 1080)), mb = Number(opt("mb", 8));
const port = Number(opt("port", 8170)), debugPort = port + 1200;
const chromePath = opt("chrome", "C:/Program Files/Google/Chrome/Application/chrome.exe");
const ffmpeg = opt("ffmpeg", "C:/Users/ma267/tools/ffmpeg/bin/ffmpeg.exe");
const vo = path.resolve(root, "../00_project_files/SilkroadVO.mp3");
const outClean = path.join(root, "renders", `${scene}.mp4`);
const outVO = path.join(root, "renders", `${scene}_REVIEW_withVO.mp4`);
const peekDir = opt("peek", null) ? path.resolve(root, opt("peek")) : null;
if (peekDir) fs.mkdirSync(peekDir, { recursive: true });
fs.mkdirSync(path.dirname(outClean), { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const kids = [];
const cleanup = () => { for (const c of kids) { try { c.kill(); } catch {} } };
process.on("exit", cleanup);

kids.push(spawn(process.execPath, [path.join(root, "serve.mjs"), String(port)], { stdio: "ignore" }));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "silk-mg-"));
const gl = flag("gpu") ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
kids.push(spawn(chromePath, ["--headless=new", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, `--window-size=${W},${H}`,
  "--hide-scrollbars", "--force-device-scale-factor=1", "--disable-gpu-sandbox", "--no-first-run", "--mute-audio", ...gl, "about:blank"], { stdio: "ignore" }));

async function target() {
  for (let i = 0; i < 80; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json(); const p = l.find((t) => t.type === "page"); if (p) return p.webSocketDebuggerUrl; } catch {}
    await sleep(250);
  }
  throw new Error("Chrome did not start");
}
const ws = new WebSocket(await target());
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let nextId = 1; const pending = new Map(); const logs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === "Runtime.consoleAPICalled") logs.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
  if (m.method === "Runtime.exceptionThrown") logs.push("EXCEPTION " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
};
const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `http://127.0.0.1:${port}/scenes/${scene}/index.html?ui=0&w=${W}&h=${H}&mb=${mb}&fps=${fps}` });
for (let i = 0; i < 240; i++) { if (await evaluate("window.__ready === true").catch(() => false)) break; await sleep(500); }
if (!(await evaluate("window.__ready === true").catch(() => false))) { console.error(logs.join("\n")); throw new Error("scene did not become ready"); }
const info = await evaluate("({ duration: __film.duration, offset: __film.offset })");
await evaluate("window.__frame = async (t) => { if (window.__prep) await window.__prep(t); return new Promise((res) => { __seek(t); requestAnimationFrame(() => requestAnimationFrame(() => res(true))); }); }");
if (opt("stills", null)) {
  const dir = path.join(root, "renders", "stills"); fs.mkdirSync(dir, { recursive: true });
  for (const s of opt("stills").split(",").map(Number)) {
    await evaluate(`__frame(${s})`);
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 88, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
    const f = path.join(dir, `${scene}_${s.toFixed(2)}.jpg`); fs.writeFileSync(f, Buffer.from(shot.data, "base64")); console.log("still " + f);
  }
  if (logs.length) console.log("page log:\n" + logs.slice(0, 20).join("\n"));
  ws.close(); cleanup(); process.exit(0);
}
const total = Math.round(info.duration * fps);
console.log(`Rendering ${scene}: ${info.duration}s (VO ${info.offset}s), ${total} frames, ${mb} subframes`);

const ff = spawn(ffmpeg, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
  "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-movflags", "+faststart", outClean], { stdio: ["pipe", "inherit", "inherit"] });
kids.push(ff);
const ffDone = new Promise((res, rej) => ff.on("exit", (c) => (c === 0 ? res() : rej(new Error("ffmpeg " + c)))));
const t0 = Date.now();
for (let f = 0; f < total; f++) {
  await evaluate(`__frame(${f / fps})`);
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  const buf = Buffer.from(shot.data, "base64");
  if (peekDir && f % 15 === 0) fs.writeFileSync(path.join(peekDir, `${scene}_f${String(f).padStart(4, "0")}.png`), buf);
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  if ((f + 1) % 30 === 0) console.log(`frame ${f + 1}/${total}  ${((Date.now() - t0) / (f + 1) / 1000).toFixed(2)} s/frame`);
}
ff.stdin.end();
await ffDone;
if (logs.length) console.log("page log:\n" + logs.slice(0, 20).join("\n"));
spawnSync(ffmpeg, ["-y", "-loglevel", "error", "-i", outClean, "-ss", String(info.offset), "-t", String(info.duration), "-i", vo,
  "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", outVO], { stdio: "inherit" });
console.log("Wrote " + outClean + "\nWrote " + outVO);
ws.close(); cleanup(); process.exit(0);
