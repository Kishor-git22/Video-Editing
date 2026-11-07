// Iteration 7 transition reel 4: reel 3 with the wheel portal and the light transition redone after the user's notes.
// All steps run on the GPU:
// Build:  effectcraft-cli --gpu --empty script reel4.jsx --save-as reel4.ecproj
// Mattes: EFFECTCRAFT_SAM2_DEVICE=gpu WGPU_BACKEND=vulkan effectcraft-cli --gpu --project reel4.ecproj run --args-file mattes4.txt --save
// Track:  effectcraft-cli --gpu --project reel4.ecproj script plate-track4.jsx --save
// Render: bash render-gpu.sh reel4.ecproj Reel4 <frames dir> <video.mp4>   (GPU effects + GPU H.264 encode)
//
// 1 Speed-ramp match cut   kept: RIFE 4x sources, 0.6x -> 8x into the cut, 8x -> 0.28x out of it
// 2 Wheel portal           redone: an iris opens in the hub on a hit and the next shot is already playing inside the
//                          wheel (framed on the glowing car's geisha door, so it never reads as a black tyre); on the
//                          next hit the camera flies through it. No neon ring, sparks, flying rim or flash.
// 3 Light surge            redone: no mattes, rays, sweeps or tracked flares (reel 3's outline and reel 4's first pass
//                          looked broken or like fire); the car's own highlights (its headlights switch on here) bloom
//                          into horizontal anamorphic streaks while the exposure climbs to white on the music hit, and
//                          the next shot comes out of the overexposure
// 4 Katana slash split     kept: a sword streak cuts the frame on the drop, the halves slide apart
// 5 World-swap stutter     kept, on Samurai's hits
// 6 Plate loop zoom-out    kept: the previous shot keeps playing inside the plate, the first frame matches exactly;
//                          fixed: the reveal light sweep is gone (it left a white line in the bottom-left corner for
//                          the whole shot, then crossed car and ground like a scratch)
// Music: Samurai from 9.579 s, so its drop (22.712 s) lands on the katana slash at reel frame 394.
var ROOT = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/";
var CLIP = ROOT + "media/clips/lamborghini-aventador-geisha-edition-deb-clean.mp4";
var FOOT = ROOT + "film-v7/assets/footage/";
var W = 1920, H = 1080, BAND_H = 804, FPS = 30;
var CX = W / 2, CY = BAND_H / 2, TOP = 138; // band y + TOP = reel y
var END = 756;
// Music hits (reel frames) the cuts land on.
var CUT1 = 118, IRIS_IN = 184, IRIS_OPEN = 192, POP = 202, DIVE_END = 216;
var SURGE_IN = 321, WHITE = 338, S4_IN = 339;
var SLASH = 394, SW = [441, 451, 461], EXIT = 466, PLATE_IN = 584, REVEAL = 650;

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
var wetRamp = app.project.importFile(new ImportOptions(new File(FOOT + "ramp-s1-wet-118.mp4")));
var wheelRamp = app.project.importFile(new ImportOptions(new File(FOOT + "ramp-s2-wheel.mp4")));

// A band is the clean 2.39 strip of the source (rows 138-942); footage-layer pixels stay in full-frame coordinates.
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
// Shape layer helpers (vertices are relative to the layer position).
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

// ---- Wheel hub, read off the wheel frames: x = 730 - 3.4 px per frame from wheel-clip frame 57, y = 600 in the band.
function hubBand(reelFrame) { return [730 - 3.4 * (reelFrame - CUT1 - 57), 600]; }

// ---- Matte holders (Object Matte with SAM 2.1 on layer #1 of each, by mattes4.txt).
var s5r = band("S5r roof car", 57.7667);
var s6r = band("S6r plate", 66.0);

// ---- Shots.
var b3 = band("S3 glow", 60.0);              // at reel frame 184 (the glow shot runs 59.47-65.53 s in the source)
var b4 = band("S4 geisha front", 30.6);      // at reel frame 339
var b5 = band("S5 roof", 56.5333);           // at reel frame 394
var bw1 = band("W1 wet", 24.6);
var bw2 = band("W2 doors", 17.2);
var bw3 = band("W3 geisha rear", 43.2);      // at reel frame 461
var b6 = band("S6 rear", 66.0);              // at reel frame 584

var NEON = [1, 0.12, 0.28], ORANGE = [1, 0.55, 0.1], HOT = [1, 0.85, 0.6];

// 2: the wheel shot with an iris in the hub. It opens on a hit, the next shot shows through it, and a thin rim light
// marks its edge. Both circles follow the hub and live inside this comp, so they scale with the dive.
var t2 = holder("T2 wheel iris", 112);
var IRIS_D = 400; // the rim's inner circle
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
ramp(rlo, POP - CUT1, POP - CUT1 + 8, 90, 0, easeIn(1.5)); // fades as the camera flies through, so it never fills the frame

