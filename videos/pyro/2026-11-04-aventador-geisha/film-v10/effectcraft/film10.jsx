// Aventador Geisha v10: v9 with the world swap on the beat back, done with clean plates (the next shot's world with
// its own car removed, so the one car never appears twice).
// From v9: v8 inside 60 s with an end screen. Jim Yosef - Samurai [NCS] (90 BPM: beat = 20 frames).
// Music: in-point 10.713 s (2 bars later than v8) and build bar 10 removed (mix10.sh), so: swells crest into 120 / 280,
// drop 1 = 360, the gap before the build = 986-999, build = 1000 (bars 8, 9, 11, 12, 13, 14), pause = 1480 (hit
// 1540, silence 1543-1555, pickup 1556), drop-2 hit = 1560: the end screen opens on it and runs to 1800 (60.0 s).
// v8 changes: the world swap on every beat is gone (with one car it showed two copies of it); the BM and FiveM logos
// from the source stay on screen; the end screen leaves room for YouTube's end-screen video elements.
// Build:  effectcraft-cli --gpu --empty script film10.jsx --save-as film10.ecproj
// Mattes: EFFECTCRAFT_SAM2_DEVICE=gpu WGPU_BACKEND=vulkan effectcraft-cli --gpu --project film10.ecproj run --args-file mattes10.txt --save
// Track:  effectcraft-cli --gpu --project film10.ecproj script plate-track10.jsx --save
// Render: bash render-gpu.sh film10.ecproj Film10 <frames dir> <video.mp4>; sound: bash mix10.sh <video.mp4> <out.mp4>
var ROOT = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/";
var CLIP = ROOT + "media/clips/lamborghini-aventador-geisha-edition-deb-clean.mp4";
var FOOT7 = ROOT + "film-v7/assets/footage/";
var FOOT8 = ROOT + "film-v8/assets/footage/";
var FOOT10 = ROOT + "film-v10/assets/footage/";
var BRAND9 = ROOT + "film-v9/assets/brand/";
var BRAND = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/_bumpers/outro/assets/brand/";
var W = 1920, H = 1080, BAND_H = 804, FPS = 30;
var CX = W / 2, CY = BAND_H / 2, TOP = 138; // band y + TOP = film y
var END = 1800, HIT = 1560, DROP = 360, BUILD = 1000, BREATH = 1480;
// intro
var DIVE_IN = 102, DARK = 120, CUT1 = 260, IRIS_IN = 324, IRIS_OPEN = 332, POP = 340, DIVE_END = 360;
// drop 1
var A_IN = 440, POPOUT = 460, SWAP1 = 500, G_IN = 520, SWAP2 = 580, E_IN = 600, SLASH = 680, SW = [700, 720, 740], EXIT = 752;
var V1_IN = 760, V2_IN = 840, B_IN = 920, SPIN = 960, GAP = 986;
// build and finale
var SLOW_IN = 1400, PLATE_IN = 1480, REVEAL = 1540;
var GREEN = [0.447, 0.969, 0.133], GOLD = [0.83, 0.66, 0.29]; // brand green #72f722, livery gold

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
function importFoot(path) { return app.project.importFile(new ImportOptions(new File(path))); }
var wetRamp = importFoot(FOOT8 + "ramp-s1-wet-140.mp4");
var wheelRamp = importFoot(FOOT7 + "ramp-s2-wheel.mp4");
var glowRife = importFoot(FOOT7 + "rife120-glow.mp4");
var wetLate = importFoot(FOOT8 + "rife120-dwet-late.mp4");     // source 26.3-28.9 s
var doorsLate = importFoot(FOOT8 + "rife120-doors-late.mp4");  // source 18.0-20.9 s
var wheel2 = importFoot(FOOT8 + "rife120-wheel2.mp4");         // source 38.8-41.7 s
// Clean plate of the night geisha rear shot (source 46.83-47.53 s) with the car and geisha removed: their region is
// filled from the surrounding street (normalized convolution at four scales, session scratchpad v10plan/cleanplate.js).
var gPlateItem = importFoot(FOOT10 + "plate-g-night.mp4");
var bmLogo = importFoot(BRAND + "logo.png");                   // 396 x 168
var bmCorner = importFoot(BRAND9 + "bm-corner.png");           // lifted from the source, 330 x 150 at (0, 0)
var fivemCorner = importFoot(BRAND9 + "fivem-corner.png");     // lifted from the source, 330 x 150 at (1590, 0)

