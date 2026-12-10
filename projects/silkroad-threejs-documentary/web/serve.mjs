// Static server for the FTX motion-graphics scenes. Usage: node serve.mjs [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.argv[2] || 8170);
const types = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".otf": "font/otf", ".woff2": "font/woff2", ".mp4": "video/mp4", ".ttf": "font/ttf" };
http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const proj = path.resolve(root, "..");
  const file = rel.startsWith("/proj/") ? path.normalize(path.join(proj, rel.slice(6))) : path.normalize(path.join(root, rel === "/" ? "index.html" : rel));
  if (!file.startsWith(proj) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end("Not found"); return; }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log("Silk Road motion graphics at http://localhost:" + port + "/scenes/"));
