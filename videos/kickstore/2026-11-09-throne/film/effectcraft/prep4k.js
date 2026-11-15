// 4K clips for the full-width film, on the GPU: libplacebo crops the overlays away, upscales once and sharpens, h264_vulkan encodes all-intra.
// Only the clean part of each clip is used: the ranges avoid the freezes measured on every capture.
// Times are seconds after source 7.15 s, when NVIDIA's message has gone. Crops are [x, y, w, h] in the 1920 x 1080 capture.
// usage: node prep4k.js [clip id ...]
const fs = require("fs");
const { execFileSync } = require("child_process");

const RAW = "C:/Users/kisho/Videos/NVIDIA/Desktop";
const OUT = "F:/claude-render/ks/clips4k";
const IN_POINT = 7.15, MIN_PSNR = 38;
const SLOWED = ["04", "11", "19"]; // only these play below 1x, so only these keep 60 fps

const FULL = [62, 38, 1796, 1010]; // removes fps, FiveM tag, mod packs and mic
// Light modes are a little closer. Their camera never moves, and offsets line the three clips up exactly.
const LIGHT = (dx, dy) => [216 - dx, 231 + dy, 1437, 808];
// Red line clips, same idea.
const RED = (dy) => [179, 51 - dy, 1562, 878];
const CLIPS = {
  "02": [0.9, 4.2, FULL], "03": [1.9, 6.0, FULL], "04": [0.6, 6.0, FULL], "05": [0.5, 4.5, FULL], "06": [0.8, 5.0, FULL],
  "07": [0, 2.0, FULL], "08": [0.5, 4.4, FULL], "09": [1.0, 6.5, FULL], "10": [0.2, 7.6, FULL], "11": [0.2, 7.4, FULL],
  "13": [0, 6.0, LIGHT(0, 0)], "14": [0, 6.0, LIGHT(2, 2)], "15": [0, 6.0, LIGHT(8, 2)],
  "16": [0, 6.0, RED(0)], "17": [0, 5.0, RED(4)],
  "18": [0.2, 3.3, FULL], "19": [0.8, 6.8, FULL],
};

function ffmpeg(args) {
  return execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], cwd: __dirname });
}

function build(id) {
  const [t0, t1, crop] = CLIPS[id];
  const file = fs.readdirSync(RAW).find((f) => f.endsWith(`.${id}.mp4`));
  const rate = SLOWED.includes(id) ? 60 : 30;
  const count = Math.floor((t1 - t0) * rate);
  const out = `${OUT}/c${id}.mp4`;
  const up = `fps=${rate},format=yuv420p,hwupload,libplacebo=crop_x=${crop[0]}:crop_y=${crop[1]}:crop_w=${crop[2]}:crop_h=${crop[3]}:w=3840:h=2160:upscaler=ewa_lanczossharp:deband=true:custom_shader_path=sharpen.hook`;
  const src = ["-hwaccel", "cuda", "-ss", String(IN_POINT + t0), "-i", `${RAW}/${file}`];
  const vk = ["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk"];
  for (let attempt = 1; attempt <= 15; attempt++) {
    ffmpeg([...vk, ...src, "-an", "-vf", `${up}:format=nv12`, "-frames:v", String(count), "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", "16", "-g", "1", "-tune", "hq", "-usage", "record", "-profile", "high", out]);
    const stats = `psnr-${id}.log`;
    ffmpeg(["-hwaccel", "cuda", "-i", out, ...vk, ...src, "-filter_complex", `[1:v]${up}:format=yuv420p,hwdownload,format=yuv420p,setpts=N/(${rate}*TB)[r];[0:v]setpts=N/(${rate}*TB),format=yuv420p[e];[e][r]psnr=stats_file=${stats}:shortest=1`, "-f", "null", "-"]);
    const values = fs.readFileSync(`${__dirname}/${stats}`, "utf8").trim().split(/\r?\n/).map((l) => { const m = l.match(/psnr_avg:(\S+)/); return m[1] === "inf" ? 99 : Number(m[1]); });
    fs.rmSync(`${__dirname}/${stats}`);
    const worst = Math.min(...values);
    console.log(`c${id} attempt ${attempt}: ${values.length}/${count} frames, worst ${worst.toFixed(1)} dB`);
    if (values.length >= count - 2 && worst >= MIN_PSNR) return;
  }
  throw new Error(`c${id} failed the frame check 15 times`);
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/ranges.json`, JSON.stringify(Object.fromEntries(Object.entries(CLIPS).map(([k, v]) => [k, v[0]]))));
const only = process.argv.slice(2);
for (const id of only.length ? only : Object.keys(CLIPS)) build(id);
console.log(`PREP-DONE ${only.join(",")}`);
