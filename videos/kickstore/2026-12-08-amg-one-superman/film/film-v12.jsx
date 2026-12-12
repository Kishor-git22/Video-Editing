// KICK STORE "Mercedes-AMG One, Superman edition", v11: 31.5 s, 3840 x 2160, 30 fps. Shot list: ../EDIT.md ("v11").
// v11 (the user's five-pillar review answers, 2026-12-12): a light luma-only balance per scene (saturation held, so the
// livery's colours stay), reading text at least 28 px at 1080p (56 px here), a 4 s end card, the rolling rim without the
// spin blur that made it a blurred ball; and the user's picks from the atlas: one-take opening (hidden cuts in a matched
// tilt), star disintegration into the climax, shine pass on the livery, dolly zoom into the rim reveal, freeze pop-out on
// the rim seat, liquid chrome warp into the liveries, SUPERMAN EDITION behind the car. Car cut-outs: mattes-v11.txt.
// v3: the user's hand-trimmed clips (about 32 s of footage, every frame clean) in v2's edit. The film starts the music
// 24 beats in (M0 = 12.495 s, a bar line), so the build is shorter and every later hit is unchanged; shot-03 (usable now)
// replaces the day orbit before the climax; the last orbit is dropped and the end card follows the split.
// Music: Kevin MacLeod - Strength of the Titans (incompetech.com, CC BY 4.0; credit in the video description).
// 116 BPM: a beat is 0.5174 s (15.52 frames), first beat at 0.077 s; cuts sit on the track's strongest hits (orchestral,
// measured, music seconds): 27.91, 32.37, 36.35, 38.44, 40.09, 41.33, 43.37, 47.13, and the bar lines 16.634, 20.774, 24.913.
// The user's transitions: 1 speed-ramp match cut, 5 slide-in, 8 speed ramps on the beat, 10 kicks, 24 rim reveal (their
// tutorial, youtube.com/watch?v=raH_d5OBTc8, as THRØNE v5), 28 three-way livery split. Helpers from THRØNE v7 / film.jsx v1.
// Build: node build.js film-v10.jsx (puts measured.json in as DATA_INLINE: EffectCraft scripts may only read their own folder).
var DROP = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/kickstore/2026-12-08-amg-one-superman/";
var CLIPS = DROP + "media/clips4k/";
var M0 = 12.495;                                    // music time at film frame 0
var W = 3840, H = 2160, FPS = 30, END = Math.round((40.09 - 12.495) * 30) + 180,   // v12: a 6 s end card (the user: YouTube end screen)
    BEAT = 30 * 0.5174, BEAT0 = 30 * (0.077 - M0);
// Times below are seconds in the ORIGINAL long captures (as v2 and measured.json); FILE0 is where each trim starts in its
// original (frame-matched, EDIT.md "Source clips"), so a clips4k file's time 0 is FILE0. The liveries come from a locked
// camera (no unique frames to match), so their times are seconds into the trim (FILE0 0). RANGE: the whole trim.
var FILE0 = { "shot-01": 12.65, "shot-02": 8.733, "shot-03": 11.117, "shot-04": 8.967, "shot-05": 12.867, "shot-06": 8.983,
  "livery-1": 0, "livery-2": 0, "livery-3": 0 };
var RANGE = { "shot-01": [12.65, 16.32], "shot-02": [8.733, 13.433], "shot-03": [11.117, 13.787], "shot-04": [8.967, 12.397],
  "shot-05": [12.867, 16.287], "shot-06": [8.983, 11.683], "livery-1": [0, 4.42], "livery-2": [0, 3.73], "livery-3": [0, 3.42] };
