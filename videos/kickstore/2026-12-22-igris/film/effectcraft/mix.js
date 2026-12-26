// Sound for the IGRIS film. The game audio is near silent, so this is music and effects only.
// Music: Kevin MacLeod "Unholy Knight" (incompetech.com, CC BY 4.0), measured grid beat k at 0.066 + 0.42858 k s.
// Edit: track beats 48-136 (20.638-58.353 s) = film 0-37.715, then track beat 204 on (87.497 s) = film beat 88 onward,
// hidden by the dungeon-gate whoosh. Effects from library/sounds; each one's loudest moment is placed on its film beat.
// Target -14 LUFS integrated, true peak at or below -1 dBTP (measured after the mix).
// usage: node mix.js <picture.mp4> <out.mp4>   (picture "-": writes the sound alone, out.wav)
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const [, , video, out] = process.argv;
if (!video || !out) throw new Error("usage: node mix.js <picture.mp4> <out.mp4>");
const ROOT = path.resolve(__dirname, "../../../../..").replace(/\\/g, "/");
const MUSIC = `${ROOT}/videos/kickstore/2026-12-22-igris/raw/music/unholy-knight.mp3`;
const SFX = `${ROOT}/library/sounds`;
const P = 0.42858, beat = (k) => k * P, LEN = beat(170), TARGET_LUFS = -14;
const A0 = 0.066 + 48 * P, A1 = 0.066 + 136 * P, B0 = 0.066 + 204 * P, JOIN = beat(88);

// [file in library/sounds, film beat, volume]
const swaps = [53, 54, 55, 56, 57, 58, 59, 61, 63, 65, 67, 68, 69, 70, 71, 74];
const CUES = [
  ["whoosh-deep.wav", 1, 0.45], ["whoosh-cinematic.mp3", 5.4, 0.6], ["sub-impact-deep.wav", 6, 0.55],
  ["sub-impact-massive.wav", 20, 0.85], ["taiko-hit.mp3", 20, 0.6],
  ["katana-slash.wav", 28, 0.8], ["metal-impact.mp3", 28, 0.4],
  ["whoosh-fast.wav", 34, 0.6], ["whoosh-deep.wav", 42, 0.55],
  ["glitch.wav", 52, 0.3], ["glitch.wav", 60, 0.3], ["glitch.wav", 66, 0.3], ["glitch.wav", 72, 0.3], ["glitch.wav", 76, 0.3],
  ...swaps.map((b) => ["zap-short.wav", b, 0.3]),
  ["zap-short.wav", 84, 0.4], ["zap-short.wav", 84.75, 0.4], ["zap-short.wav", 85.25, 0.42], ["zap-short.wav", 85.75, 0.44], ["zap-short.wav", 86, 0.46], ["zap-short.wav", 86.25, 0.48],
  ["whoosh-cinematic.mp3", 88, 0.8], ["low-impact.mp3", 88, 0.6],
  ["sub-impact-massive.wav", 96, 0.9], ["spark-reverb.wav", 96, 0.45],
  ["whoosh-airy.wav", 100, 0.5], ["lighton-neon.wav", 108, 0.6],
  ["whoosh-fast.wav", 116, 0.6], ["pipe-hit.mp3", 124, 0.45], ["whoosh-deep.wav", 130, 0.5], ["lighton-fluorescent.wav", 138, 0.55],
  ["katana-slash.wav", 146, 0.8], ["sub-impact-deep.wav", 146, 0.5], ["sub-impact-deep.wav", 150, 0.45],
  ["taiko-hit.mp3", 156, 0.6],
];
// Risers end on the beat: [file, end beat, volume]
const RISERS = [["riser-3s.wav", 19, 0.55], ["riser-3s.wav", 95.5, 0.45]];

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

const inputs = ["-i", MUSIC];
const fmt = "aformat=sample_rates=48000:channel_layouts=stereo";
const parts = [
  `[0:a]${fmt},asplit=2[ma][mb]`,
  `[ma]atrim=${A0.toFixed(4)}:${A1.toFixed(4)},asetpts=N/SR/TB,afade=t=out:st=${(JOIN - 0.03).toFixed(4)}:d=0.03[a1]`,
  `[mb]atrim=${B0.toFixed(4)}:${(B0 + LEN - JOIN).toFixed(4)},asetpts=N/SR/TB,afade=t=in:d=0.03,afade=t=out:st=${(beat(162) - JOIN).toFixed(4)}:d=${beat(8).toFixed(4)}[a2]`,
  `[a1][a2]concat=n=2:v=0:a=1[m]`,
];
const labels = ["[m]"];
let k = 1;
for (const [file, b, vol] of CUES) {
  const at = Math.max(0, beat(b) - peakTime(file));
  inputs.push("-i", `${SFX}/${file}`);
  parts.push(`[${k}:a]${fmt},volume=${vol},adelay=${Math.round(at * 1000)}:all=1[s${k}]`);
  labels.push(`[s${k}]`);
  k++;
}
for (const [file, end, vol] of RISERS) {
  inputs.push("-i", `${SFX}/${file}`);
  parts.push(`[${k}:a]${fmt},volume=${vol},adelay=${Math.round((beat(end) - duration(`${SFX}/${file}`)) * 1000)}:all=1[s${k}]`);
  labels.push(`[s${k}]`);
  k++;
}
const graph = `${parts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=first,atrim=0:${LEN.toFixed(4)}`;

function loudness(extra) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...inputs, "-filter_complex", `${graph}${extra},ebur128=framelog=quiet:peak=true`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
  const i = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), tp = [...r.stderr.matchAll(/Peak:\s+(-?[\d.]+|-inf) dBFS/g)].pop();
  if (!i || !tp) throw new Error("could not measure loudness:\n" + r.stderr.slice(-600));
  return { i: Number(i[1]), tp: Number(tp[1]) };
}
const raw = loudness("");
const gain = TARGET_LUFS - raw.i;
const master = `,volume=${gain.toFixed(2)}dB,alimiter=limit=0.82:level=false`;
const fin = loudness(master);
console.log(`mix: ${raw.i} LUFS raw, +${gain.toFixed(2)} dB -> ${fin.i} LUFS, true peak ${fin.tp} dBTP`);
if (fin.tp > -1) throw new Error(`true peak ${fin.tp} dBTP is above -1`);
if (Math.abs(fin.i - TARGET_LUFS) > 0.7) throw new Error(`integrated ${fin.i} LUFS is not near ${TARGET_LUFS}`);
if (video === "-") {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...inputs, "-filter_complex", `${graph}${master}[a]`, "-map", "[a]", "-ar", "48000", out], { stdio: "inherit" });
  console.log(`-> ${out}`);
  process.exit(0);
}
const shifted = `${graph}${master}[a]`.replace(/\[(\d+):a\]/g, (_, n) => `[${Number(n) + 1}:a]`);
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", video, ...inputs, "-filter_complex", shifted,
  "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "384k", "-ar", "48000", "-t", LEN.toFixed(4), "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(`-> ${out}`);
