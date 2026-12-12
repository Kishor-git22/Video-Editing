// Tracks one point through a clip for a callout pointer (v6: the user's 0:11 and 0:13 notes). Template matching as measure.js:
// GPU decode, quarter size (960 x 540) grey, sum of absolute differences in a +/-12 px search, the template re-anchored to
// the first frame so it cannot drift away. Writes measured.json "tracks"[name] = { t0, fps, pts } with pts in 4K px and t0
// in original-capture seconds (the same times film-v*.jsx uses).
// usage: node track.js <name> <clip> <file0> <t0> <t1> <x4k> <y4k>
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const [, , name, clip, file0, t0, t1, x0, y0] = process.argv;
if (!y0) throw new Error("usage: node track.js <name> <clip> <file0> <t0> <t1> <x4k> <y4k>");
if (!/^[\w-]+$/.test(name) || !/^[\w-]+$/.test(clip)) throw new Error("name and clip must be plain ids");
const FPS = 60, SW = 960, SH = 540, K = 3840 / SW, HW = 28, HH = 28, R = 12;
const N = Math.round((Number(t1) - Number(t0)) * FPS) + 1;
const file = path.join(__dirname, "../media/clips4k", `${clip}.mp4`);
const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-hwaccel", "cuda", "-ss", String(Number(t0) - Number(file0)), "-i", file,
  "-frames:v", String(N), "-vf", `fps=${FPS},scale=${SW}:${SH},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: SW * SH * (N + 2) });
const frames = Math.floor(raw.length / (SW * SH));
if (frames < N) throw new Error(`only ${frames} of ${N} frames decoded`);
const frame = (i) => raw.subarray(i * SW * SH, (i + 1) * SW * SH);
function patch(f, cx, cy) {
  const p = new Float32Array((2 * HW + 1) * (2 * HH + 1)); let k = 0;
  for (let y = cy - HH; y <= cy + HH; y++) for (let x = cx - HW; x <= cx + HW; x++) p[k++] = f[y * SW + x];
  return p;
}
let cx = Math.round(Number(x0) / K), cy = Math.round(Number(y0) / K);
const first = patch(frame(0), cx, cy);
let tpl = first;
const pts = [[cx * K, cy * K]];
for (let i = 1; i < N; i++) {
  const f = frame(i); let best = Infinity, bx = cx, by = cy;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const px = cx + dx, py = cy + dy;
    if (px - HW < 0 || py - HH < 0 || px + HW >= SW || py + HH >= SH) continue;
    let s = 0, k = 0;
    for (let y = py - HH; y <= py + HH; y++) { const row = y * SW; for (let x = px - HW; x <= px + HW; x++) s += Math.abs(f[row + x] - tpl[k++]); }
    if (s < best) { best = s; bx = px; by = py; }
  }
  cx = bx; cy = by;
  const now = patch(f, cx, cy);
  tpl = tpl.map((v, k) => 0.5 * first[k] + 0.3 * v + 0.2 * now[k]);
  pts.push([cx * K, cy * K]);
}
const DATA = path.join(__dirname, "measured.json");
const data = JSON.parse(fs.readFileSync(DATA, "utf8"));
data.tracks = data.tracks || {};
data.tracks[name] = { t0: Number(t0), fps: FPS, pts };
fs.writeFileSync(DATA, JSON.stringify(data) + "\n");
console.log(`${name}: ${N} frames, ${pts[0]} -> ${pts[N - 1]}`);
