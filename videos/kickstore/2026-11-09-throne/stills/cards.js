// THRØNE showcase cards: the four graded stills that are not the thumbnail (develop.js), each made a branded card in
// PhotoCraft at 3840 x 2160: KICK STORE over a red bar, a yellow view label, a large THRØNE, placed in the corner of the
// photo that has open space so the type never covers the car. Labels name the camera view only (no claims). The final
// set (this + thumbnail A) is copied to renders/.../stills/final/.
// usage: node cards.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const PC = "C:/Users/kisho/Tools/photocraft/photocraft-cli.exe";
const ROOT = path.resolve(__dirname, "../../../..");
const OUT = path.join(ROOT, "renders/kickstore/2026-11-09-throne/stills");
const FINAL = path.join(OUT, "final");
const W = 3840, H = 2160; // per card: k scales the type block (default 1), m is its margin from the frame edge (default 200)

// corner: where the type block sits (b = bottom, t = top; l / r = left / right), chosen per photo from its open space.
const CARDS = [
  { n: "01", src: "showcase-01-4k.png", label: "FRONT ¾", corner: "bl", k: 0.85, m: 150 },  // silver car centred, open asphalt bottom left
  { n: "02", src: "showcase-02-4k.png", label: "REAR ¾", corner: "tr" },   // red car centre-left, open lot top right
  { n: "03", src: "showcase-03-4k.png", label: "PROFILE", corner: "tr", k: 0.6, m: 120 },  // blue close-up: no free corner, a small block above the roofline
  { n: "04", src: "showcase-04-4k.png", label: "TOP VIEW", corner: "tl" }, // blue car centre-right, open asphalt top left
];

function cmd(id, params) { return ["--cmd", id, "--params", JSON.stringify(params || {})]; }

fs.mkdirSync(FINAL, { recursive: true });
for (const c of CARDS) {
  const right = c.corner[1] === "r", top = c.corner[0] === "t", k = c.k || 1, M = c.m || 200;
  const x = right ? W - M : M, align = right ? "right" : "left";
  // Baselines of the three lines, top to bottom: KICK STORE, the label, THRØNE.
  const base = top ? [M + 70 * k, M + 250 * k, M + 500 * k] : [H - M - 430 * k, H - M - 250 * k, H - M];
  const shade = right
    ? { rect: [W - 2200, 0, 2200, H], stops: [[0, [0, 0, 0, 0]], [0.5, [0, 0, 0, 0.45]], [1, [0, 0, 0, 0.8]]] }
    : { rect: [0, 0, 2200, H], stops: [[0, [0, 0, 0, 0.8]], [0.5, [0, 0, 0, 0.45]], [1, [0, 0, 0, 0]]] };
  const vshade = top
    ? { rect: [0, 0, W, 900], stops: [[0, [0, 0, 0, 0]], [1, [0, 0, 0, 0.45]]] }   // angle 90 runs bottom to top
    : { rect: [0, H - 900, W, 900], stops: [[0, [0, 0, 0, 0.45]], [1, [0, 0, 0, 0]]] };
  const barX = right ? W - M - 300 * k : M + 6;
  const big = path.join(OUT, `card-${c.n}-4k.png`);
  const args = ["run", "--gpu", "--new", JSON.stringify({ width: W, height: H, background: "black" }),
    ...cmd("file.placeEmbedded", { path: path.join(OUT, c.src).replace(/\\/g, "/"), fit: true }),
    ...cmd("shape.create", { kind: "rect", rect: shade.rect, fill: { gradient: { stops: shade.stops, angle: 0 } } }),
    ...cmd("shape.create", { kind: "rect", rect: vshade.rect, fill: { gradient: { stops: vshade.stops, angle: 90 } } }),
    ...cmd("type.create", { x, y: base[0], text: "KICK STORE", align, font: "Inter", fontStyle: "SemiBold", size: 64 * k, color: "#ffffff", tracking: 300 }),
    ...cmd("shape.create", { kind: "rect", rect: [barX, base[0] + 36 * k, 300 * k, 16 * k], fill: "#d0102a" }),
    ...cmd("type.create", { x, y: base[1], text: `${c.n} — ${c.label}`, align, font: "Inter", fontStyle: "SemiBold", size: 72 * k, color: "#f5c518", tracking: 260 }),
    ...cmd("type.create", { x: right ? x + 8 : x - 8, y: base[2], text: "THRØNE", align, font: "Montserrat", fontStyle: "Black", size: 230 * k, color: "#ffffff", tracking: 20 }),
    ...cmd("layer.layerStyle.dropShadow", { color: "#000000", opacity: 65, angle: 110, distance: 10, size: 34, spread: 8 }),
    "--out", big];
  const res = execFileSync(PC, args, { encoding: "utf8", maxBuffer: 1 << 24 });
  const bad = res.trim().split(/\r?\n/).filter((l) => l.startsWith("{")).map((l) => JSON.parse(l)).filter((r) => r.ok === false || r.error);
  if (bad.length) throw new Error(`card ${c.n}: ${JSON.stringify(bad[0]).slice(0, 400)}`);
  // 4K PNG master + 1920 x 1080 JPEG, downscaled on the GPU.
  fs.copyFileSync(big, path.join(FINAL, `throne-showcase-${c.n}-4k.png`));
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", "-i", big,
    "-vf", "format=rgba,hwupload,libplacebo=w=1920:h=1080:downscaler=ewa_lanczos:format=rgba,hwdownload,format=rgba,format=rgb24",
    "-frames:v", "1", "-q:v", "2", path.join(FINAL, `throne-showcase-${c.n}-1080p.jpg`)], { stdio: "inherit" });
  console.log(`card ${c.n}: done`);
}
// The one thumbnail: variant A (the user's pick).
for (const tag of ["1280x720", "1920x1080"]) fs.copyFileSync(path.join(OUT, `thumbnail-a-${tag}.jpg`), path.join(FINAL, `throne-thumbnail-${tag}.jpg`));
fs.copyFileSync(path.join(OUT, "thumbnail-a-4k.png"), path.join(FINAL, "throne-thumbnail-4k.png"));
console.log(`final set -> ${FINAL}`);