// A band is the clean 2.39 strip of the source (rows 138-942); the bars hide the source's on-screen debug text.
function band(name, src) {
  var c = app.project.items.addComp(name, W, BAND_H, 1, 10, FPS);
  var l = c.layers.add(clipItem);
  l.startTime = -src;
  tr(l).property("ADBE Position").setValue([CX, CY]);
  return c;
}
// The full 16:9 source frame, for the parts of the geisha and car that break out over the bars.
function full(name, src) {
  var c = app.project.items.addComp(name, W, H, 1, 10, FPS);
  var l = c.layers.add(clipItem);
  l.startTime = -src;
  tr(l).property("ADBE Position").setValue([CX, H / 2]);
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
function spinBlur(layer, center) {
  var r = fx(layer, "CC Radial Blur");
  r.property("Type").setValue(4); // Rotate (popups are one-based in scripts)
  r.property("Quality").setValue(100);
  r.property("Center").setValue(center);
  return r.property("Amount");
}
function whipBlur(layer) {
  var d = fx(layer, "Directional Blur");
  d.property("Direction").setValue(90);
  return d.property("Blur Length");
}
function exposure(layer) { return fx(layer, "Exposure").property("Exposure"); } // master Exposure, in stops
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
var SHAKE_P = [[1, -0.6], [-0.9, 0.8], [0.8, 0.5], [-0.6, -0.9], [0.7, 0.4], [-0.5, 0.7], [0.4, -0.5], [-0.3, 0.3], [0.2, -0.2], [-0.1, 0.1]];
function shake(t, f0, frames, amp, centre) {
  for (var k = 0; k < frames && k < SHAKE_P.length; k++) {
    var d = Math.pow(1 - k / frames, 2);
    t.property("Position").setValueAtTime(fr(f0 + k), [centre[0] + amp[0] * d * SHAKE_P[k][0], centre[1] + amp[1] * d * SHAKE_P[k][1]]);
  }
  t.property("Position").setValueAtTime(fr(f0 + frames), centre);
}
// Softens a SAM cut-out's edge a little: it steps from frame to frame on fine detail (hair ornaments, parasol ribs).
function soften(layer) {
  var m = fx(layer, "Matte Choker");
  m.property("Geometric Softness 1").setValue(2);
  m.property("Choke 1").setValue(10);
  m.property("Gray Level Softness 1").setValue(40);
  m.property("Geometric Softness 2").setValue(0);
  m.property("Choke 2").setValue(0);
  m.property("Gray Level Softness 2").setValue(100);
}
// 18 Beat kick: a short zoom punch that settles in 6 frames, on a beat that has no cut.
function kick(t, f, amount) { ramp(t.property("Scale Height"), f, f + 6, 100 + amount, 100, easeOut(2.5)); }
// 9 Slide-in: the next shot slides over the last one in 7 frames with a sideways blur and lands with a small shake.
function slideIn(layer, t, f, dir) {
  ramp(t.property("Position"), f - 1, f + 6, [CX + dir * 1500, CY], [CX, CY], easeOut(3));
  ramp(whipBlur(layer), f - 1, f + 7, 160, 0, easeOut(2));
  shake(t, f + 6, 7, [14, 8], [CX, CY]);
}
// 12 Speed ramps: a time remap from a per-frame speed curve over a RIFE 4x clip, with real motion blur.
function speedComp(name, item, frames, startSeconds, speedAt) {
  var c = holder(name, frames);
  var l = c.layers.add(item);
  l.timeRemapEnabled = true;
  l.outPoint = fr(frames); // slow motion stretches the clip past its file length; the layer must run to the comp's end
  var tm = l.property("ADBE Time Remapping");
  while (tm.numKeys > 0) tm.removeKey(1);
  var t = startSeconds;
  for (var f = 0; f <= frames + 2; f++) {
    tm.setValueAtTime(fr(f), t);
    t += speedAt(f) / FPS;
  }
  var mb = fx(l, "CC Force Motion Blur");
  mb.property("Motion Blur Levels").setValue(16);
  mb.property("Override Shutter Angle").setValue(1);
  mb.property("Shutter Angle").setValue(270);
  tr(l).property("ADBE Position").setValue([CX, CY]);
  writeLn(name + ": file " + startSeconds.toFixed(2) + " -> " + t.toFixed(2) + " s");
  return c;
}
// Fast on the beats, slow between them: every 40 frames (2 beats) the speed peaks at `fast` on the beat and sinks to
// `slow` halfway between.
function onTheBeat(fast, slow) {
  return function (f) {
    var u = Math.abs((f % 40) - 20) / 20;
    return slow + (fast - slow) * u * u;
  };
}
function setText(t, font, size, tracking, color) {
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = size;
  d.fillColor = color;
  d.font = font;
  d.tracking = tracking;
  dp.setValue(d);
}

var NEON = [1, 0.12, 0.28], ORANGE = [1, 0.55, 0.1], HOT = [1, 0.85, 0.6];

// ---- Wheel hub in the wheel ramp clip, read off its frames: x = 730 - 3.4 px per frame from clip frame 57, y = 600.
function hubBand(f) { return [730 - 3.4 * (f - CUT1 - 57), 600]; }

// ---- Matte holders (Object Matte with SAM 2.1 on layer #1 of each, by mattes10.txt). Each holder's time 0 is the
// source time given here, and it is placed in the film at the same frame as the shot it cuts out.
var aPopCar = full("A pop car", 2.6);         // film 440: the day geisha shot
var aPopGeisha = full("A pop geisha", 2.6);
var gCar = band("G car", 47.5);               // film 520: the night geisha rear; its cut-out holds through world swap 2
var gGeisha = band("G geisha", 47.5);
var s5r = band("S5r roof car", 57.2);         // film 700: the car that stays through the world swap
var s6r = band("S6r plate", 66.0);            // film 1480: the BM CARS plate

// ---- The glow slow motion (RIFE 4x of source 63.40-65.43 s) at a third of real time; it strobes through the last
// bar of the build and then keeps playing inside the BM CARS plate.
var islow = holder("I slow", 300);
var islowL = islow.layers.add(glowRife);
islowL.timeRemapEnabled = true;
islowL.outPoint = fr(300);
var itr = islowL.property("ADBE Time Remapping");
while (itr.numKeys > 0) itr.removeKey(1);
itr.setValueAtTime(0, 0.02);
itr.setValueAtTime(fr(180), 2.02);
tr(islowL).property("ADBE Position").setValue([CX, CY]);

// ---- 2: the wheel shot with an iris in the hub (reel 4, unchanged).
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

// ---- 3: katana halves of the outgoing night geisha shot, split along the slash through the frame centre.
var b4 = band("E geisha front", 30.967); // in the film from frame 600; at the slash it is at 33.63 s, as in v8
var ANG = -31 * Math.PI / 180, DIR = [Math.cos(ANG), Math.sin(ANG)], UP = [Math.sin(ANG), -Math.cos(ANG)];
function halfPlane(normal) {
  var a = [-2600 * DIR[0], -2600 * DIR[1]], b = [2600 * DIR[0], 2600 * DIR[1]];
  return [a, b, [b[0] + 2600 * normal[0], b[1] + 2600 * normal[1]], [a[0] + 2600 * normal[0], a[1] + 2600 * normal[1]]];
}
function half(name, normal) {
  var c = holder(name, 30, H);
  put(c, "shot", b4, -(SLASH - E_IN), 0, 30, [CX, H / 2]);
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

// ---- 6: the rear shot with the glow slow motion still playing inside the BM CARS plate (keys from plate-track10.jsx).
var t6 = holder("T6 plate", 180);
put(t6, "rear", band("J rear", 66.0), 0, 0, 180, [CX, CY]);
var inPlate = put(t6, "previous shot in plate", islow, -(PLATE_IN - SLOW_IN), 0, 180, [920, 212]);
ramp(tr(inPlate).property("ADBE Opacity"), REVEAL - PLATE_IN, REVEAL - PLATE_IN + 12, 100, 0, easeIn(2));
var plateMatte = put(t6, "plate matte", s6r, 0, 0, 180, [CX, CY]);
inPlate.setTrackMatte(plateMatte, TrackMatteType.ALPHA);
plateMatte.enabled = false;

// ---- 13: the day geisha and the car cut out of the full 16:9 frame (car and geisha are separate SAM objects).
var aPop = holder("A pop", 80, H);
put(aPop, "car", aPopCar, 0, 0, 80, [CX, H / 2]);
put(aPop, "geisha", aPopGeisha, 0, 0, 80, [CX, H / 2]);
// The rear wing she stands on: thin, so it gets its own Roto Brush object (SAM 2.1 Large, wing and asphalt points).
var aPopWing = full("A pop wing", 2.6);
put(aPop, "wing", aPopWing, 0, 0, 80, [CX, H / 2]);

// ================================================================== the end screen (8 s from the drop-2 hit)
// The iteration-1 card (BM logo, handle, Discord, two "watch next" slots) redrawn for this film: the glowing car slowed
// to a quarter and blurred behind it, a gold ring drawn like a sword arc behind the logo, the livery's sakura petals
// bursting on the hit and drifting, everything landing on the beats of drop 2. The two frames mark where YouTube's
// end-screen video elements go: 640 x 360 at centres (1460, 400) and (1460, 800).
var ESF = END - HIT; // 240 frames
var LOGO_C = [560, 420]; // centre of the BM logo and its gold ring
var es = holder("End screen", ESF, H);
es.layers.addSolid([0.02, 0.02, 0.025], "base", W, H, 1, fr(ESF));
var esGlow = holder("ES glow", ESF);
var esGlowL = esGlow.layers.add(glowRife);
esGlowL.timeRemapEnabled = true;
esGlowL.outPoint = fr(ESF);
var etm = esGlowL.property("ADBE Time Remapping");
while (etm.numKeys > 0) etm.removeKey(1);
etm.setValueAtTime(0, 0.0);
etm.setValueAtTime(fr(ESF), 2.0);
tr(esGlowL).property("ADBE Position").setValue([CX, CY]);
var bg = put(es, "glowing car, a quarter speed", esGlow, 0, 0, ESF, [CX, H / 2]);
var bgs = tr(bg).property("ADBE Scale");
bgs.setValueAtTime(0, [140, 140]);
bgs.setValueAtTime(fr(ESF), [148, 148]);
fx(bg, "Gaussian Blur").property("Blurriness").setValue(42);
exposure(bg).setValue(-1.4);
tr(bg).property("ADBE Opacity").setValue(70);
var shade = es.layers.addSolid([0, 0, 0], "shade", W, H, 1, fr(ESF));
tr(shade).property("ADBE Opacity").setValue(38);
var vig = es.layers.addSolid([0, 0, 0], "vignette", W, H, 1, fr(ESF));
vig.adjustmentLayer = true;
fx(vig, "CC Vignette").property("Amount").setValue(55);
// Petals, like the pink petals already falling in the footage: a burst out of the logo on the hit, and a slow fall
// across the whole frame. CC Particle World positions and radii are fractions of the comp width.
function petals(name, birth, pos, radius, velocity, gravity, life, size) {
  var s = es.layers.addSolid([0, 0, 0], name, W, H, 1, fr(ESF));
  var p = fx(s, "CC Particle World");
  for (var i = 0; i < birth.length; i++) p.property("Birth Rate").setValueAtTime(fr(birth[i][0]), birth[i][1]);
  p.property("Longevity (sec)").setValue(life);
  p.property("Position X").setValue(pos[0]);
  p.property("Position Y").setValue(pos[1]);
  p.property("Radius X").setValue(radius[0]);
  p.property("Radius Y").setValue(radius[1]);
  p.property("Radius Z").setValue(radius[2]);
  p.property("Velocity").setValue(velocity);
  p.property("Gravity").setValue(gravity);
  p.property("Particle Type").setValue(8); // Faded Sphere
  p.property("Birth Size").setValue(size);
  p.property("Death Size").setValue(size * 0.7);
  p.property("Size Variation").setValue(60);
  p.property("Max Opacity").setValue(85);
  p.property("Birth Color").setValue([1, 0.55, 0.75, 1]);
  p.property("Death Color").setValue([1, 0.38, 0.6, 1]);
  p.property("Transfer Mode").setValue(3); // Add
  return s;
}
petals("petals, burst on the hit", [[0, 16], [3, 0]], [(LOGO_C[0] - W / 2) / W, (LOGO_C[1] - H / 2) / W], [0.02, 0.02, 0.02], 0.75, 0.05, 2.5, 0.013);
petals("petals, falling", [[0, 0.8]], [0, -0.32], [0.62, 0.02, 0.4], 0.03, 0.05, 8, 0.01);
// Gold ring behind the logo, drawn on in 14 frames like a blade's arc, then turning very slowly.
var ring = shapeLayer(es, "gold ring");
var rg = shapeGroup(ring);
rg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([600, 600]);
stroke(rg, GOLD, 3);
var rtrim = rg.addProperty("ADBE Vector Filter - Trim");
ramp(rtrim.property("ADBE Vector Trim End"), 0, 14, 0, 100, easeOut(3));
tr(ring).property("ADBE Position").setValue(LOGO_C);
tr(ring).property("ADBE Rotate Z").setValueAtTime(0, -90);
tr(ring).property("ADBE Rotate Z").setValueAtTime(fr(ESF), -60);
glow(ring, 14, 0.8, GOLD);
var inner = shapeLayer(es, "gold ring, inner");
var ig = shapeGroup(inner);
ig.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([560, 560]);
stroke(ig, GOLD, 1);
var itrim = ig.addProperty("ADBE Vector Filter - Trim");
ramp(itrim.property("ADBE Vector Trim End"), 4, 20, 0, 100, easeOut(3));
tr(inner).property("ADBE Position").setValue(LOGO_C);
tr(inner).property("ADBE Rotate Z").setValueAtTime(0, 90);
tr(inner).property("ADBE Rotate Z").setValueAtTime(fr(ESF), 70);
tr(inner).property("ADBE Opacity").setValue(45);
// The BM logo slams in on the hit.
var logo = put(es, "BM logo", bmLogo, 0, 0, ESF, LOGO_C);
logo.motionBlur = true;
ramp(tr(logo).property("ADBE Scale"), 0, 9, [150, 150], [118, 118], easeOut(4));
ramp(tr(logo).property("ADBE Opacity"), 0, 2, 0, 100, easeOut(2));
glow(logo, 40, 0.45, GREEN);
// Handle and Discord, on the next beats.
function esText(str, font, size, tracking, color, pos, inF) {
  var t = es.layers.addText(str);
  setText(t, font, size, tracking, color);
  t.inPoint = fr(inF);
  t.outPoint = fr(ESF);
  ramp(tr(t).property("ADBE Position"), inF, inF + 10, [pos[0], pos[1] + 26], pos, easeOut(3));
  ramp(tr(t).property("ADBE Opacity"), inF, inF + 8, 0, 100, easeOut(2));
  return t;
}
esText("@PYRO.V2", "Bebas Neue", 104, 60, [0.96, 0.97, 0.95], [560, 792], 8);
var pill = shapeLayer(es, "discord pill");
var pg = shapeGroup(pill);
var prect = pg.addProperty("ADBE Vector Shape - Rect");
prect.property("ADBE Vector Rect Size").setValue([560, 66]);
prect.property("ADBE Vector Rect Roundness").setValue(33);
fill(pg, [0, 0, 0]);
var pstroke = stroke(pg, GREEN, 3);
var ptrim = pg.addProperty("ADBE Vector Filter - Trim");
ramp(ptrim.property("ADBE Vector Trim End"), 12, 26, 0, 100, easeOut(3));
tr(pill).property("ADBE Position").setValue([560, 888]);
pg.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Opacity").setValue(45);
esText("discord.gg/BMTRADES", "Inter Bold", 30, 40, [0.96, 0.97, 0.95], [560, 888], 16);
// Watch next: heading and two frames for YouTube's video elements (thin border, gold corner marks).
esText("WATCH NEXT", "Inter Bold", 28, 520, GOLD, [1460, 176], 12);
function slot(name, centre, inF) {
  var l = shapeLayer(es, name);
  var g = shapeGroup(l);
  g.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([640, 360]);
  fill(g, [0, 0, 0]);
  g.property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Opacity").setValue(45);
  stroke(g, [1, 1, 1], 2);
  var tm = g.addProperty("ADBE Vector Filter - Trim");
  ramp(tm.property("ADBE Vector Trim End"), inF, inF + 14, 0, 100, easeOut(3));
  tr(l).property("ADBE Position").setValue(centre);
  ramp(tr(l).property("ADBE Opacity"), inF, inF + 6, 0, 70, easeOut(2));
  // corner marks
  var c = shapeLayer(es, name + " corners");
  var cg = shapeGroup(c);
  var hw = 320, hh = 180, k = 44;
  path(cg, [[-hw, -hh + k], [-hw, -hh], [-hw + k, -hh]], false);
  path(cg, [[hw - k, -hh], [hw, -hh], [hw, -hh + k]], false);
  path(cg, [[hw, hh - k], [hw, hh], [hw - k, hh]], false);
  path(cg, [[-hw + k, hh], [-hw, hh], [-hw, hh - k]], false);
  stroke(cg, GOLD, 4);
  tr(c).property("ADBE Position").setValue(centre);
  ramp(tr(c).property("ADBE Opacity"), inF + 8, inF + 14, 0, 100, easeOut(2));
  ramp(tr(c).property("ADBE Scale"), inF + 8, inF + 16, [108, 108], [100, 100], easeOut(3));
}
slot("watch next 1", [1460, 400], 16);
slot("watch next 2", [1460, 800], 22);

// ================================================================== the film
var film = app.project.items.addComp("Film10", W, H, 1, fr(END), FPS);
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
// Same slow push on several layers, so cut-outs stay locked to their shot.
function pushAll(layers, f0, f1, s1) {
  for (var i = 0; i < layers.length; i++) {
    var sc = tr(layers[i]).property("ADBE Scale");
    sc.setValueAtTime(fr(f0), [100, 100]);
    sc.setValueAtTime(fr(f1), [s1, s1]);
  }
}

// ---- Intro (swells crest into 120 and 280): title, roof, the dark pass-through, the speed ramp, the portal.
shot("G night geisha rear", 43.0, 0, 60, 3);
// 10 Dark pass-through: the fly-over (past the oni mask) dives into the dark roof glass as the first swell crests;
// the wet pass comes out of the dark. The dive covers the same source frames as in v8 (55.98-56.58 s).
var hIntro = shot("H roof (intro)", 54.583, 60, DARK);
var DARK_SPOT = [960, 520]; // the charcoal roof panel, band coordinates
var hx = xform(hIntro, DARK_SPOT);
ramp(hx.property("Scale Height"), DIVE_IN, DARK - 1, 100, 340, easeIn(3));
ramp(exposure(hIntro), DIVE_IN + 4, DARK - 1, 0, -6, easeIn(2));
ramp(zoomBlur(hIntro, DARK_SPOT), DIVE_IN + 2, DARK - 1, 0, 55, easeIn(2));
// 1 Speed ramp: the wet pass in RIFE slow motion, whipping up to 8x into the cut on frame 260.
var wet = put(film, "D wet ramp", wetRamp, DARK, DARK, CUT1);
var wx = xform(wet, [CX, 260]);
ramp(wx.property("Scale Height"), DARK, DARK + 14, 150, 100, easeOut(3));
ramp(exposure(wet), DARK, DARK + 10, -6, 0, easeOut(2));
ramp(zoomBlur(wet, [CX, 260]), DARK, DARK + 12, 55, 0, easeOut(2));

// ---- 2 Wheel portal into the drop. The glow shot lies under the wheel, framed on the geisha door inside the iris,
// and glides to its own framing as the camera flies in (fully home by 3x, so its edges never show).
var DIVE_C = hubBand(POP + 3), DIVE_MAX = 10;
function diveScale(f) {
  if (f <= POP) return 1;
  return 1 + (DIVE_MAX - 1) * Math.pow(Math.min(1, (f - POP) / (DIVE_END - 1 - POP)), 3);
}
var DOOR_DROP = 54;
var s3 = put(film, "I glow (drop)", band("I glow", 60.0), IRIS_IN, IRIS_IN, A_IN);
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
s3scale.setValueAtTime(fr(A_IN), [104, 104]);
var s3x = xform(s3, [CX, CY]);
shake(s3x, DROP, 9, [16, 11], [CX, CY]); // the drop lands like a bass hit
kick(s3x, DROP + 40, 3);                   // 18 beat kick on beat 3 of the drop bar
var t2l = put(film, "2 wheel iris", t2, CUT1, CUT1, DIVE_END);
var t2x = xform(t2l, DIVE_C);
for (var df = POP; df <= DIVE_END - 1; df++) t2x.property("Scale Height").setValueAtTime(fr(df), 100 * diveScale(df));
ramp(zoomBlur(t2l, DIVE_C), POP + 2, DIVE_END - 1, 0, 70, easeIn(2));

// ---- Drop 1, bars 1-3 (440-680): 13 the geisha breaks out of the frame on beat 2, then 7 the world swap on the beat
// like the BMW M3 Short, done with clean plates: on beat 4 the car and geisha stay rock-still while the world behind
// them snaps into the next shot's street, with that shot's own car removed (so the one car never appears twice); on
// the next beat 1 the next shot cuts in. Each plate settles in with a short zoom and sits slightly out of focus, like
// a lens racked to the car.
var aShot = shot("A geisha on the car", 2.6, A_IN, G_IN);
function settle(layer, f, anchor) {
  var x = xform(layer, anchor);
  ramp(x.property("Scale Height"), f, f + 5, 108, 100, easeOut(3));
  ramp(zoomBlur(layer, anchor), f, f + 4, 30, 0, easeOut(2));
  return x;
}
// World swap 1 (beat 4 of bar 1): the night street of the next shot (G) behind the day car and geisha.
var plate1 = put(film, "7 world: next street (G, car removed)", gPlateItem, SWAP1, SWAP1, G_IN);
fx(plate1, "Gaussian Blur").property("Blurriness").setValue(6);
settle(plate1, SWAP1, [CX, CY]);
// A soft contact shadow so the day car sits on the new street.
var shadow1 = shapeLayer(film, "7 contact shadow (day car)");
var sg1 = shapeGroup(shadow1);
sg1.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([1100, 170]);
fill(sg1, [0, 0, 0]);
fx(shadow1, "Gaussian Blur").property("Blurriness").setValue(45);
tr(shadow1).property("ADBE Position").setValue([1040, 905]);
tr(shadow1).property("ADBE Opacity").setValue(55);
shadow1.inPoint = fr(SWAP1);
shadow1.outPoint = fr(G_IN);
// The next shot: the night geisha rear, with beat kicks on beats 2 and 3.
var gShot = shot("G night geisha", 47.5, G_IN, E_IN);
var gsx = xform(gShot, [CX, CY]);
kick(gsx, G_IN + 20, 2);
kick(gsx, G_IN + 40, 2);
// World swap 2 (beat 4 of bar 2): the street of the next shot (E). E's own car stands on its right half, so the
// plate is E's car-free left half (source x 0-1050), filling the frame at 183% and defocused.
var plate2 = put(film, "7 world: next street (E, car-free half)", band("E plate", 30.3), SWAP2, SWAP2, E_IN);
tr(plate2).property("ADBE Anchor Point").setValue([0, CY]);
tr(plate2).property("ADBE Position").setValue([0, H / 2]);
tr(plate2).property("ADBE Scale").setValue([183, 183]);
fx(plate2, "Gaussian Blur").property("Blurriness").setValue(4); // ~7 px after the 183% scale, like plate 1
settle(plate2, SWAP2, [525, CY]);
// The night car and geisha cut out, locked to their shot; the parasol gets back its glow, which the matte leaves out.
var gCarL = put(film, "7 night car (world swap)", gCar, G_IN, SWAP2, E_IN);
var gGeishaL = put(film, "7 night geisha (world swap)", gGeisha, G_IN, SWAP2, E_IN);
soften(gCarL);
soften(gGeishaL);
var halo = fx(gGeishaL, "Glow");
halo.property("Glow Threshold").setValue(55);
halo.property("Glow Radius").setValue(70);
halo.property("Glow Intensity").setValue(0.9);
halo.property("Glow Colors").setValue(2);
halo.property("Color A").setValue([1, 0.45, 0.12]);
halo.property("Color B").setValue([1, 0.3, 0.1]);
pushAll([gShot, gCarL, gGeishaL], G_IN, E_IN, 103);
var s4 = put(film, "E geisha front", b4, E_IN, E_IN, SLASH); // the katana cuts this shot
var s4s = tr(s4).property("ADBE Scale");
s4s.setValueAtTime(fr(E_IN), [100, 100]);
s4s.setValueAtTime(fr(SLASH), [107, 107]);
var s4x = xform(s4, [CX, CY]);
kick(s4x, E_IN + 20, 2); // three beat kicks that grow into the slash
kick(s4x, E_IN + 40, 3);
kick(s4x, E_IN + 60, 4.5);

// ---- 3 Katana slash on bar 4 of the drop: the halves slide apart along the cut, the roof shot is underneath.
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
slide("3 upper half", upperHalf, UP);
slide("3 lower half", lowerHalf, [-UP[0], -UP[1]]);
function katanaStreak(name, f) {
  var l = shapeLayer(film, name);
  var g = shapeGroup(l);
  path(g, [[-1300 * DIR[0], -1300 * DIR[1]], [1300 * DIR[0], 1300 * DIR[1]]], false);
  var outer = stroke(g, NEON, 14);
  stroke(g, [1, 1, 1], 4);
  var trim = g.addProperty("ADBE Vector Filter - Trim");
  l.inPoint = fr(f - 4);
  l.outPoint = fr(f + 8);
  tr(l).property("ADBE Position").setValue([CX, H / 2]);
  ramp(trim.property("ADBE Vector Trim End"), f - 4, f, 0, 100, easeIn(1.5));
  ramp(trim.property("ADBE Vector Trim Start"), f + 1, f + 7, 0, 100, easeIn(2));
  ramp(outer.property("ADBE Vector Stroke Width"), f, f + 3, 14, 40, easeOut(2));
  glow(l, 20, 2.5, NEON);
  glow(l, 90, 1.4, [1, 0.5, 0.6]);
  return l;
}
katanaStreak("3 katana streak", SLASH);
sparks(film, "3 sparks", SLASH, CX, H / 2, 8, NEON);
flash(film, SLASH, SLASH + 6, 45);

// ---- 4 World swap on beats 2, 3 and 4 of the slash bar: the car stays, the world behind it changes; then it drops out.
shot("4 world day lot", 5.5, SW[0], SW[1]);
shot("4 world doors", 20.0, SW[1], SW[2]);
// Runs on under the slide-in (it uncovers the left edge for 8 frames) and ends at 50.53 s, before the source's light streak.
shot("4 world night", 49.6, SW[2], V1_IN + 8);
var car = put(film, "4 car only", s5r, SW[0], SW[0], EXIT + 11);
soften(car);
var echo = fx(car, "Echo");
echo.property("Echo Time (seconds)").setValue(-0.0333);
echo.property("Decay").setValue(0.62);
echo.property("Echo Operator").setValue(5);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT - 1), 0);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT), 6);
ramp(xform(car).property("Position"), EXIT, EXIT + 10, [CX, CY], [CX, CY + 950], easeIn(2));
for (var w = 0; w < SW.length; w++) flash(film, SW[w], SW[w] + 3, 30);

