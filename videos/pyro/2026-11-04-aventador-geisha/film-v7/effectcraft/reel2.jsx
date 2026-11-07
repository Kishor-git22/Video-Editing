// Iteration 7 transition reel 2: six transitions taken from the user's eight references, built on our Geisha clips.
// Build:  effectcraft-cli --empty script reel2.jsx --save-as reel2.ecproj
// Mattes: EFFECTCRAFT_SAM2_DEVICE=cpu effectcraft-cli --project reel2.ecproj run --args-file mattes2.txt --save
// Render: effectcraft-cli --project reel2.ecproj render --comp Reel2 --out <video.mp4> --format h264 --audio off
//
// 1 Speed-ramp match cut  Porsche speed-ramp Short: RIFE 4x sources, 0.6x -> 8x into the cut, 8x -> 0.28x out of it (ramps.jsx)
// 2 Wheel portal          AM Film "Zoom Through Wheels": a neon ring pulses on the wheel, the rim flies off, the camera dives through the hole
// 3 Neon trace + window   RyanNangle glowing outline, BMW M3 Short: a neon line traces the car, then the car body opens into the next shot
// 4 Impact frames         anime-style impact frames on the drop: line art and negative frames, then shake, flash and chromatic split
// 5 World-swap stutter    AM Film viral edit (car-only layer): the world behind the car changes on three beats, then the car drops out
// 6 Plate loop zoom-out   Adobe Simplified viral loop zoom: the previous shot lives in the BM CARS plate as the camera pulls out
var ROOT = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/";
var CLIP = ROOT + "media/clips/lamborghini-aventador-geisha-edition-deb-clean.mp4";
var FOOT = ROOT + "film-v7/assets/footage/";
var W = 1920, H = 1080, BAND_H = 804, FPS = 30;
var CX = W / 2, CY = BAND_H / 2;
// Nekozilla at 127.9 BPM; the mix starts the music at 35.6893 s so bar 7 is the drop.
var BAR = [0, 56, 113, 169, 225, 281, 338, 394, 450, 507, 563, 619, 676, 732];
var BEAT = 1.87644 * FPS / 4;
var END = BAR[13];

function fr(f) { return f / FPS; }
function beat(n) { return Math.round(n * BEAT); }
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
var wetRamp = app.project.importFile(new ImportOptions(new File(FOOT + "ramp-s1-wet.mp4")));
var wheelRamp = app.project.importFile(new ImportOptions(new File(FOOT + "ramp-s2-wheel.mp4")));

// A band is the clean 2.39 strip of the source (rows 138-942), so tiling or warping never shows a watermark.
// Footage-layer pixels stay in full-frame coordinates (y + 138), which is what the matte prompts use.
function band(name, src) {
  var c = app.project.items.addComp(name, W, BAND_H, 1, 10, FPS);
  var l = c.layers.add(clipItem);
  l.startTime = -src;
  tr(l).property("ADBE Position").setValue([CX, CY]);
  return c;
}
function holder(name, frames) { return app.project.items.addComp(name, W, BAND_H, 1, fr(frames), FPS); }
// Places an item so its time 0 lands on frame startF of the comp, visible from inF to outF.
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
// With a colour, the glow is tinted (A & B Colors) so neon stays coloured instead of blowing out to white.
function glow(layer, radius, intensity, color) {
  var g = fx(layer, "Glow");
  g.property("Glow Threshold").setValue(10);
  g.property("Glow Radius").setValue(radius);
  g.property("Glow Intensity").setValue(intensity);
  if (color) {
    g.property("Glow Colors").setValue(2); // A & B Colors (one-based)
    g.property("Color A").setValue(color);
    g.property("Color B").setValue(color);
  }
  return g;
}
// Neon ring around a matted object: the matte grown by a few pixels, minus the matte itself.
function neonRing(name, matteComp, frames, color, width) {
  var shape = holder(name + " shape", frames);
  var grow = put(shape, "grow", matteComp, 0, 0, frames, [CX, CY]);
  var mm = fx(grow, "Minimax");
  mm.property("Operation").setValue(2); // Maximum (one-based)
  mm.property("Radius").setValue(width);
  mm.property("Channel").setValue(2);   // Alpha
  var cut = put(shape, "cut", matteComp, 0, 0, frames, [CX, CY]);
  grow.setTrackMatte(cut, TrackMatteType.ALPHA_INVERTED);
  cut.enabled = false;
  // The colour comes from a solid matted by the ring: in EffectCraft 0.21.1 the Fill effect does not apply at
  // full resolution, which left the ring showing the dark ground around the car.
  var c = holder(name, frames);
  var paint = c.layers.addSolid(color, "neon colour", W, BAND_H, 1, fr(frames));
  var ringShape = put(c, "ring shape", shape, 0, 0, frames, [CX, CY]);
  fx(ringShape, "Gaussian Blur").property(1).setValue(3); // softens Minimax's square-kernel steps
  paint.setTrackMatte(ringShape, TrackMatteType.ALPHA);
  ringShape.enabled = false;
  return c;
}
function flash(comp, inF, outF, peak) {
  var s = comp.layers.addSolid([1, 1, 1], "Flash", W, H, 1, fr(END));
  s.inPoint = fr(inF);
  s.outPoint = fr(outF);
  ramp(tr(s).property("ADBE Opacity"), inF, outF - 1, peak, 0, easeOut(2));
  return s;
}

