// Iteration 7 transition test reel: 7 hand-built transitions on our own clips, numbered for scoring.
// Build:  effectcraft-cli --empty script reel.jsx --save-as reel.ecproj
// Mattes: run mattes.txt with EFFECTCRAFT_SAM2_DEVICE=cpu (Object Matte, SAM 2.1 Tiny, box prompts)
// Render: effectcraft-cli --project reel.ecproj render --comp Reel --out reel-video.mp4 --format h264 --audio off
//
// Recipes (researched 2026-11-06):
//  1 Zoom-through  Transform scale into/out of the cut, 360-degree shutter (Motion Array zoom blur transition)
//  2 Whip pan      Motion Tile mirror + Transform position slide, 360-degree shutter (Creative COW / ProVideo Coalition)
//  3 Spin          Motion Tile mirror + Transform rotation and scale, 360-degree shutter (aejuice spin transition)
//  4 Lens warp     Motion Tile -> Optics Compensation FOV -> Transform scale (Lester Banks optics transition)
//  5 Drop hit      punch-in, white flash, decaying shake, chromatic split on the drop (aejuice dynamic transitions)
//  6 Car window    next shot inside a SAM 2 car matte that then scales past the frame (the reference Short's move)
//  7 Car mask swap the world behind the car changes on the beat, then the matted car drops out of frame
var ROOT = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/";
var CLIP = ROOT + "media/clips/lamborghini-aventador-geisha-edition-deb-clean.mp4";
var W = 1920, H = 1080, BAND_H = 804, FPS = 30;
var CX = W / 2, CY = BAND_H / 2;
// Bar lines of Nekozilla (127.9 BPM) in frames; the reel's music starts at 39.4422 s so bar 5 is the drop.
var BAR = [0, 56, 113, 169, 225, 281, 338, 394, 450, 507];
var END = BAR[9];
var WINDOW_IN = 324; // one beat before bar 6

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
// One key per frame, so the speed curve is exact without relying on keyframe-ease support.
function ramp(prop, f0, f1, v0, v1, curve) {
  for (var f = f0; f <= f1; f++) prop.setValueAtTime(fr(f), mix(v0, v1, curve((f - f0) / (f1 - f0))));
}

var item = app.project.importFile(new ImportOptions(new File(CLIP)));

// A band is the clean 2.39 strip of the clip (source rows 138-942), which holds no watermark,
// so tiling, rotating or warping it never shows the watermarks the letterbox normally hides.
function band(name, src) {
  var c = app.project.items.addComp(name, W, BAND_H, 1, 8, FPS);
  var l = c.layers.add(item);
  l.startTime = -src;
  l.property("ADBE Transform Group").property("ADBE Position").setValue([CX, CY]);
  return c;
}

var reel = app.project.items.addComp("Reel", W, H, 1, fr(END), FPS);

// The band's time 0 lands on reel frame startF.
function place(name, bandComp, startF, inF, outF) {
  var l = reel.layers.add(bandComp);
  l.name = name;
  l.startTime = fr(startF);
  l.inPoint = fr(inF);
  l.outPoint = fr(outF);
  l.property("ADBE Transform Group").property("ADBE Position").setValue([W / 2, H / 2]);
  return l;
}
function fx(layer, match) { return layer.property("ADBE Effect Parade").addProperty(match); }
function tile(layer) {
  var m = fx(layer, "ADBE Tile");
  m.property("Output Width").setValue(300);
  m.property("Output Height").setValue(300);
  m.property("Mirror Edges").setValue(1);
}
function xform(layer) {
  var t = fx(layer, "ADBE Geometry2");
  t.property("Use Composition's Shutter Angle").setValue(0);
  t.property("Shutter Angle").setValue(360);
  return t;
}

