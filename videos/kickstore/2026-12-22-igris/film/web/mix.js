// Sound for IGRIS versions 2-6: Kevin MacLeod "Unholy Knight" (incompetech.com, CC BY 4.0) cut to each version's
// MUSIC.parts (track beats, beat k at 0.066 + 0.42858 k s), effects from library/sounds placed so each one's loudest
// moment lands on its film beat. Cues come from the version itself: its transitions (T), drops, music joins and the
// part swaps of its labels (PARTS). No blade or sword sounds: the car has no sword.
// Target -14 LUFS integrated, true peak at or below -1 dBTP (measured after the mix).
// The picture (QP 16 master) is re-encoded on the GPU (Vulkan decode, h264_vulkan) at QP 25 for the share copy.
// usage: node mix.js <v> <picture.mp4> <out.mp4>
const path = require("path"), fs = require("fs");
const { execFileSync, spawnSync } = require("child_process");
const { pathToFileURL } = require("url");

const [, , ver, video, out] = process.argv;
if (!/^[2-6]$/.test(ver || "") || !video || !out) throw new Error("usage: node mix.js <v 2-6> <picture.mp4> <out.mp4>");
const ROOT = path.resolve(__dirname, "../../../../..").replace(/\\/g, "/");
const MUSIC = `${ROOT}/videos/kickstore/2026-12-22-igris/raw/music/unholy-knight.mp3`;
const SFX = `${ROOT}/library/sounds`;
const P = 0.42858, beat = (k) => k * P, END = 170, LEN = beat(END), TARGET_LUFS = -14, SHARE_QP = "25";
const track = (k) => 0.066 + k * P;

// [start, end, file] for each transition, read from the version's source (T list); PARTS likewise
function fromSource(src, name) {
  const m = src.match(new RegExp(`const ${name} = (\\[[^;]*\\]);`));
  if (!m) return [];
  return Function(`"use strict"; return ${m[1].replace(/, [a-zA-Z_]\w*\]/g, "]")};`)();
}

// version extras: [file, film beat, volume]
const EXTRA = {
  2: [3.2, 4.4, 5.6, 6.8, 8.0].map((b) => ["glitch-1.mp3", b, 0.16]).concat([["lighton-neon.wav", 0.8, 0.35], ["whoosh-cinematic.mp3", 19.6, 0.7]]),
  3: [["whoosh-deep.wav", 4, 0.4], ["spark-reverb.wav", 31.6, 0.5], ["sparkle.mp3", 26.5, 0.3]],
  4: [["whoosh-airy.wav", 2, 0.35], ["whoosh-cinematic.mp3", 7.6, 0.6], ["impact-bass-1.mp3", 96, 0.45]],
  5: [4.6, 5.8, 6.7, 7.3].map((b) => ["zap-short.wav", b, 0.32]).concat([["whoosh-deep.wav", 1.6, 0.45], ["rin-gong.mp3", 8, 0.35], ["sparkle.mp3", 8, 0.3], ["whoosh-cinematic.mp3", 10.6, 0.6]]),
  6: [["lighton-neon.wav", 3.2, 0.4], ["whoosh-airy.wav", 4.8, 0.45]],
};
const SWAP_SOUND = { 2: ["glitch.wav", 0.28], 3: ["zap-short.wav", 0.26], 4: ["zap-short.wav", 0.26], 5: ["zap-short.wav", 0.28], 6: ["zap-short.wav", 0.26] };
const WHOOSH = ["whoosh-fast.wav", "whoosh-airy.wav", "whoosh-deep.wav", "wipe-whoosh.mp3", "flashback-whoosh.mp3"];

const duration = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }));
const peaks = {};
function peakTime(file) {
  if (peaks[file] !== undefined) return peaks[file];
  const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", `${SFX}/${file}`, "-ac", "1", "-ar", "4800", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  let best = 0, at = 0;
  for (let i = 0; i < s.length; i++) if (Math.abs(s[i]) > best) { best = Math.abs(s[i]); at = i; }
  return (peaks[file] = at / 4800);
}

