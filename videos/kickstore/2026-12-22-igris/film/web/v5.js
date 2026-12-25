// IGRIS menu 5 for Kishor (not a film). Kept: menu 2 02, 03, 07, 12, 15, 31; menu 3 01, 07, 10; menu 4 10 (0:55).
// Kishor: no rain or water. Options come from research: webtoon scene-transition craft (zoom by panel size, colour change between
// scenes, lettering across the gutter, borderless panels, outside before inside, cloud-edged panels), held anime frames, and Solo
// Leveling lettering (heavy techno capitals with a blue glow, the System window, a Korean display face). Silent.
// Fonts (SIL OFL, from github.com/google/fonts): Orbitron, Chakra Petch, Black Han Sans, served from WORK/fonts.
// Render: node render.js film 5 <out.mp4>
const P = 0.42858;
// [id, title, join text, len, t0, t1, A, B]
const SPEC = [
  ["01", "PANEL ZOOM STEPS", "0:20 orbit → spoilers", 8, 2.0, 6.0, ["c01", 4.37], ["c14", 0]],
  ["02", "SLANTED ACTION PANELS", "0:20 orbit → spoilers", 8, 2.0, 6.0, ["c01", 4.37], ["c14", 0]],
  ["03", "COLOUR-SHIFT GUTTER", "0:35 door logo → LEDs", 8, 1.8, 4.3, ["c07", 1.85], ["c09", 0.2]],
  ["04", "LETTERING ACROSS THE GUTTER", "0:35 door logo → LEDs", 8, 1.8, 4.3, ["c07", 1.85], ["c09", 0.2]],
  ["05", "BORDERLESS BLEED", "0:47 engine → trunk", 8, 2.0, 6.0, ["c05", 4.4], ["c06", 0.15]],
  ["06", "FRONT / BACK SPLIT", "0:47 engine → trunk", 8, 2.0, 6.0, ["c05", 4.4], ["c06", 0.15]],
  ["07", "OUTSIDE-IN SCROLL", "0:51 trunk → cabin", 8, 2.0, 6.5, ["c06", 4.3], ["c08", 0.3]],
  ["08", "CLOUD-EDGE PANEL", "0:51 trunk → cabin", 8, 2.5, 5.5, ["c06", 4.3], ["c08", 0.3]],
  ["09", "HERO PANEL BORDERS", "effect · hero shots", 8, 0, 8, null, ["c13", 4.0]],
  ["10", "STAT-BAR CAPTIONS", "effect · parts chapter", 8, 0, 8, null, ["c14", 0]],
  ["11", "CHAPTER COLOURS", "effect · paper and gutters", 8, 3, 5.5, null, null],
  ["12", "PANEL HOLD ON HITS", "edit · drift and burnout hits", 8, 0, 8, null, null],
  ["13", "CAPTION FIRST", "edit · before drop 2", 8, 0, 8, null, "fx1"],
  ["14", "TIME BY SPACING", "edit · scroll speed", 8, 0, 8, null, null],
  ["15", "SOLO LEVELING TITLE", "font · Orbitron", 8, 0, 8, null, ["c16", 0.1]],
  ["16", "SYSTEM WINDOW", "font · Chakra Petch", 8, 0, 8, null, ["c16", 0.1]],
  ["17", "MANHWA DISPLAY", "font · Black Han Sans", 8, 0, 8, null, ["c16", 0.1]],
];
let at = 0;
export const ITEMS = SPEC.map(([id, title, join, len, t0, t1, A, B]) => { const s = at; at += len; return { id, title, join, len, t0, t1, A, B, s }; });
export const END = at;
export const MARK = [0, END];
export const MUSIC = { parts: [[0, END]], drops: [] };
export const USE = {};
export const SHOTS = {};
const SWAPS = [0.05, 0.633, 1.45, 2.1, 2.85, 3.5, 4.083, 4.733, 5.4]; // c14 shows nine spoilers: the first, then a swap at each of these seconds
for (const it of ITEMS) {
  const { s, t0, t1, len, A, B } = it;
  const fwdEnd = (c, end) => [c, [[s, end - t1 * P], [s + t1, end]]];
  const fwdStart = (c, st) => [c, [[s + t0, st], [s + len, st + (len - t0) * P]]];
  const span = (c, b0, b1, st) => [c, [[s + b0, st], [s + b1, st + (b1 - b0) * P]]];
  if (Array.isArray(A)) SHOTS[`a${it.id}`] = fwdEnd(A[0], A[1]);
  if (Array.isArray(B)) SHOTS[`b${it.id}`] = fwdStart(B[0], B[1]);
  if (B === "fx1") { SHOTS[`bL${it.id}`] = ["c10", [[s, 1.0], [s + len, 1.0 + len * P]]]; SHOTS[`bR${it.id}`] = ["c11", [[s, 2.95], [s + len, 2.95 - len * P * 0.75]]]; }
  if (it.id === "10") SHOTS.b10 = ["c14", SWAPS.map((sec, i) => [s + i, sec])];
  if (it.id === "07") SHOTS.m07 = span("c09", 0, len, 1.0);
  if (it.id === "11") { SHOTS.x11 = span("c16", 0, 5.5, 0.1); SHOTS.y11 = span("c17", 3, 8, 0.3); }
  if (it.id === "14") { SHOTS.p14 = span("c02", 0, 3, 1.0); SHOTS.q14 = span("c12", 2, 7, 0.3); SHOTS.r14 = span("c08", 4, 8, 0.5); }
}
// 12: a 3-frame hold at the hit on beats 2, 4 and 6 of the burnout, then the clip carries on in time (item beat -> source second)
const HOLD = 3 / 60 / P;
const holdSec = (l) => { for (const k of [2, 4, 6]) if (l >= k && l < k + HOLD) return 2.0 + k * P; return 2.0 + l * P; };
const CX = { c10: [[0.5, 1160], [2.5, 1075], [3.8, 1070]], c11: [[0.2, 1185], [3.4, 990], [3.8, 985]] };
const track = (keys, x) => { if (x <= keys[0][0]) return keys[0].slice(1); for (let i = 0; i < keys.length - 1; i++) if (x <= keys[i + 1][0]) { const [a, ...p] = keys[i], [z, ...q] = keys[i + 1], t = (x - a) / (z - a); return p.map((v, j) => v + (q[j] - v) * t); } return keys[keys.length - 1].slice(1); };
const YELLOW = "#f5c518", INKC = "#0b0a0c", NAVY = "#081030";
const G04 = 220; // paper gutter of item 04, in page pixels
// keyed scroll position: [[u, y], ...] eased between keys
const keyed = (keys, u, io) => { for (let i = 0; i < keys.length - 1; i++) if (u <= keys[i + 1][0]) { const [a, y0] = keys[i], [z, y1] = keys[i + 1]; return y0 + (y1 - y0) * io((u - a) / (z - a)); } return keys[keys.length - 1][1]; };