// Shots: band(name, source seconds at the shot's first reel frame).
var b1 = band("S1 roof", 53.0);
var b2 = band("S2 wet side", 23.3);
var b3 = band("S3 doors", 16.0);
var b4 = band("S4 orbit", 10.5);
var b5 = band("S5 rear", 66.1);
var b6 = band("S6 glow", 60.0);
var b6r = band("S6r glow car", 61.4333); // same timing as S6 from reel frame 324; gets the car matte
var b7 = band("S7 roof end", 56.7667);   // from reel frame 324; the source cuts away at 59.4667
var b7r = band("S7r roof end car", 56.7667);
var b8 = band("S8 night geisha", 30.2);  // the source cuts away at 34.7333

// Layers bottom to top.
var L1 = place("1 roof", b1, BAR[0], BAR[0], BAR[1]);
var L2 = place("2 wet side", b2, BAR[1], BAR[1], BAR[2]);
var L3 = place("3 doors", b3, BAR[2], BAR[2], BAR[3]);
var L4 = place("4 orbit", b4, BAR[3], BAR[3], BAR[4]);
var L5 = place("5 rear", b5, BAR[4], BAR[4], BAR[5]);
var L6 = place("6 glow", b6, BAR[5], BAR[5], BAR[6]);
var W7 = place("7 roof end in window", b7, WINDOW_IN, WINDOW_IN, BAR[6]);
var M6 = place("6 glow car matte", b6r, WINDOW_IN, WINDOW_IN, BAR[6]);
var L7 = place("7 roof end", b7, WINDOW_IN, BAR[6], BAR[7]);
var L8 = place("8 night geisha", b8, BAR[7], BAR[7], END);
var C7 = place("7 roof end car", b7r, WINDOW_IN, BAR[7], BAR[7] + 10);

// The Transform effect's own motion blur shows ghost copies on moves this fast, so each move also gets a
// directional or radial blur that peaks on the cut. Incoming moves start one frame before the cut so the
// first frame of the new shot is already blurred instead of sharp.
function zoomBlur(layer, center) {
  var z = fx(layer, "CC Radial Fast Blur");
  z.property("Center").setValue(center);
  return z.property("Amount");
}
function spinBlur(layer) {
  var r = fx(layer, "CC Radial Blur");
  r.property("Type").setValue(4); // Rotate (popups are one-based in scripts)
  r.property("Quality").setValue(100);
  r.property("Center").setValue([CX, CY]);
  return r.property("Amount");
}
function whipBlur(layer) {
  var d = fx(layer, "Directional Blur");
  d.property("Direction").setValue(90);
  return d.property("Blur Length");
}

// 1 Zoom-through: into the oni mask's face, out of the wet side.
var t1 = xform(L1);
t1.property("Anchor Point").setValue([968, 502]);
t1.property("Position").setValue([968, 502]);
ramp(t1.property("Scale Height"), BAR[1] - 7, BAR[1], 100, 420, easeIn(4));
ramp(zoomBlur(L1, [968, 502]), BAR[1] - 6, BAR[1], 0, 70, easeIn(3));
tile(L2);
var t2 = xform(L2);
ramp(t2.property("Scale Height"), BAR[1] - 1, BAR[1] + 7, 520, 100, easeOut(4));
ramp(zoomBlur(L2, [CX, CY]), BAR[1] - 1, BAR[1] + 5, 80, 0, easeOut(2));

// 2 Whip pan: both shots drift left, so the whip continues left.
ramp(t2.property("Position"), BAR[2] - 6, BAR[2], [CX, CY], [CX - 1920, CY], easeIn(3));
ramp(whipBlur(L2), BAR[2] - 5, BAR[2], 0, 260, easeIn(2));
tile(L3);
var t3 = xform(L3);
ramp(t3.property("Position"), BAR[2] - 1, BAR[2] + 6, [CX + 1920, CY], [CX, CY], easeOut(3));
ramp(whipBlur(L3), BAR[2] - 1, BAR[2] + 5, 300, 0, easeOut(2));

