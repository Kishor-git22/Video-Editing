// Builds one 3D LUT per shot that moves our footage onto the reference's look, measured shot by shot:
// luma histogram match (smoothed, so no banding), a mute of the yellow/orange band (our store's walls), a saturation
// scale, then a small colour offset. Prints reference vs result so the match can be read, not assumed.
// usage: node grade.js <shots.json> <out dir>
// shots.json: [{ name, ref: [start, seconds], clip, at: [start, seconds], yellow, minSat }]; `yellow` is what the band keeps
// (0-1); `minSat` stops the saturation scale falling so far that the shot reads as black and white.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const [, , shotsPath, outDir] = process.argv;
const W = 270, H = 480, SAMPLES = 16, N = 33;
const baseDir = path.dirname(path.resolve(shotsPath));

function frames(file, start, seconds) {
  const rate = (SAMPLES / seconds).toFixed(4);
  const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-ss", String(start), "-t", String(seconds), "-i", file,
    "-vf", `fps=${rate},scale=${W}:${H}:flags=area,format=rgb24`, "-frames:v", String(SAMPLES), "-f", "rawvideo", "-"], { maxBuffer: 1 << 30 });
  return new Uint8Array(raw);
}

const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const U = (r, g, b) => (b - luma(r, g, b)) / 1.8556;
const V = (r, g, b) => (r - luma(r, g, b)) / 1.5748;

function stats(px) {
  const hist = new Float64Array(256);
  let u = 0, v = 0, sat = 0;
  const n = px.length / 3;
  for (let i = 0; i < px.length; i += 3) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    hist[Math.min(255, Math.round(luma(r, g, b)))]++;
    const uu = U(r, g, b), vv = V(r, g, b);
    u += uu; v += vv; sat += Math.hypot(uu, vv);
  }
  const yAvg = hist.reduce((s, c, y) => s + c * y, 0) / n;
  return { hist, n, u: u / n, v: v / n, sat: sat / n, yAvg };
}

function cdf(hist, n) {
  const c = new Float64Array(256);
  let s = 0;
  for (let i = 0; i < 256; i++) { s += hist[i] / n; c[i] = s; }
  return c;
}

// Monotonic map from our luma to the reference's, smoothed over +-12 levels.
function toneCurve(ours, ref) {
  const co = cdf(ours.hist, ours.n), cr = cdf(ref.hist, ref.n);
  const raw = new Float64Array(256);
  let j = 0;
  for (let i = 0; i < 256; i++) {
    while (j < 255 && cr[j] < co[i]) j++;
    raw[i] = j;
  }
  const out = new Float64Array(256);
  for (let i = 0; i < 256; i++) {
    let s = 0, c = 0;
    for (let k = Math.max(0, i - 12); k <= Math.min(255, i + 12); k++) { s += raw[k]; c++; }
    out[i] = s / c;
  }
  for (let i = 1; i < 256; i++) out[i] = Math.max(out[i], out[i - 1]);
  return limitSlope(out, ours, ref);
}

// A raw histogram match of bright footage onto a dark reference crushes the midtones and stretches the highlights until
// they look bleached. So: limit the slope, keep the end points, then reach the reference's average with a smooth gamma.
function limitSlope(curve, ours, ref) {
  const limited = new Float64Array(256);
  limited[0] = curve[0];
  for (let i = 1; i < 256; i++) limited[i] = limited[i - 1] + Math.max(0.3, Math.min(1.6, curve[i] - curve[i - 1]));
  const lo = curve[0], hi = curve[255], span = limited[255] - limited[0];
  const norm = limited.map((v) => (v - limited[0]) / span);
  const meanFor = (g) => {
    let s = 0;
    for (let i = 0; i < 256; i++) s += ours.hist[i] * (lo + (hi - lo) * Math.pow(norm[i], g));
    return s / ours.n;
  };
  let a = 0.3, b = 4;
  for (let k = 0; k < 40; k++) {
    const g = (a + b) / 2;
    if (meanFor(g) > ref.yAvg) a = g; else b = g;
  }
  const g = (a + b) / 2;
  return norm.map((v) => lo + (hi - lo) * Math.pow(v, g));
}

function yellowWeight(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 1e-3 || max < 1e-3) return 0;
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  const band = h >= 22 && h <= 62 ? 1 : h > 10 && h < 22 ? (h - 10) / 12 : h > 62 && h < 75 ? (75 - h) / 13 : 0;
  return band * Math.min(1, (d / max) / 0.3);
}

function makeGrade(curve, sat, yellowKeep, du, dv) {
  return (r, g, b) => {
    const y = luma(r, g, b);
    const keep = 1 - (1 - yellowKeep) * yellowWeight(r, g, b);
    const k = sat * keep;
    const i = Math.max(0, Math.min(255, y));
    const lo = Math.floor(i), hi = Math.min(255, lo + 1);
    const yy = curve[lo] + (curve[hi] - curve[lo]) * (i - lo);
    const uu = U(r, g, b) * k + du, vv = V(r, g, b) * k + dv;
    return [yy + 1.5748 * vv, yy - 0.1873 * uu - 0.4681 * vv, yy + 1.8556 * uu].map((c) => Math.max(0, Math.min(255, c)));
  };
}

function apply(px, grade) {
  const out = new Uint8Array(px.length);
  for (let i = 0; i < px.length; i += 3) {
    const c = grade(px[i], px[i + 1], px[i + 2]);
    out[i] = Math.round(c[0]); out[i + 1] = Math.round(c[1]); out[i + 2] = Math.round(c[2]);
  }
  return out;
}

const fmt = (s) => `Yavg ${s.yAvg.toFixed(0)} sat ${s.sat.toFixed(1)} U ${(128 + s.u).toFixed(0)} V ${(128 + s.v).toFixed(0)}`;

for (const shot of JSON.parse(fs.readFileSync(shotsPath, "utf8"))) {
  const ref = stats(frames(path.resolve(baseDir, shot.refFile), shot.ref[0], shot.ref[1]));
  const px = frames(path.resolve(baseDir, shot.clip), shot.at[0], shot.at[1]);
  const before = stats(px);
  let sat = 1, du = 0, dv = 0, result = before;
  const curve = toneCurve(before, ref);
  for (let pass = 0; pass < 4; pass++) {
    result = stats(apply(px, makeGrade(curve, sat, shot.yellow, du, dv)));
    sat = Math.max(shot.minSat || 0, sat * Math.max(0.5, Math.min(1.5, ref.sat / Math.max(0.1, result.sat))));
    du += (ref.u - result.u) * 0.8;
    dv += (ref.v - result.v) * 0.8;
  }
  const grade = makeGrade(curve, sat, shot.yellow, du, dv);
  result = stats(apply(px, grade));
  let cube = `TITLE "${shot.name}"\nLUT_3D_SIZE ${N}\n`;
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++) {
    const c = grade(r * 255 / (N - 1), g * 255 / (N - 1), b * 255 / (N - 1));
    cube += `${(c[0] / 255).toFixed(5)} ${(c[1] / 255).toFixed(5)} ${(c[2] / 255).toFixed(5)}\n`;
  }
  fs.writeFileSync(path.join(outDir, `${shot.name}.cube`), cube);
  console.log(`${shot.name.padEnd(12)} ref    ${fmt(ref)}`);
  console.log(`${"".padEnd(12)} before ${fmt(before)}`);
  console.log(`${"".padEnd(12)} after  ${fmt(result)}  (sat x${sat.toFixed(2)}, offsets ${du.toFixed(1)}/${dv.toFixed(1)})`);
}
