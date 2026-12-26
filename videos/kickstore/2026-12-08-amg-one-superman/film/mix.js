// Sound for the AMG One Superman film (adapted from THRØNE mix-v7.js): Unknown Brain - Superhero (feat. Chris Linton)
// [NCS] from 64.123 s (music beat 160, so film beat b is at b x BEAT), plus sound effects from library/sounds, each placed
// so its loudest moment lands on its beat. Final level -14 LUFS, AAC-LC 48 kHz stereo 384 kbps, video copied.
// usage: node mix.js <video.mp4> <out.mp4>
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const [, , video, out] = process.argv;
if (!video || !out) throw new Error("usage: node mix.js <video.mp4> <out.mp4>");
const DROP = path.resolve(__dirname, "..").replace(/\\/g, "/");
const SFX = path.resolve(__dirname, "../../../../library/sounds").replace(/\\/g, "/");
const LEN = 60, START = 64.123, BEAT = 0.39985, TARGET_LUFS = -14;
const beat = (n) => n * BEAT;

// [effect, film beat, volume]: matches EDIT.md's shot list.
const CUES = [
  ["whoosh-airy", 8, 0.4], ["whoosh-airy", 16, 0.35], ["whoosh-fast", 24, 0.6],             // build: wing, dark, slide-in
  ["whoosh-deep", 35.5, 0.6], ["sub-impact-deep", 36, 0.45],                                   // speed-up into the title
  ["sub-impact-massive", 40, 0.7],                                                             // the drop
  ["whoosh-deep", 48, 0.55],                                                                   // 1 match cut
  ["whoosh-airy", 56.5, 0.55], ["whoosh-fast", 57.3, 0.55], ["sub-impact-deep", 58, 0.45],    // 24 rim reveal: pull, roll, seat
  ["whoosh-fast", 64, 0.6], ["whoosh-fast", 80, 0.6],                                          // 5 slide-ins
  ["zap-short", 100, 0.35], ["zap-short", 104, 0.35], ["zap-short", 108, 0.35],               // livery cuts
  ["whoosh-airy", 111, 0.45], ["whoosh-airy", 112, 0.45], ["whoosh-airy", 113, 0.45],         // 28 panels slide in
  ["whoosh-deep", 116, 0.5], ["sub-impact-deep", 116, 0.4],                                    // back in
  ["sub-impact-deep", 131, 0.35],                                                              // end card
];
const RISER_END = beat(40);

function peakTime(name) {
  const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", `${SFX}/${name}.wav`, "-ac", "1", "-ar", "4800", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  let best = 0, at = 0;
  for (let i = 0; i < s.length; i++) if (Math.abs(s[i]) > best) { best = Math.abs(s[i]); at = i; }
  return at / 4800;
}

const inputs = ["-i", `${DROP}/raw/music/1-superhero.wav`];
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
parts.push(`[${r}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.5,adelay=${Math.round((RISER_END - riserLen) * 1000)}:all=1[riser]`);
labels.push("[riser]");
const graph = `${parts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=first,alimiter=limit=0.89`;

const measure = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...inputs, "-filter_complex", `${graph},ebur128=framelog=quiet`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
const m = [...measure.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
if (!m) throw new Error("could not measure loudness:\n" + measure.stderr.slice(-400));
const gain = TARGET_LUFS - Number(m[1]);
console.log(`mix measured ${m[1]} LUFS, applying ${gain.toFixed(2)} dB`);
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", video, ...inputs, "-filter_complex", `${graph.replace(/\[(\d+):a\]/g, (_, k) => `[${Number(k) + 1}:a]`)},volume=${gain.toFixed(2)}dB,alimiter=limit=0.95[a]`, "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "384k", "-ar", "48000", "-t", String(LEN), "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(`-> ${out}`);
