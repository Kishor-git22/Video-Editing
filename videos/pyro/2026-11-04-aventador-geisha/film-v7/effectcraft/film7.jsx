// Aventador Geisha v7: the 1-minute film, cut to Jim Yosef - Samurai [NCS] (90 BPM: beat = 20 frames, bar = 80).
// Music in-point 5.38 s: drop 1 = frame 520, B section = 1160, breath bar = 1720, drop-2 hit = 1800 (cut to black).
// Beat table and shot sources: ../../EDIT.md, "v7: the 1-minute film". Everything runs on the GPU:
// Build:  effectcraft-cli --gpu --empty script film7.jsx --save-as film7.ecproj
// Mattes: EFFECTCRAFT_SAM2_DEVICE=gpu WGPU_BACKEND=vulkan effectcraft-cli --gpu --project film7.ecproj run --args-file mattes7.txt --save
// Track:  effectcraft-cli --gpu --project film7.ecproj script plate-track7.jsx --save
// Render: bash render-gpu.sh film7.ecproj Film7 <frames dir> <video.mp4>; sound: bash mix7.sh <video.mp4> <out.mp4>
var ROOT = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/";
var CLIP = ROOT + "media/clips/lamborghini-aventador-geisha-edition-deb-clean.mp4";
var FOOT = ROOT + "film-v7/assets/footage/";
var W = 1920, H = 1080, BAND_H = 804, FPS = 30;
var CX = W / 2, CY = BAND_H / 2, TOP = 138; // band y + TOP = film y
var END = 1860, HIT = 1800, DROP = 520, BSEC = 1160, BREATH = 1720;
var RAMP_IN = 300, CUT1 = 420, IRIS_IN = 484, IRIS_OPEN = 492, POP = 500, DIVE_END = 520;
var SLASH = 840, SW = [887, 897, 907], EXIT = 912;
var INK_IN = 1148, INK_FULL = 1172;
var SLOW_IN = 1560, PLATE_IN = 1640, REVEAL = BREATH;

function fr(f) { return f / FPS; }
function easeIn(p) { return function (u) { return Math.pow(u, p); }; }
function easeOut(p) { return function (u) { return 1 - Math.pow(1 - u, p); }; }
function mix(a, b, e) {
  if (a instanceof Array) {
    var out = [];
    for (var i = 0; i < a.length; i++) out.push(a[i] + (b[i] - a[i]) * e);
    return out;
  }
  return a + (b - a) * e;
}
function ramp(prop, f0, f1, v0, v1, curve) {
  for (var f = f0; f <= f1; f++) prop.setValueAtTime(fr(f), mix(v0, v1, curve((f - f0) / (f1 - f0))));
}
function fx(layer, match) { return layer.property("ADBE Effect Parade").addProperty(match); }
function tr(layer) { return layer.property("ADBE Transform Group"); }

var clipItem = app.project.importFile(new ImportOptions(new File(CLIP)));
var wetRamp = app.project.importFile(new ImportOptions(new File(FOOT + "ramp-s1-wet-120.mp4")));
var wheelRamp = app.project.importFile(new ImportOptions(new File(FOOT + "ramp-s2-wheel.mp4")));
var glowRife = app.project.importFile(new ImportOptions(new File(FOOT + "rife120-glow.mp4")));

