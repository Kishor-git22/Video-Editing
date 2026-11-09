// KICK STORE "THRØNE" film. 60 s, 1920 x 1080, 30 fps, 2.39 bars like the Samurai film: the bars hide the capture's fps counter,
// FiveM tag, mod pack count and mic icon, so the footage stays at 100% and loses no sharpness.
// Music: Max Brhon - Cyberpunk [NCS], 110 BPM, from track 39.313 s, so a beat is 16.3636 frames and beat n is at n * 16.3636.
// Build:  effectcraft-cli --gpu --empty script film.jsx --save-as film.ecproj
// Render: bash ../../../../pyro/_bumpers/endscreen/render-gpu.sh film.ecproj Film <frames dir> <video.mp4>; sound: bash mix.sh <video.mp4> <out.mp4>
var ROOT = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/kickstore/";
var CLIPS = ROOT + "2026-11-09-throne/media/clips/";
var ENDSCREEN = "C:/Users/kisho/Documents/GitHub/Video-Editing/renders/kickstore/bumpers/endscreen.mp4";
var W = 1920, H = 1080, FPS = 30, END = 1800, BAR = 138;
var CLIP_LEN = { "02": 9.55, "03": 9.38, "04": 8.83, "05": 8.92, "06": 9.45, "07": 2.93, "08": 4.83, "09": 7.71, "10": 8.03, "11": 8.06, "13": 6.1, "14": 6.66, "15": 6.78, "16": 8.21, "17": 5.25, "18": 4.6, "19": 7.5, "20": 8.3 };
var AMBER = [1, 0.62, 0.12], WHITE = [0.97, 0.97, 0.98], RED = [1, 0.13, 0.1], DIM = 34;

function n(beat) { return Math.round(beat * 16.3636); } // film frame of beat number
function fr(f) { return f / FPS; }
function easeIn(p) { return function (u) { return Math.pow(u, p); }; }
function easeOut(p) { return function (u) { return 1 - Math.pow(1 - u, p); }; }
function fx(layer, match) { return layer.property("ADBE Effect Parade").addProperty(match); }
function tr(layer) { return layer.property("ADBE Transform Group"); }
function ramp(prop, f0, f1, v0, v1, curve) {
  var steps = Math.max(1, f1 - f0);
  for (var i = 0; i <= steps; i++) {
    var u = curve(i / steps);
    prop.setValueAtTime(fr(f0 + i), v0 instanceof Array ? [v0[0] + (v1[0] - v0[0]) * u, v0[1] + (v1[1] - v0[1]) * u] : v0 + (v1 - v0) * u);
  }
}

var film = app.project.items.addComp("Film", W, H, 1, fr(END), FPS);
var items = {};
function clipItem(id) {
  if (!items[id]) items[id] = app.project.importFile(new ImportOptions(new File(CLIPS + "c" + id + ".mp4")));
  return items[id];
}

// One shot: reel frames f0-f1 play the clip from t (seconds into the trimmed clip) at `speed`. o: y (framing inside the 2.39 band, kept
// within -70..+70 so the overlays stay behind the bars), dx/dy (alignment), scale(f) and pos(f) per frame, surge (last frames speed up
// into the cut). Times past the clip's end stop the build, so a shot can never run into NVIDIA's panel.
function shot(id, f0, f1, t, speed, o) {
  o = o || {};
  // A time-remapped layer cannot sit later than its clip's length, so each shot gets its own holder comp.
  var holder = app.project.items.addComp(id + " @" + f0, W, H, 1, fr(f1 - f0), FPS);
  var inner = holder.layers.add(clipItem(id));
  inner.timeRemapEnabled = true;
  inner.outPoint = fr(f1 - f0);
  var remap = inner.property("ADBE Time Remapping");
  while (remap.numKeys > 0) remap.removeKey(1);
  var pos = t;
  for (var f = f0; f <= f1; f++) {
    remap.setValueAtTime(fr(f - f0), pos);
    var left = f1 - f;
    var mult = o.surge && left < o.surge ? 1 + 3 * Math.pow(1 - left / o.surge, 2) : 1;
    pos += (speed * mult) / FPS;
  }
  if (pos > CLIP_LEN[id]) throw new Error("shot " + id + " at " + f0 + " runs to " + pos.toFixed(2) + " s, past the clip");
  tr(inner).property("ADBE Position").setValue([W / 2, H / 2]);
  var l = film.layers.add(holder);
  l.name = id + " @" + f0;
  l.startTime = fr(f0);
  l.inPoint = fr(f0);
  l.outPoint = fr(f1);
  var base = [W / 2 + (o.dx || 0), H / 2 + (o.y || 0) + (o.dy || 0)];
  if (o.anchor) tr(l).property("ADBE Anchor Point").setValue(o.anchor);
  if (o.scale || o.pos) {
    for (var g = f0; g <= f1; g++) {
      if (o.scale) { var s = o.scale(g); tr(l).property("ADBE Scale").setValueAtTime(fr(g), [s, s]); }
      tr(l).property("ADBE Position").setValueAtTime(fr(g), o.pos ? o.pos(g) : (o.anchor ? o.anchor : base));
    }
  } else {
    tr(l).property("ADBE Position").setValue(o.anchor ? o.anchor : base);
  }
  return l;
}

