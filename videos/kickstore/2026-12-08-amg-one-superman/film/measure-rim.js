// v4: the rear rim's real outline for the rim reveal, measured on the clip film-v3/v4 actually uses (media/clips4k/shot-01,
// the user's trim). v3 used a 340 px circle on a hub track from the old long capture; at this camera angle the rim is an
// ellipse that changes size and tilt, so the hole and the rolling rim missed the tyre's inner edge (the user's v3 note, 0:20).
// For each 60 fps frame from original-capture 14.0 s: 180 rays from the hub track; on each, the outermost bright-to-dark step
// (over 25 grey levels) between radius 140 and 215 (4K px) is the rim lip meeting the tyre (the strongest step is usually a
// gap between spokes, inside the rim); an ellipse is fitted to those points by least squares,
// with the worst 20 % of points dropped and the fit repeated. Writes measured.json "rim": [a, b, angleDeg] per frame (a, b:
// semi-axes in 4K px), smoothed over 11 frames. The hub track is kept: the fitted centres agree with it to about 1 px on
// average but jitter by about 6 px, and past frame 60 the fit starts catching the wheel arch (the hole is closed by then).
// usage: node measure-rim.js [frames]
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const CLIP = path.join(__dirname, "../media/clips4k/shot-01.mp4");
const FILE0 = 12.65, T0 = 14.0, N = Number(process.argv[2] || 60);
const CX = 2150, CY = 700, CW = 1300, CH = 1100;   // crop that holds the wheel over these frames (4K px)
const R0 = 140, R1 = 215, RAYS = 180;   // the tyre's own outer edge is past 230
const DATA = path.join(__dirname, "measured.json");
const data = JSON.parse(fs.readFileSync(DATA, "utf8"));

