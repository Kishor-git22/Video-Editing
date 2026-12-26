// KICK STORE "IGRIS" film, version 1: 1920 x 1080, 60 fps, 72.9 s. Beat table: ../../EDIT.md.
// Music: Kevin MacLeod "Unholy Knight" (CC BY 4.0). Measured grid: beat k of the track at 0.066 + 0.42858 k s.
// Film beat 0 = track beat 48 (20.638 s); film beat 88 jumps to track beat 204 (87.497 s), so every film beat k is at k * 0.42858 s.
// Drop 1 = film beat 20, drop 2 = film beat 96, end card on 156, end on 170 (72.9 s).
// Clips: renders/kickstore/2026-12-22-igris/work/clips/cNN.mp4, graded (LUT groups), cropped 107 % (overlays gone), all-intra, 60 fps.
// Transitions (user's six): T1 ARISE, T2 game-menu panel, T3 blood-red slash, T4 dungeon gate, T5 red-eye flare, T6 split divider.
// Library recipes: 21 whip pan, 1 speed-ramp match cut, 8 speed ramps on the beat, 10 beat kicks, 11 accelerating cuts, 12 cut to black.
// Build:  effectcraft-cli --gpu --empty script igris-v1.jsx --save-as <work>/igris-v1.ecproj
var CLIPS = "C:/Users/kisho/Documents/GitHub/Video-Editing/renders/kickstore/2026-12-22-igris/work/clips/";
var W = 1920, H = 1080, FPS = 60, BEAT = 0.42858 * FPS, K = FPS / 30;
var LEN = { "01": 4.383, "02": 4.683, "03": 3.45, "04": 3.267, "05": 4.5, "06": 4.467, "07": 1.867, "08": 5.2, "09": 4.483, "10": 3.8,
  "11": 3.75, "12": 3.567, "13": 8.85, "14": 6.017, "15": 5.10, "16": 5.033, "17": 2.517, "18": 4.067 }; // 15: frozen after 5.13 s
var RED = [0.82, 0.04, 0.12], DEEP = [0.45, 0, 0.04], HOTRED = [1, 0.32, 0.34], WHITE = [1, 1, 1], MUTED = [0.70, 0.67, 0.64];
var BRAND = [0.96, 0.77, 0.09], PANEL = [0.043, 0.039, 0.039];

function n(b) { return Math.round(b * BEAT); }
var END = n(170); // end card beats 156-170 = 6.0 s (KICK STORE end cards last at least 6 s)
function fr(f) { return f / FPS; }
function easeIn(p) { return function (u) { return Math.pow(u, p); }; }
function easeOut(p) { return function (u) { return 1 - Math.pow(1 - u, p); }; }
function fx(l, match) { return l.property("ADBE Effect Parade").addProperty(match); }
function tr(l) { return l.property("ADBE Transform Group"); }
function ramp(prop, f0, f1, v0, v1, curve) {
  var steps = Math.max(1, f1 - f0);
  for (var i = 0; i <= steps; i++) {
    var u = curve(i / steps);
    prop.setValueAtTime(fr(f0 + i), v0 instanceof Array ? [v0[0] + (v1[0] - v0[0]) * u, v0[1] + (v1[1] - v0[1]) * u] : v0 + (v1 - v0) * u);
  }
}