// A small punch on each given beat, on top of a slow push.
function pulse(beats, amount, push, f0, f1) {
  return function (f) {
    var s = 100 + (push || 0) * (f - f0) / Math.max(1, f1 - f0);
    for (var i = 0; i < beats.length; i++) {
      var d = f - n(beats[i]);
      if (d >= 0 && d < 8) s += amount * (1 - easeOut(2.5)(d / 8));
    }
    return s;
  };
}

// Transitions built from each shot's own motion: the shot whips out and the next lands, blurred along the move, mirrored edges beyond the frame.
function tile(l) {
  var m = fx(l, "ADBE Tile");
  m.property("Output Width").setValue(300);
  m.property("Output Height").setValue(100);
  m.property("Mirror Edges").setValue(1);
}
function whipOut(l, f, dir, y) {
  tile(l);
  var d = fx(l, "Directional Blur");
  d.property("Direction").setValue(90);
  ramp(d.property("Blur Length"), f - 6, f, 0, 340, easeIn(1.6));
  ramp(tr(l).property("ADBE Position"), f - 6, f, [W / 2, H / 2 + y], [W / 2 + dir * 900, H / 2 + y], easeIn(3));
}
function whipIn(l, f, dir, y) {
  tile(l);
  var d = fx(l, "Directional Blur");
  d.property("Direction").setValue(90);
  ramp(d.property("Blur Length"), f, f + 7, 340, 0, easeOut(1.4));
  ramp(tr(l).property("ADBE Position"), f, f + 7, [W / 2 - dir * 900, H / 2 + y], [W / 2, H / 2 + y], easeOut(3));
}
function zoomOut(l, f, centre) { // the shot rushes towards the viewer into the cut
  var z = fx(l, "CC Radial Fast Blur");
  z.property("Center").setValue(centre);
  ramp(z.property("Amount"), f - 6, f, 0, 72, easeIn(2));
  ramp(tr(l).property("ADBE Scale"), f - 6, f, [100, 100], [150, 150], easeIn(3));
}
function zoomIn(l, f, centre) {
  var z = fx(l, "CC Radial Fast Blur");
  z.property("Center").setValue(centre);
  ramp(z.property("Amount"), f, f + 7, 72, 0, easeOut(2));
  ramp(tr(l).property("ADBE Scale"), f, f + 7, [145, 145], [100, 100], easeOut(3));
}

// The scan: same-camera clips line up, so a line of light sweeps across the car and the next mode appears behind it. No cut-outs:
// nothing can fringe or double. rect(u) gives the revealed area at progress u as [x, y, w, h].
function reveal(l, f0, f1, horizontal, keepTo) {
  var matte = film.layers.addSolid([1, 1, 1], "matte " + l.name, W, H, 1, fr(END));
  matte.inPoint = fr(f0);
  matte.outPoint = fr(keepTo);
  tr(matte).property("ADBE Anchor Point").setValue(horizontal ? [0, H / 2] : [W / 2, 0]);
  tr(matte).property("ADBE Position").setValue(horizontal ? [0, H / 2] : [W / 2, BAR]);
  var prop = tr(matte).property("ADBE Scale");
  var span = horizontal ? 100 : 100 * (H - 2 * BAR) / H;
  ramp(prop, f0, f1, horizontal ? [0, 100] : [100, 0], horizontal ? [span, 100] : [100, span], easeOut(1.6));
  l.setTrackMatte(matte, TrackMatteType.ALPHA);
  matte.enabled = false;
  matte.moveBefore(l);
  return matte;
}
function scanLine(f0, f1, horizontal, color) {
  var line = film.layers.addSolid(color, "scan line", horizontal ? 8 : W, horizontal ? H - 2 * BAR : 8, 1, fr(END));
  line.inPoint = fr(f0);
  line.outPoint = fr(f1 + 1);
  var g = fx(line, "Glow");
  g.property("Glow Threshold").setValue(10);
  g.property("Glow Radius").setValue(46);
  g.property("Glow Intensity").setValue(2.2);
  g.property("Glow Colors").setValue(2);
  g.property("Color A").setValue(color);
  g.property("Color B").setValue(color);
  var a = horizontal ? [0, H / 2] : [W / 2, BAR], b = horizontal ? [W, H / 2] : [W / 2, H - BAR];
  ramp(tr(line).property("ADBE Position"), f0, f1, a, b, easeOut(1.6));
  ramp(tr(line).property("ADBE Opacity"), f1 - 3, f1, 100, 0, easeOut(1));
}

