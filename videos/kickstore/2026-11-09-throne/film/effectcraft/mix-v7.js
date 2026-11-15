// Sound for the THRØNE film: the game's audio is gone, this is ANGELPLAYA - PSYCHOPATHIC [NCS] from 6.931 s plus sound effects. Each effect's
// loudest moment is measured and placed on its beat. Final level -14 LUFS, as measured here, then copied onto the video.
// Iteration 7: mix-v5.js with 384 kbps AAC (YouTube's recommended stereo rate) for the 4K upload file.
// Iteration 5: the iteration 3 mix with the rim-reveal cues (pull-back whoosh 60, rim rolling 61.5, seat hit 62, cut 64)
// and the badge zoom-through (whoosh into the push 113, hit on the cut 113.6). Iteration 3 added the world swap (52-54.6).
// usage: node mix-v3.js <video.mp4> <out.mp4>
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const [, , video, out] = process.argv;
const DROP = path.resolve(__dirname, "../..").replace(/\\/g, "/");
const SFX = `${DROP}/media/sfx`;
const LEN = 60, START = 6.931, BEAT = 60 / 145, TARGET_LUFS = -14;
const beat = (n) => n * BEAT;

// [effect, beat, volume]
const CUES = [
  ["whoosh-deep", 4, 0.9], ["whoosh-airy", 8, 0.5], ["glitch", 8, 0.5], ["sub-impact-deep", 8, 0.4],
  ["whoosh-fast", 16, 0.6], ["whoosh-fast", 20, 0.65], ["whoosh-fast", 24, 0.6], ["sub-impact-deep", 24, 0.3], ["whoosh-deep", 28, 0.65],
  ["powerdown", 31, 0.5], ["sub-impact-massive", 32, 0.8], ["whoosh-deep", 32, 0.6],
  ["zap-short", 41, 0.35], ["zap-short", 43, 0.35], ["zap-short", 45, 0.4], ["zap-short", 46, 0.4], ["zap-short", 47, 0.45], ["zap-short", 47.5, 0.45], ["zap-short", 48, 0.5], ["zap-short", 48.5, 0.5],
  ["katana-slash", 49, 0.8], ["sub-impact-massive", 49, 0.6],
  // Iteration 3 world swap: a hit on each world change, the car driving off on 54.6.
  ["zap-short", 52, 0.4], ["sub-impact-deep", 52, 0.3], ["zap-short", 53, 0.4], ["sub-impact-deep", 53, 0.3],
  ["zap-short", 54, 0.45], ["sub-impact-deep", 54, 0.35], ["whoosh-deep", 54.6, 0.7],
  ["whoosh-deep", 56, 0.6], ["sub-impact-deep", 56, 0.4], ["whoosh-fast", 60, 0.6], ["whoosh-airy", 61.5, 0.6], ["sub-impact-deep", 62, 0.4], ["sub-impact-deep", 64, 0.45], ["powerdown", 64.5, 0.4],
  ["lighton-neon", 70, 0.85], ["zap-short", 70, 0.4], ["lighton-fluorescent", 77, 0.85], ["spark-reverb", 77, 0.4],
  ["whoosh-fast", 84, 0.6], ["lighton-neon", 90, 0.85], ["zap-short", 90, 0.45], ["whoosh-airy", 96, 0.5],
  ["whoosh-fast", 104, 0.6], ["whoosh-deep", 108, 0.5], ["whoosh-deep", 113, 0.7], ["sub-impact-deep", 113.6, 0.45],
  ["sub-impact-massive", 124, 0.55], ["sub-impact-deep", 126, 0.3],
];
const RISER_END = beat(31);

function peakTime(name) {
  const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", `${SFX}/${name}.wav`, "-ac", "1", "-ar", "4800", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  let best = 0, at = 0;
  for (let i = 0; i < s.length; i++) if (Math.abs(s[i]) > best) { best = Math.abs(s[i]); at = i; }
  return at / 4800;
}

const inputs = ["-i", `${DROP}/raw/music/psychopathic.wav`];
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
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", video, ...inputs, "-filter_complex", `${graph.replace(/\[(\d+):a\]/g, (_, k) => `[${Number(k) + 1}:a]`)},volume=${gain.toFixed(2)}dB,alimiter=limit=0.95[a]`, "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "384k", "-ar", "48000", "-t", String(LEN), "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(`-> ${out}`);