// A band is the clean 2.39 strip of the source (rows 138-942); the bars hide the source's watermarks, so footage
// is never shown below 100%.
function band(name, src) {
  var c = app.project.items.addComp(name, W, BAND_H, 1, 10, FPS);
  var l = c.layers.add(clipItem);
  l.startTime = -src;
  tr(l).property("ADBE Position").setValue([CX, CY]);
  return c;
}
function holder(name, frames, height) { return app.project.items.addComp(name, W, height || BAND_H, 1, fr(frames), FPS); }
function put(comp, name, item, startF, inF, outF, pos) {
  var l = comp.layers.add(item);
  l.name = name;
  l.startTime = fr(startF);
  l.inPoint = fr(inF);
  l.outPoint = fr(outF);
  tr(l).property("ADBE Position").setValue(pos || [W / 2, comp.height / 2]);
  return l;
}
function xform(layer, anchor) {
  var t = fx(layer, "ADBE Geometry2");
  t.property("Use Composition's Shutter Angle").setValue(0);
  t.property("Shutter Angle").setValue(360);
  if (anchor) {
    t.property("Anchor Point").setValue(anchor);
    t.property("Position").setValue(anchor);
  }
  return t;
}
function tile(layer) {
  var m = fx(layer, "ADBE Tile");
  m.property("Output Width").setValue(300);
  m.property("Output Height").setValue(300);
  m.property("Mirror Edges").setValue(1);
}
function zoomBlur(layer, center) {
  var z = fx(layer, "CC Radial Fast Blur");
  z.property("Center").setValue(center);
  return z.property("Amount");
}
// Tinted glow (A & B colours) so neon keeps its colour instead of blowing out to white.
function glow(layer, radius, intensity, color) {
  var g = fx(layer, "Glow");
  g.property("Glow Threshold").setValue(10);
  g.property("Glow Radius").setValue(radius);
  g.property("Glow Intensity").setValue(intensity);
  if (color) {
    g.property("Glow Colors").setValue(2);
    g.property("Color A").setValue(color);
    g.property("Color B").setValue(color);
  }
  return g;
}
function solid(comp, name, color, inF, outF) {
  var s = comp.layers.addSolid(color, name, comp.width, comp.height, 1, fr(END));
  s.inPoint = fr(inF);
  s.outPoint = fr(outF);
  return s;
}
function flash(comp, inF, outF, peak, color) {
  var s = solid(comp, "Flash", color || [1, 1, 1], inF, outF);
  ramp(tr(s).property("ADBE Opacity"), inF, outF - 1, peak, 0, easeOut(2));
  return s;
}
function shapeLayer(comp, name) {
  var l = comp.layers.addShape();
  l.name = name;
  return l;
}
function shapeGroup(layer) { return layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); }
function path(contents, points, closed) {
  var sh = new Shape();
  sh.vertices = points;
  sh.closed = closed;
  contents.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh);
}
function fill(contents, color) { contents.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color); }
function stroke(contents, color, width) {
  var s = contents.addProperty("ADBE Vector Graphic - Stroke");
  s.property("ADBE Vector Stroke Width").setValue(width);
  s.property("ADBE Vector Stroke Color").setValue(color);
  return s;
}
function sparks(comp, name, inF, x, y, count, color) {
  var s = solid(comp, name, [0, 0, 0], inF, inF + 24);
  var pw = fx(s, "CC Particle World");
  pw.property("Birth Rate").setValueAtTime(fr(inF), count);
  pw.property("Birth Rate").setValueAtTime(fr(inF + 3), 0);
  pw.property("Longevity (sec)").setValue(0.7);
  pw.property("Position X").setValue((x - W / 2) / W); // CC Particle World positions are fractions of the comp width
  pw.property("Position Y").setValue((y - H / 2) / W);
  pw.property("Velocity").setValue(1.6);
  pw.property("Gravity").setValue(0.7);
  pw.property("Particle Type").setValue(1); // Line
  pw.property("Birth Size").setValue(0.09);
  pw.property("Death Size").setValue(0.03);
  pw.property("Birth Color").setValue([1, 0.95, 0.7, 1]);
  pw.property("Death Color").setValue(color.concat([1]));
  pw.property("Transfer Mode").setValue(3); // Add
  glow(s, 12, 1.5, color);
  return s;
}
// Decaying hand-held shake on a Transform effect (motion-blurred), for hits.
function shake(t, f0, frames, amp, centre) {
  var P = [[1, -0.6], [-0.9, 0.8], [0.8, 0.5], [-0.6, -0.9], [0.7, 0.4], [-0.5, 0.7], [0.4, -0.5], [-0.3, 0.3], [0.2, -0.2], [-0.1, 0.1]];
  for (var k = 0; k < frames && k < P.length; k++) {
    var d = Math.pow(1 - k / frames, 2);
    t.property("Position").setValueAtTime(fr(f0 + k), [centre[0] + amp[0] * d * P[k][0], centre[1] + amp[1] * d * P[k][1]]);
  }
  t.property("Position").setValueAtTime(fr(f0 + frames), centre);
}

var NEON = [1, 0.12, 0.28], ORANGE = [1, 0.55, 0.1], HOT = [1, 0.85, 0.6];