// Matte holders (Object Matte with SAM 2.1 is applied to layer #1 of each by mattes2.txt).
var s2r = holder("S2r wheel", 112);
put(s2r, "wheel", wheelRamp, 0, 0, 112, [CX, CY]);
var s3r = band("S3r glow car", 61.2);
var s5r = band("S5r roof car", 57.7667);
var s6r = band("S6r plate", 66.0);

// Shots.
var b3 = band("S3 glow", 60.0);
var b4 = band("S4 geisha front", 30.1333);
var b5 = band("S5 roof", 55.9);
var bw1 = band("W1 wet", 24.6);
var bw2 = band("W2 doors", 17.2);
var bw3 = band("W3 geisha rear", 44.0);
var b6 = band("S6 rear", 66.0);

// 2: the wheel shot with the wheel cut out (the hole shows the next shot underneath).
var t2 = holder("T2 wheel holed", 112);
var wheelFull = put(t2, "wheel shot", wheelRamp, 0, 0, 112, [CX, CY]);
var holeMatte = put(t2, "hole matte", s2r, 0, 98, 112, [CX, CY]); // opens on the pop frame (reel 211)
wheelFull.setTrackMatte(holeMatte, TrackMatteType.ALPHA_INVERTED);
holeMatte.enabled = false;
// 3: neon outline around the glowing car (same colour as NEON_COLOR below).
var neonComp = neonRing("T3 car neon", s3r, 100, [1, 0.12, 0.28], 6);

// 6: the rear shot with the previous shot frozen inside the BM CARS plate.
var t6 = holder("T6 plate", 180);
put(t6, "rear", b6, 0, 0, 180, [CX, CY]);
var freeze = put(t6, "previous shot in plate", bw3, 0, 0, 180, [920, 212]);
freeze.timeRemapEnabled = true;
var frz = freeze.property("ADBE Time Remapping");
while (frz.numKeys > 0) frz.removeKey(1);
frz.setValueAtTime(0, fr(BAR[10] - 1 - 478));
freeze.outPoint = fr(180);
tr(freeze).property("ADBE Scale").setValue([12.6, 12.6]);
// The light sweep (reel frames 600-636) wipes the previous shot out of the plate, revealing BM CARS again.
ramp(tr(freeze).property("ADBE Opacity"), 610 - BAR[10], 630 - BAR[10], 100, 0, easeIn(2));
var plateMatte = put(t6, "plate matte", s6r, 0, 0, 180, [CX, CY]);
freeze.setTrackMatte(plateMatte, TrackMatteType.ALPHA);
plateMatte.enabled = false;

var reel = app.project.items.addComp("Reel2", W, H, 1, fr(END), FPS);

// ---- 1 Speed-ramp match cut (the ramps are baked into the two clips).
put(reel, "1 wet ramp", wetRamp, BAR[0], BAR[0], BAR[2]);

// ---- 3 (underneath 2): the glow shot shows through the wheel hole.
put(reel, "3 glow", b3, 210, 210, BAR[6]);