const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-hwaccel", "cuda", "-ss", String(T0 - FILE0), "-i", CLIP,
  "-frames:v", String(N), "-vf", `crop=${CW}:${CH}:${CX}:${CY},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: CW * CH * (N + 2) });
const frames = Math.floor(raw.length / (CW * CH));
if (frames < N) throw new Error(`only ${frames} frames decoded`);
const px = (f, x, y) => {
  const xi = Math.round(x) - CX, yi = Math.round(y) - CY;
  if (xi < 0 || yi < 0 || xi >= CW || yi >= CH) return NaN;
  return raw[f * CW * CH + yi * CW + xi];
};

// General conic a x^2 + b xy + c y^2 + d x + e y = 1 (points centred on the hub for conditioning), solved by normal equations.
function solve(A, y) {
  const n = y.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [y[i], y[p]] = [y[p], y[i]];
    for (let r = i + 1; r < n; r++) { const m = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= m * A[i][c]; y[r] -= m * y[i]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
  return x;
}
function fitConic(pts) {
  const M = Array.from({ length: 5 }, () => new Array(5).fill(0)), v = new Array(5).fill(0);
  for (const [x, y] of pts) {
    const row = [x * x, x * y, y * y, x, y];
    for (let i = 0; i < 5; i++) { v[i] += row[i]; for (let j = 0; j < 5; j++) M[i][j] += row[i] * row[j]; }
  }
  return solve(M, v);
}
function toEllipse([a, b, c, d, e]) {
  const det = 4 * a * c - b * b;
  if (det <= 0) return null;
  const x0 = (b * e - 2 * c * d) / det, y0 = (b * d - 2 * a * e) / det;
  // Moved to its centre the conic reads a u^2 + b uv + c v^2 = F, with F = 1 - (the conic's left side at the centre).
  const F = 1 - (a * x0 * x0 + b * x0 * y0 + c * y0 * y0 + d * x0 + e * y0);
  const th = 0.5 * Math.atan2(b, a - c);
  const cos = Math.cos(th), sin = Math.sin(th);
  const ap = a * cos * cos + b * cos * sin + c * sin * sin, cp = a * sin * sin - b * cos * sin + c * cos * cos;
  if (ap <= 0 || cp <= 0 || F <= 0) return null;
  return { x0, y0, ra: Math.sqrt(F / ap), rb: Math.sqrt(F / cp), th };
}
function residual(el, [x, y]) {
  const c = Math.cos(el.th), s = Math.sin(el.th), dx = x - el.x0, dy = y - el.y0;
  const u = (dx * c + dy * s) / el.ra, w = (-dx * s + dy * c) / el.rb;
  return Math.abs(Math.sqrt(u * u + w * w) - 1) * (el.ra + el.rb) / 2;
}

const rim = [];
for (let f = 0; f < N; f++) {
  const [hx, hy] = data.hub[Math.min(f, data.hub.length - 1)];
  let pts = [];
  for (let i = 0; i < RAYS; i++) {
    const t = (i / RAYS) * 2 * Math.PI, ct = Math.cos(t), st = Math.sin(t);
    const prof = [];
    for (let r = R0 - 4; r <= R1 + 4; r++) {
      let s = 0, k = 0;
      for (let w = -2; w <= 2; w++) { const v = px(f, hx + r * ct - w * st, hy + r * st + w * ct); if (!Number.isNaN(v)) { s += v; k++; } }
      prof.push(k ? s / k : NaN);
    }
    // Outermost step over 25 grey levels; within 3 px of it, keep its strongest point.
    let at = -1;
    for (let j = prof.length - 5; j >= 4; j--) {
      const inner = (prof[j - 4] + prof[j - 3] + prof[j - 2]) / 3, outer = (prof[j + 2] + prof[j + 3] + prof[j + 4]) / 3;
      if (inner - outer > 25) { at = j; break; }
    }
    if (at >= 0) {
      let best = -1, bj = at;
      for (let j = Math.max(4, at - 3); j <= at; j++) {
        const step = (prof[j - 4] + prof[j - 3] + prof[j - 2]) / 3 - (prof[j + 2] + prof[j + 3] + prof[j + 4]) / 3;
        if (step > best) { best = step; bj = j; }
      }
      pts.push([(R0 - 4 + bj) * ct, (R0 - 4 + bj) * st]);
    }
  }
  let el = null;
  for (let pass = 0; pass < 3 && pts.length >= 20; pass++) {
    el = toEllipse(fitConic(pts));
    if (!el) break;
    const res = pts.map((p) => residual(el, p)).sort((p, q) => p - q);
    const cut = res[Math.floor(res.length * 0.8)];
    pts = pts.filter((p) => residual(el, p) <= cut);
  }
  if (!el) throw new Error(`frame ${f}: no ellipse (${pts.length} points)`);
  // The fit's own axes: put the longer one first so the angle stays in one range (no 90-degree flips between frames).
  let [ra, rb, th] = [el.ra, el.rb, el.th];
  if (rb > ra) { [ra, rb] = [rb, ra]; th += Math.PI / 2; }
  th = Math.atan2(Math.sin(2 * th), Math.cos(2 * th)) / 2;
  rim.push([ra, rb, th]);
}

// Smooth over 11 frames (the lip edge is a few px noisy; the wheel moves smoothly). Angles average as doubled vectors.
const sm = rim.map((_, i) => {
  const w = rim.slice(Math.max(0, i - 5), Math.min(rim.length, i + 6));
  const avg = (k) => w.reduce((s, r) => s + r[k], 0) / w.length;
  const th = Math.atan2(w.reduce((s, r) => s + Math.sin(2 * r[2]), 0), w.reduce((s, r) => s + Math.cos(2 * r[2]), 0)) / 2;
  return [Math.round(avg(0)), Math.round(avg(1)), +(th * 180 / Math.PI).toFixed(1)];
});
data.rim = sm;
data.rimT0 = T0;
fs.writeFileSync(DATA, JSON.stringify(data) + "\n");
console.log(`rim fitted on ${N} frames: start ${JSON.stringify(sm[0])}, frame 30 ${JSON.stringify(sm[30])}, end ${JSON.stringify(sm[N - 1])}`);
