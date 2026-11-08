// Whey Doctor "no regrets", iteration 3: six versions at 1440 x 2560, 30 fps, graded from our own footage (looks.js).
// V1-V4 keep the reference's opening, black beat, text and audio; the zoom now lands on the kicks and is shorter, and the
// time saved goes to more in-store shots, cut on the beat. X1 and X2 are our own edits to the same audio and text.
//
// Why the chain looks like this (measured in EDIT.md): no zoom or tilt, one resample only, real frames unless a shot is
// slowed below 1x, RIFE only for those shots. Every clip is verified frame by frame against a second run of its chain.
//
// usage: node versions.js clips <version> [shot index]   HLG -> graded, upscaled all-intra clips in media/clips-2k/
//        node versions.js project                         writes versions.jsx and builds versions.ecproj
//        node versions.js render <version>                renders, checks every frame, adds the reference audio
//        node versions.js batch                           everything still missing, unattended, with a report
//        node versions.js extras                          covers, silent and share copies of the finished videos
const fs = require("fs");
const path = require("path");
const { execFileSync, spawn } = require("child_process");

const ROOT = path.resolve(__dirname, "../..").replace(/\\/g, "/");
const RAW = `${ROOT}/raw`;
const CLIPS = `${ROOT}/media/clips-2k`;
const LUT_DIR = `${ROOT}/media/lut`;
const REF = `${ROOT}/refs/ref.mp4`;
const RENDERS = path.resolve(ROOT, "../../../renders/wheydoctor/2026-11-08-no-regrets/iteration-3").replace(/\\/g, "/");
const WORK = "F:/claude-render/wd2/work";
const FRAMES = "F:/claude-render/wd2/frames";
const RIFE_DIR = "F:/claude-render/tools/rife/rife-ncnn-vulkan-20221029-windows";
const EFFECTCRAFT = "C:/Program Files/ArtCraft/EffectCraft/effectcraft-cli.exe";

const W = 1440, H = 2560, FPS = 30, END = 425;
// The reference's cuts (measured at 60 fps) on the 30 fps timeline.
const BLACK = 152, WIDE = 165, DROP = 195, STORE = 259;
// The music's kick falls every 0.703 s from 0.88 s: frames 26, 47, 69, 90, 111, 132, 153, 174, 195, 216, 237, 259, 280, 301, 322, 343, 364.
const CLIP_FRAMES = { "0708": 268, "0711": 77, "0712": 90, "0713": 37, "0714": 63, "0715": 29, "0717": 42, "0719": 117, "0722": 83, "0723": 51, "0724": 53, "0725": 75, "0726": 56, "0731": 610, "0732": 558, "9590": 194 };
const CLIP_RATE = { "0722": 30000 / 1001, "0723": 30000 / 1001 };

// Speed of the one-take in X2, as [reel frame, speed] with smooth changes between: slow at the door, fast through the store,
// slow on him. Every change lands on a kick; the pull-back that follows is beat-locked (see `beats`).
const X2_SPEEDS = [[0, 0.42], [58, 0.42], [69, 2.9], [140, 2.9], [153, 0.62], [228, 0.62], [237, 1.65]];
const X2_START = 1.75, X2_END = 18.5;

function speedAt(speeds, i) {
  const k = speeds.findIndex((s, n) => n < speeds.length - 1 && i <= speeds[n + 1][0]);
  const [a, b] = [speeds[k], speeds[k + 1]];
  return a[1] + (b[1] - a[1]) * ((i - a[0]) / (b[0] - a[0])) ** 2 * (3 - 2 * ((i - a[0]) / (b[0] - a[0])));
}

// Where the speed-ramped part of X2 ends, so the pull-back picks up on the very next source frame.
function x2PullBack() {
  let frames = 0;
  for (let i = 0; i < 237; i++) frames += speedAt(X2_SPEEDS, i);
  const start = X2_START + frames / FPS;
  const kicks = [237, 259, 280, 301, 322, 343];
  return kicks.map((f, n) => [f, start + (X2_END - start) * n / (kicks.length - 1)]);
}