function addText(str, font, size, tracking, color, x, y, inF, outF) {
  var t = film.layers.addText(str);
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = size; d.fillColor = color; d.font = font; d.tracking = tracking;
  dp.setValue(d);
  t.inPoint = fr(inF);
  t.outPoint = fr(outF);
  tr(t).property("ADBE Position").setValue([x, y]); // EffectCraft centres point text on its position
  return t;
}
// A row of labels in the bottom bar, the active one lit with a line under it, so each state and the difference read at a glance.
// states: [[frame, index], ...] in order.
function modeRow(labels, xs, y, inF, outF, states) {
  for (var i = 0; i < labels.length; i++) {
    var t = addText(labels[i], "Inter Bold", 34, 160, WHITE, xs[i], y, inF, outF);
    var op = tr(t).property("ADBE Opacity");
    for (var s = 0; s < states.length; s++) op.setValueAtTime(fr(states[s][0]), states[s][1] === i ? 100 : DIM);
    for (var k = 1; k <= op.numKeys; k++) op.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD);
    ramp(op, inF, inF + 6, 0, states[0][1] === i ? 100 : DIM, easeOut(2));
  }
  var under = film.layers.addSolid(AMBER, "active line", 300, 4, 1, fr(END));
  under.inPoint = fr(inF);
  under.outPoint = fr(outF);
  var p = tr(under).property("ADBE Position");
  for (var q = 0; q < states.length; q++) {
    var at = states[q][0], x = xs[states[q][1]];
    if (q > 0) p.setValueAtTime(fr(at - 1), [xs[states[q - 1][1]], y + 34]);
    p.setValueAtTime(fr(at + 3), [x, y + 34]);
  }
  ramp(tr(under).property("ADBE Opacity"), inF, inF + 6, 0, 100, easeOut(2));
}

// ================================================================== build: 6 bars, beats 0-24
var Y07 = 40;
var s = shot("08", 0, n(6), 0.25, 1); // empty street; the car tears through on beat 4
var a = shot("07", n(6), n(12), 0, 0.84, { y: Y07 });
var b = shot("05", n(12), n(14), 1.2, 1.1, { surge: 6 });
whipOut(b, n(14), -1, 0);
var c = shot("02", n(14), n(16), 1.4, 1.1, { surge: 6 });
whipIn(c, n(14), -1, 0);
zoomOut(c, n(16), [960, 500]);
var d = shot("03", n(16), n(18), 2.2, 1.2);
zoomIn(d, n(16), [960, 500]);
whipOut(d, n(18), 1, 0);
var e = shot("09", n(18), n(20), 2.2, 1.3);
whipIn(e, n(18), 1, 0);
// Beats 20-24: the blue front view closes in, then the camera dives through the THRØNE plate onto the drop. Plate path measured on the clip.
var DIVE = n(24) - 9, PLATE_T = 6.05;
function plateAt(t) { return [975 - 155 * (t - PLATE_T), 741 - 13 * (t - PLATE_T)]; }
var plateShot = shot("10", n(20), n(24), PLATE_T - (DIVE - n(20)) * 1.1 / FPS, 1.1, {
  anchor: plateAt(PLATE_T),
  scale: function (f) { return f < DIVE ? 100 : 100 + 900 * easeIn(3)((f - DIVE) / (n(24) - DIVE)); },
  pos: function (f) { return f < DIVE ? [plateAt(PLATE_T)[0], plateAt(PLATE_T)[1]] : [960 + (plateAt(PLATE_T)[0] - 960) * (1 - (f - DIVE) / (n(24) - DIVE)), 540 + (plateAt(PLATE_T)[1] - 540) * (1 - (f - DIVE) / (n(24) - DIVE))]; },
});
var diveBlur = fx(plateShot, "CC Radial Fast Blur");
diveBlur.property("Center").setValue([960, 540]);
ramp(diveBlur.property("Amount"), DIVE + 2, n(24), 0, 80, easeIn(2));

