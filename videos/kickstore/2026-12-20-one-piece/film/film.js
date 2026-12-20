// ONE PIECE / KICK STORE, version 1. One frame in, one frame out: every value is a function of the beat.
// Music: Big Mojo from 28.105 s, 171 BPM; film second = beat * BEAT. The drop is beat 16.
import { HEAD, F, MESH_V, MESH_F, OUT } from "./shaders.js";
const W = 1920, H = 1080, FPS = 30, BEAT = 60 / 171, END = 130, SUB = 36, SHUTTER = 0.55;
export const FRAMES = Math.round(END * BEAT * FPS);
const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
const gl = cv.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true });
if (!gl || !gl.getExtension("EXT_color_buffer_float")) throw new Error("WebGL2 with float targets is required");
gl.getExtension("EXT_float_blend");
const aniso = gl.getExtension("EXT_texture_filter_anisotropic");

// ---------- helpers
const sat = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, inv = (a, b, x) => sat((x - a) / (b - a));
const io = (x) => { x = sat(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const oe = (x) => { x = sat(x); return x >= 1 ? 1 : (1 - Math.pow(2, -10 * x)) / (1 - Math.pow(2, -10)); };
const ss = (x) => { x = sat(x); return x * x * (3 - 2 * x); };
const SIMPLE_V = `#version 300 es\nlayout(location=0) in vec2 v;void main(){gl_Position=vec4(v,0,1);}`;
function prog(fs, vs = SIMPLE_V) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) + "\n" + s.slice(-400));
    gl.attachShader(p, x);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = { l: gl.getUniformLocation(p, a.name), t: a.type }; }
  return { p, u };
}
const PR = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, prog(HEAD + v)]));
const MESH = prog(MESH_F, MESH_V), FINAL = prog(HEAD + OUT);
function set(P, vals) {
  gl.useProgram(P.p);
  let unit = 0;
  for (const [k, v] of Object.entries(vals)) {
    const u = P.u[k];
    if (!u) continue;
    if (u.t === gl.SAMPLER_2D || u.t === gl.SAMPLER_2D_ARRAY) {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(u.t === gl.SAMPLER_2D ? gl.TEXTURE_2D : gl.TEXTURE_2D_ARRAY, v); gl.uniform1i(u.l, unit++);
    } else if (u.t === gl.FLOAT) Array.isArray(v) ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v);
    else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v);
    else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, v);
    else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, v.flat());
    else if (u.t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.l, false, v);
  }
  gl.activeTexture(gl.TEXTURE0);
}
const fsq = gl.createVertexArray(); gl.bindVertexArray(fsq);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const full = (P, v) => { set(P, v); gl.bindVertexArray(fsq); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const mva = gl.createVertexArray(), mbo = gl.createBuffer(); gl.bindVertexArray(mva); gl.bindBuffer(gl.ARRAY_BUFFER, mbo);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
function rotM(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  return new Float32Array([c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c]);
}
const I3 = rotM(0, 0, 0), L0 = [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]];
function mesh(poly, uvf, v) {
  const d = [];
  for (const p of poly) d.push(p[0], p[1], ...uvf(p));
  gl.bindVertexArray(mva); gl.bindBuffer(gl.ARRAY_BUFFER, mbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW);
  set(MESH, { M: I3, c: [0, 0, 0], t: [0, 0, 0], D: 1700, cam: [0, 0, 0], cs: [0, 0], cz: 0, mode: 0, lit: 0, dim: 1, bias: 0, l: L0, edge: 0, box: [0, 0, 0, 0], ...v });
  gl.drawArrays(gl.TRIANGLE_FAN, 0, poly.length);
}
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], full01 = (p) => [p[0] / W, p[1] / H];

// ---------- textures
function minify(target = gl.TEXTURE_2D) {
  gl.generateMipmap(target); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (aniso) gl.texParameterf(target, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}
function texture(src, wrap = gl.MIRRORED_REPEAT) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  minify(); return t;
}
async function bmp(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + " " + r.status);
  return createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
}
const cache = new Map();
async function tex(url) {
  if (cache.has(url)) { const t = cache.get(url); cache.delete(url); cache.set(url, t); return t; }
  const b = await bmp(url), t = texture(b); b.close(); cache.set(url, t);
  while (cache.size > 48) { const [k, v] = cache.entries().next().value; gl.deleteTexture(v); cache.delete(k); }
  return t;
}
const pad = (n, k = 4) => String(n).padStart(k, "0");

