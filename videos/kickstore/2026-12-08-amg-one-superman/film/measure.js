// Measurements film.jsx reads (measured.json): the rear-wheel hub of shot-01 for the rim reveal, tracked per frame at
// 60 fps by template matching (GPU decode, 960 x 540 grey, sum of absolute differences, template re-anchored to the
// first frame), and the livery car's centre (measured by hand on a gridded frame: raw (990, 700), all three line up).
// usage: node measure.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const CLIP = path.join(__dirname, "../media/clips4k/shot-01.mp4");
const RAW_T0 = 14.0, CLIP_START = 6.75;         // the reveal starts at raw 14.0 s; the 4K clip starts at raw 6.75 s
const N = 192;                                  // 3.2 s at 60 fps (beats 56-64)
const SW = 960, SH = 540, K = 3840 / SW;        // track at quarter size, report 4K pixels
const START = [727, 295], HW = 44, HH = 44, R = 10;

const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-hwaccel", "cuda", "-hwaccel_output_format", "cuda",
  "-ss", String(RAW_T0 - CLIP_START), "-i", CLIP, "-frames:v", String(N), "-vf", `scale_cuda=${SW}:${SH},hwdownload,format=nv12,format=gray`,
  "-f", "rawvideo", "-"], { maxBuffer: SW * SH * (N + 2) });
const frame = (i) => raw.subarray(i * SW * SH, (i + 1) * SW * SH);
function patch(f, cx, cy) {
  const p = new Float32Array((2 * HW + 1) * (2 * HH + 1)); let k = 0;
  for (let y = cy - HH; y <= cy + HH; y++) for (let x = cx - HW; x <= cx + HW; x++) p[k++] = f[y * SW + x];
  return p;
}
let [cx, cy] = START;
const first = patch(frame(0), cx, cy);
let tpl = first;
const hub = [[cx * K, cy * K]];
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
  hub.push([cx * K, cy * K]);
}
const liveryCar = [(990 - 62) * 3840 / 1796, (700 - 38) * 2160 / 1010];
const out = {
  hubT0: RAW_T0, hub,
  wheelZoom: 1.15, wheelPos: [3840 / 2 - 280, 2160 / 2], // stays within what the zoom covers: |offset| <= (zoom - 1) x half the frame
  rimD: 340,
  liveryCar: liveryCar.map((v) => Math.round(v)),
};
fs.writeFileSync(path.join(__dirname, "measured.json"), JSON.stringify(out) + "\n");
console.log(`hub ${hub[0].map(Math.round)} -> ${hub[N - 1].map(Math.round)} over ${N} frames; livery car ${out.liveryCar}`);