// The iPhone's auto white balance differs between takes: 0732 runs warm, 9590 runs cool. These pull them together before the look.
const WARM_0732 = [0.975, 1, 1.03];
const COOL_9590 = [1.015, 1, 0.985];

// `beats` is a beat-locked zoom: [reel frame on a kick, source seconds]. Inside each beat the move surges on the kick and eases
// off, so the camera hits with the music.
// A shot fills reel frames f[0] to f[1] from source seconds t[0] to t[1], or at 1x from `from`. `hold` repeats the last frame; `blend` averages that many source frames, which is motion blur for a whip.
const VERSIONS = {
  "V1-true-store": { look: "1-true-store", shots: [
    { f: [0, 83], clip: "0731", t: [1.75, 2.75] },
    { f: [83, BLACK], clip: "0731", t: [2.75, 5.5] },
    { f: [WIDE, DROP], clip: "0708", beats: [[165, 1.0], [174, 1.2], [195, 2.0]] },
    { f: [DROP, STORE], clip: "0708", beats: [[195, 2.0], [216, 3.7], [237, 5.5], [259, 7.5]], drop: true },
    { f: [259, 280], clip: "0711", from: 0.5 },
    { f: [280, 301], clip: "0714", from: 0.5 },
    { f: [301, 322], clip: "0722", from: 0.4 },
    { f: [322, 343], clip: "0712", from: 0.8 },
    { f: [343, 364], clip: "0724", from: 0.4 },
    { f: [364, 385], clip: "0713", from: 0.2 },
    { f: [385, END], clip: "0719", from: 0.6 },
  ] },
  "V2-amber-blue": { look: "2-amber-blue", shots: [
    { f: [0, 83], clip: "0732", t: [8.6, 9.9], trim: WARM_0732 },
    { f: [83, BLACK], clip: "0732", from: 9.9, trim: WARM_0732 },
    { f: [WIDE, DROP], clip: "9590", beats: [[165, 0.5], [174, 0.75], [195, 1.5]], trim: COOL_9590 },
    { f: [DROP, STORE], clip: "9590", beats: [[195, 1.5], [216, 2.4], [237, 3.3], [259, 4.2]], drop: true, trim: COOL_9590 },
    { f: [259, 280], clip: "0726", from: 0.6, trim: [0.985, 1, 1.02] },
    { f: [280, 301], clip: "0715", from: 0.1 },
    { f: [301, 322], clip: "0713", from: 0.4 },
    { f: [322, 343], clip: "0717", from: 0.4 },
    { f: [343, 364], clip: "0723", from: 0.6 },
    { f: [364, 385], clip: "0711", from: 0.8 },
    { f: [385, END], clip: "0712", from: 0.3, trim: [1.02, 1, 0.97] },
  ] },
  "V3-moody": { look: "3-moody", shots: [
    { f: [0, 83], clip: "0731", t: [7.2, 8.4] },
    { f: [83, BLACK], clip: "0731", from: 8.4 },
    { f: [WIDE, DROP], clip: "0731", beats: [[165, 13.2], [174, 13.45], [195, 14.2]] },
    { f: [DROP, STORE], clip: "0731", beats: [[195, 14.2], [216, 15.5], [237, 16.8], [259, 18.2]], drop: true },
    { f: [259, 280], clip: "0723", from: 0.6 },
    { f: [280, 301], clip: "0719", from: 1.0 },
    { f: [301, 322], clip: "0711", from: 0.8 },
    { f: [322, 343], clip: "0714", from: 0.8 },
    { f: [343, 364], clip: "0726", from: 0.6 },
    { f: [364, 385], clip: "0717", from: 0.2 },
    { f: [385, END], clip: "0722", from: 0.4 },
  ] },
  "V4-clean-bright": { look: "4-clean-bright", shots: [
    { f: [0, 83], clip: "9590", t: [0.4, 1.4], trim: COOL_9590 },
    { f: [83, BLACK], clip: "9590", from: 1.4, trim: COOL_9590 },
    { f: [WIDE, DROP], clip: "0732", beats: [[165, 11.0], [174, 11.25], [195, 12.0]], trim: WARM_0732 },
    { f: [DROP, STORE], clip: "0732", beats: [[195, 12.0], [216, 13.8], [237, 15.7], [259, 17.6]], drop: true, trim: WARM_0732 },
    { f: [259, 280], clip: "0713", from: 0.2 },
    { f: [280, 301], clip: "0712", from: 0.8 },
    { f: [301, 322], clip: "0714", from: 0.8 },
    { f: [322, 343], clip: "0715", from: 0.1 },
    { f: [343, 364], clip: "0726", from: 0.6 },
    { f: [364, 385], clip: "0719", from: 1.0 },
    { f: [385, END], clip: "0724", from: 0.3 },
  ] },
  "X1-beat-montage": { look: "4-clean-bright", shots: [
    { f: [0, 69], clip: "0731", t: [1.75, 2.75] },
    { f: [69, 90], clip: "0725", t: [0, 2.4], blend: 3 },
    { f: [90, 111], clip: "0711", from: 0.5 },
    { f: [111, 132], clip: "0714", from: 0.5 },
    { f: [132, 153], clip: "0712", from: 0.8 },
    { f: [153, 174], clip: "0719", from: 1.0 },
    { f: [174, 195], clip: "0726", from: 0.6 },
    { f: [195, 216], clip: "0713", from: 0.4 },
    { f: [216, 237], clip: "0724", from: 0.6 },
    { f: [237, 259], clip: "0717", from: 0.4 },
    { f: [259, 280], clip: "0715", from: 0.1 },
    { f: [280, 301], clip: "0723", from: 0.6 },
    { f: [301, END], clip: "9590", beats: [[301, 1.4], [322, 2.0], [343, 2.6], [364, 3.2], [385, 3.9], [425, 5.2]] },
  ] },
  "X2-one-take-ramp": { look: "2-amber-blue", shots: [
    { f: [0, 237], clip: "0731", from: 1.75, speeds: X2_SPEEDS },
    { f: [237, 343], clip: "0731", beats: x2PullBack() },
    { f: [343, END], clip: "0712", from: 0 },
  ] },
};

