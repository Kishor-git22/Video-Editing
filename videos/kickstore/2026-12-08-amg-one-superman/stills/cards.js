// AMG One Superman showcase cards (2026-12-13). The user: the design must not copy the THRØNE release; it must follow this
// video. So every element comes from the film (film/film-v12.jsx):
// - the feature callout (target ring with ticks, leader line, underline, yellow JetBrains Mono index, Inter SemiBold title,
//   Inter Medium subtitle), on the same shots and with the same words and numbers the film uses (01 doors, 02 stars, 03 livery);
// - SUPERMAN EDITION in tracked Inter SemiBold on the wing still, as on the film's wing shot;
// - the end card's yellow corner brackets and its sign-off (AMG ONE · SUPERMAN EDITION in yellow mono, KICK STORE, a yellow rule).
// PhotoCraft at 3840 x 2160 on the GPU; sources are the 4K stills from film/stills.jsx, copied to renders/.../stills/src-4k/.
// The car is only placed, never changed. usage: node cards.js
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const PC = "C:/Users/kisho/Tools/photocraft/photocraft-cli.exe";
const ROOT = "C:/Users/kisho/Documents/GitHub/Video-Editing"; // renders/ lives in the main folder, not the worktree
const OUT = path.join(ROOT, "renders/kickstore/2026-12-08-amg-one-superman/stills");
const SRC = path.join(OUT, "src-4k");
const FINAL = path.join(OUT, "final");
const W = 3840, H = 2160;
const WHITE = "#f7f7fa", YEL = "#f5c518"; // the film's WHITE and YEL (brand --fg, --brand)

// Points are in 4K pixels. target: the feature on the car; elbow: where the leader meets the underline. The text runs
// right of it (dir "l": left of it), chosen so the leader never crosses the index.
// sign: corner of the sign-off, picked from the open space of each photo; kicker: false drops its mono line.
const CARDS = [
  { n: "01", src: "still-2-doors.png", idx: "01", title: "INTERIOR LED LIGHTS", sub: "COLOR CHANGEABLE",
    target: [2280, 1290], elbow: [1720, 250], sign: "br" },
  { n: "02", src: "still-3-stars.png", idx: "02", title: "GLOW STAR LIGHTS", sub: "CHANGEABLE",
    target: [2190, 990], elbow: [2700, 1800], dir: "l", sign: "tr" },
  { n: "03", src: "still-5-profile.png", idx: "03", title: "4K & REFLECTIVE LIVERY", sub: "",
    target: [2520, 930], elbow: [3120, 1760], dir: "l", sign: "tr" },
  { n: "04", src: "still-4-wing.png", hero: ["MERCEDES-AMG ONE", "SUPERMAN EDITION"], sign: "bl", kicker: false },
];

const IDX = { size: 110, font: "JetBrains Mono", style: "Regular" };
const TTL = { size: 120, font: "Inter", style: "SemiBold", tracking: 120 };
const SUB = { size: 100, font: "Inter", style: "Medium", tracking: 320 };
const LINE = 5;

function cmd(id, params) { return ["--cmd", id, "--params", JSON.stringify(params || {})]; }
function text(x, y, t, f, color, align) {
  return cmd("type.create", { x, y, text: t, align: align || "left", font: f.font, fontStyle: f.style, size: f.size, color, tracking: f.tracking || 0 });
}
function shadow(size) { return cmd("layer.layerStyle.dropShadow", { color: "#000000", opacity: 70, angle: 110, distance: 6, size, spread: 10 }); }
function line(from, to) { return cmd("shape.create", { kind: "line", from, to, stroke: { color: WHITE, width: LINE } }); }

function run(args) {
  const res = execFileSync(PC, args, { encoding: "utf8", maxBuffer: 1 << 24 });
  const rows = res.trim().split(/\r?\n/).filter((l) => l.startsWith("{")).map((l) => JSON.parse(l));
  const bad = rows.filter((r) => r.ok === false || r.error);
  if (bad.length) throw new Error(JSON.stringify(bad[0]).slice(0, 400));
  return rows;
}

// Width of a line of type, measured by PhotoCraft on a scratch document (for the underline length).
function measure(t, f) {
  const tmp = path.join(os.tmpdir(), "amg-card-measure.png");
  const rows = run(["run", "--new", JSON.stringify({ width: W, height: H }), ...text(0, 1000, t, f, WHITE), "--out", tmp]);
  fs.rmSync(tmp, { force: true });
  const b = rows.map((r) => r.result && r.result.bounds).filter(Boolean).pop();
  if (!b) throw new Error(`no bounds for "${t}"`);
  return b[2] - b[0];
}

function brackets(m, L, s) {   // the end card's yellow corner brackets, here around the whole frame
  const out = [], c = [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]];
  for (const [x, y, sx, sy] of c) {
    out.push(...cmd("shape.create", { kind: "rect", rect: [sx > 0 ? x : x - L, sy > 0 ? y : y - s, L, s], fill: YEL }));
    out.push(...cmd("shape.create", { kind: "rect", rect: [sx > 0 ? x : x - s, sy > 0 ? y : y - L, s, L], fill: YEL }));
  }
  return out;
}

