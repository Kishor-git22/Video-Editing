// Version 6, "MONARCH": red, regal, every move borrowed from a part of the car.
// Music: Unholy Knight beats 44-136, then 200-278 (drop 1 at 24, hidden join at 92, drop 2 at 104).
// Opening: the door's puddle light throws the IGRIS helmet on the wet ground; the camera dives into the logo and
// its light floods into the next shot.
// Transitions: a dive into the car's roof display (12.6), the frame opens as a pair of throne doors on drop 1 (22.6),
// it swings open like the car's door over the music join (91.4), it lifts like the hood into the engine bay on drop 2 (102.6).
// Ending: the camera pulls back from the last shot into a turning ring of the film's shots, which dims under the end card.
export const MARK = [5.4, 156];
export const MUSIC = { parts: [[44, 136], [200, 278]], drops: [24, 104] };
export const SHOTS = {
  c07: ["c07", [[0, 0], [4.4, 1.86]]],
  c03: ["c03", [[5, 0], [12.6, 3.3]]],
  c04: ["c04", [[13.4, 0.2], [20, 3.05]]],
  c12: ["c12", [[20, 0.3], [24.4, 2.2]]],
  c13: ["c13", [[23.5, 0.2], [42, 8.2]]],
  c01: ["c01", [[42, 0.2], [51.5, 4.3]]],
  c02: ["c02", [[51.5, 0.3], [61, 4.4]]],
  c14: ["c14", [[61, 0], [74, 5.57]]],
  c15: ["c15", [[74, 0.6], [83, 4.5]]],
  c16: ["c16", [[83, 0.4], [92.6, 4.55]]],
  c09: ["c09", [[92, 0.2], [100.5, 3.85]]],
  c08: ["c08", [[100.5, 0.5], [104.6, 2.3]]],
  c05: ["c05", [[103.6, 0.3], [112, 3.9]]],
  c17: ["c17", [[112, 0.1], [117.5, 2.48]]],
  c18: ["c18", [[117.5, 0.1], [126.5, 4.0]]],
  c06: ["c06", [[126.5, 0.3], [135, 3.95]]],
  c11: ["c11", [[135, 0.2], [143, 3.65]]],
  c10: ["c10", [[143, 0.1], [151.5, 3.75]]],
};
export const USE = { c07: [0, 4.4], c03: [5, 12.6], c04: [13.4, 20], c12: [20, 24.4], c13: [23.5, 42], c01: [42, 51.5], c02: [51.5, 61], c14: [61, 74], c15: [74, 83], c16: [83, 92.6], c09: [92, 100.5], c08: [100.5, 104.6], c05: [103.6, 112], c17: [112, 117.5], c18: [117.5, 126.5], c06: [126.5, 135], c11: [135, 143], c10: [143, 151.5] };
const CUTS = [[12.6, "c03"], [20, "c04"], [22.6, "c12"], [42, "c13"], [51.5, "c01"], [61, "c02"], [74, "c14"], [83, "c15"], [91.4, "c16"], [100.5, "c09"], [102.6, "c08"], [112, "c05"], [117.5, "c17"], [126.5, "c18"], [135, "c06"], [143, "c11"], [150.5, "c10"]];
const RED = "#d0102a", REDV = [1.0, 0.06, 0.08];

// Puddle-light dive: A zooms into the projected logo, the logo's light keys to B, then a ragged red-rimmed disc of B floods out.
const LOGO = `uniform vec2 c; uniform float z, th, fill, t;
void main(){vec2 p=P();vec3 k=tA((p-c)/z+c);float l=lum(k);
 float d=length((p-c)/vec2(1.,.62));float a=atan(p.y-c.y,p.x-c.x);
 float key=smoothstep(th,th+.08,l*(1.-smoothstep(260.*z,420.*z,d)));
 float rf=fill*1750.,dn=d+90.*(fbm(vec2(a*2.,t*.6))-.5);
 key=max(key,1.-smoothstep(rf-140.,rf,dn));
 vec3 b=tB((p-c)/(1.+.3*(1.-fill))+c);
 vec3 glow=vec3(1.,.42,.36)*exp(-abs(l-th)*9.)*.5*(1.-fill)+vec3(1.,.1,.07)*exp(-abs(dn-rf)/34.)*sat(fill*8.)*(1.-fill)*1.6;
 o=vec4(mix(k,b,sat(key))+glow,1);}`;