// ---- Wheel hub in the wheel ramp clip, read off its frames: x = 730 - 3.4 px per frame from clip frame 57, y = 600.
function hubBand(f) { return [730 - 3.4 * (f - CUT1 - 57), 600]; }

// ---- Matte holders (Object Matte with SAM 2.1 on layer #1 of each, by mattes7.txt).
var s5r = band("S5r roof car", 57.7667);
var s6r = band("S6r plate", 66.0);

// ---- The glow slow motion (RIFE 4x of source 63.40-65.43 s) at a third of real time; it plays full frame before the
// finale and then keeps playing inside the BM CARS plate.
var islow = holder("I slow", 300);
var islowL = islow.layers.add(glowRife);
islowL.timeRemapEnabled = true;
islowL.outPoint = fr(300);
var itr = islowL.property("ADBE Time Remapping");
while (itr.numKeys > 0) itr.removeKey(1);
itr.setValueAtTime(0, 0.02);
itr.setValueAtTime(fr(180), 2.02);
tr(islowL).property("ADBE Position").setValue([CX, CY]);

// ---- 2: the wheel shot with an iris in the hub (reel 4). It opens on the snare roll, the next shot shows through it,
// a thin rim light marks the edge, and both circles follow the hub and scale with the fly-through.
var t2 = holder("T2 wheel iris", 112);
var IRIS_D = 400;
var wheelShot = put(t2, "wheel shot", wheelRamp, 0, 0, 112, [CX, CY]);
function irisCircle(name) {
  var l = shapeLayer(t2, name);
  shapeGroup(l).addProperty("ADBE Vector Shape - Ellipse");
  l.inPoint = fr(IRIS_IN - CUT1);
  l.outPoint = fr(112);
  var size = l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(1).property("ADBE Vector Ellipse Size");
  ramp(size, IRIS_IN - CUT1, IRIS_OPEN - CUT1, [0, 0], [IRIS_D, IRIS_D], easeOut(3));
  for (var f = IRIS_IN; f <= DIVE_END; f++) tr(l).property("ADBE Position").setValueAtTime(fr(f - CUT1), hubBand(f));
  return l;
}
var iris = irisCircle("iris");
fill(iris.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"), [1, 1, 1]);
wheelShot.setTrackMatte(iris, TrackMatteType.ALPHA_INVERTED);
iris.enabled = false;
var rimLight = irisCircle("iris rim light");
stroke(rimLight.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"), HOT, 4);
glow(rimLight, 8, 1.3, ORANGE);
glow(rimLight, 36, 0.8, ORANGE);
var rlo = tr(rimLight).property("ADBE Opacity");
ramp(rlo, IRIS_IN - CUT1, IRIS_IN - CUT1 + 3, 0, 90, easeOut(2));
ramp(rlo, POP - CUT1, POP - CUT1 + 8, 90, 0, easeIn(1.5));

// ---- 4: katana halves of the outgoing geisha shot, split along the slash through the frame centre.
var b4 = band("E geisha front", 32.3); // in the film from frame 800; the halves end before the source cut at 34.73 s
var ANG = -31 * Math.PI / 180, DIR = [Math.cos(ANG), Math.sin(ANG)], UP = [Math.sin(ANG), -Math.cos(ANG)];
function halfPlane(normal) {
  var a = [-2600 * DIR[0], -2600 * DIR[1]], b = [2600 * DIR[0], 2600 * DIR[1]];
  return [a, b, [b[0] + 2600 * normal[0], b[1] + 2600 * normal[1]], [a[0] + 2600 * normal[0], a[1] + 2600 * normal[1]]];
}
function half(name, normal) {
  var c = holder(name, 30, H);
  put(c, "shot", b4, -(SLASH - 800), 0, 30, [CX, H / 2]);
  var m = shapeLayer(c, "half matte");
  var g = shapeGroup(m);
  path(g, halfPlane(normal), true);
  fill(g, [1, 1, 1]);
  c.layer(2).setTrackMatte(m, TrackMatteType.ALPHA);
  m.enabled = false;
  return c;
}
var upperHalf = half("T4 upper half", UP);
var lowerHalf = half("T4 lower half", [-UP[0], -UP[1]]);

// ---- Ink spread (B section entrance), like ink blooming in water: a growing radial gradient mixed with billowy
// Fractal Noise and cut by Levels, used as a luma matte. A copy that leads by `lead` px of gradient paints a thin,
// translucent ink edge just ahead of the reveal (a thick lead read as a black ring around a hole).
function inkMatte(name, origin, lead, finish) {
  var c = holder(name, 100);
  var s = c.layers.addSolid([1, 1, 1], "ink", W, BAND_H, 1, fr(100));
  var g = fx(s, "Gradient Ramp");
  g.property("Ramp Shape").setValue(2); // Radial (one-based)
  g.property("Start of Ramp").setValue(origin);
  g.property("Start Color").setValue([1, 1, 1, 1]);
  g.property("End Color").setValue([0, 0, 0, 1]);
  ramp(g.property("End of Ramp"), 0, INK_FULL - INK_IN, [origin[0] + 60 + lead, origin[1]], [origin[0] + 3600 + lead, origin[1]], easeIn(1.6));
  var fn = fx(s, "Fractal Noise"); // mixed in at 45%: billowy, cloud-like lobes along the edge
  fn.property("Contrast").setValue(170);
  fn.property("Complexity").setValue(6);
  fn.property("Scale").setValue(520);
  fn.property("Opacity").setValue(45);
  ramp(fn.property("Evolution"), 0, 39, 0, 140, easeOut(1));
  var td = fx(s, "Turbulent Displace");
  td.property("Amount").setValue(60);
  td.property("Size").setValue(110);
  td.property("Complexity").setValue(3);
  var lv = fx(s, "Levels");
  lv.property("Input Black").setValue(0.485);
  lv.property("Input White").setValue(0.515);
  if (finish) {
    // The noise keeps a few dark specks far from the origin; a white layer fades them out over the last 6 frames,
    // so the incoming shot ends fully opaque (and stays so for the rest of its layer).
    var w = c.layers.addSolid([1, 1, 1], "finish", W, BAND_H, 1, fr(100));
    ramp(tr(w).property("ADBE Opacity"), INK_FULL - INK_IN - 6, INK_FULL - INK_IN, 0, 100, easeIn(1.5));
  }
  return c;
}
var INK_O = [1180, 430];
var inkReveal = inkMatte("INK reveal", INK_O, 0, true);
var inkRim = inkMatte("INK rim", INK_O, 110, false);

// ---- 6: the rear shot with the glow slow motion still playing inside the BM CARS plate (keys from plate-track7.jsx).
var t6 = holder("T6 plate", 180);
put(t6, "rear", band("J rear", 66.0), 0, 0, 180, [CX, CY]);
var inPlate = put(t6, "previous shot in plate", islow, -(PLATE_IN - SLOW_IN), 0, 180, [920, 212]);
ramp(tr(inPlate).property("ADBE Opacity"), REVEAL - PLATE_IN, REVEAL - PLATE_IN + 20, 100, 0, easeIn(2));
var plateMatte = put(t6, "plate matte", s6r, 0, 0, 180, [CX, CY]);
inPlate.setTrackMatte(plateMatte, TrackMatteType.ALPHA);
plateMatte.enabled = false;

// ================================================================== the film
var film = app.project.items.addComp("Film7", W, H, 1, fr(END), FPS);
film.motionBlur = true; // only for layers that switch it on
film.shutterAngle = 180;
function shot(name, src, inF, outF, push) {
  var l = put(film, name, band(name, src), inF, inF, outF);
  if (push) {
    var sc = tr(l).property("ADBE Scale");
    sc.setValueAtTime(fr(inF), [100, 100]);
    sc.setValueAtTime(fr(outF), [100 + push, 100 + push]);
  }
  return l;
}

// ---- Intro (bars at 40, 120, 200, 280, 360, 440): mood, title, then the build.
shot("G night geisha rear", 43.0, 0, 120, 6);
shot("H roof oni", 52.6, 120, 200);
shot("A geisha on hood", 2.2, 200, RAMP_IN); // the source's opening bars clear at 2.1 s
// 1 Speed ramp: the wet pass in RIFE slow motion, whipping up to 8x into the cut.
put(film, "D wet ramp", wetRamp, RAMP_IN, RAMP_IN, CUT1);

// ---- 2 Wheel portal into the drop. The glow shot lies under the wheel, framed on the geisha door inside the iris,
// and glides to its own framing as the camera flies in (fully home by 3x, so its edges never show).
var DIVE_C = hubBand(POP + 3), DIVE_MAX = 10;
function diveScale(f) {
  if (f <= POP) return 1;
  return 1 + (DIVE_MAX - 1) * Math.pow(Math.min(1, (f - POP) / (DIVE_END - 1 - POP)), 3);
}
var DOOR_DROP = 54;
var s3 = put(film, "I glow (drop)", band("I glow", 60.0), IRIS_IN, IRIS_IN, 600);
s3.motionBlur = true;
var s3pos = tr(s3).property("ADBE Position");
for (var pf = IRIS_IN; pf <= DIVE_END; pf++) {
  var S = diveScale(pf), hb = hubBand(pf);
  var hole = [DIVE_C[0] + S * (hb[0] - DIVE_C[0]), DIVE_C[1] + S * (hb[1] - DIVE_C[1]) + TOP];
  var home = Math.min(1, (S - 1) / 2);
  s3pos.setValueAtTime(fr(pf), [hole[0] + (CX - hole[0]) * home, hole[1] - DOOR_DROP + (H / 2 - hole[1] + DOOR_DROP) * home]);
}
var s3scale = tr(s3).property("ADBE Scale");
s3scale.setValueAtTime(fr(IRIS_IN), [112, 112]);
ramp(s3scale, POP, POP + 16, [112, 112], [100, 100], easeOut(2));
s3scale.setValueAtTime(fr(600), [104, 104]);
shake(xform(s3, [CX, CY]), DROP, 9, [16, 11], [CX, CY]); // the drop lands like a bass hit
var t2l = put(film, "2 wheel iris", t2, CUT1, CUT1, DIVE_END);
var t2x = xform(t2l, DIVE_C);
for (var df = POP; df <= DIVE_END - 1; df++) t2x.property("Scale Height").setValueAtTime(fr(df), 100 * diveScale(df));
ramp(zoomBlur(t2l, DIVE_C), POP + 2, DIVE_END - 1, 0, 70, easeIn(2));

// ---- Drop 1 (bars at 520 ... 1160): holds on the moving shots, a burst of beat cuts into the slash.
shot("C doors", 16.1, 600, 680);
shot("F wheel pass", 38.0, 680, 720);
shot("B overhead orbit", 13.0, 720, 760);
shot("E parasol", 30.2, 760, 780, 4); // the source's picture-in-picture border clears at 30.1 s
shot("G parasol rear", 48.0, 780, 800, 4);
var s4 = put(film, "E geisha front", b4, 800, 800, SLASH);
var s4s = tr(s4).property("ADBE Scale");
s4s.setValueAtTime(fr(800), [100, 100]);
s4s.setValueAtTime(fr(SLASH), [105, 105]);

// ---- 4 Katana slash on bar 5 of the drop: the halves slide apart along the cut, the roof shot is underneath.
var s5 = put(film, "H roof (slash)", band("H roof", 56.5333), SLASH, SLASH, SW[0]);
tile(s5);
var ca = fx(s5, "VR Chromatic Aberrations");
ramp(ca.property("Aberration (Red)"), SLASH, SLASH + 8, 40, 0, easeOut(3));
ramp(ca.property("Aberration (Blue)"), SLASH, SLASH + 8, -40, 0, easeOut(3));
var s5x = xform(s5);
ramp(s5x.property("Scale Height"), SLASH, SLASH + 12, 115, 100, easeOut(4));
shake(s5x, SLASH + 2, 10, [36, 26], [CX, CY]);
function slide(name, comp, normal) {
  var l = put(film, name, comp, SLASH, SLASH, SLASH + 13);
  var x = xform(l, [CX, H / 2]);
  var along = normal === UP ? 1 : -1;
  ramp(x.property("Position"), SLASH, SLASH + 12, [CX, H / 2],
       [CX + 700 * normal[0] + 220 * DIR[0] * along, H / 2 + 700 * normal[1] + 220 * DIR[1] * along], easeIn(1.6));
  return l;
}
slide("4 upper half", upperHalf, UP);
slide("4 lower half", lowerHalf, [-UP[0], -UP[1]]);
var slashL = shapeLayer(film, "4 katana streak");
var kg = shapeGroup(slashL);
path(kg, [[-1300 * DIR[0], -1300 * DIR[1]], [1300 * DIR[0], 1300 * DIR[1]]], false);
var kOuter = stroke(kg, NEON, 14);
stroke(kg, [1, 1, 1], 4);
var ktrim = kg.addProperty("ADBE Vector Filter - Trim");
slashL.inPoint = fr(SLASH - 4);
slashL.outPoint = fr(SLASH + 8);
tr(slashL).property("ADBE Position").setValue([CX, H / 2]);
ramp(ktrim.property("ADBE Vector Trim End"), SLASH - 4, SLASH, 0, 100, easeIn(1.5));
ramp(ktrim.property("ADBE Vector Trim Start"), SLASH + 1, SLASH + 7, 0, 100, easeIn(2));
ramp(kOuter.property("ADBE Vector Stroke Width"), SLASH, SLASH + 3, 14, 40, easeOut(2));
glow(slashL, 20, 2.5, NEON);
glow(slashL, 90, 1.4, [1, 0.5, 0.6]);
sparks(film, "4 sparks", SLASH, CX, H / 2, 8, NEON);
flash(film, SLASH, SLASH + 6, 55);

// ---- 5 World swap on three eighth-note hits: the car stays, the world behind it changes; then it drops out.
shot("5 world overhead", 15.0, SW[0], SW[1]);
shot("5 world doors", 19.0, SW[1], SW[2]);
shot("5 world day lot", 5.0, SW[2], 1000);
var car = put(film, "5 car only", s5r, SW[0], SW[0], EXIT + 11);
var echo = fx(car, "Echo");
echo.property("Echo Time (seconds)").setValue(-0.0333);
echo.property("Decay").setValue(0.62);
echo.property("Echo Operator").setValue(5);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT - 1), 0);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT), 6);
ramp(xform(car).property("Position"), EXIT, EXIT + 10, [CX, CY], [CX, CY + 950], easeIn(2));
for (var w = 0; w < SW.length; w++) flash(film, SW[w], SW[w] + 3, 45);

