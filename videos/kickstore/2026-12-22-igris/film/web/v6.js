// IGRIS menu 2 for Kishor (not a film): transitions, effects and end screens in the v7 WEBTOON style, each built for the
// pair of clips it joins in the v7 edit (positions, directions and objects measured on those frames). Silent.
// Render: node render.js film 6 <out.mp4>
const P = 0.42858;
// [id, title, join text, len, t0, t1, A, B]; A/B: [clip, second] (A: its last second; B: its first second), "s1" / "s2" split pairs, null
const SPEC = [
  ["O1", "INK TO COLOUR", "Opening → burnout", 10, 0, 8, null, ["c13", 0.3]],
  ["O2", "WEBTOON SCROLL", "Opening → burnout", 10, 0, 7.5, null, ["c13", 0.3]],
  ["1A", "SMOKE SWALLOW", "0:08 burnout → side reveal", 8, 2.5, 5.5, ["c13", 6.86], ["c02", 0]],
  ["1B", "PANEL SLAM", "0:08 burnout → side reveal", 8, 2.5, 5.5, ["c13", 6.86], ["c02", 0]],
  ["2A", "BURST ON THE CAR", "0:13 side → drift", 8, 2.5, 5.5, ["c02", 4.67], ["c12", 0]],
  ["2B", "PANELS FALL (v7)", "0:13 side → drift", 8, 2.5, 5.5, ["c02", 4.67], ["c12", 0]],
  ["3A", "SPEED LINES", "0:16 drift → orbit", 8, 2.5, 5.5, ["c12", 3.55], ["c01", 0]],
  ["3B", "SCROLL BLINDS (v7)", "0:16 drift → orbit", 8, 2.5, 5.5, ["c12", 3.55], ["c01", 0]],
  ["4A", "CLOSE-UP PANEL", "0:20 orbit → spoilers", 8, 2.5, 5.5, ["c01", 4.37], ["c14", 0]],
  ["4B", "SHATTER (v7)", "0:20 orbit → spoilers", 8, 2.5, 5.5, ["c01", 4.37], ["c14", 0]],
  ["5A", "INK NEGATIVE", "0:32 day → night", 8, 2.5, 5.5, ["c18", 3.7], ["c07", 0]],
  ["5B", "SHADOW PARTICLES (v7)", "0:32 day → night", 8, 2.5, 5.5, ["c18", 3.7], ["c07", 0]],
  ["6A", "DOOR-LINE PANELS", "0:35 door logo → LEDs", 8, 2.5, 5.5, ["c07", 1.85], ["c09", 0.2]],
  ["6B", "INK BRUSH", "0:35 door logo → LEDs", 8, 2.5, 5.5, ["c07", 1.85], ["c09", 0.2]],
  ["7A", "PANELS DROP IN (v7)", "0:38 LEDs → headlights", 8, 2.5, 5.5, ["c09", 3.7], "s1"],
  ["7B", "GUTTER SLICE", "0:38 LEDs → headlights", 8, 2.5, 5.5, ["c09", 3.7], "s1"],
  ["8A", "PANEL TURN", "0:41 headlights → roof", 8, 2.5, 5.5, "s1", "s2"],
  ["8B", "HEXAGON FLIP (v7)", "0:41 headlights → roof", 8, 2.5, 5.5, "s1", "s2"],
  ["9A", "HOOD LIFT", "0:44 roof → engine", 8, 2.5, 5.5, "s2", ["c05", 0.2]],
  ["9B", "SCREENTONE BLOCKS (v7)", "0:44 roof → engine", 8, 2.5, 5.5, "s2", ["c05", 0.2]],
  ["10A", "TRUNK LID CLOSES", "0:47 engine → trunk", 8, 2.5, 5.5, ["c05", 4.4], ["c06", 0.15]],
  ["10B", "INK BLEED (v7)", "0:47 engine → trunk", 8, 2.5, 5.5, ["c05", 4.4], ["c06", 0.15]],
  ["11A", "INTO THE TRUNK", "0:51 trunk → cabin", 8, 2.5, 5.5, ["c06", 4.3], ["c08", 0.3]],
  ["11B", "DUNGEON GATE (v7)", "0:51 trunk → cabin", 8, 2.5, 5.5, ["c06", 4.3], ["c08", 0.3]],
  ["12A", "SOUND-EFFECT LETTERS (v7)", "0:55 cabin → burnout", 8, 2.5, 5.5, ["c08", 5.1], ["c13", 6.88]],
  ["12B", "IMPACT FRAMES", "0:55 cabin → burnout", 8, 2.5, 5.5, ["c08", 5.1], ["c13", 6.88]],
  ["FX1", "IMPACT ON THE HEADLIGHTS", "effect · drop 2", 8, 2.2, 3.6, null, "fx1"],
  ["FX2", "MANGA FLASH ON EACH SWAP", "effect · parts chapter", 8, 0, 8, null, ["c14", 0]],
  ["FX3", "SPEED LINES + 끼이익!", "effect · title burnout", 8, 0, 8, null, ["c13", 1.6]],
  ["E1", "END · PANEL WALL", "end screen", 20, 0, 20, null, ["c13", 6.88]],
  ["E2", "END · WEBTOON PAGE", "end screen", 20, 0, 20, null, ["c13", 6.88]],
  ["E3", "END · INK SPLASH", "end screen", 20, 0, 20, null, ["c13", 6.88]],
];
let at = 0;
export const ITEMS = SPEC.map(([id, title, join, len, t0, t1, A, B]) => { const s = at; at += len; return { id, title, join, len, t0, t1, A, B, s }; });
export const END = at;
export const MARK = [0, END];
export const MUSIC = { parts: [[0, END]], drops: [] };
export const USE = {};
export const SHOTS = {};
for (const it of ITEMS) {
  const { s, t0, t1, len, A, B } = it;
  const fwdEnd = (c, end) => [c, [[s, end - t1 * P], [s + t1, end]]];
  const fwdStart = (c, st) => [c, [[s + t0, st], [s + len, st + (len - t0) * P]]];
  if (Array.isArray(A)) SHOTS[`a${it.id}`] = fwdEnd(A[0], A[1]);
  if (Array.isArray(B)) SHOTS[`b${it.id}`] = fwdStart(B[0], B[1]);
  if (A === "s1") { SHOTS[`aL${it.id}`] = fwdEnd("c10", 3.75); SHOTS[`aR${it.id}`] = ["c11", [[s, t1 * P], [s + t1, 0]]]; }
  if (A === "s2") { SHOTS[`aL${it.id}`] = fwdEnd("c03", 3.22); SHOTS[`aR${it.id}`] = fwdEnd("c04", 3.22); }
  if (B === "s1") { SHOTS[`bL${it.id}`] = fwdStart("c10", 0.4); SHOTS[`bR${it.id}`] = ["c11", [[s + t0, 3.72], [s + len, 3.72 - (len - t0) * P]]]; }
  if (B === "s2") { SHOTS[`bL${it.id}`] = fwdStart("c03", 0.05); SHOTS[`bR${it.id}`] = fwdStart("c04", 0.05); }
  if (B === "fx1") { SHOTS[`bL${it.id}`] = ["c10", [[s, 1.0], [s + len, 1.0 + len * P]]]; SHOTS[`bR${it.id}`] = ["c11", [[s, 3.0], [s + len, 3.0 - len * P * 0.75]]]; }
}
const CX = { c10: [[0.5, 1160], [2.5, 1075], [3.8, 1070]], c11: [[0.2, 1185], [3.4, 990], [3.8, 985]], c03: [[0.1, 870], [1.6, 920], [3.2, 960]], c04: [[0.1, 600], [1.6, 980], [3.2, 900]] };
const track = (keys, x) => { if (x <= keys[0][0]) return keys[0].slice(1); for (let i = 0; i < keys.length - 1; i++) if (x <= keys[i + 1][0]) { const [a, ...p] = keys[i], [z, ...q] = keys[i + 1], t = (x - a) / (z - a); return p.map((v, j) => v + (q[j] - v) * t); } return keys[keys.length - 1].slice(1); };
const YELLOW = "#f5c518", RED = "#d0102a", INKC = "#0b0a0c", KR = '"Malgun Gothic"';

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, rnd, chain, move, rx, ry, rz, scale, grid, full, tiles, vox, dust, depth, blend, into, MASK, SCR, shot, still, srcSec, mk2d, canvasTex, D, gl, I4 } = K;
  const AF = new FontFace("AnimeH", "local('Kozuka Gothic Pro H'), local('KozGoPro-Heavy')", { weight: "900" });
  await AF.load(); document.fonts.add(AF);
  const INK = [0.006, 0.005, 0.007], FULL = [-960, -540, 1920, 1080];
  const prog = (s) => K.prog(s);
  const MIR = prog(`void main(){vec2 p=P();o=vec4(tA(vec2(R.x-p.x,p.y)),1);}`);
  const SPLIT = prog(`uniform vec2 oA,oB; uniform float cut,g;
   void main(){vec2 p=P();float d=p.x-cut;vec3 k=d<0.?tA(p+oA):tB(p+oB);float e=abs(d);
    k=mix(vec3(.010,.009,.012),k,smoothstep(g,g+1.5,e));k=mix(vec3(.86,.84,.80),k,smoothstep(g-5.,g-3.5,e));o=vec4(k,1);}`);
  const INKCOL = prog(`uniform float d,f; uniform vec2 c;
   void main(){vec2 p=P();vec3 col=tA(p),mg=tB(p);float sw=d*2600.-(p.x+(fbm(p/60.)-.5)*300.+(1080.-p.y)*.25);
    vec3 k=mix(vec3(.012,.011,.014),mg,smoothstep(0.,70.,sw));float r=length((p-c)*vec2(1.,1.2));float e=f*2500.*(.8+.4*fbm(p/150.))-r;
    k=mix(k,col,smoothstep(-10.,30.,e));k=mix(k,vec3(.01),exp(-abs(e-6.)/14.)*(1.-f)*.8*step(.001,f));o=vec4(k,1);}`);
  const SMOKE = prog(`uniform float u,t;
   float tone(vec2 p,float g){vec2 q=mat2(.7071,.7071,-.7071,.7071)*p/10.;float r=sqrt(max(1.-g,0.))*.7;return 1.-smoothstep(r-.08,r+.08,length(fract(q)-.5));}
   void main(){vec2 p=P();vec3 a=tA(p),b=tB(p);float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b));float sm=lum(a)*(1.-sat((mx-mn)*3.));
    float n=fbm(p/220.+vec2(t*.3,-t*.5));float cov=smoothstep(0.,.15,sm*1.4+n*.6-mix(1.7,-.6,pow(sat(u/.47),1.6)));
    float clr=smoothstep(0.,.2,length((p-vec2(960.,560.))/vec2(1200.,800.))+n*.4-mix(-.4,1.6,io(sat((u-.5)/.5))));
    float m=u<.5?cov:clr;vec3 smk=mix(vec3(.84,.82,.78),vec3(.05),tone(p,.5+.35*n)*.6);o=vec4(mix(u<.5?a:b,smk,m),1);}`);
  const BURST = prog(`uniform vec2 c,off; uniform float rad0,n;
   void main(){vec2 p=P();vec2 d=p-c;float a=atan(d.y,d.x);float sp=abs(fract(a*n/6.2832)-.5)*2.;float e=rad0*(.74+.36*sp)-length(d);
    vec3 k=e>0.?tB(p-off):tA(p);k=mix(k,vec3(.95,.94,.90),step(-20.,e)*step(e,-9.));k=mix(k,vec3(.01),step(-9.,e)*step(e,0.));o=vec4(k,1);}`);
  const WHIP = prog(`uniform float u;
   void main(){vec2 p=P();float s=sin(3.14159*u);float sh=u<.5?800.*io(sat(u/.5)):-800.*(1.-io(sat((u-.5)/.5)));vec3 acc=vec3(0.);
    for(int i=0;i<12;i++){vec2 q=p-vec2(sh+(float(i)/11.-.5)*s*600.,0.);acc+=u<.5?tA(q):tB(q);}acc/=12.;
    float ln=step(.6,fbm(vec2(p.x/1700.-u*5.,p.y/4.5)))*smoothstep(.15,.7,s);
    vec3 k=mix(acc,vec3(.86,.84,.80),smoothstep(.5,1.,s)*.9);k=mix(k,vec3(.01),ln*.92);o=vec4(k,1);}`);
  const NEG = prog(`uniform float k1,inv1;
   void main(){vec2 p=P();vec3 x=mix(tA(p),tB(p),k1);x=mix(x,vec3(.88,.92,1.)-x*vec3(.95,.92,.86),inv1);o=vec4(x,1);}`);
  const DIAG = prog(`uniform float d; uniform vec2 nn,par;
   void main(){vec2 p=P();float s=dot(p-vec2(960.,540.),nn)-d;vec3 k=s>0.?tB(p-par):tA(p+par);float e=abs(s);
    k=mix(vec3(.01),k,smoothstep(12.,13.5,e));k=mix(vec3(.92,.90,.86),k,smoothstep(7.,8.5,e));o=vec4(k,1);}`);
  const BRUSH = prog(`uniform float u;
   void main(){vec2 p=P();float path=mix(-700.,2900.,io(u))-(p.y-540.)*.4;float br=(fbm(vec2(p.y/9.,1.7))-.5)*260.+(fbm(vec2(p.y/40.,4.))-.5)*220.;
    float e=path+br-p.x;float band=smoothstep(0.,40.,e)*(1.-smoothstep(300.,560.,e+br*.5));float dry=step(.5,fbm(vec2(p.x/280.,p.y/3.5)));
    vec3 k=mix(tA(p),tB(p),smoothstep(330.,460.,e));k=mix(k,vec3(.012,.011,.014),band*mix(1.,.55,dry*(1.-smoothstep(0.,220.,e))));o=vec4(k,1);}`);
  const DIVE = prog(`uniform vec2 c; uniform float z,dk;
   void main(){vec2 p=P();vec2 d=p-c;vec3 k=tA(d/z+c);float v=length(d)/1200.;k*=(1.-dk)*(1.-dk*.6*v);o=vec4(k,1);}`);
  const SPLASH = prog(`uniform float u; uniform vec2 c;
   void main(){vec2 p=P();float n=fbm(p/140.)*.6+fbm(p/38.)*.25;float r=length((p-c)/vec2(1.,.85));float e=r-(mix(2200.,700.,io(u))*(.85+n*.45));
    float drops=step(.93,h2(floor(p/26.)))*step(length(fract(p/26.)-.5),.32)*smoothstep(-300.,-40.,e);
    float m=max(smoothstep(-8.,8.,e),drops);o=vec4(mix(tA(p),vec3(.012,.011,.014),m),1);}`);
  const mirrored = (A, T = SCR) => into(T, () => full(MIR, { A }));
  const manga = (A, T, amt = 1) => into(T, () => grid(A, I4, FULL, { mg: amt }));
  const white = (() => { const c = mk2d(16, 16); c.fillStyle = "#ece9e2"; c.fillRect(0, 0, 16, 16); return canvasTex(c, false); })();
  const paper = (() => { const c = mk2d(512, 512); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "120,100,70" : "255,255,255"},.05)`; c.fillRect(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, 3 + rnd(i + 0.3) * 60, 2 + rnd(i + 0.4) * 10); } return K.texture(c.canvas, gl.REPEAT); })();
  const paperBg = (V, jit, dim = 0.8) => grid(paper, chain(V, move(0, 0, 2)), [-9000, -9000, 18000, 18000], { uvr: [0, 0, 36, 36], jit, dim });
  async function splitPair(b, L, R, kL, kR) {
    const A = await shot(kL, b), B = await shot(kR, b), sA = srcSec(kL, b), sB = srcSec(kR, b);
    return { A, B, oA: [track(CX[L], sA)[0] - 480, 0], oB: [track(CX[R], sB)[0] - 1440, 0] };
  }
  const drawSplit = (s, jit) => full(SPLIT, { A: s.A, B: s.B, oA: s.oA, oB: s.oB, cut: 960, g: 10, jit });
  // sound-effect letters (v7)
  function letterArt(word, px) {
    const lettersArt = mk2d(1920, 1080), fillArt = mk2d(1920, 1080);
    for (const [c, fillOnly] of [[lettersArt, false], [fillArt, true]]) {
      c.save(); c.translate(960, 720); c.rotate(-0.07); c.font = `700 ${px}px ${KR}`; c.textAlign = "center"; c.lineJoin = "round";
      if (!fillOnly) { c.lineWidth = 60; c.strokeStyle = INKC; c.strokeText(word, 0, 0); c.lineWidth = 34; c.strokeStyle = "#fff"; c.strokeText(word, 0, 0); }
      c.fillStyle = "#fff"; c.fillText(word, 0, 0); c.restore();
    }
    const d = fillArt.getImageData(0, 0, 1920, 1080).data, inside = (x, y) => x >= 0 && y >= 0 && x < 1920 && y < 1080 && d[(y * 1920 + x) * 4 + 3] > 200;
    let best = [960, 540], bestR = 0;
    for (let y = 200; y < 1000; y += 8) for (let x = 200; x < 1720; x += 8) { if (!inside(x, y)) continue; let r = 4; while (r < 200 && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => inside(Math.round(x + Math.cos(k * 0.785) * r), Math.round(y + Math.sin(k * 0.785) * r)))) r += 4; if (r > bestR) { bestR = r; best = [x, y]; } }
    return { letters: canvasTex(lettersArt), fillM: canvasTex(fillArt), target: best };
  }
  const roar = letterArt("부앙!", 560);
  const sfxPanel = (h, word) => { const c = mk2d(1920, h); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 1920, h); c.strokeStyle = "rgba(10,10,12,.85)"; for (let i = 0; i < 160; i++) { const a = rnd(i) * 6.283, r0 = 260 + rnd(i + 0.3) * 260; c.lineWidth = 1 + rnd(i + 0.6) * 5; c.beginPath(); c.moveTo(960 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0 * 0.6); c.lineTo(960 + Math.cos(a) * 1500, h / 2 + Math.sin(a) * 1000); c.stroke(); } c.save(); c.translate(960, h / 2 + h * 0.18); c.rotate(-0.08); c.font = `700 ${Math.round(h * 0.55)}px ${KR}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = h * 0.09; c.strokeStyle = "#fff"; c.strokeText(word, 0, 0); c.lineWidth = h * 0.035; c.strokeStyle = INKC; c.strokeText(word, 0, 0); c.fillStyle = INKC; c.fillText(word, 0, 0); c.restore(); return canvasTex(c); };
  const vroom = sfxPanel(1080, "부우웅"), op1 = await still("c13", 7.6);
  // end-screen stills (other shots) and the freeze
  const WALLS = await Promise.all([["c01", 2], ["c02", 2.5], ["c05", 2], ["c09", 1], ["c10", 2.6], ["c14", 3], ["c16", 2], ["c18", 2], ["c03", 1.5], ["c06", 2], ["c08", 3], ["c12", 1.5]].map(([c, s]) => still(c, s)));
  const FREEZE_L = 3.0;

  // ---------- each item draws with u (0-1 across its transition), the item's local beat l and the frame's beat t
  const D_ = {
    O1: (x) => (t, jit) => { const l = t - x.s, mg = manga(x.B, SCR); full(INKCOL, { A: x.B, B: mg, d: inv(0, 5, l), f: inv(5, 8, l), c: [700, 560], jit }); },
    O2: (x) => (t, jit) => {
      const l = t - x.s, gut = 70, panels = [[vroom, 0], [op1, 1080 + gut], [x.B, 2 * (1080 + gut)]], y = mix(0, 2 * (1080 + gut), io(inv(0, 7.5, l)));
      const V = move(0, -y, 0); depth(false); paperBg(V, jit);
      panels.forEach(([T, py], i) => grid(T, V, [-960, py - 540, 1920, 1080], { mg: i === 1 ? 1 : i === 2 ? 1 - ss((l - 6.4) / 1.1) : 0, bord: 9, edge: INK, jit }));
    },
    "1A": (x) => (t, jit) => full(SMOKE, { A: x.A, B: x.B, u: x.u(t), t: t * P, jit }),
    "1B": (x) => (t, jit) => {
      const u = x.u(t), dx = 1500 * (1 - oe(u / 0.4)), L = mix(0, -1000, io(inv(0.62, 1, u)));
      const q = [[900 + dx + L, -10], [1940 + dx, -10], [1940 + dx, 1090], [560 + dx + L, 1090]], g = 16, qg = [[q[0][0] - g, -10], [q[1][0], -10], [q[2][0], 1090], [q[3][0] - g, 1090]];
      full("plain", { A: x.A, jit });
      grid(white, I4, [0, 0, 1920, 1080], { kind: 3, q0: qg[0], q1: qg[1], q2: qg[2], q3: qg[3], jit });
      grid(x.B, I4, [0, 0, 1920, 1080], { kind: 3, q0: q[0], q1: q[1], q2: q[2], q3: q[3], scr: 1, jit });
    },
    "2A": (x) => (t, jit) => { const u = x.u(t), e = io(u); full(BURST, { A: x.A, B: x.B, c: [960, 560], off: [220 * (1 - e), -25 * (1 - e)], rad0: 30 + 2300 * Math.pow(u, 1.6), n: 14, jit }); },
    "2B": (x) => (t, jit) => { const u = x.u(t); full("plain", { A: x.B, jit }); depth(true); tiles({ A: x.A, B: x.A, mode: 1, T: u, cnt: [4, 3], gut: 16 * ss(u / 0.3), jit }); depth(false); },
    "3A": (x) => (t, jit) => full(WHIP, { A: x.A, B: x.B, u: x.u(t), jit }),
    "3B": (x) => (t, jit) => {
      const u = x.u(t), N = 9, h = 1080 / N; full("bg", { mode: 2, t, lo: 1, jit }); depth(true);
      for (let i = 0; i < N; i++) { const th = Math.PI * io((u - i * 0.045) / 0.6), y0 = -540 + i * h, yc = y0 + h / 2, V = chain(move(0, yc, 0), rx(th), move(0, -yc, 0)), v0 = i / N; grid(x.A, V, [-960, y0, 1920, h], { uvr: [0, v0, 1, 1 / N], two: 3, lit: 0.7, bord: 3 * Math.sin(th), edge: INK, jit }); grid(x.B, V, [-960, y0, 1920, h], { uvr: [0, v0 + 1 / N, 1, -1 / N], two: 2, lit: 0.7, bord: 3 * Math.sin(th), edge: INK, jit }); }
      depth(false);
    },
    "4A": (x) => (t, jit) => {
      const u = x.u(t), c = [714, 396], z = 1 + 0.14 * io(u), s = mix(0.16, 1, io(inv(0.25, 1, u))), px = mix(c[0] - 960 + 260, 0, io(inv(0.25, 1, u))), py = mix(c[1] - 540 - 170, 0, io(inv(0.25, 1, u)));
      full("zoom", { A: x.A, z, c, jit }); if (u < 0.2) return;
      const V = chain(move(px, py, 0), rz(-0.06 * (1 - io(inv(0.25, 1, u)))), scale(s)), b = 1 - ss((u - 0.85) / 0.15);
      grid(white, chain(V, scale(1.03)), FULL, { jit, alpha: b });
      grid(x.B, V, FULL, { bord: 12 * b, edge: INK, jit });
    },
    "4B": (x) => (t, jit) => { const u = x.u(t); full("plain", { A: x.B, jit }); depth(true); tiles({ A: x.A, B: x.A, mode: 2, T: 0.05 + u * 1.1, cnt: [9, 5], edge: [0.95, 0.93, 0.86], jit }); depth(false); },
    "5A": (x) => (t, jit) => {
      const u = x.u(t);
      if (u < 0.5) { const M = manga(x.A, SCR); full(NEG, { A: x.A, B: M, k1: ss(u / 0.22), inv1: ss((u - 0.3) / 0.04), jit }); }
      else { const M = manga(x.B, SCR); full(NEG, { A: x.B, B: M, k1: 1 - ss((u - 0.66) / 0.3), inv1: 1 - ss((u - 0.56) / 0.04), jit }); }
    },
    "5B": (x) => (t, jit) => { full("bg", { mode: 1, t, lo: 1, jit }); dust({ A: x.A, B: x.B, T: x.u(t), mode: 0, jit }); },
    "6A": (x) => (t, jit) => {
      const u = x.u(t), nn = [0.876, -0.482], d = u < 0.35 ? mix(1500, 60, oe(u / 0.35)) : u < 0.62 ? 60 : mix(60, -1700, io((u - 0.62) / 0.38));
      full(DIAG, { A: x.A, B: x.B, d, nn, par: [0.482 * 60 * (1 - u), 0.876 * 60 * (1 - u)], jit });
    },
    "6B": (x) => (t, jit) => full(BRUSH, { A: x.A, B: x.B, u: x.u(t), jit }),
    "7A": (x) => async (t, jit) => {},
    "7B": (x) => (t, jit) => {
      const u = x.u(t), dy = 1250 * Math.pow(io(inv(0.35, 1, u)), 1.3);
      into(MASK, () => drawSplit(x.SB, jit)); full("plain", { A: MASK.t, jit });
      grid(x.A, move(0, -dy, 0), [-960, -540, 960, 1080], { uvr: [0, 0, 0.5, 1], bord: 8 * ss(u * 4), edge: INK, jit });
      grid(x.A, move(0, dy, 0), [0, -540, 960, 1080], { uvr: [0.5, 0, 0.5, 1], bord: 8 * ss(u * 4), edge: INK, jit });
    },
    "8A": (x) => (t, jit) => {
      const u = x.u(t); into(MASK, () => drawSplit(x.SA, jit)); into(SCR, () => drawSplit(x.SB, jit));
      full("bg", { mode: 2, t, lo: 1, jit }); depth(true);
      [[-480, 0], [480, 0.18]].forEach(([ax, dl], i) => { const th = Math.PI * io((u - dl) / 0.8), V = chain(move(ax, 0, 0), ry(th), move(-ax, 0, 0)), rc = [i ? 0 : -960, -540, 960, 1080]; grid(MASK.t, V, rc, { uvr: [i * 0.5, 0, 0.5, 1], two: 3, lit: 0.6, bord: 8 * Math.sin(th), edge: INK, jit }); grid(SCR.t, V, rc, { uvr: [i * 0.5 + 0.5, 0, -0.5, 1], two: 2, lit: 0.6, bord: 8 * Math.sin(th), edge: INK, jit }); });
      depth(false);
    },
    "8B": (x) => (t, jit) => { const u = x.u(t); into(MASK, () => drawSplit(x.SA, jit)); into(SCR, () => drawSplit(x.SB, jit)); full("bg", { mode: 2, t, lo: 1, jit }); depth(true); tiles({ A: MASK.t, B: SCR.t, mode: 0, T: u * 1.05, cs: 54, cnt: [23, 16], org: [960, 540], edge: [0.85, 0.83, 0.78], jit }); depth(false); },
    "9A": (x) => (t, jit) => {
      const u = x.u(t), th = 1.75 * io(u); into(SCR, () => drawSplit(x.SA, jit)); full("plain", { A: x.B, jit }); depth(true);
      grid(SCR.t, chain(move(0, -540, 0), rx(th), move(0, 540, 0)), FULL, { lit: 0.8, bord: 8 * Math.sin(Math.min(th, 1.5)), edge: INK, back: [0.05, 0.05, 0.06], jit }); depth(false);
    },
    "9B": (x) => (t, jit) => { const u = x.u(t), env = Math.pow(Math.sin(Math.PI * u), 0.8); into(SCR, () => drawSplit(x.SA, jit)); full("bg", { mode: 5, t, lo: 1, jit }); depth(true); vox({ A: SCR.t, B: x.B, T: u * 1.1, env, V: chain(move(0, 40 * env, 260 * env), rx(-0.26 * env), rz(0.03 * env)), edge: [0.9, 0.88, 0.8], jit }); depth(false); },
    "10A": (x) => (t, jit) => {
      const u = x.u(t), th = (Math.PI / 2) * (1 - io(u)), M = mirrored(x.B); full("plain", { A: x.A, jit }); depth(true);
      grid(M, chain(move(0, -540, 0), rx(th), move(0, 540, 0)), FULL, { lit: 0.8, bord: 9 * (1 - ss((u - 0.8) / 0.2)), edge: INK, jit }); depth(false);
    },
    "10B": (x) => (t, jit) => { const u = x.u(t), cu = [640, 470, 1280, 560], M = mirrored(x.B); full("ink", { A: x.A, B: M, a0: cu, b0: cu, cu, rr: 1900 * Math.pow(u, 1.9), q: u, jit }); },
    "11A": (x) => (t, jit) => {
      const u = x.u(t);
      if (u < 0.5) { const M = mirrored(x.A); full(DIVE, { A: M, c: [760, 380], z: Math.exp(io(u / 0.5) * Math.log(3.2)), dk: ss(inv(0.2, 0.5, u)), jit }); }
      else full(DIVE, { A: x.B, c: [900, 560], z: Math.exp((1 - io((u - 0.5) / 0.5)) * Math.log(3.2)), dk: 1 - ss(inv(0.5, 0.8, u)), jit });
    },
    "11B": (x) => (t, jit) => { const u = x.u(t), M = mirrored(x.A); full("gate", { A: M, B: x.B, c: [1480, 820], u, tz: (t - x.s) * 1.6, jit }); },
    "12A": (x) => (t, jit) => {
      const u = x.u(t), e = Math.pow(u, 1.7), S = Math.exp(mix(Math.log(0.3), Math.log(45), e)), z = D * (1 / S - 1), k = ss(inv(0.25, 0.9, u)), off = [(960 - roar.target[0]) * k, (540 - roar.target[1]) * k];
      full("plain", { A: x.A, jit }); const V = chain(move(0, 0, z), rz(0.25 * (1 - e)), move(off[0], off[1], 0));
      blend(true); grid(roar.letters, V, FULL, { text: 1, two: 1, jit }); blend(false); grid(x.B, V, FULL, { useM: 1, M: roar.fillM, scr: 1, two: 1, jit });
    },
    "12B": (x) => (t, jit) => impact(x.A, x.B, x.u(t), jit),
    FX1: (x) => (t, jit) => { const u = x.u(t); into(MASK, () => drawSplit(x.SB, jit)); full(NEG, { A: MASK.t, B: MASK.t, k1: 0, inv1: (u > 0.32 && u < 0.4) || (u > 0.48 && u < 0.56) ? 1 : 0, jit }); },
    FX2: (x) => (t, jit) => { const l = t - x.s, s = srcSec(`b${x.id}`, t), hit = [0.633, 1.45, 2.1, 2.85].some((w) => s >= w && s < w + 0.06); if (hit) { const M = manga(x.B, SCR); full(NEG, { A: x.B, B: M, k1: 1, inv1: 0, jit }); } else full("plain", { A: x.B, jit }); },
    FX3: (x) => (t, jit) => full("plain", { A: x.B, jit }),
  };
  // anime impact frames: colour, then two frames of white-on-black ink (A, then B), then colour B
  function impact(A, B, u, jit, same) {
    if (u < 0.32) return full("plain", { A, jit });
    if (u < 0.5) { const M = manga(A, SCR); return full(NEG, { A, B: M, k1: 1, inv1: u < 0.41 ? 1 : 0, jit }); }
    if (u < 0.62) { const M = manga(B, SCR); return full(NEG, { A: B, B: M, k1: 1, inv1: 1, jit }); }
    return full("plain", { A: B, jit });
  }
  // ---------- end screens (from the freeze Kishor liked: manga tone and focus lines on the burnout)
  const freezeAt = (x) => x.s + FREEZE_L;
  let freezeTex = null;
  async function endScene(x, b) {
    const l = b - x.s;
    if (l < FREEZE_L) { const A = await shot(`b${x.id}`, b); return { n: 1, draw: (t, jit) => full("plain", { A, jit }) }; }
    if (!freezeTex) freezeTex = await still("c13", srcSec(`b${x.id}`, freezeAt(x)));
    const F = freezeTex;
    const draw = {
      E1: (t, jit) => {
        const l = t - x.s, m = ss(inv(FREEZE_L, FREEZE_L + 0.9, l)), e = io(inv(5.5, 8.5, l)), s = mix(1, 0.4, e), cx = mix(0, 1100, e) + Math.max(0, l - 8.5) * 6, cy = mix(0, 60, e);
        const cam = chain(scale(s), move(-cx, -cy, 0)); paperBg(cam, jit, 0.55); depth(true);
        const POS = [[-1, -1], [0, -1], [1, -1], [2, -1], [-1, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 0]];
        POS.forEach(([gx, gy], i) => grid(WALLS[i], chain(cam, move(gx * 2120, gy * 1290, 0), rz((rnd(i) - 0.5) * 0.05)), FULL, { mg: 0.75, bord: 12, edge: INK, dim: 0.75, jit }));
        grid(F, cam, FULL, { mg: 0.82 * m * (1 - 0.6 * e), bord: 12 * m, edge: INK, jit }); depth(false);
      },
      E2: (t, jit) => {
        const l = t - x.s, m = ss(inv(FREEZE_L, FREEZE_L + 0.9, l)), e = io(inv(5.5, 8.5, l)), s = mix(1, 0.44, e), drift = Math.max(0, l - 8.5) * 55;
        const cx = mix(0, 1050, e), cy = drift, cam = chain(scale(s), move(-cx, -cy, 0)); paperBg(cam, jit, 0.75); depth(true);
        [-3, -2, -1, 1, 2, 3].forEach((k, i) => grid(WALLS[(i * 5) % 12], chain(cam, move(0, k * 1180, 0)), FULL, { mg: 0.8, bord: 12, edge: INK, dim: 0.85, jit }));
        grid(F, cam, FULL, { mg: 0.82 * m * (1 - 0.5 * e), bord: 12 * m, edge: INK, jit }); depth(false);
      },
      E3: (t, jit) => { const l = t - x.s, m = ss(inv(FREEZE_L, FREEZE_L + 0.9, l)); const M = manga(F, SCR, 0.82 * m); full(SPLASH, { A: M, u: inv(5.5, 8.5, l), c: [620, 520], jit }); },
    };
    return { n: l < FREEZE_L + 1.2 || l > 9.2 ? 1 : 4, draw: draw[x.id] };
  }

  async function plan(b) {
    const x = ITEMS.find((it) => b >= it.s && b < it.s + it.len) || ITEMS[ITEMS.length - 1], l = b - x.s;
    if (x.id.startsWith("E")) return endScene(x, b);
    const ctx = { ...x, u: (t) => inv(x.s + x.t0, x.s + x.t1, t) };
    if (Array.isArray(x.A)) ctx.A = await shot(`a${x.id}`, Math.min(b, x.s + x.t1));
    if (Array.isArray(x.B)) ctx.B = await shot(`b${x.id}`, Math.max(b, x.s + x.t0));
    if (x.A === "s1") ctx.SA = await splitPair(Math.min(b, x.s + x.t1), "c10", "c11", `aL${x.id}`, `aR${x.id}`);
    if (x.A === "s2") ctx.SA = await splitPair(Math.min(b, x.s + x.t1), "c03", "c04", `aL${x.id}`, `aR${x.id}`);
    if (x.B === "s1" || x.B === "fx1") ctx.SB = await splitPair(Math.max(b, x.s + x.t0), "c10", "c11", `bL${x.id}`, `bR${x.id}`);
    if (x.B === "s2") ctx.SB = await splitPair(Math.max(b, x.s + x.t0), "c03", "c04", `bL${x.id}`, `bR${x.id}`);
    const u = ctx.u(b), mirB = x.B && x.B[0] === "c06", mirA = x.A && x.A[0] === "c06";
    const simple = !(x.id.startsWith("O") || x.id.startsWith("FX"));
    if (simple && u <= 0) { if (ctx.SA) return { n: 1, draw: (t, jit) => drawSplit(ctx.SA, jit) }; return { n: 1, draw: (t, jit) => full(mirA ? MIR : "plain", { A: ctx.A, jit }) }; }
    if (simple && u >= 1) { if (ctx.SB) return { n: 1, draw: (t, jit) => drawSplit(ctx.SB, jit) }; return { n: 1, draw: (t, jit) => full(mirB ? MIR : "plain", { A: ctx.B, jit }) }; }
    if (x.id === "7A") {
      const C = ctx.A, s = ctx.SB;
      return { n: 4, draw: (t, jit) => { const e = io(ctx.u(t)), f = 1 - e; into(MASK, () => drawSplit(s, jit)); full("plain", { A: C, jit }); grid(MASK.t, chain(move(-480, -1300 * f * f, 0), rz(0.14 * f), move(480, 0, 0)), [-960, -540, 960, 1080], { uvr: [0, 0, 0.5, 1], bord: 9 * f, edge: INK, jit }); grid(MASK.t, chain(move(480, 1300 * f * f, 0), rz(-0.14 * f), move(-480, 0, 0)), [0, -540, 960, 1080], { uvr: [0.5, 0, 0.5, 1], bord: 9 * f, edge: INK, jit }); } };
    }
    if (x.id === "FX1" && (u <= 0 || u >= 1)) return { n: 1, draw: (t, jit) => drawSplit(ctx.SB, jit) };
    const heavy = !["FX2", "FX3"].includes(x.id) && !(x.id === "O2" && false);
    return { n: heavy ? 4 : 1, draw: D_[x.id](ctx) };
  }

  // ---------- overlay: menu label, item text in the v7 comic style
  const afont = (c, px, sp = 0) => { c.font = `900 ${px}px AnimeH`; c.letterSpacing = `${sp}px`; c.textBaseline = "alphabetic"; };
  const tw = (c, text, px, sp = 0) => { afont(c, px, sp); return c.measureText(text).width; };
  function ink(c, text, x, y, px, { fill = "#fff", out = INKC, ow = px * 0.16, sp = 0, align = "left", shear = -0.16 } = {}) { c.save(); c.translate(x, y); c.transform(1, 0, shear, 1, 0, 0); afont(c, px, sp); c.textAlign = align; c.lineJoin = "round"; if (ow) { c.lineWidth = ow; c.strokeStyle = out; c.strokeText(text, 0, 0); } c.fillStyle = fill; c.fillText(text, 0, 0); c.restore(); }
  function slab(c, x, y, w, h, fill, { sk = 14, line = 5, shadow = 9, stroke = INKC } = {}) { const path = () => { c.beginPath(); c.moveTo(x + sk, y); c.lineTo(x + w + sk, y); c.lineTo(x + w - sk, y + h); c.lineTo(x - sk, y + h); c.closePath(); }; if (shadow) { c.save(); c.translate(shadow, shadow); path(); c.fillStyle = INKC; c.fill(); c.restore(); } path(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); } }
  function focusLines(c, cx, cy, rIn, a, col, n = 150, seed = 3) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = col; for (let i = 0; i < n; i++) { const ang = rnd(seed + i) * 6.283, w = 0.004 + rnd(seed + i + 0.5) * 0.012, r0 = rIn * (0.9 + rnd(seed + i + 0.7) * 0.55); c.beginPath(); c.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.62); c.lineTo(cx + Math.cos(ang - w) * 2600, cy + Math.sin(ang - w) * 1700); c.lineTo(cx + Math.cos(ang + w) * 2600, cy + Math.sin(ang + w) * 1700); c.closePath(); c.fill(); } c.restore(); }
  function comicFrame(c, x, y, w, h, p) { if (p <= 0) return; c.save(); c.globalAlpha = sat(p * 1.5); c.fillStyle = "rgba(11,10,10,.55)"; c.fillRect(x, y, w, h * p); c.lineWidth = 14; c.strokeStyle = "#ece9e2"; c.strokeRect(x, y, w, h); c.lineWidth = 5; c.strokeStyle = INKC; c.strokeRect(x - 7, y - 7, w + 14, h + 14); c.restore(); }
  function sfx(c, word, x, y, px, rot, a, scl = 1) { c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); c.scale(scl, scl); c.font = `700 ${px}px ${KR}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = px * 0.15; c.strokeStyle = INKC; c.strokeText(word, 0, 0); c.lineWidth = px * 0.065; c.strokeStyle = "#fff"; c.strokeText(word, 0, 0); c.fillStyle = YELLOW; c.fillText(word, 0, 0); c.restore(); }
  function overlay(c, b) {
    const x = ITEMS.find((it) => b >= it.s && b < it.s + it.len) || ITEMS[ITEMS.length - 1], l = b - x.s, u = inv(x.t0, x.t1, l), isEnd = x.id.startsWith("E");
    const num = String(ITEMS.indexOf(x) + 1).padStart(2, "0"), lab = `${num} · ${x.title}`;
    if (!isEnd || l < 5) {
      const w = tw(c, lab, 34, 2) + 60, X = 1880 - w;
      slab(c, X, 34, w, 58, YELLOW, { sk: 12, line: 5, shadow: 8 }); ink(c, lab, X + 30, 76, 34, { fill: INKC, ow: 0, sp: 2 });
      const jw = tw(c, x.join, 26, 2) + 40; slab(c, 1880 - jw, 104, jw, 42, INKC, { sk: 10, line: 0, shadow: 0 }); ink(c, x.join, 1880 - jw + 20, 135, 26, { fill: "#fff", ow: 0, sp: 2 });
    }
    if (x.id === "4B" && l > x.t1 - 1.8 && l < x.t1 + 0.4) sfx(c, "쨍!", 1380, 560, 300, -0.12, 1 - inv(x.t1, x.t1 + 0.4, l), 1.5 - 0.5 * oe((l - x.t1 + 1.8) / 0.35));
    if (x.id === "11A") focusLines(c, 960, 540, 380, 0.7 * Math.sin(Math.PI * u), INKC, 170, 5);
    if (x.id === "12B" || x.id === "FX1") focusLines(c, 960, 520, 340, u > 0.3 && u < 0.62 ? 0.85 : 0, x.id === "FX1" ? "#fff" : INKC, 180, 9);
    if (x.id === "7B" && u > 0 && u < 0.45) { const y = 1100 * io(u / 0.3); c.fillStyle = INKC; c.fillRect(948, 0, 24, y); c.fillStyle = "#ece9e2"; c.fillRect(953, 0, 14, y); }
    if (x.id === "FX3") { const p = (l % 2) / 2; focusLines(c, 760, 560, 520 + 60 * Math.sin(l * 3), 0.35, "#fff", 160, 13); sfx(c, "끼이익!", 1250, 330, 210, -0.1, ss(inv(0.4, 1.2, l)) * (1 - inv(6.8, 7.6, l)), 1 + 0.04 * Math.sin(l * 9)); }
    if (x.id === "FX2") { const s = srcSec(`b${x.id}`, b), w = [0.633, 1.45, 2.1, 2.85].findIndex((v) => s >= v && s < v + 0.35); if (w >= 0) sfx(c, ["착!", "탁!", "철컥!", "착!"][w], 1450, 420, 190, -0.1, 1 - inv(0.15, 0.35, s - [0.633, 1.45, 2.1, 2.85][w])); }
    if (x.id === "O1" && l > 7.2) { /* title lands on the drop, as in v7 */ }
    if (isEnd && l >= FREEZE_L) {
      if (l < 5.6) focusLines(c, 1150, 470, 420, 0.55 * inv(FREEZE_L, FREEZE_L + 0.3, l) * (1 - inv(5, 5.6, l)), INKC, 170, 7);
      const e = x.id === "E3" ? io(inv(5.5, 8.5, l)) : io(inv(5.5, 8.5, l)), a = ss((l - 8) / 1);
      if (a > 0) {
        if (x.id === "E1" || x.id === "E2") { const s = mix(1, x.id === "E1" ? 0.4 : 0.44, e), cx = mix(0, x.id === "E1" ? 1100 : 1050, e) + (x.id === "E1" ? Math.max(0, l - 8.5) * 6 : 0), cy = x.id === "E1" ? mix(0, 60, e) : Math.max(0, l - 8.5) * 55, X = 960 + (-960 - cx) * s, Y = 540 + (-540 - cy) * s, W = 1920 * s;
          c.save(); c.globalAlpha = a; slab(c, X + 20, Y - 40, W * 0.62, 92, "#fff", { sk: 16, line: 6, shadow: 10 }); ink(c, "IGRIS", X + 54, Y + 34, 62, { fill: INKC, ow: 0, sp: 6 }); ink(c, "SOLO LEVELING EDITION", X + 280, Y + 26, 26, { fill: RED, ow: 0, sp: 3 });
          slab(c, X + W * 0.42, Y + 1080 * s - 56, W * 0.56, 74, INKC, { sk: 14, line: 5, stroke: YELLOW, shadow: 0 }); ink(c, "KICK STORE", X + W * 0.46, Y + 1080 * s, 42, { fill: YELLOW, ow: 0, sp: 6 }); c.restore(); }
        if (x.id === "E3") { c.save(); c.globalAlpha = a; ink(c, "IGRIS", 150, 900, 130, { fill: "#fff", ow: 18, sp: 8 }); ink(c, "SOLO LEVELING EDITION", 160, 960, 34, { fill: RED, ow: 6, sp: 4 }); ink(c, "KICK STORE", 160, 1020, 40, { fill: YELLOW, ow: 6, sp: 6 }); c.restore(); }
      }
      if (l >= 9) {
        const q = (k, d = 1.4) => oe((l - 9 - k) / d);
        if (x.id !== "E3") { const g = c.createLinearGradient(960, 0, 1180, 0); g.addColorStop(0, "rgba(11,10,10,0)"); g.addColorStop(1, "rgba(11,10,10,.86)"); c.save(); c.globalAlpha = ss((l - 9) / 1.2); c.fillStyle = g; c.fillRect(960, 0, 960, 1080); c.restore(); }
        comicFrame(c, 1194, 137.5, 624, 351, q(0.3)); comicFrame(c, 1194, 562.5, 624, 351, q(0.8));
        c.save(); c.beginPath(); c.rect(1180, 40, 720, 90); c.clip(); ink(c, "WATCH NEXT", 1200, 112 + (1 - q(0)) * 90, 52, { fill: "#fff", ow: 9, sp: 4 }); c.restore();
      }
    }
    return true;
  }
  return { plan, overlay };
}