// Red light pouring through the gap between the doors; B pushed in slightly.
const GAP = `uniform float g, z;
void main(){vec2 p=P();vec3 k=tA((p-R*.5)/z+R*.5);
 k+=vec3(1.,.08,.06)*(exp(-abs(p.x-960.)/(14.+g*.06))*.55+exp(-abs(p.x-960.)/(120.+g*.3))*.25)*(1.-sat(g/1100.));
 o=vec4(k,1);}`;

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, chain, move, rx, ry, rz, grid, full, depth, blend, shot, still, endCard } = K;
  const logoP = K.prog(LOGO), gapP = K.prog(GAP);
  const FR = [-960, -540, 1920, 1080], EDGE = { bord: 6, edge: REDV, lit: 0.55, back: [0.05, 0.005, 0.01] };

  // ---------- opening (0-5.4): dive into the puddle-light logo, its light floods into c03
  async function opening(b) {
    const A = await shot("c07", Math.min(b, 4.4)), B = await shot("c03", Math.max(b, 5));
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(3, 5.4, t), z = Math.pow(7, io(inv(0, 0.85, u)) * 0.85 + 0.15 * ss(u)) * (1 + 0.02 * t);
        if (u <= 0) { full("plain", { A, jit }); return; }
        full(logoP, { A, B, c: [890, 552], z, th: mix(0.78, 0.4, ss(u / 0.6)), fill: io(inv(0.42, 1, u)), t, jit });
      },
    };
  }
  // ---------- T1 dive into the roof display (12.6-14.4); A frozen at 3.3 s so the zoom stays locked to the panel
  const c03s = await still("c03", 3.3);
  const Q = [[867.3, 458.3], [1061.7, 575], [1034, 630.7], [844, 516.7]], QC = [951.75, 545.2];
  async function screen(b) {
    const B = await shot("c04", Math.max(b, 13.4));
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = inv(12.6, 14.4, t), e = io(u), s = Math.pow(20, e);
        full("screen", { A: c03s, B, q0: Q[0], q1: Q[1], q2: Q[2], q3: Q[3], cw: QC, cs: [mix(QC[0], 960, e), mix(QC[1], 540, e)], s, ang: 0.54 * e, sb: Math.pow(1 / 0.14, e) * 0.14, live: ss(u / 0.15), jit });
      },
    };
  }
  // ---------- hinged panels: throne doors (drop 1), the car's door (join), the hood (drop 2)
  function hinge(a0, a1, An, Bn, aEnd, bStart, kind) {
    return async (b) => {
      const A = await shot(An, Math.min(b, aEnd)), B = await shot(Bn, Math.max(b, bStart));
      return {
        n: K.SUB, draw: (t, jit) => {
          const u = inv(a0, a1, t), e = io(u), ang = 1.5 * e, E = { ...EDGE, bord: 6 * ss(u * 5) };
          full(gapP, { A: B, g: kind === "doors" ? 1920 * Math.sin(Math.min(ang, 1.5)) : 1e5, z: 1.12 - 0.12 * ss(u), jit });
          depth(true);
          if (kind === "doors") {
            grid(A, chain(move(-960, 0, 0), ry(-ang), move(960, 0, 0)), [-960, -540, 960, 1080], { ...E, uvr: [0, 0, 0.5, 1], jit });
            grid(A, chain(move(960, 0, 0), ry(ang), move(-960, 0, 0)), [0, -540, 960, 1080], { ...E, uvr: [0.5, 0, 0.5, 1], jit });
          } else if (kind === "door") grid(A, chain(move(-960, 0, 0), ry(-ang), move(960, 0, 0)), FR, { ...E, jit });
          else grid(A, chain(move(0, -540, 0), rx(ang), move(0, 540, 0)), FR, { ...E, jit });
          depth(false);
        },
      };
    };
  }
  const doors = hinge(22.6, 24.4, "c12", "c13", 24.4, 23.5, "doors");
  const carDoor = hinge(91.4, 93, "c16", "c09", 92.6, 92, "door");
  const hood = hinge(102.6, 104.6, "c08", "c05", 104.6, 103.6, "hood");
  // ---------- ending (150.5-170): pull back into a turning ring of the film's shots, dim under the end card
  const RING = [null, await still("c13", 4.0), await still("c02", 2.0), await still("c14", 3.0), await still("c05", 2.5), await still("c15", 2.0), await still("c01", 2.0), await still("c18", 2.0)];
  async function ring(b) {
    const A = await shot("c10", Math.min(b, 151.5)), Rr = 2900;
    return {
      n: K.SUB, draw: (t, jit) => {
        const u = io(inv(150.5, 154.5, t)), spin = -0.06 * Math.pow(Math.max(0, t - 151), 1.3), lo = 1 - 0.75 * inv(155, 157, t);
        full("bg", { mode: 4, t, lo: Math.max(u, 0.0) });
        depth(true);
        RING.forEach((T, i) => {
          const V = chain(move(0, 0, 3400 * u + Rr), rx(0.22 * u), ry((2 * Math.PI * i) / RING.length + spin), move(0, 0, -Rr));
          grid(T || A, V, FR, { bord: 8 * u, edge: REDV, back: [0.04, 0.004, 0.008], dim: lo, jit });
        });
        depth(false);
      },
    };
  }

  const T = [[0, 5.4, opening], [12.6, 14.4, screen], [22.6, 24.4, doors], [91.4, 93, carDoor], [102.6, 104.6, hood], [150.5, 170, ring]];
  async function plan(b) {
    for (const [a, z, f] of T) if (b >= a && b < z) return f(b);
    const c = CUTS.find(([end]) => b < end);
    return K.plain(c ? c[1] : "c10")(b);
  }
  // ---------- overlay: fade up from black, the title on drop 1, red part labels, end card
  const PARTS = [[61.3, 74, "SPOILER", [62.48, 64.38, 65.9, 67.65, 69.17, 70.53, 72.05, 73.6]], [74, 83, "SIDE SKIRTS", [75.19, 78.69, 81.65]], [83, 91.4, "HOOD", [83.62, 85.7, 87.59, 89.4, 91.25]], [112, 117.5, "GLASS ROOF", [114.7]], [117.5, 126.5, "WHEEL COLOUR", []]];
  function overlay(c, b) {
    let on = false;
    if (b < 1.2) { c.fillStyle = `rgba(0,0,0,${1 - ss(b / 1.2)})`; c.fillRect(0, 0, 1920, 1080); on = true; }
    if (b >= 24.4 && b < 32) {
      const a = 1 - inv(31.2, 32, b), w = oe((b - 24.4) / 1.4), g = c.createRadialGradient(520, 820, 0, 520, 820, 820);
      g.addColorStop(0, `rgba(12,0,2,${0.62 * a})`); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 300, 1500, 780);
      c.save(); c.globalAlpha = a * sat(w * 1.4); K.font(c, 240, 900, 30 - 14 * w); c.shadowColor = RED; c.shadowBlur = 46; c.fillStyle = "#fff"; c.fillText("IGRIS", 110, 870); c.restore();
      c.save(); c.globalAlpha = a; c.fillStyle = RED; c.fillRect(118, 900, 760 * oe((b - 24.8) / 1.2), 6);
      c.globalAlpha = a * oe((b - 25.4) / 1.2); K.font(c, 40, 700, 16); c.fillStyle = "#ffd6da"; c.fillText("SOLO LEVELING EDITION", 120, 960); c.restore();
      on = true;
    }
    const p = PARTS.find(([a, z]) => b >= a && b < z);
    if (p) {
      const [a, z, name, sw] = p, k = sw.filter((s) => b >= s).length, al = inv(a, a + 0.4, b) * (1 - inv(z - 0.35, z, b));
      c.save(); c.globalAlpha = al; c.fillStyle = RED; c.fillRect(96, 905, 8, 118);
      c.shadowColor = "rgba(0,0,0,.85)"; c.shadowBlur = 16; K.font(c, 60, 800, 6); c.fillStyle = "#fff"; c.fillText(name, 128, 965);
      K.font(c, 34, 700, 8); c.fillStyle = "#ffc9cf"; c.fillText(sw.length ? `TYPE ${String(k + 1).padStart(2, "0")}` : "ANY COLOUR", 130, 1012);
      c.restore(); on = true;
    }
    on = endCard(c, b, 156) || on;
    return on;
  }
  return { plan, overlay };
}