// 4: the two halves of the outgoing shot, split along the katana line through the frame centre.
var ANG = -31 * Math.PI / 180, DIR = [Math.cos(ANG), Math.sin(ANG)], UP = [Math.sin(ANG), -Math.cos(ANG)];
function halfPlane(normal) {
  var a = [-2600 * DIR[0], -2600 * DIR[1]], b = [2600 * DIR[0], 2600 * DIR[1]];
  return [a, b, [b[0] + 2600 * normal[0], b[1] + 2600 * normal[1]], [a[0] + 2600 * normal[0], a[1] + 2600 * normal[1]]];
}
function half(name, normal) {
  var c = holder(name, 30, H);
  put(c, "shot", b4, -(SLASH - S4_IN), 0, 30, [CX, H / 2]);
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

// 6: the rear shot with the previous shot still playing inside the BM CARS plate (keys from plate-track4.jsx).
var t6 = holder("T6 plate", 180);
put(t6, "rear", b6, 0, 0, 180, [CX, CY]);
var inPlate = put(t6, "previous shot in plate", bw3, -(PLATE_IN - SW[2]), 0, 180, [920, 212]);
ramp(tr(inPlate).property("ADBE Opacity"), REVEAL - PLATE_IN, REVEAL - PLATE_IN + 20, 100, 0, easeIn(2));
var plateMatte = put(t6, "plate matte", s6r, 0, 0, 180, [CX, CY]);
inPlate.setTrackMatte(plateMatte, TrackMatteType.ALPHA);
plateMatte.enabled = false;
// No light sweep on the reveal: full-frame it crossed the car and ground like a scratch (and its tilted line sat in
// the bottom-left corner for the whole shot); matted to the plate it ended in a hard edge on the plate holder.

var reel = app.project.items.addComp("Reel4", W, H, 1, fr(END), FPS);
reel.motionBlur = true; // only layers that switch it on (the glow shot gliding home in the portal)
reel.shutterAngle = 180;

// ---- 1 Speed-ramp match cut.
var l1 = put(reel, "1 wet ramp", wetRamp, 0, 0, CUT1);
ramp(tr(l1).property("ADBE Opacity"), 0, 8, 0, 100, easeOut(2));

// ---- 2 Wheel portal. The camera flies into the hub: the wheel shot scales about the hub until the iris covers the frame.
var DIVE_C = hubBand(POP + 3), DIVE_MAX = 10; // 1000% on the last dive frame
function diveScale(f) {
  if (f <= POP) return 1;
  return 1 + (DIVE_MAX - 1) * Math.pow(Math.min(1, (f - POP) / (DIVE_END - 1 - POP)), 3);
}
// 3 underneath 2: the glow shot plays inside the iris, framed on the geisha door (a little below the frame centre, so the
// dark side window stays out). As the iris grows the shot glides to its own framing; it is fully home once the scale
// reaches 3x, which keeps its edges outside the iris.
var DOOR_DROP = 54;
var s3 = put(reel, "3 glow", b3, IRIS_IN, IRIS_IN, S4_IN);
s3.motionBlur = true;
var s3pos = tr(s3).property("ADBE Position");
for (var pf = IRIS_IN; pf <= DIVE_END; pf++) {
  var S = diveScale(pf), hb = hubBand(pf);
  var hole = [DIVE_C[0] + S * (hb[0] - DIVE_C[0]), DIVE_C[1] + S * (hb[1] - DIVE_C[1]) + TOP]; // the iris on screen
  var home = Math.min(1, (S - 1) / 2);
  s3pos.setValueAtTime(fr(pf), [hole[0] + (CX - hole[0]) * home, hole[1] - DOOR_DROP + (H / 2 - hole[1] + DOOR_DROP) * home]);
}
var s3scale = tr(s3).property("ADBE Scale");
s3scale.setValueAtTime(fr(IRIS_IN), [112, 112]);
ramp(s3scale, POP, POP + 16, [112, 112], [100, 100], easeOut(2)); // a counter-move as the camera flies in
s3scale.setValueAtTime(fr(S4_IN), [106, 106]);                       // then a slow push to the light surge
var t2l = put(reel, "2 wheel iris", t2, CUT1, CUT1, DIVE_END);
var t2x = xform(t2l, DIVE_C);
for (var df = POP; df <= DIVE_END - 1; df++) t2x.property("Scale Height").setValueAtTime(fr(df), 100 * diveScale(df));
ramp(zoomBlur(t2l, DIVE_C), POP + 2, DIVE_END - 1, 0, 70, easeIn(2));

// ---- 3 Light surge: the exposure climbs, so more and more of the car's own light (livery, the headlights that switch
// on here) crosses the glow thresholds; it blooms and streaks sideways like an anamorphic lens, and burns to white on the hit.
var exp3 = fx(s3, "Exposure");
ramp(exp3.property("Exposure"), SURGE_IN, WHITE, 0, 2.5, easeIn(2)); // master Exposure (first match), in stops
var streak3 = fx(s3, "Glow");
streak3.property("Glow Threshold").setValue(88);
streak3.property("Glow Dimensions").setValue(2); // Horizontal (one-based): anamorphic streaks
ramp(streak3.property("Glow Radius"), SURGE_IN, WHITE, 60, 700, easeIn(1.5));
ramp(streak3.property("Glow Intensity"), SURGE_IN, WHITE, 0, 2.4, easeIn(2));
var bloom3 = fx(s3, "Glow"); // follows the streaks, so the car stays readable longer
bloom3.property("Glow Threshold").setValue(70);
ramp(bloom3.property("Glow Radius"), SURGE_IN + 4, WHITE, 20, 140, easeIn(1.5));
ramp(bloom3.property("Glow Intensity"), SURGE_IN + 4, WHITE, 0, 1.1, easeIn(2));
var whiteOut = solid(reel, "3 white-out", [1, 0.98, 0.94], WHITE - 6, S4_IN);
ramp(tr(whiteOut).property("ADBE Opacity"), WHITE - 6, WHITE, 0, 100, easeIn(2.5));

// ---- 4 shot before the slash comes out of the overexposure: highlights settle first, shadows last.
var s4 = put(reel, "4 geisha front", b4, S4_IN, S4_IN, SLASH);
var exp4 = fx(s4, "Exposure");
ramp(exp4.property("Exposure"), S4_IN, S4_IN + 12, 2.5, 0, easeOut(2));
var bloom4 = fx(s4, "Glow");
bloom4.property("Glow Threshold").setValue(70);
bloom4.property("Glow Radius").setValue(90); // wider blooms turned the traffic lights into green blobs
ramp(bloom4.property("Glow Intensity"), S4_IN, S4_IN + 9, 1.0, 0, easeOut(2));
flash(reel, S4_IN, S4_IN + 3, 100, [1, 0.98, 0.94]); // bridges the pure white frame; must sit above the shot

// ---- 4 Katana slash on the drop: the halves slide apart along the cut, the next shot is underneath.
var s5 = put(reel, "5 roof", b5, SLASH, SLASH, SW[0]);
tile(s5);
var ca = fx(s5, "VR Chromatic Aberrations");
ramp(ca.property("Aberration (Red)"), SLASH, SLASH + 8, 40, 0, easeOut(3));
ramp(ca.property("Aberration (Blue)"), SLASH, SLASH + 8, -40, 0, easeOut(3));
var s5x = xform(s5);
ramp(s5x.property("Scale Height"), SLASH, SLASH + 12, 115, 100, easeOut(4));
var SHAKE = [[1, -0.6, 1], [-0.9, 0.8, -1], [0.8, 0.5, 0.8], [-0.6, -0.9, -0.7], [0.7, 0.4, 0.6],
             [-0.5, 0.7, -0.5], [0.4, -0.5, 0.4], [-0.3, 0.3, -0.3], [0.2, -0.2, 0.2], [-0.1, 0.1, -0.1]];
for (var k = 0; k < SHAKE.length; k++) {
  var dk = Math.pow(1 - k / SHAKE.length, 2);
  s5x.property("Position").setValueAtTime(fr(SLASH + 2 + k), [CX + 36 * dk * SHAKE[k][0], CY + 26 * dk * SHAKE[k][1]]);
  s5x.property("Rotation").setValueAtTime(fr(SLASH + 2 + k), 1.4 * dk * SHAKE[k][2]);
}
s5x.property("Position").setValueAtTime(fr(SLASH + 2 + SHAKE.length), [CX, CY]);
s5x.property("Rotation").setValueAtTime(fr(SLASH + 2 + SHAKE.length), 0);
function slide(name, comp, normal) {
  var l = put(reel, name, comp, SLASH, SLASH, SLASH + 13);
  var x = xform(l, [CX, H / 2]);
  ramp(x.property("Position"), SLASH, SLASH + 12, [CX, H / 2],
       [CX + 700 * normal[0] + 220 * DIR[0] * (normal === UP ? 1 : -1), H / 2 + 700 * normal[1] + 220 * DIR[1] * (normal === UP ? 1 : -1)], easeIn(1.6));
  return l;
}
slide("4 upper half", upperHalf, UP);
slide("4 lower half", lowerHalf, [-UP[0], -UP[1]]);
var slash = shapeLayer(reel, "4 katana streak");
var kg = shapeGroup(slash);
path(kg, [[-1300 * DIR[0], -1300 * DIR[1]], [1300 * DIR[0], 1300 * DIR[1]]], false);
var kOuter = stroke(kg, NEON, 14);
stroke(kg, [1, 1, 1], 4);
var ktrim = kg.addProperty("ADBE Vector Filter - Trim");
slash.inPoint = fr(SLASH - 4);
slash.outPoint = fr(SLASH + 8);
tr(slash).property("ADBE Position").setValue([CX, H / 2]);
ramp(ktrim.property("ADBE Vector Trim End"), SLASH - 4, SLASH, 0, 100, easeIn(1.5));
ramp(ktrim.property("ADBE Vector Trim Start"), SLASH + 1, SLASH + 7, 0, 100, easeIn(2));
ramp(kOuter.property("ADBE Vector Stroke Width"), SLASH, SLASH + 3, 14, 40, easeOut(2));
glow(slash, 20, 2.5, NEON);
glow(slash, 90, 1.4, [1, 0.5, 0.6]);
sparks(reel, "4 sparks", SLASH, CX, H / 2, 8, NEON);
flash(reel, SLASH, SLASH + 6, 55);

// ---- 5 World-swap stutter on three hits, then the car drops out with clones.
put(reel, "5 world wet street", bw1, SW[0], SW[0], SW[1]);
put(reel, "5 world doors", bw2, SW[1], SW[1], SW[2]);
put(reel, "5 world geisha rear", bw3, SW[2], SW[2], PLATE_IN);
var car = put(reel, "5 car only", s5r, SW[0], SW[0], EXIT + 11);
var echo = fx(car, "Echo");
echo.property("Echo Time (seconds)").setValue(-0.0333);
echo.property("Decay").setValue(0.62);
echo.property("Echo Operator").setValue(5);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT - 1), 0);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT), 6);
ramp(xform(car).property("Position"), EXIT, EXIT + 10, [CX, CY], [CX, CY + 950], easeIn(2));
for (var s = 0; s < SW.length; s++) flash(reel, SW[s], SW[s] + 3, 45);

