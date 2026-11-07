// Iteration 7 transition reel 3: reel 2 corrected after the user's notes, cut to Jim Yosef - Samurai (NCS).
// Build:  effectcraft-cli --empty script reel3.jsx --save-as reel3.ecproj
// Mattes: EFFECTCRAFT_SAM2_DEVICE=cpu effectcraft-cli --project reel3.ecproj run --args-file mattes3.txt --save
// Track:  effectcraft-cli --project reel3.ecproj script plate-track3.jsx --save
// Render: effectcraft-cli --project reel3.ecproj render --comp Reel3 --out <video.mp4> --format h264 --audio off
//
// 1 Speed-ramp match cut   kept (liked): RIFE 4x sources, 0.6x -> 8x into the cut, 8x -> 0.28x out of it
// 2 Wheel portal           fixed: the hole and the flying rim are true circles on the measured hub (the SAM 2 wheel
//                          matte held part of the bumper), plus neon saber ring, shockwave, sparks and a light tunnel
// 3 Light trace + burst    reworked: a comet head races round a smoothed neon outline, the car turns white-hot and
//                          bursts into the next shot (no blob-shaped window)
// 4 Katana slash split     new (replaces impact frames): a sword streak cuts the frame on the drop, the halves slide apart
// 5 World-swap stutter     kept (liked), re-timed to Samurai's hits
// 6 Plate loop zoom-out    perfected: the previous shot keeps playing inside the plate, the first frame matches exactly
// Music: Samurai from 9.579 s, so its drop (22.712 s) lands on the katana slash at reel frame 394.
var ROOT = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/";
var CLIP = ROOT + "media/clips/lamborghini-aventador-geisha-edition-deb-clean.mp4";
var FOOT = ROOT + "film-v7/assets/footage/";
var W = 1920, H = 1080, BAND_H = 804, FPS = 30;
var CX = W / 2, CY = BAND_H / 2, TOP = 138; // band y + TOP = reel y
var END = 756;
// Music hits (reel frames) the cuts land on.
var CUT1 = 118, RING_IN = 167, PULSE = [184, 197], POP = 202, DIVE_END = 216;
var TRACE_IN = 228, TRACE_DONE = 300, HEAT = 323, BURST = 331, S4_IN = 339;
var SLASH = 394, SW = [441, 451, 461], EXIT = 466, PLATE_IN = 584, REVEAL = 650;

