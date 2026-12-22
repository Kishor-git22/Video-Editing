// Version 5, "HUNTER": the car is registered as an S-rank hunter vehicle and enters through a dungeon gate.
// Music: Unholy Knight beats 28-198 in one run (drop 1 at 40, the break from 108, faded under the end card).
// Opening: a hunter licence card spins in, its rank flickers E to S, the camera dives into the photo on the card.
// Transitions: a gate tears open and the camera flies down its tunnel on drop 1 (38.4), the frame turns over as a
// hologram card (65), the camera pulls back to an inventory of the car's parts and dives into the spoiler (74.6),
// the frame bursts into crystal shards on the break (107.2).
// Ending: the gate closes over the last shot, then the end card.
export const MARK = [11.8, 156];
export const MUSIC = { parts: [[28, 198]], drops: [40] };
export const SHOTS = {
  c10: ["c10", [[3, 0], [11.8, 3.78]]],
  c07: ["c07", [[11.8, 0], [16, 1.85]]],
  c09: ["c09", [[16, 0.2], [25.5, 4.3]]],
  c12: ["c12", [[25.5, 0], [33.5, 3.5]]],
  c11: ["c11", [[33.5, 0.3], [40.4, 3.3]]],
  c13: ["c13", [[39.4, 0.3], [58, 8.4]]],
  c01: ["c01", [[58, 0.4], [66.2, 3.95]]],
  c02: ["c02", [[66, 0.2], [75, 4.1]]],
  c14: ["c14", [[76, 0], [89, 5.57]]],
  c16: ["c16", [[89, 0.3], [99, 4.6]]],
  c15: ["c15", [[99, 0.7], [107.8, 4.5]]],
  c17: ["c17", [[107.2, 0], [113, 2.5]]],
  c18: ["c18", [[113, 0.1], [122, 4.0]]],
  c05: ["c05", [[122, 0.4], [130, 3.9]]],
  c06: ["c06", [[130, 0.4], [138, 3.9]]],
  c03: ["c03", [[138, 0.3], [144.5, 3.15]]],
  c04: ["c04", [[144.5, 0.3], [150.5, 2.95]]],
  c08: ["c08", [[150.5, 0.3], [156, 2.8]]],
};
export const USE = { c10: [3, 11.8], c07: [11.8, 16], c09: [16, 25.5], c12: [25.5, 33.5], c11: [33.5, 40.4], c13: [39.4, 58], c01: [58, 66.2], c02: [66, 75], c14: [76, 89], c16: [89, 99], c15: [99, 107.8], c17: [107.2, 113], c18: [113, 122], c05: [122, 130], c06: [130, 138], c03: [138, 144.5], c04: [144.5, 150.5], c08: [150.5, 156] };
const CUTS = [[11.8, "c10"], [16, "c07"], [25.5, "c09"], [33.5, "c12"], [38.4, "c11"], [58, "c13"], [65, "c01"], [74.6, "c02"], [89, "c14"], [99, "c16"], [107.2, "c15"], [113, "c17"], [122, "c18"], [130, "c05"], [138, "c06"], [144.5, "c03"], [150.5, "c04"]];
const CYAN = "#5fd4ff", GOLD = "#f5c518", EDGE = [0.3, 0.75, 1.6];