// ---- 6 Plate loop zoom-out (scale and position keys inside T6 come from plate-track4.jsx).
var PLATE = [920, 212];
var t6l = put(reel, "6 plate loop", t6, PLATE_IN, PLATE_IN, END);
xform(t6l, PLATE); // plate-track4.jsx keys it: plate centred at full size on the first frame, easing back to 100%
ramp(zoomBlur(t6l, [CX, CY]), PLATE_IN, PLATE_IN + 15, 70, 0, easeOut(2));

// Look, fade, letterbox, labels.
var grade = reel.layers.addSolid([0, 0, 0], "Grade", W, H, 1, fr(END));
grade.adjustmentLayer = true;
var lu = fx(grade, "Lumetri Color");
lu.property("Contrast").setValue(8);
lu.property("Highlights").setValue(-18);
lu.property("Shadows").setValue(2);
lu.property("Whites").setValue(-6);
lu.property("Blacks").setValue(-8);
lu.property("Vibrance").setValue(6);
fx(grade, "CC Vignette").property("Amount").setValue(15);
var fade = solid(reel, "Fade out", [0, 0, 0], END - 20, END);
ramp(tr(fade).property("ADBE Opacity"), END - 20, END - 1, 0, 100, easeIn(2));
var barTop = reel.layers.addSolid([0, 0, 0], "Bar top", W, TOP, 1, fr(END));
tr(barTop).property("ADBE Position").setValue([W / 2, TOP / 2]);
var barBottom = reel.layers.addSolid([0, 0, 0], "Bar bottom", W, TOP, 1, fr(END));
tr(barBottom).property("ADBE Position").setValue([W / 2, H - TOP / 2]);
var LABELS = [["1  SPEED RAMP", 82, 133], ["2  WHEEL PORTAL", 150, 226], ["3  LIGHT SURGE", 228, 352],
              ["4  KATANA SLASH", 360, 420], ["5  WORLD SWAP", 425, 490], ["6  PLATE LOOP ZOOM", 560, 640]];
for (var n = 0; n < LABELS.length; n++) {
  var txt = reel.layers.addText(LABELS[n][0]);
  var docProp = txt.property("ADBE Text Properties").property("ADBE Text Document");
  var doc = docProp.value;
  doc.fontSize = 26;
  doc.fillColor = [1, 1, 1];
  doc.font = "Arial";
  doc.tracking = 250;
  docProp.setValue(doc);
  tr(txt).property("ADBE Position").setValue([W / 2, 80]); // EffectCraft centres point text on its position
  txt.inPoint = fr(LABELS[n][1]);
  txt.outPoint = fr(LABELS[n][2]);
}
writeLn("reel4 built: " + reel.numLayers + " layers, " + END + " frames");
