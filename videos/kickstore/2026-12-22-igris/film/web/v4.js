// Version 4, "WEBTOON": the film is read as a vertical comic strip (Solo Leveling began as a webtoon).
// Music: Unholy Knight beats 60-136, then 196 on (drop 1 at 8, edit at 76, drop 2 at 92).
// Opening: a strip of panels scrolls past, the camera dives into the live panel on drop 1.
// Transitions: back out to the strip and down into the next panel (19, 75.4), the frame cracks into comic panels that fall (30),
// a page turn (47.6), sound-effect letters fly at the camera with the next shot inside them (95).
// Ending: back out to the strip, TO BE CONTINUED, the strip falls away into the dark end card.
export const MARK = [8, 151.5];
export const MUSIC = { parts: [[60, 136], [196, 290]], drops: [8, 92] };
export const SHOTS = {
  c13: ["c13", [[4, 0], [20, 6.86]]],
  c02: ["c02", [[20, 0], [30.9, 4.67]]],
  c12: ["c12", [[30.6, 0], [38.9, 3.55]]],
  c01: ["c01", [[38.9, 0], [48.9, 4.29]]],
  c14: ["c14", [[48, 0], [49, 0.633], [50, 1.45], [51, 2.1], [52, 2.85], [53, 3.5], [54, 4.083], [55, 4.733], [56, 5.4], [57, 5.95]]],
  c16: ["c16", [[57, 0.1], [58, 0.667], [59, 1.567], [60, 2.383], [61, 3.167], [62, 3.967], [64, 5.0]]],
  c15: ["c15", [[64, 0.5], [65, 1.117], [67, 2.633], [69, 3.917], [70, 4.6]]],
  c17: ["c17", [[70, 0.6], [71, 1.267], [72, 2.0]]],
  c18: ["c18", [[72, 0.6], [76.6, 3.0]]],
  c07: ["c07", [[76.6, 0], [81, 1.85]]],
  c09: ["c09", [[81, 0.2], [88.4, 3.4]]],
  c10: ["c10", [[88.4, 0.5], [92, 2.2], [95.4, 3.75]]],
  c11: ["c11", [[95.4, 0], [104, 3.7]]],
  c03: ["c03", [[104, 0.1], [111, 3.1]]],
  c04: ["c04", [[111, 0.1], [118, 3.15]]],
  c05: ["c05", [[118, 0.4], [126, 3.9]]],
  c06: ["c06", [[126, 0.4], [134, 3.9]]],
  c08: ["c08", [[134, 0.3], [142.6, 4.0]]],
};
export const USE = { c13: [4, 21.4], c02: [20, 30.9], c12: [30.6, 38.9], c01: [38.9, 48.9], c14: [48, 57], c16: [57, 64], c15: [64, 70], c17: [70, 72], c18: [72, 76.6], c07: [76.6, 81], c09: [81, 88.4], c10: [88.4, 95.4], c11: [95.4, 104], c03: [104, 111], c04: [111, 118], c05: [118, 126], c06: [126, 134], c08: [134, 142.6] };
const CUTS = [[19, "c13"], [30, "c02"], [38.9, "c12"], [47.6, "c01"], [57, "c14"], [64, "c16"], [70, "c15"], [72, "c17"], [75.4, "c18"], [81, "c07"], [88.4, "c09"], [95, "c10"], [104, "c11"], [111, "c03"], [118, "c04"], [126, "c05"], [134, "c06"], [142, "c08"]];
const YELLOW = "#f5c518", KR = '"Malgun Gothic"';

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, rnd, chain, move, rx, ry, rz, scale, grid, full, tiles, depth, blend, shot, still, mk2d, font, canvasTex, endCard, D, gl } = K;
  const INK = [0.006, 0.005, 0.007], PAPER = 0.8;
  // ---------- art for the strip: sound-effect panels (Korean onomatopoeia), drawn once
  function sfxPanel(h, word, tilt = -0.08, lines = true) {
    const c = mk2d(1920, h); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 1920, h);
    if (lines) { c.strokeStyle = "rgba(10,10,12,.85)"; for (let i = 0; i < 160; i++) { const a = rnd(i) * 6.283, r0 = 260 + rnd(i + 0.3) * 260; c.lineWidth = 1 + rnd(i + 0.6) * 5; c.beginPath(); c.moveTo(960 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0 * 0.6); c.lineTo(960 + Math.cos(a) * 1500, h / 2 + Math.sin(a) * 1000); c.stroke(); } }
    c.save(); c.translate(960, h / 2 + h * 0.18); c.rotate(tilt); c.font = `700 ${Math.round(h * 0.55)}px ${KR}`; c.textAlign = "center"; c.lineJoin = "round";
    c.lineWidth = h * 0.09; c.strokeStyle = "#fff"; c.strokeText(word, 0, 0); c.lineWidth = h * 0.035; c.strokeStyle = "#0b0a0c"; c.strokeText(word, 0, 0); c.fillStyle = "#0b0a0c"; c.fillText(word, 0, 0); c.restore();
    return canvasTex(c);
  }
  const paper = (() => { const c = mk2d(512, 512); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "120,100,70" : "255,255,255"},.05)`; c.fillRect(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, 3 + rnd(i + 0.3) * 60, 2 + rnd(i + 0.4) * 10); } return K.texture(c.canvas, gl.REPEAT); })();
  const ART = { vroom: sfxPanel(700, "부우웅"), bang: sfxPanel(760, "쾅!", 0.07), rumble: sfxPanel(620, "두근", -0.05, false), end: null };
  { const c = mk2d(1920, 900); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 1920, 900); c.fillStyle = "#0b0a0c"; font(c, 150, 900, 12); c.textAlign = "center"; c.fillText("TO BE CONTINUED ...", 960, 500); font(c, 46, 700, 14); c.fillText("IGRIS  ·  SOLO LEVELING EDITION", 960, 610); ART.end = canvasTex(c); }
  // a strip is a list of panels [y (top), h, texture, tone, uv rect]; the camera looks at world y = camY from dist
  function strip(list, camY, dist, tilt, jit, roll = 0) {
    const V = chain(move(0, 0, dist), rz(roll), rx(tilt), move(0, -camY, 0));
    depth(true);
    grid(paper, chain(V, move(0, 0, 2)), [-1400, camY - 9000, 2800, 18000], { uvr: [0, 0, 6, 36], jit, dim: PAPER });
    for (const [y, h, T, mg = 0, uvr = [0, 0, 1, 1]] of list) grid(T, V, [-960, y, 1920, h], { mg, uvr, bord: 9, edge: INK, jit });
    depth(false);
  }
  const crop = (h) => { const v = h / 1080; return [0, (1 - v) / 2, 1, v]; }; // a shot cropped to a shorter panel
  // camera path: pull back, travel along the strip, dive into the panel at targetY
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
        full("bg", { mode: 2, t, lo: 1 });
        strip(L, mix(-4100, 0, io(inv(0, 6.4, t))), 2600 * Math.pow(e, 1.1) * (0.9 + 0.1 * Math.cos(u * 3)), 0.18 * e, jit, -0.04 * e);
      },
    };
  }
  // ---------- T1 / T4: back out to the strip and down into the next panel
  function panelDive(a0, a1, An, Bn, mid, holdA = 99) {
    return async (b) => {
      const A = await shot(An, Math.min(b, holdA)), B = await shot(Bn, b), Y = 1080 + 140 + mid[1] + 140;
      const L = [[-540, 1080, A], [540 + 140, mid[1], mid[0], mid[2] || 0, mid[3]], [Y - 540, 1080, B]];
      return {
        n: K.SUB, draw: (t, jit) => {
          const u = inv(a0, a1, t), c = travel(u, 0, Y);
          L[0][3] = ss(u * 3.5); L[2][3] = 1 - ss((u - 0.62) / 0.3);
          full("bg", { mode: 2, t, lo: 1 }); strip(L, c.camY, c.dist, c.tilt, jit, c.roll);
        },
      };
    };
  }
  const st02 = await still("c02", 3.0), st07 = await still("c07", 1.4);
  const dive1 = panelDive(19, 21.4, "c13", "c02", [ART.bang, 760]);
  const dive2 = panelDive(75.4, 77.6, "c18", "c07", [st07, 700, 1, crop(700)], 76.6);
  // ---------- T2 the frame cracks into comic panels that fall away (30-32)
  async function crack(b) {
    const A = await shot("c02", Math.min(b, 30.9)), B = await shot("c12", Math.max(b, 30.6));
    return { n: K.SUB, draw: (t, jit) => { const u = inv(30, 32, t); full("plain", { A: B, jit }); depth(true); tiles({ A, B: A, mode: 1, T: u, cnt: [4, 3], gut: 16 * ss(u / 0.3), jit }); depth(false); } };
  }
  // ---------- T3 page turn (47.6-49.2)
  async function page(b) {
    const A = await shot("c01", Math.min(b, 48.9)), B = await shot("c14", b);
    return {
      n: K.SUB, draw: (t, jit) => {
        const turn = io(inv(47.6, 49.2, t));
        full("plain", { A: B, jit });
        if (turn < 0.999) { depth(true); grid(A, move(-960, 0, 0), [0, -540, 1920, 1080], { kind: 2, bp: [-Math.PI * Math.pow(turn, 1.5), -(Math.PI * (Math.pow(turn, 0.72) - Math.pow(turn, 1.5))) / 1920, 0.5 * Math.sin(Math.PI * turn), 0], lit: 0.6 * ss(turn * 6), back: [0.72, 0.69, 0.64], jit }); depth(false); }
      },
    };
  }
  // ---------- T5 sound-effect letters fly at the camera with the next shot inside them (95-96.8)
  const WORD = "번쩍!";
  const lettersArt = mk2d(1920, 1080), fillArt = mk2d(1920, 1080);
  for (const [c, fillOnly] of [[lettersArt, false], [fillArt, true]]) {
    c.save(); c.translate(960, 700); c.rotate(-0.07); c.font = `700 560px ${KR}`; c.textAlign = "center"; c.lineJoin = "round";
    if (!fillOnly) { c.lineWidth = 60; c.strokeStyle = "#0b0a0c"; c.strokeText(WORD, 0, 0); c.lineWidth = 34; c.strokeStyle = "#fff"; c.strokeText(WORD, 0, 0); }
    c.fillStyle = "#fff"; c.fillText(WORD, 0, 0); c.restore();
  }
  const letters = canvasTex(lettersArt), fillM = canvasTex(fillArt);
  // the point deepest inside the letters: the camera dives into it, so the next shot fills the frame
  const target = (() => {
    const d = fillArt.getImageData(0, 0, 1920, 1080).data, inside = (x, y) => x >= 0 && y >= 0 && x < 1920 && y < 1080 && d[(y * 1920 + x) * 4 + 3] > 200;
    let best = [960, 540], bestR = 0;
    for (let y = 200; y < 1000; y += 8) for (let x = 200; x < 1720; x += 8) {
      if (!inside(x, y)) continue; let r = 4; while (r < 200 && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => inside(Math.round(x + Math.cos(k * 0.785) * r), Math.round(y + Math.sin(k * 0.785) * r)))) r += 4;
      if (r > bestR) { bestR = r; best = [x, y]; }
    }
    return best;
  })();
  async function sfx(b) {
    const A = await shot("c10", Math.min(b, 95.4)), B = await shot("c11", Math.max(b, 95.4));
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(95, 96.8, t), e = Math.pow(u, 1.7), S = Math.exp(mix(Math.log(0.3), Math.log(45), e)), z = D * (1 / S - 1), k = ss(inv(0.25, 0.9, u));
        const off = [(960 - target[0]) * k, (540 - target[1]) * k];
        full("plain", { A, jit });
        const V = chain(move(0, 0, z), rz(0.25 * (1 - e)), move(off[0], off[1], 0));
        blend(true); grid(letters, V, [-960, -540, 1920, 1080], { text: 1, two: 1, jit }); blend(false);
        grid(B, V, [-960, -540, 1920, 1080], { useM: 1, M: fillM, scr: 1, two: 1, jit });
      },
    };
  }
  // ---------- ending (142-152): back out to the strip, TO BE CONTINUED, the strip falls into the dark
  const st05 = await still("c05", 2.2), st06 = await still("c06", 2.0);
  async function ending(b) {
    const A = await shot("c08", Math.min(b, 142.6));
    const L = [[-1200 - 1020, 860, st06, 1, crop(860)], [-540, 1080, A], [540 + 140, 900, ART.end]];
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(142, 146.5, t), out = inv(149, 152.4, t), pull = io(u), camY = mix(0, 1130, io(inv(144, 147.5, t)));
        L[1][3] = ss(u * 2);
        full("bg", { mode: 5, t, lo: 1 });
        if (out < 1) { full("bg", { mode: 2, t, lo: 1 - io(out) }); strip(L, camY, mix(0, 2000, pull) + 9000 * Math.pow(out, 2.2), 0.14 * pull + 0.5 * out, jit, -0.03 * pull - 0.25 * out); }
      },
    };
  }

  const T = [[0, 8, opening], [19, 21.4, dive1], [30, 32, crack], [47.6, 49.2, page], [75.4, 77.6, dive2], [95, 96.8, sfx], [142, 170, ending]];
  async function plan(b) {
    for (const [a, z, f] of T) if (b >= a && b < z) return f(b);
    const c = CUTS.find(([end]) => b < end);
    return K.plain(c ? c[1] : "c08")(b);
  }
  // ---------- overlay: comic title, caption boxes, end card
  const PARTS = [[49, 57, "SPOILER", [49, 50, 51, 52, 53, 54, 55, 56]], [57, 64, "HOOD", [58, 59, 60, 61, 62]], [64, 70, "SIDE SKIRTS", [65, 67, 69]], [70, 72, "GLASS ROOF", [71]], [72, 75.4, "WHEEL COLOUR", []]];
  function caption(c, x, y, text, sub, a, s) {
    c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(-0.035); c.scale(s, s); font(c, 54, 900, 3);
    const w = Math.max(c.measureText(text).width, 200) + 70;
    c.fillStyle = "#0b0a0c"; c.fillRect(8, 8, w, sub ? 150 : 100); c.fillStyle = YELLOW; c.fillRect(0, 0, w, sub ? 150 : 100); c.lineWidth = 5; c.strokeStyle = "#0b0a0c"; c.strokeRect(0, 0, w, sub ? 150 : 100);
    c.fillStyle = "#0b0a0c"; c.fillText(text, 34, 72); if (sub) { font(c, 34, 800, 6); c.fillText(sub, 36, 124); }
    c.restore();
  }
  function overlay(c, b) {
    let on = false;
    if (b >= 8 && b < 19) {
      const a = 1 - inv(18.3, 19, b), p = oe((b - 8) / 0.9);
      c.save(); c.globalAlpha = a; c.translate(560, 800); c.rotate(-0.06); c.scale(1.4 - 0.4 * p, 1.4 - 0.4 * p); font(c, 260, 900, 8); c.textAlign = "center"; c.lineJoin = "round";
      c.lineWidth = 34; c.strokeStyle = "#0b0a0c"; c.strokeText("IGRIS", 0, 0); c.lineWidth = 12; c.strokeStyle = "#fff"; c.strokeText("IGRIS", 0, 0); c.fillStyle = "#fff"; c.fillText("IGRIS", 0, 0); c.restore();
      caption(c, 300, 860, "SOLO LEVELING EDITION", null, a * oe((b - 8.8) / 0.6), 0.75);
      on = true;
    }
    const p = PARTS.find(([a, z]) => b >= a && b < z);
    if (p) {
      const [a, z, name, sw] = p, k = sw.filter((s) => b >= s).length, al = inv(a, a + 0.25, b) * (1 - inv(z - 0.3, z, b)), pop = Math.exp(-(b - (sw.filter((s) => b >= s).pop() ?? a)) * 7);
      caption(c, 60, 100, name, sw.length ? `TYPE ${String(k).padStart(2, "0")}` : "ANY COLOUR", al, 1 + 0.06 * pop);
      on = true;
    }
    on = endCard(c, b, 151.5) || on;
    return on;
  }
  return { plan, overlay };
}