// Dungeon gate: a ragged portal opens, the frame swirls into it, the camera flies down a tunnel of rune rings,
// the next shot grows from the far end until it fills the frame exactly.
const GATE = `uniform vec2 c; uniform float u, tz;
void main(){vec2 p=P();vec2 d=p-c;float r=length(d*vec2(1.,1.25));float a=atan(d.y,d.x);
 float far=sat((u-.5)/.5);
 float open=io(u/.35)*1350.+far*far*1800.;
 float edge=open*(.82+.3*fbm(vec2(a*2.5,u*4.)))-r;
 vec2 sw=c+rot(1.1*sat(u*3.)*exp(-r/700.))*d*(1.-.12*sat(u*3.));
 vec3 k=tA(sw)*(1.-.45*sat(u*2.5));
 if(edge>0.){float rr=max(length(d),1.);float z=520./rr+tz;
  float ring=pow(.5+.5*cos(z*3.14159),40.);float runes=step(.6,ns(vec2(a*12.7,floor(z*.5)*7.)))*ring;
  float streak=pow(fbm(vec2(a*6.,z*.6)),3.)*2.;
  vec3 t=vec3(.06,.12,.45)*streak+vec3(.25,.55,1.)*ring*.9+vec3(.6,.85,1.)*runes*1.4;
  t*=sat(rr/60.)*exp(-z*.02);
  float sb=mix(.08,1.,far*far);vec2 cc=mix(c,R*.5,far);
  float fr=mix(40.,2400.,far*far)*step(.001,far);
  t=mix(t,tB((p-cc)/sb+R*.5),smoothstep(fr,fr-40.,length(p-cc)));
  k=mix(k,t,smoothstep(0.,12.,edge));}
 k+=vec3(.3,.6,1.)*exp(-abs(edge)/18.)*sat(u*4.)*(1.-sat((u-.6)*3.))*1.4;
 o=vec4(k,1);}`;