shot("B overhead orbit 2", 8.7, 1000, 1080);
shot("D wet pass", 25.8, 1080, INK_FULL); // ends at 28.87 s, before the source's picture-in-picture at 29 s

// ---- Ink spread into the B section: the next shot blooms out of a dark ink edge.
var rim = solid(film, "ink rim", [0.02, 0.02, 0.03], INK_IN, INK_FULL + 2);
tr(rim).property("ADBE Opacity").setValue(80);
var rimMatte = put(film, "ink rim matte", inkRim, INK_IN, INK_IN, INK_FULL + 2);
rim.setTrackMatte(rimMatte, TrackMatteType.LUMA);
rimMatte.enabled = false;
var inkIn = shot("F wheel pass 2", 41.8 - (1240 - INK_IN) / 30, INK_IN, 1240); // ends at 41.8 s, before the source's light streak at 42 s
var inkMatteL = put(film, "ink reveal matte", inkReveal, INK_IN, INK_IN, 1240); // a matted layer vanishes when its matte ends
inkIn.setTrackMatte(inkMatteL, TrackMatteType.LUMA);
inkMatteL.enabled = false;

// ---- B section (bars at 1160 ... 1720): the features, one bar or two beats each.
shot("H roof rear", 51.25, 1240, 1280);
shot("H koi hood", 55.6, 1280, 1320); // past the oni mask, which the intro already shows
shot("C doors open", 18.3, 1320, 1400);
shot("E geisha parasol", 30.9, 1400, 1440, 5);
shot("B orbit high", 11.4, 1440, 1480);
shot("G geisha rear", 47.0, 1480, SLOW_IN, 6);
put(film, "I glow slow motion", islow, SLOW_IN, SLOW_IN, PLATE_IN);