var WHITE = [0.97, 0.97, 0.98], YEL = [0.961, 0.773, 0.094], KRED = [0.816, 0.063, 0.165], KBG = [0.043, 0.039, 0.039];
if (typeof DATA_INLINE === "undefined") throw new Error("run through build.js (it supplies the measurements)");
var DATA = DATA_INLINE;
function T(sec) { return Math.round((sec - M0) * FPS); }   // film frame at a music time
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
    var b = (f0 + i - BEAT0) / BEAT, u = b - Math.floor(b);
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
// 10: a punch on each listed frame (v2 passes T() frames), settling in 7 frames.
function kicks(l, beats, amount, f0, f1, base) {
  for (var f = f0; f <= f1; f++) {
    var s = base || 100;
    for (var i = 0; i < beats.length; i++) {
      var d = f - beats[i];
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

// v11 grade (the user approved the five-pillar stills): out = c * in + b on every channel (Levels), then saturation x 1/c
// so the paint's chroma is unchanged. c and b per scene were measured on v10's frames (luma 10th/90th percentiles moved
// halfway to 28/205, c at most 1.25). The night stars shot and the end card stay as they are.
function grade(l, g) {
  var c = g[0], b = g[1], lv = fx(l, "Levels");
  if (b < 0) { lv.property("Input Black").setValue(-b / c); lv.property("Input White").setValue((1 - b) / c); }
  else { lv.property("Output Black").setValue(b); lv.property("Input White").setValue(1 / c); }
  fx(l, "Hue/Saturation").property("Master Saturation").setValue(Math.round((1 / c - 1) * 100));
}
var G = { s1: [1.186, -0.023], s2: [1.25, -0.144], s3: [1.106, -0.014], s5: [1.25, -0.014], wheel: [1.225, -0.052], liv: [1.156, 0.003] };
// Car cut-outs: the trim at its own 60 fps in a comp of its own, which mattes-v11.txt (Object Matte, SAM 2.1) turns into
// the car with alpha. shot("car-<id>", ...) then plays it with the same time remap as the plain shot, so the two line up.
// tag: a second comp of the same clip, for a stretch that needs its own matte prompt (as "car2 shot-05").
function carComp(id, tag) {
  var key = (tag || "car") + "-" + id;
  var c = app.project.items.addComp((tag || "car") + " " + id, W, H, 1, RANGE[id][1] - FILE0[id], 60);
  var l = c.layers.add(item(id));
  l.startTime = 0;
  tr(l).property("ADBE Position").setValue([W / 2, H / 2]);
  items[key] = c; FILE0[key] = FILE0[id]; RANGE[key] = RANGE[id];
  return c;
}
function choke(l) {
  var m = fx(l, "Matte Choker");
  m.property("Geometric Softness 1").setValue(2); m.property("Choke 1").setValue(10); m.property("Gray Level Softness 1").setValue(40);
  m.property("Geometric Softness 2").setValue(0); m.property("Choke 2").setValue(0); m.property("Gray Level Softness 2").setValue(100);
}
// A speed curve for a layer longer than the shot it copies: the shot's own curve over its frames, then held.
function thenHold(speedAt, frames) { return function (i) { return i < frames ? speedAt(i, frames) : 0; }; }
// One-take opening (atlas: hidden cut + clone and seamless pan): the camera seems to tilt on down the car. The outgoing
// shot drifts down in its last frames, the next one arrives still drifting the same way and settles; the cut sits on the
// fastest frame. The layer grows as it drifts (scale 1 + 0.4 u for a drift of 420 u px), so no edge is ever uncovered: a
// first test filled the edges with mirrored tiles and showed a second, upside-down car. The streak is the layer's own
// motion blur (Directional Blur left fine vertical lines).
var TILT = 420, TILT_K = 0.4, TILT_OUT = 5, TILT_IN = 7;
function tiltKeys(l, f0, f1, u0, u1, curve) {
  var P = tr(l).property("ADBE Position"), S = tr(l).property("ADBE Scale");
  l.motionBlur = true;
  // Read every base scale before setting any key: on a layer without scale keys, reading after a set returned the new key
  // and the overscan compounded (v11 render: shot-02 grew to over 200 % and stayed there).
  var base = [];
  for (var f = f0; f <= f1; f++) base.push(S.valueAtTime(fr(f), false));
  for (var f = f0; f <= f1; f++) {
    var u = u0 + (u1 - u0) * curve((f - f0) / (f1 - f0)), s = base[f - f0], k = 1 + TILT_K * Math.abs(u);
    P.setValueAtTime(fr(f), [W / 2, H / 2 + TILT * u]);
    S.setValueAtTime(fr(f), [s[0] * k, s[1] * k]);
  }
}
function tiltOut(l, f) { tiltKeys(l, f - TILT_OUT, f, 0, 1, easeIn(2.2)); }
function tiltIn(l, f) { tiltKeys(l, f, f + TILT_IN, -1, 0, easeOut(2.6)); }

// ================================================================== the film (times are music seconds; T() gives frames)
// Each shot plays its whole trim (the user trimmed them to the moves); shot lengths follow the bars and hits.
// 12.495-16.634 (2 bars): v5 opens on the bright front close-up (the user's pick); title.
var s1 = shot("shot-03", 0, T(16.634), 11.13, constant(0.63));
ramp(tr(s1).property("ADBE Scale"), 0, T(16.634), [100, 100], [106, 106], easeOut(1.2));
grade(s1, G.s1);
// 16.634-20.774 (2 bars): the rear wing rising, the whole move; SUPERMAN EDITION on the bar.
var s2 = shot("shot-04", T(16.634), T(20.774), 8.975, constant(0.74));
kicks(s2, [T(16.634)], 4, T(16.634), T(20.774));
grade(s2, G.s2);
// 20.774-24.913 (2 bars): along the open doors, the whole camera move. v11: one take with the two shots before it.
var s3 = shot("shot-02", T(20.774), T(24.913), 8.74, surge(0.97, 9));
grade(s3, G.s3);
tiltOut(s1, T(16.634)); tiltIn(s2, T(16.634));
tiltOut(s2, T(20.774)); tiltIn(s3, T(20.774));
// 24.913-27.91: v5: the car in the dark, its stars lit (the old opening) leads into the night climax; 1 speed-ramp match cut in.
var S4_SPEED = times(constant(0.78), surge(1, 0, 9)), S4_A = T(24.913), S4_B = T(27.91);
var s4 = shot("shot-06", S4_A, S4_B, 8.99, S4_SPEED);
// 27.91-32.37: the climax: night-street orbit, 8 speed ramps on the beat, 10 kicks on the hits. The trim is 3.4 s, so the
// ramps run slower than v2 (0.3x-0.95x) and stop at 15.2 s; shot-05 carries on from there inside the rim hole.
var S5_SPEED = onTheBeat(0.95, 0.3, T(27.91)), S5_A = T(27.91), S5_B = T(32.37);
var s5 = shot("shot-05", S5_A, S5_B, 12.875, S5_SPEED);
kicks(s5, [T(27.91), T(29.2)], 4, T(27.91), T(32.37));
grade(s5, G.s5);
// v11 star disintegration into the climax (atlas: particle disintegration): over the last 16 frames of the dark shot its
// body fades out over the climax's first frame (held), while its glowing stars alone (keyed by brightness) break into
// scattered points and blow away up and right, through the hit and 14 frames past it.
var DIS0 = S4_B - 16, DIS_END = S4_B + 14;
var s5hold = shot("shot-05", S4_B - 10, S4_B, 12.875, constant(0));
grade(s5hold, G.s5);
s5hold.moveAfter(s4);
ramp(tr(s4).property("ADBE Opacity"), S4_B - 10, S4_B, 100, 0, easeIn(1.6));
var stars = shot("shot-06", S4_A, DIS_END, 8.99, thenHold(S4_SPEED, S4_B - S4_A));
stars.name = "stars disintegrate";
stars.inPoint = fr(DIS0);
var ex = fx(stars, "Extract");
ex.property("Black Point").setValue(150); ex.property("Black Softness").setValue(50);
var sc = fx(stars, "CC Scatterize");
ramp(sc.property("Scatter"), DIS0, S4_B, 0, 70, easeIn(2));
ramp(sc.property("Scatter"), S4_B, DIS_END, 70, 320, easeOut(1.5));
var sg = fx(stars, "Glow");
sg.property("Glow Threshold").setValue(40); sg.property("Glow Radius").setValue(36); sg.property("Glow Intensity").setValue(1.4);
ramp(tr(stars).property("ADBE Position"), DIS0 + 4, DIS_END, [W / 2, H / 2], [W / 2 + 900, H / 2 - 420], easeIn(2));
ramp(tr(stars).property("ADBE Opacity"), S4_B + 2, DIS_END, 100, 0, easeIn(1.4));
carComp("shot-04"); carComp("shot-05"); carComp("shot-01"); carComp("shot-05", "car2");
// v11 shine pass on the reflective livery during callout 03 (atlas: light sweep and shine pass): a soft white band glides
// front to back, matted by the car's cut-out so the light stays on the bodywork, added over the paint. (A brighter car
// copy seen through the band as its track matte did not show at all in the first test.)
var SHINE0 = Math.round(17.4 * FPS), SHINE1 = SHINE0 + 34;
var shineCar = shot("car-shot-05", S5_A, S5_B, 12.875, S5_SPEED);
shineCar.name = "shine matte"; shineCar.inPoint = fr(SHINE0); shineCar.outPoint = fr(SHINE1);
choke(shineCar);
var band = solid([1, 0.97, 0.9], "shine band", 240, 3600, SHINE0, SHINE1);   // v11 test: 460 wide was a milky haze
fx(band, "Gaussian Blur").property("Blurriness").setValue(60);
tr(band).property("ADBE Rotate Z").setValue(24);
tr(band).property("ADBE Opacity").setValue(42);
band.blendingMode = BlendingMode.ADD;
ramp(tr(band).property("ADBE Position"), SHINE0, SHINE1, [900, H / 2], [3900, H / 2], easeOut(1.3));
band.setTrackMatte(shineCar, TrackMatteType.ALPHA);
shineCar.enabled = false;
shineCar.moveBefore(band);
// v11 dolly zoom into the rim reveal (atlas: dolly zoom transition): over the climax's last 12 frames the street behind
// the car shrinks away while the car, cut out, keeps its size. The uncovered edges show a blurred, larger copy of the
// same shot (a first test filled them with mirrored tiles and showed a second car nose at the edge).
var DOLLY0 = S5_B - 12;
var dollyFill = shot("shot-05", S5_A, S5_B, 12.875, S5_SPEED);
dollyFill.name = "dolly fill"; dollyFill.inPoint = fr(DOLLY0);
tr(dollyFill).property("ADBE Scale").setValue([118, 118]);
fx(dollyFill, "Gaussian Blur").property("Blurriness").setValue(50);
grade(dollyFill, G.s5);
dollyFill.moveAfter(s5);
var dz = fx(s5, "Transform");
dz.property("Anchor Point").setValue([W / 2, H / 2 + 120]); dz.property("Position").setValue([W / 2, H / 2 + 120]);
ramp(dz.property("Scale Height"), DOLLY0, S5_B, 100, 86, easeIn(1.6));
// v11 test: the shrinking frame showed a hard rectangle edge, so the shot gets a soft-edged matte that shrinks with it
// (parked at 130 %, its soft edge off screen, until the dolly starts). v11 render: with blur 70 centred on the plate's
// edge, half the fade fell outside the plate and its hard edge showed at 0:19.75; now the matte draws in to 80 % of the
// plate over the first 5 frames, so the whole fade (blur 130, about 260 px each side) sits inside the plate.
var DZ_AT = [W / 2, H / 2 + 120], dzm = solid([1, 1, 1], "dolly edge", W, H, S5_A, S5_B, DZ_AT);
fx(dzm, "Gaussian Blur").property("Blurriness").setValue(130);
for (var df = S5_A; df <= S5_B; df++) {
  var plateK = 100 - 14 * easeIn(1.6)((df - DOLLY0) / (S5_B - DOLLY0));
  var dk = df < DOLLY0 ? 130 : plateK * (1 - 0.2 * easeOut(2)(Math.min(1, (df - DOLLY0) / 5)));
  tr(dzm).property("ADBE Scale").setValueAtTime(fr(df), [dk, dk]);
}
s5.setTrackMatte(dzm, TrackMatteType.ALPHA);
dzm.enabled = false;
dzm.moveBefore(s5);
var dollyCar = shot("car2-shot-05", S5_A, S5_B, 12.875, S5_SPEED);
dollyCar.name = "dolly car"; dollyCar.inPoint = fr(DOLLY0);
choke(dollyCar);
grade(dollyCar, G.s5);

// 24 rim reveal, 32.37-36.35: shot-01's rear wheel at 0.57x; opens 15x deep in the empty rim (shot-05 carries on inside),
// pulls back, the rim rolls in from the right and seats; then the plain shot plays on to the hard cut on 36.35.
// v4 (the user's v3 notes, 0:20 and 0:22): the hole and the rolling rim are the rim's real ellipse on every frame
// (measured.json "rim", from measure-rim.js on this clip), not a 340 px circle; and once the rim seats, a clean copy of the
// shot without hole or rim layer takes over, so no matte edge or motion-blurred rim edge is left around the wheel.
var HUB = DATA.hub, RIMS = DATA.rim, HUB_T0 = DATA.hubT0, RIM_SPEED = 0.57;   // the trim ends at 16.32, so 0.57x
var WHEEL_IN = T(32.37), WHEEL_OUT = T(36.35), WZ = DATA.wheelZoom, WP0 = DATA.wheelPos, S0 = 15;
var PULL_END = WHEEL_IN + 23, ROLL_IN = WHEEL_IN + 16, SEAT = WHEEL_IN + 31, ROLL_X = 1400, HANDOVER = SEAT + 2;
function idx(f) { return Math.max(0, Math.round((f - WHEEL_IN) * 2 * RIM_SPEED)); }
function hub(f) { return HUB[Math.min(HUB.length - 1, idx(f))]; }
function rimAt(f) { return RIMS[Math.min(RIMS.length - 1, idx(f))]; }   // [semi-axis a, semi-axis b, angle deg], 4K px
function cam(f) {
  var hb = hub(f), fin = [WP0[0] + WZ * (hb[0] - W / 2), WP0[1] + WZ * (hb[1] - H / 2)];
  var e = f >= PULL_END ? 1 : easeOut(2.2)((f - WHEEL_IN) / (PULL_END - WHEEL_IN));
  var s = WZ * Math.pow(S0 / WZ, 1 - e);
  var at = [W / 2 + (fin[0] - W / 2) * e, H / 2 + (fin[1] - H / 2) * e];
  return { s: s, hub: at, pos: [at[0] - s * (hb[0] - W / 2), at[1] - s * (hb[1] - H / 2)] };
}
var underHole = shot("shot-05", WHEEL_IN, SEAT + 2, 15.2, constant(0.95));   // s5 carries on inside the hole
grade(underHole, G.s5);
// v11 freeze pop-out on the rim seat (atlas: freeze frame and pop-out): the clean wheel shot holds for half a second,
// the world dims, the car pops forward a little inside a white outline, then everything releases. During the hold the
// camera holds too, and afterwards it carries on from the frame where it stopped.
var FZ0 = HANDOVER + 2, FZ1 = FZ0 + 15;
function wt(f) { return f <= FZ0 ? f : f <= FZ1 ? FZ0 : f - (FZ1 - FZ0); }
function ellipseMatte(name, outF) {
  var l = shapeLayer(film, name);
  var c = group(l);
  var size = c.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size");
  fill(c, [1, 1, 1]);
  fx(l, "Gaussian Blur").property("Blurriness").setValue(2);
  l.inPoint = fr(WHEEL_IN); l.outPoint = fr(outF);
  return { layer: l, size: size };
}
// Until the handover: the wheel shot with the hole, and the rolling rim above it.
var WHEEL = shot("shot-01", WHEEL_IN, WHEEL_OUT, HUB_T0, constant(RIM_SPEED));
WHEEL.outPoint = fr(HANDOVER);
var hole = ellipseMatte("rim hole", HANDOVER), holeM = hole.layer;
var RIM = shot("shot-01", WHEEL_IN, WHEEL_OUT, HUB_T0, constant(RIM_SPEED));
RIM.name = "rim";
var rimE = ellipseMatte("rim matte", HANDOVER), rimM = rimE.layer;
RIM.inPoint = fr(ROLL_IN); RIM.outPoint = fr(HANDOVER);
rimM.inPoint = fr(ROLL_IN);
// v11 (the five-pillar review, 0:20.4): the rim stays a crisp rim. v10's CC Radial Blur at 45 smeared it into a blurred
// ball, and so did the layer's own motion blur in the first v11 test (the spokes smear, the matte edge stays sharp). Now a
// small spin blur only, a quarter of the angle it turns each frame (at most 6), easing to 0 as it seats.
RIM.motionBlur = false;
var spin = fx(RIM, "CC Radial Blur");
spin.property("Type").setValue(4);
spin.property("Quality").setValue(100);
film.motionBlur = true;
film.shutterAngle = 180;
grade(WHEEL, G.wheel); grade(RIM, G.wheel);
// From the handover: the same shot on the same camera, untouched (v11: it holds for the freeze).
var WHEEL2 = shot("shot-01", WHEEL_IN, WHEEL_OUT, HUB_T0, function (i) { var f = WHEEL_IN + i; return f >= FZ0 && f < FZ1 ? 0 : RIM_SPEED; });
WHEEL2.name = "wheel after the seat";
WHEEL2.inPoint = fr(HANDOVER);
grade(WHEEL2, G.wheel);
for (var wf = WHEEL_IN; wf <= WHEEL_OUT; wf++) {
  var c0 = cam(wf), c2 = cam(wt(wf)), hb = hub(wf), re = rimAt(wf), t = fr(wf);
  var rSize = [2 * re[0], 2 * re[1]], rScreen = (re[0] + re[1]) / 2 * c0.s;
  tr(WHEEL).property("ADBE Position").setValueAtTime(t, c0.pos);
  tr(WHEEL).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  tr(WHEEL2).property("ADBE Position").setValueAtTime(t, c2.pos);
  tr(WHEEL2).property("ADBE Scale").setValueAtTime(t, [100 * c2.s, 100 * c2.s]);
  if (wf > HANDOVER) continue;
  hole.size.setValueAtTime(t, rSize);
  tr(holeM).property("ADBE Position").setValueAtTime(t, c0.hub);
  tr(holeM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  tr(holeM).property("ADBE Rotate Z").setValueAtTime(t, re[2]);
  var u = wf <= ROLL_IN ? 0 : wf >= SEAT ? 1 : (wf - ROLL_IN) / (SEAT - ROLL_IN);
  var off = ROLL_X * (1 - easeOut(2.5)(u));
  tr(RIM).property("ADBE Anchor Point").setValueAtTime(t, hb);
  tr(RIM).property("ADBE Position").setValueAtTime(t, [c0.hub[0] + off, c0.hub[1]]);
  tr(RIM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  tr(RIM).property("ADBE Rotate Z").setValueAtTime(t, off / rScreen * 180 / Math.PI);
  var u1 = wf + 1 <= ROLL_IN ? 0 : wf + 1 >= SEAT ? 1 : (wf + 1 - ROLL_IN) / (SEAT - ROLL_IN);
  var turn = (off - ROLL_X * (1 - easeOut(2.5)(u1))) / rScreen * 180 / Math.PI;
  spin.property("Amount").setValueAtTime(t, Math.min(6, 0.25 * turn));
  spin.property("Center").setValueAtTime(t, hb);
  rimE.size.setValueAtTime(t, rSize);
  tr(rimM).property("ADBE Position").setValueAtTime(t, [c0.hub[0] + off, c0.hub[1]]);
  tr(rimM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  tr(rimM).property("ADBE Rotate Z").setValueAtTime(t, re[2]);
}
WHEEL.setTrackMatte(holeM, TrackMatteType.ALPHA_INVERTED);
holeM.enabled = false;
holeM.moveBefore(WHEEL);
RIM.setTrackMatte(rimM, TrackMatteType.ALPHA);
rimM.enabled = false;
rimM.moveBefore(RIM);
// The freeze: dim the held frame, then the frozen car cut-out (with an outline under it) pops forward 4 %.
var dim = fx(WHEEL2, "Exposure").property("Master").property("Exposure");
ramp(dim, FZ0, FZ0 + 3, 0, -1.1, easeOut(2));
ramp(dim, FZ1, FZ1 + 5, -1.1, 0, easeIn(1.5));
var FZ_T = HUB_T0 + (FZ0 - WHEEL_IN) * RIM_SPEED / FPS, cF = cam(FZ0), POP_AT = [W / 2, H / 2 + 80];
writeLn("freeze matte frame (shot-01, 60 fps): " + Math.round((FZ_T - FILE0["shot-01"]) * 60));
function popLayer(name) {
  var l = shot("car-shot-01", FZ0, FZ1 + 5, FZ_T, constant(0));
  l.name = name;
  choke(l);
  grade(l, G.wheel);
  for (var f = FZ0; f <= FZ1 + 5; f++) {
    var k = f < FZ0 + 4 ? 1 + 0.04 * easeOut(2.5)((f - FZ0) / 4) : f <= FZ1 ? 1.04 : 1 + 0.04 * (1 - easeIn(1.5)((f - FZ1) / 5));
    tr(l).property("ADBE Position").setValueAtTime(fr(f), [POP_AT[0] + k * (cF.pos[0] - POP_AT[0]), POP_AT[1] + k * (cF.pos[1] - POP_AT[1])]);
    tr(l).property("ADBE Scale").setValueAtTime(fr(f), [100 * cF.s * k, 100 * cF.s * k]);
  }
  ramp(tr(l).property("ADBE Opacity"), FZ1, FZ1 + 5, 100, 0, easeIn(1.5));
  return l;
}
var outline = popLayer("pop outline");
var mm = fx(outline, "Minimax");
mm.property("Operation").setValue(2); mm.property("Radius").setValue(9); mm.property("Channel").setValue(6);
var tn = fx(outline, "Tint");
tn.property("Map Black To").setValue([1, 1, 1]); tn.property("Map White To").setValue([1, 1, 1]); tn.property("Amount to Tint").setValue(100);
var og = fx(outline, "Glow");
og.property("Glow Threshold").setValue(30); og.property("Glow Radius").setValue(40); og.property("Glow Intensity").setValue(0.8);
var popCar = popLayer("pop car");
var fzFlash = solid([1, 1, 1], "freeze flash", W, H, FZ0, FZ0 + 3);
ramp(tr(fzFlash).property("ADBE Opacity"), FZ0, FZ0 + 3, 16, 0, easeOut(2));
// v11 liquid chrome warp into the liveries (atlas: displacement map transition): the wheel shot ripples like liquid metal
// in its last 8 frames; each livery panel arrives at full ripple and settles (below).
var LIQ = 8, LIQ_AMT = 320;
function liquid(l) {
  var d = fx(l, "Turbulent Displace");
  d.property("Size").setValue(240); d.property("Complexity").setValue(2);
  return d;
}
var wl = liquid(WHEEL2);
ramp(wl.property("Amount"), WHEEL_OUT - LIQ, WHEEL_OUT, 0, LIQ_AMT, easeIn(2));
ramp(wl.property("Evolution"), WHEEL_OUT - LIQ, WHEEL_OUT, 0, 120, easeIn(1));

// 36.35-40.09: the liveries, side by side (the user's v3 note: "three liveries in parallel view, 1, 2, 3"). v5: shorter (the
// user: "about 3.5 s"): panels arrive one beat apart from 36.35, all three hold together with a small kick on the hit 38.44,
// and the end card comes on the next hit, 40.09. One locked camera, the car in the same spot.
var LIV = [["livery-1", 0.05, "CHROME STARS"], ["livery-2", 0.05, "SUPERMAN GOLD"], ["livery-3", 0.05, "RED-BLUE FADE"]];
var CAR = DATA.liveryCar;
var SPLIT_T = [0.05, 0.05, 0.05];   // each trim from its start at 0.85x
var SPLIT0 = T(36.35), SPLIT1 = T(40.09), SPLIT_END = SPLIT1,   // v5: 3.7 s (the user asked for about 3.5 s), end card on 40.09
    PANEL = W / 3, ARRIVE = [T(36.35), T(36.35 + 0.5174), T(36.35 + 2 * 0.5174)], SPLIT_KICKS = [T(38.44)];   // one beat apart
solid(KBG, "split base", W, H, SPLIT0, SPLIT_END);
for (var pi = 0; pi < 3; pi++) {
  var pl = shot(LIV[pi][0], SPLIT0, SPLIT_END, SPLIT_T[pi], constant(0.85));
  kicks(pl, SPLIT_KICKS, 2.5, ARRIVE[pi] + 8, SPLIT_END);
  var px = PANEL * pi + PANEL / 2, target = [W / 2 + (px - CAR[0]), H / 2 + (H / 2 - 160 - CAR[1])];
  var arriveF = ARRIVE[pi];
  pl.inPoint = fr(arriveF);
  // v11: each panel arrives in place at full liquid ripple and settles (the first one carries the wheel shot's warp on)
  tr(pl).property("ADBE Position").setValue(target);
  grade(pl, G.liv);
  var pw = liquid(pl);
  ramp(pw.property("Amount"), arriveF, arriveF + 10, LIQ_AMT, 0, easeOut(2.2));
  ramp(pw.property("Evolution"), arriveF, arriveF + 10, 120, 200, easeOut(1.5));
  var pm = solid([1, 1, 1], "panel matte " + pi, PANEL - 12, H, arriveF, SPLIT_END, [px, H / 2]);
  pl.setTrackMatte(pm, TrackMatteType.ALPHA);
  pm.enabled = false;
  pm.moveBefore(pl);
  var lab = addText(LIV[pi][2], "Inter SemiBold", 58, 200, WHITE, px, H - 140, arriveF, SPLIT_END, true);
  var labU = solid(WHITE, "livery underline " + pi, 520, 4, arriveF, SPLIT_END, [px, H - 212]);
  ramp(tr(labU).property("ADBE Scale"), arriveF + 2, arriveF + 12, [0, 100], [100, 100], easeOut(3));
  fadeIn(lab, arriveF + 3, 8);
  var num = addText("LIVERY 0" + (pi + 1), "JetBrains Mono", 56, 200, YEL, px, H - 256, arriveF, SPLIT_END, true);
  fadeIn(num, arriveF + 3, 8);
}
for (var di = 1; di < 3; di++) {
  var dv = solid(YEL, "split divider", 8, H, ARRIVE[di], SPLIT_END, [PANEL * di, H / 2]);
  ramp(tr(dv).property("ADBE Scale"), ARRIVE[di], ARRIVE[di] + 8, [100, 0], [100, 100], easeOut(3));
}
// v3: no last orbit (its footage is not in the trim); v5: the end card follows the split on 40.09.

// ================================================================== titles
// v5: the bright close-up under the title needs a soft shade, or white letters vanish on the bumper's white stripes.
var titleShade = solid([0, 0, 0], "title shade", W + 400, 900, T(13.2) - 6, T(16.3), [W / 2, H - 260]);
fx(titleShade, "Gaussian Blur").property("Blurriness").setValue(260);
ramp(tr(titleShade).property("ADBE Opacity"), T(13.2) - 6, T(13.2) + 10, 0, 72, easeOut(2));
ramp(tr(titleShade).property("ADBE Opacity"), T(16.3) - 8, T(16.3), 72, 0, easeIn(2));
var T1 = addText("MERCEDES-AMG ONE", "Inter SemiBold", 150, 380, WHITE, W / 2, H - 300, T(13.2), T(16.3), true);
var T1u = solid(WHITE, "title underline", 2500, 4, T(13.2), T(16.3), [W / 2, H - 240]);
ramp(tr(T1u).property("ADBE Scale"), T(13.2) + 4, T(13.2) + 20, [0, 100], [100, 100], easeOut(3));
ramp(tr(T1u).property("ADBE Opacity"), T(16.3) - 8, T(16.3), 100, 0, easeIn(2));
fadeIn(T1, T(13.2), 12);
ramp(tr(T1).property("ADBE Opacity"), T(16.3) - 8, T(16.3), 100, 0, easeIn(2));
// v11 text behind the car (atlas: text behind subject): SUPERMAN EDITION sits higher, over the wet ground, and the car's
// cut-out is laid over it, so the rising wing passes in front of the letters. It starts once the one-take tilt has settled.
var T2_IN = T(16.634) + TILT_IN, T2_Y = 760;
var T2shade = solid([0, 0, 0], "edition shade", 3600, 700, T2_IN, T(20.0), [W / 2, T2_Y - 20]);
fx(T2shade, "Gaussian Blur").property("Blurriness").setValue(220);
ramp(tr(T2shade).property("ADBE Opacity"), T2_IN, T2_IN + 8, 0, 50, easeOut(2));
ramp(tr(T2shade).property("ADBE Opacity"), T(20.0) - 10, T(20.0), 50, 0, easeIn(2));
var T2 = addText("SUPERMAN EDITION", "Inter SemiBold", 200, 300, WHITE, W / 2, T2_Y, T2_IN, T(20.0), true);
var T2u = solid(YEL, "edition underline", 2900, 6, T2_IN, T(20.0), [W / 2, T2_Y + 70]);
ramp(tr(T2u).property("ADBE Scale"), T2_IN + 2, T2_IN + 16, [0, 100], [100, 100], easeOut(3));
ramp(tr(T2u).property("ADBE Opacity"), T(20.0) - 10, T(20.0), 100, 0, easeIn(2));
ramp(tr(T2).property("ADBE Scale"), T2_IN, T2_IN + 14, [106, 106], [100, 100], easeOut(2));
ramp(tr(T2).property("ADBE Opacity"), T2_IN, T2_IN + 6, 0, 100, easeOut(2));
ramp(tr(T2).property("ADBE Opacity"), T(20.0) - 10, T(20.0), 100, 0, easeIn(2));
var s2car = shot("car-shot-04", T(16.634), T(20.774), 8.975, constant(0.74));
s2car.name = "car over the edition title";
s2car.inPoint = fr(T2_IN); s2car.outPoint = fr(T(20.0));
kicks(s2car, [T(16.634)], 4, T(16.634), T(20.774));
choke(s2car);
grade(s2car, G.s2);
addText("KICK STORE", "Inter SemiBold", 60, 280, WHITE, 350, 124, T(16.634), T(40.09), true);

// ================================================================== feature callouts (v6, the user's v5 notes)
// 0:11 "Interior LED lights color changeable" (the doors shot) and 0:13 "Glow star lights changeable" (the dark stars shot).
// Each: a dot on the feature, tracked per frame (measured.json "tracks", from track.js on the clip in use), a line that draws
// out to a dark label plate in the shot's empty top-right, then all fade before the cut. Shot layers sit at the comp centre
// at 100 %, so clip pixels are comp pixels during these moments.
// The shot's original-capture time at film frame f, replaying holder()'s speed sum.
function shotTime(f0, t0, frames, speedAt, f) {
  var pos = t0;
  for (var i = 0; i < f - f0 && i < frames; i++) pos += speedAt(i, frames) / FPS;
  return pos;
}
// v7 (the user's v6 note: the pointers were not stable): the tracks are smoothed by track.js (a cubic through the match), and
// the point between two 60 fps samples is blended, not rounded to the nearest one, so the dot glides with the camera.
function trackAt(name, sec) {
  var tk = DATA.tracks[name], u = (sec - tk.t0) * tk.fps, n = tk.pts.length;
  u = Math.max(0, Math.min(n - 1, u));
  var i = Math.min(n - 2, Math.floor(u)), w = u - i, a = tk.pts[i], b = tk.pts[i + 1];
  return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];
}
// v8 text system "Precision" (the user's pick of three style frames, 2026-12-12): crosshair target, white hairline leader
// that turns into an underline the title sits on, a yellow index in JetBrains Mono, white Inter SemiBold title and Inter
// Medium subtitle, a soft shade behind the text, no box. Built in the order the research gave: the target pops, the line
// traces, the underline extends, the title slides in along the line, then the subtitle.
function leftText(str, font, size, track, color, x, y, inF, outF) {
  var t = film.layers.addText(str);
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document"), d = dp.value;
  d.fontSize = size; d.fillColor = color; d.font = font; d.tracking = track;
  d.justification = ParagraphJustification.LEFT_JUSTIFY;
  dp.setValue(d);
  t.inPoint = fr(inF); t.outPoint = fr(outF);
  tr(t).property("ADBE Position").setValue([x, y]);
  var s = fx(t, "ADBE Drop Shadow");
  s.property("Opacity").setValue(70); s.property("Distance").setValue(2); s.property("Softness").setValue(18); s.property("Shadow Color").setValue([0, 0, 0]);
  return t;
}
function hairBar(name, w, f0, f1, pos) {   // a white bar from pos to the right, w px long, grown by scaling its x
  var l = solid(WHITE, name, 1000, HAIR, f0, f1, pos);
  tr(l).property("ADBE Anchor Point").setValue([0, HAIR / 2]);
  return l;
}
var HAIR = 4;
function callout(name, index, title, sub, f0, f1, elbow, endX, timeAt) {
  var OUT = 6, LINE_IN = [3, 11], UNDER_IN = [11, 17], TITLE_IN = [13, 21], SUB_IN = [17, 25];
  var y = elbow[1], tx = elbow[0] + 140;
  var shade = solid([0, 0, 0], name + " shade", endX - elbow[0] + 520, 420, f0, f1, [(elbow[0] + endX) / 2 + 60, y + 20]);
  fx(shade, "Gaussian Blur").property("Blurriness").setValue(120);
  var line = hairBar(name + " leader", 1000, f0, f1, [0, 0]);
  var under = hairBar(name + " underline", 1000, f0, f1, elbow);
  // the target: dot, ring and four ticks, all on one shape layer that follows the track
  var tg = shapeLayer(film, name + " target");
  var dg = group(tg);
  dg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([20, 20]);
  fill(dg, WHITE);
  var rg = group(tg);
  rg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([70, 70]);
  stroke(rg, WHITE, 3);
  var kg = group(tg), ticks = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  for (var q = 0; q < 4; q++) path(kg, [[ticks[q][0] * 48, ticks[q][1] * 48], [ticks[q][0] * 66, ticks[q][1] * 66]], false);
  stroke(kg, WHITE, 3);
  function prog(f, span, curve) { var u = (f - f0 - span[0]) / (span[1] - span[0]); return u <= 0 ? 0 : u >= 1 ? 1 : curve(u); }
  for (var f = f0; f <= f1; f++) {
    var p = trackAt(name, timeAt(f)), dx = elbow[0] - p[0], dy = elbow[1] - p[1], len = Math.sqrt(dx * dx + dy * dy);
    tr(tg).property("ADBE Position").setValueAtTime(fr(f), p);
    tr(line).property("ADBE Position").setValueAtTime(fr(f), p);
    tr(line).property("ADBE Rotate Z").setValueAtTime(fr(f), Math.atan2(dy, dx) * 180 / Math.PI);
    tr(line).property("ADBE Scale").setValueAtTime(fr(f), [Math.max(0.01, len / 10 * prog(f, LINE_IN, easeOut(2.5))), 100]);
    tr(under).property("ADBE Scale").setValueAtTime(fr(f), [Math.max(0.01, (endX - elbow[0]) / 10 * prog(f, UNDER_IN, easeOut(2.5))), 100]);
  }
  ramp(tr(tg).property("ADBE Scale"), f0, f0 + 6, [0, 0], [100, 100], easeOut(3));
  ramp(tr(shade).property("ADBE Opacity"), f0 + 8, f0 + 16, 0, 55, easeOut(2));
  // v11: index and subtitle raised to 60 and 58 px (at least 28 px at 1080p, the five-pillar review)
  var idx = leftText(index, "JetBrains Mono", 60, 0, YEL, elbow[0] + 34, y - 30, f0, f1);
  var t1 = leftText(title, "Inter SemiBold", 76, 120, WHITE, tx, y - 30, f0, f1);
  var t2 = sub ? leftText(sub, "Inter Medium", 58, 320, WHITE, tx, y + 74, f0, f1) : null;
  var reveal = [[idx, TITLE_IN, elbow[0] + 34, y - 30], [t1, TITLE_IN, tx, y - 30]];
  if (t2) reveal.push([t2, SUB_IN, tx, y + 74]);
  for (var r = 0; r < reveal.length; r++) {   // slide in along the underline (left to right) and fade up
    var L = reveal[r][0], sp = reveal[r][1];
    ramp(tr(L).property("ADBE Position"), f0 + sp[0], f0 + sp[1], [reveal[r][2] - 60, reveal[r][3]], [reveal[r][2], reveal[r][3]], easeOut(3));
    ramp(tr(L).property("ADBE Opacity"), f0 + sp[0], f0 + sp[1], 0, 100, easeOut(2));
  }
  var parts = [shade, line, under, tg, idx, t1];
  if (t2) parts.push(t2);
  for (var k = 0; k < parts.length; k++) ramp(tr(parts[k]).property("ADBE Opacity"), f1 - OUT, f1, k === 0 ? 55 : 100, 0, easeIn(2));
}
var S3_F0 = T(20.774), S3_N = T(24.913) - S3_F0, S4_F0 = T(24.913), S4_N = T(27.91) - S4_F0;
callout("interior", "01", "INTERIOR LED LIGHTS", "COLOR CHANGEABLE", Math.round(10.5 * FPS), Math.round(12.15 * FPS), [2280, 370], 3420,
  function (f) { return shotTime(S3_F0, 8.74, S3_N, surge(0.97, 9), f); });
var S5_F0 = T(27.91), S5_N = T(32.37) - S5_F0;
// v10 (the user: "point the pointer at the livery for 0:17"): from 0:17.0, aimed at the star livery on the rear quarter
callout("livery", "03", "4K & REFLECTIVE LIVERY", "", Math.round(17.0 * FPS), Math.round(19.75 * FPS), [2350, 300], 3760,
  function (f) { return shotTime(S5_F0, 12.875, S5_N, onTheBeat(0.95, 0.3, S5_F0), f); });
callout("stars", "02", "GLOW STAR LIGHTS", "CHANGEABLE", Math.round(12.8 * FPS), Math.round(15.2 * FPS), [2620, 330], 3660,
  function (f) { return shotTime(S4_F0, 8.99, S4_N, times(constant(0.78), surge(1, 0, 9)), f); });

// ================================================================== end card (THRØNE v7 design), 40.09-46.09 music s
var ES = T(40.09);
solid(KBG, "end base", W, H, ES, END);
var endCar = shot("shot-06", ES, END, 8.99, constant(0.44));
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
arrive(addText("AMG ONE · SUPERMAN EDITION", "JetBrains Mono", 58, 160, YEL, LX, 920, ES, END, false), [LX, 920], 6);
var word = addText("KICK STORE", "Inter Bold", 236, 130, WHITE, LX, 1160, ES, END, false);
arrive(word, [LX, 1160], 10);
var rule = solid(YEL, "end rule", 560, 4, ES, END, [LX, 1270]);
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
// v12 (the user: the YouTube end-screen elements did not sit on the drawn frames): the two slots are the size and place of
// YouTube's video elements measured on the user's screenshot (624 x 351 at 1080p, x 1194-1818, y 137-489 and 562-914),
// and WATCH NEXT moves above the top one.
var RX = 3012, SLOT = [1248, 702];
arrive(addText("WATCH NEXT", "Inter Medium", 60, 480, WHITE, RX + 20, 200, ES, END, false), [RX + 20, 200], 14, 120, 0);
var dot = shapeLayer(film, "watch dot");
var dg = group(dot);
dg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([20, 20]);
fill(dg, KRED);
dot.inPoint = fr(ES); dot.outPoint = fr(END);
arrive(dot, [RX - 400, 182], 14, 120, 0);
function slot(cy, delay) {
  var l = shapeLayer(film, "video slot");
  var c = group(l);
  var r = c.addProperty("ADBE Vector Shape - Rect");
  r.property("ADBE Vector Rect Size").setValue(SLOT);
  r.property("ADBE Vector Rect Roundness").setValue(18);
  var f = c.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue([0, 0, 0]); f.property("ADBE Vector Fill Opacity").setValue(72);
  var s = c.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Width").setValue(3); s.property("ADBE Vector Stroke Color").setValue([1, 1, 1]); s.property("ADBE Vector Stroke Opacity").setValue(28);
  var k = group(l), L = 96, hx = SLOT[0] / 2, hy = SLOT[1] / 2;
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
slot(626, 16);
slot(1476, 22);
sweep(ES + 40);
sweep(ES + 120);   // v12: the 6 s end card has room for two, as v10
var endFade = solid([0, 0, 0], "end fade", W, H, END - 15, END);
ramp(tr(endFade).property("ADBE Opacity"), END - 15, END, 0, 100, easeIn(1.5));

writeLn("film built: " + film.numLayers + " layers");