function fr(f) { return f / FPS; }
function easeIn(p) { return function (u) { return Math.pow(u, p); }; }
function easeOut(p) { return function (u) { return 1 - Math.pow(1 - u, p); }; }
function easeInOut(u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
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
function ellipse(contents, d) { contents.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([d, d]); }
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
function hubReel(reelFrame) { var h = hubBand(reelFrame); return [h[0], h[1] + TOP]; }

// ---- Matte holders (Object Matte with SAM 2.1 on layer #1 of each, by mattes3.txt).
var s3r = band("S3r glow car", 60.0);    // placed at reel frame 202 like S3, so the matte lines up with the car
var s5r = band("S5r roof car", 57.7667);
var s6r = band("S6r plate", 66.0);
var CAR3 = [890, 400]; // glow car centroid in the band

// ---- Shots.
var b3 = band("S3 glow", 60.0);              // at reel frame 202
var b4 = band("S4 geisha front", 30.6);      // at reel frame 339
var b5 = band("S5 roof", 56.5333);           // at reel frame 394
var bw1 = band("W1 wet", 24.6);
var bw2 = band("W2 doors", 17.2);
var bw3 = band("W3 geisha rear", 43.2);      // at reel frame 461
var b6 = band("S6 rear", 66.0);              // at reel frame 584

// 2: wheel shot with a round hole on the hub from the pop onwards; the hole circle moves with the hub.
var t2 = holder("T2 wheel holed", 112);
var wheelShot = put(t2, "wheel shot", wheelRamp, 0, 0, 112, [CX, CY]);
var hole = shapeLayer(t2, "hole");
ellipse(shapeGroup(hole), 400);
fill(hole.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"), [1, 1, 1]);
hole.inPoint = fr(POP - CUT1);
hole.outPoint = fr(112);
for (var hf = POP; hf <= POP + 20; hf++) tr(hole).property("ADBE Position").setValueAtTime(fr(hf - CUT1), hubBand(hf));
wheelShot.setTrackMatte(hole, TrackMatteType.ALPHA_INVERTED);
hole.enabled = false;
// The flying rim: the same wheel shot inside the same circle.
var t2rim = holder("T2 rim", 112);
var rimShot = put(t2rim, "wheel shot", wheelRamp, 0, 0, 112, [CX, CY]);
var disc = shapeLayer(t2rim, "disc");
ellipse(shapeGroup(disc), 400);
fill(disc.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"), [1, 1, 1]);
tr(disc).property("ADBE Position").setValue(hubBand(POP));
rimShot.setTrackMatte(disc, TrackMatteType.ALPHA);
disc.enabled = false;

// 3: neon outline around the glowing car (grown matte minus matte, coloured by a solid; the Fill effect does not
// apply at full resolution in EffectCraft 0.21.1).
function neonRing(name, matteComp, frames, color, width) {
  var shapeC = holder(name + " shape", frames);
  var grow = put(shapeC, "grow", matteComp, 0, 0, frames, [CX, CY]);
  fx(grow, "Gaussian Blur").property(1).setValue(4); // smooths SAM's frame-to-frame edge jitter before growing
  var mm = fx(grow, "Minimax");
  mm.property("Operation").setValue(2);
  mm.property("Radius").setValue(width);
  mm.property("Channel").setValue(2);
  var cut = put(shapeC, "cut", matteComp, 0, 0, frames, [CX, CY]);
  grow.setTrackMatte(cut, TrackMatteType.ALPHA_INVERTED);
  cut.enabled = false;
  var c = holder(name, frames);
  var paint = c.layers.addSolid(color, "neon colour", W, BAND_H, 1, fr(frames));
  var ringShape = put(c, "ring shape", shapeC, 0, 0, frames, [CX, CY]);
  fx(ringShape, "Gaussian Blur").property(1).setValue(3);
  paint.setTrackMatte(ringShape, TrackMatteType.ALPHA);
  ringShape.enabled = false;
  return c;
}
var NEON = [1, 0.12, 0.28], ORANGE = [1, 0.55, 0.1], HOT = [1, 0.85, 0.6];
var neonComp = neonRing("T3 car neon", s3r, 150, NEON, 5);
var headComp = neonRing("T3 comet head ring", s3r, 150, [1, 0.92, 0.88], 9); // thicker, white-hot
// The car body as a white-hot silhouette.
var hotCar = holder("T3 car white", 150);
var whitePaint = hotCar.layers.addSolid([1, 0.97, 0.92], "white", W, BAND_H, 1, fr(150));
var hotMatte = put(hotCar, "car matte", s3r, 0, 0, 150, [CX, CY]);
whitePaint.setTrackMatte(hotMatte, TrackMatteType.ALPHA);
hotMatte.enabled = false;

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

// 6: the rear shot with the previous shot still playing inside the BM CARS plate (keys from plate-track3.jsx).
var t6 = holder("T6 plate", 180);
put(t6, "rear", b6, 0, 0, 180, [CX, CY]);
var inPlate = put(t6, "previous shot in plate", bw3, -(PLATE_IN - SW[2]), 0, 180, [920, 212]);
ramp(tr(inPlate).property("ADBE Opacity"), REVEAL - PLATE_IN, REVEAL - PLATE_IN + 20, 100, 0, easeIn(2));
var plateMatte = put(t6, "plate matte", s6r, 0, 0, 180, [CX, CY]);
inPlate.setTrackMatte(plateMatte, TrackMatteType.ALPHA);
plateMatte.enabled = false;

var reel = app.project.items.addComp("Reel3", W, H, 1, fr(END), FPS);

// ---- 1 Speed-ramp match cut.
var l1 = put(reel, "1 wet ramp", wetRamp, 0, 0, CUT1);
ramp(tr(l1).property("ADBE Opacity"), 0, 8, 0, 100, easeOut(2));

// ---- 3 underneath 2: the glow shot shows through the hole.
put(reel, "3 glow", b3, POP, POP, S4_IN);

// ---- 2 Wheel portal.
var t2l = put(reel, "2 wheel holed", t2, CUT1, CUT1, DIVE_END);
var DIVE_C = hubBand(POP + 3);
var t2x = xform(t2l, DIVE_C);
ramp(t2x.property("Scale Height"), POP + 3, DIVE_END - 1, 100, 950, easeIn(3));
ramp(zoomBlur(t2l, DIVE_C), POP + 3, DIVE_END - 1, 0, 75, easeIn(2));
var rim = put(reel, "2 rim flies off", t2rim, CUT1, POP, POP + 8);
var rimX = xform(rim, hubBand(POP));
ramp(rimX.property("Position"), POP, POP + 7, hubBand(POP), [hubBand(POP)[0] - 1150, hubBand(POP)[1] - 760], easeIn(2));
ramp(rimX.property("Rotation"), POP, POP + 7, 0, -260, easeIn(2));
ramp(rimX.property("Scale Height"), POP, POP + 7, 100, 175, easeIn(2));
// Neon saber ring: draws on, pulses on two hits, charges, then bursts outward with the rim.
var ring = shapeLayer(reel, "2 neon saber ring");
var rg = shapeGroup(ring);
ellipse(rg, 420);
stroke(rg, ORANGE, 12);
stroke(rg, HOT, 3);
var trim = rg.addProperty("ADBE Vector Filter - Trim");
ring.inPoint = fr(RING_IN);
ring.outPoint = fr(POP + 6);
ramp(trim.property("ADBE Vector Trim End"), RING_IN, RING_IN + 10, 0, 100, easeOut(3));
ramp(trim.property("ADBE Vector Trim Offset"), RING_IN, RING_IN + 10, -90, 0, easeOut(3));
for (var rf = RING_IN; rf <= POP + 6; rf++) tr(ring).property("ADBE Position").setValueAtTime(fr(rf), hubReel(rf));
var ro = tr(ring).property("ADBE Opacity");
var OP = [[RING_IN, 100], [PULSE[0] - 2, 55], [PULSE[0], 100], [PULSE[0] + 9, 45], [PULSE[1] - 1, 45], [PULSE[1], 100], [POP - 4, 60], [POP, 100], [POP + 5, 0]];
for (var o = 0; o < OP.length; o++) ro.setValueAtTime(fr(OP[o][0]), OP[o][1]);
var rs = tr(ring).property("ADBE Scale");
rs.setValueAtTime(fr(POP - 4), [100, 100]);
rs.setValueAtTime(fr(POP), [112, 112]);
rs.setValueAtTime(fr(POP + 5), [185, 185]);
glow(ring, 16, 1.6, ORANGE);
glow(ring, 55, 1.0, ORANGE);
// Shockwave ring and sparks from the hub as the rim flies off.
var shock = shapeLayer(reel, "2 shockwave");
var sg = shapeGroup(shock);
ellipse(sg, 440);
stroke(sg, HOT, 8);
shock.inPoint = fr(POP);
shock.outPoint = fr(POP + 10);
tr(shock).property("ADBE Position").setValue(hubReel(POP));
ramp(tr(shock).property("ADBE Scale"), POP, POP + 9, [100, 100], [340, 340], easeOut(2));
ramp(tr(shock).property("ADBE Opacity"), POP, POP + 9, 100, 0, easeIn(1.5));
glow(shock, 30, 1.4, ORANGE);
sparks(reel, "2 sparks", POP, hubReel(POP)[0], hubReel(POP)[1], 6, ORANGE);

// ---- 3 Light trace: a comet head races round the car, then the car turns white-hot and bursts into the next shot.
// Radial Wipe: Start Angle t with completion (360 - t)/3.6 shows the arc 0..t; a second wipe hides 0..t-45.
function arcReveal(layer, f0, f1, head) {
  var w1 = fx(layer, "Radial Wipe");
  w1.property("Wipe Center").setValue(CAR3);
  var w2 = head ? fx(layer, "Radial Wipe") : null;
  if (w2) w2.property("Wipe Center").setValue(CAR3);
  for (var f = f0; f <= f1; f++) {
    var a = 360 * easeInOut((f - f0) / (f1 - f0));
    w1.property("Start Angle").setValueAtTime(fr(f), a);
    w1.property("Transition Completion").setValueAtTime(fr(f), (360 - a) / 3.6);
    if (w2) w2.property("Transition Completion").setValueAtTime(fr(f), Math.max(0, a - 45) / 3.6);
  }
}
// The wipes come before the glows, so the glow blooms around the visible arc instead of being cut into wedges.
var trail = put(reel, "3 neon trail", neonComp, 202, TRACE_IN, S4_IN);
arcReveal(trail, TRACE_IN, TRACE_DONE, false);
var trailGlow = glow(trail, 18, 1.5, NEON).property("Glow Intensity");
glow(trail, 70, 1.0, NEON);
var head = put(reel, "3 comet head", headComp, 202, TRACE_IN, TRACE_DONE + 1);
arcReveal(head, TRACE_IN, TRACE_DONE, true);
glow(head, 14, 4.0, HOT);
glow(head, 60, 3.0, [1, 0.55, 0.7]);
glow(head, 160, 1.6, NEON);
ramp(trailGlow, HEAT - 8, HEAT, 1.5, 3.5, easeIn(2));
ramp(tr(trail).property("ADBE Opacity"), BURST, S4_IN - 1, 100, 0, easeIn(2));
var hot = put(reel, "3 car white-hot", hotCar, 202, HEAT, S4_IN);
glow(hot, 40, 2.0, HOT);
ramp(tr(hot).property("ADBE Opacity"), HEAT, BURST, 0, 100, easeIn(2));
ramp(xform(hot, CAR3).property("Scale Height"), BURST, S4_IN, 100, 950, easeIn(4));

// ---- 4 shot before the slash, coming out of the white burst (the flash must sit above it).
put(reel, "4 geisha front", b4, S4_IN, S4_IN, SLASH);
flash(reel, S4_IN, S4_IN + 9, 100, [1, 0.98, 0.94]);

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

// ---- 6 Plate loop zoom-out (scale and position keys inside T6 come from plate-track3.jsx).
var PLATE = [920, 212];
var t6l = put(reel, "6 plate loop", t6, PLATE_IN, PLATE_IN, END);
xform(t6l, PLATE); // plate-track3.jsx keys it: plate centred at full size on the first frame, easing back to 100%
ramp(zoomBlur(t6l, [CX, CY]), PLATE_IN, PLATE_IN + 15, 70, 0, easeOut(2));
var glare = fx(t6l, "CC Light Sweep");
glare.property("Width").setValue(70);
glare.property("Sweep Intensity").setValue(70);
ramp(glare.property("Center"), REVEAL - 5, REVEAL + 30, [-300, 200], [2200, 200], easeOut(1));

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
flash(reel, POP, POP + 4, 50);
var fade = solid(reel, "Fade out", [0, 0, 0], END - 20, END);
ramp(tr(fade).property("ADBE Opacity"), END - 20, END - 1, 0, 100, easeIn(2));
var barTop = reel.layers.addSolid([0, 0, 0], "Bar top", W, TOP, 1, fr(END));
tr(barTop).property("ADBE Position").setValue([W / 2, TOP / 2]);
var barBottom = reel.layers.addSolid([0, 0, 0], "Bar bottom", W, TOP, 1, fr(END));
tr(barBottom).property("ADBE Position").setValue([W / 2, H - TOP / 2]);
var LABELS = [["1  SPEED RAMP", 82, 133], ["2  WHEEL PORTAL", 150, 226], ["3  LIGHT TRACE + BURST", 228, 352],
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
writeLn("reel3 built: " + reel.numLayers + " layers, " + END + " frames");
