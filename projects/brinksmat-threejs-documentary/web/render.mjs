// Headless three.js frame renderer.
// node render.mjs <scene> full [start end]      -> ../render/<scene>_3js/f_%05d.png (1-based, resumable)
// node render.mjs <scene> still 10,50,120       -> ../render/<scene>_3js_still_%04d.png
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const [scene = "c06", mode = "still", a = "1", b] = process.argv.slice(2);
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".glb": "model/gltf-binary", ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".jpg": "image/jpeg",
  ".png": "image/png", ".ttf": "font/ttf", ".hdr": "application/octet-stream" };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--use-angle=d3d11", "--force_high_performance_gpu", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl", "--disable-gpu-sandbox"],
  protocolTimeout: 600000,
});
const page = await browser.newPage();
page.on("console", (m) => console.log("[page]", m.text()));
page.on("pageerror", (e) => console.log("[page error]", e.message, e.stack));
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/index.html?scene=${scene}${mode === "preview" ? "&preview=1" : ""}${process.env.LPH ? "&lph=" + process.env.LPH : ""}${process.env.DPH ? "&dph=" + process.env.DPH : ""}`);
await page.waitForFunction("window.READY === true", { timeout: 300000 });
console.log("GPU:", await page.evaluate(() => window.GPU_INFO));

const save = async (f, file) => {
  const url = await page.evaluate((i) => window.renderFrame(i), f);
  fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
};

const t0 = Date.now();
if (mode === "audit") {
  const nf = await page.evaluate(() => window.NF);
  if (process.env.DBG) await page.evaluate(() => { window.DBG = 1; });
  const res = await page.evaluate((nf) => { const all = []; for (let f = 1; f <= nf; f++) for (const r of window.STAGE.audit(f)) all.push([f, r.name, r.issue]); return all; }, nf);
  if (process.env.AUDIT_V) for (const r of res) console.log("AV", r.join(" | "));
  const groups = {};
  for (const [f, n, i] of res) { const k = n.replace(/[0-9][0-9,.]*/g, "#") + " | " + i.replace(/\(.*\)/, ""); (groups[k] = groups[k] || []).push(f); }
  for (const [k, fs] of Object.entries(groups)) console.log(`AUDIT ${k}: ${fs.length} frames (${fs[0]}-${fs[fs.length - 1]})`);
  console.log(Object.keys(groups).length ? "AUDIT FAIL" : "AUDIT PASS: text visible, contacts held, no bodies in solids");
} else if (mode === "preview") {
  // fast proxy: every Nth frame at quarter resolution -> ../render/<scene>_preview/p_%05d.png (then sheets via scripts/sheets.py)
  const step = Number(a) || 3;
  const out = path.join(ROOT, "..", "render", `${scene}_preview`);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const nf = await page.evaluate(() => window.NF);
  for (let f = 1; f <= nf; f += step) await save(f, path.join(out, `p_${String(f).padStart(5, "0")}.png`));
} else if (mode === "still") {
  for (const f of a.split(",").map(Number)) {
    await save(f, path.join(ROOT, "..", "render", `${scene}_3js_still_${String(f).padStart(4, "0")}.png`));
  }
} else {
  const out = path.join(ROOT, "..", "render", `${scene}_3js`);
  fs.mkdirSync(out, { recursive: true });
  const nf = await page.evaluate(() => window.NF);
  const s = Number(a), e = b ? Number(b) : nf;
  for (let f = s; f <= e; f++) {
    const file = path.join(out, `f_${String(f).padStart(5, "0")}.png`);
    if (fs.existsSync(file)) continue;
    await save(f, file);
    if (f % 25 === 0) console.log("frame", f, ((Date.now() - t0) / 1000).toFixed(0) + "s");
  }
}
console.log("done in", ((Date.now() - t0) / 1000).toFixed(1), "s");
await browser.close();
server.close();