// The grade pack: extra colours on the V1 edit, so only the colour changes. Delivered in their own folder.
for (const [id, look] of [["G1-warm-film", "g1-warm-film"], ["G2-teal-orange", "g2-teal-orange"], ["G3-punch", "g3-punch"], ["G4-soft-matte", "g4-soft-matte"], ["G5-cool-steel", "g5-cool-steel"], ["G6-rich-gold", "g6-rich-gold"], ["G7-dark-luxe", "g7-dark-luxe"], ["G8-mono", "g8-mono"]]) {
  VERSIONS[id] = { look, shots: VERSIONS["V1-true-store"].shots, folder: "grades" };
}

const TONEMAP = (fmt) => `format=yuv420p10le,hwupload,libplacebo=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv:tonemapping=bt.2390:format=${fmt},hwdownload,format=${fmt}`;
const SWS = "flags=lanczos+accurate_rnd+full_chroma_int";
const UPSCALE = "hwupload,libplacebo=w=1440:h=2560:upscaler=ewa_lanczossharp:deband=true:format=yuv420p10le,hwdownload,format=yuv420p10le,cas=0.5";
const VK = ["-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk"];
const ENCODE = ["-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", "14", "-g", "1", "-tune", "hq", "-usage", "record", "-profile", "high", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
// Written into the stream itself: ffmpeg's -color_* options did not reach the file, and players guess when the tags are blank.
const BT709_TAGS = "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0";
const MIN_PSNR = 38;
const CLIP_WORKERS = 4, RENDER_WORKERS = 3;

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"], ...opts });
}
const ffmpeg = (args, opts) => run("ffmpeg", ["-hide_banner", "-nostats", "-loglevel", "error", "-y", ...args], opts);
const rawPath = (clip) => `${RAW}/IMG_${clip}.mov`;
const rate = (clip) => CLIP_RATE[clip] || FPS;

function fail(message) {
  throw new Error(message);
}

function freshDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

// Source frame range of a constant-speed shot.
function sourceRange(shot) {
  const count = shot.f[1] - shot.f[0] - (shot.hold || 0);
  const r = rate(shot.clip);
  const first = Math.round((shot.t ? shot.t[0] : shot.from) * r);
  const span = shot.t ? Math.round(shot.t[1] * r) - first : count;
  return { count, first, span };
}

