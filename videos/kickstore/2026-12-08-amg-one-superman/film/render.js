// AMG One Superman: renders the 4K film in 120-frame chunks, one worker (GTX 1050 Ti, 4 GB; F: nearly full): EffectCraft writes TGA, h264_vulkan encodes, every frame is checked,
// the TGA is deleted, and finished chunks are skipped on a re-run. All encoding is on the GPU.
// usage: node render.js <project.ecproj> <comp> <out.mp4> [workers] [frames] [full|half]
//   frames: 1800 for v1, 1740 for v2; half renders the comp at 1920 x 1080 (v2 on: the user asked for no 4K render)
const fs = require("fs");
const path = require("path");
const { execFile, execFileSync } = require("child_process");

const [, , project, comp, out, workersArg, framesArg, resArg = "full"] = process.argv;
if (!["full", "half"].includes(resArg)) throw new Error(`resolution must be full or half, not ${resArg}`);
const EC = "C:/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe";
const WORK = resArg === "half" ? "F:/claude-render/amg/render1080" : "F:/claude-render/amg/render4k";
const END = Number(framesArg || 1800), CHUNK = 120, FPS = 30, QP = "16", MIN_PSNR = 38, WORKERS = Number(workersArg || 1);
const BT709 = "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0";

function exec(cmd, args, opts) {
  return new Promise((resolve, reject) => execFile(cmd, args, { maxBuffer: 1 << 26, ...opts }, (e, so, se) => (e ? reject(new Error(`${e.message}\n${se}`.slice(0, 800))) : resolve(so))));
}
function count(file) {
  if (!fs.existsSync(file)) return 0;
  try {
    return Number(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file], { encoding: "utf8" }).replace(/\D/g, ""));
  } catch (e) {
    return 0;
  }
}
const ff = (args, cwd) => exec("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { cwd });

async function chunk(i) {
  const start = i * CHUNK, end = Math.min(END, start + CHUNK), want = end - start;
  const file = `${WORK}/chunk-${String(i).padStart(2, "0")}.mp4`;
  if (count(file) === want) return console.log(`chunk ${i} already done`);
  const dir = `${WORK}/f${i}`;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  await exec(EC, ["--gpu", "--project", project, "render", "--comp", comp, "--out", `${dir}/f.tga`, "--format", "tga", "--quality", "best", "--resolution", resArg, "--audio", "off", "--start", (start / FPS).toFixed(6), "--end", ((end - 0.5) / FPS).toFixed(6)], { cwd: path.dirname(path.resolve(project)) });
  // --start and --end are seconds; keep exactly the chunk's frames.
  const names = fs.readdirSync(dir).filter((f) => f.endsWith(".tga")).sort().slice(0, want);
  if (names.length !== want) throw new Error(`chunk ${i}: ${names.length} frames, wanted ${want}`);
  const first = Number(names[0].match(/(\d+)\.tga$/)[1]);
  const input = ["-framerate", String(FPS), "-start_number", String(first), "-i", "f_%05d.tga", "-frames:v", String(want)];
  for (let attempt = 1; attempt <= 15; attempt++) {
    await ff(["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", ...input, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=nv12,hwupload", "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", QP, "-g", "15", "-flags", "+cgop", "-tune", "hq", "-usage", "record", "-content", "rendered", "-profile", "high", file], dir);
    await ff(["-hwaccel", "cuda", "-i", file, ...input, "-lavfi", "[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[r];[0:v]format=yuv420p[e];[e][r]psnr=stats_file=psnr.log:shortest=1", "-f", "null", "-"], dir);
    const v = fs.readFileSync(`${dir}/psnr.log`, "utf8").trim().split(/\r?\n/).map((l) => { const m = l.match(/psnr_avg:(\S+)/); return m[1] === "inf" ? 99 : Number(m[1]); });
    const worst = Math.min(...v);
    if (v.length === want && worst >= MIN_PSNR) {
      console.log(`chunk ${i} (${start}-${end - 1}): worst ${worst.toFixed(1)} dB, attempt ${attempt}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      fs.rmSync(dir, { recursive: true, force: true });
      return;
    }
    console.log(`chunk ${i}: encode failed the check (${worst.toFixed(1)} dB), again`);
    fs.rmSync(file, { force: true });
  }
  throw new Error(`chunk ${i} failed the check 15 times`);
}

(async () => {
  fs.mkdirSync(WORK, { recursive: true });
  const queue = Array.from({ length: Math.ceil(END / CHUNK) }, (_, i) => i);
  const failed = [];
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    while (queue.length) {
      const i = queue.shift();
      try { await chunk(i); } catch (e) { console.error(`chunk ${i} FAILED: ${e.message}`); failed.push(i); }
    }
  }));
  if (failed.length) throw new Error(`chunks failed: ${failed.join(", ")}`);
  const list = `${WORK}/list.txt`;
  fs.writeFileSync(list, Array.from({ length: Math.ceil(END / CHUNK) }, (_, i) => `file 'chunk-${String(i).padStart(2, "0")}.mp4'`).join("\n") + "\n");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-i", "list.txt", "-c", "copy", "-bsf:v", BT709, out], { cwd: WORK, stdio: "inherit" });
  if (count(out) !== END) throw new Error(`${out} does not have ${END} frames`);
  console.log(`RENDER-DONE ${out}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