// ---- Drop 1, bars 5-7: 12 speed ramps on the beat, each arriving with 9 a slide-in; then 11 the orbit spins up
// through the music's gap and the spin carries into the wheel on the first hit of the build.
// 88 frames: it runs on for 8 frames under the next slide-in, which uncovers its right edge.
var v1 = put(film, "12 wet pass on the beat", speedComp("V1 wet speed", wetLate, 88, 0.05, onTheBeat(2.0, 0.25)), V1_IN, V1_IN, V2_IN + 8);
var v1x = xform(v1, [CX, CY]);
slideIn(v1, v1x, V1_IN, 1);
kick(v1x, V1_IN + 40, 3);
var v2 = put(film, "12 doors on the beat", speedComp("V2 doors speed", doorsLate, 80, 0.1, onTheBeat(2.2, 0.3)), V2_IN, V2_IN, B_IN);
var v2x = xform(v2, [CX, CY]);
slideIn(v2, v2x, V2_IN, -1);
kick(v2x, V2_IN + 40, 3);
// The orbit already turns clockwise; it speeds up to 2x and the frame turns with it, blurring into a spin at its
// height in the gap (986-999). Motion Tile mirrors the corners the rotation would expose.
var bSpin = put(film, "11 orbit spin-up", band("B spin", 11.0), B_IN, B_IN, BUILD);
bSpin.timeRemapEnabled = true;
var btm = bSpin.property("ADBE Time Remapping");
while (btm.numKeys > 0) btm.removeKey(1);
var bt = 0;
for (var bf = B_IN; bf <= BUILD + 2; bf++) {
  btm.setValueAtTime(fr(bf), bt);
  bt += (bf < SPIN ? 1 : bf < GAP ? 1 + (bf - SPIN) / (GAP - SPIN) : 2) / FPS;
}
bSpin.outPoint = fr(BUILD);
tile(bSpin);
var bsx = xform(bSpin, [CX, CY]);
kick(bsx, B_IN + 20, 3);
ramp(bsx.property("Rotation"), SPIN, BUILD - 1, 0, 42, easeIn(3));
ramp(bsx.property("Scale Height"), SPIN, BUILD - 1, 100, 124, easeIn(2));
ramp(spinBlur(bSpin, [CX, CY]), SPIN + 6, BUILD - 1, 0, 40, easeIn(2));
// Landing: the wheel enters still spinning (rotation and blur unwinding about the frame centre, like the orbit's
// spin) and brakes into slow motion.
var land = put(film, "11 wheel landing", speedComp("F2 landing", wheel2, 40, 0, function (f) {
  if (f >= 12) return 0.4;
  return 0.4 + 4.6 * Math.pow(1 - f / 12, 3);
}), BUILD, BUILD, BUILD + 40);
tile(land);
var lx = xform(land, [CX, CY]);
ramp(lx.property("Rotation"), BUILD, BUILD + 10, -26, 0, easeOut(3));
ramp(lx.property("Scale Height"), BUILD, BUILD + 10, 124, 100, easeOut(3));
ramp(spinBlur(land, [CX, CY]), BUILD, BUILD + 10, 40, 0, easeOut(2));