// Writes `count` numbered PNGs, the source frames first..first+span interpolated with RIFE. One extra source frame goes in,
// because RIFE repeats the last input for its final outputs, which would stall the shot's end.
function interpolate(shot, dir) {
  const { count, first, span } = sourceRange(shot);
  const avail = Math.min(span + 1, CLIP_FRAMES[shot.clip] - first);
  if (avail < span) fail(`${shot.clip}: frames ${first}+${span} run past the clip's ${CLIP_FRAMES[shot.clip]} frames`);
  const src = `${dir}/src`, out = `${dir}/out`;
  freshDir(src);
  freshDir(out);
  ffmpeg([...VK, "-i", rawPath(shot.clip), "-vf", `select='between(n,${first},${first + avail - 1})',setpts=N/(${FPS}*TB),${TONEMAP("yuv420p")}`, "-fps_mode", "passthrough", "-frames:v", String(avail), "-start_number", "1", `${src}/%08d.png`]);
  const target = Math.round(count * avail / span);
  run(`${RIFE_DIR}/rife-ncnn-vulkan.exe`, ["-i", src, "-o", out, "-m", "rife-v4.6", "-n", String(target), "-f", "%08d.png"], { cwd: RIFE_DIR });
  return out;
}

// Frame map of the variable-speed one-take: real frames wherever the speed is 1x or more, RIFE at 1/8 frame steps elsewhere.
function rampMap(shot) {
  const count = shot.f[1] - shot.f[0];
  const r = rate(shot.clip);
  const pos = [];
  if (shot.speeds) {
    let p = shot.from * r;
    for (let i = 0; i < count; i++) {
      pos.push(p);
      p += speedAt(shot.speeds, i);
    }
  } else {
    for (let i = 0; i < count; i++) {
      const f = shot.f[0] + i;
      const k = shot.beats.findIndex((b, n) => n < shot.beats.length - 1 && f < shot.beats[n + 1][0]);
      const [a, b] = [shot.beats[k], shot.beats[k + 1]];
      const u = (f - a[0]) / (b[0] - a[0]);
      pos.push(r * (a[1] + (b[1] - a[1]) * (0.6 * (1 - (1 - u) ** 3) + 0.4 * u)));
    }
  }
  return pos.map((p, i) => ({ p, slow: (i + 1 < count ? pos[i + 1] - p : p - pos[i - 1]) < 0.995 }));
}

function buildRamp(shot, dir) {
  const count = shot.f[1] - shot.f[0];
  const map = rampMap(shot);
  const first = Math.floor(map[0].p);
  const last = Math.ceil(map[count - 1].p) + 1;
  if (last >= CLIP_FRAMES[shot.clip]) fail(`${shot.clip}: the ramp needs frame ${last}, past the clip's end`);
  console.log(`  ramp ends at source ${(map[count - 1].p / rate(shot.clip)).toFixed(2)} s`);
  const src = `${dir}/src`, out = `${dir}/seq`;
  freshDir(src);
  freshDir(out);
  ffmpeg([...VK, "-i", rawPath(shot.clip), "-vf", `select='between(n,${first},${last})',setpts=N/(${FPS}*TB),${TONEMAP("yuv420p")}`, "-fps_mode", "passthrough", "-start_number", first + 1 + "", `${src}/%08d.png`]);
  const name = (n) => String(n).padStart(8, "0") + ".png";
  let i = 0, run_ = 0, prev = -1;
  while (i < count) {
    if (!map[i].slow) {
      const n = Math.max(prev + 1, Math.round(map[i].p));
      fs.copyFileSync(`${src}/${name(n + 1)}`, `${out}/${name(i + 1)}`);
      prev = n;
      i++;
      continue;
    }
    let j = i;
    while (j < count && map[j].slow) j++;
    const a = Math.floor(map[i].p), b = Math.min(Math.ceil(map[j - 1].p) + 1, last);
    const piece = `${dir}/rife${run_++}`, input = `${piece}/in`, output = `${piece}/out`;
    freshDir(input);
    freshDir(output);
    for (let n = a; n <= b; n++) fs.copyFileSync(`${src}/${name(n + 1)}`, `${input}/${name(n + 1)}`);
    run(`${RIFE_DIR}/rife-ncnn-vulkan.exe`, ["-i", input, "-o", output, "-m", "rife-v4.6", "-n", String((b - a + 1) * 8), "-f", "%08d.png"], { cwd: RIFE_DIR });
    for (let k = i; k < j; k++) fs.copyFileSync(`${output}/${name(Math.round((map[k].p - a) * 8) + 1)}`, `${out}/${name(k + 1)}`);
    prev = Math.ceil(map[j - 1].p);
    i = j;
  }
  return out;
}