// ---------- shots: [beat, source frame at 60 fps] keys, joined by a monotone curve (speed changes stay smooth)
const N = { "banner-day": 191, "wanted-poster": 176, "burnout-side-night": 316, "front-orbit-day": 232, "side-left-day": 249, "side-right-day": 276, "engine-bay": 111, "door-open": 241, "interior-swords": 235, cockpit: 137, "burnout-orbit-night": 208 };
const MAP = {
  "banner-day": [[0, 1], [8.5, 180]],
  "wanted-poster": [[7, 1], [12.4, 115], [16, 172]],
  "burnout-side-night": [[12.5, 1], [15.4, 30], [16.2, 48], [18, 120], [24, 214], [29.6, 316]],
  "front-orbit-day": [[27.9, 8], [36.95, 199]],
  "side-left-day": [[35, 7], [45, 217]],
  "side-right-day": [[43, 10], [53, 220]],
  "engine-bay": [[51.6, 1], [56.8, 110]],
  "door-open": [[55.2, 12], [65, 218]],
  "interior-swords": [[63.2, 1], [71.2, 169]],
  cockpit: [[69.95, 1], [76.4, 136]],
  "burnout-orbit-night": [[105.4, 1], [112.7, 154]],
};
function hermite(k, x) {
  const n = k.length;
  if (x <= k[0][0]) return k[0][1];
  if (x >= k[n - 1][0]) return k[n - 1][1];
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]));
  const m = k.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  let i = 0;
  while (x > k[i + 1][0]) i++;
  const h = k[i + 1][0] - k[i][0], t = (x - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * k[i + 1][1] + (t3 - t2) * h * m[i + 1];
}
function srcF(name, b) {
  let f = Math.round(hermite(MAP[name], b));
  if (name === "side-left-day") f = 2 * Math.round((f - 1) / 2) + 1; // the car's cut-out exists on odd frames
  return Math.min(N[name], Math.max(1, f));
}
const shot = (name, b) => tex(`/f/${name}/${pad(srcF(name, b))}.jpg`);
const setups = [], setup = (i) => setups[i - 1];

// ---------- fixed geometry, measured on the frames used
const unit = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0); return [x0, y0, (x1 - x0) / d, (y1 - y0) / d]; };
const ang = (x, y, a) => [x, y, Math.cos(a), Math.sin(a)];
const CUTS = [ang(930, 500, 0.46), ang(1010, 600, -0.62), ang(1060, 520, 1.44)], CUT_AT = [27, 27.333, 27.667];
const SWORD = unit(860, 800, 1514, 334);
const A_LEVER = [986, 380, 990, 506], B_LEVER = [1154, 114, 1122, 360];
const WHEEL_A = [1210, 688], WHEEL_B = [774, 628];
const SETUPS_AT = (i) => (i <= 1 ? 76 : 80 + (i - 2) * 2); // setup 1 gets four beats, the rest two
const TIPS = [[1385, 395], [1450, 440], [1450, 440], [1440, 412], [1450, 462], [1480, 448], [1500, 362], [1385, 395], [1405, 452], [1400, 490], [1405, 440]];
const SWATCH = ["#92255c", "#b02251", "#7b2658", "#a46674", "#164676", "#60db5a", "#436373", "#274eb3", "#508dde", "#134ce0", "#436eb2"];
const YELLOW = "#f5c518", TIP_I = [262, 752];
const setupAt = (b) => { let i = 1; while (i < 11 && b >= SETUPS_AT(i + 1)) i++; return i; };