// ---- Build (1000-1480; bar 10 of the track is cut): the cuts speed up with the snare roll. Bars 8-9 a cut every
// beat, bars 11-13 every half beat, bar 14 every quarter beat, strobing with the glow slow motion; a slow push and a
// growing shake ride on top.
// Feature shots: name, source start (s). Each key's total use stays inside its shot and clear of the source's baked
// edits (white blob 34.5 s, ink splash 21.0 s, light streak 42.0 s, flash 8.3 s, end card 72.7 s).
var POOL = {
  PA: ["E parasol", 31.4], DR: ["C door art", 15.6], OR: ["B orbit", 13.4], GL: ["I glow aura", 59.6],
  KO: ["H oni", 53.6], DL: ["A day lot", 6.6], NW: ["D wet night", 24.6], RE: ["J rear top", 69.6],
  NG: ["G geisha rear", 46.0], WH: ["F wheel side", 40.2]
};
var used = {};
function feature(key, inF, outF) {
  var p = POOL[key];
  var off = used[key] || 0; // each reuse moves on through the shot, so no frame plays twice
  used[key] = off + (outF - inF) / FPS;
  return shot(p[0] + " " + inF, p[1] + off, inF, outF, (outF - inF) >= 20 ? 3 : 0);
}
var BAR11 = 1160;
var ORDER = ["PA", "DR", "OR", "GL", "KO", "DL"];
var bf2 = BUILD + 40, k2 = 0;
for (; bf2 < BAR11; bf2 += 20) feature(ORDER[k2++ % ORDER.length], bf2, bf2 + 20);
var ORDER2 = ["GL", "PA", "RE", "DR", "WH", "OR", "NG", "KO", "DL", "NW"];
k2 = 0;
for (; bf2 < SLOW_IN; bf2 += 10) feature(ORDER2[k2++ % ORDER2.length], bf2, bf2 + 10);
var STROBE = ["PA", "RE", "WH", "DR", "PA", "RE", "WH"];
k2 = 0;
for (; bf2 < PLATE_IN; bf2 += 5) {
  if (((bf2 - SLOW_IN) / 5) % 2 === 0 || bf2 >= PLATE_IN - 10) put(film, "glow strobe " + bf2, islow, SLOW_IN, bf2, bf2 + 5);
  else feature(STROBE[k2++ % STROBE.length], bf2, bf2 + 5);
}
var buildPush = film.layers.addSolid([0, 0, 0], "Build push", W, H, 1, fr(END));
buildPush.adjustmentLayer = true;
buildPush.inPoint = fr(BAR11);
buildPush.outPoint = fr(PLATE_IN);
var bpx = xform(buildPush, [CX, H / 2]);
ramp(bpx.property("Scale Height"), BAR11, PLATE_IN - 1, 100, 110, easeIn(2));
var SHAKE_IN = 1320;
for (var sf = SHAKE_IN; sf < PLATE_IN; sf++) {
  var amp = 12 * Math.pow((sf - SHAKE_IN) / (PLATE_IN - SHAKE_IN), 1.5), p = SHAKE_P[sf % SHAKE_P.length];
  bpx.property("Position").setValueAtTime(fr(sf), [CX + amp * p[0], H / 2 + 0.6 * amp * p[1]]);
}
bpx.property("Position").setValueAtTime(fr(PLATE_IN), [CX, H / 2]);