// Grade, upscale and sharpen, ending in 8-bit BT.709 limited range. The grade runs in 16-bit RGB so nothing rounds early.
function finish(shot, look) {
  const cube = `${look}${shot.drop ? "-drop" : ""}.cube`;
  const trim = shot.trim ? `colorchannelmixer=rr=${shot.trim[0]}:gg=${shot.trim[1]}:bb=${shot.trim[2]},` : "";
  return `scale=in_color_matrix=bt709:in_range=tv:${SWS},format=gbrp16le,${trim}lut3d=file=${cube}:interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv:${SWS},format=yuv420p10le,${UPSCALE},scale=${SWS},format=nv12`;
}
// Same, from PNGs, which are already RGB.
function finishPng(shot, look) {
  return finish(shot, look).replace(`scale=in_color_matrix=bt709:in_range=tv:${SWS},`, "");
}

// Input arguments and filter chain for one shot; the same pair builds the clip and then checks it.
function plan(shot, look, id) {
  const count = shot.f[1] - shot.f[0];
  if (shot.speeds || shot.beats) {
    const dir = `${WORK}/${id}`;
    return { prepare: () => buildRamp(shot, dir), input: () => ["-framerate", String(FPS), "-i", `${dir}/seq/%08d.png`], chain: finishPng(shot, look), count };
  }
  const { count: used, first, span } = sourceRange(shot);
  if (span / used < 0.995) {
    const dir = `${WORK}/${id}`;
    return { prepare: () => interpolate(shot, dir), input: () => ["-framerate", String(FPS), "-i", `${dir}/out/%08d.png`], chain: `trim=end_frame=${count},${finishPng(shot, look)}`, count };
  }
  const last = first + Math.max(span, used) - 1;
  if (last >= CLIP_FRAMES[shot.clip]) fail(`${shot.clip}: frame ${last} is past the clip's end`);
  // Faster than 1x: the fps filter keeps the real frame nearest each output time, so nothing is blended or interpolated.
  const speed = span / used;
  const pick = speed > 1.0005
    ? `trim=start_frame=${first}:end_frame=${last + 1},${shot.blend ? `tmix=frames=${shot.blend},` : ""}setpts=N/(${speed}*${FPS}*TB),fps=${FPS}:round=near,trim=end_frame=${used}`
    : `trim=start_frame=${first}:end_frame=${first + used},setpts=N/(${FPS}*TB),fps=${FPS}`; // the fps filter also re-labels the two 29.97 fps clips as 30
  const hold = shot.hold ? `tpad=stop_mode=clone:stop=${shot.hold},` : "";
  return { prepare: () => {}, input: () => ["-i", rawPath(shot.clip)], chain: `${pick},${hold}${TONEMAP("yuv420p10le")},${finish(shot, look)}`, count };
}

function worstPsnr(statsFile, want) {
  const values = fs.readFileSync(statsFile, "utf8").trim().split(/\r?\n/).map((l) => {
    const m = l.match(/psnr_avg:(\S+)/);
    return m ? (m[1] === "inf" ? 99 : Number(m[1])) : NaN;
  });
  if (values.length !== want || values.some(Number.isNaN)) return { ok: false, worst: 0, frames: values.length };
  const worst = Math.min(...values);
  return { ok: worst >= MIN_PSNR, worst, frames: values.length };
}

