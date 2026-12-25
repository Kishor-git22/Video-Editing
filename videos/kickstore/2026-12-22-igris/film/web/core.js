// IGRIS / KICK STORE films, versions 2-9. One frame in, one frame out: every value is a function of the film beat.
// The engine of the ONE PIECE film (WebGL2, 3D scenes, 16 moments per transition frame at 60 fps averaged in linear light).
// film.html?v=N loads vN.js, which holds that version's edit, scenes and titles.
import { HEAD, F, GRID_V, GRID_F, TILE_V, TILE_F, VOX_V, VOX_F, DUST_V, DUST_F, OUT, CELL, D, SC } from "./fx.js";
const W = 1920, H = 1080, OW = W * SC, OH = H * SC, FPS = 60, P = 0.42858, SUB = 16, SHUTTER = 0.5;
let END = 170; // film length in beats; a version may set its own (export const END)
const VER = Number(new URLSearchParams(location.search).get("v"));
const cv = document.createElement("canvas"); cv.width = OW; cv.height = OH;
const gl = cv.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true });
if (!gl || !gl.getExtension("EXT_color_buffer_float")) throw new Error("WebGL2 with float targets is required");
gl.getExtension("EXT_float_blend");
const aniso = gl.getExtension("EXT_texture_filter_anisotropic");

// ---------- helpers
const sat = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, inv = (a, b, x) => sat((x - a) / (b - a));
const io = (x) => { x = sat(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const oe = (x) => { x = sat(x); return x >= 1 ? 1 : (1 - Math.pow(2, -10 * x)) / (1 - Math.pow(2, -10)); };
const ss = (x) => { x = sat(x); return x * x * (3 - 2 * x); };
const rnd = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const SIMPLE_V = `#version 300 es\nlayout(location=0) in vec2 v;void main(){gl_Position=vec4(v,0,1);}`;
function prog(fs, vs = SIMPLE_V) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) + "\n" + s.slice(0, 300));
    gl.attachShader(p, x);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = { l: gl.getUniformLocation(p, a.name), t: a.type }; }
  return { p, u };
}
function set(Pg, vals) {
  gl.useProgram(Pg.p);
  let unit = 0;
  for (const [k, v] of Object.entries(vals)) {
    const u = Pg.u[k];
    if (!u) continue;
    if (u.t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(u.l, unit++); }
    else if (u.t === gl.FLOAT) Array.isArray(v) ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v);
    else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v);
    else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, v);
    else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, v.flat());
    else if (u.t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.l, false, v);
  }
  gl.activeTexture(gl.TEXTURE0);
}
const PR = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, prog(HEAD + v)]));
const GRID = prog(GRID_F, GRID_V), TILE = prog(TILE_F, TILE_V), VOX = prog(VOX_F, VOX_V), DUST = prog(DUST_F, DUST_V), FINAL = prog(HEAD + OUT);
const fsq = gl.createVertexArray(); gl.bindVertexArray(fsq);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const full = (name, v) => { set(typeof name === "string" ? PR[name] : name, { jit: [0, 0], ...v }); gl.bindVertexArray(fsq); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const none = gl.createVertexArray(), gva = gl.createVertexArray(), qva = gl.createVertexArray(), NG = 40, pts = [];
for (let y = 0; y < NG; y++) for (let x = 0; x < NG; x++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) pts.push((x + a) / NG, (y + b) / NG);
gl.bindVertexArray(gva); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.bindVertexArray(qva); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

// ---------- 4 x 4 matrices, column-major
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const scale = (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const chain = (...m) => m.reduce(mul);
const I4 = move(0, 0, 0);

const DEF = { bp: [0, 0, 0, 0], uvr: [0, 0, 1, 1], kind: 0, zoff: 0, jit: [0, 0], q0: [0, 0], q1: [0, 0], q2: [0, 0], q3: [0, 0], back: [0.05, 0.05, 0.06], edge: [1, 1, 1], add: [0, 0, 0], rad: 0, useM: 0, mg: 0, dim: 1, lit: 0, foil: 0, bord: 0, alpha: 1, bias: 0, refl: 0, spec: 0, text: 0, two: 0, scr: 0, glow: 0 };
const grid = (A, V, rc, o = {}) => { set(GRID, { ...DEF, A, M: A, V, rc, ...o }); gl.bindVertexArray(gva); gl.drawArrays(gl.TRIANGLES, 0, pts.length / 2); };
const depth = (on) => { if (on) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); } else gl.disable(gl.DEPTH_TEST); };
const blend = (on, add) => { if (on) { gl.enable(gl.BLEND); add ? gl.blendFunc(gl.ONE, gl.ONE) : gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND); };
function tiles(o) { // o: A, B, mode, T, cs, cnt, org, edge, gut, jit
  const n = o.mode < 0.5 ? o.cnt[0] * o.cnt[1] : o.cnt[0] * o.cnt[1] * (o.mode > 1.5 ? 2 : 1);
  set(TILE, { org: [960, 540], edge: [1, 1, 1], gut: 0, jit: [0, 0], ...o }); gl.bindVertexArray(qva); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n);
}
function vox(o) { set(VOX, { V: I4, cs: 12, cnt: [160, 90], edge: [0.3, 0.6, 1], jit: [0, 0], ...o }); gl.bindVertexArray(none); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 160 * 90); }
function dust(o) { set(DUST, { TP: o.A, np: 1, ph: [0, 0, 0, 0], jit: [0, 0], ...o }); gl.bindVertexArray(none); gl.drawArrays(gl.POINTS, 0, (W / CELL) * (H / CELL)); }