var film = app.project.items.addComp("Film", W, H, 1, fr(END), FPS);
var items = {};
function item(id) {
  if (!items[id]) items[id] = app.project.importFile(new ImportOptions(new File(CLIPS + "c" + id + ".mp4")));
  return items[id];
}
// A clip in its own comp, time-remapped on every frame: srcAt(i) = source seconds at holder frame i.
// Reading outside the clip's clean range stops the build.
function holderMap(name, id, frames, srcAt) {
  var c = app.project.items.addComp(name, W, H, 1, fr(frames), FPS);
  var l = c.layers.add(item(id));
  l.timeRemapEnabled = true;
  l.outPoint = fr(frames);
  var r = l.property("ADBE Time Remapping");
  while (r.numKeys > 0) r.removeKey(1);
  var prev = 0, slow = false;
  for (var i = 0; i <= frames; i++) {
    var s = srcAt(i);
    if (s < 0 || s > LEN[id] - 1 / FPS + 0.004) throw new Error(name + ": source " + s.toFixed(3) + " s is outside clip " + id + " (0-" + LEN[id] + ")");
    r.setValueAtTime(fr(i), s);
    if (i > 0 && s - prev < 0.98 / FPS) slow = true;
    prev = s;
  }
  // Slower than real time repeats source frames (a judder every few frames): pixel-motion blending makes the in-between frames.
  if (slow) { l.frameBlendingType = FrameBlendingType.PIXEL_MOTION; c.frameBlending = true; }
  tr(l).property("ADBE Position").setValue([W / 2, H / 2]);
  return c;
}
// speedAt(i, frames) = playback speed at frame i, from source time t.
function holder(name, id, frames, t, speedAt) {
  var table = [], pos = t;
  for (var i = 0; i <= frames; i++) { table.push(pos); pos += speedAt(i, frames) / FPS; }
  return holderMap(name, id, frames, function (i) { return table[i]; });
}
function constant(s) { return function () { return s; }; }
// Piecewise: anchors [[film beat, source s], ...]; each anchor's source time lands exactly on its beat (part swaps on the beat).
function anchored(f0, anchors) {
  return function (i) {
    var f = f0 + i;
    for (var k = 1; k < anchors.length; k++) {
      var a = n(anchors[k - 1][0]), b = n(anchors[k][0]);
      if (f <= b || k === anchors.length - 1) return anchors[k - 1][1] + (anchors[k][1] - anchors[k - 1][1]) * (f - a) / (b - a);
    }
  };
}
function place(comp, c, name, f0, f1, pos) {
  var l = comp.layers.add(c);
  l.name = name; l.startTime = fr(f0); l.inPoint = fr(f0); l.outPoint = fr(f1);
  tr(l).property("ADBE Position").setValue(pos || [W / 2, H / 2]);
  return l;
}
function shot(id, f0, f1, t, speedAt, extra) {
  return place(film, holder(id + " @" + f0, id, f1 - f0 + (extra || 0), t, speedAt), id + " @" + f0, f0, f1);
}
function shotMap(id, f0, f1, srcAt) { return place(film, holderMap(id + " @" + f0, id, f1 - f0, srcAt), id + " @" + f0, f0, f1); }
// T1 speed-ramp match cut: fast into the cut (last frames) and/or out of it (first frames), peak 4.2x.
function surge(s, last, first) {
  return function (i, frames) {
    var left = frames - i, m = 1;
    if (last && left < last) m += 3.2 * Math.pow(1 - left / last, 2);
    if (first && i < first) m += 3.2 * Math.pow(1 - i / first, 2);
    return s * m;
  };
}
// T8 speed ramps on the beat, times a T1 surge into the next cut.
function onTheBeat(fast, slow, f0, last) {
  return function (i, frames) {
    var b = (f0 + i) / BEAT, u = b - Math.floor(b), left = frames - i;
    var m = last && left < last ? 1 + 3.2 * Math.pow(1 - left / last, 2) : 1;
    return (slow + (fast - slow) * Math.pow(1 - u, 2)) * m;
  };
}
// T10 beat kicks over a base scale curve base(f) (percent).
function scaleTrack(l, f0, f1, base, beats, amount) {
  for (var f = f0; f <= f1; f++) {
    var s = base(f);
    for (var i = 0; i < beats.length; i++) {
      var d = f - n(beats[i]);
      if (d >= 0 && d < 7 * K) s += amount * (1 - easeOut(2.5)(d / (7 * K)));
    }
    tr(l).property("ADBE Scale").setValueAtTime(fr(f), [s, s]);
  }
}
function flat(v) { return function () { return v; }; }
function solidIn(comp, color, name, w, h, inF, outF, pos) {
  var l = comp.layers.addSolid(color, name, w, h, 1, comp.duration);
  l.inPoint = fr(inF); l.outPoint = fr(outF);
  tr(l).property("ADBE Position").setValue(pos || [comp.width / 2, comp.height / 2]);
  return l;
}
function solid(color, name, w, h, inF, outF, pos) { return solidIn(film, color, name, w, h, inF, outF, pos); }
function glow(l, radius, intensity, color) {
  var g = fx(l, "Glow");
  g.property("Glow Threshold").setValue(10); g.property("Glow Radius").setValue(radius); g.property("Glow Intensity").setValue(intensity);
  g.property("Glow Colors").setValue(2); g.property("Color A").setValue(color); g.property("Color B").setValue(color);
}
function shadow(l, soft) {
  var s = fx(l, "ADBE Drop Shadow");
  s.property("Opacity").setValue(90); s.property("Distance").setValue(2); s.property("Softness").setValue(soft || 12); s.property("Shadow Color").setValue([0, 0, 0]);
}
// align: "L", "C" or "R": the baseline point the position names (left end, centre, right end).
function text(comp, str, font, size, tracking, color, x, y, inF, outF, align) {
  var t = comp.layers.addText(str);
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = size; d.fillColor = color; d.font = font; d.tracking = tracking;
  d.justification = align === "L" ? ParagraphJustification.LEFT_JUSTIFY : align === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.CENTER_JUSTIFY;
  dp.setValue(d);
  t.inPoint = fr(inF); t.outPoint = fr(outF);
  tr(t).property("ADBE Position").setValue([x, y]);
  return t;
}
function shapeLayer(comp, name) { var l = comp.layers.addShape(); l.name = name; return l; }
function group(l) { return l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); }
function path(c, pts, closed) { var sh = new Shape(); sh.vertices = pts; sh.closed = closed; c.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh); }
function fill(c, color) { c.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color); }
function stroke(c, color, w) { var s = c.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Color").setValue(color); return s; }
function add(l) { l.blendingMode = BlendingMode.ADD; return l; }
function shake(l, f0, frames, amp, centre) {
  var P = [[1, -0.6], [-0.9, 0.8], [0.8, 0.5], [-0.6, -0.9], [0.7, 0.4], [-0.5, 0.7], [0.4, -0.5], [-0.3, 0.3], [0.2, -0.2], [-0.1, 0.1]];
  var p = tr(l).property("ADBE Position");
  for (var k = 0; k < frames; k++) {
    var d = Math.pow(1 - k / frames, 2), q = P[Math.floor(k / K) % P.length];
    p.setValueAtTime(fr(f0 + k), [centre[0] + amp * d * q[0], centre[1] + amp * 0.6 * d * q[1]]);
  }
  p.setValueAtTime(fr(f0 + frames), centre);
}
// Mirrored tiles so moved footage never shows an edge.
function tile(l, all) {
  var m = fx(l, "ADBE Tile");
  m.property("Output Width").setValue(300); m.property("Output Height").setValue(all ? 300 : 100); m.property("Mirror Edges").setValue(1);
}
function blurLine(l) { var d = fx(l, "Directional Blur"); d.property("Direction").setValue(90); return d.property("Blur Length"); }
// 21 whip pan, frame counts doubled for 60 fps. dir 1 = to the right.
function whipOut(l, f, dir) {
  tile(l);
  ramp(blurLine(l), f - 6 * K, f, 0, 680, easeIn(1.6));
  ramp(tr(l).property("ADBE Position"), f - 6 * K, f, [W / 2, H / 2], [W / 2 + dir * 1800, H / 2], easeIn(3));
}
function whipIn(l, f, dir) {
  tile(l);
  ramp(blurLine(l), f, f + 7 * K, 680, 0, easeOut(1.4));
  ramp(tr(l).property("ADBE Position"), f, f + 7 * K, [W / 2 - dir * 1800, H / 2], [W / 2, H / 2], easeOut(3));
}

// ================================================================== T1 ARISE (beats 0-7)
// Black smoke rises from the road; on beat 6 it parts from the car outward, a thin red-lit edge running ahead of the reveal.
// Reveal matte = growing radial gradient + billowy fractal noise cut by Levels (the Geisha ink spread), luma.
var A_IN = n(5.4), A_FULL = n(7);
function ariseMatte(name, origin, lead, finish, frames) {
  var c = app.project.items.addComp(name, W, H, 1, fr(frames), FPS);
  var s = c.layers.addSolid([1, 1, 1], "smoke", W, H, 1, fr(frames));
  var g = fx(s, "Gradient Ramp");
  g.property("Ramp Shape").setValue(2);
  g.property("Start of Ramp").setValue(origin);
  g.property("Start Color").setValue([1, 1, 1, 1]);
  g.property("End Color").setValue([0, 0, 0, 1]);
  ramp(g.property("End of Ramp"), 0, A_FULL - A_IN, [origin[0] + 60 + lead, origin[1]], [origin[0] + 3000 + lead, origin[1]], easeIn(1.6));
  var fn = fx(s, "Fractal Noise");
  fn.property("Contrast").setValue(170); fn.property("Complexity").setValue(6); fn.property("Scale").setValue(420); fn.property("Opacity").setValue(45);
  ramp(fn.property("Evolution"), 0, A_FULL - A_IN, 0, 160, easeOut(1));
  var td = fx(s, "Turbulent Displace");
  td.property("Amount").setValue(70); td.property("Size").setValue(110); td.property("Complexity").setValue(3);
  var lv = fx(s, "Levels");
  lv.property("Input Black").setValue(0.485); lv.property("Input White").setValue(0.515);
  if (finish) {
    var w = c.layers.addSolid([1, 1, 1], "finish", W, H, 1, fr(frames));
    ramp(tr(w).property("ADBE Opacity"), A_FULL - A_IN - 6 * K, A_FULL - A_IN, 0, 100, easeIn(1.5));
  }
  return c;
}
var A_O = [960, 640];
var ariseReveal = ariseMatte("ARISE reveal", A_O, 0, true, n(19) - A_IN + 2);
var ariseRim = ariseMatte("ARISE rim", A_O, 70, false, A_FULL - A_IN + 4);
// Smoke volume over black, drifting up.
var smoke = solid([1, 1, 1], "ARISE smoke", W, 1700, 0, A_FULL + 2, [W / 2, 1400]);
var sn = fx(smoke, "Fractal Noise");
sn.property("Contrast").setValue(140); sn.property("Brightness").setValue(-18); sn.property("Complexity").setValue(6); sn.property("Scale").setValue(640);
ramp(sn.property("Evolution"), 0, A_FULL, 0, 220, easeOut(1));
ramp(tr(smoke).property("ADBE Position"), 0, A_FULL, [W / 2, 1400], [W / 2, 700], easeOut(1.4));
ramp(tr(smoke).property("ADBE Opacity"), 0, n(2), 0, 26, easeOut(2));
// A low red light under the smoke, from the road.
var under = solid(RED, "ARISE underlight", W, H, n(1), A_FULL + 2);
var ug = fx(under, "Gradient Ramp");
ug.property("Ramp Shape").setValue(2); ug.property("Start of Ramp").setValue([960, 1180]); ug.property("End of Ramp").setValue([960, 520]);
ug.property("Start Color").setValue([0.55, 0.02, 0.06, 1]); ug.property("End Color").setValue([0, 0, 0, 1]);
add(under);
ramp(tr(under).property("ADBE Opacity"), n(1), n(5), 0, 70, easeIn(1.5));
var rim = solid(RED, "ARISE rim light", W, H, A_IN, A_FULL + 2);
var rimMatte = place(film, ariseRim, "ARISE rim matte", A_IN, A_FULL + 2);
rim.setTrackMatte(rimMatte, TrackMatteType.LUMA);
rimMatte.enabled = false;
tr(rim).property("ADBE Opacity").setValue(85);
glow(rim, 30, 1.6, HOTRED);

// ================================================================== hook (beats 0-19), gap (19-20), drop 1 + title (20-28)
var hook = shot("13", 0, n(19), 0, constant(1));
var hookMatte = place(film, ariseReveal, "ARISE reveal matte", A_IN, n(19));
hook.inPoint = fr(A_IN);
hook.setTrackMatte(hookMatte, TrackMatteType.LUMA);
hookMatte.enabled = false;
scaleTrack(hook, A_IN, n(19), function (f) { return 100 + 8 * (f - A_IN) / (n(19) - A_IN); }, [8, 12, 16], 2.5);
// Beat 19: 12 cut to black on the music's own gap.
var DROP_T = 5.6, DROP_S = 0.825;
var drop = shot("13", n(20), n(28), DROP_T, constant(DROP_S));
scaleTrack(drop, n(20), n(28), flat(100), [20, 22, 24, 26], 3);
shake(drop, n(20), 10 * K, 26, [W / 2, H / 2]);

// ================================================================== T3 blood-red slash (library katana, frames doubled for 60 fps)
function katana(slash, angleDeg, makeHalfComp) {
  var HF = 13 * K, SL = 12 * K;
  var ang = angleDeg * Math.PI / 180, DIR = [Math.cos(ang), Math.sin(ang)], UP = [Math.sin(ang), -Math.cos(ang)];
  var L = Math.max(W, H) * 1.36;
  function half(name, normal, along) {
    var c = app.project.items.addComp(name, W, H, 1, fr(HF), FPS);
    var hold = c.layers.add(makeHalfComp(name + " shot", HF));
    tr(hold).property("ADBE Position").setValue([W / 2, H / 2]);
    var m = shapeLayer(c, "half matte");
    var g = group(m);
    var a = [-L * DIR[0], -L * DIR[1]], b = [L * DIR[0], L * DIR[1]];
    path(g, [a, b, [b[0] + L * normal[0], b[1] + L * normal[1]], [a[0] + L * normal[0], a[1] + L * normal[1]]], true);
    fill(g, [1, 1, 1]);
    tr(m).property("ADBE Position").setValue([W / 2, H / 2]);
    hold.setTrackMatte(m, TrackMatteType.ALPHA);
    m.enabled = false;
    var l = film.layers.add(c);
    l.name = name; l.startTime = fr(slash); l.inPoint = fr(slash); l.outPoint = fr(slash + HF);
    ramp(tr(l).property("ADBE Position"), slash, slash + SL, [W / 2, H / 2], [W / 2 + 1500 * normal[0] + 440 * DIR[0] * along, H / 2 + 1500 * normal[1] + 440 * DIR[1] * along], easeIn(1.6));
    ramp(tr(l).property("ADBE Opacity"), slash + SL - 4 * K, slash + SL, 100, 0, easeIn(1.5));
  }
  half("slash upper", UP, 1);
  half("slash lower", [-UP[0], -UP[1]], -1);
  var streak = shapeLayer(film, "slash streak");
  var sg = group(streak), S = L * 0.52;
  path(sg, [[-S * DIR[0], -S * DIR[1]], [S * DIR[0], S * DIR[1]]], false);
  var outer = stroke(sg, RED, 14);
  stroke(sg, [1, 0.88, 0.88], 4);
  var trim = sg.addProperty("ADBE Vector Filter - Trim");
  streak.inPoint = fr(slash - 4 * K); streak.outPoint = fr(slash + 8 * K);
  tr(streak).property("ADBE Position").setValue([W / 2, H / 2]);
  ramp(trim.property("ADBE Vector Trim End"), slash - 4 * K, slash, 0, 100, easeIn(1.5));
  ramp(trim.property("ADBE Vector Trim Start"), slash + K, slash + 7 * K, 0, 100, easeIn(2));
  ramp(outer.property("ADBE Vector Stroke Width"), slash, slash + 3 * K, 14, 40, easeOut(2));
  glow(streak, 20, 2.5, RED);
  glow(streak, 90, 1.4, DEEP);
  var fl = add(solid(RED, "slash flash", W, H, slash, slash + 10 * K));
  ramp(tr(fl).property("ADBE Opacity"), slash, slash + 10 * K, 45, 0, easeOut(2));
}
var s1in = shot("02", n(28), n(34), 0, constant(1));
var dropAt28 = DROP_T + DROP_S * (n(28) - n(20)) / FPS;
katana(n(28), -28, function (name, frames) { return holder(name, "13", frames, dropAt28, constant(DROP_S)); });

// ================================================================== reveal (beats 34-52)
whipOut(s1in, n(34), 1);
var orbit = shot("01", n(34), n(42), 0, onTheBeat(1.6, 0.6, n(34), 12 * K));
whipIn(orbit, n(34), 1);
var drive = shot("12", n(42), n(52), 0, surge(0.75, 0, 10 * K));
scaleTrack(drive, n(42), n(52), flat(100), [44, 48], 2);

// ================================================================== build: the parts, each swap on a beat (beats 52-84) + T2 panels
var parts = [
  { id: "14", b0: 52, b1: 60, anchors: [[52, 0.20], [53, 0.643], [54, 1.46], [55, 2.11], [56, 2.86], [57, 3.51], [58, 4.093], [59, 4.743], [60, 5.36]], name: "SPOILER" },
  { id: "15", b0: 60, b1: 66, anchors: [[60, 0.50], [61, 1.127], [63, 2.643], [65, 3.927], [66, 4.55]], name: "SIDE SKIRTS" },
  { id: "16", b0: 66, b1: 72, anchors: [[66, 0.25], [67, 0.677], [68, 1.577], [69, 2.393], [70, 3.177], [71, 3.977], [72, 4.40]], name: "HOOD" },
  { id: "17", b0: 72, b1: 76, anchors: [[72, 0.30], [74, 1.277], [76, 2.45]], name: "GLASS ROOF" },
  { id: "18", b0: 76, b1: 84, anchors: [[76, 0.0], [84, 4.04]], name: "WHEEL COLOURS", noCount: true }
];
var partLayers = [];
for (var p = 0; p < parts.length; p++) {
  var pt = parts[p], swaps = [];
  for (var a = 1; a < pt.anchors.length - 1; a++) swaps.push(pt.anchors[a][0]);
  var pl = shotMap(pt.id, n(pt.b0), n(pt.b1), anchored(n(pt.b0), pt.anchors));
  scaleTrack(pl, n(pt.b0), n(pt.b1), flat(100), swaps, 2);
  partLayers.push({ layer: pl, part: pt, swaps: swaps });
}

// ================================================================== recap: 11 accelerating beat cuts (84-86.5)
var recap = [["14", 5.65, 0.75], ["15", 4.25, 0.5], ["16", 4.5, 0.5], ["17", 2.05, 0.25], ["14", 2.4, 0.25], ["16", 1.0, 0.25]];
var rb = 84;
for (var r = 0; r < recap.length; r++) {
  var rl = shot(recap[r][0], n(rb), n(rb + recap[r][2]), recap[r][1], constant(1));
  scaleTrack(rl, n(rb), n(rb + recap[r][2]), flat(103), [rb], 4);
  rb += recap[r][2];
}

// ================================================================== T4 dungeon gate (86.5-88): a red-rimmed portal opens in the wet floor,
// the night shows through it, then the camera dives in. Hides the music edit at beat 88.
var G_IN = n(86.5), G_OPEN = G_IN + 16, G_DIVE = n(87.25), G_END = n(88);
var GATE = [980, 930], GATE_D = [880, 280], NIGHT_SUBJECT = [1250, 520]; // subject: the lit cabin and open door
var night = shot("07", G_IN, n(92), 0, function (i) { return i < G_END - G_IN ? 0.45 : 0.9; });
var gateShot = shot("18", G_IN, G_END, 2.3, constant(1));
function diveS(f) { return f <= G_DIVE ? 1 : 1 + 15 * Math.pow((f - G_DIVE) / (G_END - G_DIVE), 3); }
for (var gf = G_IN; gf <= G_END; gf++) {
  var S = diveS(gf), home = Math.min(1, (S - 1) / 2.5);
  var holeC = GATE; // the dive scales around the portal, so it stays put while it grows
  var at = [holeC[0] + W / 2 - NIGHT_SUBJECT[0], holeC[1] + H / 2 - NIGHT_SUBJECT[1]];
  tr(night).property("ADBE Position").setValueAtTime(fr(gf), [at[0] + (W / 2 - at[0]) * home, at[1] + (H / 2 - at[1]) * home]);
}
tr(night).property("ADBE Position").setValueAtTime(fr(G_END + 1), [W / 2, H / 2]);
tile(night, true); // no black edge while it is off centre inside the portal
function gateLayer(name) {
  var l = shapeLayer(film, name);
  var c = group(l);
  var e = c.addProperty("ADBE Vector Shape - Ellipse");
  l.inPoint = fr(G_IN); l.outPoint = fr(G_END);
  tr(l).property("ADBE Position").setValue(GATE);
  ramp(e.property("ADBE Vector Ellipse Size"), G_IN, G_OPEN, [0, 0], GATE_D, easeOut(3));
  for (var f = G_IN; f <= G_END; f++) {
    var s = diveS(f);
    tr(l).property("ADBE Scale").setValueAtTime(fr(f), [100 * s, 100 * s]);
  }
  return { layer: l, contents: c };
}
var hole = gateLayer("gate hole");
fill(hole.contents, [1, 1, 1]);
for (var wf = G_DIVE; wf <= G_END; wf++) { var s3 = 100 * diveS(wf); tr(gateShot).property("ADBE Scale").setValueAtTime(fr(wf), [s3, s3]); }
tr(gateShot).property("ADBE Anchor Point").setValue(GATE);
tr(gateShot).property("ADBE Position").setValue(GATE);
gateShot.setTrackMatte(hole.layer, TrackMatteType.ALPHA_INVERTED);
hole.layer.enabled = false;
hole.layer.moveBefore(gateShot);
var gateRim = gateLayer("gate rim");
stroke(gateRim.contents, HOTRED, 10);
glow(gateRim.layer, 20, 2.2, RED);
glow(gateRim.layer, 110, 1.4, RED);
ramp(tr(gateRim.layer).property("ADBE Opacity"), G_DIVE - 4 * K, G_DIVE + 2 * K, 100, 0, easeIn(1.5));
var diveBlur = fx(gateShot, "CC Radial Fast Blur");
diveBlur.property("Center").setValue(GATE);
ramp(diveBlur.property("Amount"), G_DIVE, G_END, 0, 70, easeIn(2));
var nightIn = fx(night, "CC Radial Fast Blur");
nightIn.property("Center").setValue([W / 2, H / 2]);
nightIn.property("Amount").setValueAtTime(fr(G_END - 1), 0); // clean inside the portal
ramp(nightIn.property("Amount"), G_END, G_END + 8 * K, 50, 0, easeOut(2));

// ================================================================== night + T5 red-eye flare on drop 2 (beats 92-100)
var LAMPS = [[720, 630], [1440, 624]], LAMP_C = [1080, 627];
var eyes = shot("10", n(92), n(100), 0.486, function (i) { return i < n(96) - n(92) ? 1 : 0.93; });
tr(eyes).property("ADBE Anchor Point").setValue(LAMP_C);
tr(eyes).property("ADBE Position").setValue(LAMP_C);
scaleTrack(eyes, n(92), n(100), function (f) { return f < n(96) ? 100 + 12 * easeIn(1.4)((f - n(92)) / (n(96) - n(92))) : 112 + 4 * (f - n(96)) / (n(100) - n(96)); }, [96, 98], 3);
shake(eyes, n(96), 9 * K, 20, LAMP_C);
var F0 = n(96);
for (var e = 0; e < LAMPS.length; e++) {
  var lp = [LAMP_C[0] + 1.12 * (LAMPS[e][0] - LAMP_C[0]), LAMP_C[1] + 1.12 * (LAMPS[e][1] - LAMP_C[1])];
  var streakL = add(solid([1, 0.16, 0.2], "red eye streak", 1700, 6, F0, F0 + 44 * K, lp));
  glow(streakL, 24, 2.2, RED);
  glow(streakL, 120, 1.1, DEEP);
  ramp(tr(streakL).property("ADBE Scale"), F0, F0 + 4 * K, [0, 100], [100, 100], easeOut(3));
  ramp(tr(streakL).property("ADBE Scale"), F0 + 4 * K + 1, F0 + 44 * K, [100, 100], [130, 30], easeOut(1.5));
  ramp(tr(streakL).property("ADBE Opacity"), F0 + 6 * K, F0 + 44 * K, 100, 0, easeOut(1.5));
  var core = shapeLayer(film, "red eye core");
  var cc = group(core);
  cc.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([90, 90]);
  fill(cc, [1, 0.55, 0.55]);
  fx(core, "Gaussian Blur").property("Blurriness").setValue(18);
  glow(core, 50, 2, RED);
  add(core);
  core.inPoint = fr(F0); core.outPoint = fr(F0 + 30 * K);
  tr(core).property("ADBE Position").setValue(lp);
  ramp(tr(core).property("ADBE Scale"), F0, F0 + 3 * K, [20, 20], [160, 160], easeOut(2));
  ramp(tr(core).property("ADBE Opacity"), F0 + 3 * K, F0 + 30 * K, 100, 0, easeOut(1.6));
}
var eyeFlash = add(solid(RED, "red eye flash", W, H, F0, F0 + 14 * K));
ramp(tr(eyeFlash).property("ADBE Opacity"), F0, F0 + 14 * K, 40, 0, easeOut(2));

// ================================================================== T6 split divider (beats 100-116), built in its own comp so it can whip out
var SP0 = n(100), SPN = n(116) - SP0;
var split = app.project.items.addComp("Split", W, H, 1, fr(SPN), FPS);
function half(id, t, speed, b0, b1, contentX, side) {
  var f0 = n(b0) - SP0, f1 = n(b1) - SP0;
  var l = place(split, holder(id + " split", id, f1 - f0, t, constant(speed)), id + " split", f0, f1,
    [side < 0 ? 480 + W / 2 - contentX : 1440 + W / 2 - contentX, H / 2]);
  var m = solidIn(split, WHITE, id + " half", W / 2, H, f0, f1, [side < 0 ? 480 : 1440, H / 2]);
  l.setTrackMatte(m, TrackMatteType.ALPHA);
  m.enabled = false;
  return l;
}
half("10", 0.35, 1, 100, 108, 1080, -1);
half("11", 0, 1, 100, 108, 900, 1);
half("03", 0, 1, 108, 116, 900, -1);
half("04", 0, 0.94, 108, 116, 960, 1);
var divider = solidIn(split, WHITE, "divider", 4, H, 0, SPN, [W / 2, 0]);
tr(divider).property("ADBE Anchor Point").setValue([2, 0]);
ramp(tr(divider).property("ADBE Scale"), 0, 10 * K, [100, 0], [100, 100], easeOut(3));
glow(divider, 14, 1.8, RED);
glow(divider, 60, 0.9, RED);
var B108 = n(108) - SP0;
var dflash = add(solidIn(split, RED, "divider flash", 60, H, B108, B108 + 10 * K, [W / 2, H / 2]));
fx(dflash, "Gaussian Blur").property("Blurriness").setValue(30);
ramp(tr(dflash).property("ADBE Opacity"), B108, B108 + 10 * K, 100, 0, easeOut(2));
function label(str, x, f0, f1) {
  var t = text(split, str, "Inter Bold", 40, 400, WHITE, x, 1010, f0, f1, "C");
  shadow(t, 14);
  ramp(tr(t).property("ADBE Opacity"), f0 + 4 * K, f0 + 10 * K, 0, 100, easeOut(2));
  ramp(tr(t).property("ADBE Position"), f0 + 4 * K, f0 + 12 * K, [x, 1030], [x, 1010], easeOut(3));
  return t;
}
label("NIGHT", 480, 0, B108);
label("DAY", 1440, 0, B108);
label("ROOF SCREEN", 480, B108, SPN);
var splitL = place(film, split, "T6 split", SP0, n(116));
whipOut(splitL, n(116), 1);

// ================================================================== details (beats 116-146)
var bay = shot("05", n(116), n(124), 0.5, constant(1));
whipIn(bay, n(116), 1);
var trunk = shot("06", n(124), n(130), 0, surge(1, 12 * K, 0));
scaleTrack(trunk, n(124), n(130), flat(100), [124, 126, 128], 2.5);
var inside = shot("08", n(130), n(138), 0, constant(1.5));
var leds = shot("09", n(138), n(146), 0, constant(1.15));
scaleTrack(leds, n(138), n(146), flat(100), [138, 140, 142, 144], 2.5);

// ================================================================== hero (146-156): T3 slash variant, then the burnout
var hero = shot("02", n(146), n(150), 2.5, constant(1));
var ledsAt146 = 1.15 * (n(146) - n(138)) / FPS;
katana(n(146), 24, function (name, frames) { return holder(name, "09", frames, ledsAt146, constant(1.15)); });
var burn = shot("12", n(150), n(156), 2.0, constant(0.6));
scaleTrack(burn, n(150), n(156), flat(100), [150, 152, 154], 3);
shake(burn, n(150), 8 * K, 18, [W / 2, H / 2]);

// ================================================================== T2 game-menu panels (on top of the parts)
var PX = 80, PY = 920, PW = 760, PH = 130, STRIPS = 4;
function panel(pt, swaps) {
  var f0 = n(pt.b0), f1 = n(pt.b1), out0 = f1 - 10 * K, sw = PW / STRIPS;
  for (var i = 0; i < STRIPS; i++) {
    var s = solid(PANEL, "panel strip", sw + 1, PH, f0, f1, [PX + sw * (i + 0.5), PY]);
    tr(s).property("ADBE Opacity").setValue(82);
    ramp(tr(s).property("ADBE Scale"), f0 + i, f0 + i + 6 * K, [0, 100], [100, 100], easeOut(3));
    ramp(tr(s).property("ADBE Position"), out0 + 2 * i, f1, [PX + sw * (i + 0.5), PY], [PX + sw * (i + 0.5) + 20 * (i - 1.5), PY + 70], easeIn(2));
    ramp(tr(s).property("ADBE Opacity"), out0 + 2 * i, f1, 82, 0, easeIn(1.5));
  }
  var bar = solid(RED, "panel bar", 6, PH, f0, f1, [PX + 3, PY]);
  ramp(tr(bar).property("ADBE Scale"), f0, f0 + 5 * K, [100, 0], [100, 100], easeOut(3));
  ramp(tr(bar).property("ADBE Opacity"), out0, f1, 100, 0, easeIn(1.5));
  for (var k = 0; k < swaps.length; k++) ramp(tr(bar).property("ADBE Scale"), n(swaps[k]), n(swaps[k]) + 5 * K, [260, 100], [100, 100], easeOut(2));
  glow(bar, 14, 1.2, RED);
  var tag = text(film, "CUSTOMIZE", "Inter Bold", 28, 400, MUTED, PX + 30, PY - 26, f0 + 3 * K, f1, "L");
  ramp(tr(tag).property("ADBE Opacity"), f0 + 3 * K, f0 + 7 * K, 0, 100, easeOut(2));
  ramp(tr(tag).property("ADBE Opacity"), out0, f1, 100, 0, easeIn(1.5));
  var nm = text(film, pt.name, "Inter Bold", 56, 120, WHITE, PX + 28, PY + 40, f0 + 4 * K, f1, "L");
  var typeM = solid(WHITE, "type matte", PW, 90, f0 + 4 * K, f1, [PX + 24, PY + 22]);
  tr(typeM).property("ADBE Anchor Point").setValue([0, 45]);
  ramp(tr(typeM).property("ADBE Scale"), f0 + 4 * K, f0 + 14 * K, [0, 100], [100, 100], easeOut(1.2));
  nm.setTrackMatte(typeM, TrackMatteType.ALPHA);
  typeM.enabled = false;
  typeM.moveBefore(nm);
  ramp(tr(nm).property("ADBE Opacity"), out0, f1, 100, 0, easeIn(1.5));
  if (pt.noCount) return;
  var states = [pt.b0].concat(swaps);
  for (var c = 0; c < states.length; c++) {
    var cf0 = n(states[c]), cf1 = c + 1 < states.length ? n(states[c + 1]) : f1;
    var num = (c + 1 < 10 ? "0" : "") + (c + 1);
    var ct = text(film, "TYPE " + num, "Inter Bold", 30, 200, BRAND, PX + PW - 30, PY + 38, Math.max(cf0, f0 + 6 * K), cf1, "R");
    tr(ct).property("ADBE Opacity").setValue(100);
    if (c + 1 === states.length) ramp(tr(ct).property("ADBE Opacity"), out0, f1, 100, 0, easeIn(1.5));
  }
}
for (var q = 0; q < partLayers.length; q++) panel(partLayers[q].part, partLayers[q].swaps);

// ================================================================== title on drop 1 (beats 20-28)
var T0 = n(20);
var tShade = solid([0, 0, 0], "title shade", W, H, T0, n(28));
var tg = fx(tShade, "Gradient Ramp");
tg.property("Ramp Shape").setValue(2); tg.property("Start of Ramp").setValue([960, 600]); tg.property("End of Ramp").setValue([960, 1300]);
tg.property("Start Color").setValue([0, 0, 0, 1]); tg.property("End Color").setValue([1, 1, 1, 1]);
tShade.blendingMode = BlendingMode.MULTIPLY;
ramp(tr(tShade).property("ADBE Opacity"), T0, T0 + 4 * K, 0, 45, easeOut(2));
ramp(tr(tShade).property("ADBE Opacity"), n(27.5), n(28), 45, 0, easeIn(1.5));
var ti = text(film, "IGRIS", "Inter Bold", 230, 300, WHITE, 960, 600, T0, n(28), "C");
shadow(ti, 24);
glow(ti, 40, 1.1, RED);
ramp(tr(ti).property("ADBE Scale"), T0, T0 + 6 * K, [150, 150], [100, 100], easeOut(3));
ramp(tr(ti).property("ADBE Scale"), T0 + 6 * K + 1, n(28), [100, 100], [104, 104], easeOut(1));
ramp(tr(ti).property("ADBE Opacity"), T0, T0 + 2 * K, 0, 100, easeOut(2));
ramp(tr(ti).property("ADBE Opacity"), n(27.4), n(28), 100, 0, easeIn(1.5));
var tLine = solid(RED, "title line", 560, 5, n(21), n(28), [960, 650]);
glow(tLine, 16, 1.4, RED);
ramp(tr(tLine).property("ADBE Scale"), n(21), n(21) + 10 * K, [0, 100], [100, 100], easeOut(3));
ramp(tr(tLine).property("ADBE Opacity"), n(27.4), n(28), 100, 0, easeIn(1.5));
var tSub = text(film, "SOLO LEVELING EDITION", "Inter Bold", 40, 600, WHITE, 960, 712, n(21), n(28), "C");
shadow(tSub, 14);
ramp(tr(tSub).property("ADBE Opacity"), n(21) + 3 * K, n(21) + 12 * K, 0, 100, easeOut(2));
ramp(tr(tSub).property("ADBE Position"), n(21) + 3 * K, n(21) + 14 * K, [960, 736], [960, 712], easeOut(3));
ramp(tr(tSub).property("ADBE Opacity"), n(27.4), n(28), 100, 0, easeIn(1.5));
var tFlash = add(solid(WHITE, "title flash", W, H, T0, T0 + 12 * K));
ramp(tr(tFlash).property("ADBE Opacity"), T0, T0 + 12 * K, 55, 0, easeOut(2));

// ================================================================== KICK STORE, top left until the end card
var mark = text(film, "KICK STORE", "Inter Bold", 30, 280, WHITE, 50, 62, 0, n(156), "L");
shadow(mark, 12);

// ================================================================== end card (beats 156-164)
var ES = n(156);
solid([0.043, 0.039, 0.039], "end base", W, H, ES, END);
function pool(size, color, opacity, from, to) {
  var l = shapeLayer(film, "end light");
  var c = group(l);
  c.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue(size);
  fill(c, color);
  fx(l, "Gaussian Blur").property("Blurriness").setValue(220);
  l.inPoint = fr(ES); l.outPoint = fr(END);
  tr(l).property("ADBE Opacity").setValue(opacity);
  tr(l).property("ADBE Position").setValueAtTime(fr(ES), from);
  tr(l).property("ADBE Position").setValueAtTime(fr(END), to);
}
pool([1300, 900], [0.3, 0.29, 0.28], 55, [420, 360], [600, 440]);
pool([1100, 800], [0.35, 0.02, 0.06], 45, [1600, 820], [1440, 700]);
function arrive(t, pos, delay) {
  ramp(tr(t).property("ADBE Position"), ES + delay, ES + delay + 12 * K, [pos[0], pos[1] + 18], pos, easeOut(3));
  ramp(tr(t).property("ADBE Opacity"), ES + delay, ES + delay + 10 * K, 0, 100, easeOut(2));
}
arrive(text(film, "KICK STORE", "Inter Bold", 84, 180, WHITE, 560, 480, ES, END, "C"), [560, 480], 0);
var rule = solid(RED, "end line", 420, 3, ES, END, [560, 580]);
ramp(tr(rule).property("ADBE Scale"), ES + 8 * K, ES + 24 * K, [0, 100], [100, 100], easeOut(3));
arrive(text(film, "SUBSCRIBE FOR MORE", "Inter", 28, 420, [0.75, 0.73, 0.70], 560, 640, ES, END, "C"), [560, 640], 12 * K);
arrive(text(film, "WATCH NEXT", "Inter Bold", 28, 520, [0.75, 0.73, 0.70], 1460, 182, ES, END, "C"), [1460, 182], 10 * K);
function slot(cy, delay) {
  var l = shapeLayer(film, "video slot");
  var c = group(l);
  var rr = c.addProperty("ADBE Vector Shape - Rect");
  rr.property("ADBE Vector Rect Size").setValue([640, 360]);
  rr.property("ADBE Vector Rect Roundness").setValue(16);
  fill(c, [0, 0, 0]);
  stroke(c, [0.55, 0.53, 0.5], 2);
  l.inPoint = fr(ES); l.outPoint = fr(END);
  tr(l).property("ADBE Position").setValue([1460, cy]);
  ramp(tr(l).property("ADBE Opacity"), ES + delay, ES + delay + 10 * K, 0, 100, easeOut(2));
}
slot(400, 12 * K);
slot(800, 16 * K);
writeLn("film built: " + film.numLayers + " layers, " + END + " frames");
