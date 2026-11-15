// THRØNE showcase reel: FilmCraft edits the 5 graded stills (develop.js) into a 4K 30 fps sequence, 5 beats each at
// 145 BPM with cross dissolves and a slow push-in per still, and exports a ProRes HQ intermediate. ffmpeg then encodes
// it on the GPU (h264_vulkan) for YouTube with the film's music (ANGELPLAYA - PSYCHOPATHIC [NCS]), started so its drop
// lands on the first cut. Note: FilmCraft renders part of its export on the CPU; the final encode is on the GPU.
// usage: node reel.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const FC = "C:/Users/kisho/Tools/filmcraft/filmcraft-0.20.1-windows-x64-portable/filmcraft-cli.exe";
const DROP = path.resolve(__dirname, "..");
const ROOT = path.resolve(__dirname, "../../../..");
const OUT = path.join(ROOT, "renders/kickstore/2026-11-09-throne/stills").replace(/\\/g, "/");
const WORK = "F:/claude-render/ks/stills/reel";
const TPS = 254016000000, FPS = 30, TPF = TPS / FPS;          // FilmCraft ticks per second / per frame
const STILL = 74, OVERLAP = 12, SPACING = STILL - OVERLAP;    // 62 frames = 5 beats at 145 BPM
const PUSH = 107;                                             // each still eases from 100 % to this
const BEAT = 60 / 145, MUSIC_START = 6.931 + 27 * BEAT;       // beat 32 (the drop) falls on the first cut, 5 beats in

fs.mkdirSync(WORK, { recursive: true });
// FilmCraft gets 8-bit copies: from the 16-bit PNG masters it decoded some frames washed out (blown, blotchy highlights).
const stills = [1, 2, 3, 4, 5].map((i) => {
  const p = `${WORK}/still-0${i}-8bit.png`;
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${OUT}/showcase-0${i}-4k.png`, "-vf", "format=rgb24", "-frames:v", "1", p]);
  return p;
});
// A fresh FilmCraft session numbers things in order: the sequence is 7, the imported stills 8-12 (checked with a probe).
const items = [8, 9, 10, 11, 12];
const lines = [
  { id: "file.newSequence", params: { name: "THRONE showcase", width: 3840, height: 2160, fps: FPS } },
  { id: "file.import", params: { paths: stills } },
  { id: "clip.automateToSequence", params: { items, ordering: "selection", placement: "sequentially", method: "overwrite", overlapFrames: OVERLAP, stillFrames: STILL, videoTransition: true, audioTransition: false } },
];
// Clip ids from the probe (13, 14, 16, 18, 20: the transitions take the ids between). Each push runs over the clip's
// whole visible time, transitions included.
const clips = [13, 14, 16, 18, 20];
clips.forEach((clip, k) => {
  const t0 = Math.max(0, k * SPACING - OVERLAP / 2) * TPF, t1 = (k * SPACING + SPACING + OVERLAP / 2) * TPF;
  lines.push({ id: "effects.setParam", params: { clip, effect: "motion", param: "scale", value: 100, time: t0, keyframe: true } });
  lines.push({ id: "effects.setParam", params: { clip, effect: "motion", param: "scale", value: PUSH, time: t1, keyframe: true } });
});
const prores = `${WORK}/reel-prores.mov`;
lines.push({ id: "file.exportMedia", params: { path: prores, format: "prores", proresProfile: "hq", audio: false, wait: true } });
fs.writeFileSync(`${WORK}/reel.jsonl`, lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
const res = execFileSync(FC, ["run", `${WORK}/reel.jsonl`], { encoding: "utf8", maxBuffer: 1 << 26 });
const bad = res.trim().split(/\r?\n/).filter((l) => l.startsWith("{")).map((l) => JSON.parse(l)).filter((r) => r.ok === false);
if (bad.length) throw new Error(JSON.stringify(bad[0]).slice(0, 400));

// GPU encode for YouTube, with the music: fade in 0.3 s, out over the last 1.5 s, -14 LUFS.
const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", prores], { encoding: "utf8" }));
const out = `${OUT}/throne-showcase-reel-4k.mp4`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk",
  "-i", prores, "-ss", MUSIC_START.toFixed(3), "-t", dur.toFixed(3), "-i", path.join(DROP, "raw/music/psychopathic.wav"),
  "-filter_complex", `[0:v]format=nv12,hwupload[v];[1:a]afade=t=in:d=0.3,afade=t=out:st=${(dur - 1.5).toFixed(3)}:d=1.5,loudnorm=I=-14:TP=-1.5:LRA=11[a]`,
  "-map", "[v]", "-map", "[a]", "-c:v", "h264_vulkan", "-rc_mode", "cqp", "-qp", "18", "-g", "15", "-tune", "hq", "-profile", "high",
  "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0",
  "-c:a", "aac", "-b:a", "384k", "-ar", "48000", "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(`-> ${out} (${dur.toFixed(2)} s)`);
