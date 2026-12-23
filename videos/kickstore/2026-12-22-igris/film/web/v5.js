// IGRIS menu 3 for Kishor (not a film). Kishor kept from menu 2: 02 webtoon scroll (opening), 03 smoke swallow (0:08),
// 07 speed lines (0:16), 12 shadow particles (0:32), 15 panels drop in (0:38), 31 webtoon page (end). This menu offers new
// options (none from menus 1 or 2) for the other joins, plus effects and edits, in the v7 WEBTOON style. Silent.
// Render: node render.js film 5 <out.mp4>
const P = 0.42858;
// [id, title, join text, len, t0, t1, A, B]
const SPEC = [
  ["2C", "WEBTOON SCROLL CUT", "0:13 side → drift", 8, 2.5, 5.5, ["c02", 4.67], ["c12", 0]],
  ["2D", "PAPER TEAR", "0:13 side → drift", 8, 2.5, 5.5, ["c02", 4.67], ["c12", 0]],
  ["4C", "FOCUS-LINE PUSH", "0:20 orbit → spoilers", 8, 2.5, 5.5, ["c01", 4.37], ["c14", 0]],
  ["4D", "THREE PANELS", "0:20 orbit → spoilers", 8, 2.5, 6.0, ["c01", 4.37], ["c14", 0]],
  ["6C", "LED LIGHT SLIT", "0:35 door logo → LEDs", 8, 2.5, 5.5, ["c07", 1.85], ["c09", 0.2]],
  ["6D", "INK DRIP", "0:35 door logo → LEDs", 8, 2.5, 5.5, ["c07", 1.85], ["c09", 0.2]],
  ["8C", "COUNTER SCROLL", "0:41 headlights → roof", 8, 2.5, 5.5, "s1", "s2"],
  ["8D", "SCREENTONE DOTS", "0:41 headlights → roof", 8, 2.5, 5.5, "s1", "s2"],
  ["9C", "SOLO PARTICLES", "0:44 roof → engine", 8, 2.0, 6.0, "s2", ["c05", 0.2]],
  ["9D", "MANGA PAGE SLIDE", "0:44 roof → engine", 8, 2.5, 5.5, "s2", ["c05", 0.2]],
  ["10C", "PUDDLE RIPPLE", "0:47 engine → trunk", 8, 2.5, 5.5, ["c05", 4.4], ["c06", 0.15]],
  ["10D", "ORBIT LINES", "0:47 engine → trunk", 8, 2.5, 5.5, ["c05", 4.4], ["c06", 0.15]],
  ["11C", "TRUNK SHADOW", "0:51 trunk → cabin", 8, 2.5, 5.5, ["c06", 4.3], ["c08", 0.3]],
  ["11D", "THREE CABIN PANELS", "0:51 trunk → cabin", 8, 2.5, 6.0, ["c06", 4.3], ["c08", 0.3]],
  ["12C", "SMOKE ROLLS IN", "0:55 cabin → burnout", 8, 2.5, 5.5, ["c08", 5.1], ["c13", 6.88]],
  ["12D", "SCROLL UP TO THE BURNOUT", "0:55 cabin → burnout", 8, 2.5, 5.5, ["c08", 5.1], ["c13", 6.88]],
  ["FXA", "HALFTONE SHADOWS (look)", "effect · whole film", 8, 0, 8, null, ["c02", 0.5]],
  ["FXB", "SOUND-EFFECT LETTERING", "effect · headlights fire", 8, 0, 8, null, "fx1"],
  ["FXC", "SPEED LINES ON THE DRIFT", "effect · 0:13 drift", 8, 0, 8, null, ["c12", 0.3]],
  ["EDA", "ACCELERATING CUTS", "edit · spoiler types", 8, 0, 8, null, ["c14", 0]],
  ["EDB", "SPEED RAMP INTO DROP 1", "edit · title burnout", 8, 0, 8, null, ["c13", 0.8]],
  ["EDC", "PAPER BEAT BEFORE DROP 2", "edit · headlights", 8, 0, 8, null, "fx1"],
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
  if (B === "s2") { SHOTS[`bL${it.id}`] = fwdStart("c03", 0.05); SHOTS[`bR${it.id}`] = fwdStart("c04", 0.05); }
  if (B === "fx1") { SHOTS[`bL${it.id}`] = ["c10", [[s, 1.0], [s + len, 1.0 + len * P]]]; SHOTS[`bR${it.id}`] = ["c11", [[s, 2.95], [s + len, 2.95 - len * P * 0.75]]]; }
}
// accelerating cuts through the spoiler types: [item beat, source second] jumps (EDA)
const EDA_CUTS = [[0, 0.0], [1, 0.633], [2, 1.45], [3, 2.1], [3.5, 2.85], [4, 3.5], [4.5, 4.083], [4.75, 4.733], [5, 5.4]];
const CX = { c10: [[0.5, 1160], [2.5, 1075], [3.8, 1070]], c11: [[0.2, 1185], [3.4, 990], [3.8, 985]], c03: [[0.1, 870], [1.6, 920], [3.2, 960]], c04: [[0.1, 600], [1.6, 980], [3.2, 900]] };
const track = (keys, x) => { if (x <= keys[0][0]) return keys[0].slice(1); for (let i = 0; i < keys.length - 1; i++) if (x <= keys[i + 1][0]) { const [a, ...p] = keys[i], [z, ...q] = keys[i + 1], t = (x - a) / (z - a); return p.map((v, j) => v + (q[j] - v) * t); } return keys[keys.length - 1].slice(1); };
const YELLOW = "#f5c518", RED = "#d0102a", INKC = "#0b0a0c", KR = '"Malgun Gothic"';

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, rnd, chain, move, rz, grid, full, dust, blend, into, MASK, SCR, shot, srcSec, mk2d, textPoints, gl, I4 } = K;
  const AF = new FontFace("AnimeH", "local('Kozuka Gothic Pro H'), local('KozGoPro-Heavy')", { weight: "900" });
  await AF.load(); document.fonts.add(AF);
  const INK = [0.006, 0.005, 0.007], FULL = [-960, -540, 1920, 1080];
  const prog = (s) => K.prog(s);
  const MIR = prog(`void main(){vec2 p=P();o=vec4(tA(vec2(R.x-p.x,p.y)),1);}`);
  const SPLIT = prog(`uniform vec2 oA,oB; uniform float cut,g;
   void main(){vec2 p=P();float d=p.x-cut;vec3 k=d<0.?tA(p+oA):tB(p+oB);float e=abs(d);
    k=mix(vec3(.010,.009,.012),k,smoothstep(g,g+1.5,e));k=mix(vec3(.86,.84,.80),k,smoothstep(g-5.,g-3.5,e));o=vec4(k,1);}`);
  // two torn halves fly apart along a jagged diagonal, white paper fibres on the torn edges
  const TEAR = prog(`uniform float u;
   float s0(vec2 p){vec2 n=normalize(vec2(1.,.62));float d=dot(p-vec2(980.,540.),n);float t=dot(p,vec2(-n.y,n.x));return d+(fbm(vec2(t/60.,1.3))-.5)*90.+(fbm(vec2(t/14.,7.))-.5)*22.;}
   void main(){vec2 p=P();float e=io(u);vec2 o1=vec2(-900.,-520.)*e,o2=vec2(900.,520.)*e;float a1=-.35*e,a2=.3*e;
    vec2 q1=rot(-a1)*(p-o1-vec2(500.,300.))+vec2(500.,300.),q2=rot(-a2)*(p-o2-vec2(1500.,800.))+vec2(1500.,800.);
    vec3 k=tB(p);
    float d2=s0(q2);if(d2>0.&&q2.x>-5.&&q2.y>-5.&&q2.x<1925.&&q2.y<1085.){k=tA(q2);k=mix(k,vec3(.95,.94,.9),smoothstep(14.+12.*fbm(q2/9.),2.,d2));}
    float d1=s0(q1);if(d1<0.&&q1.x>-5.&&q1.y>-5.&&q1.x<1925.&&q1.y<1085.){k=tA(q1);k=mix(k,vec3(.95,.94,.9),smoothstep(14.+12.*fbm(q1/9.),2.,-d1));}
    o=vec4(k,1);}`);
  const RADIAL = prog(`uniform vec2 c; uniform float z,amt;
   void main(){vec2 p=P();vec3 acc=vec3(0.);for(int i=0;i<14;i++){float f=1.-amt*float(i)/13.;acc+=tA(c+(p-c)/z*f);}o=vec4(acc/14.,1);}`);
  const SLIT = prog(`uniform float u; uniform vec2 l0; uniform float sl;
   void main(){vec2 p=P();float yl=l0.y+(p.x-l0.x)*sl;float dy=abs(p.y-yl);float xl=mix(-200.,2120.,io(sat(u/.45)));float h=pow(io(sat((u-.4)/.6)),1.3)*1250.;
    float drawn=smoothstep(xl+30.,xl-30.,p.x);vec3 a=tA(p)*(1.-.45*sat(u*3.)),b=tB(p);vec3 k=mix(a,b,smoothstep(h,h-24.,dy)*step(.4,u));
    float line=exp(-dy/(3.+h*.02))*drawn;float head=exp(-length(vec2(p.x-xl,p.y-yl))/40.)*step(u,.47);
    k+=vec3(.75,.85,1.)*(line*1.6*(1.-sat((u-.75)*4.))+head*2.)+vec3(.4,.6,1.)*exp(-abs(dy-h)/18.)*step(.4,u)*(1.-u)*1.2;o=vec4(k,1);}`);
  const DRIP = prog(`uniform float u;
   void main(){vec2 p=P();float col=floor(p.x/38.);float r=h1(col+.5);float fall=io(sat(u/.5));
    float L=fall*(1400.*(.55+.75*r))-120.+60.*sin(p.x/23.);float head=(fract(p.x/38.)-.5)*38.;
    float cov=smoothstep(L+10.,L-6.,p.y+head*head*.04)*step(.001,fall);cov=max(cov,smoothstep(.35,.5,u));
    float wash=smoothstep(0.,.15,(1.-p.y/1080.)*.6+fbm(p/180.)*.6-mix(1.3,-.3,io(sat((u-.5)/.5))));
    float m=u<.5?cov:wash;vec3 base=u<.5?tA(p):tB(p);vec3 ink=vec3(.012,.011,.014)+vec3(.06,.03,.12)*pow(fbm(p/90.),3.);
    o=vec4(mix(base,ink,m),1);}`);
  const DOTS = prog(`uniform float u;
   void main(){vec2 p=P();vec2 q=mat2(.7071,.7071,-.7071,.7071)*p/22.;vec2 cc=floor(q)+.5;vec2 cp=mat2(.7071,-.7071,.7071,.7071)*(cc*22.);
    bool first=u<.5;vec3 c=first?tA(cp):tB(cp);float l=lum(c);float g=first?1.-io(sat(u/.5)):io(sat((u-.5)/.5));
    float rad=mix(.16,.62,g)*(.55+.45*sqrt(l));float d=length(fract(q)-.5);vec3 paper=vec3(.86,.84,.80);
    vec3 dotted=mix(paper,c,smoothstep(rad+.04,rad-.04,d));float keep=first?1.-io(sat(u/.18)):io(sat((u-.82)/.18));
    o=vec4(mix(dotted,first?tA(p):tB(p),keep),1);}`);
  const RIPPLE = prog(`uniform float u,t; uniform vec2 c;
   void main(){vec2 p=P();vec2 d=p-c;float r=length(d);vec2 dir=d/max(r,1.);float front=io(u)*2600.;
    float env=exp(-max(r-front,0.)/120.)*(1.-sat((u-.8)*5.));float w=sin(r/34.-t*14.)*30.*env*sat(r/max(front,1.)*1.2);
    vec2 s=p+dir*w;float m=smoothstep(front*.82,front*.82-160.,r);vec3 k=mix(tA(s),tB(s),m);k*=1.+.06*sin(r/34.-t*14.)*env;o=vec4(k,1);}`);
  const ORBIT = prog(`uniform float u;
   void main(){vec2 p=P();vec2 c=vec2(960.,600.);float s=sin(3.14159*u);float sp=(u<.5?1.:-1.)*.18*s;vec3 acc=vec3(0.);
    for(int i=0;i<12;i++){float a=sp*(float(i)/11.-.5)+(u<.5?.12*io(u/.5):-.12*(1.-io((u-.5)/.5)));vec2 q=c+rot(a)*(p-c);acc+=u<.5?tA(q):tB(q);}acc/=12.;
    vec2 d=p-c;float r=length(d);vec2 dn=d/max(r,1.);float arcs=step(.72,fbm(vec2(r/26.,0.)+dn*3.+vec2(0.,u*9.)))*smoothstep(.2,.8,s)*smoothstep(120.,380.,r);
    vec3 k=mix(acc,vec3(.86,.84,.80),smoothstep(.7,1.,s)*.3);k=mix(k,vec3(.01),arcs*.85);o=vec4(k,1);}`);
  const SHADOWSPREAD = prog(`uniform float u,t; uniform vec2 c,c2;
   void main(){vec2 p=P();float n=fbm(p/160.+vec2(t*.2,-t*.3))*.5+fbm(p/40.)*.2;vec3 a=tA(p),b=tB(p);
    float r=length(p-c),grow=io(sat(u/.5))*2400.;float e1=grow*(.75+n*.6)-r+(1.-lum(a))*300.;float cov=smoothstep(0.,60.,e1);
    float r2=length(p-c2),open=io(sat((u-.5)/.5))*2500.;float e2=open*(.75+n*.6)-r2;float clr=smoothstep(0.,60.,e2);
    vec3 sh=vec3(.004,.002,.008)+vec3(.06,.02,.14)*pow(fbm(p/120.+vec2(0.,t*.4)),3.)*1.5;
    vec3 k=u<.5?mix(a,sh,cov):mix(sh,b,clr);k+=vec3(.4,.15,.9)*exp(-abs(u<.5?e1:e2)/12.)*.5;o=vec4(k,1);}`);
  const SMOKEIN = prog(`uniform float u,t,sh;
   float smk(vec3 a){float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b));return lum(a)*(1.-sat((mx-mn)*3.));}
   void main(){vec2 p=P();vec2 q=p+vec2(sh,0.);vec3 bs=tB(q);float n=fbm(p/200.+vec2(-t*.5,0.));
    float m=smoothstep(.05,.2,smk(bs)*1.6+n*.5-.35+.9*io(sat((u-.35)/.4)))*step(0.,q.x);
    vec3 k=mix(tA(p),bs,m);k=mix(k,tB(p),io(sat((u-.75)/.25)));o=vec4(k,1);}`);
  const HALFTONE = prog(`uniform float amt;
   void main(){vec2 p=P();vec3 a=tA(p);float l=lum(a);vec2 q=mat2(.7071,.7071,-.7071,.7071)*p/9.;float d=length(fract(q)-.5);
    float shade=smoothstep(.32,.08,l);float dots=smoothstep(.36,.28,d)*shade;o=vec4(mix(a,a*.18,dots*amt),1);}`);
  const mirrored = (A, T = SCR) => into(T, () => full(MIR, { A }));
  const paper = (() => { const c = mk2d(512, 512); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "120,100,70" : "255,255,255"},.05)`; c.fillRect(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, 3 + rnd(i + 0.3) * 60, 2 + rnd(i + 0.4) * 10); } return K.texture(c.canvas, gl.REPEAT); })();
  const paperBg = (V, jit, dim = 0.8) => grid(paper, chain(V, move(0, 0, 2)), [-9000, -9000, 18000, 18000], { uvr: [0, 0, 36, 36], jit, dim });
  async function splitPair(b, L, R, kL, kR) { const A = await shot(kL, b), B = await shot(kR, b), sA = srcSec(kL, b), sB = srcSec(kR, b); return { A, B, oA: [track(CX[L], sA)[0] - 480, 0], oB: [track(CX[R], sB)[0] - 1440, 0] }; }
  const drawSplit = (s, jit) => full(SPLIT, { A: s.A, B: s.B, oA: s.oA, oB: s.oB, cut: 960, g: 10, jit });
  const SOLO = textPoints((c) => { c.font = "900 520px AnimeH"; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("SOLO", 960, 730); });
  // three panels showing crops of the next shot (crop centres in the shot, measured on its first seconds)
  const PANELS3 = { "4D": [[0.5, 0.55], [0.28, 0.72], [0.62, 0.62]], "11D": [[0.46, 0.55], [0.56, 0.82], [0.72, 0.42]] };
  const RECTS = [[-940, -520, 600, 1040], [-300, -520, 600, 1040], [340, -520, 600, 1040]];
  function threePanels(x, A, B, u, jit) {
    full("plain", { A: u < 0.62 ? A : B, jit });
    RECTS.forEach(([rx_, ry_, w, h], i) => {
      const inP = oe(inv(i * 0.12, i * 0.12 + 0.3, u)), outP = io(inv(0.62 + i * 0.05, 0.92 + i * 0.05, u)), dir = i % 2 ? 1 : -1;
      if (outP >= 1) return;
      const hh = 0.78, ww = (hh * (w / h) * 1080) / 1920, [cx, cy] = PANELS3[x.id][i], uvr = [cx - ww / 2, cy - hh / 2, ww, hh];
      const V = move((i - 1) * 2100 * outP, dir * 1300 * (1 - inP), 0);
      grid(paper, V, [rx_ - 10, ry_ - 10, w + 20, h + 20], { dim: 0.95, jit });
      grid(B, V, [rx_, ry_, w, h], { uvr, bord: 8, edge: INK, jit });
    });
  }
  function scrollCut(A, B, u, jit, up) {
    const gut = 70, y = mix(0, 1080 + gut, io(u)) * (up ? -1 : 1), V = move(0, -y, 0);
    paperBg(V, jit); grid(A, V, FULL, { bord: 9, edge: INK, jit }); grid(B, chain(V, move(0, (up ? -1 : 1) * (1080 + gut), 0)), FULL, { bord: 9, edge: INK, jit });
  }

  const D_ = {
    "2C": (x) => (t, jit) => scrollCut(x.A, x.B, x.u(t), jit, false),
    "2D": (x) => (t, jit) => full(TEAR, { A: x.A, B: x.B, u: x.u(t), jit }),
    "4C": (x) => (t, jit) => { const u = x.u(t), s = Math.sin(Math.PI * u); if (u < 0.5) full(RADIAL, { A: x.A, c: [714, 396], z: 1 + 0.15 * io(u / 0.5), amt: 0.22 * s, jit }); else full(RADIAL, { A: x.B, c: [960, 600], z: 1.15 - 0.15 * io((u - 0.5) / 0.5), amt: 0.22 * s, jit }); },
    "4D": (x) => (t, jit) => threePanels(x, x.A, x.B, x.u(t), jit),
    "6C": (x) => (t, jit) => full(SLIT, { A: x.A, B: x.B, u: x.u(t), l0: [690, 704], sl: 0.02, jit }),
    "6D": (x) => (t, jit) => full(DRIP, { A: x.A, B: x.B, u: x.u(t), jit }),
    "8C": (x) => (t, jit) => {
      const u = x.u(t), e = io(u), g = 1080 + 60; into(MASK, () => drawSplit(x.SA, jit)); into(SCR, () => drawSplit(x.SB, jit));
      paperBg(I4, jit);
      grid(MASK.t, move(0, -g * e, 0), [-960, -540, 960, 1080], { uvr: [0, 0, 0.5, 1], bord: 8, edge: INK, jit }); grid(SCR.t, move(0, g * (1 - e), 0), [-960, -540, 960, 1080], { uvr: [0, 0, 0.5, 1], bord: 8, edge: INK, jit });
      grid(MASK.t, move(0, g * e, 0), [0, -540, 960, 1080], { uvr: [0.5, 0, 0.5, 1], bord: 8, edge: INK, jit }); grid(SCR.t, move(0, -g * (1 - e), 0), [0, -540, 960, 1080], { uvr: [0.5, 0, 0.5, 1], bord: 8, edge: INK, jit });
    },
    "8D": (x) => (t, jit) => { into(MASK, () => drawSplit(x.SA, jit)); into(SCR, () => drawSplit(x.SB, jit)); full(DOTS, { A: MASK.t, B: SCR.t, u: x.u(t), jit }); },
    "9C": (x) => (t, jit) => {
      const u = x.u(t); into(SCR, () => drawSplit(x.SA, jit));
      full("plain", { A: SCR.t, jit }); full("bg", { mode: 1, t, lo: 1, jit });
      dust({ A: SCR.t, B: x.B, TP: SOLO.t, np: SOLO.n, T: u, mode: 1, ph: [0.0, 0.4, 0.55, 0.95], jit });
    },
    "9D": (x) => (t, jit) => { const u = x.u(t), e = io(u), g = 1920 + 70, V = move(-g * e, 0, 0); into(SCR, () => drawSplit(x.SA, jit)); paperBg(V, jit); grid(SCR.t, chain(V, rz(0.03 * Math.sin(Math.PI * u))), FULL, { bord: 9, edge: INK, jit }); grid(x.B, chain(V, move(g, 0, 0), rz(-0.03 * Math.sin(Math.PI * u))), FULL, { bord: 9, edge: INK, jit }); },
    "10C": (x) => (t, jit) => { const M = mirrored(x.B); full(RIPPLE, { A: x.A, B: M, u: x.u(t), t: t * P, c: [300, 960], jit }); },
    "10D": (x) => (t, jit) => { const M = mirrored(x.B); full(ORBIT, { A: x.A, B: M, u: x.u(t), jit }); },
    "11C": (x) => (t, jit) => { const M = mirrored(x.A); full(SHADOWSPREAD, { A: M, B: x.B, u: x.u(t), t: t * P, c: [760, 380], c2: [900, 560], jit }); },
    "11D": (x) => (t, jit) => { const M = mirrored(x.A, MASK); threePanels(x, M, x.B, x.u(t), jit); },
    "12C": (x) => (t, jit) => { const u = x.u(t); full(SMOKEIN, { A: x.A, B: x.B, u, t: t * P, sh: -1500 * (1 - io(inv(0, 0.7, u))), jit }); },
    "12D": (x) => (t, jit) => scrollCut(x.A, x.B, x.u(t), jit, true),
    FXA: (x) => (t, jit) => { const l = t - x.s; full(HALFTONE, { A: x.B, amt: ss(inv(1, 2.5, l)), jit }); },
    FXB: (x) => (t, jit) => drawSplit(x.SB, jit),
    FXC: (x) => (t, jit) => full("plain", { A: x.B, jit }),
    EDC: (x) => (t, jit) => { const l = t - x.s; if (l >= 2.6 && l < 3.0) full("bg", { mode: 2, t, lo: 1, jit }); else drawSplit(x.SB, jit); },
  };

  async function plan(b) {
    const x = ITEMS.find((it) => b >= it.s && b < it.s + it.len) || ITEMS[ITEMS.length - 1], l = b - x.s;
    const ctx = { ...x, u: (t) => inv(x.s + x.t0, x.s + x.t1, t) };
    const frame = async (clip, sec) => K.tex(`/f/${clip}/${String(K.frameOf(clip, sec)).padStart(4, "0")}.jpg`);
    if (x.id === "EDA") { const c = [...EDA_CUTS].reverse().find(([bb]) => l >= bb), A = await frame("c14", c[1] + (l - c[0]) * P); return { n: 1, draw: (t, jit) => full("plain", { A, jit }) }; }
    if (x.id === "EDB") { const ramp = l < 4.5 ? l : 4.5 + (l - 4.5) * (1 + 0.7 * ss((l - 4.5) / 2.5)), A = await frame("c13", 0.8 + ramp * P); return { n: 1, draw: (t, jit) => full("plain", { A, jit }) }; }
    if (Array.isArray(x.A)) ctx.A = await shot(`a${x.id}`, Math.min(b, x.s + x.t1));
    if (Array.isArray(x.B)) ctx.B = await shot(`b${x.id}`, Math.max(b, x.s + x.t0));
    if (x.A === "s1") ctx.SA = await splitPair(Math.min(b, x.s + x.t1), "c10", "c11", `aL${x.id}`, `aR${x.id}`);
    if (x.A === "s2") ctx.SA = await splitPair(Math.min(b, x.s + x.t1), "c03", "c04", `aL${x.id}`, `aR${x.id}`);
    if (x.B === "s2") ctx.SB = await splitPair(Math.max(b, x.s + x.t0), "c03", "c04", `bL${x.id}`, `bR${x.id}`);
    if (x.B === "fx1") ctx.SB = await splitPair(b, "c10", "c11", `bL${x.id}`, `bR${x.id}`);
    const u = ctx.u(b), mirB = Array.isArray(x.B) && x.B[0] === "c06", mirA = Array.isArray(x.A) && x.A[0] === "c06", trans = !/^(FX|ED)/.test(x.id);
    if (trans && u <= 0) { if (ctx.SA) return { n: 1, draw: (t, jit) => drawSplit(ctx.SA, jit) }; return { n: 1, draw: (t, jit) => full(mirA ? MIR : "plain", { A: ctx.A, jit }) }; }
    if (trans && u >= 1) { if (ctx.SB) return { n: 1, draw: (t, jit) => drawSplit(ctx.SB, jit) }; return { n: 1, draw: (t, jit) => full(mirB ? MIR : "plain", { A: ctx.B, jit }) }; }
    return { n: trans ? 4 : 1, draw: D_[x.id](ctx) };
  }

  // ---------- overlay: label in the v7 comic style, plus item text
  const afont = (c, px, sp = 0) => { c.font = `900 ${px}px AnimeH`; c.letterSpacing = `${sp}px`; c.textBaseline = "alphabetic"; };
  const tw = (c, text, px, sp = 0) => { afont(c, px, sp); return c.measureText(text).width; };
  function ink(c, text, x, y, px, { fill = "#fff", out = INKC, ow = px * 0.16, sp = 0, align = "left", shear = -0.16 } = {}) { c.save(); c.translate(x, y); c.transform(1, 0, shear, 1, 0, 0); afont(c, px, sp); c.textAlign = align; c.lineJoin = "round"; if (ow) { c.lineWidth = ow; c.strokeStyle = out; c.strokeText(text, 0, 0); } c.fillStyle = fill; c.fillText(text, 0, 0); c.restore(); }
  function slab(c, x, y, w, h, fill, { sk = 14, line = 5, shadow = 9, stroke = INKC } = {}) { const path = () => { c.beginPath(); c.moveTo(x + sk, y); c.lineTo(x + w + sk, y); c.lineTo(x + w - sk, y + h); c.lineTo(x - sk, y + h); c.closePath(); }; if (shadow) { c.save(); c.translate(shadow, shadow); path(); c.fillStyle = INKC; c.fill(); c.restore(); } path(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); } }
  function focusLines(c, cx, cy, rIn, a, col, n = 150, seed = 3) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = col; for (let i = 0; i < n; i++) { const ang = rnd(seed + i) * 6.283, w = 0.004 + rnd(seed + i + 0.5) * 0.012, r0 = rIn * (0.9 + rnd(seed + i + 0.7) * 0.55); c.beginPath(); c.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.62); c.lineTo(cx + Math.cos(ang - w) * 2600, cy + Math.sin(ang - w) * 1700); c.lineTo(cx + Math.cos(ang + w) * 2600, cy + Math.sin(ang + w) * 1700); c.closePath(); c.fill(); } c.restore(); }
  function sfx(c, word, x, y, px, rot, a, scl = 1) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); c.scale(scl, scl); c.font = `700 ${px}px ${KR}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = px * 0.15; c.strokeStyle = INKC; c.strokeText(word, 0, 0); c.lineWidth = px * 0.065; c.strokeStyle = "#fff"; c.strokeText(word, 0, 0); c.fillStyle = YELLOW; c.fillText(word, 0, 0); c.restore(); }
  function hLines(c, a, l) { c.save(); c.globalAlpha = a; c.fillStyle = "#fff"; for (let i = 0; i < 70; i++) { const y = rnd(i + 0.2) * 1080, w = 300 + rnd(i + 0.4) * 900, x = ((rnd(i) * 3000 - l * (900 + rnd(i + 0.9) * 700)) % 3000 + 3000) % 3000 - 600, h = 1 + rnd(i + 0.6) * 4; c.fillRect(x, y, w, h); } c.restore(); }
  function overlay(c, b) {
    const x = ITEMS.find((it) => b >= it.s && b < it.s + it.len) || ITEMS[ITEMS.length - 1], l = b - x.s, u = inv(x.t0, x.t1, l);
    const lab = `${String(ITEMS.indexOf(x) + 1).padStart(2, "0")} · ${x.title}`, w = tw(c, lab, 34, 2) + 60, X = 1880 - w;
    slab(c, X, 34, w, 58, YELLOW, { sk: 12, line: 5, shadow: 8 }); ink(c, lab, X + 30, 76, 34, { fill: INKC, ow: 0, sp: 2 });
    const jw = tw(c, x.join, 26, 2) + 40; slab(c, 1880 - jw, 104, jw, 42, INKC, { sk: 10, line: 0, shadow: 0 }); ink(c, x.join, 1880 - jw + 20, 135, 26, { fill: "#fff", ow: 0, sp: 2 });
    if (x.id === "4C") focusLines(c, u < 0.5 ? 714 : 960, u < 0.5 ? 396 : 600, 300, 0.75 * Math.sin(Math.PI * u), INKC, 170, 4);
    if (x.id === "FXB") { const s = srcSec(`bL${x.id}`, b); sfx(c, "번쩍!", 560, 430, 200, -0.12, s > 2.2 ? 1 - inv(3.0, 3.4, s) : 0, 1 + 0.3 * Math.exp(-(s - 2.2) * 12)); sfx(c, "번쩍!", 1500, 400, 160, 0.1, s > 2.25 ? 1 - inv(3.0, 3.4, s) : 0, 1 + 0.3 * Math.exp(-(s - 2.25) * 12)); }
    if (x.id === "FXC") hLines(c, 0.75, l);
    if (x.id === "EDB" && l > 7) { const p = oe((l - 7) / 0.6); c.save(); c.translate(140, 770); c.scale(1.3 - 0.3 * p, 1.3 - 0.3 * p); ink(c, "IGRIS", 16, 16, 260, { fill: RED, out: RED, ow: 30, sp: 6 }); ink(c, "IGRIS", 0, 0, 260, { fill: "#fff", ow: 36, sp: 6 }); c.restore(); }
    if (x.id === "EDC" && l >= 2.6 && l < 3.0) sfx(c, "...!", 960, 640, 300, -0.05, 1);
    return true;
  }
  return { plan, overlay };
}
