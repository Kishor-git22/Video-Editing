// Iteration 3: renders only the frames film-v3.jsx changed (600-699, the katana reveal and the world swap) at 4K,
// splices them into the v2 4K master, and makes the 1080p film. All decode, scaling and encoding on the GPU
// (cuda decode, libplacebo downscale, h264_vulkan); every encoded frame is checked against the frames it was made from.
// usage: node render-v3.js <film-v3.ecproj> <v2 4k master.mp4> <out 1080p.mp4 (no sound)>
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

if (process.argv.length < 5) throw new Error("usage: node render-v3.js <film-v3.ecproj> <v2 master.mp4> <out.mp4>");
// ffmpeg runs inside WORK, so every path given is made absolute first.
const [project, master, out] = process.argv.slice(2, 5).map((p) => path.resolve(p).replace(/\\/g, "/"));
const EC = "C:/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe";
const WORK = "F:/claude-render/ks/v3/splice";
const FPS = 30, END = 1800, FROM = 600, TO = 700, QP = "18", MIN_PSNR = 38, SEAM_MIN_PSNR = 40;
const BT709 = "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0";

const ff = (args, cwd) => execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { cwd, stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 26 });
const psnrValues = (file) => fs.readFileSync(file, "utf8").trim().split(/\r?\n/).map((l) => { const m = l.match(/psnr_avg:(\S+)/); return m[1] === "inf" ? 99 : Number(m[1]); });
function frameCount(file) {
  return Number(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file], { encoding: "utf8" }).replace(/\D/g, ""));
}

fs.mkdirSync(`${WORK}/f`, { recursive: true });
const tgaCount = () => fs.readdirSync(`${WORK}/f`).filter((f) => f.endsWith(".tga")).length;

// 1. The changed frames, as TGA (kept for a re-run; delete WORK after changing the project).
if (tgaCount() !== TO - FROM) execFileSync(EC, ["--gpu", "--project", project, "render", "--comp", "Film", "--out", `${WORK}/f/f.tga`, "--format", "tga", "--quality", "best", "--audio", "off",
  "--start", (FROM / FPS).toFixed(6), "--end", ((TO - 0.5) / FPS).toFixed(6)], { cwd: path.dirname(path.resolve(project)), stdio: "inherit" });
const names = fs.readdirSync(`${WORK}/f`).filter((f) => f.endsWith(".tga")).sort().slice(0, TO - FROM);
if (names.length !== TO - FROM) throw new Error(`${names.length} frames rendered, wanted ${TO - FROM}`);
const first = Number(names[0].match(/(\d+)\.tga$/)[1]);
// No -frames:v here: after an input it would limit the output. The filters trim the sequence to TO - FROM frames.
const tga = ["-framerate", String(FPS), "-start_number", String(first), "-i", "f/f_%05d.tga"];
const N = TO - FROM;

// 2. Seams: the first 8 and last 5 new frames are unchanged from v2, so they must match the master (proves alignment).
ff(["-hwaccel", "cuda", "-i", master, ...tga, "-lavfi",
  `[0:v]trim=start_frame=${FROM}:end_frame=${TO},setpts=N/(${FPS}*TB),format=yuv420p[m];[1:v]trim=end_frame=${N},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=N/(${FPS}*TB)[r];[m][r]psnr=stats_file=seam.log`, "-f", "null", "-"], WORK);
const seam = psnrValues(`${WORK}/seam.log`);
const seamWorst = Math.min(...seam.slice(0, 8), ...seam.slice(-5));
console.log(`seams vs v2: worst ${seamWorst.toFixed(1)} dB (frames ${FROM}-${FROM + 7}, ${TO - 5}-${TO - 1})`);
if (seamWorst < SEAM_MIN_PSNR) throw new Error("the new frames do not line up with the v2 master");

// 3. Splice and downscale to 1080p on the GPU.
const chain = `[0:v]split=2[m1][m2];[m1]trim=end_frame=${FROM},setpts=N/(${FPS}*TB),settb=1/${FPS},format=yuv420p[a];` +
  `[1:v]trim=end_frame=${N},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=N/(${FPS}*TB),settb=1/${FPS}[b];` +
  `[m2]trim=start_frame=${TO},setpts=N/(${FPS}*TB),settb=1/${FPS},format=yuv420p[c];[a][b][c]concat=n=3:v=1:a=0,hwupload,libplacebo=w=1920:h=1080:downscaler=ewa_lanczos:format=nv12`;
const vk = ["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk"];
const tmp = `${WORK}/film-1080p.mp4`;
for (let attempt = 1; attempt <= 5; attempt++) {
  ff([...vk, "-hwaccel", "cuda", "-i", master, ...tga, "-filter_complex", `${chain}[v]`, "-map", "[v]", "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", QP, "-g", "60",
    "-tune", "hq", "-usage", "record", "-content", "rendered", "-profile", "high", "-r", String(FPS), "-an", tmp], WORK);
  // 4. Every encoded frame against the same chain before encoding.
  ff([...vk, "-hwaccel", "cuda", "-i", tmp, "-hwaccel", "cuda", "-i", master, ...tga, "-filter_complex",
    `${chain.replace("[0:v]split", "[1:v]split").replace("[1:v]trim=end_frame", "[2:v]trim=end_frame")},hwdownload,format=nv12,format=yuv420p,setpts=N/(${FPS}*TB)[r];[0:v]setpts=N/(${FPS}*TB),format=yuv420p[e];[e][r]psnr=stats_file=psnr.log`, "-f", "null", "-"], WORK);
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
