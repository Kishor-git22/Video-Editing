// Sound for the ONE PIECE film: Kevin MacLeod - "Big Mojo" (incompetech.com, CC BY 4.0, credit in the video description)
// from music second M0 = 28.105 (two bars before its drop, which lands on beat 16), plus effects from library/sounds,
// each placed so its loudest moment lands on its cue (beats). The quiet build is lifted, then ducks for half a beat before
// the drop. Final level -14 LUFS, AAC-LC 48 kHz stereo 384 kbps, video copied.
// usage: node mix.js <video.mp4> <out.mp4>
const path = require("path"), fs = require("fs");
const { execFileSync, spawnSync } = require("child_process");

const [, , video, out] = process.argv;
if (!video || !out) throw new Error("usage: node mix.js <video.mp4> <out.mp4>");
const SFX = path.resolve(__dirname, "../../../../library/sounds").replace(/\\/g, "/"), MUSIC = path.resolve(__dirname, "../raw/music/big-mojo.mp3").replace(/\\/g, "/");
const BEAT = 60 / 171, M0 = 28.105, LEN = 1368 / 30, DROP = 16 * BEAT, FADE = 2, BUILD_DB = 12, TARGET_LUFS = -14;

const SWAPS = Array.from({ length: 10 }, (_, i) => ["whoosh-airy.wav", 80.35 + i * 2, 0.22]);
// [effect, beat, volume]
const CUES = [
  ["whoosh-airy.wav", 8, 0.4], ["sparkle.mp3", 7.6, 0.12],                                          // liquid glass
  ["riser-3s.wav", 15.6, 0.4], ["whoosh-deep.wav", 15.5, 0.6], ["sub-impact-massive.wav", 16, 0.6], ["taiko-hit.mp3", 16, 0.5], // through the poster, drop
  ["katana-slash.wav", 27.08, 0.55], ["katana-slash.wav", 27.41, 0.55], ["katana-slash.wav", 27.75, 0.6], ["sub-impact-deep.wav", 28, 0.5], ["metal-impact.mp3", 28, 0.25], // three cuts, break
  ["wipe-whoosh.mp3", 36, 0.4],                                                                     // fluted glass
  ["whoosh-cinematic.mp3", 44, 0.45], ["metal-impact.mp3", 44.95, 0.2],                             // dial
  ["whoosh-deep.wav", 52, 0.5],                                                                     // slit scan
  ["whoosh-fast.wav", 56.2, 0.45], ["low-impact.mp3", 57, 0.3],                                     // door
  ["whoosh-airy.wav", 64.2, 0.45],                                                                  // ink match
  ["sword-unsheathe.mp3", 69.9, 0.6], ["whoosh-fast.wav", 70.5, 0.35],                              // unsheathe
  ["glitch-1.mp3", 75.9, 0.3], ["sub-impact-deep.wav", 76.6, 0.4],                                  // pixel sort
  ...SWAPS,
  ["wipe-whoosh.mp3", 100.6, 0.35], ["wipe-whoosh.mp3", 103.4, 0.35],                               // slices flip
  ["whoosh-deep.wav", 106.4, 0.5], ["sub-impact-deep.wav", 106, 0.4],                               // slices fall
  ["whoosh-cinematic.mp3", 112.4, 0.45], ["taiko-hit.mp3", 114, 0.45],                              // poster wall
].map(([name, beat, vol]) => [name, beat * BEAT, vol]);

const peaks = new Map();
function peakTime(name) {
  if (peaks.has(name)) return peaks.get(name);
  const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", `${SFX}/${name}`, "-ac", "1", "-ar", "4800", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  let best = 0, at = 0;
  for (let i = 0; i < raw.length >> 1; i++) { const v = Math.abs(raw.readInt16LE(i * 2)); if (v > best) { best = v; at = i; } }
  peaks.set(name, at / 4800);
  return at / 4800;
}

const build = `if(lt(t,${(DROP - BEAT / 2).toFixed(3)}),${Math.pow(10, BUILD_DB / 20).toFixed(3)},if(lt(t,${(DROP - 0.01).toFixed(3)}),0.25,1))`;
const inputs = ["-i", MUSIC], labels = ["[m]"];
const parts = [`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=${M0}:${M0 + LEN},asetpts=N/SR/TB,afade=t=in:d=0.15,volume='${build}':eval=frame,afade=t=out:st=${LEN - FADE}:d=${FADE}[m]`];
CUES.forEach(([name, sec, vol], i) => {
  const at = sec - peakTime(name), skip = Math.max(0, -at);
  inputs.push("-i", `${SFX}/${name}`);
  parts.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=start=${skip.toFixed(4)},asetpts=N/SR/TB,afade=t=in:d=0.005,volume=${vol},adelay=${Math.round(Math.max(0, at) * 1000)}:all=1[s${i}]`);
  labels.push(`[s${i}]`);
});
const graph = `${parts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=first`;
const wav = out.replace(/\.mp4$/, "-mix.wav");
function measure(args) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 1 << 26 });
  const i = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), p = [...r.stderr.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop();
  if (!i || !p) throw new Error("could not measure loudness:\n" + r.stderr.slice(-400));
  return { lufs: Number(i[1]), peak: Number(p[1]) };
}
// The limiter changes the loudness, so the gain is corrected until the limited mix measures the target.
let gain = 0, m;
for (let k = 0; k < 6; k++) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...inputs, "-filter_complex", `${graph},volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=disabled,aresample=48000[a]`, "-map", "[a]", "-t", String(LEN), wav], { stdio: "inherit" });
  m = measure(["-i", wav, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"]);
  if (Math.abs(m.lufs - TARGET_LUFS) <= 0.15) break;
  gain += TARGET_LUFS - m.lufs;
}
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", video, "-i", wav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "384k", "-ar", "48000", "-t", String(LEN), "-movflags", "+faststart", out], { stdio: "inherit" });
fs.rmSync(wav);
console.log(`${out}: ${m.lufs} LUFS, true peak ${m.peak} dBFS, gain ${gain.toFixed(2)} dB`);
