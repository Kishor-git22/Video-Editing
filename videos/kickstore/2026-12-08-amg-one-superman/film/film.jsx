// KICK STORE "Mercedes-AMG One, Superman edition": 60 s, 3840 x 2160, 30 fps. Shot list and beat map: ../EDIT.md.
// Music: Unknown Brain - Superhero (feat. Chris Linton) [NCS], 150 BPM, from music 64.123 s: film beat b is frame 12 b.
// The user's transitions: 1 speed-ramp match cut, 5 slide-in, 8 speed ramps on the beat, 10 beat kicks, 24 rim reveal
// (their tutorial, youtube.com/watch?v=raH_d5OBTc8, as THRØNE v5), 28 three-way livery split (new). Helpers from THRØNE v7.
// Clips: media/clips4k/<id>.mp4 from prep.js (smoothed to 60 fps, cropped, upscaled once); times below are seconds into
// the RAW clip, and a shot that runs outside its clean range stops the build.
// Build: node build.js. EffectCraft scripts may only read files in the project's folder (that safety preference stays on),
// so build.js puts measured.json (hub track for the rim reveal, livery car centre; written by measure.js) at the top of
// the script as DATA_INLINE and runs effectcraft-cli --gpu --empty script ... --save-as film.ecproj.
var DROP = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/kickstore/2026-12-08-amg-one-superman/";
var CLIPS = DROP + "media/clips4k/";
var W = 3840, H = 2160, FPS = 30, END = 1800, BEAT = 12;
// FILE0: raw time of each prepped file's first frame (prep.js). RANGE: the clean range a shot must stay inside; the NVIDIA
// toast was measured at full size to last to 6.5 s (shot-02), 7.0 s (shot-04) and 1.5 s (shot-06), so those start later than
// their files. shot-03 is not used: the Rockstar Editor draws camera guides over its whole picture.
var FILE0 = { "shot-01": 6.75, "shot-02": 0.35, "shot-03": 0.25, "shot-04": 0.85, "shot-05": 6.75, "shot-06": 1.0, "livery-1": 2.15, "livery-2": 6.65, "livery-3": 6.65 };
var RANGE = { "shot-01": [6.75, 17.6], "shot-02": [7.15, 15.9], "shot-04": [7.6, 13.65], "shot-05": [6.75, 17.8],
  "shot-06": [2.2, 18.3], "livery-1": [2.15, 9.55], "livery-2": [6.65, 14.45], "livery-3": [6.65, 14.25] };
var WHITE = [0.97, 0.97, 0.98], YEL = [0.961, 0.773, 0.094], KRED = [0.816, 0.063, 0.165], KBG = [0.043, 0.039, 0.039];
if (typeof DATA_INLINE === "undefined") throw new Error("run through build.js (it supplies the measurements)");
var DATA = DATA_INLINE;