// The gate closes: the shot stays inside a shrinking ragged ring, the holo grid of the end card outside it.
const CLOSE = `uniform vec2 c; uniform float r, s, t;
void main(){vec2 p=P();vec2 d=p-c;float rr=length(d*vec2(1.,1.25));float a=atan(d.y,d.x);
 float e=r*(.88+.24*fbm(vec2(a*2.5,t*.8)))-rr;
 vec2 g=abs(fract(p/80.+vec2(0.,t*.15))-.5);vec3 bgc=vec3(.004,.01,.03)+vec3(.1,.4,1.)*exp(-min(g.x,g.y)*60.)*.06;
 vec3 k=mix(bgc,tA(c+d/s)*(.35+.65*sat(r/900.)),smoothstep(-3.,3.,e));
 float on=sat(r/40.);
 k+=(vec3(.3,.6,1.)*exp(-abs(e)/14.)*1.6+vec3(.1,.25,.9)*exp(-abs(e)/90.)*.5)*on;
 o=vec4(k,1);}`;

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, chain, move, rx, ry, rz, scale, grid, full, tiles, depth, blend, shot, still, mk2d, font, canvasTex, endCard } = K;
  const gateP = K.prog(GATE), closeP = K.prog(CLOSE);

  // ---------- hunter licence card (1400 x 880), photo window at 60,180 768 x 432
  const CARD = [1400, 880], WIN = [60, 180, 768, 432];
  const card = (() => {
    const c = mk2d(...CARD);
    const g = c.createLinearGradient(0, 0, 1400, 880); g.addColorStop(0, "#0d1730"); g.addColorStop(1, "#04070f"); c.fillStyle = g;
    c.beginPath(); c.roundRect(0, 0, 1400, 880, 36); c.fill();
    c.strokeStyle = CYAN; c.lineWidth = 6; c.beginPath(); c.roundRect(10, 10, 1380, 860, 30); c.stroke();
    c.globalAlpha = 0.08; c.strokeStyle = CYAN; c.lineWidth = 1; for (let x = 0; x < 1400; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 300, 880); c.stroke(); } c.globalAlpha = 1;
    font(c, 64, 900, 14); c.fillStyle = "#fff"; c.fillText("HUNTER LICENCE", 60, 120);
    font(c, 32, 700, 8); c.fillStyle = CYAN; c.textAlign = "right"; c.fillText("NO. 0001 - IG", 1340, 118); c.textAlign = "left";
    c.strokeStyle = CYAN; c.lineWidth = 4; c.strokeRect(WIN[0] - 6, WIN[1] - 6, WIN[2] + 12, WIN[3] + 12);
    const field = (y, k, v) => { font(c, 32, 700, 8); c.fillStyle = "#8aa6c8"; c.fillText(k, 880, y); font(c, 58, 900, 4); c.fillStyle = "#fff"; c.fillText(v, 880, y + 64); };
    field(210, "NAME", "IGRIS"); field(350, "CLASS", "WIDEBODY");
    font(c, 32, 700, 8); c.fillStyle = "#8aa6c8"; c.fillText("RANK", 880, 500);
    c.strokeStyle = "rgba(95,212,255,.6)"; c.lineWidth = 3; c.strokeRect(880, 525, 250, 250);
    for (let i = 0; i < 46; i++) { c.fillStyle = "rgba(220,235,255,.8)"; c.fillRect(60 + i * 15, 690, (i * 7) % 3 + 2, 90); }
    font(c, 32, 700, 8); c.fillStyle = "#8aa6c8"; c.fillText("VEHICLE CLASS  ·  HUNTER", 60, 830);
    return canvasTex(c);
  })();
  const RANKS = [["E", "#9aa3ad"], ["D", "#5fd38a"], ["C", "#5fd4ff"], ["B", "#4d7dff"], ["A", "#a67bff"], ["S", GOLD]].map(([l, col]) => {
    const c = mk2d(320, 320); font(c, 240, 900, 0); c.textAlign = "center"; c.shadowColor = col; c.shadowBlur = 30; c.fillStyle = col; c.fillText(l, 160, 248); c.shadowBlur = 0; c.fillStyle = "#fff"; c.globalAlpha = 0.35; c.fillText(l, 160, 248); return canvasTex(c);
  });
  const RANK_AT = [0, 4.6, 5.8, 6.7, 7.3, 8];
  const cr = (x, y, w, h) => [x - CARD[0] / 2, y - CARD[1] / 2, w, h]; // card pixel rect to card-centred world rect

  // ---------- opening (0-11): the card spins in, the rank climbs to S, the camera dives into the photo
  async function opening(b) {
    const A = await shot("c10", Math.max(b, 3));
    return {
      n: K.SUB, draw: (t, jit) => {
        const fly = oe(inv(0, 3, t)), k = io(inv(9, 11, t)), rest = 1 - k;
        const sc = Math.pow(1920 / WIN[2], k), wc = [WIN[0] + WIN[2] / 2 - CARD[0] / 2, WIN[1] + WIN[3] / 2 - CARD[1] / 2];
        const V = chain(move(0, 0, 7000 * (1 - fly)), ry((2 * Math.PI * (1 - fly) + 0.12 * Math.sin(t * 0.7)) * rest), rx(0.07 * Math.sin(t * 0.5 + 1) * rest), rz(-0.25 * (1 - fly)),
          scale(sc), move(-wc[0] * k, -wc[1] * k, 0));
        const ri = RANK_AT.filter((a) => t >= a).length - 1, pop = ri === 5 ? Math.exp(-(t - 8) * 5) : 0, ls = 250 * (1 + 0.35 * pop);
        full("bg", { mode: 0, t, lo: 1 });
        depth(true);
        grid(card, V, cr(0, 0, ...CARD), { back: [0.02, 0.04, 0.09], foil: 0.12, spec: ri === 5 ? 0.9 * Math.exp(-(t - 8) * 2.5) : 0, jit });
        grid(A, V, cr(...WIN), { zoff: -2, two: 3, jit });
        blend(true); grid(RANKS[ri], V, cr(880 + 125 - ls / 2, 525 + 125 - ls / 2, ls, ls), { zoff: -3, text: 1, jit }); blend(false);
        depth(false);
      },
    };
  }
  // ---------- T1 dungeon gate on drop 1 (38.4-40.4)
  async function gate(b) {
    const A = await shot("c11", Math.min(b, 40.4)), B = await shot("c13", Math.max(b, 39.4));
    return { n: K.SUB, draw: (t, jit) => { const u = inv(38.4, 40.4, t); full(gateP, { A, B, c: [960, 640], u, tz: 9 * Math.pow(u, 1.5), jit }); } };
  }
  // ---------- T2 the frame turns over as a hologram card (65-67)
  async function holo(b) {
    const A = await shot("c01", Math.min(b, 66.2)), B = await shot("c02", Math.max(b, 66));
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(65, 67, t), pull = Math.pow(Math.sin(Math.PI * u), 0.8), ang = Math.PI * io(u);
        const V = chain(move(0, 0, 1700 * pull), rx(0.12 * pull), ry(ang), rz(0.05 * pull));
        const o = { bord: 10 * pull, edge: EDGE, foil: 0.45 * pull, spec: 0.8 * pull, glow: 14 * pull, jit };
        full("bg", { mode: 0, t, lo: 1 });
        depth(true); grid(A, V, [-960, -540, 1920, 1080], { ...o, two: 3 }); grid(B, V, [-960, -540, 1920, 1080], { ...o, two: 2, uvr: [1, 0, -1, 1] }); depth(false);
      },
    };
  }
  // ---------- T3 inventory: pull back to a grid of the car's parts, dive into the spoiler (74.6-77)
  const SLOT = (i, j) => [-960 + i * 2160, -540 + j * 1320, 1920, 1080];
  const label = (s) => { const c = mk2d(1920, 160); font(c, 110, 900, 12); c.fillStyle = CYAN; c.fillRect(0, 20, 14, 120); c.fillStyle = "#fff"; c.fillText(s, 44, 128); return canvasTex(c); };
  const header = (() => { const c = mk2d(1920, 260); font(c, 190, 900, 20); c.textAlign = "center"; c.shadowColor = CYAN; c.shadowBlur = 40; c.fillStyle = "#fff"; c.fillText("[ INVENTORY ]", 960, 205); return canvasTex(c); })();
  const INV = [[0, 0, null, "BODY"], [1, 0, await still("c16", 2.0), "HOOD"], [2, 0, await still("c15", 2.0), "SIDE SKIRTS"], [0, 1, await still("c17", 1.8), "GLASS ROOF"], [1, 1, null, "SPOILER"], [2, 1, await still("c18", 2.0), "WHEELS"]].map(([i, j, T, s]) => [i, j, T, label(s)]);
  async function inventory(b) {
    const A = await shot("c02", Math.min(b, 75)), B = await shot("c14", Math.max(b, 76));
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(74.6, 77, t), pull = Math.pow(Math.sin(Math.PI * u), 0.75), m = io(inv(0.14, 0.86, u));
        const V = chain(move(0, 0, 5200 * pull), rx(0.1 * pull), move(-2160 * m, -1320 * m, 0));
        full("bg", { mode: 0, t, lo: 1 });
        depth(true);
        for (const [i, j, T, L] of INV) {
          const live = T === null, tex = live ? (i === 0 ? A : B) : T, r = SLOT(i, j);
          grid(tex, V, r, { bord: 12 * pull, edge: EDGE, dim: live ? 1 : 0.55 + 0.25 * pull, jit });
          blend(true); grid(L, V, [r[0], r[1] + 1110, 1920, 160], { text: 1, alpha: pull, zoff: -1, jit }); blend(false);
        }
        blend(true); grid(header, V, [2160 - 960, -540 - 420, 1920, 260], { text: 1, alpha: pull, jit }); blend(false);
        depth(false);
      },
    };
  }
  // ---------- T4 crystal shards burst at the camera on the break (107.2-109)
  async function shatter(b) {
    const A = await shot("c15", Math.min(b, 107.8)), B = await shot("c17", Math.max(b, 107.2));
    return { n: K.SUB, draw: (t, jit) => { full("plain", { A: B, jit }); depth(true); tiles({ A, B: A, mode: 2, T: inv(107.2, 109, t), cnt: [16, 9], edge: EDGE, jit }); depth(false); } };
  }
  // ---------- ending (150.5-170): the gate closes over the last shot, then the holo grid under the end card
  async function ending(b) {
    const A = await shot("c08", Math.min(b, 156));
    return {
      n: K.SUB, draw: (t, jit) => {
        const k = io(inv(151, 155.5, t));
        if (k >= 1) { full("bg", { mode: 0, t, lo: 1 }); return; }
        full(closeP, { A, c: [960, 560], r: 2600 * Math.pow(1 - k, 1.3), s: 1 - 0.35 * k, t, jit });
      },
    };
  }

  const T = [[0, 11, opening], [38.4, 40.4, gate], [65, 67, holo], [74.6, 77, inventory], [107.2, 109, shatter], [150.5, 170, ending]];
  async function plan(b) {
    for (const [a, z, f] of T) if (b >= a && b < z) return f(b);
    const c = CUTS.find(([end]) => b < end);
    return K.plain(c ? c[1] : "c08")(b);
  }
  // ---------- overlay: title on drop 1, part labels with the hunter rank badge, end card
  const PARTS = [[77, 89, "SPOILER", [77.48, 79.38, 80.9, 82.65, 84.17, 85.53, 87.04, 88.6]], [89, 99, "HOOD", [89.85, 91.95, 93.84, 95.67, 97.53]], [99, 107.2, "SIDE SKIRTS", [99.97, 103.48, 106.45]], [109, 113, "GLASS ROOF", [110.14]], [113, 122, "WHEEL COLOUR", []]];
  function overlay(c, b) {
    let on = false;
    if (b >= 40.4 && b < 49) {
      const a = 1 - inv(48.2, 49, b), w = oe((b - 40.4) / 1.6), g = c.createLinearGradient(0, 640, 0, 1080);
      g.addColorStop(0, "rgba(2,6,16,0)"); g.addColorStop(1, `rgba(2,6,16,${0.7 * a})`); c.fillStyle = g; c.fillRect(0, 640, 1920, 440);
      c.save(); c.globalAlpha = a * sat(w * 1.5); font(c, 230, 900, 20 + 40 * (1 - w)); c.textAlign = "center"; c.shadowColor = CYAN; c.shadowBlur = 50; c.fillStyle = "#fff"; c.fillText("IGRIS", 960, 900); c.restore();
      c.save(); c.globalAlpha = a * oe((b - 41.4) / 1.2); font(c, 40, 700, 16); c.textAlign = "center"; c.fillStyle = CYAN; c.fillText("SOLO LEVELING EDITION", 960, 975); c.restore();
      on = true;
    }
    const p = PARTS.find(([a, z]) => b >= a && b < z);
    if (p) {
      const [a, z, name, sw] = p, k = sw.filter((s) => b >= s).length, al = inv(a, a + 0.4, b) * (1 - inv(z - 0.35, z, b));
      c.save(); c.globalAlpha = al;
      c.fillStyle = "rgba(4,10,24,.72)"; c.strokeStyle = CYAN; c.lineWidth = 3;
      c.beginPath(); for (let i = 0; i < 6; i++) { const t = Math.PI / 3 * i + Math.PI / 6; c[i ? "lineTo" : "moveTo"](140 + 52 * Math.cos(t), 940 + 52 * Math.sin(t)); } c.closePath(); c.fill(); c.stroke();
      font(c, 58, 900, 0); c.textAlign = "center"; c.fillStyle = GOLD; c.fillText("S", 140, 961); c.textAlign = "left";
      c.shadowColor = "rgba(0,0,0,.85)"; c.shadowBlur = 16; font(c, 58, 800, 6); c.fillStyle = "#fff"; c.fillText(name, 220, 950);
      c.shadowBlur = 0; c.fillStyle = CYAN; c.fillRect(222, 972, 340 * oe((b - a) / 0.8), 4);
      font(c, 32, 700, 8); c.fillStyle = "#bfe8ff"; c.fillText(sw.length ? `TYPE ${String(k + 1).padStart(2, "0")}` : "ANY COLOUR", 222, 1016);
      c.restore(); on = true;
    }
    on = endCard(c, b, 156) || on;
    return on;
  }
  return { plan, overlay };
}
