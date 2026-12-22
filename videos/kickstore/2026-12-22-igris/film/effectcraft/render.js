// Renders the IGRIS film in chunks (disk is tight): EffectCraft draws each chunk on the GPU as TGA, the GPU encodes it
// (h264_vulkan, QP 17, BT.709 limited), every encoded frame is compared with its TGA (decoded with cuda), the TGAs are
// deleted, and the chunks are joined without re-encoding.
// usage: node render.js <project.ecproj> <work dir> <out.mp4 (no sound)> [chunk frames]
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

if (process.argv.length < 5) throw new Error("usage: node render.js <project.ecproj> <work dir> <out.mp4> [chunk]");
const [project, work, out] = process.argv.slice(2, 5).map((p) => path.resolve(p).replace(/\\/g, "/"));
const CHUNK = Number(process.argv[5] || 500);
const EC = "C:/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe";
const FPS = 60, END = 4372, QP = "17", MIN_PSNR = 38;

const ff = (args, cwd) => execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { cwd, stdio: ["ignore", "pipe", "inherit"] });
fs.mkdirSync(work, { recursive: true });
const parts = [];
for (let c = 0, from = 0; from < END; c++, from += CHUNK) {
  const to = Math.min(END, from + CHUNK), n = to - from;
  const part = `${work}/part${String(c).padStart(2, "0")}.mp4`;
  parts.push(part);
  if (fs.existsSync(part) && fs.existsSync(`${part}.ok`)) continue;
  const dir = `${work}/c${c}`;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir);
  execFileSync(EC, ["--gpu", "--project", project, "render", "--comp", "Film", "--out", `${dir}/f.tga`, "--format", "tga", "--quality", "best", "--audio", "off",
    "--start", (Math.max(0, from - 0.25) / FPS).toFixed(6), "--end", ((to - 0.5) / FPS).toFixed(6)], { stdio: ["ignore", "ignore", "inherit"] });
  const tgas = fs.readdirSync(dir).filter((f) => f.endsWith(".tga")).sort();
  if (tgas.length !== n) throw new Error(`chunk ${c}: ${tgas.length} frames rendered, ${n} expected`);
  if (Number(tgas[0].match(/(\d+)\.tga$/)[1]) !== from) throw new Error(`chunk ${c}: first frame is ${tgas[0]}, frame ${from} expected`);
  tgas.forEach((f, i) => fs.renameSync(`${dir}/${f}`, `${dir}/g${String(i).padStart(5, "0")}.tga`));
  let ok = false;
  for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
    ff(["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", "-framerate", String(FPS), "-i", "g%05d.tga",
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=nv12,hwupload", "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", QP,
      "-tune", "hq", "-usage", "record", "-content", "rendered", "-profile", "high", "-g", "30",
      "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", part], dir);
    ff(["-hwaccel", "cuda", "-i", part, "-framerate", String(FPS), "-i", "g%05d.tga",
      "-lavfi", "[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[r];[0:v]format=yuv420p[d];[d][r]psnr=stats_file=psnr.log", "-f", "null", "-"], dir);
    const v = fs.readFileSync(`${dir}/psnr.log`, "utf8").trim().split(/\r?\n/).map((l) => { const m = l.match(/psnr_avg:(\S+)/); return m[1] === "inf" ? 99 : Number(m[1]); });
    const worst = Math.min(...v), bad = v.filter((x) => x < MIN_PSNR).length;
    console.log(`chunk ${c} (frames ${from}-${to - 1}): ${v.length}/${n} frames checked, worst ${worst.toFixed(1)} dB, ${bad} under ${MIN_PSNR} dB`);
    ok = v.length === n && bad === 0;
  }
  if (!ok) throw new Error(`chunk ${c} failed the frame check 3 times`);
  fs.writeFileSync(`${part}.ok`, "");
  fs.rmSync(dir, { recursive: true, force: true });
}
fs.writeFileSync(`${work}/list.txt`, parts.map((p) => `file '${p}'`).join("\n"));
ff(["-f", "concat", "-safe", "0", "-i", `${work}/list.txt`, "-c", "copy", "-movflags", "+faststart", out]);
const frames = Number(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", out], { encoding: "utf8" }).replace(/\D/g, ""));
if (frames !== END) throw new Error(`joined file has ${frames} frames, ${END} expected`);
console.log(`-> ${out} (${frames} frames)`);
