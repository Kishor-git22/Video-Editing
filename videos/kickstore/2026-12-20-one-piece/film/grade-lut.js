// Writes one .cube per scene group. Balance first, on near-neutral pixels only (a strong colour keeps its own hue, so the
// purple/green livery, logos and LEDs stay true), then a light contrast curve whose ends never clip.
// usage: node grade-lut.js <outDir>
const fs = require("fs");
const path = require("path");
const out = process.argv[2];
if (!out) throw new Error("usage: node grade-lut.js <outDir>");
// cast: measured average of a grey surface (asphalt) minus its own mean, in 0-1. See EDIT.md "Colour".
const GROUPS = {
  day: { cast: [-0.033, -0.016, 0.050], balance: 0.6, gamma: 1.04, contrast: 0.16 },
  interior: { cast: [-0.004, -0.002, 0.006], balance: 0.75, gamma: 1.18, contrast: 0.12 },
  night: { cast: [0.012, -0.004, -0.008], balance: 0.6, gamma: 1.08, contrast: 0.18 },
};
const N = 33;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function grade(rgb, g) {
  const y0 = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  const amount = g.balance * Math.min(1, y0 / 0.29); // the cast was measured at this brightness; darker pixels carry less of it
  const c = rgb.map((v, i) => v - g.cast[i] * amount);
  const chroma = Math.max(...c) - Math.min(...c);
  const neutral = 1 - smooth(0.08, 0.35, chroma);
  const bal = rgb.map((v, i) => clamp(v + (c[i] - v) * neutral));
  const y = 0.2126 * bal[0] + 0.7152 * bal[1] + 0.0722 * bal[2];
  if (y <= 0) return bal;
  const lifted = Math.pow(y, 1 / g.gamma);
  const curved = lifted + (smooth(0, 1, lifted) - lifted) * g.contrast;
  const k = Math.min(curved / y, 1 / Math.max(...bal, 1e-6)); // same ratio on all channels: hue and saturation hold, nothing clips
  return bal.map((v) => clamp(v * k));
}
fs.mkdirSync(out, { recursive: true });
for (const [name, g] of Object.entries(GROUPS)) {
  const rows = [`LUT_3D_SIZE ${N}`];
  for (let b = 0; b < N; b++) for (let gr = 0; gr < N; gr++) for (let r = 0; r < N; r++)
    rows.push(grade([r, gr, b].map((v) => v / (N - 1)), g).map((v) => v.toFixed(6)).join(" "));
  fs.writeFileSync(path.join(out, `${name}.cube`), rows.join("\n") + "\n");
}
