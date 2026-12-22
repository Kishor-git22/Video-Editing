// Version 3, "SHADOW": the shadow-extraction mood. Music: Unholy Knight beats 36-136, then 204 on (drop 1 at 32, edit at 100, drop 2 at 108).
// Opening: lights of the car seen through drifting shadow smoke, then the smoke gathers into ARISE and bursts into the first shot.
// Transitions: the car breaks into shadow particles and lands as the next shot (43), box turn (53.2), the frame falls flat as a floor
// and the next one rises from it (71), a wall of shadow rushes past the camera over the music edit (99.6), shadow ink match on the lamps (106.2).
// Ending: the last shot flies apart into the KICK STORE wordmark of the end card.
export const MARK = [32, 151.2];
export const MUSIC = { parts: [[36, 136], [204, 274]], drops: [32, 108] };
export const SHOTS = {
  c09: ["c09", [[4, 0.05], [13, 3.93]]],
  c07: ["c07", [[13, 0], [17.3, 1.84]]],
  c08: ["c08", [[17.3, 0.3], [24.5, 3.38]]],
  c13: ["c13", [[32, 0.3], [44, 5.44]]],
  c01: ["c01", [[44.5, 0], [54.7, 4.37]]],
  c02: ["c02", [[53.2, 0], [64, 4.63]]],
  c12: ["c12", [[64, 0], [72, 3.43]]],
  c14: ["c14", [[72, 0], [73, 0.633], [74, 1.45], [75, 2.1], [76, 2.85], [77, 3.5], [78, 4.083], [79, 4.733], [80, 5.4], [81, 5.95]]],
  c16: ["c16", [[81, 0.1], [82, 0.667], [83, 1.567], [84, 2.383], [85, 3.167], [86, 3.967], [88, 5.0]]],
  c15: ["c15", [[88, 0.5], [89, 1.117], [91, 2.633], [93, 3.917], [94, 4.6]]],
  c17: ["c17", [[94, 0.6], [95, 1.267], [96, 2.0]]],
  c18: ["c18", [[96, 0.9], [100.6, 3.25]]],
  c11: ["c11", [[100.6, 0], [107, 2.74]]],
  c10: ["c10", [[106.4, 1.51], [108, 2.2], [111.5, 3.75]]],
  c05: ["c05", [[111.5, 0.05], [121.5, 4.33]]],
  c06: ["c06", [[121.5, 0.05], [131.5, 4.33]]],
  c03: ["c03", [[131.5, 0], [139.5, 3.43]]],
  c04: ["c04", [[139.5, 0], [147, 3.25]]],
};
export const USE = { c09: [4, 13], c07: [13, 17.3], c08: [17.3, 24.5], c13: [32, 46.4], c01: [44.5, 54.7], c02: [53.2, 64], c12: [64, 72], c14: [72, 81], c16: [81, 88], c15: [88, 94], c17: [94, 96], c18: [96, 100.6], c11: [100.6, 107.8], c10: [106.4, 111.5], c05: [111.5, 121.5], c06: [121.5, 131.5], c03: [131.5, 139.5], c04: [139.5, 147] };
const CUTS = [[43, "c13"], [53.2, "c01"], [64, "c02"], [71, "c12"], [81, "c14"], [88, "c16"], [94, "c15"], [96, "c17"], [99.6, "c18"], [106.2, "c11"], [111.5, "c10"], [121.5, "c05"], [131.5, "c06"], [139.5, "c03"], [146, "c04"]];
const VIOLET = "#9b6bff";

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, rnd, chain, move, rx, ry, rz, scale, grid, full, dust, depth, blend, shot, mk2d, font, canvasTex, textPoints, endCard, gl } = K;
  // ---------- opening (0-32): smoke, the car's lights through it, ARISE
  const arise = textPoints((c) => { font(c, 330, 900, 30); c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("ARISE", 975, 660); });
  const opening = async (b) => {
    const name = b < 13 ? "c09" : b < 17.3 ? "c07" : "c08", A = await shot(name, Math.min(b, 24.4)), B = await shot("c13", 32);
    const show = inv(4, 6, b) * (1 - inv(22.6, 24.4, b)) * (name === "c07" ? 0.85 : 1), thick = 0.62 - 0.3 * inv(4, 8, b) + 0.25 * inv(20, 24, b);
    return {
      n: b > 22.5 ? K.SUB : 1, open: 0.5, draw: (t, jit) => {
        full("smoke", { A, t, show, thick, jit });
        if (t > 22.5) { depth(false); dust({ A: B, B, TP: arise.t, np: arise.n, mode: 1, T: t, ph: [23, 26.5, 30.4, 31.6], jit }); }
      },
    };
  };
  // ---------- T1 shadow particles (43-46.4)
  const shatter = async (b) => {
    const A = await shot("c13", b), B = await shot("c01", b);
    return { n: K.SUB, draw: (t, jit) => { full("bg", { mode: 1, t, lo: 1 }); depth(true); dust({ A, B, mode: 0, T: inv(43, 46.4, t), jit }); depth(false); } };
  };
  // ---------- T2 box turn (53.2-54.7): the next shot is the side of a box the shot is printed on
  const box = async (b) => {
    const A = await shot("c01", b), B = await shot("c02", b);
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(53.2, 54.7, t), e = io(u), pull = Math.sin(Math.PI * u);
        full("bg", { mode: 1, t, lo: 1 });
        const Vc = chain(move(0, 0, 900 * pull + 960), ry(e * Math.PI / 2), move(0, 0, -960));
        depth(true);
        grid(A, Vc, [-960, -540, 1920, 1080], { lit: 0.8, jit });
        grid(B, chain(Vc, move(960, 0, 960), ry(-Math.PI / 2)), [-960, -540, 1920, 1080], { lit: 0.8, jit, two: 1 });
        depth(false);
      },
    };
  };
  // ---------- T3 the frame falls flat as a floor, the next shot rises from it (71-73)
  const floor = async (b) => {
    const A = await shot("c12", Math.min(b, 72)), B = await shot("c14", Math.max(b, 72));
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(71, 73, t), fa = Math.pow(inv(0, 0.5, u), 1.8), rb = io(inv(0.45, 1, u)), Z = 1500, cam = io(inv(0.15, 1, u));
        full("bg", { mode: 1, t, lo: 1 });
        const V = chain(move(0, -200 * Math.sin(Math.PI * cam), -Z * cam), rx(0.3 * Math.sin(Math.PI * cam)));
        depth(true);
        if (fa < 1 || u < 0.6) grid(A, chain(V, move(0, 540, 0), rx(fa * 1.0), move(0, -540, 0)), [-960, -540, 1920, 1080], { lit: 0.9, dim: 1 - 0.5 * fa, jit, two: 1 });
        if (u > 0.4) grid(B, chain(V, move(0, 540, Z), rx(-(1 - rb) * Math.PI / 2), move(0, -540, 0)), [-960, -540, 1920, 1080], { lit: 0.9, jit, two: 1 });
        depth(false);
      },
    };
  };
  // ---------- T4 shadow rushes past the camera (99.6-101.6), hides the music edit at 100
  const sc = mk2d(512, 512);
  { // a wisp of shadow smoke: value noise, fading to the edge
    const img = sc.createImageData(512, 512), hsh = (x, y) => rnd(x * 57.1 + y * 113.7), vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hsh(i, j), hsh(i + 1, j), u), mix(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
    for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
      let n = 0, amp = 0.5, f = 1 / 64; for (let o = 0; o < 5; o++) { n += amp * vn(x * f, y * f); amp *= 0.5; f *= 2; }
      const r = Math.hypot(x - 256, y - 256) / 256, al = sat((n - 0.38) * 2.6) * sat(1 - r * r) * 0.85, k = (y * 512 + x) * 4;
      img.data[k] = 6 + 30 * n; img.data[k + 1] = 2 + 8 * n; img.data[k + 2] = 12 + 55 * n; img.data[k + 3] = 255 * Math.min(1, al * 1.3);
    }
    sc.putImageData(img, 0, 0);
  }
  const puff = canvasTex(sc);
  const PUFFS = Array.from({ length: 80 }, (_, i) => ({ x: (rnd(i + 0.1) - 0.5) * 3600, y: (rnd(i + 0.3) - 0.5) * 2000, t0: 0.02 + rnd(i + 0.7) * 0.26, s: 1.3 + rnd(i + 0.9) * 1.8, r: rnd(i + 0.4) * 6 }));
  const rush = async (b) => {
    const A = await shot("c18", Math.min(b, 100.6)), B = await shot("c11", b);
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(99.6, 101.6, t);
        full("plain", { A: u < 0.5 ? A : B, jit });
        blend(true);
        for (const p of [...PUFFS].sort((a, c) => c.t0 - a.t0)) {
          const k = (u - p.t0) / 0.5; if (k <= 0 || k >= 1) continue;
          const z = mix(4200, -1500, k);
          grid(puff, chain(move(p.x * (1 - 0.3 * k), p.y * (1 - 0.3 * k), z), rz(p.r + k), scale(p.s * 2.2)), [-256, -256, 512, 512], { text: 1, two: 1, jit, alpha: Math.sin(Math.PI * k) });
        }
        blend(false);
      },
    };
  };
  // ---------- T5 shadow ink from the lamps of the day shot into the lamps of the night shot (106.2-107.8)
  const A_L = [670, 600, 1380, 584], B_L = [745, 630, 1455, 602];
  const ink = async (b) => {
    const A = await shot("c11", Math.min(b, 107)), B = await shot("c10", b);
    return { n: K.SUB, draw: (t, jit) => { const u = inv(106.2, 107.8, t), v = sat(u / 0.74), q = ss(v) * 0.5 + 0.5 * io(v); full("ink", { A, B, jit, a0: A_L, b0: B_L, cu: A_L.map((x, i) => mix(x, B_L[i], q)), q, rr: 2300 * Math.pow(inv(0.1, 1, u), 1.9) }); } };
  };
  // ---------- ending: the last shot flies into the wordmark (146-151.6), then the end card
  const word = textPoints((c) => { font(c, 96, 900, 10); c.fillStyle = "#fff"; c.fillText("KICK STORE", 110, 560); });
  const ending = async (b) => {
    const A = await shot("c04", Math.min(b, 147));
    return { n: K.SUB, draw: (t, jit) => { full("bg", { mode: 1, t, lo: inv(146, 148, t) }); if (t < 151.8) { depth(false); dust({ A, B: A, TP: word.t, np: word.n, mode: 2, T: inv(146, 151, t), jit }); } } };
  };

  const T = [[0, 32, opening], [43, 46.4, shatter], [53.2, 54.7, box], [71, 73, floor], [99.6, 101.6, rush], [106.2, 107.8, ink], [146, 170, ending]];
  async function plan(b) {
    for (const [a, z, f] of T) if (b >= a && b < z) return f(b);
    const c = CUTS.find(([end]) => b < end);
    return K.plain(c ? c[1] : "c04")(b);
  }
  // ---------- overlay: title rising out of the shadow, part labels, end card
  const PARTS = [[72.4, 81, "SPOILER", [73, 74, 75, 76, 77, 78, 79, 80]], [81, 88, "HOOD", [82, 83, 84, 85, 86]], [88, 94, "SIDE SKIRTS", [89, 91, 93]], [94, 96, "GLASS ROOF", [95]], [96, 99.6, "WHEEL COLOUR", []]];
  function overlay(c, b) {
    let on = false;
    if (b >= 32 && b < 43) {
      const a = 1 - inv(42.2, 43, b), g = c.createRadialGradient(560, 760, 0, 560, 760, 800);
      g.addColorStop(0, `rgba(4,0,10,${0.6 * a})`); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 200, 1500, 880);
      c.save(); c.beginPath(); c.rect(0, 560, 1920, 312); c.clip(); font(c, 250, 900, 34);
      let x0 = 120; [..."IGRIS"].forEach((ch, i) => { const p = oe((b - 32.1 - i * 0.16) / 1.4); c.globalAlpha = a * sat(p * 2); c.shadowColor = VIOLET; c.shadowBlur = 40 * (1 - p) + 18; c.fillStyle = "#fff"; c.fillText(ch, x0, 840 + (1 - p) * 300); x0 += c.measureText(ch).width + 34; });
      c.restore(); c.globalAlpha = a * oe((b - 33.4) / 1.2); font(c, 38, 700, 14); c.fillStyle = "#d9ccff"; c.fillText("SOLO LEVELING EDITION", 128, 920);
      on = true;
    }
    const p = PARTS.find(([a, z]) => b >= a && b < z);
    if (p) {
      const [a, z, name, sw] = p, k = sw.filter((s) => b >= s).length, al = inv(a, a + 0.4, b) * (1 - inv(z - 0.35, z, b));
      c.globalAlpha = al; c.shadowColor = "rgba(0,0,0,.85)"; c.shadowBlur = 16; font(c, 60, 800, 6); c.fillStyle = "#fff"; c.fillText(name, 96, 970);
      c.shadowBlur = 0; c.fillStyle = VIOLET; c.fillRect(100, 992, 360 * oe((b - a) / 0.8), 5);
      if (sw.length) { font(c, 34, 700, 6); c.fillStyle = "#d9ccff"; c.fillText(String(k + 1).padStart(2, "0"), 480, 1004); }
      on = true;
    }
    on = endCard(c, b, 151.2) || on;
    return on;
  }
  return { plan, overlay };
}
