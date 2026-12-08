// FPS smoother for NVIDIA captures of a game running at 7-15 fps: the capture is 60 fps, but most frames repeat the last
// one the game drew. This keeps only the real game frames with their true times (mpdecimate on the GPU-decoded stream),
// then rebuilds an even 60 fps with RIFE v4.6 (rife-ncnn-vulkan, on the GPU): one RIFE run makes K in-betweens per real
// frame (frame m*K+s is real frame m plus s/K of the way to the next), and each 60 fps frame takes the one nearest its true
// time (error at most 1/(2K) of a gap). One run per clip: RIFE reloads its model on every call, so a call per frame was
// about 2 s each. Output: all-intra h264_vulkan, 60 fps.
// usage: node smooth.js <in.mp4> <out.mp4> [startSec] [durSec]
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const RIFE = "C:/Users/kisho/Tools/rife/rife-ncnn-vulkan-20221029-windows/rife-ncnn-vulkan.exe";
const MODEL = "C:/Users/kisho/Tools/rife/rife-ncnn-vulkan-20221029-windows/rife-v4.6";
const FPS = 60, K = 8;
const [, , input, output, startArg, durArg] = process.argv;
if (!input || !output) throw new Error("usage: node smooth.js <in.mp4> <out.mp4> [startSec] [durSec]");
const start = Number(startArg || 0), dur = durArg ? Number(durArg) : null;
const work = `F:/claude-render/amg/smooth/${path.basename(output, ".mp4")}`;
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(`${work}/real`, { recursive: true });
fs.mkdirSync(`${work}/out`, { recursive: true });

// 1. The real frames and their times. mpdecimate drops a frame that matches the last kept one.
const range = ["-ss", String(start), ...(dur ? ["-t", String(dur)] : [])];
const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-hwaccel", "cuda", ...range, "-i", input, "-an",
  "-vf", "mpdecimate=hi=64*12:lo=64*5:frac=0.33,showinfo", "-fps_mode", "passthrough", `${work}/real/%06d.png`],
  { encoding: "utf8", maxBuffer: 1 << 28 });
if (r.status !== 0) throw new Error(r.stderr.slice(-600));
let times = [...r.stderr.matchAll(/showinfo.*?pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
let real = fs.readdirSync(`${work}/real`).filter((f) => f.endsWith(".png")).sort();
if (times.length !== real.length || real.length < 2) throw new Error(`${real.length} frames, ${times.length} times`);

// 1b. Replays stutter back and forth (A, B, A): a frame much closer to the one two back than to either neighbour is a
// bounce, and is dropped so only forward motion is left. Compared on small grey thumbnails.
const TW = 96, TH = 54;
const thumbs = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", `${work}/real/%06d.png`,
  "-vf", `scale=${TW}:${TH},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
const th = (i) => thumbs.subarray(i * TW * TH, (i + 1) * TW * TH);
const diff = (a, b) => { const x = th(a), y = th(b); let s = 0; for (let p = 0; p < x.length; p++) s += Math.abs(x[p] - y[p]); return s / x.length; };
let keep = real.map((_, i) => i), dropped = 0;
for (let changed = true; changed;) {
  changed = false;
  for (let q = 1; q < keep.length - 1; q++) {
    const a = keep[q - 1], b = keep[q], c = keep[q + 1];
    if (diff(a, c) < 0.5 * Math.min(diff(a, b), diff(b, c))) { keep.splice(q, 1); dropped++; changed = true; break; }
  }
}
if (dropped) {
  // Renumber the kept frames so RIFE reads them in order.
  const kept = keep.map((i) => real[i]);
  times = keep.map((i) => times[i]);
  fs.mkdirSync(`${work}/kept`, { recursive: true });
  kept.forEach((f, n) => fs.renameSync(`${work}/real/${f}`, `${work}/kept/${String(n + 1).padStart(6, "0")}.png`));
  fs.rmSync(`${work}/real`, { recursive: true, force: true });
  fs.renameSync(`${work}/kept`, `${work}/real`);
  real = fs.readdirSync(`${work}/real`).filter((f) => f.endsWith(".png")).sort();
}
console.log(`dropped ${dropped} bounce frames`);
const last = times[times.length - 1];

// 2. K in-betweens per real frame in one RIFE run, then an even 60 fps picked from them by true time.
const t0 = Date.now();
fs.mkdirSync(`${work}/dense`, { recursive: true });
execFileSync(RIFE, ["-i", `${work}/real`, "-o", `${work}/dense`, "-n", String(real.length * K), "-m", MODEL, "-g", "0"], { stdio: "ignore" });
const dense = fs.readdirSync(`${work}/dense`).filter((f) => f.endsWith(".png")).sort();
if (dense.length !== real.length * K) throw new Error(`RIFE wrote ${dense.length} frames, wanted ${real.length * K}`);
let k = 0;
for (; k * (1 / FPS) <= last - times[0] + 1e-6; k++) {
  const t = times[0] + k / FPS;
  let m = 0;
  while (m < times.length - 2 && times[m + 1] <= t + 1e-6) m++;
  const s = Math.min(K, Math.round(((t - times[m]) / (times[m + 1] - times[m])) * K));
  const idx = s === K ? (m + 1) * K : m * K + s;
  fs.copyFileSync(`${work}/dense/${dense[Math.min(idx, dense.length - 1)]}`, `${work}/out/${String(k + 1).padStart(6, "0")}.png`);
}
console.log(`${real.length} real frames (${(real.length / (last - times[0])).toFixed(1)} fps), ${k} out at ${FPS} fps, RIFE ${((Date.now() - t0) / 1000).toFixed(0)} s`);

// 3. All-intra 60 fps on the GPU, for editing.
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk",
  "-framerate", String(FPS), "-i", `${work}/out/%06d.png`, "-vf", "format=nv12,hwupload", "-c:v", "h264_vulkan",
  "-rc_mode", "cqp", "-qp", "14", "-g", "1", "-tune", "hq", "-profile", "high", output], { stdio: "inherit" });
fs.rmSync(work, { recursive: true, force: true }); // a full clip's frames run to several GB on a nearly full drive
console.log(`-> ${output}`);