// 3 Spin: clockwise, the way the overhead orbit already turns.
ramp(t3.property("Rotation"), BAR[3] - 6, BAR[3], 0, 90, easeIn(3));
ramp(t3.property("Scale Height"), BAR[3] - 6, BAR[3], 100, 135, easeIn(3));
ramp(spinBlur(L3), BAR[3] - 5, BAR[3], 0, 30, easeIn(2));
tile(L4);
var o4 = fx(L4, "ADBE Optics Compensation");
var t4 = xform(L4);
ramp(t4.property("Rotation"), BAR[3] - 1, BAR[3] + 7, -110, 0, easeOut(3));
ramp(t4.property("Scale Height"), BAR[3] - 1, BAR[3] + 7, 140, 100, easeOut(3));
ramp(spinBlur(L4), BAR[3] - 1, BAR[3] + 5, 30, 0, easeOut(2));

// 4 Lens warp: tile first, then optics, then scale (optics before tiling leaves black edges).
ramp(o4.property("Field Of View (FOV)"), BAR[4] - 6, BAR[4], 0, 130, easeIn(3));
ramp(t4.property("Scale Height"), BAR[4] - 6, BAR[4], 100, 170, easeIn(3));
ramp(zoomBlur(L4, [CX, CY]), BAR[4] - 5, BAR[4], 0, 60, easeIn(2));
tile(L5);
var o5 = fx(L5, "ADBE Optics Compensation");
var t5 = xform(L5);
ramp(o5.property("Field Of View (FOV)"), BAR[4] - 1, BAR[4] + 7, 150, 0, easeOut(3));
ramp(t5.property("Scale Height"), BAR[4] - 1, BAR[4] + 7, 190, 100, easeOut(3));
var z5 = zoomBlur(L5, [CX, CY]);
ramp(z5, BAR[4] - 1, BAR[4] + 5, 70, 0, easeOut(2));

// 5 Drop hit: punch in on the last frames, then flash, shake and chromatic split on the drop.
ramp(t5.property("Scale Height"), BAR[5] - 5, BAR[5], 100, 128, easeIn(3));
ramp(z5, BAR[5] - 4, BAR[5], 0, 40, easeIn(2));
tile(L6);
var ca = fx(L6, "VR Chromatic Aberrations");
var t6 = xform(L6);
ramp(t6.property("Scale Height"), BAR[5] - 1, BAR[5] + 11, 126, 100, easeOut(4));
ramp(ca.property("Aberration (Red)"), BAR[5], BAR[5] + 8, 40, 0, easeOut(3));
ramp(ca.property("Aberration (Blue)"), BAR[5], BAR[5] + 8, -40, 0, easeOut(3));
var SHAKE = [[1, -0.6, 1], [-0.9, 0.8, -1], [0.8, 0.5, 0.8], [-0.6, -0.9, -0.7], [0.7, 0.4, 0.6],
             [-0.5, 0.7, -0.5], [0.4, -0.5, 0.4], [-0.3, 0.3, -0.3], [0.2, -0.2, 0.2], [-0.1, 0.1, -0.1]];
for (var k = 0; k < SHAKE.length; k++) {
  var decay = Math.pow(1 - k / SHAKE.length, 2);
  t6.property("Position").setValueAtTime(fr(BAR[5] + k), [CX + 34 * decay * SHAKE[k][0], CY + 24 * decay * SHAKE[k][1]]);
  t6.property("Rotation").setValueAtTime(fr(BAR[5] + k), 1.4 * decay * SHAKE[k][2]);
}
t6.property("Position").setValueAtTime(fr(BAR[5] + SHAKE.length), [CX, CY]);
t6.property("Rotation").setValueAtTime(fr(BAR[5] + SHAKE.length), 0);

