// Iteration 7, 4K for YouTube: renders the frame ranges film-v7.jsx changed since v2 at 4K, splices them into the v2 4K master and encodes the
// whole film at 3840 x 2160 for upload: H.264 High on the GPU (h264_vulkan) at QP 16, a closed 15-frame GOP (half the frame rate,
// as YouTube recommends), BT.709 tagged. Decode on the GPU (cuda); the unchanged
// frames at each end of a range must match v2 (proves alignment), and every encoded frame is checked.
// usage: node render-v7.js <film-v7.ecproj> <v2 4k master.mp4> <out 4k.mp4 (no sound)>
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

if (process.argv.length < 5) throw new Error("usage: node render-v7.js <film-v7.ecproj> <v2 master.mp4> <out.mp4>");
// ffmpeg runs inside WORK, so every path given is made absolute first.
const [project, master, out] = process.argv.slice(2, 5).map((p) => path.resolve(p).replace(/\\/g, "/"));
const EC = "C:/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe";
const WORK = "F:/claude-render/ks/v7/splice";
const FPS = 30, END = 1800, QP = "16", MIN_PSNR = 38, SEAM_MIN_PSNR = 40;
// [from, to): rendered; head/tail: how many frames at each end are unchanged from v2 and must match it.
const RANGES = [
  { from: 96, to: 150, head: 3, tail: 1 },     // title shot (spinner)
  { from: 600, to: 800, head: 8, tail: 5 },    // katana reveal, world swap, pop-out limit, rim-reveal
  { from: 1330, to: 1420, head: 5, tail: 10 }, // logo zoom-through
  { from: 1560, to: 1800, head: 4, tail: 0 },   // end card (runs to the last frame)
];
const BT709 = "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0";

const ff = (args, cwd) => execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { cwd, stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 26 });
const psnrValues = (file) => fs.readFileSync(file, "utf8").trim().split(/\r?\n/).map((l) => { const m = l.match(/psnr_avg:(\S+)/); return m[1] === "inf" ? 99 : Number(m[1]); });
function frameCount(file) {
  return Number(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file], { encoding: "utf8" }).replace(/\D/g, ""));
}
const toYuv = `scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=N/(${FPS}*TB),settb=1/${FPS}`;

// 1. Each range as TGA (kept for a re-run; delete WORK after changing the project).
const seqs = RANGES.map((r, i) => {
  const dir = `${WORK}/r${i}`;
  fs.mkdirSync(dir, { recursive: true });
  const tgas = () => fs.readdirSync(dir).filter((f) => f.endsWith(".tga")).sort();
  if (tgas().length !== r.to - r.from) {
    execFileSync(EC, ["--gpu", "--project", project, "render", "--comp", "Film", "--out", `${dir}/f.tga`, "--format", "tga", "--quality", "best", "--audio", "off",
      "--start", (r.from / FPS).toFixed(6), "--end", ((r.to - 0.5) / FPS).toFixed(6)], { cwd: path.dirname(project), stdio: "inherit" });
  }
  const names = tgas().slice(0, r.to - r.from);
  if (names.length !== r.to - r.from) throw new Error(`range ${r.from}-${r.to}: ${names.length} frames rendered`);
  const first = Number(names[0].match(/(\d+)\.tga$/)[1]);
  // No -frames:v here: after an input it would limit the output. The filters trim each sequence.
  return { ...r, args: ["-framerate", String(FPS), "-start_number", String(first), "-i", `r${i}/f_%05d.tga`] };
});
const tgaInputs = seqs.flatMap((s) => s.args);

// 2. Seams: the unchanged frames at each end must match the master.
seqs.forEach((s, i) => {
  ff(["-hwaccel", "cuda", "-i", master, ...s.args, "-lavfi",
    `[0:v]trim=start_frame=${s.from}:end_frame=${s.to},setpts=N/(${FPS}*TB),format=yuv420p[m];[1:v]trim=end_frame=${s.to - s.from},${toYuv}[r];[m][r]psnr=stats_file=seam${i}.log`, "-f", "null", "-"], WORK);
  const v = psnrValues(`${WORK}/seam${i}.log`);
  const worst = Math.min(...v.slice(0, s.head), ...(s.tail ? v.slice(-s.tail) : []));
  console.log(`range ${s.from}-${s.to - 1}: unchanged ends vs v2 worst ${worst.toFixed(1)} dB`);
  if (worst < SEAM_MIN_PSNR) throw new Error(`range ${s.from}-${s.to}: the new frames do not line up with the v2 master`);
});

// 3. Splice (master pieces between the ranges) and upload to the GPU at full 4K. masterIn/tgaBase pick input numbers.
function chain(masterIn, tgaBase) {
  const pieces = [];
  let at = 0;
  seqs.forEach((s, i) => { pieces.push({ m: [at, s.from] }); pieces.push({ t: tgaBase + i, n: s.to - s.from }); at = s.to; });
  if (at < END) pieces.push({ m: [at, END] }); // no empty master piece when a range runs to the end
  const masters = pieces.filter((p) => p.m);
  let g = `[${masterIn}:v]split=${masters.length}${masters.map((_, k) => `[m${k}]`).join("")};`;
  let k = 0;
  pieces.forEach((p, j) => {
    g += p.m
      ? `[m${k++}]trim=start_frame=${p.m[0]}:end_frame=${p.m[1]},setpts=N/(${FPS}*TB),settb=1/${FPS},format=yuv420p[p${j}];`
      : `[${p.t}:v]trim=end_frame=${p.n},${toYuv}[p${j}];`;
  });
  return g + `${pieces.map((_, j) => `[p${j}]`).join("")}concat=n=${pieces.length}:v=1:a=0,format=nv12,hwupload`;
}
const vk = ["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk"];
const tmp = `${WORK}/film-4k.mp4`;
for (let attempt = 1; attempt <= 5; attempt++) {
  ff([...vk, "-hwaccel", "cuda", "-i", master, ...tgaInputs, "-filter_complex", `${chain(0, 1)}[v]`, "-map", "[v]", "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", QP, "-g", "15", "-flags", "+cgop",
    "-tune", "hq", "-usage", "record", "-content", "rendered", "-profile", "high", "-r", String(FPS), "-an", tmp], WORK);
  // 4. Every encoded frame against the same chain before encoding (both renumbered by frame index).
  ff([...vk, "-hwaccel", "cuda", "-i", tmp, "-hwaccel", "cuda", "-i", master, ...tgaInputs, "-filter_complex",
    `${chain(1, 2)},hwdownload,format=nv12,format=yuv420p,setpts=N/(${FPS}*TB)[r];[0:v]setpts=N/(${FPS}*TB),format=yuv420p[e];[e][r]psnr=stats_file=psnr.log`, "-f", "null", "-"], WORK);
  const v = psnrValues(`${WORK}/psnr.log`);
  const worst = Math.min(...v);
  console.log(`encode attempt ${attempt}: ${v.length} frames, worst ${worst.toFixed(1)} dB`);
  if (v.length === END && worst >= MIN_PSNR && frameCount(tmp) === END) {
    ff(["-i", tmp, "-c", "copy", "-bsf:v", BT709, out], WORK);
    console.log(`RENDER-DONE ${out}`);
    process.exit(0);
  }
}
throw new Error("the 1080p encode failed the frame check 5 times");