// ---------- textures
function minify() { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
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
  while (cache.size > 40 / SC ** 2) { const [k, v] = cache.entries().next().value; gl.deleteTexture(v); cache.delete(k); }
  return t;
}
const kept = new Map();
async function still(clip, sec) { const k = clip + sec; if (!kept.has(k)) { const b = await bmp(`/f/${clip}/${pad(frameOf(clip, sec))}.jpg`); kept.set(k, texture(b)); b.close(); } return kept.get(k); }
const pad = (n, k = 4) => String(n).padStart(k, "0");
const mk2d = (w = W, h = H) => new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
function upload(t, c, srgb = true, mips = false) {
  gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (mips) minify(); else for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  return t;
}
const canvasTex = (c, mips = true) => upload(gl.createTexture(), c, true, mips);
const font = (c, px, weight = 800, sp = 0, fam = "InterX") => { c.font = `${weight} ${px}px ${fam}`; c.letterSpacing = `${sp}px`; c.textBaseline = "alphabetic"; };
// positions of the pixels of a word (for particles), as a float texture 1024 wide
function textPoints(draw) {
  const c = mk2d(); draw(c); const d = c.getImageData(0, 0, W, H).data, p = [];
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 140) p.push(x, y);
  const n = p.length / 2, rows = Math.ceil(n / 1024), a = new Float32Array(1024 * rows * 2); a.set(p);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, 1024, rows, 0, gl.RG, gl.FLOAT, a);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  return { t, n };
}

// ---------- shots: [clip, [[beat, source second], ...]] joined by a monotone curve; clips are 60 fps
const FRAMES_IN = { c01: 263, c02: 281, c03: 207, c04: 196, c05: 270, c06: 268, c07: 112, c08: 312, c09: 269, c10: 228, c11: 225, c12: 214, c13: 531, c14: 361, c15: 372, c16: 302, c17: 151, c18: 244 };
export function hermite(k, x) {
  const n = k.length;
  if (x <= k[0][0]) return k[0][1] + (x - k[0][0]) * (k[1][1] - k[0][1]) / (k[1][0] - k[0][0]);
  if (x >= k[n - 1][0]) return k[n - 1][1] + (x - k[n - 1][0]) * (k[n - 1][1] - k[n - 2][1]) / (k[n - 1][0] - k[n - 2][0]);
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]));
  const m = k.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  let i = 0;
  while (x > k[i + 1][0]) i++;
  const h = k[i + 1][0] - k[i][0], t = (x - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * k[i + 1][1] + (t3 - t2) * h * m[i + 1];
}
const frameOf = (clip, sec) => Math.min(FRAMES_IN[clip] - 1, Math.max(0, Math.round(sec * 60)));
let SHOTS;
const srcSec = (name, b) => hermite(SHOTS[name][1], b);
const shot = (name, b) => tex(`/f/${SHOTS[name][0]}/${pad(frameOf(SHOTS[name][0], srcSec(name, b)))}.jpg`);

// ---------- overlay: KICK STORE mark top left (Inter Bold 30 px, x 50, baseline 62, 8.4 px tracking) until the end card
const ov = mk2d(OW, OH), ovTex = gl.createTexture();
function mark(c, b, [from, to]) {
  const a = inv(from, from + 0.5, b) * (1 - inv(to - 0.5, to, b));
  if (a <= 0) return false;
  font(c, 30, 700, 8.4); c.fillStyle = "#fff"; c.shadowColor = "rgba(0,0,0,.9)"; c.shadowBlur = 12 * SC; c.shadowOffsetY = 1.5 * SC; c.globalAlpha = a; c.fillText("KICK STORE", 50, 62);
  return true;
}
// End card on YouTube's element grid: two WATCH NEXT frames on the right, the KICK STORE wordmark on the left. Generic, no handle.
function endCard(c, b, b0, accent = "#f5c518") {
  if (b < b0) return false;
  const q = (k, d = 1.4) => oe((b - b0 - k) / d);
  const fr = (x, y, p) => {
    if (p <= 0) return;
    const per = 2 * (624 + 351);
    c.save(); c.globalAlpha = sat(p * 1.5); c.fillStyle = "rgba(11,10,10,.66)"; c.fillRect(x, y, 624, 351 * p); c.strokeStyle = accent; c.lineWidth = 4; c.setLineDash([per * p, per]); c.strokeRect(x, y, 624, 351); c.restore();
  };
  fr(1194, 137.5, q(0.4)); fr(1194, 562.5, q(0.9));
  c.save(); c.beginPath(); c.rect(1180, 50, 700, 80); c.clip(); c.fillStyle = "#fff"; font(c, 44, 800, 6); c.fillText("WATCH NEXT", 1194, 110 + (1 - q(0.2)) * 80); c.restore();
  c.save(); c.globalAlpha = q(0, 1.8); c.fillStyle = "#fff"; font(c, 96, 900, 10); c.fillText("KICK STORE", 110, 560);
  c.fillStyle = accent; c.fillRect(114, 596, 520 * q(0.5, 1.6), 6); font(c, 30, 700, 9); c.fillStyle = "#b3aca4"; c.fillText("SUBSCRIBE FOR MORE", 114, 660); c.restore();
  return true;
}