// ================================================================== drop: fast cuts on the liveries, night and smoke, beats 24-48
var hit = shot("20", n(24), n(28), 2.3, 1, { scale: pulse([24, 26], 5, 2, n(24), n(28)) });
zoomIn(hit, n(24), [960, 560]);
var i18 = shot("18", n(28), n(30), 1.05, 1.15, { surge: 5 });
whipOut(i18, n(30), -1, 0);
var i19 = shot("19", n(30), n(32), 2.6, 1.2);
whipIn(i19, n(30), -1, 0);
shot("03", n(32), n(34), 4.6, 1.1, { scale: pulse([32], 4, 1, n(32), n(34)) });
var i11 = shot("11", n(34), n(36), 2.2, 1.2, { surge: 5 });
whipOut(i11, n(36), 1, 0);
var i19b = shot("19", n(36), n(38), 4.6, 1);
whipIn(i19b, n(36), 1, 0);
var i06 = shot("06", n(38), n(40), 2.2, 1.1);
zoomOut(i06, n(40), [960, 560]);
var i20 = shot("20", n(40), n(42), 5, 1.1);
zoomIn(i20, n(40), [960, 560]);
var i18b = shot("18", n(42), n(44), 3.2, 0.65, { scale: pulse([42], 4, 1, n(42), n(44)) });
var i05 = shot("05", n(44), n(46), 4.2, 1.2, { surge: 5 });
whipOut(i05, n(46), -1, 0);
var i09 = shot("09", n(46), n(48), 4.6, 1.2, { surge: 4 });
whipIn(i09, n(46), -1, 0);
zoomOut(i09, n(48), [960, 540]);

// ================================================================== light modes, beats 48-72. Same camera: 14 shifts (+2, -2) and 15 (+8, -2) onto 13.
var LY = -70, L0 = n(48), L1 = n(72);
var lightPush = function (f) { return 150 + 9 * (f - L0) / (L1 - L0); }; // close enough to read the lights; the camera never moves here
var LA = [935, 635]; // the car's centre; the slow push is about this point in all three clips
function modeShot(id, f0, f1, t) {
  var dx = id === "14" ? 2 : id === "15" ? 8 : 0, dy = id === "13" ? 0 : -2;
  return shot(id, f0, f1, t, 1, {
    anchor: [LA[0] - dx, LA[1] - dy],
    scale: lightPush,
    pos: function () { return [960, 555]; },
  });
}
modeShot("13", n(48), n(54), 0.2);
var dyn = modeShot("14", n(52), n(60), 0.2);
reveal(dyn, n(52), n(54), true, n(60));
scanLine(n(52), n(54), true, AMBER);
var glow = modeShot("15", n(58), n(64), 0.2);
reveal(glow, n(58), n(60), true, n(64));
scanLine(n(58), n(60), true, [1, 0.8, 0.35]);
// Beats 64-72: the three modes in turn on each beat, the same picture, only the lights change.
var order = ["13", "14", "15", "14", "13", "15", "13", "15"];
var lightStates = [[n(48), 0], [n(52), 1], [n(58), 2]];
for (var b1 = 0; b1 < 8; b1++) {
  modeShot(order[b1], n(64 + b1), n(65 + b1), 2.2 + b1 * 0.5454);
  lightStates.push([n(64 + b1), order[b1] === "13" ? 0 : order[b1] === "14" ? 1 : 2]);
}