function cutPolys() {
  let polys = [{ p: rect(0, 0, W, H), s: [] }];
  for (const l of CUTS) {
    const out = [];
    for (const { p, s } of polys) for (const g of [1, -1]) {
      const r = [], f = (q) => g * ((q[0] - l[0]) * -l[3] + (q[1] - l[1]) * l[2]);
      p.forEach((a, i) => {
        const c = p[(i + 1) % p.length], fa = f(a), fc = f(c);
        if (fa >= 0) r.push(a);
        if (fa * fc < 0) { const t = fa / (fa - fc); r.push([mix(a[0], c[0], t), mix(a[1], c[1], t)]); }
      });
      if (r.length > 2) out.push({ p: r, s: [...s, g] });
    }
    polys = out;
  }
  return polys.map((o, k) => {
    let a = 0, x = 0, y = 0;
    o.p.forEach((p, i) => { const q = o.p[(i + 1) % o.p.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; });
    return { ...o, c: [x / (3 * a), y / (3 * a)], k };
  });
}
const SHARDS = cutPolys();

// ---------- 2D overlays
const mk2d = (w = W, h = H) => new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
const ov = mk2d(), ovTex = gl.createTexture(), behind = mk2d(), behindTex = gl.createTexture();
function upload(t, c, srgb) {
  gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !srgb);
  gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
}
const font = (c, px, sp = 0) => { c.font = `800 ${px}px InterX`; c.letterSpacing = `${sp}px`; c.textBaseline = "alphabetic"; };
function arrow(c, x0, y0, x1, y1, x2, y2, p, alpha) {
  if (p <= 0 || alpha <= 0) return;
  const at = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * y1 + t * t * y2];
  const e = io(p), n = 40;
  c.save(); c.globalAlpha = alpha; c.lineWidth = 9; c.lineCap = c.lineJoin = "round"; c.strokeStyle = YELLOW; c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 14; c.shadowOffsetY = 3;
  c.beginPath();
  for (let i = 0; i <= n; i++) { const q = at((e * i) / n); i ? c.lineTo(...q) : c.moveTo(...q); }
  const a = at(Math.max(0, e - 0.04)), t = at(e), g = Math.atan2(t[1] - a[1], t[0] - a[0]), L = 36 * sat(p * 3);
  c.moveTo(t[0] - L * Math.cos(g - 0.52), t[1] - L * Math.sin(g - 0.52)); c.lineTo(...t); c.lineTo(t[0] - L * Math.cos(g + 0.52), t[1] - L * Math.sin(g + 0.52));
  c.stroke(); c.restore();
}
function shade(c, x, y, rx, ry, a) {
  c.save(); c.translate(x, y); c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(6,8,16,${a})`); g.addColorStop(0.55, `rgba(6,8,16,${a * 0.62})`); g.addColorStop(1, "rgba(6,8,16,0)");
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
function callouts(c, b) {
  const a = inv(76.5, 76.9, b) * (1 - inv(99.6, 100.1, b));
  if (a <= 0) return false;
  const i = setupAt(b), p = i > 1 ? oe((b - SETUPS_AT(i)) / 0.7) : 1, t0 = TIPS[Math.max(0, i - 2)], t1 = TIPS[i - 1], tip = [mix(t0[0], t1[0], p), mix(t0[1], t1[1], p)];
  const n = `${pad(i, 2)} / 11`, pop = i > 1 ? Math.exp(-(b - SETUPS_AT(i)) * 5) : 0;
  c.globalAlpha = a; shade(c, 390, 130, 520, 190, 0.62); shade(c, 1560, 80, 460, 190, 0.62);
  const label = (x, y, txt, sw, q) => {
    c.save(); c.globalAlpha = a; c.beginPath(); c.rect(x - 20, y - 8, 760, 150); c.clip(); c.translate(0, (1 - oe(q)) * 150);
    c.fillStyle = "#fff"; font(c, 58, -0.5); c.fillText(txt, x, y + 52); c.fillStyle = YELLOW; font(c, 34, 1);
    c.save(); c.translate(x, y + 106); c.scale(1 + pop * 0.16, 1 + pop * 0.16); c.fillText(n, 0, 0); c.restore();
    if (sw) { c.beginPath(); c.arc(x + 172, y + 94, 17 + pop * 5, 0, 7); c.fillStyle = sw; c.fill(); c.lineWidth = 4; c.strokeStyle = "#fff"; c.stroke(); }
    c.restore();
  };
  label(90, 110, "INTERIOR COLOR", SWATCH[i - 1], (b - 76.5) / 1.1); label(1390, 36, "SPOILER", null, (b - 76.75) / 1.1);
  arrow(c, 200, 262, 170, 480, TIP_I[0], TIP_I[1], (b - 77.1) / 1.1, a); arrow(c, 1560, 160, 1560, 260, tip[0] + 10, tip[1] - 14, (b - 77.4) / 1.1, a);
  return true;
}
function pick(c, b) { // line over the sliced car
  const a = inv(100.4, 100.9, b) * (1 - inv(105.5, 105.9, b));
  if (a <= 0) return false;
  c.globalAlpha = a; shade(c, 960, 985, 900, 170, 0.75); c.fillStyle = "#fff"; font(c, 84, -1); c.textAlign = "center";
  c.beginPath(); c.rect(0, 890, W, 150); c.clip(); c.fillText("PICK YOUR SETUP", 960, 1010 + (1 - oe((b - 100.4) / 1.2)) * 130);
  return true;
}
function endText(c, b) {
  if (b < 114.2) return false;
  const q = (k, d = 1.4) => oe((b - 114.2 - k) / d), g = c.createLinearGradient(960, 0, 1180, 0);
  g.addColorStop(0, "rgba(11,10,10,0)"); g.addColorStop(1, "rgba(11,10,10,.86)"); c.globalAlpha = ss((b - 114.2) / 1.2); c.fillStyle = g; c.fillRect(960, 0, 960, H); c.globalAlpha = 1;
  const fr = (x, y, p) => {
    if (p <= 0) return;
    const per = 2 * (624 + 351);
    c.save(); c.globalAlpha = sat(p * 1.5); c.fillStyle = "rgba(11,10,10,.62)"; c.fillRect(x, y, 624, 351 * p); c.strokeStyle = YELLOW; c.lineWidth = 4; c.setLineDash([per * p, per]); c.strokeRect(x, y, 624, 351); c.restore();
  };
  fr(1194, 137.5, q(0.3)); fr(1194, 562.5, q(0.8));
  c.beginPath(); c.rect(1180, 50, 700, 76); c.clip(); c.fillStyle = "#fff"; font(c, 50); c.fillText("WATCH NEXT", 1194, 110 + (1 - q(0)) * 80);
  return true;
}
function titleBehind(c, b) { // ONE PIECE, standing behind the car
  c.reset(); c.beginPath(); c.rect(0, 0, W, 330); c.clip(); font(c, 330); c.fillStyle = "#fff";
  const txt = "ONE PIECE", k = 1700 / c.measureText(txt).width;
  let x = 110;
  for (let i = 0; i < txt.length; i++) {
    const p = oe((b - 36.9 - i * 0.13) / 1.5) * (1 - io((b - 42.15 - i * 0.07) / 0.9));
    c.setTransform(k, 0, 0, 0.82, x, 250 + (1 - p) * 300);
    if (p > 0.002) c.fillText(txt[i], 0, 0);
    x += c.measureText(txt[i]).width * k;
  }
}

// ---------- WANTED poster for the end card, modelled on the real one on the car's window
const PX = [-150, -560, 2220, 2870]; // paper rectangle in photo pixels (the photo is 0..1920 x 0..1080)
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function paper(s) {
  const c = mk2d(Math.round(PX[2] * s), Math.round(PX[3] * s)), rnd = random(7);
  c.scale(s, s); c.translate(-PX[0], -PX[1]); c.fillStyle = "#e6dcc4"; c.fillRect(...PX);
  for (let i = 0; i < 900; i++) {
    const x = PX[0] + rnd() * PX[2], y = PX[1] + rnd() * PX[3], r = 20 + rnd() * 160, g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rnd() > 0.5 ? "120,90,50" : "255,250,235"},.035)`); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const v = c.createRadialGradient(960, 870, 900, 960, 870, 1900); v.addColorStop(0, "rgba(90,60,25,0)"); v.addColorStop(1, "rgba(90,60,25,.34)"); c.fillStyle = v; c.fillRect(...PX);
  const ink = "#2b2019", fit = (t, y, px, w) => { font(c, px); const m = c.measureText(t).width; c.save(); c.translate(960, y); c.scale(w / m, 1); c.textAlign = "center"; c.fillText(t, 0, 0); c.restore(); };
  c.fillStyle = c.strokeStyle = ink; fit("WANTED", -90, 470, 1900); c.lineWidth = 14; c.strokeRect(-7, -7, W + 14, H + 14);
  fit("ONE PIECE EDITION", 1370, 220, 1900); c.fillRect(0, 1460, 1920, 12); fit("KICK STORE", 1860, 380, 1900); c.fillRect(0, 1960, 1920, 12); fit("11 SPOILER + INTERIOR SETUPS", 2140, 120, 1900);
  const t = gl.createTexture(); upload(t, c, true); minify(); return t;
}
let paperHero, paperSmall, wallTex;
const WALL = [[-1, -1, 0.05], [0, -1.02, -0.04], [1, -1, 0.06], [2, -0.98, -0.05], [-1, 0, -0.06], [1.02, 0.03, 0.05], [2.04, -0.02, -0.04], [-1, 1, 0.04], [0, 1.02, 0.05], [1, 1, -0.05], [2, 1.02, 0.05]];
function wall(A, b, jit) {
  const q = sat((b - 111.75) / 2.35), e = io(q) * 0.45 + 0.55 * (1 - Math.pow(1 - q, 3)) * ss(q * 3), drift = Math.max(0, b - 113);
  const z = Math.exp(Math.log(0.335) * e) * (1 + drift * 0.0009), roll = -0.045 * e + drift * 0.0004;
  const cam = { cam: [960, mix(540, 875, e), roll], cs: [mix(960, 560, e), 540], cz: z, jit };
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  mesh(rect(-9000, -9000, 20000, 20000), (p) => [p[0] / 1500, p[1] / 1500], { A: wallTex, dim: 0.55, ...cam });
  const poster = (dx, dy, r, img, dim, bias, pt) => {
    const g = { M: rotM(0, 0, r), c: [960, 875, 0], t: [dx, dy, 0], ...cam };
    mesh(rect(PX[0] - 250, PX[1] - 250, PX[2] + 500, PX[3] + 500), () => [0, 0], { ...g, t: [dx + 22, dy + 40, 0], A: pt, mode: 2, box: [PX[0], PX[1], PX[0] + PX[2], PX[1] + PX[3]] });
    mesh(rect(...PX), (p) => [(p[0] - PX[0]) / PX[2], (p[1] - PX[1]) / PX[3]], { ...g, A: pt, dim, bias });
    mesh(rect(0, 0, W, H), full01, { ...g, A: img, dim, bias });
  };
  WALL.forEach(([gx, gy, r], k) => poster(gx * 2560, gy * 3230, r, setup((((k + 1) * 4) % 11) + 1), 0.3, 1.6, paperSmall));
  poster(0, 0, 0, A, 1, 0, paperHero);
  gl.disable(gl.BLEND);
}