// ---------- frame: SUB moments inside an open shutter averaged in linear light, then encoded to sRGB
const target = (fmt, dep) => {
  const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, OW, OH);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, fmt === gl.RGBA32F ? gl.NEAREST : gl.LINEAR); // 32-bit float is not filterable
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  if (dep) { const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, OW, OH); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
  return { t, f };
};
const ACC = target(gl.RGBA32F), ONE = target(gl.RGBA16F, true), MASK = target(gl.RGBA16F, true), SCR = target(gl.RGBA16F, true), FIN = target(gl.RGBA8);
gl.viewport(0, 0, OW, OH);
// draw fn into a side target (cleared to clear), then return to the frame being built
function into(T, fn, clear = [0, 0, 0, 0]) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.clearColor(...clear); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); fn();
  gl.bindFramebuffer(gl.FRAMEBUFFER, ONE.f); return T.t;
}
const halton = (i, q) => { let f = 1, r = 0; while (i > 0) { f /= q; r += f * (i % q); i = Math.floor(i / q); } return r - 0.5; };
let VERSION;
async function frame(n) {
  const b = n / FPS / P, { draw, n: S = 1, open = SHUTTER } = await VERSION.plan(b), db = 1 / (FPS * P);
  gl.bindFramebuffer(gl.FRAMEBUFFER, ACC.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (let i = 0; i < S; i++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, ONE.f); gl.clearColor(0.004, 0.004, 0.005, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    draw(b + (S > 1 ? ((i + 0.5) / S - 0.5) * open * db : 0), S > 1 ? [halton(i + 1, 2) / SC, halton(i + 1, 3) / SC] : [0, 0]);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ACC.f); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); full("plain", { A: ONE.t }); gl.disable(gl.BLEND);
  }
  let on = false;
  ov.reset(); ov.scale(SC, SC);
  for (const f of [(c) => VERSION.overlay(c, b), (c) => mark(c, b, VERSION.MARK)]) { ov.save(); on = f(ov) || on; ov.restore(); }
  if (on) upload(ovTex, ov, false);
  gl.bindFramebuffer(gl.FRAMEBUFFER, FIN.f); full(FINAL, { A: ACC.t, T: ovTex, N: S, ov: on ? 1 : 0 });
  const px = new Uint8Array(OW * OH * 4); gl.readPixels(0, 0, OW, OH, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const e = gl.getError();
  if (e) throw new Error("GL error " + e + " at frame " + n);
  return px;
}

const K = { W, H, SC, P, D, SUB, sat, mix, inv, io, oe, ss, rnd, mul, move, scale, rx, ry, rz, chain, I4, full, grid, tiles, vox, dust, depth, blend, into, MASK, SCR, ONE,
  tex, still, shot, srcSec, frameOf, mk2d, upload, canvasTex, font, textPoints, endCard, texture, bmp, gl };
K.prog = (fs) => prog(HEAD + fs);
K.plain = (name) => async (b) => { const A = await shot(name, b); return { draw: () => full("plain", { A }), n: 1 }; };
(async () => {
  try {
    for (const w of [700, 800, 900]) { const ff = new FontFace("InterX", `url(/inter-${w === 800 ? 900 : w}.woff2)`, { weight: String(w) }); await ff.load(); document.fonts.add(ff); }
    upload(ovTex, ov, false);
    const mod = await import(`./v${VER}.js`);
    SHOTS = mod.SHOTS;
    VERSION = await mod.build(K);
    VERSION.MARK = mod.MARK;
    END = mod.END ?? END;
    const FRAMES = Math.round(END * P * FPS);
    for (const n of await (await fetch(`/list?frames=${FRAMES}`)).json()) {
      const r = await fetch(`/out?n=${n}`, { method: "POST", body: await frame(n) });
      if (!r.ok) throw new Error("save failed " + n);
    }
    await fetch("/done", { method: "POST", body: "ok" });
  } catch (e) { await fetch("/done", { method: "POST", body: "ERROR " + (e.stack || e) }); }
})();
