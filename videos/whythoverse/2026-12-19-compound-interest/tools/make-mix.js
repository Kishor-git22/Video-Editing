// Builds explainer/assets/audio/mix.wav: the narration, the music bed (M4, Mozart K. 525 Rondo, levelled on its own to
// -37 LUFS so it sits about 15 dB under the voice after the final levelling; the recording itself is a quiet -33 LUFS) and the paper sound effects,
// limited, then normalised in two passes to -14 LUFS at -3 dBTP, which leaves room for the AAC encoder's overshoot
// on the sharp paper slaps (3-4 dB, varying with where a slap falls in the encoder's frames); a final limiter at
// -5 dBFS after the normalisation keeps the delivered AAC at or below -1 dBTP. Always measure the delivered file. The cue times match CUE and the camera trips in
// explainer/compositions/desk.html; change both together.
// Sound effects (earshot, MIT, made in code; see CREDITS.md), in explainer/assets/audio/sfx/:
//   slap.wav    earshot make "paper card slapped down on a desk, short"
//   travel.wav  earshot make "sound=whoosh/airy"     (its peak is 1.5 s in, so it starts 1.5 s before the middle of a trip)
//   marker.wav  earshot make "marker pen stroke on paper, short"   (0.4 to 1.0 s of it is used)
// Usage: node tools/make-mix.js
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const dir = path.resolve(__dirname, "..", "explainer", "assets", "audio");
const LENGTH = 48.4, MUSIC_LUFS = -37, SLAP_GAIN = 0.45, TRAVEL_GAIN = 0.45, MARKER_GAIN = 0.5;
const VO_END = 46.7, TAIL_BOOST = 10;                                 // +20 dB: the music swells into the hold after the last word
const SLAPS = [0.0, 1.48, 2.74, 5.50, 7.20, 7.85, 8.80, 9.85, 12.40, 19.40, 21.05, 23.60, 27.45, 30.05, 30.95, 31.20, 31.55, 32.15,
  33.40, 34.95, 35.45, 39.75, 41.75, 42.90, 44.70, 45.05];
const TRIPS = [[3.9, 4.35], [9.7, 10.15], [20.9, 21.3], [23.4, 23.9], [27.0, 27.45], [33.2, 33.65], [41.5, 41.95], [44.5, 44.95]];
const MARKS = [10.35, 28.65, 34.0, 45.6];
const PITCH = [1.0, 0.94, 1.06];                                       // three takes of each sound, used in turn

const need = ["vo.wav", "m4-mozart-k525-rondo.ogg", "sfx/slap.wav", "sfx/travel.wav", "sfx/marker.wav"];
for (const f of need) if (!fs.existsSync(path.join(dir, f))) throw new Error(`missing ${path.join(dir, f)}`);

const inputs = ["vo.wav", "m4-mozart-k525-rondo.ogg"].map((f) => path.join(dir, f));
const parts = [
  `[0]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${LENGTH},atrim=0:${LENGTH},asetpts=PTS-STARTPTS[vo]`,
  `[1]atrim=0:${LENGTH},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=${MUSIC_LUFS}:LRA=7:TP=-9,aresample=48000,volume=eval=frame:volume='1+${TAIL_BOOST - 1}*min(1,max(0,(t-${VO_END})/0.4))',afade=t=in:d=0.4,afade=t=out:st=${(LENGTH - 1.0).toFixed(2)}:d=1.0[mu]`,
];
const labels = ["[vo]", "[mu]"];
const cue = (file, at, gain, k, extra = "") => {
  const i = inputs.push(path.join(dir, "sfx", file)) - 1, ms = Math.round(Math.max(0, at) * 1000), rate = Math.round(48000 * PITCH[k % PITCH.length]);
  parts.push(`[${i}]aresample=48000,aformat=channel_layouts=stereo,${extra}asetrate=${rate},aresample=48000,volume=${gain},adelay=${ms}|${ms}[s${i}]`);
  labels.push(`[s${i}]`);
};
SLAPS.forEach((t, k) => cue("slap.wav", t, SLAP_GAIN, k));
TRIPS.forEach(([a, b], k) => cue("travel.wav", (a + b) / 2 - 1.5, TRAVEL_GAIN, k));
MARKS.forEach((t, k) => cue("marker.wav", t, MARKER_GAIN, k, "atrim=0.4:1.0,asetpts=PTS-STARTPTS,afade=t=out:st=0.45:d=0.15,"));
const mixGraph = `${parts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=first,lowpass=f=15500:p=2,alimiter=limit=0.6:attack=0.5:release=40:level=false`;

const ff = (args) => { const r = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 64 << 20 }); if (r.status !== 0) throw new Error(r.stderr.slice(-800)); return r.stderr; };
const inArgs = inputs.flatMap((f) => ["-i", f]);
const measured = ff(["-hide_banner", "-nostats", ...inArgs, "-filter_complex", `${mixGraph},loudnorm=I=-14:TP=-3:LRA=11:print_format=json`, "-f", "null", "-"]);
const m = JSON.parse(measured.slice(measured.lastIndexOf("{"), measured.lastIndexOf("}") + 1));
const norm = `loudnorm=I=-14:TP=-3:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
const out = path.join(dir, "mix.wav");
ff(["-hide_banner", "-loglevel", "error", "-y", ...inArgs, "-filter_complex", `${mixGraph},${norm},alimiter=limit=0.56:attack=0.3:release=30:level=false,aresample=48000`, "-c:a", "pcm_s16le", "-t", String(LENGTH), out]);
const check = ff(["-hide_banner", "-nostats", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"]);
const I = check.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop(), P = check.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop();
console.log(`mix.wav: ${SLAPS.length} slaps, ${TRIPS.length} whooshes, ${MARKS.length} marker strokes; ${I}; true ${P}`);
