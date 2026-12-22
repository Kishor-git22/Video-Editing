// Version 2, "SYSTEM": the car arrives as a game-menu notification. Music: Unholy Knight beats 48-136, then 204 on.
// Opening: a system window boots and types, the first shot plays in its pane, the camera dives in on drop 1 (beat 20).
// Transitions: hexagon tiles flip over (27.4), window to window (36.2), voxel columns over the music edit (87),
// ending: pull back out of the last shot into a wall of floating system windows under the end card.
export const MARK = [20, 155.5];
export const MUSIC = { parts: [[48, 136], [204, 286]], drops: [20, 96] };
export const SHOTS = {
  c13: ["c13", [[9, 0], [29, 8.571]]],
  c02: ["c02", [[27.4, 0], [38.3, 4.67]]],
  c01: ["c01", [[36.8, 0], [47, 4.37]]],
  c12: ["c12", [[47, 0], [55, 3.43]]],
  c14: ["c14", [[55, 0], [56, 0.633], [57, 1.45], [58, 2.1], [59, 2.85], [60, 3.5], [61, 4.083], [62, 4.733], [63, 5.4], [64, 5.95]]],
  c16: ["c16", [[64, 0.1], [65, 0.667], [66, 1.567], [67, 2.383], [68, 3.167], [69, 3.967], [71, 5.0]]],
  c15: ["c15", [[71, 0.5], [72, 1.117], [74, 2.633], [76, 3.917], [77, 4.6]]],
  c17: ["c17", [[77, 0.6], [78, 1.267], [79, 2.0]]],
  c18: ["c18", [[79, 0], [88.4, 4.06]]],
  c07: ["c07", [[87.8, 0], [92, 1.83]]],
  c10: ["c10", [[92, 0.45], [96, 2.2], [99.5, 3.75]]],
  c11: ["c11", [[99.5, 0], [108, 3.7]]],
  c03: ["c03", [[108, 0.2], [114, 2.8]]],
  c04: ["c04", [[114, 0.2], [120, 2.8]]],
  c05: ["c05", [[120, 0.4], [128, 3.9]]],
  c06: ["c06", [[128, 0.4], [136, 3.9]]],
  c08: ["c08", [[136, 0.5], [144, 4.0]]],
  c09: ["c09", [[144, 0], [154.4, 4.46]]],
};
// beats where each shot is on screen (transitions included), for the reuse and speed check
export const USE = { c13: [9, 29.6], c02: [27.4, 38.3], c01: [36.8, 47], c12: [47, 55], c14: [55, 64], c16: [64, 71], c15: [71, 77], c17: [77, 79], c18: [79, 88.4], c07: [87.8, 92], c10: [92, 99.5], c11: [99.5, 108], c03: [108, 114], c04: [114, 120], c05: [120, 128], c06: [128, 136], c08: [136, 144], c09: [144, 154.4] };
const CUTS = [[27.4, "c13"], [36.2, "c02"], [47, "c01"], [55, "c12"], [64, "c14"], [71, "c16"], [77, "c15"], [79, "c17"], [87, "c18"], [92, "c07"], [99.5, "c10"], [108, "c11"], [114, "c03"], [120, "c04"], [128, "c05"], [136, "c06"], [144, "c08"], [150, "c09"]];
const CYAN = "#5fd0ff";

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, chain, move, rx, ry, rz, scale, grid, full, tiles, vox, depth, blend, shot, still, mk2d, upload, font, endCard, P, D, gl } = K;
  // ---------- the system window: 1400 x 940 px, pane (60, 150, 1280, 720)
  const WW = 1400, WH = 940, PANE = [60, 150, 1280, 720], PC = [700, 510];
  function windowArt(c, { border = 1, head = 1, lines = [], typed = 99, footer = "", fa = 1 }) {
    c.clearRect(0, 0, WW, WH);
    const chamfer = (x, y, w, h, k) => { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w - k, y); c.lineTo(x + w, y + k); c.lineTo(x + w, y + h - k); c.lineTo(x + w - k, y + h); c.lineTo(x + k, y + h); c.lineTo(x, y + h - k); c.lineTo(x, y + k); c.closePath(); };
    c.save(); c.globalAlpha = sat(border * 2); chamfer(8, 8, WW - 16, WH - 16, 34); c.fillStyle = "rgba(5,12,30,.84)"; c.fill(); c.restore();
    c.save(); chamfer(8, 8, WW - 16, WH - 16, 34); const per = 2 * (WW + WH); c.setLineDash([per * border, per]); c.lineWidth = 4; c.strokeStyle = CYAN; c.shadowColor = CYAN; c.shadowBlur = 22; c.stroke(); c.restore();
    c.save(); c.globalAlpha = head; c.fillStyle = "#e8f7ff"; font(c, 50, 800, 16); c.textAlign = "center"; c.shadowColor = CYAN; c.shadowBlur = 18; c.fillText("SYSTEM", WW / 2 + 30, 96);
    c.beginPath(); c.arc(WW / 2 - 150, 80, 24, 0, 7); c.lineWidth = 4; c.strokeStyle = "#e8f7ff"; c.stroke(); font(c, 34, 800); c.fillText("!", WW / 2 - 150, 92);
    c.fillStyle = CYAN; c.fillRect(60, 128, (WW - 120) * head, 2); c.restore();
    c.save(); c.strokeStyle = "rgba(95,208,255,.35)"; c.lineWidth = 2; c.strokeRect(PANE[0], PANE[1], PANE[2], PANE[3]); c.restore();
    let left = typed;
    c.fillStyle = "#e8f7ff"; font(c, 46, 700, 3); c.shadowColor = CYAN; c.shadowBlur = 10;
    lines.forEach((l, i) => { if (left <= 0) return; const t = l.slice(0, Math.floor(left)); left -= l.length; c.fillStyle = i === 0 ? "#ffffff" : "#bfe9ff"; c.fillText(t, 130, 290 + i * 110); });
    if (footer) { c.globalAlpha = fa; font(c, 30, 700, 9); c.fillStyle = CYAN; c.fillText(footer, 64, 912); }
  }
  const wc = mk2d(WW, WH), winLive = gl.createTexture();
  const staticWin = (footer) => { const c = mk2d(WW, WH); windowArt(c, { footer }); return upload(gl.createTexture(), c, true, true); };
  // draw a window whose pane holds shot S; Sw = world px per window px; M = placement
  function win(T, S, M, V, jit, o = {}) {
    const Sw = 1.5, R = [(0 - PC[0]) * Sw, (0 - PC[1]) * Sw, WW * Sw, WH * Sw], RP = [(PANE[0] - PC[0]) * Sw, (PANE[1] - PC[1]) * Sw, PANE[2] * Sw, PANE[3] * Sw];
    blend(true); grid(T, chain(V, M), R, { text: 1, two: 1, jit, alpha: o.alpha ?? 1 }); blend(false);
    if (S) { blend(true); grid(S, chain(V, M, move(0, 0, -0.5)), RP, { jit, alpha: o.paneA ?? 1, dim: o.dim ?? 1 }); blend(false); }
  }
  const camE = (e, f0 = 0.6) => D * (Math.exp(mix(Math.log(1 / f0), 0, e)) - 1); // distance for a zoom of e (0 far, 1 pane fills the frame)

  // ---------- opening (0-20)
  const BOOT = ["A NEW VEHICLE HAS BEEN REGISTERED.", "CLASS    WIDEBODY", "LIVERY   IGRIS", "VIEW IT?  [ ACCEPT ]"];
  async function opening(b) {
    windowArt(wc, { border: inv(0.8, 2.6, b), head: inv(2.4, 3.2, b), lines: b < 8.6 ? BOOT : [], typed: (b - 3.2) * 26 * (b < 8.6 ? 1 : 0), footer: b > 8.6 ? "TARGET  IGRIS  ·  NIGHT" : "", fa: inv(8.6, 9.4, b) });
    upload(winLive, wc, true, true);
    const S = b > 8.4 ? await shot("c13", b) : null;
    return {
      n: K.SUB, draw: (t, jit) => {
        full("bg", { mode: 0, t, lo: inv(0, 2, t) * (1 - inv(19.4, 20, t)) });
        const dive = Math.pow(inv(18.6, 20, t), 2.2), e = mix(0.08 * inv(8, 18.6, t), 1, dive), q = 1 - dive;
        const V = chain(move(0, 90 * (1 - e) * 1.5 * 0.6, camE(e)), ry(0.22 * q * Math.cos(t * 0.15)), rx(-0.07 * q));
        depth(false); win(winLive, S, move(0, 0, 0), V, jit, { alpha: 1, paneA: ss((t - 8.4) / 0.8) });
      },
    };
  }
  // ---------- T1 hexagon tiles flip over, 27.4-29.6
  async function hex(b) {
    const A = await shot("c13", b), B = await shot("c02", b);
    return { n: K.SUB, draw: (t, jit) => { full("bg", { mode: 0, t, lo: 1 }); depth(true); tiles({ A, B, mode: 0, T: inv(27.4, 29.6, t), cs: 64, cnt: [19, 13], org: [-200, 700], edge: [0.35, 0.8, 1.6], jit }); depth(false); } };
  }
  // ---------- T2 window to window, 36.2-38.4
  const winA = staticWin("SCANNING ..."), winB = staticWin("TARGET LOCKED  ·  OVERHEAD");
  async function swap(b) {
    const A = await shot("c02", b), B = await shot("c01", b);
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(36.2, 38.4, t), s = ss((u - 0.22) / 0.42), e = u < 0.42 ? mix(1, 0.3, io(u / 0.42)) : mix(0.3, 1, Math.pow((u - 0.42) / 0.58, 2));
        full("bg", { mode: 0, t, lo: sat(Math.min(u, 1 - u) * 6) });
        const V = move(0, 0, camE(e));
        depth(false);
        win(winA, A, chain(move(-2300 * s, 0, 0), ry(-0.7 * s)), V, jit, { alpha: ss(u * 8) });
        if (u > 0.26) win(winB, B, chain(move(2300 * (1 - s), 0, 0), ry(0.7 * (1 - s))), V, jit, { alpha: ss((1 - u) * 8) });
        if (u > 0.97) full("plain", { A: B });
      },
    };
  }
  // ---------- T3 voxel columns, 87-89.6 (hides the music edit at 88)
  async function voxel(b) {
    const A = await shot("c18", b), B = await shot("c07", b);
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(87, 89.6, t), env = Math.pow(Math.sin(Math.PI * u), 0.9);
        full("bg", { mode: 0, t, lo: env });
        const V = chain(move(0, 60 * env, 900 * env), rx(-0.5 * env), ry(0.22 * env * (u - 0.5)));
        depth(true); vox({ A, B, V, T: u, env, jit }); depth(false);
      },
    };
  }
  // ---------- ending: out of the last shot into a wall of windows (150-170)
  const recap = [["c14", 1.0], ["c14", 3.0], ["c14", 5.0], ["c16", 1.0], ["c16", 3.5], ["c15", 2.0], ["c15", 4.2], ["c17", 1.8], ["c18", 1.0], ["c18", 3.3], ["c01", 2.0], ["c02", 2.5], ["c05", 2.0], ["c08", 2.5]];
  const pics = []; for (const [c, s] of recap) pics.push(await still(c, s));
  const wins = Array.from({ length: 14 }, (_, i) => staticWin(["SPOILER", "SPOILER", "SPOILER", "HOOD", "HOOD", "SIDE SKIRTS", "SIDE SKIRTS", "GLASS ROOF", "WHEELS", "WHEELS", "OVERHEAD", "STREET", "ENGINE", "INTERIOR"][i]));
  const winEnd = staticWin("IGRIS  ·  SOLO LEVELING EDITION");
  const SLOT = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [-2, -1], [2, -1], [-2, 0], [2, 0], [-2, 1], [2, 1]];
  async function ending(b) {
    const A = await shot("c09", Math.min(b, 154.4));
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(150, 155, t), e = mix(1, 0.08, io(u)), drift = Math.max(0, t - 155), lo = 1 - 0.88 * inv(155, 157, t);
        full("bg", { mode: 0, t, lo: ss(u * 3) });
        const V = chain(move(0, 0, camE(e) + drift * 25), ry(-0.1 * io(u) + drift * 0.004), rx(0.05 * io(u)));
        depth(true);
        SLOT.forEach(([gx, gy], i) => win(wins[i], pics[i], chain(move(gx * 2350, gy * 1600, 500 + 250 * Math.abs(gx)), rz(0.02 * gx)), V, jit, { dim: 0.85 * lo, alpha: lo * ss(u * 2) }));
        win(winEnd, A, I(), V, jit, { dim: lo, alpha: 1 });
        depth(false);
      },
    };
  }
  const I = () => move(0, 0, 0);

  const T = [[0, 20, opening], [27.4, 29.6, hex], [36.2, 38.4, swap], [87, 89.6, voxel], [150, 170, ending]];
  async function plan(b) {
    for (const [a, z, f] of T) if (b >= a && b < z) return f(b);
    const c = CUTS.find(([end]) => b < end);
    if (c) return K.plain(c[1])(b);
    return K.plain("c09")(b);
  }
  // ---------- overlay: title, part labels, end card
  const GL = "ABCDEFGHJKLMNOPQRTUVWXYZ";
  const PARTS = [[55, 64, "SPOILER", [56, 57, 58, 59, 60, 61, 62, 63]], [64, 71, "HOOD", [65, 66, 67, 68, 69]], [71, 77, "SIDE SKIRTS", [72, 74, 76]], [77, 79, "GLASS ROOF", [78]], [79, 87, "WHEEL COLOUR", []]];
  function panel(c, x, y, w, h, a) {
    c.save(); c.globalAlpha = a; c.fillStyle = "rgba(5,12,30,.78)"; c.fillRect(x, y, w, h); c.strokeStyle = CYAN; c.lineWidth = 3; c.shadowColor = CYAN; c.shadowBlur = 14; c.strokeRect(x, y, w, h); c.restore();
  }
  function overlay(c, b) {
    let on = false;
    if (b >= 20 && b < 27.6) { // title: letters decode to IGRIS
      const a = inv(20, 20.3, b) * (1 - inv(26.9, 27.5, b));
      const g = c.createRadialGradient(420, 820, 0, 420, 820, 760); g.addColorStop(0, `rgba(0,0,0,${0.55 * a})`); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 300, 1300, 780);
      c.globalAlpha = a; c.fillStyle = "#fff"; c.shadowColor = "rgba(0,0,0,.8)"; c.shadowBlur = 24; font(c, 230, 900, 26);
      const word = [..."IGRIS"].map((ch, i) => (b > 20.2 + i * 0.22 ? ch : GL[Math.floor((b * 37 + i * 11) % GL.length)])).join("");
      c.fillText(word, 120, 820);
      c.shadowBlur = 0; font(c, 40, 700, 12); c.fillStyle = CYAN; c.fillText("[ SOLO LEVELING EDITION ]", 128, 890 + (1 - oe((b - 21.2) / 1)) * 30);
      on = true;
    }
    const p = PARTS.find(([a, z]) => b >= a && b < z);
    if (p) {
      const [a, z, name, sw] = p, k = sw.filter((s) => b >= s).length, al = inv(a, a + 0.35, b) * (1 - inv(z - 0.3, z, b)), x = 1240 + (1 - oe((b - a) / 0.6)) * 120;
      panel(c, x, 90, 580, 170, al);
      c.globalAlpha = al; font(c, 26, 700, 8); c.fillStyle = CYAN; c.fillText("[ ITEM ]", x + 32, 140);
      font(c, 56, 800, 4); c.fillStyle = "#fff"; c.fillText(name.slice(0, Math.floor((b - a) * 30)), x + 32, 210);
      if (sw.length) { font(c, 30, 700, 6); c.fillStyle = "#bfe9ff"; c.textAlign = "right"; const pop = Math.exp(-(b - (sw.filter((s) => b >= s).pop() || a)) * 6); c.save(); c.translate(x + 548, 140); c.scale(1 + 0.2 * pop, 1 + 0.2 * pop); c.fillText(`TYPE ${String(k + 1).padStart(2, "0")}`, 0, 0); c.restore(); }
      on = true;
    }
    on = endCard(c, b, 156) || on;
    return on;
  }
  return { plan, overlay };
}
