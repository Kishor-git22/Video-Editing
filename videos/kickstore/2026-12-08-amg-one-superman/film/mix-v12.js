// Sound for the AMG One Superman film v11: Kevin MacLeod - "Strength of the Titans" (incompetech.com, CC BY 4.0, credit in
// the video description) from music second M0 = 12.495 (a bar line, as film-v3.jsx) with a short fade-in, plus sound
// effects from library/sounds, each placed so its loudest moment lands on its cue (cues are music seconds; film second =
// music second - M0). Final level -14 LUFS, AAC-LC 48 kHz stereo 384 kbps, video copied.
// v11: the music drops out for the 8 frames before the climax's hit (atlas: silence before impact), cues for the star
// disintegration, the shine pass and the freeze pop-out, and the 4 s end card (31.5 s).
// usage: node mix-v11.js <video.mp4> <out.mp4>
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const [, , video, out] = process.argv;
if (!video || !out) throw new Error("usage: node mix-v11.js <video.mp4> <out.mp4>");
const DROP = path.resolve(__dirname, "..").replace(/\\/g, "/");
const SFX = path.resolve(__dirname, "../../../../library/sounds").replace(/\\/g, "/");
const MUSIC = `${DROP}/raw/music/hero/strength-of-the-titans.mp3`;
const M0 = 12.495, LEN = (Math.round((40.09 - M0) * 30) + 180) / 30, HIT = 27.91 - M0, SILENCE = 8 / 30, FADE_IN = 0.4, FADE = 2, TARGET_LUFS = -14;

// [effect, music second, volume]: matches EDIT.md's v11 shot list.
const CUES = [
  ["whoosh-airy", 16.634, 0.3],                                                                 // wing, SUPERMAN EDITION
  ["whoosh-fast", 20.774, 0.5],                                                                 // one-take tilt into the doors
  ["whoosh-deep", 24.913, 0.45],                                                                // 1 match cut
  ["zap-short", 12.495 + 10.5, 0.18], ["zap-short", 12.495 + 12.8, 0.18], ["zap-short", 12.495 + 17.0, 0.18], // callouts appear
  ["spark-reverb", 27.362, 0.3],                                                                // stars break up
  ["sub-impact-deep", 27.91, 0.5],                                                              // 8 + 10 climax
  ["whoosh-airy", 32.37, 0.45], ["whoosh-fast", 32.95, 0.45], ["sub-impact-deep", 33.4, 0.35], // 24 rim: pull, roll, seat
  ["spark-reverb", 29.895, 0.15],                                                               // shine pass
  ["zap-short", 33.528, 0.3], ["whoosh-airy", 34.028, 0.3],                                    // freeze pop-out, release
  ["whoosh-airy", 36.35, 0.4], ["whoosh-airy", 36.867, 0.35], ["whoosh-airy", 37.385, 0.35],  // 28 panels 1-3, a beat apart
  ["zap-short", 38.44, 0.2],                                                                    // kick on the split
  ["sub-impact-deep", 40.09, 0.3],                                                              // end card
].map(([name, sec, vol]) => [name, sec - M0, vol]);

function peakTime(name) {
  const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", `${SFX}/${name}.wav`, "-ac", "1", "-ar", "4800", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  let best = 0, at = 0;
  for (let i = 0; i < s.length; i++) if (Math.abs(s[i]) > best) { best = Math.abs(s[i]); at = i; }
  return at / 4800;
}

const inputs = ["-i", MUSIC];
const parts = [`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=${M0}:${M0 + LEN},asetpts=N/SR/TB,afade=t=in:d=${FADE_IN},volume=volume='if(between(t,${(HIT - SILENCE).toFixed(3)},${(HIT - 0.005).toFixed(3)}),0.05,1)':eval=frame,afade=t=out:st=${LEN - FADE}:d=${FADE}[m]`];
const labels = ["[m]"];
const peaks = {};
CUES.forEach(([name, sec, vol], i) => {
  peaks[name] = peaks[name] ?? peakTime(name);
  const at = Math.max(0, sec - peaks[name]);
  inputs.push("-i", `${SFX}/${name}.wav`);
  parts.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${vol},adelay=${Math.round(at * 1000)}:all=1[s${i}]`);
  labels.push(`[s${i}]`);
});
const graph = `${parts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=first,alimiter=limit=0.89`;

const measure = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...inputs, "-filter_complex", `${graph},ebur128=framelog=quiet`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
const m = [...measure.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
if (!m) throw new Error("could not measure loudness:\n" + measure.stderr.slice(-400));
const gain = TARGET_LUFS - Number(m[1]);
console.log(`mix measured ${m[1]} LUFS, applying ${gain.toFixed(2)} dB`);
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", video, ...inputs, "-filter_complex", `${graph.replace(/\[(\d+):a\]/g, (_, k) => `[${Number(k) + 1}:a]`)},volume=${gain.toFixed(2)}dB,alimiter=limit=0.95[a]`, "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "384k", "-ar", "48000", "-t", String(LEN), "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(`-> ${out}`);
