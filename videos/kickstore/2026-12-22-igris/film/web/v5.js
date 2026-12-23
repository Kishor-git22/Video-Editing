// IGRIS transition menu for Kishor (not a film): numbered candidates, each a Solo Leveling idea built from what the car shows,
// played on a real join from the v7 edit. Silent; rendered with `node render.js film 5 <out>`.
export const END = 86;
export const MARK = [0, 77];
export const MUSIC = { parts: [[60, 146]], drops: [] };
const seg = (clip, k, s0, len = 10) => [clip, [[k * 10, s0], [k * 10 + len, s0 + len * 0.42858]]];
export const SHOTS = {
  a1: seg("c13", 0, 1.2), b1: seg("c02", 0, -1.6),
  a2: seg("c12", 1, 0), b2: seg("c01", 1, -1.6),
  a3: seg("c10", 2, 0.2), b3: seg("c11", 2, -1.0),
  a4: seg("c18", 3, 0.6), b4: seg("c07", 3, -1.5),
  a5: seg("c01", 4, 1.0), b5: seg("c14", 4, -1.4),
  a6: seg("c05", 5, 0.4), b6: seg("c06", 5, -1.2),
  a7: seg("c07", 6, 0), b7: seg("c09", 6, -1.2),
  e8: ["c13", [[70, 6.9], [73.5, 8.4]]],
};
export const USE = {};
const LABEL = [
  ["01", "ARISE", "Shadow rises out of the wet road and swallows the shot; the next shot is left when it sinks back"],
  ["02", "SYSTEM WINDOW", "The shot is captured into a System window, the window turns over, the next shot fills the frame"],
  ["03", "HUNTER'S EYES", "Push into a headlight as it lights up like a hunter's glowing eyes; land in the next car's headlight"],
  ["04", "GATE", "A blue dungeon gate tears open in the air, the camera goes through it into the next shot"],
  ["05", "RED GATE BREAK", "Red light cracks through the frame (a red gate breaking), the shards blow out onto the next shot"],
  ["06", "IGRIS AURA", "Igris's blood-red aura burns the shot away from the edges inward"],
  ["07", "HELMET SIGIL", "The car's own IGRIS helmet puddle light fills with the next shot as the camera dives into it"],
  ["08", "ENDING", "Freeze frame, then pull back: it becomes a System window on a wall of the car's other shots, WATCH NEXT"],
];
const TR = [4, 7.5]; // transition window inside each 10-beat segment

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, rnd, chain, move, rx, ry, rz, scale, grid, full, tiles, depth, blend, into, MASK, SCR, shot, still, srcSec, mk2d, canvasTex, D } = K;
  const SF = new FontFace("SysF", "local('Bahnschrift SemiBold'), local('Bahnschrift')", { weight: "700" });
  await SF.load(); document.fonts.add(SF);
  const MIR = K.prog(`void main(){vec2 p=P();o=vec4(tA(vec2(R.x-p.x,p.y)),1);}`);
  const ARISE = K.prog(`uniform float u,t;
   void main(){vec2 p=P();vec2 q=p/R;float hgt=1.-q.y;float up=io(sat(u/.5)),dn=io(sat((u-.5)/.5));
    float n=(fbm(vec2(q.x*2.5,hgt*1.6-t*.9))-.5)*.5+(fbm(vec2(q.x*8.,hgt*5.-t*2.2))-.5)*.18;
    float e=mix(-.25,1.3,up)-1.6*dn+n-hgt;float m=smoothstep(-.01,.03,e);
    vec3 base=u<.5?tA(p):tB(p);
    vec3 sh=vec3(.003,.0015,.006)+vec3(.05,.014,.12)*pow(fbm(p/140.+vec2(0.,t*.6)),3.)*1.2;
    vec3 k=mix(base*(1.-.5*exp(-max(-e,0.)*5.)*sin(3.14159*u)),sh,m);
    k+=vec3(.42,.16,1.)*exp(-abs(e)*70.)*.8*sin(3.14159*u);o=vec4(k,1);}`);
  const EYE = K.prog(`uniform vec2 c; uniform float z,g;
   void main(){vec2 p=P();vec2 s=(p-c)/z+c;vec3 k=tA(s);vec2 d=p-c;
    float b=exp(-length(d)/(50.+240.*g))*g;float st=exp(-abs(d.y)/(3.+9.*g))*exp(-abs(d.x)/(260.+1500.*g))*g;
    k+=vec3(.30,.62,1.)*(b*2.2+st*1.8);k=mix(k,vec3(.80,.90,1.),.35*sat((g-.7)*3.));o=vec4(k,1);}`);
  const GATE = K.prog(`uniform vec2 c; uniform float u,t,asp;
   void main(){vec2 p=P();vec2 d=p-c;vec2 e=d*vec2(1./asp,1.);float r=length(e);float a=atan(e.y,e.x);
    float far=sat((u-.5)/.5);float open=io(sat(u/.42))*520.+far*far*3200.;
    vec2 dir=e/max(r,1.);float edge=open*(.86+.22*fbm(dir*1.6+vec2(t*1.5,0.)))-r;
    float sw=exp(-max(r-open,0.)/160.)*sat(u*3.)*.45*(1.-far);vec3 k=tA(c+rot(sw)*d)*(1.-.35*sat(u*2.));
    float sp=fbm(rot(log(max(r,1.))*2.2-t*3.)*dir*2.4+vec2(log(max(r,1.))*.9,0.));
    vec3 v=vec3(.02,.05,.20)+vec3(.15,.45,1.)*pow(sp,2.)*1.7+vec3(.6,.85,1.)*exp(-r/max(open*.22,1.))*.8;
    float br=far*far*3600.;v=mix(v,tB(p+(R*.5-c)*(1.-far)),smoothstep(br,br-80.,r));
    k=mix(k,v,smoothstep(0.,10.,edge));k+=vec3(.35,.65,1.)*exp(-abs(edge)/14.)*sat(u*4.)*(1.-far)*1.6;o=vec4(k,1);}`);
  const CRACK = K.prog(`uniform vec2 c; uniform float u;
   vec2 hh(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
   float cell(vec2 x){vec2 n=floor(x),f=fract(x);float d1=8.,d2=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 r=g+hh(n+g)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return sqrt(d2)-sqrt(d1);}
   void main(){vec2 p=P();float rr=length(p-c);float grow=io(sat(u))*2100.;float w=cell(p/150.)+.25*cell(p/48.);
    float ln=(1.-smoothstep(.0,.05,w))*smoothstep(grow,grow-120.,rr);vec3 k=tA(p)*(1.-.25*smoothstep(grow,0.,rr)*u);
    k=mix(k,vec3(1.,.1,.06)*2.2,ln);k+=vec3(.9,.05,.03)*exp(-w*18.)*smoothstep(grow,grow-200.,rr)*.35;o=vec4(k,1);}`);
  const AURA = K.prog(`uniform float u,t;
   void main(){vec2 p=P();vec2 q=p/R;float d=length((q-.5)*vec2(1.6,1.))*1.25;
    float n=fbm(p/180.+vec2(0.,t*.8))*.55+fbm(p/45.+vec2(0.,t*2.))*.2;float e=mix(-.4,1.7,io(u))-((1.-d)+n*.9);
    vec3 a=tA(p+vec2(0.,-36.*exp(-abs(e)*8.)*sat(e+.3))),b=tB(p);vec3 k=mix(a,b,smoothstep(0.,.04,e));
    k=mix(k,vec3(.02,0.,0.),exp(-abs(e-.05)*18.)*.6);k+=vec3(1.,.12,.05)*exp(-abs(e-.02)*30.)*1.4+vec3(.6,.03,.02)*exp(-abs(e-.06)*10.)*.6;
    vec2 g=p/30.+vec2(0.,t*6.);k+=vec3(1.,.4,.1)*step(.985,h2(floor(g)))*exp(-length(fract(g)-.5)*9.)*sat(exp(-abs(e-.06)*10.)*3.)*2.;o=vec4(k,1);}`);
  const local = (b) => [Math.floor(b / 10), b - Math.floor(b / 10) * 10];
  const lerpPts = (keys, x) => { if (x <= keys[0][0]) return keys[0].slice(1); for (let i = 0; i < keys.length - 1; i++) if (x <= keys[i + 1][0]) { const [a, ...p] = keys[i], [z, ...q] = keys[i + 1], f = (x - a) / (z - a); return p.map((v, j) => v + (q[j] - v) * f); } return keys[keys.length - 1].slice(1); };
  const LAMP_A = [[0.5, 1500, 610], [2.5, 1440, 620], [3.8, 1436, 620]], LAMP_B = [[0.4, 1540, 620], [3.4, 1360, 576]];

  // the System window look: black glass, glowing blue frame, corner brackets (canvas)
  function sysBox(c, x, y, w, h, a = 1, glow = "#3d9bff") {
    c.save(); c.globalAlpha = a; c.fillStyle = "rgba(3,8,20,.80)"; c.fillRect(x, y, w, h);
    c.shadowColor = glow; c.shadowBlur = 22; c.strokeStyle = "#7cc4ff"; c.lineWidth = 3; c.strokeRect(x, y, w, h);
    c.lineWidth = 6; const k = 26; for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { c.beginPath(); c.moveTo(cx, cy + sy * k); c.lineTo(cx, cy); c.lineTo(cx + sx * k, cy); c.stroke(); }
    c.restore();
  }
  const sysText = (c, t, x, y, px, col = "#e6f3ff", align = "left", sp = 3) => { c.save(); c.font = `700 ${px}px SysF`; c.letterSpacing = `${sp}px`; c.textAlign = align; c.fillStyle = col; c.shadowColor = "#3d9bff"; c.shadowBlur = 14; c.fillText(t, x, y); c.restore(); };
  const headerTex = (title) => { const c = mk2d(1920, 110); c.fillStyle = "rgba(3,8,20,.92)"; c.fillRect(0, 0, 1920, 110); c.fillStyle = "#7cc4ff"; c.fillRect(0, 104, 1920, 6); c.font = "700 64px SysF"; c.letterSpacing = "8px"; c.fillStyle = "#e6f3ff"; c.shadowColor = "#3d9bff"; c.shadowBlur = 20; c.fillText(title, 60, 78); return canvasTex(c); };
  const HDR = headerTex("[ SYSTEM ]  NEW SHADOW REGISTERED");

  async function scene(b) {
    const [k, l] = local(b);
    if (k >= 7) return ending(b);
    const n = k + 1, A = await shot(`a${n}`, b), B = await shot(`b${n}`, b), u = inv(TR[0], TR[1], l);
    if (u <= 0) return { n: 1, draw: (t, jit) => full("plain", { A, jit }) };
    if (u >= 1) return { n: 1, draw: (t, jit) => (n === 6 ? full(MIR, { A: B, jit }) : full("plain", { A: B, jit })) };
    const U = (t) => inv(k * 10 + TR[0], k * 10 + TR[1], t);
    const draws = {
      1: (t, jit) => full(ARISE, { A, B, u: U(t), t: t * 0.43, jit }),
      2: (t, jit) => {
        const v = U(t), s = mix(1, 0.44, io(inv(0, 0.35, v))) * mix(1, 1 / 0.44, io(inv(0.65, 1, v))), th = Math.PI * io(inv(0.3, 0.7, v)), win = Math.sin(Math.PI * sat(v));
        full("bg", { mode: 0, t, lo: 1, jit }); depth(true);
        const V = chain(ry(th), scale(s));
        grid(A, V, [-960, -540, 1920, 1080], { two: 3, bord: 7 * win, edge: [0.45, 0.75, 1], glow: 22 * win, jit });
        grid(B, V, [-960, -540, 1920, 1080], { uvr: [1, 0, -1, 1], two: 2, bord: 7 * win, edge: [0.45, 0.75, 1], glow: 22 * win, jit });
        if (win > 0.05) { blend(true); grid(HDR, V, [-960, -540 - 124, 1920, 110], { text: 1, two: 3, alpha: ss(win * 2), jit }); grid(HDR, V, [-960, -540 - 124, 1920, 110], { uvr: [1, 0, -1, 1], text: 1, two: 2, alpha: ss(win * 2), jit }); blend(false); }
        depth(false);
      },
      3: (t, jit) => {
        const v = U(t), g = Math.pow(Math.sin(Math.PI * v), 1.4);
        if (v < 0.5) full(EYE, { A, c: lerpPts(LAMP_A, srcSec("a3", t)), z: Math.exp(io(v / 0.5) * Math.log(5)), g, jit });
        else full(EYE, { A: B, c: lerpPts(LAMP_B, srcSec("b3", t)), z: Math.exp((1 - io((v - 0.5) / 0.5)) * Math.log(5)), g, jit });
      },
      4: (t, jit) => full(GATE, { A, B, c: [1320, 520], u: U(t), t: t * 0.43, asp: 0.55, jit }),
      5: (t, jit) => {
        const v = U(t);
        if (v < 0.42) { full(CRACK, { A, c: [1050, 470], u: v / 0.42, jit }); return; }
        const C = into(SCR, () => full(CRACK, { A, c: [1050, 470], u: 1, jit }));
        full("plain", { A: B, jit }); depth(true); tiles({ A: C, B: C, mode: 2, T: 0.05 + ((v - 0.42) / 0.58) * 1.05, cnt: [10, 6], edge: [1, 0.12, 0.08], jit }); depth(false);
      },
      6: (t, jit) => { const M = into(SCR, () => full(MIR, { A: B, jit })); full(AURA, { A, B: M, u: U(t), t: t * 0.43, jit }); },
      7: (t, jit) => { const v = U(t); full("puddle", { A, B, c: [890, 550], z: Math.exp(io(v) * Math.log(3.2)), th: mix(0.72, 0.3, v), fill: ss((v - 0.55) / 0.45), jit }); },
    };
    return { n: K.SUB, draw: draws[n] };
  }
  // ---------- 08 ending: freeze, pull back into a System window on a wall of the car's other shots, WATCH NEXT
  const WALLS = [["c01", 2], ["c02", 2.5], ["c05", 2], ["c09", 1], ["c10", 2.6], ["c14", 3], ["c16", 2], ["c18", 2], ["c03", 1.5], ["c06", 2], ["c08", 3], ["c12", 1.5]];
  const wallTex = await Promise.all(WALLS.map(([c, s]) => still(c, s)));
  const GRIDPOS = [[-1, -1], [0, -1], [1, -1], [2, -1], [-1, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 0]];
  const freezeAt = 73.5, freeze = await still("c13", srcSec("e8", freezeAt));
  const pull = (t) => io(inv(74.4, 77, t));
  async function ending(b) {
    const A = await shot("e8", Math.min(b, freezeAt));
    return {
      n: b < 74.4 ? 1 : K.SUB, draw: (t, jit) => {
        if (t < 74.4) { full("plain", { A: t < freezeAt ? A : freeze, jit }); return; }
        const e = pull(t), s = mix(1, 0.4, e), cx = mix(0, 1100, e) + Math.max(0, t - 77) * 8, cy = mix(0, 40, e);
        full("bg", { mode: 0, t, lo: 1, jit });
        const cam = chain(scale(s), move(-cx, -cy, 0));
        GRIDPOS.forEach(([gx, gy], i) => grid(wallTex[i], chain(cam, move(gx * 2160, gy * 1300, 0)), [-960, -540, 1920, 1080], { dim: 0.42, bord: 6, edge: [0.3, 0.55, 0.9], glow: 14, jit }));
        grid(freeze, cam, [-960, -540, 1920, 1080], { bord: 7 * e, edge: [0.45, 0.75, 1], glow: 24 * e, jit });
      },
    };
  }

  const plan = (b) => scene(b);
  function overlay(c, b) {
    let on = false;
    const [k, l] = local(b), L = LABEL[Math.min(k, 7)];
    if (k < 7 || b < 77) {
      sysBox(c, 1290, 36, 590, 90, 1);
      sysText(c, `${L[0]}  ·  ${L[1]}`, 1320, 96, 44);
      on = true;
    }
    if (k === 0 && l > 5 && l < 6.6) { const a = Math.sin(Math.PI * inv(5, 6.6, l)); c.save(); c.globalAlpha = a; sysText(c, "ARISE", 960, 600, 190, "#efe6ff", "center", 30); c.restore(); on = true; }
    if (k === 4 && l > 8) { const a = inv(8, 8.4, l); sysBox(c, 60, 110, 520, 130, a); c.save(); c.globalAlpha = a; sysText(c, "SPOILER", 96, 175, 60); sysText(c, "TYPE 01  ·  CHANGEABLE", 98, 220, 28, "#a9cfff", "left", 2); c.restore(); on = true; }
    if (k === 7 && b >= 74.6) {
      const e = pull(b), s = mix(1, 0.4, e), x = 960 + (-960 - mix(0, 1100, e)) * s, y = 540 + (540 - mix(0, 40, e)) * s, w = 1920 * s;
      const a = ss((b - 75.6) / 1);
      c.save(); c.globalAlpha = a; c.fillStyle = "rgba(3,8,20,.88)"; c.fillRect(x, y + 8, w, 150); c.fillStyle = "#7cc4ff"; c.fillRect(x, y + 8, w, 4);
      sysText(c, "IGRIS", x + 30, y + 78, 62, "#ffffff", "left", 10); sysText(c, "SOLO LEVELING EDITION", x + 32, y + 118, 28, "#a9cfff", "left", 4); sysText(c, "KICK STORE", x + w - 30, y + 78, 40, "#f5c518", "right", 6); c.restore();
      if (b >= 77.2) {
        const q = (kk, d = 1.4) => oe((b - 77.2 - kk) / d), g = c.createLinearGradient(960, 0, 1180, 0);
        g.addColorStop(0, "rgba(3,8,20,0)"); g.addColorStop(1, "rgba(3,8,20,.88)"); c.save(); c.globalAlpha = ss((b - 77.2) / 1.2); c.fillStyle = g; c.fillRect(960, 0, 960, 1080); c.restore();
        for (const [yy, p] of [[137.5, q(0.3)], [562.5, q(0.8)]]) if (p > 0) { sysBox(c, 1194, yy, 624, 351 * p, sat(p * 1.5)); }
        c.save(); c.beginPath(); c.rect(1180, 50, 700, 76); c.clip(); sysText(c, "WATCH NEXT", 1194, 110 + (1 - q(0)) * 80, 50, "#ffffff", "left", 6); c.restore();
      }
      on = true;
    }
    return on;
  }
  return { plan, overlay };
}