(async () => {
  const v = await import(pathToFileURL(`${__dirname}/v${ver}.js`).href), src = fs.readFileSync(`${__dirname}/v${ver}.js`, "utf8");
  const { parts, drops } = v.MUSIC;
  if (parts.reduce((s, [a, b]) => s + b - a, 0) !== END) throw new Error("music parts must add up to 170 beats");
  const T = fromSource(src, "T").filter(([a, z]) => a > 0 && z < END), PARTS = fromSource(src, "PARTS");
  const joins = []; parts.reduce((s, [a, b]) => { if (s > 0) joins.push(s); return s + b - a; }, 0);

  const CUES = [...EXTRA[ver]];
  T.forEach(([a, z], i) => { CUES.push([WHOOSH[i % WHOOSH.length], a + (z - a) * 0.55, 0.55]); CUES.push(["low-impact.mp3", z, 0.3]); });
  for (const d of drops) CUES.push(["sub-impact-massive.wav", d, 0.85], ["taiko-hit.mp3", d, 0.5]);
  for (const j of joins) if (!drops.some((d) => Math.abs(d - j) < 1)) CUES.push(["whoosh-cinematic.mp3", j, 0.7], ["low-impact.mp3", j, 0.5]);
  const [sw, swv] = SWAP_SOUND[ver];
  for (const p of PARTS) for (const b of p[3] || []) CUES.push([sw, b, swv]);
  CUES.push(["impact-bass-1.mp3", v.MARK[1], 0.4]);
  const RISERS = drops.map((d) => ["riser-3s.wav", d, 0.5]);

  const inputs = ["-i", MUSIC], fmt = "aformat=sample_rates=48000:channel_layouts=stereo";
  const graphParts = [`[0:a]${fmt},asplit=${parts.length}${parts.map((_, i) => `[m${i}]`).join("")}`];
  let film = 0;
  parts.forEach(([a, b], i) => {
    const len = beat(b - a), last = i === parts.length - 1;
    const fades = `${i ? ",afade=t=in:d=0.03" : ""}${last ? `,afade=t=out:st=${(beat(162 - film)).toFixed(4)}:d=${beat(8).toFixed(4)}` : `,afade=t=out:st=${(len - 0.03).toFixed(4)}:d=0.03`}`;
    graphParts.push(`[m${i}]atrim=${track(a).toFixed(4)}:${(track(a) + len).toFixed(4)},asetpts=N/SR/TB${fades}[p${i}]`);
    film += b - a;
  });
  graphParts.push(`${parts.map((_, i) => `[p${i}]`).join("")}concat=n=${parts.length}:v=0:a=1[m]`);
  const labels = ["[m]"];
  let k = 1;
  for (const [file, b, vol] of CUES) {
    const at = Math.max(0, beat(b) - peakTime(file));
    inputs.push("-i", `${SFX}/${file}`);
    graphParts.push(`[${k}:a]${fmt},volume=${vol},adelay=${Math.round(at * 1000)}:all=1[s${k}]`);
    labels.push(`[s${k}]`); k++;
  }
  for (const [file, end, vol] of RISERS) {
    inputs.push("-i", `${SFX}/${file}`);
    graphParts.push(`[${k}:a]${fmt},volume=${vol},adelay=${Math.max(0, Math.round((beat(end) - duration(`${SFX}/${file}`)) * 1000))}:all=1[s${k}]`);
    labels.push(`[s${k}]`); k++;
  }
  const graph = `${graphParts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=first,apad,atrim=0:${LEN.toFixed(4)}`;

  function loudness(extra) {
    const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...inputs, "-filter_complex", `${graph}${extra},ebur128=framelog=quiet:peak=true`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
    const i = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), tp = [...r.stderr.matchAll(/Peak:\s+(-?[\d.]+|-inf) dBFS/g)].pop();
    if (!i || !tp) throw new Error("could not measure loudness:\n" + r.stderr.slice(-600));
    return { i: Number(i[1]), tp: Number(tp[1]) };
  }
  const raw = loudness(""), gain = TARGET_LUFS - raw.i;
  const master = `,volume=${gain.toFixed(2)}dB,alimiter=limit=0.82:level=false`;
  const fin = loudness(master);
  console.log(`v${ver} mix: ${CUES.length + RISERS.length} cues, ${raw.i} LUFS raw, ${gain >= 0 ? "+" : ""}${gain.toFixed(2)} dB -> ${fin.i} LUFS, true peak ${fin.tp} dBTP`);
  if (fin.tp > -1) throw new Error(`true peak ${fin.tp} dBTP is above -1`);
  if (Math.abs(fin.i - TARGET_LUFS) > 0.7) throw new Error(`integrated ${fin.i} LUFS is not near ${TARGET_LUFS}`);
  const shifted = `${graph}${master}[a]`.replace(/\[(\d+):a\]/g, (_, n) => `[${Number(n) + 1}:a]`);
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-hwaccel", "vulkan", "-hwaccel_device", "vk", "-hwaccel_output_format", "vulkan",
    "-i", video, ...inputs, "-filter_complex", shifted, "-map", "0:v:0", "-map", "[a]",
    "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", SHARE_QP, "-g", "60", "-tune", "hq", "-usage", "record", "-content", "rendered", "-profile", "high",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-c:a", "aac", "-b:a", "384k", "-ar", "48000", "-t", LEN.toFixed(4), "-movflags", "+faststart", out], { stdio: "inherit" });
  console.log(`-> ${out}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