function buildClip(versionId, index) {
  const version = VERSIONS[versionId];
  const shot = version.shots[index];
  const id = `${versionId}-${index}`;
  const out = `${CLIPS}/${versionId}/${index}-${shot.clip}.mp4`;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const p = plan(shot, version.look, id);
  p.prepare();
  const stats = `psnr-${id}.log`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    ffmpeg([...VK, ...p.input(), "-vf", `${p.chain},hwupload`, "-fps_mode", "passthrough", "-frames:v", String(p.count), ...ENCODE, out], { cwd: LUT_DIR });
    ffmpeg(["-hwaccel", "cuda", "-i", out, ...VK, ...p.input(), "-filter_complex", `[1:v]${p.chain},format=yuv420p[r];[0:v]format=yuv420p[e];[e][r]psnr=stats_file=${stats}:shortest=1`, "-frames:v", String(p.count), "-f", "null", "-"], { cwd: LUT_DIR });
    const check = worstPsnr(`${LUT_DIR}/${stats}`, p.count);
    fs.rmSync(`${LUT_DIR}/${stats}`, { force: true });
    console.log(`${versionId} shot ${index} ${shot.clip}: ${check.frames}/${p.count} frames, worst ${check.worst.toFixed(1)} dB`);
    if (check.ok) {
      fs.rmSync(`${WORK}/${id}`, { recursive: true, force: true });
      return;
    }
    console.error(`  attempt ${attempt} failed the frame check`);
  }
  fail(`${out} failed the frame check 3 times`);
}

function writeJsx() {
  const lines = [
    "// Generated by versions.js. One comp per version: the finished shots, then the two text lines on every frame.",
    `var W = ${W}, H = ${H}, FPS = ${FPS}, END = ${END};`,
    "function fr(f) { return f / FPS; }",
    'function tr(l) { return l.property("ADBE Transform Group"); }',
    "function shot(comp, file, a, b) {",
    "  var l = comp.layers.add(app.project.importFile(new ImportOptions(new File(file))));",
    "  l.startTime = fr(a); l.inPoint = fr(a); l.outPoint = fr(b);",
    '  tr(l).property("ADBE Position").setValue([W / 2, H / 2]);',
    "}",
    "// Montserrat SemiBold at 89% width stands in for the reference's paid font; sizes and places are iteration 1's, times 4/3.",
    "function line(comp, str, x, y, widthPercent) {",
    "  var t = comp.layers.addText(str);",
    '  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");',
    "  var d = dp.value;",
    '  d.fontSize = 34 * 4 / 3; d.fillColor = [1, 1, 1]; d.font = "Montserrat SemiBold";',
    "  dp.setValue(d);",
    "  t.inPoint = 0; t.outPoint = fr(END);",
    '  tr(t).property("ADBE Position").setValue([x, y]);',
    '  tr(t).property("ADBE Scale").setValue([widthPercent, 100]);',
    "  // A soft shadow keeps the white text readable over white tubs and busy labels.",
    '  var fx = t.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");',
    '  fx.property("Opacity").setValue(90); fx.property("Distance").setValue(1); fx.property("Softness").setValue(10); fx.property("Shadow Color").setValue([0, 0, 0]);',
    "}",
  ];
  for (const [id, version] of Object.entries(VERSIONS)) {
    if (!version.shots.every((s, i) => fs.existsSync(`${CLIPS}/${id}/${i}-${s.clip}.mp4`))) continue;
    lines.push("", `var c = app.project.items.addComp(${JSON.stringify(id)}, W, H, 1, fr(END), FPS);`);
    version.shots.forEach((s, i) => lines.push(`shot(c, ${JSON.stringify(`${CLIPS}/${id}/${i}-${s.clip}.mp4`)}, ${s.f[0]}, ${s.f[1]});`));
    lines.push(`line(c, "\\"the only place that men dont", 714, ${953 * 4 / 3}, 89);`);
    lines.push(`line(c, "regret on spending money\\"", ${540.5 * 4 / 3}, ${989.5 * 4 / 3}, 89.6);`);
  }
  lines.push("", 'writeLn("built " + app.project.numItems + " items");');
  fs.writeFileSync(`${__dirname}/versions.jsx`, lines.join("\n") + "\n");
}