// ---- 6 Plate loop zoom-out: the glow keeps playing inside the BM CARS plate; on the breath bar the plate clears.
var PLATE = [920, 212];
var t6l = put(film, "6 plate loop", t6, PLATE_IN, PLATE_IN, HIT);
xform(t6l, PLATE); // plate-track7.jsx keys it: plate centred at full size on the first frame, easing back to 100%
ramp(zoomBlur(t6l, [CX, CY]), PLATE_IN, PLATE_IN + 15, 70, 0, easeOut(2));
var hold = tr(t6l).property("ADBE Scale"); // a slow push on the revealed plate through the breath
hold.setValueAtTime(fr(REVEAL), [100, 100]);
hold.setValueAtTime(fr(HIT), [106, 106]);

// ---- Look: v4's clean grade, then the cut to black on drop 2, titles and the 2.39 bars.
var grade = film.layers.addSolid([0, 0, 0], "Grade", W, H, 1, fr(END));
grade.adjustmentLayer = true;
var lu = fx(grade, "Lumetri Color");
lu.property("Contrast").setValue(8);
lu.property("Highlights").setValue(-18);
lu.property("Shadows").setValue(2);
lu.property("Whites").setValue(-6);
lu.property("Blacks").setValue(-8);
lu.property("Vibrance").setValue(6);
fx(grade, "CC Vignette").property("Amount").setValue(15);
var fadeIn = solid(film, "Fade in", [0, 0, 0], 0, 26);
ramp(tr(fadeIn).property("ADBE Opacity"), 0, 25, 100, 0, easeOut(2));
solid(film, "Black on drop 2", [0, 0, 0], HIT, END);