// ---------- pixel sort (T10): real per-column sorting by brightness, on the CPU
const sortCtx = mk2d(), sortTex = gl.createTexture();
const lum = (c) => 0.3 * (c & 255) + 0.59 * ((c >> 8) & 255) + 0.11 * ((c >> 16) & 255);
function sorted(imgA, imgB, amt, swap) {
  const a = new Uint32Array(imgA.data.buffer), v = new Uint32Array(imgB.data.buffer), out = sortCtx.createImageData(W, H), o = new Uint32Array(out.data.buffer);
  for (let x = 0; x < W; x++) {
    const r = Math.abs(Math.sin((Math.floor(x / 3) + 3) * 91.7) * 4375.5) % 1, n = 0.5 + 0.5 * Math.sin(x / 120) * Math.sin(x / 47 + 1);
    const s = swap * 1.5 - 0.25 > r * 0.45 + n * 0.55 ? v : a, lo = 150 - 148 * amt, L = Math.floor(1400 * Math.pow(amt, 1.6) * (0.35 + r)) + 1;
    let y = 0;
    while (y < H) {
      while (y < H && lum(s[y * W + x]) < lo) { o[y * W + x] = s[y * W + x]; y++; }
      const y0 = y, run = [];
      while (y < H && y - y0 < L && lum(s[y * W + x]) >= lo) run.push(s[y++ * W + x]);
      run.sort((p, q) => lum(q) - lum(p));
      for (let k = 0; k < run.length; k++) o[(y0 + k) * W + x] = run[k];
    }
  }
  return out;
}
const pixels = async (url) => { const b = await bmp(url); sortCtx.drawImage(b, 0, 0); b.close(); return sortCtx.getImageData(0, 0, W, H); };