// ---- 6 Plate loop zoom-out in the pause: the glow keeps playing inside the BM CARS plate; on the hit at 1540 the
// plate clears, then the silence, the pickup, and the end screen on drop 2.
var PLATE = [920, 212];
var t6l = put(film, "6 plate loop", t6, PLATE_IN, PLATE_IN, HIT);
var t6x = xform(t6l, PLATE); // plate-track10.jsx keys it: plate centred at full size on the first frame, easing back to 100%
ramp(zoomBlur(t6l, [CX, CY]), PLATE_IN, PLATE_IN + 15, 70, 0, easeOut(2));
var hold = tr(t6l).property("ADBE Scale"); // a slow push on the revealed plate through the pause
hold.setValueAtTime(fr(PLATE_IN + 24), [100, 100]);
hold.setValueAtTime(fr(HIT), [105, 105]);
kick(t6x, REVEAL, 2);  // 18 the hit as the plate clears
kick(t6x, 1556, 3);    // 18 the pickup out of the dead silence (1543-1555)

// ---- Look: v4's clean grade, fade in, the 2.39 bars (off for the full-frame end screen), title.
var grade = film.layers.addSolid([0, 0, 0], "Grade", W, H, 1, fr(END));
grade.adjustmentLayer = true;
grade.outPoint = fr(HIT);
var lu = fx(grade, "Lumetri Color");
lu.property("Contrast").setValue(8);
lu.property("Highlights").setValue(-18);
lu.property("Shadows").setValue(2);
lu.property("Whites").setValue(-6);
lu.property("Blacks").setValue(-8);
lu.property("Vibrance").setValue(6);
fx(grade, "CC Vignette").property("Amount").setValue(15);
var fadeIn = solid(film, "Fade in", [0, 0, 0], 0, 14);
ramp(tr(fadeIn).property("ADBE Opacity"), 0, 13, 100, 0, easeOut(2));