function buildProject() {
  writeJsx();
  console.log(run(EFFECTCRAFT, ["--gpu", "--empty", "script", "versions.jsx", "--save-as", "versions.ecproj"], { cwd: __dirname }).trim());
}

function outputPath(versionId) {
  const folder = VERSIONS[versionId].folder;
  return `${RENDERS}/${folder ? `${folder}/` : ""}${versionId}.mp4`;
}

function render(versionId) {
  const frames = `${FRAMES}/${versionId}`;
  const video = `${WORK}/${versionId}.mp4`;
  const out = outputPath(versionId);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  console.log(run("bash", ["render-gpu.sh", "versions.ecproj", versionId, frames, video, String(FPS)], { cwd: __dirname }).trim());
  ffmpeg(["-i", video, "-i", REF, "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-bsf:v", BT709_TAGS, "-movflags", "+faststart", out]);
  fs.rmSync(frames, { recursive: true, force: true });
  fs.rmSync(video, { force: true });
  console.log(`-> ${out}`);
}

function versionOf(id) {
  if (!VERSIONS[id]) fail(`unknown version "${id}"; expected one of ${Object.keys(VERSIONS).join(", ")}`);
  return id;
}

// Frames in a finished file. A partial or unreadable file counts as 0, so it is simply built again.
function frameCount(file) {
  if (!fs.existsSync(file)) return 0;
  try {
    return Number(run("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file]).replace(/[^0-9]/g, ""));
  } catch (error) {
    console.error(`  could not read ${file}: ${error.message.split("\n")[0]}`);
    return 0;
  }
}

function hasAudio(file) {
  return run("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_name", "-of", "csv=p=0", file]).trim().length > 0;
}

function buildMissingClips(versionId) {
  VERSIONS[versionId].shots.forEach((shot, i) => {
    if (frameCount(`${CLIPS}/${versionId}/${i}-${shot.clip}.mp4`) !== shot.f[1] - shot.f[0]) buildClip(versionId, i);
  });
}

// One labelled row per version over the same six moments, so the grades can be compared at a glance.
function compareSheet(ids) {
  const cwd = "F:/claude-render/wd2";
  const moments = [40, 120, 180, 250, 340, 400].map((n) => `eq(n,${n})`).join("+");
  const rows = ids.filter((id) => frameCount(outputPath(id)) === END);
  const inputs = [];
  rows.forEach((id, i) => {
    const row = `${WORK}/row-${i}.png`;
    ffmpeg(["-i", outputPath(id), "-vf", `select='${moments}',scale=240:-2:flags=area,drawtext=fontfile=arial.ttf:text='${id}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.7,tile=6x1:padding=2`, "-frames:v", "1", row], { cwd });
    inputs.push("-i", row);
  });
  ffmpeg([...inputs, "-filter_complex", `${rows.map((_, i) => `[${i}:v]`).join("")}vstack=inputs=${rows.length}`, "-frames:v", "1", `${RENDERS}/compare-all-grades.png`]);
  rows.forEach((_, i) => fs.rmSync(`${WORK}/row-${i}.png`, { force: true }));
}

// Runs another versions.js command as its own process, sharing this one's log. Resolves to whether it succeeded.
function child(args) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [__filename, ...args], { stdio: ["ignore", "inherit", "inherit"] });
    p.on("error", (error) => {
      console.error(`could not start ${args.join(" ")}: ${error.message}`);
      resolve(false);
    });
    p.on("exit", (code) => resolve(code === 0));
  });
}

