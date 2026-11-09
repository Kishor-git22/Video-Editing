// Sound for the THRØNE film: the game's audio is gone, this is Max Brhon - Cyberpunk [NCS] from 39.313 s plus sound effects. Each effect's
// loudest moment is measured and placed on its beat. Final level -14 LUFS, as measured here, then copied onto the video.
// usage: node mix.js <video.mp4> <out.mp4>
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const [, , video, out] = process.argv;
const DROP = path.resolve(__dirname, "../..").replace(/\\/g, "/");
const SFX = `${DROP}/media/sfx`;
const LEN = 60, START = 39.313, BEAT = 60 / 110, TARGET_LUFS = -14;
const beat = (n) => n * BEAT;

// [effect, beat, volume]
const CUES = [
  ["whoosh-deep", 4, 0.9], ["whoosh-airy", 6, 0.45], ["glitch", 8, 0.5], ["sub-impact-deep", 8, 0.45],
  ["whoosh-fast", 12, 0.5], ["whoosh-fast", 14, 0.6], ["whoosh-deep", 16, 0.6], ["whoosh-fast", 18, 0.6],
  ["whoosh-deep", 24, 0.9], ["sub-impact-massive", 24, 0.8], ["zap-short", 24, 0.45],
  ["whoosh-fast", 30, 0.55], ["whoosh-fast", 36, 0.55], ["whoosh-deep", 40, 0.6], ["whoosh-fast", 46, 0.55],
  ["whoosh-deep", 48, 0.7], ["powerdown", 48, 0.7],
  ["lighton-neon", 52, 0.85], ["zap-short", 52, 0.4], ["lighton-fluorescent", 58, 0.85], ["spark-reverb", 58, 0.45],
  ["glitch", 64, 0.3], ["zap-short", 65, 0.35], ["zap-short", 66, 0.45], ["zap-short", 67, 0.35], ["glitch", 68, 0.3], ["zap-short", 69, 0.45], ["glitch", 70, 0.3], ["zap-short", 71, 0.45],
  ["whoosh-airy", 72, 0.6], ["glitch", 72, 0.35],
  ["lighton-neon", 76, 0.85], ["zap-short", 76, 0.45],
  ["glitch", 80, 0.3], ["zap-short", 81, 0.5], ["glitch", 82, 0.3], ["zap-short", 83, 0.5], ["whoosh-airy", 84, 0.5],
  ["sub-impact-deep", 88, 0.5], ["whoosh-airy", 92, 0.5], ["sub-impact-deep", 96, 0.55],
];
const RISER_END = beat(24);

function peakTime(name) {
  const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", `${SFX}/${name}.wav`, "-ac", "1", "-ar", "4800", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  let best = 0, at = 0;
  for (let i = 0; i < s.length; i++) if (Math.abs(s[i]) > best) { best = Math.abs(s[i]); at = i; }
  return at / 4800;
}

const inputs = ["-i", `${DROP}/raw/music/cyberpunk.wav`];
const parts = [`[0:a]atrim=${START}:${START + LEN},asetpts=N/SR/TB,afade=t=out:st=${LEN - 4}:d=4[m]`];
const labels = ["[m]"];
const peaks = {};
CUES.forEach(([name, n, vol], i) => {
  peaks[name] = peaks[name] ?? peakTime(name);
  const at = Math.max(0, beat(n) - peaks[name]);
  inputs.push("-i", `${SFX}/${name}.wav`);
  parts.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${vol},adelay=${Math.round(at * 1000)}:all=1[s${i}]`);
  labels.push(`[s${i}]`);
});
const r = CUES.length + 1;
inputs.push("-i", `${SFX}/riser-3s.wav`);
const riserLen = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${SFX}/riser-3s.wav`], { encoding: "utf8" }));
parts.push(`[${r}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.6,adelay=${Math.round((RISER_END - riserLen) * 1000)}:all=1[riser]`);
labels.push("[riser]");
const graph = `${parts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=first,alimiter=limit=0.89`;

const measure = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...inputs, "-filter_complex", `${graph},ebur128=framelog=quiet`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
const m = [...measure.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
if (!m) throw new Error("could not measure loudness:\n" + measure.stderr.slice(-400));
const gain = TARGET_LUFS - Number(m[1]);
console.log(`mix measured ${m[1]} LUFS, applying ${gain.toFixed(2)} dB`);
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", video, ...inputs, "-filter_complex", `${graph.replace(/\[(\d+):a\]/g, (_, k) => `[${Number(k) + 1}:a]`)},volume=${gain.toFixed(2)}dB,alimiter=limit=0.95[a]`, "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-t", String(LEN), "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(`-> ${out}`);