// ---------- slit-scan: both shots as stacks of frames, so each column can show its own moment
const SLIT = { t0: 51.0, dt: 1 / (FPS * BEAT), n: 24 };
let slitA, slitB;
async function stack(name) {
  const t = gl.createTexture(), T2 = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(T2, t); gl.texStorage3D(T2, 1, gl.SRGB8_ALPHA8, W, H, SLIT.n);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(T2, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(T2, k, gl.CLAMP_TO_EDGE);
  for (let i = 0; i < SLIT.n; i++) { const m = await bmp(`/f/${name}/${pad(srcF(name, SLIT.t0 + i * SLIT.dt))}.jpg`); gl.bindTexture(T2, t); gl.texSubImage3D(T2, 0, 0, 0, i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, m); m.close(); }
  return t;
}

// ---------- the edit: what to draw at a beat. Transition windows in beats; the cut lands inside each.
const T = { lens: [7.15, 8.45], poster: [12.6, 17.2], cut: [27, 30.4], flute: [35.05, 36.95], rings: [43.1, 45], slit: [51.15, 52.85], door: [55.1, 57.1], ink: [63.3, 64.75], sheath: [69.2, 70.95], sort: [75.1, 77] };
let posterQ;
const STATIC = [0, 0];
const TRANS = {
  async lens(b) {
    const S = { A: await shot("banner-day", b), B: await shot("wanted-poster", b) };
    return (t, jit) => { const u = inv(...T.lens, t); full(PR.lens, { ...S, jit, rad: 1500 * Math.pow(u, 2.5) + 60 * ss(u * 5), c: [mix(812, 960, ss(u)), 540], wob: t * 1.3 }); };
  },
  async poster(b) {
    const S = { A: await shot("wanted-poster", b), B: await shot("burnout-side-night", b) }, q = posterQ[srcF("wanted-poster", b) - 1];
    const cw = [0, 1].map((i) => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4), an = Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]);
    return (t, jit) => {
      if (t >= 16) return full(PR.zoomA, { A: S.B, jit, z: 1 + 0.1 * Math.exp(-(t - 16) * 3.6) * (1 - ss((t - 16.6) / 0.6)) });
      const u = inv(12.6, 16, t), s = Math.exp(Math.log(10.6) * Math.pow(u, 2.1)), x = s * 0.1585 * 1.16, f = x < 0.75 ? x : 1 - 0.25 * Math.exp(-(x - 0.75) / 0.25);
      full(PR.poster, { ...S, jit, q0: q[0], q1: q[1], q2: q[2], q3: q[3], cw, cs: [mix(cw[0], 960, ss(u * 1.15)), mix(cw[1], 540, ss(u * 1.15))], s, ang: an * ss(u), sb: Math.max(f, Math.min(1, s * 0.162)), eb: 1 + 0.1 * ss((t - 14.6) / 1.4), live: ss((t - 12.6) / 0.7), win: ss((u - 0.8) / 0.2) });
    };
  },
  async cut(b) {
    const A = await shot("burnout-side-night", b);
    if (b < 28) return (t, jit) => full(PR.slash, { A, jit, l: CUTS, h: CUT_AT.map((c) => inv(c, c + 0.2, t) + Math.min(0.6, Math.max(0, t - c - 0.2) * 1.5)), g: CUT_AT.map((c) => oe((t - c - 0.1) / 0.35)) });
    const B = await shot("front-orbit-day", b);
    return (t, jit) => {
      const k = Math.max(0, (t - 28) / 2.3), m = 0.11 * (1 - Math.exp(-8 * k)) + 0.95 * Math.pow(k, 2.2);
      full(PR.zoomA, { A: B, jit, z: 1 + 0.12 * (1 - oe(k * 1.05)) });
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
      for (const s of SHARDS) {
        const r = (n) => { const v = Math.sin((s.k + 1) * 12.9898 * n) * 43758.5; return (v - Math.floor(v)) * 2 - 1; };
        const dx = s.c[0] - 1000, dy = s.c[1] - 560, L = Math.hypot(dx, dy) || 1;
        let ox = 0, oy = 0;
        CUTS.forEach((l, i) => { ox += l[2] * s.s[i] * 7; oy += l[3] * s.s[i] * 7; });
        mesh(s.p, full01, { A, M: rotM(r(1) * 2.1 * m + (dy / L) * 1.1 * m, r(2) * 2.1 * m - (dx / L) * 1.1 * m, r(4) * 0.9 * m), c: [...s.c, 0], t: [ox + (dx / L) * 1750 * m, oy + (dy / L) * 1500 * m + 500 * k * k, -1500 * m * (0.75 + 0.25 * r(3))], jit, lit: sat(k * 6), l: CUTS, edge: 0.9 });
      }
      gl.disable(gl.DEPTH_TEST);
    };
  },
  async flute(b) {
    const S = { A: await shot("front-orbit-day", b), B: await shot("side-left-day", b) };
    return (t, jit) => { const u = inv(...T.flute, t); full(PR.flute, { ...S, jit, X: mix(-660, 2580, 0.6 * ss(u) + 0.4 * u) }); };
  },
  async rings(b) {
    const S = { A: await shot("side-left-day", b), B: await shot("side-right-day", b) };
    return (t, jit) => full(PR.rings, { ...S, jit, cA: WHEEL_A, cB: WHEEL_B, T: inv(...T.rings, t) });
  },
  async slit() {
    slitA = slitA || (await stack("side-right-day")); slitB = slitB || (await stack("engine-bay"));
    return (t, jit) => full(PR.slit, { AA: slitA, BB: slitB, jit, b: t, t0: SLIT.t0, dt: SLIT.dt, nl: SLIT.n });
  },
  async door(b) {
    const S = { A: await shot("engine-bay", b), B: await shot("door-open", b) };
    return (t, jit) => { const u = inv(...T.door, t), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; full(PR.door, { ...S, jit, phi: 2.12 * e, zb: 1 + 0.12 * (1 - ss(u)) }); };
  },
  async ink(b) {
    const S = { A: await shot("door-open", b), B: await shot("interior-swords", b) };
    return (t, jit) => { const u = inv(...T.ink, t), v = sat(u / 0.74), q = ss(v) * 0.5 + 0.5 * io(v); full(PR.ink, { ...S, jit, a0: A_LEVER, b0: B_LEVER, cu: A_LEVER.map((v, i) => mix(v, B_LEVER[i], q)), q, rr: 2300 * Math.pow(inv(0.16, 1, u), 1.9) }); };
  },
  async sheath(b) {
    const S = { A: await shot("interior-swords", b), B: await shot("cockpit", b) };
    return (t, jit) => { const r = inv(69.2, 69.95, t), o = inv(69.95, 70.95, t); full(PR.unsheathe, { ...S, jit, l: SWORD, hd: mix(-1150, 1500, Math.pow(r, 1.25)), g: ss(r * 8) * (1 - ss(o * 3)), tr: 420 * o * o + 60 * oe(o * 2), op: 26 * oe(o * 3) + 1180 * Math.pow(o, 2.3) }); };
  },
  async sort(b) {
    const u = inv(...T.sort, b), A = await pixels(`/f/cockpit/${pad(srcF("cockpit", b))}.jpg`), B = await pixels("/f/setups/0001.jpg");
    sortCtx.putImageData(sorted(A, B, Math.pow(Math.sin(Math.PI * u), 1.35), inv(0.3, 0.68, u)), 0, 0); upload(sortTex, sortCtx, true);
    return () => full(PR.plain, { A: sortTex, jit: STATIC });
  },
};
const PLAIN = [[8, "banner-day"], [13, "wanted-poster"], [27, "burnout-side-night"], [36, "front-orbit-day"], [43.1, "side-left-day"], [52, "side-right-day"], [55.5, "engine-bay"], [63.5, "door-open"], [69.5, "interior-swords"], [76, "cockpit"]];
async function slices(b) { // eleven slices, one setup each; then they swing off over the night shot
  const O = b >= 105.4 ? await shot("burnout-orbit-night", b) : null, w = W / 11;
  const draw = (t, jit) => {
    if (O) full(PR.zoomA, { A: O, jit, z: 1 + 0.1 * (1 - oe((t - 105.9) / 1.8)) });
    else mesh(rect(0, 0, W, H), full01, { A: setup(11), dim: 0.22, jit });
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    for (let i = 0; i < 11; i++) {
      const two = t > 102.9 + i * 0.07, p = two ? io((t - 103 - i * 0.07) / 0.85) : io((t - 100 - i * 0.11) / 0.85), was = two ? i + 1 : 11, now = two ? ((i + 5) % 11) + 1 : i + 1, x = i * w, k = Math.max(0, (t - 105.9 - Math.abs(i - 5) * 0.085) / 1.25), m = k * k, off = k > 0;
      if (k > 1.2) continue;
      mesh(rect(x, 0, w, H), full01, { A: setup(p > 0.5 ? now : was), M: off ? rotM(-1.9 * m, (i - 5) * 0.12 * m, (i % 2 ? 1 : -1) * 0.25 * m) : rotM(0, (p > 0.5 ? p - 1 : p) * Math.PI, 0), c: [x + w / 2, off ? 0 : H / 2, 0], t: [(i - 5) * 60 * m, (i % 2 ? -1 : 1) * 1500 * m * k, off ? -300 * m : -130 * Math.sin(Math.PI * p)], jit, lit: p < 1 || off ? 1 : 0 });
    }
    gl.disable(gl.DEPTH_TEST);
  };
  return { draw, n: (b > 102.2 && b < 102.9) || (b > 104.7 && b < 105.7) ? 1 : SUB };
}
async function plan(b) {
  for (const k in T) if (b >= T[k][0] && b < T[k][1]) return { draw: await TRANS[k](b), n: k === "sort" ? 1 : SUB, open: k === "lens" ? 0.2 : SHUTTER };
  const p = PLAIN.find(([end]) => b < end);
  if (p) {
    const A = await shot(p[1], b);
    if (p[1] !== "side-left-day") return { draw: () => full(PR.plain, { A, jit: STATIC }), n: 1 };
    const C = await tex(`/m/m_${pad((srcF("side-left-day", b) - 1) / 2, 5)}.png`);
    titleBehind(behind, b); upload(behindTex, behind, true);
    return { draw: () => full(PR.behind, { A, C, T: behindTex, jit: STATIC }), n: 1 };
  }
  if (b < 100) {
    const i = setupAt(b), t0 = SETUPS_AT(i);
    if (i > 1 && b < t0 + 1) return { draw: (t, jit) => full(PR.ripple, { A: setup(i - 1), B: setup(i), jit, t1: TIPS[i - 1], t2: TIP_I, r: -60 + 1500 * Math.pow(sat(t - t0 + 0.02), 1.15) }), n: SUB };
    return { draw: () => full(PR.plain, { A: setup(i), jit: STATIC }), n: 1 };
  }
  if (b < 108) return slices(b);
  const A = await shot("burnout-orbit-night", b);
  if (b < 111.75) return { draw: () => full(PR.plain, { A, jit: STATIC }), n: 1 };
  return { draw: (t, jit) => wall(A, t, jit), n: SUB };
}

