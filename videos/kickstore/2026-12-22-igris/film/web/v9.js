// Version 9: version 8 with its text in the car's own look (Kishor, 2026-12-25): the IGRIS lettering of the door as title,
// spiky silver captions (Metal Mania) on the livery's crimson slashes, small black tags, and part counts as 1, 2, 3 without a bar.
// Music: Unholy Knight beats 60-136, then 196-272 (drop 1 at 8, join at 76, drop 2 at 92); the film is 152 beats.
// Picks: webtoon scroll opening (0), smoke swallow (18.5), scroll cut (29), speed lines (36.5), panel zoom steps (44),
// shadow particles (75.6), lettering across the gutter (79.7), panels drop in (87.2), counter scroll (93.5), page slide (99),
// front/back split (105.5), outside-in scroll (112), out of the panel (121.9), freeze and webtoon-page end screen (128).
// Kishor's notes: no EP. 01, no SAME, no LEFT / RIGHT VIEW, no next episode, no TO BE CONTINUED, no rain or water effects,
// number plate of the trunk shot blurred.
export const END = 152;
export const MARK = [8, 131];
export const MUSIC = { parts: [[60, 136], [196, 272]], drops: [8, 92] };
export const SHOTS = {
  c13: ["c13", [[4, 0], [20, 6.858]]],
  c02: ["c02", [[20, 0], [30.9, 4.673]]],
  c12: ["c12", [[29.75, 0], [38.03, 3.55]]],
  c01: ["c01", [[38, 0], [48, 4.3]]],
  c14: ["c14", [[48, 0.05], [49, 0.633], [50, 1.45], [51, 2.1], [52, 2.85], [53, 3.5], [54, 4.083], [55, 4.733], [56, 5.4], [57, 5.95]]],
  // hoods: the clip shows the black shaker twice (looks 2 and 5), so the second one is cut out: five different hoods
  c16: ["c16", [[57, 0.09], [58, 0.667], [59, 1.567], [60, 2.383], [61, 3.15]]],
  c16b: ["c16", [[61, 3.967], [62, 4.4]]],
  // skirts and interior colours change together in c15. Frames 67-69 (kit hanging loose in mid-swap) and 157-159 are left out.
  // Skirts use frames 14-66, 70-109 and 306-371; the interior panel of the split uses 114-153, 161-200 and 237-304.
  c15a: ["c15", [[62, 0.235], [64, 1.095]]],
  c15b: ["c15", [[64, 1.167], [65.5, 1.812]]],
  c15c: ["c15", [[65.5, 5.1], [68, 6.175]]],
  // frames 76-78 (roof missing in mid-swap) are left out
  c17: ["c17", [[68, 0.8], [69, 1.245]]],
  c17b: ["c17", [[69, 1.32], [70, 1.77]]],
  c18: ["c18", [[70, 0.62], [78, 4.05]]],
  c15r: ["c15", [[70, 1.9], [71.5, 2.545]]],
  c15s: ["c15", [[71.5, 2.683], [73, 3.327]]],
  c15g: ["c15", [[73, 3.95], [75.6, 5.066]]],
  c07: ["c07", [[77.3, 0], [81.6, 1.845]]],
  c09: ["c09", [[80.2, 0.2], [88.9, 3.93]]],
  // night and day headlights side by side; c11 plays reversed so both animations fire on drop 2 (as in v7)
  c10: ["c10", [[87, 0.055], [92, 2.2], [95.6, 3.75]]],
  c11: ["c11", [[88.2, 3.72], [90.94, 2.45], [92.6, 1.38], [95.6, 0]]],
  c03: ["c03", [[94, 0.05], [101.35, 3.22]]],
  c04: ["c04", [[94, 0.05], [101.35, 3.22]]],
  c05: ["c05", [[99.4, 0.2], [109.2, 4.402]]],
  c06: ["c06", [[105.9, 0.15], [115.58, 4.3]]], // shown mirrored: the camera moves right to left
  c09m: ["c09", [[113, 3.95], [114.2, 4.465]]],
  c08: ["c08", [[113.2, 0.3], [123.8, 4.845]]],
  c13b: ["c13", [[123.7, 6.95], [128, 8.8]]],
};
export const USE = { c13: [4, 20], c02: [20, 30.9], c12: [29.75, 38.03], c01: [38, 48], c14: [48, 57], c16: [57, 61], c16b: [61, 62], c15a: [62, 64], c15b: [64, 65.5], c15c: [65.5, 68], c17: [68, 69], c17b: [69, 70], c18: [70, 78], c15r: [70, 71.5], c15s: [71.5, 73], c15g: [73, 75.6], c07: [77.3, 81.6], c09: [80.2, 88.9], c10: [87, 95.6], c11: [88.2, 95.6], c03: [94, 101.35], c04: [94, 101.35], c05: [99.4, 109.2], c06: [105.9, 115.58], c09m: [113, 114.2], c08: [113.2, 123.8], c13b: [123.7, 128] };
const CUTS = [[20, "c13"], [30.9, "c02"], [38, "c12"], [48, "c01"], [57, "c14"], [61, "c16"], [62, "c16b"], [64, "c15a"], [65.5, "c15b"], [68, "c15c"], [69, "c17"], [70, "c17b"], [78, "c18"], [81, "c07"], [88.9, "c09"], [108, "c05"], [114, "c06"], [123.7, "c08"], [128, "c13b"]];
const P = 0.42858, INKC = "#0b0a0c", CRIMSON = "#9b1c22", MAROON = "#4a090c", WHITE = "#f4f4f6", KR = '"Malgun Gothic"';
const track = (keys, x) => {
  if (x <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) if (x <= keys[i + 1][0]) { const [a, ...p] = keys[i], [z, ...q] = keys[i + 1], t = (x - a) / (z - a); return p.map((v, j) => v + (q[j] - v) * t); }
  return keys[keys.length - 1].slice(1);
};
const keyed = (keys, u, io) => { for (let i = 0; i < keys.length - 1; i++) if (u <= keys[i + 1][0]) { const [a, y0] = keys[i], [z, y1] = keys[i + 1]; return y0 + (y1 - y0) * io((u - a) / (z - a)); } return keys[keys.length - 1][1]; };
// measured on full-size frames (source second -> pixel): lamp-pair centres, roof screens, lamps, LED strip and cabin in c09
const CX = { c10: [[0.5, 1160], [2.5, 1075], [3.8, 1070]], c11: [[0.2, 1185], [3.4, 990], [3.8, 985]], c03: [[0.1, 870], [1.6, 920], [3.2, 960]], c04: [[0.1, 600], [1.6, 980], [3.2, 900]] };
const LAMP = { c10R: [[0.5, 1500, 610], [2.5, 1440, 620], [3.8, 1436, 620]], c11L: [[0.4, 820, 660], [3.4, 640, 590], [3.8, 630, 585]] };
const LED_EXT = [[0.3, 700, 704], [1.3, 830, 800], [2.3, 960, 870]], CABIN = [[0.3, 660, 380], [1.3, 880, 460], [2.3, 920, 500], [3.3, 960, 560], [3.8, 980, 580]];
// 0:31 split: c18 front wheel left, c15 cabin through the windscreen right
const WI = { oA: 280, oB: -750, wheel: [440, 735], cabin: [1450, 400] };
// number plate of c06 (frame -> middle of its left end x y, middle of its right end x y, half height), measured every 10-20 frames
const PLATE = [[5, 1010.5, 706, 1048.5, 655, 10], [15, 1018, 719, 1058.5, 665, 11], [25, 1026, 736, 1070.5, 681.5, 12], [35, 1032.5, 750, 1080, 694, 12], [45, 1039, 769, 1090.5, 710, 13], [55, 1043, 786, 1099, 731, 14], [65, 1047, 804, 1106, 746.5, 14], [75, 1048, 821, 1112.5, 761, 15], [90, 1046, 843, 1118, 782, 16], [105, 1042.5, 862, 1121, 804, 16], [120, 1034.5, 876, 1119, 821, 17], [135, 1022.5, 891, 1115, 837.5, 18], [150, 1008.5, 900, 1109, 849, 19], [165, 993, 903, 1099, 856, 20], [180, 975, 901, 1087, 861, 21], [200, 950, 895, 1069, 861, 21], [220, 926, 882, 1052, 852, 22], [240, 907, 855, 1036, 839, 22], [262, 892, 827, 1021, 818, 22]];
const G04 = 220; // paper gutter of the lettering scroll, in page pixels