function text(str, font, size, tracking, pos, color, inF, outF) {
  var t = film.layers.addText(str);
  setText(t, font, size, tracking, color);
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
// Title on the first two seconds, in the empty left third (the geisha and her parasol stand right of centre).
var TX = 640;
var t1 = text("GEISHA", "Noto Serif", 132, 720, [TX, 560], [1, 1, 1], 4, 58);
fadeText(t1, 4, 58, 12, 10);
var tb = fx(t1, "Gaussian Blur");
ramp(tb.property("Blurriness"), 4, 18, 14, 0, easeOut(2));
var ts = tr(t1).property("ADBE Scale");
ts.setValueAtTime(fr(4), [104, 104]);
ts.setValueAtTime(fr(58), [100, 100]);
var t0 = text("LAMBORGHINI  AVENTADOR", "Inter", 24, 640, [TX, 452], [0.92, 0.92, 0.92], 8, 58);
fadeText(t0, 8, 58, 12, 10);

var barTop = film.layers.addSolid([0, 0, 0], "Bar top", W, TOP, 1, fr(END));
tr(barTop).property("ADBE Position").setValue([W / 2, TOP / 2]);
barTop.outPoint = fr(HIT);
var barBottom = film.layers.addSolid([0, 0, 0], "Bar bottom", W, TOP, 1, fr(END));
tr(barBottom).property("ADBE Position").setValue([W / 2, H - TOP / 2]);
barBottom.outPoint = fr(HIT);

// ---- 13 (above the bars): on beat 2 of the bar the geisha and the car's nose break out over the letterbox. A frame-
// sized rectangle grows from the 2.39 band to the full 16:9 frame in 5 frames, so she rises out of the band.
var popL = put(film, "13 geisha breaks out", aPop, A_IN, POPOUT, G_IN, [CX, H / 2]);
soften(popL);
var popLu = fx(popL, "Lumetri Color"); // world swap 1: the day car and geisha take the night street's light
popLu.property("Exposure").setValueAtTime(fr(SWAP1 - 1), 0);
popLu.property("Exposure").setValueAtTime(fr(SWAP1), -0.35);
popLu.property("Temperature").setValueAtTime(fr(SWAP1 - 1), 0);
popLu.property("Temperature").setValueAtTime(fr(SWAP1), -10);
var popMatte = shapeLayer(film, "13 break-out matte");
var pmg = shapeGroup(popMatte);
var rect = pmg.addProperty("ADBE Vector Shape - Rect");
fill(pmg, [1, 1, 1]);
popMatte.inPoint = fr(POPOUT);
popMatte.outPoint = fr(G_IN);
tr(popMatte).property("ADBE Position").setValue([CX, H / 2]);
ramp(rect.property("ADBE Vector Rect Size"), POPOUT, POPOUT + 5, [W, BAND_H], [W, H], easeOut(3));
popL.setTrackMatte(popMatte, TrackMatteType.ALPHA);
popMatte.enabled = false;
pushAll([aShot, popL], A_IN, G_IN, 104);
kick(xform(aShot, [CX, CY]), A_IN + 60, 3); // the same kick on the shot and its cut-out keeps them locked
kick(xform(popL, [CX, H / 2]), A_IN + 60, 3);

// ---- End screen on the drop-2 hit: a katana streak cuts across on the pickup, the card lands with the hit and shakes
// with it, and fades out with the music in the last 14 frames.
var esL = put(film, "End screen", es, HIT, HIT, END, [CX, H / 2]);
var esx = xform(esL, [CX, H / 2]);
shake(esx, HIT, 9, [18, 12], [CX, H / 2]);
ramp(tr(esL).property("ADBE Opacity"), END - 14, END - 1, 100, 0, easeIn(2));
katanaStreak("end screen katana streak", HIT);

// ---- The source's BM and FiveM logos on top of everything, where they sit in the original frame (in the top bar).
var bmL = put(film, "BM logo (source)", bmCorner, 0, 0, END, [165, 75]);
var fivemL = put(film, "FiveM logo (source)", fivemCorner, 0, 0, END, [1755, 75]);
writeLn("film10 built: " + film.numLayers + " layers, " + END + " frames");