// ---- 2 Wheel portal.
var WHEEL = [580, 600]; // hub at the pop, read off the wheel frames (it slides from x 730 to 550 over the shot)
var POP = beat(15);
var t2l = put(reel, "2 wheel holed", t2, BAR[2], BAR[2], BAR[4]);
var t2x = xform(t2l, WHEEL);
ramp(t2x.property("Scale Height"), POP + 5, BAR[4] - 1, 100, 900, easeIn(3));
ramp(zoomBlur(t2l, WHEEL), POP + 5, BAR[4] - 1, 0, 70, easeIn(2));
var NEON_COLOR = [1, 0.12, 0.28];
// The wheel's neon saber ring is a tracked circle added by wheel-ring.jsx (the wheel matte also holds part of the
// bumper, so its outline is not round).
var rim = put(reel, "2 rim flies off", s2r, BAR[2], POP, POP + 7);
var rimX = xform(rim, WHEEL);
ramp(rimX.property("Position"), POP, POP + 6, WHEEL, [WHEEL[0] - 1100, WHEEL[1] - 700], easeIn(2));
ramp(rimX.property("Rotation"), POP, POP + 6, 0, -220, easeIn(2));
ramp(rimX.property("Scale Height"), POP, POP + 6, 100, 170, easeIn(2));

// ---- 3 Neon trace, then the car body becomes a window to the next shot.
var CAR3 = [890, 400];
var TRACE_IN = 250, TRACE_DONE = 300, WINDOW_IN = beat(23);
var neon = put(reel, "3 neon trace", neonComp, 246, TRACE_IN, BAR[6]);
var ng = glow(neon, 20, 1.8, NEON_COLOR);
glow(neon, 80, 1.1, NEON_COLOR);
var wipe = fx(neon, "Radial Wipe");
wipe.property("Wipe Center").setValue(CAR3);
wipe.property("Feather").setValue(30);
ramp(wipe.property("Transition Completion"), TRACE_IN, TRACE_DONE, 100, 0, easeOut(2));
ramp(ng.property("Glow Intensity"), beat(22), beat(22) + 8, 5, 2.5, easeOut(2));
ramp(ng.property("Glow Intensity"), WINDOW_IN, WINDOW_IN + 7, 7, 3, easeOut(2));
ramp(tr(neon).property("ADBE Opacity"), WINDOW_IN + 7, BAR[6] - 1, 100, 0, easeIn(2));
var win = put(reel, "3 next shot in the car", b4, WINDOW_IN, WINDOW_IN, BAR[6]);
var winMatte = put(reel, "3 car window matte", s3r, 246, WINDOW_IN, BAR[6]);
win.setTrackMatte(winMatte, TrackMatteType.ALPHA);
winMatte.enabled = false;
ramp(xform(winMatte, CAR3).property("Scale Height"), WINDOW_IN + 7, BAR[6], 100, 900, easeIn(4));
put(reel, "4 geisha front", b4, WINDOW_IN, BAR[6], BAR[7]);

// ---- 4 Impact frames on the drop, then shake, flash and chromatic split.
var DROP = BAR[7];
var s5 = put(reel, "5 roof", b5, DROP, DROP, BAR[8]);
tile(s5);
var ca = fx(s5, "VR Chromatic Aberrations");
ramp(ca.property("Aberration (Red)"), DROP + 5, DROP + 13, 45, 0, easeOut(3));
ramp(ca.property("Aberration (Blue)"), DROP + 5, DROP + 13, -45, 0, easeOut(3));
var s5x = xform(s5);
ramp(s5x.property("Scale Height"), DROP + 4, DROP + 16, 118, 100, easeOut(4));
var SHAKE = [[1, -0.6, 1], [-0.9, 0.8, -1], [0.8, 0.5, 0.8], [-0.6, -0.9, -0.7], [0.7, 0.4, 0.6],
             [-0.5, 0.7, -0.5], [0.4, -0.5, 0.4], [-0.3, 0.3, -0.3], [0.2, -0.2, 0.2], [-0.1, 0.1, -0.1]];
