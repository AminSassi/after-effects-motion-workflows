// node timing.mjs 2 23  -> prints per-chunk phrase timings (local to chunk start), interpolating words inside each SRT cue
import fs from "node:fs";
const srt = fs.readFileSync(new URL("../00_project_files/SilkroadVO_word_level.srt", import.meta.url), "utf8");
const ts = (s) => { const [h, m, r] = s.split(":"); const [sec, ms] = r.split(","); return +h * 3600 + +m * 60 + +sec + +ms / 1000; };
const cues = srt.split(/\r?\n\r?\n/).map((b) => b.trim().split(/\r?\n/)).filter((l) => l.length >= 3)
  .map((l) => { const [a, b] = l[1].split(" --> "); return { a: ts(a), b: ts(b), text: l.slice(2).join(" ").replace(/\(Transcribed by TurboScribe[^)]*\)\s*/, "") }; });
const [c0, c1] = process.argv.slice(2).map(Number);
const out = {};
for (let c = c0; c <= c1; c++) {
  const s = (c - 1) * 15, e = s + 15; out[c] = [];
  for (const q of cues) { if (q.b <= s || q.a >= e) continue; out[c].push(`${(q.a - s).toFixed(2)}-${(q.b - s).toFixed(2)} ${q.text}`); }
}
for (const c in out) console.log(`== c${String(c).padStart(2, "0")}\n` + out[c].join("\n"));