// ---------- frame: 36 moments inside an open shutter are averaged in linear light (real motion blur), then encoded to sRGB
const target = (fmt, depth) => {
  const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, W, H);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  if (depth) { const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
  return { t, f };
};
const ACC = target(gl.RGBA32F), ONE = target(gl.RGBA16F, true), FIN = target(gl.RGBA8);
gl.viewport(0, 0, W, H);
const halton = (i, q) => { let f = 1, r = 0; while (i > 0) { f /= q; r += f * (i % q); i = Math.floor(i / q); } return r - 0.5; };
async function frame(n) {
  const b = n / FPS / BEAT, { draw, n: S, open = SHUTTER } = await plan(b), db = 1 / (FPS * BEAT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, ACC.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (let i = 0; i < S; i++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, ONE.f); gl.clearColor(0.004, 0.004, 0.005, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    draw(b + (S > 1 ? ((i + 0.5) / S - 0.5) * open * db : 0), S > 1 ? [halton(i + 1, 2), halton(i + 1, 3)] : STATIC);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ACC.f); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); full(PR.plain, { A: ONE.t, jit: STATIC }); gl.disable(gl.BLEND);
  }
  let on = false;
  ov.reset();
  for (const f of [callouts, pick, endText]) { ov.save(); on = f(ov, b) || on; ov.restore(); }
  if (on) upload(ovTex, ov, false);
  gl.bindFramebuffer(gl.FRAMEBUFFER, FIN.f); full(FINAL, { A: ACC.t, T: on ? ovTex : behindTex, N: S, ov: on ? 1 : 0, fade: 1 });
  const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const e = gl.getError();
  if (e) throw new Error("GL error " + e + " at frame " + n);
  return px;
}

