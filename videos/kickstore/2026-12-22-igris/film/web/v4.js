// Version 4, "WEBTOON": the film is read as a comic (Solo Leveling began as a webtoon). Iteration 7 = Kishor's notes on v4.
// Music: Unholy Knight beats 60-136, then 196-280 (drop 1 at 8, edit at 76, drop 2 at 92); the film is 160 beats and ends
// with the heavy section. Opening: a paper strip of panels scrolls past, the camera dives into the live panel on drop 1.
// Transitions, each its own idea: panel dive (19), panels crack and fall (30), the frame folds shut like scroll blinds (37.7),
// the panel shatters at the camera (47.5), shadow particles carry the car into the night (75.6), split panels drop in (88.2),
// hexagon cells flip (94.6), screentone blocks rise (100.8), ink bleeds (109.4), a dungeon gate opens (117.9), sound-effect
// letters fly at the camera (128). Ending: freeze, manga tone, TO BE CONTINUED, the panel falls away, end card.
export const END = 160;
export const MARK = [8, 146];
export const MUSIC = { parts: [[60, 136], [196, 280]], drops: [8, 92] };
export const SHOTS = {
  c13: ["c13", [[4, 0], [20, 6.86]]],
  c02: ["c02", [[20, 0], [30.9, 4.67]]],
  c12: ["c12", [[30.6, 0], [38.9, 3.55]]],
  c01: ["c01", [[37.7, 0], [47.9, 4.37]]],
  c14: ["c14", [[48, 0], [49, 0.633], [50, 1.45], [51, 2.1], [52, 2.85], [53, 3.5], [54, 4.083], [55, 4.733], [56, 5.4], [57, 5.95]]],
  c16: ["c16", [[57, 0.1], [58, 0.667], [59, 1.567], [60, 2.383], [61, 3.167], [62, 3.967], [64, 5.0]]],
  c15: ["c15", [[64, 0.5], [65, 1.117], [67, 2.633], [69, 3.917], [70, 4.6]]],
  c17: ["c17", [[70, 0.6], [71, 1.267], [72, 2.0]]],
  c18: ["c18", [[72, 0.6], [76.6, 3.0]]],
  c07: ["c07", [[76.6, 0], [81, 1.85]]],
  c09: ["c09", [[81, 0.2], [88.4, 3.4]]],
  // night and day headlights side by side: c10 runs halos -> slash LEDs, c11 runs the other way, so it plays reversed
  // and both animations fire on drop 2 (c10 1.7-2.4 s matches c11 2.45-1.35 s, measured on 0.1 s close-ups)
  c10: ["c10", [[88.2, 0.4], [92, 2.2], [95.6, 3.75]]],
  c11: ["c11", [[88.2, 3.72], [90.94, 2.45], [92.6, 1.38], [95.6, 0]]],
  c03: ["c03", [[94.6, 0.05], [102, 3.22]]],
  c04: ["c04", [[94.6, 0.05], [102, 3.22]]],
  c05: ["c05", [[100.8, 0.2], [110.6, 4.4]]],
  c06: ["c06", [[109.4, 0.15], [119.1, 4.3]]], // shown mirrored: the camera moves right to left
  c08: ["c08", [[117.9, 0.3], [129.1, 5.1]]],
  c13b: ["c13", [[128, 6.88], [132.4, 8.8]]],
};
export const USE = { c13: [4, 20], c02: [20, 30.9], c12: [30.6, 38.9], c01: [37.7, 47.9], c14: [48, 57], c16: [57, 64], c15: [64, 70], c17: [70, 72], c18: [72, 78], c07: [76.6, 81], c09: [81, 89.2], c10: [88.2, 95.6], c11: [88.2, 95.6], c03: [94.6, 102], c04: [94.6, 102], c05: [100.8, 110.6], c06: [109.4, 119.1], c08: [117.9, 129.2], c13b: [128, 131.6] };
const CUTS = [[19, "c13"], [30, "c02"], [37.7, "c12"], [47.5, "c01"], [57, "c14"], [64, "c16"], [70, "c15"], [72, "c17"], [75.6, "c18"], [81, "c07"], [88.2, "c09"], [109.4, "c05"], [117.9, "c06"], [128, "c08"], [131.6, "c13b"]];
const YELLOW = "#f5c518", RED = "#d0102a", INKC = "#0b0a0c", KR = '"Malgun Gothic"';
// lerp through [x, ...values] keys
const track = (keys, x) => {
  if (x <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) if (x <= keys[i + 1][0]) { const [a, ...p] = keys[i], [z, ...q] = keys[i + 1], t = (x - a) / (z - a); return p.map((v, j) => v + (q[j] - v) * t); }
  return keys[keys.length - 1].slice(1);
};
// measured on full-size frames (source second -> pixel): lamp-pair centres, roof screens, LED strip and cabin in c09
const CX = { c10: [[0.5, 1160], [2.5, 1075], [3.8, 1070]], c11: [[0.2, 1185], [3.4, 990], [3.8, 985]], c03: [[0.1, 870], [1.6, 920], [3.2, 960]], c04: [[0.1, 600], [1.6, 980], [3.2, 900]] };
const LAMP = { c10R: [[0.5, 1500, 610], [2.5, 1440, 620], [3.8, 1436, 620]], c11L: [[0.4, 820, 660], [3.4, 640, 590], [3.8, 630, 585]] };
const LED_EXT = [[0.3, 700, 704], [1.3, 830, 800], [2.3, 960, 870]], CABIN = [[0.3, 660, 380], [1.3, 880, 460], [2.3, 920, 500], [3.3, 960, 560], [3.8, 980, 580]];

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, rnd, chain, move, rx, ry, rz, scale, grid, full, tiles, vox, dust, depth, blend, into, MASK, SCR, shot, still, srcSec, mk2d, font, canvasTex, endCard, D, gl } = K;
  // anime display face (Adobe Kozuka Gothic Pro H, installed with the Adobe apps); fail loudly if it is missing
  const AF = new FontFace("AnimeH", "local('Kozuka Gothic Pro H'), local('KozGoPro-Heavy')", { weight: "900" });
  await AF.load(); document.fonts.add(AF);
  const INK = [0.006, 0.005, 0.007], PAPER = 0.8;
  const MIR = K.prog(`void main(){vec2 p=P();o=vec4(tA(vec2(R.x-p.x,p.y)),1);}`);
  // two shots side by side: each shifted so its subject sits in its half; white gutter with ink lines
  const SPLIT = K.prog(`uniform vec2 oA,oB; uniform float cut,g;
   void main(){vec2 p=P();float d=p.x-cut;vec3 k=d<0.?tA(p+oA):tB(p+oB);float e=abs(d);
    k=mix(vec3(.010,.009,.012),k,smoothstep(g,g+1.5,e));k=mix(vec3(.86,.84,.80),k,smoothstep(g-5.,g-3.5,e));o=vec4(k,1);}`);
  const mirrored = (A) => into(SCR, () => full(MIR, { A }));
  async function splitPair(b, L, R) {
    const A = await shot(L, b), B = await shot(R, b), sA = srcSec(L, b), sB = srcSec(R, b);
    const oA = [track(CX[L], sA)[0] - 480, 0], oB = [track(CX[R], sB)[0] - 1440, 0];
    return { A, B, oA, oB, sA, sB };
  }
  const drawSplit = (s, jit) => full(SPLIT, { A: s.A, B: s.B, oA: s.oA, oB: s.oB, cut: 960, g: 10, jit });

  // ---------- art for the strip: sound-effect panels (Korean onomatopoeia), drawn once
  function sfxPanel(h, word, tilt = -0.08, lines = true) {
    const c = mk2d(1920, h); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 1920, h);
    if (lines) { c.strokeStyle = "rgba(10,10,12,.85)"; for (let i = 0; i < 160; i++) { const a = rnd(i) * 6.283, r0 = 260 + rnd(i + 0.3) * 260; c.lineWidth = 1 + rnd(i + 0.6) * 5; c.beginPath(); c.moveTo(960 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0 * 0.6); c.lineTo(960 + Math.cos(a) * 1500, h / 2 + Math.sin(a) * 1000); c.stroke(); } }
    c.save(); c.translate(960, h / 2 + h * 0.18); c.rotate(tilt); c.font = `700 ${Math.round(h * 0.55)}px ${KR}`; c.textAlign = "center"; c.lineJoin = "round";
    c.lineWidth = h * 0.09; c.strokeStyle = "#fff"; c.strokeText(word, 0, 0); c.lineWidth = h * 0.035; c.strokeStyle = "#0b0a0c"; c.strokeText(word, 0, 0); c.fillStyle = "#0b0a0c"; c.fillText(word, 0, 0); c.restore();
    return canvasTex(c);
  }
  const paper = (() => { const c = mk2d(512, 512); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "120,100,70" : "255,255,255"},.05)`; c.fillRect(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, 3 + rnd(i + 0.3) * 60, 2 + rnd(i + 0.4) * 10); } return K.texture(c.canvas, gl.REPEAT); })();
  const ART = { vroom: sfxPanel(700, "부우웅"), bang: sfxPanel(760, "쾅!", 0.07), rumble: sfxPanel(620, "두근", -0.05, false) };
  // a strip is a list of panels [y (top), h, texture, tone, uv rect]; the camera looks at world y = camY from dist.
  // The paper sheet is far wider than the widest view, so the frame is paper edge to edge (Kishor: no coloured side bars).
  function strip(list, camY, dist, tilt, jit, roll = 0) {
    const V = chain(move(0, 0, dist), rz(roll), rx(tilt), move(0, -camY, 0));
    depth(true);
    grid(paper, chain(V, move(0, 0, 2)), [-9000, camY - 9000, 18000, 18000], { uvr: [0, 0, 36, 36], jit, dim: PAPER });
    for (const [y, h, T, mg = 0, uvr = [0, 0, 1, 1]] of list) grid(T, V, [-960, y, 1920, h], { mg, uvr, bord: 9, edge: INK, jit });
    depth(false);
  }
  const crop = (h) => { const v = h / 1080; return [0, (1 - v) / 2, 1, v]; }; // a shot cropped to a shorter panel
  function travel(u, fromY, toY, far = 2600) {
    const pull = Math.pow(Math.sin(Math.PI * sat(u)), 0.75), camY = mix(fromY, toY, io(inv(0.12, 0.88, u)));
    return { dist: far * pull, camY, tilt: 0.16 * pull, roll: -0.05 * pull * Math.sin(u * 5) };
  }

  // ---------- opening (0-8): strip scrolls up, dive into the live panel
  const op1 = await still("c13", 7.9);
  async function opening(b) {
    const A = await shot("c13", b);
    const L = [[-4200, 700, ART.vroom], [-3380, 1000, op1, 1, crop(1000)], [-2260, 700, ART.rumble], [-540, 1080, A, 1 - ss((b - 6.8) / 1.2)]];
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(0, 8, t), dive = Math.pow(inv(5.6, 8, t), 2.4), e = 1 - dive;
        strip(L, mix(-4100, 0, io(inv(0, 6.4, t))), 2600 * Math.pow(e, 1.1) * (0.9 + 0.1 * Math.cos(u * 3)), 0.18 * e, jit, -0.04 * e);
      },
    };
  }
  // ---------- T1: back out to the strip and down into the next panel (19-21.4)
  async function dive1(b) {
    const A = await shot("c13", Math.min(b, 20)), B = await shot("c02", b), mid = [ART.bang, 760], Y = 1080 + 140 + mid[1] + 140;
    const L = [[-540, 1080, A], [540 + 140, mid[1], mid[0]], [Y - 540, 1080, B]];
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(19, 21.4, t), c = travel(u, 0, Y);
        L[0][3] = ss(u * 3.5); L[2][3] = 1 - ss((u - 0.62) / 0.3);
        strip(L, c.camY, c.dist, c.tilt, jit, c.roll);
      },
    };
  }
  // ---------- T2: the frame cracks into comic panels that fall away (30-32)
  async function crack(b) {
    const A = await shot("c02", Math.min(b, 30.9)), B = await shot("c12", Math.max(b, 30.6));
    return { n: K.SUB, draw: (t, jit) => { const u = inv(30, 32, t); full("plain", { A: B, jit }); depth(true); tiles({ A, B: A, mode: 1, T: u, cnt: [4, 3], gut: 16 * ss(u / 0.3), jit }); depth(false); } };
  }
  // ---------- T3: scroll blinds (37.7-38.9): nine strips fold over top to bottom, the next shot is printed on their backs
  async function blinds(b) {
    const A = await shot("c12", Math.min(b, 38.9)), B = await shot("c01", b), N = 9, h = 1080 / N;
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(37.7, 38.9, t);
        full("bg", { mode: 2, t, lo: 1, jit });
        depth(true);
        for (let i = 0; i < N; i++) {
          const th = Math.PI * io((u - i * 0.045) / 0.6), y0 = -540 + i * h, yc = y0 + h / 2, V = chain(move(0, yc, 0), rx(th), move(0, -yc, 0)), v0 = i / N;
          grid(A, V, [-960, y0, 1920, h], { uvr: [0, v0, 1, 1 / N], two: 3, lit: 0.7, bord: 3 * Math.sin(th), edge: INK, jit });
          grid(B, V, [-960, y0, 1920, h], { uvr: [0, v0 + 1 / N, 1, -1 / N], two: 2, lit: 0.7, bord: 3 * Math.sin(th), edge: INK, jit });
        }
        depth(false);
      },
    };
  }
  // ---------- T4: the panel shatters at the camera (47.5-48.9), spoilers waiting behind
  async function shatter(b) {
    const A = await shot("c01", Math.min(b, 47.9)), B = await shot("c14", Math.max(b, 48));
    return { n: K.SUB, draw: (t, jit) => { const u = inv(47.5, 48.9, t); full("plain", { A: B, jit }); depth(true); tiles({ A, B: A, mode: 2, T: 0.05 + u * 1.1, cnt: [9, 5], edge: [0.95, 0.93, 0.86], jit }); depth(false); } };
  }
  // ---------- T5: shadow particles (75.6-78): the day car rises as violet shadow and lands as the night door shot
  async function shadow(b) {
    const A = await shot("c18", b), B = await shot("c07", Math.max(b, 76.6));
    return { n: K.SUB, draw: (t, jit) => { full("bg", { mode: 1, t, lo: 1, jit }); dust({ A, B, T: inv(75.6, 78, t), mode: 0, jit }); } };
  }
  // ---------- T6: split panels drop in over the LED shot (88.2-89.2)
  async function dropIn(b) {
    const C = await shot("c09", b), s = await splitPair(b, "c10", "c11");
    return {
      n: K.SUB, draw: (t, jit) => {
        const e = io(inv(88.2, 89.2, t)), f = 1 - e;
        into(MASK, () => drawSplit(s, jit));
        full("plain", { A: C, jit });
        grid(MASK.t, chain(move(-480, -1300 * f * f, 0), rz(0.14 * f), move(480, 0, 0)), [-960, -540, 960, 1080], { uvr: [0, 0, 0.5, 1], bord: 9 * f, edge: INK, jit });
        grid(MASK.t, chain(move(480, 1300 * f * f, 0), rz(-0.14 * f), move(-480, 0, 0)), [0, -540, 960, 1080], { uvr: [0.5, 0, 0.5, 1], bord: 9 * f, edge: INK, jit });
      },
    };
  }
  async function split1(b) { const s = await splitPair(b, "c10", "c11"); return { n: 1, draw: (t, jit) => drawSplit(s, jit) }; }
  async function split2(b) { const s = await splitPair(b, "c03", "c04"); return { n: 1, draw: (t, jit) => drawSplit(s, jit) }; }
  // ---------- T7: hexagon cells flip from the headlight pair to the roof-screen pair (94.6-95.6)
  async function hexes(b) {
    const s1 = await splitPair(b, "c10", "c11"), s2 = await splitPair(b, "c03", "c04");
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(94.6, 95.6, t);
        into(MASK, () => drawSplit(s1, jit)); into(SCR, () => drawSplit(s2, jit));
        full("bg", { mode: 2, t, lo: 1, jit }); depth(true);
        tiles({ A: MASK.t, B: SCR.t, mode: 0, T: u * 1.05, cs: 54, cnt: [23, 16], org: [960, 540], edge: [0.85, 0.83, 0.78], jit }); depth(false);
      },
    };
  }
  // ---------- T8: screentone blocks rise and turn the roof screens into the engine bay (100.8-102)
  async function blocks(b) {
    const s = await splitPair(b, "c03", "c04"), B = await shot("c05", b);
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(100.8, 102, t), env = Math.pow(Math.sin(Math.PI * u), 0.8);
        into(SCR, () => drawSplit(s, jit));
        full("bg", { mode: 5, t, lo: 1, jit }); depth(true);
        vox({ A: SCR.t, B, T: u * 1.1, env, V: chain(move(0, 40 * env, 260 * env), rx(-0.26 * env), rz(0.03 * env)), edge: [0.9, 0.88, 0.8], jit }); depth(false);
      },
    };
  }
  // ---------- T9: ink bleeds out from two points of the engine bay, the mirrored trunk shot inside it (109.4-110.6)
  async function bleed(b) {
    const A = await shot("c05", b), B = await shot("c06", b), cu = [640, 470, 1280, 560];
    return { n: K.SUB, draw: (t, jit) => { const u = inv(109.4, 110.6, t); const M = mirrored(B); full("ink", { A, B: M, a0: cu, b0: cu, cu, rr: 1900 * Math.pow(u, 1.9), q: u, jit }); } };
  }
  // ---------- T10: a dungeon gate opens on the wet floor beside the trunk; the camera falls through into the cabin (117.9-119.1)
  async function gate(b) {
    const A = await shot("c06", b), B = await shot("c08", b);
    return { n: K.SUB, draw: (t, jit) => { const u = inv(117.9, 119.1, t), M = mirrored(A); full("gate", { A: M, B, c: [1480, 820], u, tz: (t - 117.9) * 1.6, jit }); } };
  }
  // ---------- T11: sound-effect letters fly at the camera with the next shot inside them (128-129.2)
  function letterArt(word, px) {
    const lettersArt = mk2d(1920, 1080), fillArt = mk2d(1920, 1080);
    for (const [c, fillOnly] of [[lettersArt, false], [fillArt, true]]) {
      c.save(); c.translate(960, 720); c.rotate(-0.07); c.font = `700 ${px}px ${KR}`; c.textAlign = "center"; c.lineJoin = "round";
      if (!fillOnly) { c.lineWidth = 60; c.strokeStyle = "#0b0a0c"; c.strokeText(word, 0, 0); c.lineWidth = 34; c.strokeStyle = "#fff"; c.strokeText(word, 0, 0); }
      c.fillStyle = "#fff"; c.fillText(word, 0, 0); c.restore();
    }
    // the point deepest inside the letters: the camera dives into it, so the next shot fills the frame
    const d = fillArt.getImageData(0, 0, 1920, 1080).data, inside = (x, y) => x >= 0 && y >= 0 && x < 1920 && y < 1080 && d[(y * 1920 + x) * 4 + 3] > 200;
    let best = [960, 540], bestR = 0;
    for (let y = 200; y < 1000; y += 8) for (let x = 200; x < 1720; x += 8) {
      if (!inside(x, y)) continue; let r = 4; while (r < 200 && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => inside(Math.round(x + Math.cos(k * 0.785) * r), Math.round(y + Math.sin(k * 0.785) * r)))) r += 4;
      if (r > bestR) { bestR = r; best = [x, y]; }
    }
    return { letters: canvasTex(lettersArt), fillM: canvasTex(fillArt), target: best };
  }
  const roar = letterArt("부앙!", 560);
  async function letters(b) {
    const A = await shot("c08", b), B = await shot("c13b", Math.max(b, 128));
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(128, 129.2, t), e = Math.pow(u, 1.7), S = Math.exp(mix(Math.log(0.3), Math.log(45), e)), z = D * (1 / S - 1), k = ss(inv(0.25, 0.9, u));
        const off = [(960 - roar.target[0]) * k, (540 - roar.target[1]) * k];
        full("plain", { A, jit });
        const V = chain(move(0, 0, z), rz(0.25 * (1 - e)), move(off[0], off[1], 0));
        blend(true); grid(roar.letters, V, [-960, -540, 1920, 1080], { text: 1, two: 1, jit }); blend(false);
        grid(B, V, [-960, -540, 1920, 1080], { useM: 1, M: roar.fillM, scr: 1, two: 1, jit });
      },
    };
  }
  // ---------- ending (131.6-160): freeze on the burnout, manga tone, TO BE CONTINUED (overlay), the panel falls away, end card
  const freeze = await still("c13", srcSec("c13b", 131.6));
  async function ending() {
    return {
      n: K.SUB, draw: (t, jit) => {
        full("bg", { mode: 5, t, lo: 1, jit });
        if (t >= 146) return;
        const m = ss(inv(131.6, 132.5, t)), out = io(inv(144.6, 146, t)), push = 1 + 0.045 * io(inv(131.6, 145, t));
        depth(true);
        grid(freeze, chain(move(0, 1500 * out * out, 1400 * out), rz(-0.22 * out), rx(0.5 * out), scale(push)), [-960, -540, 1920, 1080], { mg: 0.82 * m, bord: 10 * m, edge: INK, lit: out, jit });
        depth(false);
      },
    };
  }

  const T = [[0, 8, opening], [19, 21.4, dive1], [30, 32, crack], [37.7, 38.9, blinds], [47.5, 48.9, shatter], [75.6, 78, shadow], [88.2, 89.2, dropIn], [94.6, 95.6, hexes], [100.8, 102, blocks], [109.4, 110.6, bleed], [117.9, 119.1, gate], [128, 129.2, letters], [131.6, 160, ending]];
  const SCENES = [[89.2, 94.6, split1], [95.6, 100.8, split2]];
  async function plan(b) {
    for (const [a, z, f] of T) if (b >= a && b < z) return f(b);
    for (const [a, z, f] of SCENES) if (b >= a && b < z) return f(b);
    const c = CUTS.find(([end]) => b < end), name = c ? c[1] : "c13b";
    if (name === "c06") { const A = await shot("c06", b); return { n: 1, draw: (t, jit) => full(MIR, { A, jit }) }; }
    return K.plain(name)(b);
  }

  // ---------- overlay: anime title, comic caption boxes, arrows, TO BE CONTINUED, end card
  const afont = (c, px, sp = 0) => { c.font = `900 ${px}px AnimeH`; c.letterSpacing = `${sp}px`; c.textBaseline = "alphabetic"; };
  const tw = (c, text, px, sp = 0) => { afont(c, px, sp); return c.measureText(text).width; };
  function ink(c, text, x, y, px, { fill = "#fff", out = INKC, ow = px * 0.16, sp = 0, align = "left", shear = -0.16 } = {}) {
    c.save(); c.translate(x, y); c.transform(1, 0, shear, 1, 0, 0); afont(c, px, sp); c.textAlign = align; c.lineJoin = "round";
    if (ow) { c.lineWidth = ow; c.strokeStyle = out; c.strokeText(text, 0, 0); }
    c.fillStyle = fill; c.fillText(text, 0, 0); c.restore();
  }
  function slab(c, x, y, w, h, fill, { sk = 14, line = 5, shadow = 9, stroke = INKC } = {}) {
    const path = () => { c.beginPath(); c.moveTo(x + sk, y); c.lineTo(x + w + sk, y); c.lineTo(x + w - sk, y + h); c.lineTo(x - sk, y + h); c.closePath(); };
    if (shadow) { c.save(); c.translate(shadow, shadow); path(); c.fillStyle = INKC; c.fill(); c.restore(); }
    path(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); }
  }
  function burst(c, x, y, rx_, ry_, fill, n = 14, seed = 1) {
    c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.7 + 0.12 * rnd(seed + i) : 1; c.lineTo(x + Math.cos(a) * rx_ * r, y + Math.sin(a) * ry_ * r); }
    c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 5; c.strokeStyle = INKC; c.stroke();
  }
  function focusLines(c, cx, cy, rIn, a, col, n = 150, seed = 3) {
    if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const ang = rnd(seed + i) * 6.283, w = 0.004 + rnd(seed + i + 0.5) * 0.012, r0 = rIn * (0.9 + rnd(seed + i + 0.7) * 0.55);
      c.beginPath(); c.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.62); c.lineTo(cx + Math.cos(ang - w) * 2600, cy + Math.sin(ang - w) * 1700); c.lineTo(cx + Math.cos(ang + w) * 2600, cy + Math.sin(ang + w) * 1700); c.closePath(); c.fill();
    }
    c.restore();
  }
  // comic arrow drawn on along a curve (p 0-1), white with an ink outline
  function arrow(c, [x0, y0], [x1, y1], bend, p, a = 1) {
    if (p <= 0.01 || a <= 0) return;
    const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend, N = 40, pts = [];
    for (let i = 0; i <= N; i++) { const s = (p * i) / N; pts.push([(1 - s) * (1 - s) * x0 + 2 * (1 - s) * s * mx + s * s * x1, (1 - s) * (1 - s) * y0 + 2 * (1 - s) * s * my + s * s * y1]); }
    c.save(); c.globalAlpha = a; c.lineCap = "round"; c.lineJoin = "round";
    for (const [w, col] of [[22, INKC], [10, "#fff"]]) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    const [ex, ey] = pts[N], [px, py] = pts[N - 3];
    c.translate(ex, ey); c.rotate(Math.atan2(ey - py, ex - px));
    c.beginPath(); c.moveTo(20, 0); c.lineTo(-32, -28); c.lineTo(-20, 0); c.lineTo(-32, 28); c.closePath(); c.lineWidth = 8; c.strokeStyle = INKC; c.stroke(); c.fillStyle = "#fff"; c.fill();
    c.restore();
  }
  function tag(c, x, y, text, px, fill, color) { const w = tw(c, text, px, 3) + 50; slab(c, x, y, w, px + 26, fill, { sk: 10, line: 5, shadow: 7 }); ink(c, text, x + 25, y + px + 8, px, { fill: color, ow: 0, sp: 3 }); return w; }

  const PARTS = [[49, 57, "SPOILER", [49, 50, 51, 52, 53, 54, 55, 56]], [57, 64, "HOOD", [58, 59, 60, 61, 62]], [64, 70, "SIDE SKIRTS", [65, 67, 69]], [70, 72, "GLASS ROOF", [71]], [72, 75.4, "WHEEL COLOUR", []]];
  function partCard(c, name, idx, badge, al, pop) {
    c.save(); c.globalAlpha = al;
    const w = tw(c, name, 66, 2) + 100;
    tag(c, 70, 112, `PART ${String(idx).padStart(2, "0")} / 05`, 28, YELLOW, INKC);
    slab(c, 56, 178, w, 100, "#fff", { sk: 18, line: 6, shadow: 11 });
    ink(c, name, 100, 252, 66, { fill: INKC, ow: 0, sp: 2 });
    if (badge) { c.save(); c.translate(56 + w + 118, 226); c.scale(1 + 0.2 * pop, 1 + 0.2 * pop); c.rotate(-0.08); burst(c, 0, 0, 118, 80, RED, 16, idx); ink(c, badge, 0, 12, 34, { fill: "#fff", ow: 7, align: "center", sp: 1 }); c.restore(); }
    c.restore();
  }
  function overlay(c, b) {
    let on = false;
    // title on drop 1: an anime episode card
    if (b >= 8 && b < 19) {
      const a = 1 - inv(18.3, 19, b), p = oe((b - 8) / 0.8), s = 1.3 - 0.3 * p;
      c.save(); c.globalAlpha = a;
      focusLines(c, 600, 640, 560, 0.3 * (1 - inv(8.4, 12, b)), "#fff", 160, 11);
      const q = oe((b - 8.4) / 0.6); tag(c, 150 - 400 * (1 - q), 470, "EP. 01", 38, YELLOW, INKC);
      c.save(); c.translate(140, 770); c.scale(s, s); ink(c, "IGRIS", 16, 16, 260, { fill: RED, out: RED, ow: 30, sp: 6 }); ink(c, "IGRIS", 0, 0, 260, { fill: "#fff", ow: 36, sp: 6 }); c.restore();
      const r = oe((b - 8.9) / 0.6), w = tw(c, "SOLO LEVELING EDITION", 46, 4) + 80;
      slab(c, 150 - 1000 * (1 - r), 820, w, 80, INKC, { sk: 18, line: 5, stroke: YELLOW, shadow: 0 }); ink(c, "SOLO LEVELING EDITION", 190 - 1000 * (1 - r), 877, 46, { fill: YELLOW, ow: 0, sp: 4 });
      c.restore(); on = true;
    }
    // sound effect on the shatter
    if (b >= 47.8 && b < 49.2) {
      const p = oe((b - 47.8) / 0.35), a = 1 - inv(48.8, 49.2, b);
      c.save(); c.globalAlpha = a; c.translate(1380, 560); c.rotate(-0.12); c.scale(1.5 - 0.5 * p, 1.5 - 0.5 * p); c.font = `700 300px ${KR}`; c.textAlign = "center"; c.lineJoin = "round";
      c.lineWidth = 46; c.strokeStyle = INKC; c.strokeText("쨍!", 0, 0); c.lineWidth = 20; c.strokeStyle = "#fff"; c.strokeText("쨍!", 0, 0); c.fillStyle = YELLOW; c.fillText("쨍!", 0, 0); c.restore(); on = true;
    }
    const pt = PARTS.find(([a, z]) => b >= a && b < z);
    if (pt) {
      const [a, z, name, sw] = pt, idx = PARTS.indexOf(pt) + 1, k = sw.filter((s) => b >= s).length, al = inv(a, a + 0.25, b) * (1 - inv(z - 0.3, z, b)), pop = Math.exp(-(b - (sw.filter((s) => b >= s).pop() ?? a)) * 7);
      partCard(c, name, idx, sw.length ? `TYPE ${String(Math.max(k, 1)).padStart(2, "0")}` : "ANY COLOUR", al, pop);
      on = true;
    }
    // LED colours: interior and exterior, with arrows onto the sill strip and the cabin (Kishor's note 5)
    if (b >= 81.3 && b < 88.3) {
      const al = inv(81.3, 81.7, b) * (1 - inv(87.8, 88.3, b)), s = srcSec("c09", b), bx = 1150, by = 118;
      c.save(); c.globalAlpha = al;
      slab(c, bx, by, 690, 96, "#fff", { sk: 18, line: 6, shadow: 11 }); ink(c, "LED COLOURS", bx + 44, by + 72, 64, { fill: INKC, ow: 0, sp: 2 });
      slab(c, bx + 30, by + 108, 650, 54, INKC, { sk: 14, line: 4, stroke: YELLOW, shadow: 0 }); ink(c, "INTERIOR + EXTERIOR · CHANGEABLE", bx + 58, by + 146, 30, { fill: YELLOW, ow: 0, sp: 1 });
      const ex = track(LED_EXT, s), cb = track(CABIN, s);
      arrow(c, [bx + 120, by + 176], [ex[0], ex[1] - 34], -0.22, io(inv(81.8, 82.8, b)), 1 - inv(85.4, 85.8, b));
      if (b < 85.8) tag(c, bx - 40, by + 200, "EXTERIOR", 30, YELLOW, INKC);
      arrow(c, [bx + 300, by + 176], [cb[0] + 40, cb[1] - 20], 0.18, io(inv(84.8, 85.8, b)), 1);
      if (b > 85) tag(c, bx + 260, by + 200, "INTERIOR", 30, "#fff", INKC);
      c.restore(); on = true;
    }
    // same headlight animation, night | day, arrows onto one lamp in each panel (note 6)
    if (b >= 89.0 && b < 95.0) {
      const al = inv(89.0, 89.5, b) * (1 - inv(94.3, 94.8, b)), sA = srcSec("c10", b), sB = srcSec("c11", b);
      const lA = track(LAMP.c10R, sA), lB = track(LAMP.c11L, sB), xA = lA[0] - (track(CX.c10, sA)[0] - 480), xB = lB[0] - (track(CX.c11, sB)[0] - 1440);
      c.save(); c.globalAlpha = al;
      const w = tw(c, "SAME HEADLIGHT ANIMATION", 50, 3) + 90;
      slab(c, 960 - w / 2, 104, w, 90, INKC, { sk: 18, line: 5, stroke: YELLOW, shadow: 0 }); ink(c, "SAME HEADLIGHT ANIMATION", 960, 166, 50, { fill: "#fff", ow: 0, sp: 3, align: "center" });
      arrow(c, [960 - w / 2 + 150, 206], [xA - 20, lA[1] - 60], 0.16, io(inv(90, 91, b)));
      arrow(c, [960 + w / 2 - 150, 206], [xB + 20, lB[1] - 60], -0.16, io(inv(90, 91, b)));
      tag(c, 90, 930, "NIGHT", 40, INKC, YELLOW); tag(c, 1650, 930, "DAY", 40, "#fff", INKC);
      c.restore(); on = true;
    }
    // the roof screen from both sides
    if (b >= 96.0 && b < 100.6) {
      const al = inv(96, 96.5, b) * (1 - inv(100.1, 100.6, b));
      c.save(); c.globalAlpha = al;
      const w = tw(c, "ROOF SCREEN · BOTH SIDES", 46, 3) + 90;
      slab(c, 960 - w / 2, 104, w, 84, "#fff", { sk: 18, line: 6, shadow: 10 }); ink(c, "ROOF SCREEN · BOTH SIDES", 960, 162, 46, { fill: INKC, ow: 0, sp: 3, align: "center" });
      tag(c, 90, 930, "LEFT VIEW", 38, YELLOW, INKC); tag(c, 1500, 930, "RIGHT VIEW", 38, YELLOW, INKC);
      c.restore(); on = true;
    }
    // TO BE CONTINUED on the freeze frame (note 9)
    if (b >= 131.6 && b < 146) {
      const al = 1 - inv(144.0, 144.6, b);
      c.save(); c.globalAlpha = al;
      focusLines(c, 1150, 470, 420, 0.55 * inv(131.6, 131.9, b), INKC, 170, 7);
      const lb = io(inv(131.7, 132.3, b));
      c.fillStyle = INKC; c.beginPath(); c.moveTo(0, 0); c.lineTo(1920, 0); c.lineTo(1920, 60 * lb); c.lineTo(0, 110 * lb); c.fill();
      c.beginPath(); c.moveTo(0, 1080); c.lineTo(1920, 1080); c.lineTo(1920, 1080 - 110 * lb); c.lineTo(0, 1080 - 60 * lb); c.fill();
      const q = oe((b - 132.3) / 0.9), off = 1900 * (1 - q), pw = tw(c, "TO BE CONTINUED", 104, 4) + 120;
      slab(c, 90 + off, 770, pw, 140, INKC, { sk: 34, line: 7, stroke: YELLOW, shadow: 12 });
      ink(c, "TO BE CONTINUED", 150 + off, 878, 104, { fill: "#fff", ow: 0, sp: 4 });
      for (let i = 0; i < 3; i++) {
        const x = 90 + pw + 70 + i * 62 + off, lit = ((b * 1.2 - i * 0.28) % 1 + 1) % 1 < 0.55 ? 1 : 0.35;
        c.save(); c.globalAlpha = al * lit; c.beginPath(); c.moveTo(x, 790); c.lineTo(x + 52, 840); c.lineTo(x, 890); c.lineTo(x + 18, 840); c.closePath(); c.fillStyle = YELLOW; c.fill(); c.lineWidth = 6; c.strokeStyle = INKC; c.stroke(); c.restore();
      }
      const r = oe((b - 133.2) / 0.7);
      c.globalAlpha = al * r;
      slab(c, 120, 640, 500, 100, "#fff", { sk: 16, line: 6, shadow: 10 });
      c.save(); c.translate(160, 712); c.transform(1, 0, -0.12, 1, 0, 0); c.font = `700 58px ${KR}`; c.fillStyle = INKC; c.fillText("다음 화에 계속", 0, 0); c.restore();
      tag(c, 120 + 520, 664, "NEXT: EP. 02", 30, YELLOW, INKC);
      c.restore(); on = true;
    }
    on = endCard(c, b, 146) || on;
    return on;
  }
  return { plan, overlay };
}
