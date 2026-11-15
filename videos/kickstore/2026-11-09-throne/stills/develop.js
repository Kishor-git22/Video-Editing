// THRØNE showcase stills: LightCraft develops each screenshot (crop off the game overlays + the THRØNE grade, on its GPU
// pipeline), then ffmpeg upscales once to 3840 x 2160 on the GPU (libplacebo ewa_lanczossharp + the film's sharpen.hook).
// Adjustments only: no AI denoise, no generative tools, the car itself is never changed.
// usage: node develop.js            (writes renders/kickstore/2026-11-09-throne/stills/showcase-0N-4k.png and -1080p.jpg)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const LC = "C:/Users/kisho/Tools/lightcraft/lightcraft-0.21.1-windows-x64-portable/lightcraft-cli.exe";
const ROOT = path.resolve(__dirname, "../../../..");
const RAW = path.join(__dirname, "raw");
const WORK = "F:/claude-render/ks/stills";
const OUT = path.join(ROOT, "renders/kickstore/2026-11-09-throne/stills");
const HOOK_DIR = path.join(__dirname, "../film/effectcraft"); // sharpen.hook lives there; ffmpeg runs from it (a C: path breaks filter parsing)

// The film's crop: removes the fps counter and "FiveM (Beta)" (top) and "29 mod packs loaded" (bottom), stays 16:9.
const CROP = [62 / 1920, 38 / 1080, (62 + 1796) / 1920, (38 + 1010) / 1080];

// The THRØNE look: deeper wet asphalt, clean whites, the yellow trim and red details lifted, cool shadows / warm highlights.
const BASE = {
  "light.contrast": 18, "light.highlights": -25, "light.shadows": 8, "light.whites": 10, "light.blacks": -22,
  "effects.clarity": 12, "effects.dehaze": 10, "effects.texture": 8,
  "color.vibrance": 16, "color.saturation": 3,
  "mixer.yellow.sat": 20, "mixer.yellow.lum": 6, "mixer.red.sat": 6, "mixer.blue.sat": 8,
  "grading.shadows.hue": 218, "grading.shadows.sat": 12, "grading.highlights.hue": 42, "grading.highlights.sat": 8,
  "vignette.amount": -18, "vignette.feather": 70,
  "grain.amount": 6, "grain.size": 18,
  "detail.nrLuminance": 18, "detail.sharpenAmount": 30, "detail.sharpenMasking": 40,
};
// Per shot: what each capture needs on top of the base.
const SHOTS = {
  "shot-01": { "light.contrast": 24, "light.blacks": -28, "color.vibrance": 22 },          // silver car, flat daylight
  "shot-02": { "mixer.red.sat": 10, "light.highlights": -32 },                             // red car, bright wet lot
  "shot-03": { "effects.clarity": 8, "vignette.amount": -12 },                              // blue side close-up
  "shot-04": { "light.contrast": 22, "mixer.yellow.sat": 26 },                              // blue car from above, kerb
  "shot-05": { "color.vibrance": 4, "color.saturation": -4, "light.highlights": -35, "effects.dehaze": 4, "light.contrast": 10 }, // red night, already saturated
};

fs.mkdirSync(WORK, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
for (const [name, extra] of Object.entries(SHOTS)) {
  const settings = { ...BASE, ...extra };
  const args = ["run", "--import", path.join(RAW, `${name}.png`), "crop.set", `rect=${JSON.stringify(CROP)}`];
  for (const [control, value] of Object.entries(settings)) args.push("develop.set", `control=${control}`, `value=${value}`);
  const dev = `${WORK}/${name}-dev.png`;
  args.push("app.export", `path=${dev}`, "longEdge=0", "bitDepth=16");
  const out = execFileSync(LC, args, { encoding: "utf8", maxBuffer: 1 << 24 });
  const failed = out.trim().split(/\r?\n/).map((l) => JSON.parse(l)).filter((r) => !r.ok);
  if (failed.length) throw new Error(`${name}: ${JSON.stringify(failed[0]).slice(0, 300)}`);

  // One GPU upscale to 4K, then a 1080p JPEG from the 4K master.
  const big = path.join(OUT, `showcase-${name.slice(5)}-4k.png`);
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", "-i", dev,
    "-vf", "format=rgba64le,hwupload,libplacebo=w=3840:h=2160:upscaler=ewa_lanczossharp:custom_shader_path=sharpen.hook:format=rgba64le,hwdownload,format=rgba64le,format=rgb48be",
    "-frames:v", "1", big], { cwd: HOOK_DIR, stdio: "inherit" });
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", "-i", big,
    "-vf", "format=rgba64le,hwupload,libplacebo=w=1920:h=1080:downscaler=ewa_lanczos:format=rgba64le,hwdownload,format=rgba64le,format=rgb24",
    "-frames:v", "1", "-q:v", "2", path.join(OUT, `showcase-${name.slice(5)}-1080p.jpg`)], { stdio: "inherit" });
  console.log(`${name}: done`);
}