// ================================================================== red line, beats 72-88. Top-down, same camera: 17 shifts (0, +4) onto 16.
var RY = 50;
function redShot(id, f0, f1, t, o) {
  o = o || {};
  return shot(id, f0, f1, t, 1, {
    anchor: [960, id === "17" ? 486 : 490],
    scale: function () { return 120; },
    pos: function () { return [960, 540]; },
  });
}
var R0 = n(72);
var off1 = redShot("17", n(72), n(78), 0.1);
var on1 = redShot("16", n(76), n(80), 0.1);
reveal(on1, n(76), n(78), false, n(80));
scanLine(n(76), n(78), false, RED);
// Beats 80-84: close on the rear; the lines switch off and on with the beat.
var REAR = [950, 640];
function rearShot(id, f0, f1, t) {
  var dy = id === "17" ? 4 : 0;
  return shot(id, f0, f1, t, 1, {
    anchor: [REAR[0], REAR[1] - dy],
    scale: function (f) { return 175 + 12 * (f - n(80)) / (n(84) - n(80)); },
    pos: function () { return [960, 480]; },
  });
}
var redStates = [[n(72), 0], [n(76), 1]];
var redOrder = ["17", "16", "17", "16"];
for (var b2 = 0; b2 < 4; b2++) {
  rearShot(redOrder[b2], n(80 + b2), n(81 + b2), 1 + b2 * 0.5454);
  redStates.push([n(80 + b2), redOrder[b2] === "16" ? 1 : 0]);
}
// Beats 84-88: side by side, a divider gliding across the car: lines on to its left, off to its right.
redShot("17", n(84), n(88), 0.1);
var splitOn = redShot("16", n(84), n(88), 2.2);
var splitM = film.layers.addSolid([1, 1, 1], "split matte", W, H, 1, fr(END));
splitM.inPoint = fr(n(84));
splitM.outPoint = fr(n(88));
tr(splitM).property("ADBE Anchor Point").setValue([0, H / 2]);
tr(splitM).property("ADBE Position").setValue([0, H / 2]);
function splitX(f) {
  var u = (f - n(84)) / (n(88) - n(84));
  return u < 0.5 ? 1320 - 720 * easeOut(2)(u * 2) : 600 + 360 * easeOut(2)((u - 0.5) * 2);
}
for (var f2 = n(84); f2 <= n(88); f2++) tr(splitM).property("ADBE Scale").setValueAtTime(fr(f2), [100 * splitX(f2) / W, 100]);
splitOn.setTrackMatte(splitM, TrackMatteType.ALPHA);
splitM.enabled = false;
splitM.moveBefore(splitOn);
var div = film.layers.addSolid(WHITE, "divider", 3, H - 2 * BAR, 1, fr(END));
div.inPoint = fr(n(84));
div.outPoint = fr(n(88));
for (var f3 = n(84); f3 <= n(88); f3++) tr(div).property("ADBE Position").setValueAtTime(fr(f3), [splitX(f3), H / 2]);
redStates.push([n(84), 1]);

// ================================================================== the break, beats 88-96, then the end screen
var out1 = shot("11", n(88), n(92), 4.6, 1, { scale: pulse([88], 4, 2, n(88), n(92)) });
var out2 = shot("04", n(92), n(96), 4.8, 0.9);
ramp(tr(out2).property("ADBE Opacity"), n(92), n(92) + 8, 0, 100, easeOut(2));
var es = film.layers.add(app.project.importFile(new ImportOptions(new File(ENDSCREEN))));
es.startTime = fr(n(96));
es.inPoint = fr(n(96));
es.outPoint = fr(END);
tr(es).property("ADBE Position").setValue([W / 2, H / 2]);

// ================================================================== bars and text, above everything but the end screen
function barSolid(name, y) {
  var l = film.layers.addSolid([0, 0, 0], name, W, BAR, 1, fr(END));
  l.outPoint = fr(n(96));
  tr(l).property("ADBE Position").setValue([W / 2, y]);
}
barSolid("top bar", BAR / 2);
barSolid("bottom bar", H - BAR / 2);
addText("KICK STORE", "Inter Bold", 26, 300, [0.72, 0.72, 0.74], 170, 72, 0, n(96));
// Title over the car driving away.
var ti = addText("THRØNE", "Inter Bold", 132, 560, WHITE, 960, 400, n(8), n(12));
var tiShadow = fx(ti, "ADBE Drop Shadow");
tiShadow.property("Opacity").setValue(85); tiShadow.property("Distance").setValue(2); tiShadow.property("Softness").setValue(22); tiShadow.property("Shadow Color").setValue([0, 0, 0]);
ramp(tr(ti).property("ADBE Opacity"), n(8), n(8) + 8, 0, 100, easeOut(2));
ramp(tr(ti).property("ADBE Scale"), n(8), n(12), [96, 96], [104, 104], easeOut(1));
modeRow(["ANIMATION OFF", "DYNAMIC ANIMATION", "GLOW LIGHTS"], [430, 960, 1490], 1006, L0, L1, lightStates);
addText("LIGHT MODES", "Inter Bold", 26, 420, AMBER, 960, 72, L0, L1);
modeRow(["RED LINE OFF", "RED LINE ON"], [640, 1280], 1006, R0, n(84), redStates);
addText("RED LINE", "Inter Bold", 26, 420, RED, 960, 72, R0, n(88));
addText("LINE ON", "Inter Bold", 34, 160, WHITE, 400, 1006, n(84), n(88));
addText("LINE OFF", "Inter Bold", 34, 160, WHITE, 1520, 1006, n(84), n(88));
writeLn("film built: " + film.numLayers + " layers");