function n(b) { return Math.round(b * BEAT); }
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
  if (!items[id]) items[id] = app.project.importFile(new ImportOptions(new File(CLIPS + id + ".mp4")));
  return items[id];
}
// Plays a clip from raw time t in its own comp; speedAt(i, frames) gives the speed for frame i.
function holder(name, id, frames, t, speedAt) {
  var c = app.project.items.addComp(name, W, H, 1, fr(frames), FPS);
  var l = c.layers.add(item(id));
  l.timeRemapEnabled = true;
  l.outPoint = fr(frames);
  var r = l.property("ADBE Time Remapping");
  while (r.numKeys > 0) r.removeKey(1);
  var pos = t;
  if (pos < RANGE[id][0]) throw new Error(name + " starts before the clean range");
  for (var i = 0; i <= frames; i++) {
    r.setValueAtTime(fr(i), pos - FILE0[id]);
    pos += speedAt(i, frames) / FPS;
  }
  if (pos > RANGE[id][1] + 0.02) throw new Error(name + " runs to " + pos.toFixed(2) + ", past " + RANGE[id][1]);
  tr(l).property("ADBE Position").setValue([W / 2, H / 2]);
  return c;
}
function constant(s) { return function () { return s; }; }
// 1: fast into the cut (last frames) or out of it (first frames).
function surge(s, last, first) {
  return function (i, frames) {
    var left = frames - i, m = 1;
    if (last && left < last) m += 3.2 * Math.pow(1 - left / last, 2);
    if (first && i < first) m += 3.2 * Math.pow(1 - i / first, 2);
    return s * m;
  };
}
// 8: every beat surges, then the shot eases off to almost still.
function onTheBeat(fast, slow, f0) {
  return function (i) {
    var b = (f0 + i) / BEAT, u = b - Math.floor(b);
    return slow + (fast - slow) * Math.pow(1 - u, 2);
  };
}
// Two speed curves at once (surge(1, ...) is a multiplier).
function times(a, b) { return function (i, frames) { return a(i, frames) * b(i, frames); }; }
function shot(id, f0, f1, t, speedAt, extra) {
  var c = holder(id + " @" + f0, id, f1 - f0 + (extra || 0), t, speedAt);
  var l = film.layers.add(c);
  l.name = id + " @" + f0;
  l.startTime = fr(f0);
  l.inPoint = fr(f0);
  l.outPoint = fr(f1 + (extra || 0));
  tr(l).property("ADBE Position").setValue([W / 2, H / 2]);
  return l;
}
// 10: a punch on each listed beat, settling in 7 frames.
function kicks(l, beats, amount, f0, f1, base) {
  for (var f = f0; f <= f1; f++) {
    var s = base || 100;
    for (var i = 0; i < beats.length; i++) {
      var d = f - n(beats[i]);
      if (d >= 0 && d < 7) s += amount * (1 - easeOut(2.5)(d / 7));
    }
    tr(l).property("ADBE Scale").setValueAtTime(fr(f), [s, s]);
  }
}
function blurLine(l) {
  var d = fx(l, "Directional Blur");
  d.property("Direction").setValue(90);
  return d.property("Blur Length");
}
// 5: the next shot slides over the last in 7 frames and lands with a small shake. Keep the last shot running under it.
function slideIn(l, f, dir) {
  ramp(tr(l).property("ADBE Position"), f - 1, f + 6, [W / 2 + dir * 3000, H / 2], [W / 2, H / 2], easeOut(3));
  ramp(blurLine(l), f - 1, f + 7, 320, 0, easeOut(2));
  var shake = [[1, -0.6], [-0.8, 0.7], [0.6, 0.5], [-0.4, -0.4], [0.2, 0.2]];
  for (var k = 0; k < shake.length; k++) tr(l).property("ADBE Position").setValueAtTime(fr(f + 7 + k), [W / 2 + 26 * shake[k][0], H / 2 + 16 * shake[k][1]]);
  tr(l).property("ADBE Position").setValueAtTime(fr(f + 12), [W / 2, H / 2]);
}
function addText(str, font, size, tracking, color, x, y, inF, outF, shadow) {
  var t = film.layers.addText(str);
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = size; d.fillColor = color; d.font = font; d.tracking = tracking;
  dp.setValue(d);
  t.inPoint = fr(inF);
  t.outPoint = fr(outF);
  tr(t).property("ADBE Position").setValue([x, y]);
  if (shadow !== false) {
    var s = fx(t, "ADBE Drop Shadow");
    s.property("Opacity").setValue(90); s.property("Distance").setValue(3); s.property("Softness").setValue(24); s.property("Shadow Color").setValue([0, 0, 0]);
  }
  return t;
}
function shapeLayer(comp, name) { var l = comp.layers.addShape(); l.name = name; return l; }
function group(l) { return l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); }
function path(c, pts, closed) { var sh = new Shape(); sh.vertices = pts; sh.closed = closed; c.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh); }
function fill(c, color) { c.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color); }
function stroke(c, color, w) { var s = c.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Color").setValue(color); return s; }
function solid(color, name, w, h, inF, outF, pos) {
  var l = film.layers.addSolid(color, name, w, h, 1, fr(END));
  l.inPoint = fr(inF); l.outPoint = fr(outF);
  if (pos) tr(l).property("ADBE Position").setValue(pos);
  return l;
}
function fadeIn(l, f0, frames) { ramp(tr(l).property("ADBE Opacity"), f0, f0 + frames, 0, 100, easeOut(2)); }

// ================================================================== build, beats 0-40 (music 64.1-80.1)
// Sources re-planned after the full-size check (toast, shot-03 guides): no stretch of footage is used twice.
var b0 = shot("shot-05", 0, n(8), 7.0, constant(1));            // the car still on the night street, title over it
ramp(tr(b0).property("ADBE Scale"), 0, n(8), [100, 100], [106, 106], easeOut(1.2));
var b1 = shot("shot-04", n(8), n(16), 7.6, constant(1));
kicks(b1, [12], 3, n(8), n(16));
var b2 = shot("shot-06", n(16), n(24), 2.2, constant(1), 13);   // runs on under the slide-in
kicks(b2, [20], 3, n(16), n(24));
var b3 = shot("shot-02", n(24), n(32), 7.15, constant(1));
slideIn(b3, n(24), 1);                                             // 5
var b4 = shot("shot-01", n(32), n(36), 6.8, surge(1, 12));         // 1: speeding up into the title beat
var b5 = shot("shot-01", n(36), n(40), 8.9, surge(1, 9, 9));
kicks(b5, [36], 4, n(36), n(40));

// ================================================================== drop, beats 40-100 (music 80.1-104.1)
var d1 = shot("shot-06", n(40), n(48), 6.0, times(onTheBeat(2.0, 0.45, n(40)), surge(1, 9)));   // 8, then 1 out
kicks(d1, [40, 41, 42, 43, 44, 45, 46, 47], 3, n(40), n(48));
var d2 = shot("shot-05", n(48), n(56), 13.0, surge(1, 0, 9));     // 1 in: night orbit into the warm night-street orbit
kicks(d2, [50, 52, 54], 3, n(48), n(56));

// 24 rim reveal, beats 56-64: shot-01's rear wheel side-on; opens 15x deep in the empty rim (shot-05 carries on inside),
// pulls back by 57.5, the rim rolls in from the right on 57 and seats on 58, holds, cut on 64. Hub track: measured.json.
var HUB = DATA.hub, HUB_T0 = DATA.hubT0;                 // per frame from HUB_T0 (raw s), 4K pixels of the clip
var WHEEL_IN = n(56), WHEEL_OUT = n(64), WZ = DATA.wheelZoom, WP0 = DATA.wheelPos, RIM_D = DATA.rimD, S0 = 15;
var PULL_END = n(57.5), ROLL_IN = n(57), SEAT = n(58), ROLL_X = 1400;
function hub(f) { return HUB[Math.max(0, Math.min(HUB.length - 1, Math.round((f - WHEEL_IN) * 2)))]; } // track is at 60 fps
function cam(f) {
  var hb = hub(f), fin = [WP0[0] + WZ * (hb[0] - W / 2), WP0[1] + WZ * (hb[1] - H / 2)];
  var e = f >= PULL_END ? 1 : easeOut(2.2)((f - WHEEL_IN) / (PULL_END - WHEEL_IN));
  var s = WZ * Math.pow(S0 / WZ, 1 - e);
  var at = [W / 2 + (fin[0] - W / 2) * e, H / 2 + (fin[1] - H / 2) * e];
  return { s: s, hub: at, pos: [at[0] - s * (hb[0] - W / 2), at[1] - s * (hb[1] - H / 2)] };
}
var underHole = shot("shot-05", WHEEL_IN, SEAT + 2, 16.55, constant(1));   // d2 carries on inside the hole
function circleMatte(name) {
  var l = shapeLayer(film, name);
  var c = group(l);
  c.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([RIM_D, RIM_D]);
  fill(c, [1, 1, 1]);
  fx(l, "Gaussian Blur").property("Blurriness").setValue(3);
  l.inPoint = fr(WHEEL_IN); l.outPoint = fr(WHEEL_OUT);
  return l;
}
var WHEEL = shot("shot-01", WHEEL_IN, WHEEL_OUT, HUB_T0, constant(1));
var holeM = circleMatte("rim hole");
var RIM = shot("shot-01", WHEEL_IN, WHEEL_OUT, HUB_T0, constant(1));
RIM.name = "rim";
var rimM = circleMatte("rim matte");
RIM.inPoint = fr(ROLL_IN);
rimM.inPoint = fr(ROLL_IN);
var spin = fx(RIM, "CC Radial Blur");
spin.property("Type").setValue(4);
spin.property("Quality").setValue(100);
RIM.motionBlur = true;
film.motionBlur = true;
film.shutterAngle = 180;
var R_SCREEN = RIM_D / 2 * WZ;
for (var wf = WHEEL_IN; wf <= WHEEL_OUT; wf++) {
  var c0 = cam(wf), hb = hub(wf), t = fr(wf);
  tr(WHEEL).property("ADBE Position").setValueAtTime(t, c0.pos);
  tr(WHEEL).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  tr(holeM).property("ADBE Position").setValueAtTime(t, c0.hub);
  tr(holeM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  var u = wf <= ROLL_IN ? 0 : wf >= SEAT ? 1 : (wf - ROLL_IN) / (SEAT - ROLL_IN);
  var off = ROLL_X * (1 - easeOut(2.5)(u));
  tr(RIM).property("ADBE Anchor Point").setValueAtTime(t, hb);
  tr(RIM).property("ADBE Position").setValueAtTime(t, [c0.hub[0] + off, c0.hub[1]]);
  tr(RIM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  tr(RIM).property("ADBE Rotate Z").setValueAtTime(t, off / R_SCREEN * 180 / Math.PI);
  tr(rimM).property("ADBE Position").setValueAtTime(t, [c0.hub[0] + off, c0.hub[1]]);
  tr(rimM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  spin.property("Center").setValueAtTime(t, hb);
}
ramp(spin.property("Amount"), ROLL_IN, SEAT, 45, 0, easeOut(2));
WHEEL.setTrackMatte(holeM, TrackMatteType.ALPHA_INVERTED);
holeM.enabled = false;
holeM.moveBefore(WHEEL);
RIM.setTrackMatte(rimM, TrackMatteType.ALPHA);
rimM.enabled = false;
rimM.moveBefore(RIM);

// Under the slide-in on 64: the rim-reveal framing carries on for 13 frames (the wheel shot ends on 64).
var underSlide = shot("shot-01", n(64), n(64) + 13, 17.13, constant(1));
tr(underSlide).property("ADBE Scale").setValue([100 * WZ, 100 * WZ]);
tr(underSlide).property("ADBE Position").setValue(WP0);
var d4 = shot("shot-01", n(64), n(72), 11.0, constant(1));
slideIn(d4, n(64), -1);                                            // 5
kicks(d4, [66, 68, 70], 3, n(64), n(72));
var d5 = shot("shot-02", n(72), n(80), 10.4, onTheBeat(1.8, 0.4, n(72)), 13);   // 8; runs on under the slide-in
var d6 = shot("shot-04", n(80), n(88), 10.4, constant(1));
slideIn(d6, n(80), 1);                                             // 5
var d7 = shot("shot-02", n(88), n(94), 13.7, onTheBeat(1.6, 0.4, n(88)));
kicks(d7, [88, 89, 90, 91, 92, 93], 3.5, n(88), n(94));
var d8 = shot("shot-06", n(94), n(100), 13.0, onTheBeat(1.8, 0.4, n(94)));
kicks(d8, [94, 95, 96, 97, 98, 99], 3.5, n(94), n(100));

// ================================================================== break, beats 100-116: the liveries (music 104.1-110.5)
// One locked camera, car in the same spot: hard cuts on the beat, then all three side by side (28).
var LIV = [["livery-1", 3.0, "CHROME STARS"], ["livery-2", 7.0, "SUPERMAN GOLD"], ["livery-3", 7.0, "RED-BLUE FADE"]];
var LIV_AT = [n(100), n(104), n(108), n(111)];
function strip(f0, f1) {
  var s = solid([0, 0, 0], "label strip", W, 300, f0, f1, [W / 2, H - 150]);
  ramp(tr(s).property("ADBE Opacity"), f0, f0 + 6, 0, 62, easeOut(2));
}
for (var li = 0; li < 3; li++) {
  shot(LIV[li][0], LIV_AT[li], LIV_AT[li + 1], LIV[li][1], constant(1));
  strip(LIV_AT[li], LIV_AT[li + 1]);
  addText("LIVERY " + (li + 1), "Inter Bold", 54, 420, YEL, W / 2, H - 190, LIV_AT[li], LIV_AT[li + 1], false);
  addText(LIV[li][2], "Inter Bold", 82, 260, WHITE, W / 2, H - 92, LIV_AT[li], LIV_AT[li + 1], false);
}
// 28: three panels, 1280 wide, each the car from one livery clip, sliding up into place one per beat.
var CAR = DATA.liveryCar;          // the car's centre in the 4K livery frame (all three clips line up)
var SPLIT0 = n(111), SPLIT1 = n(116), PANEL = W / 3;
solid(KBG, "split base", W, H, SPLIT0, SPLIT1);
for (var pi = 0; pi < 3; pi++) {
  var pl = shot(LIV[pi][0], SPLIT0, SPLIT1, LIV[pi][1] + 1.6, constant(1));
  var px = PANEL * pi + PANEL / 2, target = [W / 2 + (px - CAR[0]), H / 2 + (H / 2 - 160 - CAR[1])];
  var arriveF = SPLIT0 + pi * BEAT;
  pl.inPoint = fr(arriveF);
  ramp(tr(pl).property("ADBE Position"), arriveF, arriveF + 9, [target[0], target[1] + 900], target, easeOut(3));
  ramp(tr(pl).property("ADBE Opacity"), arriveF, arriveF + 5, 0, 100, easeOut(2));
  var pm = solid([1, 1, 1], "panel matte " + pi, PANEL - 12, H, arriveF, SPLIT1, [px, H / 2]);
  pl.setTrackMatte(pm, TrackMatteType.ALPHA);
  pm.enabled = false;
  pm.moveBefore(pl);
  var lab = addText(LIV[pi][2], "Inter Bold", 60, 220, WHITE, px, H - 150, arriveF, SPLIT1, true);
  fadeIn(lab, arriveF + 3, 8);
  var num = addText("LIVERY " + (pi + 1), "Inter Bold", 42, 380, YEL, px, H - 240, arriveF, SPLIT1, true);
  fadeIn(num, arriveF + 3, 8);
}
for (var di = 1; di < 3; di++) {
  var dv = solid(YEL, "split divider", 8, H, SPLIT0 + di * BEAT, SPLIT1, [PANEL * di, H / 2]);
  ramp(tr(dv).property("ADBE Scale"), SPLIT0 + di * BEAT, SPLIT0 + di * BEAT + 8, [100, 0], [100, 100], easeOut(3));
}

// ================================================================== back in, beats 116-131 (music 110.5-116.5)
var e1 = shot("shot-05", n(116), n(124), 10.2, surge(1, 0, 9));                                    // 1 in
kicks(e1, [118, 120, 122], 3, n(116), n(124));
var e2 = shot("shot-06", n(124), n(131), 15.4, constant(0.8));
kicks(e2, [124, 126, 128], 2.5, n(124), n(131));

// ================================================================== titles
var T1 = addText("MERCEDES-AMG ONE", "Inter Bold", 150, 380, WHITE, W / 2, H - 300, n(1), n(7), true);
fadeIn(T1, n(1), 10);
ramp(tr(T1).property("ADBE Opacity"), n(7) - 8, n(7), 100, 0, easeIn(2));
var T2 = addText("SUPERMAN EDITION", "Inter Bold", 230, 300, YEL, W / 2, H / 2 + 80, n(36), n(40), true);
ramp(tr(T2).property("ADBE Scale"), n(36), n(40), [104, 104], [100, 100], easeOut(2));
var T3 = addText("KICK STORE", "Inter Bold", 54, 280, WHITE, 340, 120, n(8), n(126), true);

// ================================================================== end card (THRØNE v7 design), beats 131-150
var ES = n(131);
solid(KBG, "end base", W, H, ES, END);
var endCar = shot("shot-06", ES, END, 2.2, constant(0.55));
var endGrade = fx(endCar, "Lumetri Color");
endGrade.property("Exposure").setValue(-0.6);
fx(endCar, "Gaussian Blur").property("Blurriness").setValue(14);
ramp(tr(endCar).property("ADBE Scale"), ES, END, [108, 108], [118, 118], easeOut(1.4));
tr(endCar).property("ADBE Position").setValue([W / 2 + 260, H / 2]);
ramp(tr(endCar).property("ADBE Opacity"), ES, ES + 18, 0, 70, easeOut(2));
function softShade(name, w, h, pos, blur, opacity) {
  var l = solid([0, 0, 0], name, w, h, ES, END, pos);
  fx(l, "Gaussian Blur").property("Blurriness").setValue(blur);
  tr(l).property("ADBE Opacity").setValue(opacity);
  return l;
}
softShade("end shade left", 2600, 3000, [500, H / 2], 520, 88);
softShade("end shade bottom", 4600, 1100, [W / 2, H + 260], 380, 70);
function arrive(t, pos, delay, dx, dy) {
  ramp(tr(t).property("ADBE Position"), ES + delay, ES + delay + 14, [pos[0] + (dx || 0), pos[1] + (dy === undefined ? 40 : dy)], pos, easeOut(3));
  ramp(tr(t).property("ADBE Opacity"), ES + delay, ES + delay + 12, 0, 100, easeOut(2));
}
var LX = 1150;
arrive(addText("AMG ONE · SUPERMAN EDITION", "Inter Bold", 50, 420, YEL, LX, 930, ES, END, false), [LX, 930], 6);
var word = addText("KICK STORE", "Inter Bold", 236, 130, WHITE, LX, 1160, ES, END, false);
arrive(word, [LX, 1160], 10);
var rule = solid(YEL, "end rule", 560, 10, ES, END, [LX, 1270]);
ramp(tr(rule).property("ADBE Scale"), ES + 18, ES + 34, [0, 100], [100, 100], easeOut(3));
function sweep(f0) {
  var m = addText("KICK STORE", "Inter Bold", 236, 130, WHITE, LX, 1160, f0, f0 + 24, false);
  var b = solid([1, 0.97, 0.85], "end sweep", 240, 1400, f0, f0 + 24);
  fx(b, "Gaussian Blur").property("Blurriness").setValue(70);
  tr(b).property("ADBE Rotate Z").setValue(18);
  tr(b).property("ADBE Opacity").setValue(90);
  ramp(tr(b).property("ADBE Position"), f0, f0 + 24, [LX - 900, 1160], [LX + 900, 1160], easeIn(1.3));
  b.setTrackMatte(m, TrackMatteType.ALPHA);
  m.enabled = false;
  m.moveBefore(b);
}
var RX = 2920;
arrive(addText("WATCH NEXT", "Inter Bold", 50, 560, WHITE, RX + 20, 330, ES, END, false), [RX + 20, 330], 14, 120, 0);
var dot = shapeLayer(film, "watch dot");
var dg = group(dot);
dg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([20, 20]);
fill(dg, KRED);
dot.inPoint = fr(ES); dot.outPoint = fr(END);
arrive(dot, [RX - 340, 312], 14, 120, 0);
function slot(cy, delay) {
  var l = shapeLayer(film, "video slot");
  var c = group(l);
  var r = c.addProperty("ADBE Vector Shape - Rect");
  r.property("ADBE Vector Rect Size").setValue([1280, 720]);
  r.property("ADBE Vector Rect Roundness").setValue(18);
  var f = c.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue([0, 0, 0]); f.property("ADBE Vector Fill Opacity").setValue(72);
  var s = c.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Width").setValue(3); s.property("ADBE Vector Stroke Color").setValue([1, 1, 1]); s.property("ADBE Vector Stroke Opacity").setValue(28);
  var k = group(l), L = 96, hx = 640, hy = 360;
  var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (var q = 0; q < corners.length; q++) {
    var cx = corners[q][0] * hx, cy2 = corners[q][1] * hy;
    path(k, [[cx, cy2 - corners[q][1] * L], [cx, cy2], [cx - corners[q][0] * L, cy2]], false);
  }
  stroke(k, YEL, 7);
  l.inPoint = fr(ES); l.outPoint = fr(END);
  arrive(l, [RX, cy], delay, 160, 0);
  return l;
}
slot(800, 16);
slot(1600, 22);
sweep(ES + 40);
sweep(ES + 160);
var endFade = solid([0, 0, 0], "end fade", W, H, END - 15, END);
ramp(tr(endFade).property("ADBE Opacity"), END - 15, END, 0, 100, easeIn(1.5));

writeLn("film built: " + film.numLayers + " layers");
