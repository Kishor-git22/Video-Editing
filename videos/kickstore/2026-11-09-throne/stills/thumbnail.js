// THRØNE YouTube thumbnails, built in PhotoCraft at 3840 x 2160 from the graded showcase stills (develop.js), then
// exported as 1280 x 720 (YouTube's size, under its 2 MB limit) and 1920 x 1080 on the GPU. The car is only placed,
// scaled and moved, never changed. Type: Montserrat Black for the title (OFL), Inter SemiBold for KICK STORE (brand font);
// colours from brands/kickstore/brand.css (yellow #f5c518, red #d0102a).
// usage: node thumbnail.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const PC = "C:/Users/kisho/Tools/photocraft/photocraft-cli.exe";
const ROOT = path.resolve(__dirname, "../../../..");
const OUT = path.join(ROOT, "renders/kickstore/2026-11-09-throne/stills");
const W = 3840, H = 2160;

// Each variant: the source still, how the photo is framed (scale %, move px), and where the type block sits (left edge, title baseline).
// The move must stay within what the zoom adds (dx <= 1920 x (scale - 1)), or the canvas edge shows on the left.
const VARIANTS = {
  "thumbnail-a": { src: "showcase-05-4k.png", scale: 122, dx: 400, dy: 40, x: 180, y: 1080 },  // red at night, headlights on
  "thumbnail-b": { src: "showcase-04-4k.png", scale: 116, dx: 300, dy: 0, x: 180, y: 1080 },   // blue from above, kerb
};

function cmd(id, params) { return ["--cmd", id, "--params", JSON.stringify(params || {})]; }

for (const [name, v] of Object.entries(VARIANTS)) {
  const big = path.join(OUT, `${name}-4k.png`);
  const args = ["run", "--gpu", "--new", JSON.stringify({ width: W, height: H, background: "black" }),
    // The photo, pushed in and moved right to open space for the title on the left.
    ...cmd("file.placeEmbedded", { path: path.join(OUT, v.src).replace(/\\/g, "/"), fit: true }),
    ...cmd("edit.transform", { scaleX: v.scale, scaleY: v.scale, dx: v.dx, dy: v.dy }),
    // A dark gradient from the left edge so the type reads on any background.
    ...cmd("shape.create", { kind: "rect", rect: [0, 0, 2300, H], fill: { gradient: { stops: [[0, [0, 0, 0, 0.88]], [0.55, [0, 0, 0, 0.55]], [1, [0, 0, 0, 0]]], angle: 0 } } }),
    ...cmd("shape.create", { kind: "rect", rect: [0, H - 620, W, 620], fill: { gradient: { stops: [[0, [0, 0, 0, 0.6]], [1, [0, 0, 0, 0]]], angle: 90 } } /* angle 90 runs bottom to top */ }),
    // KICK STORE with a red brand bar, then the title.
    ...cmd("shape.create", { kind: "rect", rect: [v.x + 8, v.y - 520, 300, 22], fill: "#d0102a" }),
    ...cmd("type.create", { x: v.x, y: v.y - 580, text: "KICK STORE", font: "Inter", fontStyle: "SemiBold", size: 92, color: "#ffffff", tracking: 260 }),
    ...cmd("type.create", { x: v.x - 12, y: v.y, text: "THRØNE", font: "Montserrat", fontStyle: "Black", size: 330, color: "#f5c518", tracking: 20 }),
    ...cmd("layer.layerStyle.dropShadow", { color: "#000000", opacity: 75, angle: 110, distance: 14, size: 40, spread: 10 }),
    ...cmd("layer.layerStyle.outerGlow", { color: "#f5c518", opacity: 22, size: 60, spread: 0, add: true }),
    "--out", big];
  const res = execFileSync(PC, args, { encoding: "utf8", maxBuffer: 1 << 24 });
  const bad = res.trim().split(/\r?\n/).filter((l) => l.startsWith("{")).map((l) => JSON.parse(l)).filter((r) => r.ok === false || r.error);
  if (bad.length) throw new Error(`${name}: ${JSON.stringify(bad[0]).slice(0, 400)}`);
  // YouTube sizes on the GPU: 1280 x 720 (the upload) and 1920 x 1080.
  for (const [w, h, tag, q] of [[1280, 720, "1280x720", 3], [1920, 1080, "1920x1080", 2]]) {
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", "-i", big,
      "-vf", `format=rgba,hwupload,libplacebo=w=${w}:h=${h}:downscaler=ewa_lanczos:format=rgba,hwdownload,format=rgba,format=rgb24`,
      "-frames:v", "1", "-q:v", String(q), path.join(OUT, `${name}-${tag}.jpg`)], { stdio: "inherit" });
  }
  const kb = Math.round(fs.statSync(path.join(OUT, `${name}-1280x720.jpg`)).size / 1024);
  if (kb > 2000) throw new Error(`${name}: the 1280 x 720 thumbnail is ${kb} KB, over YouTube's 2 MB`);
  console.log(`${name}: done (${kb} KB at 1280 x 720)`);
}