for (var k = 0; k < SHAKE.length; k++) {
  var d = Math.pow(1 - k / SHAKE.length, 2);
  s5x.property("Position").setValueAtTime(fr(DROP + 5 + k), [CX + 40 * d * SHAKE[k][0], CY + 28 * d * SHAKE[k][1]]);
  s5x.property("Rotation").setValueAtTime(fr(DROP + 5 + k), 1.6 * d * SHAKE[k][2]);
}
s5x.property("Position").setValueAtTime(fr(DROP + 5 + SHAKE.length), [CX, CY]);
s5x.property("Rotation").setValueAtTime(fr(DROP + 5 + SHAKE.length), 0);
function impact(name, inF, outF, invert, red) {
  var l = put(reel, name, b5, DROP, inF, outF);
  fx(l, "Find Edges").property("Invert").setValue(invert ? 1 : 0);
  var bc = fx(l, "Brightness & Contrast");
  bc.property("Contrast").setValue(70);
  if (red) {
    var tint = fx(l, "Tint");
    tint.property("Map White To").setValue([1, 0.1, 0.22, 1]);
  }
}
impact("4 impact line art", DROP, DROP + 2, true, false);
impact("4 impact negative", DROP + 2, DROP + 3, false, false);
impact("4 impact red", DROP + 3, DROP + 5, true, true);

// ---- 5 World-swap stutter: the world behind the car changes on three beats, then the car drops out.
var SW = [BAR[8], beat(33), beat(34)];
put(reel, "5 world wet street", bw1, SW[0], SW[0], SW[1]);
put(reel, "5 world doors", bw2, SW[1], SW[1], SW[2]);
put(reel, "5 world geisha rear", bw3, SW[2], SW[2], BAR[10]);
var EXIT = beat(35) - 4;
var car = put(reel, "5 car only", s5r, SW[0], SW[0], 501);
var echo = fx(car, "Echo");
echo.property("Echo Time (seconds)").setValue(-0.0333);
echo.property("Decay").setValue(0.62);
echo.property("Echo Operator").setValue(5); // Composite In Back
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT - 1), 0);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT), 6);
var carX = xform(car);
ramp(carX.property("Position"), EXIT, 500, [CX, CY], [CX, CY + 950], easeIn(2));

// ---- 6 Plate loop zoom-out: the previous shot shrinks into the BM CARS plate.
var PLATE = [920, 212];
var t6l = put(reel, "6 plate loop", t6, BAR[10], BAR[10], END);
var t6x = xform(t6l, PLATE);
ramp(t6x.property("Scale Height"), BAR[10], BAR[10] + 18, 800, 100, easeOut(3));
ramp(zoomBlur(t6l, PLATE), BAR[10], BAR[10] + 15, 70, 0, easeOut(2));
var sweep = fx(t6l, "CC Light Sweep");
sweep.property("Width").setValue(70);
sweep.property("Sweep Intensity").setValue(70);
ramp(sweep.property("Center"), 600, 636, [-300, 200], [2200, 200], easeOut(1));

// Look (v5's clean grade, approximated), flashes on the hits, fade, letterbox, labels.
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
flash(reel, POP, POP + 4, 55);
flash(reel, DROP + 5, DROP + 12, 70);
for (var s = 0; s < SW.length; s++) flash(reel, SW[s], SW[s] + 3, 45);
var fade = reel.layers.addSolid([0, 0, 0], "Fade out", W, H, 1, fr(END));
fade.inPoint = fr(END - 30);
ramp(tr(fade).property("ADBE Opacity"), END - 30, END - 1, 0, 100, easeIn(2));
var barTop = reel.layers.addSolid([0, 0, 0], "Bar top", W, 138, 1, fr(END));
tr(barTop).property("ADBE Position").setValue([W / 2, 69]);
var barBottom = reel.layers.addSolid([0, 0, 0], "Bar bottom", W, 138, 1, fr(END));
tr(barBottom).property("ADBE Position").setValue([W / 2, H - 69]);

var LABELS = [["1  SPEED RAMP", 77, 128], ["2  WHEEL PORTAL", 169, 240], ["3  NEON TRACE + CAR WINDOW", 250, 352],
              ["4  IMPACT FRAMES", 358, 409], ["5  WORLD SWAP", 430, 515], ["6  PLATE LOOP ZOOM", 540, 620]];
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

writeLn("reel2 built: " + reel.numLayers + " layers, " + END + " frames; pop " + POP + ", window " + WINDOW_IN + ", swaps " + SW.join("/") + ", exit " + EXIT);
