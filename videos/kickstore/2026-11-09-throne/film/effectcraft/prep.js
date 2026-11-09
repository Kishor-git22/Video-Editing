// Trims NVIDIA's toast and end panel off every capture and writes all-intra clips, because EffectCraft time remaps need a keyframe
// on every frame. Audio is dropped: the game's sound is muted. Every frame is checked against the source.
// usage: node prep.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const RAW = "C:/Users/kisho/Videos/NVIDIA/Desktop";
const OUT = path.resolve(__dirname, "../../media/clips").replace(/\\/g, "/");
// In and out points, measured per clip: the toast has gone by 7.15 s, and the end panel's first frame minus 0.1 s.
const OUT_POINT = { "02": 16.732, "03": 16.549, "04": 16, "05": 16.084, "06": 16.617, "07": 10.1, "08": 11.999, "09": 14.883, "10": 15.2, "11": 15.231, "13": 13.267, "14": 13.834, "15": 13.949, "16": 15.383, "17": 12.416, "18": 11.766, "19": 14.665, "20": 15.466 };
const IN_POINT = 7.15;
const MIN_PSNR = 38;

function ffmpeg(args) {
  return execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], cwd: OUT });
}

function build(id, file) {
  const out = `${OUT}/c${id}.mp4`;
  const count = Math.floor((OUT_POINT[id] - IN_POINT) * 60);
  const src = ["-ss", String(IN_POINT), "-i", `${RAW}/${file}`];
  for (let attempt = 1; attempt <= 3; attempt++) {
    ffmpeg(["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", ...src, "-an", "-vf", "fps=60,format=nv12,hwupload", "-frames:v", String(count), "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", "14", "-g", "1", "-tune", "hq", "-usage", "record", "-profile", "high", out]);
    const stats = `psnr-${id}.log`;
    ffmpeg(["-hwaccel", "cuda", "-i", out, ...src, "-filter_complex", "[1:v]fps=60,setpts=N/(60*TB),format=yuv420p[r];[0:v]setpts=N/(60*TB),format=yuv420p[e];[e][r]psnr=stats_file=" + stats + ":shortest=1", "-frames:v", String(count), "-f", "null", "-"]);
    const values = fs.readFileSync(`${OUT}/${stats}`, "utf8").trim().split(/\r?\n/).map((l) => { const m = l.match(/psnr_avg:(\S+)/); return m[1] === "inf" ? 99 : Number(m[1]); });
    fs.rmSync(`${OUT}/${stats}`);
    const worst = Math.min(...values);
    console.log(`c${id}: ${values.length}/${count} frames, worst ${worst.toFixed(1)} dB`);
    if (values.length >= count - 2 && worst >= MIN_PSNR) return;
  }
  throw new Error(`c${id} failed the frame check 3 times`);
}

fs.mkdirSync(OUT, { recursive: true });
const only = process.argv[2]; // one clip id, so several can run side by side
for (const file of fs.readdirSync(RAW).filter((f) => f.endsWith(".mp4")).sort()) {
  const id = file.match(/\.(\d+)\.mp4$/)[1];
  if (!only || only === id) build(id, file);
}