async function pool(items, limit, work) {
  const queue = [...items];
  const worker = async () => {
    while (queue.length) await work(queue.shift());
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

// Everything left, unattended. Safe to run again: finished files are skipped, and a failed item does not stop the others.
// Workers run side by side: during a render the GPU sits near 5% and the CPU has room, so one at a time wastes the machine.
async function batch() {
  fs.mkdirSync(RENDERS, { recursive: true });
  fs.mkdirSync(WORK, { recursive: true });
  const stamp = () => new Date().toTimeString().slice(0, 8);
  const ids = Object.keys(VERSIONS);
  const isDone = (id) => frameCount(outputPath(id)) === END && hasAudio(outputPath(id));
  const step = async (args, id) => {
    console.log(`[${stamp()}] ${args[0]} ${id}`);
    if (!(await child(args))) console.error(`[${stamp()}] ${args[0]} ${id} FAILED`);
  };
  for (let pass = 1; pass <= 2; pass++) {
    await pool(ids, CLIP_WORKERS, (id) => step(["missing-clips", id], id));
    buildProject();
    await pool(ids.filter((id) => !isDone(id)), RENDER_WORKERS, (id) => step(["render", id], id));
    if (ids.every(isDone)) break;
  }
  const lines = ids.map((id) => {
    const file = outputPath(id);
    const frames = frameCount(file);
    const ok = frames === END && hasAudio(file);
    const size = fs.existsSync(file) ? `${(fs.statSync(file).size / 1048576).toFixed(0)} MB` : "missing";
    return `${ok ? "OK    " : "FAILED"} ${id.padEnd(20)} ${String(frames).padStart(3)} frames  ${size}`;
  });
  compareSheet(ids.filter((id) => !id.startsWith("X")));
  const allOk = lines.every((l) => l.startsWith("OK"));
  const report = [`Finished ${new Date().toString()}`, allOk ? "ALL DONE" : "DONE WITH FAILURES", "", ...lines, ""].join("\n");
  fs.writeFileSync(`${RENDERS}/batch-report.txt`, report);
  console.log(report);
  console.log(allOk ? "BATCH-FINISHED-OK" : "BATCH-FINISHED-FAILURES");
}

// A light copy that plays and sends anywhere: 1080 x 1920, Level 4.0, AAC-LC. The one CPU step in this build, on purpose: on the
// V1 edit x264 made 21 MB at 43.4 dB against the master, while the GPU's h264_vulkan needed 30 MB for 35.7 dB.
function shareCopy(input, output) {
  ffmpeg(["-i", input, "-vf", "scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-maxrate", "16M", "-bufsize", "32M", "-profile:v", "high", "-level", "4.0", "-g", "30",
    "-bsf:v", BT709_TAGS, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", output]);
  if (frameCount(output) !== END) fail(`${output} does not have ${END} frames`);
}

// Deliverables that need no re-render: an Instagram cover per video (a real frame, the man and the store, where the move has
// eased off and the frame is sharpest), a silent copy for adding the sound with Instagram's "Use audio", and a light share copy.
function extras() {
  const coverFrame = (id) => (id.startsWith("X1") ? 410 : id.startsWith("X2") ? 330 : 255);
  fs.mkdirSync(`${RENDERS}/covers`, { recursive: true });
  fs.mkdirSync(`${RENDERS}/no-audio`, { recursive: true });
  fs.mkdirSync(`${RENDERS}/share`, { recursive: true });
  for (const id of Object.keys(VERSIONS)) {
    const file = outputPath(id);
    if (frameCount(file) !== END) {
      console.error(`skipping ${id}: the video is not finished`);
      continue;
    }
    ffmpeg(["-i", file, "-vf", `select='eq(n,${coverFrame(id)})'`, "-frames:v", "1", `${RENDERS}/covers/${id}.png`]);
    ffmpeg(["-i", file, "-map", "0:v:0", "-c", "copy", "-movflags", "+faststart", `${RENDERS}/no-audio/${id}.mp4`]);
    shareCopy(file, `${RENDERS}/share/${id}.mp4`);
    console.log(`extras: ${id}`);
  }
  console.log("EXTRAS-FINISHED");
}

const [, , command, target, shotIndex] = process.argv;
if (command === "clips") {
  const version = versionOf(target);
  const indexes = shotIndex === undefined ? VERSIONS[version].shots.map((_, i) => i) : [Number(shotIndex)];
  for (const i of indexes) buildClip(version, i);
} else if (command === "project") {
  buildProject();
} else if (command === "share") {
  shareCopy(target, shotIndex);
} else if (command === "extras") {
  extras();
} else if (command === "missing-clips") {
  buildMissingClips(versionOf(target));
} else if (command === "batch") {
  batch().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
} else if (command === "render") {
  render(versionOf(target));
} else {
  fail("usage: node versions.js clips <version> [shot] | project | render <version> | batch | extras | share <in> <out>");
}