function signOff(corner, kicker) {   // the end card's sign-off, small
  const right = corner[1] === "r", top = corner[0] === "t", M = 210, align = right ? "right" : "left";
  const x = right ? W - M : M, y0 = top ? M + 70 : H - M - 150;
  const ruleW = 260, ruleX = right ? W - M - ruleW : M;
  return [
    ...(kicker === false ? [] : [...text(x, y0, "AMG ONE · SUPERMAN EDITION", { size: 54, font: "JetBrains Mono", style: "Regular", tracking: 160 }, YEL, align), ...shadow(24)]),
    ...text(x, y0 + 120, "KICK STORE", { size: 96, font: "Inter", style: "Bold", tracking: 260 }, WHITE, align), ...shadow(24),
    ...cmd("shape.create", { kind: "rect", rect: [ruleX, y0 + 160, ruleW, 6], fill: YEL }),
  ];
}

function callout(c) {
  const [ex, ey] = c.elbow, [tx, ty] = c.target, right = c.dir !== "l";
  const titleW = measure(c.title, TTL), idxW = measure(c.idx, IDX), subW = c.sub ? measure(c.sub, SUB) : 0;
  const blockW = idxW + 60 + Math.max(titleW, subW);
  // right: "01 TITLE" left-aligned from the elbow; left: the same block right-aligned so it ends at the elbow
  const x0 = right ? ex + 50 : ex - 230 - blockW, titleX = x0 + idxW + 60;
  const endX = right ? x0 + blockW + 60 : x0 - 60;
  if (Math.min(x0, endX) < 130 || Math.max(x0 + blockW, endX) > W - 130) throw new Error(`card ${c.n}: callout runs off the frame`);
  const k = 1.5, ticks = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  const shadeR = [Math.min(ex, endX) - 140, ey - 330, Math.abs(endX - ex) + 280, c.sub ? 560 : 440];
  return [
    // soft dark bed under the text, like the film's blurred shade
    ...cmd("shape.create", { kind: "rect", rect: shadeR, fill: { gradient: { stops: [[0, [0, 0, 0, 0.55]], [1, [0, 0, 0, 0.15]]], angle: 0 } } }),
    ...cmd("shape.rasterize", {}), ...cmd("filter.blur.gaussianBlur", { radius: 120 }),
    ...line([tx, ty], [ex, ey]), ...shadow(14),
    ...line([ex, ey], [endX, ey]), ...shadow(14),
    ...cmd("shape.create", { kind: "ellipse", rect: [tx - 15, ty - 15, 30, 30], fill: WHITE }), ...shadow(14),
    ...cmd("shape.create", { kind: "ellipse", rect: [tx - 52, ty - 52, 105, 105], fill: null, stroke: { color: WHITE, width: LINE } }), ...shadow(14),
    ...ticks.flatMap(([dx, dy]) => line([tx + dx * 48 * k, ty + dy * 48 * k], [tx + dx * 66 * k, ty + dy * 66 * k])),
    ...text(x0, ey - 45, c.idx, IDX, YEL), ...shadow(24),
    ...text(titleX, ey - 45, c.title, TTL, WHITE), ...shadow(30),
    ...(c.sub ? [...text(titleX, ey + 140, c.sub, SUB, WHITE), ...shadow(30)] : []),
  ];
}

function hero(c) {   // SUPERMAN EDITION as on the film's wing shot, with the mono kicker over it
  const x = 210, y = 470;
  return [
    ...cmd("shape.create", { kind: "rect", rect: [0, 0, W, 900], fill: { gradient: { stops: [[0, [0, 0, 0, 0]], [1, [0, 0, 0, 0.45]]], angle: 90 } } }),
    ...text(x + 8, y - 200, c.hero[0], { size: 80, font: "JetBrains Mono", style: "Regular", tracking: 200 }, YEL), ...shadow(24),
    ...text(x, y, c.hero[1], { size: 190, font: "Inter", style: "SemiBold", tracking: 260 }, WHITE), ...shadow(40),
    ...cmd("shape.create", { kind: "rect", rect: [x + 8, y + 70, 420, 10], fill: YEL }),
  ];
}

const only = process.argv[2]; // optional: one card number, for tests
fs.mkdirSync(FINAL, { recursive: true });
for (const c of CARDS.filter((c) => !only || c.n === only)) {
  const src = path.join(SRC, c.src);
  if (!fs.existsSync(src)) throw new Error(`card ${c.n}: missing ${src}`);
  const big = path.join(FINAL, `amg-one-superman-card-${c.n}-4k.png`);
  run(["run", "--gpu", "--new", JSON.stringify({ width: W, height: H, background: "black" }),
    ...cmd("file.placeEmbedded", { path: src.replace(/\\/g, "/"), fit: true }),
    ...(c.hero ? hero(c) : callout(c)),
    ...brackets(110, 170, 9),
    ...signOff(c.sign, c.kicker),
    "--out", big]);
  // 1920 x 1080 JPEG, downscaled on the GPU.
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-init_hw_device", "vulkan=vk:0", "-filter_hw_device", "vk", "-i", big,
    "-vf", "format=rgba,hwupload,libplacebo=w=1920:h=1080:downscaler=ewa_lanczos:format=rgba,hwdownload,format=rgba,format=rgb24",
    "-frames:v", "1", "-q:v", "2", path.join(FINAL, `amg-one-superman-card-${c.n}-1080p.jpg`)], { stdio: "inherit" });
  console.log(`card ${c.n}: done`);
}
console.log(`cards -> ${FINAL}`);
