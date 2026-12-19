// Fills the measurable empty cells of a breakdown: "Cut in" (hard or gradual), "Motion" (how much the frame moves)
// and the sound-cue "What it is" (voice or not, from Whisper word starts) and "On screen" (the shot under the cue).
// Never overwrites a cell that already has text: picture and type stay for a person to write.
// Usage: node library/style-study/tools/annotate.js <id> [style]
// Needs renders/_style-study/<style>/<id>/source.mp4 (and words.json from words.py for the voice check).
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const [id, style = "vox"] = process.argv.slice(2);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id || "") || !/^[a-z0-9-]+$/.test(style)) throw new Error("usage: annotate.js <id> [style]");
const root = path.resolve(__dirname, "..", "..", "..");
const mdPath = path.join(root, "library", "style-study", style, "breakdowns", `${id}.md`);
const work = path.join(root, "renders", "_style-study", style, id);
const src = path.join(work, "source.mp4");
for (const f of [mdPath, src]) if (!fs.existsSync(f)) throw new Error(`missing ${f}`);
const wordsPath = path.join(work, "words.json");
const words = fs.existsSync(wordsPath) ? JSON.parse(fs.readFileSync(wordsPath, "utf8")) : [];

/** per-frame luma change (signalstats YDIF) over [t0, t0 + dur), decoded on the GPU at 160 px wide */
function ydif(t0, dur, fps) {
  const vf = `${fps ? `fps=${fps},` : ""}scale=160:-2,signalstats,metadata=print:key=lavfi.signalstats.YDIF`;
  const r = spawnSync("ffmpeg", ["-hide_banner", "-hwaccel", "cuda", "-ss", t0.toFixed(3), "-t", dur.toFixed(3), "-i", src, "-an", "-vf", vf, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`ffmpeg failed at ${t0}: ${r.stderr.slice(-300)}`);
  return [...r.stderr.matchAll(/lavfi\.signalstats\.YDIF=([0-9.]+)/g)].map((m) => +m[1]);
}
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

function cutKind(t) {
  const d = ydif(Math.max(0, t - 0.3), 0.6, 0);
  if (d.length < 4) return "";
  const top = Math.max(...d), base = median(d) || 0.01, hot = d.filter((v) => v > Math.max(base * 3, top * 0.35)).length;
  if (top < 4) return "soft: little change (match or wipe of similar frames)";
  if (hot <= 1) return `hard cut (${top.toFixed(0)} luma jump in one frame)`;
  return `gradual over ${hot} frames (dissolve, wipe or fast move)`;
}
function motion(a, b) {
  const inset = Math.min(0.15, (b - a) / 4), d = ydif(a + inset, Math.max(0.1, b - a - 2 * inset), 6);
  if (!d.length) return "";
  const m = d.reduce((s, v) => s + v, 0) / d.length, word = m < 1 ? "still" : m < 3 ? "slow" : m < 8 ? "moving" : "fast";
  return `${word} (mean change ${m.toFixed(1)})`;
}

const lines = fs.readFileSync(mdPath, "utf8").split(/\r?\n/);
const cells = (l) => l.split("|").slice(1, -1).map((c) => c.trim());
const row = (c) => `| ${c.join(" | ")} |`;

// shots
const shots = [];
lines.forEach((l, i) => { if (/^\| \d{2,3} \|/.test(l)) { const c = cells(l); shots.push({ i, c, start: +c[1], len: +c[2] }); } });
let filled = 0;
shots.forEach((s, k) => {
  const end = s.start + s.len;
  if (!s.c[5] && k > 0) { s.c[5] = cutKind(s.start); filled++; }
  if (!s.c[5] && k === 0) { s.c[5] = "opening frame"; filled++; }
  if (!s.c[7] && s.len >= 0.2) { s.c[7] = motion(s.start, end); filled++; }
  if (!s.c[7] && s.len < 0.2) { s.c[7] = "too short to measure"; filled++; }
  lines[s.i] = row(s.c);
});

// sound cues
const shotAt = (t) => shots.find((s) => t >= s.start && t < s.start + s.len);
lines.forEach((l, i) => {
  if (!/^\| \d+\.\d{2} \|/.test(l)) return;
  const c = cells(l), t = +c[0];
  if (!c[3]) {
    const w = words.find((x) => x.s >= t - 0.35 && x.s <= t + 0.15);
    const nearCut = shots.some((s, k) => k > 0 && Math.abs(s.start - t) <= 0.15);
    c[3] = w ? `voice: "${w.w}"` : nearCut ? "hit on a cut (music or effect)" : words.length ? "music or effect (no word starts here)" : "not checked (no words.json)";
    filled++;
  }
  if (!c[4]) { const s = shotAt(t); if (s) { c[4] = `shot ${s.c[0]}${s.c[4] ? `: ${s.c[4]}` : ""}`; filled++; } }
  lines[i] = row(c);
});

fs.writeFileSync(mdPath, lines.join("\n"));
console.log(`${id}: filled ${filled} cells`);
