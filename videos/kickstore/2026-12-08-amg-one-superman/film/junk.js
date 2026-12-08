// Finds capture junk in each raw clip, 10 times a second: the NVIDIA side panel (left), the "recording has started"
// toast (top right), the Rockstar Editor menu (top left) and its timeline bar (bottom). Each is a dark box over the
// picture, so a region that turns much darker than its own median through the clip, with flat content inside, is
// flagged. Prints each clip's flagged spans and the longest clean stretch; clean.json gets the result for EDIT.md.
// usage: node junk.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const RAW = path.join(__dirname, "../raw");
const TW = 192, TH = 108, RATE = 10;
// Regions in thumbnail pixels [x0, y0, x1, y1] (the frame is 1920 x 1080, so x10).
const REGIONS = {
  panel: [0, 12, 30, 96],      // NVIDIA overlay panel, left edge
  toast: [158, 8, 190, 22],    // NVIDIA "recording has started", top right
  editor: [2, 1, 50, 50],      // Rockstar Editor menu, top left
  timeline: [20, 96, 190, 106] // Rockstar Editor timeline and controls, bottom
};
const SAFETY = 0.15; // seconds kept clear on each side of junk

const out = {};
for (const file of fs.readdirSync(RAW).filter((f) => f.endsWith(".mp4")).sort()) {
  const buf = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-hwaccel", "cuda", "-i", path.join(RAW, file),
    "-vf", `fps=${RATE},scale=${TW}:${TH},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
  const n = buf.length / (TW * TH);
  const stat = (f, [x0, y0, x1, y1]) => {
    let s = 0, s2 = 0, c = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = buf[f * TW * TH + y * TW + x]; s += v; s2 += v * v; c++; }
    const m = s / c; return { mean: m, sd: Math.sqrt(Math.max(0, s2 / c - m * m)) };
  };
  const flags = new Array(n).fill(null).map(() => []);
  for (const [name, reg] of Object.entries(REGIONS)) {
    const st = [...Array(n).keys()].map((f) => stat(f, reg));
    const med = [...st.map((s) => s.mean)].sort((a, b) => a - b)[Math.floor(n / 2)];
    st.forEach((s, f) => { if (s.mean < med * 0.62 && s.mean < 70) flags[f].push(name); });
  }
  // Spans of flagged frames, then the longest clean stretch with the safety margin.
  const spans = [];
  for (let f = 0; f < n; f++) {
    if (!flags[f].length) continue;
    const kinds = new Set(flags[f]); let g = f;
    while (g + 1 < n && flags[g + 1].length) { flags[g + 1].forEach((k) => kinds.add(k)); g++; }
    spans.push({ from: f / RATE, to: (g + 1) / RATE, kinds: [...kinds] }); f = g;
  }
  const dur = n / RATE;
  let best = { from: 0, to: 0 }, at = 0;
  for (const s of [...spans, { from: dur + SAFETY, to: dur }]) {
    const a = at === 0 ? 0 : at + SAFETY, b = s.from - SAFETY;
    if (b - a > best.to - best.from) best = { from: a, to: b };
    at = s.to;
  }
  out[file.replace(".mp4", "")] = { duration: dur, junk: spans, longestClean: { from: +best.from.toFixed(2), to: +best.to.toFixed(2) } };
  console.log(`${file}: ${dur.toFixed(1)} s, junk ${spans.map((s) => `${s.from.toFixed(1)}-${s.to.toFixed(1)} ${s.kinds.join("+")}`).join(", ") || "none"}; longest clean ${best.from.toFixed(2)}-${best.to.toFixed(2)}`);
}
fs.writeFileSync(path.join(__dirname, "clean.json"), JSON.stringify(out, null, 2) + "\n");