async function woodTexture() {
  const c = mk2d(1024, 1024), rn = random(3);
  c.fillStyle = "#1c1714"; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = `rgba(${rn() > 0.5 ? "70,52,38" : "0,0,0"},${0.12 + rn() * 0.2})`; c.fillRect(0, i * 128, 1024, 128);
    for (let k = 0; k < 160; k++) { c.fillStyle = `rgba(0,0,0,${rn() * 0.12})`; c.fillRect(0, i * 128 + rn() * 128, 1024, 1 + rn() * 2); }
    c.fillStyle = "rgba(0,0,0,.8)"; c.fillRect(0, i * 128, 1024, 5);
  }
  return texture(await createImageBitmap(c.canvas), gl.REPEAT);
}
(async () => {
  try {
    const ff = new FontFace("InterX", "url(/inter.woff2)", { weight: "100 900" }); await ff.load(); document.fonts.add(ff);
    posterQ = await (await fetch("/poster.json")).json();
    for (let i = 1; i <= 11; i++) { const m = await bmp(`/f/setups/${pad(i)}.jpg`); setups.push(texture(m)); m.close(); }
    upload(behindTex, behind, true); paperHero = paper(0.62); paperSmall = paper(0.3); wallTex = await woodTexture();
    for (const n of await (await fetch(`/list?frames=${FRAMES}`)).json()) {
      const r = await fetch(`/out?n=${n}`, { method: "POST", body: await frame(n) });
      if (!r.ok) throw new Error("save failed " + n);
    }
    await fetch("/done", { method: "POST", body: "ok" });
  } catch (e) { await fetch("/done", { method: "POST", body: "ERROR " + (e.stack || e) }); }
})();