export async function build(K) {
  const { sat, inv, io, oe, rnd, chain, move, rz, grid, full, into, SCR, shot, srcSec, mk2d } = K;
  for (const [fam, file, w] of [["AnimeH", "local('Kozuka Gothic Pro H'), local('KozGoPro-Heavy')", "900"], ["Orbitron", "url(/fonts/orbitron.ttf)", "400 900"], ["Chakra", "url(/fonts/chakrapetch.ttf)", "600"], ["BlackHan", "url(/fonts/blackhansans.ttf)", "400"]]) {
    const f = new FontFace(fam, file, { weight: w }); await f.load(); document.fonts.add(f);
  }
  const INK = [0.006, 0.005, 0.007], FULL = [-960, -540, 1920, 1080];
  const prog = (s) => K.prog(s);
  const MIR = prog(`void main(){vec2 p=P();o=vec4(tA(vec2(R.x-p.x,p.y)),1);}`);
  const SPLIT = prog(`uniform vec2 oA,oB; uniform float cut,g;
   void main(){vec2 p=P();float d=p.x-cut;vec3 k=d<0.?tA(p+oA):tB(p+oB);float e=abs(d);
    k=mix(vec3(.010,.009,.012),k,smoothstep(g,g+1.5,e));k=mix(vec3(.86,.84,.80),k,smoothstep(g-5.,g-3.5,e));o=vec4(k,1);}`);
  // 02 a slanted gutter rises into the frame; the next shot slams into the lower panel, then the gutter leaves at the top
  const SLANT = prog(`uniform float g,sl,sx,sy,bo;
   void main(){vec2 p=P();float line=g+(p.x-960.)*sl;float d=p.y-line;vec3 paper=vec3(.80,.77,.71)*(.93+.07*fbm(p/6.));
    vec3 k=d<-14.?tA(p):d>14.?tB(p-vec2(sx,sy)):paper;float e=abs(abs(d)-14.);k=mix(k,vec3(.010,.009,.012),smoothstep(5.,3.,e)*bo);o=vec4(k,1);}`);
  // 03, 04 a page scroll: shot A, a gutter (colour c0 at its top to c1 at its bottom), shot B
  const SCROLLG = prog(`uniform float Y,G,bo; uniform vec3 c0,c1;
   void main(){vec2 p=P();float y=p.y+Y;vec3 k;
    if(y<1080.)k=tA(vec2(p.x,y));else if(y<1080.+G)k=mix(c0,c1,smoothstep(0.,1.,(y-1080.)/G))*(.94+.06*fbm(vec2(p.x,y)/6.));else k=tB(vec2(p.x,y-1080.-G));
    float e=min(abs(y-1080.),abs(y-1080.-G));k=mix(vec3(.010,.009,.012),k,mix(1.,smoothstep(7.,9.,e),bo));o=vec4(k,1);}`);
  // 05 two borderless panels bleed into each other through a brushed ink wash that climbs the frame; ya and yb scroll the two
  // shots and stay small enough that the blend never reads past the edge of either picture
  const BLEED = prog(`uniform float L,ya,yb;
   void main(){vec2 p=P();float s=p.y-L+(fbm(vec2(p.x/170.,(p.y+ya)/80.))-.5)*200.;float m=smoothstep(-130.,130.,s);
    vec3 k=mix(tA(vec2(p.x,min(p.y+ya,1079.))),tB(vec2(p.x,max(p.y-yb,0.))),m);float w=exp(-pow(s/105.,2.));
    k*=1.-.75*w*smoothstep(.3,.65,fbm(vec2(p.x/60.,(p.y+ya)/22.)));o=vec4(k,1);}`);
  // 06 engine and trunk as two tall panels; the gutter slides in from the right, holds, then pushes the engine panel out to the left
  const SPLIT2 = prog(`uniform float cut,ea,ob;
   void main(){vec2 p=P();float d=p.x-cut;vec3 k=d<0.?tA(p+vec2(480.*ea+(960.-cut)*step(cut,960.),0.)):tB(p+vec2(ob-(cut-960.)*step(960.,cut),0.));
    float e=abs(d);k=mix(vec3(.010,.009,.012),k,smoothstep(16.,17.5,e));k=mix(vec3(.86,.84,.80),k,smoothstep(11.,12.5,e));o=vec4(k,1);}`);
  // 08 a cloud-edged panel of the cabin opens out of the trunk shot, which darkens from light to dark around it
  const CLOUD = prog(`uniform float u;
   void main(){vec2 p=P();vec2 d=p-vec2(960.,560.);float a=atan(d.y,d.x);float r=length(d);float Rr=io(u)*1500.;
    float edge=Rr*(1.+.07*abs(sin(a*7.+1.3))+.04*abs(sin(a*13.)));float m=smoothstep(edge+2.,edge-2.,r);
    vec3 A=tA(p)*(1.-.55*io(u)*smoothstep(200.,1100.,r));vec3 k=mix(A,tB(p),m);float on=step(.001,u)*(1.-sat((u-.85)*7.)),q=r-edge;k=mix(k,vec3(.86,.84,.80),smoothstep(-2.,0.,q)*smoothstep(26.,24.,q)*on);k=mix(k,vec3(.010,.009,.012),(exp(-abs(q)/3.)+exp(-abs(q-26.)/3.))*on);o=vec4(k,1);}`);
  const mirrored = (A, T = SCR) => into(T, () => full(MIR, { A }));
  const paperTex = (tint) => { const c = mk2d(512, 512); c.fillStyle = tint; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "120,100,70" : "255,255,255"},.05)`; c.fillRect(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, 3 + rnd(i + 0.3) * 60, 2 + rnd(i + 0.4) * 10); } return K.texture(c.canvas, K.gl.REPEAT); };
  const paper = paperTex("#e9e4da"), paperBlue = paperTex("#3b5fb8"), paperViolet = paperTex("#6a3fc4");
  const paperBg = (V, jit, tex = paper, dim = 0.8) => grid(tex, chain(V, move(0, 0, 2)), [-9000, -9000, 18000, 18000], { uvr: [0, 0, 36, 36], jit, dim });
  async function splitPair(b, L, R, kL, kR) { const A = await shot(kL, b), B = await shot(kR, b), sA = srcSec(kL, b), sB = srcSec(kR, b); return { A, B, oA: [track(CX[L], sA)[0] - 480, 0], oB: [track(CX[R], sB)[0] - 1440, 0] }; }
  const drawSplit = (s, jit) => full(SPLIT, { A: s.A, B: s.B, oA: s.oA, oB: s.oB, cut: 960, g: 10, jit });
  const crop = (cx, cy, w, h, zoom) => { const hh = 1 / zoom, ww = (hh * (w / h) * 1080) / 1920; return [cx - ww / 2, cy - hh / 2, ww, hh]; };
  function scroll(A, B, u, jit, tex = paper, gut = 70) {
    const y = io(u) * (1080 + gut), V = move(0, -y, 0);
    paperBg(V, jit, tex); grid(A, V, FULL, { bord: 9, edge: INK, jit }); grid(B, chain(V, move(0, 1080 + gut, 0)), FULL, { bord: 9, edge: INK, jit });
  }

  const D_ = {
    "01": (x) => (t, jit) => {
      const u = x.u(t), sA = 1 - 0.5 * io(inv(0, 0.3, u)), Y = keyed([[0, 0], [0.15, 0], [0.4, 700], [0.62, 1250], [1, 2160]], u, io), V = move(0, -Y, 0), fb = 1 - inv(0.9, 1, u);
      paperBg(V, jit);
      grid(x.A, V, [-960 * sA, -540 * sA, 1920 * sA, 1080 * sA], { bord: 9, edge: INK, jit });
      grid(x.B, V, [-320, 520, 640, 360], { uvr: crop(0.62, 0.62, 640, 360, 3), bord: 8, edge: INK, jit });
      grid(x.B, V, [-550, 940, 1100, 620], { uvr: crop(0.5, 0.55, 1100, 620, 1.7), bord: 8, edge: INK, jit });
      grid(x.B, V, [-960, 1620, 1920, 1080], { bord: 9 * fb, edge: INK, jit });
    },
    "02": (x) => (t, jit) => {
      const u = x.u(t), inP = oe(inv(0, 0.3, u)), outP = io(inv(0.6, 1, u)), g = 1250 - 630 * inP - 1150 * outP;
      full(SLANT, { A: x.A, B: x.B, g, sl: -0.2, sx: 700 * (1 - inP), sy: 260 * (1 - inP), bo: 1 - outP * 0.6, jit });
    },
    "03": (x) => (t, jit) => { const u = x.u(t), G = 300; full(SCROLLG, { A: x.A, B: x.B, Y: io(u) * (1080 + G), G, c0: [0.004, 0.007, 0.03], c1: [0.81, 0.75, 0.62], bo: sat(u * 8) * sat((1 - u) * 8), jit }); },
    "04": (x) => (t, jit) => { const u = x.u(t); full(SCROLLG, { A: x.A, B: x.B, Y: io(u) * (1080 + G04), G: G04, c0: [0.8, 0.77, 0.71], c1: [0.8, 0.77, 0.71], bo: sat(u * 8) * sat((1 - u) * 8), jit }); },
    "05": (x) => (t, jit) => { const M = mirrored(x.B), L = 1330 - 1600 * io(x.u(t)), d = Math.max(0, 850 - L), e = Math.max(0, L - 230); full(BLEED, { A: x.A, B: M, L, ya: (d * d) / (d + 200), yb: (e * e) / (e + 200), jit }); },
    "06": (x) => (t, jit) => {
      const u = x.u(t), inP = io(inv(0, 0.35, u)), outP = io(inv(0.6, 1, u)), cut = 1940 - 980 * inP - 980 * outP, M = mirrored(x.B);
      full(SPLIT2, { A: x.A, B: M, cut, ea: inP, ob: -100 * (1 - outP), jit });
    },
    "07": (x) => (t, jit) => {
      const u = x.u(t), Y = keyed([[0, 0], [0.45, 817], [0.6, 817], [1, 1634]], u, io), V = move(0, -Y, 0), M = mirrored(x.A);
      paperBg(V, jit);
      grid(M, V, FULL, { bord: 9, edge: INK, jit }); grid(x.M, V, [-430, 575, 860, 484], { bord: 8, edge: INK, jit }); grid(x.B, V, [-960, 1094, 1920, 1080], { bord: 9 * (1 - inv(0.9, 1, u)), edge: INK, jit });
    },
    "08": (x) => (t, jit) => { const M = mirrored(x.A); full(CLOUD, { A: M, B: x.B, u: x.u(t), jit }); },
    "09": (x) => (t, jit) => { const l = t - x.s, e = io(inv(0.3, 1.5, l)), V = chain(rz(-0.05 * e), K.scale(1 - 0.14 * e)); paperBg(move(0, 0, 0), jit); grid(x.B, V, FULL, { bord: 12 * e, edge: INK, jit }); },
    "10": (x) => (t, jit) => full("plain", { A: x.B, jit }),
    "11": (x) => (t, jit) => { const u = x.u(t); if (u <= 0) return full("plain", { A: x.X, jit }); if (u >= 1) return full("plain", { A: x.Yt, jit }); scroll(x.X, x.Yt, u, jit, u < 0.5 ? paperBlue : paperViolet, 260); },
    "13": (x) => (t, jit) => drawSplit(x.SB, jit),
    "14": (x) => (t, jit) => { const l = t - x.s; if (l < 2) full("plain", { A: x.Pt, jit }); else if (l < 3) scroll(x.Pt, x.Qt, l - 2, jit); else if (l < 4) full("plain", { A: x.Qt, jit }); else if (l < 7) scroll(x.Qt, x.Rt, (l - 4) / 3, jit); else full("plain", { A: x.Rt, jit }); },
    "15": (x) => (t, jit) => full("plain", { A: x.B, jit }),
    "16": (x) => (t, jit) => full("plain", { A: x.B, jit }),
    "17": (x) => (t, jit) => full("plain", { A: x.B, jit }),
  };

  async function plan(b) {
    const x = ITEMS.find((it) => b >= it.s && b < it.s + it.len) || ITEMS[ITEMS.length - 1], l = b - x.s;
    const ctx = { ...x, u: (t) => inv(x.s + x.t0, x.s + x.t1, t) };
    if (x.id === "12") { const A = await K.tex(`/f/c13/${String(K.frameOf("c13", holdSec(l))).padStart(4, "0")}.jpg`); return { n: 1, draw: (t, jit) => full("plain", { A, jit }) }; }
    if (x.id === "11") { ctx.X = await shot("x11", Math.min(b, x.s + 5.5)); ctx.Yt = await shot("y11", Math.max(b, x.s + 3)); return { n: 12, draw: D_["11"](ctx) }; }
    if (x.id === "14") { ctx.Pt = await shot("p14", Math.min(b, x.s + 3)); ctx.Qt = await shot("q14", Math.min(Math.max(b, x.s + 2), x.s + 7)); ctx.Rt = await shot("r14", Math.max(b, x.s + 4)); return { n: 12, draw: D_["14"](ctx) }; }
    if (Array.isArray(x.A)) ctx.A = await shot(`a${x.id}`, Math.min(b, x.s + x.t1));
    if (Array.isArray(x.B)) ctx.B = await shot(`b${x.id}`, Math.max(b, x.s + x.t0));
    if (x.id === "07") ctx.M = await shot("m07", b);
    if (x.B === "fx1") ctx.SB = await splitPair(b, "c10", "c11", `bL${x.id}`, `bR${x.id}`);
    const u = ctx.u(b), mirB = Array.isArray(x.B) && x.B[0] === "c06", mirA = Array.isArray(x.A) && x.A[0] === "c06", trans = Array.isArray(x.A);
    if (trans && u <= 0) return { n: 1, draw: (t, jit) => full(mirA ? MIR : "plain", { A: ctx.A, jit }) };
    if (trans && u >= 1) return { n: 1, draw: (t, jit) => full(mirB ? MIR : "plain", { A: ctx.B, jit }) };
    return { n: trans ? 12 : x.id === "09" ? 4 : 1, draw: D_[x.id](ctx) };
  }

  // ---------- overlay: item label (v7 comic style), the lettering of 04, the captions of 10 and 13, the speed labels of 14, the three fonts
  const afont = (c, px, sp = 0, fam = "AnimeH", wt = 900) => { c.font = `${wt} ${px}px ${fam}`; c.letterSpacing = `${sp}px`; c.textBaseline = "alphabetic"; };
  const tw = (c, text, px, sp = 0, fam, wt) => { afont(c, px, sp, fam, wt); return c.measureText(text).width; };
  function ink(c, text, x, y, px, { fill = "#fff", out = INKC, ow = px * 0.16, sp = 0, align = "left", shear = -0.16 } = {}) { c.save(); c.translate(x, y); c.transform(1, 0, shear, 1, 0, 0); afont(c, px, sp); c.textAlign = align; c.lineJoin = "round"; if (ow) { c.lineWidth = ow; c.strokeStyle = out; c.strokeText(text, 0, 0); } c.fillStyle = fill; c.fillText(text, 0, 0); c.restore(); }
  function slab(c, x, y, w, h, fill, { sk = 14, line = 5, shadow = 9, stroke = INKC } = {}) { const path = () => { c.beginPath(); c.moveTo(x + sk, y); c.lineTo(x + w + sk, y); c.lineTo(x + w - sk, y + h); c.lineTo(x - sk, y + h); c.closePath(); }; if (shadow) { c.save(); c.translate(shadow, shadow); path(); c.fillStyle = INKC; c.fill(); c.restore(); } path(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); } }
  // 15: heavy techno capitals, white, navy outline, blue glow
  function soloTitle(c, text, x, y, px, a, sp = 6) {
    if (a <= 0) return;
    c.save(); c.globalAlpha = a; afont(c, px, sp, "Orbitron", 900); c.lineJoin = "round";
    c.shadowColor = "rgba(70,150,255,.95)"; c.shadowBlur = px * 0.35; c.lineWidth = px * 0.12; c.strokeStyle = "#0a1a4a"; c.strokeText(text, x, y);
    c.shadowBlur = px * 0.15; c.fillStyle = "#ffffff"; c.fillText(text, x, y); c.shadowBlur = 0; c.lineWidth = Math.max(1.5, px * 0.018); c.strokeStyle = "#9fd0ff"; c.strokeText(text, x, y); c.restore();
  }
  // 16: the System window: black glass, glowing blue frame with corner brackets, a notification header
  function sysWindow(c, x, y, w, h, a) {
    if (a <= 0) return;
    const hh = h * oe(a);
    c.save(); c.globalAlpha = sat(a * 1.4); c.fillStyle = "rgba(4,9,22,.80)"; c.fillRect(x, y, w, hh);
    c.shadowColor = "rgba(80,170,255,.9)"; c.shadowBlur = 18; c.strokeStyle = "#6cc0ff"; c.lineWidth = 2.5; c.strokeRect(x, y, w, hh);
    c.lineWidth = 6; const L = 34; [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + hh, 1, -1], [x + w, y + hh, -1, -1]].forEach(([px, py, sx, sy]) => { c.beginPath(); c.moveTo(px + sx * L, py); c.lineTo(px, py); c.lineTo(px, py + sy * L); c.stroke(); });
    c.restore();
  }
  function sysText(c, text, x, y, px, a, col = "#eaf6ff") { if (a <= 0) return; c.save(); c.globalAlpha = a; afont(c, px, px * 0.06, "Chakra", 600); c.shadowColor = "rgba(90,180,255,.8)"; c.shadowBlur = px * 0.25; c.fillStyle = col; c.fillText(text, x, y); c.restore(); }
  // 17: Korean display face, slanted, white with an ink outline and a violet-blue drop block
  function manhwa(c, text, x, y, px, a, sp = 2) {
    if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.translate(x, y); c.transform(1, 0, -0.14, 1, 0, 0); afont(c, px, sp, "BlackHan", 400); c.lineJoin = "round";
    c.save(); c.translate(px * 0.07, px * 0.07); c.lineWidth = px * 0.24; c.strokeStyle = "#5a2fd6"; c.strokeText(text, 0, 0); c.fillStyle = "#5a2fd6"; c.fillText(text, 0, 0); c.restore();
    c.lineWidth = px * 0.2; c.strokeStyle = INKC; c.strokeText(text, 0, 0); c.fillStyle = "#ffffff"; c.fillText(text, 0, 0); c.restore();
  }
  const note = (c, text, fill, color) => { const w = tw(c, text, 34, 2) + 60; slab(c, 90, 960, w, 58, fill, { sk: 12, line: 0, shadow: 0 }); ink(c, text, 120, 1002, 34, { fill: color, ow: 0, sp: 2 }); };
  function overlay(c, b) {
    const x = ITEMS.find((it) => b >= it.s && b < it.s + it.len) || ITEMS[ITEMS.length - 1], l = b - x.s, u = inv(x.t0, x.t1, l);
    const lab = `${x.id} · ${x.title}`, w = tw(c, lab, 34, 2) + 60, X = 1880 - w;
    slab(c, X, 34, w, 58, YELLOW, { sk: 12, line: 5, shadow: 8 }); ink(c, lab, X + 30, 76, 34, { fill: INKC, ow: 0, sp: 2 });
    const jw = tw(c, x.join, 26, 2) + 40; slab(c, 1880 - jw, 104, jw, 42, INKC, { sk: 10, line: 0, shadow: 0 }); ink(c, x.join, 1880 - jw + 20, 135, 26, { fill: "#fff", ow: 0, sp: 2 });
    if (x.id === "04" && u > 0 && u < 1) {
      // 반짝! (sparkle) sits on the page across the gutter: from the bottom of the door-logo panel into the top of the LED panel
      const Y = io(u) * (1080 + G04), pop = oe(inv(0.02, 0.22, u)), sy = 1080 + G04 / 2 + 95 - Y;
      c.save(); c.translate(960, sy); c.rotate(-0.08); c.scale(1.5 - 0.5 * pop, 1.5 - 0.5 * pop); c.globalAlpha = sat(pop * 2) * (1 - inv(0.85, 1, u));
      afont(c, 300, 34, "BlackHan", 400); c.textAlign = "center"; c.lineJoin = "round"; c.shadowColor = "rgba(90,170,255,1)"; c.shadowBlur = 40;
      c.lineWidth = 34; c.strokeStyle = INKC; c.strokeText("반짝!", 0, 0); c.shadowBlur = 0; c.lineWidth = 12; c.strokeStyle = "#ffffff"; c.strokeText("반짝!", 0, 0); c.fillStyle = "#cfe6ff"; c.fillText("반짝!", 0, 0); c.restore();
    }
    if (x.id === "10") {
      const n = Math.min(9, 1 + Math.floor(l + 0.001)), a = oe(inv(0.2, 0.8, l)), fill = n / 9;
      sysWindow(c, 110, 820, 720, 170, a);
      sysText(c, "SPOILER", 150, 880, 44, a); sysText(c, `${n} / 9 TYPES`, 470, 880, 40, a, "#9fd6ff");
      c.save(); c.globalAlpha = a; c.fillStyle = "rgba(120,190,255,.18)"; c.fillRect(150, 925, 640, 22); c.shadowColor = "rgba(90,180,255,.9)"; c.shadowBlur = 14; c.fillStyle = "#6cc0ff"; c.fillRect(150, 925, 640 * fill, 22); c.restore();
    }
    if (x.id === "12") { const hold = [2, 4, 6].some((k) => l >= k && l < k + 0.6); note(c, hold ? "HOLD · 3 FRAMES" : "PLAY", hold ? YELLOW : INKC, hold ? INKC : "#fff"); }
    if (x.id === "13") {
      const s = srcSec(`bL${x.id}`, b);
      if (s >= 1.98 && s < 2.2) { c.save(); c.fillStyle = "#05070d"; c.fillRect(0, 0, 1920, 1080); c.restore(); afont(c, 96, 6, "Orbitron", 900); const tw2 = c.measureText("HEADLIGHT ANIMATION").width; soloTitle(c, "HEADLIGHT ANIMATION", 960 - tw2 / 2, 580, 96, 1); slab(c, 1880 - jw, 104, jw, 42, INKC, { sk: 10, line: 0, shadow: 0 }); slab(c, X, 34, w, 58, YELLOW, { sk: 12, line: 5, shadow: 8 }); ink(c, lab, X + 30, 76, 34, { fill: INKC, ow: 0, sp: 2 }); ink(c, x.join, 1880 - jw + 20, 135, 26, { fill: "#fff", ow: 0, sp: 2 }); }
    }
    if (x.id === "14") { const fast = l >= 2 && l < 3, slow = l >= 4 && l < 7; if (fast || slow) note(c, fast ? "FAST SCROLL · 1 BEAT" : "SLOW SCROLL · 3 BEATS", INKC, "#fff"); }
    if (["15", "16", "17"].includes(x.id)) {
      const a1 = oe(inv(0.3, 1.0, l)), a2 = oe(inv(1.0, 1.7, l)), a3 = oe(inv(1.5, 2.2, l));
      if (x.id === "15") { soloTitle(c, "IGRIS", 110, 330, 200, a1, 18); soloTitle(c, "HEADLIGHT ANIMATION", 116, 450, 56, a2, 4); soloTitle(c, "WHEEL + INTERIOR COLOUR", 116, 530, 42, a3, 3); }
      if (x.id === "16") { sysWindow(c, 100, 180, 900, 400, a1); sysText(c, "[ ! ]  NOTIFICATION", 140, 236, 30, a1, "#9fd6ff"); sysText(c, "IGRIS", 140, 380, 130, a1); sysText(c, "HEADLIGHT ANIMATION", 140, 460, 50, a2); sysText(c, "WHEEL + INTERIOR COLOUR", 140, 530, 40, a3, "#9fd6ff"); }
      if (x.id === "17") { manhwa(c, "IGRIS", 130, 330, 210, a1, 6); manhwa(c, "HEADLIGHT ANIMATION", 130, 450, 62, a2); manhwa(c, "WHEEL + INTERIOR COLOUR", 130, 530, 46, a3); }
    }
    return true;
  }
  return { plan, overlay };
}