// 6 Car window: the roof shot shows through the glow car's matte, then the matte scales past the frame.
W7.setTrackMatte(M6, TrackMatteType.ALPHA);
M6.enabled = false;
ramp(W7.property("ADBE Transform Group").property("ADBE Opacity"), WINDOW_IN, WINDOW_IN + 2, 0, 100, easeOut(1));
var tm = xform(M6);
tm.property("Anchor Point").setValue([962, 354]);
tm.property("Position").setValue([962, 354]);
ramp(tm.property("Scale Height"), BAR[6] - 7, BAR[6], 100, 900, easeIn(4));
var s7 = L7.property("ADBE Transform Group").property("ADBE Scale");
s7.setValueAtTime(fr(BAR[6]), [100, 100]);
s7.setValueAtTime(fr(BAR[7]), [103, 103]);

// 7 Car mask swap: on the beat the night shot replaces everything but the car, which then drops out of frame.
var tc = xform(C7);
ramp(tc.property("Position"), BAR[7], BAR[7] + 10, [CX, CY], [CX, CY + 820], easeIn(2));
var s8 = L8.property("ADBE Transform Group").property("ADBE Scale");
s8.setValueAtTime(fr(BAR[7]), [100, 100]);
s8.setValueAtTime(fr(END), [104, 104]);

// v5's clean look, approximated: calm highlights, slightly deeper blacks, light vibrance, soft vignette.
var grade = reel.layers.addSolid([0, 0, 0], "Grade", W, H, 1, fr(END));
grade.adjustmentLayer = true;
var lu = fx(grade, "Lumetri Color");
lu.property("Contrast").setValue(8);
lu.property("Highlights").setValue(-18);
lu.property("Shadows").setValue(2);
lu.property("Whites").setValue(-6);
lu.property("Blacks").setValue(-8);
lu.property("Vibrance").setValue(6);
var vg = fx(grade, "CC Vignette");
vg.property("Amount").setValue(15);

var flash = reel.layers.addSolid([1, 1, 1], "Flash", W, H, 1, fr(END));
flash.inPoint = fr(BAR[5]);
flash.outPoint = fr(BAR[5] + 10);
ramp(flash.property("ADBE Transform Group").property("ADBE Opacity"), BAR[5], BAR[5] + 9, 100, 0, easeOut(2));

// 2.39:1 letterbox, 138 px top and bottom.
var barTop = reel.layers.addSolid([0, 0, 0], "Bar top", W, 138, 1, fr(END));
barTop.property("ADBE Transform Group").property("ADBE Position").setValue([W / 2, 69]);
var barBottom = reel.layers.addSolid([0, 0, 0], "Bar bottom", W, 138, 1, fr(END));
barBottom.property("ADBE Transform Group").property("ADBE Position").setValue([W / 2, H - 69]);

// Scoring labels in the top bar (test reel only).
var LABELS = ["1  ZOOM-THROUGH", "2  WHIP PAN", "3  SPIN", "4  LENS WARP", "5  DROP HIT", "6  CAR WINDOW", "7  CAR MASK SWAP"];
var LABEL_CUTS = [BAR[1], BAR[2], BAR[3], BAR[4], BAR[5], BAR[6], BAR[7]];
for (var n = 0; n < LABELS.length; n++) {
  var txt = reel.layers.addText(LABELS[n]);
  var docProp = txt.property("ADBE Text Properties").property("ADBE Text Document");
  var doc = docProp.value;
  doc.fontSize = 26;
  doc.fillColor = [1, 1, 1];
  doc.font = "Arial";
  doc.tracking = 250;
  docProp.setValue(doc);
  // EffectCraft centres point text on its position, so centre the label in the top bar.
  txt.property("ADBE Transform Group").property("ADBE Position").setValue([W / 2, 80]);
  var startLabel = n === 5 ? WINDOW_IN - 24 : LABEL_CUTS[n] - 36;
  txt.inPoint = fr(Math.max(0, startLabel));
  txt.outPoint = fr(LABEL_CUTS[n] + 15);
}

writeLn("reel built: " + reel.numLayers + " layers, " + END + " frames");
