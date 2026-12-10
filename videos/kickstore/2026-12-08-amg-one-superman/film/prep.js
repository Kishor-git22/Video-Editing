// 4K clips for the film, from the smoothed 60 fps clips (smooth.js): libplacebo crops the overlays away, upscales once to
// 3840 x 2160 with the THRØNE sharpen shader, and h264_vulkan encodes all-intra (EffectCraft reads frames out of order).
// Only each clip's clean range is kept (EDIT.md, "Clean ranges"); film.jsx times are seconds into the RAW clip, and
// RANGE[id][0] is subtracted there. Every encoded frame is checked against what was encoded (PSNR >= 38 dB).
// usage: node prep.js [clip ...]
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const DROP = path.resolve(__dirname, "..");
const SMOOTH = path.join(DROP, "media/smooth");
const OUT = path.join(DROP, "media/clips4k");
const HOOK_DIR = path.resolve(DROP, "../2026-11-09-throne/film/effectcraft"); // sharpen.hook; ffmpeg runs there (a C: path breaks filter parsing)
const MIN_PSNR = 38;
const FULL = [62, 38, 1796, 1010];      // the stats line, "29 mod packs loaded"
const LOW = [118, 38, 1684, 947];       // shot 03: also the editor's control hints along the bottom (16:9, ~107 % of FULL)
// v3: the user's hand trims (EDIT.md, "Source clips"): every frame is clean, so each clip is kept whole. shot-03 no
// longer shows the editor's hints, so it takes the normal crop (LOW is kept for the v1-v2 captures).
const CLIPS = {
  "shot-01": [0, 3.67, FULL], "shot-02": [0, 4.70, FULL], "shot-03": [0, 2.67, FULL], "shot-04": [0, 3.43, FULL],
  "shot-05": [0, 3.42, FULL], "shot-06": [0, 2.70, FULL],
  "livery-1": [0, 4.42, FULL], "livery-2": [0, 3.73, FULL], "livery-3": [0, 3.42, FULL],
};
module.exports = { CLIPS };

function ffmpeg(args, cwd) {
  return execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], cwd: cwd || HOOK_DIR, maxBuffer: 1 << 26 });
}

function build(id) {
  const [t0, t1, [cx, cy, cw, ch]] = CLIPS[id];
  const src = path.join(SMOOTH, `${id}.mp4`).replace(/\\/g, "/");
  const out = path.join(OUT, `${id}.mp4`).replace(/\\/g, "/");
  if (!fs.existsSync(src)) throw new Error(`${id}: not smoothed yet`);
  const vk = ["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk"];
  const input = ["-hwaccel", "cuda", "-ss", String(t0), "-to", String(t1), "-i", src];
  const up = `format=yuv420p,hwupload,libplacebo=crop_x=${cx}:crop_y=${cy}:crop_w=${cw}:crop_h=${ch}:w=3840:h=2160:upscaler=ewa_lanczossharp:deband=true:custom_shader_path=sharpen.hook`;
  for (let attempt = 1; attempt <= 5; attempt++) {
    ffmpeg([...vk, ...input, "-an", "-vf", `${up}:format=nv12`, "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", "16", "-g", "1", "-tune", "hq", "-profile", "high", out]);
    // A drive letter inside a filter option breaks the parsing: the stats file is a bare name, so this run's cwd is the
    // work folder and the shader is given by its full path with the colon escaped.
    const stats = `psnr-${id}.log`, WORK = "F:/claude-render/amg";
    const upAbs = up.replace("custom_shader_path=sharpen.hook", `custom_shader_path=${HOOK_DIR.replace(/\\/g, "/").replace(":", "\\\\:")}/sharpen.hook`);
    ffmpeg(["-hwaccel", "cuda", "-i", out, ...vk, ...input, "-filter_complex",
      `[1:v]${upAbs}:format=yuv420p,hwdownload,format=yuv420p,setpts=N/(60*TB)[r];[0:v]setpts=N/(60*TB),format=yuv420p[e];[e][r]psnr=stats_file=${stats}`, "-f", "null", "-"], WORK);
    const v = fs.readFileSync(`${WORK}/${stats}`, "utf8").trim().split(/\r?\n/).map((l) => { const m = l.match(/psnr_avg:(\S+)/); return m[1] === "inf" ? 99 : Number(m[1]); });
    const worst = Math.min(...v);
    if (worst >= MIN_PSNR) { console.log(`${id}: ${v.length} frames, worst ${worst.toFixed(1)} dB, attempt ${attempt}`); return; }
    console.log(`${id}: encode failed the check (${worst.toFixed(1)} dB), again`);
  }
  throw new Error(`${id}: failed the check 5 times`);
}

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS)) build(id);
}