export async function build(K) {
  const { SC, sat, mix, inv, io, oe, ss, rnd, chain, move, rz, scale, grid, full, dust, depth, into, MASK, SCR, shot, still, srcSec, mk2d, canvasTex, gl, I4 } = K;
  for (const [fam, file, w] of [["Metal", "url(/fonts/metalmania.ttf)", "400"], ["Barlow", "url(/fonts/barlowcondensed.ttf)", "600"], ["BlackHan", "url(/fonts/blackhansans.ttf)", "400"]]) { const f = new FontFace(fam, file, { weight: w }); await f.load(); document.fonts.add(f); }
  const INK = [0.006, 0.005, 0.007], FULL = [-960, -540, 1920, 1080];
  const prog = (s) => K.prog(s);
  // the trunk shot mirrored, its number plate smeared along its own direction: every sample stays inside the plate
  const PLATEMIR = prog(`uniform vec2 pl,pr; uniform float hh;
   void main(){vec2 p=P();vec2 s=vec2(R.x-p.x,p.y);vec3 k=tA(s);vec2 d=pr-pl;float t=(s.x-pl.x)/d.x,v=s.y-mix(pl.y,pr.y,t);
    float w=smoothstep(-.035,.0,t)*smoothstep(1.035,1.,t)*smoothstep(hh+3.,hh,abs(v));
    if(w>0.){vec3 a=vec3(0.);float n=0.;for(int i=0;i<9;i++)for(int j=0;j<5;j++){float g=clamp(t+(float(i)/8.-.5)*.9,.04,.96),h=(float(j)/4.-.5)*1.5*hh;a+=textureLod(A,vec2(mix(pl.x,pr.x,g),mix(pl.y,pr.y,g)+h)/R,${1 + SC}.).rgb;n+=1.;}k=mix(k,a/n,w);}
    o=vec4(k,1);}`);
  const SPLIT = prog(`uniform vec2 oA,oB; uniform float cut,g;
   void main(){vec2 p=P();float d=p.x-cut;vec3 k=d<0.?tA(p+oA):tB(p+oB);float e=abs(d);
    k=mix(vec3(.010,.009,.012),k,smoothstep(g,g+1.5,e));k=mix(vec3(.86,.84,.80),k,smoothstep(g-5.,g-3.5,e));o=vec4(k,1);}`);
  const SMOKE = prog(`uniform float u,t;
   float tone(vec2 p,float g){vec2 q=mat2(.7071,.7071,-.7071,.7071)*p/10.;float r=sqrt(max(1.-g,0.))*.7;return 1.-smoothstep(r-.08,r+.08,length(fract(q)-.5));}
   void main(){vec2 p=P();vec3 a=tA(p),b=tB(p);float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b));float sm=lum(a)*(1.-sat((mx-mn)*3.));
    float n=fbm(p/220.+vec2(t*.3,-t*.5));float cov=smoothstep(0.,.15,sm*1.4+n*.6-mix(1.7,-.6,pow(sat(u/.47),1.6)));
    float clr=smoothstep(0.,.2,length((p-vec2(960.,560.))/vec2(1200.,800.))+n*.4-mix(-.4,1.6,io(sat((u-.5)/.5))));
    float m=u<.5?cov:clr;vec3 smk=mix(vec3(.84,.82,.78),vec3(.05),tone(p,.5+.35*n)*.6);o=vec4(mix(u<.5?a:b,smk,m),1);}`);
  const WHIP = prog(`uniform float u;
   void main(){vec2 p=P();float s=sin(3.14159*u);float sh=u<.5?800.*io(sat(u/.5)):-800.*(1.-io(sat((u-.5)/.5)));vec3 acc=vec3(0.);
    for(int i=0;i<12;i++){vec2 q=p-vec2(sh+(float(i)/11.-.5)*s*600.,0.);acc+=u<.5?tA(q):tB(q);}acc/=12.;
    float ln=step(.6,fbm(vec2(p.x/1700.-u*5.,p.y/4.5)))*smoothstep(.15,.7,s);
    vec3 k=mix(acc,vec3(.86,.84,.80),smoothstep(.5,1.,s)*.9);k=mix(k,vec3(.01),ln*.92);o=vec4(k,1);}`);
  // a page scroll: shot A, a paper gutter, shot B
  const SCROLLG = prog(`uniform float Y,G,bo; uniform vec3 c0;
   void main(){vec2 p=P();float y=p.y+Y;vec3 k;
    if(y<1080.)k=tA(vec2(p.x,y));else if(y<1080.+G)k=c0*(.94+.06*fbm(vec2(p.x,y)/6.));else k=tB(vec2(p.x,y-1080.-G));
    float e=min(abs(y-1080.),abs(y-1080.-G));k=mix(vec3(.010,.009,.012),k,mix(1.,smoothstep(7.,9.,e),bo));o=vec4(k,1);}`);
  // engine and trunk as two tall panels; the gutter slides in from the right, holds, then pushes the engine panel out to the left
  const SPLIT2 = prog(`uniform float cut,ea,ob;
   void main(){vec2 p=P();float d=p.x-cut;vec3 k=d<0.?tA(p+vec2(480.*ea+(960.-cut)*step(cut,960.),0.)):tB(p+vec2(ob-(cut-960.)*step(960.,cut),0.));
    float e=abs(d);k=mix(vec3(.010,.009,.012),k,smoothstep(16.,17.5,e));k=mix(vec3(.86,.84,.80),k,smoothstep(11.,12.5,e));o=vec4(k,1);}`);
  // the cabin tilts into a slanted comic panel on paper; the burnout lands in it and its smoke bursts out through the border
  const OOB = prog(`uniform float u,t,s,a,bo;
   float smk(vec3 x){float mx=max(x.r,max(x.g,x.b)),mn=min(x.r,min(x.g,x.b));return lum(x)*(1.-sat((mx-mn)*1.2));}
   void main(){vec2 p=P();vec2 q=rot(-a)*(p-vec2(960.,540.))/s+vec2(960.,540.);
    float de=min(min(q.x,q.y),min(R.x-q.x,R.y-q.y))*s;vec3 paper=vec3(.80,.77,.71)*(.92+.08*fbm(p/7.));
    vec3 k=de>0.?(u<.42?tA(q):tB(q)):paper;k=mix(k,vec3(.010,.009,.012),smoothstep(1.,-1.,abs(de+5.)-5.)*bo);
    if(u>.45){float gr=io(sat((u-.45)/.25));vec3 b=tB(q);float n=fbm(p/150.+vec2(-t*.6,0.));
     float m=smoothstep(.0,.15,smk(b)*2.2+n*.5-.4)*smoothstep(1000.,700.,q.x)*smoothstep(-460.*gr,-60.*gr,de)*step(de,0.)*gr;k=mix(k,b,m);}
    o=vec4(k,1);}`);

  const paper = (() => { const c = mk2d(512, 512); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "120,100,70" : "255,255,255"},.05)`; c.fillRect(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, 3 + rnd(i + 0.3) * 60, 2 + rnd(i + 0.4) * 10); } return K.texture(c.canvas, gl.REPEAT); })();
  const paperBg = (V, jit, dim = 0.8) => grid(paper, chain(V, move(0, 0, 2)), [-9000, -9000, 18000, 18000], { uvr: [0, 0, 36, 36], jit, dim });
  const sfxPanel = (h, word) => {
    const c = mk2d(1920 * SC, h * SC); c.scale(SC, SC); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 1920, h); c.strokeStyle = "rgba(10,10,12,.85)";
    for (let i = 0; i < 160; i++) { const a = rnd(i) * 6.283, r0 = 260 + rnd(i + 0.3) * 260; c.lineWidth = 1 + rnd(i + 0.6) * 5; c.beginPath(); c.moveTo(960 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0 * 0.6); c.lineTo(960 + Math.cos(a) * 1500, h / 2 + Math.sin(a) * 1000); c.stroke(); }
    c.save(); c.translate(960, h / 2 + h * 0.18); c.rotate(-0.08); c.font = `700 ${Math.round(h * 0.55)}px ${KR}`; c.textAlign = "center"; c.lineJoin = "round";
    c.lineWidth = h * 0.09; c.strokeStyle = "#fff"; c.strokeText(word, 0, 0); c.lineWidth = h * 0.035; c.strokeStyle = INKC; c.strokeText(word, 0, 0); c.fillStyle = INKC; c.fillText(word, 0, 0); c.restore(); return canvasTex(c);
  };
  const vroom = sfxPanel(1080, "부우웅"), op1 = await still("c13", 7.6), freeze = await still("c13", srcSec("c13b", 128));
  // stills of the other shots for the end page, in page order around the freeze frame (three above, three below)
  const PAGE = await Promise.all([["c01", 2], ["c14", 3], ["c08", 3], ["c09", 1], ["c03", 1.5], ["c02", 2.5]].map(([c, s]) => still(c, s)));

  const clampShot = (name, b, lo, hi) => shot(name, Math.min(Math.max(b, lo), hi));
  const plateAt = (b) => { const [lx, ly, qx, qy, hh] = track(PLATE, K.frameOf("c06", srcSec("c06", b))); return { pl: [lx, ly], pr: [qx, qy], hh }; };
  const drawTrunk = (A, b, jit = [0, 0]) => full(PLATEMIR, { A, ...plateAt(b), jit });
  const trunkTex = (A, b) => into(SCR, () => drawTrunk(A, b));
  async function splitPair(b, L, R) {
    const A = await shot(L, b), B = await shot(R, b), sA = srcSec(L, b), sB = srcSec(R, b);
    return { A, B, oA: [track(CX[L], sA)[0] - 480, 0], oB: [track(CX[R], sB)[0] - 1440, 0] };
  }
  const drawSplit = (s, jit) => full(SPLIT, { A: s.A, B: s.B, oA: s.oA, oB: s.oB, cut: 960, g: 10, jit });
  const headlights = (b) => splitPair(Math.min(Math.max(b, 88.2), 95.6), "c10", "c11");
  const roofs = (b) => splitPair(Math.min(Math.max(b, 94), 101.35), "c03", "c04");
  const crop = (cx, cy, w, h, zoom) => { const hh = 1 / zoom, ww = (hh * (w / h) * 1080) / 1920; return [cx - ww / 2, cy - hh / 2, ww, hh]; };

  // ---------- opening (0-7.5): full-frame panels scroll past and land on the burnout before drop 1
  async function opening(b) {
    const B = await clampShot("c13", b, 4, 20), step = 1150, panels = [[vroom, 0], [op1, step], [B, 2 * step]];
    return { n: K.SUB, draw: (t, jit) => { const V = move(0, -mix(0, 2 * step, io(inv(0, 7.5, t))), 0); paperBg(V, jit); panels.forEach(([T, py], i) => grid(T, V, [-960, py - 540, 1920, 1080], { mg: i === 1 ? 1 : i === 2 ? 1 - ss((t - 6.4) / 1.1) : 0, bord: 9, edge: INK, jit })); } };
  }
  async function smoke(b) { const A = await clampShot("c13", b, 4, 20), B = await clampShot("c02", b, 20, 30.9); return { n: K.SUB, draw: (t, jit) => full(SMOKE, { A, B, u: inv(18.5, 21.5, t), t: t * P, jit }) }; }
  async function scrollCut(b) {
    const A = await clampShot("c02", b, 20, 30.9), B = await clampShot("c12", b, 29.75, 38.03);
    return { n: K.SUB, draw: (t, jit) => { const V = move(0, -1150 * io(inv(29, 32, t)), 0); paperBg(V, jit); grid(A, V, FULL, { bord: 9, edge: INK, jit }); grid(B, chain(V, move(0, 1150, 0)), FULL, { bord: 9, edge: INK, jit }); } };
  }
  async function lines(b) { const A = await clampShot("c12", b, 29.75, 38.03), B = await clampShot("c01", b, 38, 48); return { n: K.SUB, draw: (t, jit) => full(WHIP, { A, B, u: inv(36.5, 39.5, t), jit }) }; }
  // the orbit shrinks into a panel, the page steps down through two close-up panels and lands on the first spoiler
  async function zoomSteps(b) {
    const A = await clampShot("c01", b, 38, 48), B = await shot("c14", 48);
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(44, 48, t), s = 1 - 0.5 * io(inv(0, 0.3, u)), Y = keyed([[0, 0], [0.15, 0], [0.4, 700], [0.62, 1250], [1, 2160]], u, io), V = move(0, -Y, 0);
        paperBg(V, jit);
        grid(A, V, [-960 * s, -540 * s, 1920 * s, 1080 * s], { bord: 9, edge: INK, jit });
        grid(B, V, [-320, 520, 640, 360], { uvr: crop(0.62, 0.62, 640, 360, 3), bord: 8, edge: INK, jit });
        grid(B, V, [-550, 940, 1100, 620], { uvr: crop(0.5, 0.55, 1100, 620, 1.7), bord: 8, edge: INK, jit });
        grid(B, V, [-960, 1620, 1920, 1080], { bord: 9 * (1 - inv(0.9, 1, u)), edge: INK, jit });
      },
    };
  }
  // wheel colours left, interior colours right; the gutter then slides out so the wheel shot fills the frame for the particles
  const interiorAt = (b) => (b < 71.5 ? "c15r" : b < 73 ? "c15s" : "c15g");
  async function wheelInterior(b) {
    const A = await shot("c18", b), B = await shot(interiorAt(b), b);
    return { n: b > 74.5 ? K.SUB : 1, draw: (t, jit) => { const e = io(inv(74.6, 75.5, t)); full(SPLIT, { A, B, oA: [WI.oA * (1 - e), 0], oB: [WI.oB - 990 * e, 0], cut: 960 + 990 * e, g: 10, jit }); } };
  }
  async function shadow(b) { const A = await clampShot("c18", b, 70, 78), B = await clampShot("c07", b, 77.3, 81.6); return { n: K.SUB, draw: (t, jit) => { full("bg", { mode: 1, t, lo: 1, jit }); dust({ A, B, T: inv(75.6, 78, t), mode: 0, jit }); } }; }
  async function glint(b) { const A = await clampShot("c07", b, 77.3, 81.6), B = await clampShot("c09", b, 80.2, 88.9); return { n: K.SUB, draw: (t, jit) => { const u = inv(79.7, 82.2, t); full(SCROLLG, { A, B, Y: io(u) * (1080 + G04), G: G04, c0: [0.8, 0.77, 0.71], bo: sat(u * 8) * sat((1 - u) * 8), jit }); } }; }
  async function dropIn(b) {
    const C = await clampShot("c09", b, 80.2, 88.9), s = await headlights(b);
    return {
      n: K.SUB, draw: (t, jit) => {
        const f = 1 - io(inv(87.2, 89.6, t)); into(MASK, () => drawSplit(s, jit)); full("plain", { A: C, jit });
        grid(MASK.t, chain(move(-480, -1300 * f * f, 0), rz(0.14 * f), move(480, 0, 0)), [-960, -540, 960, 1080], { uvr: [0, 0, 0.5, 1], bord: 9 * f, edge: INK, jit });
        grid(MASK.t, chain(move(480, 1300 * f * f, 0), rz(-0.14 * f), move(-480, 0, 0)), [0, -540, 960, 1080], { uvr: [0.5, 0, 0.5, 1], bord: 9 * f, edge: INK, jit });
      },
    };
  }
  async function counter(b) {
    const s1 = await headlights(b), s2 = await roofs(b), g = 1140;
    return {
      n: K.SUB, draw: (t, jit) => {
        const e = io(inv(93.5, 96, t)); into(MASK, () => drawSplit(s1, jit)); into(SCR, () => drawSplit(s2, jit)); paperBg(I4, jit);
        for (const [x, u0, dir] of [[-960, 0, -1], [0, 0.5, 1]]) { const o = { uvr: [u0, 0, 0.5, 1], bord: 8, edge: INK, jit }; grid(MASK.t, move(0, dir * g * e, 0), [x, -540, 960, 1080], o); grid(SCR.t, move(0, -dir * g * (1 - e), 0), [x, -540, 960, 1080], o); }
      },
    };
  }
  async function pageSlide(b) {
    const s = await roofs(b), B = await clampShot("c05", b, 99.4, 109.2), g = 1990;
    return { n: K.SUB, draw: (t, jit) => { const u = inv(99, 101.6, t), V = move(-g * io(u), 0, 0), w = 0.03 * Math.sin(Math.PI * u); into(SCR, () => drawSplit(s, jit)); paperBg(V, jit); grid(SCR.t, chain(V, rz(w)), FULL, { bord: 9, edge: INK, jit }); grid(B, chain(V, move(g, 0, 0), rz(-w)), FULL, { bord: 9, edge: INK, jit }); } };
  }
  async function halves(b) {
    const A = await clampShot("c05", b, 99.4, 109.2), bb = Math.max(b, 105.9), C = await shot("c06", bb);
    return { n: K.SUB, draw: (t, jit) => { const u = inv(105.5, 109.5, t), inP = io(inv(0, 0.35, u)), outP = io(inv(0.6, 1, u)), B = trunkTex(C, bb); full(SPLIT2, { A, B, cut: 1940 - 980 * inP - 980 * outP, ea: inP, ob: -100 * (1 - outP), jit }); } };
  }
  async function outsideIn(b) {
    const bb = Math.min(b, 115.58), C = await shot("c06", bb), M = await clampShot("c09m", b, 113, 114.2), B = await clampShot("c08", b, 113.2, 123.8);
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(112, 116.5, t), V = move(0, -keyed([[0, 0], [0.45, 817], [0.6, 817], [1, 1634]], u, io), 0), A = trunkTex(C, bb); paperBg(V, jit);
        grid(A, V, FULL, { bord: 9 * sat(u * 8), edge: INK, jit }); grid(M, V, [-430, 575, 860, 484], { bord: 8, edge: INK, jit }); grid(B, V, [-960, 1094, 1920, 1080], { bord: 9 * (1 - inv(0.9, 1, u)), edge: INK, jit });
      },
    };
  }
  async function panelOut(b) {
    const A = await clampShot("c08", b, 113.2, 123.8), B = await clampShot("c13b", b, 123.7, 128);
    return { n: K.SUB, draw: (t, jit) => { const u = inv(121.9, 126.4, t), dn = io(inv(0, 0.3, u)), up = io(inv(0.75, 1, u)), s = 1 - 0.28 * dn + 0.28 * up; full(OOB, { A, B, u, t: t * P, s, a: -0.07 * dn * (1 - up), bo: sat((1 - s) / 0.1), jit }); } };
  }
  // ---------- ending (128-152): freeze, manga tone, the camera pulls back to the webtoon page, WATCH NEXT frames on the right
  const pageCam = (t) => { const e = io(inv(130.5, 133.5, t)); return { e, s: mix(1, 0.44, e), cx: mix(0, 1050, e), cy: Math.max(0, t - 133.5) * 25 * ss((t - 133.5) / 2) }; };
  async function ending(b) {
    return {
      n: b > 130.4 && b < 133.6 ? K.SUB : 1, draw: (t, jit) => {
        const m = ss(inv(128, 128.9, t)), { e, s, cx, cy } = pageCam(t), cam = chain(scale(s), move(-cx, -cy, 0)); paperBg(cam, jit, 0.75);
        [-3, -2, -1, 1, 2, 3].forEach((k, i) => grid(PAGE[i], chain(cam, move(0, k * 1180, 0)), FULL, { mg: 0.8, bord: 12, edge: INK, dim: 0.85, jit }));
        grid(freeze, cam, FULL, { mg: 0.82 * m * (1 - 0.5 * e), bord: 12 * m, edge: INK, jit });
      },
    };
  }

  const T = [[0, 7.5, opening], [18.5, 21.5, smoke], [29, 32, scrollCut], [36.5, 39.5, lines], [44, 48, zoomSteps], [75.6, 78, shadow], [79.7, 82.2, glint], [87.2, 89.6, dropIn], [93.5, 96, counter], [99, 101.6, pageSlide], [105.5, 109.5, halves], [112, 116.5, outsideIn], [121.9, 126.4, panelOut], [128, 152, ending]];
  const plainPair = (pair) => async (b) => { const s = await pair(b); return { n: 1, draw: (t, jit) => drawSplit(s, jit) }; };
  const SCENES = [[70, 75.6, wheelInterior], [89.6, 93.5, plainPair(headlights)], [96, 99, plainPair(roofs)]];
  async function plan(b) {
    for (const [a, z, f] of [...T, ...SCENES]) if (b >= a && b < z) return f(b);
    const c = CUTS.find(([end]) => b < end), name = c ? c[1] : "c13b";
    if (name === "c06") { const A = await shot("c06", b); return { n: 1, draw: (t, jit) => drawTrunk(A, b, jit) }; }
    return K.plain(name)(b);
  }

  // ---------- overlay: the car's lettering, silver with a black edge on crimson slashes, and small black tags as on the door
  const WORDMARK = await createImageBitmap(await (await fetch("/igris-wordmark.png")).blob());
  // jagged slashes as on the livery, drawn once per caption; they cut in from the left
  const slashCache = {};
  function slashes(c, x, y, w, h, seed, p, ang = -0.05) {
    if (p <= 0) return;
    const m = 160, key = [w, h, seed].map(Math.round).join();
    if (!slashCache[key]) {
      const s = mk2d(Math.ceil(w + m * 2) * SC, Math.ceil(h + m * 2) * SC); let n = seed * 100;
      const r = () => rnd(n++);
      s.scale(SC, SC); s.translate(m + w / 2, m + h / 2); s.rotate(ang);
      for (const [col, count, k] of [[INKC, 5, 1.08], [CRIMSON, 5, 1], [MAROON, 3, 0.7]]) for (let i = 0; i < count; i++) {
        const L = w * (0.55 + r() * 0.5) * k, T = h * (0.2 + r() * 0.3) * k, sx = (r() - 0.5) * w * 0.3, sy = (r() - 0.5) * h * 0.85;
        s.fillStyle = col; s.beginPath();
        [[-0.5, 0.3], [-0.18, -0.5], [-0.14, -0.28], [0.2, -0.55], [0.5, -0.35], [0.24, 0.1], [0.27, 0.3], [-0.1, 0.5], [-0.13, 0.32]].forEach(([u, v], j) => (j ? s.lineTo(sx + L * u, sy + T * v) : s.moveTo(sx + L * u, sy + T * v)));
        s.closePath(); s.fill();
      }
      slashCache[key] = s.canvas;
    }
    const e = x - m + (w + m * 2 + 90) * oe(p);
    c.save(); c.beginPath(); c.moveTo(x - m, y - m); c.lineTo(e, y - m); c.lineTo(e - 90, y + h + m); c.lineTo(x - m, y + h + m); c.clip(); c.drawImage(slashCache[key], x - m, y - m, slashCache[key].width / SC, slashCache[key].height / SC); c.restore();
  }
  const letters = (c, str, px) => { c.font = `400 ${px}px Metal`; c.letterSpacing = "0px"; return [...str].map((q) => c.measureText(q).width + px * 0.03); };
  const spikyWidth = (c, str, px) => letters(c, str, px).reduce((s, w) => s + w, 0);
  function spiky(c, str, x, y, px, a, align = "left") {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; const ws = letters(c, str, px), x0 = align === "center" ? x - ws.reduce((s, w) => s + w, 0) / 2 : x;
    c.textAlign = "left"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = px * 0.2; c.strokeStyle = INKC;
    let at = x0; [...str].forEach((q, i) => { c.strokeText(q, at, y); at += ws[i]; });
    at = x0; [...str].forEach((q, i) => { const g = c.createLinearGradient(at, 0, at + ws[i], 0); g.addColorStop(0, "#9a9aa1"); g.addColorStop(0.5, "#ffffff"); g.addColorStop(1, "#a0a0a7"); c.fillStyle = g; c.fillText(q, at, y); at += ws[i]; });
    c.restore();
  }
  // a small black tag with clean white text, y is its top
  function tag(c, str, x, y, px, a, align = "left") {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.font = `600 ${px}px Barlow`; c.letterSpacing = `${px * 0.12}px`; c.textAlign = "left"; c.textBaseline = "alphabetic";
    const w = c.measureText(str).width + px * 0.78, tx = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    c.fillStyle = INKC; c.fillRect(tx, y, w, px * 1.45); c.fillStyle = WHITE; c.fillText(str, tx + px * 0.45, y + px * 1.07); c.restore();
  }
  // a caption centred on cx, y is its top
  function banner(c, str, cx, y, px, p, seed) { const w = spikyWidth(c, str, px), h = px * 1.4; slashes(c, cx - w * 0.6, y, w * 1.2, h, seed, p); spiky(c, str, cx, y + px * 1.05, px, oe((p - 0.15) / 0.6), "center"); return { w, h }; }
  function arrow(c, [x0, y0], [x1, y1], p) {
    if (p <= 0.01) return;
    const len = Math.hypot(x1 - x0, y1 - y0) * p;
    c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0));
    for (const [col, e] of [[INKC, 5], [WHITE, 0]]) { c.fillStyle = col; c.beginPath(); c.moveTo(len + e * 2.2, 0); c.lineTo(len - 46 - e, -19 - e * 1.4); c.lineTo(len - 34, -4 - e); c.lineTo(-e, -1.5 - e * 0.7); c.lineTo(-e, 1.5 + e * 0.7); c.lineTo(len - 34, 4 + e); c.lineTo(len - 46 - e, 19 + e * 1.4); c.closePath(); c.fill(); }
    c.restore();
  }
  function focusLines(c, cx, cy, rIn, a, col, n, seed) {
    if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.fillStyle = col;
    for (let i = 0; i < n; i++) { const g = rnd(seed + i) * 6.283, w = 0.004 + rnd(seed + i + 0.5) * 0.012, r0 = rIn * (0.9 + rnd(seed + i + 0.7) * 0.55); c.beginPath(); c.moveTo(cx + Math.cos(g) * r0, cy + Math.sin(g) * r0 * 0.62); c.lineTo(cx + Math.cos(g - w) * 2600, cy + Math.sin(g - w) * 1700); c.lineTo(cx + Math.cos(g + w) * 2600, cy + Math.sin(g + w) * 1700); c.closePath(); c.fill(); }
    c.restore();
  }
  // [from, to, name, beats where the part on screen changes]; mix.js reads this list for its swap sounds
  const PARTS = [[48, 57, "SPOILER", [48, 49, 50, 51, 52, 53, 54, 55, 56]], [57, 62, "HOOD", [57, 58, 59, 60, 61]], [62, 68, "SIDE SKIRTS", [62, 64, 65.5]], [68, 70, "GLASS ROOF", [69]], [70, 75.4, "WHEEL + INTERIOR COLOUR", [70, 71.5, 73]]];
  // the part's name and its count; top left, or bottom right for the skirts, where the car is not
  function partCount(c, b, [a, z, name, swaps]) {
    const roof = name === "GLASS ROOF", px = 96, npx = roof ? 96 : 150, k = swaps.filter((s) => b >= s).length, last = swaps.filter((s) => b >= s).pop() ?? a;
    const word = roof ? (k ? "ON" : "OFF") : String(k), nw = spikyWidth(c, name, px), gap = 34, cw = roof ? spikyWidth(c, "OFF", npx) : npx * 0.6, w = nw + gap + cw;
    const [x, y] = name === "SIDE SKIRTS" ? [1850 - w, 850] : [70, 110], p = inv(a, a + 0.5, b), pop = 1 + 0.4 * (1 - oe((b - last) / 0.35)), mid = x + nw + gap + cw / 2;
    c.save(); c.globalAlpha *= 1 - inv(z - 0.25, z, b); slashes(c, x - 50, y - 10, w + 110, 140, 11 + swaps.length, p);
    spiky(c, name, x, y + 96, px, oe(p)); c.translate(mid, y + 60); c.scale(pop, pop); spiky(c, word, 0, npx * 0.36, npx, oe(p), "center"); c.restore();
  }
  const during = (b, a, z, fn) => { if (b < a || b >= z) return false; fn(inv(a, a + 0.6, b), 1 - inv(z - 0.4, z, b)); return true; };
  function overlay(c, b) {
    let on = false;
    const scene = (a, z, fn) => { on = during(b, a, z, (p, out) => { c.save(); c.globalAlpha = out; fn(p); c.restore(); }) || on; };
    // title on drop 1, right of the car; it leaves before the car reaches it
    scene(8, 14.4, (p) => {
      const q = oe((b - 8.15) / 0.5), w = 800, h = w * WORDMARK.height / WORDMARK.width, z = 1.18 - 0.18 * q;
      slashes(c, 1060, 150, 800, 300, 23, inv(8, 8.7, b), -0.13);
      c.save(); c.globalAlpha *= sat(q * 1.6); c.translate(1470, 290); c.scale(z, z); c.drawImage(WORDMARK, -w / 2, -h / 2, w, h); c.restore();
      tag(c, "SOLO LEVELING EDITION", 1470, 500, 50, oe((b - 8.9) / 0.6), "center");
    });
    const pt = PARTS.slice(0, 4).find(([a, z]) => b >= a && b < z);
    if (pt) { partCount(c, b, pt); on = true; }
    scene(70.1, 74.7, (p) => { const { h } = banner(c, "WHEEL + INTERIOR COLOUR", 960, 70, 96, p, 5), y = 70 + h + 14; arrow(c, [760, y], [WI.wheel[0] + 40, WI.wheel[1] - 80], oe((b - 70.5) / 0.8)); arrow(c, [1160, y], [WI.cabin[0] - 40, WI.cabin[1] - 50], oe((b - 70.8) / 0.8)); });
    // 반짝! (sparkle) sits on the page across the gutter between the door logo and the LED shot
    if (b >= 79.7 && b < 82.2) {
      const u = inv(79.7, 82.2, b), pop = oe(inv(0.02, 0.22, u));
      c.save(); c.translate(960, 1080 + G04 / 2 + 95 - io(u) * (1080 + G04)); c.rotate(-0.08); c.scale(1.5 - 0.5 * pop, 1.5 - 0.5 * pop); c.globalAlpha = sat(pop * 2) * (1 - inv(0.85, 1, u));
      c.font = "400 300px BlackHan"; c.letterSpacing = "34px"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 58; c.strokeStyle = CRIMSON; c.strokeText("반짝!", 0, 0);
      c.lineWidth = 34; c.strokeStyle = INKC; c.strokeText("반짝!", 0, 0); const g = c.createLinearGradient(0, -250, 0, 30); g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, "#f2f2f5"); g.addColorStop(1, "#9a9aa1"); c.fillStyle = g; c.fillText("반짝!", 0, 0); c.restore(); on = true;
    }
    scene(82.3, 87.1, (p) => {
      const s = srcSec("c09", b), ex = track(LED_EXT, s), cb = track(CABIN, s), x = 1130, y = 60, e1 = 1 - inv(84.5, 84.8, b), e2 = oe((b - 84.8) / 0.8);
      slashes(c, x - 40, y - 5, 720, 130, 31, p); spiky(c, "LED COLOURS", x, y + 92, 100, oe((p - 0.15) / 0.6)); tag(c, "INTERIOR + EXTERIOR · CHANGEABLE", x, y + 122, 34, oe((p - 0.3) / 0.6));
      c.save(); c.globalAlpha *= e1; tag(c, "EXTERIOR", x, y + 190, 40, inv(82.8, 83.2, b)); arrow(c, [x + 60, y + 260], [ex[0] + 30, ex[1] - 40], oe((b - 82.9) / 0.8)); c.restore();
      if (b > 84.8) { tag(c, "INTERIOR", x, y + 190, 40, inv(84.8, 85.2, b)); arrow(c, [x + 60, y + 260], [cb[0] + 70, cb[1] - 30], e2); }
    });
    scene(89.7, 93.4, (p) => {
      const sA = srcSec("c10", b), sB = srcSec("c11", b), lA = track(LAMP.c10R, sA), lB = track(LAMP.c11L, sB), xA = lA[0] - (track(CX.c10, sA)[0] - 480), xB = lB[0] - (track(CX.c11, sB)[0] - 1440);
      const { h } = banner(c, "HEADLIGHT ANIMATION", 960, 14, 92, p, 9), y = 14 + h + 14, q = oe((b - 90) / 0.8);
      arrow(c, [640, y], [xA + 20, lA[1] - 70], q); arrow(c, [1410, y], [xB - 20, lB[1] - 70], q); tag(c, "NIGHT", 60, 992, 44, p); tag(c, "DAY", 1860, 992, 44, p, "right");
    });
    scene(96.1, 98.9, (p) => { const { h } = banner(c, "ROOF SCREEN", 960, 60, 100, p, 3); tag(c, "BOTH SIDES", 960, 60 + h + 10, 40, oe((p - 0.3) / 0.6), "center"); });
    if (b >= 128) {
      focusLines(c, 1150, 470, 420, 0.55 * inv(128, 128.3, b) * (1 - inv(130, 130.6, b)), INKC, 170, 7);
      const a = ss((b - 133) / 1), { s, cx, cy } = pageCam(b);
      if (a > 0) {
        const X = 960 + (-960 - cx) * s, Y = 540 + (-540 - cy) * s, w = 1920 * s, h = 1080 * s, g = c.createLinearGradient(960, 0, 1180, 0);
        c.save(); c.globalAlpha = a; slashes(c, X + 20, Y - 40, 330, 110, 23, 1, -0.13); c.drawImage(WORDMARK, X + 22, Y - 78, 330, 330 * WORDMARK.height / WORDMARK.width); tag(c, "SOLO LEVELING EDITION", X + 372, Y + 6, 34, 1); tag(c, "KICK STORE", X + w - 24, Y + h - 44, 52, 1, "right"); c.restore();
        g.addColorStop(0, "rgba(8,7,10,0)"); g.addColorStop(1, "rgba(8,7,10,.9)"); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(960, 0, 960, 1080); c.restore();
        slashes(c, 1170, 20, 480, 96, 17, inv(134, 134.8, b)); spiky(c, "WATCH NEXT", 1194, 104, 82, oe((b - 134.1) / 0.8));
        for (const [y, p] of [[137.5, inv(134.2, 135.4, b)], [562.5, inv(134.6, 135.8, b)]]) if (p > 0) { c.save(); c.globalAlpha *= sat(p * 1.4); c.fillStyle = "rgba(8,7,10,.75)"; c.fillRect(1194, y, 624, 351 * oe(p)); c.strokeStyle = CRIMSON; c.lineWidth = 6; c.strokeRect(1194, y, 624, 351 * oe(p)); c.restore(); }
      }
      on = true;
    }
    return on;
  }
  return { plan, overlay };
}