function text(str, font, size, tracking, pos, color, inF, outF) {
  var t = film.layers.addText(str);
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = size;
  d.fillColor = color;
  d.font = font;
  d.tracking = tracking;
  dp.setValue(d);
  tr(t).property("ADBE Position").setValue(pos); // EffectCraft centres point text on its position
  t.inPoint = fr(inF);
  t.outPoint = fr(outF);
  return t;
}
function fadeText(t, inF, outF, inLen, outLen) {
  var o = tr(t).property("ADBE Opacity");
  ramp(o, inF, inF + inLen, 0, 100, easeOut(2));
  if (outLen) ramp(o, outF - outLen, outF - 1, 100, 0, easeIn(2));
}
// Title on the first bar, in the empty left third (the geisha and her parasol stand right of centre): a soft
// focus-in, then it clears before the oni mask.
var TX = 640;
var t1 = text("GEISHA", "Noto Serif", 132, 720, [TX, 560], [1, 1, 1], 40, 116);
fadeText(t1, 40, 116, 16, 14);
var tb = fx(t1, "Gaussian Blur");
ramp(tb.property("Blurriness"), 40, 58, 14, 0, easeOut(2));
var ts = tr(t1).property("ADBE Scale");
ts.setValueAtTime(fr(40), [104, 104]);
ts.setValueAtTime(fr(116), [100, 100]);
var t0 = text("LAMBORGHINI  AVENTADOR", "Inter", 24, 640, [TX, 452], [0.92, 0.92, 0.92], 48, 116);
fadeText(t0, 48, 116, 14, 14);
// End card on black after the drop-2 hit.
var e1 = text("GEISHA EDITION", "Noto Serif", 64, 520, [CX, 530], [1, 1, 1], HIT + 4, END);
fadeText(e1, HIT + 4, END, 10, 0);
var e0 = text("LAMBORGHINI  AVENTADOR", "Inter", 20, 640, [CX, 456], [0.85, 0.85, 0.85], HIT + 8, END);
fadeText(e0, HIT + 8, END, 10, 0);
var e2 = text("BM ANIMATED CARS   \u00B7   DISCORD.GG/BMTRADES", "Inter", 18, 300, [CX, 612], [0.62, 0.62, 0.62], HIT + 14, END);
fadeText(e2, HIT + 14, END, 10, 0);

var barTop = film.layers.addSolid([0, 0, 0], "Bar top", W, TOP, 1, fr(END));
tr(barTop).property("ADBE Position").setValue([W / 2, TOP / 2]);
var barBottom = film.layers.addSolid([0, 0, 0], "Bar bottom", W, TOP, 1, fr(END));
tr(barBottom).property("ADBE Position").setValue([W / 2, H - TOP / 2]);
writeLn("film7 built: " + film.numLayers + " layers, " + END + " frames");
