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
// The match moves in whole quarter-size pixels (4 px steps at 4K), which made the v6 pointers shake (the user's v6 note). The
// camera moves smoothly over these 1.5-2 s, so each coordinate is replaced by a cubic fitted by least squares; the largest
// distance between the fit and the raw track is reported, and must stay small (the dot stays on the feature).
function cubicFit(vals) {
  const n = vals.length, M = Array.from({ length: 4 }, () => new Array(4).fill(0)), v = new Array(4).fill(0);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), row = [1, u, u * u, u * u * u];
    for (let a = 0; a < 4; a++) { v[a] += row[a] * vals[i]; for (let b = 0; b < 4; b++) M[a][b] += row[a] * row[b]; }
  }
  for (let i = 0; i < 4; i++) for (let r = i + 1; r < 4; r++) { const m = M[r][i] / M[i][i]; for (let c = i; c < 4; c++) M[r][c] -= m * M[i][c]; v[r] -= m * v[i]; }
  const c = new Array(4).fill(0);
  for (let i = 3; i >= 0; i--) { let s = v[i]; for (let k = i + 1; k < 4; k++) s -= M[i][k] * c[k]; c[i] = s / M[i][i]; }
  return vals.map((_, i) => { const u = i / (n - 1); return c[0] + c[1] * u + c[2] * u * u + c[3] * u * u * u; });
}
const fx = cubicFit(pts.map((p) => p[0])), fy = cubicFit(pts.map((p) => p[1]));
const smooth = pts.map((_, i) => [+fx[i].toFixed(1), +fy[i].toFixed(1)]);
const worst = Math.max(...pts.map((p, i) => Math.hypot(p[0] - smooth[i][0], p[1] - smooth[i][1])));
const DATA = path.join(__dirname, "measured.json");
const data = JSON.parse(fs.readFileSync(DATA, "utf8"));
data.tracks = data.tracks || {};
data.tracks[name] = { t0: Number(t0), fps: FPS, pts: smooth, raw: pts };
fs.writeFileSync(DATA, JSON.stringify(data) + "\n");
console.log(`${name}: ${N} frames, ${smooth[0]} -> ${smooth[N - 1]}; smoothed, largest distance from the raw track ${worst.toFixed(1)} px (4K)`);
