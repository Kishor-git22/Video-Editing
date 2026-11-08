// Four looks built from the footage's own palette (amber walls, blue shirt and jeans, charcoal wall), not from the reference.
// Tone is changed on luma only, through a smooth monotone curve, so brightness changes never shift a colour's hue.
// Each look also writes a "-drop" cube: the same look, darker, for the one-frame grade drop on the wide shot.
// usage: node looks.js <out dir>
const fs = require("fs");
const out = process.argv[2];
const N = 65;
const clamp = (v) => Math.max(0, Math.min(1, v));
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

// Monotone cubic through control points given in 0-255 (Fritsch-Carlson).
function curve(points) {
  const x = points.map((p) => p[0] / 255), y = points.map((p) => p[1] / 255), n = x.length;
  const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return (v) => {
    v = clamp(v);
    let i = 0;
    while (i < n - 2 && v > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (v - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return clamp((2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1]);
  };
}

function hueSat(r, g, b) {
  const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m;
  if (d < 1e-4) return [0, 0];
  const h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, M > 0 ? d / M : 0];
}
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const band = (h, a, b, soft = 18) => (h < a ? smooth((h - a + soft) / soft) : h > b ? smooth((b + soft - h) / soft) : 1);

const LOOKS = {
  // The store as it is: natural colour, a little contrast, highlights held.
  "1-true-store": { name: "True Store", tone: [[0, 0], [16, 11], [64, 50], [128, 106], [192, 172], [235, 222], [255, 245]], wb: [0.99, 1, 1.012], sat: 1.04, yellow: [0.94, 0], blue: [1, 0], shadow: [0, 0, 0], high: [0, 0, 0], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.94 } },
  // Leans into the footage's natural complement: richer amber walls against a deeper blue shirt.
  "2-amber-blue": { name: "Amber and Blue", tone: [[0, 0], [16, 10], [64, 44], [128, 96], [192, 164], [235, 218], [255, 244]], wb: [1.006, 1, 0.994], sat: 1.05, yellow: [1.2, -6], blue: [1.18, 8], shadow: [-0.004, 0, 0.012], high: [0.01, 0.003, -0.006], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
  // Lower exposure and calmer colour, but the shadows stay open so labels still read.
  "3-moody": { name: "Moody Low-Key", tone: [[0, 0], [16, 12], [64, 36], [128, 74], [192, 134], [235, 192], [255, 226]], wb: [0.992, 1, 1.01], sat: 0.92, yellow: [0.72, -6], blue: [1.02, 6], shadow: [-0.004, 0.004, 0.008], high: [0, 0, 0], drop: { tone: [[0, 0], [64, 48], [128, 100], [192, 158], [235, 200], [255, 220]], sat: 0.96 } },
  // Bright and clean: white tubs and ceilings read white, labels pop, walls calmer.
  "4-clean-bright": { name: "Clean Bright", tone: [[0, 2], [16, 16], [64, 60], [128, 118], [192, 184], [235, 230], [255, 250]], wb: [0.982, 1, 1.024], sat: 1.12, yellow: [0.82, 3], blue: [1.04, 2], shadow: [0, 0, 0], high: [0, 0, 0.003], drop: { tone: [[0, 0], [64, 46], [128, 100], [192, 158], [235, 204], [255, 224]], sat: 0.96 } },
  // The grade pack: extra colour options, all on the V1 edit so only the colour changes.
  // Soft warm print: lifted blacks, rolled highlights, blue shirt calmed so the warmth reads.
  "g1-warm-film": { name: "Warm Film", tone: [[0, 6], [16, 16], [64, 54], [128, 112], [192, 176], [235, 222], [255, 240]], wb: [1.03, 1, 0.945], sat: 0.92, yellow: [1.04, -4], blue: [0.72, -6], shadow: [0.012, 0.004, -0.008], high: [0.012, 0.006, -0.014], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
  // The store's own orange and blue pushed apart: teal in the shadows, orange in the walls.
  "g2-teal-orange": { name: "Teal and Orange", tone: [[0, 0], [16, 9], [64, 44], [128, 100], [192, 170], [235, 224], [255, 248]], wb: [1, 1, 1], sat: 1.06, yellow: [1.16, -5], blue: [1.1, -9], shadow: [-0.014, 0.004, 0.014], high: [0.008, 0.004, -0.008], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
  // Commercial punch: strong contrast and saturation, made for labels on a phone screen.
  "g3-punch": { name: "Punch", tone: [[0, 0], [16, 7], [64, 42], [128, 108], [192, 182], [235, 232], [255, 252]], wb: [0.995, 1, 1.005], sat: 1.22, yellow: [1.02, 0], blue: [1.1, 0], shadow: [0, 0, 0], high: [0, 0, 0], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
  // Soft faded feed look: no true black, gentle contrast, quieter colour.
  "g4-soft-matte": { name: "Soft Matte", tone: [[0, 28], [16, 34], [64, 68], [128, 120], [192, 174], [235, 210], [255, 224]], wb: [1, 1, 1.004], sat: 0.78, yellow: [0.88, -2], blue: [0.86, 0], shadow: [0, 0.004, 0.01], high: [0, 0, 0], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
  // Cold premium: amber walls pulled right back, steel neutrals, the blue shirt kept alive.
  "g5-cool-steel": { name: "Cool Steel", tone: [[0, 0], [16, 11], [64, 46], [128, 100], [192, 166], [235, 216], [255, 240]], wb: [0.945, 1, 1.06], sat: 0.76, yellow: [0.5, -8], blue: [1.16, 4], shadow: [-0.008, 0.002, 0.014], high: [-0.004, 0, 0.01], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
  // Everything gold: the amber wall and the gold labels lead, blue steps back.
  "g6-rich-gold": { name: "Rich Gold", tone: [[0, 0], [16, 10], [64, 46], [128, 102], [192, 170], [235, 222], [255, 246]], wb: [1.01, 1, 0.97], sat: 1.02, yellow: [1.3, -4], blue: [0.78, 0], shadow: [0.004, 0.001, -0.006], high: [0.01, 0.006, -0.008], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
  // Dark and expensive: deep contrast like Moody, but with the colour kept rich.
  "g7-dark-luxe": { name: "Dark Luxe", tone: [[0, 0], [16, 7], [64, 30], [128, 82], [192, 152], [235, 212], [255, 238]], wb: [0.998, 1, 1.004], sat: 1.1, yellow: [1.1, -6], blue: [1.15, 6], shadow: [-0.002, 0, 0.006], high: [0.004, 0.002, -0.002], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
  // Black and white with real contrast, for a strong mood; labels survive through tone alone.
  "g8-mono": { name: "Monochrome", tone: [[0, 0], [16, 8], [64, 46], [128, 112], [192, 184], [235, 230], [255, 250]], wb: [1, 1, 1], sat: 0, yellow: [1, 0], blue: [1, 0], shadow: [0, 0, 0], high: [0, 0, 0], drop: { tone: [[0, 0], [64, 42], [128, 94], [192, 150], [235, 196], [255, 216]], sat: 0.96 } },
};

function rotate(u, v, deg) {
  const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
  return [u * c - v * s, u * s + v * c];
}

function apply(p, f, satScale, r, g, b) {
  r = clamp(r * p.wb[0]); g = clamp(g * p.wb[1]); b = clamp(b * p.wb[2]);
  const y = luma(r, g, b), [h, s] = hueSat(r, g, b), w = smooth(s / 0.28);
  const yw = band(h, 30, 60) * w, bw = band(h, 195, 240) * w;
  let u = b - y, v = r - y;
  [u, v] = rotate(u, v, p.yellow[1] * yw + p.blue[1] * bw);
  const k = satScale * p.sat * (1 + (p.yellow[0] - 1) * yw) * (1 + (p.blue[0] - 1) * bw);
  const yy = f(y);
  // Chroma follows the tone change gently, and fades near black and white so extremes stay clean.
  const follow = y > 0.004 ? Math.pow(yy / y, 0.5) : 1;
  const edge = smooth(yy / 0.06) * smooth((1 - yy) / 0.06);
  const c = k * follow * (0.25 + 0.75 * edge);
  const R = yy + v * c, B = yy + u * c, G = (yy - 0.2126 * R - 0.0722 * B) / 0.7152;
  const sh = Math.pow(1 - yy, 3), hi = Math.pow(yy, 3);
  return [clamp(R + p.shadow[0] * sh + p.high[0] * hi), clamp(G + p.shadow[1] * sh + p.high[1] * hi), clamp(B + p.shadow[2] * sh + p.high[2] * hi)];
}

function writeCube(file, title, p, f, satScale) {
  const lines = [`TITLE "${title}"`, `LUT_3D_SIZE ${N}`];
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++) {
    const c = apply(p, f, satScale, r / (N - 1), g / (N - 1), b / (N - 1));
    lines.push(`${c[0].toFixed(5)} ${c[1].toFixed(5)} ${c[2].toFixed(5)}`);
  }
  fs.writeFileSync(file, lines.join("\n") + "\n");
}

for (const [id, p] of Object.entries(LOOKS)) {
  const f = curve(p.tone), d = curve(p.drop.tone);
  writeCube(`${out}/${id}.cube`, p.name, p, f, 1);
  writeCube(`${out}/${id}-drop.cube`, `${p.name} drop`, p, (v) => d(f(v)), p.drop.sat);
}
console.log(Object.keys(LOOKS).join(" "));
